/**
 * Góp ý: what a feedback may hold. Shared by the form (/feedback), the API and
 * the tests, and kept in step with the checks of migration 20270110090000_feedback.
 * No email, no phone, no name: the form never asks for a way to answer back.
 */

export const FEEDBACK_KINDS = ['LIKE', 'PROBLEM', 'IDEA'] as const;
export type FeedbackKind = (typeof FEEDBACK_KINDS)[number];

export const FEEDBACK_STATUSES = ['NEW', 'READ', 'DONE'] as const;
export type FeedbackStatus = (typeof FEEDBACK_STATUSES)[number];

export const MESSAGE_MIN = 10;
export const MESSAGE_MAX = 1000;
export const PER_HOUR = 5;

export type FeedbackInput = {
    kind: FeedbackKind;
    message: string;
    page: string | null;
    lang: string | null;
    device: 'phone' | 'tablet' | 'desktop' | null;
};

const PAGE_RE = /^\/[A-Za-z0-9/_.~%-]*$/;

/** The page the player came from, as a path on this site, or null. Never a full address. */
export function cleanPage(raw: unknown): string | null {
    if (typeof raw !== 'string') return null;
    const path = raw.split(/[?#]/)[0].slice(0, 200);
    if (!PAGE_RE.test(path) || path.startsWith('//') || path === '/feedback') return null;
    return path;
}

export function deviceOf(width: number): FeedbackInput['device'] {
    if (!Number.isFinite(width) || width <= 0) return null;
    return width < 640 ? 'phone' : width < 1024 ? 'tablet' : 'desktop';
}

/** Parse a request body. `null` when it cannot be stored; the optional fields fall back to null. */
export function parseFeedback(body: unknown): FeedbackInput | null {
    if (!body || typeof body !== 'object') return null;
    const b = body as Record<string, unknown>;
    if (!FEEDBACK_KINDS.includes(b.kind as FeedbackKind)) return null;
    if (typeof b.message !== 'string') return null;
    const message = b.message.trim();
    if (message.length < MESSAGE_MIN || message.length > MESSAGE_MAX) return null;
    const lang = typeof b.lang === 'string' && /^[a-z]{2}$/.test(b.lang) ? b.lang : null;
    const device = b.device === 'phone' || b.device === 'tablet' || b.device === 'desktop' ? b.device : null;
    return { kind: b.kind as FeedbackKind, message, page: cleanPage(b.page), lang, device };
}
