// Chip Hoà Nhạc (docs/nghiep-vu/107-chip-hoa-nhac.md) on phones and a laptop: a tap on time counts, a long note is held, silence works,
// nothing is cut off, buttons are thumb-sized, one round is one start and one end, listening and two players send no points.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BASE, ENGINES, launch } from './helpers.mjs';

const SIZES = [
    { name: 'phone', viewport: { width: 390, height: 844 }, hasTouch: true }, { name: 'small phone', viewport: { width: 320, height: 568 }, hasTouch: true },
    { name: 'phone on its side', viewport: { width: 844, height: 390 }, hasTouch: true }, { name: 'play page frame on a phone', viewport: { width: 357, height: 592 }, hasTouch: true },
    { name: 'play page frame on a laptop', viewport: { width: 902, height: 660 }, hasTouch: false }, { name: 'laptop', viewport: { width: 1440, height: 900 }, hasTouch: false },
];
async function layoutOk(page, label) {
    await page.waitForTimeout(420);
    const r = await page.evaluate(() => {
        const veil = document.getElementById('veil'), root = veil.hidden ? document.getElementById('field') : veil, seen = (e) => e.offsetWidth > 0, name = (e) => `${e.id || e.className} ${e.textContent.slice(0, 24)}`;
        return {
            sideways: document.documentElement.scrollWidth > innerWidth + 1 || [...document.querySelectorAll('.sheet, .hall')].some((s) => s.scrollWidth > s.clientWidth + 1),
            small: [...root.querySelectorAll('button')].filter((b) => seen(b) && (b.offsetWidth < 44 || b.offsetHeight < 44)).map((b) => `${name(b)} ${b.offsetWidth}x${b.offsetHeight}`),
            cut: [...root.querySelectorAll('button:not(.song), .bank, .cue, .entry, .box, .nums div')].filter((b) => seen(b) && b.scrollWidth > b.clientWidth + 1).map(name),
            outside: [...root.querySelectorAll('button, .bank, .cue, .sheet')].filter(seen).filter((e) => { const b = e.getBoundingClientRect(); return b.left < -1 || b.right > innerWidth + 1 || (veil.hidden && (b.top < -1 || b.bottom > innerHeight + 1)); }).map(name),
            tiny: [...root.querySelectorAll('button, p, small, span, b, h1')].filter((e) => seen(e) && e.textContent.trim() && parseFloat(getComputedStyle(e).fontSize) < 14).map(name),
        };
    });
    assert.deepEqual(r, { sideways: false, small: [], cut: [], outside: [], tiny: [] }, label);
}
async function open(browser, size, locale, init) {
    const ctx = await browser.newContext({ viewport: size.viewport, hasTouch: size.hasTouch, locale }), page = await ctx.newPage(), log = { errors: [], rounds: [], outside: [] };
    page.on('pageerror', (e) => log.errors.push(e.message)); page.on('request', (r) => { if (!r.url().startsWith(BASE)) log.outside.push(r.url()); }); await page.exposeFunction('__round', (x) => log.rounds.push(x)); if (init) await page.addInitScript(init);
    await page.addInitScript(() => addEventListener('load', () => { const a = G9K.roundStart, b = G9K.roundEnd; G9K.roundStart = function () { __round('start'); return a.apply(this, arguments); }; G9K.roundEnd = function (v) { __round('end:' + v); return b.apply(this, arguments); }; }));
    await page.goto(`${BASE}/g/music-hall/index.html`, { waitUntil: 'load' }); await page.waitForFunction(() => window.HallNow); return { ctx, page, log };
}
/** Presses the strings of the notes at their time, with real pointer or key events, for `sec` seconds. */
const player = (page, sec, keys) => page.evaluate(({ sec, keys }) => new Promise((done) => {
    const view = document.getElementById('view'), hit = {}, down = {}, codes = { 2: ['KeyF', 'KeyJ'], 3: ['KeyF', 'KeyJ', 'KeyK'], 4: ['KeyD', 'KeyF', 'KeyJ', 'KeyK'] }, end = performance.now() + sec * 1000;
    const act = (n, down, lanes) => { if (keys) dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code: codes[lanes][n.lane], bubbles: true })); else view.dispatchEvent(new PointerEvent(down ? 'pointerdown' : 'pointerup', { pointerId: 50 + n.i, clientX: HallNow.laneX(n.lane), clientY: HallNow.geo().hit, bubbles: true, cancelable: true })); };
    (function look() { const g = HallNow.state(); if (!g || performance.now() > end) return done(); if (g.phase === 'run') for (const n of g.ch.notes) if (!hit[n.i] && HallNow.heard() >= n.t - 0.01) {
        // A key comes up before it can go down again, on a slow machine too. Fingers may overlap: the next one lands before the last one leaves.
        hit[n.i] = 1; if (keys && down[n.lane]) down[n.lane](); act(n, true, g.ch.lanes); let up = false; const lift = down[n.lane] = () => { if (!up) { up = true; act(n, false, g.ch.lanes); } }; setTimeout(lift, n.hold ? n.d * 1000 + 60 : 50);
    } requestAnimationFrame(look); })();
}), { sec, keys });

