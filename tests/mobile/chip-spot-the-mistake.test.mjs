// Chip soi chỗ sai (docs/nghiep-vu/121-chip-soi-cho-sai.md) on phones and a laptop, in 3D and in the 2D drawing for machines without WebGL:
// a whole round by real taps, turning with one finger, one round is one whole score, nothing is cut, and nothing leaves this site.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BASE, ENGINES, launch } from './helpers.mjs';
import { gameClock, until } from './lib/game-clock.mjs';

const GAME = BASE + '/g/chip-spot-the-mistake/index.html';
const SIZES = [
    { name: 'phone', viewport: { width: 390, height: 844 }, hasTouch: true, locales: ['vi-VN', 'ar-EG'] },
    { name: 'small phone, 2D', viewport: { width: 320, height: 568 }, hasTouch: true, locales: ['ru-RU', 'fr-FR'], flat: true },
    { name: 'phone on its side, 2D', viewport: { width: 844, height: 390 }, hasTouch: true, locales: ['hi-IN', 'ja-JP'], flat: true },
    { name: 'laptop', viewport: { width: 1440, height: 900 }, hasTouch: false, locales: ['vi-VN'] },
    { name: 'laptop, 2D', viewport: { width: 1440, height: 900 }, hasTouch: false, locales: ['en-US'], flat: true },
];
const still = (page) => until(page, 'the model rests', () => SpotNow.view.steady(), 8);
async function layoutOk(page, label) {
    await page.waitForTimeout(420); // the pages pop in
    const r = await page.evaluate(() => {
        const veil = document.getElementById('veil'), root = veil.hidden ? document.getElementById('field') : veil, seen = (e) => e.offsetWidth && e.offsetHeight && getComputedStyle(e).visibility !== 'hidden', out = (e) => { const b = e.getBoundingClientRect(); return b.left < -1 || b.right > innerWidth + 1 || b.top < -1 || b.bottom > innerHeight + 1; };
        return {
            sideways: document.documentElement.scrollWidth > innerWidth + 1 || [...document.querySelectorAll('.sheet, .card')].some((s) => s.scrollWidth > s.clientWidth + 1),
            small: [...root.querySelectorAll('button, a')].filter((b) => seen(b) && (b.offsetWidth < 44 || b.offsetHeight < 44)).map((b) => b.id || b.className || b.textContent),
            cut: [...root.querySelectorAll('.cta, .plain, .left, .card h2, .card p, .sheet h1, .kind b')].filter((b) => seen(b) && b.scrollWidth > b.clientWidth + 1).map((b) => b.textContent),
            tiny: [...root.querySelectorAll('p, span, b, i, small, button, a')].filter((e) => seen(e) && e.textContent.trim() && !e.children.length && parseFloat(getComputedStyle(e).fontSize) < 14).map((e) => e.textContent),
            outside: [...root.querySelectorAll('.card, .sheet, .foot .row, .bank, .round')].filter((e) => seen(e) && !e.closest('.sheet .round') && out(e)).map((e) => e.id || e.className),
        };
    });
    assert.deepEqual(r, { sideways: false, small: [], cut: [], tiny: [], outside: [] }, label);
}
/** Turns the model by dragging until the mistake can be seen, then a point on it. */
async function find(page, size) {
    const y = size.viewport.height * 0.45, x = size.viewport.width * 0.5;
    for (let i = 0; i < 12; i++) {
        await still(page); const at = await page.evaluate(() => { for (const w of SpotCore.left(SpotNow.state())) { const p = SpotNow.view.spot(w); if (p && document.elementFromPoint(p.x, p.y)?.closest('#scene')) return p; } return null; }); if (at) return at;
        await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x + 40, y, { steps: 3 }); await page.mouse.move(x + 90, y + (i === 6 ? -90 : 0), { steps: 3 }); await page.mouse.up();
    }
    return assert.fail('no way to see the mistake: ' + await page.evaluate(() => JSON.stringify(SpotCore.now(SpotNow.state()))));
}
const press = (page, size, at) => (size.hasTouch ? page.touchscreen.tap(at.x, at.y) : page.mouse.click(at.x, at.y));

