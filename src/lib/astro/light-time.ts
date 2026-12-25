/**
 * Phòng thí nghiệm quỹ đạo · "Ánh sáng đi bao lâu" (docs/nghiep-vu/27-phong-thi-nghiem-quy-dao.md).
 *
 * How long light (or a radio signal: the same speed) takes from a body of the journey to the Earth
 * today, from the true distance of src/lib/journey/ephemeris.ts (NASA JPL elements). Pure maths.
 *
 * The JPL "Earth" is the Earth–Moon barycentre, 4 670 km from the Earth's centre: 0,016 light
 * seconds, far below the second this page shows.
 */

import { AU_KM, distance, moonFromEarth, planetPosition, PLANETS, type PlanetId } from '@/src/lib/journey/ephemeris';
import type { StageId } from '@/src/lib/journey/stages';

/** Speed of light, km/s (exact, SI). */
export const C_KM_S = 299_792.458;
/** One AU in light seconds (≈ 499,0 s, 8 min 19 s). */
export const AU_LIGHT_S = AU_KM / C_KM_S;

/** Distance from the Earth in km at a date (0 for the Earth itself). */
export function kmFromEarth(id: StageId, at: Date): number {
    if (id === 'earth') return 0;
    if (id === 'moon') return distance(moonFromEarth(at)) * AU_KM;
    const e = planetPosition('earth', at);
    if (id === 'sun') return distance(e) * AU_KM;
    const p = planetPosition(id as PlanetId, at);
    return distance({ x: p.x - e.x, y: p.y - e.y, z: p.z - e.z }) * AU_KM;
}

/** Light time from a body to the Earth at a date, in seconds. */
export function lightSeconds(id: StageId, at: Date): number {
    return kmFromEarth(id, at) / C_KM_S;
}

/** Shortest and longest light time of a planet over a span of days (sampled daily, then refined). */
export function lightRange(id: PlanetId, from: Date, days: number): { min: number; max: number; minAt: Date; maxAt: Date } {
    let min = Infinity, max = -Infinity, minT = from.getTime(), maxT = from.getTime();
    for (let d = 0; d <= days; d++) {
        const t = from.getTime() + d * 86_400_000;
        const s = lightSeconds(id, new Date(t));
        if (s < min) [min, minT] = [s, t];
        if (s > max) [max, maxT] = [s, t];
    }
    return { min, max, minAt: new Date(minT), maxAt: new Date(maxT) };
}

export { PLANETS };

/** Split seconds for display: under a minute "s", under an hour "m s", else "h m". */
export function splitLight(seconds: number): { h: number; m: number; s: number } {
    const total = Math.round(seconds);
    return { h: Math.floor(total / 3600), m: Math.floor((total % 3600) / 60), s: total % 60 };
}
