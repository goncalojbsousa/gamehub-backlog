/**
 * H4 · H5 · The bodies of the journey as the pictures need them (docs/nghiep-vu/23-hanh-trinh-he-mat-troi.md, mục 9a).
 * Pure maths, no DOM, no three.js: the 2D page, the 3D scenes and the tests share it.
 *
 * Positions come from `src/lib/journey/ephemeris.ts` (NASA JPL). This file adds only what the
 * pictures need on top: where each spin axis points and how fast it turns.
 *
 * Spin axes: north poles (right ascension, declination, J2000 equator) and the sign of the
 * rotation rate from the IAU Working Group on Cartographic Coordinates and Rotational Elements
 * (reports 2009 and 2015, Archinal et al. 2011 and 2018), with the main periodic term for the
 * Moon and Neptune, turned into the ecliptic J2000 frame of the ephemeris.
 * The spin vector is the pole when the body turns forwards and the opposite pole when it turns
 * backwards (Venus, Uranus): its angle to the orbit's normal is then the axial tilt of
 * `FACTS` (tests/player/j2-solar.test.ts checks every planet against it).
 */

import { FACTS, PLANETS, planetPosition, moonFromEarth, screenRadius, distance, type DistanceMode, type PlanetId, type Vec3 } from '@/src/lib/journey/ephemeris';
import { STAGES, type StageId } from '@/src/lib/journey/stages';
import type { TranslationKey } from '@/src/constants/translations';

export type BodyId = StageId; // earth, moon, mars, venus, mercury, jupiter, saturn, uranus, neptune, sun

const RAD = Math.PI / 180;
/** Obliquity of the ecliptic at J2000 (IAU 2006), degrees. */
export const OBLIQUITY_J2000 = 23.439279;

interface BodyLook {
    /** Pole RA, Dec (deg, J2000 equator, IAU 2015). */
    poleRa: number;
    poleDec: number;
    /** Sidereal rotation period in hours; negative = turns backwards (retrograde). */
    rotationHours: number;
    /** Dot colour on the 2D map. */
    color: string;
    /** Saturn's main rings, inner and outer radius in planet radii (C ring to A ring). */
    rings?: [number, number];
}

export const LOOKS: Record<BodyId, BodyLook> = {
    sun: { poleRa: 286.13, poleDec: 63.87, rotationHours: 609.12, color: '#fbbf24' },
    mercury: { poleRa: 281.0103, poleDec: 61.4155, rotationHours: 1407.6, color: '#a8a29e' },
    venus: { poleRa: 272.76, poleDec: 67.16, rotationHours: -5832.6, color: '#fde68a' },
    earth: { poleRa: 0, poleDec: 90, rotationHours: 23.9345, color: '#60a5fa' },
    moon: { poleRa: 269.9949, poleDec: 66.5392, rotationHours: 655.72, color: '#d6d3d1' },
    mars: { poleRa: 317.68143, poleDec: 52.8865, rotationHours: 24.6229, color: '#f97316' },
    jupiter: { poleRa: 268.056595, poleDec: 64.495303, rotationHours: 9.925, color: '#fdba74' },
    saturn: { poleRa: 40.589, poleDec: 83.537, rotationHours: 10.656, color: '#fcd34d', rings: [1.239, 2.27] },
    uranus: { poleRa: 257.311, poleDec: -15.175, rotationHours: -17.24, color: '#67e8f9' },
    neptune: { poleRa: 299.36, poleDec: 43.46, rotationHours: 16.11, color: '#818cf8' },
};

export const unit = (v: Vec3): Vec3 => {
    const d = distance(v) || 1;
    return { x: v.x / d, y: v.y / d, z: v.z / d };
};
export const dot = (a: Vec3, b: Vec3) => a.x * b.x + a.y * b.y + a.z * b.z;
export const cross = (a: Vec3, b: Vec3): Vec3 => ({ x: a.y * b.z - a.z * b.y, y: a.z * b.x - a.x * b.z, z: a.x * b.y - a.y * b.x });
export const angleDeg = (a: Vec3, b: Vec3) => Math.acos(Math.max(-1, Math.min(1, dot(unit(a), unit(b))))) / RAD;

