#!/usr/bin/env node
/**
 * Screenshots of the live site for the press kit (docs/press/README.md):
 *
 *   node tools/press/shoot-live.cjs <out-dir> [base]      (base: https://game9k.com)
 *
 * Five pages at 1440×900 (desktop) and 390×844 (phone), Vietnamese, signed out,
 * first screen only. Then: node tools/press/build-kit.cjs <out-dir>.
 */
const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');

const PAGES = {
    home: '/',
    play: '/play',
    game: '/play/g9k-snow-plow',
    journey: '/journey',
    studio: '/studio',
};
const SIZES = { desktop: [1440, 900], phone: [390, 844] };

(async () => {
    const [out, base = 'https://game9k.com'] = process.argv.slice(2);
    if (!out) {
        console.error('usage: shoot-live.cjs <out-dir> [base]');
        process.exit(1);
    }
    fs.mkdirSync(out, { recursive: true });
    const browser = await chromium.launch();
    for (const [size, [width, height]] of Object.entries(SIZES)) {
        for (const [name, route] of Object.entries(PAGES)) {
            const phone = size === 'phone';
            const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1, locale: 'vi-VN', isMobile: phone, hasTouch: phone });
            const page = await ctx.newPage();
            await page.goto(base + route, { waitUntil: 'networkidle', timeout: 60000 }).catch((e) => console.log(`${route}: ${e.message}`));
            await page.waitForTimeout(4000);
            await page.screenshot({ path: path.join(out, `${name}-${size}.png`) });
            console.log(`${name}-${size}.png | ${await page.title()}`);
            await ctx.close();
        }
    }
    await browser.close();
})();
