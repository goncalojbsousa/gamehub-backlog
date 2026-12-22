// Chip Nối Mạch Carbon (docs/nghiep-vu/83-carbon-chain.md) on phones and a laptop: first touch starts the round,
// a molecule can be built with a thumb, buttons are big enough, nothing scrolls sideways, a batch ends with one score.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { BASE, ENGINES, launch } from './helpers.mjs';

const P = createRequire(import.meta.url)('../../public/g/carbon-chain/core.js');
const KEY = 'g9k_carbon_chain_v1';
const SIZES = [
    { name: 'phone', viewport: { width: 390, height: 844 }, hasTouch: true },
    { name: 'small phone', viewport: { width: 320, height: 568 }, hasTouch: true },
    { name: 'phone on its side', viewport: { width: 844, height: 390 }, hasTouch: true },
    { name: 'play page frame on a phone', viewport: { width: 357, height: 592 }, hasTouch: true },
    { name: 'play page frame on a laptop', viewport: { width: 902, height: 660 }, hasTouch: false },
    { name: 'laptop', viewport: { width: 1440, height: 900 }, hasTouch: false },
];
const ready = P.fresh();
for (const s of P.SUBSTANCES.slice(0, 26)) ready.book[s.id] = 1;
Object.assign(ready, { pts: 5e8, total: 1e9, task: 9, time: 700 });
for (const [id, n] of Object.entries({ pe: 40, pp: 30, pvc: 12, ps: 20, pet: 6, rubber: 8 })) { ready.n[id] = n; ready.seen[id] = 1; }

async function open(browser, size, state) {
    const ctx = await browser.newContext({ viewport: size.viewport, hasTouch: size.hasTouch, locale: 'vi-VN' });
    const page = await ctx.newPage(), errors = [], rounds = [], outside = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('request', (r) => { if (!r.url().startsWith(BASE)) outside.push(r.url()); });
    await page.exposeFunction('__round', (x) => rounds.push(x));
    await page.addInitScript(([key, s]) => {
        if (s && !localStorage.getItem(key)) localStorage.setItem(key, s);
        addEventListener('load', () => {
            const a = G9K.roundStart, b = G9K.roundEnd;
            G9K.roundStart = function () { __round('start'); return a.apply(this, arguments); };
            G9K.roundEnd = function (v) { __round('end:' + v); return b.apply(this, arguments); };
        });
    }, [KEY, state ? JSON.stringify(state) : '']);
    await page.goto(BASE + '/g/carbon-chain/index.html', { waitUntil: 'load' });
    await page.waitForTimeout(300);
    return { ctx, page, errors, rounds, outside };
}
async function layoutOk(page, label) {
    await page.waitForTimeout(150);
    await page.evaluate(() => Promise.all(document.getAnimations().filter((a) => a.effect && a.effect.getTiming().iterations !== Infinity).map((a) => a.finished.catch(() => {}))));
    const r = await page.evaluate(() => ({
        sideways: document.documentElement.scrollWidth > innerWidth + 1 || [...document.querySelectorAll('.page:not([hidden]), .sheet:not(.up)')].some((p) => p.scrollWidth > p.clientWidth + 1),
        small: [...document.querySelectorAll('button')].filter((b) => { const q = b.getBoundingClientRect(); return q.width > 0 && (q.width < 43.5 || q.height < 43.5); }).map((b) => b.id || b.className || b.textContent),
        cut: [...document.querySelectorAll('.buy, .bank b, .envs b, .envs small, .tabs button, .task .what, .groups button, .molName')].filter((b) => b.offsetWidth && b.scrollWidth > b.clientWidth + 1).map((b) => b.textContent),
    }));
    assert.deepEqual(r, { sideways: false, small: [], cut: [] }, label);
}

