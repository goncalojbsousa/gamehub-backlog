'use client';

/**
 * H2 · Trái Đất: why there are seasons, drawn for today. The Earth on its orbit around the Sun at
 * its real place (NASA JPL elements, via `sunLongitude`), its axis always tilted 23.44° the same way in space, the lit
 * half facing the Sun; the four equinoxes and solstices faint on the orbit. Under it, what that
 * means in Vietnam today. Plain SVG, no three.js; drawn like the terrarium (plum night, paper tags).
 */

import { useMemo } from 'react';
import { AXIAL_TILT, VIETNAM, dayLengthMinutes, daysUntil, nextEvent, seasonOf, subsolar, sunLongitude } from '@/src/lib/planet/workshop-earth';
import type { TranslationKey } from '@/src/constants/i18n/vi';

type Translate = (key: TranslationKey, params?: Record<string, string | number>) => string;
const RAD = Math.PI / 180;
const CX = 180;
const CY = 92;
const RX = 138;
const RY = 46;
/** A few fixed stars behind the orbit (x, y, opacity). */
const STARS: readonly (readonly [number, number, number])[] = [
    [18, 22, 0.7], [64, 12, 0.4], [102, 30, 0.6], [148, 8, 0.5], [214, 16, 0.7], [262, 34, 0.4], [306, 10, 0.6], [342, 26, 0.5],
    [30, 150, 0.5], [88, 160, 0.4], [156, 164, 0.6], [236, 158, 0.5], [296, 162, 0.7], [338, 140, 0.4], [12, 96, 0.4], [350, 84, 0.5],
];

/** Screen point of the Earth for a Sun longitude (degrees): June solstice on the left, December on the right. */
function place(sunLon: number): [number, number] {
    const L = (sunLon + 180) * RAD; // the Earth is opposite the Sun
    return [CX + RX * Math.sin(L), CY + RY * Math.cos(L)];
}

