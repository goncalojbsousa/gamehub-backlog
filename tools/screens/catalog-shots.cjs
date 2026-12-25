#!/usr/bin/env node
/**
 * Screenshots of the game cards and the menu pin (docs/nghiep-vu/78-the-game-va-ghim-su-kien.md):
 *   node tools/screens/catalog-shots.cjs <out-dir>
 * Home and /games at 390x844 and 1440x900 with the real covers; the same with every outside picture
 * failing; the menu before and after the jam opens. Base URL: SHOT_BASE (default http://localhost:3005).
 * Game frames and everything that is not a picture are blocked; the visitor is signed out.
 */
const { chromium } = require('playwright');
const path = require('node:path');
const fs = require('node:fs');

const BASE = process.env.SHOT_BASE || 'http://localhost:3005';
const JAM = '2026-12-23T08:30:00+07:00';
const SIZES = [
    [390, 844],
    [1440, 900],
];

(async () => {
    const out = process.argv[2];
    if (!out) {
        console.error('usage: catalog-shots.cjs <out-dir>');
        process.exit(1);
    }
    fs.mkdirSync(out, { recursive: true });
    const browser = await chromium.launch();
    const shoot = async ([w, h], route, name, { fail = false, now = JAM, act } = {}) => {
        const phone = w < 600;
        const context = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: phone, hasTouch: phone, locale: 'vi-VN' });
        const page = await context.newPage();
        const errors = [];
        page.on('pageerror', (e) => errors.push(e.message));
        await page.clock.setFixedTime(new Date(now));
        await page.route(/^https?:\/\/(?!localhost|127\.0\.0\.1)/, (r) => (!fail && r.request().resourceType() === 'image' ? r.continue() : r.abort()));
        await page.route('**/api/auth/session', (r) => r.fulfill({ contentType: 'application/json', body: 'null' }));
        await page.goto(BASE + route, { waitUntil: 'load' });
        await page.waitForTimeout(2500);
        if (act) await act(page);
        await page.waitForTimeout(1200);
        await page.screenshot({ path: path.join(out, `${name}-${w}.png`) });
        const bad = await page.evaluate(() => [...document.images].filter((i) => i.hasAttribute('data-broken')).length);
        console.log(`${name}-${w}: ${bad} marked pictures left, ${errors.length ? errors.join(' ; ') : 'no errors'}`);
        await context.close();
    };
    const toTop10 = (page) => page.evaluate(() => scrollTo(0, document.querySelector('#rail-top10').getBoundingClientRect().top + scrollY - 90));
    const openMenu = (page) => page.locator('button[aria-controls="navbar-menu"]').click();
    const jobs = SIZES.flatMap((s) => [
        () => shoot(s, '/', 'home'),
        () => shoot(s, '/', 'home-top10', { act: toTop10 }),
        () => shoot(s, '/', 'home-top10-no-cover', { act: toTop10, fail: true }),
        () => shoot(s, '/', 'home-no-cover', { fail: true }),
        () => shoot(s, '/games?category=puzzle', 'games'),
        () => shoot(s, '/games?category=puzzle', 'games-no-cover', { fail: true }),
        () => shoot(s, '/', 'menu-pin', { act: openMenu }),
    ]);
    jobs.push(() => shoot(SIZES[0], '/', 'menu-pin-before-jam', { act: openMenu, now: '2026-12-22T12:00:00+07:00' }));
    // Three at a time.
    await Promise.all(Array.from({ length: 3 }, async () => { while (jobs.length) await jobs.shift()(); }));
    await browser.close();
})();
