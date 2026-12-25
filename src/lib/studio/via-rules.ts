/**
 * G5 · Link riêng của studio (docs/nghiep-vu/57-ho-so-ra-mat-va-link-studio.md):
 * `/play/<game>?via=<mã studio>`. Pure rules, safe for the middleware (edge),
 * the server and tests: no database, no Node API.
 *
 * What is counted, and only as totals per (studio, game, Vietnam day):
 *  - opens: the server sees a request for the page with a valid `via`;
 *  - sessions and play time: the play page's own event sync is sent from a page
 *    whose address still carries `via` (the Referer header).
 * Nothing about the person is kept: no cookie, no local storage, no player id,
 * no IP, no browser string. Global Privacy Control or Do Not Track: not counted.
 */
import { splitLocalePath } from '@/src/lib/i18n/locale-path';
import { idsFromPlayParam, isStudioSlug } from '@/src/lib/catalog/shared';

/** The query key of the studio link (English, lowercase). */
export const VIA_PARAM = 'via';
/** A studio's code: 8 lowercase letters or digits. */
export const VIA_CODE_RE = /^[a-z0-9]{8}$/;
/** Any figure under this many is "not enough sample" (also enforced in SQL). */
export const VIA_K = 20;
/** Days shown on /studio/insights. */
export const VIA_DAYS = 28;
/** Opens counted per visitor (hashed IP, memory only) per game per day; more are ignored. */
export const VIA_OPENS_PER_VISITOR = 5;

export function isViaCode(code: unknown): code is string {
    return typeof code === 'string' && VIA_CODE_RE.test(code);
}

/** Studio game ids that a `/play/<segment>` path can name; [] when none. */
export function viaSlugs(segment: string): string[] {
    let param: string;
    try {
        param = decodeURIComponent(segment);
    } catch {
        return [];
    }
    return idsFromPlayParam(param).filter(isStudioSlug).slice(0, 4);
}

export interface ViaTarget {
    code: string;
    segment: string;
    slugs: string[];
}

/** The studio link behind a play page address (path + query), or null. */
export function viaFromUrl(pathname: string, search: URLSearchParams): ViaTarget | null {
    const m = /^\/play\/([^/]+)\/?$/.exec(pathname);
    if (!m) return null;
    const code = search.get(VIA_PARAM);
    if (!isViaCode(code)) return null;
    const slugs = viaSlugs(m[1]);
    return slugs.length ? { code, segment: m[1], slugs } : null;
}

/** The studio link of the page an event sync was sent from (same site only), or null. */
export function viaFromReferer(referer: string | null, requestUrl: string): ViaTarget | null {
    if (!referer) return null;
    try {
        const from = new URL(referer);
        if (from.origin !== new URL(requestUrl).origin) return null;
        return viaFromUrl(splitLocalePath(from.pathname).path, from.searchParams);
    } catch {
        return null;
    }
}

type HeaderLike = { get(name: string): string | null };

/** Global Privacy Control or Do Not Track: the visitor asked not to be counted. */
export function privacySignal(headers: HeaderLike): boolean {
    return headers.get('sec-gpc') === '1' || headers.get('dnt') === '1';
}

const BOT_RE = /bot|crawl|spider|slurp|facebookexternalhit|zalo.*(preview|link)|whatsapp|telegrambot|preview|headless|lighthouse|curl|wget|python|node-fetch|axios/i;

/** Requests that are not a person opening the page: prefetches, link previews, crawlers. */
export function notAVisit(headers: HeaderLike): boolean {
    if (headers.get('next-router-prefetch') || headers.get('x-middleware-prefetch')) return true;
    const purpose = `${headers.get('purpose') ?? ''} ${headers.get('sec-purpose') ?? ''}`.toLowerCase();
    if (purpose.includes('prefetch') || purpose.includes('prerender')) return true;
    const ua = headers.get('user-agent') ?? '';
    return !ua || BOT_RE.test(ua);
}

/** The studio link a studio shares: `<site>/play/<game address>?via=<code>`. */
export function viaLink(site: string, playPath: string, code: string): string {
    return `${site.replace(/\/$/, '')}${playPath}?${VIA_PARAM}=${code}`;
}

/** Hide a total under VIA_K (the SQL already does; this is the second lock). */
export function overK(n: number | null | undefined): number | null {
    return typeof n === 'number' && Number.isFinite(n) && n >= VIA_K ? n : null;
}
