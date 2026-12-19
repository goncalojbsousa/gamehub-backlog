'use client';

/**
 * Bầu trời hành tinh xa · the 2D sky map: no three.js, no WebGL. Shown on a device that cannot draw
 * the 3D sky (no WebGL 2, little memory, data saving) and when the player picks "Xem 2D". The whole
 * sky, right ascension across (east to the left, as sky charts are read) and declination up; each
 * planet is a small painted ball (one sprite per kind, drawn once) at its star's place.
 */

import { useEffect, useMemo, useRef } from 'react';
import { EXO_KINDS, KIND_COLOR, dotSize, type ExoKind, type ExoPlanet } from '@/src/lib/exo/sky';

interface Props {
    planets: ExoPlanet[];
    year: number;
    focus: ExoKind | null;
    selected: number | null;
    onPick: (i: number | null, tap: boolean) => void;
    label: string;
}

const SPRITE = 48;

/** A lit ball of the kind's colour, banded for giants, cracked glow for very hot ones. */
function paintSprite(kind: ExoKind): HTMLCanvasElement {
    const c = document.createElement('canvas');
    c.width = c.height = SPRITE;
    const g = c.getContext('2d')!;
    const r = SPRITE / 2 - 1;
    g.save();
    g.beginPath();
    g.arc(SPRITE / 2, SPRITE / 2, r, 0, Math.PI * 2);
    g.clip();
    g.fillStyle = KIND_COLOR[kind];
    g.fillRect(0, 0, SPRITE, SPRITE);
    if (kind === 'giant' || kind === 'ice') {
        for (let k = 0; k < 7; k++) {
            g.fillStyle = kind === 'giant' ? (k % 2 ? 'rgba(120,70,30,0.45)' : 'rgba(255,235,200,0.35)') : 'rgba(255,255,255,0.18)';
            g.fillRect(0, (k * SPRITE) / 7, SPRITE, SPRITE / 14);
        }
    }
    if (kind === 'hot') {
        g.strokeStyle = 'rgba(255,220,120,0.8)';
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(8, 18), g.lineTo(22, 26), g.lineTo(38, 20), g.moveTo(14, 34), g.lineTo(30, 32);
        g.stroke();
    }
    if (kind === 'temperate') {
        g.fillStyle = 'rgba(40,110,190,0.75)';
        g.fillRect(0, 0, SPRITE, SPRITE);
        g.fillStyle = 'rgba(95,211,154,0.9)';
        g.beginPath();
        g.ellipse(18, 22, 9, 6, 0.4, 0, Math.PI * 2);
        g.ellipse(32, 32, 7, 5, -0.3, 0, Math.PI * 2);
        g.fill();
    }
    const shade = g.createRadialGradient(SPRITE * 0.35, SPRITE * 0.32, 2, SPRITE / 2, SPRITE / 2, r);
    shade.addColorStop(0, 'rgba(255,255,255,0.35)');
    shade.addColorStop(0.5, 'rgba(0,0,0,0)');
    shade.addColorStop(1, 'rgba(0,0,0,0.6)');
    g.fillStyle = shade;
    g.fillRect(0, 0, SPRITE, SPRITE);
    g.restore();
    return c;
}

export function ExoSky2d({ planets, year, focus, selected, onPick, label }: Props) {
    const canvas = useRef<HTMLCanvasElement>(null);
    const sprites = useRef<Record<string, HTMLCanvasElement> | null>(null);
    const at = useMemo(() => planets.map((p) => [(360 - p.ra) / 360, (90 - p.dec) / 180] as const), [planets]);
    const view = useRef({ year, focus });
    view.current = { year, focus };

    useEffect(() => {
        const el = canvas.current;
        if (!el) return;
        const draw = () => {
            const dpr = Math.min(2, window.devicePixelRatio || 1);
            const w = el.clientWidth, h = el.clientHeight;
            if (!w || !h) return;
            el.width = Math.round(w * dpr);
            el.height = Math.round(h * dpr);
            const g = el.getContext('2d');
            if (!g) return;
            sprites.current ??= Object.fromEntries(EXO_KINDS.map((k) => [k, paintSprite(k)]));
            g.setTransform(dpr, 0, 0, dpr, 0, 0);
            g.clearRect(0, 0, w, h);
            // Faint grid: every 2 hours of right ascension, every 30° of declination.
            g.strokeStyle = 'rgba(148,163,184,0.12)';
            g.lineWidth = 1;
            for (let k = 1; k < 12; k++) {
                g.beginPath();
                g.moveTo((k / 12) * w, 0);
                g.lineTo((k / 12) * w, h);
                g.stroke();
            }
            for (let k = 1; k < 6; k++) {
                g.beginPath();
                g.moveTo(0, (k / 6) * h);
                g.lineTo(w, (k / 6) * h);
                g.stroke();
            }
            const scale = Math.max(0.8, Math.min(1, w / 1100));
            planets.forEach((p, i) => {
                if (p.year > year) return;
                const dim = focus !== null && p.kind !== focus;
                const s = dotSize(p) * scale * (dim ? 0.6 : 1) * (p.year === year ? 1.3 : 1);
                g.globalAlpha = dim ? 0.15 : 0.95;
                g.drawImage(sprites.current![p.kind], at[i][0] * w - s / 2, at[i][1] * h - s / 2, s, s);
            });
            g.globalAlpha = 1;
            if (selected !== null && planets[selected] && planets[selected].year <= year) {
                g.strokeStyle = '#fff';
                g.lineWidth = 2;
                g.beginPath();
                g.arc(at[selected][0] * w, at[selected][1] * h, 11, 0, Math.PI * 2);
                g.stroke();
            }
        };
        draw();
        const ro = new ResizeObserver(draw);
        ro.observe(el);
        return () => ro.disconnect();
    }, [planets, at, year, focus, selected]);

    const nearest = (cx: number, cy: number, slack: number): number | null => {
        const el = canvas.current;
        if (!el) return null;
        const rect = el.getBoundingClientRect();
        const x = (cx - rect.left) / rect.width, y = (cy - rect.top) / rect.height;
        const { year: yr, focus: fk } = view.current;
        let best: number | null = null, bestD = Infinity;
        for (let i = 0; i < planets.length; i++) {
            if (planets[i].year > yr || (fk && planets[i].kind !== fk)) continue;
            const d = Math.hypot((at[i][0] - x) * rect.width, (at[i][1] - y) * rect.height);
            if (d < bestD) (bestD = d), (best = i);
        }
        return bestD <= slack ? best : null;
    };

    return (
        <canvas
            ref={canvas}
            role="img"
            aria-label={label}
            className="absolute inset-0 h-full w-full touch-manipulation"
            onPointerUp={(e) => onPick(nearest(e.clientX, e.clientY, e.pointerType === 'mouse' ? 12 : 22), true)}
            onPointerMove={(e) => {
                if (e.pointerType === 'mouse') onPick(nearest(e.clientX, e.clientY, 10), false);
            }}
        />
    );
}
