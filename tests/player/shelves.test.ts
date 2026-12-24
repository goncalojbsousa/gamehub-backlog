import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ageAllowed, catalogueLists, catalogueShelves, SHELF_SIZE, type ShelfGame } from '../../src/lib/shelves/home';
import { ownGames, RETIRED_OWN_GAMES } from '../../src/data/own-games';
import { DISCOVERY_SLOTS, orderShelf, skillWeights, taste } from '../../src/lib/shelves/taste';

const game = (slug: string, skills: string[], q: number | null = null): ShelfGame => ({ slug, q, trend: 0, fresh: 0, skills, age: 'ALL', rank: 0 });

test('age limits keep older ratings out', () => {
    assert.equal(ageAllowed('ALL', 'ALL'), true);
    assert.equal(ageAllowed('12+', 'ALL'), false);
    assert.equal(ageAllowed('12+', '16+'), true);
    assert.equal(ageAllowed('18+', '16+'), false);
});

test('catalogue fallback builds need shelves without hidden card games or 18+', () => {
    const data = catalogueShelves('16+');
    assert.equal(data.source, 'catalogue');
    const ids = data.shelves.map((s) => s.id);
    assert.ok(ids.includes('quick') && ids.includes('brain'));
    // Only Game9K's own games send scores.
    const friends = data.shelves.find((s) => s.id === 'friends')!;
    const own = ownGames.map((g) => g.id).filter((id) => !RETIRED_OWN_GAMES.has(id));
    assert.deepEqual([...catalogueLists('16+').friends!].sort(), [...own].sort(), '"see all" has every one of them');
    // The home page sends at most two shelves' worth; with the 49th own game (25/12/2026) that is no longer all of them.
    assert.equal(friends.games.length, Math.min(own.length, SHELF_SIZE * 2)); assert.ok(friends.games.every((g) => own.includes(g.slug)));
    const brain = data.shelves.find((s) => s.id === 'brain')!;
    assert.ok(brain.games.every((g) => ['MEMORY', 'LOGIC', 'MATH'].includes(g.skills[0])));
    assert.ok(data.shelves.every((s) => s.games.every((g) => g.age !== '18+')));
    const shooterOutForKids = catalogueShelves('ALL').shelves.every((s) => s.games.every((g) => g.age === 'ALL'));
    assert.ok(shooterOutForKids);
});

test('taste is neutral without play and follows played skills', () => {
    assert.equal(taste(game('a', ['LOGIC']), new Map()), 0.5);
    const w = skillWeights([{ skills: ['MEMORY', 'LOGIC'], rounds: 10 }, { skills: ['REFLEX'], rounds: 2 }]);
    assert.equal(w.get('MEMORY'), 1);
    assert.ok(taste(game('m', ['MEMORY']), w) > taste(game('r', ['REFLEX']), w));
});

test('ordering puts taste first, keeps the size, and is stable per seed', () => {
    const games = [
        ...Array.from({ length: 30 }, (_, i) => game(`r${String(i).padStart(2, '0')}`, ['REFLEX'])),
        ...Array.from({ length: 30 }, (_, i) => game(`m${String(i).padStart(2, '0')}`, ['MEMORY'])),
    ];
    const w = skillWeights([{ skills: ['MEMORY'], rounds: 5 }]);
    const a = orderShelf(games, w, SHELF_SIZE, 'p:2026-12-15:brain');
    const b = orderShelf(games, w, SHELF_SIZE, 'p:2026-12-15:brain');
    assert.equal(a.length, SHELF_SIZE);
    assert.deepEqual(a.map((g) => g.slug), b.map((g) => g.slug));
    assert.equal(new Set(a.map((g) => g.slug)).size, SHELF_SIZE);
    const discovery = new Set(DISCOVERY_SLOTS);
    a.forEach((g, i) => {
        if (!discovery.has(i)) assert.ok(g.slug.startsWith('m'), `slot ${i} should follow taste`);
    });
});

test('E2: trial games take the discovery slots before high-Q games', () => {
    const games = [
        ...Array.from({ length: 30 }, (_, i) => game(`m${String(i).padStart(2, '0')}`, ['MEMORY'], 80)),
        ...Array.from({ length: 10 }, (_, i) => game(`h${i}`, ['REFLEX'], 90)),
        { ...game('t0', ['REFLEX']), trial: true },
        { ...game('t1', ['REFLEX']), trial: true },
    ];
    const w = skillWeights([{ skills: ['MEMORY'], rounds: 5 }]);
    const out = orderShelf(games, w, SHELF_SIZE, 'p:2026-12-16:quick');
    assert.equal(out.length, SHELF_SIZE);
    const picks = DISCOVERY_SLOTS.map((i) => out[i].slug);
    // Two trial games fill the first two discovery slots; the third falls back to a Q ≥ 65 game.
    assert.deepEqual(picks.slice(0, 2).sort(), ['t0', 't1']);
    assert.ok(!picks[2].startsWith('t'));
    assert.ok((games.find((g) => g.slug === picks[2])?.q ?? 0) >= 65);
});

test('A5 category order: Q, then P, then name; hidden games left out', async () => {
    const { sortCategory, parseSort } = await import('../../src/lib/shelves/category');
    const games = [
        { id: 'a', title: 'Zeta' },
        { id: 'b', title: 'Alpha' },
        { id: 'c', title: 'Beta' },
        { id: 'd', title: 'Gamma' },
        { id: 'e', title: 'Hidden' },
    ];
    const s = { q: { c: 70, d: 90 }, panel: { a: 99 }, rounds: { b: 50, a: 10 }, hidden: ['e'] };
    assert.deepEqual(sortCategory(games, 'q', s).map((g) => g.id), ['d', 'c', 'a', 'b']);
    assert.deepEqual(sortCategory(games, 'new', s).map((g) => g.id), ['a', 'b', 'c', 'd']);
    assert.deepEqual(sortCategory(games, 'popular', s).map((g) => g.id), ['b', 'a', 'c', 'd']);
    assert.equal(parseSort('popular'), 'popular');
    assert.equal(parseSort('nope'), 'q');
});
