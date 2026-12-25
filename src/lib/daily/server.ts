/**
 * B3 · Daily challenge, server side.
 *
 * One DailyChallenge row per Vietnam day. Admins schedule ahead; when a day
 * has none, the first read of it picks one (idempotent: INSERT … ON CONFLICT
 * DO NOTHING, so concurrent first reads agree). Completion is checked in
 * app_private.ingest_events against the row of the event's own day.
 *
 * Spec: docs/nghiep-vu/02-nghiep-vu-giai-doan-1.md B3.
 */

import { minAge } from '@/src/data/age-ratings';
import { prisma } from '@/src/lib/prisma';
import { linkDownSlugs } from '@/src/lib/link-health/down';
import { gameLookup, isStudioSlug } from '@/src/lib/catalog/studio';
import { isSelectedGame } from '@/src/data/playcombo-games';
import { HOME_EXCLUDED } from '@/src/lib/shelves/lobby';
import { vnDay } from '@/src/lib/player/ids';

export const SKILL_ROTATION = ['LOGIC', 'MEMORY', 'REFLEX', 'LANGUAGE', 'MATH', 'CREATIVITY'] as const;
export type ChallengeGoal = 'SCORE' | 'ROUNDS' | 'PLAY_MINUTES';

export interface DailyChallengeView {
    day: string;
    gameSlug: string;
    goal: ChallengeGoal;
    target: number;
    skill: string | null;
}

const NO_REPEAT_DAYS = 30;
const Q_MIN = 80;

function dayDate(day: string): Date {
    return new Date(`${day}T00:00:00.000Z`);
}

function dayNumber(day: string): number {
    return Math.floor(dayDate(day).getTime() / 86_400_000);
}

/** Small stable hash so the pick for a day is the same on every server. */
function hash(text: string): number {
    let h = 2166136261;
    for (let i = 0; i < text.length; i++) {
        h ^= text.charCodeAt(i);
        h = Math.imul(h, 16777619);
    }
    return h >>> 0;
}

/**
 * The goal for an automatic pick. Without measured round lengths a score
 * target cannot be fair, so automatic picks ask for rounds or minutes; an
 * admin can schedule a SCORE goal by hand.
 */
export function automaticGoal(day: string): { goal: ChallengeGoal; target: number } {
    return dayNumber(day) % 2 === 0 ? { goal: 'ROUNDS', target: 3 } : { goal: 'PLAY_MINUTES', target: 10 };
}

/** Choose the game for a day that has no scheduled challenge. */
export async function pickChallengeGame(day: string): Promise<{ gameSlug: string; skill: string | null } | null> {
    const since = dayDate(day);
    since.setUTCDate(since.getUTCDate() - NO_REPEAT_DAYS);
    const recent = await prisma.dailyChallenge.findMany({
        where: { day: { gte: since, lt: dayDate(day) } },
        select: { gameSlug: true },
    });
    const used = new Set(recent.map((r) => r.gameSlug));

    const [curated, down] = await Promise.all([
        prisma.gameCuration.findMany({
            where: { shelf: { in: ['FEATURED', 'SHELF'] }, ageRating: 'ALL' },
            select: { gameSlug: true, primarySkill: true },
        }),
        linkDownSlugs(), // doc 33: never a game whose link is down
    ]);
    const off = new Set(down);
    // Rule A2: the home page shows the day's game, so dice games never come up by themselves.
    const pool = curated.filter((g) => !off.has(g.gameSlug) && !HOME_EXCLUDED.has(g.gameSlug));
    // Only games that open today: a built-in game taken out of the catalogue
    // or a studio game taken down can still have a curation row.
    const games = await gameLookup();
    const fresh = pool.filter((g) => {
        const game = games.get(g.gameSlug);
        return game && (isStudioSlug(g.gameSlug) || isSelectedGame(g.gameSlug)) && !used.has(g.gameSlug) && minAge(game) === 0; // everyone gets the same challenge
    });
    if (fresh.length === 0) return null;

    // Latest quality score per game, when the nightly job has produced any.
    const latest = await prisma.gameQualitySnapshot.findFirst({ orderBy: { computedOn: 'desc' }, select: { computedOn: true } });
    const quality = latest
        ? new Map(
              (
                  await prisma.gameQualitySnapshot.findMany({
                      where: { computedOn: latest.computedOn },
                      select: { gameSlug: true, q: true },
                  })
              ).map((r) => [r.gameSlug, r.q])
          )
        : null;

    const start = dayNumber(day) % SKILL_ROTATION.length;
    for (let i = 0; i < SKILL_ROTATION.length; i++) {
        const skill = SKILL_ROTATION[(start + i) % SKILL_ROTATION.length];
        let candidates = fresh.filter((g) => g.primarySkill === skill);
        if (quality) {
            const good = candidates.filter((g) => (quality.get(g.gameSlug) ?? 0) >= Q_MIN);
            if (good.length) candidates = good;
        }
        if (candidates.length === 0) continue;
        candidates.sort((a, b) => hash(`${day}:${a.gameSlug}`) - hash(`${day}:${b.gameSlug}`));
        return { gameSlug: candidates[0].gameSlug, skill };
    }
    const any = [...fresh].sort((a, b) => hash(`${day}:${a.gameSlug}`) - hash(`${day}:${b.gameSlug}`))[0];
    return { gameSlug: any.gameSlug, skill: any.primarySkill };
}

