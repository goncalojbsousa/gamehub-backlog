// Bảng xếp hạng on the play page: folded under the game on phones, beside it on
// laptops, never over the game; and /leaderboard. The board API is answered by a
// fixture (no database). LB_SHOTS=<dir> also saves 390×844 and 1440×900 shots.
import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { BASE, ENGINES, PHONES, launch } from './helpers.mjs';
import { uncaught } from './lib/nav-cut.mjs';

const GAME = 'g9k-2048';
const SHOTS = process.env.LB_SHOTS || '';
const TILE = '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="200"><rect width="320" height="200" fill="#0ea5e9"/></svg>';
const PLAYER = '7a1b2c3d-0000-4000-8000-000000000001';

const r = (pos, rank, score, who = {}) => ({ pos, rank, score, name: null, tag: null, href: null, me: false, ...who });
const NAMES = ['saobang', null, 'meocon_99', null, 'hoami', null, 'tuan.dev', null, 'kimchi', null];
const GLOBAL = {
    game: GAME,
    scope: 'global',
    period: 'day',
    order: 'DESC',
    total: 140,
    rows: NAMES.map((n, i) => r(i + 1, i === 2 ? 2 : i + 1, 18400 - i * 900 - (i === 2 ? -900 : 0), n ? { name: n, href: `/user/${n}` } : { tag: ['ab12', 'c3f0', '9d41', 'e7aa', '05bc'][i % 5] })),
    hasMore: true,
    me: r(23, 23, 6420, { me: true, tag: 'f00d' }),
    above: r(22, 22, 6510),
    edges: [[14, 8200], [28, 6100], [42, 5200], [56, 4300], [70, 3600], [84, 2900], [98, 2100], [112, 1500], [126, 800]],
    self: { lastWeek: 5980, thisWeek: 6420 },
    groups: null,
    nameStatus: null,
};
const GROUP = {
    ...GLOBAL,
    scope: 'group',
    total: 4,
    rows: [r(1, 1, 7200, { name: 'Bố' }), r(2, 2, 6420, { name: 'Minh', me: true }), r(3, 3, 3100, { name: 'Lan' }), r(4, 4, 900, { name: 'Bé Na' })],
    hasMore: false,
    me: r(2, 2, 6420, { name: 'Minh', me: true }),
    above: r(1, 1, 7200),
    edges: [[1, 7200], [2, 6420], [3, 3100], [4, 900]],
    groups: 2,
    nameStatus: 'family',
};

async function playPage(browser, viewport, { signedIn = false, ...options } = {}) {
    const context = await browser.newContext({ viewport, deviceScaleFactor: 1, locale: 'vi-VN', ...options });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.route(/^https?:\/\/(?!localhost|127\.0\.0\.1)/, (route) =>
        route.request().resourceType() === 'image' ? route.fulfill({ contentType: 'image/svg+xml', body: TILE }) : route.abort(),
    );
    await page.route('**/api/**', (route) => route.fulfill({ status: 404, json: {} }));
    if (signedIn) {
        await page.route('**/api/auth/session', (route) => route.fulfill({ json: { user: { name: 'Minh', id: 'u1' }, expires: '2099-01-01T00:00:00.000Z' } }));
        await page.route('**/api/player/link', (route) => route.fulfill({ json: { playerId: PLAYER, merged: false } }));
    } else {
        await page.route('**/api/auth/session', (route) => route.fulfill({ contentType: 'application/json', body: 'null' })); // signed out: NextAuth reads {} as a session
    }
    await page.route(`**/api/leaderboard/${GAME}?*`, (route) => {
        const scope = new URL(route.request().url()).searchParams.get('scope');
        route.fulfill({ json: scope === 'group' ? GROUP : GLOBAL });
    });
    await page.goto(`${BASE}/play/${GAME}`, { waitUntil: 'domcontentloaded', timeout: 45_000 });
    await page.locator('[data-testid="game-stage"]:visible').first().waitFor({ timeout: 20_000 });
    return { page, context, errors };
}