/** A direction given by right ascension and declination (J2000 equator), in the ecliptic J2000 frame. */
export function equatorialToEcliptic(raDeg: number, decDeg: number): Vec3 {
    const ra = raDeg * RAD, dec = decDeg * RAD, e = OBLIQUITY_J2000 * RAD;
    const x = Math.cos(dec) * Math.cos(ra);
    const y = Math.cos(dec) * Math.sin(ra);
    const z = Math.sin(dec);
    return { x, y: y * Math.cos(e) + z * Math.sin(e), z: -y * Math.sin(e) + z * Math.cos(e) };
}

/** Pole RA, Dec at a date: the Moon's pole circles with its node (18.6 years), Neptune's slowly. */
function poleAt(id: BodyId, at: Date): [number, number] {
    const l = LOOKS[id];
    const d = at.getTime() / 86_400_000 + 2440587.5 - 2451545.0;
    if (id === 'moon') {
        const e1 = (125.045 - 0.0529921 * d) * RAD;
        return [l.poleRa - 3.8787 * Math.sin(e1), l.poleDec + 1.5419 * Math.cos(e1)];
    }
    if (id === 'neptune') {
        const n = (357.85 + 52.316 * (d / 36525)) * RAD;
        return [l.poleRa + 0.7 * Math.sin(n), l.poleDec - 0.51 * Math.cos(n)];
    }
    return [l.poleRa, l.poleDec];
}

/** Unit spin vector of a body in the ecliptic frame (right-hand rule: the way it turns). */
export function spinAxis(id: BodyId, at: Date = new Date()): Vec3 {
    const l = LOOKS[id];
    const p = equatorialToEcliptic(...poleAt(id, at));
    return l.rotationHours < 0 ? { x: -p.x, y: -p.y, z: -p.z } : p;
}

/** Normal of a planet's orbit (the way it goes round), from two positions a quarter orbit apart. */
export function orbitNormal(id: PlanetId, at: Date): Vec3 {
    const days = FACTS[id].orbitDays ?? 365;
    const a = planetPosition(id, at);
    const b = planetPosition(id, new Date(at.getTime() + (days / 4) * 86_400_000));
    return unit(cross(a, b));
}

/** Heliocentric ecliptic position (AU) of any body; the Sun is the origin. */
export function bodyPosition(id: BodyId, at: Date): Vec3 {
    if (id === 'sun') return { x: 0, y: 0, z: 0 };
    if (id === 'moon') {
        const e = planetPosition('earth', at);
        const m = moonFromEarth(at);
        return { x: e.x + m.x, y: e.y + m.y, z: e.z + m.z };
    }
    return planetPosition(id, at);
}

