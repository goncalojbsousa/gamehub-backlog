// Phòng màu của Chip (docs/nghiep-vu/133-phong-mau-cua-chip.md) on phones and a laptop, in several languages: lamps and inks are mixed, nothing is cut,
// buttons are thumb-sized, one run is one round with one whole score, colors met before send none, the words alone are enough, and a run opens again where it was.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BASE, ENGINES, launch } from './helpers.mjs';

const SIZES = [
    { name: 'phone', viewport: { width: 390, height: 844 }, hasTouch: true, langs: ['vi', 'en', 'ru', 'ar'] },
    { name: 'small phone', viewport: { width: 320, height: 568 }, hasTouch: true, langs: ['vi', 'fr', 'hi'] },
    { name: 'phone on its side', viewport: { width: 844, height: 390 }, hasTouch: true, langs: ['vi', 'es'] },
    { name: 'play page frame on a phone', viewport: { width: 357, height: 592 }, hasTouch: true, langs: ['vi', 'pt', 'ja'] },
    { name: 'play page frame on a laptop', viewport: { width: 902, height: 660 }, hasTouch: false, langs: ['vi', 'it'] },
    { name: 'laptop', viewport: { width: 1440, height: 900 }, hasTouch: false, langs: ['vi', 'ko', 'zh'] },
];
async function layoutOk(page, label) {
    await page.waitForTimeout(380);
    const r = await page.evaluate(() => {
        const open = !document.getElementById('veil').hidden, root = document.getElementById(open ? 'veil' : 'play'), seen = (e) => e.offsetWidth && getComputedStyle(e).visibility !== 'hidden';
        const out = (e) => { const b = e.getBoundingClientRect(); return b.left < -2 || b.right > innerWidth + 2 || b.top < -2 || b.bottom > innerHeight + 2; }, panel = document.getElementById('panel');
        return {
            sideways: document.documentElement.scrollWidth > innerWidth + 1 || [...document.querySelectorAll('.sheet, .panel')].some((s) => s.scrollWidth > s.clientWidth + 1),
            small: [...root.querySelectorAll('button, input')].filter((b) => seen(b) && (b.offsetWidth < 44 || b.offsetHeight < 44)).map((b) => b.id || b.className),
            cut: [...root.querySelectorAll('button, .half, .name, .words')].filter((b) => seen(b) && b.scrollWidth > b.clientWidth + 2).map((b) => b.className + ' ' + b.textContent),
            tiny: [...root.querySelectorAll('span, p, small, b, em, h2')].filter((e) => seen(e) && e.textContent.trim() && parseFloat(getComputedStyle(e).fontSize) < 13.9).map((e) => e.className + e.textContent),
            outside: open ? [] : [...root.querySelectorAll('.top > *, .plate, .seg, #bPour, #bNext')].filter((e) => seen(e) && out(e)).map((e) => e.id + e.className),
            scene: open || document.getElementById('view').clientHeight >= 60 ? 'ok' : document.getElementById('view').clientHeight, hidden: open || panel.scrollHeight <= panel.clientHeight + 1 ? 'ok' : panel.scrollHeight - panel.clientHeight,
        };
    });
    // Every wrong page of a run is told at once, at the end.
    const wrong = Object.entries(r).filter(([, v]) => v === true || typeof v === 'number' || (Array.isArray(v) && v.length)); if (wrong.length) (page.wrong ??= []).push(`${label}: ${JSON.stringify(Object.fromEntries(wrong))}`);
}
const set = async (page, mix) => { for (const [i, n] of mix.entries()) await page.locator('.row').nth(i).locator('.seg').nth(n).click(); };
const goal = (page) => page.evaluate(() => ColorCore.target(ColorNow.state()).mix);
const solve = async (page) => { await set(page, await goal(page)); await page.locator('#bPour').click(); await page.locator('#bNext').waitFor(); };
const bridge = async (page, check) => { if (await page.locator('.b-bridge').count()) { if (check) await check('two colors, two results'); await page.locator('.b-bridge').click(); if (check) await check('prism'); await page.locator('.b-bridge').click(); } };
async function open(browser, size, lang, reduced = 'reduce') {
    const ctx = await browser.newContext({ viewport: size.viewport, hasTouch: size.hasTouch, locale: lang === 'vi' ? 'vi-VN' : lang, reducedMotion: reduced }), page = await ctx.newPage(), errors = [], rounds = [], learned = [], outside = [];
    page.setDefaultTimeout(8_000); page.on('pageerror', (e) => errors.push(e.message)); page.on('request', (r) => { if (!r.url().startsWith(BASE)) outside.push(r.url()); });
    await page.exposeFunction('__round', (x) => rounds.push(x)); await page.exposeFunction('__learn', (x) => learned.push(x));
    // The same eight colors every time, so a mix that is far away stays far away.
    await page.addInitScript(() => { let n = 0; Math.random = () => (0.123 + n++ * 0.377) % 1; });
    await page.addInitScript(() => { let k; Object.defineProperty(window, 'G9K', { configurable: true, get: () => k, set: (v) => { const a = v.roundStart, b = v.roundEnd, c = v.learn; v.roundStart = function () { __round('start'); return a.apply(this, arguments); }; v.roundEnd = function (n) { __round('end:' + n); return b.apply(this, arguments); }; v.learn = function (id) { __learn(id); return c.apply(this, arguments); }; k = v; } }); });
    const go = async () => { await page.goto(BASE + '/g/color-lab/index.html', { waitUntil: 'load' }); await page.waitForFunction(() => window.ColorNow); }; await go(); return { ctx, page, errors, rounds, learned, outside, go };
}

