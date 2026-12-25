/**
 * Góp ý dưới "Bài Viết từ Chip" (docs/nghiep-vu/140-gop-y-bai-viet-chip.md): the plain rules, shared by the
 * page, the API, the admin tab and the tests, in step with migration 20270203090000_news_comments.
 */
import { isId } from '@/src/lib/feedback/rules';
import { NEWS_TOPICS, type NewsTopic } from '@/src/lib/news/types';

export { isId };
/** Ready-made sentences: all a player under 18, or with no birth year yet, may send. MORE names a topic. */
export const PRESETS = ['EASY', 'LEARNED', 'TRIED', 'UNCLEAR', 'MORE'] as const;
export type Preset = (typeof PRESETS)[number];

export const REPORT_REASONS = ['SPAM', 'MEAN', 'PRIVATE', 'OTHER'] as const;
export type ReportReason = (typeof REPORT_REASONS)[number];

export type CommentStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export const BODY_MIN = 2;
export const BODY_MAX = 500;
/** Enforced by the database, per account and Vietnam day. */
export const PER_DAY = 3;
/** Refused and withdrawn comments are deleted after this long. */
export const DROP_AFTER_DAYS = 90;

/** What was said: a ready-made sentence, or the writer's own words. Never both. */
export type Said =
    | { preset: Preset; topic: NewsTopic | null; body: null }
    | { preset: null; topic: null; body: string };

export type CommentInput = Said & { slug: string; lang: string | null };

const SLUG_RE = /^[a-z0-9][a-z0-9-]{0,79}$/;
export const isNewsSlug = (v: unknown): v is string => typeof v === 'string' && SLUG_RE.test(v);

/** A request body, or `null` when it cannot be stored. Who writes is never read from it. */
export function parseComment(raw: unknown): CommentInput | null {
    if (!raw || typeof raw !== 'object') return null;
    const b = raw as Record<string, unknown>;
    if (!isNewsSlug(b.article)) return null;
    const at = { slug: b.article, lang: typeof b.lang === 'string' && /^[a-z]{2}$/.test(b.lang) ? b.lang : null };
    if (typeof b.text === 'string') {
        if (b.preset != null || b.topic != null) return null;
        const body = b.text.trim();
        return body.length < BODY_MIN || body.length > BODY_MAX ? null : { ...at, preset: null, topic: null, body };
    }
    if (b.text != null || !PRESETS.includes(b.preset as Preset)) return null;
    const preset = b.preset as Preset;
    if (preset !== 'MORE') return b.topic == null ? { ...at, preset, topic: null, body: null } : null;
    return NEWS_TOPICS.includes(b.topic as NewsTopic) ? { ...at, preset, topic: b.topic as NewsTopic, body: null } : null;
}

export const parseReason = (raw: unknown): ReportReason | null => {
    const reason = (raw as { reason?: unknown } | null)?.reason;
    return REPORT_REASONS.includes(reason as ReportReason) ? (reason as ReportReason) : null;
};

export const REPLY_MAX = 1000;
export type AdminChange = { status?: 'APPROVED' | 'REJECTED'; showName?: boolean; reply?: string | null };

/** An admin's decision or reply. `showName` counts only together with APPROVED. */
export function parseAdminChange(raw: unknown): { id: string; change: AdminChange } | null {
    if (!raw || typeof raw !== 'object') return null;
    const b = raw as Record<string, unknown>;
    if (!isId(b.id)) return null;
    const change: AdminChange = {};
    if (b.status !== undefined) {
        if (b.status !== 'APPROVED' && b.status !== 'REJECTED') return null;
        change.status = b.status;
        if (b.status === 'APPROVED') change.showName = b.showName === true;
    }
    if (b.reply !== undefined) {
        if (b.reply !== null && typeof b.reply !== 'string') return null;
        const reply = (b.reply ?? '').trim();
        if (reply.length === 1 || reply.length > REPLY_MAX) return null;
        change.reply = reply || null;
    }
    return Object.keys(change).length ? { id: b.id, change } : null;
}

/** A comment as anyone may read it: nothing in it leads back to an account. */
export type PublicComment = Said & {
    id: string;
    lang: string | null;
    /** The approved nickname, or null: "Một bạn chơi". */
    name: string | null;
    /** YYYY-MM-DD in Vietnam. */
    day: string;
    reply: string | null;
};

/** The writer's own, in any state but withdrawn. */
export type MyComment = PublicComment & { status: CommentStatus };

export interface MyComments {
    items: MyComment[];
    /** An account known to be 18 or older may write its own words. */
    canWrite: boolean;
    /** The nickname an admin may approve, or null. */
    name: string | null;
}

export type AdminComment = Said & {
    id: string;
    slug: string;
    lang: string | null;
    status: CommentStatus;
    createdAt: string;
    /** The nickname the writer chose, when it may be shown at all. */
    nickname: string | null;
    nameShown: boolean;
    reply: string | null;
    /** Reports nobody has dealt with yet. */
    reports: ReportReason[];
};

/** `{name}` and the like filled in. */
export const fill = (text: string, words: Record<string, string>): string => text.replace(/\{(\w+)\}/g, (all, key: string) => words[key] ?? all);
