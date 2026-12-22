/**
 * A2 · Lịch "Hẹn giờ thiên văn" (docs/nghiep-vu/23-hanh-trinh-he-mat-troi.md, mục 18, luật 2).
 *
 * Real events, worked out ahead and announced some weeks before, never drawn by lot:
 *  - Trái Đất ở cận nhật / viễn nhật: the Earth nearest to / farthest from the Sun;
 *  - xuân phân, hạ chí, thu phân, đông chí: the apparent Sun at longitude 0°, 90°, 180°, 270°;
 *  - xung đối: an outer planet opposite the Sun as seen from the Earth (Sao Hỏa 19/02/2027);
 *  - diễu hành hành tinh: four planets or more in one line seen from the Sun (src/lib/astro/align.ts);
 *  - nhật thực, nguyệt thực: the NASA table of ./eclipses.ts.
 *
 * Everything but the eclipses comes from the JPL elements of src/lib/journey/ephemeris.ts, with
 * three small corrections the elements leave out: the Earth itself rather than the Earth–Moon
 * barycentre (the Moon pulls it up to 4 700 km), precession from J2000 to the date, and the main
 * terms of nutation and aberration for the seasons. tests/player/astro-appointments.test.ts compares
 * each kind with the published time and writes the error down (mục 18).
 */

import { PRESENCE_WINDOW_MS } from './time-left';
import { centuries, longitude, moonFromEarth, planetPosition, distance, type PlanetId, type Vec3 } from '@/src/lib/journey/ephemeris';
import type { StageId } from '@/src/lib/journey/stages';
import { ALIGN_DEG, PARADE_MIN, arcSpread, bestAlignment, helioLongitude } from './align';
import { ECLIPSES, eclipseAt, type EclipseKind } from './eclipses';

const HOUR = 3_600_000;
const DAY = 24 * HOUR;
const RAD = Math.PI / 180;

export type AstroKind = 'perihelion' | 'aphelion' | 'march-equinox' | 'june-solstice' | 'september-equinox' | 'december-solstice' | 'opposition' | 'parade' | `eclipse-${EclipseKind}`;

export interface AstroEvent {
    /** Stable id, safe in a URL: "opposition-mars-20270219". */
    id: string;
    kind: AstroKind;
    /** The moment (UTC, ISO). */
    at: string;
    /** Bodies taking part (stage ids): a group on one of these stages is "in the event". */
    bodies: StageId[];
    /** A big event: groups on its bodies get double group XP that Vietnam day (luật 3). */
    big: boolean;
    /** The opposite planet (opposition) or the planets in line (parade). */
    planets?: PlanetId[];
    /** Parade: width of the wedge at the moment, degrees. */
    spread?: number;
    /** Eclipse: where it is seen, and whether from Việt Nam. */
    where?: string;
    vietnam?: boolean;
    /** How far the computed time may be from the published one, minutes (from the tests). */
    errorMin: number;
    /** Shown from this day on, with the days and hours left. */
    announceAt: string;
}

/** Weeks of notice: a big event 9 weeks (time to plan, and to solve the line challenge), others 6. */
export const ANNOUNCE_DAYS_BIG = 63;
export const ANNOUNCE_DAYS = 42;

/** The Earth (not the Earth–Moon barycentre of the JPL table): EMB − Moon/82.30. */
export function earthAt(at: Date): Vec3 {
    const b = planetPosition('earth', at);
    const m = moonFromEarth(at);
    const k = 1 / 82.30057; // Moon mass / (Earth + Moon mass)
    return { x: b.x - m.x * k, y: b.y - m.y * k, z: b.z - m.z * k };
}

/** Apparent geocentric longitude of the Sun, of date (degrees). */
export function sunLongitude(at: Date): number {
    const T = centuries(at);
    const e = earthAt(at);
    const precession = 1.396971 * T + 0.0003086 * T * T;
    const node = (125.04452 - 1934.136261 * T) * RAD;
    const nutation = (-17.2 * Math.sin(node)) / 3600;
    const aberration = -20.4898 / 3600 / distance(e);
    return (((longitude(e) + 180 + precession + nutation + aberration) % 360) + 360) % 360;
}

const wrap = (d: number) => ((((d + 180) % 360) + 360) % 360) - 180;

/** Times in [from, to] where f (degrees, continuous but for wraps) crosses 0 going up, to the second. */
function rootsUp(f: (t: number) => number, from: number, to: number, step: number): number[] {
    const out: number[] = [];
    let t0 = from;
    let v0 = f(t0);
    for (let t1 = from + step; t1 <= to + step; t1 += step) {
        const v1 = f(t1);
        if (v0 < 0 && v1 >= 0 && v1 - v0 < 90) {
            let a = t0, b = t1;
            while (b - a > 1000) {
                const m = (a + b) / 2;
                if (f(m) < 0) a = m;
                else b = m;
            }
            out.push(Math.round((a + b) / 2));
        }
        t0 = t1;
        v0 = v1;
    }
    return out;
}

