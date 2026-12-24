// Phone checks on a running build (npm run test:mobile, server on MOBILE_BASE).
// Each test names the bug it guards against, so a red run says what a player
// on a phone would see.
import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { BASE, ENGINES, PAGES, PHONES, fakeKeyboard, shotOnFailure, firstGamePath, installFakeViewport, launch, open, phonePage, settle } from './helpers.mjs';
import { uncaught } from './lib/nav-cut.mjs';

/** iOS zooms the whole page into any field under 16px when it gets focus, and does not zoom back. */
const MIN_INPUT_PX = 16;
/** WCAG 2.2 target size (minimum): 24×24 CSS px, inline text links excepted. */
const MIN_TARGET_PX = 24;

function layoutProbe() {
    const vw = window.innerWidth;
    const wide = [];
    for (const el of document.querySelectorAll('body *')) {
        const r = el.getBoundingClientRect();
        if (r.width === 0 || r.height === 0) continue;
        const style = getComputedStyle(el);
        if (style.position === 'fixed' && style.visibility === 'hidden') continue;
        // Inside a scroller that clips sideways (a shelf row) is fine.
        let clipped = false;
        for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
            const o = getComputedStyle(p).overflowX;
            if (o === 'auto' || o === 'scroll' || o === 'hidden' || o === 'clip') {
                clipped = true;
                break;
            }
        }
        if (!clipped && r.right > vw + 1) wide.push(`${el.tagName.toLowerCase()}.${String(el.className).slice(0, 60)} → ${Math.round(r.right)}px`);
    }
    const fields = [];
    for (const el of document.querySelectorAll('input, textarea, select')) {
        const type = (el.getAttribute('type') || '').toLowerCase();
        if (['checkbox', 'radio', 'hidden', 'range', 'color', 'file', 'submit', 'button'].includes(type)) continue;
        const r = el.getBoundingClientRect();
        if (r.width === 0 || r.height === 0) continue;
        const px = parseFloat(getComputedStyle(el).fontSize);
        if (px < 16) fields.push(`${el.tagName.toLowerCase()}#${el.id || el.getAttribute('name') || '?'} ${px}px`);
    }
    const small = [];
    for (const el of document.querySelectorAll('button, [role="button"], a[href], input[type="checkbox"], input[type="radio"], select, summary')) {
        const r = el.getBoundingClientRect();
        if (r.width === 0 || r.height === 0) continue;
        const style = getComputedStyle(el);
        if (style.visibility === 'hidden' || style.pointerEvents === 'none' || el.closest('[aria-hidden="true"]')) continue;
        // Inline links inside running text are exempt (WCAG 2.5.8).
        if (el.tagName === 'A' && style.display === 'inline' && el.parentElement && /^(P|LI|SPAN|SMALL|LABEL)$/.test(el.parentElement.tagName)) continue;
        if (r.width < 24 || r.height < 24) {
            const label = (el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 30);
            small.push(`${el.tagName.toLowerCase()} "${label}" ${Math.round(r.width)}×${Math.round(r.height)}`);
        }
    }
    return {
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: vw,
        wide: wide.slice(0, 5),
        fields,
        small: small.slice(0, 10),
        smallCount: small.length,
        h1: document.querySelector('h1')?.textContent?.trim() ?? null,
    };
}

