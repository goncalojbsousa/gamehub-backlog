/**
 * S9 · Xưởng hành tinh: the saved world of a group (docs/nghiep-vu/18-xuong-hanh-tinh.md).
 *
 * The terrarium places things with a little randomness, so the world is saved as what the
 * group did, not as meshes: the planet's name, theme and time of day, the list of tool taps
 * (tool + direction on the planet, replayed in order on load) and the planets the group put in
 * space. The server checks every part against the group's XP with `checkWorld` before saving:
 * a request cannot use a tool, theme, time, ring or slot the group has not opened.
 *
 * Pure, no three.js, no database.
 */

import { z } from 'zod';
import {
    FREE_RINGS,
    MAX_SPACE_PLANETS,
    RINGS,
    THEME_IDS,
    TIME_MODES,
    TOOL_IDS,
    isUnlocked,
    openSlots,
    type WorkshopRing,
    type WorkshopTimeMode,
    type WorkshopToolId,
} from './unlocks';

export const WORLD_VERSION = 1;
/** Tool taps kept per world; the page stops placing at this point and says so. */
export const MAX_ACTIONS = 800;
/** Largest JSON body the API accepts (bytes). */
export const MAX_WORLD_BYTES = 64 * 1024;
export const NAME_MAX = 40;

export type Vec3 = [number, number, number];
export type SavedAction = { t: WorkshopToolId; d: Vec3 } | { t: 'grow' };

export interface SavedSpacePlanet {
    slot: number;
    name: string;
    x: number;
    y: number;
    z: number;
    radius: number;
    themeId: string;
    ring: WorkshopRing;
    seed: number;
    spin: number;
    orbit: boolean;
}

export interface SavedWorld {
    v: typeof WORLD_VERSION;
    /** "" = the theme's own planet name. */
    name: string;
    theme: string;
    time: WorkshopTimeMode;
    actions: SavedAction[];
    planets: SavedSpacePlanet[];
}

export function emptyWorld(theme: string): SavedWorld {
    return { v: WORLD_VERSION, name: '', theme, time: 'auto', actions: [], planets: [] };
}

const round = (n: number, digits: number) => Number(n.toFixed(digits));
const unit = z.number().finite().min(-1.01).max(1.01);
const themeId = z.string().refine((t) => THEME_IDS.includes(t));

const actionSchema = z.union([
    z.object({ t: z.enum(TOOL_IDS), d: z.tuple([unit, unit, unit]) }).strict(),
    z.object({ t: z.literal('grow') }).strict(),
]);

const planetSchema = z
    .object({
        slot: z.number().int().min(1).max(MAX_SPACE_PLANETS),
        name: z.string().max(200),
        x: z.number().finite().min(-12).max(12),
        y: z.number().finite().min(-8).max(8),
        z: z.number().finite().min(-12).max(12),
        radius: z.number().finite().min(0.25).max(1.5),
        themeId,
        ring: z.enum(RINGS),
        seed: z.number().int().min(1).max(9999),
        spin: z.number().finite().min(0).max(2),
        orbit: z.boolean(),
    })
    .strict();

export const worldSchema = z
    .object({
        v: z.literal(WORLD_VERSION),
        name: z.string().max(200),
        theme: themeId,
        time: z.enum(TIME_MODES),
        actions: z.array(actionSchema).max(MAX_ACTIONS),
        planets: z.array(planetSchema).max(MAX_SPACE_PLANETS),
    })
    .strict();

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
 * Parse and check a world sent by a member. `groupXp` is read on the server; `free` holds the
 * ids open without XP (the group's planet theme and the theme already saved).
 */
export function checkWorld(input: unknown, groupXp: number, free?: ReadonlySet<string>): CheckResult {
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
    need.add(`theme:${w.theme}`);
    // "auto" is how every world starts: only a different time needs the menu.
    if (w.time !== 'auto') need.add('menu:time').add(`time:${w.time}`);
    const name = cleanName(w.name);
    if (name) need.add('menu:rename');
    for (const a of w.actions) {
        if (a.t === 'grow') need.add('action:grow');
        else need.add('menu:tools').add(`tool:${a.t}`);
    }
    if (w.planets.length > 0) need.add('menu:coords');
    const slots = new Set<number>();
    for (const p of w.planets) {
        if (slots.has(p.slot)) return { ok: false, code: 'invalid' };
        slots.add(p.slot);
        need.add(`slot:${p.slot}`).add(`theme:${p.themeId}`);
        if (!FREE_RINGS.includes(p.ring)) need.add(`ring:${p.ring}`);
    }
    if (w.planets.length > openSlots(groupXp)) need.add(`slot:${w.planets.length}`);
    // Name the item itself before the menu that holds it (the menu never costs more).
    const order = [...need].sort((a, b) => Number(a.startsWith('menu:')) - Number(b.startsWith('menu:')));
    for (const id of order) if (!isUnlocked(id, groupXp, free)) return { ok: false, code: 'locked', locked: id };

    return {
        ok: true,
        world: {
            v: WORLD_VERSION,
            name,
            theme: w.theme,
            time: w.time,
            actions: w.actions.map((a) => (a.t === 'grow' ? { t: 'grow' } : { t: a.t, d: a.d.map((n) => round(n, 4)) as Vec3 })),
            planets: w.planets
                .map((p) => ({
                    ...p,
                    name: cleanName(p.name, 24),
                    x: round(p.x, 2),
                    y: round(p.y, 2),
                    z: round(p.z, 2),
                    radius: round(p.radius, 2),
                    spin: round(p.spin, 2),
                }))
                .sort((a, b) => a.slot - b.slot),
        },
    };
}

/** A stored world read back (old or damaged rows fall back to an empty world). */
export function readWorld(raw: unknown, fallbackTheme: string): SavedWorld {
    const parsed = worldSchema.safeParse(raw);
    return parsed.success ? (parsed.data as SavedWorld) : emptyWorld(fallbackTheme);
}
