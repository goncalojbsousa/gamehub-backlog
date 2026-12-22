// Giọt Nước Ao (docs/nghiep-vu/74-pond-drop.md) on a phone and a laptop: first touch starts the round,
// buttons are thumb-sized, nothing scrolls sideways, a drop ends with one whole score, progress is kept,
// and time away is counted without loss.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BASE, ENGINES, launch } from './helpers.mjs';

const KEY = 'g9k_pond_drop_v2';
const SIZES = [
    { name: 'phone', viewport: { width: 390, height: 844 }, hasTouch: true },
    { name: 'small phone', viewport: { width: 320, height: 568 }, hasTouch: true },
    { name: 'phone on its side', viewport: { width: 844, height: 390 }, hasTouch: true },
    { name: 'play page frame on a phone', viewport: { width: 357, height: 592 }, hasTouch: true },
    { name: 'play page frame on a laptop', viewport: { width: 902, height: 660 }, hasTouch: false },
    { name: 'laptop', viewport: { width: 1440, height: 900 }, hasTouch: false },
];
const READY = { v: 2, task: 7, bio: 5e8, total: 1e9, time: 700, gen: 10, env: 'sun', habitat: 'pond', cysts: 0, drops: 0, best: 0, n: { bacteria: 40, algae: 30, paramecium: 12, cyano: 20, phage: 6, euglena: 8, amoeba: 3 }, seen: { bacteria: 1, algae: 1, paramecium: 1, cyano: 1, phage: 1, euglena: 1, amoeba: 1 } };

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
    await page.goto(BASE + '/g/pond-drop/index.html', { waitUntil: 'load' });
    await page.waitForTimeout(300);
    return { ctx, page, errors, rounds, outside };
}
async function layoutOk(page, label) {
    // A card pops in from 85% of its size: measure when that has really ended, however slow the machine is.
    await page.waitForTimeout(150);
    await page.evaluate(() => Promise.all(document.getAnimations().filter((a) => a.effect && a.effect.getTiming().iterations !== Infinity).map((a) => a.finished.catch(() => {}))));
    const r = await page.evaluate(() => ({
        sideways: document.documentElement.scrollWidth > innerWidth + 1,
        small: [...document.querySelectorAll('button')].filter((b) => { const q = b.getBoundingClientRect(); return q.width > 0 && (q.width < 43.5 || q.height < 43.5); }).map((b) => b.id || b.className || b.textContent),
        cut: [...document.querySelectorAll('.envs b, .envs small, .tabs button, .task .what')].filter((b) => b.offsetWidth && b.scrollWidth > b.clientWidth + 1).map((b) => b.textContent),
    }));
    assert.deepEqual(r, { sideways: false, small: [], cut: [] }, label);
}

