/** Control chips come only from what a description says plainly. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { controlsFor } from '../../src/lib/catalog/controls';

test('reads keys, mouse and touch', () => {
    assert.deepEqual(controlsFor('Use the arrow keys to move and press space to jump.'), ['arrows', 'space']);
    assert.deepEqual(controlsFor('Click or tap the bubbles.'), ['mouse', 'touch']);
    assert.deepEqual(controlsFor('Move with WASD, aim with the mouse.'), ['wasd', 'mouse']);
    assert.deepEqual(controlsFor('Drag and drop the blocks.'), ['drag']);
});

test('reads the Vietnamese of own games', () => {
    assert.deepEqual(controlsFor('Vuốt để dồn ô, hai ô giống nhau ghép thành một.'), ['touch']);
});

test('ignores settings that only share a word', () => {
    assert.deepEqual(controlsFor('A space shooter in outer space.'), []);
    assert.deepEqual(controlsFor('Win the drag race and add a touch of style.'), []);
    assert.deepEqual(controlsFor(''), []);
    assert.deepEqual(controlsFor(undefined), []);
});
