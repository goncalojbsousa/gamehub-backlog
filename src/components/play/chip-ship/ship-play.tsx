'use client'

import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import Link from '@/src/components/locale-link';
import { splitLocalePath } from '@/src/lib/i18n/locale-path';
import { useLanguage } from '@/src/context/languageContext';
import { useRouter } from '@/src/lib/i18n/locale-router';
import { KID_ATTR } from '@/src/lib/catalog/minor-blocked';
import { aimFromPull, area, CORNER_GAIN, pullPoint, PULL_MAX, byAngle, centre, clip, exitPoint, pickAimed, powerOf, rangeOf, reachOf, SEEN_SHARE, type Point, type Rect } from './aim';
import { SHIP_BUSY_ATTR, SHIP_OUT, SHIP_REST_MS, type ShipGesture } from './gesture';

/**
 * 9KShip ở góc: the game, loaded on the first touch of the ship (chip-ship.tsx).
 *
 *  - Tap (chủ dự án 21/12/2026): a touch that does not pull, wherever the
 *    ship stands, picks one of the game tiles seen on the screen at random.
 *    A star flies in one straight line from the ship to it, the tile glows
 *    for DASH_GLOW_MS and the game opens (router.push, in the page's own
 *    language). One pick, one line: no hopping from tile to tile, nothing turning,
 *    no suspense. It picks a game to play; there is no prize and no stake, so
 *    it is not gambling. A touch elsewhere, Esc or blur on the way stops it
 *    and nothing opens. No tile on the screen: a note says so.
 *  - Out and back (chip-ship.tsx): the ship slides out of the corner when
 *    touched and aims from there (SHIP_OUT); a launch, a cancel or Esc sends
 *    it back. The pull is how far the finger moved since it went down
 *    (aim.ts pullPoint), counted CORNER_GAIN times when it went down in the
 *    corner: the ship sliding away from under a resting finger is never a
 *    pull, and the little room in the corner still reaches full power.
 *  - Aim: pull the ship back like a slingshot; a dotted line shows where the
 *    star will go. The longer the pull, the farther it flies (aim.ts,
 *    rangeOf): the band stretches, a ring round the ship fills and a ring on
 *    the line marks where the star comes down. The tile it will land on
 *    lights up; it flies over the nearer ones. Keys: ←↑ / →↓ go from tile to
 *    tile, + / − (or PageUp / PageDown) fly farther or nearer along the same
 *    line, Enter or Space launches, Esc stops.
 *  - Launch: a star with a short trail flies from the ship to that tile.
 *    Only tiles seen on the screen right now can be aimed at; scroll to aim at
 *    others. The drawing layer is one fixed canvas that lets every tap through.
 *  - Landed (after a pull or the keys): the tile glows, Chip waves, "Chơi game
 *    này" and "Phóng lại"; the player chooses. A star that finds no tile falls
 *    softly: nothing is lost, the player simply aims again.
 *  - Reduced motion: no canvas, no flight; a tap (or Enter / Space) picks a
 *    tile at random and opens its game at once.
 *  - Under 18 on this device (html[data-kid]): tiles of games marked `data-tp`
 *    (EMB-1) can never be aimed at, picked or lit.
 *
 * The only random thing is which tile a tap picks (Math.random, once, in
 * dash). Nothing is handed out: no score, no prize, no sound.
 */

export interface ShipPlayProps {
    gesture: ShipGesture;
    button: RefObject<HTMLButtonElement | null>;
}

const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)');

interface Tile {
    el: HTMLElement;
    href: string;
    title: string;
    rect: Rect;
}

type Bubble = { kind: 'none' } | { kind: 'empty' } | { kind: 'miss' } | { kind: 'hit'; tile: Tile };

type Mode = 'idle' | 'aim' | 'fly' | 'fall' | 'glow';

const GOLD = '#FBBF24';
const GOLD_DEEP = '#F59E0B';
/** The band and the power ring go from gold to deep orange as the pull grows. */
const TAUT = '#EA580C';
/** One press of + / − changes the power by this much. */
const POWER_STEP = 1 / 8;
const RANGE_UP = ['+', '=', 'PageUp'];
const RANGE_DOWN = ['-', 'PageDown'];

