/**
 * H5 · Where the planets are, by date (docs/nghiep-vu/23-hanh-trinh-he-mat-troi.md, mục 9a).
 *
 * Heliocentric ecliptic coordinates, J2000 frame, in AU: the Sun at (0, 0, 0), X towards the
 * vernal equinox, Z towards the north ecliptic pole. Planets from the Keplerian elements and
 * rates of NASA JPL "Approximate Positions of the Planets" (E. M. Standish, table 1, valid
 * 1800–2050): https://ssd.jpl.nasa.gov/planets/approx_pos.html. The Moon from a short series
 * (mean elements plus the largest terms), good to about a degree: enough to draw it on the
 * right side of the Earth. Pure maths, runs in the browser, no network.
 */

export const PLANETS = ['mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune'] as const;
export type PlanetId = (typeof PLANETS)[number];

/** a (AU), e, I (deg), L (deg), long. perihelion ϖ (deg), long. ascending node Ω (deg); each value then its rate per Julian century. */
const ELEMENTS: Record<PlanetId, readonly number[]> = {
    mercury: [0.38709927, 0.00000037, 0.20563593, 0.00001906, 7.00497902, -0.00594749, 252.2503235, 149472.67411175, 77.45779628, 0.16047689, 48.33076593, -0.12534081],
    venus: [0.72333566, 0.0000039, 0.00677672, -0.00004107, 3.39467605, -0.0007889, 181.9790995, 58517.81538729, 131.60246718, 0.00268329, 76.67984255, -0.27769418],
    earth: [1.00000261, 0.00000562, 0.01671123, -0.00004392, -0.00001531, -0.01294668, 100.46457166, 35999.37244981, 102.93768193, 0.32327364, 0, 0],
    mars: [1.52371034, 0.00001847, 0.0933941, 0.00007882, 1.84969142, -0.00813131, -4.55343205, 19140.30268499, -23.94362959, 0.44441088, 49.55953891, -0.29257343],
    jupiter: [5.202887, -0.00011607, 0.04838624, -0.00013253, 1.30439695, -0.00183714, 34.39644051, 3034.74612775, 14.72847983, 0.21252668, 100.47390909, 0.20469106],
    saturn: [9.53667594, -0.0012506, 0.05386179, -0.00050991, 2.48599187, 0.00193609, 49.95424423, 1222.49362201, 92.59887831, -0.41897216, 113.66242448, -0.28867794],
    uranus: [19.18916464, -0.00196176, 0.04725744, -0.00004397, 0.77263783, -0.00242939, 313.23810451, 428.48202785, 170.9542763, 0.40805281, 74.01692503, 0.04240589],
    neptune: [30.06992276, 0.00026291, 0.00859048, 0.00005105, 1.77004347, 0.00035372, -55.12002969, 218.45945325, 44.96476227, -0.32241464, 131.78422574, -0.00508664],
};

/** Facts the 3D scene needs (NASA planetary fact sheets): mean radius km, axial tilt deg (> 90 = spins backwards), sidereal orbit days. */
export const FACTS: Record<PlanetId | 'moon' | 'sun', { radiusKm: number; tiltDeg: number; orbitDays: number | null }> = {
    sun: { radiusKm: 695700, tiltDeg: 7.25, orbitDays: null },
    mercury: { radiusKm: 2439.7, tiltDeg: 0.034, orbitDays: 87.969 },
    venus: { radiusKm: 6051.8, tiltDeg: 177.4, orbitDays: 224.701 },
    earth: { radiusKm: 6371.0, tiltDeg: 23.44, orbitDays: 365.256 },
    moon: { radiusKm: 1737.4, tiltDeg: 6.68, orbitDays: 27.322 },
    mars: { radiusKm: 3389.5, tiltDeg: 25.19, orbitDays: 686.98 },
    jupiter: { radiusKm: 69911, tiltDeg: 3.13, orbitDays: 4332.59 },
    saturn: { radiusKm: 58232, tiltDeg: 26.73, orbitDays: 10759.22 },
    uranus: { radiusKm: 25362, tiltDeg: 97.77, orbitDays: 30685.4 },
    neptune: { radiusKm: 24622, tiltDeg: 28.32, orbitDays: 60189 },
};

