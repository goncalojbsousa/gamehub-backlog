// Chip tìm hiểu Thoát Vị (docs/nghiep-vu/120-chip-tim-hieu-thoat-vi.md) on phones and a laptop: a whole day by taps, sliders and breaks,
// one day is one round with one whole score, nothing is cut, every button is thumb-sized, and nothing leaves this site.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BASE, ENGINES, launch } from './helpers.mjs';
import { gameClock, until } from './lib/game-clock.mjs';

const SIZES = [
    { name: 'phone', viewport: { width: 390, height: 844 }, hasTouch: true, locales: ['vi-VN', 'ar-EG'] },
    { name: 'small phone', viewport: { width: 320, height: 568 }, hasTouch: true, locales: ['ru-RU', 'hi-IN'] },
    { name: 'phone on its side', viewport: { width: 844, height: 390 }, hasTouch: true, locales: ['fr-FR', 'ja-JP'] },
    { name: 'play page frame on a phone', viewport: { width: 357, height: 592 }, hasTouch: true, locales: ['vi-VN', 'es-ES'] },
    { name: 'laptop', viewport: { width: 1440, height: 900 }, hasTouch: false, locales: ['vi-VN', 'en-US'] },
];
async function layoutOk(page, label) {
    await page.waitForTimeout(420); // the pages pop in
    const r = await page.evaluate(() => {
        const pages = !document.getElementById('veil').hidden, root = document.getElementById(pages ? 'veil' : 'field'), out = (e) => { const b = e.getBoundingClientRect(); return b.left < -1 || b.right > innerWidth + 1 || b.top < -3 || b.bottom > innerHeight + 1; }, seen = (e) => e.offsetWidth && getComputedStyle(e).visibility !== 'hidden';
        return {
            sideways: document.documentElement.scrollWidth > innerWidth + 1 || [...document.querySelectorAll('.sheet')].some((s) => s.scrollWidth > s.clientWidth + 1),
            small: [...root.querySelectorAll('button, input')].filter((b) => seen(b) && (b.offsetWidth < 44 || b.offsetHeight < 44)).map((b) => b.id || b.className || b.textContent),
            cut: [...root.querySelectorAll('.cta, .plain, .pick, .pick span, .day b, .gauge span, .panel h2, .how, .sheet h1')].filter((b) => seen(b) && (b.scrollWidth > b.clientWidth + 1 || (b.matches('.pick, .pick span') && b.scrollHeight > b.clientHeight + 5))).map((b) => b.className + ' ' + b.textContent),
            tiny: [...root.querySelectorAll('p, span, b, i, small, button')].filter((e) => seen(e) && e.textContent.trim() && !e.children.length && parseFloat(getComputedStyle(e).fontSize) < 14).map((e) => e.textContent),
            outside: pages ? [] : [...root.querySelectorAll('.lens, .panel, .pick, .cells button, .slide, .cta, .bank, .round')].filter((e) => seen(e) && out(e)).map((e) => e.id || e.className),
            hidden: pages ? [] : [...root.querySelectorAll('.pick, .cells button, .slide input, .cta')].filter((e) => { if (!seen(e)) return false; const b = e.getBoundingClientRect(), t = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return !e.contains(t); }).map((e) => e.id || e.className),
        };
    });
    assert.deepEqual(r, { sideways: false, small: [], cut: [], tiny: [], outside: [], hidden: [] }, label);
}
const told = (page) => until(page, 'the job is done', () => SpineNow.phase() === 'told', 6);
/** Does the job on the screen: `good` the lightest way, otherwise the heaviest. */
async function job(page, good) {
    const c = await page.evaluate(() => { const s = SpineNow.state(), c = SpineCore.now(s); return { kind: c.kind, opts: c.opts, best: SpineCore.bestInput(c), heavy: c.opts && [...c.opts].sort((a, b) => SpineCore.MPA[b] - SpineCore.MPA[a])[0] }; });
    if (c.kind === 'pose') await page.locator(`.pick[data-pose=${good ? c.best : c.heavy}]`).click();
    else { if (c.kind === 'lift') { for (const k of ['knees', 'near']) await page.locator('#r-' + k).fill(good ? '100' : '0'); } else if (good) for (const i of c.best) await page.locator('.cells button').nth(i).click(); await page.locator('#bGo').click(); }
    await told(page); return c;
}

