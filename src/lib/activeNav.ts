/** The main menu, in order. `also` lists pages that belong to an entry without being under its address. */
export const NAV_ITEMS = [
    { href: '/', label: 'nav.home' },
    { href: '/play', label: 'play.nav', also: ['/games'] },
    { href: '/events', label: 'nav.events', also: ['/jams'] },
    // Chip's own pages (/chip/*) and two features; a dropdown on a computer, a group in the phone menu (docs/nghiep-vu/61).
    { href: '/chip', label: 'nav.chip', also: ['/news'] },
    { href: '/daily', label: 'nav.daily' },
    { href: '/leaderboard', label: 'nav.leaderboard' },
    { href: '/friends', label: 'nav.friends' },
    { href: '/family', label: 'nav.family' },
    { href: '/gamification', label: 'nav.gamification' },
    { href: '/plus', label: 'nav.plus' },
    { href: '/playground', label: 'nav.playground' },
    { href: '/search', label: 'nav.search' },
] as const;

export type NavHref = (typeof NAV_ITEMS)[number]['href'];

const under = (path: string, base: string) => path === base || path.startsWith(`${base}/`);

/** Which menu entry the visitor is in, or null on a page that belongs to none (settings, legal…). */
export function activeNav(pathname: string | null): NavHref | null {
    if (!pathname) return null;
    if (pathname === '/') return '/';
    const item = NAV_ITEMS.find((i) => i.href !== '/' && (under(pathname, i.href) || ('also' in i && i.also.some((a) => under(pathname, a)))));
    return item?.href ?? null;
}
