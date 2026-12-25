/**
 * S1 · Group planets on the server (design N2–N8, N11; docs/nghiep-vu/14-hanh-tinh-nhom.md),
 * changed by J4 (docs/nghiep-vu/23-hanh-trinh-he-mat-troi.md mục 4a, màn H6):
 *
 *  - every group's planet is the Earth: no more coordinates or themes. The old columns
 *    ("posX/Y/Z", "posChangedAt", "planetTheme") stay in the database and are no longer
 *    read or written; `PlanetView` keeps its fields (pos and sign are always null);
 *  - weekly goal and level: read from the XP ledger (60 XP a member a day), written to
 *    "GroupPlanetWeek", "FriendGroup"."planetXp"/"planetLevel" and "GroupPlanetLevelUp".
 *    The journey (src/lib/journey) counts "planetXp", so the two groups that already
 *    exist keep their XP and start at stage 1;
 *  - group streak, planet settings (owner and up to two deputies), seasonal decorations
 *    and the change log.
 *
 * Every write that can level a planet up runs under a lock on the group row,
 * so two members opening the page at once cannot raise it twice.
 */

import { Prisma } from '@prisma/client';
import { prisma } from '@/src/lib/prisma';
import type { PlanetSign, Pos } from '@/src/lib/planet/coords';
import {
    addDays,
    daysLeft,
    groupStreak,
    MAX_LEVEL,
    nextLevel,
    reachDay,
    STREAK_WEEKS,
    tallyWeek,
    vnDayKey,
    vnDayStart,
    weekOf,
    weeklyGoal,
    type DayXp,
    type GroupStreak,
} from '@/src/lib/planet/progress';
import { decorationsUpTo, type PlacedDecoration } from './planet-rewards';
import { type GroupKind } from './rules';
import { cleanGreeting } from './planet-text';
import { seasonalDecorOn, type SeasonalDecor } from './seasonal-decor';
import { FriendsError } from './server';
import { groupBoosts } from '@/src/lib/astro/server';
import { shipPlace, stageFromDone, type ShipPlace } from '@/src/lib/journey/ship-position';

type Tx = Prisma.TransactionClient;

export { GREETING_MAX } from './planet-text';
export const MAX_DEPUTIES = 2;
/** MOVED and THEME stay readable in old logs; nothing writes them any more. */
export const LOG_ACTIONS = ['BORN', 'MOVED', 'THEME', 'GREETING', 'MAP_ON', 'MAP_OFF', 'DEPUTY_ADD', 'DEPUTY_REMOVE', 'LEVEL_UP', 'NAME'] as const;
export type LogAction = (typeof LOG_ACTIONS)[number];
/** Every group's planet: the Earth (stage 1 of the journey). */
export const GROUP_PLANET = 'earth';

const asDate = (key: string) => new Date(`${key}T00:00:00.000Z`);
const keyOf = (d: Date) => d.toISOString().slice(0, 10);
const canEdit = (role: string) => role === 'OWNER' || role === 'DEPUTY';

async function log(tx: Tx | typeof prisma, groupId: string, by: { playerId: string; nickname: string } | null, action: LogAction, detail = '') {
    await tx.groupPlanetLog.create({
        data: { groupId, playerId: by?.playerId ?? null, nickname: by?.nickname ?? '', action, detail: detail.slice(0, 160) },
    });
}

/** The planet's first log line, written once when the group is made (no coordinates, no theme). */
export async function logBorn(groupId: string, by: { playerId: string; nickname: string }): Promise<void> {
    const seen = await prisma.groupPlanetLog.findFirst({ where: { groupId, action: 'BORN' }, select: { id: true } });
    if (!seen) await log(prisma, groupId, by, 'BORN');
}

/** The moment the planet was born: its BORN line. */
async function bornAt(groupId: string): Promise<Date | null> {
    const row = await prisma.groupPlanetLog.findFirst({ where: { groupId, action: 'BORN' }, orderBy: { createdAt: 'asc' }, select: { createdAt: true } });
    return row?.createdAt ?? null;
}

