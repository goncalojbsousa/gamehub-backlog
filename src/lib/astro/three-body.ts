/**
 * Tuần lễ Ba Vật Thể · Phòng thí nghiệm (docs/nghiep-vu/27-tuan-le-ba-vat-the.md).
 *
 * Newton's gravity for three bodies, integrated on the device: no network, no random number.
 * Pure maths (no DOM), so the lab page, the server (which works the outcome out again itself)
 * and the share card's picture all run the very same code and get the very same numbers.
 *
 * Integrator: velocity Verlet (leapfrog, kick–drift–kick), second order and symplectic, with an
 * adaptive step: each step is a small fraction of the shortest "free-fall time" between two bodies,
 * so close passes are taken in small steps and quiet stretches in large ones. Energy is checked by
 * tests/player/three-body-week.test.ts on the figure-eight orbit.
 *
 * Three presets:
 *  - "sun-earth-moon": the Sun, the Earth and the Moon where they really are today (positions of
 *    src/lib/journey/ephemeris.ts, NASA JPL elements; velocities from the same model a few hours
 *    apart), in AU, days and solar masses.
 *  - "alpha-centauri": the nearest star system, a real triple: Alpha Centauri A and B and Proxima.
 *    Public values, simplified (see ALPHA_CEN and the business doc): in one plane, Proxima at the
 *    far point of its orbit, A and B starting when they are furthest apart.
 *  - "figure-eight": three equal masses chasing each other on one figure eight (Moore 1993,
 *    proved by Chenciner & Montgomery 2000), initial values of Simó, G = m = 1.
 */

import { AU_KM, moonFromEarth, planetPosition, type Vec3 } from '@/src/lib/journey/ephemeris';

export type PresetId = 'sun-earth-moon' | 'alpha-centauri' | 'figure-eight' | 'cold-block';
export const PRESET_IDS: readonly PresetId[] = ['sun-earth-moon', 'alpha-centauri', 'figure-eight', 'cold-block'];

export type Outcome = 'stable' | 'escape' | 'collision' | 'stopped' | 'comet' | 'missed';
export const OUTCOMES: readonly Outcome[] = ['stable', 'escape', 'collision', 'stopped', 'comet', 'missed'];

export interface BodyInit {
    /** Mass in the preset's mass unit. */
    m: number;
    p: Vec3;
    v: Vec3;
}

export interface Preset {
    id: PresetId;
    /** Gravitational constant in the preset's units. */
    G: number;
    /** Unit names, for the page: length, time. */
    units: { length: 'au' | 'unit'; time: 'day' | 'year' | 'unit' };
    /** Body names (keys `tb.body.<key>`), colours, collision radii (length unit), drawn radius (px). */
    looks: readonly { key: string; color: string; radius: number; px: number }[];
    /** How long a run lasts, in the time unit. */
    duration: number;
    /** Largest step allowed, in the time unit. */
    dtMax: number;
    /** A body further than this from the other two (and unbound from them) has escaped. */
    escapeR: number;
    /** A body may be dragged at most this far from the centre of mass. */
    maxR: number;
    /** Mass sliders: from base × 10^lo to base × 10^hi. */
    massRange: [number, number];
    /** The close-up view: around this body, this many length units to the edge. */
    zoom: { around: number; radius: number } | null;
    /**
     * A goal instead of "does it hold" (the Khối Lạnh challenge): body `mover` must pass within
     * `flyby` of body `helper`, then come within `reach` of body `target`. Masses are fixed.
     */
    goal?: { target: number; helper: number; mover: number; flyby: number; reach: number };
}

/** Gaussian gravitational constant k² (AU³ / (M☉ · day²)), IAU 1976. */
export const G_AU_DAY = 0.01720209895 ** 2;
/** In AU, Julian years and solar masses: k² × 365.25². */
export const G_AU_YEAR = G_AU_DAY * 365.25 * 365.25;

