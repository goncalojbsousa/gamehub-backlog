/**
 * Trạm 9KShip (docs/nghiep-vu/75-sua-tram-9kship.md): Chip's hangar, mended piece by piece by
 * the player's real progress.
 *
 * The station is a room that shows what the player has already earned, not a second system:
 * no points, levels or items of its own. A piece is mended when a number the app already has
 * reaches its mark, judged by the Garage's own rule (`unlockProgress`). Nothing is spent, so
 * XP, level and rank never go down; nothing is random; a mended piece never breaks again
 * (only numbers that never fall are used, and no day streak).
 *
 * Pure: no React, no database. Worked out again on every read, like the data badges.
 */

import { ITEMS, type Unlock } from '../chip-items/catalog';
import { unlockProgress, type ItemFacts } from '../chip-items/unlock';
import { LEVEL_FLOORS } from '../gamification/rules';
import { KIT_ASKS } from './asks';
import { stageTarget } from '../journey/stages';

/** The marks a piece may use: only numbers that never go down, and no streak. */
export type StationMark = Extract<Unlock, { kind: 'level' | 'stagePercent' | 'stageDone' | 'games' | 'bests' }>;

export const PIECE_IDS = ['lights', 'radio', 'microscope', 'telescope', 'workbench', 'window', 'orrery', 'records', 'star-map', 'car-bay'] as const;
export type PieceId = (typeof PIECE_IDS)[number];

export interface PieceDef {
    id: PieceId;
    mark: StationMark;
    /** A second way in: the small telescope of the starter kit mends the telescope (§8). */
    also?: Extract<Unlock, { kind: 'asks' }>;
    /** The Game9K page behind the piece. The telescope's is the next sky event when there is one. */
    href: string;
    /**
     * `real`: the thing itself opens at this mark, by the Garage's or the Journey's own rule.
     * `shortcut`: the page was open to everyone before and still is; the piece only adds a door here.
     */
    opens: 'real' | 'shortcut';
    /** Where the piece stands in the room: x, y, width, height in the 800 × 600 drawing. */
    box: readonly [number, number, number, number];
}

export const ROOM = { w: 800, h: 600 } as const;

/** Order on the page. Ten is the most the room holds. Every mark can be reached with the stages released today (RELEASED_UP_TO = 2). */
export const PIECES: readonly PieceDef[] = [
    { id: 'lights', mark: { kind: 'games', count: 1 }, href: '/daily', opens: 'shortcut', box: [60, 0, 130, 130] },
    { id: 'radio', mark: { kind: 'level', level: 2 }, href: '/friends', opens: 'shortcut', box: [40, 160, 140, 120] },
    // The two ends of the scale: a drop of water, and the whole Solar System.
    { id: 'microscope', mark: { kind: 'games', count: 3 }, href: '/play/g9k-pond-drop', opens: 'shortcut', box: [508, 312, 104, 128] },
    { id: 'telescope', mark: { kind: 'games', count: 5 }, also: { kind: 'asks', count: KIT_ASKS }, href: '/events', opens: 'shortcut', box: [612, 210, 170, 220] },
    { id: 'workbench', mark: { kind: 'stagePercent', stage: 1, percent: 25 }, href: '/chip/garage', opens: 'real', box: [20, 300, 230, 150] },
    { id: 'window', mark: { kind: 'level', level: 3 }, href: '/journey/sky', opens: 'shortcut', box: [230, 26, 340, 190] },
    { id: 'orrery', mark: { kind: 'stagePercent', stage: 1, percent: 50 }, href: '/journey/system', opens: 'shortcut', box: [24, 456, 180, 134] },
    { id: 'records', mark: { kind: 'bests', count: 5 }, href: '/me/skills', opens: 'shortcut', box: [606, 40, 160, 140] },
    { id: 'star-map', mark: { kind: 'stageDone', stage: 1 }, href: '/journey', opens: 'real', box: [582, 446, 200, 144] },
    { id: 'car-bay', mark: { kind: 'stageDone', stage: 2 }, href: '/chip/garage', opens: 'real', box: [376, 446, 180, 146] },
];

/** What the marks are judged on: the Garage's facts, plus the two XP numbers "how much is left" needs. */
export interface StationFacts extends ItemFacts {
    totalXp: number;
    /** Journey XP into the current stage of the player's own ship. */
    stageXp: number;
}

export function isMended(p: PieceDef, f: ItemFacts): boolean {
    return unlockProgress(p.mark, f).done || Boolean(p.also && unlockProgress(p.also, f).done);
}

