// Chip Thắp Sáng Thành Phố (docs/nghiep-vu/113-chip-thap-sang-thanh-pho.md) on phones and a laptop: placing by tap and by drag, drawing a line,
// running a day, one city is one round with one whole score, nothing is cut and every button is thumb-sized.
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
    await page.waitForTimeout(450);
    const r = await page.evaluate(() => {
        const pages = !document.getElementById('veil').hidden, root = pages ? document.getElementById('veil') : document.getElementById('field'), out = (e) => { const b = e.getBoundingClientRect(); return b.left < -1 || b.right > innerWidth + 1 || b.top < -3 || b.bottom > innerHeight + 1; };
        const panel = document.getElementById('panel').getBoundingClientRect(), box = LightNow.box(), hidden = pages ? [] : LightNow.state().places.filter((p) => { const q = LightNow.spot(p.id); return q.x < 4 || q.x > innerWidth - 4 || q.y < 56 || q.y > innerHeight - 4 || (q.x > panel.left && q.x < panel.right && q.y > panel.top && q.y < panel.bottom); }).map((p) => p.id);
        return {
            sideways: document.documentElement.scrollWidth > innerWidth + 1 || [...document.querySelectorAll('.sheet')].some((s) => s.scrollWidth > s.clientWidth + 1),
            small: [...root.querySelectorAll('button')].filter((b) => b.offsetWidth && (b.offsetWidth < 40 || b.offsetHeight < 44)).map((b) => b.id || b.className || b.textContent),
            cut: [...root.querySelectorAll('.cta, .plain, .run, .bank .line, #say, .item span')].filter((b) => b.offsetWidth && b.scrollWidth > b.clientWidth + 1).map((b) => b.className + ' ' + b.textContent),
            tiny: [...root.querySelectorAll('p, span, b, button, small')].filter((e) => e.offsetWidth && e.textContent.trim() && !e.children.length && parseFloat(getComputedStyle(e).fontSize) < 14).map((e) => e.textContent),
            outside: pages ? [] : [...root.querySelectorAll('.panel, .item, .run, .mini, .bank, .tip:not([hidden])')].filter((e) => e.offsetWidth && out(e)).map((e) => e.id || e.className),
            hidden, crowded: box.u < 2,
        };
    });
    assert.deepEqual(r, { sideways: false, small: [], cut: [], tiny: [], outside: [], hidden: [], crowded: false }, label);
}
const spot = (page, id) => page.evaluate((x) => LightNow.spot(x), id);
async function slide(page, a, b) { await page.mouse.move(a.x, a.y); await page.mouse.down(); await page.mouse.move((a.x + b.x) / 2, (a.y + b.y) / 2, { steps: 4 }); await page.mouse.move(b.x, b.y, { steps: 4 }); await page.mouse.up(); }
const built = (page) => page.evaluate(() => { const s = LightNow.state(); return [Object.keys(s.put).length, s.lines.length]; });

