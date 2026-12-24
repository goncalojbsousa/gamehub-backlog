// Menu của Chip (docs/nghiep-vu/61-menu-cua-chip.md, chủ dự án 20/12/2026).
// Computer: "Chip" in the bar is a menu button (mouse and keyboard: Enter,
// ↑ ↓ Home End, Esc), aria-current on any /chip/* page. Phone: an open/close
// group in the menu panel, 44px entries, no sideways scroll. /chip/*: a tab bar
// that scrolls inside itself on a phone. "Hỏi Chip" opens the chat already on
// the page; "Phóng sao" points at the 9KShip in the corner.
import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { BASE, ENGINES, launch } from './helpers.mjs';
import { uncaught } from './lib/nav-cut.mjs';

const TILE = '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200"><rect width="200" height="200" fill="#0ea5e9"/></svg>';
const PHONE = { width: 390, height: 844 };
const LAPTOP = { width: 1440, height: 900 };

async function newPage(browser, viewport) {
    const phone = viewport.width < 600;
    const context = await browser.newContext({ viewport, hasTouch: phone, isMobile: phone, deviceScaleFactor: 1, locale: 'vi-VN' });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.route(/^https?:\/\/(?!localhost|127\.0\.0\.1)/, (r) =>
        r.request().resourceType() === 'image' ? r.fulfill({ contentType: 'image/svg+xml', body: TILE }) : r.abort(),
    );
    await page.route('**/api/auth/session', (r) => r.fulfill({ contentType: 'application/json', body: 'null' }));
    return { context, page, errors };
}

const go = (page, path) => page.goto(BASE + path, { waitUntil: 'networkidle', timeout: 60_000 });
const noSideways = (page) => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
const focused = (page) => page.evaluate(() => document.activeElement?.getAttribute('data-chip-menu') ?? document.activeElement?.getAttribute('data-testid'));
const ENTRIES = ['/chip', '/chip/home', '/chip/garage', '/chip/station', '/chip/family', '/news', 'ask', 'ship'];

