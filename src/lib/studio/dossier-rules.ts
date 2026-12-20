/**
 * G4 · Hồ sơ ra mắt (docs/nghiep-vu/57-ho-so-ra-mat-va-link-studio.md): pure
 * parts and the shape the page reads. Client-safe: no database.
 *
 * Rules: totals only (never one player's row); any figure resting on fewer than
 * DOSSIER_K players is null and shows "not enough sample"; Q and P only once
 * the nightly quality score rests on Q_MIN_SESSIONS sessions (as on game cards);
 * no rounding up, no projection.
 */
import type { Decision, MetricKey } from '@/src/lib/expert/rules';
import type { MilestoneStatus, RoundStatus } from '@/src/lib/launchpad/rules';

/** Players needed before a figure shows (SQL enforces it too: greatest(p_k, 20)). */
export const DOSSIER_K = 20;
/** Whole days measured, ending yesterday (Vietnam time). */
export const DOSSIER_DAYS = 28;
/** Q is shown on cards from 200 sessions on (docs/nghiep-vu/02 A2); the dossier keeps the same bar. */
export const Q_MIN_SESSIONS = 200;
/** Round states a dossier lists: the ones players can see on /launchpad. */
export const DOSSIER_ROUND_STATES: readonly RoundStatus[] = ['OPEN', 'BUILDING', 'DELIVERED', 'CANCELLED'];

export const DOSSIER_METRICS = ['players', 'sessions', 'loads', 'rounds', 'minutesPerPlayer', 'over3Pct', 'd1Pct', 'd7Pct', 'crashFreePct'] as const;
export type DossierMetric = (typeof DOSSIER_METRICS)[number];

export interface DossierFigure {
    key: DossierMetric;
    value: number | null;
    /** Sample behind the figure (players, cohort or SDK plays), when it is shown. */
    base: number | null;
}

export interface DossierView {
    game: { slug: string; title: string; category: string; image: string; studioName: string; trialStartedAt: string; shelf: string; playPath: string };
    /** When this dossier was made (ISO). */
    measuredAt: string;
    from: string | null;
    to: string | null;
    k: number;
    figures: DossierFigure[];
    quality: { q: number | null; p: number | null; computedOn: string; sessions: number; enough: boolean } | null;
    verification: { buildVersion: string; verifiedAt: string; signers: { label: string; signedAt: string }[] } | null;
    decision: { decision: Decision; reason: string; decidedAt: string; rows: { key: MetricKey; value: number; threshold: number | null; pass: boolean }[] } | null;
    rounds: {
        version: string;
        title: string;
        status: RoundStatus;
        openedAt: string | null;
        closedAt: string | null;
        milestones: { position: number; deliverable: string; dueOn: string; status: MilestoneStatus; acceptedAt: string | null; evidenceUrl: string | null }[];
    }[];
    via: { opens: number | null; sessions: number | null; playMin: number | null } | null;
}

/** Whole Vietnam days [from, to] measured: the last DOSSIER_DAYS days up to yesterday, not before the game's first day. */
export function dossierWindow(trialDay: string, today: string): { from: string; to: string } | null {
    const d = new Date(`${today}T00:00:00.000Z`);
    d.setUTCDate(d.getUTCDate() - 1);
    const to = d.toISOString().slice(0, 10);
    d.setUTCDate(d.getUTCDate() - (DOSSIER_DAYS - 1));
    const start = d.toISOString().slice(0, 10);
    const from = trialDay > start ? trialDay : start;
    return from > to ? null : { from, to };
}

/** A figure only over DOSSIER_K (second lock after SQL). */
export function gate(value: number | null | undefined, base: number | null | undefined): Pick<DossierFigure, 'value' | 'base'> {
    if (typeof base !== 'number' || !Number.isFinite(base) || base < DOSSIER_K) return { value: null, base: null };
    return { value: typeof value === 'number' && Number.isFinite(value) ? value : null, base };
}

/** Q and P of the newest quality snapshot, hidden below Q_MIN_SESSIONS. */
export function qualityView(s: { q: number; p: number; computedOn: Date | string; sampleSessions: number } | null): DossierView['quality'] {
    if (!s) return null;
    const enough = s.sampleSessions >= Q_MIN_SESSIONS;
    const day = typeof s.computedOn === 'string' ? s.computedOn.slice(0, 10) : s.computedOn.toISOString().slice(0, 10);
    return { q: enough ? s.q : null, p: enough ? s.p : null, computedOn: day, sessions: s.sampleSessions, enough };
}

/** Evidence links are public only once the team accepted the milestone (as on /launchpad). */
export function milestoneEvidence(status: string, url: string | null): string | null {
    return status === 'ACCEPTED' && url ? url : null;
}

export interface DossierViewer {
    signedIn: boolean;
    banned: boolean;
    admin: boolean;
    /** Has a birth year and is 18 or older (studio pages are for adults). */
    adult: boolean;
    /** The slug is a studio game with a studio. */
    studioGame: boolean;
    /** Member of the game's own studio, and that studio is ACTIVE. */
    memberOfGameStudio: boolean;
}

/**
 * Who may read a game's dossier: an admin, or a member of the game's own
 * active studio. Another studio, or anyone else, gets the same 404 as a game
 * that does not exist, so the answer does not reveal whose game it is.
 */
export function dossierAccess(v: DossierViewer): 200 | 401 | 403 | 404 {
    if (!v.signedIn) return 401;
    if (v.banned) return 403;
    if (!v.studioGame) return 404;
    if (v.admin) return 200;
    if (!v.adult) return 403;
    return v.memberOfGameStudio ? 200 : 404;
}
