// Chip Và Đội Bạch Cầu (docs/nghiep-vu/89-bao-ve-co-the.md) on phones and a laptop: one tap starts, dragging moves the cell,
// buttons are thumb-sized, nothing is cut, two fingers move two cells, a round ends with one whole score.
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
    await page.waitForTimeout(120);
    const r = await page.evaluate(() => ({
        sideways: document.documentElement.scrollWidth > innerWidth + 1 || [...document.querySelectorAll('.sheet')].some((s) => s.scrollWidth > s.clientWidth + 1),
        small: [...document.querySelectorAll('button')].filter((b) => b.offsetWidth && (b.offsetWidth < 44 || b.offsetHeight < 44)).map((b) => b.id || b.className || b.textContent),
        cut: [...document.querySelectorAll('button, .bank, .way, .fact, .toast:not([hidden])')].filter((b) => b.offsetWidth && b.scrollWidth > b.clientWidth + 1).map((b) => b.className + ' ' + b.textContent),
    }));
    assert.deepEqual(r, { sideways: false, small: [], cut: [] }, label);
}
/** A finger, as the browser reports it; Playwright's own touch cannot hold two at once. */
const finger = (page, type, id, x, y) => page.evaluate(([type, id, x, y]) => document.getElementById('view').dispatchEvent(new PointerEvent(type, { pointerId: id, pointerType: 'touch', clientX: x, clientY: y, bubbles: true, cancelable: true })), [type, id, x, y]);
const heroes = (page) => page.evaluate(() => ImmuneTeamNow.state().heroes.map((h) => h.x));

for (const engine of ENGINES) for (const size of SIZES) test(`${engine}: guarding an organ, alone and together, on the ${size.name}`, async () => {
    const browser = await launch(engine);
    try {
        await Promise.all(['vi-VN', 'en-US'].map(async (locale) => { // both languages at once: the whole phone suite is close to its time limit on CI
            const ctx = await browser.newContext({ viewport: size.viewport, hasTouch: size.hasTouch, locale }), page = await ctx.newPage(), errors = [], rounds = [], outside = [];
            page.on('pageerror', (e) => errors.push(e.message)); page.on('request', (r) => { if (!r.url().startsWith(BASE)) outside.push(r.url()); });
            await page.exposeFunction('__round', (x) => rounds.push(x));
            await page.addInitScript(() => addEventListener('load', () => { const a = G9K.roundStart, b = G9K.roundEnd; G9K.roundStart = function () { __round('start'); return a.apply(this, arguments); }; G9K.roundEnd = function (v) { __round('end:' + v); return b.apply(this, arguments); }; }));
            await page.goto(BASE + '/g/immune-team/index.html', { waitUntil: 'load' }); await page.waitForTimeout(300); await layoutOk(page, 'home'); assert.deepEqual(rounds, []);
            await page.locator('.cta').click(); await layoutOk(page, 'playing'); assert.deepEqual(rounds, ['start']);
            await page.waitForSelector('#chipFace svg', { state: 'attached' }); // Chip's hint: under the cell wall, clear of the net button
            const hint = await page.evaluate(() => { const q = (id) => document.getElementById(id).getBoundingClientRect(), s = ImmuneTeamNow.state(), b = q('chipSays'), n = q('net0'); return { shown: b.width > 0, field: b.top >= s.wallY * innerHeight / s.H - 1, net: b.right <= n.left }; });
            assert.deepEqual(hint, { shown: true, field: true, net: true });
            const { width: w, height: h } = size.viewport, [x0] = await heroes(page);
            await finger(page, 'pointerdown', 1, w * 0.5, h * 0.7); await finger(page, 'pointermove', 1, w * 0.72, h * 0.7); await page.waitForFunction((x) => ImmuneTeamNow.state().heroes[0].x > x + 4, x0, { timeout: 8000 }); // the cell follows the finger await finger(page, 'pointerup', 1, w * 0.72, h * 0.7);
            await page.locator('#net0').dispatchEvent('pointerdown'); assert.equal(await page.evaluate(() => ImmuneTeamNow.state().nets.length), 1);
            await page.locator('#bPause').click(); await layoutOk(page, 'pause'); await page.locator('.sheet .plain').first().click(); await layoutOk(page, 'notebook'); await page.locator('.sheet .round').click();
            await page.locator('.sheet .plain').nth(1).click(); await page.waitForSelector('.sheet .stats', { timeout: 4000 }); await page.waitForTimeout(600); await layoutOk(page, 'result'); await page.waitForSelector('.sheet .g9kc-result'); assert.equal(rounds.length, 2); assert.match(rounds[1], /^end:\d+$/);
            await page.locator('.sheet .plain').click(); await page.locator('.two .plain').nth(0).click(); await layoutOk(page, 'team rules'); await page.locator('.cta').click(); await page.waitForTimeout(100); await layoutOk(page, 'team');
            const [a, b] = await heroes(page); assert.ok(a < b, 'player 1 on the left');
            await finger(page, 'pointerdown', 1, w * 0.25, h * 0.7); await finger(page, 'pointerdown', 2, w * 0.75, h * 0.7); await finger(page, 'pointermove', 1, w * 0.12, h * 0.7); await finger(page, 'pointermove', 2, w * 0.88, h * 0.7); 
            await page.waitForFunction(([a, b]) => { const h = ImmuneTeamNow.state().heroes; return h[0].x < a - 2 && h[1].x > b + 2; }, [a, b], { timeout: 8000 }); // two fingers, two cells
            await page.keyboard.press('Escape'); await page.locator('.sheet .plain').nth(1).click(); await page.waitForSelector('.sheet .stats', { timeout: 4000 }); assert.equal(rounds.at(-1), 'end:undefined', 'no score from a team round');
            await page.locator('.sheet .plain').click(); await page.locator('.two .plain').nth(1).click(); await layoutOk(page, 'duel rules'); await page.locator('.cta').click(); await page.waitForTimeout(100); await layoutOk(page, 'duel');
            const before = await page.evaluate(() => ImmuneTeamNow.state().germs.length); await finger(page, 'pointerdown', 3, w * 0.5, h * 0.12); await page.waitForFunction((n) => ImmuneTeamNow.state().germs.length > n, before, { timeout: 8000 }); // the rival sends a germ
            assert.deepEqual(errors, []); assert.deepEqual(outside, []); await ctx.close();
        }));
    } finally { await browser.close(); }
});
