// "Chip bay tìm Game9K" (20/12/2026): the 🚀 button after the navbar search
// box opens the launch game in a dialog. On a 390×844 phone: the button is
// thumb-sized and named, the dialog fits the screen, Esc and ✕ close it, focus
// comes back to the button, nothing scrolls sideways. Not on a game page.
import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { BASE, ENGINES, launch, shotOnFailure } from './helpers.mjs';
import { uncaught } from './lib/nav-cut.mjs';

const TILE = '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200"><rect width="200" height="200" fill="#0ea5e9"/></svg>';

async function newPage(browser, viewport = { width: 390, height: 844 }) {
    const phone = viewport.width < 600;
    const context = await browser.newContext({ viewport, hasTouch: phone, deviceScaleFactor: 1, locale: 'vi-VN' });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    // CSP (report-only since #217): the dialog, the canvas and the covers must add no violation.
    // Zod's eval probe is known and harmless (src/lib/security/csp.ts).
    await page.addInitScript(() => {
        window.__csp = [];
        document.addEventListener('securitypolicyviolation', (e) => {
            if (e.blockedURI !== 'eval') window.__csp.push(`${e.effectiveDirective} ${e.blockedURI}`);
        });
    });
    await page.route(/^https?:\/\/(?!localhost|127\.0\.0\.1)/, (r) =>
        r.request().resourceType() === 'image' ? r.fulfill({ contentType: 'image/svg+xml', body: TILE }) : r.abort(),
    );
    await page.route('**/api/auth/session', (r) => r.fulfill({ contentType: 'application/json', body: 'null' }));
    return { context, page, errors };
}

const noSideways = (page) => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);

/** The navbar's 🚀 button; on a phone the search row opens first. */
async function navButton(page) {
    const open = page.getByRole('button', { name: 'Mở tìm kiếm' });
    if (await open.isVisible().catch(() => false)) await open.click();
    const b = page.locator('[data-testid=site-bar] [data-testid=chip-fly-button]').filter({ visible: true }).first();
    await b.waitFor({ timeout: 10_000 });
    return b;
}

for (const engine of ENGINES) {
    describe(`Chip bay tìm Game9K · ${engine}`, () => {
        let browser;
        before(async () => {
            browser = await launch(engine);
        });
        after(async () => {
            await browser?.close();
        });

        for (const vp of [{ width: 390, height: 844 }, { width: 1440, height: 900 }]) {
            test(`home ${vp.width}: the navbar button opens the dialog; Esc and ✕ close it`, async () => {
                const { context, page, errors } = await newPage(browser, vp);
                try {
                    await page.goto(BASE + '/', { waitUntil: 'networkidle', timeout: 60_000 });
                    const button = await navButton(page);
                    const size = await button.boundingBox();
                    assert.ok(size.width >= 44 && size.height >= 44, `button ${size.width}×${size.height}`);
                    assert.equal(await button.getAttribute('aria-label'), 'Chip bay tìm Game9K');
                    assert.equal(await button.getAttribute('title'), 'Chip bay tìm Game9K');
                    assert.ok(await noSideways(page), 'no sideways scroll with the button');

                    await button.click();
                    const dialog = page.getByRole('dialog', { name: 'Chip bay tìm Game9K' });
                    await dialog.waitFor({ timeout: 15_000 });
                    await page.getByTestId('chip-launch-dialog').getByTestId('chip-launch-cover').first().waitFor({ timeout: 20_000 });
                    const box = await dialog.boundingBox();
                    assert.ok(box.y >= 0 && box.y + box.height <= vp.height + 1 && box.width <= vp.width, `dialog ${JSON.stringify(box)}`);
                    assert.ok(await noSideways(page), 'no sideways scroll with the dialog open');
                    // Focus is inside, on the close button, and Tab stays inside.
                    assert.equal(await page.evaluate(() => document.activeElement?.getAttribute('aria-label')), 'Đóng');
                    for (let i = 0; i < 12; i += 1) await page.keyboard.press('Tab');
                    assert.ok(await page.evaluate(() => Boolean(document.activeElement?.closest('[role=dialog]'))), 'focus stays in the dialog');
                    await page.keyboard.press('Escape');
                    await dialog.waitFor({ state: 'detached', timeout: 5_000 });
                    assert.equal(await page.evaluate(() => document.activeElement?.dataset.testid), 'chip-fly-button', 'focus back on the button');

                    await button.click();
                    await dialog.waitFor({ timeout: 5_000 });
                    await dialog.getByRole('button', { name: 'Đóng' }).click();
                    await dialog.waitFor({ state: 'detached', timeout: 5_000 });
                    assert.equal(await page.evaluate(() => document.documentElement.style.overflow), '', 'page scrolls again');
                    assert.deepEqual(await page.evaluate(() => window.__csp), [], 'no CSP violation');
                    // Xe ủi tuyết starts from the navbar search field: its selector still finds it.
                    const plowStart = await page.evaluate(() => document.querySelectorAll('[data-snow-start]').length);
                    assert.ok(plowStart >= 1, 'the snow plow still finds the search field');
                    assert.deepEqual(uncaught(errors), []);
                } catch (e) {
                    await shotOnFailure(page, `chip-fly-home-${vp.width}-${engine}`);
                    throw e;
                } finally {
                    await context.close();
                }
            });
        }

        test('the same button after the /search box, from the whole catalogue', async () => {
            const { context, page, errors } = await newPage(browser);
            try {
                const asked = [];
                page.on('request', (r) => r.url().includes('/api/random-picks') && asked.push(r.url()));
                await page.goto(BASE + '/search', { waitUntil: 'networkidle', timeout: 60_000 });
                const button = page.locator('form[role=search] [data-testid=chip-fly-button]').first();
                await button.click();
                await page.getByRole('dialog').waitFor({ timeout: 15_000 });
                await page.getByTestId('chip-launch-dialog').getByTestId('chip-launch-cover').first().waitFor({ timeout: 20_000 });
                assert.ok(asked.length >= 1 && asked.every((u) => !u.includes('category=')), asked.join(' '));
                assert.ok(await noSideways(page));
                assert.deepEqual(uncaught(errors), []);
            } catch (e) {
                await shotOnFailure(page, `chip-fly-search-${engine}`);
                throw e;
            } finally {
                await context.close();
            }
        });

        test('no 🚀 on a game page: while playing, only the game', async () => {
            const { context, page } = await newPage(browser);
            try {
                await page.goto(BASE + '/play/g9k-2048', { waitUntil: 'load', timeout: 60_000 });
                await page.waitForTimeout(1500);
                const open = page.getByRole('button', { name: 'Mở tìm kiếm' });
                if (await open.isVisible().catch(() => false)) await open.click();
                await page.waitForTimeout(300);
                assert.equal(await page.getByTestId('chip-fly-button').count(), 0);
            } finally {
                await context.close();
            }
        });
    });
}
