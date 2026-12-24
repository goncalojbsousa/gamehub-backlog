/**
 * Family groups (server): parents follow a child's play time, set a daily
 * limit, and anyone in the family sends games to anyone else.
 *
 * Who decides what:
 *  - the group's owner names the parents ("guardian"); only a member whose
 *    birth year says 18 or more can be one;
 *  - a member under 18 turns "guided" on or off. Off: parents see no play time
 *    and their limit does not count. So a stranger who lures a child into a
 *    "family" group learns nothing until the child agrees;
 *  - a game comes with one of four ready-made lines: nobody can write to a child.
 */

import { prisma } from '@/src/lib/prisma';
import { findGame, gameLookup } from '@/src/lib/catalog/studio';
import { minAge } from '@/src/data/age-ratings';
import { blockedForMinors } from '@/src/lib/catalog/minor-blocked';
import { isMinor, safeAge } from '@/src/lib/player/age';
import { HOME_EXCLUDED } from '@/src/lib/shelves/home-excluded';
import { vnDay } from '@/src/lib/player/ids';
import { GIFTS_PER_DAY, type GiftNote } from './rules';
import { FriendsError } from './server';

const DAY_MS = 86_400_000;
const asDate = (day: string) => new Date(`${day}T00:00:00.000Z`);

interface Person {
    playerId: string;
    userId: string | null;
    nickname: string;
    role: string;
    guardian: boolean;
    guided: boolean;
    dailyMinutes: number | null;
    birthYear: number | null;
    /** Sign-in email of a member's account; null for a guest. Shown only inside a family group. */
    email: string | null;
}

/** Every member of a FAMILY group `playerId` belongs to; 404 otherwise. */
async function family(groupId: string, playerId: string): Promise<Person[]> {
    const group = await prisma.friendGroup.findUnique({
        where: { id: groupId },
        select: {
            kind: true,
            members: {
                orderBy: { joinedAt: 'asc' },
                select: {
                    playerId: true, nickname: true, role: true, guardian: true, guided: true, dailyMinutes: true,
                    player: { select: { userId: true, user: { select: { birthYear: true, email: true } } } },
                },
            },
        },
    });
    if (!group || group.kind !== 'FAMILY' || !group.members.some((m) => m.playerId === playerId)) throw new FriendsError('friends.not_member', 404);
    return group.members.map(({ player, ...m }) => ({ ...m, userId: player.userId, birthYear: player.user?.birthYear ?? null, email: player.user?.email ?? null }));
}

const isChild = (p: Person) => isMinor(p.birthYear);
const isAdult = (p: Person) => p.birthYear !== null && !isMinor(p.birthYear);

export interface ChildTime {
    todayMs: number;
    /** Oldest first, seven days ending today (Vietnam days). */
    week: { day: string; ms: number }[];
    games: { gameSlug: string; title: string; ms: number }[];
}

/** Play time of each account, summed over all of its players. */
async function playTime(people: Person[]): Promise<Map<string, ChildTime>> {
    const users = people.flatMap((p) => (p.userId ? [p.userId] : []));
    if (!users.length) return new Map();
    const players = await prisma.player.findMany({ where: { userId: { in: users } }, select: { id: true, userId: true } });
    const userOf = new Map(players.map((p) => [p.id, p.userId as string]));
    const days = Array.from({ length: 7 }, (_, i) => vnDay(new Date(Date.now() - (6 - i) * DAY_MS)));
    const ids = players.map((p) => p.id);
    const [perDay, perGame, games] = await Promise.all([
        prisma.playerDay.findMany({ where: { playerId: { in: ids }, day: { gte: asDate(days[0]), lte: asDate(days[6]) } }, select: { playerId: true, day: true, playMs: true } }),
        prisma.playerGameDay.findMany({ where: { playerId: { in: ids }, day: asDate(days[6]), playMs: { gt: 0 } }, select: { playerId: true, gameSlug: true, playMs: true } }),
        gameLookup(),
    ]);
    const out = new Map<string, ChildTime>();
    for (const p of people) {
        const byDay = new Map<string, number>();
        for (const r of perDay) {
            const day = r.day.toISOString().slice(0, 10);
            if (userOf.get(r.playerId) === p.userId) byDay.set(day, (byDay.get(day) ?? 0) + Number(r.playMs));
        }
        const byGame = new Map<string, number>();
        for (const r of perGame) if (userOf.get(r.playerId) === p.userId) byGame.set(r.gameSlug, (byGame.get(r.gameSlug) ?? 0) + Number(r.playMs));
        out.set(p.playerId, {
            todayMs: byDay.get(days[6]) ?? 0,
            week: days.map((day) => ({ day, ms: byDay.get(day) ?? 0 })),
            games: [...byGame].map(([gameSlug, ms]) => ({ gameSlug, title: games.getAny(gameSlug)?.title ?? gameSlug, ms })).sort((a, b) => b.ms - a.ms).slice(0, 5),
        });
    }
    return out;
}

