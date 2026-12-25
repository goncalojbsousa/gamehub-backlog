/**
 * A3 · "Thẳng hàng": how close to one line, seen from the Sun, a set of planets is
 * (docs/nghiep-vu/23-hanh-trinh-he-mat-troi.md, mục 18, luật 4).
 *
 * Planets are "in line" when their heliocentric ecliptic longitudes all fit in a wedge of at
 * most ALIGN_DEG degrees. No 3D match is asked for: orbits tilt a few degrees, so the planets are
 * never on one exact line in space. Positions come from the JPL elements of
 * `src/lib/journey/ephemeris.ts` (one algorithm for the whole site). Pure maths, no DOM, no network:
 * the server, the time slider in the browser and the tests share it.
 */

import { longitude, planetPosition, type PlanetId } from '@/src/lib/journey/ephemeris';

/**
 * The widest wedge that still counts as "in line": 15°.
 *
 * Why 15 and not 20: with 20° Mercury makes a "three planets in line" every few weeks and the
 * word loses its meaning; at 15° a line of four or more planets happens about once in two
 * years (17/02/2027: Sao Thủy, Trái Đất, Sao Hỏa, Sao Mộc in 7°), which is worth an appointment.
 * A 15° wedge is also what the eye reads as "one line" on the 2D map from the Sun's side.
 */
export const ALIGN_DEG = 15;
/** At least this many planets make a "diễu hành hành tinh". */
export const PARADE_MIN = 4;

const HOUR = 3_600_000;
const DAY = 24 * HOUR;

/** The smallest arc (degrees, 0..360) that holds every longitude: 360 minus the widest empty gap. */
export function arcSpread(longitudes: readonly number[]): number {
    if (longitudes.length < 2) return 0;
    const s = longitudes.map((l) => ((l % 360) + 360) % 360).sort((a, b) => a - b);
    let gap = 0;
    for (let i = 0; i < s.length; i++) {
        const next = i + 1 < s.length ? s[i + 1] : s[0] + 360;
        gap = Math.max(gap, next - s[i]);
    }
    return 360 - gap;
}

/** Heliocentric ecliptic longitude of a planet (degrees, J2000). */
export const helioLongitude = (id: PlanetId, at: Date): number => longitude(planetPosition(id, at));

/** Width of the wedge that holds `planets` at `at`, in degrees. */
export function spreadAt(planets: readonly PlanetId[], at: Date): number {
    return arcSpread(planets.map((p) => helioLongitude(p, at)));
}

export const inLine = (planets: readonly PlanetId[], at: Date, limit = ALIGN_DEG) => spreadAt(planets, at) <= limit;

/**
 * The moment between `from` and `to` when `planets` are closest to one line: a scan every
 * `stepHours`, then a golden-section search around the best step (to about a minute).
 */
export function bestAlignment(planets: readonly PlanetId[], from: Date, to: Date, stepHours = 6): { at: Date; spread: number } {
    const step = stepHours * HOUR;
    let best = from.getTime();
    let bestSpread = Infinity;
    for (let t = from.getTime(); t <= to.getTime(); t += step) {
        const s = spreadAt(planets, new Date(t));
        if (s < bestSpread) {
            bestSpread = s;
            best = t;
        }
    }
    const f = (t: number) => spreadAt(planets, new Date(t));
    let a = Math.max(from.getTime(), best - step);
    let b = Math.min(to.getTime(), best + step);
    const g = (Math.sqrt(5) - 1) / 2;
    let c = b - g * (b - a);
    let d = a + g * (b - a);
    while (b - a > 60_000) {
        if (f(c) < f(d)) b = d;
        else a = c;
        c = b - g * (b - a);
        d = a + g * (b - a);
    }
    const at = Math.round((a + b) / 2);
    return { at: new Date(at), spread: f(at) };
}

/** Tolerance of a guess in the "Tự tìm ngày thẳng hàng" challenge: ±1 day. */
export const GUESS_TOLERANCE_MS = DAY;

/** A guess is right when it is within the tolerance of the computed answer. */
export function guessIsRight(guess: Date, answer: Date, tolerance = GUESS_TOLERANCE_MS): boolean {
    return Math.abs(guess.getTime() - answer.getTime()) <= tolerance;
}
