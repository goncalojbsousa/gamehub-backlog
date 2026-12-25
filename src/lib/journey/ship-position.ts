/**
 * A1 · Where a ship is (docs/nghiep-vu/23-hanh-trinh-he-mat-troi.md, mục 18, luật 1).
 *
 * Groups no longer get random X Y Z (the old "posX/Y/Z" columns are kept but never read). A ship
 * is where the real body of the stage it is on is, now: heliocentric ecliptic J2000, the Sun at
 * (0, 0, 0), in AU, from the same JPL code as the Solar System page (`bodyPosition`). A group on
 * stage 1 sits exactly where the Earth is. A ship that finished the season is at the Sun.
 */

import { bodyPosition } from '@/src/components/journey/solar/bodies';
import { stageBody } from '@/src/lib/astro/boost';
import type { Vec3 } from './ephemeris';
import type { StageId } from './stages';

export interface ShipPlace {
    /** Stage the ship is on (1..10), or null when the season is done. */
    stage: number | null;
    body: StageId;
    /** Heliocentric ecliptic J2000, AU, rounded to 0.001 AU. */
    au: Vec3;
    /** The instant the place is for (ISO). */
    at: string;
}

const r3 = (v: number) => Math.round(v * 1000) / 1000 + 0;

export function shipPlace(current: number | null, at: Date = new Date()): ShipPlace {
    const body = stageBody(current);
    const p = bodyPosition(body, at);
    return { stage: current, body, au: { x: r3(p.x), y: r3(p.y), z: r3(p.z) }, at: at.toISOString() };
}

/** Stage a ship is on from the number of stages it completed (0..10). */
export const stageFromDone = (done: number): number | null => (done >= 10 ? null : Math.max(0, Math.floor(done)) + 1);
