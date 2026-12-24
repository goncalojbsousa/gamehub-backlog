// Đoàn Tàu Thời Gian (docs/nghiep-vu/110-doan-tau-thoi-gian.md) on phones and a laptop: a wagon goes in by dragging and by tapping, nothing is cut,
// buttons are thumb-sized, one trip is one round with one whole score, the trip of the day counts once.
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
    await page.waitForTimeout(480); // the pop and the plates are over
    const r = await page.evaluate(() => {
        const open = !document.getElementById('veil').hidden, home = !document.getElementById('home').hidden, root = open ? document.getElementById('veil') : document.getElementById('field'), out = (e) => { const b = e.getBoundingClientRect(); return b.left < -2 || b.right > innerWidth + 2 || b.top < -2 || b.bottom > innerHeight + 2; };
        return {
            sideways: document.documentElement.scrollWidth > innerWidth + 1 || [...document.querySelectorAll('.sheet, .home')].some((s) => s.scrollWidth > s.clientWidth + 1),
            small: [...root.querySelectorAll('button')].filter((b) => b.offsetWidth && (b.offsetWidth < 44 || b.offsetHeight < 44)).map((b) => b.id || b.className),
            cut: [...root.querySelectorAll('button, .fact, .side, .headline')].filter((b) => b.offsetWidth && b.scrollWidth > b.clientWidth + 2).map((b) => b.className + ' ' + b.textContent),
            names: [...root.querySelectorAll('.car .name')].filter((n) => n.offsetWidth && n.firstChild.offsetHeight > n.offsetHeight + 5).map((n) => n.textContent),
            tiny: [...root.querySelectorAll('.clue, .fact p, .car .name span, small, .sub, .entry p')].filter((e) => e.offsetWidth && parseFloat(getComputedStyle(e).fontSize) < 13.4).map((e) => e.className + e.textContent),
            outside: open || home ? [] : [...root.querySelectorAll('.car, .gap span, .fact, .side, .go-on, .top > *')].filter((e) => e.offsetWidth && out(e)).map((e) => e.className + ' ' + e.textContent),
        };
    });
    assert.deepEqual(r, { sideways: false, small: [], cut: [], names: [], tiny: [], outside: [] }, label);
}
const place = (page, right) => page.evaluate((right) => { const g = TrainNow.state(), ok = TrainCore.placesOf(g.train, g.cur); return right ? ok[0] : [...Array(g.train.length + 1).keys()].find((k) => !ok.includes(k)); }, right);
async function tap(page, right = true) { await page.waitForSelector('.gap'); await page.locator('.gap').nth(await place(page, right)).click(); await page.waitForSelector('#bNext', { timeout: 6000 }); }
const next = (page) => page.locator('#bNext').click();
/** The wagon is picked up on the platform and let go over the place. */
async function pull(page) {
    await page.waitForSelector('.gap'); const i = await place(page, true), a = await page.locator('#fresh').boundingBox(), b = await page.locator('.gap').nth(i).boundingBox(), size = await page.evaluate(() => TrainNow.state().train.length);
    await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2); await page.mouse.down(); await page.mouse.move(b.x + 60, b.y + 90, { steps: 4 }); await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 5 });
    assert.equal(await page.locator('.gap.near').count(), 1, 'the place shows where the wagon will go'); await page.mouse.up(); await page.waitForSelector('#bNext'); assert.equal(await page.evaluate(() => TrainNow.state().train.length), size + 1);
}

