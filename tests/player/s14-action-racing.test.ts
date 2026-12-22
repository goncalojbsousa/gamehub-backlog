import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { minAge } from '../../src/data/age-ratings';
import { isRemovedGame } from '../../src/data/playcombo';
import { allPlayComboGames, gamesByCategory, isSelectedGame } from '../../src/data/playcombo-games';
import { searchArcadeGames } from '../../src/lib/searchArcade';
import { BLOCK } from '../../tools/catalog/block.mjs';
import { ACTION_RACING, LEAVE_OUT } from '../../tools/catalog/editorial.mjs';

/**
 * S14 (17/12/2026): a teen searched "bắn súng" and found nothing, and the racing
 * shelf had 20 games. These are the racing and action games added for them.
 */
const picks = ACTION_RACING as Array<[id: string, gamepix: string, category: string]>;
const byId = new Map(allPlayComboGames.map((g) => [g.id, g]));

test('every S14 game is in the catalogue, selected, from GamePix, with a cover and a real description', () => {
    assert.ok(picks.length >= 30 && picks.length <= 80, String(picks.length));
    assert.equal(new Set(picks.map(([id]) => id)).size, picks.length);
    for (const [id, ns, category] of picks) {
        const g = byId.get(id);
        assert.ok(g, id);
        assert.ok(isSelectedGame(id) && !isRemovedGame(g), id);
        assert.equal(g.category, category, id);
        assert.equal(g.url, `https://play.gamepix.com/${ns}/embed?sid=NNO65`);
        assert.match(g.image, /^https:\/\/img\.gamepix\.com\/games\//);
        assert.ok(g.description.length >= 80, id);
        assert.ok(['racing', 'shooter', 'arcade'].includes(category), id);
    }
});

test('no S14 game is a duplicate of a game already shown', () => {
    const fold = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    const shown = allPlayComboGames.filter((g) => isSelectedGame(g.id));
    const titles = shown.map((g) => fold(g.title));
    assert.equal(new Set(titles).size, titles.length);
    const urls = shown.map((g) => g.url);
    assert.equal(new Set(urls).size, urls.length);
});

test('no gambling, gore, horror, brand copy or game left out on reading', () => {
    // Words like "shoot" are what this batch is about; everything else in the block list applies.
    const HARSH = /\b(kill\w*|blood\w*|gore|sniper|gangster|mafia|terroris\w*|murder\w*|crime|horror|zombies?|massacre|slaughter|assassin\w*|fps|guns?|rifle|warfare|army|soldier\w*|prison|thief|robber\w*|police|cops?|ww ?2|world war|1945|1917|casino|bet|bets|betting|gambl\w*|jackpot|nft|crypto\w*|bitcoin)\b/i;
    for (const [id, ns] of picks) {
        const g = byId.get(id)!;
        const text = `${g.title} ${g.description}`;
        for (const [why, re] of BLOCK as Array<[string, RegExp]>) assert.doesNotMatch(text, re, `${g.title}: ${why}`);
        assert.doesNotMatch(text, HARSH, g.title);
        assert.ok(!LEAVE_OUT.has(ns), g.title);
    }
});

test('shooters ask for 12+, racing is for everyone', () => {
    for (const [id, , category] of picks) {
        const g = byId.get(id)!;
        assert.equal(minAge(g), category === 'shooter' ? 12 : 0, g.title);
    }
});

test('the shelves teens asked for are fuller', () => {
    assert.ok(gamesByCategory('racing').length >= 40, String(gamesByCategory('racing').length));
    // 18/12/2026: nine alien shooters left with rule A8, so the shooter shelf is smaller again.
    assert.ok(gamesByCategory('shooter').length >= 8, String(gamesByCategory('shooter').length));
});

test('Vietnamese words find the action and racing games', () => {
    const ids = (q: string) => searchArcadeGames(q, 1000).map((g) => g.id);
    const shooters = new Set(picks.filter(([, , c]) => c === 'shooter').map(([id]) => id));
    for (const q of ['bắn súng', 'game bắn súng', 'bắn nhau', 'ban sung']) {
        const found = ids(q);
        assert.ok(found.length >= 8, `${q}: ${found.length}`);
        assert.ok(found.every((id) => shooters.has(id)), q);
    }
    assert.ok(ids('đua xe').length >= 40);
    assert.ok(ids('hành động').some((id) => shooters.has(id)) && ids('hành động').some((id) => byId.get(id)!.category === 'racing'));
    assert.deepEqual(ids('xe tăng').sort(), ['fighting-vehicles-arena', 'g9k-organ-tank', 'tiny-crash-fighters-pro']);
    assert.ok([...shooters].every((id) => ids('phi thuyền').includes(id)));
    assert.ok(ids('đối kháng').includes('fight-bros'));
});

test('the S14 migration gives every game its curation row', () => {
    const sql = readFileSync('prisma/migrations/20270103090000_s14_action_racing/migration.sql', 'utf8');
    const rows = new Map([...sql.matchAll(/^ {4}\('([a-z0-9-]+)', '([^']+)'/gm)].map((m) => [m[1], m[2]]));
    for (const [id, , category] of picks) assert.equal(rows.get(id), category === 'shooter' ? '12+' : 'ALL', id);
    // The migration also seeded the nine alien shooters removed on 18/12/2026 (rule A8).
    assert.equal(rows.size, picks.length + 9);
});
