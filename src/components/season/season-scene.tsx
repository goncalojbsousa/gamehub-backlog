/**
 * Decorative scenes for the seasonal events, drawn in SVG so they weigh a few
 * kilobytes, stay sharp on every screen and need no image request.
 *
 * The scenes keep their decoration on the right; the left is left quiet for
 * the text laid over them. Purely decorative: hidden from assistive technology.
 * The twinkle and sway animations stop under prefers-reduced-motion (globals.css).
 */

import type { Season } from '@/src/lib/events/seasonal';

/** A small deterministic generator, so the server and the client draw the same stars. */
function seeded(seed: number): () => number {
    let s = seed;
    return () => {
        s = (s * 16807) % 2147483647;
        return (s - 1) / 2147483646;
    };
}

const STARS = (() => {
    const rnd = seeded(9);
    return Array.from({ length: 46 }, (_, i) => ({
        x: Math.round(rnd() * 1200),
        y: Math.round(rnd() * 230),
        r: 0.7 + Math.round(rnd() * 12) / 10,
        twinkle: i % 3 === 0,
        delay: Math.round(rnd() * 24) / 10,
    }));
})();

function Pine({ x, y, s, fill = '#14532d' }: { x: number; y: number; s: number; fill?: string }) {
    const w = 26 * s;
    const h = 22 * s;
    return (
        <g>
            <rect x={x - 2 * s} y={y} width={4 * s} height={8 * s} fill="#3f2a1d" />
            {[0, 1, 2].map((tier) => {
                const top = y - h * (tier + 1) * 0.7;
                const half = w * (1 - tier * 0.22);
                return (
                    <g key={tier}>
                        <path d={`M${x} ${top} L${x + half} ${top + h} L${x - half} ${top + h} Z`} fill={fill} />
                        <path
                            d={`M${x} ${top} L${x + half * 0.42} ${top + h * 0.42} Q${x} ${top + h * 0.3} ${x - half * 0.42} ${top + h * 0.42} Z`}
                            fill="#f8fafc"
                            opacity={0.92}
                        />
                    </g>
                );
            })}
        </g>
    );
}

const BULBS: Array<[number, number, string]> = [
    [990, 196, '#f87171'],
    [1022, 214, '#facc15'],
    [960, 236, '#60a5fa'],
    [1004, 250, '#f472b6'],
    [1046, 262, '#4ade80'],
    [944, 284, '#facc15'],
    [984, 298, '#f87171'],
    [1030, 306, '#60a5fa'],
    [1068, 318, '#f472b6'],
    [924, 330, '#4ade80'],
    [966, 340, '#facc15'],
    [1012, 346, '#f87171'],
    [1058, 352, '#60a5fa'],
];

