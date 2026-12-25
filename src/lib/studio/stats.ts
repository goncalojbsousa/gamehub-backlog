/**
 * E2 · Studio dashboard numbers for one approved game: raw 14-day figures
 * next to the median of the same category. Other games' own numbers are never
 * returned; a median needs at least MIN_PEERS games with data so it cannot
 * stand in for a single competitor.
 */
import { Prisma } from '@prisma/client';
import { prisma } from '@/src/lib/prisma';
import { vnDay } from '@/src/lib/player/ids';
import { playableGames } from '@/src/lib/catalog/studio';
import { median, trialAdvice, type TrialAdvice } from '@/src/lib/catalog/shared';
import { launchStats } from '@/src/lib/expert/launch-stats';

export const STATS_DAYS = 14;
export const MIN_PEERS = 3;
/** minutesPerPlayer and over3Pct are Poki's Player Fit pair (≥ 3 min, or ≥ 25% of plays over 3 min). */
export const METRICS = ['loads', 'fastPct', 'players', 'rounds', 'minutesPerPlayer', 'over3Pct', 'd1Pct', 'shares'] as const;
export type Metric = (typeof METRICS)[number];

export interface GameStats {
    game: { slug: string; title: string; category: string; image: string; trialStartedAt: string; trialEndsAt: string; shelf: string };
    from: string;
    to: string;
    metrics: { key: Metric; value: number | null; median: number | null }[];
    q: number | null;
    advice: TrialAdvice;
}

interface RawRow {
    slug: string;
    loads: bigint;
    fast_pct: number | null;
    players: bigint;
    rounds: bigint;
    minutes_pp: Prisma.Decimal | null;
    d1_pct: number | null;
    shares: bigint;
}

const toRow = (r: RawRow, over3Pct: number | null): Record<Metric, number | null> => ({
    loads: Number(r.loads),
    fastPct: r.fast_pct,
    players: Number(r.players),
    rounds: Number(r.rounds),
    minutesPerPlayer: r.minutes_pp == null ? null : Number(r.minutes_pp),
    over3Pct,
    d1Pct: r.d1_pct,
    shares: Number(r.shares),
});

function shiftDay(day: string, days: number): string {
    const d = new Date(`${day}T00:00:00.000Z`);
    d.setUTCDate(d.getUTCDate() + days);
    return d.toISOString().slice(0, 10);
}

/** Medians over peers that have any players; null when fewer than MIN_PEERS of them have that number. */
export function peerMedians(peers: Record<Metric, number | null>[]): Record<Metric, number | null> {
    const active = peers.filter((p) => (p.players ?? 0) > 0);
    const out = {} as Record<Metric, number | null>;
    for (const m of METRICS) {
        const values = active.map((p) => p[m]).filter((v) => v !== null);
        out[m] = values.length >= MIN_PEERS ? median(values) : null;
    }
    return out;
}

export async function gameStats(slug: string, now: Date = new Date()): Promise<GameStats | null> {
    const game = await prisma.catalogGame.findUnique({ where: { slug } });
    if (!game) return null;

    const to = vnDay(now);
    const trialDay = vnDay(game.trialStartedAt);
    const windowStart = shiftDay(to, -(STATS_DAYS - 1));
    const from = trialDay > windowStart ? trialDay : windowStart;

    const peers = (await playableGames()).filter((g) => g.category === game.category && g.id !== slug).map((g) => g.id);
    const slugs = [slug, ...peers];
    const [rows, fullDays, launch, curation, snap] = await Promise.all([
        prisma.$queryRaw<RawRow[]>`SELECT * FROM app_private.game_raw_stats(${slugs}::text[], ${from}::date, ${to}::date)`,
        // D1 stops at yesterday: today's return day is not over (doc 35).
        prisma.$queryRaw<{ slug: string; d1_pct: number | null }[]>`SELECT slug, d1_pct FROM app_private.game_raw_stats(${slugs}::text[], ${from}::date, ${to}::date - 1)`,
        launchStats(slugs, from, to),
        prisma.gameCuration.findUnique({ where: { gameSlug: slug }, select: { shelf: true } }),
        prisma.gameQualitySnapshot.findFirst({ where: { gameSlug: slug }, orderBy: { computedOn: 'desc' }, select: { q: true } }),
    ]);
    const mine = rows.find((r) => r.slug === slug);
    const d1 = new Map(fullDays.map((r) => [r.slug, r.d1_pct]));
    const row = (r: RawRow) => toRow({ ...r, d1_pct: d1.get(r.slug) ?? null }, launch.get(r.slug)?.over3Pct ?? null);
    const own = mine ? row(mine) : null;
    const med = peerMedians(rows.filter((r) => r.slug !== slug).map(row));
    const q = snap?.q ?? null;

    return {
        game: {
            slug,
            title: game.title,
            category: game.category,
            image: game.image,
            trialStartedAt: game.trialStartedAt.toISOString(),
            trialEndsAt: game.trialEndsAt.toISOString(),
            shelf: curation?.shelf ?? 'TRIAL',
        },
        from,
        to,
        metrics: METRICS.map((key) => ({ key, value: own ? own[key] : null, median: med[key] })),
        q,
        advice: trialAdvice(q, game.trialEndsAt, now),
    };
}