// ── Weekly goal and level ──────────────────────────────────────────────────

interface ActivityRow {
    playerId: string;
    day: string;
    /** All XP that day. */
    xp: number;
    /** XP that day earned after joining the group (what counts toward the goal). */
    joinedXp: number;
}

/** XP per member and Vietnam day since `fromDay`, members who pause sharing left out. */
async function activity(groupId: string, fromDay: string): Promise<ActivityRow[]> {
    return prisma.$queryRaw<ActivityRow[]>`
        SELECT l."playerId"::text AS "playerId",
               to_char(l."createdAt" AT TIME ZONE 'Asia/Ho_Chi_Minh', 'YYYY-MM-DD') AS "day",
               SUM(l."xp")::int AS "xp",
               COALESCE(SUM(l."xp") FILTER (WHERE l."createdAt" >= m."joinedAt"), 0)::int AS "joinedXp"
        FROM "XpLedgerEntry" l
        JOIN "FriendGroupMember" m ON m."playerId" = l."playerId" AND m."groupId" = ${groupId}::uuid
        WHERE NOT m."sharePaused" AND l."xp" > 0 AND l."createdAt" >= ${vnDayStart(fromDay)}
        GROUP BY 1, 2`;
}

const inWeek = (rows: readonly ActivityRow[], monday: string) => {
    const end = addDays(monday, 7);
    return rows.filter((r) => r.day >= monday && r.day < end);
};
const playersIn = (rows: readonly ActivityRow[], monday: string) => new Set(inWeek(rows, monday).map((r) => r.playerId)).size;
const given = (rows: readonly ActivityRow[]): DayXp[] => rows.map((r) => ({ playerId: r.playerId, day: r.day, xp: r.joinedXp }));

export interface WeekState {
    start: string;
    xp: number;
    goal: number;
    reached: boolean;
    daysLeft: number;
}

export interface PlanetState {
    level: number;
    xp: number;
    week: WeekState;
    /** XP each member gave this week (after the cap). */
    givenBy: Map<string, number>;
}

/**
 * Bring this week and last week up to date from the ledger, level the planet up
 * if a week reached its goal, and return where it stands. `rows` must cover
 * at least the last 14 days and the week before them.
 */
async function syncWeeks(groupId: string, rows: readonly ActivityRow[], now: Date): Promise<PlanetState> {
    const today = vnDayKey(now);
    const cur = weekOf(today);
    const prev = addDays(cur, -7);
    // A4: the days of last week and this week on which the group's planet was "in the event" count twice.
    const boost = await groupBoosts(groupId, prev, now).catch((error) => {
        console.error('astro boost read failed', error);
        return new Map<string, number>();
    });
    const tallies = new Map([prev, cur].map((w) => [w, tallyWeek(given(inWeek(rows, w)), boost)]));

    return prisma.$transaction(async (tx) => {
        const locked = await tx.$queryRaw<{ planetLevel: number; planetXp: number }[]>`
            SELECT "planetLevel", "planetXp" FROM "FriendGroup" WHERE "id" = ${groupId}::uuid FOR UPDATE`;
        if (!locked[0]) throw new FriendsError('friends.not_member', 404);
        let level = locked[0].planetLevel;
        const stored = await tx.groupPlanetWeek.findMany({ where: { groupId, weekStart: { in: [asDate(prev), asDate(cur)] } } });
        const byWeek = new Map(stored.map((w) => [keyOf(w.weekStart), w]));
        let current: WeekState | null = null;

        for (const week of [prev, cur]) {
            const tally = tallies.get(week)!;
            let row = byWeek.get(week);
            if (!row) {
                if (week === prev && tally.xp === 0) continue;
                const active = playersIn(rows, addDays(week, -7));
                row = await tx.groupPlanetWeek.create({
                    data: { groupId, weekStart: asDate(week), goal: weeklyGoal(active), activePlayers: Math.min(50, active), xp: tally.xp },
                });
            } else if (tally.xp > row.xp) {
                // Never lower a week: XP from a member who has since left stays given.
                row = await tx.groupPlanetWeek.update({
                    where: { groupId_weekStart: { groupId, weekStart: row.weekStart } },
                    data: { xp: tally.xp, updatedAt: now },
                });
            }
            if (!row.reachedAt && row.xp >= row.goal) {
                row = await tx.groupPlanetWeek.update({ where: { groupId_weekStart: { groupId, weekStart: row.weekStart } }, data: { reachedAt: now } });
                if (level < MAX_LEVEL) {
                    level = nextLevel(level);
                    await tx.friendGroup.update({ where: { id: groupId }, data: { planetLevel: level } });
                    const elapsed = week === cur ? 8 - daysLeft(today) : 7;
                    await tx.groupPlanetLevelUp.create({
                        data: {
                            groupId,
                            level,
                            weekStart: asDate(week),
                            xp: row.xp,
                            contributors: Math.min(50, [...tally.byPlayer.values()].filter((v) => v > 0).length),
                            days: reachDay(tally.byDay, week, row.goal) ?? Math.max(1, Math.min(7, elapsed)),
                            reachedAt: now,
                        },
                    });
                    await log(tx, groupId, null, 'LEVEL_UP', String(level));
                }
            }
            if (week === cur) current = { start: cur, xp: row.xp, goal: row.goal, reached: row.reachedAt !== null, daysLeft: daysLeft(today) };
        }

        const sum = await tx.groupPlanetWeek.aggregate({ where: { groupId }, _sum: { xp: true } });
        const xp = sum._sum.xp ?? 0;
        if (xp !== locked[0].planetXp) await tx.friendGroup.update({ where: { id: groupId }, data: { planetXp: xp } });
        return { level, xp, week: current!, givenBy: tallies.get(cur)!.byPlayer };
    });
}

