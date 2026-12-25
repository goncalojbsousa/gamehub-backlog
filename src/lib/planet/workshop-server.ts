/**
 * H2 · Trái Đất và xưởng on the server: read and save a group's Earth
 * (tài liệu 22; tài liệu 23 mục 4a, 7, 13).
 *
 *  - Members read and save. Anyone else may only look at a friend group shown on the 9K map;
 *    any other group answers "not found", as the group page does.
 *  - The group's XP is brought up to date (`syncPlanet`, members only) and read against the
 *    stage 1 target (1 500 × members counted 2..6). Every part of a world is checked against it
 *    (`checkWorld`) before anything is written.
 *  - The highest share ever reached is kept in the world (`peak`), so a group that grows never
 *    sees a tool lock again. A member's visit raises it without changing the revision.
 *  - "rev" is an optimistic lock: a save names the revision it started from; if another member
 *    saved in between, nothing is written and the page reloads the new world.
 *  - Space planets saved before H1 ("GroupSpacePlanet") are left in the database, not shown.
 */

import { Prisma } from '@prisma/client';
import { prisma } from '@/src/lib/prisma';
import { syncPlanet } from '@/src/lib/friends/planet';
import { FriendsError } from '@/src/lib/friends/server';
import { liveShare, stage1Target, type EarthProgress } from './unlocks';
import { checkWorld, readWorld, type SavedWorld } from './workshop';

export interface WorkshopView {
    group: { id: string; name: string };
    /** "member" may edit; "viewer" only looks. */
    role: 'member' | 'viewer';
    /** Group XP, the stage 1 target, the best share reached, stage 1 done. */
    progress: EarthProgress;
    members: number;
    world: SavedWorld;
    /** 0 = never saved. */
    rev: number;
}

async function groupFor(groupId: string, playerId: string | null) {
    const group = await prisma.friendGroup.findUnique({
        where: { id: groupId },
        select: { id: true, name: true, kind: true, onMap: true, planetXp: true },
    });
    if (!group) throw new FriendsError('friends.not_member', 404);
    const member = playerId
        ? await prisma.friendGroupMember.findUnique({ where: { groupId_playerId: { groupId, playerId } }, select: { playerId: true } })
        : null;
    // A1: the old random coordinates ("posX") no longer decide anything; "Hiện trên bản đồ" does (as J4's SQL).
    const visible = group.kind === 'FRIENDS' && group.onMap;
    if (!member && !visible) throw new FriendsError('friends.not_member', 404);
    return { group, member: Boolean(member) };
}

/** Stage 1 progress from the group's XP, members and journey rows (read only: the journey page completes stages). */
async function progressOf(groupId: string, xp: number, storedPeak: number): Promise<{ progress: EarthProgress; members: number }> {
    const [members, stage1] = await Promise.all([
        prisma.friendGroupMember.count({ where: { groupId } }),
        prisma.journeyStage.findFirst({ where: { groupId, stage: 1 }, select: { completedAt: true } }),
    ]);
    const target = stage1Target(members);
    const done = Boolean(stage1?.completedAt) || xp >= target;
    const peak = Math.max(storedPeak, done ? 100 : liveShare(xp, target));
    return { progress: { xp, target, peak, done }, members };
}

export async function loadWorkshop(groupId: string, playerId: string | null): Promise<WorkshopView> {
    const { group, member } = await groupFor(groupId, playerId);
    // A member's visit brings the weeks up to date, as the group page does; a visitor reads what is stored.
    const xp = member ? (await syncPlanet(groupId)).xp : group.planetXp;
    const row = await prisma.groupPlanetWorld.findUnique({ where: { groupId } });
    const stored = readWorld(row?.world ?? null);
    const { progress, members } = await progressOf(groupId, xp, stored.peak);
    const world: SavedWorld = { ...stored, peak: progress.peak };
    if (member && row && progress.peak > stored.peak) {
        // Keep the peak without a new revision: the next save carries it too.
        await prisma.groupPlanetWorld.updateMany({ where: { groupId, rev: row.rev }, data: { world: world as unknown as Prisma.InputJsonValue } });
    }
    return { group: { id: group.id, name: group.name }, role: member ? 'member' : 'viewer', progress, members, world, rev: row?.rev ?? 0 };
}

export type SaveResult =
    | { ok: true; rev: number }
    | { ok: false; status: 400 | 403 | 409 | 413; code: string; locked?: string; xp?: number };

export async function saveWorkshop(groupId: string, playerId: string, rev: number, input: unknown): Promise<SaveResult> {
    const { member } = await groupFor(groupId, playerId);
    if (!member) return { ok: false, status: 403, code: 'workshop.viewer' };
    const { xp } = await syncPlanet(groupId);
    const before = await prisma.groupPlanetWorld.findUnique({ where: { groupId }, select: { world: true } });
    const { progress } = await progressOf(groupId, xp, readWorld(before?.world ?? null).peak);
    const checked = checkWorld(input, progress);
    if (!checked.ok) {
        if (checked.code === 'too_large') return { ok: false, status: 413, code: 'workshop.too_large' };
        if (checked.code === 'locked') return { ok: false, status: 403, code: 'workshop.locked', locked: checked.locked, xp };
        return { ok: false, status: 400, code: 'workshop.invalid' };
    }
    const world = checked.world as unknown as Prisma.InputJsonValue;
    try {
        if (rev === 0) {
            await prisma.groupPlanetWorld.create({ data: { groupId, world, updatedBy: playerId } });
            return { ok: true, rev: 1 };
        }
        const done = await prisma.groupPlanetWorld.updateMany({
            where: { groupId, rev },
            data: { world, rev: { increment: 1 }, updatedBy: playerId, updatedAt: new Date() },
        });
        if (done.count === 0) return { ok: false, status: 409, code: 'workshop.conflict' };
        return { ok: true, rev: rev + 1 };
    } catch (error) {
        // Another member saved the first world a moment ago.
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') return { ok: false, status: 409, code: 'workshop.conflict' };
        throw error;
    }
}