for (const engine of ENGINES) for (const size of SIZES) test(`${engine}: a concert on the ${size.name}`, async () => {
    const browser = await launch(engine);
    try {
        await Promise.all(['vi-VN', 'en-US'].map(async (locale, k) => {
            const { ctx, page, log } = await open(browser, size, locale); await layoutOk(page, 'home'); assert.deepEqual(log.rounds, []); assert.equal(await page.locator('.song').count(), 7);
            await page.locator('.foot .plain').nth(2).click(); await layoutOk(page, 'home, two players'); await page.locator('.foot .plain').nth(2).click(); await page.locator('.seg button').nth(1).click();
            await page.locator('.song').nth(2).click(); await layoutOk(page, 'the song is announced'); assert.deepEqual(log.rounds, ['start']); await page.waitForFunction(() => HallNow.state().phase === 'run'); await player(page, 8.5, k === 1); await layoutOk(page, 'playing');
            const at = await page.evaluate(() => { const r = HallNow.state().r; return { hits: r.full + r.near, miss: r.miss, short: r.short }; }); assert.ok(at.hits >= 4, `${JSON.stringify(at)}`); assert.ok(at.miss <= 1 && at.short === 0, JSON.stringify(at));
            await page.locator('#bPause').click(); await layoutOk(page, 'paused'); const stopped = await page.evaluate(() => HallNow.state().stop); await page.waitForTimeout(500); assert.equal(await page.evaluate(() => HallNow.state().stop), stopped, 'the song waits'); await page.locator('.sheet .cta').click(); await page.waitForFunction((t) => HallNow.heard() > t + 0.3, stopped);
            await page.evaluate(() => HallNow.finish()); await layoutOk(page, 'result'); const kept = await page.evaluate(() => HallNow.kept()); assert.deepEqual(log.rounds, ['start', `end:${kept.best.flute1}`]); assert.ok(kept.best.flute1 > 0); assert.deepEqual(kept.met.slice(0, 2), ['bamboo-flute', 'song-flute']);
            assert.deepEqual(Object.keys(await page.evaluate(() => localStorage)).filter((x) => !/^(best_|plays_|g9kc)/.test(x)), ['g9k_music_hall_v1'], 'one object is kept');
            await page.locator('.row .plain').nth(1).click(); await layoutOk(page, 'notebook'); assert.equal(await page.locator('.entry').count(), 7); assert.equal(await page.locator('.entry.shut').count(), 6); await page.locator('.tabs button').nth(1).click(); await layoutOk(page, 'songs'); await page.locator('.tabs button').nth(2).click(); await layoutOk(page, 'tips'); await page.locator('.head .round').click();
            await page.locator('.foot .plain').nth(1).click(); await page.locator('.song').nth(6).click(); await page.waitForFunction(() => HallNow.state().phase === 'run' && HallNow.heard() > 0.4); await layoutOk(page, 'the band shows how'); assert.ok(await page.evaluate(() => HallNow.state().r.full) > 0); await page.evaluate(() => HallNow.finish()); await layoutOk(page, 'after listening'); assert.equal(log.rounds.length, 2, 'listening is not a round');
            await page.evaluate(() => HallNow.begin(3, 'duo')); await page.waitForFunction(() => HallNow.state().phase === 'run'); await page.evaluate(() => HallNow.finish()); await layoutOk(page, 'two players, done'); assert.deepEqual(log.rounds.slice(2), ['start', 'end:undefined']);
            await page.evaluate(() => { HallNow.begin(1, 'play'); }); await page.waitForFunction(() => HallNow.state().phase === 'run'); await page.locator('#bPause').click(); await page.locator('.sheet .plain').nth(2).click(); assert.deepEqual(log.rounds.slice(4), ['start', 'end:undefined'], 'leaving early sends no points');
            await page.evaluate(() => HallNow.sound()); await layoutOk(page, 'sound'); assert.deepEqual([log.errors, log.outside], [[], []]); await ctx.close();
        }));
    } finally { await browser.close(); }
});