/** The current week of one group, brought up to date (list, result card). */
export async function syncPlanet(groupId: string, now: Date = new Date()): Promise<PlanetState> {
    const rows = await activity(groupId, addDays(weekOf(vnDayKey(now)), -14));
    return syncWeeks(groupId, rows, now);
}

// ── Views ──────────────────────────────────────────────────────────────────

export interface PlanetSummary {
    level: number;
    /** @deprecated J4: groups have no coordinates any more; always null. */
    pos: Pos | null;
    /** @deprecated J4: always null (the sign came from the coordinates). */
    sign: PlanetSign | null;
    /** Always the Earth (GROUP_PLANET). */
    theme: string;
    week: WeekState;
    /** A1: where the ship is now: the real body of its current stage, AU (never random). */
    place: ShipPlace;
}

/** What the /friends list shows for each group (N2). */
export async function planetSummaries(groupIds: readonly string[], now: Date = new Date()): Promise<Map<string, PlanetSummary>> {
    const groups = await prisma.friendGroup.findMany({ where: { id: { in: [...groupIds] } }, select: { id: true } });
    const out = new Map<string, PlanetSummary>();
    const done = await prisma.journeyStage.groupBy({ by: ['groupId'], where: { groupId: { in: groups.map((g) => g.id) }, completedAt: { not: null } }, _count: { _all: true } });
    const doneBy = new Map(done.map((d) => [d.groupId, d._count._all]));
    await Promise.all(
        groups.map(async (g) => {
            const state = await syncPlanet(g.id, now);
            const place = shipPlace(stageFromDone(doneBy.get(g.id) ?? 0), now);
            out.set(g.id, { level: state.level, pos: null, sign: null, theme: GROUP_PLANET, week: state.week, place });
        }),
    );
    return out;
}

export interface Contributor {
    nickname: string;
    me: boolean;
    /** XP given this week; null for a member who pauses sharing. */
    xp: number | null;
}

export interface LevelUpView {
    level: number;
    xp: number;
    contributors: number;
    days: number;
    reachedAt: string;
}

export interface PlanetMember {
    playerId: string;
    nickname: string;
    role: 'OWNER' | 'DEPUTY' | 'MEMBER';
}