/** Bodies from the Sun outwards, the order of the coordinate table. */
export const BY_DISTANCE: readonly BodyId[] = ['sun', 'mercury', 'venus', 'earth', 'moon', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune'];

export const stageNumber = (id: BodyId) => STAGES.find((s) => s.id === id)!.n;
export const isBodyId = (v: string): v is BodyId => STAGES.some((s) => s.id === v);
/** The body's name in the reader's language (`j3.stage.<id>`, all 12 catalogues). */
export const bodyName = (id: BodyId, t: (key: TranslationKey) => string) => t(`j3.stage.${id}` as TranslationKey);

export type BodyState = 'home' | 'collected' | 'current' | 'waiting' | 'locked';

/**
 * What the ship has of a body. The Earth is the ship's home from the first day (mục 4a);
 * any other body is collected once its stage is completed. The stage the ship is on is
 * the current challenge, or "waiting" when its content is not released yet (mục 12).
 */
export function bodyState(id: BodyId, ship: { current: number | null; waiting?: boolean; stamps: readonly { stage: number }[] } | null): BodyState {
    const n = stageNumber(id);
    if (ship?.stamps.some((s) => s.stage === n)) return 'collected';
    if (id === 'earth') return 'home';
    if (ship && ship.current === n) return ship.waiting ? 'waiting' : 'current';
    return 'locked';
}

/** The ship has it (drawn bright). */
export const isOwned = (s: BodyState) => s === 'home' || s === 'collected';

/** A body can be reviewed (H4) when the ship has it: home or collected. */
export const canReview = (s: BodyState) => s === 'home' || s === 'collected';

/**
 * Where a heliocentric position lands on a picture whose outermost orbit (31 AU) is at `edge`.
 * The radius follows the distance mode of the ephemeris; the direction is kept exactly, so
 * every orbit keeps its true inclination in 3D and its true direction seen from above.
 */
export function scaled(p: Vec3, mode: DistanceMode, edge: number): Vec3 {
    const d = distance(p);
    if (d === 0) return { x: 0, y: 0, z: 0 };
    const r = screenRadius(d, mode, edge);
    return { x: (p.x / d) * r, y: (p.y / d) * r, z: (p.z / d) * r };
}

/** Marks drawn along the axes, in AU (the Earth at 1, Jupiter near 5, Saturn near 10, Neptune near 30). */
export const AXIS_MARKS_AU = [1, 5, 10, 20, 30] as const;

/**
 * Where each AU mark sits along an axis on a picture whose edge is `edge`. "True": evenly spaced,
 * 1 AU is the same length everywhere. "Easy": the same squeeze as the planets, so the marks crowd
 * towards the edge; the direction and the sign of X, Y and Z do not change. A mark closer than
 * `minGap` to the one before keeps its tick but loses its number (`labelled: false`).
 */
export function axisMarks(mode: DistanceMode, edge: number, minGap: number): { au: number; r: number; labelled: boolean }[] {
    let last = 0; // the Sun sits at 0: a mark too close to it keeps no number either
    return AXIS_MARKS_AU.map((au) => {
        const r = screenRadius(au, mode, edge);
        const labelled = r - last >= minGap;
        if (labelled) last = r;
        return { au, r, labelled };
    });
}

/** One full orbit, `n` points, around `at` (half an orbit before, half after). */
export function orbitPath(id: PlanetId, at: Date, n = 160): Vec3[] {
    const days = FACTS[id].orbitDays ?? 365;
    const out: Vec3[] = [];
    for (let i = 0; i <= n; i++) {
        const t = at.getTime() + (i / n - 0.5) * days * 86_400_000;
        out.push(planetPosition(id, new Date(t)));
    }
    return out;
}

/**
 * The Moon on a picture: the true direction from the Earth, at a fixed distance in pixels,
 * because at any scale that shows the planets the true 384 400 km is far below a pixel.
 */
export function moonOffset(at: Date, px: number): Vec3 {
    return scaledVec(unit(moonFromEarth(at)), px);
}
const scaledVec = (v: Vec3, k: number): Vec3 => ({ x: v.x * k, y: v.y * k, z: v.z * k });

/** Drawn radius of a body on the pictures: grows with the real radius, but never to scale (said on the page). */
export function drawRadius(id: BodyId, base: number): number {
    if (id === 'sun') return base * 2.6;
    const km = FACTS[id].radiusKm;
    return base * (0.55 + 0.45 * Math.log10(km / 1000));
}

/**
 * Rotation angle (radians) of the body's prime meridian about its spin axis at a date.
 * The Earth is turned so that the meridian under the Sun matches the real time of day
 * (12:00 UTC puts the Sun over longitude 0); other bodies only need to turn the right way.
 */
export function spinPhase(id: BodyId, at: Date): number {
    const hours = at.getTime() / 3_600_000;
    return ((2 * Math.PI * hours) / Math.abs(LOOKS[id].rotationHours)) % (2 * Math.PI);
}

/** Longitude (deg, east positive) of the point under the Sun on the Earth at a date. */
export function earthSubsolarLongitude(at: Date): number {
    const utcHours = at.getUTCHours() + at.getUTCMinutes() / 60 + at.getUTCSeconds() / 3600;
    return ((-(utcHours - 12) * 15 + 540) % 360) - 180;
}

export { PLANETS };
export type { PlanetId, Vec3, DistanceMode };
