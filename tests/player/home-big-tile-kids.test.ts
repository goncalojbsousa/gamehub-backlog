import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { blockedForMinors } from '../../src/lib/catalog/minor-blocked';
import { buildLobby } from '../../src/lib/shelves/lobby';

/**
 * The home page's big tile for a player known to be under 18 (EMB-1, src/lib/catalog/minor-blocked.ts).
 * Outside a season the tile is the day's pick, a GamePix frame such a player never gets: without a
 * stand-in they saw the tile, tapped it, and met "Game này chưa dành cho bạn" (found 30/12/2026).
 */
const read = (f: string) => readFileSync(join(process.cwd(), f), 'utf8');

test('home big tile: when the pick is a blocked frame, one of our own games stands in for under-18s', () => {
    for (let d = 1; d <= 29; d++) {
        const day = `2027-01-${String(d).padStart(2, '0')}`;
        const { pick, kidPick } = buildLobby(day);
        assert.ok(pick, day);
        if (!blockedForMinors(pick.url)) { assert.equal(kidPick, null, `${day}: no stand-in needed`); continue; }
        assert.ok(kidPick, `${day}: a stand-in for ${pick.id}`);
        assert.match(kidPick.url, /^\/g\//, `${day}: the stand-in is our own game`);
        assert.equal(blockedForMinors(kidPick.url), false, `${day}: and never a tracking frame`);
    }
});

test('home big tile: the stand-in turns with the day and skips hidden games', () => {
    const ids = new Set(Array.from({ length: 14 }, (_, i) => buildLobby(`2027-01-${String(i + 1).padStart(2, '0')}`).kidPick?.id));
    assert.ok(ids.size >= 7, 'two weeks show at least seven different games');
    const first = buildLobby('2027-01-01').kidPick!;
    assert.notEqual(buildLobby('2027-01-01', new Set([first.id])).kidPick?.id, first.id);
});

test('home big tile: the blocked tile hides for under-18s and the stand-in shows only to them', () => {
    const mosaic = read('src/components/home/featured-mosaic.tsx');
    assert.match(mosaic, /<li className="col-span-3 sm:row-span-3" \{\.\.\.\(season \? \{\} : minorCardAttr\(pick\.url\)\)\}>/, 'the pick carries data-tp, so html[data-kid] hides it');
    assert.match(mosaic, /!season && kidPick && blockedForMinors\(pick\.url\) \? \(\s*<li data-kid-only=""/, 'the stand-in is there only when the pick is blocked, outside a season');
    // found on the first screenshot: beside hidden small tiles the grid rows are empty, so a tile sized by them collapsed to a strip
    assert.match(mosaic, /<li data-kid-only="" className="col-span-3">/, 'the stand-in does not take its height from the rows of small tiles');
    assert.match(mosaic, /\$\{lead \? 'sm:aspect-auto' : ''\}/, 'it keeps its own 8:5 shape on every screen');
    assert.match(read('src/app/globals.css'), /html:not\(\[data-kid\]\) \[data-kid-only\] \{\s*display: none !important;/);
    assert.match(read('src/app/[lang]/home.tsx'), /kidPick=\{lobby\.kidPick\}/);
});
