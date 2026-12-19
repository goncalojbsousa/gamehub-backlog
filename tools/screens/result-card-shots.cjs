#!/usr/bin/env node
/**
 * Chip hoa tiêu (docs/nghiep-vu/49-chip-hoa-tieu.md): the result card at 390×844 and 1440×900,
 * three steps each: a record close at hand, today's challenge, a break reminder. Offline: every
 * request off localhost is aborted; /api/daily is answered here. Rounds end through the SDK
 * message an own game sends (g9k:round_end), so the card is the real one.
 *
 *   npx next start -p 3005 &
 *   SHOT_BASE=http://localhost:3005 node tools/screens/result-card-shots.cjs <out-dir>
 *
 * Writes chip-hoa-tieu-{390,1440}-{ky-luc,thu-thach,nghi}.png at deviceScaleFactor 2.
 */
const { chromium } = require('playwright');
const path = require('node:path');
const fs = require('node:fs');

const BASE = process.env.SHOT_BASE || 'http://localhost:3005';
const out = process.argv[2];
if (!out) throw new Error('usage: result-card-shots.cjs <out-dir>');
fs.mkdirSync(out, { recursive: true });

const GAME = '/play/g9k-2048';
const SIZES = [
    { name: '390', viewport: { width: 390, height: 844 } },
    { name: '1440', viewport: { width: 1440, height: 900 } },
];
const DAILY = {
    challenge: { day: '2026-12-19', gameSlug: 'g9k-tinh-nham', goal: 'PLAY_MINUTES', target: 3, skill: null },
    game: { id: 'g9k-tinh-nham', title: 'Tính nhẩm 60 giây', image: '', category: 'math' },
    progress: { rounds: 0, playMs: 0, bestScore: null, done: false },
    week: null,
    streak: null,
};

async function page(browser, viewport, { daily = false, clock = false } = {}) {
    const context = await browser.newContext({ viewport, deviceScaleFactor: 2, locale: 'vi-VN' });
    const p = await context.newPage();
    p.on('pageerror', (e) => console.error('pageerror', e.message));
    if (clock) await p.clock.install();
    await p.route(/^https?:\/\/(?!localhost|127\.0\.0\.1)/, (r) => r.abort());
    await p.route('**/api/auth/session', (r) => r.fulfill({ contentType: 'application/json', body: 'null' }));
    await p.route('**/api/daily', (r) => (daily ? r.fulfill({ contentType: 'application/json', body: JSON.stringify(DAILY) }) : r.fulfill({ status: 503, body: '' })));
    await p.goto(BASE + GAME, { waitUntil: 'load', timeout: 60_000 });
    // The game frame posts its rounds once it is there.
    await p.locator('iframe[src*="/g/"]').waitFor({ timeout: 30_000 });
    await p.waitForTimeout(2000);
    return { context, p };
}

async function endRound(p, score) {
    const frame = p.frames().find((f) => f.url().includes('/g/'));
    if (!frame) throw new Error('no game frame');
    await frame.evaluate((s) => parent.postMessage({ type: 'g9k:round_end', score: s }, '*'), score);
    await p.locator('[data-testid=chip-navigator-line]').waitFor({ timeout: 15_000 });
    await p.waitForTimeout(500);
}

async function shot(p, file) {
    await p.screenshot({ path: path.join(out, file) });
    const step = await p.locator('[data-testid=chip-navigator]').getAttribute('data-step');
    console.log(file, step, (await p.locator('[data-testid=chip-navigator-line]').textContent())?.trim());
}

(async () => {
    const browser = await chromium.launch();
    for (const size of SIZES) {
        // 1. Kỷ lục sắp phá: 1 000 then 900 (10% short).
        {
            const { context, p } = await page(browser, size.viewport);
            await endRound(p, 1000);
            await p.locator('[data-testid=result-play-again]').click();
            await p.waitForTimeout(800);
            await endRound(p, 900);
            await shot(p, `chip-hoa-tieu-${size.name}-ky-luc.png`);
            await context.close();
        }
        // 2. Thử thách ngày chưa chơi: a first round, nothing to beat yet.
        {
            const { context, p } = await page(browser, size.viewport, { daily: true });
            await endRound(p, 640);
            await shot(p, `chip-hoa-tieu-${size.name}-thu-thach.png`);
            await context.close();
        }
        // 3. Nhắc nghỉ: 46 minutes of continuous play on a fake clock.
        {
            const { context, p } = await page(browser, size.viewport, { clock: true });
            await p.clock.runFor(46 * 60_000);
            await endRound(p, 300);
            await shot(p, `chip-hoa-tieu-${size.name}-nghi.png`);
            await context.close();
        }
    }
    await browser.close();
})().catch((e) => {
    console.error(e);
    process.exit(1);
});
