/**
 * S4 · X4 soft-launch board: the numbers of the running soft launch (no new
 * tracking) against the thresholds fixed at G0, and the decisions taken.
 * Server only.
 */
import { prisma } from '@/src/lib/prisma';
import { vnDay } from '@/src/lib/player/ids';
import { DEFAULT_RETENTION, METRIC_KEYS, MIN_SOFT_LAUNCH_PLAYERS, softLaunchWindow, thresholdsFor, type Decision, type Metrics } from './rules';

interface StatsRow {
    loads: bigint;
    load_median_ms: number | null;
    players: bigint;
    first_round_pct: number | null;
    d1_pct: number | null;
    d7_pct: number | null;
}

export interface DecisionView {
    id: string;
    decision: Decision;
    reason: string;
    metrics: Metrics;
    thresholds: Metrics;
    decidedAt: string;
    decidedBy: string | null;
}

export interface SoftLaunchBoard {
    slug: string;
    title: string;
    from: string;
    to: string;
    loads: number;
    players: number;
    /** Automatic numbers; crash-free and like rates come from the last decision or stay empty. */
    metrics: Metrics;
    thresholds: Metrics;
    enoughPlayers: boolean;
    briefId: string | null;
    decisions: DecisionView[];
}

export async function launchDefaults(): Promise<{ d1Pct: number; d7Pct: number }> {
    const row = await prisma.expertLaunchDefaults.findUnique({ where: { id: 1 }, select: { d1Pct: true, d7Pct: true } });
    return row ?? { ...DEFAULT_RETENTION };
}

/** Thresholds of a game: those of its locked brief, else the current defaults. */
export async function thresholdsForGame(slug: string): Promise<{ thresholds: Metrics; briefId: string | null }> {
    const brief = await prisma.expertBrief.findFirst({ where: { gameSlug: slug, status: 'LOCKED' }, select: { id: true, d1Pct: true, d7Pct: true } });
    if (brief) return { thresholds: thresholdsFor(brief), briefId: brief.id };
    return { thresholds: thresholdsFor(await launchDefaults()), briefId: null };
}

export function readMetrics(value: unknown): Metrics {
    const out = {} as Metrics;
    for (const k of METRIC_KEYS) {
        const n = value && typeof value === 'object' ? (value as Record<string, unknown>)[k] : null;
        out[k] = typeof n === 'number' && Number.isFinite(n) ? n : null;
    }
    return out;
}

export async function softLaunchBoard(slug: string, title: string, trialStartedAt: Date, now: Date = new Date()): Promise<SoftLaunchBoard> {
    const { from, to } = softLaunchWindow(vnDay(trialStartedAt), vnDay(now));
    const [rows, { thresholds, briefId }, decisions] = await Promise.all([
        prisma.$queryRaw<StatsRow[]>`SELECT * FROM app_private.expert_soft_launch_stats(${slug}::text, ${from}::date, ${to}::date)`,
        thresholdsForGame(slug),
        prisma.expertSoftLaunchDecision.findMany({ where: { gameSlug: slug }, orderBy: { decidedAt: 'desc' }, take: 10 }),
    ]);
    const r = rows[0];
    const players = Number(r?.players ?? 0);
    const enough = players >= MIN_SOFT_LAUNCH_PLAYERS;
    const last = decisions[0] ? readMetrics(decisions[0].metrics) : null;
    const auto = (v: number | null | undefined) => (enough && v != null ? v : null);
    const names = await decidedByNames(decisions.map((d) => d.decidedById));
    return {
        slug,
        title,
        from,
        to,
        loads: Number(r?.loads ?? 0),
        players,
        metrics: {
            crashFreePct: last?.crashFreePct ?? null,
            loadSec: auto(r?.load_median_ms == null ? null : Math.round(r.load_median_ms / 100) / 10),
            firstRoundPct: auto(r?.first_round_pct),
            likePct: last?.likePct ?? null,
            d1Pct: auto(r?.d1_pct),
            d7Pct: auto(r?.d7_pct),
        },
        thresholds,
        enoughPlayers: enough,
        briefId,
        decisions: decisions.map((d) => ({
            id: d.id,
            decision: d.decision as Decision,
            reason: d.reason,
            metrics: readMetrics(d.metrics),
            thresholds: readMetrics(d.thresholds),
            decidedAt: d.decidedAt.toISOString(),
            decidedBy: d.decidedById ? names.get(d.decidedById) ?? null : null,
        })),
    };
}

async function decidedByNames(ids: (string | null)[]): Promise<Map<string, string>> {
    const want = [...new Set(ids.filter((x): x is string => Boolean(x)))];
    if (!want.length) return new Map();
    const users = await prisma.user.findMany({ where: { id: { in: want } }, select: { id: true, username: true, name: true } });
    return new Map(users.map((u) => [u.id, (u.username || u.name || '').includes('@') ? '' : u.username || u.name || '']));
}

/** For the studio page (PM wires it): the last decision on a game and why. */
export async function latestSoftLaunchDecision(slug: string): Promise<Pick<DecisionView, 'decision' | 'reason' | 'metrics' | 'thresholds' | 'decidedAt'> | null> {
    const d = await prisma.expertSoftLaunchDecision.findFirst({ where: { gameSlug: slug }, orderBy: { decidedAt: 'desc' } });
    if (!d) return null;
    return { decision: d.decision as Decision, reason: d.reason, metrics: readMetrics(d.metrics), thresholds: readMetrics(d.thresholds), decidedAt: d.decidedAt.toISOString() };
}

/** Games in soft launch: studio games on the TRIAL shelf, and games of briefs past G3. */
export async function softLaunchGames(): Promise<{ slug: string; title: string; trialStartedAt: string }[]> {
    const [trial, briefs] = await Promise.all([
        prisma.catalogGame.findMany({ where: { active: true }, select: { slug: true, title: true, trialStartedAt: true }, orderBy: { trialStartedAt: 'desc' }, take: 200 }),
        prisma.expertBrief.findMany({ where: { status: 'LOCKED', gameSlug: { not: null }, gates: { some: { gate: 'G3', status: 'PASSED' } } }, select: { gameSlug: true, title: true, gates: { where: { gate: 'G3' }, select: { passedAt: true } } } }),
    ]);
    const shelves = new Map(
        (await prisma.gameCuration.findMany({ where: { gameSlug: { in: trial.map((t) => t.slug) } }, select: { gameSlug: true, shelf: true } })).map((c) => [c.gameSlug, c.shelf]),
    );
    const out = trial.filter((t) => (shelves.get(t.slug) ?? 'TRIAL') === 'TRIAL').map((t) => ({ slug: t.slug, title: t.title, trialStartedAt: t.trialStartedAt.toISOString() }));
    for (const b of briefs) if (b.gameSlug && !out.some((o) => o.slug === b.gameSlug)) out.push({ slug: b.gameSlug, title: b.title, trialStartedAt: (b.gates[0]?.passedAt ?? new Date()).toISOString() });
    return out;
}
