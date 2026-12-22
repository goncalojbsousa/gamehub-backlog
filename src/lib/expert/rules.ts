/**
 * S4 · Tiến sĩ xác nhận và định hướng game (docs/nghiep-vu/17-tien-si-xac-nhan-game.md).
 * Pure rules shared by the API, the pages and the tests. Client-safe: no
 * database, no node:crypto. The database checks the same rules again
 * (prisma/migrations/20261223090000_expert_verification).
 */
import '@/src/lib/zod-jitless';
import { z } from 'zod';
import { GATES as COMMITMENTS, type QaGates } from '@/src/lib/studio/rules';

export { COMMITMENTS };

// ── Experts ────────────────────────────────────────────────────────────────
export const TIERS = ['F1', 'F2'] as const;
export type Tier = (typeof TIERS)[number];

export const expertInviteSchema = z
    .object({
        action: z.literal('invite'),
        email: z.string().trim().toLowerCase().pipe(z.email().max(255)),
        field: z.string().trim().min(2).max(60),
        tier: z.enum(TIERS),
    })
    .strict();
export const expertToggleSchema = z.object({ action: z.enum(['revoke', 'restore']), userId: z.uuid() }).strict();

/** The public label of a signer: the field, never a name or an email. */
export function expertLabel(field: string): string {
    const f = field.trim().replace(/\s+/g, ' ').slice(0, 60);
    return /^(TS\.|PGS\.|GS\.)/i.test(f) ? f : `TS. ${f}`;
}

// ── X1 briefs ──────────────────────────────────────────────────────────────
export const VERBS = ['steer', 'fix', 'build', 'dodge', 'match', 'explore'] as const;
export type Verb = (typeof VERBS)[number];
export const REQ_KINDS = ['GAME', 'SAFE', 'TECH'] as const;
export type ReqKind = (typeof REQ_KINDS)[number];
/** Knock-out criteria every brief and every form carries; a brief may add up to MAX_EXTRA_KILLS of its own. */
export const DEFAULT_KILLS = ['gambling', 'strangers', 'highEnd', 'unlicensed'] as const;
export const MAX_EXTRA_KILLS = 6;
export const MAX_REQUIREMENTS = 40;
export const LOOP_MIN = 60;
export const LOOP_MAX = 90;

export const BRIEF_CODE_RE = /^G9-DB-\d{4}-\d{3}$/;
export const REQ_CODE_RE = /^G9-(GAME|SAFE|TECH)-\d{3}$/;

/** Next brief code of a year: G9-DB-2027-004 after G9-DB-2027-003. */
export function nextBriefCode(year: number, existing: string[]): string {
    const prefix = `G9-DB-${year}-`;
    const top = existing.filter((c) => c.startsWith(prefix)).map((c) => Number(c.slice(prefix.length))).reduce((a, b) => Math.max(a, b), 0);
    if (top >= 999) throw new Error('brief numbers of the year are used up');
    return `${prefix}${String(top + 1).padStart(3, '0')}`;
}

/** Next requirement code of a kind; codes are never reused, retired ones included. */
export function nextRequirementCode(kind: ReqKind, existing: string[]): string {
    const prefix = `G9-${kind}-`;
    const top = existing.filter((c) => c.startsWith(prefix)).map((c) => Number(c.slice(prefix.length))).reduce((a, b) => Math.max(a, b), 0);
    return `${prefix}${String(top + 1).padStart(3, '0')}`;
}

export const versionLabel = (major: number, minor: number) => `${major}.${minor}`;

const line = (min: number, max: number) => z.string().trim().min(min).max(max);

export const requirementInputSchema = z
    .object({
        /** Existing requirement code to keep (text may change on a draft), or a kind for a new one. */
        code: z.string().regex(REQ_CODE_RE).optional(),
        kind: z.enum(REQ_KINDS).optional(),
        text: line(3, 300),
        owner: z.string().trim().max(40).default(''),
    })
    .strict()
    .refine((r) => Boolean(r.code) !== Boolean(r.kind), { message: 'code or kind' });