for (const engine of ENGINES) for (const size of SIZES) test(`${engine}: lighting the city on the ${size.name}`, async () => {
    const browser = await launch(engine);
    try {
        await Promise.all(['vi-VN', 'en-US'].map(async (locale) => {
            const ctx = await browser.newContext({ viewport: size.viewport, hasTouch: size.hasTouch, locale }), page = await ctx.newPage(), errors = [], rounds = [], outside = [];
            page.on('pageerror', (e) => errors.push(e.message)); page.on('request', (r) => { if (!r.url().startsWith(BASE)) outside.push(r.url()); });
            await page.exposeFunction('__round', (x) => rounds.push(x));
            await page.addInitScript(() => addEventListener('load', () => { const a = G9K.roundStart, b = G9K.roundEnd; G9K.roundStart = function () { __round('start'); return a.apply(this, arguments); }; G9K.roundEnd = function (v) { __round('end:' + v); return b.apply(this, arguments); }; }));
            await page.goto(BASE + '/g/light-city/index.html', { waitUntil: 'load' }); await layoutOk(page, 'home'); assert.deepEqual(rounds, []);
            await page.locator('.cta').click(); await layoutOk(page, 'first city'); assert.deepEqual(rounds, ['start']); assert.ok(await page.locator('#tip').isVisible(), 'Chip shows the first step');
            // Tap the card, tap the ground, then draw the line.
            await page.locator('.item[data-kind=sun]').click(); let p = await spot(page, 'p'); await page.mouse.click(p.x, p.y); assert.deepEqual(await built(page), [1, 0]);
            await page.waitForTimeout(500); await slide(page, p, await spot(page, 'a')); assert.deepEqual(await built(page), [1, 1]); await layoutOk(page, 'linked'); assert.ok(await page.locator('#say.ok').isVisible());
            await page.locator('#bUndo').click(); assert.deepEqual(await built(page), [1, 0]); await slide(page, p, await spot(page, 'a'));
            await page.mouse.click(p.x, p.y); assert.ok(await page.locator('#about').isVisible(), 'a tap on a source tells about it'); await page.locator('#about button').click(); assert.deepEqual(await built(page), [0, 0]);
            // Drag the card itself.
            const card = await page.locator('.item[data-kind=sun]').boundingBox(); await slide(page, { x: card.x + card.width / 2, y: card.y + card.height / 2 }, p); assert.deepEqual(await built(page), [1, 0]); await page.waitForTimeout(400); await slide(page, p, await spot(page, 'a'));
            await page.locator('#bRun').click(); await page.waitForTimeout(300); await layoutOk(page, 'the day runs'); await page.evaluate(() => LightNow.skip(96)); await page.waitForSelector('.sheet .stars', { timeout: 6000 }); await layoutOk(page, 'result');
            assert.deepEqual(rounds, ['start', 'end:349']); assert.equal(await page.locator('.big.stars svg.on').count(), 3); assert.ok(await page.locator('.sheet .fact').isVisible(), 'a new page of the notebook');
            await page.locator('.sheet .two .plain').nth(1).click(); await layoutOk(page, 'notebook'); await page.locator('.head .round').click();
            await page.locator('.sheet .two .plain').nth(2).click(); await layoutOk(page, 'choose a city'); assert.equal(await page.locator('.list button').count(), 12); assert.equal(await page.locator('.list button:disabled').count(), 9);
            for (const n of [3, 5, 8, 11]) {
                await page.evaluate((i) => LightNow.city(i), n); await layoutOk(page, `city ${n + 1}, empty`); assert.equal(rounds.at(-1), 'start');
                await page.evaluate((i) => { const s = LightNow.state(), l = LightCore.LEVELS[i]; for (const k in l.sol.put) LightCore.put(s, l.sol.put[k], k); LightNow.change(); }, n); await page.waitForTimeout(450);
                // Every line of the answer can be drawn by hand between two places.
                for (const [a, b] of n === 11 || n === 5 ? await page.evaluate((i) => LightCore.LEVELS[i].sol.lines, n) : []) await slide(page, await spot(page, a), await spot(page, b));
                if (n === 11 || n === 5) assert.equal(await page.evaluate(() => LightNow.state().lines.length), await page.evaluate((i) => LightCore.LEVELS[i].sol.lines.length, n)); await layoutOk(page, `city ${n + 1}, built`);
            }
            await page.locator('#bPause').click(); await layoutOk(page, 'paused'); await page.locator('.cta').click();
            await page.evaluate(() => LightNow.town()); await layoutOk(page, 'growing city'); assert.equal(rounds.at(-2), 'end:undefined', 'leaving early sends no score');
            await page.evaluate(() => { const s = LightNow.state(), use = s.places.find((p) => LightCore.isUse(p)); for (const p of s.places) for (const k of ['wind', 'sun', 'bat']) if (Math.hypot(p.x - use.x, p.y - use.y) < LightCore.REACH && LightCore.put(s, k, p.id)) LightCore.link(s, p.id, use.id); LightNow.change(); });
            if (await page.evaluate(() => LightNow.state().lines.length)) { const before = rounds.length; await page.locator('#bRun').click(); await page.evaluate(() => LightNow.skip(96)); await page.waitForSelector('.gifts, .sheet .score', { timeout: 6000 }); await layoutOk(page, 'evening'); if (await page.locator('.gifts').count()) { assert.equal(rounds.length, before, 'the round goes on'); await page.locator('.gifts button').first().click(); await layoutOk(page, 'day two'); assert.equal(await page.evaluate(() => LightNow.state().day), 1); } }
            await page.locator('#bPause').click(); await page.locator('.sheet .two .plain').nth(1).click(); await layoutOk(page, 'home again');
            // Opened again: the very same town, and no round until the player does something.
            const put = await page.evaluate(() => { const k = LightNow.kept(); return [k.now, k.run && JSON.stringify(k.run.put), k.run && k.run.gifts.length, k.stars[0]]; }); assert.equal(put[0], 'town'); assert.equal(put[3], 3);
            const played = rounds.length; await page.reload({ waitUntil: 'load' }); await layoutOk(page, 'home with a town to go back to'); await page.locator('.cta').click(); await layoutOk(page, 'the town again'); assert.deepEqual(await page.evaluate(() => { const s = LightNow.state(); return ['town', JSON.stringify(s.put), s.day, 3]; }), put); assert.equal(rounds.length, played, 'only looking is not a round');
            await page.locator('#bPause').click(); await layoutOk(page, 'paused, with everything'); await page.locator('.b-restart').click(); await layoutOk(page, 'are you sure'); await page.locator('.b-yes').click(); await layoutOk(page, 'started over'); assert.deepEqual(await page.evaluate(() => { const k = LightNow.kept(); return [k.stars[0], k.now, k.best[0] > 0]; }), [0, null, true]); assert.equal(rounds.length, played);
            await page.locator('.cta').click(); await page.locator('#bPause').click(); await page.locator('.b-restore').click(); await page.waitForTimeout(300); assert.equal(await page.evaluate(() => LightNow.kept().stars[0]), 3, 'the earlier save is back');
            // Chip helps at the second slip of a kind, beside the board, and keeps the tip.
            await page.evaluate(() => { LightNow.city(3); LightCore.put(LightNow.state(), 'hydro', 'r'); LightNow.change(); }); await page.waitForTimeout(450); for (let i = 0; i < 2; i++) { await slide(page, await spot(page, 'r'), await spot(page, 'b')); await page.waitForTimeout(120); }
            await page.locator('.g9kh').waitFor({ timeout: 4000 }); await layoutOk(page, 'Chip helps'); await page.locator('.g9kh-say').click(); await layoutOk(page, 'tips'); assert.equal(await page.locator('.entry').count(), 1); await page.locator('.head .round').click(); await page.locator('.sheet .two .plain').nth(1).click();
            assert.equal(rounds.filter((r) => r === 'start').length, rounds.length / 2); assert.deepEqual(errors, []); assert.deepEqual(outside, []); await ctx.close();
        }));
    } finally { await browser.close(); }
});