/** Masses in solar masses (IAU 2015 nominal values; Earth/Moon mass ratio 81.30). */
export const MASS = { sun: 1, earth: 3.003489e-6, moon: 3.694303e-8 } as const;
/** Radii in AU, for collisions. */
const R_AU = { sun: 695_700 / AU_KM, earth: 6_371 / AU_KM, moon: 1_737.4 / AU_KM };

/**
 * Alpha Centauri, public values:
 *  - A and B: masses 1.0788 and 0.9092 M☉, orbit a = 17.493″ at a parallax of 750.81 mas → 23.3 AU,
 *    e = 0.5208, period 79.91 years (Akeson et al. 2021, AJ 162:14).
 *  - Proxima: 0.1221 M☉; around A+B with a ≈ 8 700 AU, e ≈ 0.50, period ≈ 547 000 years
 *    (Kervella, Thévenin & Lovis 2017, A&A 598:L7).
 * Simplified: all three in one plane (the real orbits are tilted to each other); A and B start when
 * they are furthest apart (around 1995), not where they are today; Proxima starts at the far point
 * of its orbit, near where it is now (about 13 000 AU).
 */
export const ALPHA_CEN = { mA: 1.0788, mB: 0.9092, aAB: 23.3, eAB: 0.5208, mP: 0.1221, aP: 8700, eP: 0.5 } as const;

/** Figure eight (Simó 2002 values of Chenciner–Montgomery): period ≈ 6.3259 in G = m = 1 units. */
export const FIGURE_EIGHT_PERIOD = 6.32591398;

const DAY_MS = 86_400_000;
const add = (a: Vec3, b: Vec3): Vec3 => ({ x: a.x + b.x, y: a.y + b.y, z: a.z + b.z });
const sub = (a: Vec3, b: Vec3): Vec3 => ({ x: a.x - b.x, y: a.y - b.y, z: a.z - b.z });
const mul = (a: Vec3, k: number): Vec3 => ({ x: a.x * k, y: a.y * k, z: a.z * k });

/** Move to the centre-of-mass frame: total momentum zero, centre of mass at the origin. */
export function toBarycentric(bodies: readonly BodyInit[]): BodyInit[] {
    const M = bodies.reduce((s, b) => s + b.m, 0);
    let cp: Vec3 = { x: 0, y: 0, z: 0 };
    let cv: Vec3 = { x: 0, y: 0, z: 0 };
    for (const b of bodies) {
        cp = add(cp, mul(b.p, b.m / M));
        cv = add(cv, mul(b.v, b.m / M));
    }
    return bodies.map((b) => ({ m: b.m, p: sub(b.p, cp), v: sub(b.v, cv) }));
}

/**
 * The Sun, the Earth and the Moon at a date (AU, AU/day). The JPL "Earth" elements are those of
 * the Earth–Moon barycentre, so the Earth and the Moon are placed either side of it.
 */
export function sunEarthMoon(at: Date): BodyInit[] {
    const h = 0.25 * DAY_MS;
    const t = at.getTime();
    const bary = planetPosition('earth', at);
    const baryV = mul(sub(planetPosition('earth', new Date(t + h)), planetPosition('earth', new Date(t - h))), 1 / 0.5);
    const rel = moonFromEarth(at);
    const relV = mul(sub(moonFromEarth(new Date(t + h / 6)), moonFromEarth(new Date(t - h / 6))), 1 / (0.5 / 6));
    const mu = MASS.moon / (MASS.earth + MASS.moon);
    return toBarycentric([
        { m: MASS.sun, p: { x: 0, y: 0, z: 0 }, v: { x: 0, y: 0, z: 0 } },
        { m: MASS.earth, p: sub(bary, mul(rel, mu)), v: sub(baryV, mul(relV, mu)) },
        { m: MASS.moon, p: add(bary, mul(rel, 1 - mu)), v: add(baryV, mul(relV, 1 - mu)) },
    ]);
}

