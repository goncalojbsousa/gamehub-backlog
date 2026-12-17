/**
 * H2 · Trái Đất và xưởng: the saved Earth of a group (tài liệu 22, tài liệu 23 mục 4a, 7).
 *
 * The terrarium places things with a little randomness, so the world is saved as what the
 * group did, not as meshes: the planet's name, the time mode and the list of tool taps (tool +
 * direction on the planet, replayed in order on load). The planet is always the Earth: no theme,
 * no ring, no planets in space. The server checks every part against the group's stage 1
 * progress with `checkWorld` before saving, and keeps the highest share the group ever reached
 * (`peak`) so nothing locks again.
 *
 * Pure, no three.js, no database.
 */

import { z } from 'zod';
import { TIME_MODES, TOOL_IDS, isUnlocked, type EarthProgress, type WorkshopTimeMode, type WorkshopToolId } from './unlocks';

export const WORLD_VERSION = 1;
/** The group's planet: always the Earth of the terrarium (theme "earth"). */
export const EARTH_THEME = 'earth';
/** Tool taps kept per world; the page stops placing at this point and says so. */
export const MAX_ACTIONS = 800;
/** Largest JSON body the API accepts (bytes). */
export const MAX_WORLD_BYTES = 64 * 1024;
export const NAME_MAX = 40;

export type Vec3 = [number, number, number];
export type SavedAction = { t: WorkshopToolId; d: Vec3 } | { t: 'grow' };

export interface SavedWorld {
    v: typeof WORLD_VERSION;
    /** "" = the Earth's own name. */
    name: string;
    theme: typeof EARTH_THEME;
    time: WorkshopTimeMode;
    actions: SavedAction[];
    /** Highest share of stage 1 the group ever reached (0..100). Written by the server only. */
    peak: number;
}

export function emptyWorld(): SavedWorld {
    return { v: WORLD_VERSION, name: '', theme: EARTH_THEME, time: 'auto', actions: [], peak: 0 };
}

const round = (n: number, digits: number) => Number(n.toFixed(digits));
const unit = z.number().finite().min(-1.01).max(1.01);

const actionSchema = z.union([
    z.object({ t: z.enum(TOOL_IDS), d: z.tuple([unit, unit, unit]) }).strict(),
    z.object({ t: z.literal('grow') }).strict(),
]);

/**
 * What a member sends. `theme` and `planets` are accepted only as the Earth and none, so a page
 * still open from before H1 fails cleanly; `peak` from the page is ignored.
 */
export const worldSchema = z
    .object({
        v: z.literal(WORLD_VERSION),
        name: z.string().max(200),
        theme: z.literal(EARTH_THEME).optional(),
        time: z.enum(TIME_MODES),
        actions: z.array(actionSchema).max(MAX_ACTIONS),
        planets: z.array(z.unknown()).max(0).optional(),
        peak: z.number().optional(),
    })
    .strict();

/** A stored row, old ones included (any theme, space planets, no peak). */
const storedSchema = z.object({
    name: z.string().max(200).catch(''),
    time: z.enum(TIME_MODES).catch('auto'),
    actions: z.array(actionSchema).max(MAX_ACTIONS).catch([]),
    peak: z.number().finite().min(0).max(100).catch(0),
});

/** One line, no control characters, at most `max` characters. */
export function cleanName(raw: string, max = NAME_MAX): string {
    return raw
        // eslint-disable-next-line no-control-regex
        .replace(/[\u0000-\u001f\u007f\u2028\u2029]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, max);
}

export type CheckResult = { ok: true; world: SavedWorld } | { ok: false; code: 'invalid' | 'too_large' | 'locked'; locked?: string };

/**
 * Parse and check a world sent by a member against the group's stage 1 progress (read on the
 * server). The saved `peak` is `progress.peak`, never the page's.
 */
export function checkWorld(input: unknown, progress: EarthProgress): CheckResult {
    let size = 0;
    try {
        size = new TextEncoder().encode(JSON.stringify(input) ?? '').length;
    } catch {
        return { ok: false, code: 'invalid' };
    }
    if (size > MAX_WORLD_BYTES) return { ok: false, code: 'too_large' };
    const parsed = worldSchema.safeParse(input);
    if (!parsed.success) return { ok: false, code: 'invalid' };
    const w = parsed.data;

    const need = new Set<string>();
    // "auto" (real time) is how every world starts: only a different time needs the menu.
    if (w.time !== 'auto') need.add('menu:time').add(`time:${w.time}`);
    const name = cleanName(w.name);
    if (name) need.add('menu:rename');
    for (const a of w.actions) {
        if (a.t === 'grow') need.add('action:grow');
        else need.add('menu:tools').add(`tool:${a.t}`);
    }
    // Name the item itself before the menu that holds it (the menu never costs more).
    const order = [...need].sort((a, b) => Number(a.startsWith('menu:')) - Number(b.startsWith('menu:')));
    for (const id of order) if (!isUnlocked(id, progress)) return { ok: false, code: 'locked', locked: id };

    return {
        ok: true,
        world: {
            v: WORLD_VERSION,
            name,
            theme: EARTH_THEME,
            time: w.time,
            actions: w.actions.map((a) => (a.t === 'grow' ? { t: 'grow' } : { t: a.t, d: a.d.map((n) => round(n, 4)) as Vec3 })),
            peak: Math.max(0, Math.min(100, Math.floor(progress.peak))),
        },
    };
}

/** A stored world read back: always the Earth; old themes and space planets are dropped, damaged parts reset. */
export function readWorld(raw: unknown): SavedWorld {
    if (!raw || typeof raw !== 'object') return emptyWorld();
    const parsed = storedSchema.safeParse(raw);
    if (!parsed.success) return emptyWorld();
    const s = parsed.data;
    return { v: WORLD_VERSION, name: cleanName(s.name), theme: EARTH_THEME, time: s.time, actions: s.actions as SavedAction[], peak: Math.floor(s.peak) };
}
