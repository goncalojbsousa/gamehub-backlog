/**
 * S1 · What a group planet gets when it levels up (design N7, Doc 10 §5).
 *
 * Fixed in code, the same for every group: no chance, nothing to buy or sell,
 * no ads, no physical prizes. Pure, so pages and tests share it.
 */

import { GROUP_THEMES } from '@/src/lib/planet/themes';
import type { PlanetSign } from '@/src/lib/planet/coords';

/** One decoration per level from level 2, in this order, then round again (the "sparkling" set). */
export const DECORATIONS = ['banyan', 'stilt_house', 'moon', 'lantern', 'rainbow', 'wind_chime', 'fountain', 'bridge', 'flower_garden'] as const;
export type Decoration = (typeof DECORATIONS)[number];

export const DECORATION_ICON: Record<Decoration, string> = {
    banyan: '🌳',
    stilt_house: '🏡',
    moon: '🌙',
    lantern: '🏮',
    rainbow: '🌈',
    wind_chime: '🎐',
    fountain: '⛲',
    bridge: '🌉',
    flower_garden: '🌷',
};

export interface PlacedDecoration {
    id: Decoration;
    level: number;
    /** Second time round and later. */
    sparkling: boolean;
}

/** The decoration a level brings; null for level 1. */
export function decorationFor(level: number): PlacedDecoration | null {
    if (level < 2) return null;
    const i = level - 2;
    return { id: DECORATIONS[i % DECORATIONS.length], level, sparkling: i >= DECORATIONS.length };
}

/** Every decoration a planet at `level` has, oldest first. */
export function decorationsUpTo(level: number): PlacedDecoration[] {
    const out: PlacedDecoration[] = [];
    for (let l = 2; l <= level; l++) out.push(decorationFor(l)!);
    return out;
}

/** Themes opened per level after the first. */
export const THEMES_PER_LEVEL = 2;

/**
 * Themes a group may pick (N11): its place's zodiac, element and season, the one
 * it shows now, then two more of the 22 group themes per level, in a fixed order.
 */
export function unlockedThemes(level: number, sign: PlanetSign | null, current: string): string[] {
    const out = new Set<string>();
    if (sign) for (const id of [sign.zodiac, sign.element, sign.season]) out.add(id);
    out.add(current);
    let extra = Math.max(0, level - 1) * THEMES_PER_LEVEL;
    for (const t of GROUP_THEMES) {
        if (extra <= 0) break;
        if (out.has(t.id)) continue;
        out.add(t.id);
        extra--;
    }
    return GROUP_THEMES.filter((t) => out.has(t.id)).map((t) => t.id);
}

export const isGroupTheme = (id: string) => GROUP_THEMES.some((t) => t.id === id);