/** Two bodies on a Kepler orbit, started at the far point (apoapsis): relative position and speed. */
function apoapsis(G: number, M: number, a: number, e: number): { r: number; v: number } {
    const r = a * (1 + e);
    return { r, v: Math.sqrt((G * M * (1 - e)) / r) };
}

export function alphaCentauri(): BodyInit[] {
    const { mA, mB, aAB, eAB, mP, aP, eP } = ALPHA_CEN;
    const G = G_AU_YEAR;
    const ab = apoapsis(G, mA + mB, aAB, eAB);
    // A and B about their own centre of mass, along X.
    const A: BodyInit = { m: mA, p: { x: (-ab.r * mB) / (mA + mB), y: 0, z: 0 }, v: { x: 0, y: (-ab.v * mB) / (mA + mB), z: 0 } };
    const B: BodyInit = { m: mB, p: { x: (ab.r * mA) / (mA + mB), y: 0, z: 0 }, v: { x: 0, y: (ab.v * mA) / (mA + mB), z: 0 } };
    // Proxima about the pair, at its far point along Y.
    const px = apoapsis(G, mA + mB + mP, aP, eP);
    const P: BodyInit = { m: mP, p: { x: 0, y: px.r, z: 0 }, v: { x: -px.v, y: 0, z: 0 } };
    return toBarycentric([A, B, P]);
}

export function figureEight(): BodyInit[] {
    const x1 = { x: 0.97000436, y: -0.24308753, z: 0 };
    const v3 = { x: -0.93240737, y: -0.86473146, z: 0 };
    return [
        { m: 1, p: x1, v: mul(v3, -0.5) },
        { m: 1, p: mul(x1, -1), v: mul(v3, -0.5) },
        { m: 1, p: { x: 0, y: 0, z: 0 }, v: v3 },
    ];
}

// ── Lái Khối Lạnh về phía Mặt Trời (Bốn tín hiệu, chương 4) ─────────────────
//
// Khối Lạnh is FICTION (Game9K's story): a giant dirty snowball, massless here. The Sun and Jupiter
// are real: Jupiter where it is at the date (NASA JPL elements), 1/1047.35 of the Sun's mass (IAU).
// It starts 0.5 AU from Jupiter and flies towards it; the player sets the aim and the speed relative
// to Jupiter. Only a close pass bends the path enough (a gravity assist, as Voyager had from
// Jupiter): without Jupiter it would never come closer to the Sun than about 4.9 AU in any setting
// the sliders allow (tests/player/three-body-week.test.ts). Real science underneath: a comet's
// nucleus is a "dirty snowball" of ice and dust (Whipple 1950); near the Sun the ice sublimates and
// the tail always points away from the Sun.

export const JUPITER_MASS = 1 / 1047.348644;
const KM_S = 86_400 / AU_KM; // 1 km/s in AU/day
export const COLD_BLOCK = {
    /** Start: this far from Jupiter, in this direction (degrees from Jupiter's Sun-to-Jupiter line, anticlockwise). */
    startAu: 0.5,
    startDeg: 210,
    /** Sliders: aim (degrees off "straight at Jupiter") and speed relative to Jupiter (km/s). */
    aim: { min: -10, max: 10, step: 0.1, start: -4 },
    speed: { min: 4, max: 10, step: 0.1, start: 8 },
    /** Goal: pass within Jupiter's Hill radius (~0.35 AU), then come inside 1 AU of the Sun. */
    flybyAu: 0.35,
    reachAu: 1,
} as const;

