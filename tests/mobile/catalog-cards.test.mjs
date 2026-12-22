// Game cards (owner 22/12/2026): a cover that does not load becomes a coloured tile with the game's
// name, never the browser's broken-picture icon, and nothing moves; every card says who made the game;
// the menu pins the event that is on.
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { ENGINES, PHONES, launch, open, phonePage } from './helpers.mjs';

for (const engine of ENGINES) {
    let browser;
    before(async () => {
        browser = await launch(engine);
    });
    after(async () => {
        await browser?.close();
    });

    for (const path of ['/', '/games?category=puzzle']) {
        test(`${engine}: ${path} without its pictures shows names, not broken pictures`, async () => {
            const { page, context, errors } = await phonePage(browser, PHONES[1]);
            // Later routes win: every picture from another host fails, some before React starts.
            await page.route(/^https?:\/\/(?!localhost|127\.0\.0\.1)/, (r) => r.abort());
            await open(page, path);
            await page.evaluate(async () => {
                for (let y = 0; y < document.body.scrollHeight; y += 600) {
                    scrollTo(0, y);
                    await new Promise((r) => setTimeout(r, 60));
                }
            });
            await page.waitForTimeout(500);
            const seen = await page.evaluate(() => {
                const cards = [...document.querySelectorAll('[data-snow-tile]')].filter((c) => c.getClientRects().length);
                return {
                    broken: [...document.images].filter((i) => i.hasAttribute('data-broken') && getComputedStyle(i).visibility !== 'hidden').map((i) => i.src),
                    tiles: document.querySelectorAll('[data-testid="cover-fallback"]').length,
                    empty: cards.filter((c) => c.querySelector('[data-testid="cover-fallback"]') && !c.querySelector('[data-testid="cover-fallback"]').textContent.trim()).length,
                    flat: [...document.querySelectorAll('[data-testid="cover-fallback"]')].filter((t) => t.getClientRects().length && t.getBoundingClientRect().height < 20).length,
                };
            });
            assert.deepEqual(seen.broken, []);
            assert.ok(seen.tiles >= 10, `${seen.tiles} tiles`);
            assert.equal(seen.empty, 0);
            assert.equal(seen.flat, 0, 'a tile fills the picture box');
            assert.deepEqual(errors, []);
            await context.close();
        });
    }

    test(`${engine}: each card names its maker on one line`, async () => {
        const { page, context } = await phonePage(browser, PHONES[0]);
        await open(page, '/games?category=puzzle');
        const cards = page.locator('main ul li [data-snow-tile]');
        const lines = page.locator('main ul li [data-testid="game-credit"]');
        assert.equal(await lines.count(), await cards.count());
        for (const h of await lines.evaluateAll((els) => els.map((e) => e.getBoundingClientRect().height))) assert.ok(h <= 17, `${h}px`);
        await context.close();
    });

    test(`${engine}: the menu pins the jam from 08:00 on 23/12, the season before that`, async () => {
        for (const [now, href, text] of [
            ['2026-12-23T07:30:00+07:00', '/events/christmas-2026', 'Mùa Giáng Sinh · Đang diễn ra'],
            ['2026-12-23T08:30:00+07:00', '/jams/christmas-2026', 'Game Jam Giáng Sinh · Đang mở'],
        ]) {
            const { page, context, errors } = await phonePage(browser, PHONES[0]);
            await page.clock.setFixedTime(new Date(now));
            // Settled first: while a page still streams in, its bar is in the document more than once.
            await open(page, '/about');
            await page.locator('button[aria-controls="navbar-menu"]').click();
            const pin = page.getByTestId('menu-pin');
            await pin.waitFor({ timeout: 10_000 });
            assert.equal(await pin.getAttribute('href'), href);
            assert.ok((await pin.innerText()).replace(/\s+/g, ' ').includes(text), await pin.innerText());
            assert.ok((await pin.boundingBox()).height >= 44);
            assert.equal(await page.locator(`#navbar-menu a[href="${href}"]`).count(), 1, 'listed once');
            assert.deepEqual(errors, []);
            await context.close();
        }
    });
}
