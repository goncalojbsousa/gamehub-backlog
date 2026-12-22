/**
 * "Chip nhờ" (docs/nghiep-vu/75-sua-tram-9kship.md §7): the goals a player already has, told by
 * Chip. No goal is made here: a card is either today's challenge (src/lib/daily) or the next mark
 * of the player's own Journey stage (src/lib/journey). Nothing to accept, no deadline, no loss.
 *
 * How many are done is counted again from the server's own numbers on every read (days with the
 * challenge done + Journey marks reached), so it only ever goes up. Pure, no React, no database.
 */

/** Things done for Chip that open the starter kit (§8). Any of them, on any days. */
export const KIT_ASKS = 3;

/** The Journey marks: stage 1 at 25, 50, 75 and 100 % (the steps the ship is built in), then each stage finished. */
export function journeyMarks(stagesDone: number, stagePercent: number): number {
    if (stagesDone <= 0) return Math.min(3, Math.max(0, Math.floor(stagePercent / 25)));
    return 3 + stagesDone;
}

export function asksDone(challengeDays: number, stagesDone: number, stagePercent: number): number {
    return Math.max(0, challengeDays) + journeyMarks(stagesDone, stagePercent);
}

/** Which "why" a Journey card says: what the mark builds on the ship and mends in the station. */
export type TripStep = 'frame' | 'hull' | 'engines' | 'nose' | 'car' | 'later';

export interface TripAsk {
    step: TripStep;
    /** Journey XP into the stage, and the XP the mark is at. */
    have: number;
    need: number;
    left: number;
}

/** The next mark of the player's own ship; null while a stage waits to open or the trip is complete. */
export function tripAsk(j: { done: number; current: number | null; have: number; target: number; waiting: boolean } | null): TripAsk | null {
    if (!j || j.current === null || j.waiting || j.target <= 0) return null;
    let need = j.target;
    let step: TripStep = j.done === 1 ? 'car' : 'later';
    if (j.done === 0) {
        const steps: TripStep[] = ['frame', 'hull', 'engines', 'nose'];
        const at = Math.min(3, Math.floor((j.have * 4) / j.target));
        need = Math.ceil((j.target * (at + 1)) / 4);
        step = steps[at];
    }
    return { step, have: j.have, need, left: Math.max(1, need - j.have) };
}
