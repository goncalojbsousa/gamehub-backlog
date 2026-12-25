/** S4 · Shapes the expert API returns; types only, client-safe. */
import type { QaGates } from '@/src/lib/studio/rules';
import type { Decision, EvidenceKind, GateBlock, GateId, GateStatus, Metrics, ReqKind, Scores, StopAction, Tier, Verb, FormProblem } from './rules';

export interface ViewerView {
    id: string;
    name: string | null;
    isAdmin: boolean;
    expert: { field: string; tier: Tier } | null;
}

export interface ExpertRow {
    userId: string;
    name: string | null;
    email: string;
    field: string;
    tier: Tier;
    invitedAt: string;
    revokedAt: string | null;
}

export interface RequirementView {
    code: string;
    kind: ReqKind;
    text: string;
    owner: string;
    retired: boolean;
}

export interface ChangeView {
    id: string;
    reason: string;
    patch: Record<string, unknown>;
    status: 'PENDING' | 'APPROVED' | 'REJECTED';
    requestedBy: string | null;
    mine: boolean;
    createdAt: string;
    toVersion: string | null;
}

export interface EvidenceView {
    id: string;
    kind: EvidenceKind;
    title: string;
    detail: string;
    url: string | null;
    device: string | null;
    status: 'PENDING' | 'OK' | 'REVIEW';
    createdAt: string;
}

export interface GateView {
    id: string;
    gate: GateId;
    status: GateStatus;
    stopAction: StopAction | null;
    note: string | null;
    expertBy: string | null;
    adminBy: string | null;
    passedAt: string | null;
    payoutPct: number;
    paidAt: string | null;
    evidence: EvidenceView[];
    blockers: GateBlock[];
}

export interface BriefSummary {
    id: string;
    code: string;
    title: string;
    version: string;
    status: 'DRAFT' | 'LOCKED' | 'CANCELLED';
    gameSlug: string | null;
    passedGates: number;
}

export interface BriefView extends BriefSummary {
    audience: string;
    minDevice: string;
    verbs: Verb[];
    loopSeconds: number;
    loopText: string;
    extraKills: string[];
    d1Pct: number;
    d7Pct: number;
    studioId: string | null;
    studioName: string | null;
    author: string | null;
    lockedAt: string | null;
    requirements: RequirementView[];
    changes: ChangeView[];
    gates: GateView[];
    /** Sent to G0 by an F1 expert, waiting for an admin. */
    submitted: boolean;
}

export interface VerificationSummary {
    id: string;
    gameSlug: string;
    gameTitle: string;
    buildVersion: string;
    status: 'DRAFT' | 'CHANGES' | 'VERIFIED' | 'SUPERSEDED';
    riskHigh: boolean;
    signatures: number;
    needed: number;
    createdAt: string;
}

export interface VerificationView extends VerificationSummary {
    gameUrl: string | null;
    gameImage: string | null;
    briefId: string | null;
    briefCode: string | null;
    extraKills: string[];
    buildHash: string;
    devices: string;
    playtesters: number;
    commitments: QaGates;
    killHits: string[];
    scores: Scores;
    note: string | null;
    studioName: string | null;
    verifiedAt: string | null;
    signers: { label: string; signedAt: string; isYou: boolean }[];
    problems: FormProblem[];
    youSigned: boolean;
    /** A code is out and still usable for this person. */
    codePending: boolean;
}

export interface Overview {
    viewer: ViewerView;
    experts: ExpertRow[];
    briefs: BriefSummary[];
    verifications: VerificationSummary[];
    selection: { verified: number; total: number; todo: { slug: string; title: string }[] };
    studioGames: { slug: string; title: string; track: boolean }[];
    studios: { id: string; name: string }[];
    defaults: { d1Pct: number; d7Pct: number };
    pendingChanges: number;
}

export interface SelfTrackView {
    gameSlug: string;
    title: string;
    gates: GateView[];
}

export interface BoardView {
    slug: string;
    title: string;
    from: string;
    to: string;
    loads: number;
    players: number;
    plays: number;
    daysRunning: number;
    playsLeft: number;
    daysLeft: number;
    metrics: Metrics;
    thresholds: Metrics;
    thresholdSource: 'brief' | 'genre' | 'default';
    enoughPlayers: boolean;
    crashAuto: boolean;
    loadFromReady: boolean;
    roundMedianSec: number | null;
    decisions: { id: string; decision: Decision; reason: string; decidedAt: string; decidedBy: string | null }[];
}