export type RequirementInput = z.infer<typeof requirementInputSchema>;

export const briefFieldsSchema = z
    .object({
        title: line(2, 80),
        audience: z.string().trim().max(120),
        minDevice: z.string().trim().max(120),
        verbs: z.array(z.enum(VERBS)).max(3).refine((v) => new Set(v).size === v.length, 'duplicate verb'),
        loopSeconds: z.number().int().min(LOOP_MIN).max(LOOP_MAX),
        loopText: z.string().trim().max(500),
        extraKills: z.array(line(3, 160)).max(MAX_EXTRA_KILLS),
        d1Pct: z.number().int().min(0).max(100),
        d7Pct: z.number().int().min(0).max(100),
        studioId: z.uuid().nullable(),
        requirements: z.array(requirementInputSchema).max(MAX_REQUIREMENTS),
    })
    .strict()
    .refine((b) => b.d7Pct <= b.d1Pct, { message: 'd7 above d1', path: ['d7Pct'] });
export type BriefFields = z.infer<typeof briefFieldsSchema>;

/** A brief may be sent to G0 when it says who plays, on what, how, and at least one coded requirement. */
export function briefMissing(b: { audience: string; minDevice: string; verbs: readonly string[]; loopText: string; requirements: number }): string[] {
    const out: string[] = [];
    if (b.audience.trim().length < 2) out.push('audience');
    if (b.minDevice.trim().length < 2) out.push('minDevice');
    if (b.verbs.length < 1 || b.verbs.length > 3) out.push('verbs');
    if (b.loopText.trim().length < 10) out.push('loopText');
    if (b.requirements < 1) out.push('requirements');
    return out;
}

/** Change request: the new fields of the brief, requirements to add, codes to retire. */
export const changePatchSchema = z
    .object({
        title: line(2, 80).optional(),
        audience: line(2, 120).optional(),
        minDevice: line(2, 120).optional(),
        verbs: z.array(z.enum(VERBS)).min(1).max(3).optional(),
        loopSeconds: z.number().int().min(LOOP_MIN).max(LOOP_MAX).optional(),
        loopText: line(10, 500).optional(),
        extraKills: z.array(line(3, 160)).max(MAX_EXTRA_KILLS).optional(),
        d1Pct: z.number().int().min(0).max(100).optional(),
        d7Pct: z.number().int().min(0).max(100).optional(),
        add: z.array(z.object({ kind: z.enum(REQ_KINDS), text: line(3, 300), owner: z.string().trim().max(40).default('') }).strict()).max(10).default([]),
        retire: z.array(z.string().regex(REQ_CODE_RE)).max(20).default([]),
    })
    .strict();
export type ChangePatch = z.infer<typeof changePatchSchema>;

export const changeRequestSchema = z.object({ action: z.literal('change'), reason: line(5, 500), patch: changePatchSchema }).strict();

/** Stop rule of G1: while G1 waits for a fix, a change may not add work. */
export function changeAllowed(patch: ChangePatch, g1Status: GateStatus | null): { ok: true } | { ok: false; error: 'stop_rule' | 'invalid' } {
    const keys = Object.keys(patch).filter((k) => k !== 'add' && k !== 'retire');
    if (!keys.length && !patch.add.length && !patch.retire.length) return { ok: false, error: 'invalid' };
    if (g1Status === 'CHANGES' && patch.add.length) return { ok: false, error: 'stop_rule' };
    return { ok: true };
}

