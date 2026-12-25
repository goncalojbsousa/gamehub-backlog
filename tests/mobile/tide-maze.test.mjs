// Chip Và Con Nước (docs/nghiep-vu/130-g-chip-me-cung.md) on phones and a laptop: a tap, a drag and the keys all walk, the water
// catches a slow Chip, nothing is cut off, buttons are thumb-sized, one trip is one round with one whole score, a code sends none.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BASE, ENGINES, launch } from './helpers.mjs';

const SIZES = [
    { name: 'phone', viewport: { width: 390, height: 844 }, hasTouch: true }, { name: 'small phone', viewport: { width: 320, height: 568 }, hasTouch: true },
    { name: 'phone on its side', viewport: { width: 844, height: 390 }, hasTouch: true }, { name: 'play page frame on a phone', viewport: { width: 357, height: 592 }, hasTouch: true },
    { name: 'play page frame on a laptop', viewport: { width: 902, height: 660 }, hasTouch: false }, { name: 'laptop', viewport: { width: 1440, height: 900 }, hasTouch: false },
];
async function layoutOk(page, label) {
    await page.waitForTimeout(500);
    const r = await page.evaluate(() => {
        const paged = !document.getElementById('veil').hidden, all = (q) => [...document.getElementById(paged ? 'veil' : 'play').querySelectorAll(q)].filter((e) => e.offsetWidth), out = (e) => { const b = e.getBoundingClientRect(); return b.left < -1 || b.right > innerWidth + 1 || b.top < -1 || b.bottom > innerHeight + 1; };
        const name = (e) => `${e.id || e.className} ${e.textContent.slice(0, 20)} ${e.offsetWidth}x${e.offsetHeight}`, map = [];
        if (!paged) for (let c = 0; c < Tide.N; c++) if (TideGame.trip().map.h[c] > 0) { const [x, y] = TideGame.point(c); if (x < 8 || x > innerWidth - 8 || y < 56 || y > innerHeight - 8) map.push(c); }
        return {
            sideways: document.documentElement.scrollWidth > innerWidth + 1 || all('.sheet, .start').some((s) => s.scrollWidth > s.clientWidth + 1), small: all('button').filter((b) => b.offsetWidth < 44 || b.offsetHeight < 44).map(name),
            cut: all('button, .stats div').filter((b) => b.scrollWidth > b.clientWidth + 1).map(name), outside: all('.top button, .gauge, .dock, .dock button, .toast, .start').filter(out).map(name), map,
        };
    });
    assert.deepEqual(r, { sideways: false, small: [], cut: [], outside: [], map: [] }, label);
}
const state = (page) => page.evaluate(() => TideGame.state());
/** Runs the rules forward without waiting; the screen follows. `play` walks as the test player does. */
const ahead = (page, to, play) => page.evaluate(([to, play]) => { const g = TideGame.trip(); let i = 0; while (g.t < to) { if (play && !g.path.length && g.next < 0 && !g.raft && i++ % 20 === 0) { const go = g.bag.length > 3 ? g.map.huts : g.items.filter((t) => t.state === 'lie').map((t) => t.cell), r = Tide.route(g, (c) => go.includes(c), undefined, undefined, 1); if (r) g.path = r.steps; } Tide.step(g); } }, [to, play]);

