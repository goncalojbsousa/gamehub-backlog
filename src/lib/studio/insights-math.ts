/**
 * Studio insights (docs/nghiep-vu/35-so-lieu-gop-cho-studio.md): the shapes the
 * page reads and the pure steps from SQL rows to them. No database here, so
 * tests run without one. The SQL already hides every cell under K players;
 * these steps hide them again, so a mistake in one layer is caught by the other.
 */

/** Anonymity threshold: a figure resting on fewer distinct players is not shown. */
export const INSIGHTS_K = 10;
/** Days in the window, ending yesterday (Vietnam time): only whole days count. */
export const INSIGHTS_DAYS = 28;
/** A category, or a median, needs this many games over K players. */
export const INSIGHTS_MIN_GAMES = 3;

/** Doc 71: days, from the day an update went live, in which an earlier player counts as back. */
export const RETURN_DAYS = 14;
/** The page shows this many of the studio's newest updates. */
export const RETURN_BUILDS = 20;

export const RANK_METRICS = ['players', 'sessions', 'minutesPerPlayer', 'd1Pct', 'd7Pct'] as const;
export type RankMetric = (typeof RANK_METRICS)[number];

export interface CategoryInsight {
    category: string;
    /** Games of the category that reached K players in the window. */
    games: number;
    /** null = not enough data (fewer than K players or fewer than 3 such games). */
    players: number | null;
    sessions: number | null;
    rounds: number | null;
    minutesPerPlayer: number | null;
    d1Pct: number | null;
    d7Pct: number | null;
}

export interface HourInsight {
    /** 7 × 24, Monday first, hour 0–23 Vietnam time; null = under K players. */
    cells: (number | null)[][];
    byHour: (number | null)[];
    byDow: (number | null)[];
}

export interface OwnGameInsight {
    slug: string;
    title: string;
    category: string;
    metrics: { key: RankMetric; value: number | null; median: number | null; percentile: number | null; peers: number }[];
}

/** Doc 71 · one update of a studio's game: earlier players, and how many of them came back. */
export interface BuildReturn {
    slug: string;
    title: string;
    number: number;
    version: string;
    /** Vietnam days: went live, and the last day that counts. */
    liveDay: string;
    lastDay: string;
    /** The 14 days are not over yet. */
    counting: boolean;
    /** null = fewer than K earlier players. */
    before: number | null;
    back: number | null;
}

export type BuildReturnRow = Omit<BuildReturn, 'before' | 'back'> & { before: bigint | number | null; back: bigint | number | null };

export interface StudioInsights {
    available: boolean;
    from: string;
    to: string;
    k: number;
    days: number;
    categories: CategoryInsight[];
    hours: HourInsight;
    /** Game9K does not record the kind of device yet: always null for now. */
    device: null;
    own: OwnGameInsight[];
    /** Doc 71 · "Người chơi cũ quay lại", newest update first. */
    returns: BuildReturn[];
}

export interface CategoryRow {
    category: string;
    games: number;
    players: bigint | number | null;
    sessions: bigint | number | null;
    rounds: bigint | number | null;
    minutes_pp: unknown;
    d1_pct: number | null;
    d7_pct: number | null;
}
export interface HourRow {
    dow: number | null;
    hour: number | null;
    players: bigint | number | null;
    opens: bigint | number | null;
}
export interface RankRow {
    slug: string;
    category: string;
    metric: string;
    value: unknown;
    peers: number;
    median: unknown;
    percentile: number | null;
}

const num = (v: unknown): number | null => (v == null ? null : Number(v));

export function shiftDay(day: string, days: number): string {
    const d = new Date(`${day}T00:00:00.000Z`);
    d.setUTCDate(d.getUTCDate() + days);
    return d.toISOString().slice(0, 10);
}

/** The 28 whole Vietnam days before `today`. */
export function insightsWindow(today: string): { from: string; to: string } {
    const to = shiftDay(today, -1);
    return { from: shiftDay(to, -(INSIGHTS_DAYS - 1)), to };
}

export function toCategories(rows: CategoryRow[]): CategoryInsight[] {
    return rows
        .map((r) => {
            const players = num(r.players);
            const shown = players != null && players >= INSIGHTS_K && r.games >= INSIGHTS_MIN_GAMES;
            const keep = (v: unknown) => (shown ? num(v) : null);
            return {
                category: r.category,
                games: Number(r.games),
                players: shown ? players : null,
                sessions: keep(r.sessions),
                rounds: keep(r.rounds),
                minutesPerPlayer: keep(r.minutes_pp),
                d1Pct: keep(r.d1_pct),
                d7Pct: keep(r.d7_pct),
            };
        })
        .sort((a, b) => (b.players ?? -1) - (a.players ?? -1) || b.games - a.games || a.category.localeCompare(b.category));
}

/** Opens per cell; a cell under K players stays null. */
export function toHours(rows: HourRow[]): HourInsight {
    const cells = Array.from({ length: 7 }, () => Array<number | null>(24).fill(null));
    const byHour = Array<number | null>(24).fill(null);
    const byDow = Array<number | null>(7).fill(null);
    for (const r of rows) {
        const players = num(r.players);
        const opens = players != null && players >= INSIGHTS_K ? num(r.opens) : null;
        if (opens == null) continue;
        if (r.dow != null && r.hour != null && r.dow >= 1 && r.dow <= 7 && r.hour >= 0 && r.hour < 24) cells[r.dow - 1][r.hour] = opens;
        else if (r.dow == null && r.hour != null && r.hour >= 0 && r.hour < 24) byHour[r.hour] = opens;
        else if (r.hour == null && r.dow != null && r.dow >= 1 && r.dow <= 7) byDow[r.dow - 1] = opens;
    }
    return { cells, byHour, byDow };
}

/** Under K earlier players an update keeps its row but shows no number. */
export function toReturns(rows: BuildReturnRow[]): BuildReturn[] {
    return rows.map((r) => {
        const before = num(r.before);
        const shown = before != null && before >= INSIGHTS_K;
        return {
            slug: r.slug,
            title: r.title,
            number: Number(r.number),
            version: r.version,
            liveDay: r.liveDay,
            lastDay: r.lastDay,
            counting: r.counting,
            before: shown ? before : null,
            back: shown ? num(r.back) : null,
        };
    });
}

export const emptyHours = (): HourInsight => toHours([]);

export function toOwn(rows: RankRow[], titles: Map<string, string>): OwnGameInsight[] {
    const games = new Map<string, OwnGameInsight>();
    for (const r of rows) {
        if (!(RANK_METRICS as readonly string[]).includes(r.metric)) continue;
        let g = games.get(r.slug);
        if (!g) {
            g = { slug: r.slug, title: titles.get(r.slug) ?? r.slug, category: r.category, metrics: [] };
            games.set(r.slug, g);
        }
        const enough = r.peers >= INSIGHTS_MIN_GAMES;
        g.metrics.push({
            key: r.metric as RankMetric,
            value: num(r.value),
            median: enough ? num(r.median) : null,
            percentile: enough ? r.percentile : null,
            peers: r.peers,
        });
    }
    for (const g of games.values()) g.metrics.sort((a, b) => RANK_METRICS.indexOf(a.key) - RANK_METRICS.indexOf(b.key));
    return [...games.values()];
}
