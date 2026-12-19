/**
 * Studio insights (docs/nghiep-vu/35-so-lieu-gop-cho-studio.md): the 28-day
 * window, and the k = 10 threshold applied again after SQL so a cell under 10
 * players can never reach the page.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { INSIGHTS_K, insightsWindow, toCategories, toHours, toOwn } from '../../src/lib/studio/insights-math';

test('the window is the 28 whole Vietnam days before today', () => {
    assert.deepEqual(insightsWindow('2026-12-19'), { from: '2026-11-21', to: '2026-12-18' });
    assert.deepEqual(insightsWindow('2027-01-01'), { from: '2026-12-04', to: '2026-12-31' });
    assert.equal(INSIGHTS_K, 10);
});

test('a genre under 10 players or 3 games shows no number, whatever SQL sent', () => {
    const rows = toCategories([
        { category: 'puzzle', games: 4, players: BigInt(57), sessions: BigInt(95), rounds: BigInt(140), minutes_pp: '4.6', d1_pct: 47, d7_pct: 19 },
        { category: 'racing', games: 1, players: BigInt(55), sessions: BigInt(55), rounds: BigInt(110), minutes_pp: '4.0', d1_pct: 0, d7_pct: 0 },
        { category: 'quiz', games: 3, players: 9, sessions: 9, rounds: 9, minutes_pp: 1, d1_pct: 10, d7_pct: 5 },
    ]);
    assert.equal(rows[0].category, 'puzzle');
    assert.deepEqual(rows[0], { category: 'puzzle', games: 4, players: 57, sessions: 95, rounds: 140, minutesPerPlayer: 4.6, d1Pct: 47, d7Pct: 19 });
    for (const r of rows.slice(1)) {
        assert.equal(r.players, null, r.category);
        assert.equal(r.sessions, null);
        assert.equal(r.minutesPerPlayer, null);
        assert.equal(r.d1Pct, null);
        assert.equal(r.d7Pct, null);
    }
});

test('hour cells under 10 players stay empty; Monday is row 0', () => {
    const h = toHours([
        { dow: 1, hour: 20, players: BigInt(124), opens: BigInt(150) },
        { dow: 2, hour: 8, players: BigInt(3), opens: BigInt(3) },
        { dow: null, hour: 20, players: 124, opens: 150 },
        { dow: 7, hour: null, players: 12, opens: 40 },
        { dow: 9, hour: 30, players: 99, opens: 99 },
    ]);
    assert.equal(h.cells.length, 7);
    assert.equal(h.cells[0].length, 24);
    assert.equal(h.cells[0][20], 150);
    assert.equal(h.cells[1][8], null);
    assert.equal(h.byHour[20], 150);
    assert.equal(h.byDow[6], 40);
    assert.equal(h.cells.flat().filter((x) => x != null).length, 1);
});

test('own game: no median or percentile with fewer than 3 peers', () => {
    const own = toOwn(
        [
            { slug: 'st-aaaaaaaa', category: 'puzzle', metric: 'd1Pct', value: '60', peers: 3, median: '50', percentile: 67 },
            { slug: 'st-aaaaaaaa', category: 'puzzle', metric: 'players', value: '15', peers: 3, median: '12', percentile: 67 },
            { slug: 'st-bbbbbbbb', category: 'racing', metric: 'players', value: null, peers: 2, median: '40', percentile: 10 },
            { slug: 'st-bbbbbbbb', category: 'racing', metric: 'other', value: 1, peers: 9, median: 1, percentile: 1 },
        ],
        new Map([['st-aaaaaaaa', 'Game A']]),
    );
    assert.equal(own[0].title, 'Game A');
    assert.deepEqual(
        own[0].metrics.map((m) => m.key),
        ['players', 'd1Pct'],
    );
    assert.deepEqual(own[0].metrics[1], { key: 'd1Pct', value: 60, median: 50, percentile: 67, peers: 3 });
    assert.deepEqual(own[1].metrics, [{ key: 'players', value: null, median: null, percentile: null, peers: 2 }]);
});

test('the insights API and its types carry no personal fields', () => {
    const root = path.resolve(__dirname, '../..');
    for (const f of ['src/lib/studio/insights-math.ts', 'src/lib/studio/insights.ts', 'src/app/api/studio/insights/route.ts']) {
        const src = readFileSync(path.join(root, f), 'utf8');
        assert.doesNotMatch(src, /playerId|birthYear|email|userAgent|\bip\b/i, f);
    }
    const migration = readFileSync(path.join(root, 'prisma/migrations/20270115110000_studio_insights/migration.sql'), 'utf8');
    // Every function fixes search_path and is closed to the public roles.
    const fns = migration.match(/CREATE OR REPLACE FUNCTION/g)?.length ?? 0;
    assert.equal(migration.match(/SECURITY DEFINER SET search_path = ''/g)?.length, fns);
    assert.equal(migration.match(/REVOKE ALL ON FUNCTION/g)?.length, fns);
});
