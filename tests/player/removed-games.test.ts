import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { REMOVED_GAME_IDS } from '@/src/data/playcombo';
import { allPlayComboGames, getPlayComboGame } from '@/src/data/playcombo-games';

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
