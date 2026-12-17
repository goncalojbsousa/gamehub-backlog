'use client';

/**
 * H5 · The Solar System seen from above the north ecliptic pole, for a date: plain SVG, no three.js.
 * X (towards the March equinox) points right, Y up, Z out of the screen, so every planet goes
 * round anticlockwise as it really does. Positions come from the JPL ephemeris; the distance
 * mode only changes how far from the Sun a direction is drawn, never the direction.
 */

import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { PLANETS, type DistanceMode } from '@/src/lib/journey/ephemeris';
import { placeLabels, type Rect } from './labels';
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

    // Screen pixels per map unit, so labels keep 13 px on any screen and keep clear of the buttons.
    const svg = useRef<SVGSVGElement>(null);
    const [k, setK] = useState(0.45);
    useEffect(() => {
        const el = svg.current;
        if (!el) return;
        const measure = () => setK((el.clientWidth || 380) / 840);
        measure();
        const ro = new ResizeObserver(measure);
        ro.observe(el);
        return () => ro.disconnect();
    }, []);
    const [picked, setPicked] = useState<BodyId | null>(null);
    const font = 13 / k;
    const px = (v: number) => v / k;
    // Kept clear: the mode badge (top left), the 3D button (top right), the axis names.
    const reserved: Rect[] = [
        { x: -420, y: -420, w: px(128), h: px(44) },
        { x: 420 - px(150), y: -420, w: px(150), h: px(64) },
        { x: 400 - font * 2.4, y: 8, w: font * 2.4 + 20, h: font * 1.3 },
        { x: 4, y: -420, w: font * 1.4, h: font * 1.6 + 20 },
        { x: -420, y: 420 - font * 1.6 - 8, w: font * 2.4 + 24, h: font * 1.6 + 8 },
    ];
    // Most important first: the current challenge, then what the ship has, then the rest from the outside in.
    const rank = (id: BodyId) => (states[id] === 'current' || states[id] === 'waiting' ? 0 : states[id] === 'locked' ? 2 : 1);
    const ordered = [...bodies].reverse().sort((a, b) => rank(a.id) - rank(b.id));
    const labels = placeLabels(
        ordered.map((b) => ({ id: b.id, x: b.x, y: b.y, r: b.id === 'saturn' ? b.r * 2 : b.r, name: names[b.id] })),
        font,
        reserved,
        { x: -420, y: -420, w: 840, h: 840 },
        picked
    );
    const shown = new Set(labels.map((l) => l.id));

    const opacity = (id: BodyId) => (states[id] === 'collected' || states[id] === 'home' ? 1 : 0.38);

    return (
        <svg ref={svg} viewBox="-420 -420 840 840" role="group" aria-label={label} className="block h-auto w-full select-none">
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
            <g fill="rgba(226,232,240,0.85)" fontWeight={600} fontSize={font}>
                <text x={398} y={8 + font} textAnchor="end">
                    X ♈
                </text>
                <text x={10} y={-418 + font * 1.6}>
                    Y
                </text>
                <g transform={`translate(-404,${412 - font * 0.5})`}>
                    <circle r={9} fill="none" stroke="rgba(226,232,240,0.85)" strokeWidth={1.4} />
                    <circle r={2.4} />
                    <text x={14} y={font * 0.35}>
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
                        <circle cx={b.x} cy={b.y} r={b.r} fill={LOOKS[b.id].color} stroke={opacity(b.id) < 1 ? '#e2e8f0' : 'none'} strokeDasharray="2 2" strokeWidth={0.8} />
                    </g>
                );
            })}
            <circle cx={moon.x} cy={moon.y} r={moon.r} fill={LOOKS.moon.color} opacity={opacity('moon')} />
            {[...bodies, moon]
                .filter((b) => states[b.id] === 'current' || states[b.id] === 'waiting')
                .map((b) =>
                    states[b.id] === 'current' ? (
                        <circle key={`c-${b.id}`} cx={b.x} cy={b.y} r={b.r + 6} fill="none" stroke="#38bdf8" strokeWidth={1.6} className="motion-safe:animate-pulse" />
                    ) : (
                        <circle key={`c-${b.id}`} cx={b.x} cy={b.y} r={b.r + 6} fill="none" stroke="#94a3b8" strokeWidth={1.4} strokeDasharray="3 3" />
                    )
                )}
            <g fill="#e2e8f0" fontSize={font}>
                {labels.map((l) => (
                    <text key={l.id} x={l.x} y={l.y} textAnchor={l.anchor} opacity={opacity(l.id as BodyId) < 1 ? 0.75 : 1} stroke="#020617" strokeWidth={font / 4} paintOrder="stroke">
                        {names[l.id as BodyId]}
                    </text>
                ))}
            </g>
            {/* Tap a planet to show its name when there was no room for it. */}
            {bodies.map((b) => (
                <circle
                    key={`t-${b.id}`}
                    cx={b.x}
                    cy={b.y}
                    r={Math.max(b.r, px(14))}
                    fill="transparent"
                    role="button"
                    tabIndex={0}
                    aria-label={names[b.id]}
                    aria-pressed={picked === b.id}
                    className="cursor-pointer outline-none"
                    onClick={() => setPicked((p) => (p === b.id ? null : b.id))}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setPicked((p) => (p === b.id ? null : b.id));
                        }
                    }}
                >
                    {shown.has(b.id) ? null : <title>{names[b.id]}</title>}
                </circle>
            ))}
        </svg>
    );
}

export const SolarMap2d = memo(SolarMap2dInner);
export const MAP_EDGE = EDGE;
