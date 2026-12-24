// Passkeys on the real pages (docs/nghiep-vu/116-dang-nhap-passkey.md): the settings section, the one-time card after a first
// sign-in, and who never sees them. The account and the API are stand-ins (CI has no database); the checks on
// the server are in tests/player/passkey.test.ts. PASSKEY_SHOTS=<dir> saves pictures.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { BASE, ENGINES, launch } from './helpers.mjs';
import { uncaught } from './lib/nav-cut.mjs';

const SHOTS = process.env.PASSKEY_SHOTS || '';
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const SIZES = [{ viewport: { width: 390, height: 844 }, hasTouch: true }, { viewport: { width: 1440, height: 900 }, hasTouch: false }];
const ME = '11500000-0000-4000-8000-000000000115';
const item = (n, over = {}) => ({ id: `11500000-0000-4000-8000-00000000000${n}`, device: 'iphone', synced: true, createdAt: '2026-12-20T03:00:00.000Z', lastUsedAt: '2026-12-23T03:00:00.000Z', ...over });
const ADULT = { birthYear: 1985, minor: false, needsBirthYear: false, dayMs: 0, dayLimitMs: 0 };
const CHILD = { birthYear: 2015, minor: true, needsBirthYear: false, dayMs: 0, dayLimitMs: 10_800_000 };

async function start(browser, size, { list, age = ADULT }) {
    const context = await browser.newContext({ ...size, deviceScaleFactor: SHOTS ? 2 : 1, locale: 'vi-VN', serviceWorkers: 'block' });
    // Playwright's WebKit on Linux has no passkeys: say it does, nothing here opens the real prompt.
    await context.addInitScript(() => {
        if (typeof window.PublicKeyCredential !== 'function') window.PublicKeyCredential = function PublicKeyCredential() {};
        if (!navigator.credentials?.create) Object.defineProperty(navigator, 'credentials', { value: { create: async () => null, get: async () => null }, configurable: true });
    });
    const page = await context.newPage(), errors = [], calls = [];
    page.setDefaultTimeout(20_000);
    page.on('pageerror', (e) => errors.push(e.message));
    const progress = { playerId: ME, status: 'LINKED', totalXp: 0, level: 1, levelXp: 0, nextLevelXp: 100, currentStreak: 0, longestStreak: 0, today: { day: new Date(Date.now() + 7 * 3_600_000).toISOString().slice(0, 10), rounds: 1, playMs: 60_000 }, age };
    await page.route(/^https?:\/\/(?!localhost|127\.0\.0\.1)/, (r) => r.abort());
    await page.route('**/api/auth/session', (r) => r.fulfill({ json: { user: { id: ME, name: 'Ba Gấu', username: 'ba-gau' }, expires: '2099-01-01T00:00:00.000Z' } }));
    await page.route('**/api/user/current', (r) => r.fulfill({ json: { name: 'Ba Gấu', username: 'ba-gau', bio: '', isProfilePublic: false, areReviewsPublic: true } }));
    await page.route('**/api/player/link', (r) => r.fulfill({ json: { playerId: ME, merged: false, progress } }));
    await page.route('**/api/player/me', (r) => r.fulfill({ json: progress }));
    await page.route('**/api/passkeys', (r) => { calls.push('list'); return r.fulfill({ json: list }); });
    await page.route('**/api/passkeys/*', (r) => {
        calls.push(`${r.request().method()} ${r.request().url().split('/').pop()}`);
        if (r.request().method() !== 'DELETE') return r.fulfill({ status: 403, json: { code: 'passkey.recent_sign_in' } });
        list.items = list.items.filter((p) => !r.request().url().endsWith(p.id));
        return r.fulfill({ json: { ok: true } });
    });
    const shot = async (name, target) => { if (SHOTS) { await page.waitForTimeout(500); await (target ?? page).screenshot({ path: path.join(SHOTS, `${name}-${size.viewport.width}.png`) }); } };
    const fits = async () => assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1), false, 'no sideways scrolling');
    return { page, errors, calls, shot, fits };
}

