#!/usr/bin/env node
/**
 * Trạm 9KShip (/chip/station): screenshots of the station new, half mended and nearly finished, at
 * 390×844 and 1440×900 (docs/nghiep-vu/75-sua-tram-9kship.md). Made-up player, offline.
 *
 *   npx next start -p 3086 &
 *   SHOT_BASE=http://localhost:3086 node tools/screens/station-shots.cjs <out-dir>
 */
const { chromium } = require('playwright');
const path = require('node:path');
const fs = require('node:fs');
const { open } = require('./mock-player.cjs');

const BASE = process.env.SHOT_BASE || 'http://localhost:3086';
const out = process.argv[2];
if (!out) throw new Error('usage: station-shots.cjs <out-dir>');
fs.mkdirSync(out, { recursive: true });

const who = (totalXp, gamesPlayed, personalBests, done, have, target) => ({
    done,
    percent: Math.floor((have * 100) / target),
    over: { progress: { totalXp, stats: { gamesPlayed, personalBests, qualifiedReferrals: 0 } }, journey: { have, target } },
});
const STAGES = {
    new: who(0, 0, 0, 0, 0, 1500),
    half: who(540, 7, 2, 0, 520, 1500), // lights, radio, telescope, workbench, window
    late: who(2050, 24, 9, 1, 390, 600), // all but the car bay
    done: who(2600, 31, 12, 2, 0, 1200),
};
const SIZES = { 390: [390, 844], 1440: [1440, 900] };
const SHOTS = [
    ...['new', 'half', 'late'].flatMap((s) => [[s, '390'], [s, '1440'], [s, '390', { full: true }]]),
    ['half', '390', { dark: true }],
    ['half', '1440', { dark: true }],
    ['done', '1440'],
    ['half', '390', { lang: 'ar' }],
    ['half', '1440', { lang: 'ru' }],
    ['half', '390', { piece: 'telescope' }],
];

(async () => {
    const browser = await chromium.launch();
    const one = async ([stage, size, o = {}]) => {
        const s = STAGES[stage];
        const { page, errors } = await open(browser, BASE, `${o.lang ? `/${o.lang}` : ''}/chip/station`, SIZES[size], !!o.dark, s.done, s.percent, s.over);
        if (o.piece) await page.locator(`button[data-piece=${o.piece}]`).click();
        await page.waitForTimeout(900);
        const name = ['station', stage, size, o.full && 'full', o.dark && 'dark', o.lang, o.piece].filter(Boolean).join('-');
        await page.screenshot({ path: path.join(out, `${name}.png`), fullPage: !!o.full });
        const wide = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        console.log(name, await page.getByTestId('station-count').innerText(), wide > 0 ? `SIDEWAYS ${wide}` : '', errors.join(' | '));
        await page.close();
    };
    const queue = [...SHOTS];
    await Promise.all([0, 1, 2].map(async () => { while (queue.length) await one(queue.shift()); }));
    await browser.close();
})();
