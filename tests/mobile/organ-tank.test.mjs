// Chip Và Xe Tăng Tí Hon (docs/nghiep-vu/91-organ-tank.md) on phones and a laptop: one tap starts, the stick drives, the star shoots,
// every button is thumb-sized and off the board, two players have their own hands, a round ends with one whole score.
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
async function layoutOk(page, label, playing = false) {
    await page.waitForTimeout(120);
    const r = await page.evaluate((playing) => {
        const seen = (n) => { const q = n.getBoundingClientRect(); return q.width > 0 && getComputedStyle(n).visibility !== 'hidden'; }, name = (n) => n.id || n.className || n.textContent;
        const hands = playing ? [...document.querySelectorAll('.stick, .act, .round, .fx-sound')].filter(seen) : [], b = OrganTankNow.board(), box = { left: b.x, top: b.y, right: b.x + 11 * b.u, bottom: b.y + 13 * b.u };
        const hit = (p, q) => p.left < q.right - 1 && q.left < p.right - 1 && p.top < q.bottom - 1 && q.top < p.bottom - 1;
        return {
            sideways: document.documentElement.scrollWidth > innerWidth + 1 || [...document.querySelectorAll('.sheet')].some((s) => s.scrollWidth > s.clientWidth + 1),
            small: [...document.querySelectorAll('button')].filter((n) => seen(n) && (n.offsetWidth < 44 || n.offsetHeight < 44)).map(name),
            cut: [...document.querySelectorAll('button, .bank, .way, .fact, .about')].filter((n) => seen(n) && n.scrollWidth > n.clientWidth + 6).map(name),
            out: hands.filter((n) => { const q = n.getBoundingClientRect(); return q.left < -1 || q.top < -1 || q.right > innerWidth + 1 || q.bottom > innerHeight + 1; }).map(name),
            onBoard: hands.filter((n) => hit(n.getBoundingClientRect(), box)).map(name),
            together: hands.flatMap((n, i) => hands.slice(i + 1).filter((m) => hit(n.getBoundingClientRect(), m.getBoundingClientRect())).map((m) => name(n) + ' / ' + name(m))),
        };
    }, playing);
    assert.deepEqual(r, { sideways: false, small: [], cut: [], out: [], onBoard: [], together: [] }, label);
}
const send = (page, sel, type, id, dx = 0, dy = 0) => page.evaluate(([sel, type, id, dx, dy]) => { const n = document.querySelector(sel), q = n.getBoundingClientRect(); n.dispatchEvent(new PointerEvent(type, { pointerId: id, pointerType: 'touch', clientX: q.left + q.width / 2 + dx, clientY: q.top + q.height / 2 + dy, bubbles: true, cancelable: true })); }, [sel, type, id, dx, dy]);
/** Waits for what a hand should do, instead of for a fixed time. */
const until = (page, what, arg) => page.waitForFunction(what, arg, { timeout: 8000 });
const state = (page) => page.evaluate(() => { const s = OrganTankNow.state(); return { x: s.tanks.map((t) => t.x), shots: s.shots.length, shields: s.shields.length, rival: s.rival && { x: s.rival.x, y: s.rival.y } }; });

