/**
 * "Chip ủi tuyết trên Game9K" — Chip's snow plow on the home page (owner's idea, 19/12/2026;
 * every tile on the screen and a plow that slows down evenly, 20/12/2026). Loaded only by
 * ./loader.tsx, after the page is up and the phone is idle; never part of the home page's first load.
 *
 * Every game tile on the screen frosts over and turns into a clear, glittering block of ice. Chip
 * drives the snow plow down from the search bar and plows the rows one after the other like a
 * snake: along the first row, down the edge, back along the next row… The ice melts behind the
 * blade and each cleared tile says "Chơi game này nha!" for a moment. The plow starts fast and
 * slows down evenly; on the last tile the suggestion stays, the plow stops, Chip jumps out of it,
 * climbs into the 9KShip, and the ship tilts 45° to the left and flies off where its nose points.
 *
 * Rules kept (docs/quy-tac 01 P2, P6; skills game9k-player-delight, game9k-fast-load):
 *  - the game comes first: every layer here lets taps through (pointer-events: none), so a frozen
 *    tile is still one tap from its game; only the suggestion bubbles take taps;
 *  - no pressure: no countdown, no "sắp mất"; a round lasts ~28–31 seconds and repeats after a
 *    5-second rest (owner 20/12/2026, also on every reload); Esc ends it for the page
 *    view, and a scroll, a resize or a tab switch ends the round at once, leaving nothing behind;
 *  - light: plain DOM and the Web Animations API on transform, opacity and clip-path only; the
 *    whole route is planned once, the plow is one animation, and one timer drives the snow spray
 *    and the bubbles for every tile (no timer per tile); five small SVGs loaded only now; no library.
 */

export interface SnowShowText {
    cta: string;
    label: string;
}

/** Where the 9KShip flies off at the end: tilted 45° that way, nose up, along its nose. */
export type FlyDirection = 'left' | 'right';

export interface SnowShowOptions {
    /** Fixed for tests and screenshots; otherwise drawn 50/50 for each round. Decoration only: no reward hangs on it. */
    direction?: FlyDirection;
}

export interface Box {
    left: number;
    top: number;
    width: number;
    height: number;
}

export interface Point {
    x: number;
    y: number;
}

/**
 * The plow's speed, px per ms, on a 1440px-wide screen: fast at the start, slow on the last tile.
 * Owner 20/12/2026: half the first speed (0.9 → 0.3), on laptops and phones alike.
 */
export const V_START = 0.45;
export const V_END = 0.15;

/**
 * The speed falls linearly with the distance driven (s from 0 to the route's length L):
 *
 *     v(s) = v0 + (v1 − v0) · s / L
 *
 * so the time to reach s is the integral of ds / v(s):
 *
 *     t(s) = L / (v0 − v1) · ln(v0 / v(s))
 *
 * Two stretches of the same length therefore take longer the later they come.
 */
export const speedAt = (s: number, length: number, v0 = V_START, v1 = V_END): number => v0 + (v1 - v0) * (length > 0 ? s / length : 0);
export const timeAt = (s: number, length: number, v0 = V_START, v1 = V_END): number =>
    Math.abs(v0 - v1) < 1e-9 ? s / v0 : (length / (v0 - v1)) * Math.log(v0 / speedAt(s, length, v0, v1));

/**
 * Smaller screens get a slower plow, so a phone's few tiles still make a show you can follow:
 * px per ms scale with the screen's width, from 35% on a phone up to 100% from 1440px.
 */
export const speedScale = (viewportWidth: number): number => Math.min(1, Math.max(0.35, viewportWidth / 1440));

/**
 * At most this many tiles. A round, measured (forced, real time): 1440×900, 12 tiles, 31.2 s
 * (it was 17.5 s at the first speed); 390×844, 5 tiles, 28.1 s (was 15.9 s).
 */
export const maxTiles = (viewportWidth: number): number => (viewportWidth < 640 ? 8 : 12);

/** Tiles whose tops are this close (px) belong to the same row. */
const ROW_SLACK = 14;

/** Groups tiles into rows (top to bottom), each row left to right. Returns indexes into `boxes`. */
export function rowsOf(boxes: Box[]): number[][] {
    const order = boxes.map((_, i) => i).sort((a, b) => boxes[a].top - boxes[b].top || boxes[a].left - boxes[b].left);
    const rows: number[][] = [];
    for (const i of order) {
        const row = rows[rows.length - 1];
        if (row && Math.abs(boxes[row[0]].top - boxes[i].top) <= ROW_SLACK) row.push(i);
        else rows.push([i]);
    }
    for (const row of rows) row.sort((a, b) => boxes[a].left - boxes[b].left);
    return rows;
}

export interface PlanOptions {
    /** Plow picture size. */
    plowW: number;
    plowH: number;
    /** The visible part of the page, in page coordinates. */
    view: Box;
    v0?: number;
    v1?: number;
}

export interface Plan {
    /** The plow's centre along the route, with the time (ms from the start of the drive) and facing (1 = right). */
    frames: { x: number; y: number; t: number; face: 1 | -1 }[];
    /** When the blade crosses each tile: the melt goes from `from` (already cleared share) to 1, between t0 and t1. */
    crossings: { tile: number; t0: number; t1: number; dir: 1 | -1; from: number }[];
    /** Tiles in the order they are plowed. */
    order: number[];
    length: number;
    total: number;
}