function ChristmasScene() {
    return (
        <>
            <defs>
                <linearGradient id="xmas-sky" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#070b1f" />
                    <stop offset="0.55" stopColor="#15204a" />
                    <stop offset="1" stopColor="#30457f" />
                </linearGradient>
                <radialGradient id="xmas-moon" cx="0.5" cy="0.5" r="0.5">
                    <stop offset="0" stopColor="#fef9c3" stopOpacity="0.55" />
                    <stop offset="1" stopColor="#fef9c3" stopOpacity="0" />
                </radialGradient>
                <radialGradient id="xmas-tree-glow" cx="0.5" cy="0.6" r="0.5">
                    <stop offset="0" stopColor="#fde68a" stopOpacity="0.35" />
                    <stop offset="1" stopColor="#fde68a" stopOpacity="0" />
                </radialGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#xmas-sky)" />
            {STARS.map((s, i) => (
                <circle
                    key={i}
                    cx={s.x}
                    cy={s.y}
                    r={s.r}
                    fill="#e0e7ff"
                    className={s.twinkle ? 'season-twinkle' : undefined}
                    style={s.twinkle ? { animationDelay: `${s.delay}s` } : undefined}
                />
            ))}
            <circle cx="1090" cy="74" r="110" fill="url(#xmas-moon)" />
            <circle cx="1090" cy="74" r="30" fill="#fef9c3" />
            <circle cx="1101" cy="66" r="26" fill="#15204a" opacity="0.25" />

            <path d="M0 300 Q 220 236 460 286 T 900 270 T 1200 258 V400 H0 Z" fill="#a5b4fc" opacity="0.28" />
            {[
                [560, 284, 0.8],
                [610, 280, 1],
                [700, 276, 0.7],
                [760, 272, 0.9],
                [1150, 262, 0.8],
            ].map(([x, y, s]) => (
                <Pine key={`${x}`} x={x} y={y} s={s} fill="#1e3a5f" />
            ))}
            <path d="M0 336 Q 320 296 640 330 T 1200 312 V400 H0 Z" fill="#e0e7ff" />
            <path d="M0 362 Q 380 336 760 360 T 1200 350 V400 H0 Z" fill="#f8fafc" />
            <Pine x={850} y={344} s={1.5} />
            <Pine x={1160} y={340} s={1.3} />

            {/* The tree */}
            <ellipse cx="1000" cy="270" rx="150" ry="140" fill="url(#xmas-tree-glow)" />
            <rect x="990" y="352" width="20" height="18" fill="#5b3a24" />
            <path d="M1000 180 L1062 262 L1036 262 L1086 322 L1056 322 L1104 362 L896 362 L944 322 L914 322 L964 262 L938 262 Z" fill="#166534" />
            <path d="M1000 180 L1030 222 Q1000 214 970 222 Z" fill="#f8fafc" opacity="0.85" />
            <path d="M952 250 Q1000 270 1050 246 M928 300 Q1000 324 1072 294 M912 346 Q1000 366 1090 340" stroke="#fbbf24" strokeWidth="3" fill="none" opacity="0.9" />
            {BULBS.map(([x, y, c], i) => (
                <circle key={i} cx={x} cy={y} r="5" fill={c} className="season-twinkle" style={{ animationDelay: `${(i % 5) * 0.45}s` }} />
            ))}
            <path
                d="M1000 156 L1007 172 L1024 173 L1011 184 L1015 201 L1000 192 L985 201 L989 184 L976 173 L993 172 Z"
                fill="#facc15"
                className="season-twinkle"
                style={{ animationDuration: '3.2s' }}
            />

            {/* Gifts */}
            <g>
                <rect x="900" y="348" width="40" height="30" rx="3" fill="#dc2626" />
                <rect x="917" y="348" width="6" height="30" fill="#fde68a" />
                <rect x="900" y="358" width="40" height="6" fill="#fde68a" />
                <rect x="1060" y="342" width="46" height="36" rx="3" fill="#16a34a" />
                <rect x="1080" y="342" width="6" height="36" fill="#fecaca" />
                <rect x="1060" y="354" width="46" height="6" fill="#fecaca" />
                <rect x="1110" y="358" width="30" height="22" rx="3" fill="#facc15" />
                <rect x="1122" y="358" width="5" height="22" fill="#dc2626" />
            </g>
        </>
    );
}

function Blossom({ x, y, r, fill = '#f9a8d4', core = '#be185d' }: { x: number; y: number; r: number; fill?: string; core?: string }) {
    return (
        <g>
            {[0, 72, 144, 216, 288].map((a) => {
                const rad = ((a - 90) * Math.PI) / 180;
                return <circle key={a} cx={x + Math.cos(rad) * r * 0.62} cy={y + Math.sin(rad) * r * 0.62} r={r * 0.55} fill={fill} />;
            })}
            <circle cx={x} cy={y} r={r * 0.3} fill={core} />
        </g>
    );
}

function Lantern({ x, len, delay }: { x: number; len: number; delay: number }) {
    return (
        <g className="season-sway" style={{ animationDelay: `${delay}s` }}>
            <line x1={x} y1={0} x2={x} y2={len} stroke="#fde68a" strokeWidth="1.5" />
            <rect x={x - 13} y={len} width="26" height="7" rx="2" fill="#f59e0b" />
            <ellipse cx={x} cy={len + 38} rx="31" ry="33" fill="#dc2626" />
            <path d={`M${x - 14} ${len + 8} Q${x - 22} ${len + 38} ${x - 14} ${len + 68} M${x} ${len + 6} V${len + 70} M${x + 14} ${len + 8} Q${x + 22} ${len + 38} ${x + 14} ${len + 68}`} stroke="#991b1b" strokeWidth="1.5" fill="none" />
            <ellipse cx={x} cy={len + 38} rx="31" ry="33" fill="#fde68a" opacity="0.12" />
            <rect x={x - 13} y={len + 69} width="26" height="7" rx="2" fill="#f59e0b" />
            <path d={`M${x} ${len + 76} V${len + 104}`} stroke="#f59e0b" strokeWidth="4" />
            <path d={`M${x - 5} ${len + 92} L${x} ${len + 112} L${x + 5} ${len + 92} Z`} fill="#dc2626" />
        </g>
    );
}

