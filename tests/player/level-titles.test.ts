import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LEVEL_FLOORS, MAX_LEVEL, levelForXp, levelProgress, levelTitleKey, xpForLevel } from '../../src/lib/gamification/rules';
import { translations } from '../../src/constants/translations';

test('nine levels: the number 1-9 is the level, each with one title (owner 18/12/2026)', () => {
    assert.equal(MAX_LEVEL, 9);
    assert.deepEqual([...LEVEL_FLOORS], [0, 100, 400, 1225, 2500, 4900, 9025, 15625, 25600]);
    assert.equal(levelForXp(0), 1);
    assert.equal(levelForXp(99), 1);
    assert.equal(levelForXp(100), 2);
    assert.equal(levelForXp(1224), 3);
    assert.equal(levelForXp(25600), 9);
    assert.equal(levelForXp(10_000_000), 9);
    for (let l = 1; l <= 9; l++) assert.equal(levelForXp(xpForLevel(l)), l);
    // Never down: more XP never gives a lower level.
    let last = 1;
    for (let xp = 0; xp < 30_000; xp += 37) {
        const l = levelForXp(xp);
        assert.ok(l >= last);
        last = l;
    }
});

test('the last level has a full bar and no next level', () => {
    const top = levelProgress(40_000);
    assert.equal(top.level, 9);
    assert.equal(top.progress, 1);
    const mid = levelProgress(250);
    assert.equal(mid.level, 2);
    assert.equal(mid.xpForNextLevel, 400);
    assert.equal(mid.progress, 0.5);
});

test('every level title exists in all 12 languages and stays free of religious-rank words', () => {
    const banned = /Thánh|Tông đồ|Thiên thần|Mục tử|Chúa|Saint|Apostle|Angel/i;
    for (const [code, cat] of Object.entries(translations)) {
        const c = cat as Record<string, string>;
        for (let l = 1; l <= 9; l++) {
            const title = c[levelTitleKey(l)];
            assert.ok(title, `${code} ${l}`);
            assert.doesNotMatch(title, banned);
        }
        assert.match(c['level.pair'], /\{level\}/);
        assert.match(c['level.pair'], /\{title\}/);
        assert.match(c['s12.strip.level'], /\{title\}/);
    }
    assert.equal(levelTitleKey(0), 'level.title.1');
    assert.equal(levelTitleKey(12), 'level.title.9');
});
