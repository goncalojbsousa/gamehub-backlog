// 9KShip ở góc (20/12/2026) on / and /play: Chip on the 9KShip in the
// bottom-left corner. On a 390×844 phone the ship rests in the corner as a
// thumb-sized button clear of the chat button, always there (no tuck since
// 21/12/2026). A tap (owner 21/12/2026), in the corner or out, sends a star to
// a tile on the screen picked at random and opens its game (/en/play stays in
// English); a touch elsewhere on the way stops it. A pull straight from the
// corner counts the finger's movement three times (kéo ngay); out (keyboard
// focus, Chip's menu) a pull counts once. A finger pulls without scrolling the
// page, a star flies to the tile, the tile glows and "Chơi game này" /
// "Phóng lại" appear: after a pull the page waits for the player. A weak pull
// lands on a near tile, a strong one on a tile behind it. Reduced motion: a
// tap opens the picked game at once. Under 18, no GamePix tile is ever picked.
// Never with the snow plow. Not on a game page. On a 1440×900 laptop Tab
// brings the ship out, the keys aim and launch, Esc and blur send it back.
import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { BASE, ENGINES, launch, shotOnFailure } from './helpers.mjs';
import { uncaught } from './lib/nav-cut.mjs';

const TILE = '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200"><rect width="200" height="200" fill="#0ea5e9"/></svg>';
const STUB = '<!doctype html><title>game</title><h1>game</h1>';
/** aim.ts: a pull this long is full power. */
const PULL_MAX = 96;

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

/** Where the ship slides to while aiming (gesture.ts SHIP_OUT). */
const OUT = { x: 48, y: 64 };

/** The ship's centre at rest (`c`), its aiming spot (`o`), and a tile in the middle of the screen to aim at. */
const plan = (page) =>
    page.evaluate((OUT) => {
        const b = document.querySelector('[data-testid=chip-ship]').closest('.chip-ship-dock').getBoundingClientRect();
        const c = { x: b.left + 28, y: b.top + 28 };
        const o = { x: c.x + OUT.x, y: c.y - OUT.y };
        const tiles = [...document.querySelectorAll('[data-snow-tile]')]
            .map((e) => ({ r: e.getBoundingClientRect(), href: (e.matches('a') ? e : e.querySelector('a[href]'))?.getAttribute('href') }))
            .filter(({ r }) => r.width > 30 && r.top > 120 && r.bottom < innerHeight - 120 && r.left > 80 && r.right < innerWidth);
        tiles.sort((a, c) => Math.abs(a.r.top + a.r.height / 2 - innerHeight / 2) - Math.abs(c.r.top + c.r.height / 2 - innerHeight / 2));
        const t = tiles[0];
        const m = { x: t.r.left + t.r.width / 2, y: t.r.top + t.r.height / 2 };
        // A short pull lands on a near tile on the line (it may be one in front of the one aimed at).
        const len = Math.hypot(m.x - o.x, m.y - o.y);
        const d = { x: (m.x - o.x) / len, y: (m.y - o.y) / len };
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
        return { c, o, t: { ...m, href: t.href, onLine } };
    }, OUT);

