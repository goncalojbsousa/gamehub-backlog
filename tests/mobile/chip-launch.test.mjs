// Phóng Chip chọn game (20/12/2026) on /play: on a 390×844 phone a finger
// pulls Chip back and lets go without scrolling the page, a miss comes back
// for another go, a landing opens that game; "Bỏ qua, chơi ngay" always works;
// the fold is remembered before the first paint; with reduced motion there is
// no flight, only covers to tap. On a 1440×900 laptop, the keyboard aims and launches.
import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { BASE, ENGINES, launch, shotOnFailure } from './helpers.mjs';

const TILE = '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200"><rect width="200" height="200" fill="#0ea5e9"/></svg>';
const STUB = '<!doctype html><title>game</title><h1>game</h1>';

/** `opened`: the player opened the card once (on a phone it starts folded until they do). */
async function newPage(browser, { phone = true, reducedMotion = 'no-preference', opened = true } = {}) {
    const context = await browser.newContext({
        viewport: phone ? { width: 390, height: 844 } : { width: 1440, height: 900 },
        hasTouch: phone,
        isMobile: phone && browser.browserType().name() === 'chromium',
        deviceScaleFactor: 1,
        locale: 'vi-VN',
        reducedMotion,
    });
    const page = await context.newPage();
    if (opened) await page.addInitScript(() => localStorage.getItem('g9k:chip-launch') === null && localStorage.setItem('g9k:chip-launch', 'open'));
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

async function openPlay(page) {
    await page.goto(BASE + '/play', { waitUntil: 'networkidle', timeout: 60_000 });
    const card = page.locator('[data-testid=chip-launch-card]');
    await card.scrollIntoViewIfNeeded();
    return card;
}

/** A finger (Chromium: real touch events through CDP) or a mouse (other engines) pulling from (x, y) by (dx, dy). */
async function pull(page, x, y, dx, dy) {
    if (page.context().browser().browserType().name() === 'chromium') {
        const cdp = await page.context().newCDPSession(page);
        const at = (px, py) => [{ x: px, y: py, id: 1, radiusX: 4, radiusY: 4, force: 1 }];
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: at(x, y) });
        for (let i = 1; i <= 8; i += 1) {
            await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: at(x + (dx * i) / 8, y + (dy * i) / 8) });
            await page.waitForTimeout(16);
        }
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
        await cdp.detach();
    } else {
        await page.mouse.move(x, y);
        await page.mouse.down();
        await page.mouse.move(x + dx, y + dy, { steps: 8 });
        await page.mouse.up();
    }
}

const noSideways = (page) => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);

