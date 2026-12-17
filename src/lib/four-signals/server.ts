/**
 * "Bốn tín hiệu" on the server (docs/nghiep-vu/28-chien-dich-bon-tin-hieu.md).
 *
 *  - Progress is read from what players already do: rounds ("PlayerDay"), first rounds of a game
 *    ("PlayerGameDay"), journey stages ("JourneyStage"), Earth entries (group XP), members joining,
 *    chapter 3 answers. Nothing here asks anyone to pay or to be awake at a given minute.
 *  - When a chapter's rule is met, a "FourSignalsDecode" row is written; the database checks the
 *    chapter has started with its own clock (and re-checks chapters 1 and 3). A word once decoded
 *    stays decoded.
 *  - Members of a group read their group's numbers; nobody outside a group sees anything of it.
 *    A family group is never named in anything public.
 *  - Before the migration is applied every read fails softly: the page shows the calendar only.
 */

import { prisma } from '@/src/lib/prisma';
import { readWorld } from '@/src/lib/planet/workshop';
import { liveShare, stage1Target, unlockProgress } from '@/src/lib/planet/unlocks';
import type { ShipKind } from '@/src/lib/journey/stages';
import {
    CHAPTERS,
    SPARKS_PER_DAY,
    chapterEndMs,
    chapterOf,
    chapterPhase,
    chapterStartMs,
    daysTakenPart,
    decodeCloseMs,
    expansionNeed,
    expansionSteps,
    fireTarget,
    lettersOf,
    QUIZ_DAYS_NEED,
    sparks,
    sparksOn,
    vnDayAt,
    type DayRounds,
    type ExpansionParts,
} from './campaign';
import { ORBIT_BADGE_READY, orbitBadgeHolders, planPiecesTotal } from './orbit-badge';

export type Letters = [boolean, boolean, boolean, boolean];

export interface ShipView {
    kind: ShipKind;
    groupId: string | null;
    /** The group's name (members only read this); null for a player's own ship. */
    name: string | null;
    family: boolean;
    members: number;
    fire: { sparks: number; target: number; mineToday: number; perDay: number };
    expansion: { steps: number; need: number; parts: ExpansionParts };
    quiz: { days: number; need: number };
    /** Members with "Nhà quỹ đạo"; null until the week's code is plugged in. */
    orbit: number | null;
    decoded: Letters;
}

export interface FourSignalsView {
    now: string;
    signedIn: boolean;
    personal: ShipView | null;
    groups: ShipView[];
    letters: Letters;
    orbitReady: boolean;
    /** Khối Lạnh: plan pieces of all Game9K (a real count), null until the lab week is plugged in. */
    planPieces: number | null;
    /** True when the numbers could not be read (e.g. the migration is not applied yet). */
    unavailable?: boolean;
}

const day = (d: string) => new Date(`${d}T00:00:00.000Z`);
const iso = (d: Date) => d.toISOString().slice(0, 10);
const NONE: Letters = [false, false, false, false];

interface GroupRow {
    id: string;
    name: string;
    kind: string;
    planetXp: number;
    createdAt: Date;
    members: { playerId: string; role: string; joinedAt: Date }[];
}

/** Entries of a group's Earth open now (read only; the group page keeps the XP up to date). */
async function earthOpen(groups: readonly GroupRow[]): Promise<Map<string, number>> {
    const ids = groups.map((g) => g.id);
    if (!ids.length) return new Map();
    const [worlds, stage1] = await Promise.all([
        prisma.groupPlanetWorld.findMany({ where: { groupId: { in: ids } }, select: { groupId: true, world: true } }),
        prisma.journeyStage.findMany({ where: { groupId: { in: ids }, stage: 1, completedAt: { not: null } }, select: { groupId: true } }),
    ]);
    const peakOf = new Map(worlds.map((w) => [w.groupId, readWorld(w.world).peak]));
    const done = new Set(stage1.map((s) => s.groupId));
    return new Map(
        groups.map((g) => {
            const target = stage1Target(g.members.length);
            const finished = done.has(g.id) || g.planetXp >= target;
            const peak = Math.max(peakOf.get(g.id) ?? 0, finished ? 100 : liveShare(g.planetXp, target));
            return [g.id, unlockProgress({ xp: g.planetXp, target, peak, done: finished }).done];
        })
    );
}

