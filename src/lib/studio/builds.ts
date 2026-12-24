/**
 * G1 · Builds of an approved studio game (docs/nghiep-vu/54-cap-nhat-ban-moi-game-studio.md).
 *
 * Each build is immutable once sent: a number, the studio's version label, what
 * changed, the play link, the cover. It goes QA → trial → shelf:
 *
 *   SUBMITTED → IN_QA → TESTING → LIVE → RETIRED (a newer build went live)
 *                                    └→ ROLLED_BACK (admin went back to the build before)
 *   SUBMITTED | IN_QA | TESTING → CHANGES | REJECTED | CANCELLED (ends the build)
 *
 * The live build stays on the shelf the whole time: players never see two
 * versions of one game. "Trial" (TESTING) is the studio and the Game9K team
 * playing the new build in the Game9K frame, not a share of players (see the
 * doc for why). The database enforces the same chart (migration 20270120100000).
 * Client-safe.
 */
import '@/src/lib/zod-jitless';
import { z } from 'zod';
import { aiUseOf, madeBySchema, type MadeByParts } from '@/src/lib/made-by/rules';
import { httpsUrl, isGame9kUrl, paragraph } from './fields';
import { MAX_RULES_PER_VERDICT, RULE_CODE_RE } from './game-rules';
import { ORIENTATIONS, allGatesPass, qaGatesSchema, type Gate, type QaGates } from './rules';

export const BUILD_STATUSES = ['SUBMITTED', 'IN_QA', 'TESTING', 'LIVE', 'RETIRED', 'ROLLED_BACK', 'CHANGES', 'REJECTED', 'CANCELLED'] as const;
export type BuildStatus = (typeof BUILD_STATUSES)[number];
/** Builds the team still has to look at; one per game at most. */
export const OPEN_BUILD: readonly BuildStatus[] = ['SUBMITTED', 'IN_QA', 'TESTING'];
export const isOpenBuild = (s: BuildStatus) => OPEN_BUILD.includes(s);

/** The studio's own label: 1.2.0, 2026-12b, v3… Latin letters, digits and . _ + - */
export const VERSION_RE = /^[0-9A-Za-z][0-9A-Za-z._+-]{0,19}$/;
export const CHANGE_NOTE_MIN = 10;
export const CHANGE_NOTE_MAX = 2000;
export const ROLLBACK_NOTE_MIN = 10;
/** Stored change note of build #1 (the version approved with the game); the page shows its own wording. */
export const FIRST_BUILD_NOTE = '-';
/** Label of build #1 when the game was approved. */
export const FIRST_BUILD_VERSION = '1.0';

/** What a studio sends for a new build of a live game. Title, category and age rating stay those of the game. */
export const buildSchema = z
    .object({
        version: z.string().trim().regex(VERSION_RE),
        changeNote: paragraph(CHANGE_NOTE_MIN, CHANGE_NOTE_MAX),
        // P0: never a page of Game9K itself (its frame would share our cookies and storage).
        playUrl: httpsUrl.refine((v) => !isGame9kUrl(v), 'own_domain'),
        imageUrl: httpsUrl,
        orientation: z.enum(ORIENTATIONS),
        usesSdk: z.boolean(),
        /** The four commitments, ticked again for this build. */
        gates: z.object({ legal: z.literal(true), safety: z.literal(true), fair: z.literal(true), tech: z.literal(true) }).strict(),
        /** The rights declaration signed for this game still holds for this build. */
        sameRights: z.literal(true),
        /** Doc 115: who made each part of this build, and which AI tools if any. */
        madeBy: madeBySchema,
        aiNote: paragraph(0, 500).default(''),
    })
    .strict()
    .superRefine((b, ctx) => {
        if (aiUseOf(b.madeBy) !== 'NONE' && b.aiNote.length < 2) ctx.addIssue({ code: 'custom', path: ['aiNote'], message: 'ai_note_required' });
    });
export type BuildInput = z.infer<typeof buildSchema>;

/** The studio's own actions on its build: say it plays fine in the Game9K frame, or take it back. */
export const STUDIO_BUILD_ACTIONS = ['ok', 'cancel'] as const;
export type StudioBuildAction = (typeof STUDIO_BUILD_ACTIONS)[number];
export const studioBuildActionSchema = z.object({ action: z.enum(STUDIO_BUILD_ACTIONS) }).strict();

export const ADMIN_BUILD_ACTIONS = ['take', 'changes', 'reject', 'test', 'live', 'rollback'] as const;
export type AdminBuildAction = (typeof ADMIN_BUILD_ACTIONS)[number];
export const adminBuildSchema = z
    .object({
        action: z.enum(ADMIN_BUILD_ACTIONS),
        note: z.string().trim().max(1000).optional(),
        gates: qaGatesSchema.optional(),
        rules: z.array(z.string().regex(RULE_CODE_RE)).max(MAX_RULES_PER_VERDICT).optional(),
    })
    .strict();

