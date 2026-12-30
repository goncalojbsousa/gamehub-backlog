/**
 * Video hướng dẫn (docs/nghiep-vu/159-video-huong-dan.md): the plain rules, shared by the page, the API, the
 * admin tab and the tests, in step with migration 20270308090000_guide_videos.
 */
import { isId } from '@/src/lib/feedback/rules';

export { isId };

/** What the video is about: picked from a list, so no free text ever reaches the page. */
export const TOPICS = ['BASICS', 'HARD', 'TIPS', 'FULL'] as const;
export type Topic = (typeof TOPICS)[number];

export const REPORT_REASONS = ['WRONG', 'BAD', 'BROKEN', 'OTHER'] as const;
export type ReportReason = (typeof REPORT_REASONS)[number];

export type GuideStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

/** Shown on one game's page. Enforced by the database. */
export const PER_GAME = 3;
/** Sent by one account in a Vietnam day. Enforced by the database. */
export const PER_DAY = 3;
/** Refused and withdrawn links are deleted after this long. */
export const DROP_AFTER_DAYS = 90;
/** A guide, not a stream. */
export const MAX_SECONDS = 30 * 60;

const VIDEO_ID = /^[A-Za-z0-9_-]{11}$/;
export const isVideoId = (v: unknown): v is string => typeof v === 'string' && VIDEO_ID.test(v);

const WATCH_HOSTS = new Set(['youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtube-nocookie.com', 'www.youtube-nocookie.com']);

/**
 * The video id in a YouTube address, or null. Everything else in the address (playlist, tracking, start time)
 * is dropped: only these 11 characters are ever stored, and the page builds its own address from them.
 */
export function videoIdOf(raw: unknown): string | null {
    if (typeof raw !== 'string') return null;
    const text = raw.trim();
    if (!text || text.length > 300) return null;
    let url: URL;
    try {
        url = new URL(/^https?:\/\//i.test(text) ? text : `https://${text}`);
    } catch {
        return null;
    }
    if (url.username || url.password || url.port) return null;
    const host = url.hostname.toLowerCase();
    const [, first, second] = url.pathname.split('/');
    let id: string | null | undefined = null;
    if (host === 'youtu.be') id = first;
    else if (WATCH_HOSTS.has(host)) id = first === 'watch' ? url.searchParams.get('v') : first === 'shorts' || first === 'embed' || first === 'live' ? second : null;
    return isVideoId(id) ? id : null;
}

/** The player's address: YouTube's no-cookie host, no autoplay of a next video, related videos from the same channel only. */
export const embedUrl = (videoId: string, lang: string): string =>
    `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&playsinline=1&rel=0&hl=${encodeURIComponent(lang)}`;
export const watchUrl = (videoId: string): string => `https://www.youtube.com/watch?v=${videoId}`;

const GAME_RE = /^[A-Za-z0-9_-]{1,64}$/;
export const isGameSlug = (v: unknown): v is string => typeof v === 'string' && GAME_RE.test(v);

export interface GuideInput {
    slug: string;
    videoId: string;
    topic: Topic;
}

/** A request body, or which part is wrong. Who sends it is never read from the body. */
export function parseGuide(raw: unknown): GuideInput | 'link' | null {
    if (!raw || typeof raw !== 'object') return null;
    const b = raw as Record<string, unknown>;
    if (!isGameSlug(b.game) || !TOPICS.includes(b.topic as Topic)) return null;
    const videoId = videoIdOf(b.url);
    return videoId ? { slug: b.game, videoId, topic: b.topic as Topic } : 'link';
}

export const parseReason = (raw: unknown): ReportReason | null => {
    const reason = (raw as { reason?: unknown } | null)?.reason;
    return REPORT_REASONS.includes(reason as ReportReason) ? (reason as ReportReason) : null;
};

export function parseAdminChange(raw: unknown): { id: string; status: 'APPROVED' | 'REJECTED' } | null {
    if (!raw || typeof raw !== 'object') return null;
    const b = raw as Record<string, unknown>;
    return isId(b.id) && (b.status === 'APPROVED' || b.status === 'REJECTED') ? { id: b.id, status: b.status } : null;
}

/** What YouTube says about a video. Only `ok` may be shown. */
export type VideoVerdict = 'ok' | 'gone' | 'blocked' | 'kids' | 'adult' | 'long';

/** `PT1H2M3S` in seconds; a live stream (`P0D`) or anything unknown is null. */
export function seconds(iso: unknown): number | null {
    const m = typeof iso === 'string' ? /^P(?:(\d+)D)?T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/.exec(iso) : null;
    if (!m) return null;
    const [d, h, min, s] = m.slice(1).map((x) => Number(x ?? 0));
    return d * 86_400 + h * 3_600 + min * 60 + s || null;
}

/**
 * Judge one item of YouTube's videos.list (parts status and contentDetails). Anything not clearly fine is not ok.
 * A video "made for kids" is refused: YouTube asks every page that embeds one to switch its tracking off, and this
 * block is only ever shown to adults. Guides for children are Game9K's own clips (src/data/guide-clips.ts).
 */
export function judge(item: unknown): VideoVerdict {
    const x = item as { status?: Record<string, unknown>; contentDetails?: Record<string, unknown> } | null | undefined;
    const { status, contentDetails: details } = x ?? {};
    if (!status || !details) return 'gone';
    if (status.privacyStatus !== 'public' || (status.uploadStatus !== undefined && status.uploadStatus !== 'processed')) return 'gone';
    if (status.embeddable !== true) return 'blocked';
    const region = details.regionRestriction as { allowed?: string[]; blocked?: string[] } | undefined;
    if (region?.blocked?.includes('VN') || (region?.allowed && !region.allowed.includes('VN'))) return 'blocked';
    if ((details.contentRating as { ytRating?: string } | undefined)?.ytRating === 'ytAgeRestricted') return 'adult';
    if (status.madeForKids !== false) return 'kids';
    const length = seconds(details.duration);
    return length === null || length > MAX_SECONDS ? 'long' : 'ok';
}

/** A video as the page carries it: nothing in it leads back to an account. */
export interface PublicGuide {
    id: string;
    videoId: string;
    topic: Topic;
}
export type MyGuide = PublicGuide & { status: GuideStatus };
export interface MyGuides {
    items: MyGuide[];
    /** An account known to be 18 or older. */
    canSend: boolean;
}
export type AdminGuide = MyGuide & { slug: string; createdAt: string; reports: ReportReason[] };

/**
 * May this visitor be shown YouTube's player at all? Only someone known to be 18 or older: the account's birth
 * year, or for a guest the band told on this device. Unknown age counts as a child, as for Clarity (doc 37).
 * Returns a plain yes or no for the page; the guest's band itself is never sent anywhere.
 */
export function mayWatchYouTube(age: { minor?: boolean; birthYear?: number | null } | null | undefined, signedIn: boolean, band: string | null | undefined): boolean {
    if (signedIn) return !!age && !age.minor && age.birthYear != null;
    return !age?.minor && band === '18+';
}
