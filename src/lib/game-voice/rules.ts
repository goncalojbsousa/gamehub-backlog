/**
 * Góp ý theo từng game (docs/nghiep-vu/95-gop-y-theo-game.md): the plain rules, shared by the pages,
 * the API, the admin tab and the tests, and kept in step with migration 20270124090000_game_feedback_ideas.
 * On the page players only tap, and every word there is the Game9K team's (A7). What a player writes
 * (GameNote, doc 95 §3.2) is private: only admins read it. A studio gets the copies an admin sends it.
 */
import { FEEDBACK_KINDS, isId, type FeedbackKind } from '@/src/lib/feedback/rules';

export { isId };
/** LIKE Điều tốt · PROBLEM Chưa ổn · IDEA Gợi ý, the same three as /feedback. */
export const TAG_KINDS = FEEDBACK_KINDS;
export type TagKind = FeedbackKind;

export const IDEA_STATUSES = ['REVIEW', 'PLANNED', 'DONE', 'DECLINED'] as const;
export type IdeaStatus = (typeof IDEA_STATUSES)[number];
/** "+1" only while the idea is open, so "đã làm theo N góp ý" never grows after the fact. */
export const isOpenIdea = (status: IdeaStatus): boolean => status === 'REVIEW' || status === 'PLANNED';

export const TAG_MAX = 40;
export const IDEA_TITLE_MIN = 6;
export const IDEA_TITLE_MAX = 80;
export const REASON_MIN = 10;
export const REASON_MAX = 300;
export const NOTE_MIN = 2;
export const NOTE_MAX = 500;
/** The "Bản mới" strip stays this long after the post, as the shelf of doc 71. */
export const STRIP_DAYS = 30;

export const SLUG_RE = /^[a-z0-9][a-z0-9-]{0,63}$/;
export const isSlug = (v: unknown): v is string => typeof v === 'string' && SLUG_RE.test(v);

export interface VoiceTag {
    id: string;
    /** Set on a common tag: its words come from tags.ts in the page's language. */
    code: string | null;
    kind: TagKind;
    label: string;
    labelEn: string | null;
    count: number;
}

export interface VoiceIdea {
    id: string;
    title: string;
    titleEn: string | null;
    status: IdeaStatus;
    reason: string | null;
    reasonEn: string | null;
    votes: number;
    update: { id: string; title: string; createdAt: string } | null;
}

export interface GameVoice {
    /** A studio made this game: the team may pass on to it what is written. */
    studio: boolean;
    /** Number of the build players get now, sent along with what they write. */
    build: number | null;
    tags: VoiceTag[];
    ideas: VoiceIdea[];
}

/** The team's words: Vietnamese for Vietnamese readers, English (when written) for everyone else. */
export const teamWords = (locale: string, vi: string, en: string | null): string => (locale === 'vi' ? vi : (en ?? vi));

export const ideaAnchor = (id: string): string => `idea-${id}`;