/**
 * The whole route, planned before the plow moves: from `start`, down to the gap above the first
 * row, along it to its edge, down to the row's middle line, then each row in turn, alternating
 * direction (a snake). Rows are crossed along their middle line (that is the plowing); moves
 * between rows are vertical, at the screen's edge beyond the tiles; nothing goes diagonally.
 */
export function planRoute(boxes: Box[], start: Point, opts: PlanOptions): Plan {
    const { plowW: W, plowH: H, view } = opts;
    const v0 = opts.v0 ?? V_START;
    const v1 = opts.v1 ?? V_END;
    const rows = rowsOf(boxes);
    // The plow may hang 40% off the screen at a turn, never more: on a phone the margins are narrow.
    const minX = view.left + W / 2 - W * 0.4;
    const maxX = view.left + view.width - W / 2 + W * 0.4;
    const clampX = (x: number) => Math.min(maxX, Math.max(minX, x));
    const left = (row: number[]) => Math.min(...row.map((i) => boxes[i].left));
    const right = (row: number[]) => Math.max(...row.map((i) => boxes[i].left + boxes[i].width));
    const line = (row: number[]) => Math.min(...row.map((i) => boxes[i].top + boxes[i].height / 2));

    type Leg = { to: Point; row?: number; dir?: 1 | -1 };
    const legs: Leg[] = [];
    let at: Point = { ...start };
    const go = (to: Point, row?: number, dir?: 1 | -1) => {
        if (Math.abs(to.x - at.x) < 0.5 && Math.abs(to.y - at.y) < 0.5) return;
        legs.push({ to, row, dir });
        at = to;
    };
    if (rows.length) {
        const first = rows[0];
        const top = Math.min(...first.map((i) => boxes[i].top));
        const lane = Math.max(start.y, top - H / 2 - 6);
        const entry = clampX(left(first) - W / 2 - 4);
        go({ x: at.x, y: lane });
        go({ x: entry, y: lane });
        rows.forEach((row, r) => {
            const dir: 1 | -1 = r % 2 === 0 ? 1 : -1;
            const next = rows[r + 1];
            const y = line(row);
            go({ x: at.x, y });
            // Turn beyond this row's edge and the next one's, so the way down passes no tile face.
            const turn =
                dir > 0
                    ? clampX(Math.max(right(row), next ? right(next) : -Infinity) + W / 2 + 4)
                    : clampX(Math.min(left(row), next ? left(next) : Infinity) - W / 2 - 4);
            go({ x: turn, y }, r, dir);
        });
    }

    // Arc lengths, cut into short pieces so the piecewise-linear animation follows the slowing down.
    const PIECE = 40;
    let s = 0;
    let face: 1 | -1 = start.x <= (legs[0]?.to.x ?? start.x) ? 1 : -1;
    const points: { x: number; y: number; s: number; face: 1 | -1 }[] = [{ x: start.x, y: start.y, s: 0, face }];
    const passes: { row: number; dir: 1 | -1; s0: number; from: Point; to: Point }[] = [];
    let from = { ...start };
    for (const leg of legs) {
        const dx = leg.to.x - from.x;
        const dy = leg.to.y - from.y;
        const d = Math.hypot(dx, dy);
        if (Math.abs(dx) > 0.5) {
            const nf: 1 | -1 = dx > 0 ? 1 : -1;
            if (nf !== face) {
                face = nf;
                points.push({ x: from.x, y: from.y, s, face });
            }
        }
        if (leg.row !== undefined && leg.dir) passes.push({ row: leg.row, dir: leg.dir, s0: s, from: { ...from }, to: { ...leg.to } });
        const n = Math.max(1, Math.ceil(d / PIECE));
        for (let k = 1; k <= n; k++) points.push({ x: from.x + (dx * k) / n, y: from.y + (dy * k) / n, s: s + (d * k) / n, face });
        s += d;
        from = { ...leg.to };
    }
    const length = s;
    const time = (x: number) => timeAt(x, length, v0, v1);
    const frames = points.map((p) => ({ x: p.x, y: p.y, t: time(p.s), face: p.face }));

    const crossings: Plan['crossings'] = [];
    const order: number[] = [];
    for (const pass of passes) {
        const { dir } = pass;
        const bladeA = pass.from.x + (dir * W) / 2;
        const bladeB = pass.to.x + (dir * W) / 2;
        const tiles = dir > 0 ? rows[pass.row] : [...rows[pass.row]].reverse();
        for (const i of tiles) {
            const b = boxes[i];
            const enter = dir > 0 ? b.left : b.left + b.width;
            const leave = dir > 0 ? b.left + b.width : b.left;
            // Distance along the pass at which the blade reaches each edge (0 if it starts beyond it).
            const dEnter = Math.max(0, (enter - bladeA) * dir);
            const dLeave = Math.min(Math.abs(bladeB - bladeA), Math.max(0, (leave - bladeA) * dir));
            const already = Math.min(1, Math.max(0, ((bladeA - enter) * dir) / b.width));
            const t0 = time(pass.s0 + dEnter);
            const t1 = Math.max(t0 + 1, time(pass.s0 + dLeave));
            crossings.push({ tile: i, t0, t1, dir, from: already });
            order.push(i);
        }
    }
    return { frames, crossings, order, length, total: time(length) };
}