/** Two tiles one behind the other on a line from the aiming spot `o`, with every tile's distance from it. */
const laneOf = (page) =>
    page.evaluate((OUT) => {
        const b = document.querySelector('[data-testid=chip-ship]').closest('.chip-ship-dock').getBoundingClientRect();
        const c = { x: b.left + 28, y: b.top + 28 };
        const o = { x: c.x + OUT.x, y: c.y - OUT.y };
        // A star may land on any tile it crosses, also one level with the ship or cut by the screen's edge: `dist` knows them all.
        const seen = [...document.querySelectorAll('[data-snow-tile]')]
            .map((e) => ({ r: e.getBoundingClientRect(), href: (e.matches('a') ? e : e.querySelector('a[href]'))?.getAttribute('href') }))
            .filter(({ r }) => r.width > 30 && r.bottom > 90 && r.top < innerHeight && r.left < innerWidth && r.right > 0)
            .map((t) => ({ ...t, m: { x: t.r.left + t.r.width / 2, y: t.r.top + t.r.height / 2 } }));
        const tiles = seen
            .filter(({ r }) => r.top > 90 && r.bottom < innerHeight && r.right < innerWidth && r.left >= 0)
            .filter((t) => t.m.y < o.y - 60);
        const crosses = (d, r) => {
            let t0 = 0;
            let t1 = Infinity;
            for (const [p, v, lo, hi] of [[o.x, d.x, r.left, r.right], [o.y, d.y, r.top, r.bottom]]) {
                if (Math.abs(v) < 1e-9) { if (p < lo || p > hi) return false; continue; }
                t0 = Math.max(t0, Math.min((lo - p) / v, (hi - p) / v));
                t1 = Math.min(t1, Math.max((lo - p) / v, (hi - p) / v));
                if (t0 > t1) return false;
            }
            return true;
        };
        const dist = (t) => Math.hypot(t.m.x - o.x, t.m.y - o.y);
        for (const far of tiles.sort((a, z) => dist(z) - dist(a))) {
            const len = dist(far);
            const d = { x: (far.m.x - o.x) / len, y: (far.m.y - o.y) / len };
            const near = tiles.filter((t) => t !== far && dist(t) < len - 60 && crosses(d, t.r)).sort((a, z) => dist(a) - dist(z))[0];
            if (near) return { c, o, far: { ...far.m, href: far.href }, near: near.href, dist: Object.fromEntries([...seen, ...tiles].map((t) => [t.href, dist(t)])) };
        }
        return null;
    }, OUT);

/**
 * A finger (Chromium: real touch events through CDP) or a mouse (other engines) that goes down at
 * `start` and moves `length` px straight away from the tile `t` as seen from the aiming spot `o`.
 * `length` 0 is a tap; `jitter` wobbles it that much without meaning to pull.
 */
async function pull(page, start, o, t, length = 12, { jitter = 0 } = {}) {
    const len = Math.hypot(t.x - o.x, t.y - o.y);
    const h = await page.evaluate(() => innerHeight);
    const end = { x: Math.max(2, start.x - ((t.x - o.x) / len) * length + jitter), y: Math.min(start.y - ((t.y - o.y) / len) * length + jitter, h - 2) };
    if (page.context().browser().browserType().name() === 'chromium') {
        const cdp = await page.context().newCDPSession(page);
        const at = (x, y) => [{ x, y, id: 1, radiusX: 4, radiusY: 4, force: 1 }];
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: at(start.x, start.y) });
        for (let i = 1; i <= 8; i += 1) {
            await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: at(start.x + ((end.x - start.x) * i) / 8, start.y + ((end.y - start.y) * i) / 8) });
            await page.waitForTimeout(30);
        }
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
        await cdp.detach();
    } else {
        await page.mouse.move(start.x, start.y);
        await page.mouse.down();
        await page.mouse.move(end.x, end.y, { steps: 8 });
        await page.waitForTimeout(100);
        await page.mouse.up();
    }
}

/** The ship's button box, once it has stopped sliding. */
async function shipBox(page) {
    await page.waitForTimeout(350);
    return page.getByTestId('chip-ship').boundingBox();
}
const isOut = (page) => page.evaluate(() => document.querySelector('.chip-ship-dock')?.hasAttribute('data-out'));
/** Neither a star's result nor its fall: nothing was launched. */
const nothingLaunched = async (page) => (await page.getByTestId('chip-ship-hit').count()) === 0 && (await page.getByTestId('chip-ship-miss').count()) === 0;

/** Paths of the game tiles at least partly on the screen now (a tap picks one of these). */
const tilesSeen = (page) =>
    page.evaluate(() =>
        [...document.querySelectorAll('[data-snow-tile]')]
            .filter((e) => {
                const r = e.getBoundingClientRect();
                return r.width > 0 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth;
            })
            .map((e) => (e.matches('a') ? e : e.querySelector('a[href]'))?.getAttribute('href'))
            .filter(Boolean),
    );

