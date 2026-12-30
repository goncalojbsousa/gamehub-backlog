// Chip Khám Phá Cơ Thể (docs/nghiep-vu/93-chip-runner.md) on phones and a laptop: one tap starts, thumbs run, jump, shoot and hold the shield,
// every button is thumb-sized and inside the screen, a round ends with one whole score, two players each have their own keys.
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
async function layoutOk(page, label, playing = false) {
    await page.waitForTimeout(120);
    const r = await page.evaluate((playing) => {
        const seen = (n) => { const q = n.getBoundingClientRect(); return q.width > 0 && getComputedStyle(n).visibility !== 'hidden'; }, name = (n) => n.id || n.className || n.textContent, hands = playing ? [...document.querySelectorAll('.pad, .act, .round, .fx-sound, .bank, .gun, .lives, .way')].filter(seen) : [];
        const hit = (p, q) => p.left < q.right - 1 && q.left < p.right - 1 && p.top < q.bottom - 1 && q.top < p.bottom - 1, round = (n) => n.classList.contains('act');
        // round buttons: their circles must not meet, their boxes may touch at the corners
        const meet = (n, m) => { const p = n.getBoundingClientRect(), q = m.getBoundingClientRect(); return round(n) && round(m) ? Math.hypot(p.left + p.width / 2 - q.left - q.width / 2, p.top + p.height / 2 - q.top - q.height / 2) < (p.width + q.width) / 2 - 4 : hit(p, q); };
        return {
            sideways: document.documentElement.scrollWidth > innerWidth + 1 || [...document.querySelectorAll('.sheet')].some((s) => s.scrollWidth > s.clientWidth + 1),
            small: [...document.querySelectorAll('button')].filter((n) => seen(n) && (n.offsetWidth < 44 || n.offsetHeight < 44)).map(name), cut: [...document.querySelectorAll('.cta, .plain, .bank, .fact, .way')].filter((n) => seen(n) && n.scrollWidth > n.clientWidth + 6).map(name),
            out: hands.filter((n) => { const q = n.getBoundingClientRect(); return q.left < -1 || q.top < -1 || q.right > innerWidth + 1 || q.bottom > innerHeight + 1; }).map(name), together: hands.flatMap((n, i) => hands.slice(i + 1).filter((m) => meet(n, m)).map((m) => name(n) + ' / ' + name(m))),
        };
    }, playing);
    assert.deepEqual(r, { sideways: false, small: [], cut: [], out: [], together: [] }, label);
}
const send = (page, sel, type, id, dx = 0) => page.evaluate(([sel, type, id, dx]) => { const n = document.querySelector(sel), q = n.getBoundingClientRect(); n.dispatchEvent(new PointerEvent(type, { pointerId: id, pointerType: 'touch', clientX: q.left + q.width / 2 + dx, clientY: q.top + q.height / 2, bubbles: true, cancelable: true })); }, [sel, type, id, dx]);
/** Waits for what a hand should do, instead of for a fixed time. */
const until = (page, what, arg) => page.waitForFunction(what, arg, { timeout: 8000 });
const xs = (page) => page.evaluate(() => ChipRunnerNow.state().runners.map((p) => p.x));

