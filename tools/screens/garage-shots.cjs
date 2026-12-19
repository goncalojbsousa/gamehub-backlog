#!/usr/bin/env node
/**
 * Garage của Chip (/chip/garage): screenshots at 390×844 and 1440×900, light and dark, with a
 * made-up player so the vehicles show their parts (docs/nghiep-vu/44, PR #195). Offline: every
 * request off localhost is aborted; /api/player/me and /api/journey are answered here.
 *
 *   npx next start -p 3086 &
 *   SHOT_BASE=http://localhost:3086 node tools/screens/garage-shots.cjs docs/brand/chip-items
 *
 * Writes garage-{390,1440}-{sang,toi}.png (tab Chip), garage-…-tau.png (tab 9KShip, stage 7 done:
 * six parts fitted), garage-390-sang-building.png (stage 1 at 60 %: 9KShip still in its yard)
 * and garage-390-sang-{car,plow}.png (9KCar and 9KPlow on the stage).
 */
const { chromium } = require('playwright');
const path = require('node:path');
const fs = require('node:fs');

const BASE = process.env.SHOT_BASE || 'http://localhost:3086';
const out = process.argv[2];
if (!out) throw new Error('usage: garage-shots.cjs <out-dir>');
fs.mkdirSync(out, { recursive: true });

const progress = (playerId) => ({
    playerId,
    status: 'GUEST',
    totalXp: 2600,
    level: 4,
    currentStreak: 4,
    longestStreak: 8,
    lastActiveDay: '2026-12-19',
    today: { day: '2026-12-19', rounds: 3, playMs: 600000, challengeDone: false },
    stats: { gamesPlayed: 12, personalBests: 6, qualifiedReferrals: 0 },
});
const journey = (done, percent) => ({
    ship: { kind: 'solo', groupId: null, name: null, family: false, members: 1 },
    xp: 2600,
    done,
    current: done + 1,
    have: percent * 10,
    target: 1000,
    percent,
    waiting: false,
    expected: null,
    stamps: [],
    moments: [],
});

/** Open the page as a registered guest whose journey is at `done` stages, `percent` into the next. */
async function open(browser, [w, h], dark, done, percent) {
    const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2, colorScheme: dark ? 'dark' : 'light' });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.route(/^https?:\/\/(?!localhost|127\.0\.0\.1)/, (r) => r.abort());
    await page.route('**/api/auth/session', (r) => r.fulfill({ json: {} }));
    await page.route('**/api/player/me', (r) => r.fulfill({ json: progress('shot') }));
    await page.route('**/api/journey', (r) => r.fulfill({ json: journey(done, percent) }));
    await page.addInitScript((d) => localStorage.setItem('darkMode', String(d)), dark);
    await page.goto(`${BASE}/chip/garage`, { waitUntil: 'networkidle' }).catch(() => {});
    // Mark this device's guest as registered, so the page asks the (mocked) journey, then reload.
    await page.evaluate(
        () =>
            new Promise((done) => {
                const open = indexedDB.open('game9k');
                open.onsuccess = () => {
                    const db = open.result;
                    const tx = db.transaction('identity', 'readwrite');
                    const store = tx.objectStore('identity');
                    const get = store.get('guest');
                    get.onsuccess = () => {
                        if (get.result) store.put({ ...get.result, registeredAt: '2026-12-01T00:00:00.000Z' });
                    };
                    tx.oncomplete = () => done();
                    tx.onerror = () => done();
                };
                open.onerror = () => done();
            })
    );
    await page.reload({ waitUntil: 'networkidle' }).catch(() => {});
    await page.waitForTimeout(1200);
    return { page, errors };
}

async function tab(page, name) {
    await page.getByRole('tab', { name, exact: true }).first().click();
    await page.waitForTimeout(400);
}
async function wear(page, name) {
    const b = page.getByRole('button', { name: new RegExp(name) }).first();
    if (await b.count()) {
        await b.click();
        await page.waitForTimeout(400);
    }
}

(async () => {
    const browser = await chromium.launch();
    const report = [];
    const shot = async (page, name, full) => {
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.waitForTimeout(200);
        await page.screenshot({ path: path.join(out, name), fullPage: !!full });
        report.push(name);
    };
    for (const [size, wh] of [
        ['390', [390, 844]],
        ['1440', [1440, 900]],
    ]) {
        for (const dark of [false, true]) {
            const tone = dark ? 'toi' : 'sang';
            const { page, errors } = await open(browser, wh, dark, 7, 40);
            await shot(page, `garage-${size}-${tone}.png`, true);
            await tab(page, '9KShip');
            await shot(page, `garage-${size}-${tone}-tau.png`);
            if (errors.length) console.log(size, tone, 'page errors:', errors);
            await page.close();
        }
    }
    // Stage 1, 60 %: two of the four hull steps done.
    {
        const { page } = await open(browser, [390, 844], false, 0, 60);
        await tab(page, '9KShip');
        await shot(page, 'garage-390-sang-building.png');
        await page.close();
    }
    // 9KCar (stage 2 done) and 9KPlow (tried on: the snow-plough rounds live on the device).
    {
        const { page } = await open(browser, [390, 844], false, 7, 40);
        await tab(page, 'Xe');
        await wear(page, '9KCar');
        await shot(page, 'garage-390-sang-car.png');
        await wear(page, '9KPlow');
        await shot(page, 'garage-390-sang-plow.png');
        await page.close();
    }
    await browser.close();
    console.log('wrote', report.join(', '));
})();