for (const engine of ENGINES) {
    describe(`phones on ${engine}`, () => {
        let browser;
        let gamePath;
        before(async () => {
            browser = await launch(engine);
            const { page, context } = await phonePage(browser, PHONES[2]);
            gamePath = await firstGamePath(page);
            await context.close();
        });
        after(async () => browser?.close());

        for (const phone of PHONES) {
            describe(phone.name, () => {
                for (const path of [...PAGES, 'GAME']) {
                    test(`${path === 'GAME' ? 'game page' : path}: fits the screen, no zooming fields, thumb-sized buttons, no errors`, async () => {
                        const { page, context, errors } = await phonePage(browser, phone);
                        try {
                            const res = await open(page, path === 'GAME' ? gamePath : path);
                            assert.ok(res, 'page did not load');
                            assert.ok(res.status() < 500, `HTTP ${res.status()}`);
                            const probe = await page.evaluate(layoutProbe);
                            assert.ok(
                                probe.scrollWidth <= probe.innerWidth + 1,
                                `page is ${probe.scrollWidth}px wide on a ${probe.innerWidth}px screen (sideways scrolling): ${probe.wide.join(' | ')}`,
                            );
                            assert.deepEqual(probe.fields, [], `fields under ${MIN_INPUT_PX}px make iPhone zoom in on focus`);
                            assert.equal(probe.smallCount, 0, `buttons/links under ${MIN_TARGET_PX}px are hard to tap: ${probe.small.join(' | ')}`);
                            assert.ok(probe.h1, 'page has no <h1>');
                            assert.deepEqual(uncaught(errors), [], 'uncaught JavaScript errors');
                        } catch (error) {
                            await shotOnFailure(page, `${engine}-${phone.name}-${path}`);
                            throw error;
                        } finally {
                            await context.close();
                        }
                    });
                }

                test('game page: "Toàn màn hình" fills the screen and can be left again', async () => {
                    const { page, context, errors } = await phonePage(browser, phone);
                    try {
                        await open(page, gamePath);
                        await page.getByTestId('fullscreen').click();
                        await page.waitForTimeout(400);
                        const state = await page.evaluate(() => {
                            const stage = document.querySelector('[data-testid="game-stage"]');
                            const r = stage.getBoundingClientRect();
                            return {
                                native: document.fullscreenElement === stage,
                                theater: stage.dataset.theater === 'on',
                                box: [r.left, r.top, r.width, r.height].map(Math.round),
                                screen: [window.innerWidth, window.innerHeight],
                                locked: getComputedStyle(document.documentElement).overflow === 'hidden',
                            };
                        });
                        assert.ok(state.native || state.theater, 'nothing happened on tap (iPhone Safari has no element fullscreen)');
                        if (state.theater) {
                            assert.deepEqual(state.box, [0, 0, ...state.screen], 'the game does not cover the whole screen');
                            assert.ok(state.locked, 'the page behind the game still scrolls');
                        }
                        const exit = page.getByTestId('fullscreen-exit');
                        assert.ok(await exit.isVisible(), 'no way back from fullscreen on screen');
                        const eb = await exit.boundingBox();
                        assert.ok(eb.width >= 44 && eb.height >= 44, 'exit button smaller than 44px');
                        await exit.click();
                        await page.waitForTimeout(300);
                        const back = await page.evaluate(() => ({
                            full: Boolean(document.fullscreenElement),
                            theater: document.querySelector('[data-testid="game-stage"]').dataset.theater === 'on',
                            locked: getComputedStyle(document.documentElement).overflow === 'hidden',
                        }));
                        assert.deepEqual(back, { full: false, theater: false, locked: false }, 'fullscreen did not close cleanly');
                        assert.deepEqual(uncaught(errors), []);
                    } catch (error) {
                        await shotOnFailure(page, `${engine}-${phone.name}-fullscreen`);
                        throw error;
                    } finally {
                        await context.close();
                    }
                });

                test('sideways phone: the site bar is one row and slides away while scrolling down', async () => {
                    // Owner 18/12/2026: sideways, the tablet's two-row bar took 37% of the screen on every page.
                    const { page, context, errors } = await phonePage(browser, phone);
                    try {
                        const { width, height } = phone.device.viewport;
                        await page.setViewportSize({ width: height, height: width });
                        await open(page, '/');
                        const bar = () => page.evaluate(() => Math.round(document.querySelector('[data-testid="site-bar"]').getBoundingClientRect().bottom));
                        const first = await bar();
                        assert.ok(first <= 64, `the bar is ${first}px tall on a ${width}px-tall screen`);
                        assert.ok(await page.getByRole('button', { name: /tìm|search/i }).first().isVisible(), 'no search button in the one-row bar');
                        const heading = await page.evaluate(() => Math.round(document.querySelector('main').firstElementChild.getBoundingClientRect().top));
                        assert.ok(heading < 120, `the page starts ${heading}px down: a blank band under the bar`);
                        await page.evaluate(() => window.scrollBy(0, 600)); // mobile WebKit has no mouse wheel
                        await page.waitForTimeout(500);
                        assert.ok((await bar()) <= 0, 'the bar stays over the page while scrolling down');
                        await page.evaluate(() => window.scrollBy(0, -120));
                        await page.waitForTimeout(500);
                        assert.equal(await bar(), first, 'the bar does not come back on scroll up');
                        // Upright again: the bar is always there.
                        await page.evaluate(() => window.scrollBy(0, 600)); // mobile WebKit has no mouse wheel
                        await page.waitForTimeout(300);
                        await page.setViewportSize({ width, height });
                        // Wait for the bar, not for a fixed time: a busy CI machine can take over 500 ms to turn the page and slide it back.
                        await page
                            .waitForFunction(() => document.querySelector('[data-testid="site-bar"]').getBoundingClientRect().bottom > 0, null, { timeout: 5000 })
                            .catch(() => assert.fail('upright, the bar stays hidden'));
                        assert.deepEqual(uncaught(errors), []);
                    } catch (error) {
                        await shotOnFailure(page, `${engine}-${phone.name}-sideways-bar`);
                        throw error;
                    } finally {
                        await context.close();
                    }
                });

                test('game page: turning the phone sideways puts the game alone on the screen', async () => {
                    // Owner 18/12/2026 (Mr Santa Run 2): sideways, the site bar hid the game.
                    const { page, context, errors } = await phonePage(browser, phone);
                    const stage = () =>
                        page.evaluate(() => {
                            const el = document.querySelector('[data-testid="game-stage"]');
                            const r = el.getBoundingClientRect();
                            return { theater: el.dataset.theater === 'on', box: [r.left, r.top, r.width, r.height].map(Math.round), screen: [innerWidth, innerHeight] };
                        });
                    try {
                        const { width, height } = phone.device.viewport;
                        await open(page, gamePath);
                        assert.equal((await stage()).theater, false, 'upright, the page shows as usual');
                        await page.setViewportSize({ width: height, height: width });
                        await page.waitForTimeout(400);
                        const side = await stage();
                        assert.ok(side.theater, 'sideways, the game stays under the site bar');
                        assert.deepEqual(side.box, [0, 0, ...side.screen], 'sideways, the game does not cover the screen');
                        assert.ok(await page.getByTestId('fullscreen-exit').isVisible(), 'no way back on screen');
                        await page.setViewportSize({ width, height });
                        await page.waitForTimeout(400);
                        assert.equal((await stage()).theater, false, 'upright again, the page does not come back');
                        // ✕ while sideways is the player's choice: the page stays until the next turn.
                        await page.setViewportSize({ width: height, height: width });
                        await page.waitForTimeout(400);
                        await page.getByTestId('fullscreen-exit').click();
                        await page.waitForTimeout(300);
                        assert.equal((await stage()).theater, false, '✕ did not close the sideways view');
                        assert.deepEqual(uncaught(errors), []);
                    } catch (error) {
                        await shotOnFailure(page, `${engine}-${phone.name}-sideways`);
                        throw error;
                    } finally {
                        await context.close();
                    }
                });

                test("Chip's phone: a dot on Chip's button, an answer brings the reply and today's game, and it is kept", async () => {
                    const { page, context, errors } = await phonePage(browser, phone);
                    try {
                        await page.emulateMedia({ reducedMotion: 'reduce' });
                        await open(page, '/');
                        await page.getByTestId('chip-dot').waitFor({ timeout: 10_000 });
                        await open(page, '/chip');
                        const choices = page.getByTestId('chip-choices');
                        await choices.waitFor({ timeout: 10_000 });
                        const buttons = choices.getByRole('button');
                        assert.equal(await buttons.count(), 2, 'two answers');
                        for (const b of await buttons.all()) {
                            const box = await b.boundingBox();
                            assert.ok(box && box.height >= 44, 'answer buttons are thumb-sized');
                        }
                        await buttons.first().click();
                        await page.getByTestId('chip-mission').waitFor({ timeout: 10_000 });
                        await page.getByTestId('chip-end').waitFor({ timeout: 10_000 });
                        assert.equal(await page.getByTestId('chip-choices').count(), 0, 'the answer is final');
                        // Kept on the device: after a reload, no question again today, no dot.
                        await page.reload();
                        await page.getByTestId('chip-end').waitFor({ timeout: 10_000 });
                        assert.equal(await page.getByTestId('chip-choices').count(), 0);
                        await open(page, '/');
                        await page.getByTestId('chat-open').waitFor();
                        assert.equal(await page.getByTestId('chip-dot').count(), 0, 'no dot once today is read');
                        const probe = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
                        assert.ok(probe);
                        // This test navigates three times. WebKit reports a same-origin
                        // player or Chip request cut short by a navigation as "… due to access
                        // control checks", although the app catches it.
                        assert.deepEqual(uncaught(errors, { api: /(player|chip)\/\S+|daily/ }), [], 'uncaught JavaScript errors');
                    } catch (error) {
                        await shotOnFailure(page, `${engine}-${phone.name}-chip`);
                        throw error;
                    } finally {
                        await context.close();
                    }
                });

                test('chat with Chip: no keyboard on open, and the whole panel stays above the keyboard', async () => {
                    const { page, context, errors } = await phonePage(browser, phone);
                    try {
                        await installFakeViewport(page);
                        await open(page, '/');
                        const meta = await page.locator('meta[name="viewport"]').getAttribute('content');
                        assert.match(meta ?? '', /interactive-widget=resizes-content/, 'Android keeps the page full height under the keyboard');
                        await page.getByTestId('chat-open').click();
                        const panel = page.getByTestId('chat-panel');
                        await panel.waitFor();
                        // The sheet is laid out from the visible box once the phone layout is on
                        // (inline top, page locked). Autofocus would have run before that.
                        const sheet = await page
                            .waitForFunction(
                                () =>
                                    document.querySelector('[data-testid="chat-panel"]')?.style.top !== '' &&
                                    getComputedStyle(document.documentElement).overflow === 'hidden',
                                undefined,
                                { timeout: 10_000 },
                            )
                            .then(() => true, () => false);
                        assert.ok(sheet, 'the chat never became the phone sheet that follows the keyboard');
                        const focused = await page.evaluate(() => document.activeElement?.id ?? null);
                        assert.notEqual(focused, 'chat-input', 'the keyboard pops up over Chip\'s suggestions as soon as the chat opens');
                        const input = page.locator('#chat-input');
                        const px = await input.evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
                        assert.ok(px >= MIN_INPUT_PX, `chat box is ${px}px: iPhone zooms in on focus`);
                        await input.focus();
                        // A 300px keyboard, and the browser scrolling the page 250px to show the field.
                        await fakeKeyboard(page, 300, 250);
                        const fit = await settle(
                            page,
                            () => {
                                const vv = window.visualViewport;
                                const top = vv.offsetTop;
                                const bottom = vv.offsetTop + vv.height;
                                const r = (sel) => document.querySelector(sel).getBoundingClientRect();
                                const title = r('#chat-title');
                                const field = r('#chat-input');
                                return {
                                    title: [Math.round(title.top), Math.round(title.bottom)],
                                    field: [Math.round(field.top), Math.round(field.bottom)],
                                    visible: [top, bottom],
                                    locked: getComputedStyle(document.documentElement).overflow === 'hidden',
                                };
                            },
                            (f) => f.title[0] >= f.visible[0] - 1 && f.field[1] <= f.visible[1] + 1,
                        );
                        assert.ok(fit.title[0] >= fit.visible[0] - 1, `Chip's header slid off the top: ${JSON.stringify(fit)}`);
                        assert.ok(fit.field[1] <= fit.visible[1] + 1, `the chat box is under the keyboard: ${JSON.stringify(fit)}`);
                        assert.ok(fit.locked, 'the page behind the chat still scrolls');
                        // Keyboard closes: the sheet goes back under the site header.
                        await fakeKeyboard(page, 0, 0);
                        const restored = await settle(
                            page,
                            () => document.querySelector('[data-testid="chat-panel"]').getBoundingClientRect().top,
                            (y) => y >= 50 && y <= 60,
                        );
                        assert.ok(restored >= 50 && restored <= 60, `panel top ${restored}px after the keyboard closed`);
                        assert.deepEqual(uncaught(errors), []);
                    } catch (error) {
                        await shotOnFailure(page, `${engine}-${phone.name}-chat`);
                        throw error;
                    } finally {
                        await context.close();
                    }
                });
            });
        }
    });
}

