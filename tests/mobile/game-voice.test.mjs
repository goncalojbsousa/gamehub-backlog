// Góp ý theo từng game (docs/nghiep-vu/95b-gop-y-theo-game-dot-1.md) on the game page. The tags and ideas are
// drawn by the server from the database, so on a build without one (CI) the page must simply be without them;
// with sample data (a local Postgres) the same file checks the tags, "+1" and the way a shared idea opens.
import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { devices } from 'playwright';
import { ENGINES, launch, open, phonePage } from './helpers.mjs';
import { uncaught } from './lib/nav-cut.mjs';

const GAME = process.env.VOICE_GAME || '/play/g9k-pond-drop';
const PHONE_390 = { name: 'iPhone 390', device: { ...devices['iPhone 13'], viewport: { width: 390, height: 844 } }, ios: true };
const BOX = '[data-testid="game-voice"]';

for (const engine of ENGINES) {
    describe(`Góp ý cùng Chip · ${engine}`, () => {
        let browser;
        before(async () => {
            browser = await launch(engine);
        });
        after(async () => {
            await browser?.close();
        });

        test('the game page: tags and "+1" work, or the section is absent without a database', async (t) => {
            const { page, context, errors } = await phonePage(browser, PHONE_390);
            const sent = [];
            try {
                await page.route('**/api/game-feedback/*', (r) => {
                    if (r.request().url().endsWith('/notes')) return r.fulfill({ status: 201, json: { text: 'Gọi •••', masked: true } });
                    sent.push([new URL(r.request().url()).pathname, r.request().postDataJSON()]);
                    return r.fulfill(sent.length === 2 ? { status: 429, json: { error: 'x' } } : { status: 201, json: { count: 1234 } });
                });
                await open(page, GAME);
                assert.ok(await page.locator('h1').count(), 'the game page opened');
                if (!(await page.locator(BOX).count())) {
                    assert.deepEqual(uncaught(errors), []);
                    t.skip('no database behind this build: nothing drawn, no error');
                    return;
                }
                assert.equal(await page.locator('[data-voice]').getAttribute('data-voice'), 'html', 'the buttons are not loaded yet');
                await page.locator(BOX).scrollIntoViewIfNeeded();
                await page.waitForSelector('[data-voice="live"]', { timeout: 10_000 });
                const look = await page.evaluate((sel) => {
                    const box = document.querySelector(sel);
                    return {
                        small: [...box.querySelectorAll('button, a')].filter((b) => b.getBoundingClientRect().height < 44).length,
                        wide: document.documentElement.scrollWidth > window.innerWidth + 1,
                        inputs: box.querySelectorAll('input, textarea').length,
                    };
                }, BOX);
                assert.deepEqual(look, { small: 0, wide: false, inputs: 0 });

                const tags = page.locator(`${BOX} [role="group"] button`);
                await tags.nth(0).tap();
                await page.waitForFunction((sel) => document.querySelector(`${sel} [role="group"] button`).textContent.includes('1234'), BOX);
                assert.equal(await tags.nth(0).getAttribute('aria-pressed'), 'true');
                await tags.nth(0).tap();
                assert.equal(sent.length, 1, 'a second tap sends nothing');
                // Refused: taken back, with a line saying why.
                await tags.nth(1).tap();
                await page.waitForFunction((sel) => document.querySelector(`${sel} [role="status"]`).textContent.length > 0 && document.querySelectorAll(`${sel} [aria-pressed="true"]`).length === 1, BOX);

                const plus = page.locator(`${BOX} li[id^="idea-"] button[aria-pressed="false"]`).first();
                if (await plus.count()) {
                    await plus.tap();
                    await page.waitForSelector(`${BOX} li[id^="idea-"] button[aria-pressed="true"]`);
                    assert.equal(sent.at(-1)[0], '/api/game-feedback/votes');
                    // The browser remembers, without an account.
                    await open(page, GAME);
                    await page.locator(BOX).scrollIntoViewIfNeeded();
                    await page.waitForSelector(`${BOX} li[id^="idea-"] button[aria-pressed="true"]`, { timeout: 10_000 });
                }
                // The private box: who reads it is said first, no zooming field, and Chip says what it covered.
                await page.locator(`${BOX} button`, { hasText: 'Viết thêm' }).tap();
                const note = page.locator('[data-testid="game-note"]');
                assert.match(await note.innerText(), /không hiện công khai/);
                await note.locator('textarea').fill('Gọi 0912 345 678');
                assert.equal(await page.evaluate(() => {
                    const box = document.querySelector('[data-testid="game-note"]');
                    return parseFloat(getComputedStyle(box.querySelector('textarea')).fontSize) >= 16 && [...box.querySelectorAll('button, label:has(input)')].every((b) => b.getBoundingClientRect().height >= 44) && document.documentElement.scrollWidth <= window.innerWidth + 1;
                }), true);
                await note.locator('button[type="submit"]').tap();
                await page.waitForFunction(() => /Chip đã che thông tin cá nhân.*Gọi •••/s.test(document.querySelector('[data-testid="game-note"] [role="status"]').textContent));
                assert.equal(await note.locator('textarea').inputValue(), '');
                assert.deepEqual(uncaught(errors), []);
            } finally {
                await context.close();
            }
        });
    });
}
