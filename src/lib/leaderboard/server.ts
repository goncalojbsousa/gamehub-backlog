/**
 * Bảng xếp hạng · database reads (server only).
 *
 * Ranking happens in Postgres (app_private.leaderboard*, migration
 * 20270108090000_leaderboard): valid scores only (GameScoreLimit, banned and
 * merged players out), direction from GameCuration.scoreOrder. This module
 * turns player ids into what may be shown (names.ts) and never returns an id.
 */

import { Prisma } from '@prisma/client';
import { prisma } from '@/src/lib/prisma';
import { cachedRead } from '@/src/lib/cachedRead';
import { CURATION_TAG } from '@/src/lib/shelves/tags';
import { ownGames, OWN_GAMES_LOWER_IS_BETTER, RETIRED_OWN_GAMES } from '@/src/data/own-games';
import { vnDay } from '@/src/lib/player/ids';
import { anonTag, nameStatus, publicIdentity, type NameFacts } from './names';
import {
    MAX_PAGE,
    PAGE_SIZE,
    boardable,
    better,
    periodRange,
    selfWeeks,
    type BoardData,
    type BoardRow,
    type NameStatus,
    type Period,
    type Scope,
    type ScoreOrder,
} from './rules';

const asOrder = (v: string | null | undefined): ScoreOrder => (v === 'ASC' ? 'ASC' : 'DESC');

/** Own games (not retired) with the direction their code reports. */
function ownScoreGames(): Record<string, ScoreOrder> {
    const out: Record<string, ScoreOrder> = {};
    for (const g of ownGames) if (!RETIRED_OWN_GAMES.has(g.id)) out[g.id] = OWN_GAMES_LOWER_IS_BETTER.has(g.id) ? 'ASC' : 'DESC';
    return out;
}

/**
 * Games with real scores: our own games, and games that report a score through
 * the SDK (GameCuration.hasResultSdk), minus those taken off the shelf. Cached
 * 10 minutes like the other curation reads.
 */
export const scoreGames = cachedRead(
    'scoreGames',
    async (): Promise<Record<string, ScoreOrder>> => {
        const rows = await prisma.gameCuration.findMany({ select: { gameSlug: true, scoreOrder: true, hasResultSdk: true, shelf: true } });
        const out = ownScoreGames();
        for (const r of rows) {
            if (r.shelf === 'HIDDEN' || r.shelf === 'REMOVED') delete out[r.gameSlug];
            else if (r.hasResultSdk || r.gameSlug in out) out[r.gameSlug] = asOrder(r.scoreOrder);
        }
        return out;
    },
    ownScoreGames,
    ['leaderboard-score-games-v1'],
    { revalidate: 600, tags: [CURATION_TAG] }
);

const asDate = (day: string | null) => (day ? new Date(`${day}T00:00:00.000Z`) : null);
const num = (v: bigint | number) => Number(v);

interface RankedRow {
    playerId: string;
    score: bigint;
    rank: bigint;
    pos: bigint;
    total: bigint;
}

/** Name facts for a handful of players (global board). */
async function nameFacts(ids: string[]): Promise<Map<string, NameFacts>> {
    if (!ids.length) return new Map();
    const [players, family] = await Promise.all([
        prisma.player.findMany({
            where: { id: { in: ids } },
            select: { id: true, user: { select: { username: true, birthYear: true, isProfilePublic: true, leaderboardName: true } } },
        }),
        prisma.friendGroupMember.findMany({ where: { playerId: { in: ids }, group: { kind: 'FAMILY' } }, select: { playerId: true } }),
    ]);
    const inFamily = new Set(family.map((f) => f.playerId));
    return new Map(
        players.map((p) => [
            p.id,
            {
                signedIn: Boolean(p.user),
                username: p.user?.username ?? null,
                birthYear: p.user?.birthYear ?? null,
                isProfilePublic: p.user?.isProfilePublic ?? false,
                leaderboardName: p.user?.leaderboardName ?? true,
                inFamilyGroup: inFamily.has(p.id),
            },
        ])
    );
}