const ADMIN_NEXT: Record<AdminBuildAction, { from: readonly BuildStatus[]; to: BuildStatus }> = {
    take: { from: ['SUBMITTED'], to: 'IN_QA' },
    changes: { from: ['SUBMITTED', 'IN_QA', 'TESTING'], to: 'CHANGES' },
    reject: { from: ['SUBMITTED', 'IN_QA', 'TESTING'], to: 'REJECTED' },
    /** QA passed: the studio and the team play it in the Game9K frame. */
    test: { from: ['SUBMITTED', 'IN_QA'], to: 'TESTING' },
    /** Replaces the live build on the shelf. */
    live: { from: ['TESTING'], to: 'LIVE' },
    /** Takes the live build off and puts the one before back. */
    rollback: { from: ['LIVE'], to: 'ROLLED_BACK' },
};

export type AdminBuildError = 'bad_state' | 'note_required' | 'rules_required' | 'gates_required' | 'studio_ok_required' | 'no_previous';
export type AdminBuildResult = { ok: true; to: BuildStatus } | { ok: false; error: AdminBuildError };

/** Sending a build back always cites G9K rules, like a first submission. */
export const buildNeedsRules = (a: AdminBuildAction) => a === 'changes' || a === 'reject';

/**
 * An admin action on a build, or why not. `gates` is the verdict after this
 * action; `studioOk` whether the studio played the build in the frame;
 * `hasPrevious` whether a retired build exists to go back to.
 */
export function adminBuildTransition(
    from: BuildStatus,
    action: AdminBuildAction,
    opts: { note?: string | null; gates?: QaGates; rules?: readonly string[]; studioOk?: boolean; hasPrevious?: boolean } = {},
): AdminBuildResult {
    const rule = ADMIN_NEXT[action];
    if (!rule.from.includes(from)) return { ok: false, error: 'bad_state' };
    const note = opts.note?.trim() ?? '';
    if (buildNeedsRules(action)) {
        if (!note) return { ok: false, error: 'note_required' };
        if (!opts.rules?.length) return { ok: false, error: 'rules_required' };
    }
    if (action === 'test' && !allGatesPass(opts.gates ?? {})) return { ok: false, error: 'gates_required' };
    if (action === 'live' && !opts.studioOk) return { ok: false, error: 'studio_ok_required' };
    if (action === 'rollback') {
        if (note.length < ROLLBACK_NOTE_MIN) return { ok: false, error: 'note_required' };
        if (!opts.hasPrevious) return { ok: false, error: 'no_previous' };
    }
    return { ok: true, to: rule.to };
}

/** A studio action on its build, or why not. */
export function studioBuildTransition(from: BuildStatus, action: StudioBuildAction): { ok: true; to: BuildStatus | null } | { ok: false } {
    if (action === 'cancel') return isOpenBuild(from) ? { ok: true, to: 'CANCELLED' } : { ok: false };
    // "ok" keeps the status; it records that the studio played the build in the Game9K frame.
    return from === 'TESTING' ? { ok: true, to: null } : { ok: false };
}

export type StudioRole = 'OWNER' | 'MEMBER';

/**
 * Who may send a new build: any member of an active studio, as for a first
 * submission and a resubmission (the owner alone withdraws a game), and only
 * for a game approved and not withdrawn, with no other build under review.
 */
export function canSendBuild(p: { role: StudioRole | null; studioActive: boolean; gameStatus: string; openBuild: boolean }): boolean {
    return p.role !== null && p.studioActive && p.gameStatus === 'APPROVED' && !p.openBuild;
}

/** The next build number for a game: one more than the highest so far. */
export const nextBuildNumber = (numbers: readonly number[]) => (numbers.length ? Math.max(...numbers) : 0) + 1;

/** The build that goes back on the shelf on rollback: the newest retired one older than the live one. */
export function previousBuild<T extends { number: number; status: BuildStatus }>(builds: readonly T[], liveNumber: number): T | null {
    return builds.filter((b) => b.status === 'RETIRED' && b.number < liveNumber).sort((a, z) => z.number - a.number)[0] ?? null;
}

/** One build as the studio and the team read it. The reviewer stays "Game9K" for the studio. */
export interface BuildView {
    id: string;
    number: number;
    version: string;
    /** null for build #1 (the version approved with the game). */
    changeNote: string | null;
    playUrl: string;
    imageUrl: string | null;
    orientation: string;
    status: BuildStatus;
    createdAt: string;
    liveAt: string | null;
    endedAt: string | null;
    studioOk: boolean;
    /** Only once the team sent it back, rejected it or rolled it back. */
    reviewerNote: string | null;
    ruleCodes: string[];
    failedGates: Gate[];
    /** Doc 115; null for builds sent before it. */
    madeBy: MadeByParts | null;
}

export interface GameBuildsView {
    slug: string;
    title: string;
    /** On the arcade now (not hidden by a claim or taken off). */
    live: boolean;
    submissionId: string;
    canSend: boolean;
    /** Why sending is closed, when it is. */
    closed: 'suspended' | 'withdrawn' | 'open' | null;
    builds: BuildView[];
}
