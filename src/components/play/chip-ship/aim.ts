/**
 * 9KShip ở góc: phần hình học, thuần (không DOM, không React), để test được.
 *
 * Toạ độ là toạ độ màn hình (clientX/clientY): x sang phải, y xuống dưới.
 * Góc tính theo độ, 0 = sang phải, 90 = thẳng lên.
 */

export interface Point {
    x: number;
    y: number;
}

export interface Rect {
    left: number;
    top: number;
    right: number;
    bottom: number;
}

/** A pull shorter than this (px) is a tap, not an aim. */
export const PULL_MIN = 14;

/**
 * A pull this long (px) or longer is full power: the star reaches the farthest
 * tile on the screen. A thumb pulls this far without strain on a phone; the
 * dock (globals.css, .chip-ship-dock) leaves at least this much room to the
 * ship's left and below it on a 390×844 screen.
 */
export const PULL_MAX = 96;

/** How far off the aim line (degrees) a tile still lights up when the line itself crosses none. */
export const AIM_SLACK = 7;

export const centre = (r: Rect): Point => ({ x: (r.left + r.right) / 2, y: (r.top + r.bottom) / 2 });

/** Angle from `o` towards `p`, in degrees (0 = right, 90 = up). */
export const angleTo = (o: Point, p: Point): number => (Math.atan2(o.y - p.y, p.x - o.x) * 180) / Math.PI;

/** Smallest difference between two angles, in degrees (0..180). */
export const angleGap = (a: number, b: number): number => {
    const d = Math.abs(a - b) % 360;
    return d > 180 ? 360 - d : d;
};

/**
 * Slingshot: the ship flies the opposite way from the pull. Null for a pull
 * too short to mean anything (a tap). Returns a unit vector.
 */
export function aimFromPull(origin: Point, finger: Point, min = PULL_MIN): Point | null {
    const dx = origin.x - finger.x;
    const dy = origin.y - finger.y;
    const len = Math.hypot(dx, dy);
    if (len < min) return null;
    return { x: dx / len, y: dy / len };
}

const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));

/**
 * A finger that went down in the corner has little room left and down, so its
 * movement counts this many times over: full power is PULL_MAX / CORNER_GAIN
 * (32px) of real movement. From the aiming spot it counts once.
 */
export const CORNER_GAIN = 3;

/** Real finger movement (px) under which a touch is a tap, whatever the gain: a shaky tap never launches. */
export const TAP_SLOP = 10;

/**
 * The pull is how far the finger moved from where it went down, not where it
 * is from the ship: the ship slides out from under the finger when touched,
 * and a finger resting where it landed must never count as a pull. Returns
 * the point the pull reaches from the ship (`origin` minus the movement times
 * `gain`), to feed aimFromPull / powerOf, or null for a tap.
 */
export function pullPoint(origin: Point, start: Point, finger: Point, gain = 1, slop = TAP_SLOP): Point | null {
    const dx = finger.x - start.x;
    const dy = finger.y - start.y;
    if (Math.hypot(dx, dy) < slop) return null;
    return { x: origin.x + dx * gain, y: origin.y + dy * gain };
}

/** How hard the pull is: 0 just past a tap (PULL_MIN), 1 at PULL_MAX or longer, steady in between. */
export function powerOf(origin: Point, finger: Point, min = PULL_MIN, max = PULL_MAX): number {
    return clamp01((Math.hypot(finger.x - origin.x, finger.y - origin.y) - min) / (max - min));
}

/** The longest flight on this screen: from the ship to the farthest corner of `view`. */
export function maxReach(o: Point, view: Rect): number {
    return Math.max(
        ...[
            [view.left, view.top],
            [view.right, view.top],
            [view.left, view.bottom],
            [view.right, view.bottom],
        ].map(([x, y]) => Math.hypot(x - o.x, y - o.y))
    );
}

/**
 * The longest flight for a full pull: to the centre of the farthest tile on
 * the screen, so the power scale is spent on tiles (a full pull lands on the
 * farthest tile of any line, and the range ring never runs past it). With no
 * tile, the farthest corner of `view`.
 */
export function reachOf(o: Point, rects: Rect[], view: Rect): number {
    if (!rects.length) return maxReach(o, view);
    return Math.max(...rects.map((r) => Math.hypot(centre(r).x - o.x, centre(r).y - o.y)));
}

