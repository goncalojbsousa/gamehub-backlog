/**
 * A1–A5 · Hẹn giờ thiên văn on the server (docs/nghiep-vu/23-hanh-trinh-he-mat-troi.md, mục 18).
 *
 *  - Events are worked out by src/lib/astro/events.ts; a row of "AstroEvent" is written the first
 *    time one is needed, and its moment never changes after (database trigger).
 *  - "Tôi đã ở đó": the server's clock decides (±10 minutes), and the database checks again with its
 *    own clock. The client never sends a time.
 *  - "Tự tìm ngày thẳng hàng": one guess per group until the deadline; the answer leaves the server
 *    only after the deadline. Free, every right group counts, nothing is drawn.
 *  - "Hành tinh của bạn vào cuộc": a group whose ship was on a body of a big event, at the moment of
 *    the event, counts that Vietnam day's group XP twice ("GroupAstroBoost").
 *  - Family groups are never named in anything public (Bảng vàng, share card).
 */

import { prisma } from '@/src/lib/prisma';
import { STAGE_COUNT } from '@/src/lib/journey/stages';
import type { PlanetId } from '@/src/lib/journey/ephemeris';
import { GUESS_TOLERANCE_MS, guessIsRight } from './align';
import { BOOST_FACTOR, boostEvent, stageBody } from './boost';
import { CHALLENGE_CLOSE_DAYS, answerVisible, challengeOf, guessInRange, publicEvent, publicEvents, type ChallengeRule } from './challenge';
import { announced, eventsAround, findAstroEvent, inPresenceWindow, publicId, vnDayOf, type AstroEvent } from './events';

const DAY = 86_400_000;
export { CHALLENGE_CLOSE_DAYS, challengeOf, type ChallengeRule };

export class AstroError extends Error {
    constructor(
        public code: 'astro.not_found' | 'astro.window' | 'astro.no_challenge' | 'astro.closed' | 'astro.not_open' | 'astro.range' | 'astro.not_member',
        public status: number
    ) {
        super(code);
    }
}

async function ensureEvent(e: AstroEvent): Promise<void> {
    await prisma.$executeRaw`
        INSERT INTO "AstroEvent" ("id", "kind", "at", "bodies", "big")
        VALUES (${e.id}, ${e.kind}, ${new Date(e.at)}, ${e.bodies}::text[], ${e.big})
        ON CONFLICT ("id") DO NOTHING`;
}

async function ensureChallenge(e: AstroEvent): Promise<ChallengeRule> {
    const rule = challengeOf(e);
    if (!rule) throw new AstroError('astro.no_challenge', 404);
    await ensureEvent(e);
    await prisma.$executeRaw`
        INSERT INTO "AstroChallenge" ("eventId", "planets", "opensAt", "deadline", "answerAt", "toleranceS")
        VALUES (${e.id}, ${rule.planets}::text[], ${new Date(rule.opensAt)}, ${new Date(rule.deadline)}, ${new Date(e.at)}, ${GUESS_TOLERANCE_MS / 1000})
        ON CONFLICT ("eventId") DO NOTHING`;
    return rule;
}

const dbCode = (error: unknown) => String((error as { message?: string })?.message ?? '').match(/astro_[a-z_]+\.[a-z_]+/)?.[0] ?? null;

async function isMember(groupId: string, playerId: string): Promise<boolean> {
    const m = await prisma.friendGroupMember.findUnique({ where: { groupId_playerId: { groupId, playerId } }, select: { playerId: true } });
    return Boolean(m);
}

// ── "Tôi đã ở đó" ───────────────────────────────────────────────────────────

