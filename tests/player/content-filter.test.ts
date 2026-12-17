import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { isBlockedGame, safeGames } from '../../src/services/igdbServices/content-filter';

// Tester report 2026-12: adult and horror IGDB games reached the home shelf, /pc and game pages.
test('adult and horror IGDB games are left out, with their similar games', () => {
    const games = [
        { id: 1, themes: [{ name: 'Erotic' }, { name: 'Comedy' }] },
        { id: 2, themes: [{ name: 'Horror' }] },
        { id: 3, themes: null, similar_games: [{ id: 4, themes: [{ name: 'Erotic' }] }, { id: 5, themes: [{ name: 'Fantasy' }] }] },
        { id: 6 },
    ];
    const kept = safeGames(games);
    assert.deepEqual(kept.map((g) => g.id), [3, 6]);
    assert.deepEqual((kept[0].similar_games ?? []).map((g) => (g as { id: number }).id), [5]);
    assert.equal(isBlockedGame(undefined), false);
});

test('every IGDB query asks for themes and filters its answer', () => {
    const dir = 'src/services/igdbServices/';
    for (const file of ['getGames.ts', 'searchGames.ts', 'searchGamesFilters.ts', 'getGameByIds.ts', 'getGameDetails.ts']) {
        const src = readFileSync(dir + file, 'utf8');
        assert.match(src, /themes\.name/, `${file} asks IGDB for themes`);
        assert.match(src, /safeGames/, `${file} filters with safeGames`);
    }
    assert.match(readFileSync(dir + 'getGameDetails.ts', 'utf8'), /similar_games\.themes\.name/);
});

test('the shared page background is Game9K art, not a game screenshot', () => {
    // The old 3840x2160 file was a scene from a commercial game.
    assert.ok(readFileSync('public/login-bg.webp').length < 60_000);
});

test('the search filters do not offer the blocked themes', async () => {
    const { themes } = await import('../../src/constants/themes');
    const { BLOCKED_THEMES } = await import('../../src/services/igdbServices/content-filter');
    for (const theme of themes) assert.ok(!BLOCKED_THEMES.has(theme), theme);
});