for (const engine of ENGINES) {
    for (const size of SIZES) test(`${engine}: Giọt Nước Ao, first steps and a whole drop on the ${size.name}`, async () => {
        const browser = await launch(engine);
        try {
            let g = await open(browser, size);
            await layoutOk(g.page, 'start');
            const box = await g.page.locator('#drop').boundingBox();
            for (let i = 0; i < 14; i++) await g.page.mouse.click(box.x + box.width / 2 + (i % 3) * 12, box.y + box.height * 0.45);
            assert.deepEqual(g.rounds, ['start'], 'one start, at the first touch');
            assert.equal(await g.page.textContent('#taskCount'), '14/15', 'the first task counts taps');
            await g.page.mouse.click(box.x + box.width / 2, box.y + box.height * 0.45);
            await g.page.waitForSelector('.task.done');
            await g.page.waitForFunction(() => /5 đàn vi khuẩn/.test(document.getElementById('taskText').textContent) && !document.querySelector('.task.done'));
            await layoutOk(g.page, 'second task');
            await g.page.click('.t-trait'); await g.page.click('#taskGo');
            await g.page.waitForSelector('.row.lit');
            assert.match(await g.page.textContent('.row.lit .who b'), /Vi khuẩn/, 'go to leads to the kind the task needs');
            assert.match(await g.page.textContent('.row.lit .who small'), /→/, 'before and after');
            await g.page.locator('.buy:visible').first().click();
            await g.page.waitForFunction(() => document.querySelector('.who b i').textContent === '×2');
            await g.page.reload(); await g.page.waitForTimeout(300);
            assert.equal(await g.page.textContent('.who b i'), '×2', 'progress is kept');
            assert.deepEqual(g.errors, []); assert.deepEqual(g.outside, []);
            await g.ctx.close();

            g = await open(browser, size, READY);
            await g.page.waitForSelector('#toast:not([hidden])');
            assert.match(await g.page.textContent('#toast'), /^Sổ quan sát: \d+ đặc điểm\. Mở mốc năm \d{4}$/);
            // The next note waits its turn, then both are gone by themselves.
            await g.page.waitForFunction(() => /viết bài khoa học đầu tiên/.test(document.getElementById('toast').textContent), null, { timeout: 6000 });
            await g.page.waitForSelector('#toast', { state: 'hidden', timeout: 5000 });
            // The lab bench: every tool opens its small card, upgrades on the card and works there.
            await g.page.click('.t-trait'); await layoutOk(g.page, 'bench');
            for (const t of ['drip', 'heat', 'uv', 'spin']) {
                await g.page.click('.tool-' + t); await g.page.click('.toolCard .buy');
                assert.match(await g.page.locator('.toolCard .who i').textContent(), /bậc 1/, t + ' is set up'); await layoutOk(g.page, 'tool ' + t);
            }
            await g.page.click('.control .go'); await g.page.waitForSelector('.layers'); await layoutOk(g.page, 'spun');
            await g.page.click('.tool-heat'); await g.page.locator('.heatLine input').fill('27'); await g.page.waitForSelector('.heatKind.best'); assert.equal(await g.page.textContent('.degrees'), '27 °C'); assert.ok(await g.page.evaluate(() => { const p = document.querySelector('.tools').closest('.page').getBoundingClientRect(), r = document.querySelector('.tools').getBoundingClientRect(); return r.top - p.top > -2 && r.top - p.top < 60; }), 'the tools come to the top'); await g.page.waitForSelector('.trial.got'); assert.match(await g.page.textContent('.trial.got p'), /25–28 °C/); await layoutOk(g.page, 'experiment done');
            await g.page.click('.tool-uv'); await g.page.click('.dose.low'); await g.page.waitForFunction(() => /^Mất \d+ đàn\. Đột biến: /.test(document.querySelector('.toolSaid').textContent));
            await g.page.click('.ask'); await layoutOk(g.page, 'what UV does'); assert.match(await g.page.textContent('.sheet'), /chỉ người lớn được dùng/); await g.page.click('.sheet .cta');
            for (const p of ['×40', '×100', '×400', '']) {
                await g.page.click('#bScope'); assert.equal((await g.page.textContent('#bScope')).trim(), p, 'microscope power');
                await layoutOk(g.page, 'scope ' + p);
                if (p === '×40') await g.page.waitForFunction(() => /^Lần đầu thấy: .+\(.+\), dài /.test(document.getElementById('toast').textContent), null, { timeout: 9000 });
            }
            assert.ok(await g.page.locator('.room').isHidden(), 'the crowd bar lives with the kinds');
            // Breeding: pick two strains, wait a moment, keep a young one.
            await g.page.click('.t-trait'); await g.page.locator('.row:visible .buy', { hasText: 'phòng lai' }).click(); await layoutOk(g.page, 'breeding');
            await g.page.locator('.genLine').nth(0).click(); await g.page.locator('.genLine').nth(1).click();
            assert.match(await g.page.textContent('.odds p'), /1\/2 × 1\/2 = 1\/4/);
            if (size.name === 'phone' || size.name === 'laptop') { // the cross takes 12 seconds: once on each kind of screen
            await g.page.click('.sheet .cta'); await g.page.waitForSelector('.pairScene');
            await g.page.waitForFunction(() => document.querySelectorAll('.genLine').length === 12, null, { timeout: 25000 }); await layoutOk(g.page, 'young');
            await g.page.locator('.genLine').first().click(); await g.page.waitForSelector('.chart');
            }
            for (const t of ['paramecium', 'others']) { await g.page.click('.b-' + t); await layoutOk(g.page, 'breeding: ' + t); }
            await g.page.click('.sheet .round');
            const widths = await g.page.$$eval('.tabs button', (b) => b.filter((x) => x.offsetWidth).map((x) => x.scrollWidth <= x.clientWidth + 1));
            assert.ok(widths.every(Boolean), 'a tab with something new keeps its size');
            for (const t of ['trait', 'life', 'next']) { await g.page.click('.t-' + t); await layoutOk(g.page, t); }
            await g.page.click('#gGo');
            await g.page.waitForSelector('.sheet .big');
            assert.equal(g.rounds.length, 2, g.rounds.join());
            assert.match(g.rounds[1], /^end:\d{2}$/);
            await layoutOk(g.page, 'result');
            await g.page.click('.sheet .cta');
            await g.page.waitForSelector('.sheet.up'); await layoutOk(g.page, 'step up');
            assert.match(await g.page.textContent('.gainLine b'), /^×1 → ×1,\d+$/);
            assert.equal(await g.page.locator('.twoCols > div').count(), 2);
            await g.page.click('.sheet .cta');
            await g.page.waitForSelector('#veil', { state: 'hidden' });
            assert.equal(await g.page.textContent('.who b i'), '×1', 'the new drop starts small');
            await g.page.click('#bPause'); await layoutOk(g.page, 'pause');
            await g.page.click('.sheet .plain'); await layoutOk(g.page, 'notebook');
            assert.match(await g.page.textContent('.sum b'), /^Đã thấy \d+\/40 đặc điểm$/);
            // A paper: vague first, hint for a page about something else, then the first letter in print.
            await g.page.click('.k-papers'); await layoutOk(g.page, 'papers');
            await g.page.locator('.paper', { hasText: 'tảo lục và trùng giày di chuyển' }).locator('.go').click(); await layoutOk(g.page, 'write a paper');
            assert.ok(await g.page.locator('.sheet .cta').isDisabled());
            await g.page.locator('.choice', { hasText: 'bơi bằng hai roi.' }).first().click(); await g.page.locator('.choice', { hasText: 'hàng nghìn lông bơi.' }).first().click();
            await g.page.locator('.choice', { hasText: 'chỉ trôi theo dòng nước' }).click(); await g.page.click('.sheet .cta');
            assert.match(await g.page.textContent('.chipTalk p'), /bộ phận để bơi/); await layoutOk(g.page, 'review');
            await g.page.locator('.choice', { hasText: 'còn trùng giày bơi' }).click(); await g.page.click('.sheet .cta');
            await g.page.waitForSelector('.newsPage'); await layoutOk(g.page, 'news page'); await g.page.waitForSelector('.chipArt > *');
            assert.equal(await g.page.textContent('.newsStamp'), 'Thư gửi Hội');
            await g.page.click('.sheet .cta'); assert.equal(await g.page.locator('.paper .stamp').count(), 1);
            await g.page.click('.k-kinds');
            assert.equal(await g.page.locator('.four').count() + await g.page.locator('.unmet > div').count(), 10);
            assert.ok(await g.page.locator('.unmet .latin').count() > 0, 'real names of those not met yet');
            await g.page.click('.k-history'); await layoutOk(g.page, 'science history');
            assert.equal(await g.page.locator('.sheet .year').count(), 10);
            await g.page.click('.k-odds'); await layoutOk(g.page, 'why 1 in X');
            assert.match(await g.page.textContent('.odds h2'), /là \d+\/\d+\?$/);
            await g.page.click('.sheet .cta');
            assert.deepEqual(g.errors, []);
            await g.ctx.close();
        } finally { await browser.close(); }
    });

    test(`${engine}: Giọt Nước Ao counts time away and tells it once`, async () => {
        const browser = await launch(engine);
        try {
            const g = await open(browser, SIZES[0], { ...READY, at: Date.now() - 3600e3 });
            await g.page.waitForSelector('.sheet .big');
            assert.match(await g.page.textContent('.sheet .sub'), /1 giờ/);
            assert.deepEqual(g.rounds, [], 'reading the card is not a round');
            await g.page.click('.sheet .cta');
            await g.page.reload(); await g.page.waitForTimeout(400);
            assert.equal(await g.page.locator('.sheet').count(), 0);
            assert.deepEqual(g.errors, []);
        } finally { await browser.close(); }
    });
}