for (const engine of ENGINES) for (const size of SIZES) test(`${engine}: Chip runs, jumps and shoots on the ${size.name}`, async () => {
    const browser = await launch(engine);
    try {
        await Promise.all(['vi-VN', 'en-US'].map(async (locale) => {
            const ctx = await browser.newContext({ viewport: size.viewport, hasTouch: !!size.hasTouch, isMobile: !!size.isMobile, locale }), page = await ctx.newPage(), errors = [], rounds = [], outside = [];
            page.on('pageerror', (e) => errors.push(e.message)); page.on('request', (r) => { if (!r.url().startsWith(BASE)) outside.push(r.url()); }); await page.exposeFunction('__round', (x) => rounds.push(x));
            await page.addInitScript(() => addEventListener('load', () => { const a = G9K.roundStart, b = G9K.roundEnd; G9K.roundStart = function () { __round('start'); return a.apply(this, arguments); }; G9K.roundEnd = function (v) { __round('end:' + v); return b.apply(this, arguments); }; }));
            await page.goto(BASE + '/g/chip-runner/index.html', { waitUntil: 'load' }); await page.waitForTimeout(300); await layoutOk(page, 'home'); assert.deepEqual(rounds, []); await page.locator('.cta').click(); await layoutOk(page, 'playing', true); assert.deepEqual(rounds, ['start']); assert.ok(await page.locator('#chipSays').isVisible(), 'Chip says how to run');
            const [x0] = await xs(page), phone = size.isMobile;
            if (phone) { await send(page, '#hands0 .pad', 'pointerdown', 1, 30); await until(page, (x) => ChipRunnerNow.state().runners[0].x > x + 1, x0); await send(page, '.act.jump', 'pointerdown', 2); await until(page, () => ChipRunnerNow.state().runners[0].y > 1); await send(page, '.act.jump', 'pointerup', 2); await send(page, '#hands0 .pad', 'pointerup', 1); await send(page, '.act.fire', 'pointerdown', 3); await until(page, () => ChipRunnerNow.state().shots.length > 0); await page.waitForTimeout(320); await send(page, '.act.fire', 'pointerup', 3); await send(page, '.act.guard', 'pointerdown', 4); await until(page, () => ChipRunnerNow.state().runners[0].up); await send(page, '.act.guard', 'pointerup', 4); }
            else { await page.keyboard.down('d'); await until(page, (x) => ChipRunnerNow.state().runners[0].x > x + 1, x0); await page.keyboard.down('w'); await until(page, () => ChipRunnerNow.state().runners[0].y > 1); await page.keyboard.up('w'); await page.keyboard.up('d'); await page.keyboard.down('j'); await until(page, () => ChipRunnerNow.state().shots.length > 0); await page.keyboard.up('j'); await page.keyboard.down('e'); await until(page, () => ChipRunnerNow.state().runners[0].up); await page.keyboard.up('e'); }
            await page.locator('#bPause').click(); await layoutOk(page, 'pause'); const held = await page.evaluate(() => ChipRunnerNow.state().t); await page.waitForTimeout(200); assert.equal(await page.evaluate(() => ChipRunnerNow.state().t), held, 'the round waits'); await page.locator('.bookB').click(); await layoutOk(page, 'notebook'); await page.locator('.sheet .round').click();
            await page.locator('.stopB').click(); await page.waitForSelector('.sheet .stats', { timeout: 4000 }); await page.waitForSelector('.sheet .g9kc-result'); await layoutOk(page, 'result'); assert.equal(rounds.length, 2); assert.match(rounds[1], /^end:\d+$/); await page.locator('.sheet .plain').click();
            if (!phone) {
                await page.locator('.pairB').click(); await layoutOk(page, 'two players'); await page.locator('.cta').click(); await layoutOk(page, 'team', true); const a = await xs(page); await page.keyboard.down('d'); await page.keyboard.down('ArrowRight'); await until(page, (x) => { const r = ChipRunnerNow.state().runners; return r[0].x > x[0] + 0.6 && r[1].x > x[1] + 0.6; }, a); await page.keyboard.up('d'); await page.keyboard.up('ArrowRight');
                await page.keyboard.press('Escape'); await page.locator('.stopB').click(); await page.waitForSelector('.sheet .stats', { timeout: 4000 }); assert.equal(rounds.at(-1), 'end:undefined', 'no score from a team round');
            }
            assert.deepEqual(errors, []); assert.deepEqual(outside, []); await ctx.close();
        }));
    } finally { await browser.close(); }
});

// 30/12/2026: phones get the two-player mode too, on their side. Standing up there is no room for two sets of buttons, so the round waits.
for (const engine of ENGINES) for (const [w, h] of [[844, 390], [667, 375], [568, 320]]) test(`${engine}: two players share a phone on its side, ${w}×${h}`, async () => {
    const browser = await launch(engine);
    try {
        const ctx = await browser.newContext({ viewport: { width: h, height: w }, hasTouch: true, isMobile: true, locale: 'vi-VN' }), page = await ctx.newPage(), errors = [];
        page.on('pageerror', (e) => errors.push(e.message)); await page.goto(BASE + '/g/chip-runner/index.html', { waitUntil: 'load' }); await page.waitForTimeout(300);
        await page.locator('.pairB').click(); await layoutOk(page, 'two players, standing'); assert.ok(await page.locator('.turn').isVisible(), 'asks to turn the phone'); assert.ok(await page.locator('.cta').isDisabled());
        await page.setViewportSize({ width: w, height: h }); await page.waitForFunction(() => !document.querySelector('.cta').disabled); assert.ok(await page.locator('.turn').isHidden()); await layoutOk(page, 'two players, on its side');
        await page.locator('.cta').click(); await layoutOk(page, 'team', true);
        const halves = await page.evaluate(() => [0, 1].map((i) => [...document.querySelectorAll(`#hands${i} .pad, #hands${i} .act`)].every((n) => { const q = n.getBoundingClientRect(); return i ? q.left >= innerWidth / 2 : q.right <= innerWidth / 2; }))); assert.deepEqual(halves, [true, true], 'each player keeps to one half');
        const a = await xs(page); await send(page, '#hands0 .pad', 'pointerdown', 1, 20); await send(page, '#hands1 .pad', 'pointerdown', 2, 20); await until(page, (x) => { const r = ChipRunnerNow.state().runners; return r[0].x > x[0] + 0.6 && r[1].x > x[1] + 0.6; }, a);
        await page.setViewportSize({ width: h, height: w }); await page.waitForSelector('.sheet .turn'); assert.ok(await page.locator('.cta').isDisabled(), 'standing up again: the round waits'); const t = await page.evaluate(() => ChipRunnerNow.state().t); await page.waitForTimeout(200); assert.equal(await page.evaluate(() => ChipRunnerNow.state().t), t);
        await page.setViewportSize({ width: w, height: h }); await page.waitForFunction(() => !document.querySelector('.cta').disabled); await page.locator('.cta').click(); await until(page, (t) => ChipRunnerNow.state().t > t, t); assert.deepEqual(errors, []); await ctx.close();
    } finally { await browser.close(); }
});
