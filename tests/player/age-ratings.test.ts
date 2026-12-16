import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { minAge } from '../../src/data/age-ratings';
import { playComboGames } from '../../src/data/playcombo-games';
import { isRemovedGame } from '../../src/data/playcombo';
import { safeAge } from '../../src/lib/player/age';

const byId = new Map(playComboGames.map((g) => [g.id, g]));

test('shooters are 12+, realistic or gory ones 16+, puzzles for all', () => {
    assert.equal(minAge(byId.get('2g8thh0kb')!), 12);
    assert.equal(minAge(byId.get('iuslvwfp8')!), 16);
    assert.equal(minAge(byId.get('memory-emoji')!), 0);
    for (const g of playComboGames) if (g.category === 'shooter') assert.ok(minAge(g) >= 12, g.title);
});

test('an admin rating can raise the age but never lower it', () => {
    assert.equal(minAge(byId.get('memory-emoji')!, '18+'), 18);
    assert.equal(minAge(byId.get('iuslvwfp8')!, 'ALL'), 16);
});

test('age is counted on the safe side', () => {
    assert.equal(safeAge(2014, 2026), 11);
    assert.equal(safeAge(2013, 2026), 12);
});

test('no title in the catalogue names gambling, and case opening is out', () => {
    assert.equal(byId.has('stand-modes-and-cases-3d'), false);
    assert.equal(isRemovedGame({ id: 'stand-modes-and-cases-3d', category: 'shooter' } as never), true);
    const gambling = /casino|poker|\bslots?\b|roulette|blackjack|jackpot|\bbet(ting|s)?\b|gambl|lotter|mahjong|bingo|baccarat|pachinko|plinko/i;
    assert.deepEqual(playComboGames.filter((g) => gambling.test(g.title)).map((g) => g.title), []);
});