// Every size and language checks the layout; the rules of rounds are the same everywhere, so one phone and one laptop ride every kind of trip.
// Reduced motion keeps the waits short; the phone in Vietnamese runs with the full movement.
for (const engine of ENGINES) for (const size of SIZES) test(`${engine}: a ride through time on the ${size.name}`, async () => {
    const browser = await launch(engine);
    try {
        await Promise.all(['vi-VN', 'en-US'].map(async (locale) => {
            const all = ['phone', 'laptop'].includes(size.name) && locale === 'vi-VN', ctx = await browser.newContext({ viewport: size.viewport, hasTouch: size.hasTouch, locale, reducedMotion: all && size.name === 'phone' ? 'no-preference' : 'reduce' }), page = await ctx.newPage(), errors = [], rounds = [], outside = [];
            page.on('pageerror', (e) => errors.push(e.message)); page.on('request', (r) => { if (!r.url().startsWith(BASE)) outside.push(r.url()); });
            await page.exposeFunction('__round', (x) => rounds.push(x));
            await page.addInitScript(() => addEventListener('load', () => { const a = G9K.roundStart, b = G9K.roundEnd; G9K.roundStart = function () { __round('start'); return a.apply(this, arguments); }; G9K.roundEnd = function (v) { __round('end:' + v); return b.apply(this, arguments); }; }));
            await page.goto(BASE + '/g/time-train/index.html', { waitUntil: 'load' }); await page.waitForTimeout(1700); await layoutOk(page, 'home'); assert.deepEqual(rounds, []);
            await page.locator('.cta').click(); await page.waitForSelector('.gap'); await layoutOk(page, 'first wagon'); assert.deepEqual(rounds, ['start']);
            await pull(page); await layoutOk(page, 'told'); await next(page); for (let i = 0; i < 3; i++) { await tap(page); await next(page); }
            await page.waitForSelector('.sheet.end'); await layoutOk(page, 'result'); assert.deepEqual(rounds, ['start', 'end:520']);
            await page.locator('.two .plain').last().click(); await page.locator('.route').nth(2).click(); await layoutOk(page, 'stations'); assert.equal(await page.locator('.station:not(:disabled)').count(), 2); await page.locator('.head .round').click();
            await page.evaluate(() => TrainNow.play({ mode: 'level', route: 'vn', n: 5 })); for (let i = 0; i < 6; i++) { await tap(page); await next(page); } await page.waitForSelector('.gap'); await layoutOk(page, 'a full train'); await tap(page, false); await layoutOk(page, 'a slip is explained');
            assert.ok(await page.evaluate(() => TrainNow.state().train.every((id, i, all) => !i || TrainFacts.FACTS[all[i - 1]].y <= TrainFacts.FACTS[id].y)), 'the wagon has rolled to where it belongs');
            await page.locator('#bHome').click(); assert.equal(rounds.at(-1), 'end:undefined', 'leaving early sends no score');
            const day = () => page.locator('.m-day').click(), ride = async () => { for (let i = 0; i < 7; i++) { await tap(page); await next(page); } await page.waitForSelector('.sheet.end'); };
            await day(); await ride(); await layoutOk(page, 'trip of the day'); assert.equal(rounds.at(-1), 'end:1100'); if (all) { await page.locator('.two .plain').first().click(); await ride(); assert.equal(rounds.at(-1), 'end:undefined', 'the same day a second time is only for fun'); } await page.locator('.two .plain').last().click();
            await page.evaluate(() => TrainNow.play({ mode: 'long' }, 5)); for (let i = 0; i < 6; i++) { await tap(page); await next(page); } await page.waitForSelector('.gap', { timeout: 6000 }); assert.equal(await page.evaluate(() => TrainNow.state().leg), 2); await page.locator('#bHint').click(); assert.ok(await page.locator('.gap.off').count() > 0); await layoutOk(page, 'second leg');
            await page.locator('#bHome').click(); const before = rounds.length; await page.evaluate(() => TrainNow.play({ mode: 'two' }, 9)); await page.waitForSelector('.gap'); await layoutOk(page, 'two players'); await tap(page); await next(page); await page.waitForSelector('.turn.t1');
            // the longest clue in this language, with the name of the player on it
            await page.evaluate(() => { TrainNow.play({ mode: 'two' }, 9); const at = T(0, 1), g = TrainNow.state(); g.cur = TrainFacts.IDS.filter((id) => !g.train.includes(id)).reduce((a, b) => TrainFacts.FACTS[b].clue[at].length > TrainFacts.FACTS[a].clue[at].length ? b : a); }); await page.waitForSelector('.gap'); await layoutOk(page, 'the longest clue'); await tap(page); await next(page); await page.waitForSelector('.turn.t1');
            await page.keyboard.press('ArrowRight'); assert.equal(await page.evaluate(() => document.activeElement.className), 'gap near', 'arrows walk along the train'); await page.keyboard.press('Escape'); assert.equal(rounds.length, before, 'two on one device: nothing is reported, no XP'); await page.locator('.m-book').click(); await layoutOk(page, 'notebook'); assert.ok(await page.locator('.entry[data-note]').count() >= 5);
            assert.equal(rounds.filter((r) => r === 'start').length, rounds.length / 2); assert.deepEqual(errors, []); assert.deepEqual(outside, []); await ctx.close();
        }));
    } finally { await browser.close(); }
});

