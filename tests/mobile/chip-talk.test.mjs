// Hỏi Chip về game (doc 39) on phones: opened from the chat card ("Hỏi về game
// vừa chơi"), ready-made questions are thumb-sized and answered at once; only an
// adult (faked here: the facts route says canType) gets a typing box, and the
// whole sheet stays above the keyboard. The parent switch on /family hides it.
import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { ENGINES, PHONES, fakeKeyboard, installFakeViewport, launch, open, phonePage, settle, shotOnFailure } from './helpers.mjs';

const GAME = 'g9k-2048';
const MIN_TAP = 44;
const MIN_TEXT = 14;
/** WebKit reports a fetch cut short by a page change as an error; not this page's fault. */
const cutByNavigation = /localhost:\d+\/api\/(player|chip)\/\S+ due to access control checks/;
const real = (errors) => errors.filter((m) => !cutByNavigation.test(m));

/** The last game played on this device, as /play would have stored it. */
async function playedBefore(page) {
    await page.addInitScript((id) => {
        try {
            if (!localStorage.getItem('game9k.recentlyPlayed.v1')) localStorage.setItem('game9k.recentlyPlayed.v1', JSON.stringify([id]));
        } catch {}
    }, GAME);
}

async function openTalk(page) {
    await open(page, '/');
    await page.getByTestId('chat-open').click();
    await page.getByTestId('chat-panel').waitFor();
    const card = page.getByTestId('chip-talk-card');
    await card.waitFor({ timeout: 15_000 });
    await card.click();
    const panel = page.getByTestId('chip-talk-panel');
    await panel.waitFor({ timeout: 15_000 });
    await page.getByTestId('chip-talk-questions').waitFor({ timeout: 15_000 });
    return panel;
}

