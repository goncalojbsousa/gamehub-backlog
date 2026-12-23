/**
 * An arrival at an article from a search engine (docs/nghiep-vu/96-chia-se-va-seo.md §3). Called by the
 * consent gate only while its decision is 'run': a signed-in adult who agreed, no do-not-track signal.
 * Keeps the engine's name, the article and the page's language; never the referrer or the words searched.
 */
import type { PlayerApi } from '@/src/context/playerContext';
import { NEWS_VIEW, newsSlugOf, searchEngine } from '@/src/lib/news/search-source';

/** One arrival per document: moving on inside the site keeps the same referrer. */
let noted = false;

export function noteSearchVisit(pathname: string, lang: string, player: PlayerApi | null) {
    if (noted || !player?.identity) return;
    const slug = newsSlugOf(pathname);
    const source = searchEngine(document.referrer);
    const [landing] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
    // A reload or "back" is not a new arrival, and the article must be the page the search opened.
    if (!slug || !source || landing?.type !== 'navigate' || new URL(landing.name).pathname !== window.location.pathname) return;
    noted = true;
    void player.record({ kind: 'track', name: NEWS_VIEW, props: { slug, source, lang } });
}
