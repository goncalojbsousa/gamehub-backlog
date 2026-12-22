#!/usr/bin/env node
/**
 * The station's window (docs/nghiep-vu/78-cua-so-tram-theo-chang.md): one screenshot of every scene in
 * the room at 390×844 and 1440×900, with the window's card open. Made-up player, offline. Scenes
 * of stages that are not released yet are opened through the device's own memory, for the picture only.
 *
 *   npx next start -p 3086 &
 *   SHOT_BASE=http://localhost:3086 node tools/screens/window-shots.cjs <out-dir> [scene]
 */
const { chromium } = require('playwright');
const path = require('node:path');
const fs = require('node:fs');
const { open } = require('./mock-player.cjs');

const BASE = process.env.SHOT_BASE || 'http://localhost:3086';
const [out, only] = process.argv.slice(2);
if (!out) throw new Error('usage: window-shots.cjs <out-dir> [scene]');
fs.mkdirSync(out, { recursive: true });
const STAGES = ['earth', 'moon', 'mars', 'venus', 'mercury', 'jupiter', 'saturn', 'uranus', 'neptune', 'sun'];
const SIZES = { 390: [390, 844], 1440: [1440, 900] };
const EXTRA = [['moon', '390', { lang: 'ar' }], ['moon', '390', { dark: true }], ['moon', '1440', { dark: true }], ['sun', '390', { card: true }]];

(async () => {
    const browser = await chromium.launch();
    const one = async ([id, size, o = {}]) => {
        const reached = STAGES.indexOf(id) + 1;
        const over = { progress: { totalXp: 2050, stats: { gamesPlayed: 24, personalBests: 9, qualifiedReferrals: 0, challengeDays: 1 } }, journey: { have: 120, target: 600 }, firsts: [] };
        const { page, errors } = await open(browser, BASE, `${o.lang ? `/${o.lang}` : ''}/chip/station`, SIZES[size], !!o.dark, Math.min(1, reached - 1), 20, over);
        if (reached > 2) {
            await page.evaluate(
                (n) => new Promise((done) => {
                    const db = indexedDB.open('game9k');
                    db.onsuccess = () => {
                        const tx = db.result.transaction(['identity', 'meta'], 'readwrite');
                        const g = tx.objectStore('identity').get('guest');
                        g.onsuccess = () => tx.objectStore('meta').put({ key: `chipWindow:${g.result.playerId}`, value: { reached: n, pick: null } });
                        tx.oncomplete = () => done();
                    };
                }),
                reached
            );
            await page.reload({ waitUntil: 'networkidle' });
        }
        await page.locator('button[data-piece=window]').click();
        await page.getByTestId('window-scenes').waitFor();
        if (o.card) await page.getByTestId('window-scenes').evaluate((e) => window.scrollTo(0, e.getBoundingClientRect().top + window.scrollY - 110));
        else await page.evaluate(() => window.scrollTo(0, 0));
        await page.waitForTimeout(900);
        const name = ['window', id, size, o.lang, o.dark && 'dark', o.card && 'card'].filter(Boolean).join('-');
        await page.screenshot({ path: path.join(out, `${name}.png`) });
        const wide = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        console.log(name, await page.getByTestId('window-scenes').getAttribute('data-scene'), wide > 0 ? `SIDEWAYS ${wide}` : '', errors.join(' | '));
        await page.close();
    };
    const queue = [...STAGES.flatMap((id) => Object.keys(SIZES).map((s) => [id, s])), ...EXTRA].filter(([id]) => !only || id === only);
    await Promise.all([0, 1, 2].map(async () => { while (queue.length) await one(queue.shift()); }));
    await browser.close();
})();