export function mendedIds(f: ItemFacts): PieceId[] {
    return PIECES.filter((p) => isMended(p, f)).map((p) => p.id);
}

/** What is still missing, in the unit the player earns it in. */
export type LeftUnit = 'games' | 'xp' | 'journeyXp' | 'bests';

export function leftOf(p: PieceDef, f: StationFacts): { n: number; unit: LeftUnit } {
    if (isMended(p, f)) return { n: 0, unit: 'xp' };
    const m = p.mark;
    switch (m.kind) {
        case 'games':
            return { n: m.count - f.gamesPlayed, unit: 'games' };
        case 'bests':
            return { n: m.count - f.personalBests, unit: 'bests' };
        case 'level':
            return { n: Math.max(1, LEVEL_FLOORS[m.level - 1] - f.totalXp), unit: 'xp' };
        case 'stagePercent':
            return { n: Math.max(1, Math.ceil((stageTarget(m.stage, 'PLAYER', 1) * m.percent) / 100) - f.stageXp), unit: 'journeyXp' };
        case 'stageDone': {
            let n = -f.stageXp;
            for (let s = f.stagesDone + 1; s <= m.stage; s++) n += stageTarget(s, 'PLAYER', 1);
            return { n: Math.max(1, n), unit: 'journeyXp' };
        }
    }
}

/** 0..1, for the bar. XP marks count XP, so the bar moves with every round and not once a level. */
export function shareOf(p: PieceDef, f: StationFacts): number {
    if (isMended(p, f)) return 1;
    const left = leftOf(p, f).n;
    const m = p.mark;
    let need: number;
    if (m.kind === 'games' || m.kind === 'bests') need = m.count;
    else if (m.kind === 'level') need = LEVEL_FLOORS[m.level - 1];
    else if (m.kind === 'stagePercent') need = (stageTarget(m.stage, 'PLAYER', 1) * m.percent) / 100;
    else {
        need = 0;
        for (let s = 1; s <= m.stage; s++) need += stageTarget(s, 'PLAYER', 1);
    }
    return Math.max(0, Math.min(0.99, 1 - left / need));
}

/**
 * The piece the card shows: the one the player pinned while it is not mended, else the closest to
 * done; equal ones in page order. null when the station is finished. A pin only changes this.
 */
export function nextPiece(f: StationFacts, pinned: PieceId | null = null): PieceDef | null {
    const wanted = PIECES.find((p) => p.id === pinned);
    if (wanted && !isMended(wanted, f)) return wanted;
    let best: PieceDef | null = null;
    let top = -1;
    for (const p of PIECES) {
        if (isMended(p, f)) continue;
        const s = shareOf(p, f);
        if (s > top) {
            best = p;
            top = s;
        }
    }
    return best;
}

/** Garage items earned at exactly this mark, read from the catalogue so the two never disagree. */
export function garageItemsAt(mark: Unlock): string[] {
    const key = JSON.stringify(mark);
    return ITEMS.filter((i) => JSON.stringify(i.unlock) === key).map((i) => i.id);
}

/**
 * Device key (IndexedDB `meta`) of the pieces this device has already shown as mended: marks the
 * new ones, and keeps the room as it was when the numbers cannot be read. Never sent anywhere.
 */
export const stationKey = (playerId: string) => `chipStation:${playerId}`;

/** The stored list made safe: known ids only, in page order. */
export function cleanSeen(raw: unknown): PieceId[] {
    const has = new Set(Array.isArray(raw) ? raw : []);
    return PIECE_IDS.filter((id) => has.has(id));
}

/** What opened on the way from one level to another (the level-up screen, §9): the station's pieces and the Garage's items. */
export function openedByLevels(from: number, to: number): { pieces: PieceId[]; items: string[] } {
    const pieces: PieceId[] = [];
    const items: string[] = [];
    for (let level = from + 1; level <= to; level++) {
        for (const p of PIECES) if (p.mark.kind === 'level' && p.mark.level === level) pieces.push(p.id);
        items.push(...garageItemsAt({ kind: 'level', level }));
    }
    return { pieces, items };
}

/** The Garage items inside the starter kit (§8); the fourth thing is the telescope above. */
export const KIT_ITEMS: readonly string[] = garageItemsAt({ kind: 'asks', count: KIT_ASKS });

/** Device key of the piece the player pinned to the card. */
export const pinKey = (playerId: string) => `chipPin:${playerId}`;
