'use client'

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from '@/src/components/locale-link';
import type { LaunchPick } from './shared';
import { aimFromPull, arena, ANGLE_MAX, ANGLE_MIN, DT, launch, outcome, POWER_MIN, predict, step, type Aim, type Arena, type Body, type Vec } from './physics';

/**
 * The Chip launch game: a 2D canvas, no library. Loaded by chip-launch.tsx
 * only when the card is in view (or touched), never with prefers-reduced-motion.
 *
 * Drawn at devicePixelRatio. The frame loop runs only while something moves
 * (a flight, the way back, the landing) and stops when the card leaves the
 * screen or the tab is hidden; an idle stage is drawn once per change.
 *
 * The covers are real links laid over the canvas: tap one to play it straight
 * away, or Tab to it. The canvas itself is one focusable control: arrows aim,
 * Enter or Space launches.
 */
const LANDING_MS = 600;
const RETURN_S = 0.45;
const CHIP_IMG = '/brand/chip-fox/chip-in-ship.svg';

type Mode = 'idle' | 'aim' | 'fly' | 'back' | 'land';

interface Spark {
    x: number;
    y: number;
    vx: number;
    vy: number;
    life: number;
}

interface World {
    mode: Mode;
    arena: Arena | null;
    aim: Aim;
    aimShown: boolean;
    body: Body | null;
    trail: Vec[];
    /** Way back to the pad after a miss. */
    from: Vec | null;
    back: number;
    /** Landing: which cover, since when. */
    landed: number;
    landAt: number;
    sparks: Spark[];
    dragFrom: Vec | null;
    acc: number;
}

/** A few fixed stars (no randomness: the same sky every time). */
const STARS = Array.from({ length: 46 }, (_, i) => ({ x: ((i * 0.6180339) % 1), y: ((i * 0.3819661 + i * i * 0.0137) % 1), r: i % 5 === 0 ? 1.4 : 0.8 }));

