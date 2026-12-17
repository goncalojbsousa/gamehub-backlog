/**
 * H2 · Trái Đất và xưởng: what a group must reach before using each part of its Earth
 * (docs/nghiep-vu/23-hanh-trinh-he-mat-troi.md, mục 4a, 7, 13; xưởng: tài liệu 22).
 *
 * Every menu, tool, camera view, time and action of the terrarium is shown from day one with a
 * padlock. One rule for every group: an entry opens once the group reaches its share (`pct`) of
 * the stage 1 target (1 500 XP a person × members counted 2..6). Nothing is bought, nothing is
 * random, and nothing ever locks again:
 *  - the highest share a group ever reached is kept (`peak`), so a new member raising the target
 *    never closes what was open;
 *  - the old rule (absolute group XP, before H1) still opens an entry when it is kinder;
 *  - a group that completed stage 1 has everything.
 *
 * Themes, rings, space-planet slots and the X·Y·Z menu are gone (tài liệu 23 mục 4a): the group's
 * planet is always the Earth. Pure and without three.js: the page, the API and the tests share it.
 */

import { countedMembers, stageOf } from '@/src/lib/journey/stages';

export type UnlockKind = 'menu' | 'tool' | 'view' | 'time' | 'action' | 'soon';

export interface Unlock {
    /** `<kind>:<key>`, e.g. "tool:tree", "time:night". */
    id: string;
    kind: UnlockKind;
    key: string;
    /** Share of the stage 1 target that opens it, 1..100. */
    pct: number;
    /** Group XP that opened it before H1: still opens it when that is kinder. */
    legacyXp: number;
}

export const TOOL_IDS = [
    'tree', 'house', 'windmill', 'lighthouse', 'mountain', 'lake', 'flower', 'cloud', 'villager', 'sheep', 'raise', 'lower', 'remove',
    'sailboat', 'dock', 'duck', 'campfire', 'balloon', 'watchtower', 'beehive', 'lantern', 'rainbow', 'snowcloud', 'shootingstar',
] as const;
export type WorkshopToolId = (typeof TOOL_IDS)[number];

/**
 * The Earth's five systems (tài liệu 23 mục 7), each with the tools of the terrarium it uses.
 * Land and sea heat unevenly (wind), mountains make rain (water), the eraser makes room (people).
 */
export const EARTH_SYSTEMS = [
    { id: 'wind', icon: '🌬️', tools: ['raise', 'lower', 'windmill', 'sailboat', 'balloon'] },
    { id: 'water', icon: '💧', tools: ['cloud', 'mountain', 'snowcloud', 'lake', 'rainbow'] },
    { id: 'life', icon: '🌱', tools: ['tree', 'flower', 'sheep', 'beehive', 'duck'] },
    { id: 'daynight', icon: '🌗', tools: ['lighthouse', 'shootingstar'] },
    { id: 'people', icon: '🏡', tools: ['remove', 'villager', 'house', 'campfire', 'lantern', 'dock', 'watchtower'] },
] as const satisfies readonly { id: string; icon: string; tools: readonly WorkshopToolId[] }[];
export type EarthSystemId = (typeof EARTH_SYSTEMS)[number]['id'];

export const VIEW_IDS = ['orb', 'surface', 'orbit', 'village'] as const;
export type WorkshopViewId = (typeof VIEW_IDS)[number];
/** "auto" is the real Vietnam time (the Sun and the Moon where they are now). */
export const TIME_MODES = ['auto', 'day', 'twilight', 'night'] as const;
export type WorkshopTimeMode = (typeof TIME_MODES)[number];
export const MENU_IDS = ['tools', 'views', 'nav', 'time', 'rename'] as const;
export type WorkshopMenuId = (typeof MENU_IDS)[number];
export const ACTION_IDS = ['grow', 'tour'] as const;
export type WorkshopActionId = (typeof ACTION_IDS)[number];

/** [id, share of the stage 1 target, old group XP]: easy first, the whole Earth at 100 %. */
const TABLE: [string, number, number][] = [
    ['menu:tools', 2, 100],
    ['tool:tree', 2, 100],
    ['menu:views', 2, 100],
    ['view:orb', 2, 100],
    ['tool:flower', 4, 150],
    ['tool:raise', 6, 200],
    ['tool:lower', 6, 200],
    ['menu:nav', 7, 200],
    ['tool:remove', 8, 300],
    ['menu:time', 9, 250],
    ['time:auto', 9, 250],
    ['time:day', 11, 300],
    ['tool:sheep', 13, 400],
    ['time:twilight', 15, 450],
    ['tool:villager', 17, 500],
    ['menu:rename', 19, 600],
    ['tool:house', 21, 700],
    ['time:night', 23, 700],
    ['tool:cloud', 26, 900],
    ['view:surface', 28, 900],
    ['tool:beehive', 31, 1100],
    ['action:grow', 34, 1200],
    ['tool:campfire', 36, 1300],
    ['view:orbit', 39, 1500],
    ['tool:duck', 41, 1600],
    ['action:tour', 44, 1800],
    ['tool:lantern', 47, 1900],
    ['view:village', 50, 2200],
    ['tool:windmill', 53, 2300],
    ['tool:mountain', 57, 2700],
    ['tool:dock', 61, 3200],
    ['tool:sailboat', 65, 3700],
    ['tool:watchtower', 69, 4300],
    ['tool:balloon', 73, 5000],
    ['tool:snowcloud', 78, 5800],
    ['tool:lake', 83, 6500],
    ['tool:lighthouse', 88, 7500],
    ['tool:rainbow', 94, 9000],
    ['tool:shootingstar', 100, 11000],
];

