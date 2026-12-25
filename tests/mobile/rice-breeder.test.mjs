// Chip Lai Giống Lúa (docs/nghiep-vu/123-chip-lai-giong-lua.md) on phones and a laptop: two lines are crossed, eight seasons are sown, nothing is cut,
// buttons are thumb-sized, one run is one round with one whole score, the day counts once, and a run opens again where it was.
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
    await page.waitForTimeout(420);
    const r = await page.evaluate(() => {
        const open = !document.getElementById('veil').hidden, home = !document.getElementById('home').hidden, root = document.getElementById(open ? 'veil' : home ? 'home' : 'farm');
        const seen = (e) => e.offsetWidth && getComputedStyle(e).visibility !== 'hidden', out = (e) => { const b = e.getBoundingClientRect(); return b.left < -2 || b.right > innerWidth + 2 || b.top < -2 || b.bottom > innerHeight + 2; };
        const land = document.getElementById('land'), px = land.getContext('2d').getImageData(land.width >> 1, 4, 1, 1).data;
        return {
            sideways: document.documentElement.scrollWidth > innerWidth + 1 || [...document.querySelectorAll('.sheet')].some((s) => s.scrollWidth > s.clientWidth + 1),
            small: [...root.querySelectorAll('button')].filter((b) => seen(b) && (b.offsetWidth < 44 || b.offsetHeight < 44)).map((b) => b.id || b.className),
            cut: [...root.querySelectorAll('button, .plot, .why, .look')].filter((b) => seen(b) && (b.scrollWidth > b.clientWidth + 2 || (b.matches('.plot') && b.scrollHeight > b.clientHeight + 2))).map((b) => b.className + ' ' + b.textContent),
            tiny: [...root.querySelectorAll('span, p, small, b, em')].filter((e) => seen(e) && e.textContent.trim() && parseFloat(getComputedStyle(e).fontSize) < 13.9).map((e) => e.className + e.textContent),
            outside: open ? [] : [...root.querySelectorAll('.top > *, .plot, #bGo, .menu, .name')].filter((e) => seen(e) && out(e)).map((e) => e.id + e.className),
            land: open || home || land.clientHeight > 60 ? 'ok' : land.clientHeight, black: px[0] + px[1] + px[2] < 40,
        };
    });
    assert.deepEqual(r, { sideways: false, small: [], cut: [], tiny: [], outside: [], land: 'ok', black: false }, label);
}
const sow = async (page) => { await page.locator('#bGo').click(); await page.waitForFunction(() => BreederNow.mode() === 'done', null, { timeout: 9000 }); };
async function cross(page, a, b, read = true) {
    await page.locator('#bCross').click(); while (await page.locator('.slot .sack').count()) await page.locator('.slot .sack').first().click();
    await page.locator(`.choose [data-line="${a}"]`).click(); await page.locator(`.choose [data-line="${b}"]`).click(); await page.locator('#bMix').click(); if (read) await page.locator('#bRead').click();
}
const listen = async (page, rounds, learned) => {
    await page.exposeFunction('__round', (x) => rounds.push(x)); await page.exposeFunction('__learn', (x) => learned.push(x));
    await page.addInitScript(() => { let k; Object.defineProperty(window, 'G9K', { configurable: true, get: () => k, set: (v) => { const a = v.roundStart, b = v.roundEnd, c = v.learn; v.roundStart = function () { __round('start'); return a.apply(this, arguments); }; v.roundEnd = function (n) { __round('end:' + n); return b.apply(this, arguments); }; v.learn = function (id) { __learn(id); return c.apply(this, arguments); }; k = v; } }); });
};

