#!/usr/bin/env node
/**
 * The journey card on the home page (H1, src/components/journey/hub/home-card.tsx), with the
 * Garage link and the Chip corner, cut out of the page at 390×844 and 1440×900, light and dark,
 * on stage 1 (Chip in 9KCar on Earth, 9KShip on its pad) and stage 2 (Chip in 9KShip, flying).
 * Offline, with a made-up player (mock-player.cjs).
 *
 *   npx next start -p 3086 &
 *   SHOT_BASE=http://localhost:3086 node tools/screens/journey-card-shots.cjs docs/brand/chip-fox
 *
 * Writes the-trang-chu-{390,1440}-chang{1,2}-{sang,toi}.png.
 */
const { chromium } = require('playwright');
const path = require('node:path');
const fs = require('node:fs');
const { open } = require('./mock-player.cjs');

const BASE = process.env.SHOT_BASE || 'http://localhost:3086';
const out = process.argv[2];
if (!out) throw new Error('usage: journey-card-shots.cjs <out-dir>');
fs.mkdirSync(out, { recursive: true });

(async () => {
    const browser = await chromium.launch();
    const wrote = [];
    for (const [size, wh] of [
        ['390', [390, 844]],
        ['1440', [1440, 900]],
    ]) {
        for (const dark of [false, true]) {
            for (const [stage, done, percent] of [
                [1, 0, 40],
                [2, 1, 30],
            ]) {
                const { page, errors } = await open(browser, BASE, '/', wh, dark, done, percent);
                const card = page.getByTestId('journey-card');
                await card.waitFor({ timeout: 15000 });
                await card.scrollIntoViewIfNeeded();
                await page.waitForTimeout(1500); // the Chip corner (Nuôi Chip) joins the card a moment later
                // The whole card: the journey link, the Garage link and the Chip corner.
                const box = await card.evaluate((el) => {
                    const r = (el.closest('.mb-6') ?? el.parentElement ?? el).getBoundingClientRect();
                    return { x: r.x, y: r.y, width: r.width, height: r.height };
                });
                const pad = 12;
                const name = `the-trang-chu-${size}-chang${stage}-${dark ? 'toi' : 'sang'}.png`;
                await page.screenshot({
                    path: path.join(out, name),
                    clip: { x: Math.max(0, box.x - pad), y: Math.max(0, box.y - pad), width: Math.min(wh[0], box.width + pad * 2), height: box.height + pad * 2 },
                });
                wrote.push(name);
                if (errors.length) console.log(name, 'page errors:', errors);
                await page.close();
            }
        }
    }
    await browser.close();
    console.log('wrote', wrote.join(', '));
})();
