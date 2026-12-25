/**
 * Who made a game, for the small line under its name on a card (owner 22/12/2026).
 * Client-safe: no catalogue import. The studio's name comes with the card (`studio`);
 * the built-in catalogue names no maker, only the publisher whose servers run the game.
 */
import type { PlayComboGame } from '@/src/data/playcombo';

/** The publishers of the built-in catalogue, by the domain of the game's address. */
const PUBLISHERS: ReadonlyArray<readonly [string, string]> = [
    ['gamepix.com', 'GamePix'],
    ['gamemonetize.co', 'GameMonetize'],
    ['htmlgames.com', 'HTMLGames'],
    ['famobi.com', 'Famobi'],
];

export type CardCredit = { kind: 'studio' | 'maker'; name: string };

/** Null when the data does not say who made the game: the card then has no line. */
export function cardCredit(game: Pick<PlayComboGame, 'url' | 'studio'>): CardCredit | null {
    const studio = game.studio?.trim();
    // "Studio Mây", "Lá Dong Studio": the name already says it.
    if (studio) return { kind: /\bstudios?\b/i.test(studio) ? 'maker' : 'studio', name: studio };
    // Game9K's own games are files on this site.
    if (game.url.startsWith('/')) return { kind: 'maker', name: 'Game9K' };
    try {
        const host = new URL(game.url).hostname;
        const hit = PUBLISHERS.find(([domain]) => host === domain || host.endsWith(`.${domain}`));
        return hit ? { kind: 'maker', name: hit[1] } : null;
    } catch {
        return null;
    }
}
