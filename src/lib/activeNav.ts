/** The main menu, in order. `also` lists pages that belong to an entry without being under its address. */
export const NAV_ITEMS = [
    { href: '/', label: 'nav.home' },
    { href: '/play', label: 'play.nav', also: ['/games'] },
    { href: '/events', label: 'nav.events' },
    { href: '/daily', label: 'nav.daily' },
    { href: '/friends', label: 'nav.friends' },
    { href: '/family', label: 'nav.family' },
    { href: '/gamification', label: 'nav.gamification' },
    { href: '/playground', label: 'nav.playground' },
    { href: '/pc', label: 'nav.pcConsole', also: ['/game'] },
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
