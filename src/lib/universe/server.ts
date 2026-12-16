/**
 * S2 · 9K universe (server; no auth imports — routes resolve the player).
 *
 * Reads the planet columns of FriendGroup (written by S1) and never writes them.
 * Hearts, Hành tinh tuần and reports are S2's tables (migration 20261221090000_universe_hearts);
 * the database enforces 3 hearts a week, one per planet, none to your own group.
 * Nothing here returns a member's nickname, email or player id.
 */
import { Prisma } from '@prisma/client';
import { prisma } from '@/src/lib/prisma';
import { gameLookup } from '@/src/lib/catalog/studio';
import {
    GROUP_GAME_DAYS,
    GROUP_GAME_MIN_PLAYERS,
    HEARTS_PER_WEEK,
    PAGE_SIZE,
    heartError,
    planetTheme,
    shownMembers,
    weekOf,
    type GroupGame,
    type PlanetVisit,
    type PublicPlanet,
    type ReportReason,
    type UniversePage,
    type UniverseSort,
    type WeekPlanet,
} from './rules';

export class UniverseError extends Error {
    constructor(public code: string, public status: number) {
        super(code);
    }
}

interface PlanetRow {
    id: string;
    name: string;
    planetTheme: string | null;
    planetLevel: number;
    posX: number;
    posY: number;
    posZ: number;
    members: number;
    hearts: number;
}

/** Only friend groups that turned the map on and have a place: a family group never shows. */
const VISIBLE = Prisma.sql`g."kind" = 'FRIENDS' AND g."onMap" AND g."posX" IS NOT NULL`;

const weekDate = (week: string) => new Date(`${week}T00:00:00Z`);

function toPublic(r: PlanetRow, mine: Set<string>, hearted: Set<string>): PublicPlanet {
    return {
        id: r.id,
        name: r.name,
        theme: planetTheme(r.id, r.planetTheme).id,
        level: Number(r.planetLevel),
        x: Number(r.posX),
        y: Number(r.posY),
        z: Number(r.posZ),
        members: shownMembers(Number(r.members)),
        hearts: Number(r.hearts),
        mine: mine.has(r.id),
        hearted: hearted.has(r.id),
    };
}

const planetColumns = (week: string) => Prisma.sql`
    g."id", g."name", g."planetTheme", g."planetLevel", g."posX", g."posY", g."posZ",
    (SELECT count(*) FROM "FriendGroupMember" m WHERE m."groupId" = g."id")::int AS "members",
    (SELECT count(*) FROM "PlanetHeart" h WHERE h."groupId" = g."id" AND h."weekStart" = ${week}::date)::int AS "hearts"`;

/** My groups (any kind: for the ring and "near my group") and the hearts I gave this week. */
async function myState(playerId: string, week: string) {
    const [groups, given] = await Promise.all([
        prisma.friendGroupMember.findMany({
            where: { playerId },
            orderBy: { joinedAt: 'asc' },
            select: { group: { select: { id: true, kind: true, posX: true, posY: true, posZ: true } } },
        }),
        prisma.planetHeart.findMany({ where: { playerId, weekStart: weekDate(week) }, select: { groupId: true } }),
    ]);
    const home = groups.map((g) => g.group).find((g) => g.kind === 'FRIENDS' && g.posX !== null) ?? groups.map((g) => g.group).find((g) => g.posX !== null);
    return {
        mine: new Set(groups.map((g) => g.group.id)),
        hearted: new Set(given.map((h) => h.groupId)),
        heartsLeft: Math.max(0, HEARTS_PER_WEEK - given.length),
        home: home ? { x: home.posX!, y: home.posY!, z: home.posZ! } : null,
    };
}

/** Picks this week's Hành tinh tuần once (from last week's hearts), then reads it. */
async function planetsOfWeek(week: string): Promise<WeekPlanet[]> {
    await prisma.$queryRaw`SELECT app_private.pick_planets_of_week(${week}::date)`;
    const rows = await prisma.$queryRaw<(PlanetRow & { rank: number; weekHearts: number })[]>`
        SELECT w."rank", w."hearts" AS "weekHearts", ${planetColumns(week)}
          FROM "PlanetOfWeek" w JOIN "FriendGroup" g ON g."id" = w."groupId"
         WHERE w."weekStart" = ${week}::date AND ${VISIBLE}
         ORDER BY w."rank"`;
    return rows.map((r) => {
        const p = toPublic(r, new Set(), new Set());
        return { rank: Number(r.rank), hearts: Number(r.weekHearts), planet: { id: p.id, name: p.name, theme: p.theme, level: p.level, x: p.x, y: p.y, z: p.z } };
    });
}