/** A tap with a finger (Chromium: real touch events through CDP), or a click elsewhere. */
async function tapAt(page, p) {
    if (page.context().browser().browserType().name() === 'chromium') {
        const cdp = await page.context().newCDPSession(page);
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: p.x, y: p.y, id: 1, radiusX: 4, radiusY: 4, force: 1 }] });
        await page.waitForTimeout(40);
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
        await cdp.detach();
    } else await page.mouse.click(p.x, p.y);
}

/** A bare part of the page: no link or button there nor within a fingertip (Chrome gives a near miss to the link beside it). */
const bareSpot = (page) =>
    page.evaluate(() => {
        for (let y = 120; y < innerHeight - 140; y += 10)
            for (let x = 150; x < innerWidth - 24; x += 10)
                if ([[0, 0], [-20, 0], [20, 0], [0, -20], [0, 20], [-14, -14], [14, -14], [-14, 14], [14, 14]].every(([dx, dy]) => !document.elementFromPoint(x + dx, y + dy)?.closest('a, button, input, [role=button], .chip-ship-dock'))) return { x, y };
        return null;
    });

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
                    // At rest in the corner, over nothing (owner 21/12/2026: out of the corner it sat on a button).
                    assert.ok(box.x >= 8 && box.x < 40 && box.y + box.height <= 844 - 12 && box.y > 750, `bottom-left: ${JSON.stringify(box)}`);
                    assert.equal(await isOut(page), false);
                    // Always there, nothing beside it to tuck it away (owner 21/12/2026).
                    assert.equal(await page.getByTestId('chip-ship-tuck').count(), 0);
                    assert.equal(await page.locator('.chip-ship-dock button').count(), 1, 'one button: the ship');
                    const chat = await page.getByTestId('chat-open').boundingBox().catch(() => null);
                    if (chat) assert.ok(box.x + box.width < chat.x, 'not over the chat button');
                    assert.equal(await page.locator('[data-testid=chip-launch-card]').count(), 0, 'the old card is gone');
                    assert.ok(await noSideways(page), 'no sideways scroll');

                    const { c, o, t } = await plan(page);
                    const scrollBefore = await page.evaluate(() => window.scrollY);
                    const urlBefore = page.url();
                    await pull(page, c, o, t);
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
                    // Let the game page finish loading: on WebKit a navigation started before that cuts its requests short.
                    await page.waitForLoadState('networkidle');
                    assert.deepEqual(uncaught(errors), []);
                } catch (e) {
                    await shotOnFailure(page, `chip-ship-${route}-${engine}`);
                    throw e;
                } finally {
                    await context.close();
                }
            });
        }

        test('phone: "Phóng lại" clears the glow and gives the ship back', async () => {
            const { context, page, errors } = await newPage(browser);
            try {
                const ship = await open(page, '/play');
                const { c, o, t } = await plan(page);
                await pull(page, c, o, t);
                await page.getByTestId('chip-ship-hit').waitFor({ timeout: 6_000 });
                assert.equal(await page.evaluate(() => document.documentElement.getAttribute('data-chip-ship')), 'on', 'busy while the result is open');
                await page.getByTestId('chip-ship-again').click();
                assert.equal(await page.getByTestId('chip-ship-hit').count(), 0);
                assert.equal(await page.evaluate(() => document.documentElement.hasAttribute('data-chip-ship')), false, 'free again');
                assert.ok(await ship.isVisible());
                assert.deepEqual(uncaught(errors), []);
            } catch (e) {
                await shotOnFailure(page, `chip-ship-again-${engine}`);
                throw e;
            } finally {
                await context.close();
            }
        });

        for (const route of ['/', '/play']) {
            test(`phone ${route}: a tap sends a star to a tile on the screen, it glows, then its game opens`, async () => {
                const { context, page, errors } = await newPage(browser);
                try {
                    const ship = await open(page, route);
                    const seen = await tilesSeen(page);
                    assert.ok(seen.length > 0, 'tiles on the screen');
                    const box = await ship.boundingBox();
                    await tapAt(page, { x: box.x + box.width / 2, y: box.y + box.height / 2 });
                    // On its way: the ship is busy, its star drawn on the canvas, said for a screen reader; nothing open yet.
                    // The ship's code loads on this first touch, so its canvas comes when it comes: wait for it, not for a fixed time.
                    await page.locator('canvas[data-testid=chip-ship-sky]').waitFor({ state: 'attached', timeout: 10_000 });
                    assert.equal(await page.locator('canvas[data-testid=chip-ship-sky]').count(), 1);
                    assert.equal(await page.evaluate(() => document.documentElement.getAttribute('data-chip-ship')), 'on');
                    assert.equal(new URL(page.url()).pathname, route, 'not straight away: the star flies first');
                    assert.match((await page.locator('.chip-ship-dock p[role=status]').textContent()) ?? '', /^Chip phóng sao tới .+/);
                    assert.ok(await nothingLaunched(page), 'no result card: it goes straight in');
                    await page.waitForURL((u) => /^\/play\/[a-z0-9-]+$/.test(u.pathname), { timeout: 30_000 });
                    // Let the game page finish loading: on WebKit a navigation started before that cuts its requests short.
                    await page.waitForLoadState('networkidle');
                    const path = new URL(page.url()).pathname;
                    assert.ok(seen.includes(path), `${path} was on the screen (${seen.join(', ')})`);
                    assert.deepEqual(uncaught(errors), []);
                } catch (e) {
                    await shotOnFailure(page, `chip-ship-dash-${route}-${engine}`);
                    throw e;
                } finally {
                    await context.close();
                }
            });
        }

        test('phone: a touch elsewhere while the star flies stops it: no game opens, the ship is free', async () => {
            const { context, page, errors } = await newPage(browser);
            try {
                const ship = await open(page, '/play');
                const bare = await bareSpot(page);
                assert.ok(bare, 'a bare spot');
                const box = await ship.boundingBox();
                await tapAt(page, { x: box.x + box.width / 2, y: box.y + box.height / 2 });
                await page.waitForTimeout(80);
                await tapAt(page, bare);
                await page.waitForTimeout(2_500);
                assert.equal(new URL(page.url()).pathname, '/play', 'still on /play');
                assert.equal(await page.evaluate(() => document.documentElement.hasAttribute('data-chip-ship')), false, 'free again');
                assert.equal(await isOut(page), false);
                assert.deepEqual(uncaught(errors), []);
            } catch (e) {
                await shotOnFailure(page, `chip-ship-dash-stop-${engine}`);
                throw e;
            } finally {
                await context.close();
            }
        });

        test('phone, out to aim (Chip\'s menu, the keyboard): a weak pull from there lands near, a full pull far', async () => {
            const { context, page, errors } = await newPage(browser);
            try {
                const ship = await open(page, '/play');
                const rest = await shipBox(page);
                const lane = await laneOf(page);
                assert.ok(lane, 'two tiles on one line');
                // Focus brings the ship out (Chip's menu "⭐ Phóng sao" does this), nothing flies.
                await ship.focus();
                const out = await shipBox(page);
                assert.equal(await isOut(page), true, 'out');
                const cx = out.x + out.width / 2;
                const cy = out.y + out.height / 2;
                assert.ok(Math.abs(cx - lane.o.x) < 2 && Math.abs(cy - lane.o.y) < 2, `at the aiming spot: ${cx},${cy}`);
                // Room for a full-power pull (PULL_MAX, aim.ts) left and below the ship out there.
                assert.ok(cx >= PULL_MAX + 8 && 844 - cy >= PULL_MAX + 8, `room to pull: ${cx}px left, ${844 - cy}px below`);
                assert.ok(await nothingLaunched(page));
                // Weak pull from the ship where it now is.
                await pull(page, lane.o, lane.o, lane.far, 22);
                const hit = page.getByTestId('chip-ship-hit');
                await hit.waitFor({ timeout: 6_000 });
                const weak = await hit.getByRole('link').first().getAttribute('href');
                assert.ok(lane.dist[weak] <= lane.dist[lane.near] + 1, `weak ${weak} (${lane.dist[weak]}) vs near ${lane.near} (${lane.dist[lane.near]})`);
                assert.equal(await isOut(page), false, 'launched: back to the corner');
                assert.ok(Math.abs((await shipBox(page)).x - rest.x) < 1);
                await page.getByTestId('chip-ship-again').click();
                // Out again, then a full pull: over the near tile to the farthest on the line.
                await ship.evaluate((b) => b.blur());
                await ship.focus();
                await shipBox(page);
                assert.equal(await isOut(page), true, 'out again');
                await pull(page, lane.o, lane.o, lane.far, PULL_MAX + 6);
                await hit.waitFor({ timeout: 6_000 });
                const strong = await hit.getByRole('link').first().getAttribute('href');
                assert.ok(lane.dist[strong] >= lane.dist[lane.far.href] - 1, `strong ${strong} (${lane.dist[strong]}) vs far ${lane.far.href} (${lane.dist[lane.far.href]})`);
                assert.ok(await ship.isVisible());
                assert.deepEqual(uncaught(errors), []);
            } catch (e) {
                await shotOnFailure(page, `chip-ship-tap-pull-${engine}`);
                throw e;
            } finally {
                await context.close();
            }
        });

        test('phone, kéo ngay: pulling straight from the corner reaches full power; a weak pull lands nearer', async () => {
            const { context, page, errors } = await newPage(browser);
            try {
                await open(page, '/play');
                const lane = await laneOf(page);
                assert.ok(lane, 'two tiles on one line');
                const hit = page.getByTestId('chip-ship-hit');
                // Full power: PULL_MAX / 3 of real movement (aim.ts CORNER_GAIN), from the corner, on the screen.
                await pull(page, lane.c, lane.o, lane.far, PULL_MAX / 3 + 4);
                await hit.waitFor({ timeout: 6_000 });
                const strong = await hit.getByRole('link').first().getAttribute('href');
                assert.ok(lane.dist[strong] >= lane.dist[lane.far.href] - 1, `strong ${strong} vs far ${lane.far.href}`);
                await page.getByTestId('chip-ship-again').click();
                await page.waitForTimeout(350);
                assert.equal(await isOut(page), false);
                await pull(page, lane.c, lane.o, lane.far, 11);
                await hit.waitFor({ timeout: 6_000 });
                const weak = await hit.getByRole('link').first().getAttribute('href');
                assert.ok(lane.dist[weak] < lane.dist[strong], `weak ${weak} (${lane.dist[weak]}) nearer than strong ${strong} (${lane.dist[strong]})`);
                assert.deepEqual(uncaught(errors), []);
            } catch (e) {
                await shotOnFailure(page, `chip-ship-pull-now-${engine}`);
                throw e;
            } finally {
                await context.close();
            }
        });

        test('phone: back to the corner without a launch: a touch elsewhere, 4 s untouched', async () => {
            const { context, page, errors } = await newPage(browser);
            try {
                const ship = await open(page, '/play');
                const rest = await shipBox(page);
                const back = async (why) => {
                    await page.waitForTimeout(350);
                    assert.equal(await isOut(page), false, why);
                    assert.ok(Math.abs((await shipBox(page)).x - rest.x) < 1, why);
                    assert.ok(await nothingLaunched(page), `${why}: nothing launched`);
                    assert.equal(new URL(page.url()).pathname, '/play', `${why}: still on /play`);
                };
                await ship.focus();
                await shipBox(page);
                assert.equal(await isOut(page), true);
                const bare = await bareSpot(page);
                assert.ok(bare, 'a bare spot');
                await tapAt(page, bare);
                await back('a touch elsewhere');
                await ship.focus();
                await shipBox(page);
                assert.equal(await isOut(page), true);
                await page.waitForTimeout(4_600);
                await back('4 s untouched');
                assert.deepEqual(uncaught(errors), []);
            } catch (e) {
                await shotOnFailure(page, `chip-ship-back-${engine}`);
                throw e;
            } finally {
                await context.close();
            }
        });

        test('phone: always there, even for a player who tucked it away before; lifted above a bar or note in its corner, never hidden', async () => {
            const { context, page } = await newPage(browser);
            try {
                // The old "tucked away" choice on this device no longer hides it.
                await page.addInitScript(() => localStorage.setItem('g9k:chip-ship', 'closed'));
                await open(page, '/');
                assert.equal(await page.getByTestId('chip-ship-untuck').count(), 0);
                assert.ok(await page.getByTestId('chip-ship').isVisible());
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

        test('reduced motion: no canvas, no flight, no list; a tap opens a game picked among those on the screen', async () => {
            const { context, page, errors } = await newPage(browser, { reducedMotion: 'reduce' });
            try {
                const ship = await open(page, '/play');
                const seen = await tilesSeen(page);
                const box = await ship.boundingBox();
                await tapAt(page, { x: box.x + box.width / 2, y: box.y + box.height / 2 });
                await page.waitForURL((u) => /^\/play\/[a-z0-9-]+$/.test(u.pathname), { timeout: 30_000 });
                // Let the game page finish loading: on WebKit a navigation started before that cuts its requests short.
                await page.waitForLoadState('networkidle');
                const path = new URL(page.url()).pathname;
                assert.ok(seen.includes(path), `${path} was on the screen`);
                assert.deepEqual(uncaught(errors), []);
            } catch (e) {
                await shotOnFailure(page, `chip-ship-still-${engine}`);
                throw e;
            } finally {
                await context.close();
            }
        });

        test('reduced motion, laptop: Enter on the ship opens a game picked on the screen; never a list', async () => {
            const { context, page, errors } = await newPage(browser, { phone: false, reducedMotion: 'reduce' });
            try {
                const ship = await open(page, '/play');
                const seen = await tilesSeen(page);
                await ship.focus();
                assert.equal(await page.locator('canvas[data-testid=chip-ship-sky]').count(), 0);
                await page.keyboard.press('Enter');
                await page.waitForURL((u) => /^\/play\/[a-z0-9-]+$/.test(u.pathname), { timeout: 30_000 });
                // Let the game page finish loading: on WebKit a navigation started before that cuts its requests short.
                await page.waitForLoadState('networkidle');
                assert.ok(seen.includes(new URL(page.url()).pathname));
                assert.deepEqual(uncaught(errors), []);
            } catch (e) {
                await shotOnFailure(page, `chip-ship-still-keys-${engine}`);
                throw e;
            } finally {
                await context.close();
            }
        });

        test('under 18 on this device: a tap never picks a GamePix tile (EMB-1)', async () => {
            const picked = [];
            const errors = [];
            // A fresh page each round (the age is set again by its init script): on WebKit the game
            // page of the round before could still navigate while the next round opened '/'.
            for (let i = 0; i < 6; i += 1) {
                const { context, page, errors: seen } = await newPage(browser, { reducedMotion: 'reduce', kid: true });
                try {
                    const ship = await open(page, '/');
                    await page.waitForFunction(() => document.documentElement.hasAttribute('data-kid'), null, { timeout: 20_000 });
                    const blocked = await page.evaluate(() =>
                        [...document.querySelectorAll('[data-tp]')].flatMap((e) => [...(e.matches('a') ? [e] : []), ...e.querySelectorAll('a[href]')].map((a) => a.getAttribute('href'))),
                    );
                    const box = await ship.boundingBox();
                    await tapAt(page, { x: box.x + box.width / 2, y: box.y + box.height / 2 });
                    await page.waitForURL((u) => /^\/play\/[a-z0-9-]+$/.test(u.pathname), { timeout: 30_000 });
                    picked.push(new URL(page.url()).pathname);
                    assert.ok(!blocked.includes(picked.at(-1)), `${picked.at(-1)} is blocked for under 18`);
                    errors.push(...seen);
                } catch (e) {
                    await shotOnFailure(page, `chip-ship-kid-${engine}`);
                    throw e;
                } finally {
                    await context.close();
                }
            }
            assert.equal(picked.length, 6);
            assert.deepEqual(uncaught(errors), []);
        });

        test('never with the snow plow: touching the ship ends its round', async () => {
            const { context, page, errors } = await newPage(browser, { snow: true });
            try {
                const ship = await open(page, '/');
                const show = page.locator('[data-testid="snow-show"]');
                await show.waitFor({ timeout: 25_000 });
                const { c, o, t } = await plan(page);
                await pull(page, c, o, t);
                await show.waitFor({ state: 'detached', timeout: 3_000 });
                await page.getByTestId('chip-ship-hit').waitFor({ timeout: 6_000 });
                // While the result is open the plow waits.
                await page.waitForTimeout(6_000);
                assert.equal(await show.count(), 0, 'no new round while the ship is busy');
                assert.ok(await ship.isVisible());
                assert.deepEqual(uncaught(errors), []);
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
                const { c, o, t } = await plan(page);
                await pull(page, c, o, t);
                const hit = page.getByTestId('chip-ship-hit');
                await hit.waitFor({ timeout: 6_000 });
                const href = await hit.getByRole('link', { name: 'Play this game' }).getAttribute('href');
                assert.match(href, /^\/en\/play\/[a-z0-9-]+$/);
                assert.ok(t.onLine.includes(href), `${href} is on the aim line`);
                assert.deepEqual(uncaught(errors), []);
            } catch (e) {
                await shotOnFailure(page, `chip-ship-en-${engine}`);
                throw e;
            } finally {
                await context.close();
            }
        });

        test('in another language a tap stays in it: /en/play → /en/play/<id>', async () => {
            const { context, page, errors } = await newPage(browser);
            try {
                const ship = await open(page, '/en/play');
                const seen = await tilesSeen(page);
                const box = await ship.boundingBox();
                await tapAt(page, { x: box.x + box.width / 2, y: box.y + box.height / 2 });
                await page.waitForURL((u) => /^\/en\/play\/[a-z0-9-]+$/.test(u.pathname), { timeout: 30_000 });
                // Let the game page finish loading: on WebKit a navigation started before that cuts its requests short.
                await page.waitForLoadState('networkidle');
                const path = new URL(page.url()).pathname;
                assert.ok(seen.includes(path) || seen.includes(path.replace(/^\/en/, '')), `${path} was on the screen`);
                assert.deepEqual(uncaught(errors), []);
            } catch (e) {
                await shotOnFailure(page, `chip-ship-en-dash-${engine}`);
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
                // Tab to the ship (keyboard focus): it slides out to aim.
                // Tab from the control just before the ship (a stand-in put there for the test).
                await page.evaluate(() => {
                    const pre = document.createElement('button');
                    pre.id = 'before-ship';
                    pre.textContent = 'x';
                    const dock = document.querySelector('.chip-ship-dock');
                    dock.parentNode.insertBefore(pre, dock);
                    pre.focus();
                });
                await page.keyboard.press('Tab');
                assert.equal(await page.evaluate(() => document.activeElement?.getAttribute('data-testid')), 'chip-ship');
                await page.waitForTimeout(350);
                assert.equal(await isOut(page), true, 'keyboard focus: out');
                await page.keyboard.press('ArrowUp');
                await page.keyboard.press('ArrowUp');
                // + / − change the distance along the same line; − then + puts it back near where it was.
                for (const k of ['+', '+', '-', '-', 'PageUp', 'PageDown']) await page.keyboard.press(k);
                await page.keyboard.press('Enter');
                const hit = page.getByTestId('chip-ship-hit');
                await hit.waitFor({ timeout: 6_000 });
                assert.equal(await page.evaluate(() => document.activeElement?.getAttribute('data-testid')), 'chip-ship-go');
                assert.equal(await isOut(page), false, 'launched: back to the corner');
                await page.keyboard.press('Escape');
                assert.equal(await hit.count(), 0);
                assert.equal(await page.evaluate(() => document.activeElement?.getAttribute('data-testid')), 'chip-ship');
                await page.waitForTimeout(350);
                assert.equal(await isOut(page), false, 'Esc: back to the corner');
                // Out with a key, then blur: back.
                await page.keyboard.press('ArrowUp');
                assert.equal(await isOut(page), true);
                await page.keyboard.press('Escape');
                assert.equal(await isOut(page), false, 'Esc while aiming: back');
                await page.keyboard.press('ArrowUp');
                await page.evaluate(() => document.activeElement.blur());
                assert.equal(await isOut(page), false, 'blur: back');
                assert.ok(await nothingLaunched(page));
                assert.deepEqual(uncaught(errors), []);
            } catch (e) {
                await shotOnFailure(page, `chip-ship-keys-${engine}`);
                throw e;
            } finally {
                await context.close();
            }
        });
    });
}
