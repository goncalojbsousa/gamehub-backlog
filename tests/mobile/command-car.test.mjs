// Chip Ra Lệnh (docs/nghiep-vu/109-chip-ra-lenh.md) on phones and a laptop: blocks are dragged and tapped into a program, moved, thrown away and undone;
// nothing is cut, buttons are thumb-sized, one level is one round with one whole score.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BASE, ENGINES, launch } from './helpers.mjs';

const SIZES = [
    { name: 'phone', viewport: { width: 390, height: 844 }, hasTouch: true },
    { name: 'small phone', viewport: { width: 320, height: 568 }, hasTouch: true },
    { name: 'phone on its side', viewport: { width: 844, height: 390 }, hasTouch: true },
    { name: 'play page frame on a phone', viewport: { width: 357, height: 592 }, hasTouch: true },
    { name: 'laptop', viewport: { width: 1440, height: 900 }, hasTouch: false },
];
async function layoutOk(page, label) {
    await page.waitForTimeout(380); // what popped in stands still
    const r = await page.evaluate(() => {
        const veil = document.getElementById('veil'), root = veil.hidden ? document : veil, seen = (e) => e.offsetWidth && getComputedStyle(e).visibility !== 'hidden', name = (e) => e.id || e.className + ' ' + e.textContent.slice(0, 20);
        const out = (e) => { const b = e.getBoundingClientRect(); return b.left < -1 || b.top < -1 || b.right > innerWidth + 1 || b.bottom > innerHeight + 1; };
        return {
            sideways: document.documentElement.scrollWidth > innerWidth + 1 || ['panel', 'work'].some((id) => { const e = document.getElementById(id); return e && e.scrollWidth > e.clientWidth + 1; }),
            small: [...root.querySelectorAll('button, summary')].filter((b) => seen(b) && (b.offsetWidth < 44 || b.offsetHeight < 44)).map(name),
            cut: [...root.querySelectorAll('.pal, .cta, .plain, .place, .lv, #bRun, .says, .grip')].filter((b) => seen(b) && (b.scrollWidth > b.clientWidth + 1 || b.scrollHeight > b.clientHeight + 1)).map(name),
            outside: veil.hidden ? [...document.querySelectorAll('#top button, #bar button, .pal, #pick button, .plate')].filter((e) => seen(e) && out(e)).map(name) : [],
        };
    });
    assert.deepEqual(r, { sideways: false, small: [], cut: [], outside: [] }, label);
}
/** A real drag with the pointer from the middle of one thing to a point. */
async function drag(page, from, x, y) {
    const a = await from.boundingBox(); await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2); await page.mouse.down(); await page.mouse.move(a.x + a.width / 2 + 9, a.y + a.height / 2 - 9, { steps: 2 }); await page.mouse.move(x, y, { steps: 5 }); await page.waitForTimeout(40); await page.mouse.up();
}
const text = (page) => page.evaluate(() => CarNow.text());
const open = (page, r, t) => page.evaluate(([r, t]) => CarNow.open(r, t), [r, t]);

