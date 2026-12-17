/**
 * S12 · Which own games fill the home page's first row, in which order.
 * Client-safe (own-games.ts is small). Test: tests/player/s12-play-page.test.ts.
 */

import { ownGames, RETIRED_OWN_GAMES } from '@/src/data/own-games';
import type { PlayComboGame } from '@/src/data/playcombo';

/** Lead with the season's game and the ones testers liked most; the rest keep the catalogue order. */
const LEAD = ['g9k-xe-ui-tuyet', 'g9k-2048', 'g9k-xay-thap', 'g9k-ban-sao'];

export function scoredRow(hidden: ReadonlySet<string> = new Set()): PlayComboGame[] {
    const live = ownGames.filter((g) => !RETIRED_OWN_GAMES.has(g.id) && !hidden.has(g.id));
    const rank = (id: string) => {
        const at = LEAD.indexOf(id);
        return at < 0 ? LEAD.length : at;
    };
    return live.map((g, i) => ({ g, i })).sort((a, b) => rank(a.g.id) - rank(b.g.id) || a.i - b.i).map((x) => x.g);
}
