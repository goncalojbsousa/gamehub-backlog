// Hỏi tuổi khách (doc 49) on phones, 390x844 first:
//  - after 10 minutes of play, the result card asks "Bạn bao nhiêu tuổi?":
//    six thumb-sized buttons of one size, text ≥ 14px, no sideways scroll;
//  - the answer stays in localStorage: no request (URL or body) carries it,
//    while the round itself still syncs as usual;
//  - the menu entry "Tuổi của bạn" opens the same question as a sheet.
import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { devices } from 'playwright';
import { BASE, ENGINES, PHONES, launch, open, phonePage, shotOnFailure } from './helpers.mjs';

const GAME = 'g9k-2048';
const MIN_TAP = 44;
const MIN_TEXT = 14;
const KEY = 'game9k.guestAge.v1';
/** 390x844: the size the feature was approved at. */
const PHONE_390 = { name: 'iPhone 13 (390x844)', device: devices['iPhone 13'], ios: true };
/** WebKit reports a fetch cut short by a page change as an error; not this page's fault. */
const cutByNavigation = /localhost:\d+\/api\/\S+ due to access control checks/;
const real = (errors) => errors.filter((m) => !cutByNavigation.test(m));
/** What would give the band away in a request. */
const LEAK = /under13|guestAge|D%C6%B0%E1%BB%9Bi%2013|Dưới 13/i;

