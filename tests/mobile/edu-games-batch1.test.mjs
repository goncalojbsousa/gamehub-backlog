// Chip Chia Phần and Chip Đoán Con Gì (docs/nghiep-vu/98-chia-phan-va-doan-con-gi.md) on phones and a laptop: a swipe cuts, a tap asks,
// nothing is cut off, buttons are thumb-sized, one round is one start and one end, two players send no score.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BASE, ENGINES, launch } from './helpers.mjs';

const SIZES = [
    { name: 'phone', viewport: { width: 390, height: 844 }, hasTouch: true }, { name: 'small phone', viewport: { width: 320, height: 568 }, hasTouch: true },
    { name: 'phone on its side', viewport: { width: 844, height: 390 }, hasTouch: true }, { name: 'play page frame on a phone', viewport: { width: 357, height: 592 }, hasTouch: true },
    { name: 'play page frame on a laptop', viewport: { width: 902, height: 660 }, hasTouch: false }, { name: 'laptop', viewport: { width: 1440, height: 900 }, hasTouch: false },
];
async function layoutOk(page, label) {
    await page.waitForTimeout(550);
    const r = await page.evaluate(() => {
        const pages = !document.getElementById('veil').hidden, root = document.getElementById(pages ? 'veil' : 'play'), seen = (e) => e.offsetWidth > 0, out = (e) => { const b = e.getBoundingClientRect(); return b.left < -1 || b.right > innerWidth + 1 || b.top < -3 || b.bottom > innerHeight + 1; };
        return {
            sideways: document.documentElement.scrollWidth > innerWidth + 1 || [...document.querySelectorAll('.sheet')].some((s) => s.scrollWidth > s.clientWidth + 1),
            small: [...root.querySelectorAll('button')].filter((b) => seen(b) && (b.offsetWidth < 44 || b.offsetHeight < 44)).map((b) => `${b.className} ${b.offsetWidth}x${b.offsetHeight}`),
            cut: [...root.querySelectorAll('button:not(.tile), .bank, .order, .fact, .verdict, .tip')].filter((b) => seen(b) && b.scrollWidth > b.clientWidth + 1).map((b) => b.className + ' ' + b.textContent),
            outside: pages ? [] : [...root.querySelectorAll('button, .bank, .order, .verdict, .people, .talk')].filter((e) => seen(e) && out(e)).map((e) => e.id || e.className),
        };
    });
    assert.deepEqual(r, { sideways: false, small: [], cut: [], outside: [] }, label);
}
async function open(browser, size, locale, dir) {
    const ctx = await browser.newContext({ viewport: size.viewport, hasTouch: size.hasTouch, locale }), page = await ctx.newPage(), log = { errors: [], rounds: [], outside: [] };
    page.on('pageerror', (e) => log.errors.push(e.message)); page.on('request', (r) => { if (!r.url().startsWith(BASE)) log.outside.push(r.url()); }); await page.exposeFunction('__round', (x) => log.rounds.push(x));
    await page.addInitScript(() => addEventListener('load', () => { const a = G9K.roundStart, b = G9K.roundEnd; G9K.roundStart = function () { __round('start'); return a.apply(this, arguments); }; G9K.roundEnd = function (v) { __round('end:' + v); return b.apply(this, arguments); }; }));
    await page.goto(`${BASE}/g/${dir}/index.html`, { waitUntil: 'load' }); return { ctx, page, log };
}
/** Swipes right across the plate, turned by a and moved by off (in halves of the food). */
async function swipe(page, a, off = 0) { const g = await page.evaluate(() => SliceNow.geo()), x = g.x - Math.sin(a) * off * g.size, y = g.y + Math.cos(a) * off * g.size, l = g.r * 0.7; await page.mouse.move(x - Math.cos(a) * l, y - Math.sin(a) * l); await page.mouse.down(); await page.mouse.move(x, y, { steps: 2 }); await page.mouse.move(x + Math.cos(a) * l, y + Math.sin(a) * l, { steps: 2 }); await page.mouse.up(); }