/** A colour between `a` and `b` (#rrggbb), k from 0 to 1. */
function mix(a: string, b: string, k: number): string {
    const n = (h: string, i: number) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16);
    return `rgb(${[0, 1, 2].map((i) => Math.round(n(a, i) + (n(b, i) - n(a, i)) * k)).join(', ')})`;
}
/** How long the tile a tap picked glows before its game opens. */
const DASH_GLOW_MS = 650;

/** Bottom of the fixed site bar: a tile under it is not seen. */
function barBottom(): number {
    const r = document.querySelector('[data-testid="site-bar"]')?.getBoundingClientRect();
    return r && r.bottom > 0 && r.bottom < window.innerHeight / 2 ? r.bottom : 0;
}

const viewBox = (): Rect => ({ left: 0, top: barBottom(), right: window.innerWidth, bottom: window.innerHeight });

const boxOf = (el: Element): Rect => {
    const b = el.getBoundingClientRect();
    return { left: b.left, top: b.top, right: b.right, bottom: b.bottom };
};

/** The part of `el` really on the screen: inside the window and every scrolling row around it. */
function seenRect(el: HTMLElement, view: Rect): Rect | null {
    const own = boxOf(el);
    const w = own.right - own.left;
    const h = own.bottom - own.top;
    if (w < 24 || h < 24) return null;
    let r = clip(own, view);
    for (let p = el.parentElement; r && p && p !== document.body; p = p.parentElement) {
        const cs = getComputedStyle(p);
        if (cs.overflowX !== 'visible' || cs.overflowY !== 'visible') r = clip(r, boxOf(p));
    }
    return r && area(r) >= SEEN_SHARE * w * h ? r : null;
}

function titleOf(el: HTMLElement, a: HTMLAnchorElement): string {
    const text =
        el.dataset.snowTitle ||
        a.getAttribute('aria-label') ||
        el.querySelector('img[alt]:not([alt=""])')?.getAttribute('alt') ||
        (a.textContent ?? '').replace(/\s+/g, ' ');
    return text.trim().slice(0, 80);
}

/** Game tiles seen on the screen now (the same marks the snow plow uses). */
function tilesOnScreen(): Tile[] {
    const view = viewBox();
    const kid = document.documentElement.hasAttribute(KID_ATTR);
    const out: Tile[] = [];
    for (const el of Array.from(document.querySelectorAll<HTMLElement>('[data-snow-tile]'))) {
        if (el.parentElement?.closest('[data-snow-tile]')) continue;
        // EMB-1: never a game a player under 18 may not open.
        if (kid && (el.closest('[data-tp]') || el.querySelector('[data-tp]'))) continue;
        const a = el instanceof HTMLAnchorElement ? el : el.querySelector<HTMLAnchorElement>('a[href]');
        const raw = a?.getAttribute('href') ?? '';
        if (!a || !raw.startsWith('/')) continue;
        // Without the language prefix: LocaleLink puts the page's own back (docs/nghiep-vu/52).
        const href = splitLocalePath(raw).path;
        const rect = seenRect(el, view);
        if (rect) out.push({ el, href, title: titleOf(el, a), rect });
    }
    return out;
}

function starPath(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
    ctx.beginPath();
    for (let i = 0; i < 10; i += 1) {
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        const k = i % 2 === 0 ? r : r * 0.45;
        ctx.lineTo(x + Math.cos(a) * k, y + Math.sin(a) * k);
    }
    ctx.closePath();
}

function roundRect(ctx: CanvasRenderingContext2D, r: Rect, rad: number) {
    const { left: x0, top: y0, right: x1, bottom: y1 } = r;
    const k = Math.min(rad, (x1 - x0) / 2, (y1 - y0) / 2);
    ctx.beginPath();
    ctx.moveTo(x0 + k, y0);
    ctx.arcTo(x1, y0, x1, y1, k);
    ctx.arcTo(x1, y1, x0, y1, k);
    ctx.arcTo(x0, y1, x0, y0, k);
    ctx.arcTo(x0, y0, x1, y0, k);
    ctx.closePath();
}

function glow(ctx: CanvasRenderingContext2D, r: Rect, strength: number) {
    ctx.save();
    ctx.lineWidth = 4;
    ctx.strokeStyle = GOLD;
    ctx.shadowColor = 'rgba(251, 191, 36, 0.95)';
    ctx.shadowBlur = 8 + 14 * strength;
    ctx.globalAlpha = 0.55 + 0.45 * strength;
    roundRect(ctx, { left: r.left + 2, top: r.top + 2, right: r.right - 2, bottom: r.bottom - 2 }, 12);
    ctx.stroke();
    ctx.restore();
}

