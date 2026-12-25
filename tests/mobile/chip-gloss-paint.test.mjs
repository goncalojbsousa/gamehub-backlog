// Chip Tô Màu Giữ Bóng (docs/nghiep-vu/137-g-chip-to-mau-giu-bong.md) on phones and a laptop: the practice crate and a whole round by real taps,
// one round is one score, mending and recolouring cost nothing, turning is not painting, nothing is cut, and nothing leaves this site.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BASE, ENGINES, launch } from './helpers.mjs';

const GAME = BASE + '/g/chip-gloss-paint/index.html';
const SIZES = [
    { name: 'phone', viewport: { width: 390, height: 844 }, hasTouch: true, locale: 'vi-VN' },
    { name: 'small phone', viewport: { width: 320, height: 568 }, hasTouch: true, locale: 'en-US' },
    { name: 'phone on its side', viewport: { width: 844, height: 390 }, hasTouch: true, locale: 'vi-VN' },
    { name: 'laptop', viewport: { width: 1440, height: 900 }, hasTouch: false, locale: 'vi-VN' },
];
const still = (page) => page.waitForFunction(() => GlossNow.view.resting(), null, { timeout: 8000 });
async function layoutOk(page, label) {
    await page.waitForTimeout(420); // the cards slide in
    const r = await page.evaluate(() => {
        const seen = (e) => e.offsetWidth && e.offsetHeight && getComputedStyle(e).visibility !== 'hidden', all = (s) => [...document.querySelectorAll(s)].filter(seen), name = (e) => e.id || e.className || e.textContent;
        return {
            sideways: document.documentElement.scrollWidth > innerWidth + 1,
            small: all('button').filter((b) => b.offsetWidth < 44 || b.offsetHeight < 44).map(name),
            cut: all('button, h1, h2, p, .points').filter((b) => b.scrollWidth > b.clientWidth + 1).map((b) => b.textContent),
            tiny: all('p, span, small, button').filter((e) => e.textContent.trim() && !e.children.length && parseFloat(getComputedStyle(e).fontSize) < 14).map((e) => e.textContent),
            outside: all('button, h1, h2, p').filter((e) => { const b = e.getBoundingClientRect(); return b.left < -1 || b.right > innerWidth + 1 || b.top < -1 || b.bottom > innerHeight + 1; }).map(name),
        };
    });
    assert.deepEqual(r, { sideways: false, small: [], cut: [], tiny: [], outside: [] }, label);
}

