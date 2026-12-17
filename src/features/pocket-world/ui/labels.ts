/*
 * SPDX-License-Identifier: Apache-2.0
 * Game9K port of the 3D Pocket World Terrarium UI (xuankhanh1612/3DPocketWorldTerrarium @ 03659cc,
 * src/App.tsx and src/components/*): labels for the workshop's lockable entries.
 */

import type { TranslationKey } from '@/src/constants/i18n/vi';
import { PLANET_THEMES, planetName } from '@/src/lib/planet/themes';
import { unlockOf, type Unlock, type WorkshopToolId } from '@/src/lib/planet/unlocks';

export type Translate = (key: TranslationKey, params?: Record<string, string | number>) => string;

/** The source's tool icons (lucide) as emoji, so the workshop carries no icon library. */
export const TOOL_ICON: Record<WorkshopToolId, string> = {
    tree: '🌳',
    house: '🏠',
    windmill: '🌬️',
    lighthouse: '🗼',
    watchtower: '🏰',
    campfire: '🔥',
    lantern: '🏮',
    balloon: '🎈',
    sailboat: '⛵',
    dock: '⚓',
    duck: '🦢',
    mountain: '⛰️',
    lake: '🌊',
    flower: '🌸',
    beehive: '🐝',
    cloud: '🌧️',
    snowcloud: '🌨️',
    rainbow: '🌈',
    shootingstar: '🌠',
    villager: '🧑‍🌾',
    sheep: '🐑',
    raise: '⬆️',
    lower: '⬇️',
    remove: '🧽',
};

export const KIND_ICON: Record<Unlock['kind'], string> = {
    menu: '📋',
    tool: '🛠️',
    view: '🎥',
    time: '🕒',
    action: '✨',
    theme: '🎨',
    ring: '💍',
    slot: '🪐',
    soon: '🚜',
};

/** A translation key built from data (all of them exist in every catalogue: see the i18n test). */
export const dyn = (key: string) => key as TranslationKey;

export function unlockLabel(id: string, t: Translate, locale: string): string {
    const u = unlockOf(id);
    const [kind, key] = id.split(':');
    if (kind === 'theme') {
        const theme = PLANET_THEMES.find((p) => p.id === key);
        return theme ? planetName(theme, locale) : key;
    }
    if (kind === 'slot') return t('workshop.slot', { n: key });
    if (kind === 'tool') return t(dyn(`workshop.tool.${key}`));
    if (!u && kind !== 'ring') return id;
    return t(dyn(`workshop.${kind}.${key}`));
}

export function unlockIcon(id: string): string {
    const [kind, key] = id.split(':');
    if (kind === 'tool') return TOOL_ICON[key as WorkshopToolId] ?? '🛠️';
    return KIND_ICON[kind as Unlock['kind']] ?? '🔒';
}
