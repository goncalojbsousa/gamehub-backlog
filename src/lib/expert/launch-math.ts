/**
 * P0 · Pure parts of the launch numbers (src/lib/expert/launch-stats.ts), so
 * tests can run them without a database. Client-safe.
 */
import type { Prisma } from '@prisma/client';
import type { Metrics } from './rules';

export interface LaunchStats {
    plays: number;
    players: number;
    /** Average play minutes per player (one decimal). */
    playMin: number | null;
    /** % of plays longer than 3 minutes. */
    over3Pct: number | null;
    roundMedianSec: number | null;
    readyCount: number;
    readyMedianMs: number | null;
    /** Plays where the game spoke the SDK, and those with an error. */
    sdkPlays: number;
    errorPlays: number;
    /** 100 − errored share of the SDK plays (one decimal); null when the game never spoke the SDK. */
    crashFreePct: number | null;
}

export interface LaunchRow {
    slug: string;
    plays: bigint;
    players: bigint;
    play_min: Prisma.Decimal | number | null;
    over3_pct: number | null;
    round_median_sec: number | null;
    ready_n: bigint;
    ready_median_ms: number | null;
    sdk_plays: bigint;
    error_plays: bigint;
}

/** Crash-free share of the plays where the game spoke the SDK. */
export function crashFreePct(sdkPlays: number, errorPlays: number): number | null {
    if (!(sdkPlays > 0)) return null;
    const bad = Math.min(Math.max(0, errorPlays), sdkPlays);
    return Math.round(1000 * (1 - bad / sdkPlays)) / 10;
}

export function toLaunchStats(r: LaunchRow): LaunchStats {
    const sdkPlays = Number(r.sdk_plays);
    const errorPlays = Number(r.error_plays);
    return {
        plays: Number(r.plays),
        players: Number(r.players),
        playMin: r.play_min == null ? null : Number(r.play_min),
        over3Pct: r.over3_pct,
        roundMedianSec: r.round_median_sec,
        readyCount: Number(r.ready_n),
        readyMedianMs: r.ready_median_ms,
        sdkPlays,
        errorPlays,
        crashFreePct: crashFreePct(sdkPlays, errorPlays),
    };
}

/** The soft-launch row of app_private.expert_soft_launch_stats that autoMetrics reads. */
export interface SoftStatsRow {
    load_median_ms: number | null;
    first_round_pct: number | null;
    d1_pct: number | null;
    d7_pct: number | null;
}

/**
 * The automatic numbers, shown only once the sample is big enough. Load time
 * is the median time to G9K.ready() when the game reports it, else to the
 * frame's load event. Crash-free is measured when the game speaks the SDK.
 */
export function autoMetrics(r: SoftStatsRow | undefined, launch: LaunchStats | null, enough: boolean): { metrics: Metrics; crashAuto: boolean; loadFromReady: boolean } {
    const show = (v: number | null | undefined) => (enough && v != null ? v : null);
    const loadFromReady = Boolean(launch && launch.readyCount > 0 && launch.readyMedianMs != null);
    const loadMs = loadFromReady ? launch!.readyMedianMs : r?.load_median_ms ?? null;
    const crashAuto = Boolean(launch && launch.crashFreePct != null);
    return {
        metrics: {
            crashFreePct: show(launch?.crashFreePct),
            loadSec: show(loadMs == null ? null : Math.round(loadMs / 100) / 10),
            firstRoundPct: show(r?.first_round_pct),
            likePct: null,
            d1Pct: show(r?.d1_pct),
            d7Pct: show(r?.d7_pct),
            playMin: show(launch?.playMin),
            over3Pct: show(launch?.over3Pct),
        },
        crashAuto,
        loadFromReady,
    };
}
