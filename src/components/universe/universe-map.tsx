'use client';

/**
 * N9 · The 9K map seen from above: X across, Y up, Z as the dot's size and how solid it
 * looks. Plain SVG, no three.js and no pictures (60 pictures are too heavy on a phone):
 * a dot takes its colour from the planet's theme. Game9K's own planet sits in the centre
 * (radius under 9, kept free by FriendGroup_pos_check). Tapping a dot selects it; the list
 * beside the map is the keyboard and screen-reader way to the same planets.
 */

import { useLanguage } from '@/src/context/languageContext';
import { RINGS, planetColour, planetTheme, project, type PublicPlanet } from '@/src/lib/universe/rules';

const VIEW = 106;

export function UniverseMap({ planets, selected, onSelect }: { planets: PublicPlanet[]; selected: string | null; onSelect: (id: string) => void }) {
    const { t } = useLanguage();
    const labelAll = planets.length <= 16;
    // Far planets first, so a near one is drawn on top.
    const ordered = [...planets].sort((a, b) => a.z - b.z || (a.id === selected ? 1 : b.id === selected ? -1 : 0));

    return (
        <figure className="relative overflow-hidden rounded-2xl bg-[radial-gradient(circle_at_50%_45%,#312e81_0%,#0f172a_60%,#020617_100%)]">
            <svg viewBox={`${-VIEW} ${-VIEW} ${VIEW * 2} ${VIEW * 2}`} role="img" aria-label={t('universe.mapLabel')} className="block aspect-square w-full select-none">
                {RINGS.map((r, i) => (
                    <circle key={r} r={r} fill="none" stroke="#fff" strokeOpacity={i === 0 ? 0.35 : 0.14} strokeWidth={0.4} strokeDasharray={i === RINGS.length - 1 ? '1.5 1.5' : undefined} />
                ))}
                <line x1={-99} y1={0} x2={99} y2={0} stroke="#ef4444" strokeOpacity={0.35} strokeWidth={0.3} />
                <line x1={0} y1={-99} x2={0} y2={99} stroke="#22c55e" strokeOpacity={0.35} strokeWidth={0.3} />
                <text x={101} y={-2} fill="#f87171" fontSize={4} textAnchor="end">X</text>
                <text x={2} y={-100} fill="#4ade80" fontSize={4}>Y</text>

                {/* Game9K at (0, 0, 0). */}
                <g aria-hidden>
                    <circle r={6.5} fill="#fff" />
                    <text y={1.7} fontSize={4.6} fontWeight={800} fill="#6d28d9" textAnchor="middle">9K</text>
                </g>

                {ordered.map((p) => {
                    const { cx, cy, r, opacity } = project(p);
                    const on = p.id === selected;
                    const colour = planetColour(planetTheme(p.id, p.theme));
                    return (
                        <g key={p.id} transform={`translate(${cx} ${cy})`} onClick={() => onSelect(p.id)} className="cursor-pointer" aria-hidden>
                            {/* A wide invisible ring keeps the tap target near 24 px on a phone. */}
                            <circle r={7.5} fill="transparent" />
                            {on || p.mine ? <circle r={r + 2.2} fill="none" stroke={on ? '#facc15' : '#fde68a'} strokeWidth={on ? 1.1 : 0.6} /> : null}
                            <circle r={r} fill={colour} fillOpacity={opacity} stroke="#fff" strokeOpacity={0.5} strokeWidth={0.3} />
                            {labelAll || on || p.mine ? (
                                <text y={r + 5.6} className="text-[5px] sm:text-[4px] lg:text-[3.6px]" fill="#fff" fillOpacity={on ? 1 : 0.8} textAnchor="middle" fontWeight={on || p.mine ? 700 : 400}>
                                    {p.name.length > 18 ? `${p.name.slice(0, 17)}…` : p.name}
                                    {p.mine ? ` (${t('universe.you')})` : ''}
                                </text>
                            ) : null}
                        </g>
                    );
                })}
            </svg>
            <figcaption className="absolute inset-x-0 bottom-0 px-3 pb-2 text-[11px] text-white/70">{t('universe.legend')}</figcaption>
        </figure>
    );
}