export interface PlanetView extends PlanetSummary {
    xp: number;
    /** @deprecated J4: no theme to choose; always false. */
    themeChosen: boolean;
    /** @deprecated J4: no theme to choose; always empty. */
    unlocked: string[];
    decorations: PlacedDecoration[];
    /** Festival decorations on the Earth today (Noel, Tết, Trung Thu), put away by themselves after. */
    seasonal: SeasonalDecor | null;
    onMap: boolean;
    greeting: string | null;
    born: string | null;
    /** @deprecated J4: coordinates are gone; always false. */
    canMove: boolean;
    /** @deprecated J4: always null. */
    moveUntil: string | null;
    contributors: Contributor[];
    streak: GroupStreak & { playedToday: number; whoPlayed: { nickname: string; me: boolean; played: boolean | null }[] };
    lastLevelUp: LevelUpView | null;
    /** Only for the owner, to name deputies. */
    members: PlanetMember[] | null;
}

const asRole = (r: string): PlanetMember['role'] => (r === 'OWNER' ? 'OWNER' : r === 'DEPUTY' ? 'DEPUTY' : 'MEMBER');

function streakFrom(rows: readonly ActivityRow[], today: string): GroupStreak {
    const played = new Map<string, Set<string>>();
    for (const r of rows) {
        if (!played.has(r.day)) played.set(r.day, new Set());
        played.get(r.day)!.add(r.playerId);
    }
    return groupStreak(today, played);
}

/** The group page's planet (N4, N5, N7, N11). Gives an older group its place on first open. */
export async function planetView(groupId: string, playerId: string, now: Date = new Date()): Promise<{ view: PlanetView; givenBy: Map<string, number> }> {
    const group = await prisma.friendGroup.findUnique({
        where: { id: groupId },
        select: {
            id: true,
            kind: true,
            onMap: true,
            planetGreeting: true,
            members: { orderBy: { joinedAt: 'asc' }, select: { playerId: true, nickname: true, role: true, sharePaused: true } },
        },
    });
    const me = group?.members.find((m) => m.playerId === playerId);
    if (!group || !me) throw new FriendsError('friends.not_member', 404);

    const today = vnDayKey(now);
    const rows = await activity(groupId, addDays(weekOf(today), -7 * (STREAK_WEEKS + 1)));
    const [state, born, last, stamps] = await Promise.all([
        syncWeeks(groupId, rows, now),
        bornAt(groupId),
        prisma.groupPlanetLevelUp.findFirst({ where: { groupId }, orderBy: { level: 'desc' } }),
        prisma.journeyStage.count({ where: { groupId, completedAt: { not: null } } }),
    ]);
    const streak = streakFrom(rows, today);
    const playedToday = new Set(rows.filter((r) => r.day === today).map((r) => r.playerId));

    const contributors: Contributor[] = group.members
        .map((m) => ({ nickname: m.nickname, me: m.playerId === playerId, xp: m.sharePaused ? null : (state.givenBy.get(m.playerId) ?? 0) }))
        .sort((a, b) => (b.xp ?? -1) - (a.xp ?? -1) || a.nickname.localeCompare(b.nickname, 'vi', { numeric: true }));

    const view: PlanetView = {
        level: state.level,
        xp: state.xp,
        place: shipPlace(stageFromDone(stamps), now),
        pos: null,
        sign: null,
        theme: GROUP_PLANET,
        themeChosen: false,
        unlocked: [],
        decorations: decorationsUpTo(state.level),
        seasonal: seasonalDecorOn(today),
        onMap: group.onMap,
        greeting: group.planetGreeting,
        born: born?.toISOString() ?? null,
        canMove: false,
        moveUntil: null,
        week: state.week,
        contributors,
        streak: {
            ...streak,
            whoPlayed: group.members.map((m) => ({ nickname: m.nickname, me: m.playerId === playerId, played: m.sharePaused ? null : playedToday.has(m.playerId) })),
        },
        lastLevelUp: last ? { level: last.level, xp: last.xp, contributors: last.contributors, days: last.days, reachedAt: last.reachedAt.toISOString() } : null,
        members: me.role === 'OWNER' ? group.members.map((m) => ({ playerId: m.playerId, nickname: m.nickname, role: asRole(m.role) })) : null,
    };
    return { view, givenBy: state.givenBy };
}

