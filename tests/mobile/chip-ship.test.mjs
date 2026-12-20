// 9KShip ở góc (20/12/2026) on / and /play: Chip on the 9KShip in the
// bottom-left corner. On a 390×844 phone the ship is a thumb-sized button
// clear of the chat button and the sides; a finger pulls it back without
// scrolling the page, a star flies to the tile on the aim line, the tile
// glows and "Chơi game này" / "Phóng lại" appear, the page never moves on by
// itself. Tucked away is remembered. Reduced motion lists the tiles as links.
// Under 18, no GamePix tile. Never with the snow plow. Not on a game page.
// On a 1440×900 laptop the keys aim and launch.
import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { BASE, ENGINES, launch, shotOnFailure } from './helpers.mjs';

const TILE = '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200"><rect width="200" height="200" fill="#0ea5e9"/></svg>';
const STUB = '<!doctype html><title>game</title><h1>game</h1>';

async function newPage(browser, { phone = true, reducedMotion = 'no-preference', snow = false, kid = false } = {}) {
    const context = await browser.newContext({
        viewport: phone ? { width: 390, height: 844 } : { width: 1440, height: 900 },
        hasTouch: phone,
        isMobile: phone && browser.browserType().name() === 'chromium',
        deviceScaleFactor: 1,
        locale: 'vi-VN',
        reducedMotion,
    });
    const page = await context.newPage();
    // The snow plow plays on the home page in December; off unless a test wants it.
    await page.addInitScript(
        ({ snow, kid }) => {
            if (snow) localStorage.setItem('game9k.snowPlow', 'force');
            else Object.defineProperty(navigator, 'connection', { get: () => ({ saveData: true }) });
            if (kid) localStorage.setItem('game9k.guestAge.v1', JSON.stringify({ band: '13-15', asks: 1, lastAskedAt: Date.now() }));
        },
        { snow, kid },
    );
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.route(/^https?:\/\/(?!localhost|127\.0\.0\.1)/, (r) => {
        const type = r.request().resourceType();
        if (type === 'image') return r.fulfill({ contentType: 'image/svg+xml', body: TILE });
        if (type === 'document') return r.fulfill({ contentType: 'text/html', body: STUB });
        return r.abort();
    });
    await page.route('**/api/auth/session', (r) => r.fulfill({ contentType: 'application/json', body: 'null' }));
    return { context, page, errors };
}

async function open(page, route) {
    await page.goto(BASE + route, { waitUntil: 'networkidle', timeout: 60_000 });
    const ship = page.getByTestId('chip-ship');
    await ship.waitFor({ timeout: 20_000 });
    return ship;
}

/** The ship's centre, and a tile in the middle of the screen to aim at. */
const plan = (page) =>
    page.evaluate(() => {
        const b = document.querySelector('[data-testid=chip-ship]').parentElement.getBoundingClientRect();
        const o = { x: b.left + 28, y: b.top + 28 };
        const tiles = [...document.querySelectorAll('[data-snow-tile]')]
            .map((e) => ({ r: e.getBoundingClientRect(), href: (e.matches('a') ? e : e.querySelector('a[href]'))?.getAttribute('href') }))
            .filter(({ r }) => r.width > 30 && r.top > 120 && r.bottom < innerHeight - 120 && r.left > 80);
        tiles.sort((a, c) => Math.abs(a.r.top + a.r.height / 2 - innerHeight / 2) - Math.abs(c.r.top + c.r.height / 2 - innerHeight / 2));
        const t = tiles[0];
        const c = { x: t.r.left + t.r.width / 2, y: t.r.top + t.r.height / 2 };
        // The star stops at the first tile on the line (it may be one in front of the one aimed at).
        const len = Math.hypot(c.x - o.x, c.y - o.y);
        const d = { x: (c.x - o.x) / len, y: (c.y - o.y) / len };
        const enter = (r) => {
            let t0 = 0;
            let t1 = Infinity;
            for (const [p, v, lo, hi] of [[o.x, d.x, r.left, r.right], [o.y, d.y, r.top, r.bottom]]) {
                if (Math.abs(v) < 1e-9) { if (p < lo || p > hi) return null; continue; }
                const a = Math.min((lo - p) / v, (hi - p) / v);
                const b = Math.max((lo - p) / v, (hi - p) / v);
                t0 = Math.max(t0, a);
                t1 = Math.min(t1, b);
                if (t0 > t1) return null;
            }
            return t0;
        };
        const onLine = [...document.querySelectorAll('[data-snow-tile]')]
            .map((e) => ({ r: e.getBoundingClientRect(), href: (e.matches('a') ? e : e.querySelector('a[href]'))?.getAttribute('href') }))
            .filter(({ r }) => r.width >= 24 && r.bottom > 80 && r.top < innerHeight)
            .map((x) => ({ ...x, at: enter(x.r) }))
            .filter((x) => x.at !== null && x.at <= len)
            .map((x) => x.href);
        return { o, t: { ...c, href: t.href, onLine } };
    });

