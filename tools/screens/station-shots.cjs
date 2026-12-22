#!/usr/bin/env node
/**
 * Trạm 9KShip (/chip/station): screenshots of the station new, half mended and nearly finished, at
 * 390×844 and 1440×900, then "Chip nhờ", the starter kit and the level-up screen (docs/nghiep-vu/75-sua-tram-9kship.md). Made-up player, offline.
 *
 *   npx next start -p 3086 &
 *   SHOT_BASE=http://localhost:3086 node tools/screens/station-shots.cjs <out-dir>
 */
const { chromium } = require('playwright');
const path = require('node:path');
const fs = require('node:fs');
const { open, progress } = require('./mock-player.cjs');

const BASE = process.env.SHOT_BASE || 'http://localhost:3086';
const out = process.argv[2];
if (!out) throw new Error('usage: station-shots.cjs <out-dir>');
fs.mkdirSync(out, { recursive: true });

const who = (totalXp, gamesPlayed, personalBests, done, have, target) => ({
    done,
    percent: Math.floor((have * 100) / target),
    over: { progress: { totalXp, stats: { gamesPlayed, personalBests, qualifiedReferrals: 0, challengeDays: gamesPlayed ? 1 : 0 } }, journey: { have, target, stamps: done ? [{ id: 41, stage: 1, completedAt: '2026-12-22T06:00:00.000Z' }] : [] } },
});
const STAGES = {
    new: who(0, 0, 0, 0, 0, 1500),
    half: who(540, 7, 2, 0, 520, 1500), // lights, radio, telescope, workbench, window
    kit: who(620, 8, 3, 0, 800, 1500), // 25 %, 50 % and one challenge day: the starter kit is ready
    late: who(2050, 24, 9, 1, 390, 600), // all but the car bay
    done: who(2600, 31, 12, 2, 0, 1200),
};
const SIZES = { 390: [390, 844], 1440: [1440, 900] };
const ONLY = process.argv[3]; // part of a name: take just those
const SHOTS = [
    ...['new', 'half', 'late'].flatMap((s) => [[s, '390'], [s, '1440'], [s, '390', { full: true }]]),
    ['half', '390', { dark: true }],
    ['half', '1440', { dark: true }],
    ['done', '1440'],
    ['half', '390', { lang: 'ar' }],
    ['half', '1440', { lang: 'ru' }],
    ['half', '390', { piece: 'telescope' }],
    ...['390', '1440'].flatMap((size) => [
        ['half', size, { path: '/chip', look: 'chip-asks', name: 'asks-chip' }],
        ['half', size, { path: '/', look: 'chip-asks', name: 'asks-home' }],
        ['half', size, { look: 'starter-kit', name: 'kit-closed' }],
        ['kit', size, { look: 'starter-kit', kit: 1650, name: 'kit-opening' }],
        ['kit', size, { look: 'starter-kit', kit: 3200, name: 'kit-open' }],
        ['half', size, { level: true, name: 'level-up' }],
        ['kit', size, { look: 'logbook', name: 'logbook' }],
        ['late', size, { look: 'logbook', name: 'logbook-news' }],
        ['late', size, { look: 'logbook', news: true, name: 'news' }],
        ['late', size, { piece: 'telescope', compare: true, name: 'compare' }],
        ['half', size, { pin: 'star-map', name: 'pin' }],
        ['half', size, { look: 'ask-lamp', name: 'lamp-off' }],
        ['half', size, { look: 'ask-lamp', lamp: true, name: 'lamp-on' }],
        ['half', size, { look: 'ask-lamp', lamp: true, dark: true, name: 'lamp-on' }],
        ['half', size, { look: 'ask-lamp', lang: 'ar', name: 'lamp-off' }],
        ['half', size, { path: '/chip', look: 'ask-lamp', name: 'lamp-chip' }],
    ]),
];
const first = (kind, id, gameSlug, title, day) => ({ kind, id, gameSlug, title, at: `2026-12-${day}T05:00:00Z` });
const FIRSTS = [
    first('game', 'puzzle', 'g9k-gap-chuoi', 'Gấp Chuỗi', 19),
    first('skill', 'LOGIC', 'g9k-gap-chuoi', 'Gấp Chuỗi', 19),
    first('game', 'arcade', 'g9k-ban-sao', 'Bắn sao', 20),
    first('skill', 'REFLEX', 'g9k-ban-sao', 'Bắn sao', 20),
    first('skill', 'MATH', 'g9k-tinh-nham', 'Tính nhẩm 60 giây', 21),
    first('game', '2048', 'g9k-2048', 'Ghép số 2048', 22),
];
const NEWS = [{ stage: 1, completedAt: '2026-12-22T06:00:00.000Z', firsts: FIRSTS, bests: 9, bestGames: [{ gameSlug: 'g9k-2048', title: 'Ghép số 2048' }, { gameSlug: 'g9k-gap-chuoi', title: 'Gấp Chuỗi' }] }];
const DAY = {
    challenge: { day: '2026-12-22', gameSlug: 'g9k-gap-chuoi', goal: 'ROUNDS', target: 3, skill: 'LOGIC' },
    game: { id: 'g9k-gap-chuoi', title: 'Gấp Chuỗi', image: '/g/covers/chain-fold.png', category: 'puzzle' },
    progress: { rounds: 1, playMs: 0, bestScore: null, done: false },
    week: null,
    streak: null,
};

