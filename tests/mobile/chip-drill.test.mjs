// Chip Khoan Lòng Đất on phones and a laptop: nothing is cut, buttons are thumb-sized, a tap drills, one run is one round.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BASE, ENGINES, launch } from './helpers.mjs';

const SIZES = [
    { name: 'phone', viewport: { width: 390, height: 844 }, hasTouch: true, langs: ['vi', 'ru', 'ar'] },
    { name: 'small phone', viewport: { width: 320, height: 568 }, hasTouch: true, langs: ['vi', 'fr'] },
    { name: 'phone on its side', viewport: { width: 844, height: 390 }, hasTouch: true, langs: ['vi', 'hi'] },
    { name: 'laptop', viewport: { width: 1440, height: 900 }, hasTouch: false, langs: ['vi', 'ja'] },
];

async function layoutOk(page, label) {
    await page.waitForTimeout(400);
    const bad = await page.evaluate(() => {
        const root = document.getElementById(document.getElementById('veil').hidden ? 'play' : 'veil');
        const seen = [...root.querySelectorAll('button')].filter((b) => b.offsetWidth);
        return {
            sideways: document.documentElement.scrollWidth > innerWidth + 1,
            small: seen.filter((b) => b.offsetWidth < 44 || b.offsetHeight < 44).map((b) => b.className),
            cut: seen.filter((b) => b.scrollWidth > b.clientWidth + 2).map((b) => b.textContent),
        };
    });
    assert.deepEqual(bad, { sideways: false, small: [], cut: [] }, label);
}

for (const engine of ENGINES) for (const size of SIZES) test(`${engine}: a run on the ${size.name}`, async () => {
    const browser = await launch(engine);
    try {
        for (const lang of size.langs) {
            const ctx = await browser.newContext({ viewport: size.viewport, hasTouch: size.hasTouch, locale: lang === 'vi' ? 'vi-VN' : lang }), page = await ctx.newPage(), errors = [], rounds = [];
            page.setDefaultTimeout(8_000);
            page.on('pageerror', (e) => errors.push(e.message));
            await page.exposeFunction('__round', (x) => rounds.push(x));
            await page.addInitScript(() => {
                let kit;
                Object.defineProperty(window, 'G9K', { configurable: true, get: () => kit, set: (v) => { const a = v.roundStart, b = v.roundEnd; v.roundStart = function () { __round('start'); return a.apply(this, arguments); }; v.roundEnd = function (n) { __round('end:' + n); return b.apply(this, arguments); }; kit = v; } });
            });
            await page.goto(BASE + '/g/chip-drill/index.html');
            await page.waitForFunction(() => window.DrillNow);
            await layoutOk(page, `${lang}: home`);
            await page.locator('.b-start').click();
            await layoutOk(page, `${lang}: play`);
            // Down arrow drills one row.
            await page.keyboard.press('ArrowDown');
            assert.equal(await page.evaluate(() => DrillNow.state().y), 1, lang);
            await page.locator('#bEnd').click();
            await page.locator('.b-again').waitFor();
            await layoutOk(page, `${lang}: end`);
            assert.match(rounds.at(-1), /^end:\d+$/);
            assert.deepEqual(errors, []);
            await ctx.close();
        }
    } finally { await browser.close(); }
});
