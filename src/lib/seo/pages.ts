import type { TranslationKey } from '@/src/constants/i18n/vi';

/**
 * Title and description keys of each public page kind (catalogue `seo.*`).
 * Light on purpose: the browser imports it (DocumentTitle) to rename the tab in
 * the player's language; the server turns it into metadata (meta.ts).
 * Titles carry no brand: BRAND_SUFFIX is added in one place.
 */
export const SEO_PAGES = {
    home: { title: 'meta.title', description: 'meta.description' },
    play: { title: 'seo.play.title', description: 'seo.play.description' },
    events: { title: 'seo.events.title', description: 'seo.events.description' },
    leaderboard: { title: 'seo.leaderboard.title', description: 'seo.leaderboard.description' },
    daily: { title: 'seo.daily.title', description: 'seo.daily.description' },
    chip: { title: 'seo.chip.title', description: 'seo.chip.description' },
    chipHome: { title: 'seo.chipHome.title', description: 'seo.chipHome.description' },
    chipStation: { title: 'seo.chipStation.title', description: 'seo.chipStation.description' },
    chipFamily: { title: 'seo.chipFamily.title', description: 'seo.chipFamily.description' },
    chipBakery: { title: 'seo.chipBakery.title', description: 'seo.chipBakery.description' },
    chipHolidayCard: { title: 'seo.chipHolidayCard.title', description: 'seo.chipHolidayCard.description' },
    chipQuiz: { title: 'seo.chipQuiz.title', description: 'seo.chipQuiz.description' },
    chipTv: { title: 'seo.chipTv.title', description: 'seo.chipTv.description' },
    chipHowFar: { title: 'seo.chipHowFar.title', description: 'seo.chipHowFar.description' },
    chipStickers: { title: 'seo.chipStickers.title', description: 'seo.chipStickers.description' },
    about: { title: 'seo.about.title', description: 'seo.about.description' },
    parents: { title: 'seo.parents.title', description: 'seo.parents.description' },
    search: { title: 'seo.search.title', description: 'seo.play.description' },
    privacy: { title: 'seo.privacy.title', description: 'seo.privacy.description' },
    terms: { title: 'seo.terms.title', description: 'seo.terms.description' },
    copyright: { title: 'seo.copyright.title', description: 'seo.copyright.description' },
    security: { title: 'seo.security.title', description: 'seo.security.description' },
    roadmap: { title: 'seo.roadmap.title', description: 'seo.roadmap.description' },
    gamification: { title: 'seo.gamification.title', description: 'seo.gamification.description' },
    playground: { title: 'playground.title', description: 'playground.subtitle' },
    studio: { title: 'seo.studio.title', description: 'seo.studio.description' },
    launchpad: { title: 'seo.launchpad.title', description: 'seo.launchpad.description' },
    support: { title: 'seo.support.title', description: 'seo.support.description' },
    news: { title: 'seo.news.title', description: 'seo.news.description' },
    press: { title: 'seo.press.title', description: 'seo.press.description' },
    boxPuzzle: { title: 'seo.boxPuzzle.title', description: 'seo.boxPuzzle.description' },
    memoryCards: { title: 'seo.memoryCards.title', description: 'seo.memoryCards.description' },
    orbitLab: { title: 'seo.orbitLab.title', description: 'seo.orbitLab.description' },
    studioRules: { title: 'seo.studioRules.title', description: 'seo.studioRules.description' },
    studioSubmit: { title: 'seo.studioSubmit.title', description: 'seo.studioSubmit.description' },
    studioStarterKit: { title: 'seo.studioStarterKit.title', description: 'seo.studioStarterKit.description' },
    studioTerms: { title: 'seo.studioTerms.title', description: 'seo.studioTerms.description' },
    testGame: { title: 'seo.testGame.title', description: 'seo.testGame.description' },
    christmasSeason: { title: 'seo.christmasSeason.title', description: 'seo.christmasSeason.description' },
} as const satisfies Record<string, { title: TranslationKey; description: TranslationKey }>;

export type SeoPage = keyof typeof SEO_PAGES;

/** The address of each page kind above. */
export const SEO_PATHS: Record<SeoPage, string> = {
    home: '/',
    play: '/play',
    events: '/events',
    leaderboard: '/leaderboard',
    daily: '/daily',
    chip: '/chip',
    chipHome: '/chip/home',
    chipStation: '/chip/station',
    chipFamily: '/chip/family',
    chipBakery: '/chip/bakery',
    chipHolidayCard: '/chip/holiday-card',
    chipQuiz: '/chip/quiz',
    chipStickers: '/chip/stickers',
    chipTv: '/chip/tv',
    chipHowFar: '/chip/how-far',
    about: '/about',
    parents: '/parents',
    search: '/search',
    privacy: '/privacy',
    terms: '/terms',
    copyright: '/copyright',
    security: '/security',
    roadmap: '/roadmap',
    gamification: '/gamification',
    playground: '/playground',
    studio: '/studio',
    launchpad: '/launchpad',
    support: '/support',
    news: '/news',
    press: '/press',
    boxPuzzle: '/playground/box-puzzle',
    memoryCards: '/playground/memory-cards',
    orbitLab: '/journey/system/lab',
    studioRules: '/studio/rules',
    studioSubmit: '/studio/submit',
    studioStarterKit: '/studio/starter-kit',
    studioTerms: '/studio/terms',
    testGame: '/playground/test-game',
    christmasSeason: '/events/christmas-season',
};

export const BRAND = 'Game9K';
export const BRAND_SUFFIX = ` | ${BRAND}`;

/** "Kho game" → "Kho game | Game9K"; a title that already names the brand is left as it is. */
export function brandTitle(title: string): string {
    return title.includes(BRAND) ? title : `${title}${BRAND_SUFFIX}`;
}

/** Fills `{name}` tokens the way the language context's t() does. */
export function fillTokens(text: string, values: Record<string, string | number> = {}): string {
    return text.replace(/\{(\w+)\}/g, (all, name: string) => (name in values ? String(values[name]) : all));
}

/** The page kind of an address, for the tab title; null for pages that name themselves (a game, a profile…). */
export function seoPageOf(pathname: string): SeoPage | null {
    const path = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
    for (const [page, at] of Object.entries(SEO_PATHS) as Array<[SeoPage, string]>) if (at === path) return page;
    return null;
}