for (const engine of ENGINES) for (const size of SIZES) test(`${engine}: eight seasons on the ${size.name}`, async () => {
    const browser = await launch(engine);
    try {
        await Promise.all(['vi-VN', 'en-US'].map(async (locale) => {
            const full = size.name === 'phone' && locale === 'vi-VN', ctx = await browser.newContext({ viewport: size.viewport, hasTouch: size.hasTouch, locale, reducedMotion: full ? 'no-preference' : 'reduce' }), page = await ctx.newPage(), errors = [], rounds = [], learned = [], outside = [];
            page.setDefaultTimeout(15_000); page.on('pageerror', (e) => errors.push(e.message)); page.on('request', (r) => { if (!r.url().startsWith(BASE)) outside.push(r.url()); }); await listen(page, rounds, learned);
            await page.goto(BASE + '/g/rice-breeder/index.html', { waitUntil: 'load' }); await page.waitForFunction(() => window.BreederNow); await layoutOk(page, 'home'); assert.deepEqual(rounds, []);
            await page.locator('.menu .cta').click(); await layoutOk(page, 'first season'); assert.deepEqual(rounds, ['start']); await sow(page); await layoutOk(page, 'first harvest'); await page.locator('#bGo').click();
            await cross(page, 0, 2, false); await layoutOk(page, 'young plants, by eye'); assert.equal(await page.locator('.kid .q').count(), 8, 'one trait is not known by looking'); await page.locator('#bRead').click(); await page.locator('.kid', { has: page.locator('.sign') }).first().click(); await layoutOk(page, 'young plants, DNA read'); assert.equal(await page.locator('.kid .sign').count(), 4);
            await page.locator('#bKeep').click(); await layoutOk(page, 'a new line'); assert.equal(await page.evaluate(() => BreederNow.state().plan[0].line), 5);
            await page.locator('#bCross').click(); await layoutOk(page, 'choosing parents'); await page.keyboard.press('Escape');
            await page.locator('.early').nth(2).click(); assert.equal(await page.evaluate(() => BreederNow.state().plan[2].early), true); await page.locator('.pick').nth(1).click(); await page.locator('.sack.fish').click(); assert.equal(await page.evaluate(() => BreederNow.state().plan[1].line), -1); await layoutOk(page, 'a field at rest');
            await sow(page); await layoutOk(page, 'after the flood'); assert.ok(learned.includes('sub1') && learned.includes('rest-fish')); for (let i = 0; i < 6; i++) { await page.locator('#bGo').click(); await sow(page); } await page.locator('#bGo').click(); await page.waitForSelector('.veil.end .sheet'); await layoutOk(page, 'result');
            const total = await page.evaluate(() => BreederNow.state().total); assert.deepEqual(rounds, ['start', 'end:' + total]); assert.equal(await page.evaluate(() => BreederNow.kept().best), total);
            await page.locator('.sheet .two .plain').first().click(); await layoutOk(page, 'notebook'); assert.ok(await page.locator('.entry[data-note]').count() > 3); await page.locator('.head .round').click(); await page.locator('.sheet .two .plain').last().click();
            await page.locator('#bLong').click(); await layoutOk(page, 'season after season'); await page.locator('#bHome').click(); assert.equal(rounds.at(-1), 'end:undefined', 'leaving early sends no score');
            assert.equal(rounds.filter((r) => r === 'start').length, rounds.length / 2); assert.deepEqual(errors, []); assert.deepEqual(outside, []); await ctx.close();
        }));
    } finally { await browser.close(); }
});

