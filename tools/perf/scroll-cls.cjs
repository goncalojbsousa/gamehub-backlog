#!/usr/bin/env node
/**
 * CLS while scrolling a page (K-1), against a running build:
 *   npx next start -p 3078 &  node tools/perf/scroll-cls.cjs [path] [WxH ...]
 *
 * Opens the page cold, waits for it to settle, scrolls down 2,000px in 250px
 * steps (wheel, like a person: no `hadRecentInput` exemption for scrolling),
 * and prints CLS (session windows, as web-vitals counts it) and the largest
 * shifts with the element that moved. Median of RUNS (default 3).
 * Defaults: path "/", sizes 1440x900 and 390x844. Base URL: VITALS_BASE (default http://localhost:3078).
 * CPU=4 slows the CPU 4x and SETTLE=0 starts scrolling as soon as the HTML is
 * parsed: a re-order that lands late (slow phone, slow IndexedDB) then happens
 * on screen, which is how K-1 showed up.
 * FAKE_DAILY=1 answers /api/daily with a challenge, as production does: a
 * local build without a database gets an error there, and the home page's
 * daily card then folds from its placeholder to nothing (a shift that only
 * exists on the test machine).
 */
const { chromium } = require('playwright');

const BASE = process.env.VITALS_BASE || 'http://localhost:3078';
const RUNS = Number(process.env.RUNS || 3);
const CPU = Number(process.env.CPU || 1);
const SETTLE = Number(process.env.SETTLE ?? 3000);
const FAKE_DAILY = process.env.FAKE_DAILY === '1';
const DAILY = {
    challenge: { day: '2026-12-20', gameSlug: 'g9k-sudoku', goal: 'ROUNDS', target: 3, skill: 'LOGIC' },
    game: { id: 'g9k-sudoku', title: 'Sudoku', image: '/g/covers/sudoku.webp', category: 'puzzle' },
    progress: null,
    week: null,
    streak: null,
};
const args = process.argv.slice(2);
const route = args.find((a) => a.startsWith('/')) || '/';
const sizes = args.filter((a) => /^\d+x\d+$/.test(a));
if (!sizes.length) sizes.push('1440x900', '390x844');

async function once(browser, width, height) {
    const phone = width < 600;
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1, isMobile: phone, hasTouch: phone });
    const page = await context.newPage();
    if (FAKE_DAILY) await page.route('**/api/daily', (r) => r.fulfill({ json: DAILY }));
    if (CPU > 1) await (await context.newCDPSession(page)).send('Emulation.setCPUThrottlingRate', { rate: CPU });
    await page.addInitScript(() => {
        window.__shifts = [];
        new PerformanceObserver((list) => {
            for (const e of list.getEntries()) {
                if (e.hadRecentInput) continue;
                const src = e.sources?.[0]?.node;
                const where = src ? (src.closest?.('section[aria-labelledby]')?.getAttribute('aria-labelledby') ?? src.nodeName) : '';
                window.__shifts.push({ t: e.startTime, v: e.value, where });
            }
        }).observe({ type: 'layout-shift', buffered: true });
    });
    await page.goto(BASE + route, { waitUntil: SETTLE ? 'load' : 'domcontentloaded', timeout: 120000 });
    await page.waitForTimeout(SETTLE);
    for (let y = 0; y < 2000; y += 250) {
        await page.mouse.move(width / 2, height / 2);
        await page.mouse.wheel(0, 250);
        await page.waitForTimeout(250);
    }
    await page.waitForTimeout(2000);
    const shifts = await page.evaluate(() => window.__shifts);
    await context.close();
    // web-vitals: largest session window (gap < 1 s, window < 5 s).
    let best = 0;
    let sum = 0;
    let first = 0;
    let last = 0;
    for (const s of shifts) {
        if (sum && (s.t - last > 1000 || s.t - first > 5000)) {
            sum = 0;
        }
        if (!sum) first = s.t;
        sum += s.v;
        last = s.t;
        best = Math.max(best, sum);
    }
    return { cls: best, top: [...shifts].sort((a, b) => b.v - a.v).slice(0, 3) };
}

(async () => {
    const browser = await chromium.launch();
    for (const size of sizes) {
        const [w, h] = size.split('x').map(Number);
        const runs = [];
        for (let i = 0; i < RUNS; i++) runs.push(await once(browser, w, h));
        runs.sort((a, b) => a.cls - b.cls);
        const mid = runs[Math.floor(runs.length / 2)];
        console.log(`${route} @${size}: CLS ${mid.cls.toFixed(3)} (runs ${runs.map((r) => r.cls.toFixed(3)).join(', ')})`);
        for (const s of mid.top) console.log(`  ${s.v.toFixed(3)} at ${Math.round(s.t)} ms in ${s.where}`);
    }
    await browser.close();
})();
