// "Chip ủi tuyết trên Game9K" on the home page (forced with localStorage, as the real one waits for
// the snowy months and runs once a day). SNOW_SHOTS=<dir> saves frames at 390×844 and 1440×900.
// Guards: a frozen tile still opens its game on a tap; Esc clears everything (no "Bỏ qua"
// button since 20/12/2026: the bottom corners are the 9KShip's and the chat's); the suggestion is a real link to that game; nothing scrolls sideways; asking for
// less motion means no show at all. Owner 20/12/2026: every tile on the screen, not only the
// first row; the plow slows down evenly; it runs on phones too; FPS with the CPU 4× slower; it
// repeats after a 5-second rest and on every reload, and nothing piles up over the rounds. Service workers are blocked: once public/sw.js claims the page,
// WebKit sends requests through it and page.route stops answering (see moments.test.mjs).
import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { BASE, ENGINES, PHONES, launch } from './helpers.mjs';
import { uncaught } from './lib/nav-cut.mjs';

const SHOTS = process.env.SNOW_SHOTS || '';
// Shots use real covers of our own games for the outside pictures (no internet here), so the ice can be judged over a picture.
const COVERS = readdirSync('public/g/covers').filter((f) => f.endsWith('-320.webp')).map((f) => readFileSync(`public/g/covers/${f}`));
let cover = 0;
const TILE = '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="200"><rect width="320" height="200" fill="#0ea5e9"/></svg>';

