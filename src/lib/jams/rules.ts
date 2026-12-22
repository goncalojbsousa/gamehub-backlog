/**
 * Hội làm game (game jams for studios): pure rules, safe on the client. Everything goes by the jam's slug.
 * docs/nghiep-vu/70-game-jam-tet-2027.md (shared rules, Tết 2027), 73-hoi-lam-game-giang-sinh-2026.md.
 * The same dates and limits live in SQL (migration 20261222120000_game_jam seeds "GameJam");
 * tests/player/game-jam.test.ts pins both.
 *
 * No money anywhere: no prize money, no paid entry, no virtual currency. The page shows players and
 * average play time; the jam score stays hidden until the results day.
 */
import { dayAfter } from './dates';

export interface JamRules {
    slug: string;
    /** Catalogue keys of the name, the theme and the player badge (the page's own wording is in its copy.ts). */
    copy: { name: 'jam.christmas2026.name' | 'jam.tet2027.name'; theme: 'jam.christmas2026.theme' | 'jam.tet2027.theme'; badge: 'badge.jamMarketXmas.name' | 'badge.jamMarket.name' };
    emoji: string;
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
    /** Results day. Scores never show before it. */
    resultsOn: string;
    maxEntries: number;
    /** Different players a game needs to enter the data ranking. */
    minPlayers: number;
    /** Play time counted per player per game, at most. */
    playCapMinutes: number;
    /** Different jam games finished once for the player badge. */
    marketGames: number;
}

export const JAM_CHRISTMAS_2026: JamRules = {
    slug: 'christmas-2026',
    copy: { name: 'jam.christmas2026.name', theme: 'jam.christmas2026.theme', badge: 'badge.jamMarketXmas.name' },
    emoji: '🎁',
    eventSlug: 'christmas-2026',
    opensAt: '2026-12-23T08:00:00+07:00',
    closesAt: '2027-01-04T23:59:59+07:00',
    fixDeadline: '2027-01-06T23:59:59+07:00',
    playStartsOn: '2027-01-08',
    playEndsOn: '2027-01-18',
    d7LastFirstDay: '2027-01-11',
    resultsOn: '2027-01-23',
    maxEntries: 40,
    minPlayers: 100,
    playCapMinutes: 60,
    marketGames: 5,
};

export const JAM_TET_2027: JamRules = {
    slug: 'lunar-new-year-2027',
    copy: { name: 'jam.tet2027.name', theme: 'jam.tet2027.theme', badge: 'badge.jamMarket.name' },
    emoji: '🌸',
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

export const JAMS: readonly JamRules[] = [JAM_CHRISTMAS_2026, JAM_TET_2027];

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

/** The jam taking games now: the one `/studio/submit` offers when the address names none. */
export function openJam(now: Date): JamRules | null {
    return JAMS.find((j) => jamPhase(now, j, false) === 'open') ?? null;
}

/** Jams with a shelf on their event page, on /events and in the menu: from the opening to 30 days after the results. */
export function jamsShown(now: Date): JamRules[] {
    const t = now.getTime();
    return JAMS.filter((j) => t >= Date.parse(j.opensAt) && vnDayOf(now) <= dayAfter(j.resultsOn, 30));
}

export type HomeJamPhase = 'open' | 'play' | 'results';

/**
 * §8 · The card at the top of the home page turns itself on and off by date: taking games, being
 * played, then the published results for 14 days. When two jams overlap, the one to play wins,
 * then fresh results, then the one taking games.
 */
export function homeJam(now: Date, published: ReadonlySet<string>): { jam: JamRules; phase: HomeJamPhase } | null {
    const found = JAMS.map((jam) => ({ jam, phase: jamPhase(now, jam, published.has(jam.slug)) }));
    for (const want of ['play', 'results', 'open'] as const) {
        const hit = found.find((x) => x.phase === want && (want !== 'results' || vnDayOf(now) <= dayAfter(x.jam.resultsOn, 14)));
        if (hit) return { jam: hit.jam, phase: want };
    }
    return null;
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

/** What one judge gives a game (0–100 each): looks, first minute and kindness together; the theme on its own. */
export const JUDGE_CRITERIA = ['judgeScore', 'themeScore'] as const;
export type JudgeCriterion = (typeof JUDGE_CRITERIA)[number];
export type JudgeScores = Record<JudgeCriterion, number>;

export function validJudgeScores(v: unknown): v is JudgeScores {
    if (!v || typeof v !== 'object') return false;
    const o = v as Record<string, unknown>;
    return JUDGE_CRITERIA.every((k) => Number.isInteger(o[k]) && (o[k] as number) >= 0 && (o[k] as number) <= 100) && Object.keys(o).length === JUDGE_CRITERIA.length;
}

/**
 * Doc 79 · How a jam is judged, chosen by the organisers: marks 0–100 game by game, blind pairs
 * ("Bài A / Bài B"), or both. A game's mark from pairs is 100 × (wins + ½ ties) / comparisons for each
 * criterion; with both ways each counts half. Worked out in SQL (app_private.jam_compute).
 */
export const JUDGING_MODES = ['SINGLE', 'PAIRS', 'BOTH'] as const;
export type JudgingMode = (typeof JUDGING_MODES)[number];
/** Times each judge compares each game (fewer when the jam has too few games). */
export const PAIR_ROUNDS = { min: 1, max: 10 } as const;
export const PAIR_PICKS = ['A', 'TIE', 'B'] as const;
export type PairPick = (typeof PAIR_PICKS)[number];
export type PairPicks = Record<JudgeCriterion, PairPick>;

/** The average of the judges who did mark the game (a recused judge has no row here); null when nobody has. */
export function judgeAverage(list: readonly JudgeScores[]): JudgeScores | null {
    if (!list.length) return null;
    const avg = (k: JudgeCriterion) => list.reduce((sum, x) => sum + x[k], 0) / list.length;
    return { judgeScore: avg('judgeScore'), themeScore: avg('themeScore') };
}

/** §7a · What a seat on the panel allows, and what a fact check can say. FAIL keeps a game off the shelf. */
export const JUDGE_ROLES = ['SCORE', 'FACT_CHECK', 'BOTH'] as const;
export type JudgeRole = (typeof JUDGE_ROLES)[number];
export const FACT_CHECKS = ['PENDING', 'PASS', 'FAIL', 'NOT_NEEDED'] as const;
export type FactCheck = (typeof FACT_CHECKS)[number];

/** §7 weights: data 0.60, judges 0.25, theme 0.15. */
export const JAM_WEIGHTS = { time: 0.2, d1: 0.15, d7: 0.15, playRate: 0.1, judges: 0.25, theme: 0.15 } as const;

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
    /** One mark per judge who marked it. */
    judges: readonly JudgeScores[];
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
        const marks = judgeAverage(e.judges);
        return {
            id: e.id,
            ranked: true,
            metricsScore: round2(p / 0.6),
            finalScore: marks ? round2(p + JAM_WEIGHTS.judges * marks.judgeScore + JAM_WEIGHTS.theme * marks.themeScore) : null,
        };
    });
}

