/**
 * E1 · Studio portal (spec 04): pure rules shared by the API, the pages and
 * the tests. Invite codes reuse the friend-group alphabet but a different
 * hash prefix (./codes), so a friend code can never open a studio. Client-safe.
 */
import '@/src/lib/zod-jitless';
import { z } from 'zod';
import { SKILLS } from '@/src/lib/player/skillMeta';
import { AGE_RATINGS } from '@/src/lib/admin/curation';
import { PLAYCOMBO_CATEGORIES } from '@/src/data/playcombo';
import { isMinor } from '@/src/lib/player/age';
import { aiUseOf, madeBySchema, type MadeBy } from '@/src/lib/made-by/rules';
import { declarationSchema } from './declaration';
import { httpsUrl, isGame9kUrl, paragraph, text } from './fields';
import { MAX_RULES_PER_VERDICT, RULE_CODE_RE } from './game-rules';

/** Same alphabet as friend codes (no 0/O/1/I/L); hashing lives in ./codes (server only). */
export const INVITE_CODE_RE = /^[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{8}$/;

export function normaliseCode(input: string): string {
    return input.toUpperCase().replace(/[\s-]/g, '');
}

export const STUDIO_INVITE_TTL_MS = 30 * 24 * 60 * 60_000;
export const MAX_STUDIOS_PER_USER = 3;
/** Committed QA time (spec 04 §E1). */
export const QA_WORKING_DAYS = 5;
/** Games one studio may have waiting for review at once. */
export const MAX_WAITING = 5;
/** One resubmission after a rejection. */
export const MAX_REJECTIONS = 2;

export const SUBMISSION_STATUSES = ['SUBMITTED', 'IN_QA', 'APPROVED', 'CHANGES', 'REJECTED', 'WITHDRAWN'] as const;
export type SubmissionStatus = (typeof SUBMISSION_STATUSES)[number];
export const ORIENTATIONS = ['PORTRAIT', 'LANDSCAPE', 'BOTH'] as const;
/** Where the game is (21/12/2026, as on IGVN's form). Prototypes and games raising money are welcome too. */
export const STAGES = ['PROTOTYPE', 'TESTING', 'FUNDING', 'RELEASED'] as const;
export type Stage = (typeof STAGES)[number];
/** Stages that may want a planned next version on Launchpad once the game is on the shelf. */
export const LAUNCHPAD_STAGES: readonly Stage[] = ['PROTOTYPE', 'TESTING', 'FUNDING'];
export const GATES = ['legal', 'safety', 'fair', 'tech'] as const;
export type Gate = (typeof GATES)[number];

/** Categories a studio may pick: those of /play (card games are already gone). */
export const STUDIO_CATEGORIES = PLAYCOMBO_CATEGORIES.map((c) => c.id).filter((id) => id !== 'cards');

/** Studio members must be signed-in adults with a known birth year. */
export function isStudioAge(birthYear: number | null | undefined, year?: number): boolean {
    return birthYear != null && !isMinor(birthYear, year);
}

export const inviteCreateSchema = z.object({ note: z.string().trim().max(80).default('') }).strict();

export const studioOpenSchema = z
    .object({
        /** Optional since the portal opened: every game is reviewed before players see it. */
        code: z.string().transform(normaliseCode).pipe(z.union([z.literal(''), z.string().regex(INVITE_CODE_RE)])).default(''),
        name: text(2, 60),
        contactEmail: z.string().trim().toLowerCase().pipe(z.email().max(255)),
    })
    .strict();

const submissionFields = z
    .object({
        studioId: z.uuid(),
        title: text(2, 80),
        // P0: never a page of Game9K itself (its frame would share our cookies and storage).
        playUrl: httpsUrl.refine((v) => !isGame9kUrl(v), 'own_domain'),
        imageUrl: httpsUrl,
        category: z.enum(STUDIO_CATEGORIES as [string, ...string[]]),
        description: text(20, 500),
        ageRating: z.enum(AGE_RATINGS),
        primarySkill: z.enum(SKILLS).nullable(),
        orientation: z.enum(ORIENTATIONS),
        stage: z.enum(STAGES),
        usesSdk: z.boolean(),
        gates: z.object({ legal: z.literal(true), safety: z.literal(true), fair: z.literal(true), tech: z.literal(true) }).strict(),
        /** Doc 115: who made each part of the game. */
        madeBy: madeBySchema,
        declaration: declarationSchema,
    })
    .strict();

/** The rights declaration's word on AI is worked out from `madeBy`, so the two never disagree. */
function sameAiAnswer(v: { madeBy: MadeBy; declaration: { ai: string } }, ctx: z.RefinementCtx) {
    if (v.declaration.ai !== aiUseOf(v.madeBy)) ctx.addIssue({ code: 'custom', path: ['madeBy'], message: 'ai_mismatch' });
}

export const submissionSchema = submissionFields.superRefine(sameAiAnswer);

export type SubmissionInput = z.infer<typeof submissionSchema>;

/** The fields a studio sends again after CHANGES or REJECTED, with an optional word on what changed (goes to the thread). */
export const resubmitSchema = submissionFields.omit({ studioId: true }).extend({ changeNote: z.string().trim().max(2000).default('') }).superRefine(sameAiAnswer);

/** P0 · A message on a submission's feedback thread. */
export const MESSAGE_MAX = 2000;
/** Messages one side may post on one submission per day. */
export const MAX_MESSAGES_PER_DAY = 20;
export const messageSchema = z.object({ body: paragraph(1, MESSAGE_MAX) }).strict();
/** Body stored for a resubmission without a note; the page shows its own wording. */
export const RESUBMIT_NO_NOTE = '-';
export type MessageSide = 'STUDIO' | 'TEAM';
export type MessageKind = 'NOTE' | 'VERDICT' | 'RESUBMIT';
export interface SubmissionMessageView {
    id: string;
    side: MessageSide;
    kind: MessageKind;
    body: string;
    ruleCodes: string[];
    createdAt: string;
    /** The team sees who wrote; the studio sees "Game9K" for the team. */
    author: string | null;
    mine: boolean;
}
/** The studio may write while the game is in review or was sent back; not after withdrawing. */
export const canMessage = (status: SubmissionStatus) => status !== 'WITHDRAWN';

export const REVIEW_ACTIONS = ['take', 'changes', 'reject', 'approve'] as const;
export type ReviewAction = (typeof REVIEW_ACTIONS)[number];

/** E3: the team's verdict on each self-declared gate during QA. */
export const GATE_VERDICTS = ['pass', 'fail'] as const;
export type GateVerdict = (typeof GATE_VERDICTS)[number];
export type QaGates = Partial<Record<Gate, GateVerdict>>;

const verdict = z.enum(GATE_VERDICTS).optional();
export const qaGatesSchema = z.object({ legal: verdict, safety: verdict, fair: verdict, tech: verdict }).strict();

export const reviewSchema = z
    .object({
        action: z.enum(REVIEW_ACTIONS),
        note: z.string().trim().max(1000).optional(),
        gates: qaGatesSchema.optional(),
        /** P0: the G9K-n rules a "changes" or "reject" breaks; at least one is required there. */
        rules: z.array(z.string().regex(RULE_CODE_RE)).max(MAX_RULES_PER_VERDICT).optional(),
    })
    .strict();

/** Stored JSON → verdicts; anything unexpected is dropped. */
export function parseQaGates(value: unknown): QaGates {
    const r = qaGatesSchema.safeParse(value && typeof value === 'object' ? value : {});
    if (!r.success) return {};
    return Object.fromEntries(Object.entries(r.data).filter(([, v]) => v)) as QaGates;
}

export function mergeQaGates(prev: QaGates, patch: QaGates | undefined): QaGates {
    return parseQaGates({ ...prev, ...(patch ?? {}) });
}

export const allGatesPass = (g: QaGates) => GATES.every((k) => g[k] === 'pass');
export const failedGates = (g: QaGates): Gate[] => GATES.filter((k) => g[k] === 'fail');

/** Sending a game back always names the rules it breaks. */
export const needsRules = (action: ReviewAction) => action === 'changes' || action === 'reject';

const NEXT: Record<ReviewAction, { from: readonly SubmissionStatus[]; to: SubmissionStatus; needsNote: boolean }> = {
    take: { from: ['SUBMITTED'], to: 'IN_QA', needsNote: false },
    changes: { from: ['SUBMITTED', 'IN_QA'], to: 'CHANGES', needsNote: true },
    reject: { from: ['SUBMITTED', 'IN_QA'], to: 'REJECTED', needsNote: true },
    approve: { from: ['SUBMITTED', 'IN_QA'], to: 'APPROVED', needsNote: false },
};

export type ReviewResult = { ok: true; to: SubmissionStatus } | { ok: false; error: 'bad_state' | 'note_required' | 'gates_required' | 'rules_required' };

/**
 * An admin action on a submission, or why it is not allowed. Approval needs
 * all four gates marked "pass" (E3); `gates` is the verdict after this action.
 */
export function reviewTransition(from: SubmissionStatus, action: ReviewAction, note?: string | null, gates: QaGates = {}, rules: readonly string[] = []): ReviewResult {
    const rule = NEXT[action];
    if (!rule.from.includes(from)) return { ok: false, error: 'bad_state' };
    if (rule.needsNote && !note?.trim()) return { ok: false, error: 'note_required' };
    if (needsRules(action) && !rules.length) return { ok: false, error: 'rules_required' };
    if (action === 'approve' && !allGatesPass(gates)) return { ok: false, error: 'gates_required' };
    return { ok: true, to: rule.to };
}

/** Whether the studio may send this submission again (spec 04: unlimited after CHANGES, once after REJECTED). */
export function canResubmit(status: SubmissionStatus, rejectedCount: number): boolean {
    if (status === 'CHANGES') return true;
    if (status === 'REJECTED') return rejectedCount < MAX_REJECTIONS;
    return false;
}

/** A studio can take its game back at any point, until it was turned down or already withdrawn. */
export function canWithdraw(status: SubmissionStatus): boolean {
    return status !== 'REJECTED' && status !== 'WITHDRAWN';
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
    /** G7: expected QA result from the real queue (an estimate), while waiting. */
    eta: import('./qa-eta').QaEta | null;
    canResubmit: boolean;
    canWithdraw: boolean;
    /** E2: set once approved; links to the dashboard. */
    gameSlug: string | null;
    /** Where the game was when sent; null before 21/12/2026. */
    stage: Stage | null;
    /** Approved and on the arcade now; false once hidden or taken off the shelf. */
    live: boolean;
    /** E3: gates the team found failing, shown with the note after CHANGES / REJECTED. */
    failedGates: Gate[];
    /** P0: G9K-n rules cited by the last CHANGES / REJECTED. */
    ruleCodes: string[];
    /** P0: messages on the feedback thread, and whether the studio may write. */
    messages: number;
    canMessage: boolean;
}
