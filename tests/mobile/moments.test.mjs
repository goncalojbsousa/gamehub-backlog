// Khoảnh khắc Game9K (doc 48) on phones and a laptop: the send sheet and the viewer. The API is
// answered by fixtures (no database). MOMENT_SHOTS=<dir> also saves 390×844 and 1440×900 shots.
//
// Guards: nothing is sent before "Gửi" is pressed (K-2); the sheet and the viewer fit the screen
// with thumb-sized buttons; the viewer covers the screen, the page behind does not scroll, Esc
// closes it; a moment opened again says "seen" and still offers a game.
import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { BASE, ENGINES, PHONES, launch } from './helpers.mjs';

const SHOTS = process.env.MOMENT_SHOTS || '';
const TILE = '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="200"><rect width="320" height="200" fill="#0ea5e9"/></svg>';
const PLAYER = '7a1b2c3d-0000-4000-8000-000000000001';
const GROUP = '7c0c5d1e-2a4b-4c3d-9e8f-0a1b2c3d4e5f';
const M1 = '11111111-2222-4333-8444-555555555555';
const GONE = '41111111-2222-4333-8444-555555555555';
const GAME = { id: 'g9k-2048', title: 'Ghép số 2048', image: '/g/covers/merge-2048.png' };
const COMPOSER = {
    game: GAME,
    needsBirthYear: false,
    minor: false,
    groups: [
        { id: GROUP, name: 'Nhà mình', kind: 'FAMILY', members: 5, nickname: 'An', live: 0, canSend: true },
        { id: 'aaaaaaaa-2a4b-4c3d-9e8f-0a1b2c3d4e5f', name: 'Lớp 7A', kind: 'FRIENDS', members: 12, nickname: 'An', live: 0, canSend: true },
    ],
    score: { value: 12480, isRecord: true },
    scene: true,
    sentToday: 0,
    blocked: false,
};
const BOARD = {
    id: GROUP, name: 'Nhà mình', kind: 'FAMILY', weekStart: '2026-12-14', invite: null,
    rows: [{ nickname: 'An', email: null, me: true, role: 'OWNER', paused: false, weekXp: 120, given: 120, streak: 3, pinned: null }],
    planet: {
        level: 1, pos: null, sign: null, theme: 'earth', xp: 120, week: { start: '2026-12-14', xp: 120, goal: 500, reached: false, daysLeft: 2 },
        place: { stage: 1, body: 'earth', au: 1 }, themeChosen: false, unlocked: [], decorations: [], seasonal: null, onMap: false, greeting: null,
        born: null, canMove: false, moveUntil: null, contributors: [], streak: { days: 1, keptToday: false, restUsed: false, need: 1, playedToday: 0, whoPlayed: [] },
        lastLevelUp: null, members: null,
    },
};

async function setup(browser, viewport, options = {}) {
    // serviceWorkers: 'block'. Once public/sw.js (registered for every visitor when idle) claims the page,
    // WebKit sends requests through it and page.route no longer answers them: the send went to the real,
    // database-less server and showed "Chưa gửi được" (CI, Galaxy A55 on WebKit, 19/12/2026).
    const context = await browser.newContext({ viewport, deviceScaleFactor: 1, locale: 'vi-VN', serviceWorkers: 'block', ...options });
    const page = await context.newPage();
    const errors = [];
    const posts = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('request', (r) => {
        if (r.method() === 'POST' && /\/api\/moments(\/|$)/.test(new URL(r.url()).pathname)) posts.push(new URL(r.url()).pathname);
    });
    await page.route(/^https?:\/\/(?!localhost|127\.0\.0\.1)/, (route) =>
        route.request().resourceType() === 'image' ? route.fulfill({ contentType: 'image/svg+xml', body: TILE }) : route.abort(),
    );
    // Everything else goes to the build itself (no database: it answers with its own errors), as a player's would.
    await page.route('**/api/auth/session', (route) => route.fulfill({ json: { user: { name: 'An', id: 'u1' }, expires: '2099-01-01T00:00:00.000Z' } }));
    await page.route('**/api/player/register', (route) => route.fulfill({ json: {} }));
    await page.route('**/api/player/link', (route) => route.fulfill({ json: { playerId: PLAYER, merged: false } }));
    await page.route('**/api/moments/composer**', (route) => route.fulfill({ json: COMPOSER }));
    await page.route('**/api/moments', (route) => route.fulfill({ status: 201, json: { ids: ['x'] } }));
    await page.route(`**/api/friends/${GROUP}`, (route) => route.fulfill({ json: BOARD }));
    let opened = false;
    await page.route(`**/api/friends/${GROUP}/moments`, (route) =>
        route.fulfill({
            json: {
                inbox: opened ? [] : [{ id: M1, groupId: GROUP, nickname: 'Bố', kind: 'SCORE', game: GAME, createdAt: new Date().toISOString() }],
                sent: [], momentsOff: false, mutes: [], editor: false,
            },
        }),
    );
    await page.route(`**/api/moments/${M1}/open`, (route) => {
        if (opened) return route.fulfill({ status: 410, json: { code: 'moment.seen', game: GAME } });
        opened = true;
        return route.fulfill({
            json: {
                own: false,
                moment: {
                    id: M1, groupId: GROUP, group: 'Nhà mình', nickname: 'Bố', kind: 'SCORE', game: GAME, score: 12480, isRecord: true, chipPose: null,
                    scene: null, note: 'BEAT', createdAt: new Date().toISOString(), expiresAt: new Date(Date.now() + 864e5).toISOString(), lowerIsBetter: false,
                },
            },
        });
    });
    await page.route(`**/api/moments/${GONE}/open`, (route) => route.fulfill({ status: 410, json: { code: 'moment.expired' } }));
    return { page, context, errors, posts };
}

