/**
 * Chip's menu (chủ dự án 20/12/2026, docs/nghiep-vu/61-menu-cua-chip.md): his
 * pages (how-far since 27/12/2026, doc 148; (the station since 22/12/2026, doc 75; the Christmas card since
 * 25/12/2026, doc 141), in the order of the tab bar on /chip/*, then two features that
 * open where the player already is instead of a page of their own.
 *
 * Pure data, no React. Only the lazy menu (src/components/navbar/chip-menu.tsx)
 * and the tab bar (src/components/chip/chip-tabs.tsx) import it, so its words
 * never ride in the first load of a page that has no Chip menu open.
 */
export const CHIP_PAGES = [
    { href: '/chip', label: 'nav.chip.phone', icon: '📱' },
    { href: '/chip/home', label: 'nav.chip.home', icon: '🏡' },
    { href: '/chip/garage', label: 'nav.chip.garage', icon: '🔧' },
    { href: '/chip/station', label: 'nav.chip.station', icon: '🚀' },
    { href: '/chip/family', label: 'nav.chip.family', icon: '🌳' },
    { href: '/chip/bakery', label: 'nav.chip.bakery', icon: '🎂' },
    { href: '/chip/holiday-card', label: 'nav.chip.holidayCard', icon: '🎄' },
    { href: '/chip/quiz', label: 'nav.chip.quiz', icon: '❓' },
    { href: '/chip/stickers', label: 'nav.chip.stickers', icon: '🏷️' },
    { href: '/chip/tv', label: 'nav.chip.tv', icon: '📺' },
    { href: '/chip/how-far', label: 'nav.chip.howFar', icon: '🌌' },
] as const;

export type ChipPageHref = (typeof CHIP_PAGES)[number]['href'];

/** "Hỏi Chip" opens the finder chat already on the page; "Phóng sao" points at the 9KShip in the corner. */
export const CHIP_ACTIONS = [
    { id: 'ask', label: 'nav.chip.ask', icon: '💬' },
    { id: 'ship', label: 'nav.chip.ship', icon: '⭐' },
] as const;

/** Pages about Chip's games outside /chip: a link in the menu, not a tab of /chip/* (Bài Viết từ Chip, doc 94). */
export const CHIP_LINKS = [{ href: '/news', label: 'nav.chip.news', icon: '📰' }] as const;

/** Pages where the 9KShip sits in the corner (docs/nghiep-vu/58): the home page and /play. */
export const SHIP_PAGES = ['/', '/play'];

/** Which of Chip's pages a path is (without the language prefix), or null. */
export function chipPageOf(path: string | null | undefined): ChipPageHref | null {
    if (!path) return null;
    if (path === '/chip') return '/chip';
    const page = CHIP_PAGES.find((p) => p.href !== '/chip' && (path === p.href || path.startsWith(`${p.href}/`)));
    return page?.href ?? null;
}
