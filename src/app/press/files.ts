/**
 * The files of the press kit in public/press/, one list for the page, the build script
 * (tools/press/build-kit.mjs) and the test. Names are English, lowercase, hyphenated
 * (skill game9k-english-urls).
 */

export const PRESS_DIR = '/press';
export const PRESS_ZIP = `${PRESS_DIR}/game9k-press-kit.zip`;

export type DrawingId = 'logoLight' | 'logoDark' | 'icon' | 'chipWave' | 'chipPoint' | 'chipCheer';

/** Approved drawings, copied unchanged from their source, each as SVG and PNG (`png`: width in px). */
export const PRESS_DRAWINGS: Array<{ id: DrawingId; name: string; source: string; png: number; dark?: boolean }> = [
    { id: 'logoLight', name: 'game9k-logo-light', source: 'docs/brand/live/logo-light.svg', png: 1600 },
    { id: 'logoDark', name: 'game9k-logo-dark', source: 'docs/brand/live/logo-dark.svg', png: 1600, dark: true },
    { id: 'icon', name: 'game9k-icon', source: 'docs/brand/live/app-icon.svg', png: 512 },
    { id: 'chipWave', name: 'chip-wave', source: 'public/brand/chip-fox/chip-wave.svg', png: 1024 },
    { id: 'chipPoint', name: 'chip-point', source: 'public/brand/chip-fox/chip-point.svg', png: 1024 },
    { id: 'chipCheer', name: 'chip-cheer', source: 'public/brand/chip-fox/chip-cheer.svg', png: 1024 },
];

export type ShotId = 'home' | 'play' | 'game' | 'journey' | 'studio';

/** Real screenshots of game9k.com (tools/press/shoot-live.cjs), 1440×900 and 390×844. */
export const PRESS_SHOTS: Array<{ page: ShotId; route: string }> = [
    { page: 'home', route: '/' },
    { page: 'play', route: '/play' },
    { page: 'game', route: '/play/g9k-snow-plow' },
    { page: 'journey', route: '/journey' },
    { page: 'studio', route: '/studio' },
];

/** When the screenshots were taken (ISO date): update with each new set. */
export const SHOTS_TAKEN = '2026-12-20';

export const SHOT_SIZES = { desktop: [1440, 900], phone: [390, 844] } as const;
export type ShotSize = keyof typeof SHOT_SIZES;

export const shotPath = (page: ShotId, size: ShotSize) => `${PRESS_DIR}/screenshots/${page}-${size}.webp`;

/** Texts from docs/press/, as plain text for readers (slots replaced, numbers filled). */
export const PRESS_TEXTS: Array<{ name: string; source: string; lang: 'vi' | 'en' }> = [
    { name: 'boilerplate-vi', source: 'boilerplate.vi.md', lang: 'vi' },
    { name: 'boilerplate-en', source: 'boilerplate.en.md', lang: 'en' },
    { name: 'launch-release-vi', source: 'launch-release.vi.md', lang: 'vi' },
    { name: 'launch-release-en', source: 'launch-release.en.md', lang: 'en' },
];

/** Every file the page links to, for the test that they exist. */
export function pressFiles(): string[] {
    return [
        PRESS_ZIP,
        ...PRESS_DRAWINGS.flatMap((d) => [`${PRESS_DIR}/${d.name}.svg`, `${PRESS_DIR}/${d.name}.png`]),
        ...PRESS_SHOTS.flatMap((s) => [shotPath(s.page, 'desktop'), shotPath(s.page, 'phone')]),
        ...PRESS_TEXTS.map((t) => `${PRESS_DIR}/texts/${t.name}.txt`),
    ];
}
