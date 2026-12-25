/**
 * Chip launch (chủ dự án 20/12/2026): the physics of the little aiming game on
 * /play. Pure functions in CSS pixels, so the canvas and the tests share them.
 *
 * Chip sits on its rocket at the launch pad, bottom centre. The covers sit on
 * an arc above, all about as far from the pad. One or two small planets
 * ("gravity wells") between them bend the path. There is no other gravity:
 * a shot is a straight line until a planet pulls it.
 *
 * Distances scale with `unit` (the arc's height), so a phone and a laptop
 * play the same.
 */
export interface Vec {
    x: number;
    y: number;
}

export interface Well {
    x: number;
    y: number;
    /** Radius of the planet itself: touching it ends the shot. */
    r: number;
    /** Pull strength (px³/s²). */
    gm: number;
}

export interface Target {
    x: number;
    y: number;
    w: number;
    h: number;
}

export interface Arena {
    w: number;
    h: number;
    unit: number;
    pad: Vec;
    targets: Target[];
    wells: Well[];
}

export interface Aim {
    /** Direction of the launch in degrees: -90 is straight up. */
    angle: number;
    /** 0..1 */
    power: number;
}

export interface Body {
    p: Vec;
    v: Vec;
    t: number;
}

export type Outcome = { kind: 'hit'; index: number } | { kind: 'crash'; well: number } | { kind: 'out' } | null;

/** Steepest and shallowest launch angles: always upwards, never flat. */
export const ANGLE_MIN = -175;
export const ANGLE_MAX = -5;
/** A release below this power is not a shot (a tap, a slip of the finger). */
export const POWER_MIN = 0.15;
/** Seconds after which a shot that found nothing is over. */
export const MAX_FLIGHT = 3;
/** Fixed physics step (s). */
export const DT = 1 / 240;

const SPEED = 2.6; // units per second at full power
const PULL = 0.14; // well strength, in unit³/s²
const SOFT = 0.06; // softening, in units: no infinite pull at the centre
const CHIP_R = 0.07; // Chip's hit radius, in units

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** Cover size for a stage and a number of covers: room for its title, no overlap on the arc. */
export function coverSize(w: number, h: number, count: number): number {
    return Math.round(clamp(Math.min((w - 16) / Math.max(count, 1) - 14, h * 0.3), 48, 76));
}

/**
 * Where everything sits on a stage of `w`×`h` with `count` covers.
 * Covers on an arc above the pad (angles 200°..340°, 205°..335° for six), wells inside it.
 */
export function arena(w: number, h: number, count: number): Arena {
    const size = coverSize(w, h, count);
    const pad = { x: w / 2, y: h - 30 };
    const ry = Math.max(40, pad.y - size / 2 - 10);
    const rx = Math.max(40, Math.min(w / 2 - size / 2 - 8, ry * 2.2));
    const unit = ry;
    const targets: Target[] = [];
    for (let i = 0; i < count; i += 1) {
        const from = count > 4 ? 205 : 200;
        const a = ((count === 1 ? 270 : from + ((540 - 2 * from) * i) / (count - 1)) * Math.PI) / 180;
        const cx = pad.x + rx * Math.cos(a);
        const cy = pad.y + ry * Math.sin(a);
        targets.push({ x: cx - size / 2, y: cy - size / 2, w: size, h: size });
    }
    const gm = PULL * unit ** 3;
    const r = 0.075 * unit;
    const wells: Well[] =
        w >= 560
            ? [
                  { x: pad.x - rx * 0.32, y: pad.y - ry * 0.5, r, gm },
                  { x: pad.x + rx * 0.3, y: pad.y - ry * 0.58, r: r * 0.85, gm: gm * 0.8 },
              ]
            : [{ x: pad.x + rx * 0.28, y: pad.y - ry * 0.52, r, gm }];
    return { w, h, unit, pad, targets, wells };
}

/** Aim from a pull-back: the finger moved by (dx, dy) from where it went down. */
export function aimFromPull(dx: number, dy: number, maxPull: number): Aim {
    const len = Math.hypot(dx, dy);
    const power = clamp(len / maxPull, 0, 1);
    if (len < 1) return { angle: -90, power: 0 };
    // Launch opposite to the pull.
    let angle = (Math.atan2(-dy, -dx) * 180) / Math.PI;
    // A pull upwards would launch downwards: mirror it so Chip still goes up.
    if (angle > 0) angle = -angle;
    return { angle: clamp(angle, ANGLE_MIN, ANGLE_MAX), power };
}

/** Chip at the pad, with the velocity of `aim`. */
export function launch(a: Arena, aim: Aim): Body {
    const rad = (aim.angle * Math.PI) / 180;
    const speed = SPEED * a.unit * clamp(aim.power, 0, 1);
    return { p: { ...a.pad }, v: { x: Math.cos(rad) * speed, y: Math.sin(rad) * speed }, t: 0 };
}

/** One fixed step: semi-implicit Euler (stable enough for a 3-second flight). */
export function step(a: Arena, b: Body, dt = DT): Body {
    let ax = 0;
    let ay = 0;
    const soft2 = (SOFT * a.unit) ** 2;
    for (const w of a.wells) {
        const dx = w.x - b.p.x;
        const dy = w.y - b.p.y;
        const d2 = dx * dx + dy * dy + soft2;
        const inv = w.gm / (d2 * Math.sqrt(d2));
        ax += dx * inv;
        ay += dy * inv;
    }
    const v = { x: b.v.x + ax * dt, y: b.v.y + ay * dt };
    return { p: { x: b.p.x + v.x * dt, y: b.p.y + v.y * dt }, v, t: b.t + dt };
}

/** What Chip touches at this point, if anything. */
export function outcome(a: Arena, b: Body): Outcome {
    const r = CHIP_R * a.unit;
    for (let i = 0; i < a.targets.length; i += 1) {
        const t = a.targets[i];
        const nx = clamp(b.p.x, t.x, t.x + t.w);
        const ny = clamp(b.p.y, t.y, t.y + t.h);
        if (Math.hypot(b.p.x - nx, b.p.y - ny) <= r) return { kind: 'hit', index: i };
    }
    for (let i = 0; i < a.wells.length; i += 1) {
        const w = a.wells[i];
        if (Math.hypot(b.p.x - w.x, b.p.y - w.y) <= w.r + r * 0.5) return { kind: 'crash', well: i };
    }
    const m = 24;
    if (b.p.x < -m || b.p.x > a.w + m || b.p.y < -m || b.p.y > a.h + m || b.t > MAX_FLIGHT) return { kind: 'out' };
    return null;
}

/** The first `seconds` of the path of `aim`, one point every `every` steps: the short guide line. */
export function predict(a: Arena, aim: Aim, seconds = 0.3, every = 6): Vec[] {
    const pts: Vec[] = [];
    let b = launch(a, aim);
    const steps = Math.round(seconds / DT);
    for (let i = 1; i <= steps; i += 1) {
        b = step(a, b);
        if (outcome(a, b)) break;
        if (i % every === 0) pts.push(b.p);
    }
    return pts;
}

/** The whole flight of `aim` until it ends (tests, and the keyboard's "where would it land"). */
export function fly(a: Arena, aim: Aim): { outcome: Exclude<Outcome, null>; path: Vec[] } {
    let b = launch(a, aim);
    const path: Vec[] = [b.p];
    for (;;) {
        b = step(a, b);
        path.push(b.p);
        const o = outcome(a, b);
        if (o) return { outcome: o, path };
    }
}
