import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { isOwnGame, OWN_GAME_SKILLS, ownGames } from '../../src/data/own-games';

// Chip Khoan Lòng Đất: luật, bản đồ cố định, chữ, tệp. docs/nghiep-vu/150-chip-khoan-long-dat.md
const ID = 'g9k-chip-drill', DIR = 'public/g/chip-drill/';
const CODES = ['vi', 'en', 'zh', 'es', 'hi', 'ar', 'fr', 'pt', 'ru', 'ja', 'ko', 'it'];
const C = createRequire(import.meta.url)('../../' + DIR + 'core.js');
const words = Object.fromEntries(CODES.map((c) => { let t!: Record<string, string | string[]>; new Function('DrillText', readFileSync(`${DIR}locales/${c}.js`, 'utf8'))((x: typeof t) => { t = x; }); return [c, t]; }));

test('the game is in the catalogue with its files and cover', () => {
    assert.ok(isOwnGame(ID));
    assert.equal(ownGames.find((g) => g.id === ID)!.title, words.vi.title);
    assert.deepEqual(OWN_GAME_SKILLS[ID], ['LOGIC', 'MATH']);
    for (const f of ['index.html', 'game.css', 'core.js', 'art.js', 'game.js', 'licenses.txt']) assert.ok(existsSync(DIR + f), f);
    for (const f of ['.png', '.webp', '-320.webp']) assert.ok(existsSync(`public/g/covers/chip-drill${f}`), f);
});

test('every language has every word', () => {
    for (const c of CODES) {
        assert.deepEqual(Object.keys(words[c]), Object.keys(words.vi), c);
        assert.equal(words[c].layers.length, C.LAYERS.length, c);
        assert.equal(words[c].ores.length, Object.keys(C.VALUE).length, c);
        assert.equal(words[c].facts.length, Object.keys(C.VALUE).length, c);
    }
});

test('a shaft is the same map for everyone', () => {
    for (let i = 0; i < C.SHAFTS; i++) assert.deepEqual(C.create(i).map, C.create(i).map);
    assert.notDeepEqual(C.create(0).map, C.create(1).map);
});

test('moves cost battery, a full bag blocks more ore, stations sell and only there can you buy', () => {
    const g = C.create(0);
    assert.equal(C.move(g, 0, -1), null);
    assert.equal(C.buy(g, 'battery'), false);
    g.map[1][3] = { ore: 'quartz' };
    C.move(g, 0, 1);
    assert.deepEqual(g.bag, ['quartz']);
    assert.ok(g.energy < 70);
    g.bag = Array(C.capacity(g)).fill('quartz');
    g.map[2][3] = { ore: 'quartz' };
    assert.deepEqual(C.move(g, 0, 1), { full: true });
    g.y = C.BAND - 1;
    g.energy = 20;
    assert.equal(C.move(g, 0, 1).station, C.BAND);
    assert.equal(g.coins, 60);
    assert.equal(C.buy(g, 'battery'), true);
    assert.equal(g.coins, 20);
});

test('an empty battery ends the run and unsold ore does not count', () => {
    const g = C.create(0);
    g.energy = 1;
    g.map[1][3] = { ore: 'quartz' };
    C.move(g, 0, 1);
    assert.equal(g.over, 'empty');
    assert.equal(C.score(g), 5);
    assert.equal(C.move(g, 0, 1), null);
});

/** Cheapest way to the next station, buying what it can: proves each shaft can be finished. */
test('every shaft can be finished by planning the route', () => {
    for (let s = 0; s < C.SHAFTS; s++) {
        const g = C.create(s);
        while (!g.over) {
            const goal = (Math.floor(g.y / C.BAND) + 1) * C.BAND;
            const best = new Map<string, number>([[`${g.x},${g.y}`, 0]]);
            const queue: [number, number, number, number[] | null][] = [[0, g.x, g.y, null]];
            let first: number[] | null = null;
            while (queue.length && !first) {
                queue.sort((a, b) => a[0] - b[0]);
                const [d, x, y, step] = queue.shift()!;
                if (y === goal) { first = step; break; }
                for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
                    const nx = x + dx, ny = y + dy, key = `${nx},${ny}`;
                    if (nx < 0 || nx >= C.W || ny < goal - C.BAND || ny > C.DEPTH) continue;
                    const nd = d + C.cost(g, nx, ny);
                    if (!best.has(key) || best.get(key)! > nd) { best.set(key, nd); queue.push([nd, nx, ny, step ?? [dx, dy]]); }
                }
            }
            const move = C.move(g, first![0], first![1]);
            if (move.full) g.bag = [];
            else if (move.station) for (const what of ['battery', 'drill', 'bag']) C.buy(g, what);
        }
        assert.equal(g.over, 'win', `shaft ${s + 1}`);
    }
});