/** Record that the player opened the 3D scene now. Returns the moment's row id (for the share card). */
export async function recordPresence(playerId: string, eventId: string, groupId: string | null, now: Date = new Date()): Promise<{ id: number; seenAt: string }> {
    const e = findAstroEvent(eventId, now);
    if (!e) throw new AstroError('astro.not_found', 404);
    if (!inPresenceWindow(e, now)) throw new AstroError('astro.window', 409);
    if (groupId && !(await isMember(groupId, playerId))) groupId = null;
    await ensureEvent(e);
    try {
        await prisma.$executeRaw`
            INSERT INTO "AstroPresence" ("eventId", "playerId", "groupId") VALUES (${e.id}, ${playerId}::uuid, ${groupId}::uuid)
            ON CONFLICT ("eventId", "playerId") DO NOTHING`;
    } catch (error) {
        if (dbCode(error) === 'astro_presence.window') throw new AstroError('astro.window', 409);
        throw error;
    }
    const row = await prisma.astroPresence.findUnique({ where: { eventId_playerId: { eventId: e.id, playerId } }, select: { id: true, seenAt: true } });
    if (!row) throw new AstroError('astro.window', 409);
    return { id: Number(row.id), seenAt: row.seenAt.toISOString() };
}

/** Moments a player was there (the "Tôi đã ở đó" badge counts them). */
export async function playerMoments(playerId: string): Promise<number> {
    return prisma.astroPresence.count({ where: { playerId } });
}

// ── Line challenge ──────────────────────────────────────────────────────────

export interface GuessView {
    groupId: string;
    groupName: string;
    guessAt: string | null;
    /** After the deadline only. */
    right: boolean | null;
}

export interface ChallengeView {
    planets: PlanetId[];
    opensAt: string;
    deadline: string;
    open: boolean;
    closed: boolean;
    toleranceH: number;
    /** The computed moment, only once the deadline passed. */
    answerAt: string | null;
    answerSpread: number | null;
    guesses: GuessView[];
}

export async function sendGuess(playerId: string, eventId: string, groupId: string, guessAt: Date, now: Date = new Date()): Promise<void> {
    const e = findAstroEvent(eventId, now);
    if (!e) throw new AstroError('astro.not_found', 404);
    if (!(await isMember(groupId, playerId))) throw new AstroError('astro.not_member', 403);
    const rule = await ensureChallenge(e);
    if (now < new Date(rule.opensAt)) throw new AstroError('astro.not_open', 409);
    if (now > new Date(rule.deadline)) throw new AstroError('astro.closed', 409);
    if (!guessInRange(e, rule, guessAt)) throw new AstroError('astro.range', 422);
    try {
        await prisma.$executeRaw`
            INSERT INTO "AstroGuess" ("eventId", "groupId", "playerId", "guessAt") VALUES (${e.id}, ${groupId}::uuid, ${playerId}::uuid, ${guessAt})
            ON CONFLICT ("eventId", "groupId") DO UPDATE SET "guessAt" = EXCLUDED."guessAt", "playerId" = EXCLUDED."playerId"`;
    } catch (error) {
        const code = dbCode(error);
        if (code === 'astro_guess.closed') throw new AstroError('astro.closed', 409);
        if (code === 'astro_guess.not_open') throw new AstroError('astro.not_open', 409);
        if (code === 'astro_guess.range') throw new AstroError('astro.range', 422);
        throw error;
    }
}

async function challengeView(e: AstroEvent, playerId: string | null, now: Date): Promise<ChallengeView | null> {
    const rule = challengeOf(e);
    if (!rule) return null;
    const closed = answerVisible(rule, now);
    const groups = playerId
        ? await prisma.friendGroupMember.findMany({ where: { playerId }, select: { group: { select: { id: true, name: true } } }, orderBy: { joinedAt: 'asc' } })
        : [];
    const ids = groups.map((g) => g.group.id);
    const rows = ids.length ? await prisma.astroGuess.findMany({ where: { eventId: e.id, groupId: { in: ids } }, select: { groupId: true, guessAt: true } }) : [];
    const byGroup = new Map(rows.map((r) => [r.groupId, r.guessAt]));
    return {
        planets: rule.planets,
        opensAt: rule.opensAt,
        deadline: rule.deadline,
        open: now >= new Date(rule.opensAt) && !closed,
        closed,
        toleranceH: GUESS_TOLERANCE_MS / 3_600_000,
        answerAt: closed ? e.at : null,
        answerSpread: closed ? (e.spread ?? null) : null,
        guesses: groups.map(({ group }) => {
            const g = byGroup.get(group.id) ?? null;
            return { groupId: group.id, groupName: group.name, guessAt: g?.toISOString() ?? null, right: closed && g ? guessIsRight(g, new Date(e.at)) : null };
        }),
    };
}