const PLOW_SRC = '/brand/chip-fox/chip-snow-plow.svg';
/** The end: the plow without Chip, Chip on his own, the 9KShip waiting, then with Chip inside. */
const EMPTY_PLOW_SRC = '/brand/chip-fox/snow-plow-empty.svg';
const CHIP_SRC = '/brand/chip-fox/chip-cheer.svg';
const SHIP_SRC = '/brand/chip-fox/ship-9kship.svg';
const SHIP_CHIP_SRC = '/brand/chip-fox/chip-in-ship.svg';
/** Plow picture size by screen; its SVG is 232×166, the blade on the left. */
const plowSize = (vw: number) => {
    const w = vw < 640 ? 60 : 76;
    return { w, h: Math.round((w * 166) / 232) };
};
/** Chip on his own (chip-cheer.svg, 196×206) and the 9KShip (224 wide; 224 tall waiting, 256 with its flame). */
const endSizes = (vw: number) => {
    const chip = vw < 640 ? 34 : 50;
    const ship = vw < 640 ? 60 : 92;
    return { chipW: chip, chipH: Math.round((chip * 206) / 196), shipW: ship, shipH: Math.round((ship * 256) / 224) };
};

/** −1 for left (rotate −45°, x falls), +1 for right (rotate +45°, x grows); y always falls (up). */
export const flySign = (direction: FlyDirection): -1 | 1 => (direction === 'left' ? -1 : 1);

/**
 * How far (along each axis) the ship at `box` must fly up and to the chosen side, 45° along its
 * nose, to be off the screen `view` (page coordinates): past the top or past that side, whichever
 * comes first, plus a margin for the tilted picture.
 */
export function flyDistance(direction: FlyDirection, box: Box, view: Box): number {
    const toSide = direction === 'left' ? box.left + box.width - view.left : view.left + view.width - box.left;
    const toTop = box.top + box.height - view.top;
    return Math.max(0, Math.min(toSide, toTop)) + box.height * 0.6;
}

/**
 * A hop along a curve: keyframes for an element whose bottom centre goes from `a` to `b`, rising
 * `lift` px above the higher end at the top of the arc (a parabola, sampled so a linear easing follows it).
 */
export function hop(a: Point, b: Point, lift: number, w: number, h: number, scale: [number, number] = [1, 1]): Keyframe[] {
    const N = 8;
    const peak = Math.min(a.y, b.y) - lift;
    return Array.from({ length: N + 1 }, (_, k) => {
        const u = k / N;
        // y(u) through a (u = 0), b (u = 1) and the peak, as a quadratic.
        const x = a.x + (b.x - a.x) * u;
        const top = (peak - (a.y + b.y) / 2) * 4 * u * (1 - u);
        const y = a.y + (b.y - a.y) * u + top;
        const sc = scale[0] + (scale[1] - scale[0]) * u;
        return { transform: `translate(${x - w / 2}px,${y - h}px) scale(${sc})`, offset: u };
    });
}
/** A suggestion stays this long on a tile just cleared; the last one stays until Chip has flown. */
const BUBBLE_MS = 1500;
/** A tile counts when at least this share of it shows between the top bar and the screen's bottom. */
const SHOWN = 0.6;

// No "Bỏ qua" button (owner 20/12/2026): the bottom corners stay free for the 9KShip and Chip's chat; Esc ends the show.
const css = `
.g9k-snow{position:absolute;left:0;top:0;width:100%;overflow:hidden;z-index:40;pointer-events:none}
.g9k-snow *{pointer-events:none}
.g9k-snow .ice{position:absolute;border-radius:14px;overflow:hidden;opacity:0;
background:linear-gradient(160deg,rgba(255,255,255,.26),rgba(186,230,253,.08) 45%,rgba(125,211,252,.16));
box-shadow:inset 0 0 0 2px rgba(255,255,255,.9),inset 0 7px 10px rgba(255,255,255,.5),inset 0 -9px 14px rgba(56,189,248,.32),inset 7px 0 10px rgba(255,255,255,.22),0 0 16px rgba(125,211,252,.65),0 6px 16px rgba(14,116,144,.22)}
.g9k-snow .ice::before{content:"";position:absolute;inset:0;background:linear-gradient(115deg,transparent 34%,rgba(255,255,255,.6) 46%,rgba(224,242,254,.25) 52%,transparent 60%);transform:translateX(-110%);animation:g9k-glint 2.2s ease-in-out .5s infinite}
.g9k-snow .ice::after{content:"";position:absolute;left:7%;top:6%;width:44%;height:26%;border-radius:50%;background:linear-gradient(180deg,rgba(255,255,255,.8),rgba(255,255,255,0));transform:rotate(-8deg)}
.g9k-snow .frost{position:absolute;inset:0;background:radial-gradient(circle at 0 0,rgba(255,255,255,.75),transparent 26%),radial-gradient(circle at 100% 100%,rgba(255,255,255,.6),transparent 24%),radial-gradient(circle at 100% 0,rgba(224,242,254,.55),transparent 18%)}
.g9k-snow .cap{position:absolute;left:5%;right:5%;top:-3px;height:11%;min-height:8px;border-radius:0 0 50% 50%/0 0 100% 100%;background:#fff;box-shadow:0 2px 4px rgba(14,116,144,.2)}
.g9k-snow .spark{position:absolute;color:#fff;line-height:1;animation:g9k-twinkle 1.4s ease-in-out infinite}
.g9k-snow .flake{position:absolute;width:7px;height:7px;border-radius:50%;background:#fff;box-shadow:0 0 4px #e0f2fe}
.g9k-snow img{position:absolute;display:block;user-select:none}
.g9k-snow .bubble{position:absolute;pointer-events:auto;display:inline-flex;align-items:center;gap:6px;min-height:44px;max-width:min(78vw,260px);padding:8px 14px;border-radius:999px;background:var(--color_accent,#2563eb);color:#fff;font:600 14px/1.25 system-ui,sans-serif;text-decoration:none;white-space:nowrap;box-shadow:0 6px 18px rgba(0,0,0,.28)}
.g9k-snow .bubble:focus-visible{outline:2px solid #fff;outline-offset:2px}
@keyframes g9k-glint{to{transform:translateX(100%)}}
@keyframes g9k-twinkle{0%,100%{opacity:.15;transform:scale(.5) rotate(0)}50%{opacity:1;transform:scale(1.15) rotate(45deg)}}
`;

