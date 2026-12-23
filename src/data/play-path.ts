/**
 * Addresses of games, apart from own-games.ts: almost every page links to a game, and importing the function from there
 * brought the descriptions of all our games to the browser with it (about 5 kB gzip on every page, 23/12/2026).
 * Components take `playPath` from here; own-games.ts hands the same functions on for server code.
 */
/**
 * The address of each own game, in English like every other address. The ids
 * above stay: play history, scores and GameCuration are stored under them.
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
