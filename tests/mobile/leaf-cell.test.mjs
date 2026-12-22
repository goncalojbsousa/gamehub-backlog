// Chip Thăm Tế Bào Lá (docs/nghiep-vu/82-leaf-cell.md) on phones and a laptop: first touch starts the round, buttons are
// thumb-sized, nothing scrolls sideways or is cut, a cell is divided by hand and ends with one whole score.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BASE, ENGINES, launch } from './helpers.mjs';

const KEY = 'g9k_leaf_cell_v1';
const SIZES = [
    { name: 'phone', viewport: { width: 390, height: 844 }, hasTouch: true },
    { name: 'small phone', viewport: { width: 320, height: 568 }, hasTouch: true },
    { name: 'phone on its side', viewport: { width: 844, height: 390 }, hasTouch: true },
    { name: 'play page frame on a phone', viewport: { width: 357, height: 592 }, hasTouch: true },
    { name: 'play page frame on a laptop', viewport: { width: 902, height: 660 }, hasTouch: false },
    { name: 'laptop', viewport: { width: 1440, height: 900 }, hasTouch: false },
];
const READY = { v: 1, task: 13, bio: 2e5, total: 3e5, time: 600, copy: 25, clock: 10, starch: 500, place: 'window', cells: 0, rounds: 0, n: { ribosome: 40, mitochondrion: 40, chloroplast: 40, golgi: 30, membrane: 12, er: 6, nucleus: 5, vacuole: 5 }, enz: { ribosome: 1 }, seen: { ribosome: 1, mitochondrion: 1, chloroplast: 1, golgi: 1, membrane: 1, er: 1, nucleus: 1, vacuole: 1 } };

async function open(browser, size, state, locale = 'vi-VN') {
    const ctx = await browser.newContext({ viewport: size.viewport, hasTouch: size.hasTouch, locale }), page = await ctx.newPage(), errors = [], rounds = [], outside = [];
    page.on('pageerror', (e) => errors.push(e.message)); page.on('request', (r) => { if (!r.url().startsWith(BASE)) outside.push(r.url()); });
    await page.exposeFunction('__round', (x) => rounds.push(x));
    await page.addInitScript(([key, s]) => {
        if (s && !localStorage.getItem(key)) localStorage.setItem(key, s);
        addEventListener('load', () => { const a = G9K.roundStart, b = G9K.roundEnd; G9K.roundStart = function () { __round('start'); return a.apply(this, arguments); }; G9K.roundEnd = function (v) { __round('end:' + v); return b.apply(this, arguments); }; });
    }, [KEY, state ? JSON.stringify(state) : '']);
    await page.goto(BASE + '/g/leaf-cell/index.html', { waitUntil: 'load' }); await page.waitForTimeout(300);
    return { ctx, page, errors, rounds, outside };
}
async function layoutOk(page, label) {
    await page.waitForTimeout(150); await page.evaluate(() => Promise.all(document.getAnimations().filter((a) => a.effect && a.effect.getTiming().iterations !== Infinity).map((a) => a.finished.catch(() => {}))));
    const r = await page.evaluate(() => ({
        sideways: document.documentElement.scrollWidth > innerWidth + 1,
        small: [...document.querySelectorAll('button')].filter((b) => { const q = b.getBoundingClientRect(); return q.width > 0 && (q.width < 43.5 || q.height < 43.5); }).map((b) => b.id || b.className || b.textContent),
        cut: [...document.querySelectorAll('.link b, .link small, .tabs button, .task .what, .buy')].filter((b) => b.offsetWidth && b.scrollWidth > b.clientWidth + 1).map((b) => b.className + ' ' + b.textContent),
    }));
    assert.deepEqual(r, { sideways: false, small: [], cut: [] }, label);
}

