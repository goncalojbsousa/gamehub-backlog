/**
 * S1 · A group planet's place in the 9K universe (design N3, Doc 10 §2.1).
 *
 * Coordinates are whole numbers in the −99…99 cube, never inside the centre
 * (radius under 9, kept for Game9K's own planets), never typed by a player and
 * never shared by two planets (unique index "FriendGroup_pos_key"). From the
 * place come the planet's zodiac sign, element and season. No database or
 * React import: the server, the pages and the tests share it.
 */

export const POS_MIN = -99;
export const POS_MAX = 99;
/** x² + y² + z² must be at least this (radius 9). */
export const CENTRE_RADIUS_SQ = 81;
/** A planet may be moved once, within this long after it was born. */
export const MOVE_WINDOW_MS = 24 * 60 * 60_000;
/** Tries before giving up when random points keep hitting taken ones. */
export const COORD_TRIES = 8;

export interface Pos {
    x: number;
    y: number;
    z: number;
}

/** The twelve signs clockwise from North (+Y), as in the traditional compass: Tý North, Mão East, Ngọ South, Dậu West. */
export const ZODIAC = ['ty', 'suu', 'dan', 'mao', 'thin', 'ty_ran', 'ngo', 'mui', 'than', 'dau', 'tuat', 'hoi'] as const;
/** Five layers of height, lowest first. */
export const ELEMENTS = ['thuy', 'moc', 'hoa', 'tho', 'kim'] as const;
/** Near the centre is warm, far is cold. Ids are the planet themes of the same name. */
export const SEASONS = ['summer', 'spring', 'autumn', 'winter'] as const;
/** Distance limits between seasons: each season holds about a quarter of the cube. */
export const SEASON_LIMITS = [78, 98, 116] as const;

export type Zodiac = (typeof ZODIAC)[number];
export type Element = (typeof ELEMENTS)[number];
export type Season = (typeof SEASONS)[number];

export interface PlanetSign {
    zodiac: Zodiac;
    element: Element;
    season: Season;
}

export function isValidPos(p: Pos): boolean {
    const ok = (n: number) => Number.isInteger(n) && n >= POS_MIN && n <= POS_MAX;
    return ok(p.x) && ok(p.y) && ok(p.z) && p.x * p.x + p.y * p.y + p.z * p.z >= CENTRE_RADIUS_SQ;
}

/**
 * A random point outside the centre. `rand(n)` returns a whole number in [0, n):
 * `crypto.randomInt` on the server; tests pass their own.
 */
export function randomPos(rand: (n: number) => number): Pos {
    const span = POS_MAX - POS_MIN + 1;
    for (;;) {
        const p = { x: POS_MIN + rand(span), y: POS_MIN + rand(span), z: POS_MIN + rand(span) };
        if (isValidPos(p)) return p;
    }
}

export function planetSign(p: Pos): PlanetSign {
    // Bearing clockwise from North; each sign is 30° centred on its direction.
    const bearing = p.x === 0 && p.y === 0 ? 0 : (Math.atan2(p.x, p.y) * 180) / Math.PI;
    const zodiac = ZODIAC[(((Math.round(bearing / 30) % 12) + 12) % 12)];
    const layer = Math.min(ELEMENTS.length - 1, Math.floor(((p.z - POS_MIN) * ELEMENTS.length) / (POS_MAX - POS_MIN + 1)));
    const d = Math.sqrt(p.x * p.x + p.y * p.y + p.z * p.z);
    const s = SEASON_LIMITS.findIndex((limit) => d < limit);
    return { zodiac, element: ELEMENTS[layer], season: SEASONS[s < 0 ? SEASONS.length - 1 : s] };
}

/** The theme a newborn planet gets: its zodiac sign (twelve scenes that differ the most). */
export function birthTheme(p: Pos): string {
    return planetSign(p).zodiac;
}

/** "12,-40,7" for the log and the invite link. */
export const posText = (p: Pos) => `${p.x},${p.y},${p.z}`;

export function parsePos(text: string | null | undefined): Pos | null {
    const m = /^(-?\d{1,2}),(-?\d{1,2}),(-?\d{1,2})$/.exec(text ?? '');
    if (!m) return null;
    const p = { x: Number(m[1]), y: Number(m[2]), z: Number(m[3]) };
    return isValidPos(p) ? p : null;
}

/** Whether a planet born at `bornAt` and never moved may still move. */
export function canMove(bornAt: Date | null, movedAt: Date | null, now: Date = new Date()): boolean {
    return bornAt !== null && movedAt === null && now.getTime() - bornAt.getTime() < MOVE_WINDOW_MS;
}

/** True for the unique-index error of a taken point, from Prisma (P2002) or Postgres (23505). */
export function isTakenPoint(error: unknown): boolean {
    const e = error as { code?: string; meta?: { target?: unknown }; message?: string } | null;
    if (!e) return false;
    if (e.code === 'P2002' || e.code === '23505') return true;
    // $executeRaw wraps the Postgres error.
    return e.code === 'P2010' && /23505|FriendGroup_pos_key/.test(String(e.message ?? ''));
}

/**
 * Write a fresh random point with `write`, trying again when the point is
 * taken. Returns the point written, or null after COORD_TRIES taken points.
 */
export async function withFreshPos(rand: (n: number) => number, write: (p: Pos) => Promise<void>): Promise<Pos | null> {
    for (let i = 0; i < COORD_TRIES; i++) {
        const p = randomPos(rand);
        try {
            await write(p);
            return p;
        } catch (error) {
            if (!isTakenPoint(error)) throw error;
        }
    }
    return null;
}
