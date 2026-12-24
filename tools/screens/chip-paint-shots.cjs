#!/usr/bin/env node
/**
 * Tô màu vật phẩm của Chip (docs/nghiep-vu/139): screenshots at 390×844 and 1440×900, light and dark,
 * with a made-up player. Offline, like garage-shots.cjs.
 *
 *   npx next start -p 3005 &
 *   SHOT_BASE=http://localhost:3005 node tools/screens/chip-paint-shots.cjs <out-dir> [--before]
 *
 * --before: only the Garage as it opens and its tab "Xe" (for a build from before this feature).
 */
const { chromium } = require('playwright');
const path = require('node:path');
const fs = require('node:fs');
const { open } = require('./mock-player.cjs');

const BASE = process.env.SHOT_BASE || 'http://localhost:3005';
const out = process.argv[2];
const before = process.argv.includes('--before');
if (!out) throw new Error('usage: chip-paint-shots.cjs <out-dir> [--before]');
fs.mkdirSync(out, { recursive: true });

const tab = (page, name) => page.getByRole('tab', { name, exact: true }).click();
/** Paint one item from its tile: { zone: colour }, by their Vietnamese names. */
async function paint(page, item, zones, close = true) {
    await page.locator(`[data-paint="${item}"]`).click();
    const table = page.getByTestId('painter');
    await table.waitFor();
    for (const [zone, colour] of Object.entries(zones)) {
        await table.getByRole('radio', { name: zone, exact: true }).check();
        await table.getByRole('radio', { name: colour, exact: true }).check();
    }
    if (close) await table.getByRole('button', { name: 'Xong' }).click();
}

async function run(browser, size, wh, dark) {
    const name = (what) => path.join(out, `${before ? 'truoc' : 'sau'}-${what}-${size}-${dark ? 'toi' : 'sang'}.png`);
    const { page, errors } = await open(browser, BASE, '/chip/garage', wh, dark, 7, 40);
    const shot = async (what, top = true) => {
        if (top) await page.evaluate(() => window.scrollTo(0, 0));
        await page.mouse.move(0, 0);
        await page.waitForTimeout(500);
        await page.screenshot({ path: name(what) });
    };
    await tab(page, 'Xe');
    await page.getByRole('button', { name: /9KCar/ }).first().click();
    await shot('garage');
    if (!before) {
        await paint(page, '9kcar', { Thân: 'Xanh trời', Sọc: 'Hồng', 'Viền kính': 'Tím', 'Mâm bánh': 'Vàng' }, false);
        await page.getByRole('slider', { name: 'Độ bóng' }).press('ArrowRight');
        await page.evaluate(() => document.activeElement?.blur());
        await shot('bang-to', size !== '390');
        await page.getByTestId('painter').getByRole('button', { name: 'Xong' }).click();
        await paint(page, '9kship', { Thân: 'Bạc hà', 'Mũi, vây và sọc': 'Tím', 'Dải 9K': 'Vàng', 'Viền kính': 'Hồng' });
        await tab(page, 'Chip');
        await paint(page, 'scarf-blue', { Khăn: 'Đỏ' });
        await paint(page, 'beanie', { 'Chóp mũ': 'Tím', 'Vành mũ': 'Vàng', 'Quả bông': 'Hồng' });
        await page.getByRole('button', { name: /^Đã có\s*Mũ len/ }).click();
        await shot('da-to');
        await page.goto(`${BASE}/chip/station`, { waitUntil: 'networkidle' }).catch(() => {});
        await page.waitForTimeout(1200);
        await shot('tram');
        await page.goto(`${BASE}/chip/home`, { waitUntil: 'networkidle' }).catch(() => {});
        await page.waitForTimeout(1200);
        await shot('nha-chip');
    }
    if (errors.length) console.log(size, dark, 'page errors:', errors);
    await page.close();
}

(async () => {
    const browser = await chromium.launch();
    await Promise.all([['390', [390, 844]], ['1440', [1440, 900]]].flatMap(([s, wh]) => [false, true].map((dark) => run(browser, s, wh, dark))));
    await browser.close();
    console.log('wrote', fs.readdirSync(out).filter((f) => f.endsWith('.png')).length, 'files in', out);
})();