/** dd/mm in Vietnam: the same for every reader of the cached page. */
export function dayMonth(iso: string): string {
    const d = new Date(new Date(iso).getTime() + 7 * 3_600_000);
    return `${String(d.getUTCDate()).padStart(2, '0')}/${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
}

export interface DoneStripFacts {
    updateId: string;
    title: string;
    date: string;
    /** "+1" of the ideas this post carried out. */
    n: number;
}

/**
 * "Bản mới ngày dd/mm: đã làm theo N góp ý": the newest post that carried out ideas of this game.
 * Nothing when nobody had asked for them (never claim what is not true), or after STRIP_DAYS.
 */
export function doneStrip(ideas: VoiceIdea[], now: Date): DoneStripFacts | null {
    const done = ideas.filter((i) => i.status === 'DONE' && i.update);
    const newest = done.map((i) => i.update!).sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))[0];
    if (!newest || now.getTime() - Date.parse(newest.createdAt) > STRIP_DAYS * 86_400_000) return null;
    const n = done.filter((i) => i.update!.id === newest.id).reduce((sum, i) => sum + i.votes, 0);
    return n > 0 ? { updateId: newest.id, title: newest.title, date: dayMonth(newest.createdAt), n } : null;
}

const ORDER: Record<IdeaStatus, number> = { PLANNED: 0, REVIEW: 1, DONE: 2, DECLINED: 3 };

/** Being done first, then open ideas; the most wanted first within each. */
export function sortIdeas(ideas: VoiceIdea[]): VoiceIdea[] {
    return [...ideas].sort((a, b) => ORDER[a.status] - ORDER[b.status] || b.votes - a.votes || Number(b.id) - Number(a.id));
}

// ─── Private words ───────────────────────────────────────────────────────────

export interface NoteInput {
    game: string;
    kind: TagKind;
    text: string;
    build: number | null;
    lang: string | null;
}

/** What a player wrote, before the personal details are covered (mask.ts). `null` when it cannot be stored. */
export function parseNote(body: unknown): NoteInput | null {
    const b = obj(body);
    if (!b || !isSlug(b.game) || !TAG_KINDS.includes(b.kind as TagKind) || typeof b.text !== 'string') return null;
    const text = b.text.trim();
    if (text.length < NOTE_MIN || text.length > NOTE_MAX) return null;
    const build = typeof b.build === 'number' && Number.isInteger(b.build) && b.build > 0 && b.build < 32_768 ? b.build : null;
    return { game: b.game, kind: b.kind as TagKind, text, build, lang: typeof b.lang === 'string' && /^[a-z]{2}$/.test(b.lang) ? b.lang : null };
}

/** A copy for the studio carries at most this much of the admin's own words. */
export const ADMIN_NOTE_MAX = 300;
export const SEND_MAX = 50;
/** What players wrote is deleted after this long; what a studio already received stays with it. */
export const NOTE_KEEP_DAYS = 180;

/** Link a note to an idea of its game. */
export function parseNoteChange(body: unknown): { id: string; ideaId: string | null } | null {
    const b = obj(body);
    if (!b || !isId(b.id) || (b.ideaId !== null && !isId(b.ideaId))) return null;
    return { id: b.id, ideaId: b.ideaId as string | null };
}

export interface SendInput {
    game: string;
    /** `text` only when the admin changed the words before sending. */
    items: { id: string; text?: string }[];
    note: string | null;
}

/** "Gửi nguyên văn", "Gửi kèm ghi chú", "Gộp gửi": one or many notes of one game, for its studio. */
export function parseSend(body: unknown): SendInput | null {
    const b = obj(body);
    if (!b || !isSlug(b.game) || !Array.isArray(b.items) || !b.items.length || b.items.length > SEND_MAX) return null;
    const items: SendInput['items'] = [];
    for (const raw of b.items) {
        const item = obj(raw);
        const text = item ? words(item.text, NOTE_MIN, NOTE_MAX) : false;
        if (!item || !isId(item.id) || text === false || text === null || items.some((x) => x.id === item.id)) return null;
        items.push(text === undefined ? { id: item.id } : { id: item.id, text });
    }
    const note = words(b.note, 2, ADMIN_NOTE_MAX);
    return note === false ? null : { game: b.game, items, note: note ?? null };
}

// ─── Admin input ─────────────────────────────────────────────────────────────

type Parsed<T> = T | null;
const obj = (v: unknown): Record<string, unknown> | null => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : null);

/** undefined: not sent · null: cleared · false: refused. */
function words(v: unknown, min: number, max: number): string | null | undefined | false {
    if (v === undefined) return undefined;
    if (v === null) return null;
    if (typeof v !== 'string') return false;
    const text = v.trim();
    if (!text) return null;
    return text.length >= min && text.length <= max ? text : false;
}

export interface TagInput {
    gameSlug: string;
    kind: TagKind;
    label: string;
    labelEn: string | null;
}

export function parseTag(body: unknown): Parsed<TagInput> {
    const b = obj(body);
    if (!b || !isSlug(b.gameSlug) || !TAG_KINDS.includes(b.kind as TagKind)) return null;
    const label = words(b.label, 2, TAG_MAX);
    const labelEn = words(b.labelEn, 2, TAG_MAX);
    if (!label || labelEn === false) return null;
    return { gameSlug: b.gameSlug, kind: b.kind as TagKind, label, labelEn: labelEn ?? null };
}

export interface IdeaInput {
    gameSlug: string;
    title: string;
    titleEn: string | null;
}

export function parseIdea(body: unknown): Parsed<IdeaInput> {
    const b = obj(body);
    if (!b || !isSlug(b.gameSlug)) return null;
    const title = words(b.title, IDEA_TITLE_MIN, IDEA_TITLE_MAX);
    const titleEn = words(b.titleEn, IDEA_TITLE_MIN, IDEA_TITLE_MAX);
    if (!title || titleEn === false) return null;
    return { gameSlug: b.gameSlug, title, titleEn: titleEn ?? null };
}

export interface IdeaChange {
    title?: string;
    titleEn?: string | null;
    status?: IdeaStatus;
    reason?: string | null;
    reasonEn?: string | null;
    updateId?: string | null;
}

/** A change to an idea. "Đã cân nhắc, chưa làm" must come with its reason; a linked post means "Đã làm". */
export function parseIdeaChange(body: unknown): Parsed<{ id: string; change: IdeaChange }> {
    const b = obj(body);
    if (!b || !isId(b.id)) return null;
    const change: IdeaChange = {};
    const title = words(b.title, IDEA_TITLE_MIN, IDEA_TITLE_MAX);
    if (title === false || title === null) return null;
    if (title !== undefined) change.title = title;
    for (const [key, min, max] of [['titleEn', IDEA_TITLE_MIN, IDEA_TITLE_MAX], ['reason', REASON_MIN, REASON_MAX], ['reasonEn', REASON_MIN, REASON_MAX]] as const) {
        const text = words(b[key], min, max);
        if (text === false) return null;
        if (text !== undefined) change[key] = text;
    }
    if (b.status !== undefined) {
        if (!IDEA_STATUSES.includes(b.status as IdeaStatus)) return null;
        change.status = b.status as IdeaStatus;
        if (change.status === 'DECLINED' && !change.reason) return null;
    }
    if (b.updateId !== undefined) {
        if (b.updateId !== null && !isId(b.updateId)) return null;
        change.updateId = b.updateId as string | null;
        if (change.updateId && change.status && change.status !== 'DONE') return null;
    }
    return Object.keys(change).length ? { id: b.id, change } : null;
}
