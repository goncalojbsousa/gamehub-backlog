// Chip Nối Đường Thần Kinh (docs/nghiep-vu/88-nerve-path.md) on phones and a laptop: the first drag starts the round,
// a whole day ends with one whole score, everything fits, buttons are thumb-sized and progress is kept.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { BASE, ENGINES, launch } from './helpers.mjs';
const N = createRequire(import.meta.url)('../../public/g/nerve-path/core.js');
const KEY = 'g9k_nerve_path_v1';
const SIZES = [
    { name: 'phone', width: 390, height: 844, touch: true }, { name: 'small phone', width: 320, height: 568, touch: true }, { name: 'phone on its side', width: 844, height: 390, touch: true },
    { name: 'play page frame on a phone', width: 357, height: 592, touch: true }, { name: 'play page frame on a laptop', width: 902, height: 660 }, { name: 'laptop', width: 1440, height: 900 },
];
async function open(browser, size, state, locale = 'vi-VN') {
    const ctx = await browser.newContext({ viewport: { width: size.width, height: size.height }, hasTouch: !!size.touch, locale }), page = await ctx.newPage(), errors = [], rounds = [], outside = [];
    page.on('pageerror', (e) => errors.push(e.message)); page.on('request', (r) => { if (!r.url().startsWith(BASE) && !r.url().startsWith('data:')) outside.push(r.url()); });
    await page.exposeFunction('__round', (x) => rounds.push(x));
    await page.addInitScript(([key, s]) => {
        if (s && !localStorage.getItem(key)) localStorage.setItem(key, s);
        addEventListener('load', () => { const a = G9K.roundStart, b = G9K.roundEnd; G9K.roundStart = function () { __round('start'); return a.apply(this, arguments); }; G9K.roundEnd = function (v) { __round('end:' + v); return b.apply(this, arguments); }; });
    }, [KEY, state ? JSON.stringify(state) : '']);
    await page.goto(BASE + '/g/nerve-path/index.html', { waitUntil: 'load' }); await page.waitForTimeout(300); return { ctx, page, errors, rounds, outside };
}
async function fits(page, label) {
    await page.evaluate(() => Promise.all(document.getAnimations().filter((a) => a.effect && a.effect.getTiming().iterations !== Infinity).map((a) => a.finished.catch(() => {}))));
    const bad = await page.evaluate(() => {
        const out = [], W = innerWidth, H = innerHeight; if (document.documentElement.scrollWidth > W) out.push('scrolls sideways');
        for (const b of document.querySelectorAll('button, input')) { const r = b.getBoundingClientRect(); if (!r.width) continue; if (r.width < 43.5 || r.height < 43.5) out.push(`small ${b.id || b.className} ${Math.round(r.width)}x${Math.round(r.height)}`); if (r.left < -1 || r.right > W + 1) out.push(`off side ${b.id || b.className}`); if (!b.closest('.sheet, .plan, .result') && (r.top < -1 || r.bottom > H + 1)) out.push(`off screen ${b.id || b.className} ${Math.round(r.bottom)}`); }
        for (const e of document.querySelectorAll('p, small, span, b, em, h1, h2, h3, button')) { if (e.getBoundingClientRect().width && [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim()) && parseFloat(getComputedStyle(e).fontSize) < 14) out.push('tiny text: ' + e.textContent.slice(0, 30)); }
        return [...new Set(out)];
    });
    assert.deepEqual(bad, [], label);
}
async function wire(page) {
    const s = await page.evaluate((k) => JSON.parse(localStorage.getItem(k) || 'null'), KEY) ?? N.fresh(), i = Number((await page.textContent('#heading')).split('.')[0]) - 1, b = N.board(s.day, i, s.turn % 2 === 1), box = await page.locator('#board').boundingBox(), size = (box.width - 12) / N.W;
    const at = (c) => { const [x, y] = N.xy(c); return [box.x + 6 + (x + .5) * size, box.y + 6 + (y + .5) * size]; };
    for (const [k, l] of b.legs.entries()) { await page.mouse.move(...at(b.at[l.from])); await page.mouse.down(); for (const c of [...b.answer[k], b.at[l.to]]) await page.mouse.move(...at(c)); await page.mouse.up(); }
    if (b.sheaths) { if (await page.locator('.tool').nth(1).getAttribute('aria-pressed') !== 'true') await page.locator('.tool').nth(1).click(); for (const c of b.goodWrap) await page.mouse.click(...at(c)); }
}

