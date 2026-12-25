/**
 * H4 · H5 · Surface maps of the ten bodies, painted in code (no download, no network).
 * Equirectangular RGBA: column 0 at 180° W, row 0 at 90° N, longitude east-positive.
 * The 2D globe (render.ts) and the 3D scenes share them.
 *
 * Only what is true at this scale is drawn: the Earth's land from Natural Earth (earth-mask.ts),
 * ice caps, deserts and forests by latitude; the Moon's near-side maria where they are;
 * Mars red with dark plains and white caps; Jupiter's belts and the Great Red Spot at 22° S;
 * Saturn's pale bands; Venus covered in cloud; Uranus and Neptune blue from methane.
 * Nothing that is not there (no trees on Mars, no lakes on the Moon).
 */

import type { BodyId } from './bodies';
import { EARTH_LAND_RUNS } from './earth-mask';

export interface Texture {
    w: number;
    h: number;
    data: Uint8ClampedArray;
}

type Rgb = [number, number, number];

const hex = (h: string): Rgb => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mix = (a: Rgb, b: Rgb, t: number): Rgb => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const shade = (c: Rgb, k: number): Rgb => [c[0] * k, c[1] * k, c[2] * k];
const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

/** Value noise on a grid that wraps every `period` cells in x (so the seam at 180° is invisible). */
function hash(x: number, y: number, seed: number): number {
    let h = (x * 374761393 + y * 668265263 + seed * 1442695041) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}
function noise(x: number, y: number, period: number, seed: number): number {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
    const w = (v: number) => ((v % period) + period) % period;
    const a = hash(w(xi), yi, seed), b = hash(w(xi + 1), yi, seed);
    const c = hash(w(xi), yi + 1, seed), d = hash(w(xi + 1), yi + 1, seed);
    return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
}
/** Fractal noise 0..1 at longitude u (0..1) and latitude v (0..1). */
function fbm(u: number, v: number, base: number, seed: number, octaves = 4): number {
    let sum = 0, amp = 0.5, total = 0, f = base;
    for (let o = 0; o < octaves; o++) {
        sum += amp * noise(u * f, v * f * 0.5, f, seed + o * 17);
        total += amp;
        amp *= 0.5;
        f *= 2;
    }
    return sum / total;
}

let landCache: Uint8Array | null = null;
/** The Earth's land mask, 360 × 180, 1 = land. */
export function earthLand(): Uint8Array {
    if (landCache) return landCache;
    const out = new Uint8Array(360 * 180);
    EARTH_LAND_RUNS.split(';').forEach((row, r) => {
        let c = 0, land = 0;
        for (const run of row.split(',')) {
            const n = parseInt(run, 36);
            if (land) out.fill(1, r * 360 + c, r * 360 + c + n);
            c += n;
            land ^= 1;
        }
    });
    landCache = out;
    return out;
}

/** Whether a point of the Earth (degrees) is land on the 1° mask. */
export function isLand(latDeg: number, lonDeg: number): boolean {
    const r = Math.min(179, Math.max(0, Math.floor(90 - latDeg)));
    const c = Math.min(359, Math.max(0, Math.floor(lonDeg + 180)));
    return earthLand()[r * 360 + c] === 1;
}

/** Large craters and maria (lat, lon, radius in degrees) — near side of the Moon. */
const MARIA: [number, number, number][] = [
    [32.8, -15.6, 10], // Imbrium
    [18, -57, 14], // Oceanus Procellarum
    [5, -45, 10],
    [28, 17.5, 6.5], // Serenitatis
    [8.5, 31.4, 7.5], // Tranquillitatis
    [17, 59, 4.5], // Crisium
    [-7.8, 51.3, 5.5], // Fecunditatis
    [-15.2, 35.5, 3.5], // Nectaris
    [-21.3, -16.6, 6], // Nubium
    [-24.4, -38.6, 3.5], // Humorum
    [-19.4, -94.7, 3], // Orientale (on the limb)
];

type Painter = (latDeg: number, lonDeg: number, u: number, v: number) => Rgb;