for (const engine of ENGINES) for (const size of SIZES) test(`${engine}: a round of Chip Tô Màu Giữ Bóng on the ${size.name}`, async () => {
    const browser = await launch(engine);
    try {
        const { name, ...options } = size, ctx = await browser.newContext(options), page = await ctx.newPage(), errors = [], rounds = [], outside = [], say = (t) => `${name}: ${t}`;
        page.on('pageerror', (e) => errors.push(e.message)); page.on('request', (r) => { if (!/^(data|blob):/.test(r.url()) && !r.url().startsWith(BASE)) outside.push(r.url()); });
        await page.exposeFunction('__round', (x) => { rounds.push(x); });
        await page.addInitScript(() => { let kit; Object.defineProperty(window, 'G9K', { configurable: true, get: () => kit, set: (v) => { kit = v; for (const k of ['roundStart', 'roundEnd']) { const f = v[k]; v[k] = (n) => { window.__round(k === 'roundStart' ? 'start' : n ?? 'none'); return f(n); }; } } }); });
        const press = (x, y) => (size.hasTouch ? page.touchscreen.tap(x, y) : page.mouse.click(x, y));
        const now = () => page.evaluate(() => { const s = GlossNow.state(); return { ...s, right: GlossCore.lights(s.tones.length === 3 ? 'crate' : 'turtle', s.sun).map(Math.round) }; });
        const tap = async (sel) => { await page.locator(sel).click(); };
        /** Paints every plate by touching it; the first `wrong` ones two tones off. */
        const paint = async (wrong) => {
            await still(page); const { right } = await now();
            for (let i = 0; i < right.length; i++) { const t = i < wrong ? (right[i] > 1 ? right[i] - 2 : right[i] + 2) : right[i]; await tap(`.tone:nth-child(${t + 1})`); const p = await page.evaluate((n) => GlossNow.view.spot(n), i); await press(p.x, p.y); assert.equal((await now()).tones[i], t, say(`plate ${i} was not painted`)); }
        };

        await page.goto(GAME); await page.waitForSelector('#bStart'); await layoutOk(page, say('home'));
        // First time: the crate, which counts for nothing. A wrong side gets an arrow and can be mended.
        await tap('#bStart'); await still(page); await layoutOk(page, say('crate')); assert.ok(await page.locator('#bSun').isDisabled());
        await paint(1); await tap('#bSun'); assert.equal((await now()).marks.filter(Boolean).length, 1); await layoutOk(page, say('crate to mend')); await paint(0); await tap('#bSun'); await layoutOk(page, say('crate done')); assert.deepEqual(rounds, []);

        await tap('#bTurtle'); await still(page); await layoutOk(page, say('turtle')); assert.ok(await page.evaluate(() => GlossNow.view.smallest()) >= 20);
        // A finger on the sand turns the picture and paints nothing.
        const sand = await page.evaluate(() => { const b = document.getElementById('view').getBoundingClientRect(); return { x: b.left + 14, y: b.top + b.height * 0.42 }; }), before = await page.evaluate(() => GlossNow.view.spot(6));
        await page.mouse.move(sand.x, sand.y); await page.mouse.down(); await page.mouse.move(sand.x + 70, sand.y, { steps: 4 }); await page.mouse.up(); await still(page);
        assert.ok((await now()).tones.every((t) => t === null)); const after = await page.evaluate(() => GlossNow.view.spot(6)); assert.ok(Math.hypot(after.x - before.x, after.y - before.y) > 5, say('the picture did not turn'));
        // Chip speaks after a long wait, in its own place.
        await page.evaluate(() => { GlossNow.coach.step(30); }); assert.equal(await page.evaluate(() => GlossNow.coach.showing()), 'light'); await layoutOk(page, say('hint')); await page.locator('.g9kh-x').click();

        await paint(2); await tap('#bUndo'); assert.ok(await page.locator('#bSun').isDisabled()); const last = await now(); await tap(`.tone:nth-child(${last.right[12] + 1})`); const p12 = await page.evaluate(() => GlossNow.view.spot(12)); await press(p12.x, p12.y);
        await tap('#bSun'); await page.waitForSelector('#points'); await layoutOk(page, say('result'));
        const s = await now(); assert.equal(rounds.length, 2); assert.equal(rounds[0], 'start'); assert.equal(rounds[1], s.kept.best); assert.ok(rounds[1] > 700 && rounds[1] < 1000, say(`score ${rounds[1]}`)); assert.equal(s.marks.filter(Boolean).length, 2);
        // Mending and another colour: the tones stay, no second score.
        await tap('#bMend'); await layoutOk(page, say('mending')); await paint(0); await tap('#bSun'); const tones = (await now()).tones; await tap('.hue:nth-child(6)'); assert.deepEqual((await now()).tones, tones); assert.equal((await now()).kept.hue, 5); assert.equal(rounds.length, 2);
        // Left in the middle: told without a score. Next time the crate is skipped and the colour is remembered.
        await tap('#bHome'); await tap('#bStart'); await still(page); await tap('#bHome'); assert.deepEqual(rounds.slice(2), ['start', 'none']);
        await page.reload(); await page.waitForSelector('#bStart'); assert.equal((await now()).kept.hue, 5); await tap('#bStart'); assert.equal((await now()).stage, 'turtle');
        // The keyboard alone can paint too.
        if (!size.hasTouch) { await still(page); await page.keyboard.press('ArrowRight'); await page.keyboard.press('2'); await page.keyboard.press('Enter'); assert.equal((await now()).tones.filter((t) => t === 1).length, 1); }
        assert.deepEqual(errors, []); assert.deepEqual(outside, []); await ctx.close();
    } finally { await browser.close(); }
});
