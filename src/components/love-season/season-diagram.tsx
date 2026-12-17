/**
 * "Mùa Giáng Sinh" · three lamps around a star: each chapter done lights its lamp; the star in the
 * middle shines once all three are done. Plain SVG, no client code.
 */

import { CHAPTERS } from '@/src/lib/love-season/campaign';

const W = 360;
const H = 250;
const MID = { x: W / 2, y: 136 };
const SPOT = [
    { x: 64, y: 202 },
    { x: W / 2, y: 54 },
    { x: W - 64, y: 202 },
];

function starPath(cx: number, cy: number, r: number): string {
    const pts: string[] = [];
    for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        const rr = i % 2 === 0 ? r : r * 0.45;
        pts.push(`${(cx + rr * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)}`);
    }
    return `M${pts.join('L')}Z`;
}

export function SeasonDiagram({ done, names, label, compact = false }: { done: readonly boolean[]; names: readonly string[]; label: string; compact?: boolean }) {
    const all = done.length === 3 && done.every(Boolean);
    return (
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} className={`mx-auto block h-auto w-full ${compact ? 'max-w-[260px]' : 'max-w-sm'}`}>
            <defs>
                <radialGradient id="ls-glow" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#fde68a" stopOpacity="0.7" />
                    <stop offset="100%" stopColor="#fde68a" stopOpacity="0" />
                </radialGradient>
            </defs>
            {CHAPTERS.map((c, i) => (
                <line key={`l${c.n}`} x1={SPOT[i].x} y1={SPOT[i].y} x2={MID.x} y2={MID.y} stroke={done[i] ? '#fbbf24' : '#64748b'} strokeOpacity={done[i] ? 0.9 : 0.5} strokeWidth={done[i] ? 2.5 : 1.5} strokeDasharray={done[i] ? undefined : '5 5'} />
            ))}
            {all ? <circle cx={MID.x} cy={MID.y} r={62} fill="url(#ls-glow)" /> : null}
            <path d={starPath(MID.x, MID.y, 38)} fill={all ? '#fbbf24' : '#1e293b'} stroke={all ? '#fef3c7' : '#94a3b8'} strokeWidth={2} />
            {CHAPTERS.map((c, i) => {
                const p = SPOT[i];
                const on = Boolean(done[i]);
                return (
                    <g key={c.n}>
                        {on ? <circle cx={p.x} cy={p.y} r={30} fill="url(#ls-glow)" /> : null}
                        <circle cx={p.x} cy={p.y} r={20} fill={on ? '#78350f' : '#1e293b'} stroke={on ? '#fbbf24' : '#64748b'} strokeWidth={2} strokeDasharray={on ? undefined : '4 4'} />
                        <text x={p.x} y={p.y + 7} textAnchor="middle" fontSize={19} opacity={on ? 1 : 0.45}>
                            {c.icon}
                        </text>
                        <text x={p.x} y={i === 1 ? p.y + 0 : p.y + 36} dy={i === 1 ? -26 : 0} textAnchor="middle" fontSize={13} fontWeight={on ? 800 : 500} fill={on ? '#fef3c7' : '#cbd5e1'}>
                            {names[i]}
                        </text>
                    </g>
                );
            })}
        </svg>
    );
}