const GUEST_FACTS: NameFacts = { signedIn: false, username: null, birthYear: null, isProfilePublic: false, leaderboardName: true, inFamilyGroup: false };

/** Members of every group this player is in, with the nickname each chose (paused members out). */
async function groupMembers(playerId: string): Promise<{ groups: number; nick: Map<string, string> }> {
    const mine = await prisma.friendGroupMember.findMany({ where: { playerId }, select: { groupId: true, nickname: true } });
    const nick = new Map<string, string>();
    if (mine.length) {
        const members = await prisma.friendGroupMember.findMany({
            where: { groupId: { in: mine.map((m) => m.groupId) } },
            select: { playerId: true, nickname: true, sharePaused: true },
            orderBy: { joinedAt: 'asc' },
        });
        for (const m of members) if ((!m.sharePaused || m.playerId === playerId) && !nick.has(m.playerId)) nick.set(m.playerId, m.nickname);
    }
    nick.set(playerId, mine[0]?.nickname ?? nick.get(playerId) ?? '');
    return { groups: mine.length, nick };
}

/** This player's best last week and this week (valid scores only). */
async function selfBest(playerId: string, game: string, order: ScoreOrder, limit: { order: ScoreOrder; score: number } | null, today: string) {
    const w = selfWeeks(today);
    const rows = await prisma.playerGameDay.findMany({
        where: { playerId, gameSlug: game, day: { gte: asDate(w.last.from)!, lte: asDate(w.this.to)! }, bestScore: { not: null } },
        select: { day: true, bestScore: true },
    });
    let lastWeek: number | null = null;
    let thisWeek: number | null = null;
    for (const r of rows) {
        const score = num(r.bestScore!);
        if (!boardable(score, order, limit)) continue;
        const day = r.day.toISOString().slice(0, 10);
        if (day >= w.this.from) thisWeek = thisWeek === null || better(order, score, thisWeek) ? score : thisWeek;
        else lastWeek = lastWeek === null || better(order, score, lastWeek) ? score : lastWeek;
    }
    return { lastWeek, thisWeek };
}

export interface BoardQuery {
    game: string;
    order: ScoreOrder;
    scope: Scope;
    period: Period;
    offset?: number;
    limit?: number;
    /** The player asking (null: a visitor without credentials). */
    playerId: string | null;
    /** Their account, when signed in. */
    userId: string | null;
}

