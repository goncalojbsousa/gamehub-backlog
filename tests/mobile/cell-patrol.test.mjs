// Chip Tuần Tra Tế Bào (docs/nghiep-vu/90-cell-patrol.md) on phones and a laptop: one tap starts, dragging moves, a quick tap swaps
// the white cell, buttons are thumb-sized, nothing is cut, two fingers move two cells, a round ends with one whole score.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BASE, ENGINES, launch, settle } from './helpers.mjs';

const SIZES = [
    { name: 'phone', viewport: { width: 390, height: 844 }, hasTouch: true },
    { name: 'small phone', viewport: { width: 320, height: 568 }, hasTouch: true },
    { name: 'phone on its side', viewport: { width: 844, height: 390 }, hasTouch: true },
    { name: 'play page frame on a phone', viewport: { width: 357, height: 592 }, hasTouch: true },
    { name: 'play page frame on a laptop', viewport: { width: 902, height: 660 }, hasTouch: false },
    { name: 'laptop', viewport: { width: 1440, height: 900 }, hasTouch: false },
];
async function layoutOk(page, label) {
    await page.waitForTimeout(120);
    const r = await page.evaluate(() => {
        const box = (id) => { const e = document.getElementById(id); return e && e.offsetWidth ? e.getBoundingClientRect() : null; }, tip = box('chipSays'), hits = tip ? ['bPick', 'bMark', 'field'].filter((id) => { const b = box(id); return b && tip.left < b.right - 1 && tip.right > b.left + 1 && tip.top < b.bottom - 1 && tip.bottom > b.top + 1; }) : [];
        return {
            sideways: document.documentElement.scrollWidth > innerWidth + 1 || [...document.querySelectorAll('.sheet')].some((s) => s.scrollWidth > s.clientWidth + 1),
            small: [...document.querySelectorAll('button')].filter((b) => b.offsetWidth && (b.offsetWidth < 44 || b.offsetHeight < 44)).map((b) => b.id || b.className || b.textContent),
            cut: [...document.querySelectorAll('button:not(.tag):not(.pick), .name, .row small, .fact, .toast:not([hidden]), #chipText')].filter((b) => b.offsetWidth && b.scrollWidth > b.clientWidth + 1).map((b) => b.className + ' ' + b.textContent),
            tall: [...document.querySelectorAll('#chipText')].filter((b) => b.offsetHeight > document.getElementById('dock').offsetHeight).length, hits,
        };
    });
    assert.deepEqual(r, { sideways: false, small: [], cut: [], tall: 0, hits: [] }, label);
}
/** A finger, as the browser reports it; Playwright's own touch cannot hold two at once. */
const finger = (page, type, id, x, y) => page.evaluate(([type, id, x, y]) => document.getElementById('view').dispatchEvent(new PointerEvent(type, { pointerId: id, pointerType: 'touch', clientX: x, clientY: y, bubbles: true, cancelable: true })), [type, id, x, y]);
const places = () => CellPatrolNow.state().heroes.map((h) => h.x), heroes = (page) => page.evaluate(places);
/** A quick tap in one go: two calls from the test can be more than the game's 260 ms apart on a busy machine. */
const tap = (page, id, x, y) => page.evaluate(([id, x, y]) => ['pointerdown', 'pointerup'].forEach((type) => document.getElementById('view').dispatchEvent(new PointerEvent(type, { pointerId: id, pointerType: 'touch', clientX: x, clientY: y, bubbles: true, cancelable: true }))), [id, x, y]);
const now = (page) => page.evaluate(() => CellPatrolNow.state().heroes[0].type);

