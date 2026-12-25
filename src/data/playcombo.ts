import { hasViString } from '@/src/constants/i18n/vi-strings';
import type { LocaleCode } from '@/src/constants/locales';
import type { TranslationKey } from '@/src/constants/translations';

/**
 * Instant-play browser games mirrored from PlayCombo
 * (github.com/khanhlegood2/giochi-playcombo).
 *
 * A `PlayComboGame` is a game you open and play now. The catalogue is a
 * read-only static module; statuses and reviews name a game by its slug
 * (`playComboId`, src/lib/gameTarget.ts).
 */
export interface PlayComboGame {
    /** Stable slug from the source catalog, unique within this source. */
    id: string;
    title: string;
    /** Third-party embed URL. Never user input, never editable at runtime. */
    url: string;
    image: string;
    description: string;
    /** Own games: a few English words for search and likeness, never shown (own-games.ts). */
    searchEn?: string;
    category: PlayComboCategoryId;
    /** Day (YYYY-MM-DD) the game joined the selection; absent for the first catalogue. */
    added?: string;
    /** Studio games (from the database): the studio's public name, for the line under the title. */
    studio?: string;
    /**
     * Doc 80 · Set by the server for listings (src/lib/shelves/weight.ts): `light` goes first on a
     * light device; `smooth` is light and measured, so it may also say "Chạy mượt trên máy bạn".
     */
    fit?: GameFit;
}

export type GameFit = 'light' | 'smooth';

export type PlayComboCategoryId =
    | 'puzzle'
    | 'arcade'
    | 'match3'
    | 'mahjong'
    | 'memory'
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
 *
 * Games about aliens, UFOs or haunted places joined them on 18/12/2026 (owner
 * rule: none of it has ever been verified), migration 20270109090000.
 *
 * Mahjong joined them on 16/12/2026 (owner decision, migration 20261217120000):
 * players read it as gambling. The category holds every game whose publisher
 * files it under mahjong, including picture-matching ones: those open on a
 * full-screen "Mahjong" splash. Memory games that used to share the shelf now
 * have their own, `memory`.
 */
export const REMOVED_CATEGORIES: ReadonlySet<PlayComboCategoryId> = new Set<PlayComboCategoryId>(['cards', 'mahjong']);

export const REMOVED_GAME_IDS: ReadonlySet<string> = new Set([
    'c5bmlj8mf', // Liar's Bar: card bluffing with a revolver at stake
    'neuycpvel', // Merge Royal: playing-card solitaire
    '3tocfzpb1', // Solitaire Puzzle 2048: playing-card solitaire
    'ysoirfjty', // Foot Chinko World Cup: pachinko board
    'hqmgx0v7q', // Foot Chinko: same series, same pachinko board (migration 20270122120000)
    'stand-modes-and-cases-3d', // opening paid cases and trading the prizes: gambling in all but name
    'domino-block', // Domino Block: block dominoes against bots, a table game commonly played for money (owner rule 16/12/2026: no card or gambling games)
    // Catalogue check of 16/12/2026 (tools/catalog/check-live.mjs), migration 20261217110000.
    'christmassno', // Christmas Snow Hidden Object: host down
    'hauntedhallo', // Haunted Halloween Hidden Object: host down
    'hiddenobject-hidden-object-haunted-mansion-estate', // host down
    'gtamanmemory', // GTA Man Memory: withdrawn by GamePix
    'wordle', // Wordle: withdrawn by GamePix
    'zkljs434g', // Penalty Kick Wiz: withdrawn by GamePix
    'kids-and-snowman-dress-up', // frames an "adult-puzzles.com" ad
    'hunting-frog', // loads an adult ad network with push prompts
    // Owner 23/12/2026 (audit V-17), migration 20270126090000: luck machines, rules A1 and A2.
    'crazy-stickman-escape', // "Play the Lucky Wheel to earn free cash"
    'scrap-arms-neo', // weapon gacha
    'midway-malarkey', // Prize Wheel
    'guessthecup', // Guess the Cup: the shell game
]);

/**
 * Owner rule 18/12/2026 (docs/quy-tac/02-noi-dung-an-toan.md A8): nothing about aliens, UFOs or
 * unverified mysterious phenomena. Every game whose title or description names them, even "alien
 * planets"; migration 20270109090000. Their page says why, not the gambling text.
 */
