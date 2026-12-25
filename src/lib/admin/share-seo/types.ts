/** What /api/admin/share-seo answers (docs/nghiep-vu/96-chia-se-va-seo.md). Types only: the panel in the browser imports it. */
export const RANGES = [7, 30, 90] as const;
export type RangeDays = (typeof RANGES)[number];

/** Weeks of the chart, the running one included. */
export const CHART_WEEKS = 12;

export interface ChannelCount {
    channel: string;
    /** /s/ links made in the period. */
    links: number;
    /** Of those, opened at least once. */
    opened: number;
    /** Times those links were opened, to this day. */
    opens: number;
}

export const SEO_CHECKS = ['title', 'description', 'ogImage', 'sitemap', 'languages', 'jsonLd', 'canonical', 'viOnly'] as const;
export type SeoCheckId = (typeof SEO_CHECKS)[number];
export interface SeoCheck {
    id: SeoCheckId;
    ok: boolean;
    /** What was measured or found, without words to translate: "vi 64 · en 73". */
    detail?: string;
}

export interface SearchTotals {
    clicks: number;
    impressions: number;
    /** Average place in the results, weighted by impressions; null without any. */
    position: number | null;
}
export interface SearchQuery extends SearchTotals {
    query: string;
}

export interface WeekPoint {
    /** Monday, YYYY-MM-DD. */
    week: string;
    share: number;
    /** null: Google's numbers do not reach this week. */
    google: number | null;
}

export interface ArticleReport {
    slug: string;
    title: string;
    hasGame: boolean;
    channels: ChannelCount[];
    /** People (players) who opened one of the links, the sharer left out. */
    openers: number;
    /** Of those, played the article's game afterwards. */
    played: number;
    /** Of those, came back on a later day. */
    returned: number;
    /** Arrivals from search engines, only of people who agreed to usage measurement. */
    engines: Record<string, number>;
    google: SearchTotals | null;
    queries: SearchQuery[];
    weeks: WeekPoint[];
    seo: SeoCheck[];
}

export interface TemplateCount {
    no: number;
    copies: number;
    opens: number;
}

export interface SharerRow {
    /** Asks for the nickname; never shown. */
    id: string;
    /** The start of the id: "Người chơi #A1B2C3". */
    tag: string;
    links: number;
    opens: number;
}

/** missing: no key; invalid: key or address unreadable; not_migrated: no table yet; waiting: no data yet; ready. */
export type GoogleStatus = 'missing' | 'invalid' | 'not_migrated' | 'waiting' | 'ready';

export interface ShareSeoReport {
    days: RangeDays;
    articles: ArticleReport[];
    templates: TemplateCount[];
    sharers: SharerRow[];
    google: { status: GoogleStatus; lastDay: string | null; fetchedAt: string | null; queries: SearchQuery[] };
}
