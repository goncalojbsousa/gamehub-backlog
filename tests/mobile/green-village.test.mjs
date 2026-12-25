// Chip Xây Làng Xanh (docs/nghiep-vu/131-cham-cong-1-chip-xay-lang-xanh.md) on phones and a laptop: homes are placed with real taps,
// 30 days are one round with one whole score, the village is kept, and nothing is cut off in any of the 12 languages.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BASE, ENGINES, launch } from './helpers.mjs';

const URL = BASE + '/g/green-village/index.html', LANGS = ['vi', 'en', 'zh', 'es', 'hi', 'ar', 'fr', 'pt', 'ru', 'ja', 'ko', 'it'];
const SIZES = [
    { name: 'phone', viewport: { width: 390, height: 844 }, hasTouch: true }, { name: 'small phone', viewport: { width: 320, height: 568 }, hasTouch: true },
    { name: 'frame on a laptop page', viewport: { width: 904, height: 660 }, hasTouch: false }, { name: 'frame on a phone page', viewport: { width: 358, height: 592 }, hasTouch: true },
    { name: 'phone on its side', viewport: { width: 844, height: 390 }, hasTouch: true }, { name: 'laptop', viewport: { width: 1440, height: 900 }, hasTouch: false },
];
/** What is on the screen stands inside it, is not cut off and is thumb-sized. */
const layout = (page) => page.evaluate(() => {
    const over = !document.getElementById('veil').hidden, all = (q) => [...document.querySelectorAll(q)].filter((e) => e.offsetWidth && (!over || e.closest('#veil'))), name = (e) => `${e.id || e.dataset.item || e.className} ${e.textContent.slice(0, 40)}`;
    const out = (e) => { const b = e.getBoundingClientRect(); return b.left < -1 || b.right > innerWidth + 1 || (!e.closest('.sheet') && (b.top < -7 || b.bottom > innerHeight + 1)); };
    return { sideways: document.documentElement.scrollWidth > innerWidth + 1 || all('.sheet, .panel').some((s) => s.scrollWidth > s.clientWidth + 1), small: all('button').filter((b) => b.offsetWidth < 43.5 || b.offsetHeight < 43.5).map(name), cut: all('button:not(.item), .item span, .task, .bank .line, .about, .tip, .stats div').filter((e) => e.scrollWidth > e.clientWidth + 1).map(name), outside: all('button, .tip, .about, .bank, .sheet').filter(out).map(name), hidden: all('.panel').filter((p) => p.scrollHeight > p.clientHeight + 1).map(name) };
});
const still = (page) => page.waitForFunction(() => !document.getAnimations().some((a) => a.effect?.getComputedTiming().endTime !== Infinity && a.playState === 'running'), null, { timeout: 15000 });
async function layoutOk(page, label) { await still(page); assert.deepEqual(await layout(page), { sideways: false, small: [], cut: [], outside: [], hidden: [] }, label); }

