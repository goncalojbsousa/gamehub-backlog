// Chip Phóng Tàu (docs/nghiep-vu/108-chip-phong-tau.md) on phones and a laptop: a finger aims, the button launches, nothing is cut,
// buttons are thumb-sized, one mission is one round with one whole score, the engine burns while held, two players share one device.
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
    await page.waitForTimeout(420); // the page's pop is over
    const r = await page.evaluate(() => {
        const pages = !document.getElementById('veil').hidden, root = pages ? document.getElementById('veil') : document.getElementById('play'), seen = (e) => e.offsetWidth && getComputedStyle(e).visibility !== 'hidden';
        const out = (e) => { const b = e.getBoundingClientRect(); return b.left < -1 || b.right > innerWidth + 1 || (!pages && (b.top < -1 || b.bottom > innerHeight + 1)); };
        const s = OrbitNow.state(), over = [];
        if (!pages && s && s.mode === 'aim') { // the worlds stay clear of the controls
            const deck = document.getElementById('deck').getBoundingClientRect(); for (const q of s.level.bodies) { const p = OrbitCore.pos(q, 0), [x, y] = OrbitNow.screen(p.x, p.y); if ((x > deck.left && x < deck.right && y > deck.top && y < deck.bottom) || x < 0 || x > innerWidth || y < 0 || y > innerHeight) over.push(q.b); }
        }
        return {
            sideways: document.documentElement.scrollWidth > innerWidth + 1 || [...document.querySelectorAll('.sheet')].some((e) => e.scrollWidth > e.clientWidth + 1),
            small: [...root.querySelectorAll('button')].filter((b) => seen(b) && (b.offsetWidth < 44 || b.offsetHeight < 44)).map((b) => b.id || b.className || b.textContent),
            cut: [...root.querySelectorAll('button, .bank, .toast, .page, .stats div')].filter((b) => seen(b) && b.scrollWidth > b.clientWidth + 1).map((b) => b.className + ' ' + b.textContent),
            outside: [...root.querySelectorAll('button, .bank, .toast, .deck, .say')].filter((e) => seen(e) && out(e)).map((e) => e.id || e.className), over,
        };
    });
    assert.deepEqual(r, { sideways: false, small: [], cut: [], outside: [], over: [] }, label);
}
/** Counts time as the game does (game.js, frame(): at most 0.05 s a picture), so a machine that draws slowly has a slow clock too. */
const gameClock = () => { let last = 0; window.__sec = 0; const tick = (ts) => { window.__sec += Math.min(0.05, (ts - last) / 1000 || 0); last = ts; requestAnimationFrame(tick); }; requestAnimationFrame(tick); };
/** Waits for the game to get somewhere within `sec` seconds of its own clock. A game that no longer draws fails after 10 s. */
async function until(page, what, ready, sec, arg) {
    const from = await page.evaluate(() => window.__sec); let at = from, moved = Date.now();
    for (;;) {
        const [now, ok] = [await page.evaluate(() => window.__sec), await page.evaluate(ready, arg)]; if (ok) return;
        if (now !== at) { at = now; moved = Date.now(); }
        assert.ok(now - from <= sec, `${what}: not within ${sec} s of the game's clock`); assert.ok(Date.now() - moved < 10_000, `${what}: the game stopped drawing`);
        await page.waitForTimeout(60);
    }
}
const isMode = (mode) => OrbitNow.state().mode === mode, isShown = (q) => !!document.querySelector(q)?.offsetWidth;
const open = (page, n) => page.evaluate((n) => OrbitNow.open({ type: 'level', n }), n);
/** Sets Chip's own aim (angles of a burn mission are finer than a finger) and presses the button; holds it when the mission burns. */
async function flyIt(page) {
    const sol = await page.evaluate(() => { const l = OrbitNow.state().level; OrbitNow.exact(l.sol[0], l.sol[1]); return l.sol; });
    await page.locator('#bGo').click(); assert.equal(await page.evaluate(() => OrbitNow.state().mode), 'fly'); return sol;
}
for (const engine of ENGINES) for (const size of SIZES) test(`${engine}: launching ships on the ${size.name}`, async () => {
    const browser = await launch(engine);
    try {
        await Promise.all(['vi-VN', 'en-US'].map(async (locale) => {
            const ctx = await browser.newContext({ viewport: size.viewport, hasTouch: size.hasTouch, locale }), page = await ctx.newPage(), errors = [], rounds = [], outside = [];
            page.on('pageerror', (e) => errors.push(e.message)); page.on('request', (r) => { if (!r.url().startsWith(BASE) && !r.url().startsWith('data:')) outside.push(r.url()); });
            await page.exposeFunction('__round', (x) => rounds.push(x));
            await page.addInitScript(gameClock); await page.addInitScript(() => addEventListener('load', () => { const a = G9K.roundStart, b = G9K.roundEnd; G9K.roundStart = function () { __round('start'); return a.apply(this, arguments); }; G9K.roundEnd = function (v) { __round('end:' + v); return b.apply(this, arguments); }; }));
            await page.goto(BASE + '/g/orbit-launch/index.html', { waitUntil: 'load' }); await layoutOk(page, 'home'); assert.deepEqual(rounds, []);
            await page.locator('.cta').click(); await layoutOk(page, 'first mission'); assert.deepEqual(rounds, ['start']); assert.ok(await page.locator('.say').isVisible(), 'Chip shows how to aim');
            // A finger on the map turns the ship towards it; farther is stronger.
            const [near, far] = await page.evaluate(() => [OrbitNow.screen(50, 55), OrbitNow.screen(20, 80)]); await page.mouse.move(...near); await page.mouse.down(); await page.mouse.move(...far, { steps: 4 }); await page.mouse.up();
            const aim = await page.evaluate(() => OrbitNow.state().aim); assert.ok(aim.deg > 95 && aim.deg < 140, `${aim.deg}`); assert.ok(aim.power > 55 && aim.power <= 100, `${aim.power}`);
            await page.locator('#bLeft').click(); await page.locator('#bLess').click(); const next = await page.evaluate(() => OrbitNow.state().aim); assert.equal(next.deg, aim.deg + 0.5); assert.equal(next.power, aim.power - 1);
            // A miss costs nothing but a try: the aim stays, the last trail stays, the round goes on.
            await page.locator('#bGo').click(); await until(page, 'a miss', isMode, 15, 'bonk'); await layoutOk(page, 'a miss'); await until(page, 'aiming again', isMode, 5, 'aim');
            assert.deepEqual(await page.evaluate(() => [OrbitNow.state().aim, OrbitNow.state().old.length, OrbitNow.state().tries]), [next, 1, 1]); assert.deepEqual(rounds, ['start']);
            await flyIt(page); await until(page, 'the result', isShown, 20, '.sheet .stats'); await layoutOk(page, 'result'); assert.equal(rounds.length, 2); assert.match(rounds[1], /^end:\d+$/);
            await page.locator('.sheet .two .plain').nth(1).click(); await layoutOk(page, 'home again'); await page.locator('.tile').nth(3).click(); await layoutOk(page, 'logbook'); assert.equal(await page.locator('[data-note="flight-moon"]').count(), 1);
            for (const i of [1, 2]) { await page.locator('.tab').nth(i).click(); await layoutOk(page, `logbook ${i}`); } await page.locator('.head .round').click(); await page.locator('.tile').nth(0).click(); await layoutOk(page, 'missions'); assert.ok(await page.locator('.grid button').nth(10).isDisabled()); await page.locator('.head .round').click();
            for (const n of [3, 8, 11, 17, 21, 23]) { await open(page, n); await layoutOk(page, `mission ${n + 1}`); }
            assert.equal(rounds.filter((r) => r === 'start').length, rounds.filter((r) => r.startsWith('end')).length + 1, 'a mission left early closes its round');
            // The engine: fuel goes down while the button is held, and stops when it is let go.
            await open(page, 13); await page.evaluate(() => OrbitNow.exact(90, OrbitNow.state().level.max)); await page.locator('#bGo').click(); const used = () => page.evaluate(() => OrbitNow.state().s?.used), before = await used(), at = await page.locator('#bGo').boundingBox(); await page.mouse.move(at.x + 20, at.y + 20); await page.mouse.down(); await until(page, 'the engine burns', (was) => OrbitNow.state().s?.used > was, 3, before); await page.mouse.up(); const after = await used(); assert.ok(after > before, `${before} ${after}`); await page.waitForTimeout(150); assert.equal(await used(), after);
            await page.locator('#bHome').click(); await page.locator('.tile').nth(1).click(); await layoutOk(page, 'flight of the day'); await page.locator('#bHome').click(); await page.locator('.tile').nth(2).click(); await layoutOk(page, 'two players'); await page.locator('.cta').click(); await layoutOk(page, 'duel');
            await page.evaluate(() => { for (const l of OrbitLevels) { OrbitNow.kept().best[l.id] = { used: l.par, stars: 3 }; if (!OrbitNow.kept().pages.includes(l.id)) OrbitNow.kept().pages.push(l.id); } Object.keys(GameNotes.tips).forEach((id) => OrbitNow.coach().learn(id)); OrbitNow.home(); OrbitNow.book(0, OrbitNow.home); }); await layoutOk(page, 'full logbook'); assert.equal(await page.locator('[data-note]').count(), 24); await page.locator('.tab').nth(1).click(); await layoutOk(page, 'every tip'); assert.equal(await page.locator('[data-note]').count(), 9);
            assert.deepEqual(errors, []); assert.deepEqual(outside, []); await ctx.close();
        }));
    } finally { await browser.close(); }
});

