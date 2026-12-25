import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseGrowthReport, withRatios } from '../../src/lib/admin/growth';

test('K is first plays from links over active players; empty weeks read as unknown', () => {
    const w = withRatios({ week: '2026-12-14', active: 200, shareClicks: 80, firstPlays: 30, qualified: 12 });
    assert.equal(w.invitesPerActive, 0.4);
    assert.equal(w.conversion, 0.375);
    assert.equal(w.k, 0.15);
    assert.equal(w.kStrict, 0.06);
    // invites per player × conversion = K
    assert.ok(Math.abs((w.invitesPerActive ?? 0) * (w.conversion ?? 0) - (w.k ?? 0)) < 1e-12);
    const empty = withRatios({ week: '2026-12-07', active: 0, shareClicks: 0, firstPlays: 0, qualified: 0 });
    assert.equal(empty.k, null);
    assert.equal(empty.conversion, null);
});

test('the SQL report is normalised, string counts included', () => {
    const r = parseGrowthReport({
        today: '2026-12-16',
        weeks: [{ week: '2026-12-14', active: '3', shareClicks: 2, firstPlays: 1, qualified: 1 }],
        channels: [{ channel: 'zalo', clicks: 2, links: 1, opens: 4, firstPlays: 1, qualified: 1 }],
        retentionBySource: [{ key: 'link', players: 1, n1: 1, d1: 1, n7: 0, d7: 0, n30: 0, d30: 0 }],
        retentionByGame: null,
    });
    assert.equal(r.weeks[0].active, 3);
    assert.equal(r.weeks[0].k, 1 / 3);
    assert.equal(r.channels[0].opens, 4);
    assert.deepEqual(r.retentionByGame, []);
});