const craterFields = new Map<number, Float64Array>();
/** Brightness change from a fixed field of craters (dark floor, bright rim), listed once per seed. */
function craters(lat: number, lon: number, seed: number, count: number, maxR: number): number {
    let f = craterFields.get(seed);
    if (!f) {
        f = new Float64Array(count * 3);
        for (let i = 0; i < count; i++) {
            f[i * 3] = Math.asin(hash(i, 1, seed) * 2 - 1) / (Math.PI / 180);
            f[i * 3 + 1] = hash(i, 2, seed) * 360 - 180;
            f[i * 3 + 2] = 0.6 + hash(i, 3, seed) ** 3 * maxR;
        }
        craterFields.set(seed, f);
    }
    const cosLat = Math.cos((lat * Math.PI) / 180);
    let k = 0;
    for (let i = 0; i < f.length; i += 3) {
        const r = f[i + 2];
        const dy = lat - f[i];
        if (dy > r * 1.2 || dy < -r * 1.2) continue;
        let dl = Math.abs(lon - f[i + 1]);
        if (dl > 180) dl = 360 - dl;
        const dx = dl * cosLat;
        if (dx > r * 1.2) continue;
        const d = Math.hypot(dx, dy) / r;
        if (d < 0.85) k -= 0.12;
        else if (d < 1.15) k += 0.14;
    }
    return k;
}

const smooth = (e0: number, e1: number, x: number) => {
    const t = clamp01((x - e0) / (e1 - e0));
    return t * t * (3 - 2 * t);
};
const bump = (x: number, c: number, w: number) => Math.exp(-(((x - c) / w) ** 2));
/** 1 between longitudes a and b, fading out over `soft` degrees on each side. */
const lonWindow = (lon: number, a: number, b: number, soft = 10) => smooth(a - soft, a + soft, lon) * (1 - smooth(b - soft, b + soft, lon));
/** How dry the land is: the subtropical desert belts, strongest where the big deserts are. */
function aridity(lat: number, lon: number): number {
    return Math.max(
        lonWindow(lon, -20, 72) * bump(lat, 24, 9), // Sahara, Arabia, Thar
        0.95 * lonWindow(lon, 114, 148) * bump(lat, -25, 8), // Australia
        0.8 * lonWindow(lon, 52, 112) * bump(lat, 42, 5), // Central Asia, Gobi
        0.7 * lonWindow(lon, 12, 27, 6) * bump(lat, -24, 6), // Kalahari, Namib
        0.65 * lonWindow(lon, -118, -102, 6) * bump(lat, 31, 6), // North American deserts
        0.7 * lonWindow(lon, -73, -67, 4) * bump(lat, -24, 6), // Atacama
        0.25 * bump(Math.abs(lat), 25, 7)
    );
}

