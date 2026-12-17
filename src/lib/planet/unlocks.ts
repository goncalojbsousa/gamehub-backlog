/**
 * S9 · Xưởng hành tinh: what a group must earn before using each part of the 3D Pocket World
 * (docs/nghiep-vu/22-xuong-hanh-tinh.md).
 *
 * Every menu, tool, theme, camera view, time of day, ring and space-planet slot of the
 * terrarium is shown from day one with a padlock and the group XP that opens it. One rule for
 * every group: an entry is open once the group's total XP ("FriendGroup"."planetXp", the sum
 * of its weekly XP, which never goes down) reaches the entry's `xp`. Nothing is bought, nothing
 * is random. Easy things (trees, flowers, raising land, the orb view) open first; lakes,
 * lighthouses, rainbows, shooting stars, the special themes and new planets in space last.
 *
 * Pure and without three.js: the page, the API and the tests share it.
 */

export type UnlockKind = 'menu' | 'tool' | 'view' | 'time' | 'action' | 'theme' | 'ring' | 'slot' | 'soon';

export interface Unlock {
    /** `<kind>:<key>`, e.g. "tool:tree", "theme:saturn", "slot:3". */
    id: string;
    kind: UnlockKind;
    key: string;
    /** Group XP needed. */
    xp: number;
}

export const TOOL_IDS = [
    'tree', 'house', 'windmill', 'lighthouse', 'mountain', 'lake', 'flower', 'cloud', 'villager', 'sheep', 'raise', 'lower', 'remove',
    'sailboat', 'dock', 'duck', 'campfire', 'balloon', 'watchtower', 'beehive', 'lantern', 'rainbow', 'snowcloud', 'shootingstar',
] as const;
export type WorkshopToolId = (typeof TOOL_IDS)[number];

export const TOOL_GROUPS = [
    { id: 'nature', tools: ['tree', 'flower', 'sheep', 'villager', 'beehive'] },
    { id: 'sculpt', tools: ['raise', 'lower', 'remove', 'mountain', 'lake'] },
    { id: 'village', tools: ['house', 'campfire', 'lantern', 'windmill', 'watchtower', 'balloon', 'lighthouse'] },
    { id: 'water', tools: ['duck', 'dock', 'sailboat'] },
    { id: 'weather', tools: ['cloud', 'snowcloud', 'rainbow', 'shootingstar'] },
] as const satisfies readonly { id: string; tools: readonly WorkshopToolId[] }[];

export const VIEW_IDS = ['orb', 'surface', 'orbit', 'village'] as const;
export type WorkshopViewId = (typeof VIEW_IDS)[number];
export const TIME_MODES = ['auto', 'day', 'twilight', 'night'] as const;
export type WorkshopTimeMode = (typeof TIME_MODES)[number];
export const RINGS = ['auto', 'none', 'gold', 'ice', 'saturn', 'zodiac'] as const;
export type WorkshopRing = (typeof RINGS)[number];
/** Rings every space planet may have once its slot is open. */
export const FREE_RINGS: readonly WorkshopRing[] = ['auto', 'none'];
/** New planets a group can place in the space around its own. */
export const MAX_SPACE_PLANETS = 6;

export const MENU_IDS = ['tools', 'nav', 'time', 'rename', 'themes', 'views', 'coords'] as const;
export type WorkshopMenuId = (typeof MENU_IDS)[number];
export const ACTION_IDS = ['grow', 'tour', 'sample'] as const;
export type WorkshopActionId = (typeof ACTION_IDS)[number];

const TOOL_XP: Record<WorkshopToolId, number> = {
    tree: 100,
    flower: 150,
    raise: 200,
    lower: 200,
    remove: 300,
    sheep: 400,
    villager: 500,
    house: 700,
    cloud: 900,
    beehive: 1100,
    campfire: 1300,
    duck: 1600,
    lantern: 1900,
    windmill: 2300,
    mountain: 2700,
    dock: 3200,
    sailboat: 3700,
    watchtower: 4300,
    balloon: 5000,
    snowcloud: 5800,
    lake: 6500,
    lighthouse: 7500,
    rainbow: 9000,
    shootingstar: 11000,
};

const MENU_XP: Record<WorkshopMenuId, number> = {
    tools: 100, // the toolbox itself, with the tree
    views: 100, // camera views, with the orb view
    nav: 200, // zoom, turn, snap, auto-rotate
    time: 250,
    rename: 600,
    themes: 800,
    coords: 4500, // X·Y·Z space and its axes
};

const VIEW_XP: Record<WorkshopViewId, number> = { orb: 100, surface: 900, orbit: 1500, village: 2200 };
const TIME_XP: Record<WorkshopTimeMode, number> = { auto: 250, day: 300, twilight: 450, night: 700 };
const ACTION_XP: Record<WorkshopActionId, number> = { grow: 1200, tour: 1800, sample: 17000 }; // sample: three planets with Saturn and zodiac rings
const RING_XP: Record<WorkshopRing, number> = { auto: 0, none: 0, gold: 6000, ice: 9000, saturn: 13000, zodiac: 17000 };
const SLOT_XP = [5000, 8000, 12000, 16000, 20000, 25000] as const;

