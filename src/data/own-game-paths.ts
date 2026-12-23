/**
 * The part of own-games.ts that browser code may import: addresses, retired games, score order. Every
 * page links to games, so every page carries this file. It holds no list of the games: a new own game
 * adds nothing here (its id is already its address), so it adds nothing to a page's JavaScript.
 * Names, descriptions and skills stay in own-games.ts, on the server, and reach the browser with the
 * page's data (docs/nghiep-vu/114-js-trang-chu-ten-game.md; tests/player/client-bundle.test.ts).
 */

/** An own game as a client component gets it, in props from the server (ownGameCards, own-game-cards.ts). */
export interface OwnGameCard {
    id: string;
    title: string;
    image: string;
}

/**
 * Own games taken off the shelves (17/12/2026): below the UI gate of skill
 * game9k-own-game-quality next to the top games of their genre
 * (docs/research/steel-storm-va-loc-game-tu-lam.md). They leave every list,
 * search, suggestion, daily challenge and the sitemap, but `/play/<id>` still
 * opens them, so old links, personal bests and "Thách bạn" keep working.
 * Taking one out of this set puts it back.
 */
export const RETIRED_OWN_GAMES: ReadonlySet<string> = new Set([
    'g9k-lat-the',
    'g9k-cham-nhanh',
    'g9k-xep-bi',
    'g9k-ran-san-moi',
    'g9k-noi-so',
]);

/**
 * The address of each own game, in English like every other address. The ids
 * in own-games.ts stay: play history, scores and GameCuration are stored under them.
 * next.config.mjs holds the same pairs (tests/player/addresses.test.ts).
 */
const PUBLIC_SLUGS: Readonly<Record<string, string>> = {
    'g9k-lat-the': 'g9k-memory-match',
    'g9k-tinh-nham': 'g9k-mental-math',
    'g9k-cham-nhanh': 'g9k-quick-tap',
    'g9k-xe-ui-tuyet': 'g9k-snow-plow',
    'g9k-dau-phao-tuyet': 'g9k-snow-duel',
    'g9k-me-cung-giang-sinh': 'g9k-snow-maze',
    'g9k-xay-thap': 'g9k-tower-stack',
    'g9k-ban-sao': 'g9k-star-raid',
    'g9k-o-an-quan': 'g9k-mandarin-square-capturing',
    'g9k-co-caro': 'g9k-gomoku',
    'g9k-co-vua-3d': 'g9k-chess-3d',
    'g9k-co-vua-thang-dau': 'g9k-chess-ladder',
    'g9k-xep-bi': 'g9k-five-balls',
    'g9k-ran-san-moi': 'g9k-snake',
    'g9k-do-min': 'g9k-minesweeper',
    'g9k-noi-so': 'g9k-number-order',
    'g9k-gap-chuoi': 'g9k-chain-fold',
};

/** The public addresses of own games (tools/catalog/write-play-ids.mjs). */
export function publicPlaySlugs(): string[] {
    return Object.values(PUBLIC_SLUGS);
}

/** `/play/…` address of a game. */
export function playPath(id: string): string {
    return `/play/${PUBLIC_SLUGS[id] ?? id}`;
}

/** The stored id behind an address, for links people paste. */
export function idFromSlug(slug: string): string {
    return Object.keys(PUBLIC_SLUGS).find((id) => PUBLIC_SLUGS[id] === slug) ?? slug;
}

/**
 * Real citizen-science games offered under one of our own games (rule "Không nói
 * quá", docs/quy-tac/01-san-pham.md): our game is a simple model and adds nothing
 * to research; these outside games are where players do help real science.
 * Shown on the Game9K page, never inside the game frame.
 */
export const OWN_GAME_SCIENCE_LINKS: Readonly<Record<string, ReadonlyArray<{ name: string; url: string }>>> = {
    'g9k-gap-chuoi': [
        { name: 'Foldit', url: 'https://fold.it/' },
        { name: 'Eterna', url: 'https://eternagame.org/' },
        { name: 'Phylo', url: 'https://phylo.cs.mcgill.ca/' },
    ],
};

/**
 * Own games where a lower score is better: the score is a time in seconds.
 * GameCuration.scoreOrder holds the same (migration 20261226090000); a lost
 * round of these games is sent without a score.
 */
export const OWN_GAMES_LOWER_IS_BETTER: ReadonlySet<string> = new Set(['g9k-sudoku', 'g9k-do-min', 'g9k-noi-so']);