export const LORE_REMOVED_IDS: ReadonlySet<string> = new Set([
    // Owner 23/12/2026 (audit V-17), migration 20270126090000: ghosts, ghouls, a necromancer.
    'dream-kids-monster-blaster',
    'kinja-run-on-the-wall',
    'doodle-cats',
    'unbroken-soul',
    '3svc928ww',
    '3x2udf8cc',
    '4mysb17o2',
    'alien-blocks',
    'alien-bouncing',
    'alien-quarantine',
    'alien-wreckage',
    'b9jxtgk05',
    'coloring-book-games-for-kids',
    'crazymoto',
    'dark-sector-kids',
    'fall-words',
    'galala',
    'kingmoon',
    'nightmare-2d-shooters',
    'oduyi1f3h',
    'space-bubbles-must-die',
    'spot-the-ufo',
    'super-grotto-escape',
    'ufo-run',
    'y3xwbtryt',
    '1sqdhgh2v',
    '2g8thh0kb',
    '45swv56gi',
    '6jb3wxbej',
    'combo-galaxy',
    'galaxy-wars',
    'graffiti-time',
    'intergalactic-battleship',
    'looking-for-aliens-collector-s-edition',
    'magic-finger-3d',
    'panda-commander-air-combat',
    'space-defender',
    'space-fighter-2099',
    'space-survivor',
    'haunted-panic',
    'astro-digger',
    'astro-racing',
    // Owner 19/12/2026: demons are a supernatural theme too (A8); migration 20270116110000.
    'ninja-hero-cats', // cats fighting through a realm "infested with demons"
    'jump-into-the-hell-inferno-leap', // a skeleton in hell, dodging demons
]);

export function isRemovedGame(game: Pick<PlayComboGame, 'id' | 'category'>): boolean {
    return REMOVED_CATEGORIES.has(game.category) || REMOVED_GAME_IDS.has(game.id) || LORE_REMOVED_IDS.has(game.id);
}

const ALL_PLAYCOMBO_CATEGORIES: PlayComboCategory[] = [
    { id: 'puzzle', label: 'Puzzle' },
    { id: 'arcade', label: 'Arcade' },
    { id: 'match3', label: 'Match-3' },
    { id: 'memory', label: 'Memory' },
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

/**
 * HTMLGames puts its own "AdBlock detected" wall inside the frame, which
 * Game9K cannot change. Owner 18/12/2026: their games stay playable but sit
 * below every other game on the shelves and category pages.
 */
export function isAdWalledGame(game: { url?: string }): boolean {
    if (!game.url) return false;
    try {
        return new URL(game.url).hostname === 'cdn.htmlgames.com';
    } catch {
        return false;
    }
}

export function isKnownEmbedHost(url: string): boolean {
    try {
        return KNOWN_EMBED_HOSTS.includes(new URL(url).hostname);
    } catch {
        return false;
    }
}

export function categoryLabel(
    id: PlayComboCategoryId,
    t: (key: TranslationKey) => string
): string {
    // Spelled out (not PLAYCOMBO_TRANSLATION_PREFIX) so the build sees which strings this needs.
    const key = `play.category.${id}`;
    // A raw key must never reach the screen: a category without a translation
    // shows its English label.
    return hasViString(key) ? t(key) : (PLAYCOMBO_CATEGORIES.find((category) => category.id === id)?.label ?? id);
}

/**
 * The name a player sees for a game. Game9K's own games carry a translated
 * name (owngame.<id>.title); every other game keeps its source title, and so
 * do URLs, metadata and shares, which stay in the catalogue's language.
 * In Vietnamese an own game's name is its `title`, which came with the game's
 * data: the build leaves the owngame.* names out of the page's JavaScript
 * (tools/i18n/vi-split.cjs) and `t` answers '' for them.
 */
export function gameTitle(game: { id?: string; slug?: string; title: string }, t: (key: TranslationKey) => string): string {
    const id = game.id ?? game.slug ?? '';
    return (id.startsWith('g9k-') && t(`owngame.${id}.title` as TranslationKey)) || game.title;
}

/** The words a game is searched and compared by: its description, plus an own game's English ones. */
export const matchText = (game: Pick<PlayComboGame, 'description' | 'searchEn'>): string =>
    game.searchEn ? `${game.description} ${game.searchEn}` : game.description;

/** Rewrites the source thumbnails to a width that matches the card slot. */
export function cardImageUrl(image: string, width = 260): string {
    if (!image) return '';
    // Game9K's own covers are files on this site. Tiles get the WebP copies
    // (tools/images/cover-webp.mjs): about a third of the PNG, and a 320 px one for small tiles.
    const own = /^\/g\/covers\/([a-z0-9-]+)\.png$/.exec(image);
    if (own) return `/g/covers/${own[1]}${width <= 320 ? '-320' : ''}.webp`;
    if (image.startsWith('/')) return image;
    try {
        const url = new URL(image);
        // GamePix keeps a small square icon and a wide cover per game; only tiny thumbnails want the icon.
        if (url.hostname === 'img.gamepix.com' && width > 100) {
            url.pathname = url.pathname.replace('/icon/', '/cover/');
        }
        if (url.hostname === 'img.gamepix.com' || url.hostname === 'img.gamemonetize.com') {
            url.searchParams.set('w', String(width));
        }
        // img.gamepix.com is imgix: AVIF/WebP by the browser's Accept, quality 60. A 320 px
        // cover drops from about 25 kB to 19 kB with no difference to see (PageSpeed 19/12/2026).
        if (url.hostname === 'img.gamepix.com') {
            url.searchParams.set('auto', 'format,compress');
            url.searchParams.set('q', '60');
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
