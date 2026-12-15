import test from 'node:test';
import assert from 'node:assert/strict';
import { createReadyGate } from '@/src/lib/player/ready';

test('a waiter before the first value gets it, in call order', async () => {
    const gate = createReadyGate<string>();
    const seen: string[] = [];
    const a = gate.ready().then((v) => seen.push(`a:${v}`));
    const b = gate.ready().then((v) => seen.push(`b:${v}`));
    assert.equal(gate.current, null);
    assert.deepEqual(seen, []);
    gate.set('guest');
    await Promise.all([a, b]);
    assert.deepEqual(seen, ['a:guest', 'b:guest']);
});

test('after the first value, ready() gives the latest one', async () => {
    const gate = createReadyGate<string>();
    gate.set('guest');
    gate.set('account');
    assert.equal(gate.current, 'account');
    assert.equal(await gate.ready(), 'account');
});

test('a waiter never gets an identity that was replaced before it ran', async () => {
    const gate = createReadyGate<string>();
    const waiting = gate.ready();
    gate.set('guest');
    gate.set('account');
    assert.equal(await waiting, 'account');
});