for (const engine of ENGINES) {
    test(`${engine}: the nerve path game fits every size, in play, at home, in the notebook and the lab`, async () => {
        const browser = await launch(engine), mid = { ...N.fresh(), day: 2, best: [30, 30, 0], got: [3, 2, 3, 0, 0, 0, 0, 0, 0, 0], learned: Object.fromEntries(N.CASE_IDS.map((id) => [id, '2026-12-22'])) };
        try {
            await Promise.all(SIZES.map(async (size) => {
                const { ctx, page, errors, outside } = await open(browser, size, mid); await fits(page, `${size.name}: home`); assert.deepEqual(await page.locator('.day small').allTextContents(), ['30/30', '30/30', '8/30']);
                await page.click('#bMain'); await page.waitForTimeout(150); await fits(page, `${size.name}: three routes`); // pupil + ouch, the fullest board
                const board = await page.locator('#board').boundingBox(); assert.ok(board.width / 7 >= 30, `${size.name}: cells ${board.width / 7}`); const scene = await page.locator('.scene').boundingBox(); assert.ok(scene.height >= 60, `${size.name}: scene ${scene.height}`);
                await page.click('#bHome'); await page.click('#bBook'); await fits(page, `${size.name}: notebook`); await page.keyboard.press('Escape'); await page.click('#bLab'); await fits(page, `${size.name}: lab`);
                for (let i = 0; i < N.LAB.length; i++) { await page.locator('.room').nth(i).click(); await page.waitForTimeout(80); await fits(page, `${size.name}: ${N.LAB[i][0]}`); await page.locator('.sheet > .plain').click(); }
                assert.deepEqual(errors, []); assert.deepEqual(outside, []); await ctx.close();
            }));
        } finally { await browser.close(); }
    });
    test(`${engine}: every route row fits in both languages, and the scene fills its frame`, async () => {
        const browser = await launch(engine);
        try {
            await Promise.all([[SIZES[0], 'vi-VN'], [SIZES[0], 'en-US'], [SIZES[3], 'vi-VN'], [SIZES[3], 'en-US'], [SIZES[1], 'en-US'], [SIZES[4], 'en-US'], [SIZES[5], 'en-US']].map(async ([size, locale]) => {
                for (const day of [0, 1, 2]) {
                    const { ctx, page } = await open(browser, size, { ...N.fresh(), day, best: [30, 30, 30], got: Array(10).fill(1), learned: { pupil: 'x' } }, locale);
                    for (let i = 0; i < 10; i++) {
                        await page.locator('.stop').nth(i).click(); await page.waitForTimeout(60);
                        const bad = await page.evaluate(() => { const out = []; for (const r of document.querySelectorAll('.route')) { const row = r.getBoundingClientRect(); for (const e of r.children) { const x = e.getBoundingClientRect(); if (x.width && (x.right > row.right + 1 || e.scrollWidth > e.clientWidth + 1 && e.clientWidth)) out.push(e.textContent || e.alt); } if (row.right > innerWidth) out.push('row'); } const f = document.querySelector('.scene').getBoundingClientRect(), c = document.querySelector('#scene').getBoundingClientRect(); if (Math.abs(f.height - c.height) > 1 && f.height > 40) out.push(`scene ${f.height} ${c.height}`); return out; });
                        assert.deepEqual(bad, [], `${size.name} ${locale} day ${day} board ${i + 1}`); await page.click('#bHome');
                    }
                    await ctx.close();
                }
            }));
        } finally { await browser.close(); }
    });
    test(`${engine}: a newcomer starts at once, and a finished day ends with one score of 30 and opens the next`, async () => {
        const browser = await launch(engine);
        const boards = async (page, from, to) => { for (let i = from; i <= to; i++) { await wire(page); await page.click('#bSend'); await page.waitForSelector('#result:not([hidden])', { timeout: 12_000 }); assert.equal(await page.locator('.mark.on').count(), 3, `board ${i}`); if (i === 1) await fits(page, 'result'); await page.click('#result .main'); } };
        try {
            await Promise.all([
                (async () => { // the first two boards of a new player
                    const { ctx, page, errors, rounds } = await open(browser, SIZES[0]); assert.ok(await page.locator('#board').isVisible(), 'straight on the first board'); assert.deepEqual(rounds, []);
                    await boards(page, 1, 2); assert.deepEqual(rounds, ['start']); assert.match(await page.textContent('#starBox'), /^6/); assert.deepEqual(errors, []); await ctx.close();
                })(),
                (async () => { // the last two boards of the first day, then the end of the day
                    const save = { ...N.fresh(), got: [3, 3, 3, 3, 3, 3, 3, 3, 0, 0], learned: Object.fromEntries([...new Set(N.DAYS[0].list.slice(0, 8).flat())].map((id) => [id, '2026-12-22'])) };
                    const { ctx, page, errors, rounds } = await open(browser, SIZES[0], save); await page.click('#bMain'); await boards(page, 9, 10); assert.deepEqual(rounds, ['start']);
                    await page.reload(); await page.waitForTimeout(300); assert.match(await page.textContent('#starBox'), /^30/, 'kept on the device'); await page.click('#bMain'); assert.deepEqual(rounds, ['start', 'start', 'end:30']); await fits(page, 'end of the day');
                    await page.locator('.sheet > .main').click(); assert.match(await page.textContent('#starBox'), /^0/); assert.equal(await page.locator('.day').nth(1).getAttribute('aria-checked'), 'true'); assert.deepEqual(errors, []); await ctx.close();
                })(),
            ]);
        } finally { await browser.close(); }
    });
}
