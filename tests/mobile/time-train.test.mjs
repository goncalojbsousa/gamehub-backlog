// Đoàn Tàu Thời Gian (docs/nghiep-vu/110-doan-tau-thoi-gian.md) on phones and a laptop: a wagon goes in by dragging and by tapping, nothing is cut,
// buttons are thumb-sized, one trip is one round with one whole score, the trip of the day counts once.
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
    await page.waitForTimeout(480); // the pop and the plates are over
    const r = await page.evaluate(() => {
        const open = !document.getElementById('veil').hidden, home = !document.getElementById('home').hidden, root = open ? document.getElementById('veil') : document.getElementById('field'), out = (e) => { const b = e.getBoundingClientRect(); return b.left < -2 || b.right > innerWidth + 2 || b.top < -2 || b.bottom > innerHeight + 2; };
        return {
            sideways: document.documentElement.scrollWidth > innerWidth + 1 || [...document.querySelectorAll('.sheet, .home')].some((s) => s.scrollWidth > s.clientWidth + 1),
            small: [...root.querySelectorAll('button')].filter((b) => b.offsetWidth && (b.offsetWidth < 44 || b.offsetHeight < 44)).map((b) => b.id || b.className),
            cut: [...root.querySelectorAll('button, .fact, .side, .headline')].filter((b) => b.offsetWidth && b.scrollWidth > b.clientWidth + 2).map((b) => b.className + ' ' + b.textContent),
            names: [...root.querySelectorAll('.car .name')].filter((n) => n.offsetWidth && n.firstChild.offsetHeight > n.offsetHeight + 5).map((n) => n.textContent),
            tiny: [...root.querySelectorAll('.clue, .fact p, .car .name span, small, .sub, .entry p')].filter((e) => e.offsetWidth && parseFloat(getComputedStyle(e).fontSize) < 13.4).map((e) => e.className + e.textContent),
            outside: open || home ? [] : [...root.querySelectorAll('.car, .gap span, .fact, .side, .go-on, .top > *')].filter((e) => e.offsetWidth && out(e)).map((e) => e.className + ' ' + e.textContent),
        };
    });
    assert.deepEqual(r, { sideways: false, small: [], cut: [], names: [], tiny: [], outside: [] }, label);
}
const place = (page, right) => page.evaluate((right) => { const g = TrainNow.state(), ok = TrainCore.placesOf(g.train, g.cur); return right ? ok[0] : [...Array(g.train.length + 1).keys()].find((k) => !ok.includes(k)); }, right);
async function tap(page, right = true) { await page.waitForSelector('.gap'); await page.locator('.gap').nth(await place(page, right)).click(); await page.waitForSelector('#bNext', { timeout: 6000 }); }
const next = (page) => page.locator('#bNext').click();
/** The wagon is picked up on the platform and let go over the place. */
async function pull(page) {
    await page.waitForSelector('.gap'); const i = await place(page, true), a = await page.locator('#fresh').boundingBox(), b = await page.locator('.gap').nth(i).boundingBox(), size = await page.evaluate(() => TrainNow.state().train.length);
    await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2); await page.mouse.down(); await page.mouse.move(b.x + 60, b.y + 90, { steps: 4 }); await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 5 });
    assert.equal(await page.locator('.gap.near').count(), 1, 'the place shows where the wagon will go'); await page.mouse.up(); await page.waitForSelector('#bNext'); assert.equal(await page.evaluate(() => TrainNow.state().train.length), size + 1);
}

