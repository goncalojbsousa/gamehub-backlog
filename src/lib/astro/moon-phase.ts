/**
 * Tuần lễ Ba Vật Thể · the Moon's quarters, worked out from the same short lunar series as the
 * Solar System pages (src/lib/journey/ephemeris.ts, moonFromEarth: mean elements plus the equation
 * of the centre, about 1–2° in longitude). The Moon gains about 12,2° a day on the Sun, so a
 * quarter found this way can be a few hours off: the page says "±6 giờ" (checked in
 * tests/player/three-body-week.test.ts against the new moon of 07/01/2027, published 20:24 UTC).
 *
 * A quarter is a real three-body picture anyone can see: the Sun, the Earth and the Moon in a
 * straight line (new, full) or at a right angle (first, last quarter).
 */

import { moonFromEarth, planetPosition } from '@/src/lib/journey/ephemeris';

export type Quarter = 'new' | 'first' | 'full' | 'last';
const TARGET: Record<Quarter, number> = { new: 0, first: 90, full: 180, last: 270 };
export const QUARTER_ERROR_H = 6;

const lon = (x: number, y: number) => ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;

/** Elongation of the Moon east of the Sun, seen from the Earth, degrees in [0, 360). */
export function elongation(at: Date): number {
    const e = planetPosition('earth', at);
    const m = moonFromEarth(at);
    return (lon(m.x, m.y) - lon(-e.x, -e.y) + 360) % 360;
}

const wrap = (d: number) => ((d + 540) % 360) - 180;

/** Every quarter between two dates, oldest first (found hourly, then halved to the minute). */
export function quartersBetween(from: Date, to: Date): { quarter: Quarter; at: Date }[] {
    const out: { quarter: Quarter; at: Date }[] = [];
    const H = 3_600_000;
    for (let t = from.getTime(); t < to.getTime(); t += H) {
        for (const q of Object.keys(TARGET) as Quarter[]) {
            const f = (x: number) => wrap(elongation(new Date(x)) - TARGET[q]);
            const a = f(t), b = f(t + H);
            if (a < 0 && b >= 0) {
                let lo = t, hi = t + H;
                while (hi - lo > 30_000) {
                    const mid = (lo + hi) / 2;
                    if (f(mid) < 0) lo = mid;
                    else hi = mid;
                }
                const at = new Date(Math.round((lo + hi) / 2 / 60_000) * 60_000);
                if (at.getTime() >= from.getTime() && at.getTime() < to.getTime()) out.push({ quarter: q, at });
            }
        }
    }
    return out;
}