export function coldBlockBodies(at: Date, aimDeg: number = COLD_BLOCK.aim.start, speedKmS: number = COLD_BLOCK.speed.start): BodyInit[] {
    const t = at.getTime();
    const h = 0.5 * DAY_MS;
    const jp = planetPosition('jupiter', at);
    const jv = sub(planetPosition('jupiter', new Date(t + h)), planetPosition('jupiter', new Date(t - h)));
    const th = Math.atan2(jp.y, jp.x) + (COLD_BLOCK.startDeg * Math.PI) / 180;
    const p = { x: jp.x + COLD_BLOCK.startAu * Math.cos(th), y: jp.y + COLD_BLOCK.startAu * Math.sin(th), z: jp.z };
    const back = th + Math.PI + (aimDeg * Math.PI) / 180;
    const u = speedKmS * KM_S;
    return [
        { m: 1, p: { x: 0, y: 0, z: 0 }, v: { x: 0, y: 0, z: 0 } },
        { m: JUPITER_MASS, p: jp, v: jv },
        { m: 0, p, v: { x: jv.x + u * Math.cos(back), y: jv.y + u * Math.sin(back), z: jv.z } },
    ];
}

export const PRESETS: Record<PresetId, Preset> = {
    'sun-earth-moon': {
        id: 'sun-earth-moon',
        G: G_AU_DAY,
        units: { length: 'au', time: 'day' },
        looks: [
            { key: 'sun', color: '#fbbf24', radius: R_AU.sun, px: 9 },
            { key: 'earth', color: '#60a5fa', radius: R_AU.earth, px: 5 },
            { key: 'moon', color: '#d6d3d1', radius: R_AU.moon, px: 3 },
        ],
        duration: 365.25,
        dtMax: 0.5,
        escapeR: 3,
        maxR: 2,
        massRange: [-1, 3],
        zoom: { around: 1, radius: 0.006 },
    },
    'alpha-centauri': {
        id: 'alpha-centauri',
        G: G_AU_YEAR,
        units: { length: 'au', time: 'year' },
        looks: [
            { key: 'alphaA', color: '#fde68a', radius: (1.2234 * 695_700) / AU_KM, px: 7 },
            { key: 'alphaB', color: '#fb923c', radius: (0.8632 * 695_700) / AU_KM, px: 6 },
            { key: 'proxima', color: '#f87171', radius: (0.1542 * 695_700) / AU_KM, px: 4 },
        ],
        duration: 400,
        dtMax: 200,
        escapeR: 60_000,
        maxR: 20_000,
        massRange: [-1, 1],
        zoom: { around: 0, radius: 40 },
    },
    'figure-eight': {
        id: 'figure-eight',
        G: 1,
        units: { length: 'unit', time: 'unit' },
        looks: [
            { key: 'one', color: '#f472b6', radius: 0.004, px: 6 },
            { key: 'two', color: '#34d399', radius: 0.004, px: 6 },
            { key: 'three', color: '#60a5fa', radius: 0.004, px: 6 },
        ],
        duration: FIGURE_EIGHT_PERIOD * 3,
        // Small steps: the eight is the page's showcase of a stable orbit (energy kept within 1e-5).
        dtMax: 0.003,
        escapeR: 20,
        maxR: 3,
        massRange: [-0.3, 0.3],
        zoom: null,
    },
    'cold-block': {
        id: 'cold-block',
        G: G_AU_DAY,
        units: { length: 'au', time: 'day' },
        looks: [
            { key: 'sun', color: '#fbbf24', radius: R_AU.sun, px: 9 },
            { key: 'jupiter', color: '#fdba74', radius: 69_911 / AU_KM, px: 6 },
            { key: 'coldBlock', color: '#e0f2fe', radius: 1e-9, px: 6 },
        ],
        duration: 4 * 365.25,
        dtMax: 20,
        escapeR: 60,
        maxR: 7,
        massRange: [0, 0],
        zoom: { around: 1, radius: 1 },
        goal: { target: 0, helper: 1, mover: 2, flyby: COLD_BLOCK.flybyAu, reach: COLD_BLOCK.reachAu },
    },
};

/** The starting bodies of a preset (Sun–Earth–Moon at `at`). */
export function presetBodies(id: PresetId, at: Date = new Date()): BodyInit[] {
    if (id === 'sun-earth-moon') return sunEarthMoon(at);
    if (id === 'alpha-centauri') return alphaCentauri();
    if (id === 'cold-block') return coldBlockBodies(at);
    return figureEight();
}

