// Thành tựu từng game (docs/nghiep-vu/154) on a phone and a laptop, with the real games: the row under the game, the line
// over the frame, the result card, the sheet (Escape closes it and nothing under it) and the block of /gamification.
// ACH_SHOTS=<dir> saves pictures; MOBILE_CHANNEL=chrome uses the Chrome of this machine.
import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { BASE, ENGINES, launch, shotOnFailure } from './helpers.mjs';
import { uncaught } from './lib/nav-cut.mjs';

const SHOTS = process.env.ACH_SHOTS || '';
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const SIZES = [{ name: 'phone', viewport: { width: 390, height: 844 }, hasTouch: true }, { name: 'laptop', viewport: { width: 1440, height: 900 }, hasTouch: false }];
const PLAY = '/play/g9k-2048';

async function open(browser, size, url) {
    const context = await browser.newContext({ viewport: size.viewport, hasTouch: size.hasTouch, isMobile: size.hasTouch && browser.browserType().name() === 'chromium', deviceScaleFactor: SHOTS ? 2 : 1, locale: 'vi-VN', serviceWorkers: 'block' });
    const page = await context.newPage(), errors = [];
    page.setDefaultTimeout(15_000);
    page.on('pageerror', (e) => errors.push(e.message));
    await page.route(/^https?:\/\/(?!localhost|127\.0\.0\.1)/, (r) => r.abort());
    await page.route('**/api/auth/session', (r) => r.fulfill({ contentType: 'application/json', body: 'null' }));
    // As on an iPhone: no real full screen, the stage covers the page instead.
    await page.addInitScript(() => { delete Element.prototype.requestFullscreen; delete Element.prototype.webkitRequestFullscreen; });
    await page.goto(BASE + url, { waitUntil: 'load', timeout: 60_000 });
    const shot = async (name) => { if (SHOTS) { await page.waitForTimeout(450); await page.screenshot({ path: path.join(SHOTS, `${name}-${size.viewport.width}.png`) }); } };
    return { context, page, errors, shot };
}
async function frameOf(page) {
    await page.locator('iframe[src*="/g/"]').waitFor({ timeout: 30_000 });
    await page.waitForFunction(() => document.querySelector('iframe[src*="/g/"]').contentWindow?.Round && document.querySelector('iframe[src*="/g/"]').contentDocument.querySelector('.cover .go'), undefined, { timeout: 15_000 });
    return page.frames().find((f) => f.url().includes('/g/'));
}
/** Starts a round of the real 2048 on this board (its array is caught as the game clears it). */
async function board(frame, cells) {
    await frame.evaluate(() => { if (window.__fill) return; window.__fill = Array.prototype.fill; Array.prototype.fill = function () { const a = window.__fill.apply(this, arguments); if (a.length === 16) window.__board = a; return a; }; });
    await frame.locator('.cover:not([hidden]) .go').click();
    await frame.evaluate((c) => c.forEach((v, i) => { window.__board[i] = v; }), cells);
}
const key = (frame, k) => frame.evaluate((k) => dispatchEvent(new KeyboardEvent('keydown', { key: k, cancelable: true })), k);
const wide = (page) => page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
/** What does not fit in `box`, and its buttons and links under 44px. */
const faults = (box) => box.evaluate((el) => {
    const r = el.getBoundingClientRect(), all = [el, ...el.querySelectorAll('*')];
    return {
        out: r.left < -0.5 || r.right > innerWidth + 0.5,
        cut: all.filter((n) => n.className !== 'sr-only' && n.clientWidth && n.scrollWidth > n.clientWidth + 1 && getComputedStyle(n).overflowX !== 'visible').map((n) => n.className),
        small: all.filter((n) => n.matches('button, a')).map((n) => n.getBoundingClientRect()).filter((b) => b.height < 43.5 || b.width < 43.5).length,
    };
});
const FINE = { out: false, cut: [], small: 0 };

