/**
 * EMB-1 (QA report docs/kiem-thu/2026-12-ky-thuat.md §5b; owner 20/12/2026).
 *
 * The GamePix player loads Google Tag Manager and a consent tool as soon as it
 * opens, before anyone agrees, and may show no consent banner in Vietnam. So a
 * player known to be under 18 (an account's birth year, or the band a guest
 * gave on this device) never gets a GamePix frame:
 *  - /play/[id] shows "Game này chưa dành cho bạn" and Game9K's own games;
 *  - shelves, grids and search hide such cards (`data-tp` + html[data-kid], in globals.css);
 *  - Chip's next-step suggestions skip them.
 *  - the home page's big tile, small tiles and row of ten hold no such game for anyone (doc 158);
 *    should the big tile ever be one again, it gives way to one of Game9K's own
 *    (`kidPick` in src/lib/shelves/lobby.ts, `data-kid-only` in featured-mosaic.tsx).
 *
 * Pure and tiny: imported by cards on every page.
 */

/** Hosts whose game frame tracks players before consent. */
export const MINOR_BLOCKED_HOSTS: readonly string[] = ['gamepix.com'];

/** Does this game address load a player that must not reach under-18s? */
export function blockedForMinors(url: string | null | undefined): boolean {
    if (!url || url.startsWith('/')) return false;
    let host: string;
    try {
        host = new URL(url).hostname.toLowerCase();
    } catch {
        return false;
    }
    return MINOR_BLOCKED_HOSTS.some((h) => host === h || host.endsWith(`.${h}`));
}

/** Spread on a game card's outer element: hidden by CSS while html[data-kid] is set. */
export function minorCardAttr(url: string | null | undefined): { 'data-tp'?: '' } {
    return blockedForMinors(url) ? { 'data-tp': '' } : {};
}

/** Attribute on <html> set by KidMode (src/components/age/kid-mode.tsx) for a known under-18 player. */
export const KID_ATTR = 'data-kid';

const MINOR_BANDS: ReadonlySet<string> = new Set(['under13', '13-15', '16-17']);

/**
 * Known to be under 18: the account's birth year says so; or, with no birth
 * year on the account (or no account), the band told on this device
 * (src/lib/player/guest-age.ts). Unknown counts as not known.
 */
export function isKid(account: { minor?: boolean; birthYear?: number | null } | null | undefined, signedIn: boolean, band: string | null | undefined): boolean {
    if (account?.minor) return true;
    if (signedIn && account && account.birthYear != null) return false;
    return !!band && MINOR_BANDS.has(band);
}
