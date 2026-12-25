import assert from 'node:assert/strict';
import { test } from 'node:test';
import { activeNav } from '@/src/lib/activeNav';
import { pageWindow } from '@/src/lib/paginate';
import { SHELF_SIZE, catalogueLists, catalogueShelves } from '@/src/lib/shelves/home';

test('page numbers: ends always shown, gaps marked, a one-page gap filled in', () => {
    assert.deepEqual(pageWindow(1, 1, 1), [1]);
    assert.deepEqual(pageWindow(1, 3, 0), [1, 2, 3]);
    assert.deepEqual(pageWindow(1, 28, 0), [1, null, 28]);
    assert.deepEqual(pageWindow(3, 28, 0), [1, 2, 3, null, 28]);
    assert.deepEqual(pageWindow(14, 28, 0), [1, null, 14, null, 28]);
    assert.deepEqual(pageWindow(14, 28, 2), [1, null, 12, 13, 14, 15, 16, null, 28]);
    assert.deepEqual(pageWindow(28, 28, 0), [1, null, 28]);
    for (let page = 1; page <= 28; page++) assert.ok(pageWindow(page, 28, 0).length <= 5, `page ${page} fits a phone`);
});

test('a shelf page holds every game of the shelf and opens like its rail', () => {
    const lists = catalogueLists('16+');
    for (const shelf of catalogueShelves('16+').shelves) {
        const whole = lists[shelf.id]!;
        assert.equal(new Set(whole).size, whole.length, `${shelf.id}: no repeats`);
        assert.deepEqual(whole.slice(0, SHELF_SIZE), shelf.games.slice(0, SHELF_SIZE).map((g) => g.slug), shelf.id);
    }
    assert.ok(lists.quick!.length > SHELF_SIZE * 2, 'more than the rail shows');
});

test('the menu entry of the page being viewed', () => {
    assert.equal(activeNav('/'), '/');
    assert.equal(activeNav('/play/g9k-2048'), '/play');
    assert.equal(activeNav('/games'), '/play');
    assert.equal(activeNav('/events'), '/events');
    assert.equal(activeNav('/events/christmas-2026'), '/events');
    assert.equal(activeNav('/daily'), '/daily');
    assert.equal(activeNav('/playground'), '/playground');
    // No PC/console entry since 17/12/2026: a /game page belongs to no menu entry.
    assert.equal(activeNav('/game/hades'), null);
    assert.equal(activeNav('/gamification'), '/gamification');
    assert.equal(activeNav('/friends/abc'), '/friends');
    assert.equal(activeNav('/family'), '/family');
    assert.equal(activeNav('/user/settings'), null);
    assert.equal(activeNav(null), null);
});