for (const engine of ENGINES) for (const size of SIZES) test(`${engine}: eight colors on the ${size.name}`, async () => {
    const browser = await launch(engine);
    try {
        await Promise.all(size.langs.map(async (lang) => {
            const { ctx, page, errors, rounds, learned, outside } = await open(browser, size, lang, lang === 'en' ? 'no-preference' : 'reduce'), ok = (label) => layoutOk(page, `${lang}: ${label}`);
            await ok('home'); assert.equal(await page.evaluate(() => document.documentElement.lang), lang); assert.deepEqual(rounds, []); await page.locator('#bWords').click(); assert.equal(await page.locator('#bWords').getAttribute('aria-pressed'), 'true');
            await page.locator('#bStart').click(); await ok('lamps'); assert.deepEqual(rounds, ['start']); assert.ok(await page.locator('#bPour').isDisabled(), 'nothing to mix yet');
            await solve(page); await ok('right'); await page.locator('#bNext').click(); let m = await goal(page); await set(page, m.map((n) => (n + 3) % 6)); await page.locator('#bPour').click(); await ok('too much, too little'); assert.ok(await page.locator('.name .off').count()); assert.ok(await page.locator('#bPour').isDisabled(), 'the same mix twice only wastes a turn');
            await solve(page); await page.locator('#bNext').click(); for (let i = 0; i < 6 && (await page.locator('#bPour').isVisible()); i++) { await set(page, i ? [i, 0, 0] : [0, 1, 0]); await page.locator('#bPour').click(); } await page.locator('#bNext').waitFor(); await ok('after six mixes, or right'); await page.locator('#bNext').click(); await solve(page); await page.locator('#bNext').click(); await bridge(page, ok);
            assert.ok(learned.includes('ink-takes-away') && learned.includes('prism-spread')); await ok('inks'); for (let i = 0; i < 4; i++) { await solve(page); if (i < 3) await page.locator('#bNext').click(); } await ok('last color'); await page.locator('#bNext').click(); await page.waitForSelector('.veil.end .sheet'); await ok('result');
            const sum = await page.evaluate(() => ColorNow.state().sum); assert.deepEqual(rounds, ['start', 'end:' + sum]); assert.equal(await page.evaluate(() => ColorNow.kept().best), sum);
            await page.locator('.b-share').click(); await ok('challenge'); assert.match(await page.locator('b.code').textContent(), /^[2-9A-Z]{8}$/); await page.locator('.head .round').click(); await page.locator('.b-book').click(); await ok('notebook'); await page.keyboard.press('Escape'); await page.locator('.b-home').click(); await page.locator('.b-options').click(); await ok('options');
            assert.deepEqual(page.wrong ?? [], []); assert.deepEqual(errors, []); assert.deepEqual(outside, []); await ctx.close();
        }));
    } finally { await browser.close(); }
});