// Every size and language checks the layout; the rules of rounds are the same everywhere, so one phone and one laptop ride every kind of trip.
// Reduced motion keeps the waits short; the phone in Vietnamese runs with the full movement.
for (const engine of ENGINES) for (const size of SIZES) test(`${engine}: a ride through time on the ${size.name}`, async () => {
    const browser = await launch(engine);
    try {
        await Promise.all(['vi-VN', 'en-US'].map(async (locale) => {
            const all = ['phone', 'laptop'].includes(size.name) && locale === 'vi-VN', ctx = await browser.newContext({ viewport: size.viewport, hasTouch: size.hasTouch, locale, reducedMotion: all && size.name === 'phone' ? 'no-preference' : 'reduce' }), page = await ctx.newPage(), errors = [], rounds = [], outside = [];
            page.on('pageerror', (e) => errors.push(e.message)); page.on('request', (r) => { if (!r.url().startsWith(BASE)) outside.push(r.url()); });
            await page.exposeFunction('__round', (x) => rounds.push(x));
            await page.addInitScript(() => addEventListener('load', () => { const a = G9K.roundStart, b = G9K.roundEnd; G9K.roundStart = function () { __round('start'); return a.apply(this, arguments); }; G9K.roundEnd = function (v) { __round('end:' + v); return b.apply(this, arguments); }; }));
            await page.goto(BASE + '/g/time-train/index.html', { waitUntil: 'load' }); await page.waitForTimeout(1700); await layoutOk(page, 'home'); assert.deepEqual(rounds, []);
            await page.locator('.cta').click(); await page.waitForSelector('.gap'); await layoutOk(page, 'first wagon'); assert.deepEqual(rounds, ['start']);
            await pull(page); await layoutOk(page, 'told'); await next(page); for (let i = 0; i < 3; i++) { await tap(page); await next(page); }
            await page.waitForSelector('.sheet.end'); await layoutOk(page, 'result'); assert.deepEqual(rounds, ['start', 'end:520']);
            await page.locator('.two .plain').last().click(); await page.locator('.route').nth(2).click(); await layoutOk(page, 'stations'); assert.equal(await page.locator('.station:not(:disabled)').count(), 2); await page.locator('.head .round').click();
            await page.evaluate(() => TrainNow.play({ mode: 'level', route: 'vn', n: 5 })); for (let i = 0; i < 6; i++) { await tap(page); await next(page); } await page.waitForSelector('.gap'); await layoutOk(page, 'a full train'); await tap(page, false); await layoutOk(page, 'a slip is explained');
            assert.ok(await page.evaluate(() => TrainNow.state().train.every((id, i, all) => !i || TrainFacts.FACTS[all[i - 1]].y <= TrainFacts.FACTS[id].y)), 'the wagon has rolled to where it belongs');
            await page.locator('#bHome').click(); assert.equal(rounds.at(-1), 'end:undefined', 'leaving early sends no score');
            const day = () => page.locator('.m-day').click(), ride = async () => { for (let i = 0; i < 7; i++) { await tap(page); await next(page); } await page.waitForSelector('.sheet.end'); };
            await day(); await ride(); await layoutOk(page, 'trip of the day'); assert.equal(rounds.at(-1), 'end:1100'); if (all) { await page.locator('.two .plain').first().click(); await ride(); assert.equal(rounds.at(-1), 'end:undefined', 'the same day a second time is only for fun'); } await page.locator('.two .plain').last().click();
            await page.evaluate(() => TrainNow.play({ mode: 'long' }, 5)); for (let i = 0; i < 6; i++) { await tap(page); await next(page); } await page.waitForSelector('.gap', { timeout: 6000 }); assert.equal(await page.evaluate(() => TrainNow.state().leg), 2); await page.locator('#bHint').click(); assert.ok(await page.locator('.gap.off').count() > 0); await layoutOk(page, 'second leg');
            await page.locator('#bHome').click(); const before = rounds.length; await page.evaluate(() => TrainNow.play({ mode: 'two' }, 9)); await page.waitForSelector('.gap'); await layoutOk(page, 'two players'); await tap(page); await next(page); await page.waitForSelector('.turn.t1');
            // the longest clue in this language, with the name of the player on it
            await page.evaluate(() => { TrainNow.play({ mode: 'two' }, 9); const at = T(0, 1), g = TrainNow.state(); g.cur = TrainFacts.IDS.filter((id) => !g.train.includes(id)).reduce((a, b) => TrainFacts.FACTS[b].clue[at].length > TrainFacts.FACTS[a].clue[at].length ? b : a); }); await page.waitForSelector('.gap'); await layoutOk(page, 'the longest clue'); await tap(page); await next(page); await page.waitForSelector('.turn.t1');
            await page.keyboard.press('ArrowRight'); assert.equal(await page.evaluate(() => document.activeElement.className), 'gap near', 'arrows walk along the train'); await page.keyboard.press('Escape'); assert.equal(rounds.length, before, 'two on one device: nothing is reported, no XP'); await page.locator('.m-book').click(); await layoutOk(page, 'notebook'); assert.ok(await page.locator('.entry[data-note]').count() >= 5);
            assert.equal(rounds.filter((r) => r === 'start').length, rounds.length / 2); assert.deepEqual(errors, []); assert.deepEqual(outside, []); await ctx.close();
        }));
    } finally { await browser.close(); }
});
