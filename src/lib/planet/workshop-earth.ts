/**
 * H2 · Trái Đất: the Sun and the Moon as seen from the Earth right now, for the 2D globe, the
 * season diagram and the 3D terrarium (tài liệu 23 mục 6, 7, 9a). Pure maths, no network.
 *
 *  - The Earth's place comes from `src/lib/journey/ephemeris.ts` (NASA JPL elements): the Sun's
 *    ecliptic longitude is the Earth's heliocentric longitude + 180°.
 *  - Axial tilt 23.44° (`FACTS.earth.tiltDeg`) turns that into the Sun's declination: the
 *    latitude where the Sun is straight overhead, which makes the seasons.
 *  - Greenwich sidereal time turns right ascension into the longitude below the Sun: day and night.
 *
 * Good to a fraction of a degree, far below what a picture can show.
 */

import { FACTS, centuries, longitude, moonFromEarth, planetPosition } from '@/src/lib/journey/ephemeris';

export const AXIAL_TILT = FACTS.earth.tiltDeg; // 23.44°
const RAD = Math.PI / 180;
const EPS = AXIAL_TILT * RAD;

/** Vietnam on the globe (around Huế, the middle of the country) and its clock (UTC+7). */
export const VIETNAM = { lat: 16.46, lon: 107.6 } as const;
export const VIETNAM_UTC_OFFSET_H = 7;

const wrap360 = (d: number) => ((d % 360) + 360) % 360;
const wrap180 = (d: number) => wrap360(d + 180) - 180;
const daysSinceJ2000 = (at: Date) => at.getTime() / 86_400_000 + 2440587.5 - 2451545.0;

/** Greenwich mean sidereal time, degrees (IAU 1982, enough here). */
export function gmst(at: Date): number {
    return wrap360(280.46061837 + 360.98564736629 * daysSinceJ2000(at));
}

/**
 * Ecliptic longitude from the J2000 frame to the equinox of the date: general precession,
 * 1.396971° a century (about 0.36° in 2026, which moves a solstice by about 9 hours).
 */
const precession = (at: Date) => 1.396971 * centuries(at);

/**
 * Sun's apparent ecliptic longitude seen from the Earth, equinox of date, degrees 0..360
 * (0 = March equinox, 90 = June solstice). Includes annual aberration (−20.5″).
 */
export function sunLongitude(at: Date): number {
    return wrap360(longitude(planetPosition('earth', at)) + 180 + precession(at) - 0.00569);
}

/** Ecliptic (lon, lat) in degrees to equatorial right ascension and declination in degrees. */
export function toEquatorial(lonDeg: number, latDeg = 0): { ra: number; dec: number } {
    const l = lonDeg * RAD;
    const b = latDeg * RAD;
    const sinDec = Math.sin(b) * Math.cos(EPS) + Math.cos(b) * Math.sin(EPS) * Math.sin(l);
    const ra = Math.atan2(Math.sin(l) * Math.cos(EPS) - Math.tan(b) * Math.sin(EPS), Math.cos(l));
    return { ra: wrap360(ra / RAD), dec: Math.asin(sinDec) / RAD };
}

/** The point on the Earth below a body with this right ascension and declination. */
export function subPoint(at: Date, eq: { ra: number; dec: number }): { lat: number; lon: number } {
    return { lat: eq.dec, lon: wrap180(eq.ra - gmst(at)) };
}

/** Where the Sun is straight overhead now: its latitude is the declination (−23.44..23.44). */
export function subsolar(at: Date): { lat: number; lon: number } {
    return subPoint(at, toEquatorial(sunLongitude(at)));
}

/** Where the Moon is straight overhead now. */
export function sublunar(at: Date): { lat: number; lon: number } {
    const m = moonFromEarth(at); // mean elements of date
    const lon = Math.atan2(m.y, m.x) / RAD;
    const lat = Math.atan2(m.z, Math.hypot(m.x, m.y)) / RAD;
    return subPoint(at, toEquatorial(lon, lat));
}

/** Unit vector of a (lat, lon) point, Earth-fixed: x towards lon 0, z towards the North Pole. */
export function unitOf(p: { lat: number; lon: number }): [number, number, number] {
    const la = p.lat * RAD;
    const lo = p.lon * RAD;
    return [Math.cos(la) * Math.cos(lo), Math.cos(la) * Math.sin(lo), Math.sin(la)];
}

