// Chip Rung Chuông Đêm Đông (docs/nghiep-vu/105-winter-bells.md) on phones and a laptop: one tap starts, every bell is thumb-sized and inside the
// screen, a tap on the beat counts, two fingers ring together, a song ends with one whole score.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BASE, ENGINES, launch } from './helpers.mjs';

const SIZES = [
    { name: 'phone', viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true },
    { name: 'small phone', viewport: { width: 320, height: 568 }, hasTouch: true, isMobile: true },
    { name: 'phone on its side', viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true },
    { name: 'play page frame on a phone', viewport: { width: 357, height: 592 }, hasTouch: true, isMobile: true },
    { name: 'play page frame on a laptop', viewport: { width: 902, height: 660 } },
    { name: 'laptop', viewport: { width: 1440, height: 900 } },
];
async function layoutOk(page, label, main) {
    await page.waitForTimeout(120);
    const r = await page.evaluate((main) => {
        const seen = (n) => { const q = n.getBoundingClientRect(); return q.width > 0 && getComputedStyle(n).visibility !== 'hidden'; }, name = (n) => n.className || n.textContent, cta = main && document.querySelector(main)?.getBoundingClientRect();
        return {
            sideways: document.documentElement.scrollWidth > innerWidth + 1 || [...document.querySelectorAll('.sheet, .pick')].some((s) => s.scrollWidth > s.clientWidth + 1),
            small: [...document.querySelectorAll('button')].filter((n) => seen(n) && (n.offsetWidth < 44 || n.offsetHeight < 44)).map(name), cut: [...document.querySelectorAll('button, h1')].filter((n) => seen(n) && n.scrollWidth > n.clientWidth + 3).map(name),
            hidden: !!main && !(cta && cta.top >= 0 && cta.bottom <= innerHeight + 1),
        };
    }, main);
    assert.deepEqual(r, { sideways: false, small: [], cut: [], hidden: false }, label);
}
/** Every bell: big enough for a thumb, inside the screen, not on another bell. */
async function bellsOk(page, label) {
    const bad = await page.evaluate(() => { const { spots } = WinterBellsNow.state(), w = innerWidth, h = innerHeight, out = []; spots.forEach((p, i) => { if (p.size * 2 < 44) out.push('small ' + i); if (p.x - p.size < 0 || p.x + p.size > w || p.y + p.size > h || p.y - p.size * 1.6 < 60) out.push('outside ' + i); spots.forEach((q, j) => { if (j > i && Math.abs(p.x - q.x) < p.size + q.size - 2 && Math.abs(p.y - q.y) < p.size * 1.6) out.push('together ' + i + ' ' + j); }); }); return out; });
    assert.deepEqual(bad, [], label);
}
/** Waits until the next note is due, then taps its bell (and its mate) as a finger would. The easy level takes a ring up to
 * 230 ms off the beat; on a slow machine one frame alone can be 100 ms, so the tap may come anywhere well inside that. */
const tapNext = (page, pair) => page.evaluate((pair) => new Promise((done, fail) => {
    const until = performance.now() + 14000; (function look() {
        const s = WinterBellsNow.state(), n = s.round.due.find((x) => !x.got && (!pair || x.pair) && x.t > s.now - 130); if (n && n.t - s.now < 60) { const v = document.getElementById('view'), q = v.getBoundingClientRect(), all = s.round.due.filter((x) => x === n || (n.pair && x.pair === n.pair)); all.forEach((x, i) => { const p = s.spots[x.bell]; v.dispatchEvent(new PointerEvent('pointerdown', { pointerId: i + 1, pointerType: 'touch', clientX: q.left + p.x, clientY: q.top + p.y, bubbles: true, cancelable: true })); }); return done(all.map((x) => x.got)); }
        if (performance.now() > until) return fail(new Error('no note came')); requestAnimationFrame(look);
    })();
}), pair);

for (const engine of ENGINES) for (const size of SIZES) test(`${engine}: the bells ring on the ${size.name}`, async () => {
    const browser = await launch(engine);
    try {
        await Promise.all(['vi-VN', 'en-US'].map(async (locale) => {
            const ctx = await browser.newContext({ viewport: size.viewport, hasTouch: !!size.hasTouch, isMobile: !!size.isMobile, locale }), page = await ctx.newPage(), errors = [], rounds = [], outside = [];
            page.on('pageerror', (e) => errors.push(e.message)); page.on('request', (r) => { if (!r.url().startsWith(BASE)) outside.push(r.url()); }); await page.exposeFunction('__round', (x) => rounds.push(x));
            await page.addInitScript(() => addEventListener('load', () => { const a = G9K.roundStart, b = G9K.roundEnd; G9K.roundStart = function () { __round('start'); return a.apply(this, arguments); }; G9K.roundEnd = function (v) { __round('end:' + v); return b.apply(this, arguments); }; }));
            await page.goto(BASE + '/g/winter-bells/index.html', { waitUntil: 'load' }); await page.waitForTimeout(300); await layoutOk(page, 'songs', '.cta'); assert.deepEqual(rounds, []);
            await page.locator('.bookB').click(); await layoutOk(page, 'notebook'); await page.locator('.sheet .round').click();
            await page.locator('.cta').click(); await layoutOk(page, 'playing'); await bellsOk(page, 'one player'); assert.deepEqual(rounds, ['start']); assert.ok(await page.locator('#chipSays').isVisible(), 'Chip says how to ring');
            const got = await tapNext(page); assert.ok(['near', 'far'].includes(got[0]), String(got)); assert.ok(await page.evaluate(() => WinterBellsNow.state().round.score) > 0);
            await page.locator('#bPause').click(); await layoutOk(page, 'pause', '.goB'); const held = await page.evaluate(() => WinterBellsNow.state().now); await page.waitForTimeout(200); assert.equal(await page.evaluate(() => WinterBellsNow.state().now), held, 'the song waits'); await page.locator('.goB').click();
            await page.evaluate(() => WinterBellsNow.auto(120000)); await page.waitForSelector('.sheet .stats'); await page.waitForSelector('.sheet .g9kc-result'); await layoutOk(page, 'result'); assert.equal(rounds.length, 2); assert.match(rounds[1], /^end:\d+$/); assert.equal(await page.evaluate(() => { const s = WinterBellsNow.state(); return s.lit; }), await page.evaluate(() => WinterBellsNow.state().panes), 'the whole town is lit');
            await page.locator('.homeB').click(); await page.locator('.songs button').nth(3).click(); await page.locator('.twoB').click(); await layoutOk(page, 'two players', '.cta'); await page.locator('.cta').click(); await bellsOk(page, 'two players'); const both = await tapNext(page, true); assert.equal(both.length, 2); assert.ok(both.every((x) => x === 'near' || x === 'far'), String(both)); assert.equal(await page.evaluate(() => WinterBellsNow.state().round.together), 1);
            if (!size.isMobile) { const before = await page.evaluate(() => { const r = WinterBellsNow.state().round; return r.near + r.far + r.spare; }); await page.keyboard.press('f'); await page.keyboard.press('j'); assert.equal(await page.evaluate(() => { const r = WinterBellsNow.state().round; return r.near + r.far + r.spare; }), before + 2, 'each player has keys'); }
            await page.locator('#bPause').click(); await page.locator('.stopB').click(); await page.waitForSelector('.sheet .stats'); assert.equal(rounds.at(-1), 'end:undefined', 'no score from a team round');
            assert.deepEqual(errors, []); assert.deepEqual(outside, []); await ctx.close();
        }));
    } finally { await browser.close(); }
});
