// S8 · The group page (/friends/[id]) on a phone and on a laptop, with a signed-in
// session and the group's APIs answered by a fixture (no database needed).
// Rules: skill game9k-screen-space. GROUP_SHOTS=<dir> also saves 390×844 and 1440×900 shots.
import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { BASE, ENGINES, PHONES, launch } from './helpers.mjs';
import { uncaught } from './lib/nav-cut.mjs';

const ID = '86c32427-0000-4000-8000-000000000001';
const SHOTS = process.env.GROUP_SHOTS || '';
const TILE = '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="200"><rect width="320" height="200" fill="#0ea5e9"/></svg>';

const row = (nickname, given, extra = {}) => ({ nickname, email: null, me: false, role: 'MEMBER', paused: false, weekXp: given, given, streak: 3, pinned: null, ...extra });
const BOARD = {
    id: ID,
    name: 'Nhóm Sao Băng',
    kind: 'FRIENDS',
    weekStart: '2026-12-14',
    rows: [
        row('Minh', 240, { me: true, role: 'OWNER', pinned: { gameSlug: 'x', title: 'Snow Plow', score: 1200 } }),
        row('Lan', 180, { role: 'DEPUTY' }),
        row('Huy', 120),
        row('Thảo', 60),
        row('Bảo', null, { paused: true }),
    ],
    invite: { id: 'inv1', code: 'ABCD2345', uses: 4, maxUses: 49, expiresAt: '2026-12-24T10:00:00.000Z', canRevoke: true },
    planet: {
        level: 4,
        pos: { x: 12, y: -7, z: 30 },
        sign: { zodiac: 'ngo', element: 'hoa', season: 'summer' },
        theme: 'meadow',
        week: { start: '2026-12-14', xp: 600, goal: 1500, reached: false, daysLeft: 4 },
        xp: 4200,
        themeChosen: true,
        unlocked: ['meadow', 'spring', 'summer'],
        decorations: [
            { id: 'banyan', level: 2, sparkling: false },
            { id: 'stilt_house', level: 3, sparkling: false },
            { id: 'moon', level: 4, sparkling: false },
        ],
        onMap: true,
        greeting: null,
        born: '2026-11-01T00:00:00.000Z',
        canMove: false,
        moveUntil: null,
        contributors: [],
        streak: { days: 5, keptToday: false, need: 2, playedToday: 1, restUsed: false, whoPlayed: [] },
        lastLevelUp: null,
        members: [],
    },
};

async function groupPage(browser, viewport, options = {}) {
    const context = await browser.newContext({ viewport, deviceScaleFactor: 1, locale: 'vi-VN', ...options });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.route(/^https?:\/\/(?!localhost|127\.0\.0\.1)/, (r) =>
        r.request().resourceType() === 'image' ? r.fulfill({ contentType: 'image/svg+xml', body: TILE }) : r.abort(),
    );
    // Every other API answers "nothing" so the page never waits on a database.
    await page.route('**/api/**', (r) => r.fulfill({ status: 404, json: {} }));
    await page.route('**/api/auth/session', (r) => r.fulfill({ json: { user: { name: 'Minh' }, expires: '2099-01-01T00:00:00.000Z' } }));
    await page.route(`**/api/friends/${ID}`, (r) => r.fulfill({ json: BOARD }));
    await page.route(`**/api/story/${ID}`, (r) => r.fulfill({ status: 404, json: {} }));
    await page.goto(`${BASE}/friends/${ID}`, { waitUntil: 'networkidle', timeout: 45_000 }).catch(() => null);
    await page.locator('#fr-goal').waitFor({ timeout: 20_000 });
    await page.waitForTimeout(400);
    return { page, context, errors };
}

const box = (page, sel) => page.locator(sel).first().boundingBox();
/** The card a heading names (the ids belong to the headings). */
const card = (id) => `[aria-labelledby="${id}"]`;