// ── X2 gates ───────────────────────────────────────────────────────────────
export const GATE_IDS = ['G0', 'G1', 'G2', 'G3', 'G4'] as const;
export type GateId = (typeof GATE_IDS)[number];
export const SELF_SENT_GATES: GateId[] = ['G3', 'G4'];
export type GateStatus = 'PENDING' | 'PASSED' | 'CHANGES';
/** Share of the order paid when each gate passes (a commissioned game). */
export const PAYOUT: Record<GateId, number> = { G0: 10, G1: 30, G2: 30, G3: 10, G4: 20 };
export const EVIDENCE_KINDS = ['BUILD', 'DEVICE', 'METRIC', 'PLAYTEST', 'DOC', 'VIDEO', 'SLIDE'] as const;
export type EvidenceKind = (typeof EVIDENCE_KINDS)[number];
/** Only builds running on real devices count; a video or a slide is for reference. */
export const countsAsEvidence = (kind: EvidenceKind) => kind !== 'VIDEO' && kind !== 'SLIDE';
export const STOP_ACTIONS = ['REDESIGN', 'SWITCH_STUDIO'] as const;
export type StopAction = (typeof STOP_ACTIONS)[number];

export interface EvidenceLite {
    kind: EvidenceKind;
    status: 'PENDING' | 'OK' | 'REVIEW';
    device: string | null;
}

/** Distinct real phones with an accepted run (G1 needs two). */
export function realDevices(evidence: EvidenceLite[]): number {
    return new Set(evidence.filter((e) => e.kind === 'DEVICE' && e.status === 'OK' && e.device).map((e) => e.device!.trim().toLowerCase())).size;
}

export type GateBlock = 'order' | 'evidence' | 'devices' | 'locked' | 'verified' | 'expand' | 'approved';

/**
 * What still keeps a gate from passing (empty: it may pass once an expert and
 * an admin have both approved). `context` carries the facts outside the gate.
 */
export function gateBlockers(
    gate: GateId,
    evidence: EvidenceLite[],
    context: { previousPassed: boolean; briefLocked?: boolean; verified?: boolean; lastDecision?: Decision | null; submissionApproved?: boolean; selfSent?: boolean },
): GateBlock[] {
    const out: GateBlock[] = [];
    if (!context.previousPassed) out.push('order');
    if (gate === 'G0' && !context.briefLocked) out.push('locked');
    if (gate === 'G1' || gate === 'G2') {
        if (!evidence.some((e) => e.status === 'OK' && countsAsEvidence(e.kind))) out.push('evidence');
    }
    if (gate === 'G1' && realDevices(evidence) < 2) out.push('devices');
    if (gate === 'G3' && context.selfSent && !context.submissionApproved) out.push('approved');
    if (gate === 'G3' && !context.verified) out.push('verified');
    if (gate === 'G4' && context.lastDecision !== 'EXPAND') out.push('expand');
    return out;
}

