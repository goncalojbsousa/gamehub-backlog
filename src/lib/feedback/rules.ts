/**
 * Góp ý: what a feedback may hold. Shared by the form (/feedback), the API and
 * the tests, and kept in step with the checks of migration 20270110090000_feedback.
 * No email, no phone, no name: the form never asks for a way to answer back.
 */

export const FEEDBACK_KINDS = ['LIKE', 'PROBLEM', 'IDEA'] as const;
export type FeedbackKind = (typeof FEEDBACK_KINDS)[number];

/** NEW đã nhận → READ đang xem → PLANNED sẽ làm → DONE đã làm (20270121130000_feedback_replies). */
export const FEEDBACK_STATUSES = ['NEW', 'READ', 'PLANNED', 'DONE'] as const;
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

/** A reply from the Game9K team: one per Góp ý, signed "Đội Game9K", never with an admin's name. */
export const REPLY_MAX = 1000;
export const SITE_UPDATE_KINDS = ['FIX', 'NEW', 'BETTER'] as const;
export type SiteUpdateKind = (typeof SITE_UPDATE_KINDS)[number];
export const UPDATE_TITLE_MAX = 120;
export const UPDATE_BODY_MAX = 2000;

const ID_RE = /^\d{1,18}$/;
export const isId = (v: unknown): v is string => typeof v === 'string' && ID_RE.test(v);

export type FeedbackAdminChange = { status?: FeedbackStatus; reply?: string | null; updateId?: string | null };

/** An admin's change to one Góp ý: status, reply (empty clears it), the update it led to. `null` if invalid. */
export function parseAdminChange(body: unknown): { id: string; change: FeedbackAdminChange } | null {
    if (!body || typeof body !== 'object') return null;
    const b = body as Record<string, unknown>;
    if (!isId(b.id)) return null;
    const change: FeedbackAdminChange = {};
    if (b.status !== undefined) {
        if (!FEEDBACK_STATUSES.includes(b.status as FeedbackStatus)) return null;
        change.status = b.status as FeedbackStatus;
    }
    if (b.reply !== undefined) {
        if (b.reply !== null && typeof b.reply !== 'string') return null;
        const reply = typeof b.reply === 'string' ? b.reply.trim() : '';
        if (reply.length === 1 || reply.length > REPLY_MAX) return null;
        change.reply = reply || null;
    }
    if (b.updateId !== undefined) {
        if (b.updateId !== null && !isId(b.updateId)) return null;
        change.updateId = b.updateId as string | null;
    }
    return Object.keys(change).length ? { id: b.id, change } : null;
}

export type SiteUpdateInput = { kind: SiteUpdateKind; title: string; body: string };

/** A post for the Bảng tin thay đổi, as the database would accept it, or `null`. */
export function parseSiteUpdate(body: unknown): SiteUpdateInput | null {
    if (!body || typeof body !== 'object') return null;
    const b = body as Record<string, unknown>;
    if (!SITE_UPDATE_KINDS.includes(b.kind as SiteUpdateKind)) return null;
    if (typeof b.title !== 'string' || typeof b.body !== 'string') return null;
    const title = b.title.trim();
    const text = b.body.trim();
    if (title.length < 4 || title.length > UPDATE_TITLE_MAX || text.length < 10 || text.length > UPDATE_BODY_MAX) return null;
    return { kind: b.kind as SiteUpdateKind, title, body: text };
}

/** Something new for the sender: a reply, "Sẽ làm"/"Đã làm", or a link to an update they have not seen. */
export function isUnread(row: { changedAt: Date | string | null; seenAt: Date | string | null }): boolean {
    if (!row.changedAt) return false;
    return !row.seenAt || new Date(row.changedAt).getTime() > new Date(row.seenAt).getTime();
}