// ── The integrator ──────────────────────────────────────────────────────────

/** The state of a run, flat arrays for speed: x, y, z of body i at 3i, 3i+1, 3i+2. */
export interface Sim {
    G: number;
    m: Float64Array;
    x: Float64Array;
    v: Float64Array;
    a: Float64Array;
    t: number;
    steps: number;
    /** Goal presets: closest the mover came to the helper and to the target so far, and when the goal was met. */
    minHelper: number;
    minTarget: number;
    goalAt: number | null;
}

export function makeSim(G: number, bodies: readonly BodyInit[]): Sim {
    const n = bodies.length;
    const s: Sim = { G, m: new Float64Array(n), x: new Float64Array(3 * n), v: new Float64Array(3 * n), a: new Float64Array(3 * n), t: 0, steps: 0, minHelper: Infinity, minTarget: Infinity, goalAt: null };
    bodies.forEach((b, i) => {
        s.m[i] = b.m;
        s.x[3 * i] = b.p.x;
        s.x[3 * i + 1] = b.p.y;
        s.x[3 * i + 2] = b.p.z;
        s.v[3 * i] = b.v.x;
        s.v[3 * i + 1] = b.v.y;
        s.v[3 * i + 2] = b.v.z;
    });
    accelerations(s);
    return s;
}

/** Newton: a_i = Σ G m_j (x_j − x_i) / |x_j − x_i|³. */
export function accelerations(s: Sim): void {
    const { m, x, a, G } = s;
    const n = m.length;
    a.fill(0);
    for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++) {
            const dx = x[3 * j] - x[3 * i];
            const dy = x[3 * j + 1] - x[3 * i + 1];
            const dz = x[3 * j + 2] - x[3 * i + 2];
            const r2 = dx * dx + dy * dy + dz * dz;
            const inv = G / (r2 * Math.sqrt(r2));
            a[3 * i] += m[j] * dx * inv;
            a[3 * i + 1] += m[j] * dy * inv;
            a[3 * i + 2] += m[j] * dz * inv;
            a[3 * j] -= m[i] * dx * inv;
            a[3 * j + 1] -= m[i] * dy * inv;
            a[3 * j + 2] -= m[i] * dz * inv;
        }
    }
}

/** Kinetic plus potential energy. */
export function energy(s: Sim): number {
    const { m, x, v, G } = s;
    const n = m.length;
    let e = 0;
    for (let i = 0; i < n; i++) {
        e += 0.5 * m[i] * (v[3 * i] ** 2 + v[3 * i + 1] ** 2 + v[3 * i + 2] ** 2);
        for (let j = i + 1; j < n; j++) {
            const r = Math.hypot(x[3 * j] - x[3 * i], x[3 * j + 1] - x[3 * i + 1], x[3 * j + 2] - x[3 * i + 2]);
            e -= (G * m[i] * m[j]) / r;
        }
    }
    return e;
}

/** Step factor: a step is ETA × the shortest free-fall time between two bodies. */
export const ETA = 0.01;

/** The step to take now: the shortest free-fall time sqrt(r³ / G(mi + mj)) of any pair, times ETA. */
export function stepSize(s: Sim, dtMax: number, eta = ETA): number {
    const { m, x, G } = s;
    const n = m.length;
    let dt = dtMax;
    for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++) {
            const r2 = (x[3 * j] - x[3 * i]) ** 2 + (x[3 * j + 1] - x[3 * i + 1]) ** 2 + (x[3 * j + 2] - x[3 * i + 2]) ** 2;
            const tff = Math.sqrt((r2 * Math.sqrt(r2)) / (G * (m[i] + m[j])));
            if (eta * tff < dt) dt = eta * tff;
        }
    }
    return dt;
}