function toView(row: { day: Date; gameSlug: string; goal: string; target: bigint; skill: string | null }): DailyChallengeView {
    return {
        day: row.day.toISOString().slice(0, 10),
        gameSlug: row.gameSlug,
        goal: row.goal as ChallengeGoal,
        target: Number(row.target),
        skill: row.skill,
    };
}

/** Today's (or a given day's) challenge, picking one if the day has none. */
export async function ensureDailyChallenge(day: string = vnDay()): Promise<DailyChallengeView | null> {
    const existing = await prisma.dailyChallenge.findUnique({ where: { day: dayDate(day) } });
    if (existing) return toView(existing);

    const pick = await pickChallengeGame(day);
    if (!pick) return null;
    const { goal, target } = automaticGoal(day);
    await prisma.$executeRaw`
        INSERT INTO "DailyChallenge" ("day", "gameSlug", "goal", "target", "skill")
        VALUES (${dayDate(day)}::date, ${pick.gameSlug}, ${goal}, ${BigInt(target)}, ${pick.skill})
        ON CONFLICT ("day") DO NOTHING`;
    const row = await prisma.dailyChallenge.findUnique({ where: { day: dayDate(day) } });
    return row ? toView(row) : null;
}

export interface ChallengeProgress {
    rounds: number;
    playMs: number;
    bestScore: number | null;
    done: boolean;
}

/** The player's progress on a day's challenge game, from the synced projection. */
export async function challengeProgress(playerId: string, challenge: DailyChallengeView): Promise<ChallengeProgress> {
    const [gameDay, playerDay] = await Promise.all([
        prisma.playerGameDay.findUnique({
            where: { playerId_day_gameSlug: { playerId, day: dayDate(challenge.day), gameSlug: challenge.gameSlug } },
        }),
        prisma.playerDay.findUnique({ where: { playerId_day: { playerId, day: dayDate(challenge.day) } } }),
    ]);
    return {
        rounds: gameDay?.rounds ?? 0,
        playMs: Number(gameDay?.playMs ?? 0),
        bestScore: gameDay?.bestScore === null || gameDay?.bestScore === undefined ? null : Number(gameDay.bestScore),
        done: Boolean(playerDay?.challengeDoneAt),
    };
}

/** Days with play in the last `days` Vietnam days, oldest first (streak strip). */
export async function recentActiveDays(playerId: string, today: string = vnDay(), days = 7): Promise<Array<{ day: string; active: boolean }>> {
    const from = dayDate(today);
    from.setUTCDate(from.getUTCDate() - (days - 1));
    const rows = await prisma.playerDay.findMany({
        where: { playerId, day: { gte: from, lte: dayDate(today) } },
        select: { day: true, rounds: true, challengeDoneAt: true },
    });
    const active = new Set(rows.filter((r) => r.rounds > 0 || r.challengeDoneAt).map((r) => r.day.toISOString().slice(0, 10)));
    return Array.from({ length: days }, (_, i) => {
        const d = new Date(from);
        d.setUTCDate(d.getUTCDate() + i);
        const key = d.toISOString().slice(0, 10);
        return { day: key, active: active.has(key) };
    });
}
