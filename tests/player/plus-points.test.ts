/** Điểm công sức (docs/nghiep-vu/163): mốc, trần ngày, số dư, đổi món. */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { EMPTY_FACTS, progressOf, type ItemFacts, type ItemFacts as Facts } from '../../src/lib/chip-items/unlock';
import { ITEMS, type ItemDef } from '../../src/lib/chip-items/catalog';
import { PLUS_ITEMS } from '../../src/lib/plus-items/catalog';
import { MILESTONES, POINT_ITEMS, allocateDay, balance, canRedeem, reachedMilestones } from '../../src/lib/plus-points/points';

const facts = (p: Partial<ItemFacts>): ItemFacts => ({ ...EMPTY_FACTS, ...p });

test('doc 163 example: 10 games, stages 1–3, level 4 gives 50 points', () => {
    const f = facts({ gamesPlayed: 10, stagesDone: 3, level: 4 });
    const total = reachedMilestones(f, new Set()).reduce((s, m) => s + m.points, 0);
    assert.equal(total, 10 + 30 + 5 + 5);
});

test('each milestone key is unique and points are positive', () => {
    const keys = MILESTONES.map((m) => m.key);
    assert.equal(new Set(keys).size, keys.length);
    assert.ok(MILESTONES.every((m) => m.points > 0));
});

test('awarded milestones are not offered again', () => {
    const f = facts({ gamesPlayed: 10 });
    assert.deepEqual(reachedMilestones(f, new Set(['games-10'])), []);
});

test('daily cap: over the cap is deferred, not lost', () => {
    const reached = reachedMilestones(facts({ stagesDone: 10, level: 9 }), new Set());
    const { award, deferred } = allocateDay(reached, 0);
    const given = award.reduce((s, m) => s + m.points, 0);
    assert.ok(given <= 30);
    assert.equal(award.length + deferred.length, reached.length);
    let pending = deferred;
    for (let day = 0; pending.length && day < 10; day++) pending = allocateDay(pending, 0).deferred;
    assert.equal(pending.length, 0);
});

test('a day already at the cap awards nothing', () => {
    const reached = reachedMilestones(facts({ gamesPlayed: 30 }), new Set());
    const { award, deferred } = allocateDay(reached, 30);
    assert.equal(award.length, 0);
    assert.equal(deferred.length, reached.length);
});

test('balance never goes negative', () => {
    assert.equal(balance(20, 50), 0);
    assert.equal(balance(50, 20), 30);
});

test('redeem: only point items, never twice, never without enough points', () => {
    assert.deepEqual(canRedeem('cap-sport', new Set(), 999, 0), { ok: false, reason: 'not_point_item' });
    assert.deepEqual(canRedeem('bandana-helper', new Set(['bandana-helper']), 999, 0), { ok: false, reason: 'already_owned' });
    assert.deepEqual(canRedeem('bag-ledger', new Set(), 29, 0), { ok: false, reason: 'not_enough_points' });
    assert.deepEqual(canRedeem('bag-ledger', new Set(), 30, 0), { ok: true, price: 30 });
});

test('point items match doc 163 §7.1', () => {
    assert.deepEqual(Object.keys(POINT_ITEMS).sort(), ['bag-ledger', 'bandana-helper', 'group-flag', 'home-exercise-mat', 'home-piggy-bank', 'pal-sparrow', 'pal-squirrel']);
    assert.deepEqual(Object.values(POINT_ITEMS).sort((a, b) => a - b), [15, 20, 20, 25, 25, 25, 30]);
});

test('no point item is sold in Plus', () => {
    const sold = new Set(PLUS_ITEMS.map((i) => i.id));
    for (const id of Object.keys(POINT_ITEMS)) assert.ok(!sold.has(id), id);
});

test('the points module names no currency like Sao or Xu and no gamble words', () => {
    const src = readFileSync('src/lib/plus-points/points.ts', 'utf8').toLowerCase();
    for (const w of [' sao', ' xu', 'may mắn', 'trúng', 'chỉ còn', 'hết hạn']) assert.ok(!src.includes(w), w);
});

// ── Bạn đồng hành: bậc 2 và 3 lớn lên từ bậc 1 đã đổi điểm (docs/nghiep-vu/161 mục 4, item 9 và 10) ──

const item = (id: string): ItemDef => {
    const found = ITEMS.find((i) => i.id === id);
    if (!found) throw new Error(`no item ${id}`);
    return found;
};

test('a later pal stage needs its first stage, bought with points, and the games or bests', () => {
    const base = (f: Partial<Facts>) => ({ ...EMPTY_FACTS, ...f });
    // Squirrel: 40 games for stage 2, 60 for stage 3, and never without stage 1.
    assert.equal(progressOf(item('pal-squirrel-s2'), base({ gamesPlayed: 90 })).done, false);
    assert.equal(progressOf(item('pal-squirrel-s2'), base({ gamesPlayed: 39, redeemed: new Set(['pal-squirrel']) })).done, false);
    assert.equal(progressOf(item('pal-squirrel-s2'), base({ gamesPlayed: 40, redeemed: new Set(['pal-squirrel']) })).done, true);
    assert.equal(progressOf(item('pal-squirrel-s3'), base({ gamesPlayed: 59, redeemed: new Set(['pal-squirrel']) })).done, false);
    assert.equal(progressOf(item('pal-squirrel-s3'), base({ gamesPlayed: 60, redeemed: new Set(['pal-squirrel']) })).done, true);
    // Sparrow: counts personal bests, not games.
    assert.equal(progressOf(item('pal-sparrow-s2'), base({ personalBests: 25, gamesPlayed: 500, redeemed: new Set(['pal-sparrow']) })).done, true);
    assert.equal(progressOf(item('pal-sparrow-s2'), base({ personalBests: 24, redeemed: new Set(['pal-sparrow']) })).done, false);
    assert.equal(progressOf(item('pal-sparrow-s3'), base({ personalBests: 50, redeemed: new Set(['pal-squirrel']) })).done, false);
    assert.equal(progressOf(item('pal-sparrow-s3'), base({ personalBests: 50, redeemed: new Set(['pal-sparrow']) })).done, true);
});

test('every later pal stage points at a first stage that is bought with points', () => {
    for (const i of ITEMS) {
        if (i.unlock.kind !== 'grows') continue;
        assert.equal(i.kind, 'pal', i.id);
        assert.ok(POINT_ITEMS[i.unlock.from] !== undefined, `${i.id} needs a point item`);
        assert.ok(i.unlock.count > 0, i.id);
    }
});
