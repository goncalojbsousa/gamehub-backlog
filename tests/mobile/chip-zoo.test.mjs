// Tìm Chip trong vườn thú (docs/nghiep-vu/132-g-tim-chip-vuon-thu.md) on phones and a laptop: five areas by taps, wrong taps and hints cost
// seconds, one round is one whole time, a zoo played before sends none, Chip can always be seen, and nothing leaves this site.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BASE, ENGINES, launch } from './helpers.mjs';

const URL_ = `${BASE}/g/chip-zoo/index.html`;
const SIZES = [
    { name: 'phone', viewport: { width: 390, height: 844 }, hasTouch: true, locale: 'vi-VN' },
    { name: 'small phone', viewport: { width: 320, height: 568 }, hasTouch: true, locale: 'en-US' },
    { name: 'phone on its side', viewport: { width: 844, height: 390 }, hasTouch: true, locale: 'vi-VN' },
    { name: 'play page frame on a phone', viewport: { width: 357, height: 592 }, hasTouch: true, locale: 'vi-VN' },
    { name: 'laptop', viewport: { width: 1440, height: 900 }, hasTouch: false, locale: 'en-US' },
];
async function layoutOk(page, label) {
    await page.waitForTimeout(420); // the pages pop in
    const r = await page.evaluate(() => {
        const veil = document.getElementById('veil'), root = veil.hidden ? document.getElementById('field') : veil, seen = (e) => e.offsetWidth && getComputedStyle(e).visibility !== 'hidden', all = (q) => [...root.querySelectorAll(q)].filter(seen);
        const out = (e) => { const b = e.getBoundingClientRect(); return b.left < -1 || b.right > innerWidth + 1 || b.top < -1 || b.bottom > innerHeight + 1; };
        return {
            sideways: document.documentElement.scrollWidth > innerWidth + 1 || all('.sheet').some((s) => s.scrollWidth > s.clientWidth + 1),
            small: all('button, input, a').filter((b) => b.offsetHeight < 44 || (b.tagName !== 'A' && b.offsetWidth < 44)).map((b) => b.id || b.className),
            cut: all('.cta, .plain, .kind b, .sheet h1, .card h2, .bank b').filter((b) => b.scrollWidth > b.clientWidth + 1 && getComputedStyle(b).display !== 'inline').map((b) => b.textContent),
            tiny: all('p, span, b, i, small, button').filter((e) => e.textContent.trim() && !e.children.length && parseFloat(getComputedStyle(e).fontSize) < 14).map((e) => e.textContent),
            outside: all('.top, .foot button, .card, .sheet').filter(out).map((e) => e.id || e.className),
        };
    });
    assert.deepEqual(r, { sideways: false, small: [], cut: [], tiny: [], outside: [] }, label);
}
const at = (page, dx = 0, dy = -54) => page.evaluate(([x, y]) => { const c = ZooNow.view.scene().chip; return ZooNow.view.screen(c.x + x, c.y + y); }, [dx, dy]);
const tap = async (page, touch, p) => { if (touch) await page.touchscreen.tap(p.x, p.y); else await page.mouse.click(p.x, p.y); };