/** Keep each group's Earth count before chapter 2; from 28/12 a missing one is written once. */
async function keepEarthBase(open: Map<string, number>, now: number): Promise<Map<string, number>> {
    const ids = [...open.keys()];
    if (!ids.length) return new Map();
    if (now < chapterStartMs(3)) {
        const before = now < chapterStartMs(2);
        for (const [groupId, opened] of open) {
            await (before
                ? prisma.$executeRaw`
                    INSERT INTO "FourSignalsEarthBase" ("groupId", "opened") VALUES (${groupId}::uuid, ${opened})
                    ON CONFLICT ("groupId") DO UPDATE SET "opened" = EXCLUDED."opened"`
                : prisma.$executeRaw`
                    INSERT INTO "FourSignalsEarthBase" ("groupId", "opened") VALUES (${groupId}::uuid, ${opened})
                    ON CONFLICT ("groupId") DO NOTHING`
            ).catch(() => 0);
        }
    }
    const rows = await prisma.fourSignalsEarthBase.findMany({ where: { groupId: { in: ids } }, select: { groupId: true, opened: true } });
    return new Map(rows.map((r) => [r.groupId, r.opened]));
}

/**
 * Everything the campaign page and the group card show for one player. `write` is false for the
 * test clock (screenshots): nothing is stored then, since the database keeps its own clock.
 */