for (const engine of ENGINES) for (const size of SIZES) test(`${engine}: sending the right white cell, alone and together, on the ${size.name}`, async () => {
    const browser = await launch(engine);
    try {
        for (const locale of ['vi-VN', 'en-US']) {
            const ctx = await browser.newContext({ viewport: size.viewport, hasTouch: size.hasTouch, locale }), page = await ctx.newPage(), errors = [], rounds = [], outside = [];
            page.on('pageerror', (e) => errors.push(e.message)); page.on('request', (r) => { if (!r.url().startsWith(BASE)) outside.push(r.url()); });
            await page.exposeFunction('__round', (x) => rounds.push(x));
            await page.addInitScript(() => addEventListener('load', () => { const a = G9K.roundStart, b = G9K.roundEnd; G9K.roundStart = function () { __round('start'); return a.apply(this, arguments); }; G9K.roundEnd = function (v) { __round('end:' + v); return b.apply(this, arguments); }; }));
            await page.goto(BASE + '/g/cell-patrol/index.html', { waitUntil: 'load' }); await page.waitForTimeout(300); await layoutOk(page, 'home'); assert.deepEqual(rounds, []);
            await page.locator('.cta').click(); await page.waitForSelector('#chipSays:not([hidden])'); await layoutOk(page, 'playing, with a hint'); assert.deepEqual(rounds, ['start']);
            const { width: w, height: h } = size.viewport, y = h * 0.7, [x0] = await heroes(page);
            await finger(page, 'pointerdown', 1, w * 0.5, y); await finger(page, 'pointermove', 1, w * 0.72, y);
            // The game moves at most 0.05 s per frame, and a browser that has just started may draw only one or two in half a second: wait for the move, not for a fixed time.
            const followed = (x) => x[0] > x0 + 4; assert.ok(followed(await settle(page, places, followed)), 'the cell follows the finger'); await finger(page, 'pointerup', 1, w * 0.72, y); assert.equal(await now(page), 't', 'a drag is not a tap');
            await tap(page, 1, w * 0.5, y); assert.equal(await now(page), 'nk', 'a quick tap swaps'); await page.locator('#bPick').dispatchEvent('pointerdown'); assert.equal(await now(page), 't'); await page.keyboard.press('Space'); assert.equal(await now(page), 'nk');
            await page.evaluate(() => { CellPatrolNow.state().gauge = PatrolCore.GAUGE; }); await page.locator('#bMark').dispatchEvent('pointerdown'); assert.ok(await page.evaluate(() => CellPatrolNow.state().mark > 0));
            // every hint fits in the dock
            for (const id of await page.evaluate(() => Object.keys(PatrolText.TIPS))) { await page.evaluate((id) => { const b = document.getElementById('chipSays'); document.getElementById('chipText').textContent = PatrolText.TIPS[id][/^vi/.test(document.documentElement.lang) ? 0 : 1]; b.hidden = false; }, id); await layoutOk(page, 'hint ' + id); }
            await page.locator('#bPause').click(); await layoutOk(page, 'pause'); await page.locator('.sheet .plain').first().click(); await layoutOk(page, 'notebook'); await page.locator('.sheet .round').click();
            await page.locator('.sheet .plain').nth(1).click(); await page.waitForSelector('.sheet .stats', { timeout: 4000 }); await page.waitForTimeout(500); await layoutOk(page, 'result'); await page.waitForSelector('.sheet .g9kc-result'); assert.equal(rounds.length, 2); assert.match(rounds[1], /^end:\d+$/);
            await page.locator('.sheet .plain').click(); await page.locator('.two .plain').nth(0).click(); await layoutOk(page, 'team rules'); await page.locator('.cta').click(); await page.waitForTimeout(100); await layoutOk(page, 'team');
            const [a, b] = await heroes(page); assert.ok(a < b, 'player 1 on the left');
            await finger(page, 'pointerdown', 1, w * 0.25, y); await finger(page, 'pointerdown', 2, w * 0.75, y); await finger(page, 'pointermove', 1, w * 0.12, y); await finger(page, 'pointermove', 2, w * 0.88, y);
            const parted = ([a2, b2]) => a2 < a - 2 && b2 > b + 2; assert.ok(parted(await settle(page, places, parted)), 'two fingers, two cells');
            await page.keyboard.press('Escape'); await page.locator('.sheet .plain').nth(1).click(); await page.waitForSelector('.sheet .stats', { timeout: 4000 }); assert.equal(rounds.at(-1), 'end:undefined', 'no score from a team round');
            assert.deepEqual(errors, []); assert.deepEqual(outside, []); await ctx.close();
        }
    } finally { await browser.close(); }
});
