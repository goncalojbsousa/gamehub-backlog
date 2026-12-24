// Chip tập gọi tên gia phả 18 đời (docs/nghiep-vu/119-chip-family-tree-18.md) on phones and a laptop, in Game9K's twelve languages: nothing is cut,
// lanterns are thumb-sized, one stage is one round with one whole score, leaving sends no score, the save comes back.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BASE, ENGINES, launch } from './helpers.mjs';

const GAME = '/g/chip-family-tree-18/index.html';
const SIZES = [
    { name: 'phone', viewport: { width: 390, height: 844 }, hasTouch: true },
    { name: 'small phone', viewport: { width: 320, height: 568 }, hasTouch: true },
    { name: 'phone on its side', viewport: { width: 844, height: 390 }, hasTouch: true },
    { name: 'play page frame on a phone', viewport: { width: 357, height: 592 }, hasTouch: true },
    { name: 'play page frame on a laptop', viewport: { width: 902, height: 660 }, hasTouch: false },
    { name: 'laptop', viewport: { width: 1440, height: 900 }, hasTouch: false },
];
const LANGS = ['vi', 'en', 'zh', 'es', 'hi', 'ar', 'fr', 'pt', 'ru', 'ja', 'ko', 'it'];

async function layoutOk(page, label) {
    const r = await page.evaluate(() => {
        const open = !document.getElementById('veil').hidden, root = document.getElementById(open ? 'veil' : 'field'), seen = (e) => e.offsetWidth && getComputedStyle(e).visibility !== 'hidden', dock = document.getElementById('dock').getBoundingClientRect(), tree = document.getElementById('tree').getBoundingClientRect();
        const lamps = [...document.querySelectorAll('.lamp')].map((e) => e.getBoundingClientRect());
        return {
            sideways: document.documentElement.scrollWidth > innerWidth + 1 || [...document.querySelectorAll('.sheet, .dock, .tree')].some((s) => s.scrollWidth > s.clientWidth + 1),
            small: [...root.querySelectorAll('button')].filter((b) => seen(b) && (b.offsetWidth < 44 || b.offsetHeight < 43.5)).map((b) => b.id || b.className),
            cut: [...root.querySelectorAll('button, .fact, .tag')].filter((b) => seen(b) && (b.scrollWidth > b.clientWidth + 2 || b.scrollHeight > b.clientHeight + 3)).map((b) => b.className + ' ' + b.textContent),
            tiny: [...root.querySelectorAll('small, p, .at, .nm')].filter((e) => seen(e) && e.textContent && parseFloat(getComputedStyle(e).fontSize) < 13.4).map((e) => e.className + e.textContent),
            overlap: lamps.filter((a, i) => lamps.some((b, j) => j > i && a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1)).length,
            // The dock shows all of its words without scrolling, and leaves room for the tree.
            dock: open || document.getElementById('dock').scrollHeight <= document.getElementById('dock').clientHeight + 1 ? '' : 'scrolls',
            tree: open || (dock.left > tree.left + 100 ? tree.width : dock.top - tree.top) >= 90 ? '' : 'no room',
        };
    });
    assert.deepEqual(r, { sideways: false, small: [], cut: [], tiny: [], overlap: 0, dock: '', tree: '' }, label);
}
async function reply(page, right = true) {
    const q = await page.evaluate(() => { const q = FamilyNow.state().q; return { place: q.kind === 'place', at: q.at }; }), all = q.place ? '.lamp:not(.lit):not(.miss)' : '.choices button:not(.off)';
    if (right) await page.locator(q.place ? `.lamp[data-n="${q.at}"]` : `.choices button[data-n="${q.at}"]`).click(); else await page.locator(`${all}:not([data-n="${q.at}"])`).first().click();
}
async function open(browser, size, lang, calm = true) {
    const ctx = await browser.newContext({ viewport: size.viewport, hasTouch: size.hasTouch, locale: lang, reducedMotion: calm ? 'reduce' : 'no-preference' }), page = await ctx.newPage(), log = { errors: [], rounds: [], outside: [] };
    page.setDefaultTimeout(15_000); page.on('pageerror', (e) => log.errors.push(e.message)); page.on('request', (r) => { if (!r.url().startsWith(BASE)) log.outside.push(r.url()); });
    await page.exposeFunction('__round', (x) => log.rounds.push(x));
    await page.addInitScript(() => addEventListener('load', () => { const a = G9K.roundStart, b = G9K.roundEnd; G9K.roundStart = function () { __round('start'); return a.apply(this, arguments); }; G9K.roundEnd = function (v) { __round('end:' + v); return b.apply(this, arguments); }; }));
    await page.goto(BASE + GAME, { waitUntil: 'load' }); await page.waitForSelector('#bGo'); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(250);
    return { ctx, page, log };
}