export async function listPlanets(playerId: string, sortAsked: UniverseSort | null, page: number, now = new Date()): Promise<UniversePage> {
    const week = weekOf(now);
    const me = await myState(playerId, week);
    const sort: UniverseSort = sortAsked ?? (me.home ? 'near' : 'level');
    const near = me.home ?? { x: 0, y: 0, z: 0 };
    const order =
        sort === 'near'
            ? Prisma.sql`(g."posX" - ${near.x}) * (g."posX" - ${near.x}) + (g."posY" - ${near.y}) * (g."posY" - ${near.y}) + (g."posZ" - ${near.z}) * (g."posZ" - ${near.z}), g."id"`
            : sort === 'new'
              ? Prisma.sql`g."createdAt" DESC, g."id"`
              : sort === 'level'
                ? Prisma.sql`g."planetLevel" DESC, g."planetXp" DESC, g."id"`
                : Prisma.sql`"hearts" DESC, g."planetLevel" DESC, g."id"`;
    const [rows, count, week3] = await Promise.all([
        prisma.$queryRaw<PlanetRow[]>`
            SELECT ${planetColumns(week)} FROM "FriendGroup" g
             WHERE ${VISIBLE}
             ORDER BY ${order}
             LIMIT ${PAGE_SIZE} OFFSET ${(page - 1) * PAGE_SIZE}`,
        prisma.$queryRaw<{ n: number }[]>`SELECT count(*)::int AS "n" FROM "FriendGroup" g WHERE ${VISIBLE}`,
        planetsOfWeek(week),
    ]);
    return {
        sort,
        page,
        pageSize: PAGE_SIZE,
        total: Number(count[0]?.n ?? 0),
        planets: rows.map((r) => toPublic(r, me.mine, me.hearted)),
        heartsLeft: me.heartsLeft,
        week: week3,
    };
}

async function visiblePlanet(groupId: string, week: string): Promise<PlanetRow | null> {
    const rows = await prisma.$queryRaw<PlanetRow[]>`SELECT ${planetColumns(week)} FROM "FriendGroup" g WHERE g."id" = ${groupId}::uuid AND ${VISIBLE}`;
    return rows[0] ?? null;
}

/** Games at least two members played in the last 28 days; never who played them. */
async function groupGames(groupId: string): Promise<GroupGame[]> {
    const rows = await prisma.$queryRaw<{ gameSlug: string }[]>`
        SELECT d."gameSlug"
          FROM "PlayerGameDay" d
          JOIN "FriendGroupMember" m ON m."playerId" = d."playerId" AND m."groupId" = ${groupId}::uuid AND NOT m."sharePaused"
         WHERE d."day" >= (now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date - ${GROUP_GAME_DAYS}::int
         GROUP BY d."gameSlug"
        HAVING count(DISTINCT d."playerId") >= ${GROUP_GAME_MIN_PLAYERS}
         ORDER BY count(DISTINCT d."playerId") DESC, sum(d."rounds") DESC, d."gameSlug"
         LIMIT 8`;
    const games = await gameLookup();
    const out: GroupGame[] = [];
    for (const r of rows) {
        const g = games.get(r.gameSlug);
        if (g) out.push({ slug: g.id, title: g.title, image: g.image });
        if (out.length === 3) break;
    }
    return out;
}

export async function visitPlanet(playerId: string, groupId: string, now = new Date()): Promise<PlanetVisit> {
    const week = weekOf(now);
    const row = await visiblePlanet(groupId, week);
    // Missing, hidden and family groups look the same from outside.
    if (!row) throw new UniverseError('universe.not_found', 404);
    const [me, games, report, greet] = await Promise.all([
        myState(playerId, week),
        groupGames(groupId),
        prisma.planetReport.findUnique({ where: { groupId_playerId: { groupId, playerId } }, select: { groupId: true } }),
        prisma.friendGroup.findUnique({ where: { id: groupId }, select: { planetGreeting: true } }),
    ]);
    return { planet: toPublic(row, me.mine, me.hearted), games, heartsLeft: me.heartsLeft, reported: Boolean(report), greeting: greet?.planetGreeting ?? null };
}

/** One heart for a planet this week. The database refuses a 4th heart, a 2nd one to the same planet and one to my own group. */
export async function giveHeart(playerId: string, groupId: string, now = new Date()): Promise<{ heartsLeft: number; hearts: number }> {
    const week = weekOf(now);
    try {
        await prisma.planetHeart.create({ data: { playerId, groupId, weekStart: weekDate(week) } });
    } catch (error) {
        const known = heartError(error instanceof Error ? error.message : String(error));
        if (!known && error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') throw new UniverseError('universe.heart_twice', 409);
        if (known) throw new UniverseError(known.code, known.status);
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2003') throw new UniverseError('universe.not_found', 404);
        throw error;
    }
    const [mine, theirs] = await Promise.all([
        prisma.planetHeart.count({ where: { playerId, weekStart: weekDate(week) } }),
        prisma.planetHeart.count({ where: { groupId, weekStart: weekDate(week) } }),
    ]);
    return { heartsLeft: Math.max(0, HEARTS_PER_WEEK - mine), hearts: theirs };
}

/** A report from a visitor; a second one from the same person is quietly ignored. */
export async function reportPlanet(playerId: string, groupId: string, reason: ReportReason, now = new Date()): Promise<void> {
    if (!(await visiblePlanet(groupId, weekOf(now)))) throw new UniverseError('universe.not_found', 404);
    await prisma.planetReport.createMany({ data: [{ groupId, playerId, reason }], skipDuplicates: true });
}