/** Buttons under a thumb, text under 14px, sideways scroll, inside `selector`. */
function measure(selector) {
    const root = document.querySelector(selector);
    const small = [];
    const sizes = [];
    for (const el of root.querySelectorAll('button, a')) {
        const r = el.getBoundingClientRect();
        if (!r.width) continue;
        if (r.height < 44) small.push(`${el.tagName} "${el.textContent.trim().slice(0, 30)}" ${Math.round(r.height)}px`);
        if (el.dataset.band) sizes.push({ band: el.dataset.band, w: Math.round(r.width), h: Math.round(r.height) });
    }
    const tiny = [];
    for (const el of root.querySelectorAll('p, span, button, a, h2')) {
        if (![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
        const px = parseFloat(getComputedStyle(el).fontSize);
        if (px < 14) tiny.push(`${el.tagName} "${el.textContent.trim().slice(0, 30)}" ${px}px`);
    }
    const box = root.getBoundingClientRect();
    return { small, tiny, sizes, wide: document.documentElement.scrollWidth > window.innerWidth + 1, inside: box.left >= -1 && box.right <= window.innerWidth + 1 };
}

function sameSize(sizes) {
    assert.equal(sizes.length, 6, `six buttons: ${JSON.stringify(sizes)}`);
    const w = new Set(sizes.map((s) => s.w));
    const h = new Set(sizes.map((s) => s.h));
    assert.ok(Math.max(...w) - Math.min(...w) <= 1 && Math.max(...h) - Math.min(...h) <= 1, `one size for all, "Không muốn nói" and "Đóng" included: ${JSON.stringify(sizes)}`);
    assert.deepEqual(
        sizes.map((s) => s.band),
        ['under13', '13-15', '16-17', '18+', 'skip', 'close'],
    );
}

/** Every request the page makes, with its body. */
function recordRequests(page) {
    const seen = [];
    page.on('request', (r) => seen.push({ url: r.url(), body: r.postData() ?? '' }));
    return seen;
}

/** 11 minutes of earlier play on this device, as IndexedDB would hold it. */
async function playedTenMinutes(page) {
    await page.waitForFunction(
        () =>
            new Promise((resolve) => {
                const open = indexedDB.open('game9k');
                open.onsuccess = () => {
                    const db = open.result;
                    if (!db.objectStoreNames.contains('identity')) return resolve(false);
                    const get = db.transaction('identity').objectStore('identity').get('guest');
                    get.onsuccess = () => resolve(Boolean(get.result?.playerId));
                    get.onerror = () => resolve(false);
                };
                open.onerror = () => resolve(false);
            }),
        null,
        { timeout: 20_000, polling: 250 },
    );
    await page.evaluate(
        () =>
            new Promise((resolve, reject) => {
                const open = indexedDB.open('game9k');
                open.onsuccess = () => {
                    const db = open.result;
                    const tx = db.transaction(['identity', 'gameStats'], 'readwrite');
                    const get = tx.objectStore('identity').get('guest');
                    get.onsuccess = () => {
                        const at = new Date(Date.now() - 86_400_000).toISOString();
                        tx.objectStore('gameStats').put({
                            playerId: get.result.playerId,
                            gameSlug: 'g9k-lat-the',
                            rounds: 4,
                            playMs: 11 * 60_000,
                            bestScore: null,
                            bestScoreAt: null,
                            firstPlayedAt: at,
                            lastPlayedAt: at,
                        });
                    };
                    tx.oncomplete = () => resolve(true);
                    tx.onerror = () => reject(tx.error);
                };
                open.onerror = () => reject(open.error);
            }),
    );
}

/** The game says "round over", as g9k.js does. */
async function endRound(page) {
    const frame = await (async () => {
        for (let i = 0; i < 80; i += 1) {
            const f = page.frames().find((x) => x.url().includes('/g/merge-2048'));
            if (f) return f;
            await page.waitForTimeout(250);
        }
        throw new Error('game frame not found');
    })();
    await frame.waitForLoadState('load').catch(() => undefined);
    // The player context needs a moment to be ready to record.
    for (let i = 0; i < 20; i += 1) {
        await frame.evaluate(() => window.parent.postMessage({ type: 'g9k:round_end', score: 64 }, '*'));
        if (await page.locator('#result-card-title').count()) return;
        await page.waitForTimeout(500);
    }
    await page.locator('#result-card-title').waitFor({ timeout: 5_000 });
}

async function openMenuSheet(page) {
    await page.locator('button[aria-controls="navbar-menu"]').first().click();
    const entry = page.getByTestId('menu-guest-age');
    await entry.waitFor({ timeout: 15_000 });
    await entry.click();
    const sheet = page.getByTestId('guest-age-sheet');
    await sheet.waitFor({ timeout: 15_000 });
    return sheet;
}

for (const engine of ENGINES) {
    describe(`${engine}: Hỏi tuổi khách`, () => {
        let browser;
        before(async () => {
            browser = await launch(engine);
        });
        after(async () => {
            await browser?.close();
        });

        test('390x844: after 10 minutes the result card asks; the answer never leaves the phone', async () => {
            const { page, context, errors } = await phonePage(browser, PHONE_390);
            const requests = recordRequests(page);
            try {
                await open(page, `/play/${GAME}`);
                await playedTenMinutes(page);
                await endRound(page);
                const ask = page.getByTestId('guest-age-ask');
                await ask.waitFor({ timeout: 10_000 });
                await ask.scrollIntoViewIfNeeded();
                await page.getByText('Bạn bao nhiêu tuổi?').waitFor();
                await page.getByText('Chỉ lưu trên máy này, không gửi đi đâu.').waitFor();
                const m = await page.evaluate(measure, '[data-testid="guest-age-ask"]');
                assert.deepEqual(m.small, [], `targets under ${MIN_TAP}px`);
                assert.deepEqual(m.tiny, [], `text under ${MIN_TEXT}px`);
                assert.equal(m.wide, false, 'the page scrolls sideways');
                assert.equal(m.inside, true, 'the question fits the screen width');
                sameSize(m.sizes);
                // The save prompt waits: one question per card.
                assert.equal(await page.getByText('Đăng nhập để giữ').count(), 0);

                await ask.locator('[data-band="under13"]').click();
                await page.getByTestId('guest-age-saved').waitFor();
                await page.getByText('Bạn chơi tối đa 60 phút mỗi game, 180 phút mỗi ngày.').waitFor();
                const stored = await page.evaluate((k) => JSON.parse(localStorage.getItem(k) || 'null'), KEY);
                assert.equal(stored?.band, 'under13');
                assert.equal(stored?.asks, 1);

                // Let the outbox sync and the page do what it does after a round, then go elsewhere.
                await page.waitForTimeout(3_000);
                await page.getByTestId('guest-age-saved').getByRole('button', { name: 'Đóng' }).click();
                await open(page, '/');
                await page.waitForTimeout(1_500);
                const leaks = requests.filter((r) => LEAK.test(r.url) || LEAK.test(r.body)).map((r) => r.url);
                assert.deepEqual(leaks, [], 'a request carries the age band');
                assert.ok(requests.some((r) => r.url.startsWith(BASE)), 'the page did make its usual requests');
                assert.deepEqual(real(errors), []);
            } catch (error) {
                await shotOnFailure(page, `${engine}-guest-age-card`);
                throw error;
            } finally {
                await context.close();
            }
        });

        test('390x844: "Đóng" counts as asked, and the same day asks no more', async () => {
            const { page, context, errors } = await phonePage(browser, PHONE_390);
            try {
                await open(page, `/play/${GAME}`);
                await playedTenMinutes(page);
                await endRound(page);
                const ask = page.getByTestId('guest-age-ask');
                await ask.waitFor({ timeout: 10_000 });
                await ask.locator('[data-band="close"]').click();
                await ask.waitFor({ state: 'detached' });
                const stored = await page.evaluate((k) => JSON.parse(localStorage.getItem(k) || 'null'), KEY);
                assert.equal(stored?.band, null);
                assert.equal(stored?.asks, 1);
                await page.locator('#result-card-title').press('Escape');
                await page.locator('#result-card-title').waitFor({ state: 'detached' });
                await endRound(page);
                await page.waitForTimeout(800);
                assert.equal(await page.getByTestId('guest-age-ask').count(), 0, 'asked again the same day');
                assert.deepEqual(real(errors), []);
            } catch (error) {
                await shotOnFailure(page, `${engine}-guest-age-close`);
                throw error;
            } finally {
                await context.close();
            }
        });

        for (const phone of [PHONE_390, ...PHONES.filter((p) => p.name !== 'iPhone 13')]) {
            test(`${phone.name}: "Tuổi của bạn" in the menu opens the question as a sheet`, async () => {
                const { page, context, errors } = await phonePage(browser, phone);
                const requests = recordRequests(page);
                try {
                    await open(page, '/');
                    const sheet = await openMenuSheet(page);
                    const m = await page.evaluate(measure, '[data-testid="guest-age-sheet"] [role="dialog"]');
                    assert.deepEqual(m.small, [], `targets under ${MIN_TAP}px`);
                    assert.deepEqual(m.tiny, [], `text under ${MIN_TEXT}px`);
                    assert.equal(m.wide, false, 'the page scrolls sideways');
                    assert.equal(m.inside, true, 'the sheet fits the screen width');
                    sameSize(m.sizes);
                    const box = await sheet.locator('[role="dialog"]').boundingBox();
                    const vh = page.viewportSize().height;
                    assert.ok(box && box.y >= 0 && box.y + box.height <= vh + 1, `the sheet is cut off: ${JSON.stringify(box)} in ${vh}px`);

                    await sheet.locator('[data-band="16-17"]').click();
                    await page.getByTestId('guest-age-saved').waitFor();
                    await sheet.getByRole('button', { name: 'Đóng' }).click();
                    await sheet.waitFor({ state: 'detached' });
                    // Reopened: the answer is marked, and "Không muốn nói" forgets it.
                    const again = await openMenuSheet(page);
                    assert.equal(await again.locator('[data-band="16-17"]').getAttribute('aria-pressed'), 'true');
                    await again.locator('[data-band="skip"]').click();
                    await page.getByText('Đã xoá. Máy này không còn lưu tuổi của bạn.').waitFor();
                    const stored = await page.evaluate((k) => JSON.parse(localStorage.getItem(k) || 'null'), KEY);
                    assert.equal(stored?.band, null);
                    assert.equal(stored?.asks, 0, 'the menu does not count as an ask');
                    assert.deepEqual(
                        requests.filter((r) => /16-17|guestAge/.test(r.url + r.body)).map((r) => r.url),
                        [],
                        'a request carries the age band',
                    );
                    assert.deepEqual(real(errors), []);
                } catch (error) {
                    await shotOnFailure(page, `${engine}-${phone.name}-guest-age-menu`);
                    throw error;
                } finally {
                    await context.close();
                }
            });
        }
    });
}
