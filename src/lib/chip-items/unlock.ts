/**
 * Vật phẩm của Chip: who has what (docs/nghiep-vu/44-he-vat-pham-chip.md §4).
 *
 * Ownership is never stored. Like the data badges (src/lib/player/badges.ts) it is worked out
 * again from the player's numbers on every read, so a device cannot grant itself an item and a
 * merge or a recount can never leave an item the numbers do not support. The only thing kept
 * is the player's choice of what to wear (the loadout), and every read of a loadout passes
 * through `cleanLoadout`, which drops anything not owned.
 *
 * Pure functions: the Garage page, the share picture and any server route use the same ones.
 */

import { ITEMS, ITEM_BY_ID, SLOTS, type ItemDef, type Slot, type Unlock } from './catalog';

/** The numbers an unlock is judged on. All of them exist already (no new table). */
export interface ItemFacts {
    /** Level 1..9 ("Con đường Gieo Sáng"), from totalXp. */
    level: number;
    /** Hành trình stages completed, 0..10 (own ship, or the family group's ship). */
    stagesDone: number;
    /** Percent of the current stage (0..99), meaningful while on stage `stagesDone + 1`. */
    stagePercent: number;
    /** Longest streak ever, in days. */
    longestStreak: number;
    /** Different games played. */
    gamesPlayed: number;
    /** Personal bests beaten. */
    personalBests: number;
    /** Things done for Chip: challenge days + Journey marks (src/lib/chip/asks.ts). */
    asksDone: number;
    /** Rounds finished, per game id (only the games an item asks for). */
    gameRounds: Readonly<Record<string, number>>;
    /** Season numbers sent by the server once a season has started (absent before). */
    seasons: Readonly<Partial<Record<string, number>>>;
    /** Today, YYYY-MM-DD in Vietnam: decides whether a season's "later" way is shown. */
    today: string;
    /** Point items swapped for effort points (docs/nghiep-vu/163), from the server's ItemRedemption rows. */
    redeemed?: ReadonlySet<string>;
}

export const EMPTY_FACTS: ItemFacts = {
    level: 1,
    stagesDone: 0,
    stagePercent: 0,
    longestStreak: 0,
    gamesPlayed: 0,
    personalBests: 0,
    asksDone: 0,
    gameRounds: {},
    seasons: {},
    today: '1970-01-01',
};

/** How far a condition is: `have` of `need`, in the condition's own unit. */
export interface UnlockProgress {
    have: number;
    need: number;
    done: boolean;
}

/** Progress of one plain condition. The 9KShip station (src/lib/chip/station.ts) uses it too. */
export function unlockProgress(u: Exclude<Unlock, { kind: 'season' }>, f: ItemFacts): UnlockProgress {
    const p = (have: number, need: number): UnlockProgress => ({ have: Math.max(0, Math.min(have, need)), need, done: have >= need });
    switch (u.kind) {
        case 'start':
            return p(1, 1);
        case 'level':
            return p(f.level, u.level);
        case 'stagePercent':
            // Stage 1 at X%: done once the stage is complete, or while on it at X% or more.
            return p(f.stagesDone >= u.stage ? 100 : f.stagesDone === u.stage - 1 ? f.stagePercent : 0, u.percent);
        case 'stageDone':
            return p(f.stagesDone, u.stage);
        case 'streak':
            return p(f.longestStreak, u.days);
        case 'games':
            return p(f.gamesPlayed, u.count);
        case 'bests':
            return p(f.personalBests, u.count);
        case 'asks':
            return p(f.asksDone, u.count);
        case 'gameRounds':
            return p(f.gameRounds[u.game] ?? 0, u.rounds);
        case 'points':
            return p(0, u.points);
        case 'grows': {
            // A later stage of a pal: needs the first stage, bought with points, and this many games or bests.
            const have = u.measure === 'games' ? f.gamesPlayed : f.personalBests;
            return f.redeemed?.has(u.from) ? p(have, u.count) : p(0, u.count);
        }
    }
}

/**
 * Progress of an item's condition. A season item is done by the season OR by its "later" way,
 * whichever comes first; the page shows the season while it runs and the later way after.
 */