for (const engine of ENGINES) for (const size of [SIZES[0], SIZES[1], SIZES[5]]) test(`${engine}: a run comes back where it was, Chip helps after slips, the day counts once, on the ${size.name}`, async () => {
    const browser = await launch(engine);
    try {
        const ctx = await browser.newContext({ viewport: size.viewport, hasTouch: size.hasTouch, locale: 'vi-VN', reducedMotion: 'reduce' }), page = await ctx.newPage(), errors = [], rounds = [], learned = []; page.setDefaultTimeout(15_000); page.on('pageerror', (e) => errors.push(e.message)); await listen(page, rounds, learned);
        const open = async () => { await page.goto(BASE + '/g/rice-breeder/index.html', { waitUntil: 'load' }); await page.waitForFunction(() => window.BreederNow); rounds.length = 0; }, look = () => page.evaluate(() => JSON.stringify(BreederNow.state()));
        await open(); await page.locator('.menu .cta').click(); await sow(page); await page.locator('#bGo').click(); await cross(page, 0, 2); let was = await look();
        await open(); assert.equal(await look(), was, 'the same eight plants, the DNA still read'); assert.equal(await page.locator('.kid').count(), 8); assert.deepEqual(rounds, [], 'opening the page is not a round'); await page.locator('.kid').first().click(); await page.locator('#bKeep').click();
        await page.locator('.pick').nth(0).click(); await page.locator('#shelf [data-line="0"]').click(); was = await look(); assert.deepEqual(rounds, ['start']); await page.locator('#bHome').click(); await layoutOk(page, 'home, half way'); await open(); assert.equal(await look(), was);
        // AS996 everywhere, whatever comes: Chip asks a question, in its own place, and the tip is in the notebook.
        let n = 0; while (!(await page.locator('.g9kh').count())) { assert.ok(++n < 7, 'Chip speaks within the run'); await sow(page); await page.waitForTimeout(60); if (!(await page.locator('.g9kh').count())) await page.locator('#bGo').click(); } assert.ok(n >= 2, 'the first slip is answered by the game alone'); await layoutOk(page, 'Chip speaks');
        const over = await page.evaluate(() => { const a = document.querySelector('.g9kh').getBoundingClientRect(); return [...document.querySelectorAll('.plot, #shelf, #bGo')].filter((e) => { const b = e.getBoundingClientRect(); return a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1; }).map((e) => e.id + e.className); }); assert.deepEqual(over, []);
        await page.locator('.g9kh-say').click(); const tip = await page.locator('.entry[data-note]').first().getAttribute('data-note'); assert.ok(learned.includes(tip)); await layoutOk(page, 'Chip’s tips'); await page.locator('.head .round').click();
        // Every sentence Chip may say, while choosing and after a harvest: the button stays on the screen.
        const say = async (when) => { for (const k of await page.evaluate(() => Object.keys(BreederText.HINTS))) { await page.evaluate((k) => { const c = document.getElementById('coach'), x = BreederText.HINTS[k]; c.innerHTML = '<div class="g9kh"><span class="g9kh-pic"></span><button type="button" class="g9kh-say"></button><button type="button" class="g9kh-x">×</button></div>'; c.querySelector('.g9kh-say').textContent = T(x[0], x[1]) + ' ' + T('Xem sổ', 'Notebook'); }, k); await layoutOk(page, `${when}: ${k}`); await page.evaluate(() => { document.getElementById('coach').textContent = ''; }); } };
        await say('after a harvest'); if (!(await page.evaluate(() => BreederNow.state().done))) { await page.locator('#bGo').click(); await say('choosing'); }
        // The day: once with a score, again only for fun.
        await page.locator('#bHome').click(); const day = async () => { await page.locator('#bDay').click(); for (let i = 0; i < 8; i++) { await sow(page); await page.locator('#bGo').click(); } await page.waitForSelector('.veil.end .sheet'); }; await day(); assert.equal(rounds.at(-1), 'end:undefined', 'the day does not go on the table'); const first = await page.evaluate(() => BreederNow.kept().day.score); assert.ok(first > 0); await layoutOk(page, 'the day'); await page.locator('.sheet .two .plain').last().click(); await day(); assert.equal(rounds.at(-1), 'end:undefined'); assert.equal(await page.evaluate(() => BreederNow.kept().day.score), first, 'the day counts once'); await page.locator('.sheet .two .plain').last().click();
        await page.locator('#bLong').click(); while (true) { await sow(page); const over = await page.evaluate(() => BreederNow.state().done); await page.locator('#bGo').click(); if (over) break; } await page.waitForSelector('.veil.end .sheet'); await layoutOk(page, 'the store is empty'); assert.equal(rounds.at(-1), 'end:undefined', 'nor does the endless mode'); assert.ok(await page.evaluate(() => BreederNow.kept().long === BreederNow.state().total && BreederNow.kept().best === 0)); await page.locator('.sheet .two .plain').last().click();
        // Start over: asked first, records stay, and the way back is there.
        await page.locator('#bOptions').click(); await page.locator('.b-restart').click(); await layoutOk(page, 'start over?'); await page.locator('.x-restart').click(); assert.equal(await page.evaluate(() => BreederNow.kept().met.length), 0); await page.locator('#bOptions').click(); await page.locator('.b-restore').click(); await page.waitForFunction(() => BreederNow.kept().met.length > 2);
        assert.deepEqual(errors, []); await ctx.close();
    } finally { await browser.close(); }
});

// Fifteen seasons with three-digit harvests, the widest the end page can get: the bars stay inside the page.
for (const engine of ENGINES) test(`${engine}: a long run fits its bars on narrow phones`, async () => {
    const browser = await launch(engine);
    try {
        await Promise.all([320, 357, 390].map(async (width) => {
            const ctx = await browser.newContext({ viewport: { width, height: 640 }, hasTouch: true, locale: 'vi-VN', reducedMotion: 'reduce' }), page = await ctx.newPage(); page.setDefaultTimeout(15_000);
            await page.goto(BASE + '/g/rice-breeder/index.html', { waitUntil: 'load' }); await page.waitForFunction(() => window.BreederNow); await page.locator('#bLong').click();
            await page.evaluate(() => { const g = BreederNow.state(); g.got = Array(14).fill(248); g.s = 14; g.total = 14 * 248; g.store = -9999; }); await sow(page); assert.equal(await page.evaluate(() => BreederNow.state().got.length), 15); await page.locator('#bGo').click(); await page.waitForSelector('.veil.end .sheet'); await layoutOk(page, `15 seasons at ${width}`);
            assert.deepEqual(await page.evaluate(() => { const s = document.querySelector('.sheet'), y = s.querySelector('.years'); return [s.scrollWidth - s.clientWidth, y.scrollWidth - y.clientWidth]; }), [0, 0], `${width}: page and bars`); await ctx.close();
        }));
    } finally { await browser.close(); }
});
