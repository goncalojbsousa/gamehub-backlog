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

/** Distance along the ray (origin + t·dir) to where it enters `r`, or null if it misses (slab method). */
export function rayHit(o: Point, dir: Point, r: Rect): number | null {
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
    return t0;
}

/**
 * Which tile the aim line lights up: the first one the line crosses; if it
 * crosses none, the tile whose centre is closest to the line by angle, within
 * AIM_SLACK degrees. -1 when none: the star will fly past every tile.
 */
export function pickAimed(o: Point, dir: Point, rects: Rect[], slack = AIM_SLACK): number {
    let best = -1;
    let bestT = Infinity;
    rects.forEach((r, i) => {
        const t = rayHit(o, dir, r);
        if (t !== null && t < bestT) {
            bestT = t;
            best = i;
        }
    });
    if (best >= 0) return best;
    const aim = angleTo(o, { x: o.x + dir.x, y: o.y + dir.y });
    let bestGap = slack;
    rects.forEach((r, i) => {
        const gap = angleGap(aim, angleTo(o, centre(r)));
        if (gap <= bestGap) {
            bestGap = gap;
            best = i;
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
