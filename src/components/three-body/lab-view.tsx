'use client';

/**
 * Tuần lễ Ba Vật Thể · Phòng thí nghiệm ba vật thể (/journey/system/lab, /friends/[id]/journey/system/lab).
 *
 * Three presets (src/lib/astro/three-body.ts): the Sun, the Earth and the Moon where they really
 * are today (NASA JPL), the nearest star system (Alpha Centauri A, B, Proxima), and the figure-eight
 * orbit. Drag a body, change its mass, press run: the paths show whether the orbits hold or break.
 * Everything is worked out on the device (velocity Verlet, adaptive step), nothing is fetched while
 * it runs. 2D canvas at once; three.js only after "Xem 3D". The finished run is sent once (the
 * server works the outcome out again) for the LAB mission and the share card.
 */

import { useCopy, type CopyKey } from './use-copy';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import { canRender3d } from '@/src/components/planet/can-render-3d';
import { ChipLine, card, pageWrap } from '@/src/components/journey/solar/ui';
import {
    advance,
    startBodies,
    coldBlockBodies,
    COLD_BLOCK,
    energy,
    makeSim,
    PRESET_IDS,
    PRESETS,
    presetBodies,
    roundBodies,
    type BodyInit,
    type Outcome,
    type PresetId,
    type Sim,
} from '@/src/lib/astro/three-body';
import { useTbFetch } from './use-tb';

const Lab3d = dynamic(() => import('./lab-3d'), { ssr: false });
const ShareSheet = dynamic(() => import('@/src/components/share/share-sheet').then((m) => m.ShareSheet), { ssr: false });

/** Seconds a whole run takes on screen at speed ×1. */
const RUN_SECONDS = 14;
/** Trail samples over a whole run. */
const SAMPLES = 1200;
/** Most integrator steps in one frame: a mid-range phone keeps 60 fps. */
const FRAME_STEPS = 2500;

type Status = 'setup' | 'running' | 'paused' | 'done';
type ViewMode = 'all' | 'zoom';

const bodyKey = (key: string) => `tb.body.${key}` as CopyKey;
const presetKey = (id: PresetId, part: 'name' | 'chip' | 'facts' | 'simple') => `tb.preset.${id}.${part}` as CopyKey;

interface Frame {
    /** World point at the centre of the canvas, and world units across half the canvas. */
    cx: number;
    cy: number;
    radius: number;
    /** Index of the body the view follows (zoom), or null. */
    follow: number | null;
}

function startView(preset: PresetId): ViewMode {
    return preset === 'alpha-centauri' ? 'zoom' : 'all';
}

function reachOf(bodies: readonly BodyInit[]): number {
    return Math.max(...bodies.map((b) => Math.hypot(b.p.x, b.p.y))) * 1.3 || 1;
}

