// Doc 79 · The Chip card above a game list, "Top 10 nhà mình" on the home page and the number of rounds
// on a card. With CATALOG_SHOTS=<dir> it also saves the screenshots of docs/screenshots/catalog-top10/.
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { BASE, ENGINES, launch } from './helpers.mjs';
import { uncaught } from './lib/nav-cut.mjs';

const SHOTS = process.env.CATALOG_SHOTS || '';
const SIZES = [[390, 844], [1440, 900]];
const g = (id, title, cover, category) => ({ id, title, image: `/g/covers/${cover}.png`, url: `/g/${cover}.html`, category, description: '' });
const TOP = {
    group: { name: 'Nhà Cún', family: true },
    games: [
        g('g9k-2048', 'Ghép số 2048', 'merge-2048', '2048'),
        g('g9k-lat-the', 'Lật thẻ trí nhớ', 'memory-match', 'memory'),
        g('g9k-xe-ui-tuyet', 'Xe ủi tuyết', 'snow-plow', 'arcade'),
        g('g9k-tinh-nham', 'Tính nhẩm 60 giây', 'mental-math', 'quiz'),
        g('g9k-gap-chuoi', 'Gấp chuỗi', 'chain-fold', 'puzzle'),
    ],
};
const DAILY = { challenge: { day: '2026-12-23', gameSlug: 'g9k-gap-chuoi', goal: 'ROUNDS', target: 3, skill: 'LOGIC' }, game: TOP.games[4], progress: { rounds: 1, playMs: 0, bestScore: null, done: false }, week: null, streak: null };
const ME = { playerId: '33333333-3333-4333-8333-333333333333', status: 'LINKED', totalXp: 520, level: 3, currentStreak: 2, longestStreak: 4, lastActiveDay: '2026-12-22', today: { day: '2026-12-23', rounds: 1, playMs: 60000, challengeDone: false }, stats: { gamesPlayed: 6, personalBests: 2, qualifiedReferrals: 0 }, age: { birthYear: 1990, minor: false, needsBirthYear: false, dayMs: 0, dayLimitMs: 10800000 } };
const SHIP = { ship: { kind: 'PLAYER', groupId: null, name: null, family: false, members: 1 }, xp: 520, done: 0, current: 1, have: 520, target: 1000, percent: 52, waiting: false, expected: null, stamps: [], moments: [] };

async function visit(browser, [width, height], { signedIn = true, top = TOP, daily = DAILY, plays = {} } = {}) {
    const phone = width < 600;
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: SHOTS ? 2 : 1, isMobile: phone, hasTouch: phone, locale: 'vi-VN', serviceWorkers: 'block' }); // see moments.test.mjs: WebKit's worker bypasses page.route
    const page = await context.newPage();
    const errors = [];
    const asked = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.route(/^https?:\/\/(?!localhost|127\.0\.0\.1)/, (r) => (SHOTS && r.request().resourceType() === 'image' ? r.continue() : r.abort()));
    await page.route('**/api/auth/session', (r) => r.fulfill(signedIn ? { json: { user: { id: '22222222-2222-4222-8222-222222222222', name: 'An', username: 'an' }, expires: '2099-01-01T00:00:00.000Z' } } : { contentType: 'application/json', body: 'null' }));
    await page.route('**/api/player/me*', (r) => r.fulfill({ json: ME }));
    await page.route('**/api/player/link*', (r) => r.fulfill({ json: { playerId: ME.playerId } }));
    await page.route('**/api/journey', (r) => r.fulfill({ json: SHIP }));
    await page.route('**/api/daily', (r) => (daily ? r.fulfill({ json: daily }) : r.abort()));
    await page.route('**/api/friends', (r) => r.fulfill({ json: { groups: [] } }));
    await page.route('**/api/friends/top-games', (r) => {
        asked.push(r.request().url());
        return top ? r.fulfill({ json: { top } }) : r.fulfill({ status: 401, json: {} });
    });
    await page.route('**/api/quality', async (r) => {
        const res = await r.fetch();
        return r.fulfill({ json: { ...(await res.json()), plays } });
    });
    return { page, context, errors, asked };
}
const sideways = (page) => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
const save = async (page, name) => {
    if (!SHOTS) return;
    fs.mkdirSync(SHOTS, { recursive: true });
    await page.waitForTimeout(800);
    await page.screenshot({ path: path.join(SHOTS, `${name}.png`) });
};

