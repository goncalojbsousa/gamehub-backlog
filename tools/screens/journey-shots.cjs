#!/usr/bin/env node
/**
 * Hệ Mặt Trời đẹp (docs/research/he-mat-troi-dep.md): screenshots of the journey pages in 2D and,
 * after "Xem 3D", in 3D, at 390×844 and 1440×900, and the frame rate of each 3D scene at
 * 390×844, 820×1180 and 1440×900. Also counts the image bytes a page loads before any tap.
 *
 *   npx next start -p 3078 &
 *   SHOT_BASE=http://localhost:3078 node tools/screens/journey-shots.cjs <out-dir> [tag]
 *
 * Headless Chromium draws WebGL in software (SwiftShader) on the CPU: its frame rate is a floor
 * for comparing two versions on the same machine, not what a phone's GPU gives.
 */
const { chromium } = require('playwright');
const path = require('node:path');
const fs = require('node:fs');

const BASE = process.env.SHOT_BASE || 'http://localhost:3078';
const [out, tag = 'now'] = process.argv.slice(2);
if (!out) throw new Error('usage: journey-shots.cjs <out-dir> [tag]');
fs.mkdirSync(out, { recursive: true });

const PAGES = [
    ['journey', '/journey'],
    ['passport', '/journey#passport'],
    ['system', '/journey/system'],
    ['lab', '/journey/system/lab'],
    ['earth', '/journey/earth'],
];
const SHOT_SIZES = { phone: [390, 844], desktop: [1440, 900] };
const FPS_SIZES = { phone: [390, 844], tablet: [820, 1180], desktop: [1440, 900] };

async function open(browser, w, h, route) {
    const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
    const errors = [];
    let imageBytes = 0;
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('response', async (r) => {
        if (r.request().resourceType() !== 'image') return;
        const len = Number(r.headers()['content-length'] || 0) || (await r.body().catch(() => Buffer.alloc(0))).length;
        imageBytes += len;
    });
    await page.route(/^https?:\/\/(?!localhost|127\.0\.0\.1)/, (r) => r.abort());
    await page.route('**/api/auth/session', (r) => r.fulfill({ contentType: 'application/json', body: 'null' })); // signed out: NextAuth reads {} as a session
    await page.goto(BASE + route, { waitUntil: 'networkidle' }).catch(() => {});
    await page.waitForTimeout(1500);
    return { page, errors, images: () => imageBytes };
}

async function scrollTo(page, route) {
    if (route.includes('#')) await page.locator(route.slice(route.indexOf('#'))).scrollIntoViewIfNeeded().catch(() => {});
}

/** Tap the first "Xem 3D" and wait for the scene. */
async function open3d(page) {
    const btn = page.getByRole('button', { name: /Xem 3D/ }).first();
    if (!(await btn.count())) return false;
    await btn.scrollIntoViewIfNeeded();
    await btn.click();
    await page.waitForSelector('canvas[data-engine], div[role="img"] canvas', { timeout: 15000 }).catch(() => {});
    await page.waitForTimeout(5000);
    return true;
}

async function fps(page) {
    return page.evaluate(
        () =>
            new Promise((done) => {
                let n = 0;
                const t0 = performance.now();
                const tick = () => {
                    n++;
                    if (performance.now() - t0 < 3000) requestAnimationFrame(tick);
                    else done(Math.round((n * 1000) / (performance.now() - t0)));
                };
                requestAnimationFrame(tick);
            })
    );
}

(async () => {
    const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
    const report = [];
    const only = process.env.ONLY_PAGES ? process.env.ONLY_PAGES.split(',') : null;
    for (const [name, route] of process.env.ONLY_FPS ? [] : PAGES.filter(([n]) => !only || only.includes(n))) {
        for (const [size, [w, h]] of Object.entries(SHOT_SIZES)) {
            const { page, errors, images } = await open(browser, w, h, route);
            await scrollTo(page, route);
            await page.waitForTimeout(400);
            await page.screenshot({ path: path.join(out, `${tag}-${name}-${size}.png`) });
            const row = { name, size, imagesKB: Math.round(images() / 1024), errors: errors.length };
            if (name !== 'passport' && name !== 'journey' && (await open3d(page))) {
                await page.screenshot({ path: path.join(out, `${tag}-${name}-3d-${size}.png`) });
            }
            report.push(row);
            console.log(JSON.stringify(row));
            await page.close();
        }
    }
    for (const [name, route] of process.env.ONLY_PAGES ? [] : PAGES.filter(([n]) => n === 'system' || n === 'earth' || n === 'lab')) {
        for (const [size, [w, h]] of Object.entries(FPS_SIZES)) {
            const { page } = await open(browser, w, h, route);
            const ok = await open3d(page);
            const f = ok ? await fps(page) : null;
            console.log(JSON.stringify({ fps: name, size, value: f }));
            report.push({ fps: name, size, value: f });
            await page.close();
        }
    }
    fs.writeFileSync(path.join(out, `${tag}-report.json`), JSON.stringify(report, null, 1));
    await browser.close();
})();
