import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { idleArrows, tileGrid, tileRows } from '../../src/components/home/tile-grid';

test('a laptop grid of tiles closes without a hole: two full rows with one or two big tiles, or one row', () => {
    for (const cols of [6, 8, 9]) {
        for (let n = 1; n <= 24; n++) {
            const { show, big } = tileRows(n, cols);
            const cells = show + big * 3;
            assert.ok(show <= n, `${n} games, ${cols} columns`);
            assert.ok(big <= 2);
            if (big) assert.equal(cells, cols * 2, `${n} games, ${cols} columns`);
            else assert.equal(cells, Math.min(n, cols));
        }
    }
    // A category row (12) and a full shelf (24) on a 1440px laptop.
    assert.deepEqual(tileRows(12, 8), { show: 10, big: 2 });
    assert.deepEqual(tileRows(24, 8), { show: 13, big: 1 });
});

test('hidden and big cells carry the class of their own breakpoint only', () => {
    const g = tileGrid(12);
    assert.match(g.cell(0), /lg:max-xl:col-span-2.*xl:max-2xl:col-span-2.*2xl:col-span-2/);
    assert.equal(g.cell(11), 'lg:max-xl:hidden xl:max-2xl:hidden');
    assert.ok(g.large(0) && !g.large(5));
});

test('‹/› leave where every game of the row fits', () => {
    assert.equal(idleArrows(12, 6), '');
    assert.equal(idleArrows(8, 4), 'sm:max-lg:invisible xl:max-2xl:invisible 2xl:invisible');
});

test('the tiles of / and /play have no caption: one shared component, named by its link', () => {
    const read = (f: string) => readFileSync(new URL(`../../src/${f}`, import.meta.url), 'utf8');
    for (const f of ['app/[lang]/play/play-arcade.tsx', 'components/home/game-rail.tsx', 'components/home/featured-mosaic.tsx', 'components/home/own-games-row.tsx', 'components/home/updated-for-you.tsx', 'components/play/recently-played.tsx', 'components/season/season-rail.tsx'])
        assert.match(read(f), /<GameTile/, f);
    assert.match(read('components/play/game-tile.tsx'), /aria-label=\{title\}/);
});