// ── Bảng vàng thiên văn ─────────────────────────────────────────────────────

export interface GoldenRow {
    /** A friend group shown on the 9K map by name; anything else without a name. */
    label: { kind: 'named'; name: string } | { kind: 'friends' } | { kind: 'family' };
    groupId: string | null;
}

export interface GoldenBoard {
    /** Groups whose guess was right (after the deadline only), in the order they sent it. */
    rightGroups: GoldenRow[];
    /** People who were there (a number, never names). */
    present: number;
}

export async function goldenBoard(e: AstroEvent, now: Date): Promise<GoldenBoard> {
    const present = await prisma.astroPresence.count({ where: { eventId: e.id } });
    const rule = challengeOf(e);
    if (!rule || now <= new Date(rule.deadline)) return { rightGroups: [], present };
    const tol = GUESS_TOLERANCE_MS / 1000;
    const rows = await prisma.$queryRaw<{ id: string; name: string; kind: string; onMap: boolean }[]>`
        SELECT g."id"::text AS id, g."name", g."kind", g."onMap"
          FROM "AstroGuess" q JOIN "FriendGroup" g ON g."id" = q."groupId"
         WHERE q."eventId" = ${e.id} AND abs(extract(epoch FROM (q."guessAt" - ${new Date(e.at)}::timestamptz))) <= ${tol}
         ORDER BY q."updatedAt" ASC
         LIMIT 200`;
    return {
        present,
        rightGroups: rows.map((r) =>
            r.kind === 'FAMILY'
                ? { label: { kind: 'family' }, groupId: null }
                : r.onMap
                  ? { label: { kind: 'named', name: r.name }, groupId: r.id }
                  : { label: { kind: 'friends' }, groupId: null }
        ),
    };
}

/** Groups with an astronomy award: a right guess or a member who was there (frame on the 9K map). */
export async function awardedGroups(groupIds: readonly string[], now: Date = new Date()): Promise<Set<string>> {
    if (!groupIds.length) return new Set();
    const ids = [...groupIds];
    const rows = await prisma.$queryRaw<{ id: string }[]>`
        SELECT DISTINCT q."groupId"::text AS id FROM "AstroGuess" q JOIN "AstroChallenge" c ON c."eventId" = q."eventId"
         WHERE q."groupId" = ANY(${ids}::uuid[]) AND c."deadline" < ${now}
           AND abs(extract(epoch FROM (q."guessAt" - c."answerAt"))) <= c."toleranceS"
        UNION
        SELECT DISTINCT p."groupId"::text FROM "AstroPresence" p WHERE p."groupId" = ANY(${ids}::uuid[])`;
    return new Set(rows.map((r) => r.id));
}

// ── Group XP boost ──────────────────────────────────────────────────────────

/**
 * Days between `fromDay` and today (Vietnam) on which the group's XP counts twice, as day → factor.
 * The stage that counts is the one the ship was on at the moment of the event (stages completed
 * before it), so the answer is the same whenever a member opens a page.
 */
export async function groupBoosts(groupId: string, fromDay: string, now: Date = new Date()): Promise<Map<string, number>> {
    const today = vnDayOf(now);
    const candidates = eventsAround(now).filter((e) => e.big && vnDayOf(e.at) >= fromDay && vnDayOf(e.at) <= today);
    if (candidates.length) {
        const stamps = await prisma.journeyStage.findMany({ where: { groupId, completedAt: { not: null } }, select: { completedAt: true } });
        for (const e of candidates) {
            const until = Math.min(Date.parse(e.at), now.getTime());
            const done = stamps.filter((s) => (s.completedAt as Date).getTime() <= until).length;
            const stage = Math.min(STAGE_COUNT + 1, done + 1);
            const body = stageBody(stage > STAGE_COUNT ? null : stage);
            if (!boostEvent(body, vnDayOf(e.at), [e])) continue;
            await ensureEvent(e);
            await prisma.$executeRaw`
                INSERT INTO "GroupAstroBoost" ("groupId", "day", "eventId", "stage", "factor")
                VALUES (${groupId}::uuid, ${vnDayOf(e.at)}::date, ${e.id}, ${stage}, ${BOOST_FACTOR})
                ON CONFLICT ("groupId", "day") DO NOTHING`;
        }
    }
    const rows = await prisma.$queryRaw<{ day: string; factor: number }[]>`
        SELECT to_char("day", 'YYYY-MM-DD') AS day, "factor"::int AS factor FROM "GroupAstroBoost"
         WHERE "groupId" = ${groupId}::uuid AND "day" >= ${fromDay}::date`;
    return new Map(rows.map((r) => [r.day, r.factor]));
}

