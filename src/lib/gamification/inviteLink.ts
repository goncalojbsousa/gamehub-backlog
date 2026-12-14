/**
 * Family invite link / QR payload helpers.
 *
 * An invite is a one-use 24 h code. Encoding it in a link
 * (`/gamification?invite=CODE`) lets a second device join with either:
 *   - the phone's own camera app scanning the QR (opens the page directly), or
 *   - the in-page camera scanner (decodes the QR and fills the input).
 *
 * Both paths end at the same `?invite=` query parameter, so the page only has
 * to read that one value. The helpers deliberately accept a few shapes a camera
 * might produce (full URL, `game9k://` style URI, or just the code) and reduce
 * them to the canonical `XXXX-XXXX` form the accept endpoint expects.
 */

/** Route the invite link points at. */
export const INVITE_PATH = '/gamification';

export function buildInviteUrl(code: string, origin: string): string {
    const cleanOrigin = origin.replace(/\/+$/, '');
    return `${cleanOrigin}${INVITE_PATH}?invite=${encodeURIComponent(code)}`;
}

/** Normalise a user-typed or scanned code to the server's accepted form. */
export function normalizeInviteCode(raw: string): string {
    const compact = raw.toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (compact.length === 8) return `${compact.slice(0, 4)}-${compact.slice(4)}`;
    return compact;
}

/**
 * Pull an invite code out of whatever a QR code contained.
 *
 * Accepts:
 *   - `https://host/gamification?invite=ABCD-EFGH` (or `...&invite=`)
 *   - `game9k://invite/ABCD-EFGH` (an app-style URI, if ever printed)
 *   - a bare `ABCD-EFGH` / `ABCDEFGH` code typed by hand
 *
 * Returns `null` when nothing code-shaped is found, so a random QR (a poster,
 * a receipt) is rejected with "not an invite" instead of filling the field.
 */
export function extractInviteCode(text: string): string | null {
    const value = text.trim();
    if (!value) return null;

    // Query parameter on any URL.
    const queryMatch = /[?&]invite=([^&#\s]+)/i.exec(value);
    if (queryMatch) {
        const code = normalizeInviteCode(decodeURIComponent(queryMatch[1]));
        return isInviteCodeShaped(code) ? code : null;
    }

    // App-style URI path.
    const uriMatch = /^game9k:\/\/[^/]*\/?(?:invite\/)?([A-Za-z0-9-]+)\/?$/i.exec(value);
    if (uriMatch) {
        const code = normalizeInviteCode(uriMatch[1]);
        return isInviteCodeShaped(code) ? code : null;
    }

    // Bare code.
    if (/^[A-Za-z0-9]{4}-?[A-Za-z0-9]{4}$/.test(value)) {
        const code = normalizeInviteCode(value);
        return isInviteCodeShaped(code) ? code : null;
    }

    return null;
}

/** Server codes are 8 chars from an unambiguous alphabet, shown as XXXX-XXXX. */
function isInviteCodeShaped(code: string): boolean {
    return /^[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(code);
}

/** Read the `?invite=` parameter from a raw query string (client-side). */
export function inviteFromSearch(search: string): string | null {
    try {
        const params = new URLSearchParams(search);
        const raw = params.get('invite');
        if (!raw) return null;
        const code = normalizeInviteCode(raw);
        return isInviteCodeShaped(code) ? code : null;
    } catch {
        return null;
    }
}
