/**
 * Trạm 9KShip (docs/nghiep-vu/75-sua-tram-9kship.md) in a browser: the room follows the player's
 * numbers, a piece leads where it says, the main button is on the first phone screen, a new piece is
 * marked once, and lost numbers never make a mended piece look broken.
 */
import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { BASE, ENGINES, launch } from './helpers.mjs';
import { uncaught } from './lib/nav-cut.mjs';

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
                assert.match(await count(page), /^0\/10/);
                const panel = page.getByTestId('station-panel');
                assert.match(await panel.innerText(), /Đèn trạm/);
                assert.match(await page.getByTestId('station-left').innerText(), /Còn 1 /);
                const play = panel.getByRole('link', { name: /Chơi game/ });
                assert.equal(await play.getAttribute('href'), '/play');
                const box = await play.boundingBox();
                assert.ok(box.y + box.height <= 844, `the main button ends at ${box.y + box.height}`);
                assert.ok(box.height >= 44);
                assert.deepEqual(uncaught(errors), []);
            } finally {
                await page.close();
            }
        });

        test('half way: mended pieces lead to real pages, the telescope to the next sky event', async () => {
            const { page, errors } = await open(browser, BASE, '/chip/station', PHONE, false, 0, 34, numbers(540, 7, 2, 520));
            try {
                assert.match(await count(page), /^6\/10/);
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
                assert.deepEqual(uncaught(errors), []);
            } finally {
                await page.close();
            }
        });

        test('"Chip nhờ": the two goals the player has, straight into a game; the kit shows its four things first, then opens', async () => {
            const day = { challenge: { day: '2026-12-22', gameSlug: 'g9k-chain-fold', goal: 'ROUNDS', target: 3, skill: 'LOGIC' }, game: { id: 'g9k-gap-chuoi', title: 'Gấp Chuỗi', image: '', category: 'puzzle' }, progress: { rounds: 1, playMs: 0, bestScore: null, done: false }, week: null, streak: null };
            const n = numbers(540, 7, 2, 800);
            n.progress.stats.challengeDays = 0;
            const { page, errors } = await open(browser, BASE, '/chip/station', PHONE, false, 0, 53, n);
            try {
                await page.route('**/api/daily', (r) => r.fulfill({ json: day }));
                await page.reload({ waitUntil: 'networkidle' });
                const daily = page.getByTestId('ask-daily');
                assert.match(await daily.innerText(), /3 lượt[\s\S]*suy luận[\s\S]*1\/3/);
                assert.match(await daily.getByRole('link', { name: 'Chơi ngay' }).getAttribute('href'), /^\/play\//);
                assert.match(await page.getByTestId('ask-trip').innerText(), /325 XP[\s\S]*động cơ[\s\S]*800\/1\.125/);
                // 25 % and 50 % reached: two of three. The four things are shown, nothing to press.
                const kit = page.getByTestId('starter-kit');
                assert.match(await kit.getByTestId('kit-count').innerText(), /2\/3/);
                assert.equal(await kit.getByRole('listitem').count(), 4);
                assert.equal(await kit.getByRole('button').count(), 0);
                // One challenge day more: ready, opened, put away, and it stays so.
                const me = { playerId: 'shot', status: 'GUEST', level: 3, currentStreak: 1, longestStreak: 1, lastActiveDay: null, today: { day: '2026-12-22', rounds: 3, playMs: 0, challengeDone: true }, totalXp: 560, stats: { ...n.progress.stats, challengeDays: 1 } };
                await page.route('**/api/player/me', (r) => r.fulfill({ json: me }));
                await page.reload({ waitUntil: 'networkidle' });
                await kit.getByRole('button', { name: 'Mở vali' }).click();
                const opened = page.getByTestId('kit-open');
                assert.equal(await opened.getByRole('listitem').count(), 4);
                await page.waitForTimeout(2800);
                await opened.getByRole('button', { name: 'Cất vào trạm' }).click();
                // The page says so only once it is written on the device, so a reload may follow at once.
                await kit.getByText('Đã cất vào trạm').waitFor();
                await page.reload({ waitUntil: 'networkidle' });
                // If it does not come, say what the page and the device hold: WebKit runs only in CI.
                await page.getByRole('button', { name: 'Xem lại vali' }).waitFor().catch(async (e) => {
                    const held = await page.evaluate(() => Promise.race([
                        new Promise((done) => { const o = indexedDB.open('game9k'); o.onsuccess = () => { const k = o.result.transaction('meta').objectStore('meta').getAllKeys(); k.onsuccess = () => done(k.result.filter((x) => /^chip/.test(x)).join(' ')); }; }),
                        new Promise((done) => setTimeout(() => done('IndexedDB does not answer'), 3000)),
                    ])).catch((x) => String(x));
                    throw new Error(`${e.message}\n  device: ${held}\n  panel: ${(await page.getByTestId('station-panel').innerText()).slice(0, 200)}\n  kit: ${await kit.count() ? (await kit.innerText()).slice(-120) : 'not on the page'}`);
                });
                assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true);
                assert.deepEqual(uncaught(errors), []);
            } finally {
                await page.close();
            }
        });

        test('Chip’s torch: join the wire and it lights, take it off and it goes out; mended once, it stays mended', async () => {
            const { page, errors } = await open(browser, BASE, '/chip/station', PHONE, false, 0, 34, numbers(540, 7, 2, 520));
            try {
                const card = page.getByTestId('ask-lamp');
                const beam = card.getByTestId('lamp-beam');
                await card.waitFor();
                await card.scrollIntoViewIfNeeded();
                assert.equal(await beam.count(), 0);
                assert.match(await card.innerText(), /Đèn pin của Chip không sáng/);
                const safe = async () => assert.match(await card.getByTestId('lamp-safety').innerText(), /ổ điện 220 V[\s\S]*người lớn[\s\S]*chỉ dùng pin/);
                await safe();
                // Drag the loose end: far from the battery nothing holds, on the battery it lights.
                const end = card.getByTestId('lamp-end');
                const drag = async (x, y) => {
                    const a = await end.boundingBox();
                    const art = await card.getByRole('img').boundingBox();
                    await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
                    await page.mouse.down();
                    await page.mouse.move(art.x + (x / 320) * art.width, art.y + (y / 210) * art.height, { steps: 6 });
                    await page.mouse.up();
                };
                await drag(270, 60);
                assert.equal(await beam.count(), 0);
                await drag(228, 170);
                await beam.waitFor();
                assert.match(await card.getByRole('status').innerText(), /Mạch kín/);
                await card.getByText('✓ Đã sửa').waitFor();
                await safe();
                // Off and on with the keyboard: the lamp follows, "Đã sửa" stays.
                await card.getByRole('button', { name: 'Gỡ dây thử' }).focus();
                await page.keyboard.press('Enter');
                await beam.waitFor({ state: 'detached' });
                assert.match(await card.getByRole('status').innerText(), /Mạch hở/);
                await card.getByText('✓ Đã sửa').waitFor();
                // The next visit finds it lit, even though it was left off.
                await page.reload({ waitUntil: 'networkidle' });
                await beam.waitFor();
                await card.getByText('✓ Đã sửa').waitFor();
                await safe();
                assert.ok((await card.getByRole('button').boundingBox()).height >= 44);
                assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true);
                assert.deepEqual(uncaught(errors), []);
            } finally {
                await page.close();
            }
        });

        test('the level-up screen: once per level, on Chip’s pages and the home page, closed by one button', async () => {
            const { page, errors } = await open(browser, BASE, '/chip/station', PHONE, false, 0, 1, numbers(90, 1, 0, 20));
            try {
                assert.equal(await page.getByTestId('level-up').count(), 0, 'the level a player already has is not celebrated');
                const id = await page.evaluate(() => new Promise((done) => { const o = indexedDB.open('game9k'); o.onsuccess = () => { const g = o.result.transaction('identity').objectStore('identity').get('guest'); g.onsuccess = () => done(g.result.playerId); }; }));
                const me = (level, totalXp) => ({ playerId: id, status: 'GUEST', level, currentStreak: 1, longestStreak: 1, lastActiveDay: null, today: { day: '2026-12-22', rounds: 1, playMs: 0, challengeDone: false }, totalXp, stats: { gamesPlayed: 1, personalBests: 0, qualifiedReferrals: 0 } });
                await page.route('**/api/player/me', (r) => r.fulfill({ json: me(1, 90) }));
                await page.reload({ waitUntil: 'networkidle' });
                await page.route('**/api/player/me', (r) => r.fulfill({ json: me(2, 120) }));
                await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });
                const up = page.getByTestId('level-up');
                await up.waitFor({ timeout: 15_000 });
                assert.match(await up.innerText(), /Cấp 2 · Mầm Xanh[\s\S]*Vừa mở[\s\S]*Đài vô tuyến/);
                assert.equal(await up.getByRole('button').count(), 1);
                await up.getByRole('button', { name: 'Tiếp tục' }).click();
                assert.equal(await up.count(), 0);
                await page.goto(`${BASE}/chip/station`, { waitUntil: 'networkidle' });
                await page.waitForTimeout(800);
                assert.equal(await up.count(), 0, 'shown once');
                assert.deepEqual(uncaught(errors), []);
            } finally {
                await page.close();
            }
        });

        test('pin a piece: the card shows it first, also after a reload; unpin gives the closest again', async () => {
            const { page, errors } = await open(browser, BASE, '/chip/station', PHONE, false, 0, 34, numbers(540, 7, 2, 520));
            try {
                const panel = page.getByTestId('station-panel');
                await page.locator('button[data-piece=star-map]').click();
                await panel.getByRole('button', { name: 'Ghim món này' }).click();
                await panel.getByText('Món bạn ghim').waitFor();
                await page.reload({ waitUntil: 'networkidle' });
                await panel.getByRole('button', { name: 'Bỏ ghim' }).waitFor();
                assert.match(await panel.innerText(), /Bàn bản đồ sao/);
                assert.match(await count(page), /^6\/10/, 'a pin mends nothing');
                await panel.getByRole('button', { name: 'Bỏ ghim' }).click();
                await panel.getByText('Mô hình Hệ Mặt Trời').first().waitFor();
                assert.deepEqual(uncaught(errors), []);
            } finally {
                await page.close();
            }
        });

        for (const size of [PHONE, [1440, 900]])
            test(`Trước / Sau at ${size.join('×')}: starts in the middle, follows the drag and the arrow keys, never moves alone`, async () => {
                const { page, errors } = await open(browser, BASE, '/chip/station', size, false, 0, 34, numbers(540, 7, 2, 520));
                try {
                    await page.locator('button[data-piece=telescope]').click();
                    await page.getByRole('button', { name: 'Trước và sau' }).click();
                    const slider = page.getByRole('slider', { name: 'Kính thiên văn: Trước và sau' });
                    await slider.waitFor();
                    const now = async () => Number(await slider.getAttribute('aria-valuenow'));
                    // The page draws a new value a moment after the key or the pointer: wait for it (WebKit on CI, 23/12/2026).
                    const reaches = async (want, off, what) => {
                        const end = Date.now() + 3000;
                        while (Math.abs((await now()) - want) > off && Date.now() < end) await page.waitForTimeout(20);
                        const got = await now();
                        assert.ok(Math.abs(got - want) <= off, `${what}: ${got}, not ${want}`);
                    };
                    assert.equal(await now(), 50);
                    await page.waitForTimeout(600);
                    assert.equal(await now(), 50, 'does not move by itself');
                    const frame = page.getByTestId('before-after');
                    await frame.evaluate((e) => e.scrollIntoView({ block: 'center' }));
                    const box = await frame.boundingBox();
                    const y = box.y + box.height / 2;
                    await page.mouse.move(box.x + box.width / 2, y);
                    await page.mouse.down();
                    await page.mouse.move(box.x + box.width * 0.2, y, { steps: 6 });
                    await page.mouse.up();
                    await reaches(20, 1, 'dragged');
                    await page.mouse.move(box.x + box.width * 0.9, y);
                    await page.waitForTimeout(300);
                    assert.ok(Math.abs((await now()) - 20) <= 1, 'let go: the pointer alone does nothing');
                    const at = await now();
                    await page.keyboard.press('ArrowRight');
                    await reaches(at + 5, 0, 'arrow right');
                    await page.keyboard.press('ArrowLeft');
                    await page.keyboard.press('ArrowLeft');
                    await reaches(at - 5, 0, 'arrow left twice');
                    await page.keyboard.press('End');
                    await reaches(100, 0, 'End');
                    const h = await slider.boundingBox();
                    assert.ok(h.width >= 44 && h.x + h.width <= box.x + box.width + 1, 'the handle stays inside, thumb-sized');
                    await page.keyboard.press('Home');
                    await reaches(0, 0, 'Home');
                    assert.deepEqual(uncaught(errors), []);
                } finally {
                    await page.close();
                }
            });

        test('Bản tin Hành trình: a page for the finished stage, shared by the stage card, closed by its button', async () => {
            const done = numbers(2050, 24, 9, 390, 600);
            done.journey.stamps = [{ id: 41, stage: 1, completedAt: '2026-12-22T06:00:00.000Z' }];
            const line = { kind: 'game', id: 'puzzle', gameSlug: 'g9k-2048', title: '2048', at: '2026-12-20T00:00:00.000Z' };
            const { page, errors } = await open(browser, BASE, '/chip/station', PHONE, false, 1, 65, { ...done, firsts: [line], news: [{ stage: 1, completedAt: '2026-12-22T06:00:00.000Z', firsts: [line], bests: 4, bestGames: [] }] });
            try {
                await page.getByRole('button', { name: /Bản tin Hành trình · Trái Đất/ }).click();
                const news = page.getByTestId('journey-news');
                await news.waitFor();
                assert.match(await news.innerText(), /22\/12\/2026[\s\S]*Chặng 1\/10[\s\S]*Lần đầu chơi game: Giải đố[\s\S]*4 lần/);
                await page.waitForFunction(() => getComputedStyle(document.querySelector('.newsPage')).backgroundColor === 'rgb(251, 243, 220)');
                assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true);
                const sent = [];
                await page.route('**/api/share', (r) => {
                    sent.push(r.request().postDataJSON());
                    return r.fulfill({ status: 503, body: '{}' });
                });
                await news.getByRole('button', { name: 'Chia sẻ thẻ' }).click();
                await page.getByRole('dialog').nth(1).waitFor();
                await page.waitForTimeout(800);
                for (const s of sent) assert.deepEqual([s.kind, s.score], ['JOURNEY', 41], 'only which stage was finished');
                const onTop = await page.evaluate(() => {
                    const d = [...document.querySelectorAll('[role=dialog]')].find((e) => !e.closest('[data-testid=journey-news]'));
                    const r = d.getBoundingClientRect();
                    return d.contains(document.elementFromPoint(r.left + r.width / 2, r.top + Math.min(r.height / 2, 200)));
                });
                assert.equal(onTop, true, 'the share sheet is above the page');
                assert.deepEqual(uncaught(errors), []);
            } finally {
                await page.close();
            }
        });

        test('a real round: nothing while it runs; on the result card the first-time line, then the new level, once', async () => {
            // Settle a level-1 player on this device, then play.
            const { page, errors } = await open(browser, BASE, '/chip/station', PHONE, false, 0, 1, numbers(90, 1, 0, 20));
            try {
                const id = await page.evaluate(() => new Promise((done) => { const o = indexedDB.open('game9k'); o.onsuccess = () => { const g = o.result.transaction('identity').objectStore('identity').get('guest'); g.onsuccess = () => done(g.result.playerId); }; }));
                const me = (level, totalXp) => ({ playerId: id, status: 'GUEST', level, currentStreak: 1, longestStreak: 1, lastActiveDay: null, today: { day: '2026-12-22', rounds: 1, playMs: 0, challengeDone: false }, totalXp, stats: { gamesPlayed: 1, personalBests: 0, qualifiedReferrals: 0 } });
                await page.route('**/api/player/me', (r) => r.fulfill({ json: me(1, 90) }));
                await page.route('**/api/chip/firsts*', (r) => r.fulfill({ json: { firsts: [{ kind: 'game', id: 'racing', gameSlug: 'x', title: 'X', at: '2026-12-20T00:00:00Z' }] } }));
                await page.reload({ waitUntil: 'networkidle' });
                await page.route('**/api/player/me', (r) => r.fulfill({ json: me(2, 120) }));
                await page.goto(`${BASE}/play/g9k-2048`, { waitUntil: 'load' });
                await page.locator('iframe[src*="/g/"]').waitFor({ timeout: 30_000 });
                await page.waitForTimeout(2500);
                const up = page.getByTestId('level-up');
                assert.equal(await up.count(), 0, 'not while the game is on');
                assert.equal(await page.getByTestId('chip-asks').count(), 0);
                const end = () => page.frames().find((f) => f.url().includes('/g/')).evaluate(() => parent.postMessage({ type: 'g9k:round_end', score: 500 }, '*'));
                await end();
                await up.waitFor({ timeout: 15_000 });
                await page.keyboard.press('Escape');
                assert.equal(await up.count(), 0);
                assert.equal(await page.getByTestId('result-card').count(), 1, 'Esc closed the level screen, not the card');
                assert.match(await page.getByTestId('first-time').innerText(), /Lần đầu chơi game: /);
                await page.getByTestId('result-play-again').click();
                await page.waitForTimeout(700);
                await end();
                await page.getByTestId('result-card').waitFor();
                await page.waitForTimeout(1200);
                assert.equal(await up.count(), 0, 'once per level');
                assert.equal(await page.getByTestId('first-time').count(), 0, 'once per game');
                assert.deepEqual(uncaught(errors), []);
            } finally {
                await page.close();
            }
        });

        test('an outbox that is stuck (another page holds it) does not leave the page without the player’s numbers', async () => {
            const context = await browser.newContext({ viewport: { width: PHONE[0], height: PHONE[1] }, serviceWorkers: 'block' });
            const { page } = await open({ newPage: () => context.newPage() }, BASE, '/chip/station', PHONE, false, 0, 53, numbers(540, 7, 2, 800));
            try {
                const holder = await context.newPage();
                await holder.route('**/*', (r) => r.fulfill({ contentType: 'text/html', body: '<p>' }));
                await holder.goto(`${BASE}/hold`);
                await holder.evaluate(() => new Promise((done) => {
                    const o = indexedDB.open('game9k');
                    o.onsuccess = () => {
                        const store = o.result.transaction('outbox', 'readwrite').objectStore('outbox');
                        const spin = () => { store.get('none').onsuccess = spin; done(); };
                        spin();
                    };
                }));
                await page.bringToFront();
                await page.reload();
                await page.getByTestId('station-count').waitFor({ timeout: 15_000 });
                assert.match(await count(page), /^7\/10/);
                await page.getByTestId('starter-kit').waitFor({ timeout: 10_000 });
                // The other page lets go: the outbox goes out, and the numbers are read once more.
                await page.route('**/api/player/me', (r) => r.fulfill({ json: { playerId: 'shot', status: 'GUEST', level: 3, currentStreak: 1, longestStreak: 1, lastActiveDay: null, today: { day: '2026-12-22', rounds: 1, playMs: 0, challengeDone: false }, totalXp: 700, stats: { gamesPlayed: 7, personalBests: 5, qualifiedReferrals: 0 } } }));
                await holder.close();
                await page.getByRole('button', { name: /^Bảng kỷ lục: / }).and(page.locator('[aria-label*="sửa xong"], [aria-label$="Đã sửa"]')).waitFor({ timeout: 15_000 });
                assert.match(await count(page), /^8\/10/);
            } finally {
                await context.close();
            }
        });

        test('a new device: two tabs opened at the same moment share one player', async () => {
            for (let round = 0; round < 3; round++) {
                const context = await browser.newContext({ viewport: { width: PHONE[0], height: PHONE[1] }, serviceWorkers: 'block' });
                try {
                    await context.route(/^https?:\/\/(?!localhost|127\.0\.0\.1)/, (r) => r.abort());
                    await context.route('**/api/auth/session', (r) => r.fulfill({ contentType: 'application/json', body: 'null' }));
                    const ids = [];
                    await context.route('**/api/player/register', (r) => {
                        ids.push(r.request().postDataJSON().playerId);
                        return r.fulfill({ status: 201, json: { created: true } });
                    });
                    const tabs = await Promise.all([context.newPage(), context.newPage()]);
                    await Promise.all(tabs.map((t) => t.goto(`${BASE}/chip/garage`, { waitUntil: 'load' })));
                    const kept = () => tabs[0].evaluate(() => new Promise((done) => { const o = indexedDB.open('game9k'); o.onsuccess = () => { const g = o.result.transaction('identity').objectStore('identity').getAll(); g.onsuccess = () => done(g.result.map((x) => x.playerId)); }; }));
                    for (let i = 0; i < 40 && !ids.length; i++) await tabs[0].waitForTimeout(250);
                    await tabs[0].waitForTimeout(500);
                    const device = await kept();
                    assert.equal(device.length, 1, 'one identity on the device');
                    assert.ok(ids.length > 0, 'a new player is introduced to the server');
                    assert.deepEqual([...new Set(ids)], device, 'both tabs speak as that player');
                } finally {
                    await context.close();
                }
            }
        });

        test('the window shows the stage reached; an earlier view can be chosen and stays, and none is ever lost', async () => {
            const { page, errors } = await open(browser, BASE, '/chip/station', PHONE, false, 1, 20, numbers(2050, 24, 9, 120, 600));
            try {
                const art = page.locator('[data-testid=station-room] img[src*="chip-station/window"]');
                assert.match(await art.getAttribute('src'), /window-moon\.svg$/);
                await page.locator('button[data-piece=window]').click();
                const scenes = page.getByTestId('window-scenes');
                await scenes.waitFor();
                assert.match(await scenes.innerText(), /Mặt Trăng[\s\S]*Nhìn từ mặt gần[\s\S]*Ngoài đời:[\s\S]*Nguồn:/);
                assert.equal(await scenes.locator('button[data-scene-pick]').count(), 2, 'only the views already open');
                const earth = scenes.locator('button[data-scene-pick=earth]');
                assert.ok((await earth.boundingBox()).height >= 44);
                await earth.click();
                assert.match(await art.getAttribute('src'), /window\.svg$/);
                assert.match(await scenes.innerText(), /Betelgeuse/);
                // The choice is written to IndexedDB after the render; reload only once it is there.
                await page.waitForFunction(() => new Promise((done) => {
                    const o = indexedDB.open('game9k');
                    o.onerror = () => done(false);
                    o.onsuccess = () => {
                        const g = o.result.transaction('meta').objectStore('meta').getAll();
                        g.onsuccess = () => done(g.result.some((x) => String(x.key).startsWith('chipWindow:') && x.value?.pick === 'earth'));
                        g.onerror = () => done(false);
                    };
                }), null, { timeout: 10_000, polling: 100 });
                await page.reload({ waitUntil: 'networkidle' });
                await page.getByTestId('station-count').waitFor();
                assert.match(await art.getAttribute('src'), /window\.svg$/, 'the choice is kept');
                // Without the numbers both views are still there.
                await page.route('**/api/player/me', (r) => r.abort());
                await page.route('**/api/journey', (r) => r.abort());
                await page.reload({ waitUntil: 'load' });
                await page.getByRole('button', { name: 'Thử lại' }).waitFor({ timeout: 15_000 });
                await page.locator('button[data-piece=window]').click();
                await scenes.waitFor();
                assert.equal(await scenes.locator('button[data-scene-pick]').count(), 2);
                await scenes.locator('button[data-scene-pick=moon]').click();
                assert.match(await art.getAttribute('src'), /window-moon\.svg$/);
                await page.getByRole('button', { name: 'Trước và sau' }).click();
                await page.getByTestId('before-after').locator('img[src$="window-moon.svg"]').waitFor({ state: 'attached' });
                assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true);
                assert.deepEqual(uncaught(errors), []);
            } finally {
                await page.close();
            }
        });

        test('a piece mended since the last visit is marked; without the numbers the room stays as it was', async () => {
            const { page, errors } = await open(browser, BASE, '/chip/station', PHONE, false, 0, 0, numbers(20, 1, 0, 20));
            try {
                assert.match(await count(page), /^1\/10/);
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
                assert.match(await count(page), /^2\/10/);
                assert.deepEqual(uncaught(errors), []);
            } finally {
                await page.close();
            }
        });

        test('when the journey cannot be asked, no number is shown before the pieces kept on this device are read', async () => {
            const { page, errors } = await open(browser, BASE, '/chip/station', PHONE, false, 0, 0, numbers(120, 1, 0, 60));
            try {
                assert.match(await count(page), /^2\/10/);
                // The room writes down what it has shown; the next visit reads it back.
                await page.waitForFunction(() => new Promise((done) => { const r = indexedDB.open('game9k'); r.onsuccess = () => { const q = r.result.transaction('meta').objectStore('meta').getAll(); q.onsuccess = () => { r.result.close(); done(q.result.some((m) => m.key.startsWith('chipStation:') && m.value.length === 2)); }; }; }));
                // Reading takes a while on this visit, as on a busy phone, and every number ever on screen is noted.
                await page.addInitScript(() => {
                    const get = IDBObjectStore.prototype.get;
                    IDBObjectStore.prototype.get = function (key) {
                        const tx = this.transaction, then = tx.oncomplete;
                        if (String(key).startsWith('chipStation:') && then) tx.oncomplete = (e) => setTimeout(() => then.call(tx, e), 1500);
                        return get.call(this, key);
                    };
                    window.shown = [];
                    new MutationObserver(() => { const text = document.querySelector('[data-testid=station-count]')?.textContent; if (text && text !== window.shown.at(-1)) window.shown.push(text); }).observe(document, { childList: true, subtree: true, characterData: true });
                });
                await page.route('**/api/player/me', (r) => r.abort());
                await page.route('**/api/journey', (r) => r.abort());
                await page.reload({ waitUntil: 'load' });
                await page.getByRole('button', { name: 'Thử lại' }).waitFor({ timeout: 15_000 });
                await page.waitForTimeout(2000);
                const shown = await page.evaluate(() => window.shown);
                assert.equal(shown.length, 1, `the number changed: ${shown.join(' → ')}`);
                assert.match(shown[0], /^2\/10/);
                assert.deepEqual(uncaught(errors), []);
            } finally {
                await page.close();
            }
        });
    });
}