// Every size in Vietnamese and English; every language on the phone.
for (const engine of ENGINES) for (const size of SIZES) test(`${engine}: the family tree lights up on the ${size.name}`, async () => {
    const browser = await launch(engine);
    try {
        for (const lang of size === SIZES[0] ? LANGS : ['vi', 'en']) {
            const { ctx, page, log } = await open(browser, size, lang, !(size === SIZES[0] && lang === 'vi')), at = `${lang} ${size.name}`;
            assert.equal(await page.evaluate(() => document.documentElement.lang), lang); await layoutOk(page, `${at}: home`); assert.deepEqual(log.rounds, []);
            await page.locator('#bStudy').click(); await layoutOk(page, `${at}: study`); assert.equal(await page.locator('.lamp.lit').count(), 18); await page.locator('#bUp').click(); assert.equal(await page.locator('.lamp.sel').getAttribute('data-n'), '4'); await layoutOk(page, `${at}: two regions`);
            await page.locator('#bHome').click(); await page.locator('#bGo').click(); await layoutOk(page, `${at}: before the lights go out`); assert.deepEqual(log.rounds, [], 'looking is not a round');
            await page.locator('#bDark').click(); assert.deepEqual(log.rounds, ['start']); assert.equal(await page.locator('.lamp.lit').count(), 0); await layoutOk(page, `${at}: a name to hang`);
            for (let i = 0; i < 8; i++) { await reply(page); await page.waitForSelector('#bNext'); if (i === 0 || i === 7) await layoutOk(page, `${at}: told ${i}`); await page.locator('#bNext').click(); if (i === 5) await layoutOk(page, `${at}: a name to choose`); }
            await page.waitForSelector('.big'); await page.waitForTimeout(60); await layoutOk(page, `${at}: result`); assert.deepEqual(log.rounds, ['start', 'end:1300']);
            await page.evaluate(() => FamilyNow.start({ mode: 'climb' }, 12)); await layoutOk(page, `${at}: climb`); await reply(page, false); await page.waitForSelector('#bNext'); assert.equal(await page.evaluate(() => FamilyNow.state().lamps), 2); await layoutOk(page, `${at}: a lamp goes out`);
            await page.locator('#bHome').click(); assert.deepEqual(log.rounds.slice(2), ['start', 'end:undefined'], 'leaving early sends no score');
            await page.evaluate(() => FamilyNow.book(false)); await layoutOk(page, `${at}: notebook`); assert.ok(await page.locator('.entry').count() >= 6); await page.keyboard.press('Escape');
            assert.deepEqual(log.errors, []); assert.deepEqual(log.outside, []); await ctx.close();
        }
    } finally { await browser.close(); }
});