/** How far the star flies (px) for a pull of `power`: grows in step with it, from the ship to `reach`. */
export const rangeOf = (power: number, reach: number): number => clamp01(power) * reach;

/** Where along the ray (origin + t·dir) it enters and leaves `r`, or null if it misses (slab method). */
export function raySpan(o: Point, dir: Point, r: Rect): [number, number] | null {
    let t0 = 0;
    let t1 = Infinity;
    for (const [p, d, lo, hi] of [
        [o.x, dir.x, r.left, r.right],
        [o.y, dir.y, r.top, r.bottom],
    ] as const) {
        if (Math.abs(d) < 1e-9) {
            if (p < lo || p > hi) return null;
            continue;
        }
        let a = (lo - p) / d;
        let b = (hi - p) / d;
        if (a > b) [a, b] = [b, a];
        t0 = Math.max(t0, a);
        t1 = Math.min(t1, b);
        if (t0 > t1) return null;
    }
    return [t0, t1];
}

/** Distance along the ray to where it enters `r`, or null if it misses. */
export const rayHit = (o: Point, dir: Point, r: Rect): number | null => raySpan(o, dir, r)?.[0] ?? null;

/**
 * Which tile the star lands on, and so the one the aim line lights up.
 *
 * Candidates are the tiles the aim line crosses, and those whose centre is
 * within AIM_SLACK degrees of it. Of those, the star lands on the one nearest
 * to where it comes down: `range` px from the ship (rangeOf: a harder pull
 * flies farther). It flies over the nearer tiles on the way (owner
 * 20/12/2026: a tile in front used to block every tile behind it). A tile the
 * range ends inside wins outright; otherwise the nearest edge, then the
 * nearest centre. -1 when there is no candidate: the star flies past.
 */
export function pickAimed(o: Point, dir: Point, rects: Rect[], range: number, slack = AIM_SLACK): number {
    const aim = angleTo(o, { x: o.x + dir.x, y: o.y + dir.y });
    let best = -1;
    let bestGap = Infinity;
    let bestTie = Infinity;
    rects.forEach((r, i) => {
        const c = centre(r);
        const toCentre = Math.hypot(c.x - o.x, c.y - o.y);
        let span = raySpan(o, dir, r);
        if (!span) {
            if (angleGap(aim, angleTo(o, c)) > slack) return;
            span = [toCentre, toCentre];
        }
        const gap = range < span[0] ? span[0] - range : range > span[1] ? range - span[1] : 0;
        const tie = Math.abs(toCentre - range);
        if (gap < bestGap - 1e-6 || (gap <= bestGap + 1e-6 && tie < bestTie)) {
            best = i;
            bestGap = gap;
            bestTie = tie;
        }
    });
    return best;
}

/**
 * Keyboard order: from the right-most direction round to straight up, so
 * ↑/← turn the aim up (counter-clockwise) and ↓/→ turn it down.
 */
export function byAngle(o: Point, rects: Rect[]): number[] {
    return rects
        .map((r, i) => ({ i, a: angleTo(o, centre(r)), d: Math.hypot(centre(r).x - o.x, centre(r).y - o.y) }))
        .sort((p, q) => p.a - q.a || p.d - q.d)
        .map((p) => p.i);
}

/** Where a ray from inside the box `view` leaves it. */
export function exitPoint(o: Point, dir: Point, view: Rect): Point {
    const ts: number[] = [];
    if (dir.x > 1e-9) ts.push((view.right - o.x) / dir.x);
    if (dir.x < -1e-9) ts.push((view.left - o.x) / dir.x);
    if (dir.y > 1e-9) ts.push((view.bottom - o.y) / dir.y);
    if (dir.y < -1e-9) ts.push((view.top - o.y) / dir.y);
    const t = Math.max(0, Math.min(...ts.filter((v) => v >= 0), 4000));
    return { x: o.x + dir.x * t, y: o.y + dir.y * t };
}

/** Intersection of two boxes, or null when they do not overlap. */
export function clip(a: Rect, b: Rect): Rect | null {
    const r = { left: Math.max(a.left, b.left), top: Math.max(a.top, b.top), right: Math.min(a.right, b.right), bottom: Math.min(a.bottom, b.bottom) };
    return r.right > r.left && r.bottom > r.top ? r : null;
}

/** A tile counts as seen when at least this share of it is on the screen. */
export const SEEN_SHARE = 0.4;

export const area = (r: Rect): number => Math.max(0, r.right - r.left) * Math.max(0, r.bottom - r.top);
