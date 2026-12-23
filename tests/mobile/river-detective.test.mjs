// Chip Thám Tử Qua Sông (docs/nghiep-vu/92-river-detective.md) on phones and a laptop: taps put people aboard and row, nobody and nothing is cut,
// buttons are thumb-sized, one puzzle is one round with one whole score, a code opens the friend's puzzle.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BASE, ENGINES, launch } from './helpers.mjs';

const SIZES = [
    { name: 'phone', viewport: { width: 390, height: 844 }, hasTouch: true },
    { name: 'small phone', viewport: { width: 320, height: 568 }, hasTouch: true },
    { name: 'phone on its side', viewport: { width: 844, height: 390 }, hasTouch: true },
    { name: 'play page frame on a phone', viewport: { width: 357, height: 592 }, hasTouch: true },
    { name: 'play page frame on a laptop', viewport: { width: 902, height: 660 }, hasTouch: false },
    { name: 'laptop', viewport: { width: 1440, height: 900 }, hasTouch: false },
];
async function layoutOk(page, label) {
    await page.waitForTimeout(550); // the hop and the page's pop are over
    const r = await page.evaluate(() => {
        const pages = !document.getElementById('veil').hidden, root = pages ? document.getElementById('veil') : document.getElementById('play'), out = (e) => { const b = e.getBoundingClientRect(); return b.left < -1 || b.right > innerWidth + 1 || b.top < -3 || b.bottom > innerHeight + 1; };
        return {
            sideways: document.documentElement.scrollWidth > innerWidth + 1 || [...document.querySelectorAll('.sheet')].some((s) => s.scrollWidth > s.clientWidth + 1),
            small: [...root.querySelectorAll('button, input')].filter((b) => b.offsetWidth && (b.offsetWidth < 44 || b.offsetHeight < 44)).map((b) => b.id || b.className || b.textContent),
            cut: [...root.querySelectorAll('button:not(.who):not(#hull), .bank, .fact, .code')].filter((b) => b.offsetWidth && b.scrollWidth > b.clientWidth + 1).map((b) => b.className + ' ' + b.textContent),
            scrolled: ['field', 'play'].filter((id) => document.getElementById(id).scrollTop || document.getElementById(id).scrollLeft),
            unread: [...root.querySelectorAll('.toast:not([hidden]), .bad')].filter((e) => getComputedStyle(e).color === getComputedStyle(e).backgroundColor).length,
            narrow: pages || innerHeight < 460 ? [] : [...root.querySelectorAll('button.who:not(.on)')].filter((e) => e.offsetWidth < 64).map((e) => e.offsetWidth),
            outside: pages ? [] : [...root.querySelectorAll('.who, .pairs, .tools, .bank, #hull')].filter((e) => e.offsetWidth && out(e)).map((e) => e.id || e.className),
        };
    });
    assert.deepEqual(r, { sideways: false, small: [], cut: [], scrolled: [], unread: 0, narrow: [], outside: [] }, label);
}
const open = (page, type, n) => page.evaluate(([type, n]) => RiverNow.play({ type, n }), [type, n]);
/** The next group of the shortest way, sent across by tapping each of them and then the boat. */
async function trip(page) {
    const who = await page.evaluate(() => { const s = RiverNow.state(), m = RiverCore.solve(s.p, s.far, s.side).path[0]; return s.p.who.map((_, i) => i).filter((i) => m >> i & 1); });
    for (const i of who) { await page.locator(`#cast button[data-n="${i + 1}"]`).click(); await page.waitForTimeout(60); }
    const before = await page.evaluate(() => RiverNow.state().trips); await page.locator('#hull').click(); await page.waitForFunction((n) => RiverNow.state().trips === n + 1 && (!RiverNow.busy() || RiverNow.state().done), before, { timeout: 8000 });
}