export const gateActionSchema = z.discriminatedUnion('action', [
    z
        .object({
            action: z.literal('evidence'),
            kind: z.enum(EVIDENCE_KINDS),
            title: line(2, 120),
            detail: z.string().trim().max(300).default(''),
            url: z.string().trim().max(500).regex(/^https:\/\//).nullable().default(null),
            device: z.string().trim().min(2).max(60).nullable().default(null),
        })
        .strict()
        .refine((e) => (e.kind === 'DEVICE') === Boolean(e.device), { message: 'device', path: ['device'] }),
    z.object({ action: z.literal('mark'), evidenceId: z.uuid(), status: z.enum(['PENDING', 'OK', 'REVIEW']) }).strict(),
    z.object({ action: z.literal('approve') }).strict(),
    z.object({ action: z.literal('changes'), note: line(3, 500), stopAction: z.enum(STOP_ACTIONS).nullable().default(null) }).strict(),
    z.object({ action: z.literal('paid') }).strict(),
]);

// ── X3 verification forms ──────────────────────────────────────────────────
export const SCORE_ITEMS = ['learn', 'impact', 'snappy', 'agency', 'retry', 'midrange', 'age', 'noBait'] as const;
export type ScoreItem = (typeof SCORE_ITEMS)[number];
export type Scores = Partial<Record<ScoreItem, number>>;
export const MIN_SCORE = 4;
export const MIN_PLAYTESTERS = 5;
export const SIGN_CODE_TTL_MS = 10 * 60_000;
export const SIGN_CODE_TRIES = 5;
/** Codes one expert may ask for in an hour (each one is an email). */
export const SIGN_CODES_PER_HOUR = 5;
export const SIGN_CODE_RE = /^\d{6}$/;

export const BUILD_VERSION_RE = /^[0-9A-Za-z][0-9A-Za-z.+-]{0,19}$/;
export const BUILD_HASH_RE = /^[0-9a-f]{7,64}$/;

export function requiredSignatures(riskHigh: boolean): number {
    return riskHigh ? 2 : 1;
}

export interface FormFacts {
    commitments: QaGates;
    killHits: string[];
    scores: Scores;
    playtesters: number;
}

export type FormProblem = 'commitments' | 'kills' | 'scores' | 'playtesters';

/** Why a form does not pass yet (empty: it may be signed). Same rule as app_private.expert_form_passes. */
export function formProblems(f: FormFacts): FormProblem[] {
    const out: FormProblem[] = [];
    if (!COMMITMENTS.every((k) => f.commitments[k] === 'pass')) out.push('commitments');
    if (f.killHits.length) out.push('kills');
    if (!SCORE_ITEMS.every((k) => Number.isInteger(f.scores[k]) && f.scores[k]! >= MIN_SCORE && f.scores[k]! <= 5)) out.push('scores');
    if (f.playtesters < MIN_PLAYTESTERS) out.push('playtesters');
    return out;
}

export const itemsUnder = (scores: Scores) => SCORE_ITEMS.filter((k) => !(Number(scores[k]) >= MIN_SCORE));

export function parseScores(value: unknown): Scores {
    const out: Scores = {};
    if (value && typeof value === 'object') {
        for (const k of SCORE_ITEMS) {
            const n = (value as Record<string, unknown>)[k];
            if (typeof n === 'number' && Number.isInteger(n) && n >= 1 && n <= 5) out[k] = n;
        }
    }
    return out;
}

export const verificationCreateSchema = z
    .object({
        gameSlug: z.string().trim().min(1).max(64).regex(/^[a-z0-9][a-z0-9-]*$/),
        buildVersion: z.string().trim().regex(BUILD_VERSION_RE),
        buildHash: z.string().trim().toLowerCase().regex(BUILD_HASH_RE),
        briefId: z.uuid().nullable().default(null),
    })
    .strict();

export const verificationEditSchema = z
    .object({
        devices: z.string().trim().max(200).optional(),
        riskHigh: z.boolean().optional(),
        playtesters: z.number().int().min(0).max(999).optional(),
        commitments: z.object({ legal: z.enum(['pass', 'fail']), safety: z.enum(['pass', 'fail']), fair: z.enum(['pass', 'fail']), tech: z.enum(['pass', 'fail']) }).partial().strict().optional(),
        killHits: z.array(z.string().trim().min(1).max(40)).max(10).optional(),
        scores: z.object(Object.fromEntries(SCORE_ITEMS.map((k) => [k, z.number().int().min(1).max(5)])) as Record<ScoreItem, z.ZodNumber>).partial().strict().optional(),
        note: z.string().trim().max(1000).nullable().optional(),
    })
    .strict();

export const verificationActionSchema = z.discriminatedUnion('action', [
    z.object({ action: z.literal('code') }).strict(),
    z.object({ action: z.literal('sign'), code: z.string().trim().regex(SIGN_CODE_RE) }).strict(),
    z.object({ action: z.literal('changes'), note: line(3, 1000) }).strict(),
    z.object({ action: z.literal('newBuild') }).strict(),
]);

/** Kill-criterion keys a form may mark: the defaults, plus "extra:<n>" for a brief's own. */
export function killKeys(extraKills: string[]): string[] {
    return [...DEFAULT_KILLS, ...extraKills.map((_, i) => `extra:${i}`)];
}

// ── X4 soft launch ─────────────────────────────────────────────────────────
/**
 * playMin and over3Pct are Poki's Player Fit pair: a game passes the pair when
 * EITHER the average play time per player reaches 3 minutes OR at least 25% of
 * plays last longer than 3 minutes (https://sdk.poki.com/player-fit).
 */
export const METRIC_KEYS = ['crashFreePct', 'loadSec', 'firstRoundPct', 'likePct', 'd1Pct', 'd7Pct', 'playMin', 'over3Pct'] as const;
export type MetricKey = (typeof METRIC_KEYS)[number];
export type Metrics = Record<MetricKey, number | null>;
/** The two play-time numbers: one of them is enough. */
export const PLAY_TIME_KEYS = ['playMin', 'over3Pct'] as const satisfies readonly MetricKey[];
/**
 * Entered by hand. Likes are never recorded. Crash-free is measured once the
 * game loads g9k.js (errors arrive as g9k:error); for a game without it the
 * team still types the studio's own number.
 */
export const MANUAL_METRICS: MetricKey[] = ['crashFreePct', 'likePct'];
/** Fixed floors (loadSec a ceiling); d1/d7 come from the brief, the genre or the adjustable defaults. */
export const FIXED_THRESHOLDS = { crashFreePct: 99, loadSec: 5, firstRoundPct: 85, likePct: 80, playMin: 3, over3Pct: 25 } as const;
/**
 * Default return thresholds until Game9K has numbers of its own.
 * CrazyGames calls a D1 of 10–15% strong and publishes genre averages of 6.2%
 * (puzzle) and 6.6% (clicker): https://docs.crazygames.com/resources/basic-launch-metrics/ ,
 * https://docs.crazygames.com/resources/monetizing-puzzle/ . The old 30% was two to
 * four times that, so good games failed. 12% sits inside the strong band; D7
 * at a third of D1 (4%) follows the usual web-game decay. Recalibrate once
 * Game9K's own soft launches give a median.
 */
export const DEFAULT_RETENTION = { d1Pct: 12, d7Pct: 4 } as const;
/**
 * Per-genre return thresholds (catalogue category id). Genres whose players
 * come back less on every portal start lower, still above the genre average.
 * A genre not listed uses the adjustable defaults; a locked brief beats both.
 */
export const GENRE_RETENTION: Readonly<Record<string, { d1Pct: number; d7Pct: number }>> = {
    puzzle: { d1Pct: 10, d7Pct: 3 },
    match3: { d1Pct: 10, d7Pct: 3 },
    '2048': { d1Pct: 10, d7Pct: 3 },
    memory: { d1Pct: 10, d7Pct: 3 },
    mahjong: { d1Pct: 10, d7Pct: 3 },
    quiz: { d1Pct: 8, d7Pct: 2 },
    girls: { d1Pct: 10, d7Pct: 3 },
};
export function retentionFor(category: string | null | undefined, defaults: { d1Pct: number; d7Pct: number }): { d1Pct: number; d7Pct: number; source: 'genre' | 'default' } {
    const g = category ? GENRE_RETENTION[category] : undefined;
    return g ? { ...g, source: 'genre' } : { d1Pct: defaults.d1Pct, d7Pct: defaults.d7Pct, source: 'default' };
}
/**
 * Before this the automatic numbers are not a result: at least 300 plays AND
 * at least 7 days, whichever comes later. With 30 players a D1 of 30% has a
 * 95% interval of about ±16 points, so a pass or fail was a coin toss; Poki's
 * first test uses 500 players and CrazyGames' Basic Launch ends after 7 days and
 * 500 plays. A play is one player opening the game on one day.
 */
export const MIN_SOFT_LAUNCH_PLAYS = 300;
export const MIN_SOFT_LAUNCH_DAYS = 7;
export const SOFT_LAUNCH_DAYS = 14;
/** Play-time line of Poki's Player Fit test. */
export const LONG_PLAY_MS = 3 * 60_000;

/** Whether the sample is big enough, and what is still missing. */
export function sampleState(plays: number, daysRunning: number): { enough: boolean; playsLeft: number; daysLeft: number } {
    const playsLeft = Math.max(0, MIN_SOFT_LAUNCH_PLAYS - Math.max(0, Math.floor(plays)));
    const daysLeft = Math.max(0, MIN_SOFT_LAUNCH_DAYS - Math.max(0, Math.floor(daysRunning)));
    return { enough: playsLeft === 0 && daysLeft === 0, playsLeft, daysLeft };
}

/** Whole days between two "YYYY-MM-DD" days (to − from). */
export function daysBetween(from: string, to: string): number {
    return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000);
}