for (const engine of ENGINES) for (const size of [SIZES[0], SIZES[1], SIZES[5]]) test(`${engine}: Chip helps after slips, the save comes back, and starting over asks first, on the ${size.name}`, async () => {
    const browser = await launch(engine);
    try {
        const { ctx, page, log } = await open(browser, size, 'vi');
        await page.evaluate(() => FamilyNow.start({ mode: 'stage', n: 0 }, 5)); for (let i = 0; i < 8; i++) { await reply(page); await page.locator('#bNext').click(); }
        await page.evaluate(() => FamilyNow.start({ mode: 'stage', n: 3 }, 3)); let slips = 0;
        while (!(await page.locator('.g9kh').count())) { assert.ok(++slips <= 3, 'three slips in a row at the latest'); if (await page.locator('#bNext').count()) await page.locator('#bNext').click(); await reply(page, false); }
        assert.ok(slips >= 2, 'the first slip is answered by the game alone'); await layoutOk(page, 'Chip speaks'); await page.locator('.g9kh-say').click(); assert.ok(await page.locator('.entry[data-note]').count()); await layoutOk(page, 'Chip’s tips'); await page.locator('#bClose').click();
        // Chip may speak while a name is to be chosen: the question stays on the screen.
        await page.evaluate(() => FamilyNow.start({ mode: 'climb' }, 4)); for (let i = 0; i < 40 && await page.evaluate(() => FamilyNow.state().q.kind === 'place'); i++) { await reply(page); await page.locator('#bNext').click(); }
        await page.evaluate(() => FamilyNow.nudge()); await page.waitForSelector('.g9kh'); assert.ok(await page.locator('.says p').isVisible(), 'the question is still there'); await layoutOk(page, 'Chip speaks beside the question'); await page.locator('#bHome').click();
        await page.reload(); await page.waitForSelector('#bGo'); assert.deepEqual(await page.evaluate(() => FamilyNow.kept().stars), [3, 0, 0, 0, 0, 0]); assert.equal(await page.locator('.stage:not(:disabled)').count(), 2);
        await page.locator('#bOptions').click(); await layoutOk(page, 'options'); await page.locator('.b-restart').click(); await layoutOk(page, 'start over?'); await page.locator('.x-restart').click(); assert.equal(await page.locator('.stage:not(:disabled)').count(), 1);
        await page.locator('#bOptions').click(); await page.locator('.b-restore').click(); await page.waitForFunction(() => FamilyNow.kept().stars[0] === 3);
        // By keyboard: up the tree, Enter, and back with Escape.
        await page.evaluate(() => { FamilyNow.start({ mode: 'stage', n: 0 }, 5); document.activeElement.blur(); }); await page.keyboard.press('ArrowUp'); await page.keyboard.press('Enter'); await page.waitForSelector('#bNext'); assert.equal(await page.evaluate(() => FamilyNow.state().score), 100); await page.keyboard.press('Escape'); assert.equal(await page.evaluate(() => FamilyNow.screen()), 'home');
        assert.deepEqual(log.errors, []); await ctx.close();
    } finally { await browser.close(); }
});

// Inside the page of the game the save answers later than the first layout: the tree waits for it.
for (const engine of ENGINES) test(`${engine}: in the frame of its play page the game opens in the page’s language without an error`, async () => {
    const browser = await launch(engine);
    try {
        const ctx = await browser.newContext({ viewport: SIZES[0].viewport, hasTouch: true, locale: 'vi-VN' }), page = await ctx.newPage(), errors = []; page.on('pageerror', (e) => { if (/chip-family-tree-18/.test(e.stack ?? '')) errors.push(e.message); });
        await page.goto(BASE + '/ko/play/g9k-chip-family-tree-18', { waitUntil: 'load' });
        const game = page.frameLocator('iframe[src*="chip-family-tree-18"]'); await game.locator('#bGo').waitFor({ timeout: 30_000 });
        assert.equal(await game.locator('html').getAttribute('lang'), 'ko'); assert.match(await game.locator('h1').innerText(), /18대/); await page.waitForTimeout(500); assert.deepEqual(errors, []); await ctx.close();
    } finally { await browser.close(); }
});
