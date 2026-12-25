import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { isRemovedGame } from '../../src/data/playcombo';
import { allPlayComboGames } from '../../src/data/playcombo-games';
import { BLOCK } from '../../tools/catalog/block.mjs';

/**
 * Owner rule of 18/12/2026 (docs/quy-tac/02-noi-dung-an-toan.md A8): the site never mentions aliens,
 * UFOs or mysterious phenomena that were never verified, in its own words or in a game it shows.
 */
const LORE = (BLOCK as Array<[string, RegExp]>).find(([why]) => why === 'unverified lore')![1];

test('no game the site shows names aliens, UFOs or haunted places', () => {
    const shown = allPlayComboGames.filter((g) => !isRemovedGame(g));
    const hits = shown.filter((g) => LORE.test(`${g.title} ${g.description}`)).map((g) => g.id);
    assert.deepEqual(hits, []);
});

test('the Vietnamese and English text never mentions them either', () => {
    const VI = /ngoài hành tinh|UFO|đĩa bay|nhà ma|siêu nhiên|huyền bí|kỳ bí|tam giác Bermuda/i;
    for (const lang of ['vi', 'en']) {
        const text = readFileSync(`src/constants/i18n/${lang}.ts`, 'utf8');
        assert.doesNotMatch(text, VI, lang);
        assert.doesNotMatch(text, LORE, lang);
    }
});

test('A8: a search about aliens or UFOs finds no game', async () => {
    const { searchArcadeGames } = await import('../../src/lib/searchArcade');
    const { isUnverifiedLoreQuery } = await import('../../src/lib/search/lore');
    for (const q of ['người ngoài hành tinh', 'nguoi ngoai hanh tinh', 'UFO', 'alien shooter', 'đĩa bay', 'nhà ma']) {
        assert.equal(isUnverifiedLoreQuery(q), true, q);
        assert.deepEqual(searchArcadeGames(q), [], q);
    }
    for (const q of ['hành tinh', 'không gian', 'robot', 'space', 'đua xe']) assert.equal(isUnverifiedLoreQuery(q), false, q);
});
