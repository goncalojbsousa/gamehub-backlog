// Chip Chăm Ruộng Lúa (docs/nghiep-vu/85-rice-field.md) on phones and laptops: the first touch starts the round,
// buttons are thumb-sized, nothing scrolls sideways, a crop ends with one whole score, progress is kept.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BASE, ENGINES, launch } from './helpers.mjs';

const KEY = 'g9k_rice_field_v1';
const SIZES = [
    { name: 'phone', viewport: { width: 390, height: 844 }, hasTouch: true },
    { name: 'small phone', viewport: { width: 320, height: 568 }, hasTouch: true },
    { name: 'phone on its side', viewport: { width: 844, height: 390 }, hasTouch: true },
    { name: 'play page frame on a phone', viewport: { width: 357, height: 592 }, hasTouch: true },
    { name: 'play page frame on a laptop', viewport: { width: 902, height: 660 }, hasTouch: false },
    { name: 'laptop', viewport: { width: 1440, height: 900 }, hasTouch: false },
];
const RIPE = {
    v: 1, seeds: 0, crops: 0, best: 0, bestBy: {}, seen: { 'stage.germ': 1, 'organ.leaf': 1, 'lens.hair': 1 }, tools: { chart: 1 }, region: 'mekong', sugar: 5e6, total: 1.2e8, time: 600, stage: 5, level: -4,
    n: { leaf: 80, root: 75, stem: 75, tiller: 25, panicle: 10 }, h: { auxin: 1 }, azolla: 1, min: { N: 80, P: 35, K: 80 }, sign: 'P', lean: 0, did: { tap: 20, water: 1, band: 200, lens: 2, signs: { N: 1, K: 1 } }, task: 10, stars: 20,
};
async function open(browser, size, state, locale = 'vi-VN') {
    const ctx = await browser.newContext({ viewport: size.viewport, hasTouch: size.hasTouch, locale });
    const page = await ctx.newPage(), errors = [], rounds = [], outside = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('request', (r) => { if (!r.url().startsWith(BASE)) outside.push(r.url()); });
    await page.exposeFunction('__round', (x) => rounds.push(x));
    await page.addInitScript(([key, s]) => {
        if (s && !localStorage.getItem(key)) localStorage.setItem(key, s);
        addEventListener('load', () => {
            const a = G9K.roundStart, b = G9K.roundEnd;
            G9K.roundStart = function () { __round('start'); return a.apply(this, arguments); };
            G9K.roundEnd = function (v) { __round('end:' + v); return b.apply(this, arguments); };
        });
    }, [KEY, state ? JSON.stringify(state) : '']);
    await page.goto(BASE + '/g/rice-field/index.html', { waitUntil: 'load' });
    await page.waitForTimeout(300);
    return { ctx, page, errors, rounds, outside };
}
async function layoutOk(page, label) {
    await page.waitForTimeout(350);
    const r = await page.evaluate(() => {
        const box = (id) => document.getElementById(id).getBoundingClientRect(), hit = (a, b) => a.width && b.width && a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1;
        return {
            sideways: document.documentElement.scrollWidth > innerWidth + 1 || [...document.querySelectorAll('.task, .minerals button, .gauge, .panel .buy')].some((b) => b.offsetWidth && b.getBoundingClientRect().right > innerWidth),
            small: [...document.querySelectorAll('button')].filter((b) => { const q = b.getBoundingClientRect(); return q.width > 0 && (q.width < 43.5 || q.height < 43.5); }).map((b) => b.id || b.className || b.textContent),
            cut: [...document.querySelectorAll('.minerals b, .minerals small, .tabs button, .node span, .task .what')].filter((b) => b.offsetWidth && b.scrollWidth > b.clientWidth + 1).map((b) => b.textContent),
            overlap: [['gauge', 'foot'], ['gauge', 'bubble'], ['bubble', 'foot'], ['gauge', 'starBox'], ['gauge', 'sugar']].filter(([a, b]) => hit(box(a), box(b))).map(String),
        };
    });
    assert.deepEqual(r, { sideways: false, small: [], cut: [], overlap: [] }, label);
}

for (const engine of ENGINES) {
    for (const size of SIZES) test(`${engine}: Chip Chăm Ruộng Lúa, first steps and a harvest on the ${size.name}`, async () => {
        const browser = await launch(engine);
        try {
            let g = await open(browser, size);
            await layoutOk(g.page, 'start');
            const box = await g.page.locator('#field').boundingBox(), x = box.x + box.width * 0.4, y = box.y + box.height * 0.5;
            for (let i = 0; i < 15; i++) await g.page.mouse.click(x, y);
            assert.deepEqual(g.rounds, ['start'], 'one start, at the first touch');
            await g.page.waitForFunction(() => document.querySelector('#starBox b').textContent === '1');
            await g.page.locator('.buy').first().click();
            await g.page.click('#bPause'); await layoutOk(g.page, 'pause'); await g.page.click('.sheet .plain'); await layoutOk(g.page, 'notebook');
            await g.page.click('.k-labs'); await layoutOk(g.page, 'try it'); await g.page.click('.sheet > .round');
            await g.page.reload(); await g.page.waitForTimeout(300);
            assert.match(await g.page.locator('.row h3').first().textContent(), /bậc 2/, 'levels are kept');
            assert.deepEqual([g.errors, g.outside], [[], []]);
            await g.ctx.close();

            g = await open(browser, size, RIPE, 'en-US');
            await layoutOk(g.page, 'English');
            await g.ctx.close();

            g = await open(browser, size, RIPE);
            await layoutOk(g.page, 'ripe, with a leaf sign');
            await g.page.click('.m-K'); assert.equal(await g.page.locator('#bubble').isVisible(), true, 'a wrong pick changes nothing on the leaf');
            await g.page.click('.m-P'); await g.page.waitForFunction(() => document.querySelector('#starBox b').textContent === '30');
            await g.page.click('#bLens'); await layoutOk(g.page, 'lens');
            for (let i = 0; i < 4; i++) { await g.page.locator('.segs button').nth(i).click(); await g.page.click('.sheet .cta'); }
            await g.page.click('.sheet > .round');
            await g.page.click('.t-tools'); await layoutOk(g.page, 'tools');
            await g.page.click('.t-crop'); await g.page.click('#cropGo'); await layoutOk(g.page, 'harvest');
            assert.equal(g.rounds.at(-1), 'end:30');
            await g.page.locator('.sheet .region[data-id=red]').click(); await g.page.locator('.sheet .cta').click();
            const s = JSON.parse(await g.page.evaluate((k) => localStorage.getItem(k), KEY));
            assert.deepEqual([s.region, s.stage, s.crops, s.best, s.stars, s.n.leaf, s.tools.chart], ['red', 0, 1, 30, 0, 1, 1]);
            assert.equal(g.rounds.filter((r) => r.startsWith('end')).length, 1);
            assert.deepEqual([g.errors, g.outside], [[], []]);
        } finally { await browser.close(); }
    });
}
