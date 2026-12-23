/**
 * Open a Game9K page in Playwright as a registered guest with a made-up journey, offline: every
 * request off localhost is aborted; /api/player/me and /api/journey are answered here. Used by
 * garage-shots.cjs and journey-card-shots.cjs.
 */
const progress = (playerId) => ({
    playerId,
    status: 'GUEST',
    totalXp: 2600,
    level: 4,
    currentStreak: 4,
    longestStreak: 8,
    lastActiveDay: '2026-12-19',
    today: { day: '2026-12-19', rounds: 3, playMs: 600000, challengeDone: false },
    stats: { gamesPlayed: 12, personalBests: 6, qualifiedReferrals: 0 },
});
const journey = (done, percent) => ({
    ship: { kind: 'solo', groupId: null, name: null, family: false, members: 1 },
    xp: 2600,
    done,
    current: done + 1,
    have: percent * 10,
    target: 1000,
    percent,
    waiting: false,
    expected: null,
    stamps: [],
    moments: [],
});

/** Open the page as a registered guest whose journey is at `done` stages, `percent` into the next; `over` replaces fields of the two answers. */
async function open(browser, base, route, [w, h], dark, done, percent, over = {}) {
    // serviceWorkers: 'block', as in tests/mobile/moments.test.mjs: once public/sw.js claims the page, WebKit
    // no longer hands its requests to page.route, and the answers below never reach the page after a reload.
    const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2, colorScheme: dark ? 'dark' : 'light', serviceWorkers: 'block' });
    const errors = [];
    // WebKit reports a fetch cut short by the reload below as "… due to access control checks"; the app
    // catches it, and the phone tests filter it the same way (tests/mobile/mobile.test.mjs).
    // Next's own page prefetches (?_rsc=) are cut the same way (WebKit on CI, 23/12/2026).
    const cutByNavigation = /localhost:\d+\/(api\/((player|chip)\/\S+|daily|journey)|\S*\?_rsc=\S+) due to access control checks/;
    page.on('pageerror', (e) => {
        if (!cutByNavigation.test(e.message)) errors.push(e.message);
    });
    await page.route(/^https?:\/\/(?!localhost|127\.0\.0\.1)/, (r) => r.abort());
    await page.route('**/api/auth/session', (r) => r.fulfill({ contentType: 'application/json', body: 'null' })); // signed out: NextAuth reads {} as a session
    await page.route('**/api/player/me', (r) => r.fulfill({ json: { ...progress('shot'), ...over.progress } }));
    await page.route('**/api/journey', (r) => r.fulfill({ json: { ...journey(done, percent), ...over.journey } }));
    if (over.firsts) await page.route('**/api/chip/firsts*', (r) => r.fulfill({ json: { firsts: over.firsts, news: over.news ?? [] } }));
    if (over.daily) await page.route('**/api/daily', (r) => r.fulfill({ json: over.daily }));
    await page.addInitScript((d) => localStorage.setItem('darkMode', String(d)), dark);
    await page.goto(`${base}${route}`, { waitUntil: 'networkidle' }).catch(() => {});
    // Mark this device's guest as registered, so the page asks the (mocked) journey, then reload.
    await page.evaluate(
        () =>
            new Promise((done) => {
                const open = indexedDB.open('game9k');
                open.onsuccess = () => {
                    const db = open.result;
                    const tx = db.transaction('identity', 'readwrite');
                    const store = tx.objectStore('identity');
                    const get = store.get('guest');
                    get.onsuccess = () => {
                        if (get.result) store.put({ ...get.result, registeredAt: '2026-12-01T00:00:00.000Z' });
                    };
                    tx.oncomplete = () => done();
                    tx.onerror = () => done();
                };
                open.onerror = () => done();
            })
    );
    await page.reload({ waitUntil: 'networkidle' }).catch(() => {});
    await page.waitForTimeout(1200);
    return { page, errors };
}

module.exports = { open, progress, journey };
