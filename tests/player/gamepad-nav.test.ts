/** Gamepad focus moves to the nearest element in the pushed direction. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { nearest } from '../../src/lib/perf/gamepad-nav';

// DOMRect is a browser class; nearest() only reads its four numbers.
class Rect {
    constructor(public left: number, public top: number, public width: number, public height: number) {}
}

const card = (name: string, left: number, top: number) => ({ el: name as unknown as Element, rect: new Rect(left, top, 100, 100) as unknown as DOMRect });
// A 3 × 2 grid of cards, 120 px apart.
const grid = [card('a', 0, 0), card('b', 120, 0), card('c', 240, 0), card('d', 0, 120), card('e', 120, 120), card('f', 240, 120)];
const at = (name: string) => grid.find((c) => (c.el as unknown as string) === name)!.rect;
const others = (name: string) => grid.filter((c) => (c.el as unknown as string) !== name);

test('right and left stay on the row', () => {
    assert.equal(nearest(at('a'), 'right', others('a')), 'b');
    assert.equal(nearest(at('c'), 'left', others('c')), 'b');
});

test('down and up stay in the column', () => {
    assert.equal(nearest(at('b'), 'down', others('b')), 'e');
    assert.equal(nearest(at('f'), 'up', others('f')), 'c');
});

test('nothing beyond the edge', () => {
    assert.equal(nearest(at('c'), 'right', others('c')), null);
    assert.equal(nearest(at('a'), 'up', others('a')), null);
});
