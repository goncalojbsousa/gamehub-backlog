/**
 * The menus of the group's planet (group page and its 3D view): every menu of the 3D Pocket World
 * terrarium (xuankhanh1612/3DPocketWorldTerrarium @ 03659cc), in the order of its dock, each
 * with the entry whose padlock it shows (src/lib/planet/unlocks.ts). Pure, no React, no three.js.
 *
 * The source's theme browser becomes the ten journey stages in their fixed order
 * (docs/nghiep-vu/23-hanh-trinh-he-mat-troi.md mục 4a) and its X·Y·Z panel the real coordinates
 * of the Solar System (mục 9a): nothing is chosen freely, bought or random.
 */

import type { TranslationKey } from '@/src/constants/i18n/vi';
import { STAGES } from '@/src/lib/journey/stages';

export type MenuId = 'tools' | 'view' | 'world' | 'stages' | 'space' | 'coop' | 'road';

export const MENUS: readonly { id: MenuId; icon: string; label: TranslationKey; lock?: string }[] = [
    { id: 'tools', icon: '🛠️', label: 'workshop.menu.tools', lock: 'menu:tools' }, // the tool dock
    { id: 'view', icon: '🎥', label: 'workshop.tab.view', lock: 'menu:views' }, // cameras, time, WorldNavigationDock
    { id: 'world', icon: '🏡', label: 'workshop.tab.world', lock: 'menu:rename' }, // "Filters & World Controls"
    { id: 'stages', icon: '🪐', label: 'pmenu.stages' }, // ThemeBrowserModal → the ten stages
    { id: 'space', icon: '📐', label: 'pmenu.space' }, // SpaceCoordinatePanel → real X·Y·Z
    { id: 'coop', icon: '🚜', label: 'pmenu.coop', lock: 'soon:multiplayer' }, // MultiplayerPlowPanel
    { id: 'road', icon: '🔓', label: 'workshop.tab.road' }, // Game9K: the whole unlock road
];

/** What the stage list needs of a ship (the journey API's answer fits). */
export interface StageShip {
    /** 1..10, or null once the season is complete. */
    current: number | null;
    waiting: boolean;
    stamps: readonly { stage: number }[];
}

export type StageState = 'home' | 'done' | 'current' | 'waiting' | 'locked';

/** Stage `n` for a ship: the Earth is home from day one; a stage opens only after the one before. */
export function stageStateOf(n: number, ship: StageShip | null): StageState {
    if (ship?.stamps.some((s) => s.stage === n)) return 'done';
    if (n === 1) return 'home';
    if (ship && ship.current === n) return ship.waiting ? 'waiting' : 'current';
    return 'locked';
}

/** Stages the ship has (the Earth, then every completed one). */
export function stagesOwned(ship: StageShip | null): number {
    return STAGES.filter((s) => {
        const st = stageStateOf(s.n, ship);
        return st === 'home' || st === 'done';
    }).length;
}
