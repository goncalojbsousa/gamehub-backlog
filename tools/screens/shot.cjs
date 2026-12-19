#!/usr/bin/env node
/**
 * Screenshots of a running Game9K build, without the internet:
 *   node tools/screens/shot.cjs <out-dir> <path>[@phone|@tablet|@desktop|@WxH][!full] ...
 * e.g. node tools/screens/shot.cjs /tmp/shots /play@phone '/search?q=2 người@desktop!full'
 *
 * External images become flat blue tiles, external documents (game iframes) a
 * grey "game" stub, everything else external is blocked, and the session API
 * answers "signed out". Base URL: SHOT_BASE (default http://localhost:3005).
 * Also prints the page's <h1> and any uncaught errors for each shot.
 */
const { chromium } = require('playwright');
const path = require('node:path');
const fs = require('node:fs');

const SIZES = { phone: [390, 844], tablet: [820, 1180], desktop: [1280, 900] };
const BASE = process.env.SHOT_BASE || 'http://localhost:3005';
const TILE = '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="200"><rect width="320" height="200" fill="#0ea5e9"/></svg>';
const STUB = '<body style="margin:0;display:grid;place-items:center;height:100vh;background:#334;color:#fff;font:20px sans-serif">game</body>';

function parse(arg) {
    const full = arg.endsWith('!full');
    const bare = full ? arg.slice(0, -5) : arg;
    const at = bare.lastIndexOf('@');
    const route = at > 0 ? bare.slice(0, at) : bare;
    const size = at > 0 ? bare.slice(at + 1) : 'phone';
    const [w, h] = SIZES[size] ?? size.split('x').map(Number);
    return { route, w, h, full, size };
}

(async () => {
    const [out, ...shots] = process.argv.slice(2);
    if (!out || !shots.length) {
        console.error('usage: shot.cjs <out-dir> <path>[@phone|@tablet|@desktop|@WxH][!full] ...');
        process.exit(1);
    }
    fs.mkdirSync(out, { recursive: true });
    const browser = await chromium.launch();
    for (const arg of shots) {
        const { route, w, h, full, size } = parse(arg);
        const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
        const errors = [];
        page.on('pageerror', (e) => errors.push(e.message));
        await page.route(/^https?:\/\/(?!localhost|127\.0\.0\.1)/, (r) => {
            const type = r.request().resourceType();
            if (type === 'image') return r.fulfill({ contentType: 'image/svg+xml', body: TILE });
            if (type === 'document') return r.fulfill({ contentType: 'text/html', body: STUB });
            return r.abort();
        });
        await page.route('**/api/auth/session', (r) => r.fulfill({ contentType: 'application/json', body: 'null' })); // signed out: NextAuth reads {} as a session
        await page.goto(BASE + route, { waitUntil: 'networkidle' }).catch(() => {});
        await page.waitForTimeout(1200);
        const name = `${route.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '') || 'home'}-${size}.png`;
        await page.screenshot({ path: path.join(out, name), fullPage: full });
        const h1 = await page.locator('h1').first().textContent({ timeout: 500 }).catch(() => null);
        console.log(`${name} | h1: ${h1 ?? '(none)'} | ${errors.length ? 'errors: ' + errors.join(' ; ') : 'no errors'}`);
        await page.close();
    }
    await browser.close();
})();