/**
 * S11 · Xe ủi tuyết: HUD của game vừa khung, không chồng nhau (lỗi tester 17/12/2026: trên laptop
 * 1440×900 chữ đè lên đồng hồ; trên điện thoại 390×844 thanh nâng cấp bị cắt ở mép phải).
 * Chạy trong khung game thật của /play/g9k-snow-plow, cần WebGL (SwiftShader) nên chỉ Chromium.
 */
function hudProbe() {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const out = [];
    const boxes = {};
    for (const id of ['hud-zone-top-left', 'hud-zone-top-center', 'hud-zone-top-right', 'bottom-dock']) {
        const el = document.getElementById(id);
        if (!el) continue;
        const st = getComputedStyle(el);
        const r = el.getBoundingClientRect();
        if (st.display === 'none' || st.visibility === 'hidden' || Number(st.opacity) === 0 || r.width === 0) continue;
        boxes[id] = r;
        if (r.left < -1 || r.right > vw + 1 || r.top < -1 || r.bottom > vh + 1) out.push(`${id} ra ngoài khung (${[r.left, r.top, r.right, r.bottom].map(Math.round)} / ${vw}×${vh})`);
        if (el.scrollWidth > el.clientWidth + 1) out.push(`${id} bị cắt (${el.scrollWidth} > ${el.clientWidth})`);
    }
    for (const c of document.querySelectorAll('#bottom-dock .upgrade-card, #bottom-dock .combat-trigger-btn, #bottom-dock .deck-coin-vault, .planet-status-top-row > *')) {
        const r = c.getBoundingClientRect();
        const box = c.closest('#bottom-dock, .planet-status-bar').getBoundingClientRect();
        if (r.width && (r.left < box.left - 1 || r.right > box.right + 1 || r.right > vw + 1)) out.push(`${c.id || c.className} bị cắt ở mép`);
    }
    const ids = Object.keys(boxes).filter((k) => k !== 'bottom-dock');
    for (let i = 0; i < ids.length; i++) {
        for (let j = i + 1; j < ids.length; j++) {
            const a = boxes[ids[i]];
            const b = boxes[ids[j]];
            if (a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top) out.push(`${ids[i]} chồng lên ${ids[j]}`);
        }
    }
    return out;
}

