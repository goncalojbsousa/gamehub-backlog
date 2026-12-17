'use client';

/**
 * H4 · A collected body as a 2D picture: drawn once on a canvas from its surface map, no
 * three.js, no download. Light from the Sun's true direction now; ecliptic north is up, so the
 * white spin axis shows the real tilt against the dashed line to the north ecliptic pole.
 */

import { useEffect, useRef, useState } from 'react';
import { paintTexture } from './textures';
import { axisOnScreen, bodyFrame, defaultView, extentOf, renderBody } from './render';
import type { BodyId } from './bodies';

export function Globe2d({ id, at, label }: { id: BodyId; at: Date; label: string }) {
    const canvas = useRef<HTMLCanvasElement>(null);
    const [axis, setAxis] = useState<{ x: number; y: number } | null>(null);
    const ext = extentOf(id);

    useEffect(() => {
        const el = canvas.current;
        if (!el) return;
        const css = el.clientWidth || 360;
        const size = Math.min(900, Math.round(css * Math.min(2, window.devicePixelRatio || 1)));
        el.width = size;
        el.height = size;
        const ctx = el.getContext('2d');
        if (!ctx) return;
        const frame = bodyFrame(id, at);
        const view = defaultView(id, at);
        const img = ctx.createImageData(size, size);
        renderBody(img.data, size, id, paintTexture(id, 512), frame, view);
        ctx.putImageData(img, 0, 0);
        const a = axisOnScreen(frame, view);
        setAxis({ x: a.x, y: a.y });
    }, [id, at]);

    // Overlay in body radii: the picture spans −ext..ext.
    const k = 1.35;
    return (
        <div className="relative mx-auto aspect-square w-full">
            <canvas ref={canvas} role="img" aria-label={label} className="absolute inset-0 h-full w-full" />
            {axis && id !== 'sun' ? (
                <svg viewBox={`${-ext} ${-ext} ${2 * ext} ${2 * ext}`} className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
                    <line x1={0} y1={-1.02} x2={0} y2={-1.32} stroke="rgba(226,232,240,0.8)" strokeWidth={0.014} strokeDasharray="0.05 0.04" />
                    <line x1={-axis.x * k} y1={axis.y * k} x2={axis.x * k} y2={-axis.y * k} stroke="#ffffff" strokeOpacity={0.35} strokeWidth={0.012} />
                    <line x1={axis.x} y1={-axis.y} x2={axis.x * k} y2={-axis.y * k} stroke="#ffffff" strokeWidth={0.018} />
                    <line x1={-axis.x} y1={axis.y} x2={-axis.x * k} y2={axis.y * k} stroke="#ffffff" strokeWidth={0.018} />
                    <circle cx={axis.x * k} cy={-axis.y * k} r={0.035} fill="#ffffff" />
                </svg>
            ) : null}
        </div>
    );
}