/** The top of the visible page: below the fixed site bar (its height differs on phones and laptops). */
const barBottom = () => {
    const bar = document.querySelector('[data-testid="site-bar"]');
    const r = bar?.getBoundingClientRect();
    return r && r.bottom > 0 ? r.bottom : 0;
};

/**
 * The part of a tile on the screen, in page coordinates, or null when less than SHOWN of it is.
 * A tile partly under the bar, the screen's bottom or a rail's edge still counts if most of it shows.
 */
function shownBox(el: Element, top: number): Box | null {
    const r = el.getBoundingClientRect();
    if (r.width < 24 || r.height < 24) return null;
    const l = Math.max(0, r.left);
    const t = Math.max(top, r.top);
    const rr = Math.min(window.innerWidth, r.right);
    const b = Math.min(window.innerHeight, r.bottom);
    if (rr <= l || b <= t) return null;
    if (((rr - l) * (b - t)) / (r.width * r.height) < SHOWN) return null;
    // A rail clips its cards: keep only what its scroller lets show.
    let box = { l, t, r: rr, b };
    for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
        const ov = getComputedStyle(p).overflowX;
        if (ov === 'auto' || ov === 'scroll' || ov === 'hidden') {
            const q = p.getBoundingClientRect();
            box = { l: Math.max(box.l, q.left), t: box.t, r: Math.min(box.r, q.right), b: box.b };
        }
    }
    if ((box.r - box.l) / r.width < SHOWN) return null;
    return { left: box.l + window.scrollX, top: box.t + window.scrollY, width: box.r - box.l, height: box.b - box.t };
}

/**
 * Where the plow starts: under the search field (or the phone's search button), marked
 * `data-snow-start` in the navbar, so a new button next to it cannot move the start; else the top middle.
 */
function startPoint(plowH: number): Point {
    const el = Array.from(document.querySelectorAll('[data-snow-start]')).find((e) => {
        const r = e.getBoundingClientRect();
        return r.width > 0 && r.height > 0 && r.bottom > 0;
    });
    if (el) {
        const r = el.getBoundingClientRect();
        return { x: r.left + window.scrollX + r.width / 2, y: r.bottom + window.scrollY + plowH / 2 + 4 };
    }
    return { x: window.scrollX + window.innerWidth / 2, y: window.scrollY + barBottom() + plowH / 2 + 4 };
}

/** A tile's game link: the tile itself, or the link inside a card marked as a whole. */
const linkOf = (tile: HTMLElement): string => (tile instanceof HTMLAnchorElement ? tile.href : (tile.querySelector('a[href]') as HTMLAnchorElement | null)?.href ?? '');

interface Round {
    /** Resolves true when the round played to its end, false when it was stopped. */
    done: Promise<boolean>;
    stop: () => void;
    startY: number;
}

/**
 * One round: freeze every tile on the screen, plow them all, fly off. Null when there is nothing to
 * plow. A round only draws; the events that end it (scroll, resize, tab, Esc) are the loop's, below.
 */
