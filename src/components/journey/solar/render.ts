/**
 * H4 · A body drawn as a 2D picture, without three.js: an orthographic view of its surface map,
 * lit from the true direction of the Sun on the given date, its spin axis tilted as it really is
 * in the ecliptic frame (ecliptic north up). Saturn's rings lie in its equator plane.
 * Pure: fills an RGBA buffer, so it also runs in tests.
 */

import { bodyPosition, cross, dot, earthSubsolarLongitude, LOOKS, spinAxis, spinPhase, unit, type BodyId, type Vec3 } from './bodies';
import type { Texture } from './textures';
import { moonFromEarth } from '@/src/lib/journey/ephemeris';

export interface BodyFrame {
    /** Unit spin vector (texture north). */
    s: Vec3;
    /** Prime meridian direction (longitude 0 at the date). */
    a: Vec3;
    /** Longitude 90° E direction. */
    b: Vec3;
    /** Unit direction from the body towards the Sun (null for the Sun itself). */
    light: Vec3 | null;
}

const sub = (p: Vec3, q: Vec3): Vec3 => ({ x: p.x - q.x, y: p.y - q.y, z: p.z - q.z });
const neg = (p: Vec3): Vec3 => ({ x: -p.x, y: -p.y, z: -p.z });
const add = (p: Vec3, q: Vec3, k = 1): Vec3 => ({ x: p.x + q.x * k, y: p.y + q.y * k, z: p.z + q.z * k });
const mul = (p: Vec3, k: number): Vec3 => ({ x: p.x * k, y: p.y * k, z: p.z * k });

/** Longitude angle of a direction about the spin axis, in the node frame (q, s × q). */
function nodeFrame(s: Vec3): [Vec3, Vec3] {
    let q = cross({ x: 0, y: 0, z: 1 }, s);
    if (Math.hypot(q.x, q.y, q.z) < 1e-6) q = { x: 1, y: 0, z: 0 };
    q = unit(q);
    return [q, cross(s, q)];
}

/** Where a body's surface is turned at a date, and where its light comes from. */
export function bodyFrame(id: BodyId, at: Date): BodyFrame {
    const s = spinAxis(id, at);
    const [q, e] = nodeFrame(s);
    const pos = bodyPosition(id, at);
    const light = id === 'sun' ? null : unit(neg(pos));
    let phase: number;
    if (id === 'earth' && light) {
        // Put the meridian under the Sun at the real time of day.
        const alpha = Math.atan2(dot(light, e), dot(light, q));
        phase = alpha - (earthSubsolarLongitude(at) * Math.PI) / 180;
    } else if (id === 'moon') {
        // The near side (longitude 0) always faces the Earth.
        const toEarth = unit(neg(moonFromEarth(at)));
        phase = Math.atan2(dot(toEarth, e), dot(toEarth, q));
    } else {
        phase = spinPhase(id, at);
    }
    const a = add(mul(q, Math.cos(phase)), e, Math.sin(phase));
    return { s, a, b: cross(s, a), light };
}

export interface View {
    /** Unit direction from the body to the eye. */
    eye: Vec3;
    /** Screen right and up (unit, perpendicular to eye). */
    right: Vec3;
    up: Vec3;
}

/**
 * The 2D picture's point of view: in the ecliptic plane, 40° round from the Sun so day and night
 * both show, a little above the plane; ecliptic north is up. The Sun and the Moon are seen
 * from the Earth's side.
 */
export function defaultView(id: BodyId, at: Date): View {
    let base: Vec3;
    // The Sun and the Moon are seen from the Earth (the Moon in today's phase).
    if (id === 'sun') base = unit(bodyPosition('earth', at));
    else if (id === 'moon') base = unit(neg(moonFromEarth(at)));
    else base = unit(neg(bodyPosition(id, at)));
    const ang = id === 'sun' || id === 'moon' ? 0 : (40 * Math.PI) / 180;
    const flat = unit({ x: base.x * Math.cos(ang) - base.y * Math.sin(ang), y: base.x * Math.sin(ang) + base.y * Math.cos(ang), z: 0 });
    const el = (12 * Math.PI) / 180;
    const eye = unit({ x: flat.x * Math.cos(el), y: flat.y * Math.cos(el), z: Math.sin(el) });
    const right = unit(cross({ x: 0, y: 0, z: 1 }, eye));
    return { eye, right, up: cross(eye, right) };
}

