import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { RAIL_LEAD, spreadLeads } from '../../src/lib/shelves/shared';

const g = (...ids: string[]) => ids.map((id) => ({ id }));
const ids = (rail: { id: string }[]) => rail.map((x) => x.id);

test('a game leads at most one home rail (owner 18/12/2026: three shelves opened with the same games)', () => {
    // Live data shape: the own games score highest on every need shelf.
    const quick = g('math', '2048', 'plow', 'snow', 'right', 'ball', 'jewel', 'flags');
    const brain = g('math', '2048', 'snow', 'sudoku', 'battle', 'emoji', 'jewel', 'oan', 'fruit', 'caro');
    const friends = g('math', '2048', 'plow', 'snow', 'sudoku', 'oan', 'tower', 'caro', 'star', 'mines', 'fold');
    const [q, b, f] = spreadLeads([quick, brain, friends]);
    assert.deepEqual(ids(q), ids(quick));
    assert.deepEqual(ids(b).slice(0, 4), ['sudoku', 'battle', 'emoji', 'jewel']);
    assert.deepEqual(ids(f).slice(0, 3), ['tower', 'caro', 'star']);
    // Nothing is dropped, nothing is added.
    assert.deepEqual([...ids(b)].sort(), [...ids(brain)].sort());
    assert.deepEqual([...ids(f)].sort(), [...ids(friends)].sort());
    // The first cards of every rail are all different games.
    const leads = [q, b, f].flatMap((r) => ids(r).slice(0, 2));
    assert.equal(new Set(leads).size, leads.length);
});

test('a fixed (ranked) rail keeps its order but still counts as seen', () => {
    const [top, next] = spreadLeads([g('a', 'b', 'c'), g('a', 'd', 'b', 'e')], [true]);
    assert.deepEqual(ids(top), ['a', 'b', 'c']);
    assert.deepEqual(ids(next), ['d', 'e', 'a', 'b']);
    assert.equal(RAIL_LEAD, 6);
});

test('the home spreads its rails and lets phone rails run to the screen edge', () => {
    const src = readFileSync(new URL('../../src/components/home/home-shelves.tsx', import.meta.url), 'utf8');
    assert.match(src, /spreadLeads\(/);
    assert.doesNotMatch(src, /games=\{lobby\.together\}|games=\{because\}/);
    const rail = readFileSync(new URL('../../src/components/home/game-rail.tsx', import.meta.url), 'utf8');
    assert.match(rail, /max-sm:-mx-4/);
});
