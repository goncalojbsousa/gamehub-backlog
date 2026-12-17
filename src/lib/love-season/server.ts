/**
 * "Mùa Yêu Thương" on the server (docs/nghiep-vu/28-mua-yeu-thuong.md).
 *
 *  - Progress is read from what players already do: rounds ("PlayerDay"), games played per day
 *    ("PlayerGameDay": a first round of a game, two members on the same game the same day), members
 *    joining a group, chapter 3 answers. Nothing here asks about belief or asks anyone to pay or to be
 *    awake at a given minute.
 *  - When a chapter's rule is met, a "LoveSeasonChapter" row is written; the database checks the
 *    chapter has started with its own clock (and re-checks chapters 1 and 3). Done stays done.
 *  - Members of a group read their group's numbers; nobody outside a group sees anything of it.
 *  - Before the migration is applied every read fails softly: the page shows the calendar only.
 */

import { prisma } from '@/src/lib/prisma';
import type { ShipKind } from '@/src/lib/journey/stages';
import {
    CHAPTERS,
    QUIZ_DAYS_NEED,
    SPARKS_PER_DAY,
    chapterEndMs,
    chapterOf,
    chapterPhase,
    chapterStartMs,
    chaptersOf,
    daysTakenPart,
    doneCloseMs,
    fireTarget,
    loveNeed,
    loveSteps,
    sparks,
    sparksOn,
    vnDayAt,
    type DayRounds,
    type LoveParts,
} from './campaign';
import { ORBIT_BADGE_READY, hasOrbitBadge } from './orbit-badge';

export type Done = [boolean, boolean, boolean];

export interface ShipView {
    kind: ShipKind;
    groupId: string | null;
    /** The group's name (members only read this); null for a player's own ship. */
    name: string | null;
    family: boolean;
    members: number;
    fire: { sparks: number; target: number; mineToday: number; perDay: number };
    love: { steps: number; need: number; parts: LoveParts };
    quiz: { days: number; need: number };
    done: Done;
}

export interface SeasonView {
    now: string;
    signedIn: boolean;
    personal: ShipView | null;
    groups: ShipView[];
    done: Done;
    /** "Nhà quỹ đạo" of the orbit lab (an extra next to chapter 3); null until the lab is plugged in. */
    orbitBadge: boolean | null;
    /** True when the numbers could not be read (e.g. the migration is not applied yet). */
    unavailable?: boolean;
}

const day = (d: string) => new Date(`${d}T00:00:00.000Z`);
const iso = (d: Date) => d.toISOString().slice(0, 10);
const NONE: Done = [false, false, false];

interface GroupRow {
    id: string;
    name: string;
    kind: string;
    createdAt: Date;
    members: { playerId: string; role: string; joinedAt: Date }[];
}

/**
 * Everything the event page and the group card show for one player. `write` is false for the test
 * clock (screenshots): nothing is stored then, since the database keeps its own clock.
 */