/** One kick–drift–kick step of length dt (accelerations of the current positions are in s.a). */
export function verletStep(s: Sim, dt: number): void {
    const { x, v, a } = s;
    const half = dt / 2;
    for (let k = 0; k < x.length; k++) {
        v[k] += a[k] * half;
        x[k] += v[k] * dt;
    }
    accelerations(s);
    for (let k = 0; k < x.length; k++) v[k] += a[k] * half;
    s.t += dt;
    s.steps += 1;
}

/** Positions of the bodies now, as vectors. */
export function positions(s: Sim): Vec3[] {
    return Array.from(s.m, (_, i) => ({ x: s.x[3 * i], y: s.x[3 * i + 1], z: s.x[3 * i + 2] }));
}

/** Collision: two bodies closer than the sum of their radii. Returns the pair or null. */
export function collided(s: Sim, radii: readonly number[]): [number, number] | null {
    const { x } = s;
    const n = s.m.length;
    for (let i = 0; i < n; i++) {
        for (let j = i + 1; j < n; j++) {
            const r = Math.hypot(x[3 * j] - x[3 * i], x[3 * j + 1] - x[3 * i + 1], x[3 * j + 2] - x[3 * i + 2]);
            if (r < radii[i] + radii[j]) return [i, j];
        }
    }
    return null;
}

/**
 * Escape: a body further than `escapeR` from the centre of mass of the other two and moving away
 * from them fast enough never to come back (positive energy of the body against the pair).
 */
export function escaped(s: Sim, escapeR: number): number | null {
    const { m, x, v, G } = s;
    const n = m.length;
    for (let i = 0; i < n; i++) {
        let M = 0;
        const c = [0, 0, 0];
        const cv = [0, 0, 0];
        for (let j = 0; j < n; j++) {
            if (j === i) continue;
            M += m[j];
            for (let k = 0; k < 3; k++) {
                c[k] += m[j] * x[3 * j + k];
                cv[k] += m[j] * v[3 * j + k];
            }
        }
        for (let k = 0; k < 3; k++) {
            c[k] /= M;
            cv[k] /= M;
        }
        const d = [x[3 * i] - c[0], x[3 * i + 1] - c[1], x[3 * i + 2] - c[2]];
        const r = Math.hypot(d[0], d[1], d[2]);
        if (r < escapeR) continue;
        const dv = [v[3 * i] - cv[0], v[3 * i + 1] - cv[1], v[3 * i + 2] - cv[2]];
        const away = d[0] * dv[0] + d[1] * dv[1] + d[2] * dv[2] > 0;
        const mu = (m[i] * M) / (m[i] + M);
        const e = 0.5 * mu * (dv[0] ** 2 + dv[1] ** 2 + dv[2] ** 2) - (G * m[i] * M) / r;
        if (away && e > 0) return i;
    }
    return null;
}

/** Most steps a whole run may take: keeps a phone (and the server) quick whatever was dragged where. */
export const MAX_STEPS = 400_000;

export interface Advance {
    outcome: Outcome | null;
    /** Body that escaped, or the two that met. */
    who: number[];
}

/**
 * Move a run forward to time `until` (never past the preset's duration), checking for collisions
 * and escapes after each step. `budget` caps the steps of this call (a frame on a phone).
 * Returns the outcome once the run is over, else null.
 */
const dist = (s: Sim, i: number, j: number) => Math.hypot(s.x[3 * j] - s.x[3 * i], s.x[3 * j + 1] - s.x[3 * i + 1], s.x[3 * j + 2] - s.x[3 * i + 2]);

/** Goal presets: the closest passes so far, and the moment the goal is met (flyby first, then the target). */
export function track(s: Sim, goal: NonNullable<Preset['goal']>): void {
    const h = dist(s, goal.mover, goal.helper);
    const t = dist(s, goal.mover, goal.target);
    if (h < s.minHelper) s.minHelper = h;
    if (t < s.minTarget) s.minTarget = t;
    if (s.goalAt === null && s.minHelper < goal.flyby && t < goal.reach) s.goalAt = s.t;
}

