// Chip chinh phục tháp cao nhất Thế Giới (docs/nghiep-vu/122-chip-chinh-phuc-thap-cao-nhat.md) on phones and a laptop: the six stages are
// played with real presses, one build is one round with one whole score, nothing is cut off in any of the 12 languages, a build is kept.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BASE, ENGINES, launch } from './helpers.mjs';
import { gameClock, until } from './lib/game-clock.mjs';

const URL = BASE + '/g/chip-tallest-tower/index.html', LANGS = ['vi', 'en', 'zh', 'es', 'hi', 'ar', 'fr', 'pt', 'ru', 'ja', 'ko', 'it'];
const SIZES = [
    { name: 'phone', viewport: { width: 390, height: 844 }, hasTouch: true }, { name: 'small phone', viewport: { width: 320, height: 568 }, hasTouch: true },
    { name: 'phone on its side', viewport: { width: 844, height: 390 }, hasTouch: true }, { name: 'laptop', viewport: { width: 1440, height: 900 }, hasTouch: false },
];
/** What is on the screen stands inside it, is not cut off and is thumb-sized. */
const layout = (page) => page.evaluate(() => {
    const over = !document.getElementById('veil').hidden, all = (q) => [...document.querySelectorAll(q)].filter((e) => e.offsetWidth && getComputedStyle(e).visibility !== 'hidden' && (!over || e.closest('#veil'))), name = (e) => `${e.id || e.className} ${e.textContent.slice(0, 24)} ${e.offsetWidth}x${e.offsetHeight}`;
    const out = (e) => { const b = e.getBoundingClientRect(); return b.left < -1 || b.right > innerWidth + 1 || b.top < -1 || b.bottom > innerHeight + 1; }, seats = all('.seat').map((e) => e.getBoundingClientRect());
    return {
        sideways: document.documentElement.scrollWidth > innerWidth + 1 || all('.sheet').some((s) => s.scrollWidth > s.clientWidth + 1), small: all('button, input').filter((b) => b.offsetWidth < 44 || b.offsetHeight < 44).map(name),
        cut: all('button, .bank b, .info, .tip span').filter((b) => b.scrollWidth > b.clientWidth + 1).map(name), outside: over ? [] : all('.panel, .panel button, .top button, .bank, .tip, .seat').filter(out).map(name),
        piled: seats.some((a, i) => seats.some((b, j) => j > i && a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1)),
    };
});
async function layoutOk(page, label) {
    // Trang trượt lên xong mới đo.
    await page.waitForFunction(() => !document.getAnimations().some((a) => a.effect?.getComputedTiming().endTime !== Infinity && a.playState === 'running'), null, { timeout: 15000 });
    assert.deepEqual(await layout(page), { sideways: false, small: [], cut: [], outside: [], piled: false }, label);
}
/** Plays the stage on the screen like a careful person: presses and lets go of the real buttons, one look per picture. */
const player = () => {
    window.__play = () => {
        const C = TowerCore, down = new Set(), at = (b, on) => { if (!b || on === down.has(b)) return; if (on) down.add(b); else down.delete(b); b.dispatchEvent(new PointerEvent(on ? 'pointerdown' : 'pointerup', { bubbles: true, pointerId: 1 })); }, $ = (q) => document.querySelector(q); let clock = 0;
        const look = () => {
            const S = TowerNow.state(), k = TowerNow.stage(); if (TowerNow.screen() !== 'play' || TowerNow.stage() !== window.__stage) { down.forEach((b) => at(b, false)); return; } requestAnimationFrame(look); clock++;
            if (k === 'base') { if (S.rusting) { if (!S.on) $('.switch').click(); else if (S.years > 20) $('.run').click(); return; } const p = S.piles[S.at]; at($('.hold'), !!p && C.gripAt(p, p.d) < 100); }
            if (k === 'core' && clock % 6 === 0 && S.at < 12) document.querySelectorAll('.wingBtn')[S.load.indexOf(Math.min(...S.load))].click();
            if (k === 'wind' && !S.blow && clock % 3 === 0) { if (S.shape !== 'wing') return document.querySelectorAll('.pick button')[1].click(); const i = S.w.findIndex((w, n) => w !== S.answer[n]); if (i < 0) $('.run').click(); else document.querySelectorAll('.seat')[i * 2 + (S.w[i] < S.answer[i] ? 1 : 0)].click(); }
            if (k === 'pump') at($('.hold'), S.p + S.v * 0.12 < C.band(S).mid);
            if (k === 'heat' && !S.go && S.at < 5) { if (!S.night) return document.querySelectorAll('.pick button')[1].click(); const t = S.list[S.at], i = $('.slide'); i.value = Math.round((C.warm(t, true, 0) - C.AIM) / (C.warm(t, true, 0) - C.warm(t, true, 1))); i.dispatchEvent(new Event('input')); $('.run').click(); }
            if (k === 'spire') { const x = S.a + 0.35 * S.v; at($('#pushl'), x > 0.05 || !S.live); at($('#pushr'), S.live && x < -0.05); }
        };
        window.__stage = TowerNow.stage(); look();
    };
};
async function open(browser, size, locale, rounds = [], errors = [], outside = []) {
    const ctx = await browser.newContext({ viewport: size.viewport, hasTouch: size.hasTouch, locale }), page = await ctx.newPage(); page.on('pageerror', (e) => errors.push(e.message)); page.on('request', (r) => { if (!r.url().startsWith(BASE)) outside.push(r.url()); });
    await page.exposeFunction('__round', (x) => rounds.push(x)); await page.addInitScript(gameClock); await page.addInitScript(player);
    await page.addInitScript(() => addEventListener('DOMContentLoaded', () => { const a = G9K.roundStart, b = G9K.roundEnd; G9K.roundStart = function () { __round('start'); return a.apply(this, arguments); }; G9K.roundEnd = function (v) { __round('end:' + v); return b.apply(this, arguments); }; }));
    await page.goto(URL, { waitUntil: 'load' }); await page.waitForFunction(() => window.TowerNow); return { ctx, page };
}