// ── Result card (N6) and daily page (N8) ───────────────────────────────────

export interface Contribution {
    groupId: string;
    name: string;
    kind: GroupKind;
    level: number;
    xp: number;
    goal: number;
    reached: boolean;
    /** XP still needed this week; 0 once reached. */
    remaining: number;
    /** What I gave this group today, and whether I hit the 60 XP a day. */
    myToday: number;
    capReached: boolean;
}

/** The group closest to its next level, for the line on the result card; null without a group. */
export async function closestContribution(playerId: string, now: Date = new Date()): Promise<Contribution | null> {
    const mine = await prisma.friendGroupMember.findMany({ where: { playerId }, select: { sharePaused: true, group: { select: { id: true, name: true, kind: true } } } });
    if (!mine.length) return null;
    const today = vnDayKey(now);
    const all = await Promise.all(
        mine.map(async ({ group, sharePaused }) => {
            const rows = await activity(group.id, addDays(weekOf(today), -14));
            const state = await syncWeeks(group.id, rows, now);
            const myToday = sharePaused ? 0 : Math.min(60, rows.filter((r) => r.playerId === playerId && r.day === today).reduce((s, r) => s + r.joinedXp, 0));
            return {
                groupId: group.id,
                name: group.name,
                kind: (group.kind === 'FAMILY' ? 'FAMILY' : 'FRIENDS') as GroupKind,
                level: state.level,
                xp: state.week.xp,
                goal: state.week.goal,
                reached: state.week.reached,
                remaining: Math.max(0, state.week.goal - state.week.xp),
                myToday,
                capReached: !sharePaused && myToday >= 60,
            };
        }),
    );
    const open = all.filter((c) => !c.reached).sort((a, b) => a.remaining - b.remaining);
    return open[0] ?? all[0];
}

export interface StreakCard {
    groupId: string;
    name: string;
    kind: GroupKind;
    streak: GroupStreak;
    whoPlayed: { nickname: string; me: boolean; played: boolean | null }[];
}

/** Group streaks for /daily (N8). */
export async function groupStreaks(playerId: string, now: Date = new Date()): Promise<StreakCard[]> {
    const mine = await prisma.friendGroupMember.findMany({
        where: { playerId },
        orderBy: { joinedAt: 'asc' },
        select: { group: { select: { id: true, name: true, kind: true, members: { orderBy: { joinedAt: 'asc' }, select: { playerId: true, nickname: true, sharePaused: true } } } } },
    });
    const today = vnDayKey(now);
    return Promise.all(
        mine.map(async ({ group }) => {
            const rows = await activity(group.id, addDays(weekOf(today), -7 * (STREAK_WEEKS + 1)));
            const playedToday = new Set(rows.filter((r) => r.day === today).map((r) => r.playerId));
            return {
                groupId: group.id,
                name: group.name,
                kind: (group.kind === 'FAMILY' ? 'FAMILY' : 'FRIENDS') as GroupKind,
                streak: streakFrom(rows, today),
                whoPlayed: group.members.map((m) => ({ nickname: m.nickname, me: m.playerId === playerId, played: m.sharePaused ? null : playedToday.has(m.playerId) })),
            };
        }),
    );
}

/** Group badges for a profile (N7): friend groups at level 2 or more. */
export async function groupBadges(playerId: string): Promise<{ groupName: string; level: number }[]> {
    const rows = await prisma.friendGroupMember.findMany({
        where: { playerId, group: { kind: 'FRIENDS', planetLevel: { gte: 2 } } },
        select: { group: { select: { name: true, planetLevel: true } } },
    });
    return rows.map((r) => ({ groupName: r.group.name, level: r.group.planetLevel })).sort((a, b) => b.level - a.level);
}

// ── Settings (N11) ─────────────────────────────────────────────────────────

/** N11 after J4: no theme and no coordinates; greeting and the map switch only. */
export interface PlanetPatch {
    greeting?: string;
    onMap?: boolean;
}