export function advance(s: Sim, preset: Preset, until: number, budget = Infinity): Advance {
    const radii = preset.looks.map((l) => l.radius);
    const end = Math.min(until, preset.duration);
    let used = 0;
    while (s.t < end - 1e-12) {
        if (s.steps >= MAX_STEPS) return { outcome: 'stopped', who: [] };
        if (used >= budget) return { outcome: null, who: [] };
        const dt = Math.min(stepSize(s, preset.dtMax), end - s.t);
        verletStep(s, dt);
        used += 1;
        if (preset.goal) track(s, preset.goal);
        const hit = collided(s, radii);
        if (hit) return { outcome: 'collision', who: hit };
        // Escape checks are cheap but not needed every step.
        if (s.steps % 16 === 0) {
            const gone = escaped(s, preset.escapeR);
            // Thrown out of the Solar System after the goal: the comet simply flies away (a good end).
            if (gone !== null) return s.goalAt !== null ? { outcome: 'comet', who: [gone] } : { outcome: 'escape', who: [gone] };
        }
    }
    if (s.t >= preset.duration - 1e-9) {
        const gone = escaped(s, preset.escapeR);
        if (preset.goal) return s.goalAt !== null ? { outcome: 'comet', who: [preset.goal.mover] } : gone !== null ? { outcome: 'escape', who: [gone] } : { outcome: 'missed', who: [] };
        return gone !== null ? { outcome: 'escape', who: [gone] } : { outcome: 'stable', who: [] };
    }
    return { outcome: null, who: [] };
}

export interface RunResult {
    outcome: Outcome;
    who: number[];
    /** Time reached, in the preset's time unit. */
    t: number;
    steps: number;
    /** Relative change of the total energy over the run (how well the numbers held). */
    energyDrift: number;
    /** Sampled positions: trail[k][i] = body i at sample k (evenly spaced in time). */
    trail: Vec3[][];
}

/** A whole run at once (the server and the share card): same steps as the page, same answer. */
export function runAll(preset: Preset, bodies: readonly BodyInit[], samples = 600): RunResult {
    const s = makeSim(preset.G, bodies);
    const e0 = energy(s);
    const trail: Vec3[][] = [positions(s)];
    let result: Advance = { outcome: null, who: [] };
    for (let k = 1; k <= samples && !result.outcome; k++) {
        result = advance(s, preset, (preset.duration * k) / samples);
        trail.push(positions(s));
    }
    const outcome = result.outcome ?? 'stable';
    const e1 = energy(s);
    return { outcome, who: result.who, t: s.t, steps: s.steps, energyDrift: e0 === 0 ? 0 : Math.abs((e1 - e0) / e0), trail };
}

// ── Checking what a page sends ──────────────────────────────────────────────

const finite = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n);

/**
 * Whether bodies sent by a page fit the preset: three bodies, masses within the sliders' range of
 * the preset's own masses, each body within `maxR` of the centre, speeds no faster than the
 * preset's own (×3). Returns the bodies cleaned, or null.
 */