for (const engine of ENGINES) {
    describe(`leaderboard on ${engine}`, () => {
        let browser;
        before(async () => {
            browser = await launch(engine);
            if (SHOTS) mkdirSync(SHOTS, { recursive: true });
        });
        after(async () => browser?.close());

        for (const phone of PHONES) {
            test(`${phone.name}: folded under the game, opens on tap, nothing sideways`, async () => {
                const { defaultBrowserType: _d, viewport, ...rest } = phone.device;
                const { page, context, errors } = await playPage(browser, viewport, rest);
                try {
                    // :visible - on a cold server Next streams the page, and for a moment the
                    // streamed copy and the placeholder's are both in the document (CI, 18/12/2026).
                    const fold = page.locator('[data-testid="leaderboard-fold"]:visible');
                    await fold.waitFor();
                    assert.equal(await fold.evaluate((d) => d.open), false, 'starts folded');
                    const stage = await page.locator('[data-testid="game-stage"]:visible').first().boundingBox();
                    const foldBox = await fold.boundingBox();
                    assert.ok(foldBox.y >= stage.y + stage.height, 'under the game, not over it');
                    assert.ok(foldBox.height >= 44, 'summary is thumb-sized');
                    await fold.locator('summary').click();
                    await page.locator('[data-testid="lb-standing"]').waitFor({ timeout: 15_000 });
                    assert.equal(await page.locator('[data-testid="lb-row"]').count() + (await page.locator('[data-testid="lb-me"]').count()) >= 10, true);
                    assert.equal(await page.locator('[data-testid="lb-me"]').count(), 1, 'my row shows even at rank 23');
                    assert.match(await page.locator('[data-testid="lb-standing"]').innerText(), /23\/140/);
                    assert.match(await page.locator('[data-testid="lb-standing"]').innerText(), /vùng/);
                    assert.match(await page.locator('[data-testid="leaderboard"]').innerText(), /Phi hành gia #ab12/);
                    const width = await page.evaluate(() => document.documentElement.scrollWidth);
                    assert.ok(width <= viewport.width, `page is ${width}px on a ${viewport.width}px screen`);
                    assert.deepEqual(uncaught(errors), []);
                    if (SHOTS && phone.name === 'iPhone 13') {
                        await page.setViewportSize({ width: 390, height: 844 });
                        await fold.scrollIntoViewIfNeeded();
                        await page.evaluate(() => document.querySelector('[data-testid="leaderboard-fold"]').scrollIntoView({ block: 'start' }));
                        await page.evaluate(() => window.scrollBy(0, -90));
                        await page.waitForTimeout(300);
                        await page.screenshot({ path: path.join(SHOTS, 'play-board-390x844.png') });
                    }
                } finally {
                    await context.close();
                }
            });
        }

        test('laptop 1440×900: the board stands beside the game, friends first when signed in', async () => {
            const { page, context, errors } = await playPage(browser, { width: 1440, height: 900 }, { signedIn: true });
            try {
                const board = page.locator('[data-testid="leaderboard"]');
                await board.waitFor({ timeout: 15_000 });
                const stage = await page.locator('[data-testid="game-stage"]:visible').first().boundingBox();
                const box = await board.boundingBox();
                assert.ok(box.x >= stage.x + stage.width, 'a right column, not over the game');
                assert.ok(box.y < 900, 'in the first screen');
                // "Nhóm của tôi" comes first.
                const tabs = await board.locator('[role="tab"]').allInnerTexts();
                assert.match(tabs[0], /Nhóm của tôi/);
                assert.match(tabs[1], /Toàn Game9K/);
                await page.locator('[data-testid="lb-standing"]').waitFor({ timeout: 15_000 });
                await page.waitForTimeout(500);
                if (SHOTS) await page.screenshot({ path: path.join(SHOTS, 'play-board-1440x900.png') });
                await board.locator('[role="tab"]').nth(1).click();
                await page.waitForFunction(() => /23\/140/.test(document.querySelector('[data-testid="lb-standing"]')?.textContent ?? ''));
                await page.waitForTimeout(500);
                if (SHOTS) await page.screenshot({ path: path.join(SHOTS, 'play-board-global-1440x900.png') });
                const width = await page.evaluate(() => document.documentElement.scrollWidth);
                assert.ok(width <= 1440);
                assert.deepEqual(uncaught(errors), []);
            } finally {
                await context.close();
            }
        });

        for (const [w, h] of [
            [390, 844],
            [1440, 900],
        ]) {
            test(`/leaderboard at ${w}×${h}: podium for the busiest game, picture tiles, no "play" buttons`, async () => {
                const context = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, locale: 'vi-VN', reducedMotion: w < 1000 ? 'reduce' : 'no-preference' });
                const page = await context.newPage();
                const errors = [];
                page.on('pageerror', (e) => errors.push(e.message));
                await page.route(/^https?:\/\/(?!localhost|127\.0\.0\.1)/, (route) =>
                    route.request().resourceType() === 'image' ? route.fulfill({ contentType: 'image/svg+xml', body: TILE }) : route.abort(),
                );
                await page.route('**/api/**', (route) => route.fulfill({ status: 404, json: {} }));
                try {
                    await page.goto(`${BASE}/leaderboard`, { waitUntil: 'domcontentloaded', timeout: 45_000 });
                    const cards = page.locator('[data-testid="lb-game"]');
                    await cards.first().waitFor({ timeout: 20_000 });
                    assert.ok((await cards.count()) >= 5, 'every own game with scores is listed');
                    assert.equal(await page.locator('[data-testid="lb-game"] a, a[data-testid="lb-game"]', { hasText: 'Chơi ngay' }).count(), 0, 'no "play" buttons on the tiles');
                    assert.match((await cards.nth(0).evaluate((el) => (el.tagName === 'A' ? el : el.querySelector('a'))?.getAttribute('href'))) ?? '', /^\/play\//);
                    const podium = page.locator('[data-testid="lb-podium"]');
                    if ((await podium.count()) > 0) {
                        // Scores today (a database, or G9K_LB_DEMO=1): the busiest game on a podium in the first screen.
                        assert.equal(await podium.count(), 3);
                        const [one, two, three] = await Promise.all([0, 1, 2].map((i) => podium.nth(i).boundingBox()));
                        assert.ok(two.x < one.x && one.x < three.x, 'second | first | third on screen, 1-2-3 for screen readers');
                        assert.ok(one.y + one.height <= h, `podium ends at ${one.y + one.height}px, in the first screen`);
                        assert.match(await podium.nth(0).innerText(), /Hạng 1 hôm nay/);
                        if (w < 1000) {
                            const anim = await podium.nth(0).evaluate((el) => getComputedStyle(el).animationName);
                            assert.equal(anim, 'none', 'no movement with reduced motion');
                        }
                    } else {
                        // No scores anywhere today: the open games are picture tiles side by side.
                        const a = await cards.nth(0).boundingBox();
                        const b = await cards.nth(1).boundingBox();
                        assert.ok(Math.abs(a.y - b.y) < 2, `tiles side by side at ${w}px`);
                    }
                    const width = await page.evaluate(() => document.documentElement.scrollWidth);
                    assert.ok(width <= w, `page is ${width}px wide`);
                    if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `leaderboard-${w}x${h}.png`) });
                    assert.deepEqual(uncaught(errors), []);
                } finally {
                    await context.close();
                }
            });
        }
    });
}
