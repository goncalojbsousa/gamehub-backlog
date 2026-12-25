// The Claude connector's pages (docs/nghiep-vu/138): the guide, /me/connections and a consent page opened without a request.
// The account and the API are stand-ins (CI has no database); OAuth, age and limits are in tests/player/connector.test.ts.
// CONNECTOR_SHOTS=<dir> saves pictures.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { BASE, ENGINES, launch } from './helpers.mjs';
import { uncaught } from './lib/nav-cut.mjs';

const SHOTS = process.env.CONNECTOR_SHOTS || '';
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const SIZES = [{ viewport: { width: 390, height: 844 }, hasTouch: true }, { viewport: { width: 1440, height: 900 }, hasTouch: false }];
const LANGS = ['', '/en', '/zh', '/es', '/hi', '/ar', '/fr', '/pt', '/ru', '/ja', '/ko', '/it'];
const grant = (n, days, over = {}) => ({
    id: `13800000-0000-4000-8000-00000000000${n}`, scopes: ['xp:read', 'chip:read'], connectedAt: '2026-12-24T03:00:00.000Z',
    expiresAt: new Date(Date.now() + days * 86_400_000).toISOString(), lastReadAt: '2026-12-24T05:30:00.000Z', canRenew: days <= 30, ...over,
});
const reads = [3, 0, 12, 48, 51, 20, 9].map((n, i) => ({ day: `2026-12-${18 + i}`, reads: n }));

async function open(browser, size, list) {
    const context = await browser.newContext({ ...size, deviceScaleFactor: SHOTS ? 2 : 1, locale: 'vi-VN', serviceWorkers: 'block' });
    const page = await context.newPage(), errors = [], calls = [];
    page.setDefaultTimeout(20_000);
    page.on('pageerror', (e) => errors.push(e.message));
    await page.route(/^https?:\/\/(?!localhost|127\.0\.0\.1)/, (r) => r.abort());
    await page.route('**/api/player/connections', (r) => {
        const method = r.request().method();
        if (method === 'GET') return list ? r.fulfill({ json: list }) : r.fulfill({ status: 401, json: { code: 'connector.unauthorized' } });
        const { id } = r.request().postDataJSON();
        calls.push(`${method} ${id}`);
        if (method === 'DELETE') list.items = list.items.filter((g) => g.id !== id);
        return r.fulfill({ json: { ok: true } });
    });
    const fits = async (what) => assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1), false, `${what}: no sideways scrolling`);
    const shot = async (name) => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `${name}-${size.viewport.width}.png`), fullPage: true }); };
    return { page, errors, calls, fits, shot };
}

for (const engine of ENGINES) for (const size of SIZES) {
    const on = (name, fn) => test(`${engine} ${size.viewport.width}: ${name}`, async () => { const browser = await launch(engine); try { await fn(browser); } finally { await browser.close(); } });

    on('connections: one tap ends one, big buttons', async (browser) => {
        const list = { refusal: null, items: [grant(1, 170), grant(2, 12)], reads };
        const { page, errors, calls, fits, shot } = await open(browser, size, list);
        await page.goto(`${BASE}/me/connections`, { waitUntil: 'load' });
        const box = page.getByTestId('connections');
        await box.locator('h2', { hasText: 'Claude' }).first().waitFor();
        await shot('connections');
        await fits('connections');
        const buttons = box.getByRole('button');
        assert.equal(await buttons.count(), 3, 'two to end, one to extend');
        for (const b of await buttons.all()) assert.ok((await b.boundingBox()).height >= 44);
        await buttons.first().click();
        await page.waitForFunction(() => document.querySelectorAll('[data-testid=connections] li button').length === 2);
        assert.deepEqual(calls, [`DELETE ${grant(1, 0).id}`]);
        assert.deepEqual(uncaught(errors), []);
    });

    on('connections: a guest is asked to sign in and comes back; a player sees "Sắp mở"', async (browser) => {
        const guest = await open(browser, size, null);
        await guest.page.goto(`${BASE}/me/connections`, { waitUntil: 'load' });
        await guest.page.getByTestId('connections').locator('a[href*="callbackUrl=%2Fme%2Fconnections"]').waitFor();
        const soon = await open(browser, size, { refusal: 'soon', items: [], reads: [] });
        await soon.page.goto(`${BASE}/me/connections`, { waitUntil: 'load' });
        await soon.page.getByText('Sắp mở').waitFor();
    });

    on('the consent page without a request from Claude says where to start; nothing can be agreed to', async (browser) => {
        const { page, errors, fits, shot } = await open(browser, size, null);
        const res = await page.goto(`${BASE}/oauth/authorize`, { waitUntil: 'load' });
        assert.equal(res.status(), 200);
        assert.equal(res.headers()['x-frame-options'], 'DENY');
        await page.getByTestId('connector-refused').waitFor();
        assert.equal(await page.getByTestId('connector-consent').count(), 0);
        await fits('again');
        await shot('again');
        assert.deepEqual(uncaught(errors), []);
    });

    on('the guide: closed says so, the address is there, 12 languages fit', async (browser) => {
        const { page, errors, fits, shot } = await open(browser, size, null);
        for (const lang of LANGS) {
            // Let each page finish: WebKit reports a file cut short by the next page as an error of the page.
            await page.goto(`${BASE}${lang}/connect/claude`, { waitUntil: 'networkidle' });
            await page.getByTestId('connector-state').waitFor();
            assert.match(await page.locator('code').innerText(), /\/api\/mcp$/);
            assert.match(await page.locator('meta[name=robots]').first().getAttribute('content'), /noindex/);
            await fits(lang || 'vi');
            if (!lang || lang === '/ar') await shot(`guide${lang.replace('/', '-')}`);
        }
        assert.deepEqual(uncaught(errors), []);
    });
}

test('the OAuth documents answer as JSON, in no language', async () => {
    for (const p of ['/.well-known/oauth-authorization-server', '/.well-known/oauth-protected-resource', '/.well-known/oauth-protected-resource/api/mcp']) {
        const res = await fetch(`${BASE}${p}`, { redirect: 'manual', headers: { Cookie: 'language=en' } });
        assert.equal(res.status, 200, p);
        assert.match(res.headers.get('content-type'), /application\/json/);
        await res.json();
    }
    assert.equal((await fetch(`${BASE}/.well-known/oauth-protected-resource/api/other`)).status, 404);
    const res = await fetch(`${BASE}/api/mcp`, { method: 'POST', body: '{}' });
    assert.equal(res.status, 401);
    assert.match(res.headers.get('www-authenticate'), /resource_metadata=/);
});