const PAINTERS: Record<BodyId, Painter> = {
    earth: (lat, lon, u, v) => {
        const n = fbm(u, v, 24, 3);
        const a = Math.abs(lat);
        if (isLand(lat, lon)) {
            if (lat < -62 || (lat > 59 && lon > -75 && lon < -10)) return mix(hex('#e8eef2'), hex('#ffffff'), n); // Antarctica, Greenland
            // Green by latitude: rainforest, temperate forest, taiga, tundra.
            let c = mix(hex('#1f5a26'), hex('#4b7a38'), smooth(10, 30, a));
            c = mix(c, hex('#3d5a33'), smooth(45, 58, a));
            c = mix(c, hex('#7b7d68'), smooth(62, 70, a));
            c = shade(c, 0.85 + 0.3 * n);
            const dry = clamp01((aridity(lat, lon) + (fbm(u, v, 40, 8) - 0.5) * 0.7 - 0.42) * 3.5);
            return mix(c, mix(hex('#c2a06a'), hex('#dcc08c'), n), dry);
        }
        if (lat > 78) return mix(hex('#dbe6ec'), hex('#f4f8fa'), n); // Arctic sea ice
        return mix(hex('#123a7a'), hex('#1c58a8'), n * 0.8 + (1 - a / 90) * 0.2);
    },
    moon: (lat, lon, u, v) => {
        let c = mix(hex('#8f8e8a'), hex('#b4b2ad'), fbm(u, v, 16, 5));
        for (const [mlat, mlon, r] of MARIA) {
            let dl = Math.abs(lon - mlon);
            if (dl > 180) dl = 360 - dl;
            const d = Math.hypot(dl * Math.cos((lat * Math.PI) / 180), lat - mlat) / r;
            if (d < 1.4) c = mix(c, hex('#5d5c59'), clamp01((1.4 - d) / 0.5) * 0.85);
        }
        return shade(c, 1 + craters(lat, lon, 11, 140, 5));
    },
    mercury: (lat, lon, u, v) => shade(mix(hex('#7d746c'), hex('#a39a90'), fbm(u, v, 18, 7)), 1 + craters(lat, lon, 13, 180, 6)),
    venus: (lat, _lon, u, v) => {
        const swirl = fbm(u + 0.05 * Math.sin(v * 12), v, 6, 9, 5);
        return mix(hex('#d9c08a'), hex('#f3e3b5'), clamp01(swirl * 0.9 + Math.abs(lat) / 300));
    },
    mars: (lat, lon, u, v) => {
        if (lat > 80 || lat < -83) return mix(hex('#eef0f2'), hex('#ffffff'), fbm(u, v, 20, 2));
        const n = fbm(u, v, 10, 21, 5);
        let c = mix(hex('#b4552d'), hex('#d27a4a'), n);
        if (n < 0.42 && lat > -50 && lat < 30) c = mix(c, hex('#6e3420'), clamp01((0.42 - n) * 5)); // dark plains
        // Olympus Mons, 18.65° N 133.8° W: the tallest volcano known.
        const d = Math.hypot((lon + 133.8) * Math.cos(0.33), lat - 18.65);
        if (d < 4) c = mix(c, hex('#e0a070'), clamp01((4 - d) / 2) * 0.7);
        return c;
    },
    jupiter: (lat, lon, u, v) => {
        const bands: [number, string][] = [
            [-90, '#8a7a6a'], [-40, '#b8a58a'], [-28, '#e9dcc2'], [-18, '#b0703f'], [-8, '#f2e6cf'],
            [7, '#f2e6cf'], [10, '#9c5c33'], [20, '#e8dbc0'], [32, '#b68c62'], [45, '#d8c8aa'], [90, '#8a7a6a'],
        ];
        let c = hex(bands[0][1]);
        for (let i = 0; i < bands.length - 1; i++) {
            if (lat >= bands[i][0] && lat < bands[i + 1][0]) {
                const t = (lat - bands[i][0]) / (bands[i + 1][0] - bands[i][0]);
                c = mix(hex(bands[i][1]), hex(bands[i + 1][1]), t * t * (3 - 2 * t));
            }
        }
        c = shade(c, 0.9 + 0.2 * fbm(u * 1.0, v * 6, 8, 4));
        const d = Math.hypot(lon / 9, (lat + 22.5) / 5); // Great Red Spot
        if (d < 1) c = mix(c, hex('#c0583a'), (1 - d) * 0.9);
        return c;
    },
    saturn: (lat, _lon, u, v) => {
        const t = 0.5 + 0.5 * Math.sin((lat * Math.PI) / 9) * (0.6 + 0.4 * fbm(u, v * 4, 6, 8));
        const c = mix(hex('#cdb27a'), hex('#efdcaa'), t);
        return Math.abs(lat) > 70 ? mix(c, hex('#a7a07a'), (Math.abs(lat) - 70) / 20) : c;
    },
    uranus: (lat, _lon, u, v) => mix(hex('#93d3dd'), hex('#b8e6ec'), clamp01(0.5 + lat / 200 + (fbm(u, v, 4, 6) - 0.5) * 0.15)),
    neptune: (lat, _lon, u, v) => {
        const t = 0.5 + 0.3 * Math.sin((lat * Math.PI) / 12) + (fbm(u, v * 3, 6, 12) - 0.5) * 0.3;
        return mix(hex('#2f4fc2'), hex('#5b82e6'), clamp01(t));
    },
    sun: (_lat, _lon, u, v) => mix(hex('#ff9d1f'), hex('#ffe27a'), fbm(u, v, 48, 15, 3)),
};

const cache = new Map<string, Texture>();

/** The surface map of a body, `w` × `w/2` pixels; `southUp` gives row 0 at 90° S (three.js DataTexture). */
export function paintTexture(id: BodyId, w = 512, southUp = false): Texture {
    const key = `${id}:${w}:${southUp}`;
    const hit = cache.get(key);
    if (hit) return hit;
    const h = w / 2;
    const data = new Uint8ClampedArray(w * h * 4);
    const paint = PAINTERS[id];
    for (let r = 0; r < h; r++) {
        const v = (r + 0.5) / h;
        const lat = 90 - v * 180;
        const row = southUp ? h - 1 - r : r;
        for (let c = 0; c < w; c++) {
            const u = (c + 0.5) / w;
            const [R, G, B] = paint(lat, u * 360 - 180, u, v);
            const i = (row * w + c) * 4;
            data[i] = R;
            data[i + 1] = G;
            data[i + 2] = B;
            data[i + 3] = 255;
        }
    }
    const tex = { w, h, data };
    cache.set(key, tex);
    return tex;
}
