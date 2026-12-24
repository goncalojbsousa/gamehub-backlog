// Hộ chiếu Game9K (tài liệu 132) trên điện thoại: vuốt lật trang, nút chạm đủ lớn, không tràn ngang; dưới 18
// không có nút chia sẻ ra ngoài. API trả lời bằng dữ liệu mẫu, không cần database.
import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { BASE, ENGINES, PHONES, launch } from './helpers.mjs';
import { uncaught } from './lib/nav-cut.mjs';

const ME = '22222222-0000-4000-8000-000000000001';
const FAMILY = '33333333-0000-4000-8000-000000000002';
const FRIENDS = '33333333-0000-4000-8000-000000000001';
const passport = {
    year: 2026, level: 4, rounds: 214, gamesPlayed: 18, daysPlayed: 21, records: 12,
    topGames: [
        { slug: 'g9k-2048', title: 'Ghép số 2048', image: '/g/covers/merge-2048.webp', rounds: 46, best: 12480 },
        { slug: 'g9k-co-caro', title: 'Một tên game rất dài để thử xem có tràn ra ngoài trang giấy không', image: '/g/covers/gomoku.webp', rounds: 31, best: null },
    ],
    planets: [1, 2], challengeDays: 14, longestStreak: 9, postcards: [],
    garage: { chip: ['chip-base.svg'], vehicle: '9kship', paint: 'paint-sunset', decal: 'decal-star', parts: [], hullBuilt: 4, shelf: ['shelf-globe'], owned: 12, total: 44 },
};
const TITLES = ['Hộ chiếu', 'Game của năm', 'Hành trình', 'Bưu thiếp của Chip', 'Garage của Chip'];

async function open(browser, { defaultBrowserType: _d, ...device }, publicBlock) {
    const context = await browser.newContext({ ...device, deviceScaleFactor: 1, locale: 'vi-VN' });
    const page = await context.newPage();
    const errors = [];
    const calls = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('request', (r) => r.method() !== 'GET' && calls.push(new URL(r.url()).pathname));
    await page.route(/^https?:\/\/(?!localhost|127\.0\.0\.1)/, (r) => r.abort());
    await page.route('**/api/**', (r) => r.fulfill({ status: 404, json: {} }));
    await page.route('**/api/auth/session', (r) => r.fulfill({ json: { user: { id: '11111111-0000-4000-8000-000000000001', name: 'Minh' }, expires: '2099-01-01T00:00:00.000Z' } }));
    await page.route('**/api/player/link', (r) => r.fulfill({ json: { playerId: ME, merged: false } }));
    await page.route('**/api/player/passport/2026', (r) => r.fulfill({ json: { passport, name: null, publicBlock } }));
    await page.route('**/api/player/passport/2026/groups', (r) =>
        r.fulfill({ json: { publicBlock, groups: [{ id: FAMILY, name: 'Nhà Cún', kind: 'FAMILY', members: 4, canPost: true, postId: null }, { id: FRIENDS, name: 'Nhóm Sao Băng', kind: 'FRIENDS', members: 5, canPost: !publicBlock, postId: null }] } }),
    );
    await page.goto(`${BASE}/me/passport/2026`, { waitUntil: 'load', timeout: 45_000 });
    await page.getByTestId('year-passport').waitFor({ timeout: 20_000 });
    await page.getByRole('heading', { name: 'Đăng vào nhóm' }).waitFor({ timeout: 20_000 });
    return { page, context, errors, calls };
}

/** One finger across the book; WebKit has no Touch constructor, so the page gets plain events with the same fields. */
const swipe = (page, dx) =>
    page.getByTestId('year-passport').getByRole('group').evaluate((el, d) => {
        for (const [type, x] of [['touchstart', 200], ['touchend', 200 + d]]) {
            const e = new Event(type, { bubbles: true });
            const at = [{ clientX: x, clientY: 300 }];
            Object.assign(e, { touches: type === 'touchstart' ? at : [], changedTouches: at });
            el.dispatchEvent(e);
        }
    }, dx);

for (const engine of ENGINES) {
    describe(`year passport on ${engine}`, () => {
        let browser;
        before(async () => { browser = await launch(engine); });
        after(async () => browser?.close());

        for (const phone of PHONES) {
            test(`${phone.name}: five pages by swiping, nothing sideways, thumb-sized buttons, nothing posted by itself`, async () => {
                const { page, context, errors, calls } = await open(browser, phone.device, null);
                try {
                    const book = page.getByTestId('year-passport');
                    for (const [i, title] of TITLES.entries()) {
                        if (i) await swipe(page, -120);
                        await book.getByRole('heading', { level: 2, name: title }).waitFor({ timeout: 5000 });
                        const width = await page.evaluate(() => document.documentElement.scrollWidth);
                        assert.ok(width <= page.viewportSize().width, `${title}: page is ${width}px wide`);
                    }
                    await swipe(page, 120);
                    await book.getByRole('heading', { level: 2, name: TITLES[3] }).waitFor({ timeout: 5000 });
                    for (const name of ['Trang trước', 'Trang sau', 'Chia sẻ', 'Ảnh dọc 9:16', 'Ảnh vuông 1:1']) {
                        const box = await page.getByRole('button', { name, exact: true }).boundingBox();
                        assert.ok(box && box.height >= 44 && box.width >= 44, `${name}: ${box?.width}×${box?.height}`);
                    }
                    assert.deepEqual(calls.filter((c) => /passport|\/api\/share/.test(c)), [], 'nothing is shared or posted before a tap');
                    assert.deepEqual(uncaught(errors), []);
                } finally {
                    await context.close();
                }
            });
        }

        test('under 18: no way out of the family group', async () => {
            const { page, context } = await open(browser, PHONES[0].device, 'minor');
            try {
                assert.equal(await page.getByRole('button', { name: 'Chia sẻ', exact: true }).count(), 0);
                assert.equal(await page.getByRole('button', { name: /Ảnh (dọc|vuông)/ }).count(), 0);
                assert.equal(await page.getByRole('button', { name: 'Đăng', exact: true }).count(), 1, 'the family group only');
                await page.getByText('Dưới 18 tuổi, hộ chiếu chỉ khoe trong nhóm gia đình.').waitFor();
            } finally {
                await context.close();
            }
        });
    });
}