test('two players on one device: three launches each, three maps, no score is sent', async () => {
    const browser = await launch(ENGINES[0]);
    try {
        const page = await browser.newPage({ viewport: { width: 390, height: 844 }, locale: 'vi-VN' }), rounds = [], errors = []; page.on('pageerror', (e) => errors.push(e.message)); await page.exposeFunction('__round', (x) => rounds.push(x));
        await page.addInitScript(gameClock); await page.addInitScript(() => addEventListener('load', () => { const a = G9K.roundStart, b = G9K.roundEnd; G9K.roundStart = function () { __round('start'); return a.apply(this, arguments); }; G9K.roundEnd = function (v) { __round('end:' + v); return b.apply(this, arguments); }; }));
        await page.goto(BASE + '/g/orbit-launch/index.html', { waitUntil: 'load' }); await page.locator('.tile').nth(2).click(); await page.locator('.cta').click();
        for (let map = 0; map < 3; map++) {
            for (let i = 0; i < 6; i++) { await until(page, `launch ${i + 1}`, (n) => { const s = OrbitNow.state(); return s && s.duel && s.mode === 'aim' && !s.duel.wait && s.duel.shots[0] + s.duel.shots[1] === n; }, 20, i); if (i === 0) await flyIt(page); else { await page.evaluate(() => { OrbitNow.exact(270, 100); }); await page.locator('#bGo').click(); } }
            await until(page, 'the end of a map', isShown, 20, '.sides'); await page.locator('.cta').click();
        }
        assert.deepEqual(rounds.slice(0, 2), ['start', 'end:undefined']); assert.deepEqual(errors, []);
    } finally { await browser.close(); }
});

