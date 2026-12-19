// Chip's snow plow on the home page (forced with localStorage, as the real one waits for the
// snowy months and runs once a day). SNOW_SHOTS=<dir> saves frames at 390×844 and 1440×900.
// Guards: a frozen tile still opens its game on a tap; "Bỏ qua" is thumb-sized and clears
// everything; the suggestion is a real link to that game; nothing scrolls sideways; asking for
// less motion means no show at all. Service workers are blocked: once public/sw.js claims the page,
// WebKit sends requests through it and page.route stops answering (see moments.test.mjs).
import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { BASE, ENGINES, PHONES, launch } from './helpers.mjs';

const SHOTS = process.env.SNOW_SHOTS || '';
// Shots use real covers of our own games for the outside pictures (no internet here), so the ice can be judged over a picture.
const COVERS = readdirSync('public/g/covers').filter((f) => f.endsWith('-320.webp')).map((f) => readFileSync(`public/g/covers/${f}`));
let cover = 0;
const TILE = '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="200"><rect width="320" height="200" fill="#0ea5e9"/></svg>';

async function home(browser, viewport, { reducedMotion = 'no-preference', ...options } = {}) {
    const context = await browser.newContext({ viewport, deviceScaleFactor: 1, locale: 'vi-VN', reducedMotion, serviceWorkers: 'block', ...options });
    await context.addInitScript(() => localStorage.setItem('game9k.snowPlow', 'force'));
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.route(/^https?:\/\/(?!localhost|127\.0\.0\.1)/, (route) =>
        route.request().resourceType() !== 'image'
            ? route.abort()
            : SHOTS && COVERS.length
              ? route.fulfill({ contentType: 'image/webp', body: COVERS[cover++ % COVERS.length] })
              : route.fulfill({ contentType: 'image/svg+xml', body: TILE }),
    );
    await page.route('**/api/auth/session', (route) => route.fulfill({ json: {} }));
    await page.goto(`${BASE}/`, { waitUntil: 'load', timeout: 45_000 });
    return { page, context, errors };
}

async function check(page, viewport, shot) {
    const show = page.locator('[data-testid="snow-show"]');
    await show.waitFor({ timeout: 20_000 });
    await page.waitForTimeout(1200);
    if (shot) await page.screenshot({ path: path.join(SHOTS, `${shot}-1-frozen.png`) });
    // A frozen tile is still the game's link under a tap.
    const through = await page.evaluate(() => {
        const ice = document.querySelector('.g9k-snow .ice');
        const r = ice.getBoundingClientRect();
        const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        return Boolean(hit?.closest('a[data-snow-tile]'));
    });
    assert.ok(through, 'a tap on the ice reaches the game tile');
    const skip = show.getByRole('button', { name: 'Bỏ qua' });
    const box = await skip.boundingBox();
    assert.ok(box.height >= 44 && box.width >= 44, '"Bỏ qua" is thumb-sized');
    const cta = page.locator('[data-testid="snow-cta"]');
    await cta.waitFor({ timeout: 20_000 });
    if (shot) await page.screenshot({ path: path.join(SHOTS, `${shot}-2-cta.png`) });
    await page.waitForTimeout(400); // after its 260 ms pop-in
    assert.match(await cta.getAttribute('href'), /\/play\//);
    assert.ok((await cta.boundingBox()).height >= 44, 'the suggestion is thumb-sized');
    const width = await page.evaluate(() => document.documentElement.scrollWidth);
    assert.ok(width <= viewport.width, `page is ${width}px on a ${viewport.width}px screen`);
    if (shot) {
        // The plow on its way to the next tile.
        await page.waitForTimeout(3200);
        await page.screenshot({ path: path.join(SHOTS, `${shot}-3-next.png`) });
    }
    if (await show.count()) await skip.click();
    await show.waitFor({ state: 'detached', timeout: 5_000 });
    assert.equal(await page.locator('.g9k-snow, [data-testid="snow-cta"]').count(), 0, 'nothing left behind');
}

for (const engine of ENGINES) {
    describe(`snow plow on ${engine}`, () => {
        let browser;
        before(async () => {
            browser = await launch(engine);
            if (SHOTS) mkdirSync(SHOTS, { recursive: true });
        });
        after(async () => browser?.close());

        for (const phone of PHONES.filter((p) => p.name !== 'iPhone 13')) {
            test(`${phone.name}: frozen tiles stay tappable, the suggestion is a link, skip clears it`, { timeout: 90_000 }, async () => {
                const { defaultBrowserType: _d, viewport, ...rest } = phone.device;
                const { page, context, errors } = await home(browser, viewport, rest);
                try {
                    await check(page, viewport, null);
                    assert.deepEqual(errors, []);
                } finally {
                    await context.close();
                }
            });
        }

        test('390×844 and 1440×900', { timeout: 120_000 }, async () => {
            for (const viewport of [{ width: 390, height: 844 }, { width: 1440, height: 900 }]) {
                const { page, context, errors } = await home(browser, viewport);
                try {
                    await check(page, viewport, SHOTS ? `snow-${viewport.width}x${viewport.height}` : null);
                    assert.deepEqual(errors, []);
                } finally {
                    await context.close();
                }
            }
        });

        test('a tapped game wiggles, the phone buzzes once, and the game opens at once', { timeout: 60_000 }, async () => {
            const phone = PHONES.find((p) => p.name === 'Galaxy A55');
            const { defaultBrowserType: _d, viewport, ...rest } = phone.device;
            const context = await browser.newContext({ viewport, deviceScaleFactor: 1, locale: 'vi-VN', serviceWorkers: 'block', ...rest });
            await context.addInitScript(() => {
                window.__buzz = [];
                // Record the buzz (also where the browser has none, like iPhone Safari).
                Object.defineProperty(navigator, 'vibrate', { configurable: true, value: (ms) => (window.__buzz.push(ms), true) });
                new MutationObserver((list) => {
                    for (const m of list) if (m.target.classList?.contains('g9k-wiggle')) window.__wiggled = true;
                }).observe(document, { subtree: true, attributes: true, attributeFilter: ['class'] });
            });
            const page = await context.newPage();
            await page.route(/^https?:\/\/(?!localhost|127\.0\.0\.1)/, (route) =>
                route.request().resourceType() === 'image' ? route.fulfill({ contentType: 'image/svg+xml', body: TILE }) : route.abort(),
            );
            await page.route('**/api/auth/session', (route) => route.fulfill({ json: {} }));
            try {
                await page.goto(`${BASE}/`, { waitUntil: 'load', timeout: 45_000 });
                const tile = page.locator('a[data-snow-tile]').first();
                await tile.waitFor();
                const href = await tile.getAttribute('href');
                await tile.tap();
                await page.waitForURL((u) => u.pathname === href, { timeout: 15_000 });
                const felt = await page.evaluate(() => ({ buzz: window.__buzz, wiggled: Boolean(window.__wiggled) }));
                assert.ok(felt.wiggled, 'the tile wiggled');
                assert.deepEqual(felt.buzz, [25], 'one light buzz');
            } finally {
                await context.close();
            }
        });

        test('less motion asked for: no show at all', { timeout: 60_000 }, async () => {
            const { page, context } = await home(browser, { width: 390, height: 844 }, { reducedMotion: 'reduce' });
            try {
                await page.waitForTimeout(6000);
                assert.equal(await page.locator('[data-testid="snow-show"]').count(), 0);
            } finally {
                await context.close();
            }
        });
    });
}