for (const engine of ENGINES) for (const size of SIZES) test(`${engine}: a whole tower on the ${size.name}`, async () => {
    const browser = await launch(engine);
    try {
        const rounds = [], errors = [], outside = [], { ctx, page } = await open(browser, size, 'vi-VN', rounds, errors, outside);
        await layoutOk(page, 'home'); await page.locator('.cta').click(); await layoutOk(page, 'stage 1'); assert.deepEqual(rounds, [], 'looking is not yet a round');
        for (let i = 0; i < 6; i++) {
            await page.waitForFunction(() => document.querySelector('.point').offsetWidth); assert.ok(await page.evaluate(() => { const a = document.querySelector('.point').getBoundingClientRect(), x = a.left + a.width / 2; return [...document.querySelectorAll('.panel button, .panel input, .seat')].some((b) => { const r = b.getBoundingClientRect(); return x >= r.left - 1 && x <= r.right + 1 && a.bottom >= r.top - 12 && a.top < r.bottom; }); }), `stage ${i + 1}: the arrow points at a control`);
            await page.evaluate(() => __play()); await until(page, `stage ${i + 1}`, () => TowerNow.screen() !== 'play', 60); await layoutOk(page, `after stage ${i + 1}`); assert.equal(await page.evaluate(() => document.querySelector('.point').offsetWidth), 0, 'no arrow once the stage is done'); assert.equal(rounds.length, i < 5 ? 1 : 2);
            if (i === 1) { await page.reload({ waitUntil: 'load' }); await page.waitForFunction(() => window.TowerNow); await layoutOk(page, 'home, half built'); assert.match(await page.textContent('.cta'), /3\/6/, 'the build is kept'); rounds.length = 0; await page.locator('.cta').click(); await layoutOk(page, 'stage 3'); assert.deepEqual(rounds, []); await page.keyboard.press('Escape'); await layoutOk(page, 'pause'); await page.locator('.cta').click(); }
            else if (i < 5) { await page.locator('.cta').click(); await layoutOk(page, `stage ${i + 2}`); }
        }
        const kept = await page.evaluate(() => TowerNow.kept()); assert.deepEqual(rounds, ['start', `end:${kept.best}`]); assert.ok(kept.best > 4200, `a careful player gets ${kept.best}`); assert.equal(kept.run, null); assert.equal(Object.keys(kept.met).length, 8);
        await page.locator('.two .plain').first().click(); await layoutOk(page, 'notebook'); assert.equal(await page.locator('.entry.off').count(), 0); assert.match(await page.textContent('.sheet'), /tính tới năm 2026/); await page.locator('.head .round').click(); await page.locator('.cta').click(); assert.equal(rounds.length, 2, 'the next tower starts at the first press');
        await page.locator('.hold').press('Space'); assert.equal(rounds.at(-1), 'start'); await page.locator('#bPause').click(); await page.locator('.two .plain').nth(1).click(); assert.equal(rounds.at(-1), 'end:undefined', 'leaving early sends no score');
        assert.deepEqual(errors, []); assert.deepEqual(outside, []); await ctx.close();
    } finally { await browser.close(); }
});

for (const engine of ENGINES) test(`${engine}: every stage and page fits in all 12 languages`, async () => {
    const browser = await launch(engine), bad = [];
    try {
        for (let n = 0; n < LANGS.length; n += 4) await Promise.all(LANGS.slice(n, n + 4).map(async (lang) => {
            const { ctx, page } = await open(browser, SIZES[1], lang); assert.equal(await page.evaluate(() => document.documentElement.lang), lang);
            const look = async (label) => { const r = await layout(page); if (JSON.stringify(r) !== '{"sideways":false,"small":[],"cut":[],"outside":[],"piled":false}') bad.push([lang, label, r]); };
            for (const viewport of [SIZES[1].viewport, SIZES[0].viewport, SIZES[2].viewport]) {
                await page.setViewportSize(viewport); await page.waitForTimeout(450); const w = viewport.width; await page.evaluate(() => document.getElementById('bPause').click());
                for (let i = 0; i < 6; i++) { await page.evaluate((i) => TowerNow.go(i, [900, 800, 700, 900, 800].slice(0, i)), i); await page.waitForTimeout(60); await look(`${w} stage ${i + 1}`); assert.ok(await page.evaluate(() => TowerNow.view().h) >= 120, `${lang} ${w} stage ${i + 1}: no room left for the scene`); }
                await page.evaluate(() => TowerNow.end()); await page.waitForTimeout(420); await look(`${w} result`);
            }
            await ctx.close();
        }));
        assert.deepEqual(bad, []);
    } finally { await browser.close(); }
});