for (const engine of ENGINES) for (const size of SIZES) test(`${engine}: commanding the rover on the ${size.name}`, async () => {
    const browser = await launch(engine);
    try {
        await Promise.all(['vi-VN', 'en-US'].map(async (locale) => {
            const ctx = await browser.newContext({ viewport: size.viewport, hasTouch: size.hasTouch, locale }), page = await ctx.newPage(), errors = [], rounds = [], outside = [];
            page.setDefaultTimeout(15000); page.on('pageerror', (e) => errors.push(e.message)); page.on('request', (r) => { if (!r.url().startsWith(BASE) && !r.url().startsWith('data:')) outside.push(r.url()); });
            await page.exposeFunction('__round', (x) => rounds.push(x));
            await page.addInitScript(() => addEventListener('load', () => { const a = G9K.roundStart, b = G9K.roundEnd; G9K.roundStart = function () { __round('start'); return a.apply(this, arguments); }; G9K.roundEnd = function (s) { __round('end:' + s); return b.apply(this, arguments); }; }));
            await page.goto(BASE + '/g/command-car/index.html', { waitUntil: 'load' }); await layoutOk(page, 'home'); assert.deepEqual(rounds, []);
            await page.locator('.cta').click(); await layoutOk(page, 'first level'); assert.deepEqual(rounds, ['start']); await page.waitForSelector('#hand');
            await page.locator('#bRun').click(); assert.ok(await page.locator('#toast').isVisible(), 'an empty program says so');
            // Drag one in, tap one in, throw one away, undo.
            const list = await page.locator('.lane .list').first().boundingBox();
            await drag(page, page.locator('.pal').first(), list.x + 40, list.y + 24); assert.equal(await text(page), 'F'); assert.equal(await page.locator('.fly').count(), 0);
            await page.locator('.pal').nth(1).click(); assert.equal(await text(page), 'FL');
            await drag(page, page.locator('.blk').nth(1), list.x + 2, list.y + 24); assert.equal(await text(page), 'LF', 'moved in front');
            await page.locator('.blk').first().click(); assert.equal(await text(page), 'F'); await page.locator('#bUndo').click(); assert.equal(await text(page), 'LF');
            const board = await page.locator('#scene').boundingBox(); await drag(page, page.locator('.blk').first(), board.x + 60, board.y + 60); assert.equal(await text(page), 'F', 'dropped on the board: thrown away');
            await page.locator('.pal').first().click(); await page.locator('#bRun').click(); await page.waitForSelector('.stars'); await layoutOk(page, 'result'); assert.deepEqual(rounds, ['start', 'end:200']);
            await page.locator('summary').click(); assert.match(await page.locator('.code pre').textContent(), /forward\(\);/);
            // Stuck, one command at a time, and a loop whose number is changed.
            await open(page, { c: 1, i: 0 }, ''); await layoutOk(page, 'new block'); await page.locator('.pal.n').click(); await page.locator('.pal.F').click(); assert.equal(await text(page), '3(F)'); await page.locator('#bRun').click(); await page.waitForFunction(() => !CarNow.running()); assert.ok(await page.locator('#toast, .g9kh').first().isVisible(), 'the game says what went wrong');
            await page.locator('.grip').click(); await layoutOk(page, 'number of turns'); await page.locator('#pick button', { hasText: '6' }).click(); assert.equal(await text(page), '6(F)');
            await page.locator('#bStep').click(); await page.waitForTimeout(450); assert.equal(await page.evaluate(() => CarNow.running()), true); await layoutOk(page, 'one at a time'); await page.locator('#bRun').click(); await page.locator('#bClear').click(); await page.waitForSelector('.stars'); assert.equal(rounds.at(-1), 'end:200');
            // The widest programs, hints, the job of the day.
            for (const [c, i] of [[1, 6], [2, 3], [2, 5], [3, 1], [3, 6]]) { await page.evaluate(([c, i]) => CarNow.open({ c, i }, CarCore.LEVELS[c][i].sol), [c, i]); await layoutOk(page, `${c + 1}-${i + 1}`); }
            await open(page, { c: 2, i: 5 }, 'u(e.b(R:FL))'); await page.locator('.box.e .grip').first().click(); await layoutOk(page, 'conditions'); await page.locator('#pick .cond').nth(0).click(); assert.equal(await text(page), 'u(e.l(R:FL))');
            await page.locator('#bHint').click(); await layoutOk(page, 'first hint'); await page.locator('#bHint').click(); await layoutOk(page, 'second hint');
            await page.evaluate(() => CarNow.open({ day: 20810 }, CarCore.make(20810).sol)); await layoutOk(page, 'job of the day'); await page.evaluate(() => CarNow.home()); assert.equal(rounds.at(-1), 'end:undefined', 'leaving early sends no score'); assert.equal(rounds.filter((r) => r === 'start').length, rounds.length / 2);
            await page.locator('.place').nth(0).click(); await layoutOk(page, 'levels'); await page.locator('.head .round').click(); await page.locator('.two .plain').nth(1).click(); await layoutOk(page, 'notebook'); await page.locator('#veil .round').click();
            assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('g9k_command_car_v1')).s['1.0'][0]), 3); assert.deepEqual(errors, []); assert.deepEqual(outside, []); await ctx.close();
        }));
    } finally { await browser.close(); }
});
