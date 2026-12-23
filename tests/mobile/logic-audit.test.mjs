// Soát logic 23/12/2026 (docs/bao-cao/test-logic-2026-12-23.md), in a real browser:
//  - a round restarted inside the game while the light result card is still up counts, with its time;
//  - under-18 limits start again at 00:00 Vietnam time on a page left open;
//  - "Chơi ngẫu nhiên" stays in the page's language.
import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { devices } from 'playwright';
import { BASE, ENGINES, launch, open, phonePage } from './helpers.mjs';

const PHONE = { name: 'iPhone 13', device: devices['iPhone 13'], ios: true };
const GAME = 'g9k-2048';

async function gameFrame(page) {
    for (let i = 0; i < 80; i += 1) {
        const f = page.frames().find((x) => x.url().includes('/g/merge-2048'));
        if (f) return f;
        await page.waitForTimeout(250);
    }
    throw new Error('game frame not found');
}
const say = (frame, message) => frame.evaluate((m) => window.parent.postMessage(m, '*'), message);

/** Rounds of the game as this device holds them. */
const rounds = (page) =>
    page.evaluate(
        (game) =>
            new Promise((resolve, reject) => {
                const o = indexedDB.open('game9k');
                o.onerror = () => reject(o.error);
                o.onsuccess = () => {
                    const all = o.result.transaction('gameStats').objectStore('gameStats').getAll();
                    all.onsuccess = () => {
                        const row = all.result.find((r) => r.gameSlug === game);
                        o.result.close();
                        resolve(row ? { rounds: row.rounds, best: row.bestScore } : { rounds: 0, best: null });
                    };
                };
            }),
        GAME,
    );

/** Today's play time of the guest on this device (day in Vietnam, by the page's clock). */
const playedToday = (page, playMs) =>
    page.evaluate(
        ([game, ms]) =>
            new Promise((resolve, reject) => {
                const o = indexedDB.open('game9k');
                o.onerror = () => reject(o.error);
                o.onsuccess = () => {
                    const tx = o.result.transaction(['identity', 'days'], 'readwrite');
                    const get = tx.objectStore('identity').get('guest');
                    get.onsuccess = () => {
                        const day = new Date(Date.now() + 7 * 3_600_000).toISOString().slice(0, 10);
                        tx.objectStore('days').put({ playerId: get.result.playerId, day, rounds: 1, playMs: ms, gameMs: { [game]: ms } });
                    };
                    tx.oncomplete = () => { o.result.close(); resolve(true); };
                    tx.onerror = () => reject(tx.error);
                };
            }),
        [GAME, playMs],
    );

for (const engine of ENGINES) {
    describe(`logic audit · ${engine}`, () => {
        let browser;
        before(async () => { browser = await launch(engine); });
        after(async () => { await browser?.close(); });

        test('playing on with the light result card still up counts the next round', async () => {
            const { page, context } = await phonePage(browser, PHONE);
            try {
                await open(page, `/play/${GAME}`);
                const frame = await gameFrame(page);
                await frame.waitForLoadState('load').catch(() => undefined);
                const card = page.locator('#result-card-title');
                for (let i = 0; i < 20 && !(await card.count()); i += 1) {
                    await say(frame, { type: 'g9k:round_end', score: 64 });
                    await page.waitForTimeout(500);
                }
                await card.waitFor();
                const first = await rounds(page);
                // Not a second result by itself: the card is up and no round has started.
                await say(frame, { type: 'g9k:round_end', score: 70 });
                await page.waitForTimeout(500);
                assert.deepEqual(await rounds(page), first);
                // The player taps "Chơi lại" inside the game instead of on the card.
                await say(frame, { type: 'g9k:round_start' });
                await say(frame, { type: 'g9k:round_end', score: 128 });
                await page.waitForTimeout(1000);
                assert.deepEqual(await rounds(page), { rounds: first.rounds + 1, best: 128 });
            } finally {
                await context.close();
            }
        });

        test('an under-18 stop is lifted at 00:00 Vietnam time without a reload', async () => {
            const { page, context } = await phonePage(browser, PHONE);
            try {
                await page.addInitScript(() => localStorage.setItem('game9k.guestAge.v1', JSON.stringify({ band: '16-17', asks: 1, lastAskedAt: null })));
                await page.clock.install({ time: new Date('2026-12-23T23:50:00+07:00') });
                await open(page, '/about');
                await page.clock.runFor(5_000);
                await page.waitForFunction(() => new Promise((r) => { const o = indexedDB.open('game9k'); o.onsuccess = () => { const db = o.result; if (!db.objectStoreNames.contains('identity')) { db.close(); return r(false); } const g = db.transaction('identity').objectStore('identity').get('guest'); g.onsuccess = () => { db.close(); r(Boolean(g.result)); }; }; }), null, { polling: 250, timeout: 20_000 });
                await playedToday(page, 60 * 60_000);
                await open(page, `/play/${GAME}`);
                await page.clock.runFor(12_000);
                await page.waitForTimeout(1000);
                const gone = () => page.frames().every((f) => !f.url().includes('/g/merge-2048'));
                assert.ok(gone(), 'stopped: 60 minutes of this game today');
                await page.clock.runFor(11 * 60_000); // 00:01
                await gameFrame(page);
            } finally {
                await context.close();
            }
        });

        test('a random game keeps the language', async () => {
            const { page, context } = await phonePage(browser, PHONE);
            try {
                for (const [from, to] of [['/en/play/random', /^\/en\/play\/./], ['/ja/random', /^\/ja\/play\/./], ['/play/random', /^\/play\/./], ['/random', /^\/play\/./]]) {
                    const r = await context.request.get(BASE + from, { maxRedirects: 0 });
                    assert.equal(r.status(), 307, from);
                    assert.match(new URL(r.headers().location, BASE).pathname, to, from);
                }
                await open(page, '/en/play');
                assert.ok(await page.locator('a[href^="/en/play/random"]').count());
                assert.equal(await page.locator('a[href^="/play/random"], a[href^="/random"]').count(), 0);
            } finally {
                await context.close();
            }
        });
    });
}
