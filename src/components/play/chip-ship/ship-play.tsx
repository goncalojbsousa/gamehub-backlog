'use client'

import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import Link from '@/src/components/locale-link';
import { splitLocalePath } from '@/src/lib/i18n/locale-path';
import { useLanguage } from '@/src/context/languageContext';
import { KID_ATTR } from '@/src/lib/catalog/minor-blocked';
import { aimFromPull, area, byAngle, centre, clip, exitPoint, pickAimed, SEEN_SHARE, type Point, type Rect } from './aim';
import { SHIP_BUSY_ATTR, type ShipGesture } from './gesture';

/**
 * 9KShip ở góc: the game, loaded on the first touch of the ship (chip-ship.tsx).
 *
 *  - Aim: pull the ship back like a slingshot; a dotted line shows where the
 *    star will go and the game tile on that line lights up. Keys: ←↑ / →↓ go
 *    from tile to tile, Enter or Space launches, Esc stops.
 *  - Launch: a star with a short trail flies from the corner to that tile.
 *    Only tiles seen on the screen right now can be aimed at; scroll to aim at
 *    others. The drawing layer is one fixed canvas that lets every tap through.
 *  - Landed: the tile glows, Chip waves, "Chơi game này" and "Phóng lại". The
 *    page never moves on by itself. A star that finds no tile falls softly:
 *    nothing is lost, the player simply aims again.
 *  - Reduced motion: no canvas, no flight; touching the ship opens the tiles
 *    on the screen as a list of links.
 *  - Under 18 on this device (html[data-kid]): tiles of games marked `data-tp`
 *    (EMB-1) can never be aimed at, listed or lit.
 *
 * Nothing here is random and nothing is handed out: the player sees every
 * tile before aiming, the star goes where they aimed.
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

type Bubble = { kind: 'none' } | { kind: 'hint'; empty: boolean } | { kind: 'miss' } | { kind: 'hit'; tile: Tile } | { kind: 'list'; tiles: Tile[] };

type Mode = 'idle' | 'aim' | 'fly' | 'fall' | 'glow';

const GOLD = '#FBBF24';
const GOLD_DEEP = '#F59E0B';
/** Most tiles offered in the list (reduced motion). */
const LIST_MAX = 8;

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
        order: [] as number[],
        step: -1,
        from: { x: 0, y: 0 } as Point,
        to: { x: 0, y: 0 } as Point,
        t0: 0,
        dur: 600,
        trail: [] as Point[],
        hit: null as Tile | null,
        byKeys: false,
        raf: 0,
        timer: 0,
    });

    const release = () => document.documentElement.removeAttribute(SHIP_BUSY_ATTR);
    const busy = () => document.documentElement.setAttribute(SHIP_BUSY_ATTR, 'on');

    /** The centre of the ship's spot in the corner (the dock does not move while the ship is pulled). */
    const originNow = useCallback((): Point => {
        const dock = button.current?.parentElement;
        if (!dock) return { x: 40, y: window.innerHeight - 44 };
        const r = dock.getBoundingClientRect();
        return { x: r.left + 28, y: r.top + 28 };
    }, [button]);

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
            if (lit) glow(ctx, lit.rect, 0.6);
            if (s.dir) {
                const end = lit ? centre(lit.rect) : exitPoint(o, s.dir, viewBox());
                const len = Math.hypot(end.x - o.x, end.y - o.y);
                ctx.fillStyle = GOLD;
                for (let d = 34; d < len; d += 16) {
                    ctx.globalAlpha = Math.max(0.25, 1 - d / Math.max(len, 1) * 0.6);
                    ctx.beginPath();
                    ctx.arc(o.x + ((end.x - o.x) * d) / len, o.y + ((end.y - o.y) * d) / len, 3, 0, Math.PI * 2);
                    ctx.fill();
                }
                ctx.globalAlpha = 1;
            }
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
            const k = Math.min(1, (now - s.t0) / 900);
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
        Object.assign(s, { mode: 'idle', aimed: -1, dir: null, step: -1, hit: null, trail: [] });
        if (button.current) button.current.style.transform = '';
        draw(0);
        release();
    }, [button, draw]);

    const closeBubble = useCallback(
        (focusShip: boolean) => {
            setBubble({ kind: 'none' });
            toIdle();
            if (focusShip) button.current?.focus();
        },
        [button, toIdle]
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
            s.aimed = dir ? pickAimed(s.origin, dir, s.tiles.map((x) => x.rect)) : -1;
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
        s.mode = 'aim';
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
            s.aimed = pickAimed(s.origin, dir, s.tiles.map((x) => x.rect));
            const target = s.aimed >= 0 ? s.tiles[s.aimed] : null;
            s.from = { ...s.origin };
            s.to = target ? centre(target.rect) : exitPoint(s.origin, dir, viewBox());
            s.dur = Math.min(900, Math.max(380, Math.hypot(s.to.x - s.from.x, s.to.y - s.from.y) / 1.5));
            s.t0 = performance.now();
            s.trail = [];
            s.mode = 'fly';
            if (button.current) button.current.style.transform = '';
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
        [button, draw, landed, note, run, startAim, t]
    );

    const openList = useCallback(() => {
        busy();
        setBubble({ kind: 'list', tiles: tilesOnScreen().slice(0, LIST_MAX) });
    }, []);

    const tap = useCallback(() => {
        const s = st.current;
        const empty = s.tiles.length === 0;
        s.mode = 'idle';
        draw(0);
        setSaid(empty ? t('chipShip.game.empty') : t('chipShip.game.hint'));
        note({ kind: 'hint', empty }, 4500);
    }, [draw, note, t]);

    const onKey = useCallback(
        (key: string) => {
            const s = st.current;
            if (key === 'Escape') {
                if (s.mode !== 'idle' || bubbleRef.current.kind !== 'none') closeBubble(true);
                return;
            }
            if (reduced) {
                if (key === 'Enter' || key === ' ') openList();
                return;
            }
            if (s.mode === 'fly' || s.mode === 'fall') return;
            if (s.mode !== 'aim') startAim();
            s.byKeys = true;
            if (!s.order.length) {
                tap();
                return;
            }
            const launchNow = (key === 'Enter' || key === ' ') && s.step >= 0;
            if (launchNow && s.dir) return launch(s.dir);
            if (s.step < 0) s.step = 0;
            else if (key === 'ArrowUp' || key === 'ArrowLeft') s.step = (s.step + 1) % s.order.length;
            else if (key === 'ArrowDown' || key === 'ArrowRight') s.step = (s.step - 1 + s.order.length) % s.order.length;
            const c = centre(s.tiles[s.order[s.step]].rect);
            const len = Math.hypot(c.x - s.origin.x, c.y - s.origin.y) || 1;
            setAim({ x: (c.x - s.origin.x) / len, y: (c.y - s.origin.y) / len });
        },
        [closeBubble, launch, openList, reduced, setAim, startAim, tap]
    );

    /** Follows the finger the ship's button records (also a pull made before this file loaded). */
    const onGesture = useCallback(() => {
        const g = gesture;
        if (g.keys.length) for (const k of g.keys.splice(0)) onKey(k);
        if (g.id === null) return;
        const s = st.current;
        if (reduced) {
            if (g.up) {
                g.id = null;
                if (!g.cancelled) openList();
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
        const finger = { x: g.x, y: g.y };
        const dir = aimFromPull(s.origin, finger);
        if (!g.up) {
            // The ship leans towards the finger a little, like a slingshot pulled back.
            const dx = finger.x - s.origin.x;
            const dy = finger.y - s.origin.y;
            const len = Math.hypot(dx, dy);
            const k = len > 18 ? 18 / len : 1;
            if (button.current) button.current.style.transform = `translate(${dx * k}px, ${dy * k}px)`;
            setAim(dir);
            return;
        }
        g.id = null;
        if (button.current) button.current.style.transform = '';
        if (g.cancelled) return toIdle();
        if (!dir) return tap();
        launch(dir);
    }, [button, gesture, launch, onKey, openList, reduced, setAim, startAim, tap, toIdle]);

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

    // Leaving the page (or tucking the ship away): nothing left behind.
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
                    ) : bubble.kind === 'list' ? (
                        <>
                            <div className="flex items-start gap-2">
                                <p className="min-w-0 flex-1 self-center text-sm font-semibold">{bubble.tiles.length ? t('chipShip.game.list') : t('chipShip.game.empty')}</p>
                                {close}
                            </div>
                            {bubble.tiles.length ? (
                                <ul className="mt-1 max-h-[45dvh] overflow-y-auto">
                                    {bubble.tiles.map((tile) => (
                                        <li key={tile.href}>
                                            <Link
                                                href={tile.href}
                                                prefetch={false}
                                                data-testid="chip-ship-link"
                                                className={`flex min-h-11 items-center rounded-lg px-2 text-sm font-medium text-color_accent hover:bg-color_hover ${ring}`}
                                            >
                                                <span className="truncate">{tile.title}</span>
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            ) : null}
                        </>
                    ) : (
                        <p className="text-sm">{bubble.kind === 'miss' ? t('chipShip.game.miss') : bubble.empty ? t('chipShip.game.empty') : t('chipShip.game.hint')}</p>
                    )}
                </div>
            ) : null}
        </>
    );
}
