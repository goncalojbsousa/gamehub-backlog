'use client';

/**
 * H5 · The Solar System seen from above the north ecliptic pole, for a date: plain SVG, no three.js.
 * X (towards the March equinox) points right, Y up, Z out of the screen, so every planet goes
 * round anticlockwise as it really does. Positions come from the JPL ephemeris; the distance
 * mode only changes how far from the Sun a direction is drawn, never the direction.
 */

import { memo, useMemo } from 'react';
import { PLANETS, type DistanceMode } from '@/src/lib/journey/ephemeris';
import { BY_DISTANCE, LOOKS, bodyPosition, drawRadius, moonOffset, orbitPath, scaled, type BodyId, type BodyState } from './bodies';

const EDGE = 380;

interface Props {
    at: Date;
    /** The date orbits are drawn around (they hardly change while time moves). */
    orbitsAt: Date;
    mode: DistanceMode;
    states: Record<BodyId, BodyState>;
    names: Record<BodyId, string>;
    label: string;
}

const toSvg = (p: { x: number; y: number }) => ({ x: p.x, y: -p.y });

/** Faint fixed stars, the same on every render. */
const STARS = Array.from({ length: 70 }, (_, i) => {
    const a = Math.sin(i * 12.9898) * 43758.5453;
    const b = Math.sin(i * 78.233) * 12345.6789;
    return { x: ((a - Math.floor(a)) * 2 - 1) * 410, y: ((b - Math.floor(b)) * 2 - 1) * 410, r: i % 7 === 0 ? 1.3 : 0.7 };
});

function Orbits({ orbitsAt, mode }: { orbitsAt: Date; mode: DistanceMode }) {
    const paths = useMemo(
        () =>
            PLANETS.map((id) => {
                const pts = orbitPath(id, orbitsAt, 180).map((p) => toSvg(scaled(p, mode, EDGE)));
                return { id, d: `M${pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join('L')}Z` };
            }),
        [orbitsAt, mode]
    );
    return (
        <g fill="none" stroke="rgba(148,163,184,0.35)" strokeWidth={0.9}>
            {paths.map((p) => (
                <path key={p.id} d={p.d} />
            ))}
        </g>
    );
}
const OrbitsMemo = memo(Orbits);

function SolarMap2dInner({ at, orbitsAt, mode, states, names, label }: Props) {
    // "True": the inner planets sit within 20 px of the Sun, so every dot is drawn smaller.
    const small = mode === 'true';
    const bodies = BY_DISTANCE.filter((id) => id !== 'sun' && id !== 'moon').map((id) => {
        const p = toSvg(scaled(bodyPosition(id, at), mode, EDGE));
        return { id, ...p, r: drawRadius(id, small ? 2 : 5) };
    });
    const earth = bodies.find((b) => b.id === 'earth')!;
    const mo = toSvg(moonOffset(at, small ? 3.5 : 13));
    const moon = { id: 'moon' as const, x: earth.x + mo.x, y: earth.y + mo.y, r: small ? 1 : 2.6 };

    // Labels from the outside in; a label too close to one already placed is left out (said on the page in "true").
    const placed: { x: number; y: number }[] = [{ x: 0, y: 26 }, { x: 370, y: 60 }, { x: 30, y: -392 }];
    const labels: { id: BodyId; x: number; y: number; anchor: 'start' | 'middle' | 'end' }[] = [];
    for (const b of [...bodies].reverse()) {
        const ly = b.y + b.r + 28;
        if (placed.some((q) => Math.abs(q.x - b.x) < 110 && Math.abs(q.y - ly) < 32)) continue;
        placed.push({ x: b.x, y: ly });
        // Near the sides, hang the label inwards so it is never cut by the edge.
        const anchor = b.x > 300 ? 'end' : b.x < -300 ? 'start' : 'middle';
        labels.push({ id: b.id, x: anchor === 'end' ? 414 : anchor === 'start' ? -414 : b.x, y: ly, anchor });
    }

    const opacity = (id: BodyId) => (states[id] === 'locked' || states[id] === 'current' ? 0.38 : 1);

    return (
        <svg viewBox="-420 -420 840 840" role="img" aria-label={label} className="block h-auto w-full select-none">
            <defs>
                <radialGradient id="j2-sun" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#fff7c2" />
                    <stop offset="55%" stopColor="#fbbf24" />
                    <stop offset="100%" stopColor="#f97316" />
                </radialGradient>
                <marker id="j2-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
                    <path d="M0,0L10,5L0,10Z" fill="rgba(226,232,240,0.7)" />
                </marker>
            </defs>
            <rect x={-420} y={-420} width={840} height={840} fill="#020617" />
            <g fill="#e2e8f0" opacity={0.5}>
                {STARS.map((s, i) => (
                    <circle key={i} cx={s.x} cy={s.y} r={s.r} />
                ))}
            </g>
            {/* Axes: X towards the March equinox (♈), Y a quarter turn on; Z points at the viewer. */}
            <g stroke="rgba(226,232,240,0.55)" strokeWidth={1.2} strokeDasharray="5 5">
                <line x1={0} y1={0} x2={400} y2={0} markerEnd="url(#j2-arrow)" />
                <line x1={0} y1={0} x2={0} y2={-400} markerEnd="url(#j2-arrow)" />
            </g>
            <g fill="rgba(226,232,240,0.85)" fontWeight={600} className="text-[34px] lg:text-[16px]">
                <text x={398} y={60} textAnchor="end">
                    X ♈
                </text>
                <text x={12} y={-388}>
                    Y
                </text>
                <g transform="translate(-392,392)">
                    <circle r={9} fill="none" stroke="rgba(226,232,240,0.85)" strokeWidth={1.4} />
                    <circle r={2.4} />
                    <text x={16} y={8}>
                        Z
                    </text>
                </g>
            </g>
            <OrbitsMemo orbitsAt={orbitsAt} mode={mode} />
            <circle r={small ? 3 : 13} fill="url(#j2-sun)" />
            {bodies.map((b) => {
                const st = states[b.id];
                return (
                    <g key={b.id} opacity={opacity(b.id)}>
                        {b.id === 'saturn' ? <ellipse cx={b.x} cy={b.y} rx={b.r * 2} ry={b.r * 0.7} fill="none" stroke={LOOKS.saturn.color} strokeWidth={1.4} /> : null}
                        <circle cx={b.x} cy={b.y} r={b.r} fill={LOOKS[b.id].color} stroke={st === 'locked' || st === 'current' ? '#e2e8f0' : 'none'} strokeDasharray="2 2" strokeWidth={0.8} />
                    </g>
                );
            })}
            <circle cx={moon.x} cy={moon.y} r={moon.r} fill={LOOKS.moon.color} opacity={opacity('moon')} />
            {[...bodies, moon]
                .filter((b) => states[b.id] === 'current')
                .map((b) => (
                    <circle key={`c-${b.id}`} cx={b.x} cy={b.y} r={b.r + 6} fill="none" stroke="#38bdf8" strokeWidth={1.6} className="motion-safe:animate-pulse" />
                ))}
            <g textAnchor="middle" fill="#e2e8f0" className="text-[32px] lg:text-[15px]">
                {labels.map((l) => (
                    <text key={l.id} x={l.x} y={l.y} textAnchor={l.anchor} opacity={opacity(l.id) < 1 ? 0.7 : 1} stroke="#020617" strokeWidth={4} paintOrder="stroke">
                        {names[l.id]}
                    </text>
                ))}
            </g>
        </svg>
    );
}

export const SolarMap2d = memo(SolarMap2dInner);
export const MAP_EDGE = EDGE;
