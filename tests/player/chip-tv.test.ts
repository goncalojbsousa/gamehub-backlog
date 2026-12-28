/**
 * Tivi của Chip (docs/nghiep-vu/148): a shared film is card ids only, and the set's own
 * translator `L()` is never hidden by a local of the same name (it froze the end credits).
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const read = (file: string) => readFileSync(`public/chip-tv/${file}`, 'utf8');

function cards() {
    const window: Record<string, any> = {};
    vm.runInNewContext(read('js/cards.js'), { window, L: (vi: string) => vi, Math });
    return window.Cards;
}

test('a film code is four known cards; anything else is refused', () => {
    const c = cards();
    assert.equal(c.sentence('cat.hugs.cactus.park'), 'Con mèo ôm cây xương rồng ở công viên');
    for (const bad of ['', 'cat.hugs.cactus', 'cat.hugs.cactus.park.x', 'cat.hugs.cactus.hello', '<b>.hugs.cactus.park']) {
        assert.equal(c.pick(bad), null, bad);
    }
});

test('the same code gives the same extra beats', () => {
    const c = cards();
    const roll = () => c.seeded('chip.eats.cake.moon', () => [Math.random(), Math.random()]);
    assert.deepEqual(roll(), roll());
});

test('the end credits do not shadow the translator', () => {
    const source = read('js/simple.js');
    const credits = source.slice(source.indexOf('function creditLines'), source.indexOf('async function reel'));
    assert.doesNotMatch(credits, /\b(const|let|var)\s+L\b/);
});