for (const engine of ENGINES) for (const size of SIZES) test(`${engine}: a day for the disc on the ${size.name}`, async () => {
    const browser = await launch(engine);
    try {
        await Promise.all(size.locales.map(async (locale) => {
            const ctx = await browser.newContext({ viewport: size.viewport, hasTouch: size.hasTouch, locale }), page = await ctx.newPage(), errors = [], rounds = [], outside = [], say = (t) => `${locale}: ${t}`;
            page.on('pageerror', (e) => errors.push(e.message)); page.on('request', (r) => { if (!r.url().startsWith(BASE)) outside.push(r.url()); });
            await page.exposeFunction('__round', (x) => rounds.push(x)); await page.addInitScript(gameClock);
            await page.addInitScript(() => addEventListener('load', () => { const a = G9K.roundStart, b = G9K.roundEnd; G9K.roundStart = function () { __round('start'); return a.apply(this, arguments); }; G9K.roundEnd = function (v) { __round('end:' + v); return b.apply(this, arguments); }; }));
            await page.goto(BASE + '/g/chip-spine-disc/index.html', { waitUntil: 'load' }); await page.locator('.start-day').waitFor(); await layoutOk(page, say('home')); assert.deepEqual(rounds, []); assert.ok(await page.locator('.safe').isVisible(), 'the safety line is on the first page');
            assert.equal(await page.evaluate(() => document.documentElement.lang), locale.slice(0, 2)); assert.equal(await page.evaluate(() => document.documentElement.dir), locale.startsWith('ar') ? 'rtl' : 'ltr');
            await page.locator('.b-review').click(); await layoutOk(page, say('learn first')); await page.locator('#r-press').fill('90'); await page.locator('.b-begin').click(); await layoutOk(page, say('first job')); assert.deepEqual(rounds, ['start']);

            // Day one, always the lightest way: three stars and the highest score there is.
            const n = await page.evaluate(() => SpineNow.state().list.length); let numbers = 0;
            for (let i = 0; i < n; i++) { const c = await job(page, true); if (c.kind === 'pose' && !numbers++) { assert.equal(await page.locator('.pick em').count(), 3, 'all three numbers are shown after the choice'); } await layoutOk(page, say(`job ${i + 1} done`)); await page.locator('#bGo').click(); if (i < n - 1) await layoutOk(page, say(`job ${i + 2}`)); }
            await page.locator('.sheet .score').waitFor(); await layoutOk(page, say('result')); const top = await page.evaluate(() => SpineCore.top(0)); assert.deepEqual(rounds, ['start', 'end:' + top]); assert.equal(await page.locator('.big.stars svg.on').count(), 3); assert.ok(await page.locator('.sheet .safe').count());
            await page.locator('.b-book').click(); await layoutOk(page, say('notebook')); assert.equal(await page.locator('.entry').count(), 12); assert.equal(await page.locator('[data-note=see-doctor].off').count(), 0, 'when to see a doctor is never locked'); await page.locator('.head .round').click();
            await page.locator('.b-days').click(); await layoutOk(page, say('choose a day')); assert.equal(await page.locator('.day:disabled').count(), 3);

            // Day two, the heaviest way three times in a row: Chip helps beside the figure. Leaving early sends no score.
            await page.locator('.day').nth(1).click(); for (let i = 0; i < 2; i++) { await job(page, false); await page.locator('#bGo').click(); } assert.equal(await page.locator('.g9kh').count(), 0); await layoutOk(page, say('lifting')); await job(page, false); await page.locator('.g9kh').waitFor({ timeout: 4000 }); await layoutOk(page, say('lifted, and Chip helps')); await page.locator('.g9kh-x').click(); await page.locator('#bGo').click();
            await page.locator('#bPause').click(); await layoutOk(page, say('paused')); await page.keyboard.press('Escape'); assert.ok(await page.locator('#veil').isHidden()); await page.locator('#bPause').click(); await page.locator('.b-home').click(); assert.deepEqual(rounds.slice(2), ['start', 'end:undefined']);

            // Opened again: the days are still there. Starting over asks first and keeps the best score.
            await page.reload({ waitUntil: 'load' }); await page.locator('.start-day').waitFor(); assert.deepEqual(await page.evaluate(() => [SpineNow.kept().done[0], SpineNow.kept().stars[0]]), [1, 3]); await page.locator('.start-day').click(); assert.equal(await page.evaluate(() => SpineNow.state().day), 1, 'goes on with the next day');
            await page.locator('#bPause').click(); await page.locator('.b-restart').click(); await layoutOk(page, say('are you sure')); await page.locator('.b-yes').click(); assert.deepEqual(await page.evaluate(() => [SpineNow.kept().done[0], SpineNow.kept().best[0]]), [0, top]);
            assert.deepEqual(errors, []); assert.deepEqual(outside, []); await ctx.close();
        }));
    } finally { await browser.close(); }
});