export async function seasonFor(playerId: string, opts: { now?: Date; groupId?: string | null; write?: boolean } = {}): Promise<SeasonView> {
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
        select: { group: { select: { id: true, name: true, kind: true, createdAt: true, members: { select: { playerId: true, role: true, joinedAt: true } } } } },
    });
    const groups: GroupRow[] = memberships.map((m) => m.group);
    const players = [...new Set([playerId, ...groups.flatMap((g) => g.members.map((m) => m.playerId))])];
    const groupIds = groups.map((g) => g.id);

    const [roundRows, newGames, together, answers, rows, badge] = await Promise.all([
        open(1)
            ? prisma.playerDay.findMany({ where: { playerId: { in: players }, day: { gte: day(c1.start), lte: day(c1.end) } }, select: { playerId: true, day: true, rounds: true } })
            : Promise.resolve([]),
        // A first round of a game the player never played before, during 28/12–02/01.
        open(2)
            ? prisma.$queryRaw<{ playerId: string; n: number }[]>`
                SELECT g."playerId"::text AS "playerId", count(DISTINCT g."gameSlug")::int AS n
                  FROM "PlayerGameDay" g
                 WHERE g."playerId" = ANY(${players}::uuid[]) AND g."day" BETWEEN ${c2.start}::date AND ${c2.end}::date
                   AND NOT EXISTS (SELECT 1 FROM "PlayerGameDay" e WHERE e."playerId" = g."playerId" AND e."gameSlug" = g."gameSlug" AND e."day" < ${c2.start}::date)
                 GROUP BY 1`
            : Promise.resolve([]),
        // Two members of a group on the same game the same day, during 28/12–02/01.
        open(2) && groupIds.length
            ? prisma.$queryRaw<{ groupId: string }[]>`
                SELECT DISTINCT m."groupId"::text AS "groupId"
                  FROM "FriendGroupMember" m
                  JOIN "PlayerGameDay" g ON g."playerId" = m."playerId"
                 WHERE m."groupId" = ANY(${groupIds}::uuid[]) AND g."day" BETWEEN ${c2.start}::date AND ${c2.end}::date
                 GROUP BY m."groupId", g."day", g."gameSlug"
                HAVING count(DISTINCT m."playerId") >= 2`
            : Promise.resolve([]),
        open(3)
            ? prisma.loveSeasonAnswer.findMany({ where: { playerId: { in: players }, day: { gte: day(c3.start), lte: day(c3.end) } }, select: { playerId: true, day: true } })
            : Promise.resolve([]),
        prisma.loveSeasonChapter.findMany({ where: { OR: [{ groupId: { in: groupIds } }, { playerId }] }, select: { groupId: true, playerId: true, chapter: true } }),
        open(3) ? hasOrbitBadge(playerId).catch(() => null) : Promise.resolve(null),
    ]);

    const rounds: DayRounds[] = roundRows.map((r) => ({ playerId: r.playerId, day: iso(r.day), rounds: r.rounds }));
    const newGameBy = new Map(newGames.map((r) => [r.playerId, Number(r.n)]));
    const togetherSet = new Set(together.map((r) => r.groupId));
    const answerDays = new Map<string, string[]>();
    for (const a of answers) answerDays.set(a.playerId, [...(answerDays.get(a.playerId) ?? []), iso(a.day)]);

    const doneOf = (key: { groupId?: string; playerId?: string }): Done => {
        const out: Done = [...NONE];
        for (const d of rows) if ((key.groupId && d.groupId === key.groupId) || (key.playerId && d.playerId === key.playerId)) out[d.chapter - 1] = true;
        return out;
    };

    const ship = (kind: ShipKind, ids: string[], g: GroupRow | null): ShipView => {
        const parts: LoveParts = {
            membersTriedNew: ids.filter((id) => (newGameBy.get(id) ?? 0) > 0).length,
            playedTogether: g && togetherSet.has(g.id) ? 1 : 0,
            newMembers: g
                ? g.members.filter((m) => m.role !== 'OWNER' && m.joinedAt.getTime() >= chapterStartMs(2) && m.joinedAt.getTime() < chapterEndMs(2) && m.joinedAt.getTime() > g.createdAt.getTime() + 60_000).length
                : 0,
        };
        return {
            kind,
            groupId: g?.id ?? null,
            name: g?.name ?? null,
            family: g?.kind === 'FAMILY',
            members: ids.length,
            fire: { sparks: sparks(rounds.filter((r) => ids.includes(r.playerId))), target: fireTarget(kind, ids.length), mineToday: sparksOn(rounds, playerId, today), perDay: SPARKS_PER_DAY },
            love: { steps: loveSteps(parts), need: loveNeed(kind, ids.length), parts },
            quiz: { days: daysTakenPart(ids.flatMap((id) => answerDays.get(id) ?? [])), need: QUIZ_DAYS_NEED },
            done: g ? doneOf({ groupId: g.id }) : doneOf({ playerId }),
        };
    };

    const personal = ship('PLAYER', [playerId], null);
    const groupShips = groups.map((g) => ship('GROUP', g.members.map((m) => m.playerId), g));

    // Write the chapters whose rule is met (the database refuses a chapter not started yet).
    if (write && now < doneCloseMs()) {
        for (const s of [personal, ...groupShips]) {
            const met = [s.fire.sparks >= s.fire.target, s.love.steps >= s.love.need, s.quiz.days >= s.quiz.need];
            for (const c of CHAPTERS) {
                const i = c.n - 1;
                if (s.done[i] || !met[i] || !open(c.n)) continue;
                const ok = await (s.groupId
                    ? prisma.$executeRaw`INSERT INTO "LoveSeasonChapter" ("groupId", "chapter") VALUES (${s.groupId}::uuid, ${c.n})
                        ON CONFLICT ("groupId", "chapter") WHERE "groupId" IS NOT NULL DO NOTHING`
                    : prisma.$executeRaw`INSERT INTO "LoveSeasonChapter" ("playerId", "chapter") VALUES (${playerId}::uuid, ${c.n})
                        ON CONFLICT ("playerId", "chapter") WHERE "playerId" IS NOT NULL DO NOTHING`
                ).then(
                    () => true,
                    () => false
                );
                if (ok) s.done[i] = true;
            }
        }
    }

    const done = chaptersOf([personal.done, ...groupShips.map((s) => s.done)]);
    return { now: new Date(now).toISOString(), signedIn: true, personal, groups: groupShips, done, orbitBadge: ORBIT_BADGE_READY ? badge : null };
}

/** The chapters a player has done (badge, share cards). Reads stored rows only. */
export async function chaptersOfPlayer(playerId: string): Promise<Done> {
    const memberships = await prisma.friendGroupMember.findMany({ where: { playerId }, select: { groupId: true } });
    const rows = await prisma.loveSeasonChapter.findMany({
        where: { OR: [{ playerId }, { groupId: { in: memberships.map((m) => m.groupId) } }] },
        select: { chapter: true },
    });
    const out: Done = [...NONE];
    for (const r of rows) out[r.chapter - 1] = true;
    return out;
}

/** A chapter card a player may share: one they completed. */
export async function shareableChapter(playerId: string, chapter: number): Promise<boolean> {
    if (!Number.isInteger(chapter) || chapter < 1 || chapter > 3) return false;
    return (await chaptersOfPlayer(playerId))[chapter - 1];
}

/** The view of a visitor who is not signed in (or before the migration): the calendar only. */
export function emptyView(now: Date, signedIn: boolean, unavailable = false): SeasonView {
    return { now: now.toISOString(), signedIn, personal: null, groups: [], done: [...NONE], orbitBadge: null, ...(unavailable ? { unavailable } : {}) };
}