export async function fourSignalsFor(playerId: string, opts: { now?: Date; groupId?: string | null; write?: boolean } = {}): Promise<FourSignalsView> {
    const now = (opts.now ?? new Date()).getTime();
    const write = opts.write ?? true;
    const today = vnDayAt(now);
    const c1 = chapterOf(1)!;
    const c2 = chapterOf(2)!;
    const c3 = chapterOf(3)!;
    const open = (n: number) => chapterPhase(n, now) !== 'locked';

    const memberships = await prisma.friendGroupMember.findMany({
        where: { playerId, ...(opts.groupId ? { groupId: opts.groupId } : {}) },
        orderBy: { joinedAt: 'asc' },
        select: {
            group: {
                select: { id: true, name: true, kind: true, planetXp: true, createdAt: true, members: { select: { playerId: true, role: true, joinedAt: true } } },
            },
        },
    });
    const groups: GroupRow[] = memberships.map((m) => m.group);
    const players = [...new Set([playerId, ...groups.flatMap((g) => g.members.map((m) => m.playerId))])];
    const groupIds = groups.map((g) => g.id);

    const [roundRows, newGames, stages, answers, decodes, holders] = await Promise.all([
        open(1)
            ? prisma.playerDay.findMany({ where: { playerId: { in: players }, day: { gte: day(c1.start), lte: day(c1.end) } }, select: { playerId: true, day: true, rounds: true } })
            : Promise.resolve([]),
        open(2)
            ? prisma.$queryRaw<{ playerId: string; n: number }[]>`
                SELECT g."playerId"::text AS "playerId", count(DISTINCT g."gameSlug")::int AS n
                  FROM "PlayerGameDay" g
                 WHERE g."playerId" = ANY(${players}::uuid[]) AND g."day" BETWEEN ${c2.start}::date AND ${c2.end}::date
                   AND NOT EXISTS (SELECT 1 FROM "PlayerGameDay" e WHERE e."playerId" = g."playerId" AND e."gameSlug" = g."gameSlug" AND e."day" < ${c2.start}::date)
                 GROUP BY 1`
            : Promise.resolve([]),
        open(2)
            ? prisma.journeyStage.findMany({
                  where: {
                      OR: [{ groupId: { in: groupIds } }, { playerId: { in: players } }],
                      completedAt: { gte: new Date(chapterStartMs(2)), lt: new Date(chapterEndMs(2)) },
                  },
                  select: { groupId: true, playerId: true },
              })
            : Promise.resolve([]),
        open(3)
            ? prisma.fourSignalsAnswer.findMany({ where: { playerId: { in: players }, day: { gte: day(c3.start), lte: day(c3.end) } }, select: { playerId: true, day: true } })
            : Promise.resolve([]),
        prisma.fourSignalsDecode.findMany({ where: { OR: [{ groupId: { in: groupIds } }, { playerId }] }, select: { groupId: true, playerId: true, chapter: true } }),
        open(4) ? orbitBadgeHolders(players) : Promise.resolve(null),
    ]);

    const rounds: DayRounds[] = roundRows.map((r) => ({ playerId: r.playerId, day: iso(r.day), rounds: r.rounds }));
    const newGameBy = new Map(newGames.map((r) => [r.playerId, Number(r.n)]));
    const soloStage = new Set(stages.filter((s) => s.playerId).map((s) => s.playerId!));
    const groupStage = new Set(stages.filter((s) => s.groupId).map((s) => s.groupId!));
    const answerDays = new Map<string, string[]>();
    for (const a of answers) answerDays.set(a.playerId, [...(answerDays.get(a.playerId) ?? []), iso(a.day)]);

    let earthNow = new Map<string, number>();
    let earthBase = new Map<string, number>();
    // Earth entries only matter until chapter 2 ends (its base is kept from the week before).
    if (now < chapterEndMs(2)) {
        earthNow = await earthOpen(groups);
        earthBase = write ? await keepEarthBase(earthNow, now).catch(() => new Map<string, number>()) : new Map();
    }

    const expanded = (id: string) => (newGameBy.get(id) ?? 0) > 0 || soloStage.has(id);
    const decodedOf = (key: { groupId?: string; playerId?: string }): Letters => {
        const out: Letters = [...NONE];
        for (const d of decodes) if ((key.groupId && d.groupId === key.groupId) || (key.playerId && d.playerId === key.playerId)) out[d.chapter - 1] = true;
        return out;
    };

    const ship = (kind: ShipKind, ids: string[], g: GroupRow | null): ShipView => {
        const mine = rounds.filter((r) => ids.includes(r.playerId));
        const parts: ExpansionParts = g
            ? {
                  membersExpanded: ids.filter(expanded).length,
                  earthOpened: chapterPhase(2, now) === 'live' ? Math.max(0, (earthNow.get(g.id) ?? 0) - (earthBase.get(g.id) ?? earthNow.get(g.id) ?? 0)) : 0,
                  groupStages: groupStage.has(g.id) ? 1 : 0,
                  newMembers: g.members.filter((m) => m.role !== 'OWNER' && m.joinedAt.getTime() >= chapterStartMs(2) && m.joinedAt.getTime() < chapterEndMs(2) && m.joinedAt.getTime() > g.createdAt.getTime() + 60_000).length,
              }
            : { membersExpanded: expanded(playerId) ? 1 : 0, earthOpened: 0, groupStages: 0, newMembers: 0 };
        const holderCount = holders ? ids.filter((id) => holders.has(id)).length : null;
        return {
            kind,
            groupId: g?.id ?? null,
            name: g?.name ?? null,
            family: g?.kind === 'FAMILY',
            members: ids.length,
            fire: { sparks: sparks(mine), target: fireTarget(kind, ids.length), mineToday: sparksOn(rounds, playerId, today), perDay: SPARKS_PER_DAY },
            expansion: { steps: expansionSteps(parts), need: expansionNeed(kind, ids.length), parts },
            quiz: { days: daysTakenPart(ids.flatMap((id) => answerDays.get(id) ?? [])), need: QUIZ_DAYS_NEED },
            orbit: holderCount,
            decoded: g ? decodedOf({ groupId: g.id }) : decodedOf({ playerId }),
        };
    };

    const personal = ship('PLAYER', [playerId], null);
    const groupShips = groups.map((g) => ship('GROUP', g.members.map((m) => m.playerId), g));

    // Write the words whose rule is met (the database refuses a chapter not started yet).
    if (write && now < decodeCloseMs()) {
        for (const s of [personal, ...groupShips]) {
            const met: boolean[] = [
                s.fire.sparks >= s.fire.target,
                s.expansion.steps >= s.expansion.need,
                s.quiz.days >= s.quiz.need,
                (s.orbit ?? 0) > 0,
            ];
            for (const c of CHAPTERS) {
                const i = c.n - 1;
                if (s.decoded[i] || !met[i] || !open(c.n)) continue;
                const done = await (s.groupId
                    ? prisma.$executeRaw`INSERT INTO "FourSignalsDecode" ("groupId", "chapter") VALUES (${s.groupId}::uuid, ${c.n})
                        ON CONFLICT ("groupId", "chapter") WHERE "groupId" IS NOT NULL DO NOTHING`
                    : prisma.$executeRaw`INSERT INTO "FourSignalsDecode" ("playerId", "chapter") VALUES (${playerId}::uuid, ${c.n})
                        ON CONFLICT ("playerId", "chapter") WHERE "playerId" IS NOT NULL DO NOTHING`
                ).then(
                    () => true,
                    () => false
                );
                if (done) s.decoded[i] = true;
            }
        }
    }

    const own4 = holders ? holders.has(playerId) : false;
    const letters = lettersOf([personal.decoded, ...groupShips.map((s) => s.decoded)], own4);
    const planPieces = open(4) ? await planPiecesTotal().catch(() => null) : null;
    return { now: new Date(now).toISOString(), signedIn: true, personal, groups: groupShips, letters, orbitReady: ORBIT_BADGE_READY, planPieces };
}