function playRound(text: SnowShowText, direction: FlyDirection): Round | null {
    const vw = window.innerWidth;
    const top = barBottom();
    const found: { tile: HTMLElement; box: Box }[] = [];
    for (const tile of Array.from(document.querySelectorAll<HTMLElement>('[data-snow-tile]'))) {
        // A card marked as a whole contains no other marked tile; skip a marked link inside a marked card.
        if (tile.parentElement?.closest('[data-snow-tile]')) continue;
        const box = shownBox(tile, top);
        if (box && linkOf(tile)) found.push({ tile, box });
    }
    if (!found.length) return null;
    // Keep the first tiles in reading order, up to the limit.
    const rows = rowsOf(found.map((f) => f.box));
    const tiles = rows.flat().slice(0, maxTiles(vw)).map((i) => found[i]);

    const { w: PLOW_W, h: PLOW_H } = plowSize(vw);
    const k = speedScale(vw);
    const plan = planRoute(
        tiles.map((t) => t.box),
        startPoint(PLOW_H),
        { plowW: PLOW_W, plowH: PLOW_H, view: { left: window.scrollX, top: window.scrollY + top, width: vw, height: window.innerHeight - top }, v0: V_START * k, v1: V_END * k },
    );

    const root = document.createElement('div');
    root.className = 'g9k-snow';
    root.setAttribute('role', 'region');
    root.setAttribute('aria-label', text.label);
    root.dataset.testid = 'snow-show';
    root.dataset.tiles = String(tiles.length);
    // As tall as the page and clipped, so neither the plow at a turn nor the ship makes the page scroll sideways.
    root.style.height = `${document.documentElement.scrollHeight}px`;
    document.body.appendChild(root);

    const running = new Set<Animation>();
    const timers = new Set<number>();
    let stopped = false;
    let done: (shown: boolean) => void = () => undefined;
    const finished = new Promise<boolean>((resolve) => (done = resolve));

    const startY = window.scrollY;
    const stop = (played = false) => {
        if (stopped) return;
        stopped = true;
        window.clearInterval(loop);
        for (const id of timers) window.clearTimeout(id);
        timers.clear();
        // Every animation of the round goes with it, finished ones held by fill too: nothing piles up over rounds.
        for (const a of running) a.cancel();
        for (const a of root.getAnimations({ subtree: true })) a.cancel();
        running.clear();
        root.remove();
        done(played);
    };


    const play = (el: Element, frames: Keyframe[], options: KeyframeAnimationOptions): Animation | null => {
        if (stopped) return null;
        const a = el.animate(frames, { fill: 'forwards', ...options });
        running.add(a);
        a.finished.then(
            () => void running.delete(a),
            () => undefined,
        );
        return a;
    };
    const after = (a: Animation | null) => (a ? a.finished.then(() => undefined, () => undefined) : Promise.resolve());
    const wait = (ms: number) =>
        new Promise<void>((r) => {
            const id = window.setTimeout(() => (timers.delete(id), r()), ms);
            timers.add(id);
        });

    // 1. Every tile gets cold, then freezes into a clear, glittering block (a short ripple across them).
    const sparks = vw < 640 ? 4 : 7;
    const ices = tiles.map(({ box: b }, i) => {
        const ice = document.createElement('div');
        ice.className = 'ice';
        ice.dataset.testid = 'snow-ice';
        Object.assign(ice.style, { left: `${b.left}px`, top: `${b.top}px`, width: `${b.width}px`, height: `${b.height}px` });
        const frost = document.createElement('span');
        frost.className = 'frost';
        const cap = document.createElement('span');
        cap.className = 'cap';
        ice.append(frost, cap);
        // Sparkles of different sizes and tints (white, ice blue, a candy pink), each on its own beat.
        for (const [x, y, d, size, glow] of ([
            [14, 30, 0, 14, '#bae6fd'], [70, 16, 0.35, 10, '#fbcfe8'], [42, 60, 0.7, 16, '#e0f2fe'], [86, 66, 0.2, 11, '#a5f3fc'],
            [28, 80, 0.9, 9, '#fbcfe8'], [58, 38, 0.55, 8, '#ffffff'], [90, 30, 1.1, 9, '#bae6fd'],
        ] as const).slice(0, sparks)) {
            const s = document.createElement('span');
            s.className = 'spark';
            s.textContent = '✦';
            Object.assign(s.style, { left: `${x}%`, top: `${y}%`, fontSize: `${size}px`, textShadow: `0 0 6px ${glow}, 0 0 12px ${glow}`, animationDelay: `${d + i * 0.15}s` });
            ice.appendChild(s);
        }
        root.appendChild(ice);
        play(ice, [
            { opacity: 0, transform: 'scale(1.06)' },
            { opacity: 0.45, transform: 'scale(1.03)', offset: 0.45 },
            { opacity: 1, transform: 'scale(1)' },
        ], { duration: 1200, delay: Math.min(i * 90, 600), easing: 'ease-out' });
        return ice;
    });
    const FREEZE_MS = 1900;

    // 2. The plow: one animation over the whole planned route (the slowing down is in its keyframes).
    const plow = document.createElement('img');
    plow.src = PLOW_SRC;
    // The end scene's pictures load now, during the round, so they are ready when Chip jumps.
    for (const src of [EMPTY_PLOW_SRC, CHIP_SRC, SHIP_SRC, SHIP_CHIP_SRC]) Object.assign(new Image(), { src });
    plow.alt = '';
    plow.width = PLOW_W;
    plow.height = PLOW_H;
    plow.dataset.testid = 'snow-plow';
    const at = (f: { x: number; y: number; face: 1 | -1 }) => `translate(${f.x - PLOW_W / 2}px,${f.y - PLOW_H / 2}px) scaleX(${-f.face})`;
    Object.assign(plow.style, { width: `${PLOW_W}px`, height: `${PLOW_H}px`, left: '0px', top: '0px', transform: at(plan.frames[0]) });
    root.appendChild(plow);
    const total = Math.max(1, plan.total);
    const drive = play(
        plow,
        plan.frames.map((f) => ({ transform: at(f), offset: Math.min(1, f.t / total) })),
        { duration: total, delay: FREEZE_MS, easing: 'linear' },
    );

    // 3. Each tile's ice melts behind the blade, timed from the plan (clip-path from the blade's side).
    const clip = (dir: 1 | -1, f: number) => (dir > 0 ? `inset(0 0 0 ${f * 100}%)` : `inset(0 ${f * 100}% 0 0)`);
    for (const c of plan.crossings) {
        play(ices[c.tile], [{ clipPath: clip(c.dir, c.from) }, { clipPath: clip(c.dir, 1) }], { duration: c.t1 - c.t0, delay: FREEZE_MS + c.t0, easing: 'linear' });
    }

    const bubbleAt = (tile: HTMLElement, b: Box, last: boolean) => {
        const a = document.createElement('a');
        a.className = 'bubble';
        a.href = linkOf(tile);
        a.dataset.testid = 'snow-cta';
        const title = tile.dataset.snowTitle ?? '';
        a.textContent = `▶ ${text.cta}`;
        if (title) a.setAttribute('aria-label', `${text.cta} ${title}`);
        root.appendChild(a);
        const w = a.offsetWidth;
        let x = b.left + b.width / 2 - w / 2;
        if (last) {
            // The last one stays through the end scene: beside the plow, not over it, so Chip's jump shows.
            const end = plan.frames[plan.frames.length - 1];
            x = end.face > 0 ? Math.min(x, end.x - PLOW_W / 2 - 6 - w) : Math.max(x, end.x + PLOW_W / 2 + 6);
        }
        const left = Math.min(Math.max(window.scrollX + 8, x), window.scrollX + window.innerWidth - w - 8);
        Object.assign(a.style, { left: `${left}px`, top: `${b.top + b.height / 2 - 22}px` });
        const pop = { opacity: 1, transform: 'translateY(0) scale(1)' };
        const anim = last
            ? play(a, [{ opacity: 0, transform: 'translateY(8px) scale(.9)' }, pop], { duration: 260, easing: 'ease-out' })
            : play(a, [{ opacity: 0, transform: 'translateY(8px) scale(.9)' }, { ...pop, offset: 0.15 }, { ...pop, offset: 0.75 }, { opacity: 0, transform: 'translateY(-6px) scale(.96)' }], { duration: BUBBLE_MS, easing: 'ease-out' });
        if (!last) void after(anim).then(() => a.remove());
    };

    // 4. One timer for every tile: the snow spray at the blade while it plows, and each bubble when its tile is clear.
    const pending = [...plan.crossings].sort((a, b) => a.t1 - b.t1);
    const lastTile = plan.crossings[plan.crossings.length - 1]?.tile;
    let fi = 0;
    const blade = (t: number): Point | null => {
        while (fi < plan.frames.length - 2 && plan.frames[fi + 1].t < t) fi++;
        const a = plan.frames[fi];
        const b = plan.frames[fi + 1] ?? a;
        const u = b.t > a.t ? Math.min(1, Math.max(0, (t - a.t) / (b.t - a.t))) : 1;
        return { x: a.x + (b.x - a.x) * u + (b.face * PLOW_W) / 2, y: a.y + (b.y - a.y) * u + PLOW_H * 0.2 };
    };
    const spray = (p: Point) => {
        for (let n = 0; n < 3; n++) {
            const f = document.createElement('span');
            f.className = 'flake';
            Object.assign(f.style, { left: `${p.x}px`, top: `${p.y}px` });
            root.appendChild(f);
            const dx = (Math.random() * 2 - 1) * 30;
            const dy = -16 - Math.random() * 28;
            void after(play(f, [{ transform: 'translate(0,0)', opacity: 1 }, { transform: `translate(${dx}px,${dy}px)`, opacity: 0 }], { duration: 650, easing: 'ease-out' })).then(() => f.remove());
        }
    };
    const loop = window.setInterval(() => {
        if (stopped || !drive) return;
        const t = Number(drive.currentTime ?? 0) - FREEZE_MS;
        if (t < 0) return;
        const plowing = plan.crossings.some((c) => t >= c.t0 && t <= c.t1);
        if (plowing) {
            const p = blade(t);
            if (p) spray(p);
        }
        while (pending.length && pending[0].t1 <= t) {
            const c = pending.shift()!;
            ices[c.tile].remove();
            bubbleAt(tiles[c.tile].tile, tiles[c.tile].box, c.tile === lastTile);
        }
    }, 120);

    void (async () => {
        await after(drive);
        if (stopped) return;
        // Whatever the timer had not reached yet (it ticks every 120 ms).
        for (const c of pending.splice(0)) {
            ices[c.tile].remove();
            bubbleAt(tiles[c.tile].tile, tiles[c.tile].box, c.tile === lastTile);
        }
        window.clearInterval(loop);
        // The end (owner 20/12/2026): the last suggestion stays. The plow stops for good; the 9KShip
        // comes down beside it; Chip jumps out of the plow along a curve, climbs up the ship and in,
        // and the ship lifts off, tilts 45° to the left (nose up and left: rotate −45°) and flies off
        // where its nose points. Transform and opacity only, in the show's layer that lets taps through.
        await wait(400);
        if (stopped) return;
        const end = plan.frames[plan.frames.length - 1];
        const face = end.face;
        const { chipW, chipH, shipW, shipH } = endSizes(vw);
        // Chip's seat in the plow (the SVG faces left; facing right it is mirrored).
        const seat = { x: end.x - face * 0.103 * PLOW_W, y: end.y - PLOW_H / 2 + 0.33 * PLOW_H };
        // The ship stands on the plow's roof line, behind it (the side the plow came from), inside the screen.
        const side = -face;
        const ground = end.y - PLOW_H / 2 - 2;
        const sx = Math.min(Math.max(seat.x + side * shipW * 0.85, window.scrollX + shipW / 2 + 6), window.scrollX + vw - shipW / 2 - 6);
        const shipX = sx - shipW / 2;
        const shipY = ground - shipW * 0.91;
        const ship = document.createElement('div');
        ship.dataset.testid = 'snow-ship';
        // Above the suggestion bubbles, like the plow from now on (both let taps through).
        plow.style.zIndex = '1';
        Object.assign(ship.style, { zIndex: '2', position: 'absolute', left: '0px', top: '0px', width: `${shipW}px`, height: `${shipH}px`, transformOrigin: '50% 40%', opacity: '0', transform: `translate(${shipX}px,${shipY - 60}px)` });
        const waiting = document.createElement('img');
        waiting.src = SHIP_SRC;
        waiting.alt = '';
        Object.assign(waiting.style, { width: `${shipW}px`, height: `${shipW}px`, left: '0px', top: '0px' });
        const boarded = document.createElement('img');
        boarded.src = SHIP_CHIP_SRC;
        boarded.alt = '';
        Object.assign(boarded.style, { width: `${shipW}px`, height: `${shipH}px`, left: '0px', top: '0px', opacity: '0' });
        ship.append(waiting, boarded);
        root.appendChild(ship);
        root.dataset.scene = 'ship';
        await after(play(ship, [
            { opacity: 0, transform: `translate(${shipX}px,${shipY - 60}px)` },
            { opacity: 1, transform: `translate(${shipX}px,${shipY - 20}px)`, offset: 0.4 },
            { opacity: 1, transform: `translate(${shipX}px,${shipY}px)` },
        ], { duration: 650, easing: 'ease-out' }));
        if (stopped) return;

        // Chip jumps out: the plow is empty now, Chip springs up and lands on the ship's near fin.
        const chip = document.createElement('img');
        chip.src = CHIP_SRC;
        chip.alt = '';
        chip.dataset.testid = 'snow-chip';
        const fin = { x: sx - side * 0.3 * shipW, y: ground - 0.06 * shipW };
        const from = { x: seat.x, y: seat.y + chipH * 0.55 };
        Object.assign(chip.style, { zIndex: '2', width: `${chipW}px`, height: `${chipH}px`, left: '0px', top: '0px', transformOrigin: '50% 100%', transform: hop(from, from, 0, chipW, chipH)[0].transform as string });
        plow.src = EMPTY_PLOW_SRC;
        root.appendChild(chip);
        root.dataset.scene = 'jump';
        await after(play(chip, hop(from, fin, Math.max(26, chipH * 0.9), chipW, chipH), { duration: 700, easing: 'linear' }));
        if (stopped) return;
        // A little squash on landing.
        const landed = hop(fin, fin, 0, chipW, chipH)[0].transform as string;
        await after(play(chip, [{ transform: landed }, { transform: `${landed} scale(1.12,.86)`, offset: 0.4 }, { transform: landed }], { duration: 220, easing: 'ease-out' }));
        if (stopped) return;

        // Chip climbs: two hops up the hull to the porthole, then in.
        root.dataset.scene = 'climb';
        const port = { x: sx, y: shipY + 0.4375 * shipW };
        const mid = { x: sx - side * 0.2 * shipW, y: (fin.y + port.y) / 2 + chipH * 0.25 };
        await after(play(chip, hop(fin, mid, 10, chipW, chipH), { duration: 380, easing: 'linear' }));
        if (stopped) return;
        const inside = { x: port.x, y: port.y + chipH * 0.35 };
        const climb = hop(mid, inside, 8, chipW, chipH, [1, 0.45]).map((f) => ({ ...f, opacity: Math.min(1, (1 - Number(f.offset)) / 0.4) }));
        await after(play(chip, climb, { duration: 420, easing: 'linear' }));
        if (stopped) return;
        chip.remove();
        // Chip shows in the porthole; the engine lights.
        root.dataset.scene = 'boarded';
        play(waiting, [{ opacity: 1 }, { opacity: 0 }], { duration: 250 });
        await after(play(boarded, [{ opacity: 0 }, { opacity: 1 }], { duration: 250 }));
        if (stopped) return;
        await wait(350);
        if (stopped) return;

        // Lift-off, the tilt 45° to the chosen side (left: −45°, nose up and left; right: +45°, nose
        // up and right), then off along the nose, out past the top or that side of the screen.
        root.dataset.scene = 'fly';
        root.dataset.direction = direction;
        const k = flySign(direction);
        const tilt = `rotate(${k * 45}deg)`;
        const up = shipY - 26;
        const d = flyDistance(direction, { left: shipX, top: up, width: shipW, height: shipH }, { left: window.scrollX, top: window.scrollY, width: vw, height: window.innerHeight });
        const along = (f: number) => `translate(${shipX + k * f}px,${up - f}px) ${tilt}`;
        await after(play(ship, [
            { transform: `translate(${shipX}px,${shipY}px) rotate(0deg)` },
            { transform: `translate(${shipX}px,${up}px) rotate(0deg)`, offset: 0.55, easing: 'ease-in-out' },
            { transform: along(6) },
        ], { duration: 900, easing: 'ease-out' }));
        if (stopped) return;
        await after(play(ship, [
            { opacity: 1, transform: along(6) },
            { opacity: 1, transform: along(d * 0.75), offset: 0.8 },
            { opacity: 0, transform: along(d) },
        ], { duration: Math.min(1700, Math.max(900, d * 1.4)), easing: 'ease-in' }));
        if (stopped) return;
        await wait(1500);
        stop(true);
    })();

    return { done: finished, stop: () => stop(false), startY };
}