for (const engine of ENGINES) for (const size of SIZES) test(`${engine}: a trip through the mangroves on the ${size.name}`, async () => {
    const browser = await launch(engine);
    try {
        await Promise.all(['vi-VN', 'en-US'].map(async (locale) => {
            const ctx = await browser.newContext({ viewport: size.viewport, hasTouch: size.hasTouch, deviceScaleFactor: size.hasTouch ? 2 : 1, locale }), page = await ctx.newPage(), errors = [], rounds = [], outside = [];
            page.on('pageerror', (e) => errors.push(e.message)); page.on('request', (r) => { if (!r.url().startsWith(BASE)) outside.push(r.url()); }); await page.exposeFunction('__round', (x) => rounds.push(x));
            await page.addInitScript(() => addEventListener('load', () => { const a = G9K.roundStart, b = G9K.roundEnd; G9K.roundStart = function () { __round('start'); return a.apply(this, arguments); }; G9K.roundEnd = function (v) { __round('end:' + v); return b.apply(this, arguments); }; }));
            await page.goto(BASE + '/g/tide-maze/index.html', { waitUntil: 'load' }); await layoutOk(page, 'home'); assert.deepEqual(rounds, []);
            await page.locator('.cta').click(); await layoutOk(page, 'first words'); assert.deepEqual(rounds, ['start']); const from = await state(page); assert.equal(from.kind, 'shared');
            // a tap on the nearest piece of litter walks there and picks it up
            const near = await page.evaluate(() => { const g = TideGame.trip(), d = Tide.far(g.map, g.cell), i = g.items.filter((t) => t.state === 'lie').sort((a, b) => d[a.cell] - d[b.cell])[0]; return TideGame.point(i.cell); });
            await page.mouse.click(...near); await page.waitForFunction(() => TideGame.state().bag > 0, null, { timeout: 20000 });
            // a drag walks along an open path, and stops when the finger lifts
            const way = await page.evaluate(() => { const g = TideGame.trip(); g.path = []; const d = [0, 1, 2, 3].find((d) => Tide.beside(g, d) >= 0), a = TideGame.point(g.cell), b = TideGame.point(Tide.beside(g, d)); return { a, b, cell: g.cell }; });
            const k = 40 / Math.hypot(way.b[0] - way.a[0], way.b[1] - way.a[1]); await page.mouse.move(...way.a); await page.mouse.down(); await page.mouse.move(way.a[0] + (way.b[0] - way.a[0]) * k, way.a[1] + (way.b[1] - way.a[1]) * k, { steps: 3 });
            await page.waitForFunction((c) => TideGame.state().cell !== c, way.cell, { timeout: 20000 }); await page.waitForTimeout(300); await page.mouse.up();
            await page.waitForFunction(() => { const g = TideGame.trip(); return g.next < 0 && g.want < 0; }, null, { timeout: 20000 });
            if (!size.hasTouch) { const key = await page.evaluate(() => { const g = TideGame.trip(), d = [0, 1, 2, 3].find((d) => Tide.beside(g, d) >= 0), [ax, ay] = TideGame.point(g.cell), [bx, by] = TideGame.point(Tide.beside(g, d)); return { c: g.cell, k: Math.abs(bx - ax) > Math.abs(by - ay) ? (bx > ax ? 'ArrowRight' : 'KeyA') : (by > ay ? 'KeyS' : 'ArrowUp') }; }); await page.keyboard.down(key.k); await page.waitForFunction((c) => TideGame.state().cell !== c, key.c, { timeout: 20000 }); await page.keyboard.up(key.k); }
            await page.locator('#bLook').click(); await page.waitForFunction(() => document.getElementById('bLook').getAttribute('aria-pressed') === 'true');
            // pausing holds the water
            await page.locator('#bPause').click(); const held = (await state(page)).t; await layoutOk(page, 'pause'); assert.equal((await state(page)).t, held); assert.equal(rounds.length, 1); await page.locator('.cta').click();
            // left on a low place, Chip is caught and drifts to high ground
            await page.evaluate(() => { const g = TideGame.trip(); g.path = []; g.next = -1; g.p = 0; g.cell = g.map.h.indexOf(1); }); await ahead(page, 21, false); await page.waitForFunction(() => TideGame.trip().caught === 1 && !TideGame.state().raft, null, { timeout: 30000 }); await layoutOk(page, 'after the float');
            await ahead(page, 149.5, true); await page.waitForSelector('.result', { timeout: 30000 }); await page.waitForSelector('.result .g9kc-say'); await layoutOk(page, 'result');
            const score = (await state(page)).score; assert.ok(Number.isInteger(score) && score > 1000, String(score)); assert.deepEqual(rounds, ['start', `end:${score}`]);
            const code = await page.locator('.code b').textContent(); await page.locator('.two .plain').first().click(); await layoutOk(page, 'notebook'); assert.equal(await page.locator('[data-note="can-gio"].shut').count(), 0); await page.locator('[data-close]').click(); await page.locator('.two .plain').last().click();
            // the same map by its code: a round without a score; leaving early sends none either
            await page.locator('.tile').nth(1).click(); await page.locator('.type').fill('ABC'); await page.locator('.cta').click(); await layoutOk(page, 'a wrong code'); assert.ok((await page.locator('.bad').textContent()).length > 5); await page.locator('.type').fill(code.toLowerCase()); await page.locator('.cta').click();
            assert.equal((await state(page)).kind, 'code'); await ahead(page, 149.8, true); await page.waitForSelector('.result', { timeout: 30000 }); await layoutOk(page, 'result by code'); assert.equal(rounds.at(-1), 'end:undefined'); await page.locator('.two .plain').last().click();
            await page.locator('.tile.day').click(); assert.equal((await state(page)).kind, 'day'); await layoutOk(page, 'today'); await page.locator('#bPause').click(); await page.locator('.two .plain').last().click(); assert.equal(rounds.at(-1), 'end:undefined'); assert.equal(rounds.length, 6);
            assert.deepEqual(errors, []); assert.deepEqual(outside, []); await ctx.close();
        }));
    } finally { await browser.close(); }
});