for (const engine of ENGINES) for (const size of SIZES) test(`${engine}: the tank, alone and together, on the ${size.name}`, async () => {
    const browser = await launch(engine);
    try {
        await Promise.all(['vi-VN', 'en-US'].map(async (locale) => { // both languages at once: the whole phone suite is close to its time limit on CI
            const ctx = await browser.newContext({ viewport: size.viewport, hasTouch: size.hasTouch, locale }), page = await ctx.newPage(), errors = [], rounds = [], outside = [];
            page.on('pageerror', (e) => errors.push(e.message)); page.on('request', (r) => { if (!r.url().startsWith(BASE)) outside.push(r.url()); });
            await page.exposeFunction('__round', (x) => rounds.push(x));
            await page.addInitScript(() => addEventListener('load', () => { const a = G9K.roundStart, b = G9K.roundEnd; G9K.roundStart = function () { __round('start'); return a.apply(this, arguments); }; G9K.roundEnd = function (v) { __round('end:' + v); return b.apply(this, arguments); }; }));
            await page.goto(BASE + '/g/organ-tank/index.html', { waitUntil: 'load' }); await page.waitForTimeout(300); await layoutOk(page, 'home'); assert.deepEqual(rounds, []);
            await page.locator('.cta').click(); await layoutOk(page, 'playing', true); assert.deepEqual(rounds, ['start']); assert.ok(await page.locator('#chipSays').isVisible(), 'Chip says how to drive');
            const [x0] = (await state(page)).x;
            if (size.hasTouch) { await send(page, '#hands0 .stick', 'pointerdown', 1, -30, 0); await until(page, (x) => OrganTankNow.state().tanks[0].x < x - 0.8, x0); await send(page, '#hands0 .stick', 'pointerup', 1); await send(page, '.act.fire', 'pointerdown', 2); await page.waitForFunction(() => OrganTankNow.state().shots.length > 0); await send(page, '.act.fire', 'pointerup', 2); }
            else { await page.keyboard.down('a'); await until(page, (x) => OrganTankNow.state().tanks[0].x < x - 0.8, x0); await page.keyboard.up('a'); await page.keyboard.down('Space'); await page.waitForFunction(() => OrganTankNow.state().shots.length > 0); await page.keyboard.up('Space'); }
            assert.ok((await state(page)).x[0] < x0 - 0.8, 'the tank drives'); await send(page, '.shieldBtn', 'pointerdown', 3); assert.equal((await state(page)).shields, 1);
            await page.evaluate(() => { OrganTankNow.state().charge = 14; }); await send(page, '#guard', 'pointerdown', 4); assert.ok(await page.evaluate(() => !!OrganTankNow.state().guard), 'the organ defends itself');
            await page.locator('#bPause').click(); await layoutOk(page, 'pause'); await page.locator('.sheet .plain').first().click(); await layoutOk(page, 'notebook'); await page.locator('.sheet .round').click();
            await page.locator('.sheet .plain').nth(1).click(); await page.waitForSelector('.sheet .stats', { timeout: 4000 }); await page.waitForSelector('.sheet .g9kc-result'); await layoutOk(page, 'result'); assert.equal(rounds.length, 2); assert.match(rounds[1], /^end:\d+$/);
            await page.locator('.sheet .plain').click(); await page.locator('.two .plain').nth(0).click(); await layoutOk(page, 'team rules'); await page.locator('.cta').click(); await layoutOk(page, 'team', true);
            const a = (await state(page)).x;
            if (size.hasTouch) { await send(page, '#hands0 .stick', 'pointerdown', 1, -25, 0); await send(page, '#hands1 .stick', 'pointerdown', 2, 25, 0); await until(page, (x) => { const t = OrganTankNow.state().tanks; return t[0].x < x[0] - 0.5 && t[1].x > x[1] + 0.5; }, a); } else { await page.keyboard.down('a'); await page.keyboard.down('ArrowRight'); await until(page, (x) => { const t = OrganTankNow.state().tanks; return t[0].x < x[0] - 0.5 && t[1].x > x[1] + 0.5; }, a); await page.keyboard.up('a'); await page.keyboard.up('ArrowRight'); }
            const b = (await state(page)).x; assert.ok(b[0] < a[0] - 0.5 && b[1] > a[1] + 0.5, 'two players, two tanks');
            await page.keyboard.press('Escape'); await page.locator('.sheet .plain').nth(1).click(); await page.waitForSelector('.sheet .stats', { timeout: 4000 }); assert.equal(rounds.at(-1), 'end:undefined', 'no score from a team round');
            await page.locator('.sheet .plain').click(); await page.locator('.two .plain').nth(1).click(); await layoutOk(page, 'duel rules'); await page.locator('.cta').click(); await layoutOk(page, 'duel', true);
            const r = (await state(page)).rival; if (size.hasTouch) { await send(page, '#hands1 .stick', 'pointerdown', 5, 25, 0); await until(page, (x) => OrganTankNow.state().rival.x > x + 0.4, r.x); } else { await page.keyboard.down('ArrowRight'); await until(page, (x) => OrganTankNow.state().rival.x > x + 0.4, r.x); await page.keyboard.up('ArrowRight'); }
            assert.ok((await state(page)).rival.x > r.x + 0.4, 'the captain moves'); assert.deepEqual(errors, []); assert.deepEqual(outside, []); await ctx.close();
        }));
    } finally { await browser.close(); }
});