/** How far the picture reaches, in body radii (Saturn needs room for its rings). */
export const extentOf = (id: BodyId) => (LOOKS[id].rings ? LOOKS[id].rings![1] * 1.04 : 1.04);

function texel(tex: Texture, c: number, r: number, k: number): number {
    const cc = ((c % tex.w) + tex.w) % tex.w;
    const rr = r < 0 ? 0 : r >= tex.h ? tex.h - 1 : r;
    return tex.data[(rr * tex.w + cc) * 4 + k];
}

/** Bilinear sample of the surface map at a latitude and longitude (radians). */
function sample(tex: Texture, lat: number, lon: number): [number, number, number] {
    const x = (((lon + Math.PI) / (2 * Math.PI)) % 1 + 1) % 1 * tex.w - 0.5;
    const y = ((Math.PI / 2 - lat) / Math.PI) * tex.h - 0.5;
    const c = Math.floor(x), r = Math.floor(y);
    const fx = x - c, fy = y - r;
    const out: [number, number, number] = [0, 0, 0];
    for (let k = 0; k < 3; k++) {
        const top = texel(tex, c, r, k) * (1 - fx) + texel(tex, c + 1, r, k) * fx;
        const bot = texel(tex, c, r + 1, k) * (1 - fx) + texel(tex, c + 1, r + 1, k) * fx;
        out[k] = top * (1 - fy) + bot * fy;
    }
    return out;
}

/** Brightness of Saturn's rings at a radius (planet radii): C ring faint, B ring bright, Cassini Division, A ring. */
export function ringAlpha(r: number): number {
    if (r < 1.239 || r > 2.27) return 0;
    if (r < 1.526) return 0.25; // C ring
    if (r < 1.95) return 0.9; // B ring
    if (r < 2.025) return 0.08; // Cassini Division
    return 0.65; // A ring
}

/** Draw `id` into an RGBA buffer `size` × `size`. Pixels outside the body (and rings) stay transparent. */
/** Colour of a thin atmosphere seen edge-on, on the day side (Rayleigh blue on the Earth). */
const ATMOSPHERE: Partial<Record<BodyId, [number, number, number, number]>> = {
    earth: [110, 165, 255, 0.85],
    venus: [255, 232, 190, 0.5],
    mars: [240, 170, 130, 0.3],
    jupiter: [250, 230, 205, 0.25],
    saturn: [250, 235, 200, 0.25],
    uranus: [175, 235, 240, 0.4],
    neptune: [120, 160, 255, 0.4],
};

/**
 * Draw `id` into an RGBA buffer `size` × `size`. Pixels outside the body (and rings) stay transparent.
 * `ring`: Saturn's ring picture (one row, colour and see-through from the inner edge out); without
 * it the rings are drawn from the measured ring radii (ringAlpha).
 */
