// Phone checks on a running build (npm run test:mobile, server on MOBILE_BASE).
// Each test names the bug it guards against, so a red run says what a player
// on a phone would see.
import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { ENGINES, PAGES, PHONES, fakeKeyboard, shotOnFailure, firstGamePath, installFakeViewport, launch, open, phonePage, settle } from './helpers.mjs';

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
                            assert.deepEqual(errors, [], 'uncaught JavaScript errors');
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
                        assert.deepEqual(errors, []);
                    } catch (error) {
                        await shotOnFailure(page, `${engine}-${phone.name}-fullscreen`);
                        throw error;
                    } finally {
                        await context.close();
                    }
                });

                test('chat with Chíp: no keyboard on open, and the whole panel stays above the keyboard', async () => {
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
                        assert.notEqual(focused, 'chat-input', 'the keyboard pops up over Chíp\'s suggestions as soon as the chat opens');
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
                        assert.ok(fit.title[0] >= fit.visible[0] - 1, `Chíp's header slid off the top: ${JSON.stringify(fit)}`);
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
                        assert.deepEqual(errors, []);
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