for (const engine of ENGINES) {
    for (const size of SIZES) test(`${engine}: Chip Nối Mạch Carbon, first steps and a whole batch on the ${size.name}`, async () => {
        const browser = await launch(engine);
        try {
            let g = await open(browser, size), p = g.page;
            await layoutOk(p, 'start');
            const box = await p.locator('#view').boundingBox();
            for (let i = 0; i < 14; i++) await p.mouse.click(box.x + box.width * 0.4 + (i % 3) * 12, box.y + box.height * 0.45);
            assert.deepEqual(g.rounds, ['start'], 'one start, at the first touch');
            assert.equal(await p.textContent('#taskCount'), '14/15');
            await p.mouse.click(box.x + box.width * 0.4, box.y + box.height * 0.45);
            await p.waitForSelector('.task.done');
            await p.waitForFunction(() => /5 chuỗi polyethylene/.test(document.getElementById('taskText').textContent) && !document.querySelector('.task.done'));
            await layoutOk(p, 'second task');
            // The bench: a polymer that is still shut leads there, with its substance as the target.
            await p.locator('.row:visible .buy.go').first().click(); await layoutOk(p, 'bench');
            assert.equal(await p.textContent('.target b'), 'Propylene');
            await p.click('.do-plus'); await p.click('.do-plus'); assert.match(await p.textContent('#molName'), /^PropaneC₃H₈ · Alkane$/);
            await p.click('.hint1'); assert.equal(await p.textContent('.target .formula'), 'CH₂=CH–CH₃'); await layoutOk(p, 'formula');
            await p.click('.do-bond'); await p.waitForFunction(() => /^Propylene/.test(document.getElementById('molName').textContent));
            await p.waitForFunction(() => /Sổ hữu cơ có thêm/.test(document.getElementById('toast').textContent));
            // A carbon with four bonds takes no more: the group buttons say so. Tapping an atom picks it.
            await p.click('.do-again'); await p.click('.do-plus'); await p.click('.g-O'); await p.click('.g-OH'); assert.match(await p.textContent('#molName'), /^Acetic acidC₂H₄O₂ · –COOH$/);
            assert.ok(await p.locator('.g-Cl').isDisabled()); await layoutOk(p, 'acetic acid');
            await p.reload(); await p.waitForTimeout(300); await p.click('.t-bench'); assert.match(await p.textContent('#molName'), /^Acetic acid/, 'progress is kept');
            assert.deepEqual(g.errors, []); assert.deepEqual(g.outside, []);
            await g.ctx.close();

            g = await open(browser, size, ready); p = g.page;
            for (const t of ['bench', 'things', 'next', 'chain']) { await p.click('.t-' + t); await layoutOk(p, t); }
            for (const b of await p.locator('.row:visible .buy span').allTextContents()) assert.doesNotMatch(b, /\d[KMBTQ]/, 'words, not letters');
            // Joining two substances of the notebook.
            await p.click('.t-bench'); const chip = (n) => p.locator('.joinBox .chips button', { hasText: n }).first().click();
            await chip('Isoamyl alcohol'); await chip('Acetic acid'); await p.click('.joinBox .cta'); assert.match(await p.textContent('.joinBox .sum2'), /^Isoamyl acetate \+ H₂O$/);
            // A wrong material says why, the right one makes the thing.
            await p.click('.t-things'); await p.click('[data-t=gloves] .m-ps'); assert.match(await p.textContent('[data-t=gloves] .said'), /Chưa hợp với món này/); await layoutOk(p, 'wrong material');
            for (const [t, m] of [['gloves', 'rubber'], ['bag', 'pe'], ['box', 'pp'], ['bottle', 'pet']]) { await p.click(`[data-t=${t}] .m-${m}`); await p.waitForSelector(`[data-t=${t}].done`); }
            await layoutOk(p, 'all things made');
            await p.click('#bBook'); await layoutOk(p, 'notebook'); assert.match(await p.textContent('.sum b'), /^Đã ghi \d+\/70 trang$/);
            for (const k of ['poly', 'history', 'mass']) { await p.click('.k-' + k); await layoutOk(p, 'notebook ' + k); }
            assert.match(await p.textContent('.sumLine'), /^M = n × 28 = 1\.000 × 28 = 28\.000$/);
            await p.click('.sheet .cta'); await p.click('#bPause'); await layoutOk(p, 'pause'); assert.match(await p.textContent('.sheet'), /chờ tiến sĩ xác nhận/); await p.click('.sheet .cta');
            await p.click('.t-next'); await p.click('#gGo'); await p.waitForSelector('.sheet .big');
            assert.equal(g.rounds.length, 2, g.rounds.join()); assert.match(g.rounds[1], /^end:\d{1,2}$/); await layoutOk(p, 'result');
            await p.click('.sheet .cta'); await p.waitForSelector('.sheet.up'); await layoutOk(p, 'step up'); await p.click('.sheet .cta'); await p.waitForSelector('#veil', { state: 'hidden' });
            assert.equal(await p.locator('.row:visible .who b i').first().textContent(), '×1', 'the new batch starts small');
            assert.deepEqual(g.errors, []); assert.deepEqual(g.outside, []);
            await g.ctx.close();
        } finally { await browser.close(); }
    });
}
