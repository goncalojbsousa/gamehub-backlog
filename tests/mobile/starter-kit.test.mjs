// Bộ mẫu khởi đầu cho studio (docs/nghiep-vu/72-bo-mau-khoi-dau-studio.md §4): the sample inside
// host.html on /studio/starter-kit. One full round by touch at 390×844 on a fake clock (60 s in a
// few), host.html records round_end with five green checks; no request leaves the site; the page
// loads no game before the button. KIT_SHOTS=<dir> saves pictures at 390×844 and 1440×900.
import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { BASE, ENGINES, launch, settle } from './helpers.mjs';
import { uncaught } from './lib/nav-cut.mjs';

const SHOTS = process.env.KIT_SHOTS || '';
if (SHOTS) mkdirSync(SHOTS, { recursive: true });

async function openKit(browser, viewport, touch) {
    const context = await browser.newContext({ viewport, deviceScaleFactor: SHOTS ? 2 : 1, locale: 'vi-VN', hasTouch: touch, serviceWorkers: 'block' });
    const page = await context.newPage();
    const errors = [];
    const kitRequests = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('request', (r) => {
        const from = r.frame().url();
        if (from.includes('/kits/') || r.url().includes('/kits/')) kitRequests.push(r.url());
    });
    await page.clock.install();
    await page.route(/^https?:\/\/(?!localhost|127\.0\.0\.1)/, (r) => r.abort());
    await page.route('**/api/auth/session', (r) => r.fulfill({ json: null }));
    await page.goto(`${BASE}/studio/starter-kit`, { waitUntil: 'load', timeout: 45_000 });
    // While the page still streams in, its content is in the document more than once: wait for the one that stays.
    for (let i = 0; i < 100 && (await page.locator('a[download]').count()) !== 1; i++) await new Promise((r) => setTimeout(r, 100));
    const shot = async (name) => SHOTS && page.screenshot({ path: path.join(SHOTS, `${name}.png`) });
    return { page, context, errors, kitRequests, shot };
}

/** Presses "Chơi thử" (again, if the page was not listening yet) and returns the two frames. */
async function startSample(page) {
    const frame = page.getByTestId('kit-sample');
    for (let i = 0; i < 20 && !(await frame.count()); i++) {
        await page.getByTestId('kit-play').click({ timeout: 2_000 }).catch(() => undefined);
        await page.clock.runFor(300);
    }
    await frame.scrollIntoViewIfNeeded();
    const host = page.frameLocator('[data-testid="kit-sample"]');
    const game = host.frameLocator('#game');
    await game.locator('#play').waitFor({ timeout: 15_000 });
    return { frame, host, game };
}

for (const engine of ENGINES) {
    describe(`starter kit on ${engine}`, { concurrency: 3 }, () => {
        let browser;
        before(async () => {
            browser = await launch(engine);
        });
        after(() => browser?.close());

        for (const [name, viewport, touch] of [
            ['phone', { width: 390, height: 844 }, true],
            ['desktop', { width: 1440, height: 900 }, false],
        ]) {
            test(`${name}: a full round of the sample is recorded by host.html`, async () => {
                const { page, context, errors, kitRequests, shot } = await openKit(browser, viewport, touch);
                await shot(`${name}-1-page`);
                assert.deepEqual(kitRequests, [], 'no game before the button');
                const { host, game } = await startSample(page);
                const press = (locator) => (touch ? locator.tap() : locator.click());
                await page.clock.runFor(500);
                await press(game.locator('#play'));
                await page.clock.runFor(12_000);
                await shot(`${name}-2-playing`);
                await page.clock.runFor(50_000);
                await game.locator('#again').waitFor({ timeout: 10_000 });
                const log = host.locator('#log');
                await host.locator('#log li', { hasText: 'round_end' }).waitFor({ timeout: 10_000 });
                const lines = await log.locator('li').allTextContents();
                assert.equal(lines.filter((l) => /round_start$/.test(l)).length, 1, lines.join(' | '));
                assert.equal(lines.filter((l) => /round_end {2}score=\d+$/.test(l)).length, 1, lines.join(' | '));
                assert.equal(await host.locator('#checks li.ok').count(), 5, 'five green checks');
                await shot(`${name}-3-round-end`);
                const overflow = await settle(page, () => document.documentElement.scrollWidth - innerWidth, (n) => n <= 0);
                assert.ok(overflow <= 0, `page ${overflow}px too wide`);
                assert.ok(kitRequests.length >= 5, kitRequests.join(' '));
                for (const url of kitRequests) assert.ok(url.startsWith(`${BASE}/kits/starter-html5/`), url);
                assert.deepEqual(uncaught(errors), []);
                await context.close();
            });
        }

        test('the zip downloads from the page', async () => {
            const { page, context } = await openKit(browser, { width: 390, height: 844 }, true);
            const link = page.locator('a[download]');
            const res = await page.request.get(BASE + (await link.getAttribute('href')));
            assert.equal(res.status(), 200);
            const body = await res.body();
            assert.equal(body.subarray(0, 4).toString('latin1'), 'PK\u0003\u0004');
            assert.ok(body.length < 50 * 1024, `${body.length} bytes`);
            await context.close();
        });
    });
}