for (const engine of ENGINES) {
    describe(`Chip launch · ${engine}`, () => {
        let browser;
        before(async () => {
            browser = await launch(engine);
        });
        after(async () => {
            await browser?.close();
        });

        test('phone: the card fits, thumb-sized buttons, covers of the right games', async () => {
            const { context, page, errors } = await newPage(browser);
            try {
                const card = await openPlay(page);
                await page.getByTestId('chip-launch-cover').first().waitFor({ timeout: 20_000 });
                assert.equal(await page.getByTestId('chip-launch-cover').count(), 4, 'four covers on a phone');
                for (const href of await page.getByTestId('chip-launch-cover').evaluateAll((els) => els.map((e) => e.getAttribute('href')))) {
                    assert.match(href, /^\/play\/[a-z0-9-]+$/);
                }
                assert.ok(await noSideways(page), 'no sideways scroll');
                for (const name of ['Bỏ qua, chơi ngay', 'Đổi bộ game', 'Thu gọn']) {
                    const box = await card.getByRole(name === 'Bỏ qua, chơi ngay' ? 'link' : 'button', { name, exact: true }).first().boundingBox();
                    assert.ok(box && box.height >= 44, `${name}: ${box?.height}px`);
                }
                // The old button is still there, still a plain link to /play/random.
                assert.equal(await page.locator('nav a[href="/play/random"]').count(), 1);
                assert.deepEqual(errors, []);
            } catch (e) {
                await shotOnFailure(page, `chip-launch-fit-${engine}`);
                throw e;
            } finally {
                await context.close();
            }
        });

        test('phone: pulling Chip does not scroll the page; a miss comes back, a landing opens that game', async () => {
            const { context, page, errors } = await newPage(browser);
            try {
                await openPlay(page);
                await page.getByTestId('chip-launch-cover').first().waitFor({ timeout: 20_000 });
                const canvas = page.getByTestId('chip-launch-stage').locator('canvas');
                const box = await canvas.boundingBox();
                const covers = await page.getByTestId('chip-launch-cover').evaluateAll((els) =>
                    els.map((e) => {
                        const img = e.querySelector('img').getBoundingClientRect();
                        return { href: e.getAttribute('href'), x: img.x + img.width / 2, y: img.y + img.height / 2 };
                    }),
                );
                const pad = { x: box.x + box.width / 2, y: box.y + box.height - 30 };
                const scrollBefore = await page.evaluate(() => window.scrollY);
                let landedOn = null;
                // Aim straight at each cover in turn (pull the opposite way); a planet may bend a shot off course.
                for (const c of [...covers, ...covers]) {
                    const len = Math.hypot(c.x - pad.x, c.y - pad.y);
                    const dx = (-(c.x - pad.x) / len) * 70;
                    const dy = (-(c.y - pad.y) / len) * 70;
                    // Start the pull in the lower half of the stage, away from the covers.
                    await pull(page, pad.x, pad.y - 10, dx, Math.max(dy, 5));
                    assert.equal(await page.evaluate(() => window.scrollY), scrollBefore, 'the page did not move while pulling');
                    // A flight lasts at most 3 s; the status line says how it ended.
                    const result = await Promise.race([
                        page.getByText(/^Chip đáp xuống /).waitFor({ timeout: 6_000 }).then(() => 'landed'),
                        page.waitForURL(/\/play\/(?!random)[a-z0-9-]+$/, { timeout: 6_000 }).then(() => 'landed'),
                        page.getByText('Chip bay vòng về bệ. Ngắm lại nhé!').waitFor({ timeout: 6_000 }).then(() => 'miss'),
                    ]).catch(() => 'none');
                    if (result === 'landed') {
                        // The game page may be rendered for the first time on this server: give it time.
                        await page.waitForURL(/\/play\/(?!random)[a-z0-9-]+$/, { timeout: 30_000 });
                        landedOn = new URL(page.url()).pathname;
                        break;
                    }
                    assert.equal(result, 'miss', 'a shot either lands or comes back');
                    await page.waitForTimeout(600); // back on the pad
                }
                assert.ok(landedOn, 'one of the shots landed');
                assert.ok(covers.some((c) => c.href === landedOn), `${landedOn} was one of the covers`);
                assert.deepEqual(errors, []);
            } catch (e) {
                await shotOnFailure(page, `chip-launch-pull-${engine}`);
                throw e;
            } finally {
                await context.close();
            }
        });

        test('phone: "Bỏ qua, chơi ngay" goes straight to a game', async () => {
            const { context, page } = await newPage(browser);
            try {
                const card = await openPlay(page);
                await card.getByRole('link', { name: 'Bỏ qua, chơi ngay' }).first().click();
                await page.waitForURL(/\/play\/(?!random)[a-z0-9-]+$/, { timeout: 20_000 });
            } catch (e) {
                await shotOnFailure(page, `chip-launch-skip-${engine}`);
                throw e;
            } finally {
                await context.close();
            }
        });

        test('phone: folded until opened once, so the games come first; the choice is remembered before the first paint', async () => {
            const { context, page } = await newPage(browser, { opened: false });
            try {
                await page.goto(BASE + '/play', { waitUntil: 'domcontentloaded' });
                const first = await page.evaluate(() => getComputedStyle(document.querySelector('[data-testid=chip-launch-card] [data-testid=chip-launch-body]')).display === 'none');
                assert.ok(first, 'folded on a first visit on a phone');
                await page.waitForLoadState('networkidle');
                const folded = await page.getByTestId('chip-launch-card').boundingBox();
                assert.ok(folded.height <= 72, `the folded card is one low row (${folded.height}px)`);
                await page.getByTestId('chip-launch-card').getByRole('button', { name: 'Mở: Chip bay tìm Game9K' }).click();
                assert.ok(await page.getByTestId('chip-launch-card').getByTestId('chip-launch-body').isVisible());
                await page.goto(BASE + '/play', { waitUntil: 'networkidle' });
                assert.ok(await page.getByTestId('chip-launch-card').getByTestId('chip-launch-body').isVisible(), 'opened stays opened');
                const card = await openPlay(page);
                await card.getByRole('button', { name: 'Thu gọn' }).click();
                assert.equal(await page.getByTestId('chip-launch-card').getByTestId('chip-launch-body').isVisible(), false);
                await page.goto(BASE + '/play', { waitUntil: 'domcontentloaded' });
                // Read before React runs as far as possible: the boot script already folded it.
                const hidden = await page.evaluate(() => getComputedStyle(document.querySelector('[data-testid=chip-launch-card] [data-testid=chip-launch-body]')).display === 'none');
                assert.ok(hidden, 'folded on arrival');
                await page.waitForLoadState('networkidle');
                const open = page.locator('[data-testid=chip-launch-card]').getByRole('button', { name: 'Mở: Chip bay tìm Game9K' });
                assert.ok((await open.boundingBox()).height >= 44);
                await open.click();
                assert.ok(await page.getByTestId('chip-launch-card').getByTestId('chip-launch-body').isVisible());
                assert.equal(await page.evaluate(() => localStorage.getItem('g9k:chip-launch')), 'open');
            } catch (e) {
                await shotOnFailure(page, `chip-launch-fold-${engine}`);
                throw e;
            } finally {
                await context.close();
            }
        });

        test('under 18 on this device: no GamePix cover, and the age stays on the device', async () => {
            const { context, page, errors } = await newPage(browser);
            try {
                await page.addInitScript(() => localStorage.setItem('game9k.guestAge.v1', JSON.stringify({ band: '13-15', asks: 1, lastAskedAt: Date.now() })));
                const asked = [];
                page.on('request', (r) => r.url().includes('/api/random-picks') && asked.push(r.url()));
                await openPlay(page);
                // Kid mode is set by an effect after the page starts; on a busy machine it can come after the covers.
                await page.waitForFunction(() => document.documentElement.hasAttribute('data-kid'), null, { timeout: 20_000 });
                await page.getByTestId('chip-launch-cover').first().waitFor({ timeout: 20_000 });
                await page.waitForTimeout(200);
                const images = await page.getByTestId('chip-launch-cover').evaluateAll((els) => els.map((e) => e.querySelector('img').getAttribute('src')));
                assert.equal(images.length, 4, 'a full stage, from the draw without GamePix');
                assert.deepEqual(images.filter((src) => /gamepix\.com/.test(src)), []);
                assert.ok(asked.every((u) => !/kid|age|band|minor/.test(new URL(u).search)), asked.join(' '));
                assert.deepEqual(errors, []);
            } catch (e) {
                await shotOnFailure(page, `chip-launch-kid-${engine}`);
                throw e;
            } finally {
                await context.close();
            }
        });

        test('reduced motion: no flight, covers to tap', async () => {
            const { context, page, errors } = await newPage(browser, { reducedMotion: 'reduce' });
            try {
                await openPlay(page);
                const still = page.getByTestId('chip-launch-still');
                await still.waitFor({ timeout: 20_000 });
                assert.equal(await page.getByTestId('chip-launch-stage').count(), 0, 'no canvas game');
                assert.equal(await page.locator('[data-testid=chip-launch-card] canvas').count(), 0);
                const href = await still.locator('a').first().getAttribute('href');
                await still.locator('a').first().click();
                await page.waitForURL((u) => u.pathname === href, { timeout: 20_000 });
                assert.deepEqual(errors, []);
            } catch (e) {
                await shotOnFailure(page, `chip-launch-still-${engine}`);
                throw e;
            } finally {
                await context.close();
            }
        });

        test('laptop: arrows aim, Enter launches', async () => {
            const { context, page, errors } = await newPage(browser, { phone: false });
            try {
                await openPlay(page);
                await page.getByTestId('chip-launch-cover').first().waitFor({ timeout: 20_000 });
                assert.equal(await page.getByTestId('chip-launch-cover').count(), 6, 'six covers on a laptop');
                await page.getByTestId('chip-launch-stage').locator('canvas').focus();
                await page.keyboard.press('ArrowLeft');
                await page.keyboard.press('ArrowLeft');
                await page.keyboard.press('Enter');
                const result = await Promise.race([
                    page.getByText(/^Chip đáp xuống /).waitFor({ timeout: 6_000 }).then(() => 'landed'),
                    page.waitForURL(/\/play\/(?!random)[a-z0-9-]+$/, { timeout: 6_000 }).then(() => 'landed'),
                    page.getByText('Chip bay vòng về bệ. Ngắm lại nhé!').waitFor({ timeout: 6_000 }).then(() => 'miss'),
                ]).catch(() => 'none');
                assert.notEqual(result, 'none', 'Enter launched Chip');
                assert.deepEqual(errors, []);
            } catch (e) {
                await shotOnFailure(page, `chip-launch-keys-${engine}`);
                throw e;
            } finally {
                await context.close();
            }
        });
    });
}
