#!/usr/bin/env node
/**
 * docs/nghiep-vu/138 at 390×844 and 1440×900: the result card with the extra numbers of a round (Mê cung
 * Giáng Sinh), and Chip Khám Phá Cơ Thể with the player's own Chip (first page and in play). Offline.
 *
 *   npx next start -p 3005 &
 *   SHOT_BASE=http://localhost:3005 node tools/screens/result-stats-shots.cjs <out-dir> [tag]
 *
 * Writes <tag>-{card,best,home,play}-{390,1440}.png. Run it on a build of main too for the "before".
 */
const { chromium } = require('playwright');
const path = require('node:path');
const fs = require('node:fs');

const BASE = process.env.SHOT_BASE || 'http://localhost:3005';
const out = process.argv[2], tag = process.argv[3] || 'sau';
if (!out) throw new Error('usage: result-stats-shots.cjs <out-dir> [tag]');
fs.mkdirSync(out, { recursive: true });
const WORN = { vehicle: '9kship', head: 'beanie', face: 'goggles', neck: 'scarf-winter', back: 'backpack', paint: 'paint-classic', decal: 'decal-star' };

async function open(browser, viewport, url) {
    const context = await browser.newContext({ viewport, deviceScaleFactor: 2, locale: 'vi-VN', hasTouch: viewport.width < 600 });
    const p = await context.newPage();
    p.on('pageerror', (e) => console.error('pageerror', e.message));
    await p.route(/^https?:\/\/(?!localhost|127\.0\.0\.1)/, (r) => r.abort());
    await p.route('**/api/auth/session', (r) => r.fulfill({ contentType: 'application/json', body: 'null' }));
    await p.route('**/api/daily', (r) => r.fulfill({ status: 503, body: '' }));
    await p.goto(BASE + url, { waitUntil: 'load', timeout: 60_000 });
    await p.locator('iframe[src*="/g/"]').waitFor({ timeout: 30_000 });
    await p.waitForTimeout(2000);
    return { context, p, frame: () => p.frames().find((f) => f.url().includes('/g/')) };
}
const wear = (p) => p.evaluate((worn) => new Promise((done, no) => {
    const o = indexedDB.open('game9k');
    o.onsuccess = () => {
        const tx = o.result.transaction(['identity', 'meta'], 'readwrite'), all = tx.objectStore('identity').getAll();
        all.onsuccess = () => all.result.filter((x) => x.playerId).forEach((x) => tx.objectStore('meta').put({ key: `chipLoadout:${x.playerId}`, value: worn }));
        tx.oncomplete = () => { o.result.close(); done(); };
        tx.onerror = no;
    };
}), WORN);

async function size(browser, name, viewport) {
    const shot = (p, what) => p.screenshot({ path: path.join(out, `${tag}-${what}-${name}.png`) });
    const maze = async () => {
        const { context, p, frame } = await open(browser, viewport, '/play/g9k-snow-maze');
        const end = (score, stats) => frame().evaluate(([s, x]) => { G9K.roundStart(); G9K.roundEnd(s, { stats: x }); }, [score, stats]);
        await end(4180, { time: 187, cells: 412, collected: 9 });
        await p.getByTestId('result-card').waitFor();
        await p.waitForTimeout(700);
        await shot(p, 'card');
        await p.getByTestId('result-play-again').click();
        await p.waitForTimeout(600);
        await end(5320, { time: 171, cells: 398, collected: 12 });
        await p.getByTestId('result-card').waitFor();
        await p.waitForTimeout(1200);
        await shot(p, 'best');
        await context.close();
    };
    const runner = async () => {
        const { context, p, frame } = await open(browser, viewport, '/play/g9k-chip-runner');
        await wear(p);
        await p.reload({ waitUntil: 'load' });
        await p.locator('iframe[src*="/g/"]').waitFor();
        await p.waitForTimeout(3000);
        await p.locator('iframe[src*="/g/"]').scrollIntoViewIfNeeded();
        await shot(p, 'home');
        await frame().locator('.cta').first().click();
        await p.keyboard.down('d');
        await p.waitForTimeout(900);
        await shot(p, 'play');
        await context.close();
    };
    await Promise.all([maze(), runner()]);
}
(async () => {
    const browser = await chromium.launch();
    await size(browser, '390', { width: 390, height: 844 });
    await size(browser, '1440', { width: 1440, height: 900 });
    await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