for (const engine of ENGINES) {
    let browser;
    before(async () => {
        browser = await launch(engine);
    });
    after(async () => {
        await browser?.close();
    });

    for (const size of SIZES) {
        test(`${engine}: the Chip card on /games, ${size[0]}px: level, stage, one thing asked, and nothing moves`, async () => {
            const { page, context, errors } = await visit(browser, size, { plays: { 'g9k-sudoku': 77_249, 'g9k-do-min': 999 } });
            await page.goto(`${BASE}/games?category=puzzle`, { waitUntil: 'domcontentloaded' });
            const list = page.locator('main ul.grid:visible').first();
            await list.waitFor();
            const before = await list.boundingBox();
            await page.getByTestId('side-ask').waitFor({ timeout: 15_000 });
            await page.waitForTimeout(500);
            assert.equal((await list.boundingBox()).y, before.y, 'the games stay where the first paint put them');
            const card = page.getByTestId('chip-side');
            assert.equal(await card.count(), 1);
            const text = (await card.innerText()).replace(/\s+/g, ' ');
            assert.match(text, /Trái Đất · 1\/10/);
            const cut = await card.locator('a .truncate').evaluateAll((els) => els.filter((e) => e.scrollWidth > e.clientWidth).map((e) => e.textContent));
            assert.deepEqual(cut, [], 'level and stage read in full');
            const search = await page.locator('[data-testid="site-bar"] input:visible').evaluateAll((els) => els.map((e) => e.getBoundingClientRect().width));
            for (const w of search) assert.ok(w > 150, `search field ${w}px wide`);
            assert.match(text, /Cấp \d/);
            assert.match(text, /Chip nhờ bạn/);
            assert.ok(!/số dư|nạp|đồng|coin/i.test(text), text);
            for (const h of await card.locator('a').evaluateAll((els) => els.map((e) => e.getBoundingClientRect().height))) assert.ok(h >= 43.5, `${h}px`);
            assert.ok(await card.evaluate((el) => el.scrollHeight <= el.clientHeight + 1), 'fits its box');
            assert.deepEqual(await page.getByTestId('game-plays').allInnerTexts(), ['· 77,2K lượt'], 'only the game past 1,000');
            assert.ok((await sideways(page)) <= 1);
            assert.deepEqual(uncaught(errors), []);
            await save(page, `games-chip-card-${size[0]}`);
            await context.close();
        });

        test(`${engine}: "Top 10 nhà mình" on the home page, ${size[0]}px`, async () => {
            const { page, context, errors } = await visit(browser, size);
            await page.goto(`${BASE}/`, { waitUntil: 'load' });
            const shelf = page.getByTestId('group-top');
            await shelf.waitFor({ timeout: 15_000 });
            // textContent, not innerText: rows away from the screen are skipped (content-visibility), and WebKit then
            // gives no innerText; the rows above still arrive and can push this one away again.
            const said = await shelf.textContent();
            assert.match(said, /Top 10 nhà mình/);
            assert.match(said, /Nhà Cún/);
            assert.equal(await shelf.locator('li').count(), 5);
            assert.ok((await sideways(page)) <= 1);
            assert.deepEqual(uncaught(errors), []);
            await shelf.evaluate((el) => scrollTo(0, el.getBoundingClientRect().top + scrollY - 110));
            await save(page, `home-group-top-${size[0]}`);
            await context.close();
        });
    }

    test(`${engine}: a guest never asks for the family shelf; a member with none sees nothing`, async () => {
        for (const [signedIn, top] of [[false, TOP], [true, null]]) {
            const { page, context, asked } = await visit(browser, SIZES[0], { signedIn, top });
            await page.goto(`${BASE}/`, { waitUntil: 'load' });
            await page.waitForTimeout(3000);
            assert.equal(await page.getByTestId('group-top').count(), 0);
            if (!signedIn) assert.deepEqual(asked, []);
            await context.close();
        }
    });

    test(`${engine}: no challenge to show: the card still leads into a game, and never on a game page`, async () => {
        const { page, context } = await visit(browser, SIZES[0], { signedIn: false, daily: null });
        await page.goto(`${BASE}/games?category=puzzle`, { waitUntil: 'load' });
        await page.locator('[data-testid="chip-side"] a[href="/play/random"]').waitFor({ timeout: 15_000 });
        await page.goto(`${BASE}/play/g9k-2048`, { waitUntil: 'load' });
        await page.waitForTimeout(1500);
        assert.equal(await page.getByTestId('chip-side').count(), 0);
        await context.close();
    });
}