/** Say this device last celebrated level 1, then answer as level 3 for its own player. */
async function levelUp(page) {
    const id = await page.evaluate(
        () =>
            new Promise((done) => {
                const o = indexedDB.open('game9k');
                o.onsuccess = () => {
                    const tx = o.result.transaction('identity');
                    const g = tx.objectStore('identity').get('guest');
                    g.onsuccess = () => done(g.result.playerId);
                };
            })
    );
    const me = (level, totalXp) => ({ ...progress(id), level, totalXp, stats: { gamesPlayed: 7, personalBests: 2, qualifiedReferrals: 0, challengeDays: 1 } });
    await page.route('**/api/player/me', (r) => r.fulfill({ json: me(2, 380) }));
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForTimeout(400);
    await page.route('**/api/player/me', (r) => r.fulfill({ json: me(3, 540) }));
    await page.reload({ waitUntil: 'networkidle' });
    await page.getByTestId('level-up').waitFor();
}

(async () => {
    const browser = await chromium.launch();
    const one = async ([stage, size, o = {}]) => {
        const s = STAGES[stage];
        const { page, errors } = await open(browser, BASE, `${o.lang ? `/${o.lang}` : ''}${o.path ?? '/chip/station'}`, SIZES[size], !!o.dark, s.done, s.percent, { ...s.over, daily: DAY, firsts: FIRSTS, news: NEWS });
        if (o.look) {
            const box = page.getByTestId(o.look);
            await box.waitFor();
            await box.evaluate((e) => window.scrollTo(0, e.getBoundingClientRect().top + window.scrollY - 110));
        }
        if (o.kit) {
            await page.getByRole('button', { name: 'Mở vali' }).click();
            await page.waitForTimeout(o.kit);
        }
        if (o.lamp) await page.getByRole('button', { name: 'Nối dây' }).click();
        if (o.news) {
            await page.getByRole('button', { name: /Bản tin Hành trình/ }).click();
            await page.getByTestId('journey-news').waitFor();
        }
        if (o.pin) {
            await page.locator(`button[data-piece=${o.pin}]`).click();
            await page.getByRole('button', { name: 'Ghim món này' }).click();
        }
        if (o.piece) await page.locator(`button[data-piece=${o.piece}]`).click();
        if (o.compare) {
            await page.getByRole('button', { name: 'Trước và sau' }).click();
            await page.getByTestId('before-after').evaluate((e) => e.scrollIntoView({ block: 'center' }));
        }
        if (o.level) await levelUp(page);
        await page.waitForTimeout(o.kit ? 0 : 900);
        const name = ['station', stage, size, o.full && 'full', o.dark && 'dark', o.lang, o.piece, o.name].filter(Boolean).join('-');
        await page.screenshot({ path: path.join(out, `${name}.png`), fullPage: !!o.full });
        const wide = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        console.log(name, await page.getByTestId('station-count').innerText({ timeout: 500 }).catch(() => ''), wide > 0 ? `SIDEWAYS ${wide}` : '', errors.join(' | '));
        await page.close();
    };
    const queue = SHOTS.filter(([stage, , o = {}]) => !ONLY || `${stage}-${o.name ?? ''}`.includes(ONLY));
    await Promise.all([0, 1, 2].map(async () => { while (queue.length) await one(queue.shift()); }));
    await browser.close();
})();
