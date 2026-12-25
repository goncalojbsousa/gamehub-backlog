/**
 * E5 · Growth ratios from app_private.growth_report (spec 02 §0.5).
 *
 *   invites per player = share_click ÷ active players
 *   conversion         = first plays from a link ÷ share_click
 *   K                  = invites per player × conversion = first plays ÷ active
 *   strict K           = as K, counting only invitees who came back another day
 *
 * A ratio with a zero denominator is null ("–"), never 0, so an empty week does
 * not read as a measured zero.
 */

export interface GrowthWeekRaw {
    week: string;
    active: number;
    shareClicks: number;
    firstPlays: number;
    qualified: number;
}

export interface GrowthWeek extends GrowthWeekRaw {
    invitesPerActive: number | null;
    conversion: number | null;
    k: number | null;
    kStrict: number | null;
}

export interface ChannelRow {
    channel: string;
    clicks: number;
    links: number;
    opens: number;
    firstPlays: number;
    qualified: number;
}

export interface RetentionRow {
    key: string;
    /** Game title, for rows keyed by game slug. */
    title?: string;
    players: number;
    n1: number;
    d1: number;
    n7: number;
    d7: number;
    n30: number;
    d30: number;
}

export interface GrowthReport {
    today: string;
    weeks: GrowthWeek[];
    channels: ChannelRow[];
    retentionBySource: RetentionRow[];
    retentionByGame: RetentionRow[];
}

export function ratio(part: number, whole: number): number | null {
    return whole > 0 ? part / whole : null;
}

/** The target band for K in phase 1 (spec 02 §0.5). */
export const K_TARGET = { low: 0.1, high: 0.3 } as const;

export function withRatios(week: GrowthWeekRaw): GrowthWeek {
    return {
        ...week,
        invitesPerActive: ratio(week.shareClicks, week.active),
        conversion: ratio(week.firstPlays, week.shareClicks),
        k: ratio(week.firstPlays, week.active),
        kStrict: ratio(week.qualified, week.active),
    };
}

const num = (v: unknown) => (typeof v === 'number' ? v : Number(v ?? 0)) || 0;

/** Normalise the SQL function's JSON (counts may arrive as strings or bigints). */
export function parseGrowthReport(raw: unknown): GrowthReport {
    const r = (raw ?? {}) as Record<string, unknown>;
    const list = (v: unknown) => (Array.isArray(v) ? (v as Record<string, unknown>[]) : []);
    const retention = (row: Record<string, unknown>): RetentionRow => ({
        key: String(row.key ?? ''),
        players: num(row.players),
        n1: num(row.n1),
        d1: num(row.d1),
        n7: num(row.n7),
        d7: num(row.d7),
        n30: num(row.n30),
        d30: num(row.d30),
    });
    return {
        today: String(r.today ?? ''),
        weeks: list(r.weeks).map((w) =>
            withRatios({
                week: String(w.week ?? ''),
                active: num(w.active),
                shareClicks: num(w.shareClicks),
                firstPlays: num(w.firstPlays),
                qualified: num(w.qualified),
            })
        ),
        channels: list(r.channels).map((c) => ({
            channel: String(c.channel ?? 'unknown'),
            clicks: num(c.clicks),
            links: num(c.links),
            opens: num(c.opens),
            firstPlays: num(c.firstPlays),
            qualified: num(c.qualified),
        })),
        retentionBySource: list(r.retentionBySource).map(retention),
        retentionByGame: list(r.retentionByGame).map(retention),
    };
}