const easeOut = (k: number) => 1 - (1 - k) ** 3;

export function ShipPlay({ gesture, button }: ShipPlayProps) {
    const { t } = useLanguage();
    const router = useRouter();
    const [reduced, setReduced] = useState(() => calm().matches);
    useEffect(() => {
        const mq = calm();
        const sync = () => setReduced(mq.matches);
        mq.addEventListener('change', sync);
        return () => mq.removeEventListener('change', sync);
    }, []);
    const canvas = useRef<HTMLCanvasElement>(null);
    const playLink = useRef<HTMLAnchorElement>(null);
    const [bubble, setBubble] = useState<Bubble>({ kind: 'none' });
    const [said, setSaid] = useState('');
    const bubbleRef = useRef(bubble);
    bubbleRef.current = bubble;
    const st = useRef({
        mode: 'idle' as Mode,
        tiles: [] as Tile[],
        aimed: -1,
        dir: null as Point | null,
        origin: { x: 0, y: 0 } as Point,
        /** 0..1 from the pull (or + / −), how far the star flies (px), and the most it can on this screen. */
        power: 0,
        range: 0,
        reach: 1,
        /** The finger while it pulls (null when aiming with keys): the band runs to it. */
        finger: null as Point | null,
        order: [] as number[],
        step: -1,
        from: { x: 0, y: 0 } as Point,
        to: { x: 0, y: 0 } as Point,
        t0: 0,
        dur: 600,
        trail: [] as Point[],
        hit: null as Tile | null,
        byKeys: false,
        /** A tap's star is on its way to `hit` (or it glows): its game opens unless stopped. */
        dash: false,
        raf: 0,
        timer: 0,
    });

    const release = () => document.documentElement.removeAttribute(SHIP_BUSY_ATTR);
    const busy = () => document.documentElement.setAttribute(SHIP_BUSY_ATTR, 'on');

    /** The centre of the ship's aiming spot (out) or of its resting place in the dock, which itself never slides. */
    const originNow = useCallback(
        (out = true): Point => {
            const k = out ? 1 : 0;
            const dock = button.current?.closest('.chip-ship-dock');
            if (!dock) return { x: 60 + SHIP_OUT.x * k, y: window.innerHeight - 44 - SHIP_OUT.y * k };
            const r = dock.getBoundingClientRect();
            return { x: r.left + 28 + SHIP_OUT.x * k, y: r.top + 28 - SHIP_OUT.y * k };
        },
        [button]
    );

    const draw = useCallback((now: number) => {
        const c = canvas.current;
        const ctx = c?.getContext('2d');
        if (!c || !ctx) return false;
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, c.width, c.height);
        const s = st.current;
        const o = s.origin;
        if (s.mode === 'aim') {
            const lit = s.aimed >= 0 ? s.tiles[s.aimed] : null;
            const p = s.power;
            const taut = mix(GOLD, TAUT, p);
            if (lit) glow(ctx, lit.rect, 0.6 + 0.4 * p);
            // The band: from the two prongs beside the ship to the finger, thicker and deeper as it stretches.
            if (s.finger && s.dir) {
                const f = s.finger;
                ctx.save();
                ctx.strokeStyle = taut;
                ctx.lineWidth = 2 + 3 * p;
                ctx.lineCap = 'round';
                ctx.globalAlpha = 0.9;
                for (const side of [-1, 1]) {
                    ctx.beginPath();
                    ctx.moveTo(o.x - s.dir.y * 24 * side, o.y + s.dir.x * 24 * side);
                    ctx.lineTo(f.x, f.y);
                    ctx.stroke();
                }
                ctx.fillStyle = taut;
                ctx.beginPath();
                ctx.arc(f.x, f.y, 4 + 3 * p, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
            }
            // The power ring round the ship: fills as the pull grows (a full ring reaches the farthest tile).
            ctx.save();
            ctx.lineWidth = 5;
            ctx.lineCap = 'round';
            ctx.strokeStyle = 'rgba(0, 0, 0, 0.28)';
            ctx.beginPath();
            ctx.arc(o.x, o.y, 36, 0, Math.PI * 2);
            ctx.stroke();
            if (p > 0) {
                ctx.strokeStyle = taut;
                ctx.beginPath();
                ctx.arc(o.x, o.y, 36, -Math.PI / 2, -Math.PI / 2 + p * Math.PI * 2);
                ctx.stroke();
            }
            ctx.restore();
            if (s.dir) {
                const edge = exitPoint(o, s.dir, viewBox());
                const edgeLen = Math.hypot(edge.x - o.x, edge.y - o.y);
                const end = lit ? centre(lit.rect) : edge;
                const len = Math.hypot(end.x - o.x, end.y - o.y);
                ctx.fillStyle = GOLD;
                for (let d = 44; d < len; d += 16) {
                    ctx.globalAlpha = Math.max(0.25, 1 - d / Math.max(len, 1) * 0.6);
                    ctx.beginPath();
                    ctx.arc(o.x + ((end.x - o.x) * d) / len, o.y + ((end.y - o.y) * d) / len, 3, 0, Math.PI * 2);
                    ctx.fill();
                }
                // Where the star comes down: a ring on the line, `range` from the ship.
                const at = Math.min(Math.max(s.range, 44), edgeLen);
                const m = { x: o.x + s.dir.x * at, y: o.y + s.dir.y * at };
                ctx.globalAlpha = 1;
                ctx.lineWidth = 3;
                ctx.strokeStyle = 'rgba(0, 0, 0, 0.45)';
                ctx.beginPath();
                ctx.arc(m.x, m.y, 11, 0, Math.PI * 2);
                ctx.stroke();
                ctx.lineWidth = 2.5;
                ctx.strokeStyle = taut;
                ctx.beginPath();
                ctx.arc(m.x, m.y, 10, 0, Math.PI * 2);
                ctx.stroke();
                ctx.fillStyle = taut;
                ctx.beginPath();
                ctx.arc(m.x, m.y, 3.5, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.globalAlpha = 1;
            return false;
        }
        if (s.mode === 'fly' || s.mode === 'fall') {
            const k = Math.min(1, (now - s.t0) / s.dur);
            let p: Point;
            let alpha = 1;
            if (s.mode === 'fly') {
                const e = easeOut(k);
                p = { x: s.from.x + (s.to.x - s.from.x) * e, y: s.from.y + (s.to.y - s.from.y) * e };
                if (s.aimed >= 0) glow(ctx, s.tiles[s.aimed].rect, 0.4);
            } else {
                // A soft fall: on along the aim a little, down with gravity, fading out.
                const ms = now - s.t0;
                const dir = s.dir ?? { x: 0, y: 0 };
                p = { x: s.from.x + dir.x * 0.12 * ms, y: s.from.y + dir.y * 0.12 * ms + 0.0009 * ms * ms };
                alpha = 1 - k;
            }
            s.trail.push(p);
            if (s.trail.length > 14) s.trail.shift();
            s.trail.forEach((q, i) => {
                ctx.globalAlpha = alpha * ((i + 1) / s.trail.length) * 0.7;
                ctx.fillStyle = i % 2 ? '#FDE68A' : GOLD;
                ctx.beginPath();
                ctx.arc(q.x, q.y, 1.5 + (4 * (i + 1)) / s.trail.length, 0, Math.PI * 2);
                ctx.fill();
            });
            ctx.globalAlpha = alpha;
            ctx.fillStyle = '#FDE68A';
            ctx.strokeStyle = GOLD_DEEP;
            ctx.lineWidth = 2;
            starPath(ctx, p.x, p.y, 10);
            ctx.fill();
            ctx.stroke();
            ctx.globalAlpha = 1;
            return k < 1;
        }
        if (s.mode === 'glow' && s.hit) {
            const r = seenRect(s.hit.el, viewBox());
            const k = Math.min(1, (now - s.t0) / (s.dash ? DASH_GLOW_MS : 900));
            if (r) glow(ctx, r, 0.6 + 0.4 * Math.sin(k * Math.PI));
            return k < 1;
        }
        return false;
    }, []);

    /** Draws now, and keeps drawing while something moves. `then` runs when it stops. */
    const run = useCallback(
        (then?: () => void) => {
            cancelAnimationFrame(st.current.raf);
            const frame = (now: number) => {
                if (draw(now)) st.current.raf = requestAnimationFrame(frame);
                else then?.();
            };
            st.current.raf = requestAnimationFrame(frame);
        },
        [draw]
    );

    const toIdle = useCallback(() => {
        const s = st.current;
        cancelAnimationFrame(s.raf);
        window.clearTimeout(s.timer);
        Object.assign(s, { mode: 'idle', aimed: -1, dir: null, step: -1, hit: null, trail: [], power: 0, range: 0, finger: null, dash: false });
        if (button.current) button.current.style.transform = '';
        draw(0);
        release();
    }, [button, draw]);

    const closeBubble = useCallback(
        (focusShip: boolean) => {
            setBubble({ kind: 'none' });
            toIdle();
            if (focusShip) button.current?.focus();
            gesture.slide(false);
        },
        [button, gesture, toIdle]
    );

    /** A short note that goes away by itself (no buttons in it). */
    const note = useCallback(
        (b: Bubble, ms: number) => {
            setBubble(b);
            window.clearTimeout(st.current.timer);
            st.current.timer = window.setTimeout(() => {
                setBubble((cur) => (cur === b ? { kind: 'none' } : cur));
                if (st.current.mode === 'idle') release();
            }, ms);
        },
        []
    );

    const setAim = useCallback(
        (dir: Point | null) => {
            const s = st.current;
            s.dir = dir;
            const before = s.aimed;
            s.aimed = dir ? pickAimed(s.origin, dir, s.tiles.map((x) => x.rect), s.range) : -1;
            if (s.aimed !== before && s.aimed >= 0) setSaid(t('chipShip.game.aim', { title: s.tiles[s.aimed].title }));
            run();
        },
        [run, t]
    );

    const startAim = useCallback(() => {
        const s = st.current;
        cancelAnimationFrame(s.raf);
        window.clearTimeout(s.timer);
        setBubble({ kind: 'none' });
        busy();
        s.origin = originNow();
        s.tiles = tilesOnScreen();
        s.order = byAngle(s.origin, s.tiles.map((x) => x.rect));
        s.reach = reachOf(s.origin, s.tiles.map((x) => x.rect), viewBox());
        s.power = 0;
        s.range = 0;
        s.finger = null;
        s.mode = 'aim';
        s.dash = false;
        s.hit = null;
        s.aimed = -1;
        s.dir = null;
        s.step = -1;
    }, [originNow]);

    const landed = useCallback(
        (tile: Tile) => {
            const s = st.current;
            s.mode = 'glow';
            s.hit = tile;
            s.t0 = performance.now();
            run();
            setBubble({ kind: 'hit', tile });
            setSaid(t('chipShip.game.hit', { title: tile.title }));
        },
        [run, t]
    );

    const launch = useCallback(
        (dir: Point) => {
            const s = st.current;
            if (s.mode !== 'aim') startAim();
            s.dir = dir;
            s.aimed = pickAimed(s.origin, dir, s.tiles.map((x) => x.rect), s.range);
            s.finger = null;
            const target = s.aimed >= 0 ? s.tiles[s.aimed] : null;
            s.from = { ...s.origin };
            s.to = target ? centre(target.rect) : exitPoint(s.origin, dir, viewBox());
            s.dur = Math.min(900, Math.max(380, Math.hypot(s.to.x - s.from.x, s.to.y - s.from.y) / 1.5));
            s.t0 = performance.now();
            s.trail = [];
            s.mode = 'fly';
            if (button.current) button.current.style.transform = '';
            // Launched: the ship goes home while the star flies.
            gesture.slide(false);
            run(() => {
                if (s.mode !== 'fly') return;
                if (target) return landed(target);
                s.mode = 'fall';
                s.from = { ...s.to };
                s.t0 = performance.now();
                s.dur = 900;
                s.trail = [];
                setSaid(t('chipShip.game.miss'));
                note({ kind: 'miss' }, 2600);
                run(() => {
                    if (s.mode === 'fall') {
                        s.mode = 'idle';
                        draw(0);
                    }
                });
            });
        },
        [button, draw, gesture, landed, note, run, startAim, t]
    );

    /** Nothing to aim at or pick: a note that says so. */
    const empty = useCallback(() => {
        const s = st.current;
        s.mode = 'idle';
        draw(0);
        setSaid(t('chipShip.game.empty'));
        note({ kind: 'empty' }, 4500);
    }, [draw, note, t]);

    /**
     * A tap (owner 21/12/2026): one tile seen on the screen, picked at random (EMB-1 already left out by
     * tilesOnScreen), a star in one straight line from `from` (where the ship stands), a short glow, its game.
     */
    const dash = useCallback(
        (from: Point) => {
            const s = st.current;
            // Home to the corner first: this may drop an aim in progress (onGesture), so before anything is set.
            gesture.slide(false);
            cancelAnimationFrame(s.raf);
            window.clearTimeout(s.timer);
            setBubble({ kind: 'none' });
            if (button.current) button.current.style.transform = '';
            const tiles = tilesOnScreen();
            if (!tiles.length) return empty();
            const tile = tiles[Math.floor(Math.random() * tiles.length)];
            busy();
            Object.assign(s, { dash: true, hit: tile, tiles: [tile], aimed: 0, dir: null, finger: null, trail: [] });
            setSaid(t('chipShip.game.dash', { title: tile.title }));
            const go = () => {
                if (!s.dash || s.hit !== tile) return;
                // Once: a second push to the same game would start a navigation over the first.
                s.dash = false;
                router.push(tile.href);
            };
            if (reduced) {
                s.mode = 'idle';
                return go();
            }
            s.from = from;
            s.to = centre(tile.rect);
            s.dur = Math.min(900, Math.max(380, Math.hypot(s.to.x - s.from.x, s.to.y - s.from.y) / 1.5));
            s.t0 = performance.now();
            s.mode = 'fly';
            run(() => {
                if (s.mode !== 'fly' || !s.dash) return;
                s.mode = 'glow';
                s.t0 = performance.now();
                run();
                s.timer = window.setTimeout(go, DASH_GLOW_MS);
            });
        },
        [button, empty, gesture, reduced, router, run, t]
    );

    const onKey = useCallback(
        (key: string) => {
            const s = st.current;
            if (key === 'Escape') {
                if (s.mode !== 'idle' || bubbleRef.current.kind !== 'none') closeBubble(true);
                return;
            }
            if (reduced) {
                if (key === 'Enter' || key === ' ') dash(originNow(false));
                return;
            }
            if (s.mode === 'fly' || s.mode === 'fall') return;
            if (s.mode !== 'aim') startAim();
            s.byKeys = true;
            if (!s.order.length) return empty();
            const launchNow = (key === 'Enter' || key === ' ') && s.step >= 0;
            if (launchNow && s.dir) return launch(s.dir);
            const farther = RANGE_UP.includes(key);
            const nearer = RANGE_DOWN.includes(key);
            // + / −: the same line, a stronger or weaker pull (the first press picks a tile to aim along).
            if ((farther || nearer) && s.step >= 0 && s.dir) {
                s.power = Math.max(0, Math.min(1, s.power + (farther ? POWER_STEP : -POWER_STEP)));
                s.range = rangeOf(s.power, s.reach);
                return setAim(s.dir);
            }
            const first = s.step < 0;
            if (first) s.step = 0;
            else if (key === 'ArrowUp' || key === 'ArrowLeft') s.step = (s.step + 1) % s.order.length;
            else if (key === 'ArrowDown' || key === 'ArrowRight') s.step = (s.step - 1 + s.order.length) % s.order.length;
            const c = centre(s.tiles[s.order[s.step]].rect);
            const len = Math.hypot(c.x - s.origin.x, c.y - s.origin.y) || 1;
            // An arrow aims straight at a tile with just the power to land on it.
            s.range = len;
            s.power = Math.min(1, len / s.reach);
            setAim({ x: (c.x - s.origin.x) / len, y: (c.y - s.origin.y) / len });
            // The first key: how to aim with the keys (+ / −) and with a pull, for a screen reader.
            if (first) setSaid(t('chipShip.game.hint'));
        },
        [closeBubble, dash, empty, launch, originNow, reduced, setAim, startAim, t]
    );

    /** Follows the finger the ship's button records (also a pull made before this file loaded). */
    const onGesture = useCallback(() => {
        const g = gesture;
        // Any touch or key while out: the rest timer starts over.
        if (g.out) g.slide(true);
        const s = st.current;
        // Back in the corner (idle, a touch elsewhere, blur): an aim in progress is dropped.
        if (!g.out && s.mode === 'aim' && (g.id === null || g.up)) toIdle();
        if (g.keys.length) for (const k of g.keys.splice(0)) onKey(k);
        if (g.id === null) return;
        if (reduced) {
            if (g.up) {
                g.id = null;
                if (!g.cancelled) dash(originNow(false));
            }
            return;
        }
        if (s.mode === 'fly' || s.mode === 'fall') {
            if (g.up) g.id = null;
            return;
        }
        if (s.mode !== 'aim' || s.byKeys) {
            startAim();
            s.byKeys = false;
        }
        // How far the finger moved since it went down, from the ship's aiming spot (more in the corner).
        const handle = pullPoint(s.origin, { x: g.sx, y: g.sy }, { x: g.x, y: g.y }, g.wasOut ? 1 : CORNER_GAIN);
        const dir = handle ? aimFromPull(s.origin, handle) : null;
        // A longer pull flies farther (aim.ts): the same numbers light the tile and launch the star.
        s.power = dir && handle ? powerOf(s.origin, handle) : 0;
        s.range = rangeOf(s.power, s.reach);
        if (!g.up) {
            if (dir && handle) {
                // The band runs to where the pull reaches, never much past full power.
                const len = Math.hypot(handle.x - s.origin.x, handle.y - s.origin.y);
                const k = Math.min(1, (PULL_MAX + 12) / len);
                s.finger = { x: s.origin.x + (handle.x - s.origin.x) * k, y: s.origin.y + (handle.y - s.origin.y) * k };
            } else s.finger = null;
            // The ship leans towards the pull, more the harder it is pulled, like a slingshot.
            const dx = handle ? handle.x - s.origin.x : 0;
            const dy = handle ? handle.y - s.origin.y : 0;
            const len = Math.hypot(dx, dy);
            const lean = 8 + 14 * s.power;
            const k = len > lean ? lean / len : 1;
            if (button.current) button.current.style.transform = `translate(${dx * k}px, ${dy * k}px)`;
            setAim(dir);
            return;
        }
        g.id = null;
        if (button.current) button.current.style.transform = '';
        if (g.cancelled) {
            toIdle();
            return g.slide(false);
        }
        // A tap, in the corner or out: a star from where the ship stands to a tile picked at random.
        if (!dir) return dash(originNow(g.wasOut));
        launch(dir);
    }, [button, dash, gesture, launch, onKey, originNow, reduced, setAim, startAim, toIdle]);

    // Out and back (the button only moves the ship): back to the corner after SHIP_REST_MS with
    // nothing happening, or at a touch anywhere else. Set up before the listener below.
    useEffect(() => {
        let timer = 0;
        const outside = (e: Event) => {
            if (!button.current?.closest('.chip-ship-dock')?.contains(e.target as Node)) gesture.slide(false);
        };
        const idle = () => {
            if (gesture.id !== null && !gesture.up) timer = window.setTimeout(idle, SHIP_REST_MS);
            else gesture.slide(false);
        };
        gesture.slide = (out: boolean) => {
            window.clearTimeout(timer);
            if (out) timer = window.setTimeout(idle, SHIP_REST_MS);
            document[out ? 'addEventListener' : 'removeEventListener']('pointerdown', outside, true);
            if (gesture.out === out) return;
            gesture.base(out);
            gesture.listener?.();
        };
        // Focus leaves the ship (Tab away, a keyboard launch moving it to "Chơi game này"): back.
        const blur = () => {
            if (gesture.id === null || gesture.up) gesture.slide(false);
        };
        const ship = button.current;
        ship?.addEventListener('blur', blur);
        if (gesture.out) gesture.slide(true);
        return () => {
            window.clearTimeout(timer);
            ship?.removeEventListener('blur', blur);
            document.removeEventListener('pointerdown', outside, true);
            gesture.slide = (out: boolean) => gesture.base(out);
        };
    }, [button, gesture]);

    // A tap's star on its way (or its tile glowing): a touch elsewhere, Esc, or focus leaving stops it, nothing opens.
    useEffect(() => {
        const ship = button.current;
        const stop = (e: Event) => {
            if (!st.current.dash) return;
            if (e.type === 'pointerdown' && ship?.closest('.chip-ship-dock')?.contains(e.target as Node)) return;
            if (e.type === 'keydown' && (e as globalThis.KeyboardEvent).key !== 'Escape') return;
            toIdle();
            setSaid('');
        };
        document.addEventListener('pointerdown', stop, true);
        document.addEventListener('keydown', stop, true);
        window.addEventListener('blur', stop);
        ship?.addEventListener('blur', stop);
        return () => {
            document.removeEventListener('pointerdown', stop, true);
            document.removeEventListener('keydown', stop, true);
            window.removeEventListener('blur', stop);
            ship?.removeEventListener('blur', stop);
        };
    }, [button, toIdle]);

    useEffect(() => {
        gesture.listener = onGesture;
        onGesture(); // anything recorded before this file arrived
        return () => {
            if (gesture.listener === onGesture) gesture.listener = null;
        };
    }, [gesture, onGesture]);

    // The canvas follows the window size; scrolling re-reads which tiles are seen.
    useEffect(() => {
        if (reduced) return;
        const size = () => {
            const c = canvas.current;
            if (!c) return;
            const dpr = Math.min(2, window.devicePixelRatio || 1);
            c.width = Math.round(window.innerWidth * dpr);
            c.height = Math.round(window.innerHeight * dpr);
            draw(performance.now());
        };
        const onScroll = () => {
            const s = st.current;
            if (s.mode === 'aim') {
                s.tiles = tilesOnScreen();
                s.order = byAngle(s.origin, s.tiles.map((x) => x.rect));
                s.reach = reachOf(s.origin, s.tiles.map((x) => x.rect), viewBox());
                s.step = -1;
                setAim(s.dir);
            } else if (s.mode === 'glow') draw(performance.now());
        };
        size();
        window.addEventListener('resize', size);
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => {
            window.removeEventListener('resize', size);
            window.removeEventListener('scroll', onScroll);
        };
    }, [draw, reduced, setAim]);

    // Leaving the page: nothing left behind.
    useEffect(() => {
        const s = st.current;
        const ship = button.current;
        return () => {
            cancelAnimationFrame(s.raf);
            window.clearTimeout(s.timer);
            if (ship) ship.style.transform = '';
            release();
        };
    }, [button]);

    // A keyboard launch moves focus to "Chơi game này"; a finger keeps its place.
    useEffect(() => {
        if (bubble.kind === 'hit' && st.current.byKeys) playLink.current?.focus();
    }, [bubble]);

    const ring = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent';
    const close = (
        <button
            type="button"
            onClick={() => closeBubble(true)}
            aria-label={t('chipShip.game.close')}
            title={t('chipShip.game.close')}
            className={`-mr-2 -mt-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-color_text_sec hover:text-color_text ${ring}`}
        >
            <span aria-hidden>✕</span>
        </button>
    );

    return (
        <>
            {reduced ? null : <canvas ref={canvas} aria-hidden data-testid="chip-ship-sky" className="pointer-events-none fixed inset-0 h-full w-full" />}
            <p role="status" className="sr-only">
                {said}
            </p>
            {bubble.kind !== 'none' ? (
                <div
                    data-testid={`chip-ship-${bubble.kind}`}
                    onKeyDown={(e) => e.key === 'Escape' && closeBubble(true)}
                    className="chip-ship-bubble pointer-events-auto fixed rounded-2xl border border-border_detail bg-color_sec p-3 text-color_text shadow-xl"
                >
                    {bubble.kind === 'hit' ? (
                        <>
                            <div className="flex items-start gap-2">
                                {/* eslint-disable-next-line @next/next/no-img-element -- the approved waving Chip */}
                                <img src="/brand/chip-fox/chip-wave.svg" alt="" width={48} height={50} className="chip-ship-wave h-12 w-12 shrink-0" />
                                <p className="min-w-0 flex-1 self-center text-sm font-semibold">{t('chipShip.game.hit', { title: bubble.tile.title })}</p>
                                {close}
                            </div>
                            <div className="mt-2 flex gap-2">
                                <Link
                                    ref={playLink}
                                    href={bubble.tile.href}
                                    prefetch={false}
                                    data-testid="chip-ship-go"
                                    className={`inline-flex min-h-11 flex-1 items-center justify-center rounded-lg bg-color_accent px-3 text-sm font-semibold text-white hover:opacity-90 dark:text-background ${ring}`}
                                >
                                    {t('chipShip.game.play')}
                                </Link>
                                <button
                                    type="button"
                                    data-testid="chip-ship-again"
                                    onClick={() => closeBubble(true)}
                                    className={`inline-flex min-h-11 items-center justify-center rounded-lg border border-border_detail bg-color_sec px-3 text-sm font-medium text-color_text hover:bg-color_hover ${ring}`}
                                >
                                    {t('chipShip.game.again')}
                                </button>
                            </div>
                        </>
                    ) : (
                        <p className="text-sm">{bubble.kind === 'miss' ? t('chipShip.game.miss') : t('chipShip.game.empty')}</p>
                    )}
                </div>
            ) : null}
        </>
    );
}