export async function updatePlanet(groupId: string, playerId: string, patch: PlanetPatch): Promise<void> {
    await prisma.$transaction(async (tx) => {
        const rows = await tx.$queryRaw<{ kind: string; onMap: boolean; planetGreeting: string | null }[]>`
            SELECT "kind", "onMap", "planetGreeting" FROM "FriendGroup" WHERE "id" = ${groupId}::uuid FOR UPDATE`;
        const g = rows[0];
        const me = g ? await tx.friendGroupMember.findUnique({ where: { groupId_playerId: { groupId, playerId } } }) : null;
        if (!g || !me) throw new FriendsError('friends.not_member', 404);
        if (!canEdit(me.role)) throw new FriendsError('friends.forbidden', 403);
        const by = { playerId, nickname: me.nickname };
        const family = g.kind === 'FAMILY';

        if (patch.greeting !== undefined) {
            if (family) throw new FriendsError('friends.family_no_map', 400);
            const greeting = cleanGreeting(patch.greeting);
            if (greeting !== g.planetGreeting) {
                await tx.friendGroup.update({ where: { id: groupId }, data: { planetGreeting: greeting } });
                await log(tx, groupId, by, 'GREETING', greeting ?? '');
            }
        }
        if (patch.onMap !== undefined) {
            if (family) throw new FriendsError('friends.family_no_map', 400);
            if (patch.onMap !== g.onMap) {
                await tx.friendGroup.update({ where: { id: groupId }, data: { onMap: patch.onMap } });
                await log(tx, groupId, by, patch.onMap ? 'MAP_ON' : 'MAP_OFF');
            }
        }
    });
}

/** Owner only: name or un-name a deputy (two at most). */
export async function setDeputy(groupId: string, playerId: string, targetId: string, deputy: boolean): Promise<void> {
    if (targetId === playerId) throw new FriendsError('friends.invalid', 400);
    await prisma.$transaction(async (tx) => {
        const locked = await tx.$queryRaw<{ id: string }[]>`SELECT "id" FROM "FriendGroup" WHERE "id" = ${groupId}::uuid FOR UPDATE`;
        const me = locked.length ? await tx.friendGroupMember.findUnique({ where: { groupId_playerId: { groupId, playerId } } }) : null;
        if (!me) throw new FriendsError('friends.not_member', 404);
        if (me.role !== 'OWNER') throw new FriendsError('friends.forbidden', 403);
        const target = await tx.friendGroupMember.findUnique({ where: { groupId_playerId: { groupId, playerId: targetId } } });
        if (!target || target.role === 'OWNER') throw new FriendsError('friends.not_member', 404);
        const role = deputy ? 'DEPUTY' : 'MEMBER';
        if (target.role === role) return;
        if (deputy) {
            const count = await tx.friendGroupMember.count({ where: { groupId, role: 'DEPUTY' } });
            if (count >= MAX_DEPUTIES) throw new FriendsError('friends.deputies_full', 409);
        }
        await tx.friendGroupMember.update({ where: { groupId_playerId: { groupId, playerId: targetId } }, data: { role } });
        await log(tx, groupId, { playerId, nickname: me.nickname }, deputy ? 'DEPUTY_ADD' : 'DEPUTY_REMOVE', target.nickname);
    });
}

export interface LogLine {
    nickname: string;
    action: LogAction;
    detail: string;
    at: string;
}

/** The last 30 changes; any member may read them. */
export async function planetLog(groupId: string, playerId: string): Promise<LogLine[]> {
    const me = await prisma.friendGroupMember.findUnique({ where: { groupId_playerId: { groupId, playerId } }, select: { role: true } });
    if (!me) throw new FriendsError('friends.not_member', 404);
    const rows = await prisma.groupPlanetLog.findMany({ where: { groupId }, orderBy: [{ createdAt: 'desc' }, { id: 'desc' }], take: 30 });
    return rows.map((r) => ({ nickname: r.nickname, action: r.action as LogAction, detail: r.detail, at: r.createdAt.toISOString() }));
}
