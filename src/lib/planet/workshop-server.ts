/**
 * S9 · Xưởng hành tinh on the server: read and save a group's terrarium
 * (docs/nghiep-vu/18-xuong-hanh-tinh.md).
 *
 *  - Members read and save. Anyone else may only look at a friend group shown on the 9K map;
 *    any other group answers "not found", as the group page does.
 *  - The group's XP is brought up to date (`syncPlanet`) and every part of the world is checked
 *    against it (`checkWorld`) before anything is written.
 *  - "rev" is an optimistic lock: a save names the revision it started from; if another member
 *    saved in between, nothing is written and the page reloads the new world.
 */

import { Prisma } from '@prisma/client';
import { prisma } from '@/src/lib/prisma';
import { syncPlanet } from '@/src/lib/friends/planet';
import { FriendsError } from '@/src/lib/friends/server';
import { groupPlanetTheme } from './themes';
import { freeThemes } from './unlocks';
import { checkWorld, readWorld, type SavedSpacePlanet, type SavedWorld } from './workshop';

export interface WorkshopView {
    group: { id: string; name: string };
    /** "member" may edit; "viewer" only looks. */
    role: 'member' | 'viewer';
    xp: number;
    level: number;
    /** The group's planet theme (S1): free in the workshop. */
    groupTheme: string;
    world: SavedWorld;
    /** 0 = never saved. */
    rev: number;
}

const toPlanet = (p: {
    slot: number;
    name: string;
    x: Prisma.Decimal;
    y: Prisma.Decimal;
    z: Prisma.Decimal;
    radius: Prisma.Decimal;
    themeId: string;
    ring: string;
    seed: number;
    spin: Prisma.Decimal;
    orbit: boolean;
}): SavedSpacePlanet => ({
    slot: p.slot,
    name: p.name,
    x: Number(p.x),
    y: Number(p.y),
    z: Number(p.z),
    radius: Number(p.radius),
    themeId: p.themeId,
    ring: p.ring as SavedSpacePlanet['ring'],
    seed: p.seed,
    spin: Number(p.spin),
    orbit: p.orbit,
});

async function groupFor(groupId: string, playerId: string | null) {
    const group = await prisma.friendGroup.findUnique({
        where: { id: groupId },
        select: { id: true, name: true, kind: true, onMap: true, posX: true, planetTheme: true, planetXp: true, planetLevel: true },
    });
    if (!group) throw new FriendsError('friends.not_member', 404);
    const member = playerId
        ? await prisma.friendGroupMember.findUnique({ where: { groupId_playerId: { groupId, playerId } }, select: { playerId: true } })
        : null;
    const visible = group.kind === 'FRIENDS' && group.onMap && group.posX !== null;
    if (!member && !visible) throw new FriendsError('friends.not_member', 404);
    return { group, member: Boolean(member), theme: group.planetTheme ?? groupPlanetTheme(group.id).id };
}

export async function loadWorkshop(groupId: string, playerId: string | null): Promise<WorkshopView> {
    const { group, member, theme } = await groupFor(groupId, playerId);
    // A member's visit brings the weeks up to date, as the group page does; a visitor reads what is stored.
    const state = member ? await syncPlanet(groupId) : { xp: group.planetXp, level: group.planetLevel };
    const [row, planets] = await Promise.all([
        prisma.groupPlanetWorld.findUnique({ where: { groupId } }),
        prisma.groupSpacePlanet.findMany({ where: { groupId }, orderBy: { slot: 'asc' } }),
    ]);
    const world = readWorld(row ? { ...(row.world as object), planets: planets.map(toPlanet) } : null, theme);
    return {
        group: { id: group.id, name: group.name },
        role: member ? 'member' : 'viewer',
        xp: state.xp,
        level: state.level,
        groupTheme: theme,
        world,
        rev: row?.rev ?? 0,
    };
}

export type SaveResult =
    | { ok: true; rev: number }
    | { ok: false; status: 400 | 403 | 409 | 413; code: string; locked?: string; xp?: number };

export async function saveWorkshop(groupId: string, playerId: string, rev: number, input: unknown): Promise<SaveResult> {
    const { member, theme } = await groupFor(groupId, playerId);
    if (!member) return { ok: false, status: 403, code: 'workshop.viewer' };
    const { xp } = await syncPlanet(groupId);
    const before = await prisma.groupPlanetWorld.findUnique({ where: { groupId }, select: { world: true, rev: true } });
    const savedTheme = (before?.world as { theme?: unknown } | undefined)?.theme;
    const checked = checkWorld(input, xp, freeThemes(theme, typeof savedTheme === 'string' ? savedTheme : null));
    if (!checked.ok) {
        if (checked.code === 'too_large') return { ok: false, status: 413, code: 'workshop.too_large' };
        if (checked.code === 'locked') return { ok: false, status: 403, code: 'workshop.locked', locked: checked.locked, xp };
        return { ok: false, status: 400, code: 'workshop.invalid' };
    }
    const { planets, ...world } = checked.world;
    try {
        return await prisma.$transaction(async (tx) => {
            let next: number;
            if (rev === 0) {
                await tx.groupPlanetWorld.create({ data: { groupId, world, updatedBy: playerId } });
                next = 1;
            } else {
                const done = await tx.groupPlanetWorld.updateMany({
                    where: { groupId, rev },
                    data: { world, rev: { increment: 1 }, updatedBy: playerId, updatedAt: new Date() },
                });
                if (done.count === 0) return { ok: false, status: 409, code: 'workshop.conflict' } as const;
                next = rev + 1;
            }
            await tx.groupSpacePlanet.deleteMany({ where: { groupId } });
            if (planets.length > 0) await tx.groupSpacePlanet.createMany({ data: planets.map((p) => ({ groupId, ...p })) });
            return { ok: true, rev: next } as const;
        });
    } catch (error) {
        // Another member saved the first world a moment ago.
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') return { ok: false, status: 409, code: 'workshop.conflict' };
        throw error;
    }
}
