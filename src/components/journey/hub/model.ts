/**
 * H1 · J3 Trang hành trình: what the hub, the passport, the H3 moment and the home card show,
 * from the answer of /api/journey (docs/nghiep-vu/23-hanh-trinh-he-mat-troi.md, mục 4, 4a, 11, 12).
 * Pure and framework-free (tests/player/j3-journey-hub.test.ts).
 */

import { STAGES, STAGE_COUNT, type StageId } from '@/src/lib/journey/stages';

export type ShipKind = 'GROUP' | 'PLAYER';

export interface StampOut {
    /** "JourneyStage" row id: names the stage in a share link. */
    id: number;
    stage: number;
    completedAt: string;
}

export interface MomentOut extends StampOut {
    /** The order this ship finished the stage in among ships of its kind (1 = first), or null. */
    order: number | null;
}

/** GET /api/journey and /api/journey/group/[id]. */
export interface JourneyPayload {
    ship: {
        kind: ShipKind;
        groupId: string | null;
        /** Group name; null for a player's own ship. */
        name: string | null;
        family: boolean;
        members: number;
    };
    xp: number;
    done: number;
    /** 1..10, or null once the season is complete. */
    current: number | null;
    have: number;
    target: number;
    percent: number;
    /** The current stage is not out yet ("Tàu đang được chế tạo"). */
    waiting: boolean;
    /** Expected release of the stage the ship waits on (YYYY-MM-DD), or null. */
    expected: string | null;
    stamps: StampOut[];
    /** Completed stages this player has not seen the moment of yet, oldest first. */
    moments: MomentOut[];
}

export type RoadState = 'done' | 'current' | 'waiting' | 'later';

export interface RoadStop {
    n: number;
    id: StageId;
    state: RoadState;
    completedAt: string | null;
}

/** The ten stops in order with where the ship is. */
export function roadOf(p: Pick<JourneyPayload, 'current' | 'waiting' | 'stamps'>): RoadStop[] {
    const doneAt = new Map(p.stamps.map((s) => [s.stage, s.completedAt]));
    return STAGES.map((s) => {
        const completedAt = doneAt.get(s.n) ?? null;
        const state: RoadState = completedAt ? 'done' : s.n === p.current ? (p.waiting ? 'waiting' : 'current') : 'later';
        return { n: s.n, id: s.id, state, completedAt };
    });
}

/**
 * The one moment to play: the newest stage. Several stages can complete at once (a ship that
 * earned XP while the next stage was unreleased); the moment shows the last, and every one of
 * them is marked seen together.
 */
export function pickMoment(moments: readonly MomentOut[]): MomentOut | null {
    return moments.reduce<MomentOut | null>((best, m) => (!best || m.stage > best.stage ? m : best), null);
}

/** The stage after `n`, or null after the Sun. */
export function nextStageId(n: number): StageId | null {
    return n < STAGE_COUNT ? STAGES[n].id : null;
}

export function stageId(n: number): StageId {
    return STAGES[n - 1].id;
}

/** Disc colours drawn in CSS (no image to load): light, mid, shadow; from NASA true-colour views. */
export const STAGE_COLORS: Record<StageId, [string, string, string]> = {
    earth: ['#93c5fd', '#2563eb', '#14532d'],
    moon: ['#f4f4f5', '#a1a1aa', '#3f3f46'],
    mars: ['#fdba74', '#c2410c', '#431407'],
    venus: ['#fef3c7', '#eab308', '#854d0e'],
    mercury: ['#e7e5e4', '#78716c', '#292524'],
    jupiter: ['#fed7aa', '#d97706', '#7c2d12'],
    saturn: ['#fef9c3', '#ca8a04', '#713f12'],
    uranus: ['#cffafe', '#22d3ee', '#155e75'],
    neptune: ['#bfdbfe', '#2563eb', '#1e1b4b'],
    sun: ['#fef08a', '#f97316', '#b91c1c'],
};

/** CSS background for a stage disc. */
export function discStyle(id: StageId): string {
    const [a, b, c] = STAGE_COLORS[id];
    return `radial-gradient(circle at 32% 30%, ${a} 0%, ${b} 55%, ${c} 100%)`;
}

/** Words in a line, as players read them (for Chip's 20-word rule). */
export function wordCount(line: string): number {
    return line.trim().split(/\s+/).filter(Boolean).length;
}

/** "17/12/2026" in Vietnam time, the date on a stamp. */
export function stampDate(iso: string, locale = 'vi-VN'): string {
    try {
        return new Date(iso).toLocaleDateString(locale, { timeZone: 'Asia/Ho_Chi_Minh', day: '2-digit', month: '2-digit', year: 'numeric' });
    } catch {
        return iso.slice(0, 10);
    }
}

/** Show the home card only to a player whose ship has started moving: a first-time visitor sees the games as before. */
export function homeCardVisible(p: Pick<JourneyPayload, 'xp' | 'done'> | null): boolean {
    return Boolean(p && (p.xp > 0 || p.done > 0));
}