/**
 * §6, §6a · The awards. first: highest jam score. data ("Người chơi thương nhất"): highest data score.
 * votes ("Người chơi chọn"): most valid votes. judges ("Giám khảo chọn"): the two highest judges' marks
 * among games with no other award, under the player threshold too. One game may hold the first three together.
 */
export const JAM_AWARDS = ['first', 'data', 'votes', 'judges'] as const;
export type JamAward = (typeof JAM_AWARDS)[number];
export const AWARD_KEYS = { first: 'jam.award.first', data: 'jam.award.data', votes: 'jam.award.votes', judges: 'jam.award.judges' } as const;
const JUDGES_PICKS = 2;

export interface AwardEntry {
    id: string;
    ranked: boolean;
    finalScore: number | null;
    metricsScore: number | null;
    judgeScore: number | null;
    themeScore: number | null;
    votes: number;
}

/** Ties: the higher jam score, then the judges, the theme, and last the id, so everyone always sees the same winners. */
export function jamAwards(entries: readonly AwardEntry[]): Map<string, JamAward[]> {
    const won = new Map<string, JamAward[]>();
    const best = (list: readonly AwardEntry[], value: (e: AwardEntry) => number | null) =>
        [...list]
            .filter((e) => (value(e) ?? 0) > 0)
            .sort(
                (a, b) =>
                    value(b)! - value(a)! ||
                    (b.finalScore ?? -1) - (a.finalScore ?? -1) ||
                    (b.judgeScore ?? -1) - (a.judgeScore ?? -1) ||
                    (b.themeScore ?? -1) - (a.themeScore ?? -1) ||
                    a.id.localeCompare(b.id),
            );
    const give = (e: AwardEntry | undefined, award: JamAward) => e && won.set(e.id, [...(won.get(e.id) ?? []), award]);
    const ranked = entries.filter((e) => e.ranked);
    give(best(ranked, (e) => e.finalScore)[0], 'first');
    give(best(ranked, (e) => e.metricsScore)[0], 'data');
    give(best(entries, (e) => e.votes)[0], 'votes');
    const free = entries.filter((e) => !won.has(e.id));
    for (const e of best(free, (x) => x.judgeScore).slice(0, JUDGES_PICKS)) give(e, 'judges');
    return won;
}

/** Winners first (in the order of the awards), everything else after, as it was. */
export function awardOrder<T>(items: readonly T[], awardsOf: (item: T) => readonly JamAward[]): T[] {
    const rank = (x: T) => Math.min(JAM_AWARDS.length, ...awardsOf(x).map((a) => JAM_AWARDS.indexOf(a)));
    return [...items].sort((a, b) => rank(a) - rank(b));
}

const HOME_DAYS: Record<JamAward, number> = { first: 14, data: 7, votes: 7, judges: 0 };

/** §6 · Winners with a card on the home page: 14 days for the first prize, 7 for the two player prizes, from the day the results are out. */
export function winnersOnHome<T extends { awards: readonly JamAward[] }>(now: Date, jam: JamRules, publishedOn: string, winners: readonly T[]): T[] {
    const from = publishedOn > jam.resultsOn ? publishedOn : jam.resultsOn;
    const today = vnDayOf(now);
    if (today < from) return [];
    return awardOrder(winners.filter((w) => w.awards.some((a) => today < dayAfter(from, HOME_DAYS[a]))), (w) => w.awards);
}

/** "12 phút" style minutes for the public board (rounded, at least 1 once anyone played). */
export function minutesOf(ms: number): number {
    return ms <= 0 ? 0 : Math.max(1, Math.round(ms / 60_000));
}
