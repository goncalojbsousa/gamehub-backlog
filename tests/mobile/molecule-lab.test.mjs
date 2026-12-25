// Chip Ghép Phân Tử (docs/nghiep-vu/81-molecule-lab.md) on phones and a laptop: water is built by dragging,
// a reaction is balanced, buttons are thumb-sized, nothing scrolls sideways, a session ends with one whole score.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { BASE, ENGINES, launch } from './helpers.mjs';
import { playSession } from '../../tools/games/molecule-lab-sim.mjs';

const L = createRequire(import.meta.url)('../../public/g/molecule-lab/core.js');
const KEY = 'g9k_molecule_lab_v1';
const SIZES = [
    { name: 'phone', viewport: { width: 390, height: 844 }, hasTouch: true },
    { name: 'small phone', viewport: { width: 320, height: 568 }, hasTouch: true },
    { name: 'phone on its side', viewport: { width: 844, height: 390 }, hasTouch: true },
    { name: 'play page frame on a phone', viewport: { width: 357, height: 592 }, hasTouch: true },
    { name: 'play page frame on a laptop', viewport: { width: 902, height: 660 }, hasTouch: false },
    { name: 'laptop', viewport: { width: 1440, height: 900 }, hasTouch: false },
];
const READY = L.fresh(); playSession(READY, 420);

async function open(browser, size, state) {
    const ctx = await browser.newContext({ viewport: size.viewport, hasTouch: size.hasTouch, locale: size.locale ?? 'vi-VN' });
    const page = await ctx.newPage(), errors = [], rounds = [], outside = [];
    page.setDefaultTimeout(8000);
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('request', (r) => { if (!r.url().startsWith(BASE)) outside.push(r.url()); });
    await page.exposeFunction('__round', (x) => rounds.push(x));
    await page.addInitScript(([key, s]) => {
        if (s && !localStorage.getItem(key)) localStorage.setItem(key, s);
        addEventListener('load', () => { const a = G9K.roundStart, b = G9K.roundEnd; G9K.roundStart = function () { __round('start'); return a.apply(this, arguments); }; G9K.roundEnd = function (v) { __round('end:' + v); return b.apply(this, arguments); }; });
    }, [KEY, state ? JSON.stringify(state) : '']);
    await page.goto(BASE + '/g/molecule-lab/index.html', { waitUntil: 'load' });
    await page.waitForTimeout(300);
    return { ctx, page, errors, rounds, outside };
}
async function layoutOk(page, label) {
    await page.waitForTimeout(150);
    await page.evaluate(() => Promise.all(document.getAnimations().filter((a) => a.effect && a.effect.getTiming().iterations !== Infinity && a.animationName !== 'lit').map((a) => a.finished.catch(() => {}))));
    const r = await page.evaluate(() => ({
        sideways: document.documentElement.scrollWidth > innerWidth + 1 || [...document.querySelectorAll('.page, .sheet')].some((p) => p.offsetWidth && p.scrollWidth > p.clientWidth + 1),
        small: [...document.querySelectorAll('button')].filter((b) => { const q = b.getBoundingClientRect(); return q.width > 0 && (q.width < 43.5 || q.height < 43.5); }).map((b) => b.id || b.className || b.textContent),
        cut: [...document.querySelectorAll('.tabs button, .task .what, .term div, .buy, .pour button, .tray button')].filter((b) => b.offsetWidth && b.scrollWidth > b.clientWidth + 1).map((b) => b.textContent),
        tiny: [...document.querySelectorAll('body *')].filter((e) => e.offsetWidth && e.tagName !== 'SUB' && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) && parseFloat(getComputedStyle(e).fontSize) < 13.9).map((e) => e.className || e.tagName),
    }));
    assert.deepEqual(r, { sideways: false, small: [], cut: [], tiny: [] }, label);
}
async function drag(page, a, b) {
    const [f, t] = await page.evaluate(([i, j]) => [LabGame.stage.atomAt(i), LabGame.stage.atomAt(j)], [a, b]);
    await page.mouse.move(f.x, f.y); await page.mouse.down(); await page.mouse.move((f.x + t.x) / 2, (f.y + t.y) / 2, { steps: 4 }); await page.mouse.move(t.x, t.y, { steps: 6 }); await page.mouse.up(); await page.waitForTimeout(250);
}

