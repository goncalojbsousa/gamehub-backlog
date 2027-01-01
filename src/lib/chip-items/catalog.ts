/**
 * Vật phẩm của Chip: the static catalogue (docs/nghiep-vu/44-he-vat-pham-chip.md).
 *
 * Pure data, no React, no database: safe on the server, in tests and in the browser.
 * Every item is cosmetic only. None changes a score, XP, time or anything in a game.
 * Every item comes from effort the player can see coming: a level, a stage, a streak,
 * records, a game played, a season (with a way to get it later). There is no box,
 * no draw, no drop rate, no price, no trade and no rarity tier (docs/quy-tac/02 A2, A3, A5).
 *
 * The words (name, short description) live in src/app/[lang]/chip/garage/copy.ts, keyed by id,
 * in 12 languages. The pictures are drawn by tools/brand/chip-items/make.cjs into
 * public/brand/chip-items/<id>.svg (the layer) and <id>-icon.svg (the grid tile).
 */

import { POINT_ITEMS } from '../plus-points/points';

/** What the item is for. */
export type ItemKind = 'vehicle' | 'shipPart' | 'accessory' | 'paint' | 'decal' | 'display' | 'pal';

/**
 * Where an equipped item goes. One item per slot. `shipPart` items are never equipped by
 * hand: every part the ship has earned is fitted, as on a real ship (no slot). Display items
 * have no slot either: every one earned stands on the Garage shelf.
 */
export type Slot = 'vehicle' | 'head' | 'face' | 'neck' | 'back' | 'paint' | 'decal';

/** Order a layer is drawn in, back to front. Same idea as DiceBear's components or Open Peeps' parts. */
export const LAYER_ORDER = ['back', 'base', 'strap', 'neck', 'face', 'head'] as const;
export type Layer = (typeof LAYER_ORDER)[number];

/**
 * How an item is earned. Every condition is a number the player already has on the
 * server (XP, level, Hành trình stages, streak, games, records, season days) or a count
 * of rounds of one game. Nothing is random and nothing is bought.
 */
export type Unlock =
    | { kind: 'start' }
    | { kind: 'level'; level: number }
    | { kind: 'stagePercent'; stage: 1; percent: 25 | 50 | 75 }
    | { kind: 'stageDone'; stage: number }
    | { kind: 'streak'; days: number }
    | { kind: 'games'; count: number }
    | { kind: 'bests'; count: number }
    /** Things done for Chip ("Chip nhờ", src/lib/chip/asks.ts): challenge days and Journey marks. */
    | { kind: 'asks'; count: number }
    | { kind: 'gameRounds'; game: string; rounds: number }
    /**
     * Bought with effort points (docs/nghiep-vu/163): the points come from milestones, and the
     * swap is stored only when the redemption table exists. Until then nothing counts as redeemed.
     */
    | { kind: 'points'; points: number }
    /**
     * A later stage of a pal (docs/nghiep-vu/161 item 9 and 10): needs the first stage (`from`, bought with
     * points) and this many different games (`games`) or personal bests (`bests`).
     */
    | { kind: 'grows'; from: string; measure: 'games' | 'bests'; count: number }
    /**
     * A season: done by taking part in it (days or chapters, the event's own numbers).
     * `later` is a second, always-open way for anyone who missed it: no item is ever
     * lost for not coming on a given day.
     */
    | { kind: 'season'; season: SeasonId; need: number; until: string; later: Exclude<Unlock, { kind: 'season' }> };

/** Seasons with an item. The numbers come from badgeStats() (src/lib/player/server.ts). */
export type SeasonId = 'loveSeasonChapters' | 'tet2027Days';

/** Science behind a ship part, for the item card (checked against NASA pages, see doc 44 §3). */
export interface ShipPartScience {
    /** Hành trình stage the part is fitted at (1..10). */
    stage: number;
}

export interface ItemDef {
    id: string;
    kind: ItemKind;
    /** Equipment slot; absent for ship parts (always fitted once earned). */
    slot?: Slot;
    /** Chip's accessories: the layer they are drawn on. */
    layer?: Layer;
    /** Also drawn in front of Chip's body on the `strap` layer (a backpack's straps). */
    strap?: boolean;
    /** Which vehicles a paint or decal fits. */
    fits?: Array<'ship' | 'car' | 'plow'>;
    unlock: Unlock;
    /** Ship parts: the stage they belong to. */
    stage?: number;
    /** Paint swatch: hull, trim (hex). */
    colors?: [string, string];
    /** The picture is another session's drawing (PR #187: 9KShip, 9KCar, Xe ủi tuyết), copied unchanged. */
    artPending?: boolean;
    /** Owned by everyone from the start and worn by default (Chip's own blue scarf). */
    signature?: boolean;
}

export const SNOW_PLOW_GAME = 'g9k-xe-ui-tuyet';

/**
 * The catalogue. Order is the order on the page (within a tab): what most players get
 * first comes first, so the first screen is never a wall of locks.
 */