for (const engine of ENGINES) describe(`${engine}: achievements by game`, () => {
    let browser;
    before(async () => { browser = await launch(engine); });
    after(async () => { await browser?.close(); });

    for (const size of SIZES) test(`a round of 2048 from the first look to the full sheet, on a ${size.name}`, { timeout: 120_000 }, async () => {
        const { context, page, errors, shot } = await open(browser, size, PLAY);
        try {
            const row = page.getByTestId('achievement-row'), button = row.locator('button'), toast = page.getByTestId('achievement-toast'), sheet = page.getByTestId('achievement-sheet'), card = page.getByTestId('result-card');
            await page.getByTestId('achievement-next').waitFor();
            assert.match(await button.textContent(), /6 thành tựu để thử/, 'a new player sees what there is, not 0/6');
            assert.match(await page.getByTestId('achievement-next').textContent(), /Thử tiếp: Ô 128\. Ghép được một ô 128/);
            assert.deepEqual(await faults(row), FINE); assert.equal(await wide(page), false);

            const frame = await frameOf(page);
            await board(frame, [256, 256, 64, 64, 32, 16, 8, 4, 0, 0, 0, 0, 0, 0, 0, 0]);
            await frame.evaluate(() => { G9K.achieve('made-up'); G9K.achieve('times-five'); });
            await key(frame, 'ArrowLeft'); // 512 and 128 in one move
            await toast.waitFor();
            const first = await toast.evaluate((el) => {
                const r = el.getBoundingClientRect(), s = el.closest('[data-testid=game-stage]').getBoundingClientRect(), under = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
                return { text: el.textContent, inside: r.top >= s.top && r.bottom <= s.top + 60 && r.left >= s.left && r.right <= s.right, taps: under?.tagName };
            });
            assert.deepEqual(first, { text: 'Đạt thành tựu: Ô 128', inside: true, taps: 'IFRAME' }, 'at the top edge, and a tap goes to the game');
            await toast.scrollIntoViewIfNeeded(); await shot('toast');
            assert.equal(await frame.evaluate(() => document.querySelector('.cover').hidden), true, 'the round goes on');
            await toast.getByText('Ô 512').waitFor(); await toast.waitFor({ state: 'detached', timeout: 8000 });
            assert.match(await button.textContent(), /Thành tựu 2\/6/);
            await row.scrollIntoViewIfNeeded(); await shot('play-row');

            // The biggest tile is in the corner: known only when the round ends, so the card says it, not the line.
            await frame.locator('#stop').click();
            await page.getByTestId('result-achievements').waitFor();
            assert.equal(await toast.count(), 0);
            await page.getByTestId('result-achievements').getByText('Giữ góc').waitFor();
            const said = await page.getByTestId('result-achievements').innerText();
            for (const part of ['Thành tựu mới', 'Ô 128', 'Ô 512', 'Giữ góc', 'Thử tiếp', 'Nghìn điểm đầu', 'Thành tựu 3/6', 'Xem cả bộ']) assert.ok(said.includes(part), `${part}: ${said}`);
            assert.doesNotMatch(said, /XP|%|hạng/);
            assert.deepEqual(await faults(page.getByTestId('result-achievements')), FINE); assert.equal(await wide(page), false);
            await shot('result-card');

            await page.getByTestId('result-achievements').locator('button').click();
            await sheet.waitFor();
            assert.equal(await sheet.locator('[data-achievement]').count(), 6, 'all six, none hidden');
            assert.equal(await sheet.getByText('Hôm nay').count(), 3);
            assert.match(await sheet.locator('[data-achievement="tile-2048"]').textContent(), /Ô 2048Ghép được một ô 2048$/);
            assert.deepEqual(await faults(sheet), FINE); assert.equal(await wide(page), false);
            const fit = await sheet.evaluate((el) => { const r = el.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight + 0.5 && el.scrollHeight <= el.clientHeight + 1; });
            assert.equal(fit, true, 'the whole set without scrolling');
            await shot('sheet');
            await page.keyboard.press('Tab'); assert.equal(await sheet.evaluate((el) => el.contains(document.activeElement)), true);
            await page.keyboard.press('Escape'); await sheet.waitFor({ state: 'detached' });
            assert.equal(await card.count(), 1, 'Escape closed the sheet, not the card under it');
            await page.getByTestId('result-continue').click(); await card.waitFor({ state: 'detached' });

            // A second round with nothing new: the card is as it was before this feature, and nothing is said over the game.
            await board(frame, [256, 256, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
            await key(frame, 'ArrowLeft'); await page.waitForTimeout(400); assert.equal(await toast.count(), 0);
            await frame.locator('#stop').click(); await card.waitFor();
            await page.waitForTimeout(400); assert.equal(await page.getByTestId('result-achievements').count(), 0);
            await page.getByTestId('result-continue').click();

            await page.reload({ waitUntil: 'load' }); await row.getByText('Thành tựu 3/6').waitFor();
            await button.click(); await sheet.waitFor(); await page.mouse.click(5, 5); await sheet.waitFor({ state: 'detached' });

            await page.goto(BASE + '/gamification', { waitUntil: 'load' });
            const block = page.getByTestId('achievement-games'); await block.locator('li').first().waitFor();
            assert.deepEqual(await block.locator('li').evaluateAll((l) => l.map((x) => x.dataset.game)), ['g9k-2048', 'g9k-tinh-nham']);
            assert.match(await block.innerText(), /Đã đạt 3 thành tựu[\s\S]*3\/6 · thử tiếp: Nghìn điểm đầu[\s\S]*6 thành tựu để thử/);
            assert.deepEqual(await faults(block), FINE); assert.equal(await wide(page), false);
            await block.evaluate((el) => el.scrollIntoView({ block: 'center' })); await shot('gamification');
            assert.deepEqual(uncaught(errors), []);
        } catch (e) { await shotOnFailure(page, `${engine}-achievements-${size.name}`); throw e; } finally { await context.close(); }
    });

    test('in full screen the line leaves the ✕ free, and Escape closes the sheet before the full screen', { timeout: 60_000 }, async () => {
        const { context, page } = await open(browser, SIZES[0], PLAY);
        try {
            const frame = await frameOf(page);
            await page.getByTestId('achievement-next').waitFor();
            await page.getByTestId('fullscreen').click();
            await board(frame, [64, 64, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
            await key(frame, 'ArrowLeft');
            const toast = page.getByTestId('achievement-toast'); await toast.waitFor();
            const [a, b] = [await toast.boundingBox(), await page.getByTestId('fullscreen-exit').boundingBox()];
            assert.ok(a.x >= b.x + b.width && a.x + a.width <= 390, JSON.stringify([a, b]));
            await frame.locator('#stop').click();
            await page.getByTestId('result-achievements').locator('button').click();
            await page.getByTestId('achievement-sheet').waitFor(); await page.keyboard.press('Escape');
            await page.getByTestId('achievement-sheet').waitFor({ state: 'detached' });
            assert.equal(await page.getByTestId('game-stage').getAttribute('data-theater'), 'on');
        } finally { await context.close(); }
    });

    test('/gamification: a new player gets one way into a game; a full set is marked', { timeout: 60_000 }, async () => {
        const { context, page, errors } = await open(browser, SIZES[0], '/gamification');
        try {
            const block = page.getByTestId('achievement-games'), invite = page.getByTestId('achievement-invite'); await invite.waitFor();
            assert.equal(await block.locator('li').count(), 0); assert.doesNotMatch(await block.innerText(), /\b0\b/);
            assert.equal(await invite.locator('a').getAttribute('href'), PLAY);
            assert.deepEqual(await faults(block), FINE); assert.equal(await wide(page), false);
            if (SHOTS) { await block.evaluate((el) => el.scrollIntoView({ block: 'center' })); await page.screenshot({ path: path.join(SHOTS, 'gamification-new-390.png') }); }

            await page.goto(BASE + '/play/g9k-mental-math', { waitUntil: 'load' });
            const frame = await frameOf(page); await page.getByTestId('achievement-next').waitFor();
            await frame.evaluate(() => ['five-in-a-row', 'times-two', 'no-mistakes', 'times-five', 'twenty-right', 'thirty-clean'].forEach((id) => G9K.achieve(id)));
            await page.getByTestId('achievement-row').getByText('Làm chủ').waitFor();
            assert.equal(await page.getByTestId('achievement-next').count(), 0);
            await page.goto(BASE + '/gamification', { waitUntil: 'load' });
            await block.locator('li[data-game="g9k-tinh-nham"]').getByText('Làm chủ').waitFor();
            assert.match(await block.innerText(), /Đã làm chủ 1 game · Đã đạt 6 thành tựu/);
            assert.deepEqual(await faults(block), FINE);
            if (SHOTS) { await block.evaluate((el) => el.scrollIntoView({ block: 'center' })); await page.waitForTimeout(400); await page.screenshot({ path: path.join(SHOTS, 'gamification-mastered-390.png') }); }
            assert.deepEqual(uncaught(errors), []);
        } finally { await context.close(); }
    });

    test('the longest words fit on a small phone, and Arabic from the right', { timeout: 90_000 }, async () => {
        for (const lang of ['fr', 'ru', 'ar']) {
            const { context, page } = await open(browser, { viewport: { width: 360, height: 740 }, hasTouch: true }, `/${lang}${PLAY}`);
            try {
                const row = page.getByTestId('achievement-row'); await page.getByTestId('achievement-next').waitFor();
                assert.deepEqual(await faults(row), FINE, lang);
                await row.locator('button').click(); const sheet = page.getByTestId('achievement-sheet'); await sheet.waitFor();
                assert.deepEqual(await faults(sheet), FINE, lang); assert.equal(await wide(page), false, lang);
                if (SHOTS) await page.screenshot({ path: path.join('/tmp', `sheet-${lang}.png`) });
            } finally { await context.close(); }
        }
    });
});
