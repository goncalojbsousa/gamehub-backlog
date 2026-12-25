// Chip thiết kế vườn (docs/nghiep-vu/125-chip-thiet-ke-vuon.md) on phones and a laptop: a garden is planted with real taps, a year is one
// round with one whole score, it is kept, nothing is cut off in any of the 12 languages, and the flat plan alone is enough.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BASE, ENGINES, launch } from './helpers.mjs';

const URL = BASE + '/g/chip-garden-design/index.html', LANGS = ['vi', 'en', 'zh', 'es', 'hi', 'ar', 'fr', 'pt', 'ru', 'ja', 'ko', 'it'];
const SIZES = [
    { name: 'phone', viewport: { width: 390, height: 844 }, hasTouch: true }, { name: 'small phone', viewport: { width: 320, height: 568 }, hasTouch: true },
    { name: 'frame on a laptop page', viewport: { width: 904, height: 660 }, hasTouch: false }, { name: 'frame on a phone page', viewport: { width: 358, height: 592 }, hasTouch: true },
    { name: 'phone on its side', viewport: { width: 844, height: 390 }, hasTouch: true }, { name: 'laptop', viewport: { width: 1440, height: 900 }, hasTouch: false },
];
/** What is on the screen stands inside it, is not cut off and is thumb-sized. */
const layout = (page) => page.evaluate(() => {
    const over = !document.getElementById('veil').hidden, all = (q) => [...document.querySelectorAll(q)].filter((e) => e.offsetWidth && (!over || e.closest('#veil'))), name = (e) => `${e.id || e.className || e.dataset.do || e.dataset.view} ${e.textContent.slice(0, 24)} ${e.offsetWidth}x${e.offsetHeight}`;
    const out = (e) => { const b = e.getBoundingClientRect(); return b.left < -1 || b.right > innerWidth + 1 || b.top < -1 || b.bottom > innerHeight + 1; };
    return { sideways: document.documentElement.scrollWidth > innerWidth + 1 || all('.sheet').some((s) => s.scrollWidth > s.clientWidth + 1), small: all('button').filter((b) => b.offsetWidth < 43.5 || b.offsetHeight < 43.5).map(name), cut: all('button, .item span, .work, .parts span').filter((b) => b.scrollWidth > b.clientWidth + 1).map(name), outside: over ? [] : all('.top > *, .tools button, .acts > *, .tabs, .items').filter(out).map(name), view: over || document.getElementById('view').offsetHeight > 130 };
});
const still = (page) => page.waitForFunction(() => !document.getAnimations().some((a) => a.effect?.getComputedTiming().endTime !== Infinity && a.playState === 'running'), null, { timeout: 15000 });
async function layoutOk(page, label) { await still(page); assert.deepEqual(await layout(page), { sideways: false, small: [], cut: [], outside: [], view: true }, label); }
/** The game in a frame, as on its play page: the messages it sends are kept. */
async function framed(browser, size, flat) {
    const ctx = await browser.newContext({ viewport: size.viewport, hasTouch: size.hasTouch, locale: 'vi-VN' }), page = await ctx.newPage(), errors = []; page.on('pageerror', (e) => errors.push(e.message));
    await page.route('**/garden-frame.html', (r) => r.fulfill({ contentType: 'text/html', body: `<!doctype html><html lang="vi"><body style="margin:0"><script>window.said=[];addEventListener('message',(e)=>said.push(e.data))</script><iframe src="/g/chip-garden-design/index.html${flat ? '?flat=1' : ''}" style="border:0;width:100vw;height:100vh;display:block"></iframe></body></html>` }));
    await page.goto(BASE + '/garden-frame.html'); await page.waitForFunction(() => window.said.some((m) => m.type === 'g9k:ready'), null, { timeout: 20000 }); const frame = page.frames().find((f) => f.url().includes('chip-garden-design')); await frame.waitForFunction(() => window.GardenNow && GardenNow.can3() !== null, null, { timeout: 30000 }); return { ctx, page, frame, errors };
}

