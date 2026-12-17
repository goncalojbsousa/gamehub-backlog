import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isOwnGame, ownGames, RETIRED_OWN_GAMES } from '../../src/data/own-games';
import { getPlayComboGame, isSelectedGame, playComboGames, searchPlayComboGames } from '../../src/data/playcombo-games';
import { assembleShelves } from '../../src/lib/shelves/home';

test('retired own games are real own games', () => {
    for (const id of RETIRED_OWN_GAMES) assert.ok(isOwnGame(id), id);
    assert.equal(RETIRED_OWN_GAMES.size, 5);
});

test('retired own games leave every list and search but still open from a link', () => {
    for (const id of RETIRED_OWN_GAMES) {
        assert.equal(isSelectedGame(id), false, id);
        assert.equal(playComboGames.some((g) => g.id === id), false, id);
        assert.ok(getPlayComboGame(id), `${id} no longer opens`);
        const title = ownGames.find((g) => g.id === id)!.title;
        assert.equal(searchPlayComboGames(title).some((g) => g.id === id), false, title);
    }
    // The own games that stay are still listed first.
    const kept = ownGames.filter((g) => !RETIRED_OWN_GAMES.has(g.id)).map((g) => g.id);
    assert.deepEqual(playComboGames.slice(0, kept.length).map((g) => g.id), kept);
});

test('a retired own game with a SHELF curation row is not put on a home shelf', () => {
    const rows = ownGames.map((g) => ({
        gameSlug: g.id,
        shelf: 'SHELF',
        ageRating: 'ALL',
        primarySkill: 'REFLEX',
        secondarySkill: null,
        hasResultSdk: true,
        updatedAt: new Date('2026-12-01T00:00:00Z'),
    }));
    const signals = { q: new Map<string, number>(), rounds: new Map<string, number>(), medianRoundMs: new Map<string, number>() };
    const shown = assembleShelves(rows, signals, new Date('2026-12-17T00:00:00Z'), '18+', [], true).flatMap((s) => s.games.map((g) => g.slug));
    for (const id of RETIRED_OWN_GAMES) assert.equal(shown.includes(id), false, id);
    assert.ok(shown.some((slug) => isOwnGame(slug)), 'kept own games still show');
});