/**
 * WebKit reports a request cut short by page.goto (this test moves between pages) as "… due to
 * access control checks", although the app catches it; mobile.test.mjs filters the same way.
 */
const cutByNavigation = /localhost:\d+\/api\/\S+ due to access control checks/;
const uncaught = (errors) => errors.filter((m) => !cutByNavigation.test(m));

/** Sideways overflow and buttons under 24×24 inside one layer. */
async function fits(page, selector) {
    return page.evaluate((sel) => {
        const root = document.querySelector(sel);
        const small = [];
        for (const el of root.querySelectorAll('button, a[href], input[type="checkbox"], input[type="radio"]')) {
            const r = el.getBoundingClientRect();
            if (r.width === 0 || r.height === 0) continue;
            if (r.width < 24 || r.height < 24) small.push(`${el.tagName} "${(el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 20)}" ${Math.round(r.width)}×${Math.round(r.height)}`);
        }
        return { scrollWidth: document.documentElement.scrollWidth, innerWidth: window.innerWidth, small };
    }, selector);
}

async function endRound(page) {
    await page.locator('[data-testid="game-stage"]:visible').first().waitFor({ timeout: 20_000 });
    let frame;
    for (let i = 0; i < 80 && !frame; i++) {
        frame = page.frames().find((f) => f.url().includes('/g/merge-2048'));
        if (!frame) await page.waitForTimeout(250);
    }
    assert.ok(frame, 'the game frame loaded');
    await frame.waitForFunction(() => window.G9K && window.G9K.scene, null, { timeout: 15_000 });
    await frame.evaluate(() => {
        window.G9K.scene(() => ({ g: [2, 4, 8, 16, 0, 32, 64, 128, 0, 0, 256, 512, 2, 0, 1024, 2048] }));
        window.parent.postMessage({ type: 'g9k:round_start' }, '*');
        window.parent.postMessage({ type: 'g9k:round_end', score: 12480 }, '*');
    });
}

async function sendFlow(page, posts, viewport, shotName) {
    await page.goto(`${BASE}/play/g9k-2048`, { waitUntil: 'domcontentloaded', timeout: 45_000 });
    await endRound(page);
    const button = page.locator('[data-testid="moment-button"]');
    await button.waitFor({ timeout: 15_000 });
    await button.click();
    const sheet = page.locator('[data-testid="moment-sheet"]');
    await sheet.locator('fieldset').first().waitFor({ timeout: 15_000 });
    // K-2: opening the sheet, choosing a style and a line sends nothing; "Gửi" is off until a group is ticked.
    await sheet.getByText('Khung hình', { exact: true }).click();
    await sheet.getByText('Game này vui ghê', { exact: true }).click();
    const send = sheet.getByRole('button', { name: 'Gửi', exact: true });
    assert.equal(await send.isDisabled(), true, '"Gửi" waits for a group');
    assert.deepEqual(posts, [], 'nothing was sent before "Gửi"');
    await sheet.getByLabel('Nhà mình').check();
    const box = await fits(page, '[data-testid="moment-sheet"]');
    assert.ok(box.scrollWidth <= box.innerWidth, `page is ${box.scrollWidth}px on a ${box.innerWidth}px screen`);
    assert.deepEqual(box.small, [], 'buttons under 24×24 in the sheet');
    if (shotName) await page.screenshot({ path: path.join(SHOTS, `${shotName}-send.png`) });
    await page.waitForFunction(() => {
        const b = [...document.querySelectorAll('[data-testid="moment-sheet"] button')].find((x) => x.textContent?.trim() === 'Gửi');
        return b && !b.disabled;
    });
    await send.scrollIntoViewIfNeeded();
    await send.click();
    const outcome = await Promise.race([
        sheet.locator('[role="status"]').waitFor({ timeout: 10_000 }).then(() => 'sent'),
        sheet.locator('[role="alert"]').waitFor({ timeout: 10_000 }).then(async () => `alert: ${await sheet.locator('[role="alert"]').innerText()}`),
    ]).catch(async () => `nothing after "Gửi" (sheet open: ${await sheet.count()}, posts: ${JSON.stringify(posts)})`);
    assert.equal(outcome, 'sent');
    assert.deepEqual(posts, ['/api/moments'], 'one send, after "Gửi"');
}

