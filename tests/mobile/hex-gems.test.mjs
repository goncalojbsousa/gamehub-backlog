// Ngọc Lục Giác on phones and a laptop: nothing is cut, buttons are thumb-sized, a block drags onto the board,
// one stage is one round with one score, and the board is there again after a reload.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BASE, ENGINES, launch } from './helpers.mjs';

const SIZES = [
    { name: 'phone', viewport: { width: 390, height: 844 }, hasTouch: true, langs: ['vi', 'ru', 'ar'] },
    { name: 'small phone', viewport: { width: 320, height: 568 }, hasTouch: true, langs: ['vi', 'fr'] },
    { name: 'phone on its side', viewport: { width: 844, height: 390 }, hasTouch: true, langs: ['vi', 'hi'] },
    { name: 'laptop', viewport: { width: 1440, height: 900 }, hasTouch: false, langs: ['vi', 'ja'] },
];

async function layoutOk(page, label) {
    await page.waitForTimeout(400);
    const bad = await page.evaluate(() => {
        const root = document.getElementById(document.getElementById('veil').hidden ? 'play' : 'veil');
        const seen = [...root.querySelectorAll('button')].filter((b) => b.offsetWidth);
        return {
            sideways: document.documentElement.scrollWidth > innerWidth + 1,
            small: seen.filter((b) => b.offsetWidth < 44 || b.offsetHeight < 44).map((b) => b.className),
            cut: seen.filter((b) => b.scrollWidth > b.clientWidth + 2).map((b) => b.textContent),
        };
    });
    assert.deepEqual(bad, { sideways: false, small: [], cut: [] }, label);
}

for (const engine of ENGINES) for (const size of SIZES) test(`${engine}: a stage on the ${size.name}`, async () => {
    const browser = await launch(engine);
    try {
        for (const lang of size.langs) {
            const ctx = await browser.newContext({ viewport: size.viewport, hasTouch: size.hasTouch, locale: lang === 'vi' ? 'vi-VN' : lang }), page = await ctx.newPage(), errors = [], rounds = [];
            page.setDefaultTimeout(8_000);
            page.on('pageerror', (e) => errors.push(e.message));
            await page.exposeFunction('__round', (x) => rounds.push(x));
            await page.addInitScript(() => {
                let kit;
                Object.defineProperty(window, 'G9K', { configurable: true, get: () => kit, set: (v) => { const a = v.roundStart, b = v.roundEnd; v.roundStart = function () { __round('start'); return a.apply(this, arguments); }; v.roundEnd = function (n) { __round('end:' + n); return b.apply(this, arguments); }; kit = v; } });
            });
            const open = async () => { await page.goto(BASE + '/g/hex-gems/index.html'); await page.waitForFunction(() => window.HexNow); };
            await open();
            await layoutOk(page, `${lang}: home`);
            await page.locator('.b-start').click();
            await layoutOk(page, `${lang}: play`);
            // Drag the left block into the two glowing cells.
            const L = await page.evaluate(() => HexNow.layout()), board = await page.locator('#scene').boundingBox(), slot = await page.locator('.slot').first().boundingBox();
            await page.mouse.move(slot.x + slot.width / 2, slot.y + slot.height / 2);
            await page.mouse.down();
            await page.mouse.move(board.x + L.x + (Math.sqrt(3) * L.size) / 2, board.y + L.y, { steps: 6 });
            await page.mouse.up();
            assert.deepEqual(await page.evaluate(() => [HexNow.state().moves, HexNow.state().lines]), [1, 1], lang);
            const score = await page.evaluate(() => HexNow.state().score);
            await open();
            await page.locator('.b-start').click();
            assert.equal(await page.evaluate(() => HexNow.state().score), score, 'the board is there again');
            await page.locator('#bHome').click();
            assert.equal(rounds.at(-1), 'end:undefined', 'leaving early sends no score');
            await page.locator('.b-options').click();
            await page.locator('.b-restart').click();
            await layoutOk(page, `${lang}: start over?`);
            await page.locator('.b-yes').click();
            assert.equal(await page.evaluate(() => HexNow.kept().now), null);
            assert.deepEqual(errors, []);
            await ctx.close();
        }
    } finally { await browser.close(); }
});
