/**
 * Game Jam Tết 2027 (docs/nghiep-vu/70-game-jam-tet-2027.md): pure rules, safe on the client.
 * The same dates and limits live in SQL (migration 20270123100000_game_jam seeds "GameJam");
 * tests/player/game-jam.test.ts pins both.
 *
 * No money anywhere: no prize money, no paid entry, no virtual currency, no public vote.
 * The page shows players and average play time; the jam score stays hidden until the results day.
 */

export interface JamRules {
    slug: string;
    /** The seasonal event the jam belongs to (its shelf sits on that event page). */
    eventSlug: string;
    /** Submissions open and close (Vietnam time, inclusive). */
    opensAt: string;
    closesAt: string;
    /** A game sent back by QA may be fixed until then. */
    fixDeadline: string;
    /** Play window (Vietnam days, inclusive): accepted games are on the shelf and measured. */
    playStartsOn: string;
    playEndsOn: string;
    /** D7 only counts players whose first day is on or before this day. */
    d7LastFirstDay: string;
    /** Results day (Rằm tháng Giêng). Scores never show before it. */
    resultsOn: string;
    maxEntries: number;
    /** Different players a game needs to enter the data ranking. */
    minPlayers: number;
    /** Play time counted per player per game, at most. */
    playCapMinutes: number;
    /** Different jam games finished once for the player badge "Đi chợ Jam Tết". */
    marketGames: number;
}

export const JAM_TET_2027: JamRules = {
    slug: 'lunar-new-year-2027',
    eventSlug: 'lunar-new-year-2027',
    opensAt: '2027-01-05T00:00:00+07:00',
    closesAt: '2027-01-24T23:59:59+07:00',
    fixDeadline: '2027-01-28T23:59:59+07:00',
    playStartsOn: '2027-01-30',
    playEndsOn: '2027-02-12',
    d7LastFirstDay: '2027-02-05',
    resultsOn: '2027-02-20',
    maxEntries: 40,
    minPlayers: 100,
    playCapMinutes: 60,
    marketGames: 5,
};

export const JAMS: readonly JamRules[] = [JAM_TET_2027];

export function findJam(slug: string): JamRules | null {
    return JAMS.find((j) => j.slug === slug) ?? null;
}

/** The jam page path (English, skill game9k-english-urls). */
export const jamPath = (jam: JamRules): string => `/jams/${jam.slug}`;

/**
 * soon: announced, not open yet · open: taking games · review: deadline passed, QA at work ·
 * play: games on the shelf, players play · judging: play over, scores being worked out ·
 * results: results day reached and the scores published.
 */
export type JamPhase = 'soon' | 'open' | 'review' | 'play' | 'judging' | 'results';

const VN_OFFSET_MS = 7 * 3_600_000;

/** The Vietnam calendar day of an instant, "YYYY-MM-DD". */
export function vnDayOf(now: Date): string {
    return new Date(now.getTime() + VN_OFFSET_MS).toISOString().slice(0, 10);
}

export function jamPhase(now: Date, jam: JamRules, published: boolean): JamPhase {
    const t = now.getTime();
    const day = vnDayOf(now);
    if (t < Date.parse(jam.opensAt)) return 'soon';
    if (t <= Date.parse(jam.closesAt)) return 'open';
    if (day < jam.playStartsOn) return 'review';
    if (day <= jam.playEndsOn) return 'play';
    if (published && day >= jam.resultsOn) return 'results';
    return 'judging';
}

/** Whether the jam grid (accepted games) shows: from the first play day. */
export function gridVisible(phase: JamPhase): boolean {
    return phase === 'play' || phase === 'judging' || phase === 'results';
}

/** Scores show only on and after the results day, once an admin has published them. */
export function scoresVisible(now: Date, jam: JamRules, published: boolean): boolean {
    return published && vnDayOf(now) >= jam.resultsOn;
}

export type EntryRefusal = 'not_open' | 'closed' | 'full';

/** Why a studio may not enter now, or null when it may. `active` = entries ENTERED or ACCEPTED. */
export function entryRefusal(now: Date, jam: JamRules, active: number): EntryRefusal | null {
    const t = now.getTime();
    if (t < Date.parse(jam.opensAt)) return 'not_open';
    if (t > Date.parse(jam.closesAt)) return 'closed';
    if (active >= jam.maxEntries) return 'full';
    return null;
}

