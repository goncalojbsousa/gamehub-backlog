/**
 * S12 · "Chơi tiếp" that matches the game just played (tester report
 * 17/12/2026: Cut the Rope 2 → Princess Nail Art, Chạm nhanh → Ant Colony).
 * Categories are coarse (a physics puzzle and a nail salon are both
 * "puzzle"), so games of the same category are ordered by the words their
 * descriptions share, rare words counting more. Server only.
 */

import { matchText, type PlayComboGame } from '@/src/data/playcombo';
import { isOwnGame } from '@/src/data/own-games';

const STOP = new Set(
    'with your that this from into their them they have will each more most game games play playing player players where while what which when about through over under every your their fun free online best new challenge challenges level levels skills skill experience exciting enjoy simple easy addictive classic world time ready help navigate dive join master become make take keep test show offers offer features feature amazing great perfect unique ultimate thrilling exhilarating captivating delightful engaging vibrant charming dynamic immersive intuitive relaxing ever'
        .split(' ')
);

/** Lowercase English and Vietnamese words of four letters or more, minus filler. */
export function words(text: string): Set<string> {
    const out = new Set<string>();
    for (const w of text.toLowerCase().normalize('NFC').split(/[^\p{L}\p{N}]+/u)) {
        if (w.length >= 4 && !STOP.has(w)) out.add(w.endsWith('s') && w.length > 4 ? w.slice(0, -1) : w);
    }
    return out;
}

/**
 * The pool ordered by likeness to `game`: shared description words weighted
 * by rarity (idf over the pool). Our own games (they keep a score) win a
 * tie with another of our own games. Stable: equal scores keep pool order.
 */
export function bySimilarity<T extends Pick<PlayComboGame, 'id' | 'title' | 'description' | 'searchEn'>>(game: T, pool: T[]): T[] {
    if (pool.length < 2) return pool;
    const bag = (g: T) => words(`${g.title} ${matchText(g)}`);
    const mine = bag(game);
    const bags = pool.map(bag);
    const df = new Map<string, number>();
    for (const b of bags) for (const w of b) if (mine.has(w)) df.set(w, (df.get(w) ?? 0) + 1);
    const own = isOwnGame(game.id);
    const score = bags.map((b, i) => {
        let s = 0;
        for (const w of b) if (mine.has(w)) s += Math.log(1 + pool.length / (df.get(w) ?? 1));
        if (own && isOwnGame(pool[i].id)) s += 3;
        return s;
    });
    return pool
        .map((g, i) => ({ g, i, s: score[i] }))
        .sort((a, b) => b.s - a.s || a.i - b.i)
        .map((x) => x.g);
}
