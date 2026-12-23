// Chip Thả Ghim Trái Đất (docs/nghiep-vu/106-chip-tha-ghim-trai-dat.md) on phones and a laptop: a tap drops the pin, a drag does not,
// nothing is cut, buttons are thumb-sized, five places are one round with one whole score, two players send no score.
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
    await page.waitForTimeout(260);
    const r = await page.evaluate(() => {
        const pages = !document.getElementById('veil').hidden, root = pages ? document.getElementById('veil') : document.getElementById('play'), panel = document.getElementById('panel').getBoundingClientRect();
        return {
            sideways: document.documentElement.scrollWidth > innerWidth + 1 || [...document.querySelectorAll('.sheet, .panel')].some((s) => s.scrollWidth > s.clientWidth + 1),
            small: [...root.querySelectorAll('button')].filter((b) => b.offsetWidth && (b.offsetWidth < 44 || b.offsetHeight < 44)).map((b) => b.id || b.className || b.textContent),
            cut: [...root.querySelectorAll('button, .bank, .fact, h1, h2')].filter((b) => b.offsetWidth && b.scrollWidth > b.clientWidth + 1).map((b) => b.className + ' ' + b.textContent),
            tiny: [...root.querySelectorAll('button, p, small, span, b')].filter((e) => e.offsetWidth && e.textContent.trim() && !e.children.length && parseFloat(getComputedStyle(e).fontSize) < 13).map((e) => e.textContent),
            // The map keeps enough room to play in, and the panel is all on the screen.
            crowded: !pages && Math.max(panel.top - 58, innerWidth - panel.right) < 130, outside: !pages && (panel.bottom > innerHeight + 1 || panel.left < -1 || panel.right > innerWidth + 1),
        };
    });
    assert.deepEqual(r, { sideways: false, small: [], cut: [], tiny: [], crowded: false, outside: false }, label);
}
/** A point of the map no panel covers. */
const free = (page) => page.evaluate(() => { const b = document.getElementById('panel').getBoundingClientRect(), side = b.width < innerWidth * 0.6; return side ? [(b.right + innerWidth) / 2, innerHeight / 2 + 20] : [innerWidth / 2 - 20, (58 + b.top) / 2 + 20]; });

for (const engine of ENGINES) for (const size of SIZES) test(`${engine}: pinning the planet on the ${size.name}`, async () => {
    const browser = await launch(engine);
    try {
        // English words are checked where they are the tightest and where they are the widest.
        await Promise.all((/^(small phone|laptop)$/.test(size.name) ? ['vi-VN', 'en-US'] : ['vi-VN']).map(async (locale) => {
            const ctx = await browser.newContext({ viewport: size.viewport, hasTouch: size.hasTouch, locale }), page = await ctx.newPage(), errors = [], rounds = [], outside = [];
            page.on('pageerror', (e) => errors.push(e.message)); page.on('request', (r) => { if (!r.url().startsWith(BASE)) outside.push(r.url()); });
            await page.exposeFunction('__round', (x) => rounds.push(x));
            await page.addInitScript(() => addEventListener('load', () => { const a = G9K.roundStart, b = G9K.roundEnd; G9K.roundStart = function () { __round('start'); return a.apply(this, arguments); }; G9K.roundEnd = function (v) { __round('end:' + v); return b.apply(this, arguments); }; }));
            await page.goto(BASE + '/g/earth-pin/index.html', { waitUntil: 'load' }); await layoutOk(page, 'home'); assert.deepEqual(rounds, []);
            await page.locator('.cta').click(); await layoutOk(page, 'first place'); assert.deepEqual(rounds, ['start']); assert.ok(await page.locator('#bGo').isDisabled());
            let [x, y] = await free(page), before = await page.evaluate(() => EarthNow.map.view().x);
            await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x - 60, y, { steps: 6 }); await page.mouse.up();
            assert.equal(await page.evaluate(() => EarthNow.state().pin), null, 'dragging moves the map only'); assert.ok(await page.evaluate(() => EarthNow.map.view().x) > before);
            for (let i = 0; i < 5; i++) {
                for (let c = 0; c < Math.min(2, i); c++) await page.locator('#bClue').click();
                await layoutOk(page, `place ${i + 1}, ${Math.min(3, i + 1)} clues`); [x, y] = await free(page); await page.waitForTimeout(350); await page.mouse.click(x, y); assert.ok(await page.evaluate(() => EarthNow.state().pin), 'a tap drops the pin');
                assert.ok(await page.evaluate(([x, y]) => { const b = document.querySelector('.pin').getBoundingClientRect(); return Math.hypot(b.left - x, b.top - y) < 3; }, [x, y]), 'the point of the pin is under the finger');
                await page.locator('#bGo').click(); await layoutOk(page, `answer ${i + 1}`); await page.waitForTimeout(700);
                assert.ok(await page.evaluate(() => [...document.querySelectorAll('.pin')].every((p) => { const b = p.getBoundingClientRect(), q = document.getElementById('panel').getBoundingClientRect(); return b.left > 0 && b.left < innerWidth && b.top > 40 && b.top < innerHeight && !(b.left > q.left && b.left < q.right && b.top > q.top && b.top < q.bottom); })), 'both pins in view');
                assert.equal(rounds.length, 1); await page.locator('#bNext').click();
            }
            await layoutOk(page, 'result'); assert.equal(rounds.length, 2); assert.match(rounds[1], /^end:\d+$/);
            const cta = await page.locator('.sheet .cta').boundingBox(); assert.ok(cta.y + cta.height <= size.viewport.height + 1, 'the next step is in view without scrolling');
            await page.locator('.sheet .plain').nth(1).click(); await layoutOk(page, 'notebook'); assert.equal(await page.locator('.page').count(), 5); await page.locator('.head .round').click(); await page.locator('.sheet .plain').last().click(); await layoutOk(page, 'home again');
            // Two players: each has a turn, the first pin is hidden, no score is sent.
            await page.locator('.trio .plain').nth(1).click(); await page.waitForTimeout(500);
            for (let i = 0; i < 5; i++) { for (let k = 0; k < 2; k++) { await page.evaluate((k) => EarthNow.drop([10 * k, 20 + k]), k); if (!i) await layoutOk(page, 'two players'); await page.locator('#bGo').click(); if (!k) assert.equal(await page.locator('.pin').count(), 0, 'the first pin is hidden'); } assert.equal(await page.locator('.pin').count(), 3); if (!i) await layoutOk(page, 'two players, answer'); await page.locator('#bNext').click(); }
            await layoutOk(page, 'two players, result'); assert.deepEqual(rounds.slice(2), ['start', 'end:undefined']);
            await page.evaluate(() => EarthNow.play('day')); await page.keyboard.press('ArrowRight'); await page.keyboard.press('Enter'); assert.ok(await page.evaluate(() => EarthNow.state().pin), 'the keyboard drops a pin'); await page.locator('#bHome').click(); assert.deepEqual(rounds.slice(4), ['start', 'end:undefined']);
            assert.deepEqual(errors, []); assert.deepEqual(outside, []); await ctx.close();
        }));
    } finally { await browser.close(); }
});
