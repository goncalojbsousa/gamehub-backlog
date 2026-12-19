'use client';

/**
 * H4 · A collected body as a 2D picture, without three.js: its real surface picture (NASA, Solar
 * System Scope; surface-image.ts) drawn on a ball, lit from the Sun's true direction now, with a
 * soft terminator, a thin atmosphere on the limb and Saturn's rings from their real picture.
 * Ecliptic north is up, so the white spin axis shows the real tilt against the dashed line to the
 * north ecliptic pole. The map painted in code is drawn first, and stays if the picture never comes.
 */

import { useEffect, useRef, useState } from 'react';
import { paintTexture, type Texture } from './textures';
import { axisOnScreen, bodyFrame, defaultView, extentOf, renderBody } from './render';
import { loadPixels, preferBig, ringUrl, surfaceUrl } from './surface-image';
import type { BodyId } from './bodies';

/** Soft light around the ball: the Sun's glow, or a faint halo of air. */
// The halo box reaches 1.29 body radii (inset −12% of 2.08), so the limb sits at 77.5% of closest-side.
const HALO: Partial<Record<BodyId, string>> = {
    sun: 'radial-gradient(circle closest-side, rgba(255,200,110,0.6) 70%, rgba(255,150,40,0.25) 82%, rgba(255,120,20,0) 100%)',
    earth: 'radial-gradient(circle closest-side, rgba(96,165,250,0) 74%, rgba(96,165,250,0.28) 78.5%, rgba(96,165,250,0) 88%)',
    venus: 'radial-gradient(circle closest-side, rgba(253,230,138,0) 74%, rgba(253,230,138,0.16) 78.5%, rgba(253,230,138,0) 86%)',
};

export function Globe2d({ id, at, label }: { id: BodyId; at: Date; label: string }) {
    const canvas = useRef<HTMLCanvasElement>(null);
    const [axis, setAxis] = useState<{ x: number; y: number } | null>(null);
    const [tex, setTex] = useState<{ surface: Texture | null; ring: Texture | null }>({ surface: null, ring: null });
    const ext = extentOf(id);

    // The real picture: small on a phone, large on a wide screen; the rings' picture for Saturn.
    useEffect(() => {
        let live = true;
        setTex({ surface: null, ring: null });
        Promise.all([loadPixels(surfaceUrl(id, preferBig())), id === 'saturn' ? loadPixels(ringUrl) : Promise.resolve(null)]).then(([surface, ring]) => {
            if (live) setTex({ surface, ring });
        });
        return () => {
            live = false;
        };
    }, [id]);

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
        renderBody(img.data, size, id, tex.surface ?? paintTexture(id, 512), frame, view, tex.ring);
        ctx.putImageData(img, 0, 0);
        const a = axisOnScreen(frame, view);
        setAxis({ x: a.x, y: a.y });
    }, [id, at, tex]);

    // Overlay in body radii: the picture spans −ext..ext.
    const k = 1.35;
    const halo = HALO[id];
    return (
        <div className="relative mx-auto aspect-square w-full">
            {halo ? <div aria-hidden className="absolute inset-[-12%]" style={{ background: halo }} /> : null}
            <canvas ref={canvas} role="img" aria-label={label} data-real={tex.surface ? '1' : '0'} className="absolute inset-0 h-full w-full" />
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