async function viewFlow(page, shotName) {
    await page.goto(`${BASE}/family/${GROUP}`, { waitUntil: 'domcontentloaded', timeout: 45_000 });
    const row = page.locator('[data-testid="moment-row"]:visible');
    await row.waitFor({ timeout: 20_000 });
    await row.getByRole('button', { name: /Bố/ }).click();
    const viewer = page.locator('[data-testid="moment-viewer"]');
    await viewer.locator('figure').waitFor({ timeout: 10_000 });
    const rect = await viewer.boundingBox();
    const vp = page.viewportSize();
    assert.ok(rect.width >= vp.width - 1 && rect.height >= vp.height - 1, 'the viewer covers the screen');
    const box = await fits(page, '[data-testid="moment-viewer"]');
    assert.deepEqual(box.small, [], 'buttons under 24×24 in the viewer');
    // The page behind is locked (mobile WebKit has no mouse wheel to try it with).
    assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).overflow), 'hidden', 'the page behind does not scroll');
    if (shotName) await page.screenshot({ path: path.join(SHOTS, `${shotName}-view.png`) });
    await page.keyboard.press('Escape');
    await viewer.waitFor({ state: 'detached', timeout: 5_000 });
    // Seen once: opened again from a link, it says so and still offers the game.
    await page.goto(`${BASE}/family/${GROUP}?moment=${M1}`, { waitUntil: 'domcontentloaded', timeout: 45_000 });
    await viewer.locator('[role="status"]').waitFor({ timeout: 20_000 });
    assert.match(await viewer.innerText(), /Bạn đã xem khoảnh khắc này/);
    assert.equal(await viewer.getByRole('link', { name: 'Chơi game này' }).count(), 1, 'no dead end');
    if (shotName) await page.screenshot({ path: path.join(SHOTS, `${shotName}-seen.png`) });
    // Past 24 hours: gone, and still a way into a game.
    await page.goto(`${BASE}/family/${GROUP}?moment=${GONE}`, { waitUntil: 'domcontentloaded', timeout: 45_000 });
    await viewer.locator('[role="status"]').waitFor({ timeout: 20_000 });
    assert.match(await viewer.innerText(), /Khoảnh khắc này đã tự xoá/);
    assert.equal(await viewer.getByRole('link', { name: 'Chơi ngay' }).count(), 1, 'no dead end after 24 hours');
    if (shotName) await page.screenshot({ path: path.join(SHOTS, `${shotName}-expired.png`) });
}

for (const engine of ENGINES) {
    describe(`moments on ${engine}`, () => {
        let browser;
        before(async () => {
            browser = await launch(engine);
            if (SHOTS) mkdirSync(SHOTS, { recursive: true });
        });
        after(async () => browser?.close());

        for (const phone of PHONES.filter((p) => p.name !== 'iPhone 13')) {
            test(`${phone.name}: send only on "Gửi", viewer fills the screen and is seen once`, { timeout: 120_000 }, async () => {
                const { defaultBrowserType: _d, viewport, ...rest } = phone.device;
                const { page, context, errors, posts } = await setup(browser, viewport, rest);
                try {
                    await sendFlow(page, posts, viewport, null);
                    await viewFlow(page, null);
                    assert.deepEqual(uncaught(errors), [], 'uncaught JavaScript errors');
                } finally {
                    await context.close();
                }
            });
        }

        test('390×844 and 1440×900: the same flows', { timeout: 180_000 }, async () => {
            for (const viewport of [{ width: 390, height: 844 }, { width: 1440, height: 900 }]) {
                const { page, context, errors, posts } = await setup(browser, viewport);
                try {
                    const name = SHOTS ? `moment-${viewport.width}x${viewport.height}` : null;
                    await sendFlow(page, posts, viewport, name);
                    await viewFlow(page, name);
                    assert.deepEqual(uncaught(errors), [], 'uncaught JavaScript errors');
                } finally {
                    await context.close();
                }
            }
        });
    });
}
