/**
 * /family · Gia đình & Kids (owner 20/12/2026): the game rows stay for everyone and the page
 * never shows crypto, gambling or anything spooky, in words or pictures.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { buildFamilyRows, FAMILY_ROWS } from '../../src/lib/shelves/family';
import { HOME_EXCLUDED } from '../../src/lib/shelves/lobby';
import { minAge } from '../../src/data/age-ratings';

const root = path.join(__dirname, '..', '..');

test('every row is full, every game is for everyone, and no game shows twice', () => {
    const rows = buildFamilyRows();
    assert.deepEqual(rows.map((r) => r.id), [...FAMILY_ROWS]);
    const seen = new Set<string>();
    for (const row of rows) {
        assert.ok(row.games.length >= 4 && row.games.length <= (row.id === 'together' ? 18 : 12), `${row.id}: ${row.games.length}`);
        for (const g of row.games) {
            assert.equal(minAge(g), 0, `${row.id}: ${g.id}`);
            assert.ok(!HOME_EXCLUDED.has(g.id), `${row.id}: dice game ${g.id}`);
            assert.ok(!/\b(casino|slot|poker|bingo|lottery|ghost|zombie|horror|alien|ufo)\b/i.test(g.title), `${row.id}: ${g.title}`);
            assert.equal(g.description, '', 'cards carry no description');
            assert.ok(!seen.has(g.id), `twice: ${g.id}`);
            seen.add(g.id);
        }
    }
});

test('hidden games and games an admin rated 12+ stay off the rows', () => {
    const first = buildFamilyRows()[0].games[0].id;
    const second = buildFamilyRows()[1].games[0].id;
    const ids = buildFamilyRows(new Set([first]), { [second]: '12+' }).flatMap((r) => r.games.map((g) => g.id));
    assert.ok(!ids.includes(first));
    assert.ok(!ids.includes(second));
});

const BANNED = /\b(crypto|coins?|tokens?|nft|wallet|blockchain|bitcoin|usdt|casino|ufo|alien)\b|tiền ảo|đồng xu|ví điện tử|Chíp/i;

test('the words of the page, in every language, say nothing about crypto or gambling', () => {
    const dir = path.join(root, 'src/components/family-hub');
    const files = [path.join(dir, 'copy.ts'), ...readdirSync(path.join(dir, 'copy-locales')).map((f) => path.join(dir, 'copy-locales', f))];
    assert.equal(files.length, 11);
    for (const f of files) assert.ok(!BANNED.test(readFileSync(f, 'utf8')), f);
});

test('the hero picture is a light SVG with the family and no flying saucer', () => {
    const file = path.join(root, 'public/brand/chip-fox/family-play.svg');
    const svg = readFileSync(file, 'utf8');
    assert.ok(statSync(file).size < 80_000);
    assert.ok(svg.startsWith('<svg') && !/<image|https?:\/\/(?!www\.w3\.org)/.test(svg), 'no raster, nothing fetched');
    assert.ok(!BANNED.test(svg));
    // The corner ship is the official 9KShip B: a long rocket, not a saucer.
    assert.match(readFileSync(path.join(root, 'src/components/family-hub/hero.tsx'), 'utf8'), /card-flying\.svg/);
});