test('coming back: the same mission and aim; Chip speaks at the second slip of a kind; starting over can be undone', async () => {
    const browser = await launch(ENGINES[0]);
    try {
        const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, locale: 'vi-VN' }); let page = await ctx.newPage(); const errors = [], url = BASE + '/g/orbit-launch/index.html', start = async () => { page = await ctx.newPage(); await page.addInitScript(gameClock); page.on('pageerror', (e) => errors.push(e.message)); await page.goto(url, { waitUntil: 'load' }); await page.locator('.cta').waitFor(); };
        await start(); await open(page, 0); await flyIt(page); await until(page, 'the result', isShown, 20, '.sheet .stats'); await page.locator('.sheet .cta').click();
        for (let i = 0; i < 2; i++) { await until(page, 'aiming again', isMode, 9, 'aim'); await page.evaluate(() => OrbitNow.exact(270, 80)); await page.locator('#bGo').click(); await until(page, 'a miss', isMode, 15, 'bonk'); }
        await page.locator('.g9kh').waitFor(); await layoutOk(page, 'Chip helps'); await page.locator('.g9kh-say').click(); assert.equal(await page.locator('.page[data-note]').count(), 1, 'the note is in the logbook'); await layoutOk(page, 'the note'); await page.locator('.head .round').click(); assert.equal(await page.evaluate(() => OrbitNow.state().ref.n), 1, 'back in the mission');
        await page.waitForTimeout(1300); await page.close(); await start(); assert.match(await page.textContent('.cta'), /2\. /); await page.locator('.cta').click(); assert.deepEqual(await page.evaluate(() => [OrbitNow.state().ref.n, OrbitNow.state().aim]), [1, { deg: 270, power: 80 }]);
        await page.locator('#bHome').click(); await page.locator('.tile').nth(0).click(); await page.locator('.b-restart').click(); await layoutOk(page, 'start over?'); await page.locator('.x-restart').click(); assert.deepEqual(await page.evaluate(() => [Object.keys(OrbitNow.kept().best).length, OrbitNow.kept().pages]), [0, ['moon']]);
        await page.locator('.tile').nth(0).click(); await page.locator('.b-restore').click(); await page.waitForFunction(() => OrbitNow.kept().best.moon, null, { timeout: 5000 }); assert.deepEqual(errors, []);
    } finally { await browser.close(); }
});