for (const engine of ENGINES) {
    for (const size of SIZES) test(`${engine}: Chip Ghép Phân Tử, first steps on the ${size.name}`, async () => {
        const browser = await launch(engine);
        try {
            const { page, errors, rounds, outside, ctx } = await open(browser, size);
            await layoutOk(page, 'start'); assert.deepEqual(rounds, []);
            for (const e of ['O', 'H', 'H']) { await page.click('.a-' + e); await page.waitForTimeout(80); }
            assert.deepEqual(rounds, ['start'], 'one start, at the first atom'); await page.waitForTimeout(400);
            await drag(page, 1, 0); await drag(page, 2, 0);
            await page.waitForSelector('.task.done'); assert.equal(await page.evaluate(() => LabGame.state().built.H2O), 1);
            await page.waitForSelector('.task:not(.done)');
            // a double bond: join once, then tap the plus on the link
            await page.click('.a-O'); await page.click('.a-O'); await page.waitForTimeout(400); await drag(page, 0, 1); await page.waitForTimeout(300);
            const p = await page.evaluate(() => LabGame.stage.bondAt(0)); await page.mouse.click(p.x, p.y); await page.waitForFunction(() => LabGame.state().built.O2 === 1);
            await page.click('#taskGo'); await page.locator('.r-fes .buy').click(); await layoutOk(page, 'balance');
            for (const i of [0, 1, 2]) await page.locator('.term button:first-child').nth(i).click();
            await page.waitForSelector('.sheet .eqBig'); assert.match(await page.textContent('.sheet'), /chỉ người lớn được dùng/); await layoutOk(page, 'solved'); await page.click('.sheet .cta');
            await page.locator('.r-fes .buy').click(); assert.equal(await page.evaluate(() => LabGame.state().n.fes), 1);
            const box = await page.locator('#stage').boundingBox(); await page.mouse.click(box.x + box.width * 0.3, box.y + box.height * 0.45); assert.equal(await page.evaluate(() => LabGame.state().did.taps), 1);
            await page.reload(); await page.waitForTimeout(300); assert.equal(await page.evaluate(() => LabGame.state().n.fes), 1, 'progress is kept');
            assert.deepEqual(errors, []); assert.deepEqual(outside, []); await ctx.close();
        } finally { await browser.close(); }
    });

    for (const size of [...SIZES, { ...SIZES[0], name: 'phone in English', locale: 'en-US' }]) test(`${engine}: Chip Ghép Phân Tử, a whole bench and the end of a session on the ${size.name}`, async () => {
        const browser = await launch(engine);
        try {
            const s = JSON.parse(JSON.stringify(READY)); s.solved.photo = 0; s.task = 13; s.at = 0;
            const { page, errors, rounds, ctx } = await open(browser, size, s);
            await layoutOk(page, 'bench'); await page.locator('.r-photo .buy').click(); await layoutOk(page, 'the longest equation');
            for (const [i, k] of [[0, 6], [1, 6], [2, 1], [3, 6]]) for (let n = 0; n < k; n++) await page.locator('.term button:first-child').nth(i).click();
            await page.waitForTimeout(1800); if (await page.locator('.sheet .cta').count()) await page.click('.sheet .cta');
            await page.waitForFunction(() => LabGame.state().stars === 30);
            await page.click('.t-lab'); await layoutOk(page, 'pH');
            for (let n = 0; n < 9; n++) { const [a, b] = await page.locator('.pour button').evaluateAll((l) => [l[0].disabled, l.length]); assert.equal(b, 4); if (!a) await page.locator('.pour button').nth(0).click(); }
            await page.locator('.liquids button').last().click(); await page.waitForTimeout(200); await layoutOk(page, 'limewater');
            await page.click('.x-metals'); await layoutOk(page, 'metals'); await page.click('.t-build'); await layoutOk(page, 'build');
            await page.click('#bPause'); await layoutOk(page, 'pause'); await page.locator('.sheet .plain').first().click();
            for (const k of ['mol', 'rea', 'chip', 'model']) { await page.click('.k-' + k); await layoutOk(page, 'notebook ' + k); } await page.click('.sheet .round');
            await page.click('.t-next'); await layoutOk(page, 'next'); await page.click('#gGo'); await page.waitForSelector('.sheet .big'); await layoutOk(page, 'result');
            assert.deepEqual(rounds, ['start', 'end:30']);
            await page.click('.sheet .cta'); await layoutOk(page, 'new session'); await page.click('.sheet .cta');
            assert.deepEqual(await page.evaluate(() => [LabGame.state().n.fes, LabGame.state().stars, LabGame.state().best]), [0, 0, 30]);
            assert.deepEqual(errors, []); await ctx.close();
        } finally { await browser.close(); }
    });

    for (const size of SIZES) test(`${engine}: Chip Ghép Phân Tử, the longest numbers fit on the ${size.name}`, async () => {
        const browser = await launch(engine);
        try {
            const s = JSON.parse(JSON.stringify(READY)); for (const id of L.IDS) { s.solved[id] = 1; s.n[id] = 230; } s.samples = 2.16e23; s.total = 1e24; s.pages = 60; s.at = 0;
            const { page, errors, ctx } = await open(browser, size, s); await layoutOk(page, 'late');
            assert.match(await page.textContent('#samples'), /nghìn tỷ tỷ$/);
            assert.deepEqual(await page.evaluate(() => { const b = document.querySelector('.bank').getBoundingClientRect(); return [document.querySelector('#bPause'), document.querySelector('.right')].map((e) => e.getBoundingClientRect()).filter((r) => r.left < b.right && r.right > b.left).length; }), 0, 'the bank covers no button');
            assert.deepEqual(errors, []); await ctx.close();
        } finally { await browser.close(); }
    });

    test(`${engine}: Chip Ghép Phân Tử tells the time away once, and stands still while the tab is hidden`, async () => {
        const browser = await launch(engine);
        try {
            const { page, errors, rounds } = await open(browser, SIZES[0], { ...READY, at: Date.now() - 3600e3 });
            await page.waitForSelector('.sheet .big'); assert.match(await page.textContent('.sheet .sub'), /1 giờ|59 phút/); assert.deepEqual(rounds, []); await page.click('.sheet .cta');
            await page.reload(); await page.waitForTimeout(400); assert.equal(await page.locator('.sheet').count(), 0);
            await page.click('#bPause'); const a = await page.evaluate(() => LabGame.state().samples); await page.waitForTimeout(500); assert.equal(await page.evaluate(() => LabGame.state().samples), a, 'paused');
            assert.deepEqual(errors, []);
        } finally { await browser.close(); }
    });
}