if (ENGINES.includes('chromium')) {
    describe('Xe ủi tuyết: HUD không tràn, không chồng', () => {
        let browser;
        before(async () => {
            const { chromium } = await import('playwright');
            browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
        });
        after(async () => browser?.close());
        const screens = [...PHONES.map((p) => ({ name: p.name, phone: p })), { name: 'Laptop 1440×900', viewport: { width: 1440, height: 900 } }];
        for (const screen of screens) {
            test(`${screen.name}: HUD trong lúc chơi nằm gọn trong khung`, { timeout: 120_000 }, async () => {
                const { page, context } = screen.phone
                    ? await phonePage(browser, screen.phone)
                    : await (async () => {
                          const ctx = await browser.newContext({ viewport: screen.viewport, locale: 'vi-VN' });
                          return { context: ctx, page: await ctx.newPage() };
                      })();
                try {
                    await page.goto(`${BASE}/play/g9k-snow-plow`, { waitUntil: 'domcontentloaded', timeout: 60_000 });
                    const frame = await (await page.waitForSelector('iframe', { timeout: 60_000 })).contentFrame();
                    await frame.waitForSelector('#start-mission-btn', { timeout: 60_000 });
                    await frame.click('#start-mission-btn');
                    // Đếm ngược 3·2·1 rồi vào lượt; fitHud chạy mỗi 0,5 giây.
                    await frame.waitForFunction(() => document.body.classList.contains('round-on'), null, { timeout: 30_000 });
                    await page.waitForTimeout(5000);
                    const problems = await frame.evaluate(hudProbe);
                    assert.deepEqual(problems, [], `HUD lỗi: ${problems.join(' | ')}`);
                } catch (error) {
                    await shotOnFailure(page, `snow-plow-hud-${screen.name}`);
                    throw error;
                } finally {
                    await context.close();
                }
            });
        }

        // 22/12/2026: CI đỏ vì cú bấm rơi vào lúc nút đã hiện mà script chưa tải xong, và bị mất.
        test('bấm "Bắt đầu" khi game còn đang tải: vẫn vào lượt, một lần', { timeout: 60_000 }, async () => {
            const { page, context, errors } = await phonePage(browser, PHONES[2]);
            try {
                let release;
                const held = new Promise((resolve) => (release = resolve));
                await page.route('**/g/snow-plow.js', async (r) => {
                    await held;
                    await r.continue();
                });
                await page.goto(`${BASE}/g/snow-plow.html`, { waitUntil: 'commit', timeout: 30_000 });
                await page.click('#start-mission-btn');
                assert.equal(await page.getAttribute('#start-mission-btn', 'aria-busy'), 'true', 'nút cho biết đang tải');
                release();
                await page.waitForFunction(() => document.body.classList.contains('round-on'), null, { timeout: 30_000 });
                assert.equal(await page.getAttribute('#start-mission-btn', 'aria-busy'), null);
                assert.deepEqual(uncaught(errors), []);
            } finally {
                await context.close();
            }
        });
    });
}
