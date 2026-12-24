// Game tiles of the home page and /play (owner 23/12/2026): the cover alone, the name inside it, dense
// grids as on Poki and CrazyGames. /games keeps its captioned cards.
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { BASE, ENGINES, PHONES, launch, open, phonePage } from './helpers.mjs';

const PHONE_390 = { ...PHONES[1], device: { ...PHONES[1].device, viewport: { width: 390, height: 844 } } };

/** /api/player/* down (503, as when the server cannot answer): the page must not depend on it. */
const offline = (page) => page.route('**/api/player/**', (r) => r.fulfill({ status: 503, json: {} }));

/** What every shown tile looks like now. */
const readTiles = (page) =>
    page.evaluate(() => {
        // Rows far below are skipped by the browser (content-visibility) and would have no size yet.
        for (const s of document.querySelectorAll('section')) s.style.contentVisibility = 'visible';
        return [...document.querySelectorAll('[data-testid="game-tile"]')]
            .filter((t) => t.getClientRects().length)
            .map((t) => {
                const link = t.querySelector('a');
                const name = t.querySelector('[data-testid="tile-name"]');
                const line = name.firstElementChild;
                const box = t.getBoundingClientRect();
                const at = name.getBoundingClientRect();
                const cell = t.closest('li');
                return {
                    label: link.getAttribute('aria-label'),
                    title: t.dataset.snowTitle,
                    text: line.textContent,
                    shown: getComputedStyle(name).opacity === '1',
                    size: parseFloat(getComputedStyle(name).fontSize),
                    lines: Math.round(line.getBoundingClientRect().height / parseFloat(getComputedStyle(line).lineHeight)),
                    inside: at.top >= box.top && at.bottom <= box.bottom + 1,
                    under: cell.getBoundingClientRect().bottom - box.bottom,
                    w: box.width,
                    h: box.height,
                    headings: t.querySelectorAll('h2, h3').length,
                };
            });
    });
const sideways = (page) => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);

for (const engine of ENGINES) {
    let browser;
    before(async () => {
        browser = await launch(engine);
    });
    after(async () => {
        await browser?.close();
    });

    for (const path of ['/', '/play']) {
        test(`${engine}: ${path} at 390px: names inside the tiles, nothing under them, three across`, async () => {
            const { page, context, errors } = await phonePage(browser, PHONE_390);
            await offline(page);
            await open(page, path);
            const tiles = await readTiles(page);
            assert.ok(tiles.length >= 40, `${tiles.length} tiles`);
            for (const t of tiles) {
                assert.ok(t.label && t.label === t.title && t.text === t.title, JSON.stringify(t));
                assert.ok(t.shown && t.inside && t.lines === 1 && t.size >= 12, `a finger cannot hover: ${JSON.stringify(t)}`);
                assert.ok(Math.abs(t.under) <= 1, `something under the tile: ${JSON.stringify(t)}`);
                assert.ok(t.w >= 44 && t.h >= 44, JSON.stringify(t));
                assert.equal(t.headings, 0);
            }
            // Three whole tiles across in a rail of the page.
            const across = await page.evaluate((id) => {
                const list = document.querySelector(`[aria-labelledby="${id}"] ol`);
                const top = list.querySelector('li').getBoundingClientRect().top;
                return [...list.querySelectorAll('li')].map((l) => l.getBoundingClientRect()).filter((r) => Math.abs(r.top - top) < 2 && r.right <= innerWidth).length;
            }, path === '/' ? 'rail-together' : 'rail-cat-puzzle');
            assert.equal(across, 3);
            assert.ok((await sideways(page)) <= 0);
            assert.deepEqual(errors, []);
            await context.close();
        });

        test(`${engine}: ${path} at 1440px: the name comes with the mouse or the keyboard`, async () => {
            const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, locale: 'vi-VN', serviceWorkers: 'block', reducedMotion: 'reduce' });
            const page = await context.newPage();
            await page.route(/^https?:\/\/(?!localhost|127\.0\.0\.1)/, (r) => r.abort());
            await page.route('**/api/auth/session', (r) => r.fulfill({ contentType: 'application/json', body: 'null' }));
            await offline(page);
            await page.goto(BASE + path, { waitUntil: 'load' });
            await page.waitForTimeout(800);
            const tiles = page.locator('[data-testid="game-tile"]:visible');
            const opacity = (i) => tiles.nth(i).getByTestId('tile-name').evaluate((el) => getComputedStyle(el).opacity);
            await page.mouse.move(2, 2);
            assert.equal(await opacity(1), '0', 'only the cover at rest');
            await tiles.nth(1).hover();
            await page.waitForTimeout(300);
            assert.equal(await opacity(1), '1', 'hover');
            assert.equal(await opacity(2), '0');
            await page.mouse.move(2, 2);
            // Tab from the tile before it: real keyboard focus.
            await tiles.nth(1).locator('a').focus();
            await page.keyboard.press('Tab');
            await page.waitForTimeout(300);
            assert.equal(await opacity(2), '1', 'keyboard focus');
            const focused = await tiles.nth(2).evaluate((el) => ({ here: el.contains(document.activeElement), ring: getComputedStyle(el.lastElementChild).boxShadow }));
            assert.ok(focused.here);
            assert.match(focused.ring, /4px/, 'a visible focus ring');
            for (const t of await readTiles(page)) {
                assert.equal(t.label, t.title);
                assert.ok(Math.abs(t.under) <= 1, JSON.stringify(t));
            }
            // A laptop grid closes: the same bottom for its last row, one or two double tiles in front.
            const grid = await page.evaluate(() => {
                const r = [...document.querySelectorAll('[data-testid="education-rail"] ol > li')].filter((l) => l.getClientRects().length).map((l) => l.getBoundingClientRect());
                const bottom = Math.max(...r.map((b) => b.bottom));
                return { last: r.filter((b) => Math.abs(b.bottom - bottom) < 2).reduce((sum, b) => sum + b.width + 8, -8), all: document.querySelector('[data-testid="education-rail"] ol').getBoundingClientRect().width, big: r.filter((b) => b.width > r.at(-1).width * 1.8).length };
            });
            assert.ok(Math.abs(grid.last - grid.all) <= 4, JSON.stringify(grid));
            assert.ok(grid.big === 1 || grid.big === 2, `${grid.big} big tiles`);
            assert.ok((await sideways(page)) <= 0);
            await context.close();
        });
    }

    test(`${engine}: /play, one category at 390px: a three-column grid that opens on a double tile`, async () => {
        const { page, context, errors } = await phonePage(browser, PHONE_390);
        await offline(page);
        await open(page, '/play');
        await page.locator('nav button', { hasText: 'Arcade' }).click();
        const grid = page.getByTestId('tile-grid');
        await grid.waitFor();
        assert.equal(await grid.evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(' ').length), 3);
        const w = await grid.locator('li').evaluateAll((els) => els.slice(0, 4).map((e) => e.getBoundingClientRect().width));
        assert.ok(w[0] > w[1] * 2 && Math.abs(w[1] - w[3]) < 1, w.join());
        assert.ok((await readTiles(page)).every((t) => t.shown && Math.abs(t.under) <= 1));
        assert.ok((await sideways(page)) <= 0);
        assert.deepEqual(errors, []);
        await context.close();
    });
}