for (const engine of ENGINES) for (const size of SIZES) test(`${engine}: slicing and guessing on the ${size.name}`, async () => {
    const browser = await launch(engine);
    try {
        await Promise.all(['vi-VN', 'en-US'].flatMap((locale) => [
            (async () => {
                const { ctx, page, log } = await open(browser, size, locale, 'fair-slice'); await layoutOk(page, 'slice home'); assert.deepEqual(log.rounds, []); await page.evaluate(() => SliceNow.play('free', 11)); await layoutOk(page, 'first task'); assert.deepEqual(log.rounds, ['start']);
                await swipe(page, 0.5, 2.2); assert.equal(await page.evaluate(() => SliceNow.state().cuts.length), 0, 'a swipe beside the food cuts nothing');
                for (let i = 0; i < 10; i++) {
                    const n = await page.evaluate(() => SliceNow.state().t.n || 0); if (n === 3) { await swipe(page, 1.5, 0.34); await swipe(page, 1.5, -0.34); } else if (n) for (let k = 0; k < n / 2; k++) await swipe(page, 0.25 + k * Math.PI / (n / 2)); else await swipe(page, 1.2, 0.1);
                    await page.locator('#verdict').waitFor({ state: 'visible', timeout: 5000 }); if (i === 0 || n) await layoutOk(page, `task ${i + 1} cut`); await page.locator('#bNext').click();
                }
                await layoutOk(page, 'slice result'); const sum = await page.evaluate(() => SliceNow.state().sum); assert.ok(sum > 0 && sum <= 1000); assert.deepEqual(log.rounds, ['start', `end:${sum}`]);
                await page.locator('.two .plain').nth(0).click(); await layoutOk(page, 'tips'); await page.locator('.head .round').click(); await page.locator('.two .plain').nth(1).click(); await page.locator('.two .plain').nth(1).click(); await layoutOk(page, 'two players'); await page.locator('.sheet .cta').click();
                await swipe(page, 1.2); await page.waitForFunction(() => SliceNow.state().phase === 'aim' && SliceNow.state().seen.length === 1); await swipe(page, 1.2, 0.3); await page.locator('#verdict').waitFor({ state: 'visible' }); await layoutOk(page, 'who cut better'); assert.deepEqual(await page.evaluate(() => SliceNow.state().wins), [1, 0]);
                await page.locator('#bHome').click(); assert.equal(log.rounds.at(-1), 'end:undefined'); assert.deepEqual([log.errors, log.outside], [[], []]); await ctx.close();
            })(),
            (async () => {
                const { ctx, page, log } = await open(browser, size, locale, 'animal-guess'); await layoutOk(page, 'guess home'); await page.evaluate(() => GuessNow.play(false, 7)); await layoutOk(page, 'board'); assert.deepEqual(log.rounds, ['start']); assert.equal(await page.locator('.tile').count(), 24);
                for (let i = 0; i < 5; i++) {
                    for (let q = 0; q < 2 && await page.locator('.ask').count(); q++) { await page.locator('.ask').first().click(); if (!i && !q) await layoutOk(page, 'answer'); await page.waitForFunction(() => !GuessNow.busy()); }
                    if (!i) { await page.locator('.tile.out').first().click(); await layoutOk(page, 'why it is out'); await page.locator('.sheet .plain').click(); }
                    const k = await page.evaluate(() => GuessCore.ANIMALS[GuessNow.state().secret].id); await page.locator(`[data-a=${k}]`).click(); if (!i) await layoutOk(page, 'is it this one'); await page.locator('.sheet .cta').click(); if (!i) await layoutOk(page, 'found'); await page.locator('.sheet .cta').click();
                }
                await layoutOk(page, 'guess result'); const sum = await page.evaluate(() => GuessNow.round().sum); assert.ok(sum >= 100 && sum <= 1000); assert.deepEqual(log.rounds, ['start', `end:${sum}`]);
                await page.locator('.two .plain').nth(0).click(); await layoutOk(page, 'notebook'); assert.equal(await page.locator('.kins .met').count(), 5); await page.locator('.kins button').nth(3).click(); await layoutOk(page, 'one animal'); await page.locator('.head .round').click(); await page.locator('.head .round').click(); await page.locator('.two .plain').nth(1).click();
                await page.locator('.two .plain').nth(0).click(); await layoutOk(page, 'rules'); await page.locator('.sheet .cta').click(); await page.locator('.ask').first().click(); await page.waitForFunction(() => !GuessNow.busy()); assert.equal(await page.evaluate(() => GuessNow.round().who), 1, 'the turn passes'); await page.locator('#bHome').click(); assert.equal(log.rounds.at(-1), 'end:undefined');
                assert.deepEqual([log.errors, log.outside], [[], []]); await ctx.close();
            })(),
        ]));
    } finally { await browser.close(); }
});