/** Rest between two rounds, and the wait after a scroll, a resize or coming back to the tab. */
export const REST_MS = 5000;

export interface SnowShow {
    /** Stops for good and removes everything (leaving the home page). */
    dispose: () => void;
}

/**
 * "Chip ủi tuyết trên Game9K" in a loop (owner 20/12/2026): when a round has plowed every tile,
 * Chip flies off, rests REST_MS, then the tiles on the screen freeze again and a new round starts,
 * slowing down evenly like the first.
 *  - Esc: no more rounds for this page view (a reload starts it again);
 *  - a scroll ends the round and clears it; a new one starts once the player has stayed at the
 *    top of the page for REST_MS;
 *  - tab hidden: stop; back on the tab, REST_MS, then again;
 *  - a real resize (not the phone's address bar): stop, REST_MS, then again on the new layout;
 *  - less motion asked for (also if switched on meanwhile): nothing.
 * Between rounds nothing of the show is left in the page: no element, no animation, no timer but one.
 */
export function startSnowPlow(text: SnowShowText, options: SnowShowOptions = {}): SnowShow {
    const style = document.createElement('style');
    style.textContent = css;
    document.head.appendChild(style);
    const calm = matchMedia('(prefers-reduced-motion: reduce)');
    let round: Round | null = null;
    let timer = 0;
    let disposed = false;
    let w0 = window.innerWidth;
    let h0 = window.innerHeight;

    const abort = () => {
        round?.stop();
        round = null;
    };
    const later = (ms: number) => {
        window.clearTimeout(timer);
        timer = disposed ? 0 : window.setTimeout(begin, ms);
    };
    const begin = () => {
        timer = 0;
        if (disposed || round || document.visibilityState !== 'visible' || calm.matches || window.scrollY > 40) return;
        // 9KShip ở góc is busy (aiming, a star in flight, its result open): never both at once.
        if (document.documentElement.hasAttribute('data-chip-ship')) return later(REST_MS);
        // Left or right, 50/50 for every round (owner 20/12/2026), unless fixed (tests, shots).
        const r = playRound(text, options.direction ?? (Math.random() < 0.5 ? 'left' : 'right'));
        if (!r) return;
        round = r;
        void r.done.then((played) => {
            if (round !== r) return;
            round = null;
            if (played) later(REST_MS);
        });
    };
    const onScroll = () => {
        if (round && Math.abs(window.scrollY - round.startY) <= 24) return;
        abort();
        // Every scroll restarts the wait: a new round only once the player stays at the top.
        later(REST_MS);
    };
    // A phone's address bar sliding in or out changes the height a little: only a real resize
    // (another width, or the height by more than the bar) counts. It used to stop the show on phones.
    const onResize = () => {
        if (Math.abs(window.innerWidth - w0) <= 1 && Math.abs(window.innerHeight - h0) <= 160) return;
        w0 = window.innerWidth;
        h0 = window.innerHeight;
        abort();
        later(REST_MS);
    };
    const onKey = (e: KeyboardEvent) => {
        if (e.key === 'Escape') dispose();
    };
    // The player touched the 9KShip (src/components/play/chip-ship): this round ends at once.
    const onShip = () => {
        abort();
        later(REST_MS);
    };
    const onVisibility = () => {
        abort();
        if (document.visibilityState === 'visible') later(REST_MS);
        else window.clearTimeout(timer);
    };
    function dispose() {
        if (disposed) return;
        disposed = true;
        abort();
        window.clearTimeout(timer);
        window.removeEventListener('scroll', onScroll);
        window.removeEventListener('resize', onResize);
        window.removeEventListener('keydown', onKey);
        window.removeEventListener('pagehide', dispose);
        window.removeEventListener('g9k:chip-ship', onShip);
        document.removeEventListener('visibilitychange', onVisibility);
        style.remove();
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    window.addEventListener('keydown', onKey);
    window.addEventListener('pagehide', dispose);
    window.addEventListener('g9k:chip-ship', onShip);
    document.addEventListener('visibilitychange', onVisibility);
    begin();
    return { dispose };
}
