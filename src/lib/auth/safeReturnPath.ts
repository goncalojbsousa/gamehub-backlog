/**
 * Validate a post-sign-in redirect target.
 *
 * The sign-in page accepts `?callbackUrl=` so a visitor arriving from a QR
 * invite link lands back on `/gamification?invite=...` after logging in.
 * Only a same-origin *path* is allowed: anything starting with `//`, a scheme
 * (`https:`, `javascript:`), a backslash or a control character is dropped and
 * the caller falls back to `/`. This is the same rule Auth.js applies in its
 * default `redirect` callback (`url.startsWith("/")` -> baseUrl + url), applied
 * one step earlier so a bad value never reaches the provider round-trip.
 */
export function safeReturnPath(raw: unknown, fallback = '/'): string {
    if (typeof raw !== 'string') return fallback;
    const value = raw.trim();
    if (!value.startsWith('/')) return fallback;
    // `//evil.com` is protocol-relative; `/\evil.com` is normalised to `//` by
    // some browsers. Reject both, plus any control characters.
    if (value.startsWith('//') || value.startsWith('/\\')) return fallback;
    if (/[\u0000-\u001f\u007f]/.test(value)) return fallback;
    // Cap the length: the longest legitimate path here is /gamification?invite=XXXX-XXXX.
    if (value.length > 512) return fallback;
    return value;
}