for (const engine of ENGINES) {
    describe(`Menu của Chip · ${engine}`, () => {
        let browser;
        before(async () => {
            browser = await launch(engine);
        });
        after(async () => {
            await browser?.close();
        });

        test('1440: "Chip" opens a dropdown by mouse and keyboard', async () => {
            const { context, page, errors } = await newPage(browser, LAPTOP);
            try {
                await go(page, '/');
                const chip = page.getByTestId('nav-chip');
                await chip.waitFor();
                assert.equal(await chip.getAttribute('aria-haspopup'), 'menu');
                assert.equal(await chip.getAttribute('aria-expanded'), 'false');
                assert.equal(await chip.getAttribute('aria-current'), null, 'not current on the home page');

                // Mouse: the seven entries, the first one focused.
                await chip.click();
                const menu = page.getByRole('menu', { name: 'Menu của Chip' });
                await menu.waitFor();
                assert.equal(await chip.getAttribute('aria-expanded'), 'true');
                const items = menu.getByRole('menuitem');
                assert.equal(await items.count(), 8);
                assert.deepEqual(await items.evaluateAll((els) => els.map((e) => e.getAttribute('data-chip-menu'))), ENTRIES);
                for (const box of await items.evaluateAll((els) => els.map((e) => e.getBoundingClientRect().height))) assert.ok(box >= 44, `entry ${box}px`);
                assert.equal(await focused(page), '/chip');
                // A press outside closes it.
                // On bare page: a press on a game tile would also open the game, and on a slow machine the page left mid-test.
                const bare = await page.evaluate(() => {
                    for (let y = 150; y < innerHeight - 100; y += 10)
                        for (let x = 4; x < innerWidth; x += 20) {
                            const el = document.elementFromPoint(x, y);
                            if (el && !el.closest('a, button, input, select, summary, iframe, [role], [data-testid=nav-chip]')) return [x, y];
                        }
                    return null;
                });
                assert.ok(bare, 'a bare spot on the home page');
                await page.mouse.click(...bare);
                await menu.waitFor({ state: 'detached' });
                await page.waitForTimeout(300);
                assert.equal(new URL(page.url()).pathname, '/', 'still on the home page');

                // Keyboard: Enter opens on the first, ↓ ↑ Home End move and wrap, Esc closes back on "Chip".
                await chip.focus();
                await page.keyboard.press('Enter');
                await menu.waitFor();
                assert.equal(await focused(page), '/chip');
                await page.keyboard.press('ArrowDown');
                assert.equal(await focused(page), '/chip/home');
                await page.keyboard.press('ArrowUp');
                await page.keyboard.press('ArrowUp');
                assert.equal(await focused(page), 'ship', '↑ on the first wraps to the last');
                await page.keyboard.press('Home');
                assert.equal(await focused(page), '/chip');
                await page.keyboard.press('End');
                assert.equal(await focused(page), 'ship');
                await page.keyboard.press('Escape');
                await menu.waitFor({ state: 'detached' });
                assert.equal(await focused(page), 'nav-chip', 'focus back on Chip');
                assert.equal(await chip.getAttribute('aria-expanded'), 'false');
                // ↑ on the button opens on the last entry; Space opens too.
                await page.keyboard.press('ArrowUp');
                await menu.waitFor();
                assert.equal(await focused(page), 'ship');
                await page.keyboard.press('Escape');
                await page.keyboard.press(' ');
                await menu.waitFor();
                // Enter on an entry opens its page.
                await page.keyboard.press('ArrowDown');
                await page.keyboard.press('ArrowDown');
                await page.keyboard.press('Enter');
                await page.waitForURL(/\/chip\/garage$/);
                assert.deepEqual(uncaught(errors), []);
            } finally {
                await context.close();
            }
        });

        test('1440: on every /chip/* page "Chip" is current, the page entry and its tab too', async () => {
            const { context, page, errors } = await newPage(browser, LAPTOP);
            try {
                for (const path of ['/chip', '/chip/home', '/chip/garage', '/chip/station', '/chip/family']) {
                    await go(page, path);
                    const chip = page.getByTestId('nav-chip');
                    assert.equal(await chip.getAttribute('aria-current'), 'page', path);
                    const tabs = page.getByRole('navigation', { name: 'Các trang của Chip' });
                    assert.equal(await tabs.getByRole('link').count(), 5, path);
                    assert.equal(await tabs.locator('[aria-current=page]').getAttribute('href'), path);
                    await chip.click();
                    const current = page.getByRole('menu').locator('[aria-current=page]');
                    assert.equal(await current.getAttribute('data-chip-menu'), path);
                    await page.keyboard.press('Escape');
                }
                assert.deepEqual(uncaught(errors), []);
            } finally {
                await context.close();
            }
        });

        test('1440: "Hỏi Chip" opens the chat on the page; on /search it goes to the finder', async () => {
            const { context, page, errors } = await newPage(browser, LAPTOP);
            try {
                await go(page, '/chip');
                await page.getByTestId('nav-chip').click();
                await page.getByRole('menuitem', { name: 'Hỏi Chip' }).click();
                await page.getByTestId('chat-panel').waitFor({ timeout: 15_000 });
                assert.equal(await page.getByRole('menu').count(), 0, 'the menu closed');

                await go(page, '/search');
                await page.getByTestId('nav-chip').click();
                assert.equal(await page.getByRole('menuitem', { name: 'Hỏi Chip' }).getAttribute('href'), '/search');
                assert.deepEqual(uncaught(errors), []);
            } finally {
                await context.close();
            }
        });

        test('1440: "Phóng sao" focuses the 9KShip on /play (out to aim), a tap there goes to a game; elsewhere it leads to /play', async () => {
            const { context, page, errors } = await newPage(browser, LAPTOP);
            try {
                await go(page, '/play');
                // The ship is always there (no tuck since 21/12/2026).
                assert.equal(await page.getByTestId('chip-ship-tuck').count(), 0);
                assert.equal(await page.getByTestId('chip-ship-untuck').count(), 0);
                await page.getByTestId('nav-chip').click();
                await page.getByRole('menuitem', { name: 'Phóng sao' }).click();
                await page.getByTestId('chip-ship').waitFor();
                await page.waitForFunction(() => document.activeElement?.getAttribute('data-testid') === 'chip-ship');
                // Trượt ra khi chạm (docs/nghiep-vu/58): opened from the menu, the ship is out at its aiming spot.
                await page.waitForFunction(() => document.querySelector('.chip-ship-dock')?.hasAttribute('data-out'));
                // A tap on the ship out there (owner 21/12/2026): a star to a tile picked at random, then its game.
                await page.waitForTimeout(300);
                await page.getByTestId('chip-ship').click();
                await page.waitForURL((u) => /^\/play\/[a-z0-9-]+$/.test(u.pathname), { timeout: 30_000 });
                // Let the game page finish loading: on WebKit a navigation started before that cuts its requests short.
                await page.waitForLoadState('networkidle');
                assert.deepEqual(uncaught(errors), []);
            } finally {
                await context.close();
            }
            // Elsewhere, on a page of its own: on WebKit a late second navigation to the game (CI, 21/12/2026)
            // cut a goto made on the same page short.
            const other = await newPage(browser, LAPTOP);
            try {
                await go(other.page, '/chip');
                await other.page.getByTestId('nav-chip').click();
                assert.equal(await other.page.getByRole('menuitem', { name: 'Phóng sao' }).getAttribute('href'), '/play');
                assert.deepEqual(uncaught(other.errors), []);
            } finally {
                await other.context.close();
            }
        });

        test('390: the menu panel has a Chip group that opens in place, 44px entries, no sideways scroll', async () => {
            const { context, page, errors } = await newPage(browser, PHONE);
            try {
                await go(page, '/');
                await page.locator('button[aria-controls="navbar-menu"]').click();
                const group = page.getByTestId('menu-chip-group');
                await group.waitFor();
                assert.equal(await group.getAttribute('aria-expanded'), 'false');
                assert.ok((await group.boundingBox()).height >= 44);
                await group.click();
                assert.equal(await group.getAttribute('aria-expanded'), 'true');
                const list = page.locator('#chip-menu-group');
                await list.waitFor();
                const entries = list.locator('[data-chip-menu]');
                assert.equal(await entries.count(), 8);
                for (const h of await entries.evaluateAll((els) => els.map((e) => e.getBoundingClientRect().height))) assert.ok(h >= 44, `entry ${h}px`);
                assert.ok(await noSideways(page), 'no sideways scroll with the group open');
                await group.click();
                assert.equal(await list.count(), 0, 'closes again');

                // On a page of Chip the group is open already, the page marked.
                await go(page, '/chip/home');
                await page.locator('button[aria-controls="navbar-menu"]').click();
                await page.locator('#chip-menu-group').waitFor();
                assert.equal(await page.getByTestId('menu-chip-group').getAttribute('aria-current'), 'page');
                assert.equal(await page.locator('#chip-menu-group [aria-current=page]').getAttribute('href'), '/chip/home');
                await page.locator('#chip-menu-group [data-chip-menu="/chip/garage"]').click();
                await page.waitForURL(/\/chip\/garage$/);
                assert.equal(await page.locator('#navbar-menu').count(), 0, 'the menu closed');
                assert.deepEqual(uncaught(errors), []);
            } finally {
                await context.close();
            }
        });

        for (const path of ['/chip', '/chip/garage', '/ar/chip']) {
            test(`390 ${path}: the tab bar scrolls inside itself, the page never sideways`, async () => {
                const { context, page, errors } = await newPage(browser, PHONE);
                try {
                    await go(page, path);
                    const bar = page.getByTestId('chip-tabs');
                    await bar.waitFor();
                    const row = bar.locator('ul');
                    const sizes = await row.evaluate((el) => ({ scroll: el.scrollWidth, client: el.clientWidth, overflow: getComputedStyle(el).overflowX }));
                    assert.equal(sizes.overflow, 'auto');
                    assert.ok(sizes.client <= PHONE.width, `row ${sizes.client}px`);
                    assert.ok(await noSideways(page), 'no sideways scroll');
                    for (const h of await bar.getByRole('link').evaluateAll((els) => els.map((e) => e.getBoundingClientRect().height))) assert.ok(h >= 44, `tab ${h}px`);
                    // The current tab is in view.
                    const tab = await bar.locator('[aria-current=page]').boundingBox();
                    assert.ok(tab.x >= -1 && tab.x + tab.width <= PHONE.width + 1, `current tab ${JSON.stringify(tab)}`);
                    if (path.startsWith('/ar')) assert.equal(await page.evaluate(() => document.documentElement.dir), 'rtl');
                    assert.deepEqual(uncaught(errors), []);
                } finally {
                    await context.close();
                }
            });
        }
    });
}