async function home(browser, viewport, { reducedMotion = 'no-preference', direction = '', ...options } = {}) {
    const context = await browser.newContext({ viewport, deviceScaleFactor: 1, locale: 'vi-VN', reducedMotion, serviceWorkers: 'block', ...options });
    await context.addInitScript((direction) => {
        localStorage.setItem('game9k.snowPlow', 'force');
        if (direction) localStorage.setItem('game9k.snowPlow.direction', direction);
    }, direction);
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

/**
 * The home page on a fake clock set inside the snowy months (Playwright's page.clock), without the
 * test switch unless `force`: so a reload is judged like a real visit. Device numbers are pinned,
 * as CI machines report few cores.
 */
async function clockHome(browser, viewport, { force = true } = {}) {
    const context = await browser.newContext({ viewport, deviceScaleFactor: 1, locale: 'vi-VN', serviceWorkers: 'block' });
    await context.addInitScript((force) => {
        Object.defineProperty(navigator, 'hardwareConcurrency', { configurable: true, get: () => 8 });
        Object.defineProperty(navigator, 'deviceMemory', { configurable: true, get: () => 8 });
        if (force) localStorage.setItem('game9k.snowPlow', 'force');
    }, force);
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.clock.install({ time: new Date('2026-12-20T03:00:00Z') });
    await page.route(/^https?:\/\/(?!localhost|127\.0\.0\.1)/, (route) =>
        route.request().resourceType() === 'image' ? route.fulfill({ contentType: 'image/svg+xml', body: TILE }) : route.abort(),
    );
    await page.route('**/api/auth/session', (route) => route.fulfill({ json: {} }));
    await page.goto(`${BASE}/`, { waitUntil: 'load', timeout: 45_000 });
    return { page, context, errors };
}

/** Plays the current round to its end quickly: finishes its animations and moves the fake clock on. */
async function finishRound(page) {
    const show = page.locator('[data-testid="snow-show"]');
    for (let i = 0; i < 60 && (await show.count()); i++) {
        await page.evaluate(() => {
            for (const a of document.querySelector('.g9k-snow')?.getAnimations({ subtree: true }) ?? []) {
                if (a.effect.getComputedTiming().endTime !== Infinity) a.finish();
            }
        });
        await page.clock.runFor(500);
    }
    assert.equal(await show.count(), 0, 'the round ended');
}

const leftovers = (page) =>
    page.evaluate(() => ({ nodes: document.querySelectorAll('*').length, animations: document.getAnimations().length, snow: document.querySelectorAll('.g9k-snow, .g9k-snow *').length }));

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
        return Boolean(hit?.closest('[data-snow-tile]'));
    });
    assert.ok(through, 'a tap on the ice reaches the game tile');
    assert.equal(await show.getByRole('button').count(), 0, 'no "Bỏ qua" button');
    // Each cleared tile says "Chơi game này nha!" for a moment (several can show at once).
    const cta = page.locator('[data-testid="snow-cta"]').last();
    await cta.waitFor({ timeout: 20_000 });
    await page.waitForTimeout(300); // after its pop-in
    if (shot) await page.screenshot({ path: path.join(SHOTS, `${shot}-2-cta.png`) });
    const bubble = await page.evaluate(() => {
        const all = [...document.querySelectorAll('[data-testid="snow-cta"]')];
        const a = all[all.length - 1];
        // Layout height: a bubble popping in is scaled for a moment.
        return a ? { href: a.getAttribute('href'), height: a.offsetHeight } : null;
    });
    assert.ok(bubble, 'a suggestion is showing');
    assert.match(bubble.href, /\/play\//);
    assert.ok(bubble.height >= 44, 'the suggestion is thumb-sized');
    const width = await page.evaluate(() => document.documentElement.scrollWidth);
    assert.ok(width <= viewport.width, `page is ${width}px on a ${viewport.width}px screen`);
    if (shot) {
        // The middle of the show: the plow on a lower row, ice melting behind it.
        await page.waitForTimeout(3200);
        await page.screenshot({ path: path.join(SHOTS, `${shot}-3-middle.png`) });
    }
    if (await show.count()) await page.keyboard.press('Escape');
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
            test(`${phone.name}: frozen tiles stay tappable, the suggestion is a link, Esc clears it`, { timeout: 90_000 }, async () => {
                const { defaultBrowserType: _d, viewport, ...rest } = phone.device;
                const { page, context, errors } = await home(browser, viewport, rest);
                try {
                    await check(page, viewport, null);
                    assert.deepEqual(uncaught(errors), []);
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
                    assert.deepEqual(uncaught(errors), []);
                } finally {
                    await context.close();
                }
            }
        });

        // Owner 20/12/2026: the plow stops, Chip jumps out along a curve, climbs into the 9KShip, and the ship
        // tilts 45° to the left (rotate −45°, nose up and left) and flies where its nose points.
        // Owner 20/12/2026, later: left or right at random (50/50 per round); fixed here with the test key.
        test('the end: Chip jumps out of the stopped plow, boards the 9KShip, which tilts ∓45° and flies off left or right', { timeout: 240_000 }, async () => {
            for (const [viewport, direction] of [390, 1440].flatMap((w) => ['left', 'right'].map((d) => [w === 390 ? { width: 390, height: 844 } : { width: 1440, height: 900 }, d]))) {
                const k = direction === 'left' ? -1 : 1;
                const { page, context, errors } = await home(browser, viewport, { direction });
                const scene = (name) => page.waitForFunction((n) => document.querySelector('.g9k-snow')?.dataset.scene === n, name, { timeout: 15_000 });
                try {
                    await page.locator('[data-testid="snow-show"]').waitFor({ timeout: 20_000 });
                    // Skip to the end of the drive.
                    await page.evaluate(() => {
                        for (const a of document.querySelector('[data-testid="snow-plow"]').getAnimations()) a.finish();
                    });
                    await scene('jump');
                    const plow = () => page.evaluate(() => { const p = document.querySelector('[data-testid="snow-plow"]'); return { src: p.getAttribute('src'), at: getComputedStyle(p).transform }; });
                    const first = await plow();
                    assert.match(first.src, /snow-plow-empty\.svg$/, 'Chip is out of the plow');
                    await page.waitForTimeout(250);
                    const chip = await page.evaluate(() => { const c = document.querySelector('[data-testid="snow-chip"]'); return { src: c.getAttribute('src'), taps: getComputedStyle(c).pointerEvents }; });
                    assert.match(chip.src, /chip-cheer\.svg$/);
                    assert.equal(chip.taps, 'none');
                    assert.equal((await plow()).at, first.at, 'the plow has stopped');
                    await scene('boarded');
                    assert.equal(await page.locator('[data-testid="snow-chip"]').count(), 0, 'Chip is inside the ship');
                    await scene('fly');
                    const ship = () =>
                        page.evaluate(() => {
                            const s = document.querySelector('[data-testid="snow-ship"]');
                            const m = new DOMMatrix(getComputedStyle(s).transform);
                            return { angle: (Math.atan2(m.b, m.a) * 180) / Math.PI, x: m.e, y: m.f, taps: getComputedStyle(s).pointerEvents };
                        });
                    const start = await ship();
                    assert.equal(start.taps, 'none');
                    await page.waitForTimeout(1100);
                    const tilted = await ship();
                    assert.equal(await page.evaluate(() => document.querySelector('.g9k-snow').dataset.direction), direction);
                    assert.ok(Math.abs(tilted.angle - k * 45) < 1, `${direction}: tilted ${tilted.angle}°`);
                    await page.waitForTimeout(400);
                    const later = await ship();
                    assert.ok(Math.abs(later.angle - k * 45) < 1, `${direction}: still ${later.angle}° while flying`);
                    // Along its nose: as far sideways (that way) as up.
                    const dx = later.x - tilted.x;
                    const dy = later.y - tilted.y;
                    assert.ok(k * dx > 5 && dy < -5 && Math.abs(Math.abs(dx) + dy) < 1, `${direction}: flies along the nose (${dx}, ${dy})`);
                    // At the end of the flight it is off the screen (past the top or that side).
                    await page.waitForFunction(() => {
                        const s = document.querySelector('[data-testid="snow-ship"]');
                        return !s || s.getAnimations().every((a) => a.playState === 'finished');
                    }, null, { timeout: 5_000 });
                    const out = await page.evaluate(() => {
                        const s = document.querySelector('[data-testid="snow-ship"]');
                        if (!s) return true;
                        const r = s.getBoundingClientRect();
                        return r.bottom <= 0 || r.right <= 0 || r.left >= innerWidth;
                    });
                    assert.ok(out, `${direction}: the ship has left the screen`);
                    const width = await page.evaluate(() => document.documentElement.scrollWidth);
                    assert.ok(width <= viewport.width, `page is ${width}px on a ${viewport.width}px screen`);
                    await page.locator('[data-testid="snow-show"]').waitFor({ state: 'detached', timeout: 10_000 });
                    assert.deepEqual(uncaught(errors), []);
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

        test('1440×900: every tile on the screen freezes, rows below the first too, and the plow slows down evenly', { timeout: 90_000 }, async () => {
            const viewport = { width: 1440, height: 900 };
            const { page, context, errors } = await home(browser, viewport);
            try {
                await page.locator('[data-testid="snow-show"]').waitFor({ timeout: 20_000 });
                const seen = await page.evaluate(() => {
                    const ices = [...document.querySelectorAll('.g9k-snow .ice')];
                    // The ice's own place (its style), not its scaled freeze-in frame.
                    const tops = ices.map((e) => parseFloat(e.style.top));
                    const rows = [...new Set(tops.map((t) => Math.round(t / 20)))].length;
                    // Each tile's melt: how long it takes per pixel cleared, by when it starts.
                    const pct = (clip) => Math.max(...[...clip.matchAll(/([\d.]+)%/g)].map((m) => Number(m[1])), 0);
                    const melts = ices.flatMap((e) => {
                        const a = e.getAnimations().find((x) => x.effect.getKeyframes().some((k) => k.clipPath));
                        if (!a) return [];
                        const [k0, k1] = a.effect.getKeyframes();
                        const px = (parseFloat(e.style.width) * (pct(k1.clipPath) - pct(k0.clipPath))) / 100;
                        return px > 40 ? [{ start: a.effect.getTiming().delay, perPx: a.effect.getTiming().duration / px }] : [];
                    });
                    return { count: ices.length, rows, melts };
                });
                assert.ok(seen.count > 3, `${seen.count} tiles frozen`);
                assert.ok(seen.rows >= 2, `tiles from ${seen.rows} rows`);
                // Equal stretches take longer later on: the time per pixel grows from tile to tile.
                const ordered = [...seen.melts].sort((a, b) => a.start - b.start).map((m) => m.perPx);
                for (let i = 1; i < ordered.length; i++) assert.ok(ordered[i] >= ordered[i - 1] * 0.98, `tile ${i}: ${ordered[i]} ms/px after ${ordered[i - 1]}`);
                assert.ok(ordered[ordered.length - 1] > ordered[0] * 1.8, 'the last tile is cleared much more slowly than the first');
                assert.deepEqual(uncaught(errors), []);
            } finally {
                await context.close();
            }
        });

        test('390×844: it runs on a phone, nothing scrolls sideways, no "Bỏ qua" button', { timeout: 90_000 }, async () => {
            const viewport = { width: 390, height: 844 };
            const { page, context, errors } = await home(browser, viewport, { isMobile: true, hasTouch: true });
            try {
                const show = page.locator('[data-testid="snow-show"]');
                await show.waitFor({ timeout: 20_000 });
                assert.ok(Number(await show.getAttribute('data-tiles')) >= 3, 'several tiles on a phone');
                await page.locator('[data-testid="snow-cta"]').first().waitFor({ timeout: 20_000 });
                // A phone's address bar sliding away is a small resize: the show goes on.
                await page.setViewportSize({ width: 390, height: 900 });
                await page.waitForTimeout(500);
                assert.equal(await show.count(), 1, 'still running after the address bar moved');
                const width = await page.evaluate(() => document.documentElement.scrollWidth);
                assert.ok(width <= viewport.width, `page is ${width}px on a ${viewport.width}px screen`);
                assert.equal(await show.getByRole('button').count(), 0, 'no button in the bottom corner');
                assert.deepEqual(uncaught(errors), []);
            } finally {
                await context.close();
            }
        });

        if (engine === 'chromium') {
            test('smooth with the CPU 4× slower (Chromium)', { timeout: 90_000 }, async () => {
                for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
                    const { page, context } = await home(browser, viewport);
                    try {
                        const cdp = await context.newCDPSession(page);
                        await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
                        await page.locator('[data-testid="snow-show"]').waitFor({ timeout: 30_000 });
                        const fps = await page.evaluate(
                            () =>
                                new Promise((resolve) => {
                                    const times = [];
                                    const step = (t) => {
                                        times.push(t);
                                        if (t - times[0] < 6000) requestAnimationFrame(step);
                                        else resolve(Math.round((times.length - 1) / ((times[times.length - 1] - times[0]) / 1000)));
                                    };
                                    requestAnimationFrame(step);
                                }),
                        );
                        console.log(`snow plow ${viewport.width}×${viewport.height}, CPU 4× slower: ${fps} fps`);
                        // Measured 51 fps (1440) and 60 fps (390) on the dev machine; CI machines are slower and shared.
                        assert.ok(fps >= 20, `${fps} fps`);
                    } finally {
                        await context.close();
                    }
                }
            });
        }

        test('a loop: 5 seconds after a round a new one starts; after 3 rounds nothing has piled up', { timeout: 120_000 }, async () => {
            const { page, context, errors } = await clockHome(browser, { width: 1440, height: 900 });
            const show = page.locator('[data-testid="snow-show"]');
            try {
                await show.waitFor({ timeout: 20_000 });
                let first;
                for (let round = 1; round <= 3; round++) {
                    await finishRound(page);
                    const left = await leftovers(page);
                    assert.equal(left.snow, 0, `round ${round}: no node of the show is left`);
                    first ??= left;
                    assert.ok(left.nodes <= first.nodes, `round ${round}: ${left.nodes} nodes, ${first.nodes} after the first`);
                    assert.ok(left.animations <= first.animations, `round ${round}: ${left.animations} animations, ${first.animations} after the first`);
                    await page.clock.runFor(4500);
                    assert.equal(await show.count(), 0, 'still resting at 4.5 s');
                    await page.clock.runFor(1000);
                    assert.equal(await show.count(), 1, `round ${round + 1} started about 5 s later`);
                }
                assert.deepEqual(uncaught(errors), []);
            } finally {
                await context.close();
            }
        });

        test('Esc ends the loop for this page view; a scroll ends only the round', { timeout: 90_000 }, async () => {
            const { page, context } = await clockHome(browser, { width: 390, height: 844 });
            const show = page.locator('[data-testid="snow-show"]');
            try {
                await show.waitFor({ timeout: 20_000 });
                // A scroll clears the round at once; back at the top and still for 5 s, a new round.
                await page.mouse.wheel(0, 400);
                await show.waitFor({ state: 'detached', timeout: 5_000 });
                assert.equal((await leftovers(page)).snow, 0);
                await page.evaluate(() => window.scrollTo(0, 0));
                await page.clock.runFor(5500);
                await show.waitFor({ timeout: 5_000 });
                await page.keyboard.press('Escape');
                await show.waitFor({ state: 'detached', timeout: 5_000 });
                await page.clock.runFor(15_000);
                assert.equal(await show.count(), 0, 'no new round after Esc');
            } finally {
                await context.close();
            }
        });

        test('a reload plays it again: no once-a-day limit (fake date in the snowy months, no test switch)', { timeout: 90_000 }, async () => {
            const { page, context } = await clockHome(browser, { width: 390, height: 844 }, { force: false });
            const show = page.locator('[data-testid="snow-show"]');
            try {
                await show.waitFor({ timeout: 20_000 });
                await page.reload({ waitUntil: 'load' });
                await show.waitFor({ timeout: 20_000 });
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