for (const engine of ENGINES) {
    describe(`group page on ${engine}`, () => {
        let browser;
        before(async () => {
            browser = await launch(engine);
            if (SHOTS) mkdirSync(SHOTS, { recursive: true });
        });
        after(async () => browser?.close());

        for (const phone of PHONES) {
            test(`${phone.name}: one column, "play" on the first screen, nothing sideways`, async () => {
                const { defaultBrowserType: _d, viewport, ...rest } = phone.device;
                const { page, context, errors } = await groupPage(browser, viewport, { ...rest, deviceScaleFactor: 1 });
                try {
                    const width = await page.evaluate(() => document.documentElement.scrollWidth);
                    assert.ok(width <= viewport.width, `page is ${width}px on a ${viewport.width}px screen`);
                    const play = await box(page, `${card('fr-goal')} a[href="/daily"]`);
                    // The emulated viewports lose the browser bars (iPhone 13: 390×664, iPhone SE: 320×568):
                    // there the button must start within a short swipe; at a full 390×844 it must fit whole.
                    assert.ok(play && play.y < viewport.height * 1.3, `play button at ${play?.y}px of ${viewport.height}px`);
                    // Order: planet → goal (with play) → streak → who gave → invite → log → my settings.
                    const ys = [];
                    for (const sel of ['figure', card('fr-goal'), card('fr-streak'), card('fr-board'), '#fr-invite', card('fr-me')]) ys.push((await box(page, sel))?.y ?? -1);
                    assert.deepEqual([...ys].sort((a, b) => a - b), ys, `order on the phone: ${ys.join(', ')}`);
                    const workshop = page.locator(`a[href="/friends/${ID}/planet"]`);
                    assert.equal(await workshop.count(), 1);
                    assert.ok(((await workshop.boundingBox())?.height ?? 0) >= 44, 'workshop link is thumb-sized');
                    assert.equal(await page.locator(card('fr-me')).evaluate((d) => d.open), false, 'my settings start folded');
                    assert.deepEqual(uncaught(errors), []);
                    if (phone.name === 'iPhone 13') {
                        await page.setViewportSize({ width: 390, height: 844 });
                        await page.waitForTimeout(200);
                        if (SHOTS) {
                            await page.screenshot({ path: path.join(SHOTS, 'group-390x844.png') });
                            await page.screenshot({ path: path.join(SHOTS, 'group-390x844-full.png'), fullPage: true });
                        }
                        const full = await box(page, `${card('fr-goal')} a[href="/daily"]`);
                        assert.ok(full.y + full.height <= 844, `at 390×844 the play button ends at ${full.y + full.height}px`);
                    }
                } finally {
                    await context.close();
                }
            });
        }

        for (const [w, h] of [
            [1280, 800],
            [1440, 900],
            [1920, 1080],
        ]) {
            test(`laptop ${w}×${h}: side column, planet beside the goal, no dead side bands`, async () => {
                const { page, context, errors } = await groupPage(browser, { width: w, height: h });
                try {
                    const planet = await box(page, 'figure');
                    const goal = await box(page, card('fr-goal'));
                    const board = await box(page, card('fr-board'));
                    assert.ok(board.x > planet.x + planet.width, 'who gave sits in a side column');
                    assert.ok(goal.x > planet.x + planet.width, 'goal sits beside the planet');
                    assert.ok(Math.abs(goal.y - planet.y) < 40, 'goal starts level with the planet');
                    const left = planet.x;
                    const right = w - (board.x + board.width);
                    assert.ok(left / w < 0.15 && right / w < 0.15, `side bands ${left}px / ${right}px`);
                    const width = await page.evaluate(() => document.documentElement.scrollWidth);
                    assert.ok(width <= w);
                    assert.deepEqual(uncaught(errors), []);
                    if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `group-${w}x${h}.png`), fullPage: w === 1440 });
                } finally {
                    await context.close();
                }
            });
        }
    });
}