export function EarthSeasons({ at, t, locale }: { at: Date; t: Translate; locale: string }) {
    const info = useMemo(() => {
        const lon = sunLongitude(at);
        const sun = subsolar(at);
        const next = nextEvent(at);
        const len = dayLengthMinutes(VIETNAM.lat, sun.lat);
        return { lon, sun, next, days: daysUntil(at, next.at), len, season: seasonOf(at) };
    }, [at]);

    const [ex, ey] = place(info.lon);
    const r = 13 + 5 * ((ey - (CY - RY)) / (2 * RY)); // nearer is bigger
    // Direction from the Earth to the Sun on screen, for the lit half.
    const toSun = Math.atan2(CY - ey, CX - ex) / RAD;
    const tilt = AXIAL_TILT; // leans right: towards the Sun in June (left), away in December (right)
    const ax = Math.sin(tilt * RAD) * (r + 9);
    const ay = Math.cos(tilt * RAD) * (r + 9);
    const fmt = (n: number, d = 1) => n.toLocaleString(locale, { maximumFractionDigits: d, minimumFractionDigits: d });
    const events = [0, 1, 2, 3] as const;

    return (
        <div className="space-y-3">
            <svg viewBox="0 0 360 172" className="w-full overflow-hidden rounded-xl" role="img" aria-label={t('earth.season.alt')}>
                <defs>
                    <radialGradient id="ssSky" cx="50%" cy="40%" r="75%">
                        <stop offset="0%" stopColor="#3a3150" />
                        <stop offset="70%" stopColor="#241e30" />
                        <stop offset="100%" stopColor="#17131d" />
                    </radialGradient>
                    <radialGradient id="sunGlow">
                        <stop offset="0%" stopColor="#fff6c4" stopOpacity="0.95" />
                        <stop offset="45%" stopColor="#ffc845" stopOpacity="0.55" />
                        <stop offset="100%" stopColor="#ff9f1c" stopOpacity="0" />
                    </radialGradient>
                    <radialGradient id="sunBody" cx="40%" cy="38%" r="65%">
                        <stop offset="0%" stopColor="#fff3b8" />
                        <stop offset="60%" stopColor="#ffd23f" />
                        <stop offset="100%" stopColor="#f0a92a" />
                    </radialGradient>
                    <radialGradient id="earthBody" cx="35%" cy="35%" r="70%">
                        <stop offset="0%" stopColor="#7fc0ff" />
                        <stop offset="55%" stopColor="#3d8bfd" />
                        <stop offset="100%" stopColor="#1f4fa8" />
                    </radialGradient>
                    <linearGradient id="orbitLine" x1="0" x2="1">
                        <stop offset="0%" stopColor="#f4ede1" stopOpacity="0.25" />
                        <stop offset="50%" stopColor="#f4ede1" stopOpacity="0.7" />
                        <stop offset="100%" stopColor="#f4ede1" stopOpacity="0.25" />
                    </linearGradient>
                    <clipPath id="earthLit">
                        <rect x={ex} y={ey - r - 2} width={r + 2} height={2 * r + 4} transform={`rotate(${toSun} ${ex} ${ey})`} />
                    </clipPath>
                </defs>
                <rect width="360" height="172" fill="url(#ssSky)" />
                {STARS.map(([x, y, o], i) => (
                    <circle key={i} cx={x} cy={y} r={0.9} fill="#fffaf0" opacity={o} />
                ))}
                <ellipse cx={CX} cy={CY} rx={RX} ry={RY} fill="none" stroke="url(#orbitLine)" strokeWidth="1.2" strokeDasharray="3 4" />
                {events.map((e) => {
                    const [x, y] = place(e * 90);
                    const side = x < CX - 60 ? 'left' : x > CX + 60 ? 'right' : 'middle';
                    // Side labels under the point (clear of the Earth when it is there), the others above or below the orbit.
                    const ty = side === 'middle' ? (y > CY ? y + 15 : y - 9) : y + 30;
                    const label = t(`earth.event.${e}` as TranslationKey);
                    const w = label.length * 5.4 + 12;
                    const lx = side === 'left' ? 4 : side === 'right' ? 356 - w : x - w / 2;
                    const next = info.next.event === e;
                    return (
                        <g key={e} opacity={next ? 1 : 0.75}>
                            <circle cx={x} cy={y} r={next ? 3.6 : 2.8} fill={next ? '#f2d48a' : 'rgba(244,237,225,0.7)'} />
                            <rect x={lx} y={ty - 9} width={w} height={13} rx={4} fill={next ? '#faf5ec' : 'rgba(250,245,236,0.14)'} stroke={next ? '#cbbba3' : 'none'} strokeWidth="0.6" />
                            <text x={lx + w / 2} y={ty + 0.5} textAnchor="middle" fontSize="9" fontWeight={next ? 700 : 500} fill={next ? '#2b221b' : '#f4ede1'}>
                                {label}
                            </text>
                        </g>
                    );
                })}
                <circle cx={CX} cy={CY} r={34} fill="url(#sunGlow)" />
                <g stroke="#ffd45c" strokeWidth="1.4" strokeLinecap="round" opacity="0.8">
                    {Array.from({ length: 12 }, (_, i) => {
                        const a = (i * 30 * Math.PI) / 180;
                        return <line key={i} x1={CX + Math.cos(a) * 17} y1={CY + Math.sin(a) * 17} x2={CX + Math.cos(a) * 22} y2={CY + Math.sin(a) * 22} />;
                    })}
                </g>
                <circle cx={CX} cy={CY} r={14} fill="url(#sunBody)" />
                <text x={CX} y={CY + 3.5} textAnchor="middle" fontSize="9" fontWeight="700" fill="#6b3f00">
                    {t('earth.season.sun')}
                </text>
                {/* The Earth: night side, lit half towards the Sun, the tilted axis and its equator. */}
                <circle cx={ex} cy={ey} r={r + 3} fill="rgba(140,195,255,0.18)" />
                <circle cx={ex} cy={ey} r={r} fill="#1b2347" stroke="#9cc6ff" strokeWidth="0.8" />
                <circle cx={ex} cy={ey} r={r} fill="url(#earthBody)" clipPath="url(#earthLit)" />
                <line x1={ex - ax} y1={ey + ay} x2={ex + ax} y2={ey - ay} stroke="#fffdf8" strokeWidth="1.6" strokeLinecap="round" />
                <circle cx={ex + ax} cy={ey - ay} r={2.3} fill="#e5484d" stroke="#fffdf8" strokeWidth="0.6" />
                <line
                    x1={ex - Math.cos(tilt * RAD) * r}
                    y1={ey - Math.sin(tilt * RAD) * r}
                    x2={ex + Math.cos(tilt * RAD) * r}
                    y2={ey + Math.sin(tilt * RAD) * r}
                    stroke="rgba(255,253,248,0.7)"
                    strokeDasharray="2 2"
                    strokeWidth="0.8"
                />
                <text x={Math.min(300, Math.max(60, ex))} y={ey - r - 14} textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#f2d48a">
                    {t('earth.season.axis')}
                </text>
            </svg>
            <ul className="grid gap-1.5 text-sm text-terra-ink sm:grid-cols-2">
                <li className="rounded-xl border border-terra-line bg-terra-raised px-3 py-2">{t('earth.season.now', { season: t(`earth.season.${info.season}` as TranslationKey) })}</li>
                <li className="rounded-xl border border-terra-line bg-terra-raised px-3 py-2">
                    {info.days === 0
                        ? t('earth.season.today', { event: t(`earth.event.${info.next.event}` as TranslationKey) })
                        : t('earth.season.next', { days: info.days, event: t(`earth.event.${info.next.event}` as TranslationKey) })}
                </li>
                <li className="rounded-xl border border-terra-line bg-terra-raised px-3 py-2">{t('earth.season.dayLength', { h: Math.floor(info.len / 60), m: info.len % 60 })}</li>
                <li className="rounded-xl border border-terra-line bg-terra-raised px-3 py-2">
                    {t('earth.season.overhead', { lat: fmt(Math.abs(info.sun.lat)), hemi: t(info.sun.lat >= 0 ? 'earth.hemi.n' : 'earth.hemi.s') })}
                </li>
            </ul>
        </div>
    );
}