/** A finger (Chromium: real touch events through CDP) or a mouse (other engines) pulling from `o` away from `t`. */
async function pull(page, o, t, length = 32) {
    const len = Math.hypot(t.x - o.x, t.y - o.y);
    const end = { x: Math.max(2, o.x - ((t.x - o.x) / len) * length), y: Math.min(o.y - ((t.y - o.y) / len) * length, (await page.evaluate(() => innerHeight)) - 2) };
    if (page.context().browser().browserType().name() === 'chromium') {
        const cdp = await page.context().newCDPSession(page);
        const at = (x, y) => [{ x, y, id: 1, radiusX: 4, radiusY: 4, force: 1 }];
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: at(o.x, o.y) });
        for (let i = 1; i <= 8; i += 1) {
            await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: at(o.x + ((end.x - o.x) * i) / 8, o.y + ((end.y - o.y) * i) / 8) });
            await page.waitForTimeout(30);
        }
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
        await cdp.detach();
    } else {
        await page.mouse.move(o.x, o.y);
        await page.mouse.down();
        await page.mouse.move(end.x, end.y, { steps: 8 });
        await page.waitForTimeout(100);
        await page.mouse.up();
    }
}

const noSideways = (page) => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);

for (const engine of ENGINES) {
    describe(`9KShip in the corner · ${engine}`, () => {
        let browser;
        before(async () => {
            browser = await launch(engine);
        });
        after(async () => {
            await browser?.close();
        });

        for (const route of ['/', '/play']) {
            test(`phone ${route}: bottom-left, thumb-sized, clear of the chat button; a pull lands on a tile and waits for the player`, async () => {
                const { context, page, errors } = await newPage(browser);
                try {
                    const ship = await open(page, route);
                    const box = await ship.boundingBox();
                    assert.ok(box.width >= 44 && box.height >= 44, `ship ${box.width}×${box.height}`);
                    assert.ok(box.x >= 8 && box.x < 40 && box.y + box.height <= 844 - 12 && box.y > 700, `bottom-left: ${JSON.stringify(box)}`);
                    const tuck = await page.getByTestId('chip-ship-tuck').boundingBox();
                    assert.ok(tuck.width >= 44 && tuck.height >= 44, 'the tuck button is a 44px target');
                    // Level with the ship, never above it: a ✕ above the ship sat on the text of the buttons below it.
                    assert.ok(tuck.y >= box.y && tuck.y + tuck.height <= box.y + box.height, `tuck ${JSON.stringify(tuck)} within the ship's height ${JSON.stringify(box)}`);
                    const chat = await page.getByTestId('chat-open').boundingBox().catch(() => null);
                    if (chat) assert.ok(box.x + box.width < chat.x && tuck.x + tuck.width < chat.x, 'not over the chat button');
                    assert.equal(await page.locator('[data-testid=chip-launch-card]').count(), 0, 'the old card is gone');
                    assert.ok(await noSideways(page), 'no sideways scroll');

                    const { o, t } = await plan(page);
                    const scrollBefore = await page.evaluate(() => window.scrollY);
                    const urlBefore = page.url();
                    await pull(page, o, t);
                    assert.equal(await page.evaluate(() => window.scrollY), scrollBefore, 'the page did not move while pulling');
                    const hit = page.getByTestId('chip-ship-hit');
                    await hit.waitFor({ timeout: 6_000 });
                    assert.match(await hit.textContent(), /Ngôi sao đã tới/);
                    assert.doesNotMatch(await hit.textContent(), /bắn/i);
                    assert.ok((await hit.getByRole('button', { name: 'Phóng lại' }).boundingBox()).height >= 44);
                    const go = hit.getByRole('link', { name: 'Chơi game này' });
                    const href = await go.getAttribute('href');
                    assert.ok(t.onLine.includes(href), `${href} is on the aim line (${t.onLine.join(', ')})`);
                    // Never moves on by itself.
                    await page.waitForTimeout(1_500);
                    assert.equal(page.url(), urlBefore);
                    assert.ok(await noSideways(page), 'no sideways scroll after the flight');
                    await go.click();
                    await page.waitForURL((u) => u.pathname === href, { timeout: 30_000 });
                    assert.deepEqual(errors, []);
                } catch (e) {
                    await shotOnFailure(page, `chip-ship-${route}-${engine}`);
                    throw e;
                } finally {
                    await context.close();
                }
            });
        }

        test('phone: "Phóng lại" clears the glow and gives the ship back; a tap shows how to aim', async () => {
            const { context, page, errors } = await newPage(browser);
            try {
                const ship = await open(page, '/play');
                const { o, t } = await plan(page);
                await pull(page, o, t);
                await page.getByTestId('chip-ship-hit').waitFor({ timeout: 6_000 });
                assert.equal(await page.evaluate(() => document.documentElement.getAttribute('data-chip-ship')), 'on', 'busy while the result is open');
                await page.getByTestId('chip-ship-again').click();
                assert.equal(await page.getByTestId('chip-ship-hit').count(), 0);
                assert.equal(await page.evaluate(() => document.documentElement.hasAttribute('data-chip-ship')), false, 'free again');
                await ship.tap?.().catch(() => ship.click());
                await page.getByTestId('chip-ship-hint').waitFor({ timeout: 5_000 });
                assert.match(await page.getByTestId('chip-ship-hint').textContent(), /Kéo ngược phi thuyền/);
                assert.deepEqual(errors, []);
            } catch (e) {
                await shotOnFailure(page, `chip-ship-again-${engine}`);
                throw e;
            } finally {
                await context.close();
            }
        });

        test('phone: tucked away and remembered; lifted above a bar or note in its corner, never hidden', async () => {
            const { context, page } = await newPage(browser);
            try {
                await open(page, '/');
                await page.getByTestId('chip-ship-tuck').click();
                assert.equal(await page.getByTestId('chip-ship').count(), 0);
                const untuck = page.getByTestId('chip-ship-untuck');
                assert.ok((await untuck.boundingBox()).height >= 44);
                await page.goto(BASE + '/play', { waitUntil: 'networkidle' });
                await page.getByTestId('chip-ship-untuck').waitFor();
                assert.equal(await page.getByTestId('chip-ship').count(), 0, 'tucked on the other page too');
                await page.getByTestId('chip-ship-untuck').click();
                await page.getByTestId('chip-ship').waitFor();
                assert.equal(await page.evaluate(() => localStorage.getItem('g9k:chip-ship')), 'open');
                // A note in the corner (the language note, the daily reminder on a phone, the consent prompt)
                // lifts the ship above it; the ship stays visible and goes back down when the note goes.
                const before = await page.getByTestId('chip-ship').boundingBox();
                await page.evaluate(() => {
                    const d = document.createElement('div');
                    d.setAttribute('data-corner-busy', '');
                    d.id = 'busy-note';
                    d.style.cssText = 'position:fixed;left:0;right:0;bottom:0;height:80px;z-index:40;background:#333';
                    document.body.appendChild(d);
                });
                await page.waitForFunction(() => document.documentElement.hasAttribute('data-ship-lifted'));
                assert.equal(await page.getByTestId('chip-ship').isVisible(), true, 'still visible');
                const lifted = await page.getByTestId('chip-ship').boundingBox();
                assert.ok(lifted.y + lifted.height <= 844 - 80, `above the note: ${JSON.stringify(lifted)}`);
                await page.evaluate(() => document.getElementById('busy-note').remove());
                await page.waitForFunction(() => !document.documentElement.hasAttribute('data-ship-lifted'));
                assert.equal(Math.round((await page.getByTestId('chip-ship').boundingBox()).y), Math.round(before.y), 'back in its corner');
                // A note away from the corner (the daily reminder, centred on a laptop) leaves the ship where it is.
                await page.evaluate(() => {
                    const d = document.createElement('div');
                    d.setAttribute('data-corner-busy', '');
                    d.id = 'busy-centre';
                    d.style.cssText = 'position:fixed;left:150px;width:200px;bottom:0;height:80px';
                    document.body.appendChild(d);
                });
                await page.waitForTimeout(100);
                assert.equal(await page.evaluate(() => document.documentElement.hasAttribute('data-ship-lifted')), false);
            } catch (e) {
                await shotOnFailure(page, `chip-ship-tuck-${engine}`);
                throw e;
            } finally {
                await context.close();
            }
        });

        test('reduced motion: no canvas, no flight; touching the ship lists the tiles as links', async () => {
            const { context, page, errors } = await newPage(browser, { reducedMotion: 'reduce' });
            try {
                const ship = await open(page, '/play');
                await ship.click();
                const list = page.getByTestId('chip-ship-list');
                await list.waitFor({ timeout: 10_000 });
                assert.equal(await page.locator('canvas[data-testid=chip-ship-sky]').count(), 0);
                const links = page.getByTestId('chip-ship-link');
                assert.ok((await links.count()) > 0, 'tiles on the screen, as links');
                const href = await links.first().getAttribute('href');
                assert.match(href, /^\/play\/[a-z0-9-]+$/);
                assert.ok((await links.first().boundingBox()).height >= 44);
                await links.first().click();
                await page.waitForURL((u) => u.pathname === href, { timeout: 30_000 });
                assert.deepEqual(errors, []);
            } catch (e) {
                await shotOnFailure(page, `chip-ship-still-${engine}`);
                throw e;
            } finally {
                await context.close();
            }
        });

        test('under 18 on this device: no GamePix tile can be aimed at or listed', async () => {
            const { context, page, errors } = await newPage(browser, { reducedMotion: 'reduce', kid: true });
            try {
                const ship = await open(page, '/');
                await page.waitForFunction(() => document.documentElement.hasAttribute('data-kid'), null, { timeout: 20_000 });
                const blocked = await page.evaluate(() =>
                    [...document.querySelectorAll('[data-tp]')].flatMap((e) => [...(e.matches('a') ? [e] : []), ...e.querySelectorAll('a[href]')].map((a) => a.getAttribute('href'))),
                );
                await ship.click();
                await page.getByTestId('chip-ship-list').waitFor({ timeout: 10_000 });
                const listed = await page.getByTestId('chip-ship-link').evaluateAll((els) => els.map((e) => e.getAttribute('href')));
                assert.deepEqual(listed.filter((h) => blocked.includes(h)), []);
                assert.deepEqual(errors, []);
            } catch (e) {
                await shotOnFailure(page, `chip-ship-kid-${engine}`);
                throw e;
            } finally {
                await context.close();
            }
        });

        test('never with the snow plow: touching the ship ends its round', async () => {
            const { context, page, errors } = await newPage(browser, { snow: true });
            try {
                const ship = await open(page, '/');
                const show = page.locator('[data-testid="snow-show"]');
                await show.waitFor({ timeout: 25_000 });
                const { o, t } = await plan(page);
                await pull(page, o, t);
                await show.waitFor({ state: 'detached', timeout: 3_000 });
                await page.getByTestId('chip-ship-hit').waitFor({ timeout: 6_000 });
                // While the result is open the plow waits.
                await page.waitForTimeout(6_000);
                assert.equal(await show.count(), 0, 'no new round while the ship is busy');
                assert.ok(await ship.isVisible());
                assert.deepEqual(errors, []);
            } catch (e) {
                await shotOnFailure(page, `chip-ship-snow-${engine}`);
                throw e;
            } finally {
                await context.close();
            }
        });

        test('in another language (/en/play) the ship stays in that language: "Play this game" opens /en/play/<id>', async () => {
            const { context, page, errors } = await newPage(browser);
            try {
                await open(page, '/en/play');
                const { o, t } = await plan(page);
                await pull(page, o, t);
                const hit = page.getByTestId('chip-ship-hit');
                await hit.waitFor({ timeout: 6_000 });
                const href = await hit.getByRole('link', { name: 'Play this game' }).getAttribute('href');
                assert.match(href, /^\/en\/play\/[a-z0-9-]+$/);
                assert.ok(t.onLine.includes(href), `${href} is on the aim line`);
                assert.deepEqual(errors, []);
            } catch (e) {
                await shotOnFailure(page, `chip-ship-en-${engine}`);
                throw e;
            } finally {
                await context.close();
            }
        });

        test('no ship on a game page: while playing, only the game', async () => {
            const { context, page } = await newPage(browser);
            try {
                await page.goto(BASE + '/play/g9k-2048', { waitUntil: 'load', timeout: 60_000 });
                await page.waitForTimeout(1_500);
                assert.equal(await page.getByTestId('chip-ship').count(), 0);
            } finally {
                await context.close();
            }
        });

        test('laptop: Tab to the ship, arrows pick a tile, Enter launches; focus goes to "Chơi game này"', async () => {
            const { context, page, errors } = await newPage(browser, { phone: false });
            try {
                const ship = await open(page, '/play');
                const box = await ship.boundingBox();
                assert.ok(box.x < 40 && box.y > 900 - 90, `bottom-left at 1440×900: ${JSON.stringify(box)}`);
                await ship.focus();
                await page.keyboard.press('ArrowUp');
                await page.keyboard.press('ArrowUp');
                await page.keyboard.press('Enter');
                const hit = page.getByTestId('chip-ship-hit');
                await hit.waitFor({ timeout: 6_000 });
                assert.equal(await page.evaluate(() => document.activeElement?.getAttribute('data-testid')), 'chip-ship-go');
                await page.keyboard.press('Escape');
                assert.equal(await hit.count(), 0);
                assert.equal(await page.evaluate(() => document.activeElement?.getAttribute('data-testid')), 'chip-ship');
                assert.deepEqual(errors, []);
            } catch (e) {
                await shotOnFailure(page, `chip-ship-keys-${engine}`);
                throw e;
            } finally {
                await context.close();
            }
        });
    });
}