/**
 * S11 · Xe ủi tuyết chơi cùng nhóm (id "soon:multiplayer"): a game room, not part of the Earth,
 * so it keeps its group XP rule and is not counted in the progress.
 */
export const SOON_XP = 30000;
export const COOP_XP = SOON_XP;
export const COOP_PATH = '/play/g9k-xe-ui-tuyet?room=new';

export const UNLOCKS: readonly Unlock[] = [
    ...TABLE.map(([id, pct, legacyXp]) => {
        const [kind, key] = id.split(':') as [UnlockKind, string];
        return { id, kind, key, pct, legacyXp };
    }),
    { id: 'soon:multiplayer', kind: 'soon', key: 'multiplayer', pct: Infinity, legacyXp: SOON_XP },
];
const BY_ID = new Map(UNLOCKS.map((u) => [u.id, u]));

/** The entry with this id; undefined for an id the table does not know (old themes, rings, slots). */
export const unlockOf = (id: string): Unlock | undefined => BY_ID.get(id);

/** Where a group stands on stage 1, read on the server. */
export interface EarthProgress {
    /** Group XP ("FriendGroup"."planetXp"); stage 1 starts at 0, so all of it counts. */
    xp: number;
    /** Live stage 1 target: 1 500 × members counted 2..6. */
    target: number;
    /** Highest share ever reached (0..100), stored with the world. */
    peak: number;
    /** Stage 1 completed ("JourneyStage" row). */
    done: boolean;
}

export const STAGE1_PER_PERSON = stageOf(1).perPerson;
export const stage1Target = (members: number) => STAGE1_PER_PERSON * countedMembers('GROUP', members);

/** Share of stage 1 reached now (0..100, floored), not counting the peak. */
export function liveShare(xp: number, target: number): number {
    if (target <= 0) return 0;
    return Math.max(0, Math.min(100, Math.floor((Math.max(0, xp) * 100) / target)));
}

/** Share that opens entries: the best of now, the peak, and 100 once stage 1 is done. */
export function share(p: EarthProgress): number {
    if (p.done) return 100;
    return Math.max(liveShare(p.xp, p.target), Math.max(0, Math.min(100, Math.floor(p.peak))));
}

export function isUnlocked(id: string, p: EarthProgress): boolean {
    const u = BY_ID.get(id);
    if (!u) return false;
    if (u.kind === 'soon') return p.xp >= u.legacyXp;
    return share(p) >= u.pct || Math.max(0, p.xp) >= u.legacyXp;
}

/** Group XP at which `id` opens by today's target (the kinder of the two rules). Infinity if unknown. */
export function needXp(id: string, p: Pick<EarthProgress, 'target'>): number {
    const u = BY_ID.get(id);
    if (!u) return Infinity;
    if (u.kind === 'soon') return u.legacyXp;
    return Math.min(Math.ceil((u.pct * p.target) / 100), u.legacyXp);
}

/** XP still missing for `id` (0 when open). */
export function missingXp(id: string, p: EarthProgress): number {
    if (isUnlocked(id, p)) return 0;
    const need = needXp(id, p);
    return Number.isFinite(need) ? Math.max(1, need - Math.max(0, p.xp)) : Infinity;
}

/** The next `n` entries to open, cheapest first ("soon" left out). */
export function nextUnlocks(p: EarthProgress, n: number): Unlock[] {
    return UNLOCKS.filter((u) => u.kind !== 'soon' && !isUnlocked(u.id, p)).slice(0, Math.max(0, n));
}

/** "Mở khoá Trái Đất: done/total" ("soon" not counted). */
export function unlockProgress(p: EarthProgress): { done: number; total: number } {
    const all = UNLOCKS.filter((u) => u.kind !== 'soon');
    return { done: all.filter((u) => isUnlocked(u.id, p)).length, total: all.length };
}

/** Tools of a system that are open, and how many it has. */
export function systemProgress(system: EarthSystemId, p: EarthProgress): { done: number; total: number } {
    const s = EARTH_SYSTEMS.find((x) => x.id === system);
    if (!s) return { done: 0, total: 0 };
    return { done: s.tools.filter((t) => isUnlocked(`tool:${t}`, p)).length, total: s.tools.length };
}

/** The system a tool belongs to. */
export function systemOf(tool: WorkshopToolId): EarthSystemId {
    return EARTH_SYSTEMS.find((s) => (s.tools as readonly string[]).includes(tool))!.id;
}