const PEACH: Array<[number, number, number]> = [
    [1150, 40, 13],
    [1094, 70, 11],
    [1060, 40, 9],
    [1012, 96, 12],
    [962, 112, 10],
    [918, 150, 11],
    [870, 136, 9],
    [990, 150, 8],
    [1124, 118, 10],
    [1176, 150, 9],
    [840, 178, 8],
];

function TetScene() {
    return (
        <>
            <defs>
                <linearGradient id="tet-sky" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#450a0a" />
                    <stop offset="0.5" stopColor="#991b1b" />
                    <stop offset="1" stopColor="#c2410c" />
                </linearGradient>
                <radialGradient id="tet-sun" cx="0.5" cy="0.5" r="0.5">
                    <stop offset="0" stopColor="#fde68a" stopOpacity="0.9" />
                    <stop offset="0.55" stopColor="#fbbf24" stopOpacity="0.55" />
                    <stop offset="1" stopColor="#fbbf24" stopOpacity="0" />
                </radialGradient>
            </defs>
            <rect width="1200" height="400" fill="url(#tet-sky)" />
            <circle cx="980" cy="300" r="190" fill="url(#tet-sun)" />
            <circle cx="980" cy="300" r="78" fill="#fbbf24" opacity="0.85" />

            {/* Gold clouds in the traditional curl */}
            <g stroke="#fde68a" strokeWidth="2.5" fill="none" opacity="0.45" strokeLinecap="round">
                <path d="M640 250 q20 -26 44 -8 q18 -24 42 -4 q26 -10 30 16 M660 262 h110" />
                <path d="M1040 210 q18 -22 40 -6 q20 -20 40 0 q22 -8 26 14 M1056 222 h96" />
                <path d="M760 330 q16 -20 36 -6 q18 -18 36 0 M770 340 h80" />
            </g>

            {/* Rooftops at the horizon */}
            <path d="M560 400 V360 L600 346 L640 360 V400 Z M700 400 V350 L760 326 L820 350 V400 Z M1060 400 V356 L1110 336 L1160 356 V400 Z" fill="#450a0a" opacity="0.55" />
            <path d="M0 384 Q 400 370 800 380 T 1200 376 V400 H0 Z" fill="#450a0a" opacity="0.7" />

            {/* Peach branch from the top right */}
            <g stroke="#3f1d0f" strokeLinecap="round" fill="none">
                <path d="M1210 -6 Q1120 50 1020 90 T 830 180" strokeWidth="9" />
                <path d="M1100 58 Q1080 30 1056 36" strokeWidth="5" />
                <path d="M1000 98 Q980 130 990 152" strokeWidth="4" />
                <path d="M960 116 Q930 120 912 150" strokeWidth="4" />
                <path d="M1130 46 Q1150 90 1124 118" strokeWidth="4" />
                <path d="M1170 22 Q1200 90 1176 150" strokeWidth="4" />
            </g>
            {PEACH.map(([x, y, r], i) => (
                <Blossom key={i} x={x} y={y} r={r} fill={i % 3 === 1 ? '#fbcfe8' : '#f9a8d4'} />
            ))}
            {[
                [1040, 74],
                [940, 140],
                [1110, 100],
            ].map(([x, y]) => (
                <circle key={`${x}`} cx={x} cy={y} r="4" fill="#f472b6" />
            ))}

            <Lantern x={700} len={30} delay={0} />
            <Lantern x={790} len={70} delay={0.8} />
            <Lantern x={1196} len={190} delay={1.4} />

            {/* Apricot blossom (mai) at the foot */}
            {[
                [880, 360],
                [910, 344],
                [940, 366],
                [1180, 352],
            ].map(([x, y]) => (
                <Blossom key={`${x}-${y}`} x={x} y={y} r={10} fill="#facc15" core="#c2410c" />
            ))}
        </>
    );
}

export function SeasonScene({ season, className = '' }: { season: Season; className?: string }) {
    return (
        <svg
            aria-hidden="true"
            focusable="false"
            viewBox="0 0 1200 400"
            preserveAspectRatio="xMaxYMax slice"
            className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
        >
            {season === 'christmas' ? <ChristmasScene /> : <TetScene />}
        </svg>
    );
}
