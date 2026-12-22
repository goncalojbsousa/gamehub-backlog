import { defaultLocale, isLocaleCode, type LocaleCode } from '@/src/constants/locales';
import { isLocalizablePath, localePath, splitLocalePath } from './locale-path';

/** Request header the middleware sets with the address's language, for the 404 page (src/app/global-not-found.tsx). */
export const LOCALE_HEADER = 'x-g9k-locale';

/**
 * What the middleware does with an address (docs/nghiep-vu/52-duong-dan-theo-ngon-ngu.md).
 * Pure and edge-safe, so it is tested on its own (tests/player/locale-paths.test.ts).
 *
 * - `/en/games`: served as it is (`next`), the `[lang]` route reads `en`.
 * - `/games`: Vietnamese, served from the inner `/vi/games` (`rewrite`, the address bar keeps `/games`).
 * - `/vi/games`: not a public address, 308 to `/games`.
 * - `/games` for a visitor who picked English themselves (cookie) and was not
 *   sent yet in this session: 307 to `/en/games`, once (owner, 20/12/2026).
 *   Never for a bot, never for a request that is not a page load, never for a
 *   language only guessed from the browser (that one has no cookie).
 * - `/api`, `/g/`, files, sitemap, robots: untouched.
 */
export type LocaleAction =
    | { type: 'next'; locale: LocaleCode | null; path: string }
    | { type: 'rewrite'; locale: LocaleCode; path: string; to: string }
    | { type: 'redirect'; status: 307 | 308; to: string; once: boolean };

export interface LocaleRequest {
    pathname: string;
    /** `?a=1`, or '' */
    search: string;
    /** The `language` cookie: the visitor's own choice. */
    chosen?: string | null;
    /** The visitor was already sent to their language in this session. */
    redirected?: boolean;
    bot?: boolean;
    /** A top-level page load (Sec-Fetch-Dest: document), not a prefetch, an RSC request or a fetch(). */
    document?: boolean;
}

export function localeAction({ pathname, search, chosen, redirected, bot, document }: LocaleRequest): LocaleAction {
    // Next's own addresses (/_next/…, the dev overlay) and anything without a language version.
    if (pathname.startsWith('/_') || !isLocalizablePath(pathname)) return { type: 'next', locale: null, path: pathname };
    const split = splitLocalePath(pathname);
    if (split.prefixed) {
        // Next writes a page's own share picture as /vi/s/<code>/opengraph-image. Served there, not redirected: a
        // preview crawler may not follow a redirect to a picture.
        if (split.locale === defaultLocale && split.path.endsWith('/opengraph-image')) return { type: 'next', locale: defaultLocale, path: split.path };
        if (split.locale === defaultLocale) return { type: 'redirect', status: 308, to: `${split.path}${search}`, once: false };
        return { type: 'next', locale: split.locale, path: split.path };
    }
    if (document && !bot && !redirected && isLocaleCode(chosen) && chosen !== defaultLocale) {
        return { type: 'redirect', status: 307, to: localePath(`${pathname}${search}`, chosen), once: true };
    }
    return { type: 'rewrite', locale: defaultLocale, path: pathname, to: `/${defaultLocale}${pathname === '/' ? '' : pathname}${search}` };
}