/** The words a player has (badge, share cards). Reads stored decodes only. */
export async function lettersOfPlayer(playerId: string): Promise<Letters> {
    const memberships = await prisma.friendGroupMember.findMany({ where: { playerId }, select: { groupId: true } });
    const rows = await prisma.fourSignalsDecode.findMany({
        where: { OR: [{ playerId }, { groupId: { in: memberships.map((m) => m.groupId) } }] },
        select: { chapter: true },
    });
    const out: Letters = [...NONE];
    for (const r of rows) out[r.chapter - 1] = true;
    const holders = await orbitBadgeHolders([playerId]);
    if (holders?.has(playerId)) out[3] = true;
    return out;
}

/** A word card a player may share: one they decoded. */
export async function shareableSignal(playerId: string, chapter: number): Promise<boolean> {
    if (!Number.isInteger(chapter) || chapter < 1 || chapter > 4) return false;
    return (await lettersOfPlayer(playerId))[chapter - 1];
}

/** Groups whose Earth carries the "Bốn tín hiệu" dish (all four words). */
export async function signalDecorGroups(groupIds: readonly string[]): Promise<Set<string>> {
    if (!groupIds.length) return new Set();
    const rows = await prisma.fourSignalsDecode.groupBy({ by: ['groupId'], where: { groupId: { in: [...groupIds] } }, _count: { chapter: true } });
    return new Set(rows.filter((r) => r.groupId && r._count.chapter >= 4).map((r) => r.groupId!));
}

/** The view of a visitor who is not signed in (or before the migration): the calendar only. */
export function emptyView(now: Date, signedIn: boolean, unavailable = false): FourSignalsView {
    return { now: now.toISOString(), signedIn, personal: null, groups: [], letters: [...NONE], orbitReady: ORBIT_BADGE_READY, planPieces: null, ...(unavailable ? { unavailable } : {}) };
}
