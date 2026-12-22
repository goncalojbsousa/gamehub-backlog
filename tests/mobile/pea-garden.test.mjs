// Chip Trồng Vườn Đậu (docs/nghiep-vu/84-pea-garden.md) on phones and a laptop: first touch starts the round, buttons are
// thumb-sized, nothing scrolls sideways, a cross goes from guess to planting, a season ends with one whole score.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { BASE, ENGINES, launch } from './helpers.mjs';
import { playSeason, dice } from '../../tools/games/pea-garden-sim.mjs';

const P = createRequire(import.meta.url)('../../public/g/pea-garden/core.js');
const KEY = 'g9k_pea_garden_v1';
const SIZES = [
    { name: 'phone', viewport: { width: 390, height: 844 }, hasTouch: true },
    { name: 'small phone', viewport: { width: 320, height: 568 }, hasTouch: true },
    { name: 'phone on its side', viewport: { width: 844, height: 390 }, hasTouch: true },
    { name: 'play page frame on a phone', viewport: { width: 357, height: 592 }, hasTouch: true },
    { name: 'laptop', viewport: { width: 1440, height: 900 }, hasTouch: false },
];
function upTo(season, task) { const s = P.fresh(); P.start(s, season); const all = P.SEASONS[season].tasks; P.SEASONS[season].tasks = all.slice(0, task); playSeason(s, 1500, dice(4)); P.SEASONS[season].tasks = all; return s; }

async function open(browser, size, state, locale = 'vi-VN') {
    const ctx = await browser.newContext({ viewport: size.viewport, hasTouch: size.hasTouch, locale }), page = await ctx.newPage(), errors = [], rounds = [], outside = [];
    page.on('pageerror', (e) => errors.push(e.message)); page.on('request', (r) => { if (!r.url().startsWith(BASE)) outside.push(r.url()); });
    await page.exposeFunction('__round', (x) => rounds.push(x));
    await page.addInitScript(([key, s]) => {
        if (s && !localStorage.getItem(key)) localStorage.setItem(key, s);
        addEventListener('load', () => { const a = G9K.roundStart, b = G9K.roundEnd; G9K.roundStart = function () { __round('start'); return a.apply(this, arguments); }; G9K.roundEnd = function (v) { __round('end:' + v); return b.apply(this, arguments); }; });
    }, [KEY, state ? JSON.stringify(state) : '']);
    await page.goto(BASE + '/g/pea-garden/index.html', { waitUntil: 'load' }); await page.waitForTimeout(300);
    return { ctx, page, errors, rounds, outside };
}
async function layoutOk(page, label) {
    await page.waitForTimeout(120); await page.evaluate(() => Promise.all(document.getAnimations().filter((a) => a.effect && a.effect.getTiming().iterations !== Infinity).map((a) => a.finished.catch(() => {}))));
    const r = await page.evaluate(() => {
        const seen = (b) => { const q = b.getBoundingClientRect(); return q.width > 0 && q.height > 0; };
        return {
            sideways: document.documentElement.scrollWidth > innerWidth + 1 || [...document.querySelectorAll('.sheet, .page')].some((b) => seen(b) && b.scrollWidth > b.clientWidth + 1),
            small: [...document.querySelectorAll('button')].filter((b) => { const q = b.getBoundingClientRect(); return seen(b) && (q.width < 43.5 || q.height < 43.5); }).map((b) => b.id || b.className || b.textContent),
            tiny: [...document.querySelectorAll('body *')].filter((e) => seen(e) && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) && parseFloat(getComputedStyle(e).fontSize) < 14).map((e) => e.className + ':' + e.textContent.slice(0, 20)),
            cut: [...document.querySelectorAll('.tabs button, .task .what, .square span, .opt, .buy')].filter((b) => seen(b) && b.scrollWidth > b.clientWidth + 1).map((b) => b.textContent),
        };
    });
    assert.deepEqual(r, { sideways: false, small: [], tiny: [], cut: [] }, label);
}

