/**
 * Bầu trời hành tinh xa (docs/nghiep-vu/41-bau-troi-hanh-tinh-xa.md): the confirmed planets outside
 * the Solar System from the NASA Exoplanet Archive (public/planets/exo/exoplanets.json, packed by
 * tools/planets/exoplanets.mjs), what kind each one looks like from its measured numbers, the
 * count per discovery year, and the small challenges. Pure and framework-free
 * (tests/player/bau-troi-hanh-tinh-xa.test.ts).
 *
 * Every number shown comes from the archive. A value the archive does not have is null and the
 * page says "chưa đo được"; nothing here fills a gap with a guess.
 */

export const EXO_DATA_URL = '/planets/exo/exoplanets.json';

/** One parsec in light years (IAU). */
export const LY_PER_PC = 3.26156;

/** The file as tools/planets/exoplanets.mjs writes it. */
export interface ExoFile {
    v: 1;
    source: string;
    /** YYYY-MM-DD the archive was read. */
    fetched: string;
    rows: number;
    methods: string[];
    /** [name, distance pc | null, ra ×100, dec ×100, planets in the system] */
    hosts: [string, number | null, number, number, number][];
    /** [host index, name or letter, year, method index, radius R⊕ | null, mass M⊕ | null, temperature K | null] */
    planets: [number, string, number, number, number | null, number | null, number | null][];
}

/**
 * The look of a planet, worked out from its measured radius, mass and equilibrium temperature:
 * - giant: radius ≥ 6 Earth radii (or, with no radius, mass ≥ 50 Earth masses), banded like Jupiter;
 * - hot: smaller than that and ≥ 1 000 K, glowing red-orange;
 * - ice: 1.75–6 Earth radii (or 10–50 Earth masses), cooler than 1 000 K, pale like Neptune;
 * - temperate: smaller, 180–310 K: a temperature at which water could be liquid;
 * - rocky: smaller, any other temperature (or none measured);
 * - unknown: neither radius nor mass measured.
 * 1.75 Earth radii is the radius gap between rocky super-Earths and sub-Neptunes (Fulton et al. 2017).
 */
export type ExoKind = 'giant' | 'hot' | 'ice' | 'temperate' | 'rocky' | 'unknown';
export const EXO_KINDS: readonly ExoKind[] = ['giant', 'ice', 'hot', 'rocky', 'temperate', 'unknown'];

export const KIND_LIMITS = { giantRadius: 6, giantMass: 50, iceRadius: 1.75, iceMass: 10, hot: 1000, temperateMin: 180, temperateMax: 310 } as const;

/** Colour of each kind: the card's stripe, the legend and the 2D map (the 3D shader paints the same hues). */
export const KIND_COLOR: Record<ExoKind, string> = {
    giant: '#e0a96d',
    ice: '#9fd8ef',
    hot: '#ff6a3d',
    rocky: '#b8a48e',
    temperate: '#5fd39a',
    unknown: '#94a3b8',
};

export function kindOf(radius: number | null, mass: number | null, temp: number | null): ExoKind {
    const L = KIND_LIMITS;
    if (radius === null && mass === null) return 'unknown';
    if (radius !== null ? radius >= L.giantRadius : (mass as number) >= L.giantMass) return 'giant';
    if (temp !== null && temp >= L.hot) return 'hot';
    if (radius !== null ? radius >= L.iceRadius : (mass as number) >= L.iceMass) return 'ice';
    if (temp !== null && temp >= L.temperateMin && temp <= L.temperateMax) return 'temperate';
    return 'rocky';
}

export interface ExoPlanet {
    /** Index in the list (sorted by year, then name): the id the scenes use. */
    i: number;
    name: string;
    host: string;
    year: number;
    method: string;
    /** Light years, or null. */
    distLy: number | null;
    /** Earth radii, or null. */
    radius: number | null;
    /** Earth masses, or null. */
    mass: number | null;
    /** Equilibrium temperature, K, or null. */
    temp: number | null;
    /** Planets known in its system. */
    sysPlanets: number;
    /** Degrees, equatorial J2000. */
    ra: number;
    dec: number;
    kind: ExoKind;
}

export function decode(file: ExoFile): ExoPlanet[] {
    const list = file.planets.map(([h, n, year, m, radius, mass, temp], i) => {
        const [host, pc, ra, dec, sys] = file.hosts[h];
        return {
            i,
            name: n.length === 1 ? `${host} ${n}` : n,
            host,
            year,
            method: file.methods[m],
            distLy: pc === null ? null : pc * LY_PER_PC,
            radius,
            mass,
            temp,
            sysPlanets: sys,
            ra: ra / 100,
            dec: dec / 100,
            kind: kindOf(radius, mass, temp),
        };
    });
    // The file is written in this order; keep it so even if a hand edit moved a row.
    list.sort((a, b) => a.year - b.year || a.i - b.i);
    list.forEach((p, i) => (p.i = i));
    return list;
}

export interface YearCounts {
    first: number;
    last: number;
    /** Every year from first to last, gaps (no discovery) included. */
    years: number[];
    /** Planets discovered that year. */
    found: number[];
    /** Planets discovered up to and including that year. */
    total: number[];
}

export function yearCounts(planets: readonly Pick<ExoPlanet, 'year'>[]): YearCounts {
    if (!planets.length) return { first: 0, last: 0, years: [], found: [], total: [] };
    let first = Infinity, last = -Infinity;
    for (const p of planets) {
        if (p.year < first) first = p.year;
        if (p.year > last) last = p.year;
    }
    const years = Array.from({ length: last - first + 1 }, (_, k) => first + k);
    const found = years.map(() => 0);
    for (const p of planets) found[p.year - first] += 1;
    let run = 0;
    const total = found.map((n) => (run += n));
    return { first, last, years, found, total };
}

