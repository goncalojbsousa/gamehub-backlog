import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import type { PlayComboGame } from '../../src/data/playcombo';
import { blockedForMinors } from '../../src/lib/catalog/minor-blocked';
import { playComboGames } from '../../src/data/playcombo-games';
import { buildLobby, kidStandIn } from '../../src/lib/shelves/lobby';

/**
 * The home page's big tile for a player known to be under 18 (EMB-1, src/lib/catalog/minor-blocked.ts).
 * Outside a season the tile is the day's pick, a GamePix frame such a player never gets: without a
 * stand-in they saw the tile, tapped it, and met "Game này chưa dành cho bạn" (found 30/12/2026).
 * Since step 1 of doc 158 the pick is never such a frame; the stand-in stays as a net, tested on its own.
 */
const blocked = playComboGames.find((g) => blockedForMinors(g.url))!;
const read = (f: string) => readFileSync(join(process.cwd(), f), 'utf8');

test('home big tile: when the pick is a blocked frame, one of our own games stands in for under-18s', () => {
    for (let d = 1; d <= 29; d++) {
        const day = `2027-01-${String(d).padStart(2, '0')}`;
        const { pick } = buildLobby(day);
        // The day's own pick, and a GamePix game in its place.
        for (const big of [pick, blocked]) check(big, kidStandIn(big, day), day);
        assert.equal(buildLobby(day).kidPick, null, `${day}: the page's pick needs none`);
    }
    function check(pick: PlayComboGame | null, kidPick: PlayComboGame | null, day: string) {
        assert.ok(pick, day);
        if (!blockedForMinors(pick.url)) return assert.equal(kidPick, null, `${day}: no stand-in needed`);
        assert.ok(kidPick, `${day}: a stand-in for ${pick.id}`);
        assert.match(kidPick.url, /^\/g\//, `${day}: the stand-in is our own game`);
        assert.equal(blockedForMinors(kidPick.url), false, `${day}: and never a tracking frame`);
    }
});

test('home big tile: the stand-in turns with the day and skips hidden games', () => {
    const ids = new Set(Array.from({ length: 14 }, (_, i) => kidStandIn(blocked, `2027-01-${String(i + 1).padStart(2, '0')}`)?.id));
    assert.ok(ids.size >= 7, 'two weeks show at least seven different games');
    const first = kidStandIn(blocked, '2027-01-01')!;
    assert.notEqual(kidStandIn(blocked, '2027-01-01', new Set([first.id]))?.id, first.id);
});

test('home big tile: what an under-18 sees there is our own game, turns with the day and skips hidden games', () => {
    const seen = (day: string, hidden?: Set<string>) => {
        const { pick, kidPick } = buildLobby(day, hidden);
        return kidPick ?? pick!;
    };
    const days = Array.from({ length: 14 }, (_, i) => `2027-01-${String(i + 1).padStart(2, '0')}`);
    for (const day of days) assert.match(seen(day).url, /^\/g\//, day);
    assert.ok(new Set(days.map((d) => seen(d).id)).size >= 7);
    const first = seen(days[0]);
    assert.notEqual(seen(days[0], new Set([first.id])).id, first.id);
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