for (const engine of ENGINES) for (const size of SIZES) test(`${engine}: a round of Chip soi chỗ sai on the ${size.name}`, async () => {
    const browser = await launch(engine);
    try {
        await Promise.all(size.locales.map(async (locale, turn) => {
            const ctx = await browser.newContext({ viewport: size.viewport, hasTouch: size.hasTouch, locale }), page = await ctx.newPage(), errors = [], rounds = [], outside = [], say = (t) => `${locale}: ${t}`;
            page.on('pageerror', (e) => errors.push(e.message)); page.on('request', (r) => { if (!/^(data|blob):/.test(r.url()) && !r.url().startsWith(BASE)) outside.push(r.url()); });
            await page.exposeFunction('__round', (x) => rounds.push(x)); await page.addInitScript(gameClock);
            await page.addInitScript(() => { let kit; Object.defineProperty(window, 'G9K', { configurable: true, get: () => kit, set: (v) => { kit = v; for (const k of ['roundStart', 'roundEnd']) { const f = v[k]; v[k] = (n) => { window.__round(k === 'roundStart' ? 'start' : n ?? 'none'); return f(n); }; } } }); });
            if (size.flat) await page.addInitScript(() => { const get = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...r) { return /webgl/.test(t) ? null : get.call(this, t, ...r); }; });
            await page.goto(GAME); await page.waitForSelector('.start'); await layoutOk(page, say('home')); if (size.flat) assert.equal(await page.evaluate(() => SpotNow.view.mode), '2d');
            await page.evaluate((seed) => { const r = Math.random; Math.random = () => seed; document.querySelector('.start').click(); Math.random = r; }, 0.11 + turn * 0.3); await still(page); await layoutOk(page, say('playing'));
            // Empty sky costs nothing, a right part costs 25 of the next find.
            const sky = await page.evaluate(() => { for (let y = 80; y < innerHeight; y += 12) for (let x = 24; x < innerWidth; x += 24) if (document.elementFromPoint(x, y)?.closest('#scene') && [-24, 0, 24].every((d) => !SpotNow.view.pick(x + d, y, SpotCore.left(SpotNow.state())))) return { x, y }; return null; });
            await press(page, size, sky); assert.equal(await page.evaluate(() => [SpotNow.state().slips, SpotNow.state().found.length].join()), '0,0', say('sky'));
            const body = await page.evaluate(() => { const near = SpotCore.left(SpotNow.state()); for (const part of ['body', 'legs', 'legs6']) { const p = SpotNow.view.spot(part, near); if (p) return p; } return null; }); await press(page, size, body); await until(page, 'the wrong tap is told', () => SpotNow.state().slips === 1, 3); assert.ok(await page.locator('.say.no').isVisible()); await page.waitForTimeout(700);
            for (let n = 0; n < 10; n++) {
                if (n === 4) { await page.locator('#bHint').click(); await still(page); await layoutOk(page, say('hint')); }
                const slips = await page.evaluate(() => SpotNow.state().slips), at = await find(page, size); assert.equal(await page.evaluate(() => SpotNow.state().slips), slips, say('turning is not tapping'));
                await until(page, 'ready', () => document.getElementById('card').hidden, 3); await page.waitForTimeout(350); await press(page, size, at); await page.waitForSelector('#card:not([hidden])', { timeout: 6000 }).catch(async () => assert.fail(say(`tap ${n} at ${JSON.stringify(at)} missed: ${await page.evaluate((p) => [JSON.stringify(SpotNow.state()), SpotNow.view.pick(p.x, p.y), document.elementFromPoint(p.x, p.y)?.id, document.getElementById('veil').hidden].join(' '), at)}`))); await still(page);
                if (n < 3 || n === 9) await layoutOk(page, say('card ' + n)); assert.match(await page.locator('.card .src').getAttribute('href'), /^https:\/\//); await page.locator('#bNext').click();
            }
            await page.waitForSelector('.b-again'); await layoutOk(page, say('result')); const score = await page.evaluate(() => SpotNow.kept().best.five); assert.deepEqual(rounds, ['start', score]); assert.ok(score < 1250 && score > 900, say(`score ${score}`));
            await page.locator('.b-book').click(); await layoutOk(page, say('book')); await page.locator('.kind:enabled').first().click(); await layoutOk(page, say('species')); await page.locator('.head .round').click(); await page.locator('.head .round').click();
            // Left in the middle: the round waits, and is told without a score.
            await page.locator('.b-home').click(); await page.locator('.start').click(); await still(page); await page.locator('#bPause').click(); await layoutOk(page, say('pause')); await page.locator('.b-home').click(); await page.waitForSelector('.b-new'); await layoutOk(page, say('home with a round waiting')); assert.deepEqual(rounds.slice(2), ['start', 'none']);
            await page.reload(); await page.waitForSelector('.b-new'); await page.locator('.start').click(); await still(page); assert.ok(await page.evaluate(() => SpotNow.state().i === 0 && SpotNow.kept().plays === 2), say('the round is still there'));
            assert.deepEqual(errors, []); assert.deepEqual(outside, []); await ctx.close();
        }));
    } finally { await browser.close(); }
});