for (const engine of ENGINES) for (const size of SIZES) test(`${engine}: crossing the river on the ${size.name}`, async () => {
    const browser = await launch(engine);
    try {
        await Promise.all(['vi-VN', 'en-US'].map(async (locale) => {
            const ctx = await browser.newContext({ viewport: size.viewport, hasTouch: size.hasTouch, locale }), page = await ctx.newPage(), errors = [], rounds = [], outside = [];
            page.on('pageerror', (e) => errors.push(e.message)); page.on('request', (r) => { if (!r.url().startsWith(BASE)) outside.push(r.url()); });
            await page.exposeFunction('__round', (x) => rounds.push(x));
            await page.addInitScript(() => addEventListener('load', () => { const a = G9K.roundStart, b = G9K.roundEnd; G9K.roundStart = function () { __round('start'); return a.apply(this, arguments); }; G9K.roundEnd = function (v) { __round('end:' + v); return b.apply(this, arguments); }; }));
            await page.goto(BASE + '/g/river-detective/index.html', { waitUntil: 'load' }); await layoutOk(page, 'home'); assert.deepEqual(rounds, []);
            await page.locator('.cta').click(); await layoutOk(page, 'first level'); assert.deepEqual(rounds, ['start']); assert.ok(await page.locator('#chipSays').isVisible(), 'Chip helps the first time');
            await page.locator('#hull').click(); assert.ok(await page.locator('#toast').isVisible(), 'an empty boat says why it stays'); assert.equal(await page.evaluate(() => RiverNow.state().trips), 0);
            await layoutOk(page, 'saying no'); for (let i = 0; i < 3; i++) await trip(page);
            await page.waitForSelector('.sheet .stars', { timeout: 6000 }); await layoutOk(page, 'result'); assert.deepEqual(rounds, ['start', 'end:300']);
            await page.locator('.sheet .two .plain').nth(0).click(); await layoutOk(page, 'challenge'); const code = await page.locator('.sheet .code').textContent(); await page.locator('.head .round').click();
            await page.locator('.sheet .two .plain').nth(1).click(); await layoutOk(page, 'notebook'); await page.locator('.head .round').click(); await page.locator('.sheet .wide').click(); await layoutOk(page, 'back at the pier');
            await page.locator('.chap').nth(0).click(); await layoutOk(page, 'levels'); await page.locator('.head .round').click();
            await page.locator('.sheet .two .plain').nth(2).click(); await layoutOk(page, 'code'); await page.locator('input.code').fill('ABCDEFG'); await page.locator('.cta').click(); assert.notEqual(await page.locator('.sub.bad').textContent(), ''); await page.locator('input.code').fill(code); await page.locator('.cta').click();
            assert.match(await page.locator('#goal').textContent(), /: 3$/, 'the friend’s result is shown'); assert.equal(rounds.at(-1), 'start');
            for (const [type, n] of [['kg', 11], ['guard', 6], ['guard', 7], ['lamp', 7]]) { await open(page, type, n); await layoutOk(page, `${type} ${n + 1}`); await trip(page); await layoutOk(page, `${type} ${n + 1}, one trip`); }
            const seated = () => page.evaluate(() => { const c = document.querySelector('#cast div.who').getBoundingClientRect(), b = document.getElementById('hull').getBoundingClientRect(); return c.left > b.left && c.right < b.right && c.top < b.top && c.bottom < b.bottom; });
            await open(page, 'guard', 1); assert.ok(await seated(), 'Chip is in the boat from the first frame'); assert.equal(await page.locator('.who.scared').count(), 1, 'the goat is afraid of the wolf'); await page.locator('[data-n="2"]').click(); assert.equal(await page.locator('.who.scared').count(), 0); await page.waitForTimeout(500); assert.ok(await page.evaluate(() => { const [a, b] = ['div.who', '.who.on:is(button)'].map((q) => document.querySelector('#cast ' + q).getBoundingClientRect()); return a.left + a.width / 2 < b.left; }), 'Chip has made room'); await page.locator('#hull').click(); await page.waitForTimeout(400); assert.ok(await seated(), 'and stays in it on the way'); await page.waitForFunction(() => !RiverNow.busy());
            await page.locator('#bUndo').click(); assert.equal(await page.evaluate(() => RiverNow.state().trips), 0); await page.locator('#bHint').click(); assert.ok(await page.locator('.who.glow').count() > 0);
            await page.locator('#bHome').click(); assert.equal(rounds.at(-1), 'end:undefined', 'leaving early sends no score'); assert.equal(rounds.filter((r) => r === 'start').length, rounds.length / 2);
            await page.locator('.sheet .two .plain').nth(0).click(); await layoutOk(page, 'ferry of the day');
            assert.deepEqual(errors, []); assert.deepEqual(outside, []); await ctx.close();
        }));
    } finally { await browser.close(); }
});