export interface FamilyMember {
    playerId: string;
    nickname: string;
    /** Sign-in email, so the family knows who is who; null for a guest. */
    email: string | null;
    me: boolean;
    guardian: boolean;
    /** Under 18; null for a viewer who is neither a parent, the owner nor this member. */
    child: boolean | null;
    /** The viewer is the owner and may name this member a parent. */
    canBeGuardian: boolean;
    guided: boolean;
    dailyMinutes: number | null;
    time: ChildTime | null;
}

export interface Gift {
    id: string;
    game: { id: string; title: string; image: string } | null;
    note: GiftNote;
    from: string;
    to: string;
    /** The viewer sent it. */
    sent: boolean;
    createdAt: string;
    /** The receiver has opened the game since. */
    played: boolean;
    closed: boolean;
}

export async function familyView(groupId: string, playerId: string): Promise<{ owner: boolean; guardian: boolean; members: FamilyMember[]; gifts: Gift[] }> {
    const people = await family(groupId, playerId);
    const me = people.find((p) => p.playerId === playerId)!;
    const owner = me.role === 'OWNER';
    const seen = me.guardian ? people.filter((p) => p.guided && isChild(p)) : [];
    const [time, gifts] = await Promise.all([playTime(seen), giftsOf(playerId, groupId)]);
    const members = people.map((p): FamilyMember => {
        const mine = p.playerId === playerId;
        const told = mine || owner || me.guardian;
        return {
            playerId: p.playerId,
            nickname: p.nickname,
            email: p.email,
            me: mine,
            guardian: p.guardian,
            child: told ? isChild(p) : null,
            canBeGuardian: owner && isAdult(p),
            guided: told && p.guided,
            dailyMinutes: told && p.guided ? p.dailyMinutes : null,
            time: time.get(p.playerId) ?? null,
        };
    });
    return { owner, guardian: me.guardian, members, gifts };
}

export type FamilyPatch = { guided: boolean } | { playerId: string; guardian: boolean } | { playerId: string; dailyMinutes: number };

export async function updateFamily(groupId: string, playerId: string, patch: FamilyPatch): Promise<void> {
    const people = await family(groupId, playerId);
    const me = people.find((p) => p.playerId === playerId)!;
    const target = 'playerId' in patch ? people.find((p) => p.playerId === patch.playerId) : me;
    if (!target) throw new FriendsError('friends.not_member', 404);
    let data: { guided?: boolean; guardian?: boolean; dailyMinutes?: number };
    if ('guided' in patch) {
        if (patch.guided && !isChild(me)) throw new FriendsError('family.only_child', 403);
        data = { guided: patch.guided };
    } else if ('guardian' in patch) {
        if (me.role !== 'OWNER') throw new FriendsError('friends.forbidden', 403);
        if (patch.guardian && !isAdult(target)) throw new FriendsError('family.only_adult', 403);
        data = patch.guardian ? { guardian: true, guided: false } : { guardian: false };
    } else {
        if (!me.guardian || !isChild(target) || !target.guided) throw new FriendsError('friends.forbidden', 403);
        data = { dailyMinutes: patch.dailyMinutes };
    }
    await prisma.friendGroupMember.update({ where: { groupId_playerId: { groupId, playerId: target.playerId } }, data });
}

