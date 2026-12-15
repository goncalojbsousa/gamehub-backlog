/**
 * E1 · Studio portal (spec 04): pure rules shared by the API, the pages and
 * the tests. Invite codes reuse the friend-group alphabet but a different
 * hash prefix (./codes), so a friend code can never open a studio. Client-safe.
 */
import { z } from 'zod';
import { SKILLS } from '@/src/lib/player/skillMeta';
import { AGE_RATINGS } from '@/src/lib/admin/curation';
import { PLAYCOMBO_CATEGORIES } from '@/src/data/playcombo';
import { isMinor } from '@/src/lib/player/age';

/** Same alphabet as friend codes (no 0/O/1/I/L); hashing lives in ./codes (server only). */
export const INVITE_CODE_RE = /^[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{8}$/;

export function normaliseCode(input: string): string {
    return input.toUpperCase().replace(/[\s-]/g, '');
}

export const STUDIO_INVITE_TTL_MS = 30 * 24 * 60 * 60_000;
export const MAX_STUDIOS_PER_USER = 3;
/** Committed QA time (spec 04 §E1). */
export const QA_WORKING_DAYS = 5;
/** One resubmission after a rejection. */
export const MAX_REJECTIONS = 2;

export const SUBMISSION_STATUSES = ['SUBMITTED', 'IN_QA', 'APPROVED', 'CHANGES', 'REJECTED'] as const;
export type SubmissionStatus = (typeof SUBMISSION_STATUSES)[number];
export const ORIENTATIONS = ['PORTRAIT', 'LANDSCAPE', 'BOTH'] as const;
export const GATES = ['legal', 'safety', 'fair', 'tech'] as const;
export type Gate = (typeof GATES)[number];

/** Categories a studio may pick: those of /play (card games are already gone). */
export const STUDIO_CATEGORIES = PLAYCOMBO_CATEGORIES.map((c) => c.id).filter((id) => id !== 'cards');

/** Studio members must be signed-in adults with a known birth year. */
export function isStudioAge(birthYear: number | null | undefined, year?: number): boolean {
    return birthYear != null && !isMinor(birthYear, year);
}

const text = (min: number, max: number) =>
    z
        .string()
        .transform((v) => v.replace(/\s+/g, ' ').trim())
        .pipe(z.string().min(min).max(max));

export const inviteCreateSchema = z.object({ note: z.string().trim().max(80).default('') }).strict();

export const studioOpenSchema = z
    .object({
        code: z.string().transform(normaliseCode).pipe(z.string().regex(INVITE_CODE_RE)),
        name: text(2, 60),
        contactEmail: z.string().trim().toLowerCase().pipe(z.email().max(255)),
    })
    .strict();

/** An https address with a host and no credentials. */
export function isHttpsUrl(v: string): boolean {
    try {
        const u = new URL(v);
        return u.protocol === 'https:' && !!u.hostname && !u.username && !u.password;
    } catch {
        return false;
    }
}

const httpsUrl = z.string().trim().max(500).refine(isHttpsUrl, 'https only');

export const submissionSchema = z
    .object({
        studioId: z.uuid(),
        title: text(2, 80),
        playUrl: httpsUrl,
        imageUrl: httpsUrl,
        category: z.enum(STUDIO_CATEGORIES as [string, ...string[]]),
        description: text(20, 500),
        ageRating: z.enum(AGE_RATINGS),
        primarySkill: z.enum(SKILLS).nullable(),
        orientation: z.enum(ORIENTATIONS),
        usesSdk: z.boolean(),
        gates: z.object({ legal: z.literal(true), safety: z.literal(true), fair: z.literal(true), tech: z.literal(true) }).strict(),
    })
    .strict();

export type SubmissionInput = z.infer<typeof submissionSchema>;

/** The fields a studio sends again after CHANGES or REJECTED. */
export const resubmitSchema = submissionSchema.omit({ studioId: true });

export const REVIEW_ACTIONS = ['take', 'changes', 'reject', 'approve'] as const;
export type ReviewAction = (typeof REVIEW_ACTIONS)[number];

export const reviewSchema = z
    .object({ action: z.enum(REVIEW_ACTIONS), note: z.string().trim().max(1000).optional() })
    .strict();

const NEXT: Record<ReviewAction, { from: readonly SubmissionStatus[]; to: SubmissionStatus; needsNote: boolean }> = {
    take: { from: ['SUBMITTED'], to: 'IN_QA', needsNote: false },
    changes: { from: ['SUBMITTED', 'IN_QA'], to: 'CHANGES', needsNote: true },
    reject: { from: ['SUBMITTED', 'IN_QA'], to: 'REJECTED', needsNote: true },
    approve: { from: ['SUBMITTED', 'IN_QA'], to: 'APPROVED', needsNote: false },
};

export type ReviewResult = { ok: true; to: SubmissionStatus } | { ok: false; error: 'bad_state' | 'note_required' };

/** An admin action on a submission, or why it is not allowed. */
export function reviewTransition(from: SubmissionStatus, action: ReviewAction, note?: string | null): ReviewResult {
    const rule = NEXT[action];
    if (!rule.from.includes(from)) return { ok: false, error: 'bad_state' };
    if (rule.needsNote && !note?.trim()) return { ok: false, error: 'note_required' };
    return { ok: true, to: rule.to };
}

/** Whether the studio may send this submission again (spec 04: unlimited after CHANGES, once after REJECTED). */
export function canResubmit(status: SubmissionStatus, rejectedCount: number): boolean {
    if (status === 'CHANGES') return true;
    if (status === 'REJECTED') return rejectedCount < MAX_REJECTIONS;
    return false;
}

/** Working days (Mon–Fri, Vietnam time) between two instants, counting whole days passed. */
export function workingDaysBetween(from: Date, to: Date = new Date()): number {
    const day = 86_400_000;
    const vn = (d: Date) => Math.floor((d.getTime() + 7 * 3_600_000) / day);
    const start = vn(from);
    const end = vn(to);
    let n = 0;
    for (let d = start + 1; d <= end; d++) {
        const dow = new Date(d * day).getUTCDay();
        if (dow !== 0 && dow !== 6) n++;
    }
    return n;
}

export interface StudioSubmissionView {
    id: string;
    title: string;
    category: string;
    status: SubmissionStatus;
    reviewerNote: string | null;
    submittedAt: string;
    waitingDays: number;
    canResubmit: boolean;
    /** E2: set once approved; links to the dashboard. */
    gameSlug: string | null;
}