for (const engine of ENGINES) {
    test(`${engine}: a village built by hand lives 30 days, one round, one score, and is kept`, { timeout: 120_000 }, async () => {
        const browser = await launch(engine);
        try {
            const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, locale: 'vi-VN' }), page = await ctx.newPage(), errors = []; page.on('pageerror', (e) => errors.push(e.message));
            await page.route('**/village-frame.html', (r) => r.fulfill({ contentType: 'text/html', body: '<!doctype html><html lang="vi"><body style="margin:0"><script>window.said=[];addEventListener("message",(e)=>said.push(e.data))</script><iframe src="/g/green-village/index.html" style="border:0;width:100vw;height:100vh;display:block"></iframe>' }));
            const open = async () => { await page.waitForFunction(() => window.said?.some((m) => m.type === 'g9k:ready'), null, { timeout: 20000 }); return page.frames().find((f) => f.url().includes('green-village')); };
            await page.goto(BASE + '/village-frame.html'); let f = await open(); await f.click('[data-key=v1]');
            const tap = async (item, k) => { await f.click(`[data-item=${item}]`); const [x, y] = await f.evaluate((k) => VillageNow.where(k), k); await page.touchscreen.tap(x, y); };
            const [a, b, tree] = await f.evaluate(() => { const C = VillageCore, m = C.mapOf('v1'), side = m.roads.flatMap((r) => C.SIDE[r]).filter((k) => m.land[k] === '.' && !m.roads.includes(k)); return [side[0], side[2], C.RING[side[0]].find((k) => m.land[k] === '.' && !m.roads.includes(k) && !side.includes(k))]; });
            await tap('house', a); await tap('house', b); await tap('tree', tree); assert.deepEqual(await f.evaluate(([a, b, t]) => [a, b, t].map((k) => VillageNow.game().cells[k]?.is), [a, b, tree]), ['house', 'house', 'tree']);
            // Chạm vào nhà: xem thông tin, dỡ, lấy lại đủ gạch
            const had = await f.evaluate(() => VillageNow.game().bricks); let [x, y] = await f.evaluate((k) => VillageNow.where(k), b); await page.touchscreen.tap(x, y); await f.click('#remove'); assert.equal(await f.evaluate(() => VillageNow.game().bricks), had + 8); await tap('house', b);
            await f.click('#bFast'); await f.click('#bRun'); await f.waitForFunction(() => VillageNow.game().day >= 2, null, { timeout: 20000 }); await f.click('#bRun'); const day = await f.evaluate(() => VillageNow.game().day); assert.ok(await f.evaluate(() => VillageNow.look().pop) > 0);
            await page.waitForTimeout(1300); await page.reload(); f = await open(); await f.click('#resume'); assert.equal(await f.evaluate(() => VillageNow.game().day), day); await f.evaluate(() => VillageNow.pass(30)); await f.waitForSelector('#again');
            const said = await page.evaluate(() => window.said), ends = said.filter((m) => m.type === 'g9k:round_end'); assert.equal(said.filter((m) => m.type === 'g9k:round_start').length, 1); assert.equal(ends.length, 1); assert.ok(Number.isInteger(ends[0].score) && ends[0].score > 100); assert.equal(await f.evaluate(() => VillageNow.keep().best.v1), ends[0].score); assert.equal(await f.evaluate(() => VillageNow.keep().now), null);
            await f.click('#again'); assert.equal(await f.evaluate(() => VillageNow.game().day), 0); assert.deepEqual(errors, []); await ctx.close();
        } finally { await browser.close(); }
    });

    test(`${engine}: the keyboard builds too, and a hidden tab stops the days`, { timeout: 60_000 }, async () => {
        const browser = await launch(engine);
        try {
            const page = await browser.newPage({ viewport: { width: 1440, height: 900 } }); await page.goto(URL); await page.waitForFunction(() => window.VillageNow); await page.evaluate(() => { VillageNow.begin('v2'); document.getElementById('view').focus(); });
            await page.keyboard.press('2'); await page.keyboard.press('ArrowUp'); await page.keyboard.press('Enter'); assert.equal(await page.evaluate(() => Object.values(VillageNow.game().cells).filter((c) => c.is === 'house').length), 1);
            await page.click('#bRun'); await page.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')); }); const day = await page.evaluate(() => VillageNow.game().day); await page.waitForTimeout(3200); assert.equal(await page.evaluate(() => VillageNow.game().day), day);
        } finally { await browser.close(); }
    });

    for (const size of SIZES) test(`${engine}, ${size.name}: nothing is cut off in 12 languages`, { timeout: 170_000 }, async () => {
        const browser = await launch(engine);
        try {
            await Promise.all([0, 1, 2].map(async (lane) => {
                for (const lang of LANGS.filter((_l, i) => i % 3 === lane)) {
                    const ctx = await browser.newContext({ viewport: size.viewport, hasTouch: size.hasTouch }); await ctx.addCookies([{ name: 'language', value: lang, url: BASE }]); const page = await ctx.newPage(), at = (s) => `${lang} ${s}`;
                    await page.goto(URL); await page.waitForFunction(() => window.VillageNow); await layoutOk(page, at('home')); await page.click('[data-key=v1]'); await layoutOk(page, at('start'));
                    for (const item of ['road', 'bus']) { await page.click(`[data-item=${item}]`); await layoutOk(page, at(item)); }
                    await page.evaluate(() => { const C = VillageCore, g = VillageNow.game(), k = C.SIDE[C.mapOf('v1').roads[1]].find((q) => !g.cells[q]); VillageNow.item('house'); VillageNow.tap(k); g.bricks = 1888; g.score = 3888; VillageNow.show('air'); VillageNow.tap(k); }); await layoutOk(page, at('one home'));
                    await page.click('#bPause'); await layoutOk(page, at('pause')); await page.click('#restart'); await layoutOk(page, at('start again?')); await page.click('#no'); await page.click('#go'); await page.evaluate(() => VillageNow.pass(30)); await layoutOk(page, at('result')); await ctx.close();
                }
            }));
        } finally { await browser.close(); }
    });
}