/** Games sent to or by this player in the last 30 days, newest first. */
async function giftsOf(playerId: string, groupId?: string): Promise<Gift[]> {
    const rows = await prisma.familyGameGift.findMany({
        where: { groupId, createdAt: { gt: new Date(Date.now() - 30 * DAY_MS) }, OR: [{ toPlayerId: playerId }, { fromPlayerId: playerId }] },
        orderBy: { createdAt: 'desc' },
        take: 30,
        include: { from: { select: { nickname: true } }, to: { select: { nickname: true } } },
    });
    if (!rows.length) return [];
    const [stats, games] = await Promise.all([
        prisma.playerGameStat.findMany({
            where: { playerId: { in: [...new Set(rows.map((r) => r.toPlayerId))] }, gameSlug: { in: [...new Set(rows.map((r) => r.gameSlug))] } },
            select: { playerId: true, gameSlug: true, lastPlayedAt: true },
        }),
        gameLookup(),
    ]);
    const last = new Map(stats.map((s) => [`${s.playerId} ${s.gameSlug}`, s.lastPlayedAt]));
    return rows.map((r) => {
        const game = games.get(r.gameSlug);
        const at = last.get(`${r.toPlayerId} ${r.gameSlug}`);
        return {
            id: r.id,
            game: game ? { id: game.id, title: game.title, image: game.image } : null,
            note: r.note as GiftNote,
            from: r.from.nickname,
            to: r.to.nickname,
            sent: r.fromPlayerId === playerId,
            createdAt: r.createdAt.toISOString(),
            played: at !== undefined && at >= r.createdAt,
            closed: r.closedAt !== null,
        };
    });
}

export interface FamilyInbox {
    /** Waiting for me, for the home page: not played yet, not put away, no dice game (rule A2; the family page lists them all). */
    gifts: Gift[];
    /** Everyone I can send a game to. */
    people: { groupId: string; group: string; playerId: string; nickname: string }[];
}

export async function familyInbox(playerId: string): Promise<FamilyInbox> {
    const groups = await prisma.friendGroup.findMany({
        where: { kind: 'FAMILY', members: { some: { playerId } } },
        select: { id: true, name: true, members: { where: { playerId: { not: playerId } }, orderBy: { joinedAt: 'asc' }, select: { playerId: true, nickname: true } } },
    });
    if (!groups.length) return { gifts: [], people: [] };
    return {
        gifts: (await giftsOf(playerId)).filter((g) => !g.sent && !g.closed && !g.played && g.game && !HOME_EXCLUDED.has(g.game.id)),
        people: groups.flatMap((g) => g.members.map((m) => ({ groupId: g.id, group: g.name, ...m }))),
    };
}

export async function sendGift(playerId: string, gift: { groupId: string; to: string; gameSlug: string; note: GiftNote }): Promise<void> {
    const people = await family(gift.groupId, playerId);
    const to = people.find((p) => p.playerId === gift.to);
    if (!to || to.playerId === playerId) throw new FriendsError('friends.not_member', 404);
    // Rule A2: a waiting gift shows on the receiver's home page, where dice games are not offered.
    if (HOME_EXCLUDED.has(gift.gameSlug)) throw new FriendsError('family.dice_game', 403);
    const [game, curation] = await Promise.all([
        findGame(gift.gameSlug),
        prisma.gameCuration.findUnique({ where: { gameSlug: gift.gameSlug }, select: { shelf: true, ageRating: true } }),
    ]);
    if (!game || curation?.shelf === 'HIDDEN' || curation?.shelf === 'REMOVED') throw new FriendsError('family.no_game', 404);
    // No birth year (a guest): only 18+ games are held back, as on the play page.
    const need = minAge(game, curation?.ageRating);
    if (to.birthYear === null ? need >= 18 : safeAge(to.birthYear) < need) throw new FriendsError('family.too_old', 403);
    // A host under-18s cannot open here (minor-blocked.ts): the gift would lead to a closed door.
    if (isMinor(to.birthYear) && blockedForMinors(game.url)) throw new FriendsError('family.too_old', 403);
    await prisma.$transaction(async (tx) => {
        // One sender at a time, so the daily cap holds.
        await tx.$queryRaw`SELECT "id" FROM "Player" WHERE "id" = ${playerId}::uuid FOR UPDATE`;
        const today = await tx.familyGameGift.count({ where: { groupId: gift.groupId, fromPlayerId: playerId, createdAt: { gt: new Date(Date.now() - DAY_MS) } } });
        if (today >= GIFTS_PER_DAY) throw new FriendsError('friends.slow_down', 429);
        // The same game again replaces the one still waiting.
        await tx.familyGameGift.updateMany({ where: { groupId: gift.groupId, toPlayerId: gift.to, gameSlug: game.id, closedAt: null }, data: { closedAt: new Date() } });
        await tx.familyGameGift.create({ data: { groupId: gift.groupId, fromPlayerId: playerId, toPlayerId: gift.to, gameSlug: game.id, note: gift.note } });
    });
}

/** The receiver puts a game away. */
export async function closeGift(id: string, playerId: string): Promise<void> {
    const { count } = await prisma.familyGameGift.updateMany({ where: { id, toPlayerId: playerId, closedAt: null }, data: { closedAt: new Date() } });
    if (!count) throw new FriendsError('friends.invalid', 404);
}