/** How many planets the sky shows at `year`: the same number the big counter and the cards use. */
export function shownAt(c: YearCounts, year: number): number {
    if (!c.years.length || year < c.first) return 0;
    if (year >= c.last) return c.total[c.total.length - 1];
    return c.total[year - c.first];
}

/** The year with the most discoveries (the earliest if two tie). */
export function busiestYear(c: YearCounts): number {
    let best = 0;
    c.found.forEach((n, k) => {
        if (n > c.found[best]) best = k;
    });
    return c.years[best];
}

/** Light years seen in the sky: the further the planet, the further out, on a log scale. */
export function skyRadius(distLy: number | null): number {
    if (distLy === null || !(distLy > 0)) return 205;
    return 14 + 40 * Math.log10(Math.max(1, distLy));
}

/** Equatorial J2000 direction (x to the March equinox, z to the north celestial pole). */
export function equatorial(raDeg: number, decDeg: number): [number, number, number] {
    const ra = (raDeg * Math.PI) / 180, dec = (decDeg * Math.PI) / 180;
    return [Math.cos(dec) * Math.cos(ra), Math.cos(dec) * Math.sin(ra), Math.sin(dec)];
}

/** Obliquity of the ecliptic, J2000. */
const EPS = (23.4392911 * Math.PI) / 180;

/** Equatorial → ecliptic J2000, the frame of the journey's other 3D scenes and of their real sky. */
export function toEcliptic([x, y, z]: [number, number, number]): [number, number, number] {
    return [x, Math.cos(EPS) * y + Math.sin(EPS) * z, -Math.sin(EPS) * y + Math.cos(EPS) * z];
}

/** Point size in the scenes, from the radius (a planet with no radius measured gets a middle size). */
export function dotSize(p: Pick<ExoPlanet, 'radius' | 'mass'>): number {
    const r = p.radius ?? (p.mass !== null ? Math.min(14, Math.cbrt(p.mass)) : 2);
    return Math.min(16, 2.4 + 2.6 * Math.sqrt(Math.max(0.3, r)));
}

// ── Challenges ──────────────────────────────────────────────────────────────

/**
 * Small challenges, the same for everyone, nothing random: done by finding things in the data.
 * - first: open a planet found in the first year of the list (1992, around a pulsar);
 * - temperate3: open three planets of the temperate kind;
 * - busiest: stop the timeline on the year with the most discoveries;
 * - birthYear: open a planet found in the year the player picks (their birth year or one they like);
 *   the year stays on this device and is never sent.
 */
export type ChallengeId = 'first' | 'temperate3' | 'busiest' | 'birthYear';
export const CHALLENGES: readonly ChallengeId[] = ['first', 'temperate3', 'busiest', 'birthYear'];
export const TEMPERATE_TARGET = 3;

export interface ChallengeState {
    done: ChallengeId[];
    /** Names of the temperate planets opened so far (up to the target). */
    temperate: string[];
}

export const emptyChallenges = (): ChallengeState => ({ done: [], temperate: [] });

export type SkyAct =
    | { kind: 'open'; planet: Pick<ExoPlanet, 'name' | 'year' | 'kind'> }
    /** The player (not autoplay) set the timeline to this year. */
    | { kind: 'year'; year: number };

export interface SkyContext {
    firstYear: number;
    busiest: number;
    /** The year picked for "birthYear", or null. */
    pickedYear: number | null;
}

/** The state after one act, and the challenges it completed (each completes once, never undone). */
export function advance(state: ChallengeState, act: SkyAct, ctx: SkyContext): { state: ChallengeState; completed: ChallengeId[] } {
    const done = new Set(state.done);
    let temperate = state.temperate;
    const completed: ChallengeId[] = [];
    const finish = (id: ChallengeId) => {
        if (done.has(id)) return;
        done.add(id);
        completed.push(id);
    };
    if (act.kind === 'open') {
        const p = act.planet;
        if (p.year === ctx.firstYear) finish('first');
        if (p.kind === 'temperate' && !temperate.includes(p.name) && temperate.length < TEMPERATE_TARGET) temperate = [...temperate, p.name];
        if (temperate.length >= TEMPERATE_TARGET) finish('temperate3');
        if (ctx.pickedYear !== null && p.year === ctx.pickedYear) finish('birthYear');
    } else if (act.year === ctx.busiest) finish('busiest');
    return { state: { done: CHALLENGES.filter((id) => done.has(id)), temperate }, completed };
}

/** A saved state read back from the device: anything odd is dropped, nothing invented. */
export function cleanChallenges(raw: unknown): ChallengeState {
    const o = (raw && typeof raw === 'object' ? raw : {}) as { done?: unknown; temperate?: unknown };
    const done = Array.isArray(o.done) ? CHALLENGES.filter((id) => (o.done as unknown[]).includes(id)) : [];
    const temperate = Array.isArray(o.temperate) ? (o.temperate as unknown[]).filter((n): n is string => typeof n === 'string').slice(0, TEMPERATE_TARGET) : [];
    return { done, temperate };
}

/** The outbox event a completed challenge sends (no birth year, no planet the player chose). */
export const CHALLENGE_EVENT = 'exo_sky_challenge';

/** Device key of the challenge state, per player. */
export const challengeKey = (playerId: string) => `exoSky:${playerId}`;

// ── Formatting ──────────────────────────────────────────────────────────────

/** Three significant digits at most, in the reader's locale. */
export function fmt(n: number, locale: string): string {
    const digits = n >= 100 ? 0 : n >= 10 ? 1 : n >= 1 ? 2 : 3;
    return n.toLocaleString(locale, { maximumFractionDigits: digits });
}

export const kelvinToC = (k: number) => Math.round(k - 273.15);