/** Buttons and links in the sheet, smaller than a thumb; and text under 14px. */
function measure() {
    const root = document.querySelector('[data-testid="chip-talk-panel"]');
    const small = [];
    for (const el of root.querySelectorAll('button, a, input')) {
        const r = el.getBoundingClientRect();
        if (r.width && r.height < 44) small.push(`${el.tagName} "${(el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 30)}" ${Math.round(r.height)}px`);
    }
    const tiny = [];
    for (const el of root.querySelectorAll('p, span, button, a, h2, li')) {
        if (!el.childNodes.length || ![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
        const px = parseFloat(getComputedStyle(el).fontSize);
        if (px < 14) tiny.push(`${el.tagName} "${el.textContent.trim().slice(0, 30)}" ${px}px`);
    }
    return { small, tiny, wide: document.documentElement.scrollWidth > window.innerWidth + 1 };
}

for (const engine of ENGINES) {
    describe(`${engine}: Hỏi Chip`, () => {
        let browser;
        before(async () => {
            browser = await launch(engine);
        });
        after(async () => {
            await browser?.close();
        });

        for (const phone of PHONES) {
            describe(phone.name, () => {
                test('guest: ready-made questions only, thumb-sized, answered at once, similar games to tap', async () => {
                    const { page, context, errors } = await phonePage(browser, phone);
                    try {
                        await playedBefore(page);
                        const panel = await openTalk(page);
                        assert.equal(await page.getByTestId('chip-talk-input').count(), 0, 'a guest must not get a typing box');
                        await panel.getByRole('button', { name: 'Game này chơi sao?' }).click();
                        await panel.getByText('Đây là game ghép số').waitFor();
                        await panel.getByRole('button', { name: 'Có game nào giống?' }).click();
                        await panel.locator('a[href^="/play/"]').first().waitFor();
                        await panel.getByRole('button', { name: 'Chơi bao lâu thì nghỉ?' }).click();
                        await panel.getByText('180 phút').waitFor();
                        assert.equal(await page.locator('[data-testid="chip-talk-panel"] svg[data-mood="ngu"]').count() > 0, true, 'sleepy face for a break');
                        const m = await page.evaluate(measure);
                        assert.deepEqual(m.small, [], `targets under ${MIN_TAP}px`);
                        assert.deepEqual(m.tiny, [], `text under ${MIN_TEXT}px`);
                        assert.equal(m.wide, false, 'the page scrolls sideways');
                        // Kept for the visit only.
                        const kept = await page.evaluate(() => Object.keys(sessionStorage).some((k) => k.startsWith('g9k:chip-talk')));
                        assert.ok(kept, 'conversation kept in sessionStorage');
                        await panel.getByRole('button', { name: 'Đóng' }).click();
                        await panel.waitFor({ state: 'detached' });
                        assert.deepEqual(real(errors), []);
                    } catch (error) {
                        await shotOnFailure(page, `${engine}-${phone.name}-chip-talk`);
                        throw error;
                    } finally {
                        await context.close();
                    }
                });

                test('adult: the typing box is 16px and the whole sheet stays above the keyboard', async () => {
                    const { page, context, errors } = await phonePage(browser, phone);
                    try {
                        await playedBefore(page);
                        await installFakeViewport(page);
                        // The facts route says this visitor may type, as it would for a signed-in adult.
                        await page.route(/\/api\/chip\/talk\?/, async (r) => {
                            const res = await r.fetch();
                            const body = await res.json();
                            await r.fulfill({ json: { ...body, mode: 'ai', canType: true, minor: false } });
                        });
                        const panel = await openTalk(page);
                        const input = page.getByTestId('chip-talk-input');
                        await input.waitFor();
                        const px = await input.evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
                        assert.ok(px >= 16, `typing box is ${px}px: iPhone zooms in on focus`);
                        await input.focus();
                        await fakeKeyboard(page, 300, 250);
                        const fit = await settle(
                            page,
                            () => {
                                const vv = window.visualViewport;
                                const r = (sel) => document.querySelector(sel).getBoundingClientRect();
                                return {
                                    title: Math.round(r('#chip-talk-title').top),
                                    field: Math.round(r('#chip-talk-input').bottom),
                                    visible: [vv.offsetTop, vv.offsetTop + vv.height],
                                };
                            },
                            (f) => f.title >= f.visible[0] - 1 && f.field <= f.visible[1] + 1,
                        );
                        assert.ok(fit.title >= fit.visible[0] - 1, `Chip's header slid off the top: ${JSON.stringify(fit)}`);
                        assert.ok(fit.field <= fit.visible[1] + 1, `the typing box is under the keyboard: ${JSON.stringify(fit)}`);
                        await input.fill('mẹo chơi cho điểm cao?');
                        await panel.getByRole('button', { name: 'Gửi' }).click();
                        // The real server still decides: here (a guest, no CHIP_TALK=ai) it refuses,
                        // whatever the browser was told, and Chip answers with a ready-made line.
                        await panel.getByText('Ô gõ chữ chỉ dành cho người lớn đã đăng nhập.', { exact: false }).waitFor();
                        await fakeKeyboard(page, 0, 0);
                        assert.deepEqual(real(errors), []);
                    } catch (error) {
                        await shotOnFailure(page, `${engine}-${phone.name}-chip-talk-adult`);
                        throw error;
                    } finally {
                        await context.close();
                    }
                });
            });
        }

        test('parent switch on /family turns Hỏi Chip off on this device', async () => {
            const { page, context, errors } = await phonePage(browser, PHONES[0]);
            try {
                await playedBefore(page);
                await open(page, '/family');
                const off = page.getByTestId('chip-talk-off');
                await off.waitFor({ timeout: 15_000 });
                await off.click();
                await page.getByText('Hỏi Chip đang tắt trên máy này.').waitFor();
                await page.getByRole('button', { name: 'Xem trước mọi câu hỏi và câu trả lời' }).click();
                await page.getByText('Mẹo: làm phần dễ trước', { exact: false }).waitFor();
                await open(page, '/');
                await page.getByTestId('chat-open').click();
                await page.getByTestId('chat-panel').waitFor();
                await page.waitForTimeout(1500);
                assert.equal(await page.getByTestId('chip-talk-card').count(), 0, 'Hỏi Chip still offered after the parent turned it off');
                assert.deepEqual(real(errors), []);
            } catch (error) {
                await shotOnFailure(page, `${engine}-family-chip-talk`);
                throw error;
            } finally {
                await context.close();
            }
        });
    });
}
