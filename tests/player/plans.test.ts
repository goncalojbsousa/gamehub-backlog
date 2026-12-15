import { test } from 'node:test';
import assert from 'node:assert/strict';
import { currentStage, mergeProgress, validate } from '../../src/lib/gamePlanProgress';
import { plansFromEvents } from '../../src/lib/player/planEvents';

test('the current stage is the first one not done', () => {
    assert.equal(currentStage([]), 1);
    assert.equal(currentStage([1]), 2);
    assert.equal(currentStage([1, 3]), 2);
    assert.equal(currentStage([1, 2, 3]), 4);
});

test('merging two devices keeps every finished stage', () => {
    const a = { v: 1 as const, term: 'logic', done: [1], current: 2, updated: 10 };
    const b = { v: 1 as const, term: '', done: [2, 3], current: 1, updated: 20 };
    assert.deepEqual(mergeProgress(a, b), { v: 1, term: 'logic', done: [1, 2, 3], current: 4, updated: 20 });
    assert.equal(mergeProgress(null, b), b);
    assert.equal(mergeProgress(a, null), a);
});

test('a malformed record is rejected', () => {
    assert.equal(validate({ v: 1, term: 'x', done: [5], current: 1, updated: 1 }), null);
    assert.equal(validate(null), null);
    assert.deepEqual(validate({ v: 1, term: 'x', done: [2, 1, 2], current: 3, updated: 1 })?.done, [1, 2]);
});

test('plans are rebuilt from plan_stage_done events, newest first', () => {
    const out = plansFromEvents([
        { props: { termKey: 'abc', term: 'puzzle', stage: 1 }, at: 100 },
        { props: { termKey: 'abc', stage: '2' }, at: 200 },
        { props: { termKey: 'zzz', term: 'race', stage: 3 }, at: 300 },
        { props: { termKey: 'BAD!', stage: 1 }, at: 400 },
        { props: { termKey: 'abc', stage: 9 }, at: 500 },
        { props: null, at: 600 },
    ]);
    assert.deepEqual(out.map((r) => r.hash), ['zzz', 'abc']);
    assert.deepEqual(out[1].progress, { v: 1, term: 'puzzle', done: [1, 2], current: 3, updated: 200 });
    assert.equal(out[0].progress.current, 1);
});
