// Kệ "Có bản mới cho bạn" (doc 71) on phones, 390x844, and on a laptop: under
// "Chơi tiếp", inside the screen, thumb-sized cards that open the game, no red
// dot or popup; nothing at all when there is no new version or the read fails.
import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { devices } from 'playwright';
import { ENGINES, launch, open, phonePage, settle, shotOnFailure } from './helpers.mjs';

const PHONE_390 = { name: 'iPhone 13 (390x844)', device: { ...devices['iPhone 13'], viewport: { width: 390, height: 844 } }, ios: true };
const SHELF = '[data-testid="updated-for-you"]';
/**
 * `home` opens the page twice: the second visit cuts short the guest registration (or sync) the first
 * one started, which every page makes, shelf or not. The app catches it, but WebKit reports it as an
 * error "… due to access control checks" (mobile.test.mjs filters the same way). The shelf's own
 * request, /api/player/updated, is not in the list: an error there still fails the test.
 */
const cutByNavigation = /localhost:\d+\/api\/player\/(register|sync) due to access control checks/;
const real = (errors) => errors.filter((m) => !cutByNavigation.test(m));
const at = (days) => new Date(Date.now() - days * 86_400_000).toISOString();
const GAMES = [
    { id: 'g9k-2048', title: 'Ghép số 2048', image: '/g/covers/merge-2048.png', url: '/g/merge-2048.html', category: 'puzzle', liveAt: at(0), note: 'Thêm 5 màn Tết, chơi được hai người', noteEn: '5 new Tet levels, now for two players' },
    ...Array.from({ length: 7 }, (_, i) => ({
        id: `st-aaaaaaa${i}`,
        title: `Game studio có tên khá dài số ${i + 1}`,
        image: 'https://example.com/c.png',
        url: 'https://example.com/g',
        category: 'puzzle',
        liveAt: at(i + 1),
        note: 'Sửa lỗi tải chậm trên điện thoại, thêm nhạc nền mới và ba nhân vật mới để…',
    })),
];

/** A guest this server already knows, who played one game here: the state in which the shelf can show. */
async function returningGuest(page) {
    await page.waitForFunction(
        () =>
            new Promise((resolve) => {
                const open = indexedDB.open('game9k');
                open.onsuccess = () => {
                    const db = open.result;
                    if (!db.objectStoreNames.contains('identity')) return db.close(), resolve(false);
                    const tx = db.transaction(['identity', 'recent'], 'readwrite');
                    const ids = tx.objectStore('identity');
                    const get = ids.get('guest');
                    let ok = false;
                    get.onsuccess = () => {
                        if (!get.result) return;
                        ids.put({ ...get.result, registeredAt: new Date().toISOString() });
                        tx.objectStore('recent').put({ playerId: get.result.playerId, ids: ['g9k-2048'] });
                        ok = true;
                    };
                    tx.oncomplete = () => (db.close(), resolve(ok));
                    tx.onerror = () => (db.close(), resolve(false));
                };
                open.onerror = () => resolve(false);
            }),
        null,
        { timeout: 20_000, polling: 250 },
    );
}

/** The home page of that guest, with /api/player/updated answering `reply`. */
async function home(page, reply, path = '/') {
    let asked = 0;
    await page.route('**/api/player/updated', (r) => {
        asked += 1;
        return r.fulfill(reply);
    });
    await open(page, path);
    await returningGuest(page);
    asked = 0;
    await open(page, path);
    for (let i = 0; i < 40 && !asked; i += 1) await page.waitForTimeout(250);
    assert.ok(asked > 0, 'the home page asked for the shelf');
}