export const ITEMS: readonly ItemDef[] = [
    // ── Vehicles (pictures from PR #187) ───────────────────────────────────────────────
    { id: '9kship', kind: 'vehicle', slot: 'vehicle', unlock: { kind: 'start' }, artPending: true, signature: true },
    { id: '9kcar', kind: 'vehicle', slot: 'vehicle', unlock: { kind: 'stageDone', stage: 2 }, artPending: true },
    { id: 'plow', kind: 'vehicle', slot: 'vehicle', unlock: { kind: 'gameRounds', game: SNOW_PLOW_GAME, rounds: 3 }, artPending: true },

    // ── 9KShip parts: stage 1 builds the ship (25/50/75/100%), each later stage fits one ──
    { id: 'part-frame', kind: 'shipPart', stage: 1, unlock: { kind: 'stagePercent', stage: 1, percent: 25 } },
    { id: 'part-hull', kind: 'shipPart', stage: 1, unlock: { kind: 'stagePercent', stage: 1, percent: 50 } },
    { id: 'part-engines', kind: 'shipPart', stage: 1, unlock: { kind: 'stagePercent', stage: 1, percent: 75 } },
    { id: 'part-nose', kind: 'shipPart', stage: 1, unlock: { kind: 'stageDone', stage: 1 } },
    { id: 'part-legs', kind: 'shipPart', stage: 2, unlock: { kind: 'stageDone', stage: 2 } },
    { id: 'part-chute', kind: 'shipPart', stage: 3, unlock: { kind: 'stageDone', stage: 3 } },
    { id: 'part-heat-shield', kind: 'shipPart', stage: 4, unlock: { kind: 'stageDone', stage: 4 } },
    { id: 'part-sunshade', kind: 'shipPart', stage: 5, unlock: { kind: 'stageDone', stage: 5 } },
    { id: 'part-solar', kind: 'shipPart', stage: 6, unlock: { kind: 'stageDone', stage: 6 } },
    { id: 'part-dish', kind: 'shipPart', stage: 7, unlock: { kind: 'stageDone', stage: 7 } },
    { id: 'part-lamp', kind: 'shipPart', stage: 8, unlock: { kind: 'stageDone', stage: 8 } },
    { id: 'part-foil', kind: 'shipPart', stage: 9, unlock: { kind: 'stageDone', stage: 9 } },
    { id: 'part-filter', kind: 'shipPart', stage: 10, unlock: { kind: 'stageDone', stage: 10 } },

    // ── Chip's accessories ────────────────────────────────────────────────────────────
    { id: 'scarf-blue', kind: 'accessory', slot: 'neck', layer: 'neck', unlock: { kind: 'start' }, signature: true },
    { id: 'hat-builder', kind: 'accessory', slot: 'head', layer: 'head', unlock: { kind: 'stagePercent', stage: 1, percent: 25 } },
    { id: 'goggles', kind: 'accessory', slot: 'face', layer: 'face', unlock: { kind: 'level', level: 3 } },
    { id: 'backpack', kind: 'accessory', slot: 'back', layer: 'back', strap: true, unlock: { kind: 'games', count: 10 } },
    { id: 'beanie', kind: 'accessory', slot: 'head', layer: 'head', unlock: { kind: 'streak', days: 7 } },
    { id: 'helmet', kind: 'accessory', slot: 'head', layer: 'head', unlock: { kind: 'stageDone', stage: 1 } },
    { id: 'headband', kind: 'accessory', slot: 'head', layer: 'head', unlock: { kind: 'bests', count: 5 } },
    {
        id: 'scarf-winter',
        kind: 'accessory',
        slot: 'neck',
        layer: 'neck',
        // "Mùa Giáng Sinh" 18–31/12/2026: one chapter. Missed it? Level 4 gets it too, any time.
        unlock: { kind: 'season', season: 'loveSeasonChapters', need: 1, until: '2026-12-31', later: { kind: 'level', level: 4 } },
    },
    // The 9KShip starter kit (doc 75 §8): the same three items for everyone, by the same three asks.
    { id: 'scarf-voyage', kind: 'accessory', slot: 'neck', layer: 'neck', unlock: { kind: 'asks', count: 3 } },
    { id: 'sunglasses', kind: 'accessory', slot: 'face', layer: 'face', unlock: { kind: 'stageDone', stage: 10 } },
    { id: 'parka', kind: 'accessory', slot: 'neck', layer: 'neck', unlock: { kind: 'stageDone', stage: 9 } },
    // Effort items (points): the neckerchief and the satchel.
    { id: 'bandana-helper', kind: 'accessory', slot: 'neck', layer: 'neck', unlock: { kind: 'points', points: POINT_ITEMS['bandana-helper'] } },
    { id: 'bag-ledger', kind: 'accessory', slot: 'back', layer: 'back', unlock: { kind: 'points', points: POINT_ITEMS['bag-ledger'] } },

    // ── Paints (ship, car and plow) ───────────────────────────────────────────────────
    { id: 'paint-classic', kind: 'paint', slot: 'paint', fits: ['ship', 'car', 'plow'], colors: ['#FFF7ED', '#F97316'], unlock: { kind: 'start' }, signature: true },
    { id: 'paint-sunset', kind: 'paint', slot: 'paint', fits: ['ship', 'car', 'plow'], colors: ['#F97316', '#FBBF24'], unlock: { kind: 'level', level: 2 } },
    { id: 'paint-night', kind: 'paint', slot: 'paint', fits: ['ship', 'car', 'plow'], colors: ['#1E1B4B', '#FBBF24'], unlock: { kind: 'streak', days: 3 } },
    { id: 'paint-snow', kind: 'paint', slot: 'paint', fits: ['ship', 'car', 'plow'], colors: ['#E0F2FE', '#0EA5E9'], unlock: { kind: 'gameRounds', game: SNOW_PLOW_GAME, rounds: 10 } },

    // ── Decals ───────────────────────────────────────────────────────────────────────
    { id: 'decal-star', kind: 'decal', slot: 'decal', fits: ['ship', 'car', 'plow'], unlock: { kind: 'start' }, signature: true },
    { id: 'decal-ship', kind: 'decal', slot: 'decal', fits: ['ship', 'car', 'plow'], unlock: { kind: 'asks', count: 3 } },
    { id: 'decal-earth', kind: 'decal', slot: 'decal', fits: ['ship', 'car', 'plow'], unlock: { kind: 'stageDone', stage: 1 } },
    { id: 'decal-boot', kind: 'decal', slot: 'decal', fits: ['ship', 'car', 'plow'], unlock: { kind: 'stageDone', stage: 2 } },
    { id: 'decal-rings', kind: 'decal', slot: 'decal', fits: ['ship', 'car', 'plow'], unlock: { kind: 'stageDone', stage: 7 } },
    {
        id: 'decal-blossom',
        kind: 'decal',
        slot: 'decal',
        fits: ['ship', 'car', 'plow'],
        // Tết 2027: ten challenge days in the event. Missed it? A 14-day streak gets it too.
        unlock: { kind: 'season', season: 'tet2027Days', need: 10, until: '2027-02-20', later: { kind: 'streak', days: 14 } },
    },

    // ── Bạn đồng hành: a pal with three stages. Stage 1 is bought with points; stages 2 and 3 grow with play ──
    { id: 'pal-squirrel', kind: 'pal', stage: 1, unlock: { kind: 'points', points: POINT_ITEMS['pal-squirrel'] } },
    { id: 'pal-sparrow', kind: 'pal', stage: 1, unlock: { kind: 'points', points: POINT_ITEMS['pal-sparrow'] } },
    { id: 'pal-squirrel-s2', kind: 'pal', stage: 2, unlock: { kind: 'grows', from: 'pal-squirrel', measure: 'games', count: 40 } },
    { id: 'pal-squirrel-s3', kind: 'pal', stage: 3, unlock: { kind: 'grows', from: 'pal-squirrel', measure: 'games', count: 60 } },
    { id: 'pal-sparrow-s2', kind: 'pal', stage: 2, unlock: { kind: 'grows', from: 'pal-sparrow', measure: 'bests', count: 25 } },
    { id: 'pal-sparrow-s3', kind: 'pal', stage: 3, unlock: { kind: 'grows', from: 'pal-sparrow', measure: 'bests', count: 50 } },

    // ── Display shelf (Garage wall) ───────────────────────────────────────────────────
    { id: 'shelf-globe', kind: 'display', unlock: { kind: 'level', level: 2 } },
    { id: 'shelf-logbook', kind: 'display', unlock: { kind: 'asks', count: 3 } },
    { id: 'shelf-trophy', kind: 'display', unlock: { kind: 'bests', count: 20 } },
    { id: 'shelf-moon-rock', kind: 'display', unlock: { kind: 'stageDone', stage: 2 } },
    { id: 'home-piggy-bank', kind: 'display', unlock: { kind: 'points', points: POINT_ITEMS['home-piggy-bank'] } },
    { id: 'home-exercise-mat', kind: 'display', unlock: { kind: 'points', points: POINT_ITEMS['home-exercise-mat'] } },
    { id: 'group-flag', kind: 'display', unlock: { kind: 'points', points: POINT_ITEMS['group-flag'] } },
];

export const ITEM_BY_ID: ReadonlyMap<string, ItemDef> = new Map(ITEMS.map((i) => [i.id, i]));

/** Tabs of the Garage, in order. */
export const TABS = ['chip', 'ship', 'vehicles', 'pals', 'shelf'] as const;
export type Tab = (typeof TABS)[number];

export function tabOf(item: ItemDef): Tab {
    if (item.kind === 'accessory') return 'chip';
    if (item.kind === 'shipPart' || item.kind === 'paint' || item.kind === 'decal') return 'ship';
    if (item.kind === 'vehicle') return 'vehicles';
    if (item.kind === 'pal') return 'pals';
    return 'shelf';
}

/** The slots a player can choose for; ship parts are always fitted. */
export const SLOTS: readonly Slot[] = ['vehicle', 'head', 'face', 'neck', 'back', 'paint', 'decal'];
