/** Which search engine a visit came from, read from the referrer. Its name only: the address and the words searched are never kept. */
export const SEARCH_ENGINES = ['google', 'bing', 'coccoc', 'duckduckgo'] as const;
export type SearchEngine = (typeof SEARCH_ENGINES)[number];

/** TrackEvent of an arrival at an article from a search engine: { slug, source, lang }. */
export const NEWS_VIEW = 'news_view';

const HOSTS: Array<[SearchEngine, RegExp]> = [
    // google.com, google.com.vn…, not mail.google.com or news.google.com; and Google's own app on Android.
    ['google', /^((www\.|m\.)?google\.(com|[a-z]{2})(\.[a-z]{2})?|com\.google\.android\.googlequicksearchbox)$/],
    ['bing', /^((www|cn|m)\.)?bing\.com$/],
    ['coccoc', /^((www|search|m)\.)?coccoc\.com$/],
    ['duckduckgo', /^((www|html|lite|start)\.)?duckduckgo\.com$/],
];

export function searchEngine(referrer: string | null | undefined): SearchEngine | null {
    if (!referrer) return null;
    try {
        const { protocol, hostname } = new URL(referrer);
        if (!['https:', 'http:', 'android-app:'].includes(protocol)) return null;
        return HOSTS.find(([, re]) => re.test(hostname.toLowerCase()))?.[0] ?? null;
    } catch {
        return null;
    }
}

/** The article of a path without its language ("/news/leaf-cell-guide"), or null. */
export const newsSlugOf = (path: string): string | null => /^\/news\/([a-z0-9-]{1,80})\/?$/.exec(path)?.[1] ?? null;