/** Extremes of the Earth–Sun distance in [from, to]: kind 'min' = perihelion. */
function earthApsides(from: number, to: number, kind: 'min' | 'max'): number[] {
    const r = (t: number) => (kind === 'min' ? 1 : -1) * distance(earthAt(new Date(t)));
    const out: number[] = [];
    const step = DAY;
    for (let t = from + step; t < to; t += step) {
        if (r(t) <= r(t - step) && r(t) < r(t + step)) {
            let a = t - step, b = t + step;
            const g = (Math.sqrt(5) - 1) / 2;
            while (b - a > 60_000) {
                const c = b - g * (b - a), d = a + g * (b - a);
                if (r(c) < r(d)) b = d;
                else a = c;
            }
            out.push(Math.round((a + b) / 2));
        }
    }
    return out;
}

const OUTER: readonly PlanetId[] = ['mars', 'jupiter', 'saturn', 'uranus', 'neptune'];
const ALL: readonly PlanetId[] = ['mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune'];

/** Geocentric longitude of a planet minus the Sun's, wrapped: 180 at opposition. */
function elongation(id: PlanetId, t: number): number {
    const at = new Date(t);
    const e = earthAt(at);
    const p = planetPosition(id, at);
    return wrap(longitude({ x: p.x - e.x, y: p.y - e.y, z: p.z - e.z }) - longitude({ x: -e.x, y: -e.y, z: -e.z }));
}

/** Sets of PARADE_MIN+ planets inside ALIGN_DEG on one day: each run of neighbours around the circle. */
function linesOn(t: number): string[] {
    const lon = ALL.map((id) => ({ id, l: helioLongitude(id, new Date(t)) })).sort((a, b) => a.l - b.l);
    const out: string[] = [];
    for (let i = 0; i < lon.length; i++) {
        const set: PlanetId[] = [];
        for (let k = 0; k < lon.length; k++) {
            const p = lon[(i + k) % lon.length];
            if ((p.l - lon[i].l + 360) % 360 > ALIGN_DEG) break;
            set.push(p.id);
        }
        if (set.length >= PARADE_MIN) out.push(ALL.filter((id) => set.includes(id)).join(','));
    }
    return out;
}

function parades(from: number, to: number): { at: number; planets: PlanetId[]; spread: number }[] {
    // Runs of days on which a given set is in line.
    const runs: { key: string; start: number; end: number }[] = [];
    const open = new Map<string, { start: number; end: number }>();
    for (let t = from; t <= to; t += DAY) {
        const today = new Set(linesOn(t));
        for (const [key, run] of open) {
            if (!today.has(key)) {
                runs.push({ key, ...run });
                open.delete(key);
            }
        }
        for (const key of today) {
            const run = open.get(key);
            if (run) run.end = t;
            else open.set(key, { start: t, end: t });
        }
    }
    for (const [key, run] of open) runs.push({ key, ...run });
    // A set inside a bigger set in line at the same time is the same parade.
    const kept = runs.filter((r) => !runs.some((o) => o !== r && o.key.split(',').length > r.key.split(',').length && r.key.split(',').every((p) => o.key.split(',').includes(p)) && o.start <= r.end && r.start <= o.end));
    return kept.map((r) => {
        const planets = r.key.split(',') as PlanetId[];
        const best = bestAlignment(planets, new Date(r.start - DAY), new Date(r.end + DAY), 3);
        return { at: best.at.getTime(), planets, spread: Math.round(best.spread * 10) / 10 };
    });
}

/** YYYYMMDD of the Vietnam day holding `t`. */
const vnStamp = (t: number) => new Date(t + 7 * HOUR).toISOString().slice(0, 10).replaceAll('-', '');

function make(kind: AstroKind, t: number, bodies: StageId[], big: boolean, errorMin: number, extra: Partial<AstroEvent> = {}, idPart = ''): AstroEvent {
    const announce = t - (big ? ANNOUNCE_DAYS_BIG : ANNOUNCE_DAYS) * DAY;
    return {
        id: `${kind}${idPart ? `-${idPart}` : ''}-${vnStamp(t)}`,
        kind,
        at: new Date(t).toISOString(),
        bodies,
        big,
        errorMin,
        announceAt: new Date(announce).toISOString(),
        ...extra,
    };
}

const SEASONS: { kind: AstroKind; lon: number }[] = [
    { kind: 'march-equinox', lon: 0 },
    { kind: 'june-solstice', lon: 90 },
    { kind: 'september-equinox', lon: 180 },
    { kind: 'december-solstice', lon: 270 },
];

/** Error bounds written down from the tests (minutes); the page says "khoảng ± N phút". */
export const ERROR_MIN = { apsis: 240, season: 5, opposition: 90, parade: 0, eclipse: 1 } as const;

