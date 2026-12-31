/** Planned item prices (docs/nghiep-vu/161 mục 12): off by default, never sent to a minor or a viewer of unknown age. */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { ITEM_BY_ID } from '../../src/lib/chip-items/catalog';
import { PLUS_ITEMS } from '../../src/lib/plus-items/catalog';
import { isKnownAdult, isSwitchId, reportOf, shownItems } from '../../src/lib/plus-items/rules';
import { PLUS_COPY } from '../../src/app/[lang]/plus/copy';

const read = (p: string) => readFileSync(p, 'utf8');

test('the list is the one of doc 161, apart from the free Garage', () => {
    const doc = read('docs/nghiep-vu/161-danh-muc-24-vat-pham-tra-phi.md');
    const rows = [...doc.matchAll(/^\| \d+ \| `([a-z-]+)` \| ([^|]+) \|.*\| ([\d.]+)đ \|/gm)].map((m) => [m[1], m[2].trim(), Number(m[3].replaceAll('.', ''))]);
    assert.equal(rows.length, 14);
    assert.deepEqual(PLUS_ITEMS.map((i) => [i.id, i.vi, i.vnd]), rows);
    const garage: unknown = ITEM_BY_ID;
    const has = (id: string) => (garage instanceof Map ? garage.has(id) : id in (garage as object));
    for (const i of PLUS_ITEMS) assert.ok(!has(i.id), i.id);
});

test('the shelf lists every item, but no price until the master switch is on', () => {
    const cases: Record<string, boolean>[] = [{}, { all: false, 'cap-sport': true }];
    for (const s of cases) {
        const items = shownItems(s, true);
        assert.equal(items.length, 14);
        assert.ok(items.every((i) => i.vnd === null && !i.canInterest));
    }
    assert.equal(reportOf({}).master, false);
});

test('an adult sees every price except the hidden ones, and may mark interest on those', () => {
    const items = shownItems({ all: true, 'cap-sport': false }, true);
    assert.equal(items.length, 14);
    assert.deepEqual(items.filter((i) => i.vnd === null).map((i) => i.id), ['cap-sport']);
    assert.deepEqual(items.filter((i) => !i.canInterest).map((i) => i.id), ['cap-sport']);
});

test('anyone else gets names and no price, and no interest', () => {
    const items = shownItems({ all: true, 'cap-sport': true }, false);
    assert.ok(items.every((i) => i.vnd === null && !i.canInterest));
    assert.equal(isKnownAdult(null, 2026), false);
    assert.equal(isKnownAdult(2008, 2026), false);
    assert.equal(isKnownAdult(2007, 2026), true);
});

test('only known ids can be switched', () => {
    assert.ok(isSwitchId('all') && isSwitchId('pal-bee'));
    assert.ok(!isSwitchId('badge-light-sower') && !isSwitchId('__proto__'));
});

test('the page sells nothing: its only button is Quan tâm, and no price reaches client code', () => {
    const page = read('src/app/[lang]/plus/page.tsx');
    assert.doesNotMatch(page, /<form|<button|<input|fetch\(|'use client'|notFound/);
    assert.match(page, /import InterestButton from '.\/interest-button'/);
    const button = read('src/app/[lang]/plus/interest-button.tsx');
    assert.doesNotMatch(button, /vnd|catalog|đ|price/i);
    const route = read('src/app/api/plus/interest/route.ts');
    assert.match(route, /refuseBanned\(\)/);
    assert.match(route, /priceVisible\(switches, adult, parsed\.data\.id\)/);
    const admin = read('src/app/[lang]/admin/prices/price-admin.tsx');
    assert.match(admin, /import type \{ PriceReport \}/);
    assert.doesNotMatch(admin, /plus-items\/catalog/);
    const words = JSON.stringify(PLUS_COPY).toLowerCase();
    for (const w of ['mua ngay', 'chỉ còn', 'sắp hết', 'giảm giá', 'buy now', 'hurry', 'limited time']) assert.ok(!words.includes(w), w);
});
