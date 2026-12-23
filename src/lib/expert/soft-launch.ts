/**
 * S4 · X4 soft-launch board: the numbers of the running soft launch (no new
 * tracking) against the thresholds fixed at G0, and the decisions taken.
 * Server only.
 */
import { prisma } from '@/src/lib/prisma';
import { vnDay } from '@/src/lib/player/ids';
import {
    DEFAULT_RETENTION, METRIC_KEYS, daysBetween, retentionFor, sampleState, softLaunchWindow, thresholdsFor, type Decision, type Metrics,
} from './rules';
import { launchStats } from './launch-stats';
import { autoMetrics } from './launch-math';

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
    /** Plays (a player opening the game on a day) in the window; the sample needs 300. */
    plays: number;
    /** Whole days since the soft launch started; the sample needs 7. */
    daysRunning: number;
    playsLeft: number;
    daysLeft: number;
    /** Automatic numbers; likes (and crash-free without the SDK) come from the last decision or stay empty. */
    metrics: Metrics;
    thresholds: Metrics;
    /** Where d1/d7 come from. */
    thresholdSource: 'brief' | 'genre' | 'default';
    /** Sample big enough (300 plays and 7 days): the numbers count as a result. */
    enoughPlayers: boolean;
    /** Crash-free measured from g9k:error (the game speaks the SDK); otherwise typed by hand. */
    crashAuto: boolean;
    /** Load time measured to G9K.ready() rather than to the frame's load event. */
    loadFromReady: boolean;
    /** Median round length (s), from ROUND_START → ROUND_END. For reading only. */
    roundMedianSec: number | null;
    briefId: string | null;
    decisions: DecisionView[];
}

export async function launchDefaults(): Promise<{ d1Pct: number; d7Pct: number }> {
    const row = await prisma.expertLaunchDefaults.findUnique({ where: { id: 1 }, select: { d1Pct: true, d7Pct: true } });
    return row ?? { ...DEFAULT_RETENTION };
}

/** Thresholds of a game: those of its locked brief, else its genre's, else the current defaults. */
export async function thresholdsForGame(slug: string): Promise<{ thresholds: Metrics; briefId: string | null; source: 'brief' | 'genre' | 'default' }> {
    const brief = await prisma.expertBrief.findFirst({ where: { gameSlug: slug, status: 'LOCKED' }, select: { id: true, d1Pct: true, d7Pct: true } });
    if (brief) return { thresholds: thresholdsFor(brief), briefId: brief.id, source: 'brief' };
    const [game, defaults] = await Promise.all([prisma.catalogGame.findUnique({ where: { slug }, select: { category: true } }), launchDefaults()]);
    const r = retentionFor(game?.category, defaults);
    return { thresholds: thresholdsFor(r), briefId: null, source: r.source };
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
    const trialDay = vnDay(trialStartedAt);
    const today = vnDay(now);
    const { from, to } = softLaunchWindow(trialDay, today);
    const [rows, fullDays, launch, { thresholds, briefId, source }, decisions] = await Promise.all([
        prisma.$queryRaw<StatsRow[]>`SELECT * FROM app_private.expert_soft_launch_stats(${slug}::text, ${from}::date, ${to}::date)`,
        // Today is not over: a return day that ends today would count everyone still to come back as lost (doc 35).
        prisma.$queryRaw<StatsRow[]>`SELECT * FROM app_private.expert_soft_launch_stats(${slug}::text, ${from}::date, ${to}::date - 1)`,
        launchStats([slug], from, to).then((m) => m.get(slug) ?? null),
        thresholdsForGame(slug),
        prisma.expertSoftLaunchDecision.findMany({ where: { gameSlug: slug }, orderBy: { decidedAt: 'desc' }, take: 10 }),
    ]);
    const r = rows[0] && { ...rows[0], d1_pct: fullDays[0]?.d1_pct ?? null, d7_pct: fullDays[0]?.d7_pct ?? null };
    const players = Number(r?.players ?? 0);
    const plays = launch?.plays ?? 0;
    const daysRunning = Math.max(0, daysBetween(trialDay, today));
    const sample = sampleState(plays, daysRunning);
    const last = decisions[0] ? readMetrics(decisions[0].metrics) : null;
    const names = await decidedByNames(decisions.map((d) => d.decidedById));
    const auto = autoMetrics(r, launch, sample.enough);
    return {
        slug,
        title,
        from,
        to,
        loads: Number(r?.loads ?? 0),
        players,
        plays,
        daysRunning,
        playsLeft: sample.playsLeft,
        daysLeft: sample.daysLeft,
        metrics: {
            ...auto.metrics,
            crashFreePct: auto.crashAuto ? auto.metrics.crashFreePct : last?.crashFreePct ?? null,
            likePct: last?.likePct ?? null,
        },
        thresholds,
        thresholdSource: source,
        enoughPlayers: sample.enough,
        crashAuto: auto.crashAuto,
        loadFromReady: auto.loadFromReady,
        roundMedianSec: launch?.roundMedianSec ?? null,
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