export const DECISIONS = ['EXPAND', 'FIX_RETRY', 'STOP'] as const;
export type Decision = (typeof DECISIONS)[number];

export function thresholdsFor(retention: { d1Pct: number; d7Pct: number }): Metrics {
    return { ...FIXED_THRESHOLDS, d1Pct: retention.d1Pct, d7Pct: retention.d7Pct };
}

/** One metric against its threshold; a missing number never passes. */
export function metricPasses(key: MetricKey, value: number | null, threshold: number | null): boolean {
    if (value == null || threshold == null || !Number.isFinite(value)) return false;
    return key === 'loadSec' ? value <= threshold : value >= threshold;
}

/**
 * Metrics that keep a game from expanding. The play-time pair fails only when
 * both fail. A threshold set without the pair (decisions made before it
 * existed) does not ask for it. Same rule as app_private.expert_metrics_pass.
 */
export function failingMetrics(m: Metrics, t: Metrics): MetricKey[] {
    const single = METRIC_KEYS.filter((k) => !(PLAY_TIME_KEYS as readonly string[]).includes(k) && !metricPasses(k, m[k], t[k]));
    const asked = PLAY_TIME_KEYS.some((k) => t[k] != null);
    const pairOk = !asked || PLAY_TIME_KEYS.some((k) => metricPasses(k, m[k], t[k]));
    return pairOk ? single : [...single, ...PLAY_TIME_KEYS];
}

