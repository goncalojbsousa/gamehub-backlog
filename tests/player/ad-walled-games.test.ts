import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isAdWalledGame } from '../../src/data/playcombo';
import { playComboGames } from '../../src/data/playcombo-games';
import { catalogueShelves, type ShelfGame } from '../../src/lib/shelves/home';
import { buildLobby } from '../../src/lib/shelves/lobby';
import { sortCategory } from '../../src/lib/shelves/category';
import { orderShelf, skillWeights } from '../../src/lib/shelves/taste';

// Owner 18/12/2026: HTMLGames shows its own "AdBlock detected" wall inside the
// frame. Its games stay playable but sit below every other game.

test('only cdn.htmlgames.com counts as ad-walled', () => {
    assert.equal(isAdWalledGame({ url: 'https://cdn.htmlgames.com/DailySudoku/' }), true);
    assert.equal(isAdWalledGame({ url: 'https://play.gamepix.com/x/embed' }), false);
    assert.equal(isAdWalledGame({ url: '/g/do-min/' }), false);
    assert.equal(isAdWalledGame({ url: 'not a url' }), false);
    assert.equal(isAdWalledGame({}), false);
    assert.ok(playComboGames.some(isAdWalledGame), 'the catalogue still has HTMLGames games');
});

const tail = <T>(list: T[], walled: (x: T) => boolean) => {
    const first = list.findIndex(walled);
    return first === -1 || list.slice(first).every(walled);
};

test('home shelves put HTMLGames games after all the others', () => {
    const { shelves } = catalogueShelves('16+');
    for (const shelf of shelves) {
        assert.ok(tail(shelf.games, (g) => Boolean(g.demoted)), `${shelf.id}: a demoted game sits above another`);
    }
    // The flag must actually be set on the shelves that carry these games.
    const urls = new Map(playComboGames.map((g) => [g.id, g.url]));
    for (const shelf of shelves) for (const g of shelf.games) assert.equal(Boolean(g.demoted), isAdWalledGame({ url: urls.get(g.slug) }), g.slug);
});

test("the player's taste never lifts a demoted game above the others, nor into a discovery slot", () => {
    const g = (slug: string, skills: string[], demoted = false): ShelfGame => ({ slug, q: null, trend: 0, fresh: 0, skills, age: 'ALL', rank: 0, ...(demoted ? { demoted } : {}) });
    const games = [g('logic-walled', ['LOGIC'], true), ...Array.from({ length: 30 }, (_, i) => g(`reflex-${i}`, ['REFLEX'])), g('logic-walled-2', ['LOGIC'], true)];
    const weights = skillWeights([{ skills: ['LOGIC'], rounds: 50 }]);
    for (const seed of ['a', 'b', 'c', '2026-12-18']) {
        const ordered = orderShelf(games, weights, 24, seed);
        assert.ok(ordered.every((x) => !x.demoted), seed);
    }
    const short = orderShelf(games.slice(0, 5), weights, 24, 'x');
    assert.ok(tail(short, (x) => Boolean(x.demoted)));
});

test('lobby rows and category pages put HTMLGames games last', () => {
    for (const row of buildLobby('2026-12-18').rows) assert.ok(tail(row.games, isAdWalledGame), row.category);
    const walled = playComboGames.find(isAdWalledGame)!;
    const other = playComboGames.find((x) => !isAdWalledGame(x))!;
    const signals = { q: { [walled.id]: 99 }, panel: {}, rounds: {}, hidden: [] };
    assert.deepEqual(sortCategory([walled, other], 'q', signals).map((x) => x.id), [other.id, walled.id]);
    // "Mới nhất" and "Phổ biến" are the player's own choice and stay as they were.
    assert.deepEqual(sortCategory([walled, other], 'popular', { ...signals, rounds: { [walled.id]: 5 } }).map((x) => x.id), [walled.id, other.id]);
});
