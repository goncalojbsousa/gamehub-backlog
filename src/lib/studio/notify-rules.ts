/**
 * G2 · Telling a studio that something changed (docs/nghiep-vu/55-bao-tin-studio-va-devlog.md).
 * In-app inbox for every member; push on the devices a member turned on;
 * email to the studio's contact address only after its owner agreed. Push and
 * email only say "there is an update": never a QA note, a message or a status.
 * Pure and client-safe.
 */
import '@/src/lib/zod-jitless';
import { z } from 'zod';

export const NOTICE_KINDS = ['SUBMISSION', 'MESSAGE', 'EXPERT', 'DEVLOG'] as const;
export type NoticeKind = (typeof NOTICE_KINDS)[number];

/** Notices shown in the inbox; older ones stay until the database drops them at 180 days. */
export const NOTICES_SHOWN = 30;
/** At most one email per studio in this window, however many updates. */
export const MAIL_GAP_MS = 60 * 60_000;
/** Raise when the consent sentence changes: the owner then agrees again. */
export const EMAIL_CONSENT_VERSION = 1;

export interface StudioNoticeView {
    id: string;
    studioId: string;
    studioName: string;
    kind: NoticeKind;
    status: string | null;
    /** The game's or submission's title, for the line in the inbox. */
    title: string;
    href: string;
    createdAt: string;
    read: boolean;
}

export interface StudioNotifyView {
    studioId: string;
    studioName: string;
    contactEmail: string;
    owner: boolean;
    emailOn: boolean;
    /** The site can send email now (a provider is configured). */
    mailReady: boolean;
}

/** Where a notice leads: the submission on /studio, or the game's own page. */
export function noticeHref(n: { kind: NoticeKind; studioId: string; submissionId: string | null; gameSlug: string | null }): string {
    if ((n.kind === 'SUBMISSION' || n.kind === 'MESSAGE') && n.submissionId) return `/studio#submission-${n.submissionId}`;
    if (n.kind === 'DEVLOG' && n.gameSlug) return `/studio/games/${n.gameSlug}#devlog`;
    if (n.kind === 'EXPERT') return `/studio#expert-${n.studioId}`;
    return '/studio';
}

/** The translation key of a notice's line: `studio.notice.<kind>.<status>`. */
export function noticeKey(n: { kind: NoticeKind; status: string | null }): string {
    return n.kind === 'MESSAGE' ? 'studio.notice.MESSAGE' : `studio.notice.${n.kind}.${n.status ?? ''}`;
}

/** Mark some notices read, or all of the member's when `ids` is left out. */
export const readSchema = z.object({ ids: z.array(z.uuid()).max(100).optional() }).strict();

/** The owner turns the studio's email on (with the consent box ticked) or off. */
export const notifySettingSchema = z.union([
    z.object({ emailOn: z.literal(true), consent: z.literal(true), locale: z.string().max(5).optional() }).strict(),
    z.object({ emailOn: z.literal(false) }).strict(),
]);

/** Whether a studio may get an email now. */
export function mayMail(lastMailedAt: Date | null, now: Date = new Date()): boolean {
    return !lastMailedAt || now.getTime() - lastMailedAt.getTime() >= MAIL_GAP_MS;
}
