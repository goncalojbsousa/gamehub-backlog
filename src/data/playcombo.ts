import { translationExists } from '@/src/constants/translations';
import type { LocaleCode } from '@/src/constants/locales';
import type { TranslationKey } from '@/src/constants/translations';

/**
 * Instant-play browser games mirrored from PlayCombo
 * (github.com/khanhlegood2/giochi-playcombo).
 *
 * This is the *second* game source in the project, and the two are deliberately
 * kept apart everywhere they meet:
 *
 *  - `Game` (IGDB) is a catalogue entry you track: status, rating, reviews, price
 *    history. It lives in IGDB and is referenced by ID from `UserGameStatus`.
 *  - `PlayComboGame` (this file) is an arcade cabinet: a third-party embed you
 *    open and play now. Nothing about it is persisted - no row, no status, no
 *    "recently played" list. The catalogue is a read-only static module.
 *
 * They never share an ID space, a route, a card component or a list, so a game can
 * never be half-tracked and half-played.
 */
export interface PlayComboGame {
    /** Stable slug from the source catalog, unique within this source. */
    id: string;
    title: string;
    /** Third-party embed URL. Never user input, never editable at runtime. */
    url: string;
    image: string;
    description: string;
    category: PlayComboCategoryId;
}

export type PlayComboCategoryId =
    | 'puzzle'
    | 'arcade'
    | 'match3'
    | 'mahjong'
    | 'quiz'
    | 'girls'
    | 'sports'
    | 'racing'
    | 'cards'
    | 'adventure'
    | 'platform'
    | 'shooter'
    | '2048'
    | 'stickman';

export interface PlayComboCategory {
    id: PlayComboCategoryId;
    /** English label, used as the fallback and for `aria-label` in English. */
    label: string;
}

/**
 * Category order is editorial, not alphabetical: the arcade opens on the
 * densest shelves so the first screen is never sparse. The translation keys live
 * in `translations.ts` under `play.category.*`.
 */
/**
 * Removed for good (owner decision, 15/12/2026): every card game, and the
 * games elsewhere whose play is built on cards, bluffing for stakes or a
 * pachinko board. They stay in the JSON only so old history and pins can still
 * name them; no shelf, search, plan, challenge or category door shows them,
 * and `/play/[id]` answers "Game đã gỡ". The database marks the same slugs
 * REMOVED (migration 20261215190000).
 */
export const REMOVED_CATEGORIES: ReadonlySet<PlayComboCategoryId> = new Set<PlayComboCategoryId>(['cards']);

export const REMOVED_GAME_IDS: ReadonlySet<string> = new Set([
    'c5bmlj8mf', // Liar's Bar: card bluffing with a revolver at stake
    'neuycpvel', // Merge Royal: playing-card solitaire
    '3tocfzpb1', // Solitaire Puzzle 2048: playing-card solitaire
    'ysoirfjty', // Foot Chinko World Cup: pachinko board
    // Catalogue check of 16/12/2026 (tools/catalog/check-live.mjs), migration 20261217110000.
    'christmassno', // Christmas Snow Hidden Object: host down
    'hauntedhallo', // Haunted Halloween Hidden Object: host down
    'hiddenobject-hidden-object-haunted-mansion-estate', // host down
    'gtamanmemory', // GTA Man Memory: withdrawn by GamePix
    'wordle', // Wordle: withdrawn by GamePix
    'zkljs434g', // Penalty Kick Wiz: withdrawn by GamePix
    'kids-and-snowman-dress-up', // frames an "adult-puzzles.com" ad
    'hunting-frog', // loads an adult ad network with push prompts
]);

export function isRemovedGame(game: Pick<PlayComboGame, 'id' | 'category'>): boolean {
    return REMOVED_CATEGORIES.has(game.category) || REMOVED_GAME_IDS.has(game.id);
}

const ALL_PLAYCOMBO_CATEGORIES: PlayComboCategory[] = [
    { id: 'puzzle', label: 'Puzzle' },
    { id: 'arcade', label: 'Arcade' },
    { id: 'match3', label: 'Match-3' },
    { id: 'mahjong', label: 'Mahjong' },
    { id: 'cards', label: 'Cards & Memory' },
    { id: 'quiz', label: 'Trivia' },
    { id: '2048', label: '2048' },
    { id: 'adventure', label: 'Adventure' },
    { id: 'platform', label: 'Platformer' },
    { id: 'shooter', label: 'Shooter' },
    { id: 'racing', label: 'Racing' },
    { id: 'sports', label: 'Sports' },
    { id: 'stickman', label: 'Stickman' },
    { id: 'girls', label: 'Fashion & Makeup' },
];

export const PLAYCOMBO_CATEGORIES: PlayComboCategory[] = ALL_PLAYCOMBO_CATEGORIES.filter((c) => !REMOVED_CATEGORIES.has(c.id));

export const PLAYCOMBO_TRANSLATION_PREFIX = 'play';

/** Hosts the catalog actually points at; used to explain a blocked embed. */
const KNOWN_EMBED_HOSTS = [
    'play.gamepix.com',
    'html5.gamemonetize.co',
    'cdn.htmlgames.com',
    'play.famobi.com',
];

export function isKnownEmbedHost(url: string): boolean {
    try {
        return KNOWN_EMBED_HOSTS.includes(new URL(url).hostname);
    } catch {
        return false;
    }
}

export function categoryLabel(
    id: PlayComboCategoryId,
    t: (key: TranslationKey) => string,
    locale?: LocaleCode
): string {
    const key = `${PLAYCOMBO_TRANSLATION_PREFIX}.category.${id}` as TranslationKey;
    // `t` returns the key itself when a locale has not defined it, and a raw key
    // must never reach the screen - fall back to the English label instead.
    const translated = locale && !translationExists(locale, key) ? key : t(key);
    return translated === key
        ? PLAYCOMBO_CATEGORIES.find((category) => category.id === id)?.label ?? id
        : translated;
}

/** Rewrites the source thumbnails to a width that matches the card slot. */
export function cardImageUrl(image: string, width = 260): string {
    if (!image) return '';
    // Game9K's own covers are files on this site.
    if (image.startsWith('/')) return image;
    try {
        const url = new URL(image);
        if (url.hostname === 'img.gamepix.com' || url.hostname === 'img.gamemonetize.com') {
            url.searchParams.set('w', String(width));
        }
        return url.toString();
    } catch {
        return '';
    }
}

/**
 * PlayCombo's source strings are English; the UI language only affects chrome,
 * not the game itself. Exported so callers can label the source explicitly
 * instead of implying the game text will switch language.
 */
export const PLAYCOMBO_SOURCE_LOCALE: LocaleCode = 'en';
