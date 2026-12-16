'use client';

/**
 * A string of lights hung along the bottom edge of the navbar while a seasonal
 * event is near or live: coloured bulbs at Christmas, red and gold at Tết.
 * Three repeating patterns, each twinkling on its own beat, so the string
 * covers any width with no script. Decorative only.
 */

import { useSeason } from '@/src/components/season/use-season';

const COLOURS = {
    christmas: ['#f87171', '#facc15', '#60a5fa'],
    tet: ['#ef4444', '#fbbf24', '#f97316'],
} as const;

export function SeasonLights() {
    const { event } = useSeason();
    if (!event) return null;
    const colours = COLOURS[event.season];
    return (
        <svg aria-hidden="true" focusable="false" className="pointer-events-none absolute inset-x-0 -bottom-[9px] h-[16px] w-full" preserveAspectRatio="none">
            <defs>
                <pattern id="season-wire" width="48" height="16" patternUnits="userSpaceOnUse">
                    <path d="M0 3 Q12 9 24 3 T48 3" stroke="#14532d" strokeWidth="1.5" fill="none" />
                </pattern>
                {colours.map((c, i) => (
                    <pattern key={c} id={`season-bulb-${i}`} width="48" height="16" patternUnits="userSpaceOnUse">
                        <rect x={6 + i * 16 - 1.5} y={4 + (i === 1 ? 2 : 0)} width="3" height="2" fill="#a3a3a3" />
                        <ellipse cx={6 + i * 16} cy={10 + (i === 1 ? 2 : 0)} rx="3" ry="4" fill={c} />
                    </pattern>
                ))}
            </defs>
            <rect width="100%" height="100%" fill="url(#season-wire)" />
            {colours.map((c, i) => (
                <rect key={c} width="100%" height="100%" fill={`url(#season-bulb-${i})`} className="season-twinkle" style={{ animationDelay: `${i * 0.8}s` }} />
            ))}
        </svg>
    );
}