for (const engine of ENGINES) for (const size of SIZES) test(`${engine}: find Chip in five areas on the ${size.name}`, async () => {
    const browser = await launch(engine);
    try {
        const ctx = await browser.newContext({ viewport: size.viewport, hasTouch: size.hasTouch, locale: size.locale }), page = await ctx.newPage(), errors = [], outside = [], say = (t) => `${size.name}: ${t}`;
        page.on('pageerror', (e) => errors.push(e.message)); page.on('request', (r) => { if (!r.url().startsWith(BASE) && !/^(data|blob):/.test(r.url())) outside.push(r.url()); });
        // The rounds as the page is told of them.
        await page.addInitScript(() => { let sdk; Object.defineProperty(window, 'G9K', { configurable: true, get: () => sdk, set: (v) => { window.said = []; const a = v.roundStart, b = v.roundEnd; v.roundStart = () => { window.said.push('start'); a(); }; v.roundEnd = (n) => { window.said.push(n === undefined ? 'end' : n); b(n); }; sdk = v; } }); });
        await page.goto(URL_, { waitUntil: 'load' }); await page.waitForFunction(() => window.ZooNow); await layoutOk(page, say('home'));
        await page.evaluate(() => ZooNow.begin('tour', 21)); await layoutOk(page, say('first area'));

        // A tap far from Chip costs three seconds and says what it was; a hint costs ten.
        const far = await page.evaluate(() => { const m = ZooNow.view.scene(), p = m.pads.map((q) => ({ x: q.x + q.w / 2, y: q.y + q.h / 2 })).sort((a, b) => Math.hypot(b.x - m.chip.x, b.y - m.chip.y) - Math.hypot(a.x - m.chip.x, a.y - m.chip.y))[0]; return ZooNow.view.screen(p.x, p.y); });
        await tap(page, size.hasTouch, far); assert.deepEqual(await page.evaluate(() => [ZooNow.state().slips, ZooNow.state().pen]), [1, 3]); assert.ok((await page.locator('#say').innerText()).length > 3); await page.locator('#bHint').click(); assert.equal(await page.evaluate(() => ZooNow.state().pen), 13);

        // Pausing stops the clock.
        await page.locator('#bPause').click(); const held = await page.evaluate(() => ZooNow.state().ms); await layoutOk(page, say('paused')); assert.equal(await page.evaluate(() => ZooNow.state().ms), held); await page.locator('.b-resume').click();

        for (let i = 0; i < 5; i++) {
            await page.waitForTimeout(220); await tap(page, size.hasTouch, await at(page)); await page.locator('#bNext').waitFor({ timeout: 6000 }); if (i < 2) await layoutOk(page, say(`card ${i + 1}`));
            assert.match(await page.locator('.src').getAttribute('href'), /^https:/); await page.locator('#bNext').click();
        }
        await page.locator('.b-again').waitFor(); await layoutOk(page, say('result')); const said = await page.evaluate(() => window.said); assert.equal(said.length, 2); assert.equal(said[0], 'start'); assert.ok(Number.isInteger(said[1]) && said[1] >= 13, String(said[1])); assert.equal(await page.evaluate(() => ZooNow.kept().best), said[1]);

        await page.locator('.b-book').click(); await layoutOk(page, say('book')); assert.equal(await page.locator('.kind:not(:disabled)').count(), 5); await page.locator('.head .round').click();

        // The code opens the same zoo; this player knows it already, so that round sends no time.
        await page.locator('.b-dare').click(); await layoutOk(page, say('challenge')); const code = await page.locator('b.codebox').innerText(); await page.locator('.head .round').click(); await page.locator('.b-home').click(); await page.locator('.b-code').click(); await layoutOk(page, say('enter a code'));
        assert.ok(await page.locator('input.codebox').evaluate((e) => parseFloat(getComputedStyle(e).fontSize) >= 16)); await page.locator('input.codebox').fill('2222222'); await page.locator('.b-codego').click(); assert.ok(await page.locator('.note.bad').innerText()); await page.locator('input.codebox').fill(code); await page.locator('.b-codego').click();
        assert.deepEqual(await page.evaluate(() => [ZooNow.state().seed, ZooNow.state().replay, ZooNow.state().mode]), [21, 1, 'code']); if (size.name !== 'phone') { assert.deepEqual(errors, []); assert.deepEqual(outside, []); return; } // the rest is the same on every size
        for (let i = 0; i < 5; i++) { await page.waitForTimeout(220); await tap(page, size.hasTouch, await at(page)); await page.locator('#bNext').click({ timeout: 6000 }); } await page.locator('.b-again').waitFor(); await layoutOk(page, say('replay result')); assert.deepEqual(await page.evaluate(() => window.said.slice(2)), ['start', 'end']);

        await page.locator('.b-book').click(); await layoutOk(page, say('book again')); assert.equal(await page.locator('.kind:not(:disabled)').count(), 10); await page.locator('.kind:not(:disabled)').first().click(); await layoutOk(page, say('one animal'));

        // Left half way and opened again: the same zoo, the same area, the time kept.
        await page.evaluate(() => { ZooNow.begin('tour', 33); }); await page.waitForTimeout(500); await tap(page, size.hasTouch, await at(page)); await page.locator('#bNext').click({ timeout: 6000 }); await page.waitForTimeout(300); await page.reload({ waitUntil: 'load' }); await page.waitForFunction(() => window.ZooNow); await layoutOk(page, say('home with a round to go on')); await page.locator('.start').click(); assert.deepEqual(await page.evaluate(() => [ZooNow.state().seed, ZooNow.state().i, ZooNow.state().times.length]), [33, 1, 1]);
        assert.deepEqual(errors, []); assert.deepEqual(outside, []);
    } finally { await browser.close(); }
});

for (const engine of ENGINES) test(`${engine}: at least a fifth of Chip shows in every scene, and the keyboard can find him`, async () => {
    const browser = await launch(engine);
    try {
        const page = await browser.newPage({ viewport: { width: 1200, height: 800 } }); await page.goto(URL_, { waitUntil: 'load' }); await page.waitForFunction(() => window.ZooNow);
        const least = await page.evaluate(() => {
            const c = document.createElement('canvas'); c.width = 100; c.height = 104; const g = c.getContext('2d', { willReadFrequently: true });
            const shot = (m, want) => { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 100, 104); g.translate(50 - m.chip.x, 96 - m.chip.y); for (const q of m.list) { const b = ZooCore.box(q); if (!want(q) || b[0] > m.chip.x + 60 || b[2] < m.chip.x - 60 || b[1] > m.chip.y + 20 || b[3] < m.chip.y - 110) continue; g.save(); g.translate(q.x, q.y); ZooArt.draw(g, q, m.area); g.restore(); } return g.getImageData(0, 0, 100, 104).data; };
            let low = 1; for (let s = 0; s < 40; s++) for (const shape of ['tall', 'square', 'wide']) for (let i = 0; i < 5; i++) { const m = ZooCore.make(s, i, shape), a = shot(m, (q) => q.k === 'chip'), w = shot(m, () => true), o = shot(m, (q) => q.k !== 'chip'); let all = 0, vis = 0; for (let k = 0; k < a.length; k += 4) if (a[k + 3] > 200) { all++; if (Math.abs(w[k] - o[k]) + Math.abs(w[k + 1] - o[k + 1]) + Math.abs(w[k + 2] - o[k + 2]) > 24) vis++; } low = Math.min(low, vis / all); }
            return low;
        });
        assert.ok(least >= 0.2, `${Math.round(least * 100)}% of Chip shows`);
        await page.evaluate(() => ZooNow.begin('tour', 8)); await page.waitForTimeout(300); const steps = await page.evaluate(() => { const m = ZooNow.view.scene(); return [Math.round((m.chip.x - m.W / 2) / 28), Math.round((m.chip.y - 54 - m.H / 2) / 28)]; }); await page.keyboard.press('ArrowRight');
        for (const [n, plus, minus] of [[steps[0], 'ArrowRight', 'ArrowLeft'], [steps[1], 'ArrowDown', 'ArrowUp']]) for (let i = 0; i < Math.abs(n); i++) await page.keyboard.press(n > 0 ? plus : minus);
        await page.keyboard.press('Space'); await page.locator('#bNext').waitFor({ timeout: 6000 });
    } finally { await browser.close(); }
});
