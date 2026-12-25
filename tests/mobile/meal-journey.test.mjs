// Chip Du Lịch Trong Bụng (docs/nghiep-vu/86-meal-journey.md) on phones and a laptop: first touch starts the round,
// buttons are thumb-sized, nothing scrolls sideways, a meal ends with one whole score, progress is kept.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { BASE, ENGINES, launch } from './helpers.mjs';

const P = createRequire(import.meta.url)('../../public/g/meal-journey/core.js'), KEY = 'g9k_meal_journey_v1';
const SIZES = [['phone', 390, 844, 1], ['small phone', 320, 568, 1], ['phone on its side', 844, 390, 1], ['play page frame on a phone', 357, 592, 1], ['play page frame on a laptop', 902, 660, 0], ['laptop', 1440, 900, 0]];
const ready = P.fresh(); P.IDS.forEach((k) => { ready.n[k] = 12; }); Object.assign(ready, { task: 7, stars: 11, food: 1e7, total: 1e7, sticks: 2 });

async function open(browser, [, width, height, touch], state) {
    const ctx = await browser.newContext({ viewport: { width, height }, hasTouch: !!touch, locale: 'vi-VN' }), page = await ctx.newPage(), errors = [], rounds = [], outside = [];
    page.on('pageerror', (e) => errors.push(e.message)); page.on('request', (r) => { if (!r.url().startsWith(BASE)) outside.push(r.url()); });
    await page.exposeFunction('__round', (x) => rounds.push(x));
    await page.addInitScript(([key, s]) => {
        if (s && !localStorage.getItem(key)) localStorage.setItem(key, s);
        addEventListener('load', () => { const a = G9K.roundStart, b = G9K.roundEnd; G9K.roundStart = function () { __round('start'); return a.apply(this, arguments); }; G9K.roundEnd = function (v) { __round('end:' + v); return b.apply(this, arguments); }; });
    }, [KEY, state ? P.save(state, 0) : '']);
    await page.goto(BASE + '/g/meal-journey/index.html', { waitUntil: 'load' }); await page.waitForTimeout(300);
    return { ctx, page, errors, rounds, outside };
}
async function layoutOk(page, label) {
    await page.waitForTimeout(120);
    await page.evaluate(() => Promise.all(document.getAnimations().filter((a) => a.effect && a.effect.getTiming().iterations === 1).map((a) => a.finished.catch(() => {}))));
    const r = await page.evaluate(() => ({
        sideways: document.documentElement.scrollWidth > innerWidth + 1,
        small: [...document.querySelectorAll('button, input')].filter((b) => { const q = b.getBoundingClientRect(); return q.width > 0 && (q.width < 43.5 || q.height < 43.5); }).map((b) => b.id || b.className || b.textContent),
        cut: [...document.querySelectorAll('.dish b, .dose small, .tabs button, .task .what')].filter((b) => { const q = b.getBoundingClientRect(), p = b.parentElement.getBoundingClientRect(); return q.width && (q.left < p.left - 1 || q.right > p.right + 1 || b.scrollWidth > b.clientWidth + 1 && b.clientWidth); }).map((b) => b.textContent),
    }));
    assert.deepEqual(r, { sideways: false, small: [], cut: [] }, label);
}
for (const engine of ENGINES) for (const size of SIZES) test(`${engine}: Chip Du Lịch Trong Bụng on the ${size[0]}`, async () => {
    const browser = await launch(engine);
    try {
        let g = await open(browser, size); await layoutOk(g.page, 'start'); assert.deepEqual(g.rounds, []);
        await g.page.locator('.dish').first().click(); assert.deepEqual(g.rounds, ['start']); await g.page.waitForFunction(() => document.getElementById('taskCount').textContent === '1/5');
        await g.page.waitForSelector('#story:not([hidden])'); await g.page.locator('.dish').nth(1).click(); await layoutOk(g.page, 'eating');
        await g.page.waitForFunction(() => Number(document.getElementById('food').textContent.replace(',', '.')) >= 12, null, { timeout: 25000 });
        await g.page.locator('.buy').nth(1).click(); await g.page.waitForFunction(() => /bậc 2/.test([...document.querySelectorAll('.row')][1].textContent));
        await g.page.reload(); await g.page.waitForTimeout(300); assert.match(await g.page.locator('.row').nth(1).textContent(), /bậc 2/, 'progress is kept'); assert.deepEqual(g.errors, []); assert.deepEqual(g.outside, []); await g.ctx.close();

        g = await open(browser, size, ready); await layoutOk(g.page, 'later');
        await g.page.click('#taskGo'); await g.page.waitForSelector('#bRuler.glow'); await g.page.click('#bRuler'); await g.page.waitForSelector('.stretch svg'); await layoutOk(g.page, 'stretched'); await g.page.click('.sheet .round'); await g.page.waitForSelector('.task.done');
        await g.page.click('.t-lab'); await g.page.locator('.slide input').first().fill('2'); await g.page.waitForSelector('.lab .got:not([hidden])'); for (let i = 0; i < 3; i++) await g.page.locator('.lab .plain').click(); assert.match(await g.page.textContent('.lineNow'), /1\.000 giọt nhỏ, mặt ngoài gấp 10$/); await layoutOk(g.page, 'experiments');
        await g.page.click('#bPause'); await layoutOk(g.page, 'pause'); await g.page.click('.sheet .plain'); await layoutOk(g.page, 'notebook'); await g.page.click('.k-past'); await layoutOk(g.page, 'history'); await g.page.click('.sheet .round');
        await g.page.click('.t-next'); await layoutOk(g.page, 'next'); await g.page.click('#gGo'); await g.page.waitForSelector('.pickMeal'); await layoutOk(g.page, 'result');
        assert.equal(g.rounds.length, 2, g.rounds.join()); assert.match(g.rounds[1], /^end:\d+$/);
        await g.page.keyboard.press('Escape'); assert.ok(await g.page.locator('.pickMeal').isVisible(), 'a meal has to be chosen'); await g.page.locator('.mealGo').first().click(); await g.page.waitForSelector('#veil', { state: 'hidden' }); assert.equal(await g.page.textContent('.starBox b'), '0');
        assert.deepEqual(g.errors, []); assert.deepEqual(g.outside, []); await g.ctx.close();
    } finally { await browser.close(); }
});
