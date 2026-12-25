/**
 * A4 · "Hành tinh của bạn vào cuộc" (docs/nghiep-vu/23-hanh-trinh-he-mat-troi.md, mục 18, luật 3).
 *
 * On the Vietnam day of a big event (planets in line, an opposition, an eclipse), a group whose
 * ship is on the stage of a body in the event gets its group XP of that day doubled. The usual
 * rule stays as it is: each member gives at most 60 XP a day (src/lib/planet/progress.ts); the
 * factor multiplies what the day gave after that cap, so 60 XP becomes 120. Nothing is drawn by
 * lot and nothing is paid: the day and the bodies are known weeks before.
 */

import { STAGES, type StageId } from '@/src/lib/journey/stages';
import { vnDayOf, type AstroEvent } from './events';

export const BOOST_FACTOR = 2;

/** The body of the stage a ship is on; a ship that finished the season stays with the Sun. */
export function stageBody(current: number | null): StageId {
    if (current === null) return 'sun';
    return (STAGES[current - 1] ?? STAGES[STAGES.length - 1]).id;
}

/** The big event that puts `body` in play on Vietnam day `day`, or null. */
export function boostEvent(body: StageId, day: string, events: readonly AstroEvent[]): AstroEvent | null {
    return events.find((e) => e.big && vnDayOf(e.at) === day && e.bodies.includes(body)) ?? null;
}

/** The factor of group XP on a Vietnam day for a group on `body`: 2 on its event day, else 1. */
export function boostFactor(body: StageId, day: string, events: readonly AstroEvent[]): number {
    return boostEvent(body, day, events) ? BOOST_FACTOR : 1;
}
