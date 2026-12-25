import test from 'node:test';
import assert from 'node:assert/strict';
import { mergePlayed } from '../../src/lib/player/played-merge';

test('played games: one row per game, rounds added up, newest first', () => {
    const at = (d: string) => new Date(`${d}T00:00:00Z`);
    const out = mergePlayed([
        { gameSlug: 'a', rounds: 2, lastPlayedAt: at('2026-12-01') },
        { gameSlug: 'b', rounds: 1, lastPlayedAt: at('2026-12-03') },
        { gameSlug: 'a', rounds: 5, lastPlayedAt: at('2026-12-04') },
    ]);
    assert.deepEqual(out.map((g) => [g.gameSlug, g.rounds]), [['a', 7], ['b', 1]]);
    assert.equal(out[0].lastPlayedAt.toISOString(), '2026-12-04T00:00:00.000Z');
});
