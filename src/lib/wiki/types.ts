/**
 * Wiki Game9K: the shape of one page. One file per page, src/data/wiki/<category>/<slug>.ts, the address is
 * /wiki/<category>/<slug>. Six sessions write pages against this file: never rename a field, only add optional ones.
 */
export type WikiCategory = 'games' | 'studios' | 'space' | 'life' | 'chemistry' | 'world' | 'glossary' | 'events';
export type WikiLang = 'vi' | 'en';

export interface WikiSource {
    title: string;
    url: string;
    /** YYYY-MM-DD */
    accessed: string;
}

/** One question of the small quiz under a page. Nothing is graded or kept: the reader tries until it is right. */
export interface WikiQuestion {
    ask: string;
    /** Three or four different answers, in the order they are shown. */
    options: string[];
    /** Index of the right one in `options`. */
    answer: number;
    /** Chip's short reason, shown once the right one is found. */
    why: string;
}

export interface WikiText {
    title: string;
    /** One sentence, at most 160 characters: also the meta description. */
    summary: string;
    /** Markdown: ## headings, paragraphs, lists, tables. No raw HTML. */
    body: string;
    /** Label shown -> value, both in this text's language. */
    infobox?: Record<string, string>;
    /** Optional questions about this page, asked under its text when the reader wants them. */
    quiz?: WikiQuestion[];
}

export interface WikiPage {
    category: WikiCategory;
    /** English, lowercase, hyphenated; same as the file name; never changes. */
    slug: string;
    text: { vi: WikiText; en?: WikiText };
    /** Ids of games in the catalogue (e.g. g9k-time-train): Play button and game card. */
    gameIds?: string[];
    /** 'category/slug' of other wiki pages. */
    related?: string[];
    /** Slugs of articles in src/data/news/. */
    newsSlugs?: string[];
    /** Required for space, life and chemistry; may be empty for pages about Game9K itself. */
    sources: WikiSource[];
    /** YYYY-MM-DD */
    updated: string;
    /**
     * Glossary only: the languages in which the title is also an everyday word ("Loop", "Reflex"). Other pages then do
     * not underline it by themselves; names under "Cách gọi khác" / "Also called" still are.
     */
    commonTitle?: WikiLang[];
    /** Leave empty: only a real reviewer may fill this in. */
    reviewedBy?: string;
}