export function LabView({ groupId }: { groupId?: string }) {
    const { locale } = useLanguage();
    const t = useCopy();
    const { ready, call } = useTbFetch();
    const [preset, setPreset] = useState<PresetId>('sun-earth-moon');
    const [base, setBase] = useState<BodyInit[] | null>(null);
    const [bodies, setBodies] = useState<BodyInit[] | null>(null);
    const [massLog, setMassLog] = useState<number[]>([0, 0, 0]);
    const [status, setStatus] = useState<Status>('setup');
    const [outcome, setOutcome] = useState<{ outcome: Outcome; who: number[] } | null>(null);
    const [view, setView] = useState<ViewMode>('all');
    const [axes, setAxes] = useState(true);
    const [speed, setSpeed] = useState(1);
    const [picked, setPicked] = useState(1);
    // Khối Lạnh: aim (degrees) and speed relative to Jupiter (km/s), and the date its start was built for.
    const [aim, setAim] = useState<number>(COLD_BLOCK.aim.start);
    const [speedKm, setSpeedKm] = useState<number>(COLD_BLOCK.speed.start);
    const coldAt = useRef(new Date());
    const [closest, setClosest] = useState<{ j: number; s: number } | null>(null);
    const [readout, setReadout] = useState({ t: 0, drift: 0 });
    const [saved, setSaved] = useState<{ id: number; step: boolean; piece?: boolean } | null>(null);
    const [sharing, setSharing] = useState(false);
    const [can3d, setCan3d] = useState(false);
    const [show3d, setShow3d] = useState(false);
    const [frame3d, setFrame3d] = useState(0);

    const canvas = useRef<HTMLCanvasElement>(null);
    const sim = useRef<Sim | null>(null);
    const e0 = useRef(0);
    const trail = useRef<Float64Array[]>([]);
    const raf = useRef(0);
    const drag = useRef<number | null>(null);
    const allReach = useRef(1);
    const p = PRESETS[preset];

    useEffect(() => {
        setCan3d(canRender3d());
        // /journey/system/lab#lai-khoi-lanh opens "Lái Khối Lạnh" (Bốn tín hiệu, chương 4).
        if (window.location.hash === '#lai-khoi-lanh') setPreset('cold-block');
    }, []);

    // A preset starts from its own bodies: the Sun, Earth and Moon at the real time now.
    const reset = useCallback((id: PresetId) => {
        coldAt.current = new Date();
        const b = presetBodies(id, coldAt.current);
        cancelAnimationFrame(raf.current);
        sim.current = null;
        trail.current = [];
        allReach.current = reachOf(b);
        setBase(b);
        setBodies(b);
        setMassLog([0, 0, 0]);
        setStatus('setup');
        setOutcome(null);
        setSaved(null);
        setReadout({ t: 0, drift: 0 });
        setView(startView(id));
        setPicked(id === 'sun-earth-moon' ? 1 : id === 'figure-eight' ? 0 : 2);
        setAim(COLD_BLOCK.aim.start);
        setSpeedKm(COLD_BLOCK.speed.start);
        setClosest(null);
    }, []);
    const cold = preset === 'cold-block';
    // Khối Lạnh: the sliders set its starting velocity (the Sun and Jupiter stay where they really are).
    useEffect(() => {
        if (!cold || status !== 'setup') return;
        setBodies(coldBlockBodies(coldAt.current, aim, speedKm));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [cold, aim, speedKm]);
    useEffect(() => reset(preset), [preset, reset]);

    /** The bodies as set: dragged positions, masses from the sliders. */
    const setup = useMemo(() => (bodies && base ? bodies.map((b, i) => ({ ...b, m: base[i].m * 10 ** massLog[i] })) : null), [bodies, base, massLog]);

    const positionsNow = useCallback((): Float64Array | null => {
        if (sim.current) return sim.current.x;
        if (!setup) return null;
        return Float64Array.from(setup.flatMap((b) => [b.p.x, b.p.y, b.p.z]));
    }, [setup]);

    const frameOf = useCallback((): Frame => {
        const x = positionsNow();
        if (view === 'zoom' && p.zoom && x) {
            const i = p.zoom.around;
            return { cx: x[3 * i], cy: x[3 * i + 1], radius: p.zoom.radius, follow: i };
        }
        return { cx: 0, cy: 0, radius: allReach.current, follow: null };
    }, [positionsNow, view, p.zoom]);

    // ── Drawing ─────────────────────────────────────────────────────────────
    const draw = useCallback(() => {
        const el = canvas.current;
        const x = positionsNow();
        if (!el || !x) return;
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        const W = el.clientWidth;
        const H = el.clientHeight;
        if (el.width !== Math.round(W * dpr) || el.height !== Math.round(H * dpr)) {
            el.width = Math.round(W * dpr);
            el.height = Math.round(H * dpr);
        }
        const ctx = el.getContext('2d');
        if (!ctx) return;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.fillStyle = '#020617';
        ctx.fillRect(0, 0, W, H);
        const f = frameOf();
        const k = Math.min(W, H) / 2 / f.radius;
        const sx = (wx: number) => W / 2 + (wx - f.cx) * k;
        const sy = (wy: number) => H / 2 - (wy - f.cy) * k;

        // Label boxes already taken: the time badge (top left), the 3D button (top right), then each label drawn.
        type Box = { x: number; y: number; w: number; h: number };
        const taken: Box[] = [
            { x: 0, y: 0, w: 150, h: 44 },
            { x: W - 130, y: 0, w: 130, h: 60 },
        ];
        const free = (b: Box) => b.x >= 0 && b.y >= 0 && b.x + b.w <= W && b.y + b.h <= H && taken.every((q) => b.x + b.w <= q.x || q.x + q.w <= b.x || b.y + b.h <= q.y || q.y + q.h <= b.y);
        if (axes) {
            // X red, Y green through the centre of mass (all) or the followed body (zoom); Z comes out of the screen.
            const ox = f.follow === null ? sx(0) : W / 2;
            const oy = f.follow === null ? sy(0) : H / 2;
            ctx.lineWidth = 1;
            for (const [c, x1, y1, x2, y2] of [
                ['#ef4444', ox, oy, W, oy],
                ['#22c55e', ox, oy, ox, 0],
            ] as const) {
                ctx.strokeStyle = c;
                ctx.globalAlpha = 0.9;
                ctx.beginPath();
                ctx.moveTo(x1, y1);
                ctx.lineTo(x2, y2);
                ctx.stroke();
                ctx.globalAlpha = 0.3;
                ctx.beginPath();
                ctx.moveTo(x1, y1);
                ctx.lineTo(2 * x1 - x2, 2 * y1 - y2);
                ctx.stroke();
            }
            ctx.globalAlpha = 1;
            ctx.font = '600 13px system-ui, sans-serif';
            ctx.fillStyle = '#ef4444';
            ctx.fillText('X', W - 16, oy - 6);
            ctx.fillStyle = '#22c55e';
            ctx.fillText('Y', ox + 6, 16);
            ctx.fillStyle = '#fde68a';
            // Khối Lạnh keeps the Sun at rest at the centre (like the Solar System pages); the others use the centre of mass.
            const origin = f.follow !== null ? t(bodyKey(p.looks[f.follow].key)) : preset === 'cold-block' ? t(bodyKey('sun')) : t('tb.lab.origin');
            const label = `0, 0, 0 · ${origin}`;
            const lw = ctx.measureText(label).width;
            const lx = Math.max(4, Math.min(ox + 6, W - lw - 4));
            const ly = Math.max(oy + 16, 16);
            ctx.fillText(label, lx, ly);
            taken.push({ x: lx - 2, y: ly - 13, w: lw + 4, h: 17 });
        }

        // Paths: every sample, relative to the followed body in the close-up.
        const samples = trail.current;
        for (let i = 0; i < 3; i++) {
            if (samples.length < 2) break;
            ctx.strokeStyle = p.looks[i].color;
            ctx.globalAlpha = 0.75;
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            for (let s = 0; s < samples.length; s++) {
                const q = samples[s];
                const ox = f.follow === null ? 0 : q[3 * f.follow] - f.cx;
                const oy = f.follow === null ? 0 : q[3 * f.follow + 1] - f.cy;
                const px = sx(q[3 * i] - ox);
                const py = sy(q[3 * i + 1] - oy);
                if (s === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
            }
            ctx.stroke();
        }
        ctx.globalAlpha = 1;

        // Bodies, then their names (skipped when two would overlap); off-screen ones as an arrow at the edge.
        for (let i = 0; i < 3; i++) {
            const look = p.looks[i];
            let px = sx(x[3 * i]);
            let py = sy(x[3 * i + 1]);
            const off = px < 0 || px > W || py < 0 || py > H;
            const name = t(bodyKey(look.key));
            if (off) {
                const a = Math.atan2(py - H / 2, px - W / 2);
                px = W / 2 + Math.cos(a) * (W / 2 - 18);
                py = H / 2 + Math.sin(a) * (H / 2 - 18);
                ctx.fillStyle = look.color;
                ctx.beginPath();
                ctx.moveTo(px + Math.cos(a) * 10, py + Math.sin(a) * 10);
                ctx.lineTo(px + Math.cos(a + 2.5) * 8, py + Math.sin(a + 2.5) * 8);
                ctx.lineTo(px + Math.cos(a - 2.5) * 8, py + Math.sin(a - 2.5) * 8);
                ctx.fill();
            } else if (look.key === 'coldBlock') {
                // Khối Lạnh (fiction): a dirty snowball. Near the Sun its ice sublimates: it shrinks and grows a
                // tail that always points away from the Sun (drawn from the true Sun direction).
                const sx0 = sx(x[0]), sy0 = sy(x[1]);
                const rAu = Math.hypot(x[3 * i] - x[0], x[3 * i + 1] - x[1]);
                const nearest = Math.min(rAu, sim.current?.minTarget ?? rAu);
                const size = look.px * (0.5 + 0.5 * Math.min(1, nearest / 3));
                if (rAu < 3) {
                    const ux = px - sx0, uy = py - sy0;
                    const ul = Math.hypot(ux, uy) || 1;
                    const len = Math.min(140, 26 * (3 / Math.max(rAu, 0.15)));
                    const tx = px + (ux / ul) * len, ty = py + (uy / ul) * len;
                    const grad = ctx.createLinearGradient(px, py, tx, ty);
                    grad.addColorStop(0, 'rgba(224,242,254,0.9)');
                    grad.addColorStop(1, 'rgba(125,211,252,0)');
                    ctx.strokeStyle = grad;
                    ctx.lineCap = 'round';
                    ctx.lineWidth = size * 1.6;
                    ctx.beginPath();
                    ctx.moveTo(px, py);
                    ctx.lineTo(tx, ty);
                    ctx.stroke();
                    ctx.lineWidth = 1;
                    ctx.lineCap = 'butt';
                }
                ctx.fillStyle = '#f8fafc';
                ctx.shadowColor = '#7dd3fc';
                ctx.shadowBlur = 10;
                ctx.beginPath();
                ctx.ellipse(px, py, size * 1.1, size * 0.9, 0.5, 0, Math.PI * 2);
                ctx.fill();
                ctx.shadowBlur = 0;
                ctx.fillStyle = 'rgba(100,116,139,0.7)';
                ctx.beginPath();
                ctx.arc(px - size * 0.3, py + size * 0.2, size * 0.25, 0, Math.PI * 2);
                ctx.fill();
            } else {
                ctx.fillStyle = look.color;
                ctx.shadowColor = look.color;
                ctx.shadowBlur = i === picked && status === 'setup' ? 14 : 6;
                ctx.beginPath();
                ctx.arc(px, py, look.px, 0, Math.PI * 2);
                ctx.fill();
                ctx.shadowBlur = 0;
                if (i === picked && status === 'setup') {
                    ctx.strokeStyle = '#ffffff';
                    ctx.lineWidth = 1.5;
                    ctx.beginPath();
                    ctx.arc(px, py, look.px + 5, 0, Math.PI * 2);
                    ctx.stroke();
                }
            }
            // The followed body is already named at the origin. Others: the first free spot around them, else no name.
            if (i !== f.follow || !axes) {
                ctx.font = '600 13px system-ui, sans-serif';
                const w = ctx.measureText(name).width;
                const g = look.px + 5;
                const spot = [
                    { x: px + g, y: py - g - 14 },
                    { x: px - g - w, y: py - g - 14 },
                    { x: px + g, y: py + g },
                    { x: px - g - w, y: py + g },
                ]
                    .map((q) => ({ x: q.x - 2, y: q.y, w: w + 4, h: 16 }))
                    .find(free);
                if (spot) {
                    ctx.fillStyle = '#e2e8f0';
                    ctx.fillText(name, spot.x + 2, spot.y + 12);
                    taken.push(spot);
                }
            }
        }
    }, [positionsNow, frameOf, axes, p, picked, status, t, preset]);

    useEffect(() => {
        draw();
        const el = canvas.current;
        if (!el) return;
        const ro = new ResizeObserver(() => draw());
        ro.observe(el);
        return () => ro.disconnect();
    }, [draw, show3d]);

    // ── Running ─────────────────────────────────────────────────────────────
    const send = useCallback(
        (start: BodyInit[]) => {
            if (!ready) return;
            const body = cold ? { preset, aim: { at: coldAt.current.toISOString(), angle: aim, speed: speedKm } } : { preset, bodies: roundBodies(start) };
            call('/api/three-body/run', { method: 'POST', body })
                .then(async (r) => (r.ok ? setSaved((await r.json()) as { id: number; step: boolean; piece?: boolean }) : null))
                .catch(() => undefined);
        },
        [ready, call, preset, cold, aim, speedKm]
    );

    const loop = useCallback(
        (start: BodyInit[]) => {
            let last = performance.now();
            const step = (ts: number) => {
                const s = sim.current;
                if (!s) return;
                const dt = Math.min(0.1, (ts - last) / 1000);
                last = ts;
                const target = Math.min(p.duration, s.t + (p.duration * dt * speed) / RUN_SECONDS);
                const every = p.duration / SAMPLES;
                const used = s.steps;
                let res: ReturnType<typeof advance> = { outcome: null, who: [] };
                while (s.t < target - 1e-12 && !res.outcome) {
                    const next = Math.min(target, (Math.floor(s.t / every + 1e-9) + 1) * every);
                    res = advance(s, p, next, FRAME_STEPS - (s.steps - used));
                    if (Math.abs(s.t - next) < 1e-9 || res.outcome) trail.current.push(Float64Array.from(s.x));
                    if (s.steps - used >= FRAME_STEPS) break;
                }
                if (!res.outcome && s.t >= p.duration - 1e-9) res = advance(s, p, p.duration);
                if (p.goal) setClosest({ j: s.minHelper, s: s.minTarget });
                setReadout({ t: s.t, drift: e0.current ? Math.abs((energy(s) - e0.current) / e0.current) : 0 });
                setFrame3d((n) => n + 1);
                draw();
                if (res.outcome) {
                    setOutcome({ outcome: res.outcome, who: res.who });
                    setStatus('done');
                    send(start);
                    return;
                }
                raf.current = requestAnimationFrame(step);
            };
            raf.current = requestAnimationFrame(step);
        },
        [p, speed, draw, send]
    );

    const run = () => {
        if (!setup) return;
        if (status === 'paused' && sim.current) {
            setStatus('running');
            loop(startBodies(preset, setup));
            return;
        }
        // A changed mass or a dragged body moves the centre of mass: start from it, at rest, so the
        // system stays in the picture (the server gets these same bodies).
        const start = startBodies(preset, setup);
        setClosest(null);
        sim.current = makeSim(p.G, start);
        e0.current = energy(sim.current);
        trail.current = [Float64Array.from(sim.current.x)];
        setOutcome(null);
        setSaved(null);
        setStatus('running');
        loop(start);
    };
    const pause = () => {
        cancelAnimationFrame(raf.current);
        setStatus('paused');
    };
    const again = () => {
        cancelAnimationFrame(raf.current);
        sim.current = null;
        trail.current = [];
        setStatus('setup');
        setOutcome(null);
        setSaved(null);
        setReadout({ t: 0, drift: 0 });
    };
    useEffect(() => () => cancelAnimationFrame(raf.current), []);
    // The speed applies from the next frame on.
    useEffect(() => {
        if (status !== 'running' || !setup) return;
        cancelAnimationFrame(raf.current);
        loop(startBodies(preset, setup));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [speed]);

    // ── Moving a body (setup only) ──────────────────────────────────────────
    const moveBody = useCallback(
        (i: number, wx: number, wy: number) => {
            setBodies((cur) => {
                if (!cur) return cur;
                const r = Math.hypot(wx, wy);
                const k = r > p.maxR ? p.maxR / r : 1;
                const next = cur.map((b, j) => (j === i ? { ...b, p: { x: wx * k, y: wy * k, z: b.p.z } } : b));
                for (let a = 0; a < 3; a++)
                    for (let b = a + 1; b < 3; b++)
                        if (Math.hypot(next[a].p.x - next[b].p.x, next[a].p.y - next[b].p.y) <= (p.looks[a].radius + p.looks[b].radius) * 1.5) return cur;
                return next;
            });
        },
        [p]
    );

    const toWorld = (e: React.PointerEvent<HTMLCanvasElement>) => {
        const el = canvas.current!;
        const rect = el.getBoundingClientRect();
        const f = frameOf();
        const k = Math.min(rect.width, rect.height) / 2 / f.radius;
        return { wx: f.cx + (e.clientX - rect.left - rect.width / 2) / k, wy: f.cy - (e.clientY - rect.top - rect.height / 2) / k, k, f, rect };
    };
    const onDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
        if (status !== 'setup' || !setup || cold) return;
        const { wx, wy, k, f } = toWorld(e);
        let best = -1;
        let bestD = 28;
        setup.forEach((b, i) => {
            const d = Math.hypot(b.p.x - wx, b.p.y - wy) * k;
            if (d < bestD && i !== f.follow) [best, bestD] = [i, d];
        });
        if (best < 0) return;
        drag.current = best;
        setPicked(best);
        e.currentTarget.setPointerCapture(e.pointerId);
    };
    const onMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
        if (drag.current === null) return;
        const { wx, wy } = toWorld(e);
        moveBody(drag.current, wx, wy);
    };
    const onUp = () => {
        drag.current = null;
    };
    const nudge = (dx: number, dy: number) => {
        if (status !== 'setup' || !setup) return;
        const f = frameOf();
        if (picked === f.follow) return;
        const b = setup[picked];
        moveBody(picked, b.p.x + dx * f.radius * 0.05, b.p.y + dy * f.radius * 0.05);
    };

    // ── Words ───────────────────────────────────────────────────────────────
    const nf = useMemo(() => new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }), [locale]);
    const timeText =
        p.units.time === 'day'
            ? t('tb.lab.timeDay', { n: nf.format(readout.t), total: nf.format(p.duration) })
            : p.units.time === 'year'
              ? t('tb.lab.timeYear', { n: nf.format(readout.t), total: nf.format(p.duration) })
              : t('tb.lab.timeLoop', { n: nf.format(readout.t / (p.duration / 3)), total: 3 });
    // Below a millionth of a percent the digits mean nothing to a reader: "< 0,000001".
    const driftText = readout.drift * 100 < 1e-6 ? `< ${new Intl.NumberFormat(locale, { maximumFractionDigits: 6 }).format(1e-6)}` : new Intl.NumberFormat(locale, { maximumSignificantDigits: 2 }).format(readout.drift * 100);
    const outcomeName = outcome ? t(`tb.outcome.${outcome.outcome}` as CopyKey) : null;
    const whoText = outcome?.who.length ? outcome.who.map((i) => t(bodyKey(p.looks[i].key))).join(' · ') : '';
    const back = groupId ? `/friends/${groupId}/journey/system` : '/journey/system';
    const btn = 'min-h-11 rounded-full border border-border_detail px-4 text-sm font-medium text-color_text hover:bg-color_hover disabled:opacity-50';

    const stage = (
        <section className="rounded-2xl border border-border_detail bg-slate-950 p-0">
            <div className="relative mx-auto aspect-square w-full max-w-[min(100%,calc(100dvh-12rem))] overflow-hidden rounded-2xl bg-slate-950">
                {show3d ? (
                    <Lab3d preset={preset} trail={trail.current} now={positionsNow()} frame={frame3d} axes={axes} follow={frameOf().follow} radius={frameOf().radius} label={t('tb.lab.title')} originLabel={t('tb.lab.origin')} />
                ) : (
                    <canvas
                        ref={canvas}
                        role="img"
                        aria-label={t('tb.lab.canvas', { preset: t(presetKey(preset, 'name')) })}
                        className={`block h-full w-full touch-none ${status === 'setup' ? 'cursor-grab' : ''}`}
                        onPointerDown={onDown}
                        onPointerMove={onMove}
                        onPointerUp={onUp}
                        onPointerCancel={onUp}
                    />
                )}
                <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-2">
                    <span className="rounded-full bg-black/60 px-3 py-1 text-xs font-semibold tabular-nums text-white">{timeText}</span>
                    {can3d ? (
                        <button type="button" onClick={() => setShow3d((v) => !v)} className="pointer-events-auto flex h-11 items-center rounded-full bg-white px-4 text-sm font-semibold text-stone-900 shadow">
                            {show3d ? t('j2.view2d') : t('j2.view3d')}
                        </button>
                    ) : null}
                </div>
                {cold ? (
                    <p className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-2 pt-6 text-center text-xs text-white/90">{t('tb.lab.fiction')}</p>
                ) : status === 'setup' && !show3d ? (
                    <p className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-2 pt-6 text-center text-xs text-white/90">{t('tb.lab.dragHint')}</p>
                ) : null}
            </div>
        </section>
    );

    return (
        <div className={pageWrap}>
            <header>
                <Link href={back} className="inline-flex min-h-6 items-center text-sm text-color_text_sec hover:text-color_text">
                    ← {t('j2.system.title')}
                </Link>
                <h1 className="mt-1 text-2xl font-bold text-color_text sm:text-3xl">{t('tb.lab.title')}</h1>
                <p className="mt-1 text-sm text-color_text_sec">{t('tb.lab.lead')}</p>
            </header>

            <div className="mt-4 flex flex-col gap-4 lg:grid lg:grid-cols-[minmax(0,1fr)_24rem] lg:items-start xl:grid-cols-[minmax(0,1fr)_28rem]">
                {/* Phone: presets and Chíp, then the picture, then the controls. Laptop: picture left, the rest right. */}
                <div className="order-2 lg:order-1 lg:min-w-0">{stage}</div>

                <aside className="contents lg:order-2 lg:flex lg:min-w-0 lg:flex-col lg:gap-4">
                    <div role="radiogroup" aria-label={t('tb.lab.presets')} className="order-1 flex flex-wrap gap-2">
                        {PRESET_IDS.map((id) => (
                            <button
                                key={id}
                                type="button"
                                role="radio"
                                aria-checked={preset === id}
                                onClick={() => setPreset(id)}
                                className={`min-h-11 rounded-full px-4 text-sm font-semibold ${preset === id ? 'bg-blue-600 text-white' : 'border border-border_detail text-color_text hover:bg-color_hover'}`}
                            >
                                {t(presetKey(id, 'name'))}
                            </button>
                        ))}
                    </div>
                    <div className="order-1">
                        <ChipLine text={outcome ? t(`tb.chip.${outcome.outcome}` as CopyKey) : t(presetKey(preset, 'chip'))} />
                    </div>

                    <section className={`${card} order-3 space-y-3`}>
                        <div className="flex flex-wrap gap-2">
                            {status === 'running' ? (
                                <button type="button" onClick={pause} className="min-h-11 rounded-full bg-blue-600 px-6 text-base font-bold text-white hover:bg-blue-700">
                                    ❚❚ {t('tb.lab.pause')}
                                </button>
                            ) : status === 'done' ? (
                                <button type="button" onClick={again} className="min-h-11 rounded-full bg-blue-600 px-6 text-base font-bold text-white hover:bg-blue-700">
                                    ↺ {t('tb.lab.again')}
                                </button>
                            ) : (
                                <button type="button" onClick={run} disabled={!setup} className="min-h-11 rounded-full bg-blue-600 px-6 text-base font-bold text-white hover:bg-blue-700 disabled:opacity-50">
                                    ▶ {status === 'paused' ? t('tb.lab.resume') : t('tb.lab.run')}
                                </button>
                            )}
                            <button type="button" className={btn} onClick={() => reset(preset)}>
                                {t('tb.lab.reset')}
                            </button>
                            <label className="flex min-h-11 items-center gap-2 text-sm text-color_text">
                                <span className="text-color_text_sec">{t('tb.lab.speed')}</span>
                                <select value={speed} onChange={(e) => setSpeed(Number(e.target.value))} className="h-11 rounded-lg border border-border_detail bg-color_sec px-2 text-base text-color_text">
                                    {[1, 2, 4].map((s) => (
                                        <option key={s} value={s}>
                                            ×{s}
                                        </option>
                                    ))}
                                </select>
                            </label>
                        </div>
                        {outcome ? (
                            <div className="rounded-xl bg-blue-500/10 p-3 text-sm text-color_text" aria-live="polite">
                                <p className="font-semibold">
                                    {outcomeName}
                                    {whoText ? ` · ${whoText}` : ''}
                                </p>
                                <p className="mt-1 text-color_text_sec">{t('tb.lab.drift', { pct: driftText })}</p>
                                {saved?.step ? <p className="mt-1 text-emerald-600 dark:text-emerald-400">✓ {t('tb.lab.missionDone')}</p> : null}
                                {saved?.piece ? <p className="mt-1 text-emerald-600 dark:text-emerald-400">✓ {t('tb.lab.pieceDone')}</p> : null}
                                {saved ? (
                                    <button type="button" onClick={() => setSharing(true)} className="mt-2 min-h-11 rounded-full border border-border_detail px-4 text-sm font-semibold text-color_text hover:bg-color_hover">
                                        {t('tb.lab.share')}
                                    </button>
                                ) : null}
                            </div>
                        ) : status !== 'setup' ? (
                            <p className="text-xs text-color_text_sec tabular-nums">{t('tb.lab.drift', { pct: driftText })}</p>
                        ) : null}
                        <div className="flex flex-wrap items-center gap-2">
                            {p.zoom ? (
                                <div role="radiogroup" aria-label={t('tb.lab.view')} className="flex flex-wrap gap-2">
                                    {(['all', 'zoom'] as const).map((v) => (
                                        <button
                                            key={v}
                                            type="button"
                                            role="radio"
                                            aria-checked={view === v}
                                            onClick={() => setView(v)}
                                            className={`min-h-11 rounded-full px-4 text-sm font-semibold ${view === v ? 'bg-indigo-600 text-white' : 'border border-border_detail text-color_text hover:bg-color_hover'}`}
                                        >
                                            {v === 'all' ? t('tb.lab.viewAll') : t('tb.lab.viewZoom', { name: t(bodyKey(p.looks[p.zoom!.around].key)) })}
                                        </button>
                                    ))}
                                </div>
                            ) : null}
                            <button
                                type="button"
                                role="switch"
                                aria-checked={axes}
                                onClick={() => setAxes(!axes)}
                                className={`flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold ${axes ? 'bg-blue-600 text-white' : 'border border-border_detail text-color_text hover:bg-color_hover'}`}
                            >
                                <span aria-hidden>📐</span> {t('j2.axes.toggle')}
                            </button>
                        </div>
                        {axes && !cold ? <p className="text-xs text-color_text_sec">{t('tb.lab.axesNote')}</p> : null}
                    </section>

                    {cold ? (
                        <section className={`${card} order-4 space-y-3`}>
                            <h2 className="font-semibold text-color_text">{t('tb.body.coldBlock')}</h2>
                            {(
                                [
                                    ['aim', t('tb.lab.aim'), aim, setAim, COLD_BLOCK.aim, '°'],
                                    ['speed', t('tb.lab.launch'), speedKm, setSpeedKm, COLD_BLOCK.speed, ' km/s'],
                                ] as const
                            ).map(([key, label, value, set, range, unit]) => {
                                const clamp = (v: number) => Math.round(Math.min(range.max, Math.max(range.min, v)) * 10) / 10;
                                return (
                                    <div key={key}>
                                        <label className="flex items-baseline justify-between gap-2 text-sm text-color_text" htmlFor={`tb-${key}`}>
                                            <span>{label}</span>
                                            <span className="tabular-nums">
                                                {new Intl.NumberFormat(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(value)}
                                                {unit}
                                            </span>
                                        </label>
                                        <div className="flex items-center gap-2">
                                            <button type="button" disabled={status !== 'setup'} onClick={() => set(clamp(value - range.step))} className={`${btn} w-11 flex-none px-0`} aria-label={`${label} −`}>
                                                −
                                            </button>
                                            <input
                                                id={`tb-${key}`}
                                                type="range"
                                                min={range.min}
                                                max={range.max}
                                                step={range.step}
                                                value={value}
                                                disabled={status !== 'setup'}
                                                onChange={(e) => set(clamp(Number(e.target.value)))}
                                                className="h-11 min-w-0 flex-1 accent-blue-600"
                                            />
                                            <button type="button" disabled={status !== 'setup'} onClick={() => set(clamp(value + range.step))} className={`${btn} w-11 flex-none px-0`} aria-label={`${label} +`}>
                                                +
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                            <p className="text-sm tabular-nums text-color_text" aria-live="polite">
                                {closest
                                    ? t('tb.lab.closest', {
                                          // Two significant digits: a close pass by Jupiter is a few thousandths of an AU, never "0".
                                          j: new Intl.NumberFormat(locale, { maximumSignificantDigits: 2 }).format(closest.j),
                                          s: new Intl.NumberFormat(locale, { maximumSignificantDigits: 2 }).format(closest.s),
                                      })
                                    : t('tb.lab.coldHint')}
                            </p>
                        </section>
                    ) : (
                    <section className={`${card} order-4 space-y-3`}>
                        <h2 className="font-semibold text-color_text">{t('tb.lab.bodies')}</h2>
                        {setup?.map((b, i) => (
                            <div key={`${preset}-${i}`} className={`rounded-xl border p-2 ${picked === i ? 'border-blue-500' : 'border-border_detail'}`}>
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <button type="button" onClick={() => setPicked(i)} aria-pressed={picked === i} className="flex min-h-11 items-center gap-2 text-sm font-semibold text-color_text">
                                        <span aria-hidden className="h-3 w-3 rounded-full" style={{ background: p.looks[i].color }} />
                                        {t(bodyKey(p.looks[i].key))}
                                    </button>
                                    <span className="text-xs tabular-nums text-color_text_sec">×{nf.format(10 ** massLog[i])}</span>
                                </div>
                                <label className="block text-xs text-color_text_sec">
                                    {t('tb.lab.mass')}
                                    <input
                                        type="range"
                                        min={p.massRange[0]}
                                        max={p.massRange[1]}
                                        step={0.05}
                                        value={massLog[i]}
                                        disabled={status !== 'setup'}
                                        onChange={(e) => setMassLog((m) => m.map((v, j) => (j === i ? Number(e.target.value) : v)))}
                                        className="mt-1 h-11 w-full accent-blue-600"
                                    />
                                </label>
                            </div>
                        ))}
                        <div className="flex flex-wrap items-center gap-2" aria-label={t('tb.lab.nudge')}>
                            <span className="text-xs text-color_text_sec">{t('tb.lab.nudge')}</span>
                            {(
                                [
                                    ['←', -1, 0],
                                    ['↑', 0, 1],
                                    ['↓', 0, -1],
                                    ['→', 1, 0],
                                ] as const
                            ).map(([label, dx, dy]) => (
                                <button key={label} type="button" disabled={status !== 'setup'} onClick={() => nudge(dx, dy)} className={`${btn} w-11 px-0`} aria-label={`${t('tb.lab.nudge')} ${label}`}>
                                    {label}
                                </button>
                            ))}
                        </div>
                    </section>
                    )}
                </aside>
            </div>

            <div className="mt-4 grid gap-4 lg:grid-cols-2">
                <section className={card}>
                    <h2 className="font-semibold text-color_text">{t('tb.why.title')}</h2>
                    <div className="mt-2 space-y-2">
                        <ChipLine text={t('tb.why.one')} />
                        <ChipLine text={t('tb.why.two')} />
                        <ChipLine text={t('tb.why.three')} />
                    </div>
                </section>
                <section className={card}>
                    <h2 className="font-semibold text-color_text">{t(presetKey(preset, 'name'))}</h2>
                    <p className="mt-2 text-sm text-color_text">{t(presetKey(preset, 'facts'))}</p>
                    <p className="mt-2 text-xs text-color_text_sec">{t(presetKey(preset, 'simple'))}</p>
                    <p className="mt-2 text-xs text-color_text_sec">{t('tb.lab.method')}</p>
                    <Link href="/events/tuan-le-ba-vat-the" className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold text-color_accent hover:underline">
                        🪐 {t('tb.week.title')} →
                    </Link>
                </section>
            </div>

            {sharing && saved ? (
                <ShareSheet
                    target={{ kind: 'ORBIT', score: saved.id, text: t('tb.shareText', { preset: t(presetKey(preset, 'name')), outcome: outcomeName ?? '' }), title: t('tb.lab.title') }}
                    surface="three-body-lab"
                    onClose={() => setSharing(false)}
                />
            ) : null}
        </div>
    );
}