for (const engine of ENGINES) {
    test(`${engine}: a garden planted by hand lives a year, one round, one score, and is kept`, { timeout: 120_000 }, async () => {
        const browser = await launch(engine);
        try {
            const { ctx, page, frame, errors } = await framed(browser, SIZES[0], true); assert.equal(await frame.evaluate(() => GardenNow.can3()), false); await frame.click('.plot[data-key=home]'); await frame.click('.startCard >> nth=0');
            const tap = async (item, tab, x, y) => { await frame.click(`[data-tab=${tab}]`); await frame.click(`[data-item=${item}]`); const [a, b] = await frame.evaluate(([i, j]) => GardenNow.where(i, j), [x, y]); await page.touchscreen.tap(a, b); };
            await tap('mango', 'tree', 4, 4); await tap('coconut', 'tree', 1, 4); await tap('jasmine', 'shrub', 2, 5); await tap('pond', 'thing', 5, 6); await tap('lotus', 'water', 5, 6);
            assert.deepEqual(await frame.evaluate(() => Object.keys(GardenNow.garden().cells).sort()), ['1,4', '2,5', '4,4', '5,6']); await frame.click('[data-do=undo]'); assert.equal(await frame.evaluate(() => GardenNow.garden().cells['5,6'].p), undefined);
            await frame.click('[data-do=call]'); await frame.click('#start'); await frame.waitForSelector('#fix', { timeout: 30000 }); await frame.click('#fix'); assert.equal(await frame.evaluate(() => GardenNow.garden().step), 1);
            await page.waitForTimeout(1200); await page.reload(); await page.waitForFunction(() => window.said.some((m) => m.type === 'g9k:ready')); const again = page.frames().find((f) => f.url().includes('chip-garden-design')); await again.waitForSelector('#resume'); await again.click('#resume'); assert.equal(await again.evaluate(() => GardenNow.garden().step), 1); assert.ok(await again.evaluate(() => GardenNow.garden().cells['4,4'].p === 'mango'));
            for (const last of ['#fix', '#again']) { await again.click('[data-do=call]'); await again.click('[data-w="1"]'); await again.click('#start'); await again.click('#skip'); await again.waitForSelector(last, { timeout: 30000 }); if (last === '#fix') await again.click(last); }
            const said = await page.evaluate(() => window.said), ends = said.filter((m) => m.type === 'g9k:round_end'); assert.equal(said.filter((m) => m.type === 'g9k:round_start').length, 1); assert.equal(ends.length, 1); assert.ok(Number.isInteger(ends[0].score) && ends[0].score > 0 && ends[0].score <= 1000); assert.ok(!said.some((m) => m.type === 'g9k:error'));
            await again.click('#other'); await again.waitForSelector('.plots'); assert.equal(await again.evaluate(() => GardenNow.keep().best.home), ends[0].score); assert.deepEqual(errors, []); await ctx.close();
        } finally { await browser.close(); }
    });

    test(`${engine}: 3D comes after the plan, a tap in it plants, and a hidden tab stops the season`, { timeout: 120_000 }, async (t) => {
        const browser = await launch(engine);
        try {
            const { ctx, page, frame, errors } = await framed(browser, SIZES[0], false); if (!(await frame.evaluate(() => GardenNow.can3()))) { t.diagnostic('no WebGL here: the plan was played instead'); await ctx.close(); return; }
            await frame.evaluate(() => GardenNow.begin('river')); await frame.click('.startCard >> nth=1'); assert.equal(await frame.evaluate(() => GardenNow.look()), '3d'); await frame.click('[data-item=myrtle]'); await page.waitForTimeout(500);
            const [x, y] = await frame.evaluate(() => { const p = GardenNow.deep().where(2, 5, 0); const b = document.getElementById('deep').getBoundingClientRect(); return [b.left + p[0], b.top + p[1]]; }); await page.touchscreen.tap(x, y); assert.equal(await frame.evaluate(() => GardenNow.garden().cells['2,5']?.p), 'myrtle');
            await frame.click('[data-do=call]'); await frame.click('#start'); await frame.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')); }); await frame.waitForSelector('#go'); await page.waitForTimeout(800); await frame.evaluate(() => { delete document.hidden; }); assert.equal(await frame.evaluate(() => GardenNow.screen()), 'run'); await frame.click('#go'); await frame.click('#skip'); await frame.waitForSelector('#fix', { timeout: 60000 }); assert.deepEqual(errors, []); await ctx.close();
        } finally { await browser.close(); }
    });

    for (const size of SIZES) test(`${engine}, ${size.name}: nothing is cut off in 12 languages`, { timeout: 170_000 }, async () => {
        const browser = await launch(engine);
        try {
            await Promise.all([0, 1, 2].map(async (lane) => {
                for (const lang of LANGS.filter((_l, i) => i % 3 === lane)) {
                    const ctx = await browser.newContext({ viewport: size.viewport, hasTouch: size.hasTouch }); await ctx.addCookies([{ name: 'language', value: lang, url: BASE }]); const page = await ctx.newPage(), at = (s) => `${lang} ${s}`;
                    await page.goto(URL + '?flat=1'); await page.waitForSelector('.plots'); await layoutOk(page, at('home')); await page.click('.plot[data-key=river]'); await layoutOk(page, at('start')); await page.click('.startCard >> nth=1'); await layoutOk(page, at('design')); await page.click('[data-item=pomelo]'); await layoutOk(page, at('a plant')); await page.click('[data-tab=thing]'); await page.click('[data-do=layer]'); await layoutOk(page, at('things'));
                    await page.evaluate(() => { GardenNow.tool(''); GardenNow.tap([3, 3]); }); await layoutOk(page, at('one tile')); await page.click('[data-do=call]'); await layoutOk(page, at('rain')); await page.click('#start'); await page.evaluate(() => GardenNow.skip()); await page.waitForSelector('#fix', { timeout: 30000 }); await layoutOk(page, at('report')); await page.click('#fix'); await page.click('[data-do=call]'); await layoutOk(page, at('water')); await page.click('#start'); await page.evaluate(() => GardenNow.skip()); await page.waitForSelector('#fix'); await page.click('#fix'); await page.click('[data-do=call]'); await page.click('#start'); await page.evaluate(() => GardenNow.skip()); await page.waitForSelector('#again'); await layoutOk(page, at('year')); await page.click('#other'); await page.click('#book'); await layoutOk(page, at('notebook')); await ctx.close();
                }
            }));
        } finally { await browser.close(); }
    });
}