for (const engine of ENGINES) test(`${engine}: without sound every point can be reached, and Easy takes a tap anywhere`, async () => {
    const browser = await launch(engine);
    try {
        const { ctx, page, log } = await open(browser, SIZES[0], 'vi-VN', () => { document.cookie = 'g9k_sound=0;path=/g/'; localStorage.setItem('g9k_music_hall_v1', JSON.stringify({ v: 1, level: 0, lag: 0.3 })); });
        await page.evaluate(() => HallNow.begin(0, 'play')); await page.waitForFunction(() => HallNow.state().phase === 'run'); assert.equal(await page.evaluate(() => HallNow.state().lag), 0, 'nothing to make up for without sound');
        const hits = await page.evaluate(() => new Promise((done) => { const hit = {}, view = document.getElementById('view'); (function look() { const g = HallNow.state(); if (HallNow.heard() > 5) return done([g.r.full, g.r.near, g.r.miss]); for (const n of g.ch.notes) if (!hit[n.i] && HallNow.heard() >= n.t) { hit[n.i] = 1; view.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 9, clientX: 12, clientY: 500, bubbles: true })); } requestAnimationFrame(look); })(); }));
        assert.ok(hits[0] >= 5 && hits[1] === 0 && hits[2] === 0, hits.join()); await page.evaluate(() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }); assert.equal(await page.evaluate(() => HallNow.state().phase), 'wait', 'another tab pauses the song'); assert.deepEqual([log.errors, log.outside], [[], []]); await ctx.close();
    } finally { await browser.close(); }
});

for (const engine of ENGINES) test(`${engine}: after a song with the same slip again and again Chip says one thing, and the next visit goes on from there`, async () => {
    const browser = await launch(engine);
    try {
        const { ctx, page, log } = await open(browser, SIZES[3], 'vi-VN', () => { if (!localStorage.getItem('g9k_music_hall_v1')) localStorage.setItem('g9k_music_hall_v1', JSON.stringify({ v: 1, level: 1, lag: 0.05, best: { drum1: 640 }, stars: { drum1: 2 } })); });
        /** Ends a song in which every tap was on the string beside. */
        const slips = async () => { await page.evaluate(() => { HallNow.begin(3, 'play'); }); await page.waitForFunction(() => HallNow.state().phase === 'run'); assert.equal(await page.locator('.g9kh').count(), 0, 'never while playing'); await page.evaluate(() => { const g = HallNow.state(); g.r.full = 40; g.r.sum = 40; g.r.wrong = 60; HallNow.finish(); }); };
        await slips(); await layoutOk(page, 'result with a hint'); assert.equal(await page.locator('.sheet .g9kh').count(), 1); await page.locator('.g9kh-say').click(); await layoutOk(page, 'the tip in the notebook'); assert.equal(await page.locator('[data-note=high-low]').count(), 1); await page.locator('.head .round').click();
        const { g9k: label, ...kept } = await page.evaluate(() => JSON.parse(localStorage.getItem('g9k_music_hall_v1'))); assert.deepEqual(label, { level: 3, score: 3, done: false }, 'what the notebook page may show; the game never gets it back'); assert.equal('lag' in kept, false, 'the delay of one device is not part of the save'); assert.equal(kept.best.drum1, 640); assert.ok(kept.best.zither1 > 0);
        await page.reload(); await page.waitForFunction(() => window.HallNow); assert.deepEqual(await page.evaluate(() => HallNow.kept()), kept); assert.match(await page.locator('.hall .cta').textContent(), /T’rưng/, 'the next song not played yet');
        assert.deepEqual([log.errors, log.outside], [[], []]); await ctx.close();
    } finally { await browser.close(); }
});

for (const engine of ENGINES) test(`${engine}: a machine that stalls does not cut long notes short, and only the finger that holds a note lets it go`, async () => {
    const browser = await launch(engine);
    try {
        const { ctx, page, log } = await open(browser, SIZES[4], 'vi-VN'), stall = () => page.evaluate(() => setInterval(() => { const end = performance.now() + 130; while (performance.now() < end); }, 175));
        for (const keys of [false, true]) { await page.evaluate(() => HallNow.begin(2, 'play')); await page.waitForFunction(() => HallNow.state().phase === 'run'); const timer = await stall(); await player(page, 13, keys); await page.evaluate((t) => clearInterval(t), timer); const r = await page.evaluate(() => { const g = HallNow.state(); return { short: g.r.short, miss: g.r.miss, enough: g.r.full + g.r.near >= 8 }; }); assert.deepEqual(r, { short: 0, miss: 0, enough: true }, keys ? 'keys' : 'fingers'); }
        assert.deepEqual([log.errors, log.outside], [[], []]); await ctx.close();
    } finally { await browser.close(); }
});
