import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { searchArcadeGames } from '../../src/lib/searchArcade';

const titles = (q: string) => searchArcadeGames(q, 1000).map((g) => g.title);

test('Vietnamese words find games with English titles, with or without accents', () => {
    for (const [q, title] of [
        ['bóng rổ', 'Basketball Stars'], ['bong da', 'Football Masters'], ['cờ vua', 'Chess Master 3D'], ['nấu ăn', 'Cooking Korean Lesson'],
        ['câu cá', "Let's go fishing"], ['xếp hình', 'Jigsaw Collections'], ['khủng long', 'Dinosaur Runner 3D'], ['game bóng rổ', 'Basketball Stars'],
        ['máy bay', 'Airplane Pilot Simulator'], ['giáng sinh', 'Jewel Christmas Mania'], ['dò mìn', 'Minesweeper'],
    ]) {
        assert.ok(titles(q).includes(title), `${q} → ${titles(q).slice(0, 5)}`);
        assert.deepEqual(titles(q), titles(q.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd')), q);
    }
});

test('a short word is not read inside a longer one', () => {
    assert.ok(!titles('mèo').some((t) => /catch|category/i.test(t)));
    assert.ok(titles('mèo').some((t) => /\bcats?\b/i.test(t)));
    assert.ok(titles('vẽ').length < 60, `vẽ: ${titles('vẽ').length}`);
    assert.ok(!titles('xe đạp').includes('Bus Driver Simulator 3D'));
    assert.deepEqual(titles('kiến').slice(0, 1), ['Ant Colony']);
});

test('a category name in any language lists the category', () => {
    for (const q of ['Đua xe', 'Racing', 'Carreras', '레이싱']) assert.ok(titles(q).length >= 15, `${q}: ${titles(q).length}`);
});

test('titles come first, typos are forgiven, nonsense finds nothing', () => {
    assert.equal(titles('cut the rope')[0].toLowerCase().startsWith('cut the rope'), true);
    assert.ok(titles('baskteball').some((t) => /basketball/i.test(t)));
    assert.ok(titles('minesweper').includes('Minesweeper'));
    assert.deepEqual(titles('qzxwv'), []);
    assert.deepEqual(titles('a'), []);
});

test('"hai người" lists the games for two on one device', () => {
    assert.ok(titles('hai người chơi').includes('Ludo Legend'));
    assert.ok(titles('hai người chơi').length >= 12);
});