export function checkBodies(id: PresetId, raw: unknown): BodyInit[] | null {
    if (!Array.isArray(raw) || raw.length !== 3) return null;
    const preset = PRESETS[id];
    if (id === 'cold-block') return checkColdBlock(raw);
    const base = presetBodies(id, new Date(Date.UTC(2027, 0, 14)));
    const vmax = Math.max(...base.map((b) => Math.hypot(b.v.x, b.v.y, b.v.z))) * 3;
    const out: BodyInit[] = [];
    for (let i = 0; i < 3; i++) {
        const b = raw[i] as { m?: unknown; p?: Partial<Vec3>; v?: Partial<Vec3> } | null;
        if (!b || !finite(b.m) || !b.p || !b.v) return null;
        const p = { x: b.p.x, y: b.p.y, z: b.p.z };
        const v = { x: b.v.x, y: b.v.y, z: b.v.z };
        if (![p.x, p.y, p.z, v.x, v.y, v.z].every(finite)) return null;
        const ratio = Math.log10(b.m / base[i].m);
        if (!(ratio >= preset.massRange[0] - 1e-6 && ratio <= preset.massRange[1] + 1e-6)) return null;
        if (Math.hypot(p.x!, p.y!, p.z!) > preset.maxR * 1.001) return null;
        if (Math.hypot(v.x!, v.y!, v.z!) > vmax) return null;
        out.push({ m: b.m, p: p as Vec3, v: v as Vec3 });
    }
    for (let i = 0; i < 3; i++) {
        for (let j = i + 1; j < 3; j++) {
            if (Math.hypot(out[i].p.x - out[j].p.x, out[i].p.y - out[j].p.y, out[i].p.z - out[j].p.z) <= preset.looks[i].radius + preset.looks[j].radius) return null;
        }
    }
    return out;
}

/**
 * The bodies a run starts from: moved to the centre-of-mass frame (a dragged body or a changed mass
 * then never sends the whole system drifting off the picture), except Khối Lạnh, which keeps the
 * Sun at rest at the centre like the Solar System pages. The page and the server both call this.
 */
export function startBodies(id: PresetId, bodies: readonly BodyInit[]): BodyInit[] {
    return id === 'cold-block' ? bodies.map((b) => ({ m: b.m, p: { ...b.p }, v: { ...b.v } })) : toBarycentric(bodies);
}

/** Rounded copy for storing and sharing (9 significant digits is far below anything a drag sets). */
export function roundBodies(bodies: readonly BodyInit[]): BodyInit[] {
    const r = (n: number) => Number(n.toPrecision(9));
    return bodies.map((b) => ({ m: r(b.m), p: { x: r(b.p.x), y: r(b.p.y), z: r(b.p.z) }, v: { x: r(b.v.x), y: r(b.v.y), z: r(b.v.z) } }));
}

/**
 * Khối Lạnh: fixed masses, the Sun at rest at the centre, Jupiter where Jupiter can be (4.9–5.5 AU,
 * its own speed), Khối Lạnh within 0.6 AU of Jupiter and at most 12 km/s from Jupiter's speed.
 * (The API builds these bodies itself from the date, the aim and the speed; this checks stored rows.)
 */
function checkColdBlock(raw: unknown): BodyInit[] | null {
    if (!Array.isArray(raw) || raw.length !== 3) return null;
    const b = raw as BodyInit[];
    const ok = b.every((x) => x && finite(x.m) && x.p && x.v && [x.p.x, x.p.y, x.p.z, x.v.x, x.v.y, x.v.z].every(finite));
    if (!ok) return null;
    if (b[0].m !== 1 || Math.abs(b[1].m - JUPITER_MASS) > 1e-12 || b[2].m !== 0) return null;
    if (Math.hypot(b[0].p.x, b[0].p.y, b[0].p.z) > 1e-9 || Math.hypot(b[0].v.x, b[0].v.y, b[0].v.z) > 1e-12) return null;
    const rj = Math.hypot(b[1].p.x, b[1].p.y, b[1].p.z);
    const vj = Math.hypot(b[1].v.x, b[1].v.y, b[1].v.z) / KM_S;
    if (rj < 4.9 || rj > 5.5 || vj < 12 || vj > 14) return null;
    const d = Math.hypot(b[2].p.x - b[1].p.x, b[2].p.y - b[1].p.y, b[2].p.z - b[1].p.z);
    const u = Math.hypot(b[2].v.x - b[1].v.x, b[2].v.y - b[1].v.y, b[2].v.z - b[1].v.z) / KM_S;
    if (d > 0.6 || d < 0.1 || u > 12) return null;
    return b.map((x) => ({ m: x.m, p: { ...x.p }, v: { ...x.v } }));
}