for (const engine of ENGINES) for (const size of [SIZES[0], SIZES[1], SIZES[5]]) test(`${engine}: a run comes back where it was, Chip helps, a friend’s code and the day count once, on the ${size.name}`, async () => {
    const browser = await launch(engine);
    try {
        const { ctx, page, errors, rounds, learned, go } = await open(browser, size, 'vi'), look = () => page.evaluate(() => JSON.stringify(ColorNow.state()));
        await page.locator('#bStart').click(); await solve(page); await page.locator('#bNext').click(); await set(page, (await goal(page)).map((n) => (n + 3) % 6)); await page.locator('#bPour').click(); let was = await look(); await go(); rounds.length = 0; await page.locator('#bStart').click(); assert.equal(await look(), was); assert.deepEqual(rounds, ['start']);
        // The second and third mix far away: Chip says one sentence in its own place.
        for (const d of [2, 4]) { await set(page, (await goal(page)).map((n) => (n + d) % 6)); await page.locator('#bPour').click(); await page.waitForTimeout(80); } await page.locator('.g9kh').waitFor(); await layoutOk(page, 'Chip speaks'); assert.ok(learned.some((x) => x.startsWith('tip-')));
        for (let i = 0; i < 3; i++) { await page.evaluate((i) => { document.querySelector('.g9kh-say').firstChild.textContent = ['tip-one', 'tip-bright', 'tip-ink'].map((_, k) => ColorNow.words().tips[k][1])[i]; }, i); await layoutOk(page, 'Chip, sentence ' + i); }
        // Keys alone: down goes round from the last row to the first.
        await page.evaluate(() => document.activeElement.blur()); for (const n of await goal(page)) { await page.keyboard.press('ArrowDown'); for (let k = 0; k < 6; k++) await page.keyboard.press('ArrowLeft'); for (let k = 0; k < n; k++) await page.keyboard.press('ArrowRight'); } await page.keyboard.press('Enter'); await page.locator('#bNext').waitFor();
        await page.locator('#bHome').click(); assert.equal(rounds.at(-1), 'end:undefined', 'leaving early sends no score'); await layoutOk(page, 'home, half way');
        const run = async () => { for (let i = 0; i < 8; i++) { if (i === 4) await bridge(page); await solve(page); await page.locator('#bNext').click(); } await page.waitForSelector('.veil.end .sheet'); };
        await page.locator('.b-code').click(); await page.locator('input.code').fill('2222 2229'); await page.locator('.b-play').click(); assert.ok((await page.locator('.bad').textContent()).length > 5); await layoutOk(page, 'a wrong code');
        const code = await page.evaluate(() => ColorCore.code(4321, 640)); await page.locator('input.code').fill(code.toLowerCase()); await page.locator('.b-play').click(); await run(); assert.equal(rounds.at(-1), 'end:800'); await layoutOk(page, 'a friend beaten'); assert.ok(await page.evaluate(() => ColorNow.kept().now === null));
        await page.locator('.b-home').click(); await page.locator('.b-code').click(); await page.locator('input.code').fill(code); await page.locator('.b-play').click(); await run(); assert.equal(rounds.at(-1), 'end:undefined', 'the same colors again send no score'); assert.equal(await page.locator('.b-replay').count(), 1);
        await page.locator('.b-home').click(); await page.locator('#bDay').click(); await run(); assert.equal(rounds.at(-1), 'end:800'); await page.locator('.b-home').click(); await page.locator('#bDay').click(); await run(); assert.equal(rounds.at(-1), 'end:undefined');
        // Start over: asked first, the best score stays, the way back is there.
        await page.locator('.b-home').click(); await page.locator('.b-options').click(); await page.locator('.b-restart').click(); await layoutOk(page, 'start over?'); await page.locator('.b-yes').click(); assert.deepEqual(await page.evaluate(() => [ColorNow.kept().met.length, ColorNow.kept().best]), [0, 800]); await page.locator('.b-options').click(); await page.locator('.b-restore').click(); await page.waitForFunction(() => ColorNow.kept().met.length > 1);
        assert.deepEqual(page.wrong ?? [], []); assert.deepEqual(errors, []); await ctx.close();
    } finally { await browser.close(); }
});