for (const engine of ENGINES) for (const size of SIZES) {
    const on = (name, fn) => test(`${engine} ${size.viewport.width}: ${name}`, async () => { const browser = await launch(engine); try { await fn(browser); } finally { await browser.close(); } });

    on('settings: the list, a removal asked twice, big buttons, every language fits', async (browser) => {
        const list = { available: true, refusal: 'passkey.recent_sign_in', items: [item(1), item(2, { device: 'windows', synced: false, lastUsedAt: null })] };
        const { page, errors, calls, shot, fits } = await start(browser, size, { list });
        await page.goto(`${BASE}/user/settings`, { waitUntil: 'load' });
        const box = page.getByTestId('passkey-settings');
        await box.scrollIntoViewIfNeeded();
        assert.equal(await box.locator('li').count(), 2);
        await shot('settings', box);
        for (const b of await box.locator('button').all()) assert.ok((await b.boundingBox()).height >= 44, await b.innerText());
        await box.locator('li').first().getByRole('button').click();
        assert.ok(!calls.some((c) => c.startsWith('DELETE')), 'asks first');
        await shot('settings-remove', box);
        await box.locator('li').first().getByRole('button').first().click();
        await page.waitForFunction(() => document.querySelectorAll('[data-testid=passkey-settings] li').length === 1);
        assert.ok(calls.includes(`DELETE ${item(1).id}`));
        await fits();
        for (const lang of ['en', 'zh', 'es', 'hi', 'ar', 'fr', 'pt', 'ru', 'ja', 'ko', 'it']) {
            await page.goto(`${BASE}/${lang}/user/settings`, { waitUntil: 'load' });
            await box.waitFor();
            await fits();
            await shot(`settings-${lang}`, box);
        }
        assert.deepEqual(uncaught(errors), []);
    });

    on('the card after a first sign-in: offered once, "Để sau" is remembered', async (browser) => {
        const { page, errors, shot, fits } = await start(browser, size, { list: { available: true, refusal: null, items: [] } });
        await page.goto(`${BASE}/about`, { waitUntil: 'load' });
        const card = page.getByTestId('passkey-invite');
        await card.waitFor();
        await shot('invite');
        await fits();
        // Another card in the same corner (the daily reminder, a consent question): this one gives way, then comes back.
        await page.evaluate(() => document.body.append(Object.assign(document.createElement('i'), { id: 'other' })));
        await page.evaluate(() => document.getElementById('other').setAttribute('data-corner-busy', ''));
        await card.waitFor({ state: 'detached' });
        await page.evaluate(() => document.getElementById('other').remove());
        await card.waitFor();
        for (const b of await card.locator('button').all()) assert.ok((await b.boundingBox()).height >= 44);
        await card.getByRole('button').first().click();
        await page.waitForFunction(() => /10 phút/.test(document.querySelector('[data-testid=passkey-invite]')?.textContent ?? ''));
        await card.getByRole('button').last().click();
        await card.waitFor({ state: 'detached' });
        assert.ok(await page.evaluate(() => localStorage.getItem('g9k.passkey-invite')));
        assert.deepEqual(uncaught(errors), []);
    });

    on('a child sees neither, and nothing shows before the table exists', async (browser) => {
        const child = await start(browser, size, { list: { available: true, refusal: 'passkey.minor', items: [] }, age: CHILD });
        await child.page.goto(`${BASE}/user/settings`, { waitUntil: 'load' });
        await child.page.waitForFunction(() => document.querySelector('#username')?.value === 'ba-gau');
        await child.page.waitForTimeout(1500);
        assert.ok(child.calls.includes('list'));
        assert.equal(await child.page.getByTestId('passkey-settings').count(), 0);
        child.calls.length = 0;
        await child.page.goto(`${BASE}/about`, { waitUntil: 'load' });
        await child.page.waitForTimeout(9000);
        assert.equal(await child.page.getByTestId('passkey-invite').count(), 0);
        assert.deepEqual(child.calls, [], 'the card is never even loaded for a child');

        const early = await start(browser, size, { list: { available: false, refusal: null, items: [] } });
        await early.page.goto(`${BASE}/user/settings`, { waitUntil: 'load' });
        await early.page.waitForFunction(() => document.querySelector('#username')?.value === 'ba-gau');
        await early.page.waitForTimeout(1000);
        assert.equal(await early.page.getByTestId('passkey-settings').count(), 0);
    });
}
