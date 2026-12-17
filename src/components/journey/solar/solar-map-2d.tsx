'use client';

/**
 * H5 · The Solar System seen from above the north ecliptic pole, for a date: plain SVG, no three.js.
 * X (towards the March equinox) points right, Y up, Z out of the screen, so every planet goes
 * round anticlockwise as it really does. Positions come from the JPL ephemeris; the distance
 * mode only changes how far from the Sun a direction is drawn, never the direction.
 *
 * "Trục XYZ" (on by default): both axes through the Sun at (0, 0, 0), the AU marks where the
 * distance mode puts them, and, for the chosen body, the lines that read its X and Y.
 */

import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { PLANETS, type DistanceMode } from '@/src/lib/journey/ephemeris';
import { placeLabels, type Rect } from './labels';
import { BY_DISTANCE, LOOKS, axisMarks, bodyPosition, drawRadius, moonOffset, orbitPath, scaled, type BodyId, type BodyState } from './bodies';

const EDGE = 380;

interface Props {
    at: Date;
    /** The date orbits are drawn around (they hardly change while time moves). */
    orbitsAt: Date;
    mode: DistanceMode;
    states: Record<BodyId, BodyState>;
    names: Record<BodyId, string>;
    label: string;
    /** Show the X·Y·Z axes through the Sun. */
    axes: boolean;
    /** The body whose coordinates are read out; tapping a planet chooses it. */
    selected: BodyId | null;
    onSelect: (id: BodyId) => void;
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

function SolarMap2dInner({ at, orbitsAt, mode, states, names, label, axes, selected, onSelect }: Props) {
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
    const picked = selected;
    const font = 13 / k;
    const px = (v: number) => v / k;
    // Kept clear: the mode badge (top left), the 3D button (top right), and with the axes on their names, "0, 0, 0" and the AU numbers.
    const reserved: Rect[] = [
        { x: -420, y: -420, w: px(128), h: px(44) },
        { x: 420 - px(150), y: -420, w: px(150), h: px(64) },
        ...(axes
            ? [
                  { x: 400 - font * 2.6, y: -8 - font * 1.1, w: font * 2.6 + 20, h: font * 1.3 },
                  { x: 4, y: -420, w: font * 1.4, h: font * 1.6 + 20 },
                  { x: -420, y: 420 - font * 1.6 - 8, w: font * 2.4 + 24, h: font * 1.6 + 8 },
                  { x: -12 - font * 4.2, y: 2, w: font * 4.2, h: font * 1.4 },
                  { x: 20, y: 8, w: 380, h: font * 1.1 },
              ]
            : []),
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
    const selectedPoint = selected === 'moon' ? moon : selected && selected !== 'sun' ? bodies.find((b) => b.id === selected) ?? null : null;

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
            {axes ? <Axes mode={mode} font={font} /> : null}
            <OrbitsMemo orbitsAt={orbitsAt} mode={mode} />
            {axes && selectedPoint ? (
                <g stroke="#fde68a" strokeWidth={1.2} strokeDasharray="4 3" opacity={0.85} fill="none">
                    <line x1={selectedPoint.x} y1={selectedPoint.y} x2={selectedPoint.x} y2={0} />
                    <line x1={selectedPoint.x} y1={selectedPoint.y} x2={0} y2={selectedPoint.y} />
                </g>
            ) : null}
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
                    onClick={() => onSelect(b.id)}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            onSelect(b.id);
                        }
                    }}
                >
                    {shown.has(b.id) ? null : <title>{names[b.id]}</title>}
                </circle>
            ))}
        </svg>
    );
}

/** X right, Y up through the Sun; Z out of the screen (⊙). Negative halves faint, AU marks on +X and +Y. */
function Axes({ mode, font }: { mode: DistanceMode; font: number }) {
    const marks = axisMarks(mode, EDGE, font * 2.2);
    return (
        <g>
            <g strokeWidth={1.3}>
                <line x1={-400} y1={0} x2={0} y2={0} stroke="rgba(248,113,113,0.35)" />
                <line x1={0} y1={0} x2={400} y2={0} stroke="#f87171" markerEnd="url(#j2-arrow)" />
                <line x1={0} y1={400} x2={0} y2={0} stroke="rgba(74,222,128,0.35)" />
                <line x1={0} y1={0} x2={0} y2={-400} stroke="#4ade80" markerEnd="url(#j2-arrow)" />
            </g>
            <g stroke="rgba(226,232,240,0.75)" strokeWidth={1.2}>
                {marks.map((m) => (
                    <g key={m.au}>
                        <line x1={m.r} y1={-5} x2={m.r} y2={5} />
                        <line x1={-5} y1={-m.r} x2={5} y2={-m.r} />
                    </g>
                ))}
            </g>
            <g fill="rgba(226,232,240,0.85)" fontSize={font * 0.8} textAnchor="middle" stroke="#020617" strokeWidth={font / 5} paintOrder="stroke">
                {marks
                    .filter((m) => m.labelled)
                    .map((m) => (
                        <text key={m.au} x={m.r} y={8 + font}>
                            {m.au === 30 ? '30 AU' : m.au}
                        </text>
                    ))}
            </g>
            <g fontWeight={600} fontSize={font} stroke="#020617" strokeWidth={font / 4} paintOrder="stroke">
                <text x={398} y={-8} textAnchor="end" fill="#f87171">
                    X ♈
                </text>
                <text x={10} y={-418 + font * 1.6} fill="#4ade80">
                    Y
                </text>
                <text x={-10} y={font * 1.2} textAnchor="end" fill="#fde68a" fontSize={font * 0.85}>
                    0, 0, 0
                </text>
                <g transform={`translate(-404,${412 - font * 0.5})`} fill="#60a5fa">
                    <circle r={9} fill="none" stroke="#60a5fa" strokeWidth={1.4} />
                    <circle r={2.4} />
                    <text x={14} y={font * 0.35}>
                        Z
                    </text>
                </g>
            </g>
        </g>
    );
}

export const SolarMap2d = memo(SolarMap2dInner);
export const MAP_EDGE = EDGE;