/** Themes from easy to hard: seasons, five elements, zodiac, holidays, then the solar system. */
const THEME_XP: Record<string, number> = {
    meadow: 800, spring: 1000, summer: 1200, autumn: 1400, winter: 1600,
    moc: 2000, thuy: 2200, kim: 2400, hoa: 2600, tho: 2800,
    ty: 3000, suu: 3300, dan: 3600, mao: 3900, thin: 4200, ty_ran: 4500, ngo: 4800, mui: 5100, than: 5400, dau: 5700, tuat: 6000, hoi: 6300,
    tet: 7000, trungthu: 7500, noel: 8000, halloween: 8500, valentine: 9000,
    earth: 10000, mars: 11000, venus: 12000, mercury: 13000, jupiter: 14000, saturn: 15000, uranus: 16500, neptune: 18000,
};
export const THEME_IDS = Object.keys(THEME_XP);

/**
 * S11 · Xe ủi tuyết chơi cùng nhóm (id "soon:multiplayer", kept so stored ids and labels stay valid):
 * opens at this group XP like any entry and leads to a new room of the game. Not counted in the
 * planet's own progress (it is a game, not a workshop tool).
 */
export const SOON_XP = 30000;
export const COOP_XP = SOON_XP;
export const COOP_PATH = '/play/g9k-xe-ui-tuyet?room=new';

const build = (): Unlock[] => {
    const out: Unlock[] = [];
    const add = (kind: UnlockKind, rec: Record<string, number>) => {
        for (const [key, xp] of Object.entries(rec)) out.push({ id: `${kind}:${key}`, kind, key, xp });
    };
    add('menu', MENU_XP);
    add('tool', TOOL_XP);
    add('view', VIEW_XP);
    add('time', TIME_XP);
    add('action', ACTION_XP);
    add('theme', THEME_XP);
    add('ring', Object.fromEntries(Object.entries(RING_XP).filter(([, xp]) => xp > 0)));
    SLOT_XP.forEach((xp, i) => out.push({ id: `slot:${i + 1}`, kind: 'slot', key: String(i + 1), xp }));
    out.push({ id: 'soon:multiplayer', kind: 'soon', key: 'multiplayer', xp: SOON_XP });
    // Stable order: by XP, then kind order above.
    return out.map((u, i) => ({ u, i })).sort((a, b) => a.u.xp - b.u.xp || a.i - b.i).map(({ u }) => u);
};

export const UNLOCKS: readonly Unlock[] = build();
const BY_ID = new Map(UNLOCKS.map((u) => [u.id, u]));

/** The entry with this id; undefined for an id the table does not know. */
export const unlockOf = (id: string): Unlock | undefined => BY_ID.get(id);

/** XP an entry needs; 0 for the free rings, Infinity for an unknown id. */
export function unlockXp(id: string): number {
    if (id === 'ring:auto' || id === 'ring:none') return 0;
    return BY_ID.get(id)?.xp ?? Infinity;
}

/**
 * Whether a group with `groupXp` may use `id`. `free` holds ids open whatever the XP: the
 * group's own planet theme (and the theme its world was saved with).
 */
export function isUnlocked(id: string, groupXp: number, free?: ReadonlySet<string>): boolean {
    if (free?.has(id)) return true;
    return Math.max(0, groupXp) >= unlockXp(id);
}

/** XP still missing for `id` (0 when open). */
export function missingXp(id: string, groupXp: number, free?: ReadonlySet<string>): number {
    if (isUnlocked(id, groupXp, free)) return 0;
    const need = unlockXp(id);
    return Number.isFinite(need) ? need - Math.max(0, groupXp) : Infinity;
}

/** The next `n` entries to open, cheapest first ("soon" entries left out). */
export function nextUnlocks(groupXp: number, n: number, free?: ReadonlySet<string>): Unlock[] {
    return UNLOCKS.filter((u) => u.kind !== 'soon' && !isUnlocked(u.id, groupXp, free)).slice(0, Math.max(0, n));
}

/** "Mở khoá toàn hành tinh: done/total" ("soon" entries are not counted). */
export function unlockProgress(groupXp: number, free?: ReadonlySet<string>): { done: number; total: number } {
    const all = UNLOCKS.filter((u) => u.kind !== 'soon');
    return { done: all.filter((u) => isUnlocked(u.id, groupXp, free)).length, total: all.length };
}

/** XP that opens the whole planet. */
export const FULL_XP = Math.max(...UNLOCKS.filter((u) => u.kind !== 'soon').map((u) => u.xp));

/** Space-planet slots open for this XP (0..MAX_SPACE_PLANETS). */
export function openSlots(groupXp: number): number {
    return SLOT_XP.filter((xp) => groupXp >= xp).length;
}

/** The theme ids a group gets without XP. */
export function freeThemes(...themeIds: (string | null | undefined)[]): Set<string> {
    return new Set(themeIds.filter((t): t is string => Boolean(t)).map((t) => `theme:${t}`));
}