export default function Stage({
    games,
    label,
    onStatus,
    onPick,
}: {
    games: LaunchPick[];
    label: string;
    onStatus: (kind: 'miss' | 'land', title?: string) => void;
    onPick: (pick: LaunchPick, via: 'shot' | 'tap') => void;
}) {
    const box = useRef<HTMLDivElement>(null);
    const canvas = useRef<HTMLCanvasElement>(null);
    const [size, setSize] = useState({ w: 0, h: 0 });
    const [landed, setLanded] = useState(-1);
    const world = useRef<World>({ mode: 'idle', arena: null, aim: { angle: -90, power: 0.7 }, aimShown: false, body: null, trail: [], from: null, back: 0, landed: -1, landAt: 0, sparks: [], dragFrom: null, acc: 0 });
    const chip = useRef<HTMLImageElement | null>(null);
    const raf = useRef(0);
    const last = useRef(0);
    const visible = useRef(true);
    const cb = useRef({ onStatus, onPick, games });
    cb.current = { onStatus, onPick, games };

    const count = Math.min(games.length, size.w && size.w < 720 ? 4 : 6);
    const shown = games.slice(0, count);
    const layout = useMemo(() => (size.w && count ? arena(size.w, size.h, count) : null), [size.w, size.h, count]);

    // Size of the stage, and the arena for it.
    useEffect(() => {
        const el = box.current;
        if (!el) return;
        const measure = () => setSize({ w: el.clientWidth, h: el.clientHeight });
        measure();
        const ro = new ResizeObserver(measure);
        ro.observe(el);
        return () => ro.disconnect();
    }, []);

    useEffect(() => {
        if (!layout) return;
        const w = world.current;
        w.arena = layout;
        w.mode = 'idle';
        w.body = null;
        w.trail = [];
        w.sparks = [];
        setLanded(-1);
        const c = canvas.current;
        if (c) {
            const dpr = Math.min(window.devicePixelRatio || 1, 3);
            c.width = Math.round(layout.w * dpr);
            c.height = Math.round(layout.h * dpr);
        }
        draw();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [layout, games]);

    // Chip on the rocket, the same picture as everywhere else.
    useEffect(() => {
        const img = new Image();
        img.decoding = 'async';
        img.onload = () => {
            chip.current = img;
            draw();
        };
        img.src = CHIP_IMG;
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Stop when the card leaves the screen or the tab is hidden.
    useEffect(() => {
        const el = box.current;
        const io =
            el && typeof IntersectionObserver !== 'undefined'
                ? new IntersectionObserver((entries) => {
                      visible.current = entries.some((e) => e.isIntersecting);
                      if (visible.current) kick();
                      else stop();
                  })
                : null;
        if (el && io) io.observe(el);
        const vis = () => (document.hidden ? stop() : kick());
        document.addEventListener('visibilitychange', vis);
        return () => {
            io?.disconnect();
            document.removeEventListener('visibilitychange', vis);
            stop();
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    function moving(): boolean {
        const m = world.current.mode;
        return m === 'fly' || m === 'back' || m === 'land' || world.current.sparks.length > 0;
    }

    function stop() {
        cancelAnimationFrame(raf.current);
        raf.current = 0;
    }

    function kick() {
        if (raf.current || !visible.current || document.hidden || !moving()) return;
        last.current = performance.now();
        raf.current = requestAnimationFrame(frame);
    }

    function frame(now: number) {
        raf.current = 0;
        const dt = Math.min(0.05, (now - last.current) / 1000);
        last.current = now;
        update(dt, now);
        draw();
        kick();
    }

    function update(dt: number, now: number) {
        const w = world.current;
        const a = w.arena;
        if (!a) return;
        // Sparks of a landing fade on their own.
        w.sparks = w.sparks
            .map((s) => ({ ...s, x: s.x + s.vx * dt, y: s.y + s.vy * dt, vx: s.vx * 0.94, vy: s.vy * 0.94, life: s.life - dt * 1.7 }))
            .filter((s) => s.life > 0);
        if (w.mode === 'fly' && w.body) {
            w.acc += dt;
            while (w.acc >= DT && w.mode === 'fly') {
                w.acc -= DT;
                w.body = step(a, w.body);
                const o = outcome(a, w.body);
                if (!o) continue;
                if (o.kind === 'hit') land(o.index, now);
                else miss();
            }
            if (w.body) {
                w.trail.push(w.body.p);
                if (w.trail.length > 26) w.trail.shift();
            }
        } else if (w.mode === 'back') {
            w.back = Math.min(1, w.back + dt / RETURN_S);
            if (w.back >= 1) {
                w.mode = 'idle';
                w.body = null;
                w.from = null;
                w.trail = [];
            }
        } else if (w.mode === 'land' && now - w.landAt >= LANDING_MS) {
            w.mode = 'idle';
            const pick = cb.current.games[w.landed];
            if (pick) cb.current.onPick(pick, 'shot');
        }
        if (w.mode !== 'fly' && w.trail.length) w.trail.shift();
    }

    function land(index: number, now: number) {
        const w = world.current;
        const t = w.arena!.targets[index];
        w.mode = 'land';
        w.landed = index;
        w.landAt = now;
        const cx = t.x + t.w / 2;
        const cy = t.y + t.h / 2;
        w.body = { p: { x: cx, y: cy }, v: { x: 0, y: 0 }, t: 0 };
        // A fixed ring of sparks (no randomness).
        w.sparks = Array.from({ length: 14 }, (_, i) => {
            const ang = (i / 14) * Math.PI * 2;
            const sp = 90 + (i % 3) * 40;
            return { x: cx, y: cy, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, life: 1 };
        });
        setLanded(index);
        cb.current.onStatus('land', cb.current.games[index]?.title);
    }

    function miss() {
        const w = world.current;
        w.mode = 'back';
        w.from = w.body ? { ...w.body.p } : null;
        w.back = 0;
        cb.current.onStatus('miss');
    }

    function fire() {
        const w = world.current;
        if (!w.arena || (w.mode !== 'idle' && w.mode !== 'aim')) return;
        if (w.aim.power < POWER_MIN) {
            w.mode = 'idle';
            draw();
            return;
        }
        w.body = launch(w.arena, w.aim);
        w.trail = [];
        w.acc = 0;
        w.mode = 'fly';
        w.aimShown = false;
        kick();
    }

    // ── Pointer: pull back, let go ──────────────────────────────────────────
    function local(e: React.PointerEvent): Vec {
        const r = canvas.current!.getBoundingClientRect();
        return { x: e.clientX - r.left, y: e.clientY - r.top };
    }

    function onDown(e: React.PointerEvent<HTMLCanvasElement>) {
        const w = world.current;
        if (w.mode !== 'idle' && w.mode !== 'aim') return;
        e.preventDefault();
        canvas.current?.setPointerCapture(e.pointerId);
        w.dragFrom = local(e);
        w.mode = 'aim';
        w.aim = { angle: w.aim.angle, power: 0 };
        w.aimShown = true;
        draw();
    }

    function onMove(e: React.PointerEvent<HTMLCanvasElement>) {
        const w = world.current;
        if (w.mode !== 'aim' || !w.dragFrom || !w.arena) return;
        const p = local(e);
        w.aim = aimFromPull(p.x - w.dragFrom.x, p.y - w.dragFrom.y, w.arena.unit * 0.6);
        draw();
    }

    function onUp(e: React.PointerEvent<HTMLCanvasElement>) {
        const w = world.current;
        if (w.mode !== 'aim' || !w.dragFrom) return;
        w.dragFrom = null;
        if (canvas.current?.hasPointerCapture(e.pointerId)) canvas.current.releasePointerCapture(e.pointerId);
        fire();
    }

    function onCancel() {
        const w = world.current;
        w.dragFrom = null;
        if (w.mode === 'aim') w.mode = 'idle';
        draw();
    }

    // ── Keyboard: arrows aim, Enter or Space launches ──────────────────────
    function onKey(e: React.KeyboardEvent<HTMLCanvasElement>) {
        const w = world.current;
        if (w.mode !== 'idle' && w.mode !== 'aim') return;
        const a = { ...w.aim, power: w.aim.power || 0.7 };
        if (e.key === 'ArrowLeft') a.angle = Math.max(ANGLE_MIN, a.angle - 3);
        else if (e.key === 'ArrowRight') a.angle = Math.min(ANGLE_MAX, a.angle + 3);
        else if (e.key === 'ArrowUp') a.power = Math.min(1, a.power + 0.05);
        else if (e.key === 'ArrowDown') a.power = Math.max(0.3, a.power - 0.05);
        else if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            w.aim = a;
            fire();
            return;
        } else return;
        e.preventDefault();
        w.aim = a;
        w.aimShown = true;
        draw();
    }

    // ── Drawing ─────────────────────────────────────────────────────────────
    function draw() {
        const c = canvas.current;
        const w = world.current;
        const a = w.arena;
        const ctx = c?.getContext('2d');
        if (!c || !ctx || !a) return;
        const dpr = c.width / a.w;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, a.w, a.h);

        ctx.fillStyle = 'rgba(255,255,255,0.7)';
        for (const s of STARS) ctx.fillRect(s.x * a.w, s.y * a.h * 0.9, s.r, s.r);

        for (const [i, g] of a.wells.entries()) drawWell(ctx, g.x, g.y, g.r, i);

        // Launch pad.
        ctx.fillStyle = 'rgba(148,163,184,0.35)';
        ctx.beginPath();
        ctx.ellipse(a.pad.x, a.pad.y + 22, 30, 6, 0, 0, Math.PI * 2);
        ctx.fill();

        // The short guide: only the first moments of the path.
        if ((w.mode === 'aim' || (w.mode === 'idle' && w.aimShown)) && w.aim.power >= POWER_MIN) {
            const pts = predict(a, w.aim);
            pts.forEach((p, i) => {
                ctx.fillStyle = `rgba(253,224,71,${0.95 - (i / pts.length) * 0.7})`;
                ctx.beginPath();
                ctx.arc(p.x, p.y, 2.6 - (i / pts.length) * 1.2, 0, Math.PI * 2);
                ctx.fill();
            });
            // Power ring around the pad.
            ctx.strokeStyle = 'rgba(251,146,60,0.9)';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(a.pad.x, a.pad.y, 30, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * w.aim.power);
            ctx.stroke();
        }

        // Trail.
        w.trail.forEach((p, i) => {
            const k = (i + 1) / w.trail.length;
            ctx.fillStyle = `rgba(251,146,60,${k * 0.55})`;
            ctx.beginPath();
            ctx.arc(p.x, p.y, 1 + k * 3, 0, Math.PI * 2);
            ctx.fill();
        });

        // Chip on the rocket.
        let pos = a.pad;
        let angle = w.aim.angle;
        let scale = 1;
        if (w.mode === 'fly' && w.body) {
            pos = w.body.p;
            angle = (Math.atan2(w.body.v.y, w.body.v.x) * 180) / Math.PI;
        } else if (w.mode === 'back' && w.from) {
            const k = 1 - (1 - w.back) ** 3;
            pos = { x: w.from.x + (a.pad.x - w.from.x) * k, y: w.from.y + (a.pad.y - w.from.y) * k };
            angle = -90;
        } else if (w.mode === 'land' && w.body) {
            pos = w.body.p;
            scale = Math.max(0.35, 1 - (performance.now() - w.landAt) / LANDING_MS);
            angle = -90;
        } else if (w.mode === 'aim') {
            // Pulled back a little, like a slingshot.
            const rad = (w.aim.angle * Math.PI) / 180;
            pos = { x: a.pad.x - Math.cos(rad) * w.aim.power * 12, y: a.pad.y - Math.sin(rad) * w.aim.power * 12 };
        } else if (!w.aimShown) angle = -90;
        drawChip(ctx, pos, angle, scale, w.mode === 'fly');

        for (const s of w.sparks) {
            ctx.fillStyle = `rgba(253,224,71,${s.life})`;
            star(ctx, s.x, s.y, 3 + s.life * 2);
        }
    }

    function drawChip(ctx: CanvasRenderingContext2D, p: Vec, angleDeg: number, scale: number, flame: boolean) {
        const h = Math.max(40, Math.min(58, (world.current.arena?.unit ?? 150) * 0.34)) * scale;
        const wdt = h * (224 / 256);
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(((angleDeg + 90) * Math.PI) / 180);
        if (flame) {
            const f = h * (0.28 + ((performance.now() / 60) % 2 < 1 ? 0.06 : 0));
            ctx.fillStyle = 'rgba(251,191,36,0.9)';
            ctx.beginPath();
            ctx.moveTo(-wdt * 0.12, h * 0.42);
            ctx.lineTo(0, h * 0.42 + f);
            ctx.lineTo(wdt * 0.12, h * 0.42);
            ctx.fill();
        }
        if (chip.current) ctx.drawImage(chip.current, -wdt / 2, -h / 2, wdt, h);
        else {
            ctx.fillStyle = '#F97316';
            ctx.beginPath();
            ctx.ellipse(0, 0, wdt * 0.3, h * 0.45, 0, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();
    }

    return (
        <div ref={box} className="absolute inset-0" data-testid="chip-launch-stage">
            <canvas
                ref={canvas}
                tabIndex={0}
                role="application"
                aria-label={label}
                className="absolute inset-0 h-full w-full cursor-grab touch-none select-none focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-amber-300"
                onPointerDown={onDown}
                onPointerMove={onMove}
                onPointerUp={onUp}
                onPointerCancel={onCancel}
                onKeyDown={onKey}
                onFocus={() => {
                    world.current.aimShown = true;
                    draw();
                }}
                onBlur={() => {
                    world.current.aimShown = false;
                    draw();
                }}
            />
            {layout
                ? shown.map((g, i) => {
                      const t = layout.targets[i];
                      if (!t) return null;
                      return (
                          <Link
                              key={g.id}
                              href={g.href}
                              prefetch={false}
                              title={g.title}
                              onClick={(e) => {
                                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
                                  e.preventDefault();
                                  cb.current.onPick(g, 'tap');
                              }}
                              style={{ left: t.x, top: t.y, width: t.w }}
                              className="group absolute flex flex-col items-center gap-0.5 rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
                              data-testid="chip-launch-cover"
                          >
                              {/* eslint-disable-next-line @next/next/no-img-element -- remote cover, sized by cardImageUrl */}
                              <img
                                  src={g.image}
                                  alt=""
                                  width={t.w}
                                  height={t.h}
                                  decoding="async"
                                  draggable={false}
                                  style={{ width: t.w, height: t.h }}
                                  className={`rounded-xl object-cover shadow-lg ring-2 transition-transform duration-300 group-hover:scale-105 ${landed === i ? 'scale-110 ring-amber-300' : 'ring-white/40'}`}
                              />
                              <span className="w-full truncate text-center text-[11px] font-medium leading-tight text-indigo-50 [text-shadow:0_1px_2px_#0F0B2E]">{g.title}</span>
                          </Link>
                      );
                  })
                : null}
        </div>
    );
}

function drawWell(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, i: number) {
    // The pull, as a soft halo.
    const halo = ctx.createRadialGradient(x, y, r, x, y, r * 4.2);
    halo.addColorStop(0, 'rgba(147,197,253,0.28)');
    halo.addColorStop(1, 'rgba(147,197,253,0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(x, y, r * 4.2, 0, Math.PI * 2);
    ctx.fill();
    // The planet.
    const body = ctx.createRadialGradient(x - r * 0.4, y - r * 0.4, r * 0.1, x, y, r);
    const [light, dark] = i === 0 ? ['#5EEAD4', '#0F766E'] : ['#FDBA74', '#C2410C'];
    body.addColorStop(0, light);
    body.addColorStop(1, dark);
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    // A thin ring.
    ctx.strokeStyle = 'rgba(226,232,240,0.7)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(x, y, r * 1.8, r * 0.5, -0.35, 0, Math.PI * 2);
    ctx.stroke();
}

function star(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
    ctx.beginPath();
    for (let i = 0; i < 10; i += 1) {
        const rr = i % 2 ? r * 0.45 : r;
        const a = (i * Math.PI) / 5 - Math.PI / 2;
        ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    ctx.closePath();
    ctx.fill();
}
