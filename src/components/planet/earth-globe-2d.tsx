'use client';

/**
 * H2 · Trái Đất in 2D, drawn like the 3D terrarium (a glass orb on a plum night, paper tags): the
 * NASA Blue Marble picture drawn on a globe, lit by the Sun where it
 * really is now (day and night), with the equator, the two tropics (23.44°), Vietnam and the
 * point where the Sun is overhead. Plain canvas, no three.js: about 55 kB of picture (110 kB on
 * a large screen). Drag to turn.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { AXIAL_TILT, VIETNAM, subsolar, unitOf } from '@/src/lib/planet/workshop-earth';

const RAD = Math.PI / 180;

type Tex = { w: number; h: number; data: Uint8ClampedArray };

export interface GlobeLabels {
    alt: string;
    vietnam: string;
    sun: string;
    tropic: string;
    equator: string;
    drag: string;
}

/** `decor`: festival icons (Noel, Tết, Trung Thu) drawn around Vietnam while the festival lasts. */
export function EarthGlobe2d({ at, labels, decor = [], className = '' }: { at: Date; labels: GlobeLabels; decor?: readonly string[]; className?: string }) {
    const canvas = useRef<HTMLCanvasElement>(null);
    const [tex, setTex] = useState<Tex | null>(null);
    const [view, setView] = useState<{ lon: number; lat: number }>({ lon: VIETNAM.lon, lat: 12 });
    const drag = useRef<{ x: number; y: number; lon: number; lat: number } | null>(null);

    // The picture, once: small for a phone, larger for a big screen.
    useEffect(() => {
        let cancelled = false;
        const big = window.devicePixelRatio * Math.min(window.innerWidth, 560) > 760;
        const img = new Image();
        img.decoding = 'async';
        img.src = `/planets/earth-globe-${big ? 2048 : 1024}.webp`;
        img.onload = () => {
            if (cancelled) return;
            const c = document.createElement('canvas');
            c.width = img.naturalWidth;
            c.height = img.naturalHeight;
            const ctx = c.getContext('2d', { willReadFrequently: true });
            if (!ctx) return;
            ctx.drawImage(img, 0, 0);
            setTex({ w: c.width, h: c.height, data: ctx.getImageData(0, 0, c.width, c.height).data });
        };
        return () => {
            cancelled = true;
        };
    }, []);

    const draw = useCallback(() => {
        const el = canvas.current;
        if (!el) return;
        const css = el.clientWidth || 320;
        const n = Math.min(720, Math.round(css * Math.min(2, window.devicePixelRatio || 1)));
        if (el.width !== n) {
            el.width = n;
            el.height = n;
        }
        const ctx = el.getContext('2d');
        if (!ctx) return;
        ctx.clearRect(0, 0, n, n);
        // The terrarium look of the 3D Pocket World: the Earth floats inside a glass orb against a
        // plum night, the window reflected on the glass; labels are small paper tags.
        const c0 = n / 2;
        const G = n * 0.485; // glass orb
        const R = n * 0.385; // the Earth
        const lo0 = view.lon * RAD;
        const la0 = view.lat * RAD;
        // View basis in Earth-fixed coordinates (x lon 0, z North Pole).
        const C = [Math.cos(la0) * Math.cos(lo0), Math.cos(la0) * Math.sin(lo0), Math.sin(la0)];
        const E = [-Math.sin(lo0), Math.cos(lo0), 0];
        const N = [-Math.sin(la0) * Math.cos(lo0), -Math.sin(la0) * Math.sin(lo0), Math.cos(la0)];
        const S = unitOf(subsolar(at));
        // The Sun's direction on screen, for the rim light and the glass highlight.
        const sx = S[0] * E[0] + S[1] * E[1] + S[2] * E[2];
        const sy = S[0] * N[0] + S[1] * N[1] + S[2] * N[2];

        // Inside the glass: the night sky with a few fixed stars.
        ctx.save();
        ctx.beginPath();
        ctx.arc(c0, c0, G, 0, Math.PI * 2);
        ctx.clip();
        const sky = ctx.createRadialGradient(c0 - G * 0.25, c0 - G * 0.35, G * 0.1, c0, c0, G);
        sky.addColorStop(0, '#3a3150');
        sky.addColorStop(0.6, '#262033');
        sky.addColorStop(1, '#17131d');
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, n, n);
        let seed = 9;
        const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
        for (let i = 0; i < 70; i++) {
            const a = rnd() * Math.PI * 2;
            const d = Math.sqrt(rnd()) * G;
            const x = c0 + Math.cos(a) * d;
            const y = c0 + Math.sin(a) * d;
            if (Math.hypot(x - c0, y - c0) < R * 1.06) continue;
            ctx.fillStyle = `rgba(255,250,240,${0.35 + rnd() * 0.5})`;
            ctx.beginPath();
            ctx.arc(x, y, (0.6 + rnd() * 1.1) * (n / 480), 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();

        // Atmosphere: a thin blue rim, brighter on the side the Sun lights.
        const glow = ctx.createRadialGradient(c0, c0, R * 0.97, c0, c0, R * 1.12);
        glow.addColorStop(0, 'rgba(140,195,255,0.55)');
        glow.addColorStop(1, 'rgba(140,195,255,0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(c0, c0, R * 1.12, 0, Math.PI * 2);
        ctx.fill();

        if (tex) {
            const out = ctx.getImageData(0, 0, n, n);
            const o = out.data;
            const x0 = Math.floor(c0 - R);
            const x1 = Math.ceil(c0 + R);
            for (let py = x0; py < x1; py++) {
                const y = (c0 - py - 0.5) / R;
                for (let px = x0; px < x1; px++) {
                    const x = (px + 0.5 - c0) / R;
                    const q = x * x + y * y;
                    if (q > 1) continue;
                    const z = Math.sqrt(1 - q);
                    const X = x * E[0] + y * N[0] + z * C[0];
                    const Y = x * E[1] + y * N[1] + z * C[1];
                    const Z = x * E[2] + y * N[2] + z * C[2];
                    const lat = Math.asin(Z);
                    const lon = Math.atan2(Y, X);
                    const u = Math.min(tex.w - 1, Math.floor(((lon / Math.PI + 1) / 2) * tex.w));
                    const v = Math.min(tex.h - 1, Math.floor((0.5 - lat / Math.PI) * tex.h));
                    const ti = (v * tex.w + u) * 4;
                    const light = X * S[0] + Y * S[1] + Z * S[2];
                    // Day 1, night 0, a soft twilight band about 10° wide.
                    const day = Math.min(1, Math.max(0, (light + 0.09) / 0.18));
                    const limb = 0.78 + 0.22 * Math.pow(z, 0.6);
                    const k = (0.16 + 0.9 * day) * limb;
                    let r = tex.data[ti] * k;
                    let g = tex.data[ti + 1] * k;
                    let b = tex.data[ti + 2] * k;
                    // Sea glint where the Sun is mirrored (water: more blue than red).
                    const spec = day * Math.pow(Math.max(0, light * z + (x * sx + y * sy) * 0.05), 24);
                    if (tex.data[ti + 2] > tex.data[ti] + 12) {
                        r += 255 * spec * 0.55;
                        g += 245 * spec * 0.55;
                        b += 220 * spec * 0.55;
                    }
                    // Night: a deep plum blue like the terrarium's night, not black.
                    r += 18 * (1 - day);
                    g += 16 * (1 - day);
                    b += 46 * (1 - day);
                    // Twilight: a thin warm band along the terminator.
                    const dusk = Math.max(0, 1 - Math.abs(light) / 0.08) * 0.35;
                    r += 120 * dusk;
                    g += 60 * dusk;
                    // Atmospheric haze at the lit edge.
                    const haze = Math.pow(1 - z, 3) * day * 0.8;
                    r = r * (1 - haze) + 150 * haze;
                    g = g * (1 - haze) + 200 * haze;
                    b = b * (1 - haze) + 255 * haze;
                    const oi = (py * n + px) * 4;
                    o[oi] = Math.min(255, r);
                    o[oi + 1] = Math.min(255, g);
                    o[oi + 2] = Math.min(255, b);
                    o[oi + 3] = 255;
                }
            }
            ctx.putImageData(out, 0, 0);
        } else {
            const ph = ctx.createRadialGradient(c0 - R * 0.3, c0 - R * 0.3, R * 0.1, c0, c0, R);
            ph.addColorStop(0, '#3f7fd0');
            ph.addColorStop(1, '#16305f');
            ctx.fillStyle = ph;
            ctx.beginPath();
            ctx.arc(c0, c0, R, 0, Math.PI * 2);
            ctx.fill();
        }

        // Project a (lat, lon) to the canvas; null when on the far side.
        const project = (lat: number, lon: number): [number, number] | null => {
            const p = unitOf({ lat, lon });
            const z = p[0] * C[0] + p[1] * C[1] + p[2] * C[2];
            if (z < 0.02) return null;
            const x = p[0] * E[0] + p[1] * E[1] + p[2] * E[2];
            const y = p[0] * N[0] + p[1] * N[1] + p[2] * N[2];
            return [c0 + x * R, c0 - y * R];
        };
        const line = (lat: number, color: string, dash: number[]) => {
            ctx.strokeStyle = color;
            ctx.lineWidth = Math.max(1, n / 320);
            ctx.lineCap = 'round';
            ctx.setLineDash(dash.map((d) => (d * n) / 360));
            ctx.beginPath();
            let pen = false;
            for (let lon = -180; lon <= 180; lon += 2) {
                const p = project(lat, lon);
                if (!p) {
                    pen = false;
                    continue;
                }
                if (pen) ctx.lineTo(p[0], p[1]);
                else ctx.moveTo(p[0], p[1]);
                pen = true;
            }
            ctx.stroke();
            ctx.setLineDash([]);
        };
        line(0, 'rgba(250,245,236,0.75)', [5, 4]);
        line(AXIAL_TILT, 'rgba(242,212,138,0.85)', [1.5, 4]);
        line(-AXIAL_TILT, 'rgba(242,212,138,0.85)', [1.5, 4]);

        const font = Math.round(n / 30);
        // A paper tag (the source's panels): cream fill, warm border, walnut text, an optional colour dot.
        const tag = (text: string, x: number, y: number, dot?: string, align: 'left' | 'center' = 'left') => {
            ctx.font = `600 ${font}px system-ui, sans-serif`;
            const w = ctx.measureText(text).width + font * (dot ? 1.9 : 1.1);
            const h = font * 1.65;
            let left = align === 'center' ? x - w / 2 : x;
            left = Math.max(n * 0.04, Math.min(n * 0.96 - w, left));
            const top = y - h / 2;
            ctx.fillStyle = 'rgba(250,245,236,0.94)';
            ctx.strokeStyle = 'rgba(203,187,163,0.95)';
            ctx.lineWidth = Math.max(1, n / 480);
            ctx.beginPath();
            ctx.roundRect(left, top, w, h, h * 0.38);
            ctx.fill();
            ctx.stroke();
            let tx = left + font * 0.55;
            if (dot) {
                ctx.fillStyle = dot;
                ctx.beginPath();
                ctx.arc(tx + font * 0.3, y, font * 0.3, 0, Math.PI * 2);
                ctx.fill();
                tx += font * 0.8;
            }
            ctx.fillStyle = '#2b221b';
            ctx.textBaseline = 'middle';
            ctx.fillText(text, tx, y + font * 0.04);
        };
        // Line names at the left edge of the visible disc.
        for (const [lat, text, dot] of [
            [AXIAL_TILT, `${labels.tropic} 23,44°`, '#d9a93a'],
            [0, labels.equator, '#f4ede1'],
            [-AXIAL_TILT, `${labels.tropic} −23,44°`, '#d9a93a'],
        ] as const) {
            const p = project(lat, view.lon - 58);
            if (p) tag(text, p[0] - font * 0.5, p[1] - font * 1.05, dot);
        }

        const sun = subsolar(at);
        const sp = project(sun.lat, sun.lon);
        if (sp) {
            const halo = ctx.createRadialGradient(sp[0], sp[1], 0, sp[0], sp[1], n / 18);
            halo.addColorStop(0, 'rgba(255,236,170,0.9)');
            halo.addColorStop(1, 'rgba(255,214,92,0)');
            ctx.fillStyle = halo;
            ctx.beginPath();
            ctx.arc(sp[0], sp[1], n / 18, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#ffd45c';
            ctx.strokeStyle = '#fff6d8';
            ctx.lineWidth = n / 260;
            ctx.beginPath();
            ctx.arc(sp[0], sp[1], n / 46, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            tag(`☀ ${labels.sun}`, sp[0] + n / 34, sp[1] + font * 1.4);
        }
        const vp = project(VIETNAM.lat, VIETNAM.lon);
        if (vp) {
            // A map pin: white ring, red head, a short stem.
            ctx.fillStyle = 'rgba(0,0,0,0.35)';
            ctx.beginPath();
            ctx.ellipse(vp[0], vp[1] + n / 140, n / 90, n / 240, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#e5484d';
            ctx.strokeStyle = '#fffdf8';
            ctx.lineWidth = n / 220;
            ctx.beginPath();
            ctx.arc(vp[0], vp[1], n / 70, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            tag(labels.vietnam, vp[0] + n / 36, vp[1] - font * 1.1, '#e5484d');
            if (decor.length) {
                ctx.font = `${Math.round(font * 1.3)}px system-ui, sans-serif`;
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                decor.forEach((icon, i) => {
                    const a = Math.PI * (0.55 + (i * 0.9) / Math.max(1, decor.length - 1));
                    ctx.fillText(icon, vp[0] + Math.cos(a) * n * 0.075, vp[1] + Math.sin(a) * n * 0.075);
                });
                ctx.textAlign = 'start';
            }
        }

        // The glass: a window reflected at the top left, a soft highlight, the blue rim of the orb.
        ctx.save();
        ctx.beginPath();
        ctx.arc(c0, c0, G, 0, Math.PI * 2);
        ctx.clip();
        ctx.translate(c0 - G * 0.62, c0 - G * 0.78);
        ctx.rotate(-0.18);
        const pane = G * 0.27;
        const gap = G * 0.035;
        ctx.fillStyle = 'rgba(255,255,255,0.075)';
        for (const [px, py] of [
            [0, 0],
            [pane + gap, 0],
            [0, pane * 1.15 + gap],
            [pane + gap, pane * 1.15 + gap],
        ]) {
            ctx.beginPath();
            ctx.roundRect(px, py, pane, pane * 1.15, pane * 0.08);
            ctx.fill();
        }
        ctx.restore();
        const shine = ctx.createLinearGradient(c0 - G, c0 - G, c0 + G * 0.2, c0 + G * 0.2);
        shine.addColorStop(0, 'rgba(255,255,255,0.10)');
        shine.addColorStop(0.5, 'rgba(255,255,255,0)');
        ctx.fillStyle = shine;
        ctx.beginPath();
        ctx.arc(c0, c0, G, 0, Math.PI * 2);
        ctx.fill();
        const rim = ctx.createLinearGradient(c0 - G, c0 - G, c0 + G, c0 + G);
        rim.addColorStop(0, 'rgba(150,196,236,0.95)');
        rim.addColorStop(1, 'rgba(70,120,170,0.85)');
        ctx.strokeStyle = rim;
        ctx.lineWidth = n / 110;
        ctx.beginPath();
        ctx.arc(c0, c0, G - n / 220, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,0.25)';
        ctx.lineWidth = n / 500;
        ctx.beginPath();
        ctx.arc(c0, c0, G - n / 70, Math.PI * 1.05, Math.PI * 1.45);
        ctx.stroke();
    }, [at, tex, view, labels, decor]);

    useEffect(() => {
        const id = requestAnimationFrame(draw);
        return () => cancelAnimationFrame(id);
    }, [draw]);

    useEffect(() => {
        const el = canvas.current;
        if (!el || typeof ResizeObserver === 'undefined') return;
        const ro = new ResizeObserver(() => requestAnimationFrame(draw));
        ro.observe(el);
        return () => ro.disconnect();
    }, [draw]);

    return (
        <div className={`relative ${className}`}>
            <canvas
                ref={canvas}
                role="img"
                aria-label={labels.alt}
                className="aspect-square w-full cursor-grab touch-none select-none active:cursor-grabbing"
                onPointerDown={(e) => {
                    e.currentTarget.setPointerCapture(e.pointerId);
                    drag.current = { x: e.clientX, y: e.clientY, lon: view.lon, lat: view.lat };
                }}
                onPointerMove={(e) => {
                    const d = drag.current;
                    if (!d) return;
                    const w = e.currentTarget.clientWidth || 320;
                    const k = 180 / w;
                    setView({ lon: d.lon - (e.clientX - d.x) * k, lat: Math.max(-60, Math.min(60, d.lat + (e.clientY - d.y) * k)) });
                }}
                onPointerUp={() => (drag.current = null)}
                onPointerCancel={() => (drag.current = null)}
            />
            <p className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center">
                <span className="rounded-lg border border-terra-line-strong bg-terra-paper/90 px-2 py-0.5 text-[11px] text-terra-mute shadow">{labels.drag}</span>
            </p>
        </div>
    );
}