for (const engine of ENGINES) for (const size of SIZES) test(`${engine}: a leaf cell from the first tap to two daughter cells on the ${size.name}`, async () => {
    const browser = await launch(engine);
    try {
        let g = await open(browser, size); await layoutOk(g.page, 'start');
        const box = await g.page.locator('#cell').boundingBox(), hit = async (n) => { for (let i = 0; i < n; i++) await g.page.mouse.click(box.x + box.width / 2 + (i % 3) * 9, box.y + box.height * 0.5); };
        await hit(14); assert.deepEqual(g.rounds, ['start'], 'one start, at the first touch'); await g.page.waitForFunction(() => document.getElementById('taskCount').textContent === '14/15');
        await hit(1); await g.page.waitForFunction(() => /8 cụm ribosome/.test(document.getElementById('taskText').textContent) && !document.querySelector('.task.done')); await layoutOk(g.page, 'second task');
        await g.page.click('.t-energy'); await layoutOk(g.page, 'energy'); await g.page.click('#taskGo'); await g.page.waitForSelector('.row.lit'); assert.match(await g.page.textContent('.row.lit .who b'), /Ribosome/);
        await g.page.locator('.buy:visible').first().click(); await g.page.waitForFunction(() => document.querySelector('.who b i').textContent === '×4'); await g.page.reload(); await g.page.waitForTimeout(300);
        assert.equal(await g.page.textContent('.who b i'), '×4', 'progress is kept'); assert.deepEqual(g.errors, []); assert.deepEqual(g.outside, []); await g.ctx.close();

        g = await open(browser, size, READY, 'en-US'); await layoutOk(g.page, 'English'); await g.ctx.close();
        g = await open(browser, size, READY); await layoutOk(g.page, 'a grown cell');
        await g.page.click('.t-enzyme'); await layoutOk(g.page, 'enzymes'); await g.page.click('#bScale'); await layoutOk(g.page, 'scale'); await g.page.click('.k-2'); await layoutOk(g.page, 'very close'); await g.page.click('.sheet .cta');
        await g.page.click('#bPause'); await layoutOk(g.page, 'pause'); await g.page.click('.toBook'); await layoutOk(g.page, 'notebook'); assert.equal(await g.page.locator('.know').count(), 8); await g.page.click('.k-history'); await layoutOk(g.page, 'history'); assert.equal(await g.page.locator('.moment').count(), 8); await g.page.click('.sheet .cta');
        await g.page.click('.t-divide'); await layoutOk(g.page, 'divide'); await g.page.locator('.divide .cta').click(); await layoutOk(g.page, 'mitosis');
        const m = await g.page.locator('.mito canvas').boundingBox(); assert.ok(m.height > 90, 'the dividing cell can be seen'); const step = () => g.page.evaluate(() => CellMitosisNow.step());
        for (let i = 0; i < 3; i++) await g.page.mouse.click(m.x + m.width / 2, m.y + m.height / 2); await g.page.waitForFunction(() => CellMitosisNow.step() === 'meta');
        for (let i = 0; i < 10; i++) { assert.equal(await step(), 'meta', 'waits for every chromosome'); const s = await g.page.evaluate(() => CellMitosisNow.spots()[0]); await g.page.mouse.click(m.x + s.x, m.y + s.y); }
        await g.page.waitForFunction(() => CellMitosisNow.step() === 'ana'); await g.page.locator('.mito .plain').click(); await g.page.waitForFunction(() => CellMitosisNow.step() === 'done', null, { timeout: 20000 });
        await layoutOk(g.page, 'daughter cells'); await g.page.locator('.mito .cta').click(); assert.deepEqual(g.rounds, ['start', 'end:30']); await layoutOk(g.page, 'result');
        await g.page.locator('.sheet .cta').click(); await layoutOk(g.page, 'next cell'); await g.page.locator('.sheet .cta').click(); await layoutOk(g.page, 'a new cell');
        assert.deepEqual(g.errors, []); assert.deepEqual(g.outside, []); await g.ctx.close();
    } finally { await browser.close(); }
});
