'use client';

/**
 * H2 · Trái Đất: why there are seasons, drawn for today. The Earth on its orbit around the Sun at
 * its real place (NASA JPL elements, via `sunLongitude`), its axis always tilted 23.44° the same way in space, the lit
 * half facing the Sun; the four equinoxes and solstices faint on the orbit. Under it, what that
 * means in Vietnam today. Plain SVG, no three.js.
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
            <svg viewBox="0 0 360 172" className="w-full" role="img" aria-label={t('earth.season.alt')}>
                <defs>
                    <radialGradient id="sunGlow">
                        <stop offset="0%" stopColor="#fff6c4" />
                        <stop offset="55%" stopColor="#ffc845" />
                        <stop offset="100%" stopColor="#ff9f1c" stopOpacity="0" />
                    </radialGradient>
                    <clipPath id="earthLit">
                        <rect x={ex} y={ey - r - 2} width={r + 2} height={2 * r + 4} transform={`rotate(${toSun} ${ex} ${ey})`} />
                    </clipPath>
                </defs>
                <ellipse cx={CX} cy={CY} rx={RX} ry={RY} fill="none" stroke="rgba(255,255,255,0.35)" strokeDasharray="3 4" />
                {events.map((e) => {
                    const [x, y] = place(e * 90);
                    const side = x < CX - 60 ? 'left' : x > CX + 60 ? 'right' : 'middle';
                    // Side labels under the point (clear of the Earth when it is there), the others above or below the orbit.
                    const ty = side === 'middle' ? (y > CY ? y + 15 : y - 9) : y + 30;
                    return (
                        <g key={e} opacity={info.next.event === e ? 1 : 0.6}>
                            <circle cx={x} cy={y} r={3} fill="rgba(255,255,255,0.55)" />
                            <text x={side === 'left' ? 4 : side === 'right' ? 356 : x} y={ty} textAnchor={side === 'left' ? 'start' : side === 'right' ? 'end' : 'middle'} fontSize="10" fill="#e7ecf5">
                                {t(`earth.event.${e}` as TranslationKey)}
                            </text>
                        </g>
                    );
                })}
                <circle cx={CX} cy={CY} r={30} fill="url(#sunGlow)" />
                <circle cx={CX} cy={CY} r={13} fill="#ffd23f" />
                <text x={CX} y={CY + 4} textAnchor="middle" fontSize="10" fontWeight="700" fill="#7a4a00">
                    {t('earth.season.sun')}
                </text>
                {/* The Earth: night side, lit half towards the Sun, the tilted axis and its equator. */}
                <circle cx={ex} cy={ey} r={r} fill="#14234a" stroke="#7fb2ff" strokeWidth="0.8" />
                <circle cx={ex} cy={ey} r={r} fill="#3d8bfd" clipPath="url(#earthLit)" />
                <line x1={ex - ax} y1={ey + ay} x2={ex + ax} y2={ey - ay} stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round" />
                <circle cx={ex + ax} cy={ey - ay} r={2.2} fill="#ff6b5e" />
                <line
                    x1={ex - Math.cos(tilt * RAD) * r}
                    y1={ey - Math.sin(tilt * RAD) * r}
                    x2={ex + Math.cos(tilt * RAD) * r}
                    y2={ey + Math.sin(tilt * RAD) * r}
                    stroke="rgba(255,255,255,0.6)"
                    strokeDasharray="2 2"
                    strokeWidth="0.8"
                />
                <text x={Math.min(300, Math.max(60, ex))} y={ey - r - 14} textAnchor="middle" fontSize="10" fill="#ffd65c">
                    {t('earth.season.axis')}
                </text>
            </svg>
            <ul className="grid gap-1.5 text-sm text-stone-100 sm:grid-cols-2">
                <li className="rounded-xl bg-white/10 px-3 py-2">{t('earth.season.now', { season: t(`earth.season.${info.season}` as TranslationKey) })}</li>
                <li className="rounded-xl bg-white/10 px-3 py-2">
                    {info.days === 0
                        ? t('earth.season.today', { event: t(`earth.event.${info.next.event}` as TranslationKey) })
                        : t('earth.season.next', { days: info.days, event: t(`earth.event.${info.next.event}` as TranslationKey) })}
                </li>
                <li className="rounded-xl bg-white/10 px-3 py-2">{t('earth.season.dayLength', { h: Math.floor(info.len / 60), m: info.len % 60 })}</li>
                <li className="rounded-xl bg-white/10 px-3 py-2">
                    {t('earth.season.overhead', { lat: fmt(Math.abs(info.sun.lat)), hemi: t(info.sun.lat >= 0 ? 'earth.hemi.n' : 'earth.hemi.s') })}
                </li>
            </ul>
        </div>
    );
}