/** FNV-1a, 32 bits: a stable number for a string (no crypto needed: it only orders cards). */
function hash(text: string): number {
    let h = 0x811c9dc5;
    for (let i = 0; i < text.length; i++) {
        h ^= text.charCodeAt(i);
        h = Math.imul(h, 0x01000193) >>> 0;
    }
    return h;
}

/**
 * The jam grid's order: random, but the same for everyone all day and different the next day,
 * so every game gets its turn at the top (§8). Ties (never in practice) fall back to the id.
 */
export function dailyOrder<T extends { id: string }>(items: readonly T[], day: string): T[] {
    return [...items].sort((a, b) => hash(`${day}:${a.id}`) - hash(`${day}:${b.id}`) || a.id.localeCompare(b.id));
}

export const JUDGE_CRITERIA = ['looks', 'firstMinute', 'theme', 'kindness'] as const;
export type JudgeCriterion = (typeof JUDGE_CRITERIA)[number];
export type JudgeScores = Record<JudgeCriterion, number>;

export function validJudgeScores(v: unknown): v is JudgeScores {
    if (!v || typeof v !== 'object') return false;
    const o = v as Record<string, unknown>;
    return JUDGE_CRITERIA.every((k) => Number.isInteger(o[k]) && (o[k] as number) >= 0 && (o[k] as number) <= 100) && Object.keys(o).length === JUDGE_CRITERIA.length;
}

/** The judges' mark: the four criteria weigh the same. */
export function judgeAverage(s: JudgeScores): number {
    return (s.looks + s.firstMinute + s.theme + s.kindness) / 4;
}

/** §7 weights; the data part adds up to 0.70, the judges to 0.30. */
export const JAM_WEIGHTS = { time: 0.25, d1: 0.2, d7: 0.15, playRate: 0.1, judges: 0.3 } as const;

/**
 * Percentile ranks (0..1) of each value in the list, as Postgres percent_rank() and gate 5:
 * (rank − 1) / (n − 1), ties share the lowest rank; a single value gets 0.5.
 */
export function percentRanks(values: readonly number[]): number[] {
    if (values.length <= 1) return values.map(() => 0.5);
    return values.map((v) => values.filter((x) => x < v).length / (values.length - 1));
}

export interface JamMetrics {
    id: string;
    players: number;
    avgPlayMs: number;
    d1: number;
    d7: number;
    playRate: number;
    judges: JudgeScores | null;
}

export interface JamScore {
    id: string;
    ranked: boolean;
    /** Data part alone, 0..100; null when under the player threshold. */
    metricsScore: number | null;
    /** The jam score, 0..100; null when not ranked or not judged yet. */
    finalScore: number | null;
}

const round2 = (n: number) => Math.round(n * 100) / 100;

/** The jam score of §7, the same as app_private.jam_compute (kept here for the tests and the admin preview). */
export function jamScores(entries: readonly JamMetrics[], minPlayers: number): JamScore[] {
    const ranked = entries.filter((e) => e.players >= minPlayers);
    const pct = {
        time: percentRanks(ranked.map((e) => e.avgPlayMs)),
        d1: percentRanks(ranked.map((e) => e.d1)),
        d7: percentRanks(ranked.map((e) => e.d7)),
        playRate: percentRanks(ranked.map((e) => e.playRate)),
    };
    const part = new Map(
        ranked.map((e, i) => [e.id, 100 * (JAM_WEIGHTS.time * pct.time[i] + JAM_WEIGHTS.d1 * pct.d1[i] + JAM_WEIGHTS.d7 * pct.d7[i] + JAM_WEIGHTS.playRate * pct.playRate[i])]),
    );
    return entries.map((e) => {
        const p = part.get(e.id);
        if (p === undefined) return { id: e.id, ranked: false, metricsScore: null, finalScore: null };
        return {
            id: e.id,
            ranked: true,
            metricsScore: round2(p / 0.7),
            finalScore: e.judges ? round2(p + JAM_WEIGHTS.judges * judgeAverage(e.judges)) : null,
        };
    });
}

/** "12 phút" style minutes for the public board (rounded, at least 1 once anyone played). */
export function minutesOf(ms: number): number {
    return ms <= 0 ? 0 : Math.max(1, Math.round(ms / 60_000));
}
