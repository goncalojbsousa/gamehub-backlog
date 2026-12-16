import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { PLAYCOMBO_CATEGORIES, REMOVED_GAME_IDS } from '@/src/data/playcombo';
import { allPlayComboGames, getPlayComboGame, playComboGames } from '@/src/data/playcombo-games';

test('every removed id is a real catalogue id, so the removal takes effect', () => {
    const ids = new Set(allPlayComboGames.map((g) => g.id));
    for (const id of REMOVED_GAME_IDS) {
        assert.ok(ids.has(id), id);
        assert.equal(getPlayComboGame(id), undefined, id);
    }
});

test('the catalogue check of 16/12/2026 removes the same games in code and in the database', () => {
    const sql = readFileSync('prisma/migrations/20261217110000_remove_dead_unsafe_games/migration.sql', 'utf8');
    const slugs = [...sql.matchAll(/^\s+\('([a-z0-9-]+)',/gm)].map((m) => m[1]);
    assert.equal(slugs.length, 8);
    for (const slug of slugs) assert.ok(REMOVED_GAME_IDS.has(slug), slug);
});

test('mahjong is gone: same list in code and in the database, no name or category left', () => {
    const sql = readFileSync('prisma/migrations/20261217120000_remove_mahjong_games/migration.sql', 'utf8');
    const list = sql.slice(sql.indexOf('ARRAY['), sql.indexOf(']) AS slug'));
    const slugs = [...list.matchAll(/'([^']+)'/g)].map((m) => m[1]).sort();
    const inCode = allPlayComboGames.filter((g) => g.category === 'mahjong').map((g) => g.id).sort();
    assert.equal(slugs.length, 129);
    assert.deepEqual(inCode, slugs);
    assert.deepEqual(playComboGames.filter((g) => /mah-?\s?jong|mahjon|majong/i.test(`${g.title} ${g.description}`)).map((g) => g.id), []);
    assert.ok(!PLAYCOMBO_CATEGORIES.some((c) => c.id === 'mahjong'));
    assert.ok(playComboGames.filter((g) => g.category === 'memory').length >= 20);
});
