// Chip Bắc Cầu (docs/nghiep-vu/112-chip-bac-cau.md) on phones and a laptop: a drag lays a bar, the test run ends in a page,
// nothing is cut off, buttons are thumb-sized, one level is one round with one whole score, progress is kept.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BASE, ENGINES, launch } from './helpers.mjs';
import { gameClock, isShown, until } from './lib/game-clock.mjs';
import { cutByNavigation } from './lib/nav-cut.mjs';

const SIZES = [
    { name: 'phone', viewport: { width: 390, height: 844 }, hasTouch: true }, { name: 'small phone', viewport: { width: 320, height: 568 }, hasTouch: true },
    { name: 'phone on its side', viewport: { width: 844, height: 390 }, hasTouch: true }, { name: 'play page frame on a phone', viewport: { width: 357, height: 592 }, hasTouch: true },
    { name: 'play page frame on a laptop', viewport: { width: 902, height: 660 }, hasTouch: false }, { name: 'laptop', viewport: { width: 1440, height: 900 }, hasTouch: false },
];
async function layoutOk(page, label) {
    await page.waitForTimeout(550);
    // A slow machine may still be sliding the page in: measure where things stand, not where they pass (the clouds never stop).
    await page.waitForFunction(() => !document.getAnimations().some((a) => a.effect?.getComputedTiming().endTime !== Infinity && a.playState === 'running'), null, { timeout: 15000 });
    const r = await page.evaluate(() => {
        const roots = !document.getElementById('veil').hidden ? ['veil'] : ['home', 'play', 'card'], all = (q) => roots.flatMap((id) => [...document.getElementById(id).querySelectorAll(q)]).filter((e) => e.offsetWidth), out = (e) => { const b = e.getBoundingClientRect(); return b.left < -1 || b.right > innerWidth + 1 || b.top < -1 || b.bottom > innerHeight + 1; };
        const name = (e) => `${e.id || e.className} ${e.textContent.slice(0, 20)} ${e.offsetWidth}x${e.offsetHeight}`;
        return {
            sideways: document.documentElement.scrollWidth > innerWidth + 1 || all('.sheet, .menu').some((s) => s.scrollWidth > s.clientWidth + 1),
            small: all('button').filter((b) => b.offsetWidth < 44 || b.offsetHeight < 44).map(name), cut: all('button, .bank').filter((b) => b.scrollWidth > b.clientWidth + 1).map(name),
            outside: roots[0] === 'veil' ? [] : all('.top button, .bank, .dock button, .chipSays, #coach .g9kh, .card .row button, .pop, .menu').filter(out).map(name),
        };
    });
    assert.deepEqual(r, { sideways: false, small: [], cut: [], outside: [] }, label);
}
async function drag(page, x1, y1, x2, y2) {
    const [a, b] = await page.evaluate(([x1, y1, x2, y2]) => [BridgeGame.point(x1, y1), BridgeGame.point(x2, y2)], [x1, y1, x2, y2]);
    await page.mouse.move(...a); await page.mouse.down(); await page.mouse.move((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, { steps: 3 }); await page.mouse.move(b[0] + 4, b[1] - 3, { steps: 3 }); await page.mouse.up();
}
const state = (page) => page.evaluate(() => BridgeGame.state());

for (const engine of ENGINES) for (const size of SIZES) test(`${engine}: building a bridge on the ${size.name}`, async () => {
    const browser = await launch(engine);
    try {
        await Promise.all(['vi-VN', 'en-US'].map(async (locale) => {
            const ctx = await browser.newContext({ viewport: size.viewport, hasTouch: size.hasTouch, deviceScaleFactor: size.hasTouch ? 2 : 1, locale }), page = await ctx.newPage(), errors = [], rounds = [], outside = [];
            page.on('pageerror', (e) => errors.push(e.message)); page.on('request', (r) => { if (!r.url().startsWith(BASE)) outside.push(r.url()); });
            await page.exposeFunction('__round', (x) => rounds.push(x));
            await page.addInitScript(gameClock); await page.addInitScript(() => addEventListener('load', () => { const a = G9K.roundStart, b = G9K.roundEnd; G9K.roundStart = function () { __round('start'); return a.apply(this, arguments); }; G9K.roundEnd = function (v) { __round('end:' + v); return b.apply(this, arguments); }; }));
            await page.goto(BASE + '/g/bridge-builder/index.html', { waitUntil: 'load' }); await layoutOk(page, 'home'); assert.deepEqual(rounds, []); assert.equal(await page.locator('.cell:enabled').count(), 3);
            await page.locator('.menu .cta').click(); await layoutOk(page, 'level 1'); assert.deepEqual(rounds, ['start']);
            assert.ok(await page.evaluate(() => ['sky', 'land'].every((id) => { const e = document.getElementById(id), [x, y] = [innerWidth - 4, BridgeGame.point(2, 0)[1] + 30], q = e.width / e.clientWidth; return e.getContext('2d').getImageData(x * q, y * q, 1, 1).data[3] > 200; })), 'the scene fills the whole screen');
            await drag(page, 0, 0, 2, 0); assert.equal((await state(page)).bars, 'r0,0,2,0'); await page.locator('#bRun').click(); await layoutOk(page, 'crossing');
            await until(page, '#card .stars', isShown, 15, '#card .stars'); await layoutOk(page, 'result'); assert.deepEqual(rounds, ['start', 'end:829']);
            await page.locator('#card .cta').click(); await layoutOk(page, 'level 2'); assert.equal((await state(page)).bars, 'r0,0,2,0;r2,0,4,0', 'the road is laid already');
            await page.locator('#bRun').click(); await until(page, '#card .row', isShown, 15, '#card .row'); await layoutOk(page, 'fell'); assert.equal(rounds.length, 3, 'a fall does not end the round');
            assert.equal(await page.locator('#coach .g9kh').count(), 0, 'one fall is only explained');
            await page.locator('#card .cta').click(); await page.locator('#bRun').click(); await until(page, '#card .row', isShown, 15, '#card .row'); await page.waitForSelector('#coach .g9kh'); await layoutOk(page, 'Chip helps');
            assert.ok(await page.evaluate(() => { const a = document.querySelector('#coach .g9kh').getBoundingClientRect(), b = document.getElementById('card').getBoundingClientRect(); return a.left >= 0 && a.right <= innerWidth && a.top >= 0 && (a.bottom <= b.top + 1 || a.right <= b.left + 1); }), 'Chip does not cover the page');
            await page.locator('#card .cta').click(); await page.locator('#coach .g9kh-x').click(); await drag(page, 0, -1, 2, 0); assert.equal((await state(page)).bars.split(';').length, 4, 'the other side is built too');
            const mid = await page.evaluate(() => BridgeGame.point(1, -0.5)); await page.mouse.click(...mid); await layoutOk(page, 'a bar'); await page.locator('.pop .del').click(); assert.equal((await state(page)).cost, 80); await page.locator('#bUndo').click(); assert.equal((await state(page)).cost, 124);
            // two taps do the same as a drag
            await page.locator('#bUndo').click(); for (const p of [[0, -1], [2, 0]]) await page.mouse.click(...await page.evaluate((q) => BridgeGame.point(...q), p)); assert.equal((await state(page)).cost, 124);
            await page.locator('#bPlan').click(); assert.ok((await state(page)).helped); await page.locator('#bRun').click(); await until(page, '#card .stars', isShown, 15, '#card .stars'); assert.equal(rounds.at(-1), 'end:752', 'the sample plan costs 100 points');
            await page.locator('#card .cta').click(); await page.locator('#bHome').click(); assert.equal(rounds.at(-1), 'end:undefined', 'leaving early sends no score'); await layoutOk(page, 'home again');
            await page.locator('#bBook').click(); for (let i = 0; i < 3; i++) { await page.locator('.tabs button').nth(i).click(); await layoutOk(page, `notebook ${i}`); } assert.equal(await page.locator('[data-note="square-leans"]').count(), 1); await page.locator('.bookHead .round').click();
            await page.evaluate(() => { const d = JSON.parse(localStorage.getItem('g9k_bridge_builder')); BridgeLevels.forEach((l) => { d.lv[l.id] = { s: 2, p: 900, c: 1, d: '' }; }); localStorage.setItem('g9k_bridge_builder', JSON.stringify(d)); });
            await page.reload(); for (const n of [9, 13, 15]) { await page.locator('.cell').nth(n - 1).click(); await layoutOk(page, `level ${n}`); await page.locator('#bHome').click(); }
            assert.deepEqual(errors, []); assert.deepEqual(outside, []); assert.equal(rounds.filter((r) => r === 'start').length, 6); await ctx.close();
        }));
    } finally { await browser.close(); }
});

for (const engine of ENGINES) test(`${engine}: on the play page the old progress comes along and stays with the player`, async () => {
    const browser = await launch(engine);
    try {
        const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, locale: 'vi-VN' }), page = await ctx.newPage(), errors = [];
        page.on('pageerror', (e) => { if (!cutByNavigation(e.message, { api: /player\/(register|sync)/ })) errors.push(e.message); }); await page.route(/^https?:\/\/(?!localhost|127\.0\.0\.1)/, (r) => r.abort());
        await page.addInitScript(gameClock); await page.addInitScript((d) => { if (location.pathname.includes('/g/') && !localStorage.getItem('seeded')) { localStorage.setItem('seeded', '1'); localStorage.setItem('g9k_bridge_builder', d); } }, JSON.stringify({ v: 1, at: 3, tips: {}, lv: { plank: { s: 3, p: 829, c: 40, d: 'r0,0,2,0' }, strut: { s: 2, p: 700, c: 150, d: '' } } }));
        const play = async () => { await page.goto(BASE + '/play/g9k-bridge-builder', { waitUntil: 'load' }); let f; for (let i = 0; i < 80 && !(f = page.frames().find((x) => x.url().includes('/g/'))); i++) await page.waitForTimeout(250); await f.waitForFunction(() => window.BridgeGame); return f; };
        let g = await play(); assert.match(await g.textContent('.menu .cta'), /màn 3/, 'the old localStorage came along');
        await g.locator('.cell').nth(2).dispatchEvent('click'); await g.evaluate(() => { const b = BridgeLevels[2]; document.getElementById('bPlan').click(); return b.id; });
        await g.evaluate(() => document.getElementById('bRun').click()); await until(g, '#card .row', (q) => !!document.querySelector(q), 20, '#card .row'); await page.waitForTimeout(1300);
        await g.evaluate(() => localStorage.removeItem('g9k_bridge_builder'));
        g = await play(); assert.match(await g.textContent('.menu .cta'), /màn 3/, 'kept by Game9K now, not by the game'); assert.equal(await g.locator('.cell i svg.on').count(), 5);
        await g.locator('#bBook').dispatchEvent('click'); await g.locator('.tabs button').nth(2).dispatchEvent('click'); assert.equal(await g.locator('[data-note="square-leans"]').count(), 1, 'the notebook came back too');
        assert.deepEqual(errors, []); await ctx.close();
    } finally { await browser.close(); }
});
