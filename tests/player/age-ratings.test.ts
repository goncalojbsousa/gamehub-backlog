import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { minAge } from '../../src/data/age-ratings';
import { allPlayComboGames, playComboGames } from '../../src/data/playcombo-games';
import { isRemovedGame } from '../../src/data/playcombo';
import { assembleShelves, catalogueLists } from '../../src/lib/shelves/home';
import { PROMOTED_AGE } from '../../src/data/age-ratings';
import { buildGamePlan } from '../../src/lib/gamePlan';
import { safeAge } from '../../src/lib/player/age';

const byId = new Map(allPlayComboGames.map((g) => [g.id, g]));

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
    assert.equal(playComboGames.some((g) => g.id === 'stand-modes-and-cases-3d'), false);
    assert.equal(isRemovedGame({ id: 'stand-modes-and-cases-3d', category: 'shooter' } as never), true);
    const gambling = /casino|poker|\bslots?\b|roulette|blackjack|jackpot|\bbet(ting|s)?\b|gambl|lotter|mahjong|bingo|baccarat|pachinko|plinko/i;
    assert.deepEqual(playComboGames.filter((g) => gambling.test(g.title)).map((g) => g.title), []);
});

test('the home page and play plans never put a 16+ game forward', () => {
    const slugs = Object.values(catalogueLists(PROMOTED_AGE)).flat();
    assert.ok(slugs.length > 100);
    assert.deepEqual(slugs.filter((s) => minAge(byId.get(s!)!) >= 16), []);
    for (const wish of ['bắn súng hành động', 'phản xạ nhanh', 'sniper']) {
        const plan = JSON.stringify(buildGamePlan(wish));
        for (const g of playComboGames) if (minAge(g) >= 16) assert.equal(plan.includes(`"id":"${g.id}"`), false, g.title);
    }
});

test('a game the admin left on "ALL" still carries its age floor', () => {
    const row = (gameSlug: string) => ({ gameSlug, shelf: 'SHELF', ageRating: 'ALL', primarySkill: 'LOGIC', secondarySkill: null, hasResultSdk: false, updatedAt: new Date(0) });
    const featured = (gameSlug: string) => ({ ...row(gameSlug), shelf: 'FEATURED' }); // not in the selection: only an admin can put it up
    const four = playComboGames.filter((g) => g.category === 'puzzle').slice(0, 4).map((g) => row(g.id));
    const shelves = assembleShelves([...four, featured('iuslvwfp8'), featured('2g8thh0kb')], { q: new Map(), rounds: new Map(), medianRoundMs: new Map() }, new Date(), PROMOTED_AGE);
    const brain = shelves.find((s) => s.id === 'brain')!.games;
    assert.equal(brain.some((g) => g.slug === 'iuslvwfp8'), false);
    assert.equal(brain.find((g) => g.slug === '2g8thh0kb')?.age, '12+');
});
