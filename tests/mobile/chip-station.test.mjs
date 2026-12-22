/**
 * Trạm 9KShip (docs/nghiep-vu/75-sua-tram-9kship.md) in a browser: the room follows the player's
 * numbers, a piece leads where it says, the main button is on the first phone screen, a new piece is
 * marked once, and lost numbers never make a mended piece look broken.
 */
import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { BASE, ENGINES, launch } from './helpers.mjs';

const { open } = createRequire(import.meta.url)('../../tools/screens/mock-player.cjs');
const PHONE = [390, 844];
const numbers = (totalXp, gamesPlayed, personalBests, have, target = 1500) => ({
    progress: { totalXp, stats: { gamesPlayed, personalBests, qualifiedReferrals: 0 } },
    journey: { have, target },
});
const count = (page) => page.getByTestId('station-count').innerText();

for (const engine of ENGINES) {
    describe(`Trạm 9KShip · ${engine}`, () => {
        let browser;
        before(async () => {
            browser = await launch(engine);
        });
        after(async () => {
            await browser?.close();
        });

        test('a new player: nothing mended, the lights are next, ▶ is on the first screen', async () => {
            const { page, errors } = await open(browser, BASE, '/chip/station', PHONE, false, 0, 0, numbers(0, 0, 0, 0));
            try {
                assert.match(await count(page), /^0\/9/);
                const panel = page.getByTestId('station-panel');
                assert.match(await panel.innerText(), /Đèn trạm/);
                assert.match(await page.getByTestId('station-left').innerText(), /Còn 1 /);
                const play = panel.getByRole('link', { name: /Chơi game/ });
                assert.equal(await play.getAttribute('href'), '/play');
                const box = await play.boundingBox();
                assert.ok(box.y + box.height <= 844, `the main button ends at ${box.y + box.height}`);
                assert.ok(box.height >= 44);
                assert.deepEqual(errors, []);
            } finally {
                await page.close();
            }
        });

        test('half way: mended pieces lead to real pages, the telescope to the next sky event', async () => {
            const { page, errors } = await open(browser, BASE, '/chip/station', PHONE, false, 0, 34, numbers(540, 7, 2, 520));
            try {
                assert.match(await count(page), /^5\/9/);
                const play = await page.getByTestId('station-panel').getByRole('link', { name: /Chơi game/ }).boundingBox();
                assert.ok(play.y + play.height <= 844, `the main button ends at ${play.y + play.height}`);
                await page.locator('button[data-piece=telescope]').click();
                const panel = page.getByTestId('station-panel');
                assert.match(await panel.innerText(), /ai cũng vào được/, 'an open page is said to be open');
                const href = await panel.getByRole('link').first().getAttribute('href');
                assert.match(href, /^\/events\/sky\/[a-z-]+-\d{8}$/);
                assert.equal((await page.request.get(BASE + href)).status(), 200);
                await page.locator('button[data-piece=orrery]').click();
                assert.match(await page.getByTestId('station-left').innerText(), /230 XP/);
                assert.deepEqual(errors, []);
            } finally {
                await page.close();
            }
        });

        test('a piece mended since the last visit is marked; without the numbers the room stays as it was', async () => {
            const { page, errors } = await open(browser, BASE, '/chip/station', PHONE, false, 0, 0, numbers(20, 1, 0, 20));
            try {
                assert.match(await count(page), /^1\/9/);
                assert.equal(await page.getByRole('button', { name: /Vừa sửa xong/ }).count(), 0, 'a first visit marks nothing');
                // Level 2 since then.
                const me = { playerId: 'shot', status: 'GUEST', level: 2, currentStreak: 1, longestStreak: 1, lastActiveDay: null, today: { day: '2026-12-22', rounds: 0, playMs: 0, challengeDone: false }, ...numbers(120, 1, 0, 60).progress };
                await page.route('**/api/player/me', (r) => r.fulfill({ json: me }));
                await page.reload({ waitUntil: 'networkidle' });
                await page.getByRole('button', { name: 'Đài vô tuyến: Vừa sửa xong' }).waitFor({ timeout: 10_000 });
                // Both answers fail: two pieces stay mended, with a way to try again.
                await page.route('**/api/player/me', (r) => r.abort());
                await page.route('**/api/journey', (r) => r.abort());
                await page.reload({ waitUntil: 'load' });
                await page.getByRole('button', { name: 'Thử lại' }).waitFor({ timeout: 15_000 });
                assert.match(await count(page), /^2\/9/);
                assert.deepEqual(errors, []);
            } finally {
                await page.close();
            }
        });
    });
}