export function renderBody(out: Uint8ClampedArray, size: number, id: BodyId, tex: Texture, frame: BodyFrame, view: View, ring?: Texture | null): void {
    const ext = extentOf(id);
    const rings = LOOKS[id].rings;
    const { eye, right, up } = view;
    const sDotEye = dot(frame.s, eye);
    const px = (2 * ext) / size;
    for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
            const sx = ((x + 0.5) / size) * 2 * ext - ext;
            const sy = ext - ((y + 0.5) / size) * 2 * ext;
            const p0 = add(mul(right, sx), up, sy);
            const rr = sx * sx + sy * sy;
            let r = 0, g = 0, b = 0, alpha = 0;
            let tSphere = -Infinity;
            if (rr <= 1 + px * 2) {
                const t = Math.sqrt(Math.max(0, 1 - rr));
                tSphere = t;
                const n = add(p0, eye, t);
                const lat = Math.asin(Math.max(-1, Math.min(1, dot(n, frame.s))));
                const lon = Math.atan2(dot(n, frame.b), dot(n, frame.a));
                const [tr, tg, tb] = sample(tex, lat, lon);
                let k: number;
                let day = 1;
                if (frame.light) {
                    const d = dot(n, frame.light);
                    // A soft terminator and a little darkening towards the limb; the night side stays just visible.
                    day = Math.max(0, Math.min(1, (d + 0.08) / 0.3));
                    k = 0.045 + 1.02 * Math.pow(Math.max(0, d), 0.8) * (0.8 + 0.2 * t);
                } else k = 0.5 + 0.55 * Math.pow(t, 0.5); // the Sun: darker towards the limb
                r = tr * k;
                g = tg * k;
                b = tb * k;
                const atm = ATMOSPHERE[id];
                if (atm && frame.light) {
                    const w = atm[3] * Math.pow(1 - t, 2.6) * day;
                    r = r * (1 - w) + atm[0] * w;
                    g = g * (1 - w) + atm[1] * w;
                    b = b * (1 - w) + atm[2] * w;
                }
                if (r > 255) r = 255;
                if (g > 255) g = 255;
                if (b > 255) b = 255;
                alpha = Math.max(0, Math.min(1, (1 - Math.sqrt(rr)) / px + 0.5));
            }
            if (rings && Math.abs(sDotEye) > 1e-4) {
                const tr = -dot(p0, frame.s) / sDotEye;
                const hit = add(p0, eye, tr);
                const rho = Math.hypot(hit.x, hit.y, hit.z);
                let ra = ringAlpha(rho);
                let rc: [number, number, number] = [rho > 2.025 ? 200 : 222, (rho > 2.025 ? 200 : 222) * 0.92, (rho > 2.025 ? 200 : 222) * 0.78];
                if (ring && rho >= rings[0] && rho <= rings[1]) {
                    const ri = Math.min(ring.w - 1, Math.floor(((rho - rings[0]) / (rings[1] - rings[0])) * ring.w)) * 4;
                    ra = ring.data[ri + 3] / 255;
                    rc = [ring.data[ri], ring.data[ri + 1], ring.data[ri + 2]];
                }
                if (ra > 0 && (tSphere === -Infinity || tr > tSphere)) {
                    // Rings are in front of the planet here (or there is no planet behind).
                    const lit = frame.light ? 0.55 + 0.45 * Math.abs(dot(frame.s, frame.light)) * 2 : 1;
                    const shadowed = frame.light && inPlanetShadow(hit, frame.light) ? 0.3 : 1;
                    const k = Math.min(1, lit) * shadowed;
                    r = r * (1 - ra) + rc[0] * k * ra;
                    g = g * (1 - ra) + rc[1] * k * ra;
                    b = b * (1 - ra) + rc[2] * k * ra;
                    alpha = alpha + ra * (1 - alpha);
                }
            }
            const i = (y * size + x) * 4;
            out[i] = r;
            out[i + 1] = g;
            out[i + 2] = b;
            out[i + 3] = alpha * 255;
        }
    }
}

function inPlanetShadow(p: Vec3, light: Vec3): boolean {
    // Behind the planet from the Sun, within one radius of the line through its centre.
    const along = dot(p, light);
    if (along > 0) return false;
    const perp = sub(p, mul(light, along));
    return Math.hypot(perp.x, perp.y, perp.z) < 1;
}

/** The spin axis on the picture: screen direction (x right, y up) and how much it leans towards the eye. */
export function axisOnScreen(frame: BodyFrame, view: View): { x: number; y: number; z: number } {
    return { x: dot(frame.s, view.right), y: dot(frame.s, view.up), z: dot(frame.s, view.eye) };
}