export const canExpand = (m: Metrics, t: Metrics) => failingMetrics(m, t).length === 0;

const pct = z.number().min(0).max(100).nullable();
export const decisionSchema = z
    .object({
        slug: z.string().trim().min(1).max(64),
        decision: z.enum(DECISIONS),
        reason: line(5, 500),
        manual: z.object({ crashFreePct: pct, likePct: pct }).strict(),
    })
    .strict();
export const defaultsSchema = z
    .object({ d1Pct: z.number().int().min(0).max(100), d7Pct: z.number().int().min(0).max(100) })
    .strict()
    .refine((d) => d.d7Pct <= d.d1Pct, { message: 'd7 above d1' });

/** Window of the soft launch: the trial start, at most 14 days back from today (Vietnam days). */
export function softLaunchWindow(trialDay: string, today: string): { from: string; to: string } {
    const d = new Date(`${today}T00:00:00.000Z`);
    d.setUTCDate(d.getUTCDate() - (SOFT_LAUNCH_DAYS - 1));
    const start = d.toISOString().slice(0, 10);
    return { from: trialDay > start ? trialDay : start, to: today };
}

/** Error codes the API returns; the UI maps each to a catalogue string. */
export const ERROR_CODES = [
    'unauthorized', 'forbidden', 'not_found', 'invalid', 'locked', 'order', 'evidence', 'devices', 'stop_rule',
    'not_ready', 'signed', 'code', 'mail', 'conflict', 'thresholds', 'same_person', 'open_change', 'verified', 'expand', 'approved', 'sample',
    'build_needed', 'build_changed',
] as const;
export type ErrorCode = (typeof ERROR_CODES)[number];