// ── What pages read ─────────────────────────────────────────────────────────

/** The public id of a stored event. */
export function toPublicId(eventId: string, now: Date = new Date()): string {
    const e = findAstroEvent(eventId, now);
    return e ? publicId(e) : eventId;
}

export interface AstroGroupView {
    events: AstroEvent[];
    /** Today's boost for this group, if any. */
    boostToday: { eventId: string; factor: number } | null;
    /** Moments any member was there; right guesses (closed challenges). */
    moments: number;
    rightGuesses: number;
}

/** The card on a group page. Caller checked membership. */
export async function astroForGroup(groupId: string, now: Date = new Date()): Promise<AstroGroupView> {
    const list = publicEvents(announced(eventsAround(now), now), now).slice(0, 6);
    const today = vnDayOf(now);
    const row = await prisma.$queryRaw<{ eventId: string; factor: number }[]>`
        SELECT "eventId", "factor"::int AS factor FROM "GroupAstroBoost" WHERE "groupId" = ${groupId}::uuid AND "day" = ${today}::date`;
    const [moments, right] = await Promise.all([
        prisma.astroPresence.count({ where: { groupId } }),
        prisma.$queryRaw<{ n: bigint }[]>`
            SELECT count(*) AS n FROM "AstroGuess" q JOIN "AstroChallenge" c ON c."eventId" = q."eventId"
             WHERE q."groupId" = ${groupId}::uuid AND now() > c."deadline"
               AND abs(extract(epoch FROM (q."guessAt" - c."answerAt"))) <= c."toleranceS"`,
    ]);
    return { events: list, boostToday: row[0] ? { ...row[0], eventId: toPublicId(row[0].eventId, now) } : null, moments, rightGuesses: Number(right[0]?.n ?? 0) };
}

export interface AstroEventPage {
    event: AstroEvent;
    challenge: ChallengeView | null;
    board: GoldenBoard;
    /** This player's moment, if they were there. */
    mine: { id: number; seenAt: string } | null;
    /** Server clock when the page was made (the countdown starts from it). */
    serverNow: string;
}

export async function astroEventPage(eventId: string, playerId: string | null, now: Date = new Date()): Promise<AstroEventPage | null> {
    const event = findAstroEvent(eventId, now);
    if (!event) return null;
    const [challenge, board, mine] = await Promise.all([
        challengeView(event, playerId, now),
        goldenBoard(event, now),
        playerId ? prisma.astroPresence.findUnique({ where: { eventId_playerId: { eventId: event.id, playerId } }, select: { id: true, seenAt: true } }) : null,
    ]);
    return { event: publicEvent(event, now), challenge, board, mine: mine ? { id: Number(mine.id), seenAt: mine.seenAt.toISOString() } : null, serverNow: now.toISOString() };
}

// ── Share card ──────────────────────────────────────────────────────────────

/** A moment a player may share: their own. */
export async function shareableMoment(playerId: string, presenceId: number): Promise<boolean> {
    const row = await prisma.astroPresence.findUnique({ where: { id: BigInt(presenceId) }, select: { playerId: true } });
    return row?.playerId === playerId;
}

export interface MomentCardData {
    event: AstroEvent;
    seenAt: string;
}

export async function momentOf(presenceId: number | null): Promise<MomentCardData | null> {
    if (!presenceId || presenceId < 1) return null;
    const row = await prisma.astroPresence.findUnique({ where: { id: BigInt(presenceId) }, select: { eventId: true, seenAt: true } });
    if (!row) return null;
    const event = findAstroEvent(row.eventId);
    return event ? { event: publicEvent(event, new Date()), seenAt: row.seenAt.toISOString() } : null;
}
