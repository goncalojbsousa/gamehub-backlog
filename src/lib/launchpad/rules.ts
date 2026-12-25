/**
 * Launchpad rules: a studio plans one version of its game at a time, the team
 * reviews the plan, then accepts each milestone on proof. Client-safe.
 *
 * Phase 1 takes no money from players. "amountVnd" is an intention only.
 */
import '@/src/lib/zod-jitless';
import { z } from 'zod';
import { httpsUrl, paragraph, text } from '@/src/lib/studio/fields';

export const ROUND_STATUSES = ['REVIEW', 'CHANGES', 'OPEN', 'BUILDING', 'DELIVERED', 'CANCELLED', 'REJECTED'] as const;
export type RoundStatus = (typeof ROUND_STATUSES)[number];
/** While a version is in one of these, the game cannot plan another. */
export const ACTIVE_STATUSES: readonly RoundStatus[] = ['REVIEW', 'CHANGES', 'OPEN', 'BUILDING'];
export const FUNDINGS = ['SELF', 'GAME9K', 'SPONSOR'] as const;
export type Funding = (typeof FUNDINGS)[number];
export type MilestoneStatus = 'PLANNED' | 'SUBMITTED' | 'CHANGES' | 'ACCEPTED';

export const MAX_MILESTONES = 5;
/** What a player may say they would give; 0 = only follows. */
export const SUPPORT_AMOUNTS = [0, 50_000, 100_000, 200_000, 500_000] as const;
export const MIN_BUDGET = 1_000_000;
export const MAX_BUDGET = 5_000_000_000;
/** The last milestone may be at most this far away: a version, not a whole game. */
export const MAX_PLAN_DAYS = 365;

/** "YYYY-MM-DD" in Vietnam. */
export function vnDate(now: Date = new Date()): string {
    return new Date(now.getTime() + 7 * 3_600_000).toISOString().slice(0, 10);
}

const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine((v) => !Number.isNaN(Date.parse(v)) && new Date(v).toISOString().startsWith(v));

export const milestoneSchema = z.object({ deliverable: text(10, 300), percent: z.number().int().min(5).max(100), dueOn: day }).strict();

/** The plan a studio sends. Problems are named by field, so the form can point at them. */
export const roundSchema = z
    .object({
        gameSlug: z.string().regex(/^[a-z0-9-]{1,64}$/),
        version: text(1, 20),
        title: text(5, 80),
        goals: paragraph(30, 1500),
        budgetVnd: z.number().int().min(MIN_BUDGET).max(MAX_BUDGET),
        budgetUse: paragraph(20, 1000),
        risks: paragraph(20, 1000),
        milestones: z.array(milestoneSchema).min(1).max(MAX_MILESTONES),
    })
    .strict()
    .superRefine((v, ctx) => {
        const add = (field: string) => ctx.addIssue({ code: 'custom', path: [field], message: field });
        if (v.milestones.reduce((n, m) => n + m.percent, 0) !== 100) add('percent');
        const days = v.milestones.map((m) => m.dueOn);
        if (days.some((d, i) => i > 0 && d < days[i - 1])) add('order');
        const last = vnDate(new Date(Date.now() + MAX_PLAN_DAYS * 86_400_000));
        if (days[0] <= vnDate() || days.some((d) => d > last)) add('dates');
    });
export type RoundInput = z.infer<typeof roundSchema>;

export const studioActionSchema = z.discriminatedUnion('action', [
    z.object({ action: z.literal('edit'), plan: roundSchema }).strict(),
    z.object({ action: z.literal('cancel'), reason: z.string().trim().max(1000).default('') }).strict(),
    z.object({ action: z.literal('deliver'), evidenceUrl: httpsUrl, report: paragraph(20, 1000) }).strict(),
]);

export const ADMIN_ACTIONS = ['open', 'changes', 'reject', 'start', 'accept', 'redo'] as const;
export type AdminAction = (typeof ADMIN_ACTIONS)[number];
export const adminActionSchema = z
    .object({ action: z.enum(ADMIN_ACTIONS), note: z.string().trim().max(1000).optional(), funding: z.enum(FUNDINGS).optional() })
    .strict();

export const supportSchema = z
    .object({
        amountVnd: z.number().refine((v) => (SUPPORT_AMOUNTS as readonly number[]).includes(v)).default(0),
        wantsTest: z.boolean().default(false),
    })
    .strict();

/** The milestone being worked on: the first one not accepted yet. They are done in order. */
export function currentMilestone<T extends { position: number; status: string }>(milestones: readonly T[]): T | null {
    return [...milestones].sort((a, b) => a.position - b.position).find((m) => m.status !== 'ACCEPTED') ?? null;
}

/** What the team may do now. */
export function adminActions(status: RoundStatus, current: { status: string } | null): AdminAction[] {
    if (status === 'REVIEW') return ['open', 'changes', 'reject'];
    if (status === 'OPEN') return ['start'];
    if (status === 'BUILDING' && current?.status === 'SUBMITTED') return ['accept', 'redo'];
    return [];
}

/** Sending a plan back, turning it down or asking for more proof needs a note the studio will read. */
export const needsNote = (action: AdminAction) => action === 'changes' || action === 'reject' || action === 'redo';

export const canDeliver = (status: RoundStatus, current: { status: string } | null) =>
    status === 'BUILDING' && (current?.status === 'PLANNED' || current?.status === 'CHANGES');

export const canCancel = (status: RoundStatus) => ACTIVE_STATUSES.includes(status);

/** Past its date and not accepted. The day itself is still on time. */
export const isLate = (m: { status: string; dueOn: string }, today: string = vnDate()) => m.status !== 'ACCEPTED' && m.dueOn < today;

/** Share of the budget whose work was accepted, 0–100. */
export const progressOf = (milestones: readonly { status: string; percent: number }[]) =>
    milestones.reduce((n, m) => n + (m.status === 'ACCEPTED' ? m.percent : 0), 0);

export interface MilestoneView {
    position: number;
    deliverable: string;
    percent: number;
    dueOn: string;
    status: MilestoneStatus;
    evidenceUrl: string | null;
    report: string | null;
    acceptedAt: string | null;
    /** Studio and team only. */
    reviewNote?: string | null;
}

export interface RoundView {
    id: string;
    gameSlug: string;
    gameTitle: string;
    gameImage: string;
    studioName: string;
    version: string;
    title: string;
    goals: string;
    budgetVnd: number;
    budgetUse: string;
    risks: string;
    status: RoundStatus;
    funding: Funding | null;
    closingNote: string | null;
    openedAt: string | null;
    milestones: MilestoneView[];
    followers: number;
    supporters: number;
    testers: number;
}

/** What the studio and the team see on top of the public page. */
export interface PrivateRoundView extends RoundView {
    studioId: string;
    studioEmail: string;
    reviewNote: string | null;
    submittedAt: string;
    intendedVnd: number;
}
