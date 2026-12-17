/**
 * "Bốn tín hiệu" · where Khối Lạnh is in the story. A story picture, NOT the Solar System's real
 * JPL coordinates: a strip from the Sun to beyond Neptune, the planets as evenly spaced dots, and
 * the snowball drawn on its own layer, labelled "Câu chuyện · hư cấu". Plain SVG.
 */

import { storyState } from '@/src/lib/four-signals/story';

const W = 400;
const H = 100;
const SUN_X = 26;
const RIM_X = 384;
const PLANETS = ['☿', '♀', '⊕', '♂', '♃', '♄', '⛢', '♆'];

export function StoryMap({ now, label, name, fiction }: { now: number; label: string; name: string; fiction: string }) {
    const s = storyState(now);
    if (s.stage === 'before') return null;
    const r = 9 + 9 * s.size;
    const x = Math.min(W - r - 4, SUN_X + (RIM_X - SUN_X) * s.distance);
    const anchor = x > W - 70 ? 'end' : 'middle';
    const labelX = anchor === 'end' ? x + r : x;
    const y = 62;
    return (
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} className="block h-auto w-full">
            {/* The real Solar System, schematic: evenly spaced, not to scale. */}
            <g aria-hidden>
                <circle cx={SUN_X} cy={y} r={14} fill="#fbbf24" />
                <line x1={SUN_X + 16} y1={y} x2={RIM_X - 20} y2={y} stroke="#475569" strokeWidth={1} />
                {PLANETS.map((p, i) => {
                    const px = SUN_X + 34 + i * ((RIM_X - SUN_X - 70) / (PLANETS.length - 1));
                    return (
                        <g key={p}>
                            <circle cx={px} cy={y} r={3} fill="#94a3b8" />
                            <text x={px} y={y + 18} textAnchor="middle" fontSize={11} fill="#94a3b8">
                                {p}
                            </text>
                        </g>
                    );
                })}
            </g>
            {/* The story layer: Khối Lạnh, fiction. */}
            <g>
                {s.tail ? (
                    <path d={`M ${x + r * 0.6} ${y - 4} L ${Math.min(W, x + 150)} ${y - 22} L ${Math.min(W, x + 150)} ${y + 14} Z`} fill="#bae6fd" opacity={0.45} />
                ) : null}
                <circle cx={x} cy={y} r={r} fill="#f8fafc" stroke="#7dd3fc" strokeWidth={2} />
                <path d={`M ${x - r * 0.6} ${y - r * 0.2} q ${r * 0.5} ${-r * 0.4} ${r * 1.1} ${r * 0.1}`} stroke="#7dd3fc" strokeWidth={1.5} fill="none" />
                <circle cx={x + r * 0.35} cy={y + r * 0.35} r={r * 0.12} fill="#94a3b8" />
                <text x={labelX} y={y - r - 8} textAnchor={anchor} fontSize={12} fontWeight={700} fill="#e0f2fe">
                    {s.tail ? `☄️ ${name}` : `❄️ ${name}`}
                </text>
            </g>
            <text x={6} y={14} textAnchor="start" fontSize={10.5} fill="#fcd34d">
                {fiction}
            </text>
        </svg>
    );
}
