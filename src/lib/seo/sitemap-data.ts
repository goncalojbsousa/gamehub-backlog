import { playHref } from '@/src/components/play/play-extras';
import { PLAYCOMBO_CATEGORIES, cardImageUrl, isRemovedGame } from '@/src/data/playcombo';
import { isSelectedGame } from '@/src/data/playcombo-games';
import { isStudioSlug, playableGames } from '@/src/lib/catalog/studio';
import { SEASONAL_EVENTS } from '@/src/lib/events/seasonal';
import { EDU_SUBJECTS, eduPath } from '@/src/data/education';
import { JAMS, jamPath } from '@/src/lib/jams/rules';
import { eventsAround, publicId } from '@/src/lib/astro/events';
import { gamesHref } from '@/src/lib/shelves/games-route';
import { absoluteUrl } from '@/src/lib/site';
import { SITEMAP_PAGES, isPrivatePath, localizedEntries, type SitemapEntry, type SitemapFile } from './sitemap';
import { languageLinks } from './alternates';
import { wikiSitemapEntries } from '@/src/lib/wiki/seo';
import { NEWS, NEWS_LOCALES, newsCover, newsPath } from '@/src/lib/news/articles';
import { quizGames, quizPath } from '@/src/lib/quiz/catalog';

/** Games search engines may index: playable (not hidden by an admin), not removed, in the selection or from a studio. */
export async function indexableGames() {
    return (await playableGames()).filter((g) => !isRemovedGame(g) && (isStudioSlug(g.id) || isSelectedGame(g.id)));
}

/**
 * The entries of one sitemap file (server only: reads the catalogue): every
 * page in its 12 languages, each listing the 12 and x-default (doc 52).
 */
export async function sitemapEntries(file: SitemapFile, now: Date = new Date()): Promise<SitemapEntry[]> {
    return localizedEntries(await pageEntries(file, now), languageLinks);
}

/** One entry per page, at its Vietnamese address. */
async function pageEntries(file: SitemapFile, now: Date): Promise<SitemapEntry[]> {
    if (file === 'pages') {
        const astro = eventsAround(now)
            .filter((e) => Date.parse(e.at) + 86_400_000 >= now.getTime())
            .map((e) => `/events/sky/${publicId(e)}`);
        const paths = [...SITEMAP_PAGES, ...EDU_SUBJECTS.map((s) => eduPath(s)), ...SEASONAL_EVENTS.map((e) => `/events/${e.slug}`), ...JAMS.map(jamPath), ...astro];
        // Bài Viết từ Chip: each article in the two languages it is written in, with its picture.
        const news = NEWS.map((n) => ({ loc: absoluteUrl(newsPath(n.slug)), lastmod: n.date.slice(0, 10), images: [absoluteUrl(newsCover(n))], only: NEWS_LOCALES }));
        // Thiệp Giáng sinh (doc 141): tạm chỉ bản tiếng Việt, như bài viết — các ngôn ngữ khác theo sau.
        const pathsOnly = paths.filter((p) => p !== '/chip/holiday-card' && p !== '/chip/how-far' && !isPrivatePath(p));
        const holidayCard: SitemapEntry = { loc: absoluteUrl('/chip/holiday-card'), only: ['vi'] };
        // "Xa là bao xa?" (doc 149): the journey is written in Vietnamese and English.
        const howFar: SitemapEntry = { loc: absoluteUrl('/chip/how-far'), only: ['vi', 'en'] };
        // The quiz hub and one page per quiz; questions are written in Vietnamese and English.
        const quizzes = ['/chip/quiz', ...quizGames().map((g) => quizPath(g.id))].map((p): SitemapEntry => ({ loc: absoluteUrl(p), only: ['vi', 'en'] }));
        return [...quizzes, ...pathsOnly.map((p): SitemapEntry => ({ loc: absoluteUrl(p) })), holidayCard, howFar, ...news, ...wikiSitemapEntries()];
    }
    const games = await indexableGames();
    if (file === 'categories') {
        return PLAYCOMBO_CATEGORIES.filter((c) => games.some((g) => g.category === c.id)).map((c) => ({ loc: absoluteUrl(gamesHref({ category: c.id }, 'q', 1)) }));
    }
    return games.map((g) => {
        const image = cardImageUrl(g.image, 600);
        return { loc: absoluteUrl(playHref(g.id, g.title)), ...(image ? { images: [absoluteUrl(image)] } : {}) };
    });
}
