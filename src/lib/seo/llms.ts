/**
 * /llms.txt and /en/llms.txt (https://llmstxt.org, docs/nghiep-vu/124-seo-cho-ai.md): what Game9K is and where
 * things are, in Markdown, for AI search. Every list comes from the data the pages themselves use, so a new
 * game, article or wiki page is in it by itself. Server only: it reads the catalogue.
 */
import { EDU_SUBJECTS, eduPath } from '@/src/data/education';
import { isOwnGame } from '@/src/data/own-games';
import { inLocale } from '@/src/data/own-games-en';
import { PLAYCOMBO_CATEGORIES, categoryLabel, gameTitle, type PlayComboGame } from '@/src/data/playcombo';
import { playHref } from '@/src/components/play/play-extras';
import { localePath } from '@/src/lib/i18n/locale-path';
import { NEWS, newsPath } from '@/src/lib/news/articles';
import { newsText } from '@/src/lib/news/read';
import { gamesHref } from '@/src/lib/shelves/games-route';
import { HOME_EXCLUDED } from '@/src/lib/shelves/home-excluded';
import { absoluteUrl } from '@/src/lib/site';
import { WIKI_COPY } from '@/src/lib/wiki/copy';
import { WIKI_CATEGORIES, wikiIn } from '@/src/lib/wiki/pages';
import { pageText } from './meta';
import { BRAND, SEO_PAGES, SEO_PATHS, type SeoPage } from './pages';
import { indexableGames } from './sitemap-data';

/** The languages it is written in, those of the articles and the wiki. */
export type LlmsLang = 'vi' | 'en';
export const llmsPath = (lang: LlmsLang): string => (lang === 'vi' ? '/llms.txt' : '/en/llms.txt');

const COPY = {
    vi: {
        summary:
            'Game9K (game9k.com) là cổng game miễn phí, chơi ngay trên trình duyệt của điện thoại và máy tính, không cần cài đặt. Game9K tuyển chọn game, tự làm game có Chip, chú cáo hoa tiêu, và viết Wiki cùng Bài Viết từ Chip.',
        notes: [
            'Chơi được ngay, không bắt đăng ký. Đăng nhập khi muốn giữ tiến trình.',
            'Trang có 12 ngôn ngữ. Tiếng Việt ở địa chỉ gốc, tiếng Anh ở /en.',
        ],
        other: 'Bản tiếng Anh của tệp này',
        start: 'Bắt đầu',
        home: 'Trang chủ',
        categories: 'Danh mục game',
        own: 'Game do Game9K tự làm',
        wiki: 'Wiki Game9K',
        news: 'Bài Viết từ Chip',
        about: 'Về Game9K',
        optional: 'Optional',
        sitemap: 'Sơ đồ trang (XML)',
    },
    en: {
        summary:
            'Game9K (game9k.com) is a free game site: play at once in the browser of a phone or a computer, nothing to install. Game9K picks its games by hand, makes its own games with Chip, a fox navigator, and writes a Wiki and News from Chip.',
        notes: [
            'Play at once, no sign-up needed. Sign in to keep your progress.',
            'The site is in 12 languages. Vietnamese is at the root address, English under /en.',
        ],
        other: 'This file in Vietnamese',
        start: 'Start here',
        home: 'Home',
        categories: 'Game categories',
        own: 'Games made by Game9K',
        wiki: 'Game9K Wiki',
        news: 'News from Chip',
        about: 'About Game9K',
        optional: 'Optional',
        sitemap: 'Sitemap (XML)',
    },
} as const;

const START: readonly SeoPage[] = ['daily', 'events', 'leaderboard', 'chip'];
const ABOUT: readonly SeoPage[] = ['about', 'parents', 'privacy', 'terms', 'copyright', 'studio', 'press'];

const flat = (text: string): string => text.replace(/\s+/g, ' ').trim();

/** `- [name](address): note`, the only kind of line a list of llms.txt has. */
function link(name: string, address: string, note = ''): string {
    const label = flat(name).replace(/[[\]\\]/g, '\\$&');
    return `- [${label}](${absoluteUrl(address)})${note ? `: ${flat(note)}` : ''}`;
}

/** The whole file. `games`: what search engines may index (indexableGames), so nothing hidden, removed or unselected. */
export function llmsText(lang: LlmsLang, games: readonly PlayComboGame[]): string {
    const copy = COPY[lang];
    const wiki = WIKI_COPY[lang];
    const at = (path: string): string => localePath(path, lang);
    const t = (key: Parameters<typeof pageText>[1]): string => pageText(lang, key);
    // Rule A2: dice games are never put forward.
    const shown = games.filter((g) => !HOME_EXCLUDED.has(g.id));
    const own = shown.filter((g) => isOwnGame(g.id));
    const shownIds = new Set(shown.map((g) => g.id));
    const page = (p: SeoPage, values?: Record<string, number>): string =>
        link(pageText(lang, SEO_PAGES[p].title, values), at(SEO_PATHS[p]), pageText(lang, SEO_PAGES[p].description, values));

    const sections: Array<[string, string[]]> = [
        [copy.start, [link(copy.home, at('/'), t('meta.description')), page('play', { count: games.length }), ...START.map((p) => page(p))]],
        [
            copy.categories,
            [
                ...PLAYCOMBO_CATEGORIES.filter((c) => shown.some((g) => g.category === c.id)).map((c) => link(categoryLabel(c.id, t), at(gamesHref({ category: c.id }, 'q', 1)))),
                link(t('edu.title'), at(eduPath()), t('seo.education.description')),
                ...EDU_SUBJECTS.map((s) => link(`${t('edu.title')}: ${t(`edu.subject.${s}`)}`, at(eduPath(s)))),
            ],
        ],
        [copy.own, own.map((g) => link(gameTitle(g, t), at(playHref(g.id, g.title)), inLocale(g, lang).description))],
        [
            copy.wiki,
            [
                link(wiki.name, at('/wiki'), wiki.description),
                ...WIKI_CATEGORIES.filter((c) => wikiIn(c).length).map((c) => link(wiki.categories[c].name, at(`/wiki/${c}`), wiki.categories[c].line)),
            ],
        ],
        [
            copy.news,
            [
                page('news'),
                // The guide of a game that left the shelf leaves with it.
                ...NEWS.filter((n) => !n.game || shownIds.has(n.game)).map((n) => link(newsText(n, lang).title, at(newsPath(n.slug)), newsText(n, lang).dek)),
            ],
        ],
        [copy.about, ABOUT.map((p) => page(p))],
        // The section name the format gives to links a reader may skip.
        [copy.optional, [link(copy.other, llmsPath(lang === 'vi' ? 'en' : 'vi')), link(copy.sitemap, '/sitemap.xml')]],
    ];
    return [
        `# ${BRAND}`,
        `> ${copy.summary}`,
        copy.notes.map((n) => `- ${n}`).join('\n'),
        ...sections.filter(([, lines]) => lines.length).map(([title, lines]) => `## ${title}\n\n${lines.join('\n')}`),
    ].join('\n\n') + '\n';
}

export async function llmsResponse(lang: LlmsLang): Promise<Response> {
    return new Response(llmsText(lang, await indexableGames()), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