for (const engine of ENGINES) {
    describe(`Có bản mới cho bạn · ${engine}`, () => {
        let browser;
        before(async () => {
            browser = await launch(engine);
        });
        after(async () => {
            await browser?.close();
        });

        test('phone: under "Chơi tiếp", eight cards, one tap opens the game', async () => {
            const { page, context, errors } = await phonePage(browser, PHONE_390);
            try {
                await home(page, { json: { games: GAMES } });
                await page.locator(SHELF).waitFor({ timeout: 10_000 });
                const look = await page.evaluate((sel) => {
                    const shelf = document.querySelector(sel);
                    const cont = document.querySelector('[aria-labelledby="rail-continue"]');
                    const small = [...shelf.querySelectorAll('a')].filter((a) => a.getBoundingClientRect().height < 44).length;
                    return {
                        title: shelf.querySelector('h2').textContent,
                        text: shelf.textContent,
                        cards: shelf.querySelectorAll('li').length,
                        small,
                        under: cont ? shelf.getBoundingClientRect().top - cont.getBoundingClientRect().bottom : null,
                        wide: document.documentElement.scrollWidth > window.innerWidth + 1,
                        dialogs: document.querySelectorAll('[role="dialog"], [role="alertdialog"]').length,
                    };
                }, SHELF);
                assert.equal(look.title, 'Có bản mới cho bạn');
                assert.match(look.text, /Bản mới.*Hôm nay.*Thêm 5 màn Tết.*Hôm qua.*2 ngày trước/s);
                assert.equal(look.cards, 8);
                assert.equal(look.small, 0, 'cards are thumb-sized');
                assert.ok(look.under !== null && look.under >= 0 && look.under < 80, `right under "Chơi tiếp" (${look.under}px)`);
                assert.equal(look.wide, false, 'no sideways scroll');
                assert.equal(look.dialogs, 0, 'no popup');
                assert.deepEqual(real(errors), []);
                await page.locator(`${SHELF} a`).first().tap();
                await page.waitForURL(/\/play\/g9k-2048/, { timeout: 20_000 });
            } catch (error) {
                await shotOnFailure(page, `updated-for-you-${engine}`);
                throw error;
            } finally {
                await context.close();
            }
        });

        test('another language reads the own game\'s English note', async () => {
            const { page, context } = await phonePage(browser, PHONE_390);
            try {
                await home(page, { json: { games: GAMES.slice(0, 1) } }, '/en');
                await page.locator(SHELF).waitFor({ timeout: 10_000 });
                const text = await settle(page, (sel) => document.querySelector(sel).textContent, (t) => t.includes('Updated for you'), { arg: SHELF });
                assert.match(text, /Updated for you.*New version.*Today.*5 new Tet levels/s);
            } finally {
                await context.close();
            }
        });

        for (const [name, reply] of [
            ['no new version', { json: { games: [] } }],
            ['a failed read', { status: 500, json: { error: 'x' } }],
        ]) {
            test(`${name}: no shelf at all`, async () => {
                const { page, context, errors } = await phonePage(browser, PHONE_390);
                try {
                    await home(page, reply);
                    await page.waitForTimeout(800);
                    assert.equal(await page.locator(SHELF).count(), 0);
                    assert.equal(await page.getByText('Có bản mới cho bạn').count(), 0);
                    assert.deepEqual(real(errors), []);
                } finally {
                    await context.close();
                }
            });
        }

        test('laptop 1440x900: all eight cards in view, inside the page', async () => {
            const { page, context } = await phonePage(browser, { device: { viewport: { width: 1440, height: 900 } }, ios: false });
            try {
                await home(page, { json: { games: GAMES } });
                await page.locator(SHELF).waitFor({ timeout: 10_000 });
                const r = await page.evaluate((sel) => ({ w: document.querySelector(sel).getBoundingClientRect().width, cut: [...document.querySelectorAll(`${sel} li`)].filter((li) => li.getBoundingClientRect().right > document.querySelector(sel).getBoundingClientRect().right).length, wide: document.documentElement.scrollWidth > window.innerWidth + 1 }), SHELF);
                assert.ok(r.w > 900, `fills the column (${r.w}px)`);
                assert.equal(r.cut, 0, 'every card is in view: a mouse cannot swipe');
                assert.equal(r.wide, false);
            } finally {
                await context.close();
            }
        });
    });
}