for (const engine of ENGINES) {
    for (const size of SIZES) test(`${engine}: Chip Trồng Vườn Đậu, first cross and every screen on the ${size.name}`, async () => {
        const browser = await launch(engine);
        try {
            let g = await open(browser, size), p = g.page; const spot = (i) => p.locator('.spot').nth(i).click();
            await layoutOk(p, 'start'); for (let i = 0; i < 9; i++) await spot(i % 2);
            assert.deepEqual(g.rounds, ['start'], 'one start, at the first touch'); assert.equal(await p.textContent('#taskCount'), '9/10'); await spot(0); await p.waitForSelector('.task.done');
            await p.click('.t-cross'); await spot(0); await spot(1); await layoutOk(p, 'parents'); await p.click('.page:visible .cta');
            await layoutOk(p, 'question'); await p.locator('.opt', { hasText: '1/4' }).click(); await p.waitForSelector('.group'); assert.match(await p.textContent('.verdict'), /Theo lí thuyết là không có/); await layoutOk(p, 'young');
            await p.click('.why'); await layoutOk(p, 'Punnett square'); await p.click('.sheet .cta'); await p.click('.group .buy'); await p.waitForSelector('.sheet', { state: 'detached' });
            assert.match(await p.locator('.spot').nth(2).getAttribute('aria-label'), /Aa/); await p.reload(); await p.waitForTimeout(300); assert.match(await p.locator('.spot').nth(2).getAttribute('aria-label'), /Aa/, 'progress is kept');
            assert.deepEqual(g.errors, []); assert.deepEqual(g.outside, []); await g.ctx.close();

            const s = upTo(1, 7); g = await open(browser, size, s); p = g.page; const mixed = s.lines.find((l) => P.geno(l.g) === '11').id; let at = s.plots.indexOf(mixed); if (at < 0) { await p.click('.t-store'); await layoutOk(p, 'seed store'); await p.locator('.line', { hasText: /^Rr Ii/ }).first().click(); await p.locator('.spot').nth(0).click(); at = 0; }
            await p.click('.t-cross'); await p.locator('.spot').nth(at).click(); await p.locator('.spot').nth(at).click(); await p.click('.page:visible .cta'); if (await p.locator('.opt').count()) await p.locator('.opt').first().click(); await p.waitForSelector('.group');
            assert.equal(await p.locator('.group').count(), 4); await p.locator('.group .buy').nth(1).click(); await p.click('.test'); await layoutOk(p, 'plants told apart'); await p.click('.why'); await layoutOk(p, '16 squares'); await p.click('.sheet .cta'); await p.click('.sheet .round');
            await p.click('#bBook'); for (const k of ['lines', 'mendel', 'facts', 'history']) { await p.click('.k-' + k); await layoutOk(p, 'notebook ' + k); } await p.click('.sheet .round');
            await p.click('.t-end'); await p.click('.page:visible .cta'); await layoutOk(p, 'result'); assert.deepEqual(g.rounds, ['start', 'end:' + s.stars]);
            await p.click('.sheet .cta'); await p.waitForSelector('.sheet', { state: 'detached' }); assert.deepEqual(g.errors, []); await g.ctx.close();
        } finally { await browser.close(); }
    });

    test(`${engine}: Chip Trồng Vườn Đậu, gene symbols are drawn in the font where l and I differ`, async () => {
        const browser = await launch(engine);
        try {
            const g = await open(browser, SIZES[0], upTo(3, 3)), p = g.page; await p.click('.t-store'); await p.waitForTimeout(200);
            const r = await p.evaluate(() => {
                const wide = (t) => { const c = document.createElement('canvas').getContext('2d'); c.font = '700 40px Gene'; return c.measureText(t).width; };
                const bare = []; const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); while (walk.nextNode()) { const e = walk.currentNode.parentElement; if (!e.closest('script') && /(?:^|[^\p{L}])(?:TlTl|Tltl|tltl|Tl|tl)(?![\p{L}])/u.test(walk.currentNode.data) && !/^"?Gene/.test(getComputedStyle(e).fontFamily)) bare.push(walk.currentNode.data); }
                return { loaded: document.fonts.check('700 16px Gene'), labels: document.querySelectorAll('.line .gene').length, bare, same: Math.abs(wide('l') - wide('I')) < 0.5 };
            });
            assert.ok(r.labels > 0); assert.deepEqual({ loaded: r.loaded, bare: r.bare, same: r.same }, { loaded: true, bare: [], same: false }); assert.deepEqual(g.errors, []); await g.ctx.close();
        } finally { await browser.close(); }
    });

    test(`${engine}: Chip Trồng Vườn Đậu, reading genes and the big field, in English too`, async () => {
        const browser = await launch(engine);
        try {
            for (const [season, id, act] of [[0, 'code', async (p) => { for (const b of 'ATGCCTAG') await p.locator('.bases button', { hasText: b }).click(); }], [1, 'code', async (p) => { for (const b of 'AUGGCUUUC') await p.locator('.bases button', { hasText: b }).click(); }], [2, 'code', async (p) => { for (const a of ['Met', 'Ala', 'Phe', 'Glu', 'Stop']) await p.locator('.opt', { hasText: a }).click(); }], [3, 'code', async (p) => { await p.locator('.sheet button.bA').click(); await p.locator('.opt', { hasText: 'Thr' }).click(); }]]) {
                const s = upTo(season, P.SEASONS[season].tasks.findIndex((t) => t.id === id)), g = await open(browser, SIZES[0], s, 'en-US'); await g.page.waitForTimeout(100); await g.page.click('#taskGo'); await layoutOk(g.page, 'gene of season ' + season); await act(g.page); await g.page.waitForSelector('.verdict'); await layoutOk(g.page, 'gene done ' + season); await g.page.click('.sheet .cta'); await g.page.waitForSelector('.task.done'); assert.deepEqual(g.errors, []); await g.ctx.close();
            }
            const g = await open(browser, SIZES[0], (() => { const s = P.fresh(); P.start(s, 4); return s; })(), 'en-US'); await g.page.click('#taskGo');
            for (const right of ['1/2', '1/8', '1/2', '1/4', '0.4', '48%']) { while (await g.page.locator('.sheet .cta').count()) await g.page.click('.sheet .cta'); await layoutOk(g.page, 'field ' + right); await g.page.getByRole('button', { name: right, exact: true }).click(); await g.page.waitForSelector('.verdict:not(.off)'); }
            assert.match(await g.page.textContent('.sheet'), /all six steps/); assert.deepEqual(g.errors, []); await g.ctx.close();
        } finally { await browser.close(); }
    });
}