export const AU_KM = 149_597_870.7;
const RAD = Math.PI / 180;

export interface Vec3 {
    x: number;
    y: number;
    z: number;
}

/** Julian centuries since J2000.0 (2000-01-01 12:00 TT; the TT−UTC minute is far below this model's error). */
export function centuries(at: Date): number {
    return (at.getTime() / 86_400_000 + 2440587.5 - 2451545.0) / 36525;
}

function solveKepler(M: number, e: number): number {
    let E = M + e * Math.sin(M);
    for (let i = 0; i < 30; i++) {
        const d = (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
        E -= d;
        if (Math.abs(d) < 1e-12) break;
    }
    return E;
}

/** Heliocentric ecliptic J2000 position of a planet, in AU. */
export function planetPosition(id: PlanetId, at: Date): Vec3 {
    const v = ELEMENTS[id];
    const T = centuries(at);
    const a = v[0] + v[1] * T;
    const e = v[2] + v[3] * T;
    const I = (v[4] + v[5] * T) * RAD;
    const L = v[6] + v[7] * T;
    const peri = v[8] + v[9] * T;
    const node = v[10] + v[11] * T;
    const w = (peri - node) * RAD;
    const O = node * RAD;
    let M = (((L - peri) % 360) + 540) % 360 - 180;
    M *= RAD;
    const E = solveKepler(M, e);
    const xp = a * (Math.cos(E) - e);
    const yp = a * Math.sqrt(1 - e * e) * Math.sin(E);
    const cw = Math.cos(w), sw = Math.sin(w), cO = Math.cos(O), sO = Math.sin(O), cI = Math.cos(I), sI = Math.sin(I);
    return {
        x: (cw * cO - sw * sO * cI) * xp + (-sw * cO - cw * sO * cI) * yp,
        y: (cw * sO + sw * cO * cI) * xp + (-sw * sO + cw * cO * cI) * yp,
        z: sw * sI * xp + cw * sI * yp,
    };
}

/** The Moon relative to the Earth, ecliptic, in AU (about 0.0026 AU = 384 400 km). */
export function moonFromEarth(at: Date): Vec3 {
    const d = at.getTime() / 86_400_000 + 2440587.5 - 2451545.0;
    const L = (218.316 + 13.176396 * d) * RAD;
    const M = (134.963 + 13.064993 * d) * RAD;
    const F = (93.272 + 13.22935 * d) * RAD;
    const lon = L + 6.289 * RAD * Math.sin(M);
    const lat = 5.128 * RAD * Math.sin(F);
    const r = (385001 - 20905 * Math.cos(M)) / AU_KM;
    return { x: r * Math.cos(lat) * Math.cos(lon), y: r * Math.cos(lat) * Math.sin(lon), z: r * Math.sin(lat) };
}

export const distance = (p: Vec3) => Math.hypot(p.x, p.y, p.z);
/** Ecliptic longitude in degrees, 0..360. */
export const longitude = (p: Vec3) => ((Math.atan2(p.y, p.x) / RAD) % 360 + 360) % 360;

export type DistanceMode = 'true' | 'easy';

/**
 * Distance on screen for a distance in AU. "true" is linear (the outermost orbit at `edge`);
 * "easy" compresses with a log scale between `inner` and `edge` but keeps every direction and
 * the order of distances. The page must say which mode it shows.
 */
export function screenRadius(au: number, mode: DistanceMode, edge: number, inner = edge * 0.14, maxAu = 31): number {
    if (au <= 0) return 0;
    if (mode === 'true') return (au / maxAu) * edge;
    const lo = 0.3;
    return inner + ((edge - inner) * Math.log(Math.max(au, lo) / lo)) / Math.log(maxAu / lo);
}
