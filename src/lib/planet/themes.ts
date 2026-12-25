/**
 * The planet themes of the 3D Pocket World (`src/features/pocket-world`), without three.js,
 * so a page can show a group's planet picture and name without loading the 3D engine.
 * Kept in step with `WORLD_THEMES` by tests/player/planet-themes.test.ts.
 */

import type { TranslationKey } from '@/src/constants/translations';
import IMAGE_NAMES from './image-names.json';

export type PlanetCategory = 'seasons' | 'elements' | 'planets' | 'holidays' | 'zodiac';

export interface PlanetTheme {
    id: string;
    category: PlanetCategory;
    /** Vietnamese name from the 3D source, e.g. "Thảo Nguyên (Mặc định)". */
    name: string;
    /** English planet name from the same source, shown in every other language. */
    en: string;
}

export const PLANET_THEMES: readonly PlanetTheme[] = [
    { id: 'meadow', category: 'seasons', name: 'Thảo Nguyên (Mặc định)', en: 'Little Meadow' },
    { id: 'spring', category: 'seasons', name: 'Mùa Xuân · Hoa Đào', en: 'Spring Blossom' },
    { id: 'summer', category: 'seasons', name: 'Mùa Hè · Biển Nắng', en: 'Sunny Tropics' },
    { id: 'autumn', category: 'seasons', name: 'Mùa Thu · Rừng Lá Đỏ', en: 'Amber Autumn' },
    { id: 'winter', category: 'seasons', name: 'Mùa Đông · Băng Tuyết', en: 'Frosty Winter' },
    { id: 'kim', category: 'elements', name: 'Hành Kim · Bạch Kim & Vàng', en: 'Golden Metal' },
    { id: 'thuy', category: 'elements', name: 'Hành Thủy · Đại Dương Lam', en: 'Deep Aqua' },
    { id: 'hoa', category: 'elements', name: 'Hành Hỏa · Dung Nham Rực', en: 'Ember Flame' },
    { id: 'tho', category: 'elements', name: 'Hành Thổ · Hoàng Thổ Ngọc', en: 'Terracotta Earth' },
    { id: 'moc', category: 'elements', name: 'Hành Mộc · Rừng Ngọc Lục', en: 'Verdant Wood' },
    { id: 'mercury', category: 'planets', name: 'Sao Thủy (Mercury)', en: 'Mercury' },
    { id: 'venus', category: 'planets', name: 'Sao Kim (Venus)', en: 'Venus' },
    { id: 'earth', category: 'planets', name: 'Trái Đất (Earth)', en: 'Terra Earth' },
    { id: 'mars', category: 'planets', name: 'Sao Hỏa (Mars)', en: 'Mars' },
    { id: 'jupiter', category: 'planets', name: 'Sao Mộc (Jupiter)', en: 'Jupiter' },
    { id: 'saturn', category: 'planets', name: 'Sao Thổ (Saturn)', en: 'Saturn' },
    { id: 'uranus', category: 'planets', name: 'Sao Thiên Vương (Uranus)', en: 'Uranus' },
    { id: 'neptune', category: 'planets', name: 'Sao Hải Vương (Neptune)', en: 'Neptune' },
    { id: 'noel', category: 'holidays', name: 'Giáng Sinh · Noel', en: 'Noel Snowglobe' },
    { id: 'tet', category: 'holidays', name: 'Tết Nguyên Đán', en: 'Tết Xuân Sang' },
    { id: 'trungthu', category: 'holidays', name: 'Tết Trung Thu', en: 'Đêm Trăng Rằm' },
    { id: 'halloween', category: 'holidays', name: 'Halloween · Đêm Bí Ngô', en: 'Spooky Hollow' },
    { id: 'valentine', category: 'holidays', name: 'Valentine · Đảo Hoa Hồng', en: 'Rose Island' },
    { id: 'ty', category: 'zodiac', name: 'Tý (Chuột) · Ngọc Thủy', en: 'Tinh Tú · Tý' },
    { id: 'suu', category: 'zodiac', name: 'Sửu (Trâu) · Đồng Lúa Chín', en: 'Tinh Tú · Sửu' },
    { id: 'dan', category: 'zodiac', name: 'Dần (Hổ) · Hổ Phách Rừng', en: 'Tinh Tú · Dần' },
    { id: 'mao', category: 'zodiac', name: 'Mão (Mèo) · Ngọc Bích Xuân', en: 'Tinh Tú · Mão' },
    { id: 'thin', category: 'zodiac', name: 'Thìn (Rồng) · Long Châu', en: 'Tinh Tú · Thìn' },
    { id: 'ty_ran', category: 'zodiac', name: 'Tỵ (Rắn) · Huyền Ngọc Lục', en: 'Tinh Tú · Tỵ' },
    { id: 'ngo', category: 'zodiac', name: 'Ngọ (Ngựa) · Thảo Nguyên Nắng', en: 'Tinh Tú · Ngọ' },
    { id: 'mui', category: 'zodiac', name: 'Mùi (Dê) · Cao Nguyên Mây', en: 'Tinh Tú · Mùi' },
    { id: 'than', category: 'zodiac', name: 'Thân (Khỉ) · Rừng Nhiệt Đới', en: 'Tinh Tú · Thân' },
    { id: 'dau', category: 'zodiac', name: 'Dậu (Gà) · Bình Minh Hồng', en: 'Tinh Tú · Dậu' },
    { id: 'tuat', category: 'zodiac', name: 'Tuất (Chó) · Thung Lũng Ấm', en: 'Tinh Tú · Tuất' },
    { id: 'hoi', category: 'zodiac', name: 'Hợi (Heo) · Phú Quý Đào Hoa', en: 'Tinh Tú · Hợi' },
];

/**
 * Themes a group can be given until groups choose their own (design N3/N11): the seasons,
 * the five elements and the twelve zodiac animals. The solar system and the holidays are
 * kept for events.
 */
export const GROUP_THEMES: readonly PlanetTheme[] = PLANET_THEMES.filter(
    (t) => t.category === 'seasons' || t.category === 'elements' || t.category === 'zodiac',
);

/** The same group always gets the same planet: a small FNV-1a hash of its id. */
export function groupPlanetTheme(groupId: string): PlanetTheme {
    let h = 0x811c9dc5;
    for (let i = 0; i < groupId.length; i++) {
        h ^= groupId.charCodeAt(i);
        h = Math.imul(h, 0x01000193) >>> 0;
    }
    return GROUP_THEMES[h % GROUP_THEMES.length];
}

/** HD picture of a planet, rendered from the 3D scene by tools/planets/shoot.cjs. */
export function planetImage(themeId: string, size: 600 | 1200 = 600): string {
    return `/planets/${planetImageName(themeId)}-${size}.webp`;
}

/**
 * The English file name of a theme's picture (doc 46: every address is English). Theme ids such
 * as 'kim' or 'tet' stay: groups and the 3D scene store them; only the file in public/ is renamed.
 */
export function planetImageName(themeId: string): string {
    return (IMAGE_NAMES as Record<string, string>)[themeId] ?? themeId;
}

/**
 * The planet's name in the reader's language, from the catalogue (`planet.theme.<id>`, 12 languages,
 * tools/i18n/batches/planet-theme-names.json). `name` / `en` above stay as the source's own labels.
 */
export function planetName(theme: PlanetTheme, t: (key: TranslationKey) => string): string {
    return t(`planet.theme.${theme.id}` as TranslationKey);
}
