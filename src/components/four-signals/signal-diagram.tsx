/**
 * "Bốn tín hiệu" · the diagram: four words in the four corners, joined by dashed lines to the "?" in
 * the middle. A word not decoded yet is faint, with a padlock and no letters (nothing is given
 * away). Plain SVG, no client code: the page, the group card and the tests share it.
 */

import { CHAPTERS } from '@/src/lib/four-signals/campaign';

const W = 400;
const H = 260;
const BOX_W = 168;
const BOX_H = 54;
const SPOT: Record<'tl' | 'tr' | 'bl' | 'br', { x: number; y: number }> = {
    tl: { x: 92, y: 40 },
    tr: { x: 308, y: 40 },
    bl: { x: 92, y: 220 },
    br: { x: 308, y: 220 },
};
const MID = { x: W / 2, y: H / 2 };

export function SignalDiagram({
    letters,
    question = false,
    label,
    lockedText,
    compact = false,
}: {
    letters: readonly boolean[];
    /** The "?" has become the question (14/01): it glows. */
    question?: boolean;
    label: string;
    lockedText: string;
    compact?: boolean;
}) {
    return (
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} className={`block h-auto w-full ${compact ? 'max-w-xs' : 'max-w-md'} mx-auto`}>
            <defs>
                <radialGradient id="sig-glow" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#fde68a" stopOpacity="0.55" />
                    <stop offset="100%" stopColor="#fde68a" stopOpacity="0" />
                </radialGradient>
            </defs>
            {CHAPTERS.map((c) => {
                const p = SPOT[c.corner];
                const on = Boolean(letters[c.n - 1]);
                return (
                    <line
                        key={`l${c.n}`}
                        x1={p.x}
                        y1={p.y + (p.y < MID.y ? BOX_H / 2 : -BOX_H / 2)}
                        x2={MID.x + (p.x < MID.x ? -24 : 24)}
                        y2={MID.y + (p.y < MID.y ? -24 : 24)}
                        stroke={on ? '#fbbf24' : '#94a3b8'}
                        strokeOpacity={on ? 0.95 : 0.45}
                        strokeWidth={on ? 2.5 : 1.5}
                        strokeDasharray="6 6"
                    />
                );
            })}
            {question ? <circle cx={MID.x} cy={MID.y} r={56} fill="url(#sig-glow)" /> : null}
            <circle cx={MID.x} cy={MID.y} r={32} fill="#0f172a" stroke={question ? '#fbbf24' : '#818cf8'} strokeWidth={2.5} strokeDasharray={question ? undefined : '5 5'} />
            <text x={MID.x} y={MID.y + 15} textAnchor="middle" fontSize={44} fontWeight={800} fill={question ? '#fde68a' : '#a5b4fc'}>
                ?
            </text>
            {CHAPTERS.map((c) => {
                const p = SPOT[c.corner];
                const on = Boolean(letters[c.n - 1]);
                return (
                    <g key={c.n} opacity={on ? 1 : 0.55}>
                        <rect
                            x={p.x - BOX_W / 2}
                            y={p.y - BOX_H / 2}
                            width={BOX_W}
                            height={BOX_H}
                            rx={14}
                            fill={on ? '#422006' : '#1e293b'}
                            stroke={on ? '#fbbf24' : '#64748b'}
                            strokeWidth={on ? 2.5 : 1.5}
                            strokeDasharray={on ? undefined : '4 4'}
                        />
                        <text x={p.x} y={p.y - 8} textAnchor="middle" fontSize={11} fill={on ? '#fcd34d' : '#cbd5e1'}>
                            {`${c.icon} ${c.n}`}
                        </text>
                        <text x={p.x} y={p.y + 14} textAnchor="middle" fontSize={on ? (c.word.length > 12 ? 14.5 : 17) : 14} fontWeight={on ? 800 : 500} fill={on ? '#fef3c7' : '#cbd5e1'}>
                            {on ? c.word : `🔒 ${lockedText}`}
                        </text>
                    </g>
                );
            })}
        </svg>
    );
}