/** Every event whose moment is in [from, to], in time order. Pure: same input, same list. */
export function computeEvents(from: Date, to: Date): AstroEvent[] {
    const a = from.getTime();
    const b = to.getTime();
    const out: AstroEvent[] = [];
    for (const t of earthApsides(a, b, 'min')) out.push(make('perihelion', t, ['earth', 'sun'], false, ERROR_MIN.apsis));
    for (const t of earthApsides(a, b, 'max')) out.push(make('aphelion', t, ['earth', 'sun'], false, ERROR_MIN.apsis));
    for (const s of SEASONS) {
        for (const t of rootsUp((x) => wrap(sunLongitude(new Date(x)) - s.lon), a, b, DAY)) out.push(make(s.kind, t, ['earth', 'sun'], false, ERROR_MIN.season));
    }
    for (const id of OUTER) {
        for (const t of rootsUp((x) => -wrap(elongation(id, x) - 180), a, b, DAY)) {
            out.push(make('opposition', t, ['earth', id], true, ERROR_MIN.opposition, { planets: [id] }, id));
        }
    }
    for (const p of parades(a, b)) out.push(make('parade', p.at, p.planets, true, ERROR_MIN.parade, { planets: p.planets, spread: p.spread }));
    for (const e of ECLIPSES) {
        const t = eclipseAt(e).getTime();
        if (t < a || t > b) continue;
        const big = e.kind !== 'lunar-penumbral';
        out.push(make(`eclipse-${e.kind}`, t, ['sun', 'earth', 'moon'], big, ERROR_MIN.eclipse, { where: e.where, vietnam: e.vietnam }));
    }
    return out.filter((e) => Date.parse(e.at) >= a && Date.parse(e.at) <= b).sort((x, y) => Date.parse(x.at) - Date.parse(y.at));
}

/** The span the site computes: a month back, 14 months ahead (JPL elements hold until 2050). */
const SPAN_BACK = 31 * DAY;
const SPAN_AHEAD = 427 * DAY;
let cache: { day: string; list: AstroEvent[] } | null = null;

/** Events from a month ago to 14 months ahead, computed once a UTC day per server. */
export function eventsAround(now: Date = new Date()): AstroEvent[] {
    const day = now.toISOString().slice(0, 10);
    if (cache?.day === day) return cache.list;
    const base = Date.parse(`${day}T00:00:00Z`);
    const list = computeEvents(new Date(base - SPAN_BACK), new Date(base + SPAN_AHEAD));
    cache = { day, list };
    return list;
}

/** Announced and not over (until a day after its moment), soonest first. */
export function announced(list: readonly AstroEvent[], now: Date): AstroEvent[] {
    const t = now.getTime();
    return list.filter((e) => Date.parse(e.announceAt) <= t && t <= Date.parse(e.at) + DAY);
}

/** Further off: known but not announced yet (date only, no countdown). */
export function later(list: readonly AstroEvent[], now: Date): AstroEvent[] {
    return list.filter((e) => Date.parse(e.announceAt) > now.getTime());
}

/** An event by id: from the current span, else worked out around the day its id names. */
export function findAstroEvent(id: string, now: Date = new Date()): AstroEvent | null {
    const hit = eventsAround(now).find((e) => e.id === id);
    if (hit || !isAstroId(id)) return hit ?? null;
    const m = /(\d{4})(\d{2})(\d{2})$/.exec(id)!;
    const day = Date.parse(`${m[1]}-${m[2]}-${m[3]}T00:00:00Z`);
    if (!Number.isFinite(day)) return null;
    return computeEvents(new Date(day - 40 * DAY), new Date(day + 40 * DAY)).find((e) => e.id === id) ?? null;
}

export const isAstroId = (v: string) => /^[a-z-]{4,40}-\d{8}$/.test(v);

/** "Tôi đã ở đó": the 3D scene opened within this long of the moment (checked by the server's clock). */
export { PRESENCE_WINDOW_MS };

export function inPresenceWindow(event: Pick<AstroEvent, 'at'>, now: Date): boolean {
    return Math.abs(now.getTime() - Date.parse(event.at)) <= PRESENCE_WINDOW_MS;
}

/** The Vietnam day (YYYY-MM-DD) of an instant. */
export const vnDayOf = (at: Date | string) => new Date(new Date(at).getTime() + 7 * HOUR).toISOString().slice(0, 10);

/** "19/02/2027 23:44" in Vietnam time. */
export function vnClock(at: Date | string): string {
    const d = new Date(new Date(at).getTime() + 7 * HOUR);
    const p = (n: number) => String(n).padStart(2, '0');
    return `${p(d.getUTCDate())}/${p(d.getUTCMonth() + 1)}/${d.getUTCFullYear()} ${p(d.getUTCHours())}:${p(d.getUTCMinutes())}`;
}
