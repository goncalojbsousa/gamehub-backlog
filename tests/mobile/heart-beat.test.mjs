// Chip Hoà Cùng Nhịp Đập (docs/nghiep-vu/87-heart-beat.md) on phones and laptops: the first touch starts the round, buttons are
// thumb-sized, nothing scrolls sideways, the trip can be walked, a day ends with one whole score, progress is kept.
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { BASE, ENGINES, launch } from './helpers.mjs';

const SIZES = [
    { name: 'phone', viewport: { width: 390, height: 844 }, hasTouch: true }, { name: 'small phone', viewport: { width: 320, height: 568 }, hasTouch: true },
    { name: 'phone on its side', viewport: { width: 844, height: 390 }, hasTouch: true }, { name: 'play page frame on a phone', viewport: { width: 357, height: 592 }, hasTouch: true },
    { name: 'play page frame on a laptop', viewport: { width: 902, height: 660 }, hasTouch: false }, { name: 'laptop', viewport: { width: 1440, height: 900 }, hasTouch: false },
];
async function ok(page, label) {
    await page.waitForTimeout(150);
    await page.evaluate(() => Promise.all(document.getAnimations().filter((a) => a.effect && a.effect.getTiming().iterations !== Infinity).map((a) => a.finished.catch(() => {}))));
    assert.deepEqual(await page.evaluate(() => ({
        sideways: document.documentElement.scrollWidth > innerWidth + 1,
        small: [...document.querySelectorAll('button, input')].filter((b) => { const q = b.getBoundingClientRect(); return q.width > 0 && (q.width < 43.5 || q.height < 43.5); }).map((b) => b.id || b.className || b.textContent),
        cut: [...document.querySelectorAll('.acts b, .tabs button, .chain div, .dial label, .buy, .trip button')].filter((b) => b.offsetWidth && b.scrollWidth > b.clientWidth + 1).map((b) => b.textContent),
        tiny: [...document.querySelectorAll('body *')].filter((e) => e.offsetWidth && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) && parseFloat(getComputedStyle(e).fontSize) < 14).map((e) => e.textContent.slice(0, 30)),
    })), { sideways: false, small: [], cut: [], tiny: [] }, label);
}
// Two browsers at a time: each only waits for animations most of the while.
describe('Chip Hoà Cùng Nhịp Đập', { concurrency: 2 }, () => {
for (const engine of ENGINES) for (const size of SIZES) for (const locale of size.name === 'small phone' || size.name === 'phone' ? ['vi-VN', 'en-US'] : ['vi-VN']) test(`${engine}: Chip Hoà Cùng Nhịp Đập on the ${size.name}, ${locale}`, async () => {
    const browser = await launch(engine);
    try {
        const ctx = await browser.newContext({ viewport: size.viewport, hasTouch: size.hasTouch, locale }), page = await ctx.newPage(), errors = [], rounds = [], outside = [];
        page.on('pageerror', (e) => errors.push(e.message)); page.on('request', (r) => { if (!r.url().startsWith(BASE)) outside.push(r.url()); });
        await page.exposeFunction('__round', (x) => rounds.push(x));
        await page.addInitScript(() => addEventListener('load', () => { if (!window.G9K) return; const a = G9K.roundStart, b = G9K.roundEnd; G9K.roundStart = function () { __round('start'); return a.apply(this, arguments); }; G9K.roundEnd = function (v) { __round('end:' + v); return b.apply(this, arguments); }; }));
        const url = BASE + '/g/heart-beat/index.html'; await page.goto(url, { waitUntil: 'load' }); await page.waitForTimeout(400); await ok(page, 'start'); assert.deepEqual(rounds, []);
        const box = await page.locator('#scene').boundingBox();
        for (let i = 0; i < 15; i++) await page.mouse.click(box.x + box.width / 2, box.y + box.height * 0.48);
        await page.waitForSelector('.task.done'); assert.deepEqual(rounds, ['start']);
        await page.locator('#dial-hr').fill('80'); await page.locator('.r-brain .buy').click(); assert.match(await page.locator('.r-brain b u').textContent(), /×2/);
        await page.click('.t-day'); await page.click('.goTrip'); await ok(page, 'trip'); await page.click('.p-ra');
        for (const [i, k] of ['la', 'lv', 'organ', 'ra', 'rv', 'lung'].entries()) { await page.click('.p-' + k); await page.waitForFunction((n) => document.querySelectorAll('.dots .on').length === n, i + 1); }
        await page.click('.sheet > .cta'); await page.click('#bBook'); await ok(page, 'notebook'); await page.keyboard.press('Escape'); await page.click('#bPause'); await ok(page, 'pause'); await page.click('.sheet .cta');
        // A day ready to end.
        await page.evaluate(() => { const s = BeatCore.load(localStorage.getItem('g9k_heart_beat_v1')) || BeatCore.fresh(); for (const o of BeatCore.ORGANS) s.n[o.id] = 8; s.total = 1e9; s.task = 7; s.at = Date.now(); window.__save = JSON.stringify(s); });
        const text = await page.evaluate(() => window.__save); await page.goto('about:blank'); const p2 = await ctx.newPage(); p2.on('pageerror', (e) => errors.push(e.message)); const ends = []; await p2.exposeFunction('__round', (x) => ends.push(x));
        await p2.addInitScript((t) => { if (!sessionStorage.getItem('put')) { sessionStorage.setItem('put', '1'); localStorage.setItem('g9k_heart_beat_v1', t); } addEventListener('load', () => { const b = G9K.roundEnd; G9K.roundEnd = function (v) { __round('end:' + v); return b.apply(this, arguments); }; }); }, text);
        await p2.goto(url, { waitUntil: 'load' }); await p2.waitForTimeout(400); await ok(p2, 'six organs'); await p2.click('.t-up'); await ok(p2, 'upgrades'); await p2.click('.t-day'); await p2.click('.page:not([hidden]) .cta'); await ok(p2, 'day end');
        const stars = Number((await p2.locator('.sheet .big').textContent()).match(/(\d+)\//)[1]); assert.deepEqual(ends, ['end:' + stars]); await p2.click('.sheet .cta'); await p2.waitForTimeout(300);
        await p2.reload({ waitUntil: 'load' }); assert.ok(await p2.evaluate(() => JSON.parse(localStorage.getItem('g9k_heart_beat_v1')).stamina) > 0, 'stamina kept');
        assert.deepEqual(errors, []); assert.deepEqual(outside, []);
    } finally { await browser.close(); }
});
});
