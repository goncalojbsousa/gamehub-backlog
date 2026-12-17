'use client';

/**
 * H2 · Trái Đất in 2D: the NASA Blue Marble picture drawn on a globe, lit by the Sun where it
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
        const R = n * 0.46;
        const c0 = n / 2;
        const lo0 = view.lon * RAD;
        const la0 = view.lat * RAD;
        // View basis in Earth-fixed coordinates (x lon 0, z North Pole).
        const C = [Math.cos(la0) * Math.cos(lo0), Math.cos(la0) * Math.sin(lo0), Math.sin(la0)];
        const E = [-Math.sin(lo0), Math.cos(lo0), 0];
        const N = [-Math.sin(la0) * Math.cos(lo0), -Math.sin(la0) * Math.sin(lo0), Math.cos(la0)];
        const S = unitOf(subsolar(at));

        // Atmosphere glow.
        const glow = ctx.createRadialGradient(c0, c0, R * 0.98, c0, c0, R * 1.08);
        glow.addColorStop(0, 'rgba(120,180,255,0.45)');
        glow.addColorStop(1, 'rgba(120,180,255,0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(c0, c0, R * 1.08, 0, Math.PI * 2);
        ctx.fill();

        if (tex) {
            const out = ctx.getImageData(0, 0, n, n);
            const o = out.data;
            for (let py = 0; py < n; py++) {
                const y = (c0 - py - 0.5) / R;
                for (let px = 0; px < n; px++) {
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
                    // Day 1, night 0, a soft twilight band about 6° wide.
                    const day = Math.min(1, Math.max(0, (light + 0.05) / 0.1));
                    const limb = 0.82 + 0.18 * z;
                    const k = (0.18 + 0.82 * day) * limb;
                    const oi = (py * n + px) * 4;
                    o[oi] = tex.data[ti] * k + 6 * (1 - day);
                    o[oi + 1] = tex.data[ti + 1] * k + 10 * (1 - day);
                    o[oi + 2] = tex.data[ti + 2] * k + 28 * (1 - day);
                    o[oi + 3] = 255;
                }
            }
            ctx.putImageData(out, 0, 0);
        } else {
            ctx.fillStyle = '#1d3b6e';
            ctx.beginPath();
            ctx.arc(c0, c0, R, 0, Math.PI * 2);
            ctx.fill();
        }

        // Project a (lat, lon) to the canvas; null when on the far side.
        const project = (lat: number, lon: number): [number, number] | null => {
            const p = unitOf({ lat, lon });
            const z = p[0] * C[0] + p[1] * C[1] + p[2] * C[2];
            if (z < 0) return null;
            const x = p[0] * E[0] + p[1] * E[1] + p[2] * E[2];
            const y = p[0] * N[0] + p[1] * N[1] + p[2] * N[2];
            return [c0 + x * R, c0 - y * R];
        };
        const line = (lat: number, color: string, dash: number[]) => {
            ctx.strokeStyle = color;
            ctx.lineWidth = Math.max(1, n / 360);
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
        line(0, 'rgba(255,255,255,0.55)', [4, 3]);
        line(AXIAL_TILT, 'rgba(255,214,92,0.7)', [2, 3]);
        line(-AXIAL_TILT, 'rgba(255,214,92,0.7)', [2, 3]);

        const font = Math.round(n / 26);
        ctx.font = `600 ${font}px system-ui, sans-serif`;
        ctx.textBaseline = 'middle';
        const label = (text: string, x: number, y: number, color: string) => {
            ctx.lineWidth = font / 4;
            ctx.strokeStyle = 'rgba(0,0,0,0.65)';
            ctx.strokeText(text, x, y);
            ctx.fillStyle = color;
            ctx.fillText(text, x, y);
        };
        // Line names on the left edge of the visible disc.
        for (const [lat, text] of [
            [AXIAL_TILT, `${labels.tropic} 23,44°`],
            [0, labels.equator],
            [-AXIAL_TILT, `${labels.tropic} −23,44°`],
        ] as const) {
            const p = project(lat, view.lon - 62);
            if (p) label(text, p[0], p[1] - font * 0.7, lat === 0 ? '#ffffff' : '#ffd65c');
        }

        const sun = subsolar(at);
        const sp = project(sun.lat, sun.lon);
        if (sp) {
            ctx.fillStyle = '#ffd45c';
            ctx.beginPath();
            ctx.arc(sp[0], sp[1], n / 40, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#fff3c4';
            ctx.lineWidth = n / 200;
            ctx.stroke();
            label(`☀ ${labels.sun}`, sp[0] + n / 30, sp[1] + font, '#fff3c4');
        }
        const vp = project(VIETNAM.lat, VIETNAM.lon);
        if (vp) {
            ctx.fillStyle = '#ef4444';
            ctx.beginPath();
            ctx.arc(vp[0], vp[1], n / 70, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = n / 260;
            ctx.stroke();
            label(labels.vietnam, vp[0] + n / 45, vp[1] - font * 0.8, '#ffffff');
            if (decor.length) {
                ctx.font = `${Math.round(font * 1.25)}px system-ui, sans-serif`;
                ctx.textAlign = 'center';
                decor.forEach((icon, i) => {
                    const a = Math.PI * (0.55 + (i * 0.9) / Math.max(1, decor.length - 1));
                    ctx.fillText(icon, vp[0] + Math.cos(a) * n * 0.075, vp[1] + Math.sin(a) * n * 0.075);
                });
                ctx.textAlign = 'start';
            }
        }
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
            <p className="pointer-events-none absolute inset-x-0 bottom-0 text-center text-[11px] text-white/70">{labels.drag}</p>
        </div>
    );
}