/** Height of the Sun above the horizon at a place, degrees (negative = night). */
export function sunElevation(at: Date, place: { lat: number; lon: number } = VIETNAM): number {
    const [a, b, c] = unitOf(subsolar(at));
    const [x, y, z] = unitOf(place);
    return Math.asin(Math.max(-1, Math.min(1, a * x + b * y + c * z))) / RAD;
}

/** Length of daylight at a latitude for the Sun's declination, minutes (sunrise to sunset, centre of the disc). */
export function dayLengthMinutes(latDeg: number, decDeg: number): number {
    const x = -Math.tan(latDeg * RAD) * Math.tan(decDeg * RAD);
    if (x <= -1) return 24 * 60;
    if (x >= 1) return 0;
    return Math.round(((2 * Math.acos(x)) / RAD / 15) * 60);
}

/**
 * Astronomical season in the Northern Hemisphere (Vietnam), from the Sun's longitude:
 * spring from the March equinox, summer from the June solstice, and so on.
 */
export type Season = 'spring' | 'summer' | 'autumn' | 'winter';
export const SEASONS: readonly Season[] = ['spring', 'summer', 'autumn', 'winter'];
export function seasonOf(at: Date): Season {
    return SEASONS[Math.floor(sunLongitude(at) / 90) % 4];
}

/** 0 March equinox, 1 June solstice, 2 September equinox, 3 December solstice. */
export type SkyEvent = 0 | 1 | 2 | 3;

/** The next equinox or solstice after `at`, found to the minute by bisection on the Sun's longitude. */
export function nextEvent(at: Date): { event: SkyEvent; at: Date } {
    const lon = sunLongitude(at);
    const event = ((Math.floor(lon / 90) + 1) % 4) as SkyEvent;
    const goal = event * 90;
    const gap = (t: Date) => wrap180(sunLongitude(t) - goal);
    let lo = at.getTime();
    let hi = lo + 100 * 86_400_000; // at most ~94 days away
    for (let i = 0; i < 40 && hi - lo > 60_000; i++) {
        const mid = (lo + hi) / 2;
        if (gap(new Date(mid)) < 0) lo = mid;
        else hi = mid;
    }
    return { event, at: new Date(hi) };
}

/** Whole days from `at` to `to` (0 = today or less than a day). */
export const daysUntil = (at: Date, to: Date) => Math.max(0, Math.floor((to.getTime() - at.getTime()) / 86_400_000));

/** Vietnam clock "HH:MM" for a moment, whatever the device's time zone. */
export function vietnamClock(at: Date): string {
    const m = Math.floor((at.getTime() / 60_000 + VIETNAM_UTC_OFFSET_H * 60) % 1440);
    return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
}

/** Local solar hour at Vietnam's longitude, 0..24 (noon = Sun highest). */
export function vietnamSolarHour(at: Date): number {
    const sun = subsolar(at);
    return (((12 + (VIETNAM.lon - sun.lon) / 15) % 24) + 24) % 24;
}

/**
 * For the 3D terrarium: directions of the Sun and the Moon in the planet's own frame, where +Y is
 * the North Pole (the spin axis) and +Z is Vietnam's meridian (the village faces +Z), +X east.
 * Also the terrarium's "time of day" (0.22 = noon, 0.72 = midnight) from Vietnam's solar hour.
 */
export function terrariumSky(at: Date): { sun: [number, number, number]; moon: [number, number, number]; timeOfDay: number; declination: number } {
    const frame = (p: { lat: number; lon: number }): [number, number, number] => {
        const h = wrap180(p.lon - VIETNAM.lon) * RAD; // east of Vietnam's meridian is positive
        const d = p.lat * RAD;
        return [Math.cos(d) * Math.sin(h), Math.sin(d), Math.cos(d) * Math.cos(h)];
    };
    const sun = subsolar(at);
    return {
        sun: frame(sun),
        moon: frame(sublunar(at)),
        timeOfDay: wrap360(((0.22 + (vietnamSolarHour(at) - 12) / 24) * 360)) / 360,
        declination: sun.lat,
    };
}
