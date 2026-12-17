/**
 * H1 · Hành trình Hệ Mặt Trời: the ten stages and their targets
 * (docs/nghiep-vu/23-hanh-trinh-he-mat-troi.md, mục 4, 4a, 5, 12).
 *
 * Pure rules, no database. One road for every ship, never random:
 * Trái Đất, Mặt Trăng, Sao Hỏa, Sao Kim, Sao Thủy, Sao Mộc, Sao Thổ,
 * Sao Thiên Vương, Sao Hải Vương, Mặt Trời.
 *
 *  - A stage's target is XP a person × members: a group counts 2..6 members, a player alone 1.
 *  - Journey XP is the XP a ship earned from games after the daily cap (60 XP a person a day).
 *  - A ship that reaches a stage whose content is not released yet waits ("Tàu đang được chế tạo")
 *    and keeps its XP; it moves on the day the stage opens.
 */

export const STAGE_IDS = ['earth', 'moon', 'mars', 'venus', 'mercury', 'jupiter', 'saturn', 'uranus', 'neptune', 'sun'] as const;
export type StageId = (typeof STAGE_IDS)[number];

export interface Stage {
    /** 1..10 */
    n: number;
    id: StageId;
    vi: string;
    en: string;
    /** XP each person gives to complete it. */
    perPerson: number;
    /** Content is out: ships may enter and complete it. */
    released: boolean;
    /** Expected release (YYYY-MM-DD, Vietnam), shown while a ship waits; null when released. */
    expected: string | null;
}

const RAW: [StageId, string, string, number][] = [
    ['earth', 'Trái Đất', 'Earth', 1500],
    ['moon', 'Mặt Trăng', 'Moon', 600],
    ['mars', 'Sao Hỏa', 'Mars', 1200],
    ['venus', 'Sao Kim', 'Venus', 1200],
    ['mercury', 'Sao Thủy', 'Mercury', 800],
    ['jupiter', 'Sao Mộc', 'Jupiter', 1500],
    ['saturn', 'Sao Thổ', 'Saturn', 1500],
    ['uranus', 'Sao Thiên Vương', 'Uranus', 1200],
    ['neptune', 'Sao Hải Vương', 'Neptune', 1200],
    ['sun', 'Mặt Trời', 'Sun', 1500],
];

/** Stages whose content is out. Launch: Earth and the Moon (mục 12); one more every 4–6 weeks. */
export const RELEASED_UP_TO = 2;
/** Expected dates for the stages after RELEASED_UP_TO, in order. Change with each release. */
const EXPECTED: Partial<Record<StageId, string>> = { mars: '2027-03-01' };

export const STAGES: readonly Stage[] = RAW.map(([id, vi, en, perPerson], i) => ({
    n: i + 1,
    id,
    vi,
    en,
    perPerson,
    released: i + 1 <= RELEASED_UP_TO,
    expected: i + 1 <= RELEASED_UP_TO ? null : (EXPECTED[id] ?? null),
}));

export const STAGE_COUNT = STAGES.length;
export const SEASON_ONE_PER_PERSON = STAGES.reduce((s, x) => s + x.perPerson, 0); // 12 200

export function stageOf(n: number): Stage {
    const s = STAGES[n - 1];
    if (!s) throw new RangeError(`stage ${n}`);
    return s;
}

export type ShipKind = 'GROUP' | 'PLAYER';
export const MIN_GROUP_COUNT = 2;
export const MAX_GROUP_COUNT = 6;

/** Members a target counts: a group 2..6 (a group of one still counts two), a player alone 1. */
export function countedMembers(kind: ShipKind, members: number): number {
    if (kind === 'PLAYER') return 1;
    return Math.min(MAX_GROUP_COUNT, Math.max(MIN_GROUP_COUNT, Math.floor(members)));
}

export function stageTarget(n: number, kind: ShipKind, members: number): number {
    return stageOf(n).perPerson * countedMembers(kind, members);
}

/** A stage row as stored ("JourneyStage"). */
export interface StageRow {
    stage: number;
    xpAtStart: number;
    startedAt: Date;
    completedAt: Date | null;
    target: number | null;
    memberCount: number | null;
}

export interface JourneyView {
    kind: ShipKind;
    /** Journey XP of the ship now. */
    xp: number;
    /** Stages completed, 0..10. */
    done: number;
    /** The stage the ship is on (1..10), or null when the season is complete. */
    current: number | null;
    /** XP towards the current stage and its live target. */
    have: number;
    target: number;
    /** 0..100, floored; 100 only once completed. */
    percent: number;
    /** The current stage is not released yet: the ship waits, XP keeps adding up. */
    waiting: boolean;
    stamps: { stage: number; completedAt: Date; target: number; memberCount: number }[];
}

/**
 * What a ship looks like from its rows and XP, before any write. `rows` may be empty
 * (a ship that has never been opened): stage 1 then starts at XP 0.
 */
export function viewJourney(kind: ShipKind, xp: number, members: number, rows: readonly StageRow[]): JourneyView {
    const sorted = [...rows].sort((a, b) => a.stage - b.stage);
    const stamps = sorted
        .filter((r) => r.completedAt && r.target !== null && r.memberCount !== null)
        .map((r) => ({ stage: r.stage, completedAt: r.completedAt as Date, target: r.target as number, memberCount: r.memberCount as number }));
    const done = stamps.length;
    if (done >= STAGE_COUNT) {
        return { kind, xp, done, current: null, have: 0, target: 0, percent: 100, waiting: false, stamps };
    }
    const current = done + 1;
    const open = sorted.find((r) => r.stage === current && !r.completedAt);
    const start = open ? open.xpAtStart : done > 0 ? lastEndXp(sorted, done) : 0;
    const target = stageTarget(current, kind, members);
    const have = Math.max(0, xp - start);
    const percent = Math.min(99, Math.floor((have * 100) / target));
    return { kind, xp, done, current, have, target, percent, waiting: !stageOf(current).released, stamps };
}

/** XP at which stage `n` was completed: its start plus the target it was completed with. */
function lastEndXp(sorted: readonly StageRow[], n: number): number {
    const r = sorted.find((x) => x.stage === n);
    return r && r.target !== null ? r.xpAtStart + r.target : 0;
}

export type Step =
    | { kind: 'open'; stage: number; xpAtStart: number }
    | { kind: 'complete'; stage: number; target: number; memberCount: number };

/**
 * The writes that bring a ship's rows up to date, in order. A ship that earned a lot while
 * the next stage was unreleased may finish several stages at once when they open. Stages
 * that are not released never open or complete.
 */
export function plan(kind: ShipKind, xp: number, members: number, rows: readonly StageRow[]): Step[] {
    const steps: Step[] = [];
    const sorted = [...rows].sort((a, b) => a.stage - b.stage);
    let done = sorted.filter((r) => r.completedAt).length;
    const openRow = sorted.find((r) => !r.completedAt);
    let opened = Boolean(openRow);
    let start = openRow ? openRow.xpAtStart : done > 0 ? lastEndXp(sorted, done) : 0;
    while (done < STAGE_COUNT) {
        const next = done + 1;
        if (!stageOf(next).released) break;
        if (!opened) {
            steps.push({ kind: 'open', stage: next, xpAtStart: start });
            opened = true;
        }
        const target = stageTarget(next, kind, members);
        if (xp - start < target) break;
        steps.push({ kind: 'complete', stage: next, target, memberCount: countedMembers(kind, members) });
        done = next;
        start += target;
        opened = false;
    }
    return steps;
}