export function progressOf(item: ItemDef, f: ItemFacts): UnlockProgress {
    const u = item.unlock;
    if (u.kind === 'points') {
        const done = f.redeemed?.has(item.id) ?? false;
        return { have: done ? u.points : 0, need: u.points, done };
    }
    if (u.kind !== 'season') return unlockProgress(u, f);
    const later = unlockProgress(u.later, f);
    const inSeason = f.seasons[u.season] ?? 0;
    if (inSeason >= u.need) return { have: u.need, need: u.need, done: true };
    if (later.done) return later;
    return f.today <= u.until ? { have: Math.max(0, inSeason), need: u.need, done: false } : later;
}

export function isOwned(item: ItemDef, f: ItemFacts): boolean {
    return progressOf(item, f).done;
}

export function ownedIds(f: ItemFacts): Set<string> {
    return new Set(ITEMS.filter((i) => isOwned(i, f)).map((i) => i.id));
}

/** Which way of earning the page should describe: the season's own, or the always-open one. */
export function activeUnlock(item: ItemDef, f: ItemFacts): Exclude<Unlock, { kind: 'season' }> | Extract<Unlock, { kind: 'season' }> {
    const u = item.unlock;
    if (u.kind !== 'season') return u;
    return f.today <= u.until ? u : u.later;
}

// ── Loadout: what is worn ──────────────────────────────────────────────────────────────

/** Item id per slot, or null for "nothing" (head, face and back may be empty). */
export type Loadout = Record<Slot, string | null>;

/** Chip as drawn: the ship, the blue scarf, the classic paint and the star. */
export const DEFAULT_LOADOUT: Loadout = {
    vehicle: '9kship',
    head: null,
    face: null,
    neck: 'scarf-blue',
    back: null,
    paint: 'paint-classic',
    decal: 'decal-star',
};

/** Slots that always hold something: a vehicle, a paint, a decal, and a scarf (Chip's signature). */
const REQUIRED: ReadonlySet<Slot> = new Set<Slot>(['vehicle', 'neck', 'paint', 'decal']);

/**
 * A loadout read back from the device, a sync event or a request, made safe: unknown ids,
 * items in the wrong slot and items the numbers do not support are dropped (the slot falls
 * back to the default). Nothing is invented. Use on every read, on the server too.
 */
export function cleanLoadout(raw: unknown, owned: ReadonlySet<string>): Loadout {
    const o = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
    const out = { ...DEFAULT_LOADOUT };
    for (const slot of SLOTS) {
        const v = o[slot];
        if (v === null && !REQUIRED.has(slot)) {
            out[slot] = null;
            continue;
        }
        if (typeof v !== 'string') continue;
        const item = ITEM_BY_ID.get(v);
        if (item && item.slot === slot && owned.has(v)) out[slot] = v;
    }
    return out;
}

/** Put an owned item on (or take it off when it is already on). Returns the same object if nothing changes. */
export function toggleItem(loadout: Loadout, id: string, owned: ReadonlySet<string>): Loadout {
    const item = ITEM_BY_ID.get(id);
    if (!item?.slot || !owned.has(id)) return loadout;
    const slot = item.slot;
    if (loadout[slot] === id) {
        if (REQUIRED.has(slot)) return loadout;
        return { ...loadout, [slot]: null };
    }
    return { ...loadout, [slot]: id };
}

/** Ship parts fitted on a ship that has these numbers (own or family). */
export function fittedParts(f: ItemFacts): string[] {
    return ITEMS.filter((i) => i.kind === 'shipPart' && isOwned(i, f)).map((i) => i.id);
}

/** Chip as dressed: the files to stack, back to front, in public/brand/chip-items/. */
export function chipLayers(l: Loadout): string[] {
    const out: string[] = [];
    const back = l.back ? ITEM_BY_ID.get(l.back) : undefined;
    if (back) out.push(`${back.id}.svg`);
    out.push('chip-base.svg');
    if (back?.strap) out.push(`${back.id}-strap.svg`);
    for (const slot of ['neck', 'face', 'head'] as const) {
        const id = l[slot];
        // The blue scarf is part of Chip's own drawing.
        if (id && id !== 'scarf-blue') out.push(`${id}.svg`);
    }
    return out;
}

/** Device key of the loadout, per player (IndexedDB `meta`). */
export const loadoutKey = (playerId: string) => `chipLoadout:${playerId}`;

/** Outbox event sent when the loadout changes (props: slot → id); no new table. */
export const LOADOUT_EVENT = 'chip_loadout';

/** The loadout as outbox props: only the slots, only catalogue ids (≤ 1500 chars by construction). */
export function loadoutProps(l: Loadout): Record<string, string | null> {
    return Object.fromEntries(SLOTS.map((s) => [s, l[s]]));
}
