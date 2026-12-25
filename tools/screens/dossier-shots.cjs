#!/usr/bin/env node
/**
 * G4/G5 screenshots with made-up numbers (docs/nghiep-vu/57-ho-so-ra-mat-va-link-studio.md),
 * offline: a signed-in studio member, the dossier API and the studio-link API are answered here.
 *   node tools/screens/dossier-shots.cjs <out-dir>
 * Base URL: SHOT_BASE (default http://localhost:3005). Prints <h1>, sideways overflow and
 * buttons under 44px for each shot.
 */
const { chromium } = require('playwright');
const path = require('node:path');
const fs = require('node:fs');

const BASE = process.env.SHOT_BASE || 'http://localhost:3005';
const SLUG = 'st-1a2b3c4d';
const session = { user: { id: '00000000-0000-4000-8000-000000000001', name: 'Studio', email: null }, expires: '2099-01-01T00:00:00.000Z' };
const dossier = {
    game: { slug: SLUG, title: 'Đảo Ghép Chữ', category: 'puzzle', image: '', studioName: 'Studio Mây Xanh', trialStartedAt: '2026-11-02T03:00:00.000Z', shelf: 'SHELF', playPath: `/play/${SLUG}` },
    measuredAt: '2026-12-20T02:15:00.000Z',
    from: '2026-11-22',
    to: '2026-12-19',
    k: 20,
    figures: [
        { key: 'players', value: 1284, base: 1284 },
        { key: 'sessions', value: 3127, base: 1284 },
        { key: 'loads', value: 4410, base: 1284 },
        { key: 'rounds', value: 9852, base: 1284 },
        { key: 'minutesPerPlayer', value: 11.4, base: 1284 },
        { key: 'over3Pct', value: 46, base: 3127 },
        { key: 'd1Pct', value: 31, base: 1102 },
        { key: 'd7Pct', value: 12, base: 806 },
        { key: 'crashFreePct', value: null, base: null },
    ],
    quality: { q: 68, p: 72, computedOn: '2026-12-19', sessions: 3127, enough: true },
    verification: {
        buildVersion: '1.2.0',
        verifiedAt: '2026-12-05T09:00:00.000Z',
        signers: [
            { label: 'TS. Thiết kế game', signedAt: '2026-12-04T08:00:00.000Z' },
            { label: 'TS. Tâm lý học trẻ em', signedAt: '2026-12-05T09:00:00.000Z' },
        ],
    },
    decision: {
        decision: 'EXPAND',
        reason: 'Người chơi mới hiểu luật trong màn đầu, D1 vượt ngưỡng của thể loại. Nên thêm màn khó dần ở bản sau.',
        decidedAt: '2026-12-12T10:00:00.000Z',
        rows: [
            { key: 'd1Pct', value: 31, threshold: 25, pass: true },
            { key: 'd7Pct', value: 12, threshold: 8, pass: true },
            { key: 'playMin', value: 11.4, threshold: 3, pass: true },
            { key: 'loadSec', value: 2.1, threshold: 5, pass: true },
        ],
    },
    rounds: [
        {
            version: '1.3',
            title: 'Thêm 40 màn và chế độ hai người',
            status: 'BUILDING',
            openedAt: '2026-12-08T00:00:00.000Z',
            closedAt: null,
            milestones: [
                { position: 1, deliverable: '20 màn mới, có bản chơi thử', dueOn: '2026-12-15', status: 'ACCEPTED', acceptedAt: '2026-12-14T00:00:00.000Z', evidenceUrl: 'https://example.com/build-1' },
                { position: 2, deliverable: '20 màn còn lại', dueOn: '2027-01-10', status: 'SUBMITTED', acceptedAt: null, evidenceUrl: null },
                { position: 3, deliverable: 'Chế độ hai người trên một máy', dueOn: '2027-02-01', status: 'PLANNED', acceptedAt: null, evidenceUrl: null },
            ],
        },
    ],
    via: { opens: 412, sessions: 268, playMin: 2730.5 },
};
const via = {
    available: true,
    from: '2026-11-22',
    to: '2026-12-19',
    k: 20,
    studios: [
        {
            id: 's1',
            name: 'Studio Mây Xanh',
            code: 'k3m9q2xa',
            games: [
                { slug: SLUG, title: 'Đảo Ghép Chữ', link: `https://game9k.com/play/${SLUG}?via=k3m9q2xa`, opens: 412, sessions: 268, playMin: 2730.5, minPerSession: 10.2 },
                { slug: 'st-9f8e7d6c', title: 'Thợ Xây Cầu', link: 'https://game9k.com/play/st-9f8e7d6c?via=k3m9q2xa', opens: 37, sessions: null, playMin: null, minPerSession: null },
            ],
        },
    ],
};

async function shot(browser, out, route, name, [w, h], { full = false, print = false } = {}) {
    const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.route(/^https?:\/\/(?!localhost|127\.0\.0\.1)/, (r) => r.abort());
    await page.route('**/api/auth/session', (r) => r.fulfill({ json: session }));
    await page.route(`**/api/studio/games/${SLUG}/dossier`, (r) => r.fulfill({ json: dossier }));
    await page.route('**/api/studio/insights/via', (r) => r.fulfill({ json: via }));
    await page.route('**/api/studio/insights', (r) => r.fulfill({ json: { available: false, days: 28, from: '2026-11-22', to: '2026-12-19', k: 10, categories: [], hours: { cells: [], byHour: [], byDow: [] }, own: [] } }));
    await page.goto(BASE + route, { waitUntil: 'networkidle' }).catch(() => {});
    await page.waitForTimeout(1500);
    if (print) await page.emulateMedia({ media: 'print' });
    const file = path.join(out, `${name}.png`);
    if (route.includes('insights') && !full) {
        await page.locator('#studio-link').scrollIntoViewIfNeeded();
        await page.waitForTimeout(300);
    }
    await page.screenshot({ path: file, fullPage: full });
    const report = await page.evaluate(() => {
        const wide = document.documentElement.scrollWidth > window.innerWidth;
        const small = [...document.querySelectorAll('main a, main button, main input')]
            .filter((e) => e.offsetParent && !e.closest('nav, footer'))
            .filter((e) => e.getBoundingClientRect().height < 44)
            .map((e) => `${e.tagName.toLowerCase()} "${(e.textContent || e.value || '').trim().slice(0, 30)}" ${Math.round(e.getBoundingClientRect().height)}px`);
        return { wide, small, h1: document.querySelector('h1')?.textContent };
    });
    console.log(`${name} | h1: ${report.h1} | overflow: ${report.wide} | <44px: ${report.small.join('; ') || 'none'} | ${errors.length ? 'errors: ' + errors.join(' ; ') : 'no errors'}`);
    await page.close();
}

(async () => {
    const out = process.argv[2];
    if (!out) throw new Error('usage: dossier-shots.cjs <out-dir>');
    fs.mkdirSync(out, { recursive: true });
    const browser = await chromium.launch();
    const d = `/studio/games/${SLUG}/dossier`;
    await shot(browser, out, d, '57-ho-so-390', [390, 844], { full: true });
    await shot(browser, out, d, '57-ho-so-1440', [1440, 900], { full: true });
    await shot(browser, out, d, '57-ho-so-mau-in', [794, 1123], { full: true, print: true });
    await shot(browser, out, '/studio/insights', '57-link-rieng-390', [390, 844]);
    await shot(browser, out, '/studio/insights', '57-link-rieng-1440', [1440, 900]);
    await browser.close();
})();
