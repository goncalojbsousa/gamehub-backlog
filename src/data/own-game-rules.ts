/**
 * What browser code needs to know about our own games besides their address (play-path.ts): the retired
 * ones, score order, science links. No list of the games here: a new own game adds nothing to this file,
 * so nothing to a page's JavaScript. Names, descriptions and skills stay in own-games.ts, on the server, and
 * reach the browser with the page's data (docs/nghiep-vu/114-js-trang-chu-ten-game.md; tests/player/client-bundle.test.ts).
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
 * GameCuration.scoreOrder holds the same (migrations 20261226090000 and 20270201090000); a lost
 * round of these games is sent without a score.
 */
export const OWN_GAMES_LOWER_IS_BETTER: ReadonlySet<string> = new Set(['g9k-sudoku', 'g9k-do-min', 'g9k-noi-so', 'g9k-chip-zoo']);