export async function loadBoard(q: BoardQuery): Promise<BoardData> {
    const today = vnDay();
    const { from, to } = periodRange(q.period, today);
    const offset = Math.max(0, Math.floor(q.offset ?? 0));
    const limit = Math.min(MAX_PAGE, Math.max(1, Math.floor(q.limit ?? PAGE_SIZE)));
    const base: BoardData = {
        game: q.game,
        scope: q.scope,
        period: q.period,
        order: q.order,
        total: 0,
        rows: [],
        hasMore: false,
        me: null,
        above: null,
        edges: [],
        self: null,
        groups: null,
        nameStatus: null,
    };

    // "Nhóm của tôi": groups need an account (C3). A guest is invited to make one.
    let group: { groups: number; nick: Map<string, string> } | null = null;
    if (q.scope === 'group') {
        if (!q.userId || !q.playerId) return base;
        group = await groupMembers(q.playerId);
        base.groups = group.groups;
        if (!group.groups) return base;
    }

    const players = group ? [...group.nick.keys()] : null;
    const [rows, limitRow] = await Promise.all([
        prisma.$queryRaw<RankedRow[]>`
            SELECT * FROM app_private.leaderboard(${q.game}, ${asDate(from)}::date, ${asDate(to)}::date,
                ${players ? Prisma.sql`${players}::uuid[]` : Prisma.sql`NULL::uuid[]`},
                ${q.playerId}::uuid, ${offset}::int, ${limit}::int)`,
        prisma.gameScoreLimit.findUnique({ where: { gameSlug: q.game }, select: { scoreOrder: true, limitScore: true } }),
    ]);
    const lim = limitRow ? { order: asOrder(limitRow.scoreOrder), score: num(limitRow.limitScore) } : null;

    const facts = group ? null : await nameFacts(rows.filter((r) => num(r.pos) > offset && num(r.pos) <= offset + limit || r.playerId === q.playerId).map((r) => r.playerId));
    const toRow = (r: RankedRow): BoardRow => {
        const me = r.playerId === q.playerId;
        const who = group
            ? { name: group.nick.get(r.playerId) || null, tag: group.nick.get(r.playerId) ? null : anonTag(r.playerId), href: null }
            : publicIdentity(r.playerId, facts?.get(r.playerId) ?? GUEST_FACTS);
        return { pos: num(r.pos), rank: num(r.rank), score: num(r.score), ...who, me };
    };

    const total = rows.length ? num(rows[0].total) : 0;
    const page = rows.filter((r) => num(r.pos) > offset && num(r.pos) <= offset + limit);
    const meRow = rows.find((r) => r.playerId === q.playerId) ?? null;
    const aboveRow = meRow ? (rows.find((r) => num(r.pos) === num(meRow.pos) - 1) ?? null) : null;

    base.total = total;
    base.rows = page.map(toRow);
    base.hasMore = offset + limit < total;
    base.me = meRow ? toRow(meRow) : null;
    // The row above only carries its score and rank: no name needed for "còn N điểm".
    base.above = aboveRow ? { pos: num(aboveRow.pos), rank: num(aboveRow.rank), score: num(aboveRow.score), name: null, tag: null, href: null, me: false } : null;
    base.edges = rows.map((r) => [num(r.pos), num(r.score)] as [number, number]);

    if (q.playerId) base.self = await selfBest(q.playerId, q.game, q.order, lim, today);
    if (q.userId && q.playerId) base.nameStatus = await myNameStatus(q.playerId);
    return base;
}

/** How this signed-in player's name shows on the global board. */
export async function myNameStatus(playerId: string): Promise<NameStatus> {
    const facts = await nameFacts([playerId]);
    return nameStatus(facts.get(playerId) ?? GUEST_FACTS);
}

/** "Hiện tên tôi trên bảng" on or off. */
export async function setShowName(userId: string, show: boolean): Promise<void> {
    await prisma.user.update({ where: { id: userId }, data: { leaderboardName: show } });
}

/** Players today and how many did better than `score` (result card). */
export async function standingToday(game: string, score: bigint): Promise<{ total: number; above: number }> {
    const day = asDate(vnDay());
    const rows = await prisma.$queryRaw<Array<{ total: bigint; above: bigint }>>`
        SELECT * FROM app_private.leaderboard_standing(${game}, ${day}::date, ${day}::date, ${score}::bigint)`;
    return { total: num(rows[0]?.total ?? 0), above: num(rows[0]?.above ?? 0) };
}

/** Top `per` of today for many games at once (/leaderboard). Names follow the global rules. */
export async function overviewToday(games: string[], per = 3): Promise<Map<string, { total: number; top: BoardRow[] }>> {
    const out = new Map<string, { total: number; top: BoardRow[] }>();
    if (!games.length) return out;
    const day = asDate(vnDay());
    const rows = await prisma.$queryRaw<Array<{ gameSlug: string; playerId: string; score: bigint; rank: bigint; total: bigint }>>`
        SELECT * FROM app_private.leaderboard_overview(${games}::text[], ${day}::date, ${per}::int)`;
    const facts = await nameFacts([...new Set(rows.map((r) => r.playerId))]);
    for (const r of rows) {
        const entry = out.get(r.gameSlug) ?? { total: num(r.total), top: [] };
        entry.top.push({ pos: entry.top.length + 1, rank: num(r.rank), score: num(r.score), ...publicIdentity(r.playerId, facts.get(r.playerId) ?? GUEST_FACTS), me: false });
        out.set(r.gameSlug, entry);
    }
    return out;
}
