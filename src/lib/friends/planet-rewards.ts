/**
 * S1 · What a group planet gets when it levels up (design N7, Doc 10 §5).
 *
 * Fixed in code, the same for every group: no chance, nothing to buy or sell,
 * no ads, no physical prizes. Pure, so pages and tests share it.
 * J4 removed the theme unlocks: every group's planet is the Earth (docs/nghiep-vu/23 mục 4a).
 */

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