for (const engine of ENGINES) for (const size of [SIZES[0], SIZES[1], SIZES[3], SIZES[5]]) test(`${engine}: the trip comes back where it was, Chip helps after slips, starting over can be undone, with the save on the ${size.name}`, async () => {
    const browser = await launch(engine);
    try {
        const ctx = await browser.newContext({ viewport: size.viewport, hasTouch: size.hasTouch, locale: 'vi-VN', reducedMotion: 'reduce' }), page = await ctx.newPage(), errors = [], rounds = [], learned = [];
        page.setDefaultTimeout(15_000); page.on('pageerror', (e) => errors.push(e.message)); await page.exposeFunction('__round', (x) => rounds.push(x)); await page.exposeFunction('__learn', (x) => learned.push(x));
        // The save of before this version, once; the game's calls are heard from its very first line.
        await page.addInitScript(() => {
            if (!localStorage.getItem('g9k_time_train_v1')) localStorage.setItem('g9k_time_train_v1', JSON.stringify({ v: 1, stars: { sci: [3, 2] }, long: 3480, plays: 9, met: ['paper', 'dna'] }));
            let k; Object.defineProperty(window, 'G9K', { configurable: true, get: () => k, set: (v) => { const a = v.roundStart, b = v.roundEnd, c = v.learn; v.roundStart = function () { __round('start'); return a.apply(this, arguments); }; v.roundEnd = function (n) { __round('end:' + n); return b.apply(this, arguments); }; v.learn = function (id) { __learn(id); return c.apply(this, arguments); }; k = v; } });
        });
        const open = async () => { await page.goto(BASE + '/g/time-train/index.html', { waitUntil: 'load' }); await page.waitForFunction(() => window.TrainNow); rounds.length = 0; }, look = () => page.evaluate(() => { const g = TrainNow.state(); return g && [g.ref, g.train, g.cur, g.marks, g.score, g.lives, g.leg, g.hinted]; });
        await open(); assert.deepEqual(await page.evaluate(() => [TrainNow.kept().long, TrainNow.kept().stars.sci[1], TrainNow.state()]), [3480, 2, null], 'the old save came along');
        // Half way, first with the answer on the screen, then with a wagon waiting and a hint asked for.
        await page.evaluate(() => TrainNow.play({ mode: 'long' }, 12)); for (let i = 0; i < 6; i++) { await tap(page); await next(page); } await tap(page, false); let was = await look(); assert.equal(was[6], 2);
        await open(); assert.deepEqual(await look(), was, 'the same answer is on the screen'); await page.waitForSelector('#bNext'); assert.deepEqual(rounds, [], 'opening the page is not a round'); await layoutOk(page, 'answer, opened again');
        await next(page); assert.deepEqual(rounds, ['start']); await page.waitForSelector('.gap'); await page.locator('#bHint').click(); was = await look(); const off = await page.locator('.gap.off').count(); assert.ok(off > 0);
        await open(); assert.deepEqual(await look(), was, 'the hint is still there and still paid for'); assert.equal(await page.locator('.gap.off').count(), off); assert.ok(await page.locator('#bHint').isDisabled()); await layoutOk(page, 'wagon waiting, opened again');
        // Two on one device do not touch the trip of the player whose save this is.
        await page.locator('#bHome').click(); await page.locator('.m-two').click(); await tap(page); await page.locator('#bHome').click(); assert.deepEqual(rounds, [], 'only looked at, then two players: nothing to report');
        assert.match(await page.locator('.cta').innerText(), /Chạy tiếp[\s\S]*toa 8/); await layoutOk(page, 'home, half way'); await page.locator('.cta').click(); assert.deepEqual(await look(), was);
        // Chip speaks after slips of one kind, beside the platform, and the tip is in the notebook.
        await tap(page); assert.deepEqual(rounds, ['start']); await page.locator('#bHome').click(); learned.length = 0;
        await page.evaluate(() => TrainNow.play({ mode: 'level', route: 'vn', n: 5 })); let slips = 0; while (!(await page.locator('.g9kh').count())) { assert.ok(++slips <= 3, 'three slips in a row at the latest'); await tap(page, false); await page.waitForTimeout(60); if (!(await page.locator('.g9kh').count())) await next(page); }
        assert.ok(slips >= 2, 'the first slip is answered by the game alone'); await layoutOk(page, 'Chip speaks');
        const over = await page.evaluate(() => { const a = document.querySelector('.g9kh').getBoundingClientRect(); return ['dock', 'top'].filter((id) => { const b = document.getElementById(id).getBoundingClientRect(); return a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1; }).concat(a.left < 0 || a.right > innerWidth ? ['outside'] : []); }); assert.deepEqual(over, []);
        await page.locator('.g9kh-say').click(); const tip = await page.locator('.entry[data-note]').first().getAttribute('data-note'); assert.ok(learned.includes(tip)); await layoutOk(page, 'Chip’s tips'); await page.locator('.head .round').click(); await next(page); assert.equal(await page.locator('.g9kh').count(), 0);
        // Start over: asked first, the record stays, and the way back is there.
        await page.locator('#bHome').click(); await page.locator('#bOptions').click(); await layoutOk(page, 'options'); assert.equal(await page.locator('.b-restore').count(), 0); await page.locator('.b-restart').click(); await layoutOk(page, 'start over?'); await page.locator('.x-restart').click();
        assert.deepEqual(await page.evaluate(() => [TrainCore.starsOf(TrainNow.kept()), TrainNow.kept().long, TrainNow.kept().now]), [0, 3480, null]); assert.match(await page.locator('.cta').innerText(), /Khởi hành/);
        await page.locator('#bOptions').click(); await layoutOk(page, 'options with a copy aside'); await page.locator('.b-restore').click(); await page.waitForFunction(() => TrainCore.starsOf(TrainNow.kept()) === 5); assert.match(await page.locator('.cta').innerText(), /Chạy tiếp/);
        // Over is over: a finished trip does not open again, and its score went once.
        await page.evaluate(() => TrainNow.play({ mode: 'level', route: 'sci', n: 0 })); rounds.length = 0; for (let i = 0; i < 4; i++) { await tap(page); if (i === 3) await open(); await next(page); } await page.waitForSelector('.sheet.end'); assert.deepEqual(rounds, ['start', 'end:520'], 'left on the last answer: the score still goes, once');
        await open(); assert.equal(await page.evaluate(() => TrainNow.state()), null); assert.deepEqual(errors, []); await ctx.close();
    } finally { await browser.close(); }
});

// The letters change the height of the first screen: whenever they come, the wagons there have the size the landscape asks for.
for (const engine of ENGINES) test(`${engine}: the first screen fits again when its letters arrive late`, async () => {
    const browser = await launch(engine);
    try {
        const ctx = await browser.newContext({ viewport: SIZES[1].viewport, hasTouch: true, locale: 'vi-VN', reducedMotion: 'reduce' }), page = await ctx.newPage(); let free; const gate = new Promise((ok) => { free = ok; });
        await page.route('**/*.woff2', async (r) => { await gate; await r.continue(); }); await page.goto(BASE + '/g/time-train/index.html', { waitUntil: 'domcontentloaded' }); await page.waitForSelector('.run .car');
        free(); await page.evaluate(async () => { await Promise.all([...document.fonts].map((f) => f.load())); }); await page.waitForTimeout(400); await layoutOk(page, 'home, letters late');
        const r = await page.evaluate(() => { const was = document.querySelector('.run .car').offsetWidth; dispatchEvent(new Event('resize')); return [was, document.querySelector('.run .car').offsetWidth]; }); assert.equal(r[0], r[1]);
        await ctx.close();
    } finally { await browser.close(); }
});
