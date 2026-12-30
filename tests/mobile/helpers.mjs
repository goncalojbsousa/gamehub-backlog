// Shared set-up for the phone tests: a running Game9K build, phones emulated
// with Playwright, nothing fetched from the internet.
import { chromium, webkit, devices } from 'playwright';

export const BASE = process.env.MOBILE_BASE || 'http://localhost:3005';

/**
 * Engines to run. Locally only Chromium is installed; CI adds WebKit, the
 * engine of every iPhone browser (Safari, Chrome and Zalo on iOS alike).
 */
export const ENGINES = (process.env.MOBILE_ENGINES || 'chromium').split(',').map((s) => s.trim()).filter(Boolean);

/** The phones we care about most in Vietnam: a small iPhone, a big iPhone, a mid-range Android. */
export const PHONES = [
    { name: 'iPhone SE', device: devices['iPhone SE'], ios: true },
    { name: 'iPhone 13', device: devices['iPhone 13'], ios: true },
    { name: 'Galaxy A55', device: { ...devices['Pixel 7'], viewport: { width: 384, height: 832 } }, ios: false },
];

/** Pages every player reaches from the menu. A game page is added at run time. */
export const PAGES = [
    '/',
    '/play',
    '/search?term=Th%C6%B0%20gi%C3%A3n%20nh%E1%BA%B9%20nh%C3%A0ng',
    '/search?term=game%202%20ng%C6%B0%E1%BB%9Di',
    // Hỏi lại cho rõ (Doc 38): "chơi gì" shows two question cards and a skip button.
    '/search?term=ch%C6%A1i%20g%C3%AC',
    // Chip as a study guide (doc 100): a subject with a plan, and one with no game yet.
    '/search?term=h%E1%BB%8Dc%20anh%20v%C4%83n',
    '/search?term=h%E1%BB%8Dc%20l%E1%BB%8Bch%20s%E1%BB%AD',
    '/events',
    '/events/christmas-season',
    // Phòng thí nghiệm quỹ đạo: canvas, sliders, buttons.
    '/journey/system/lab',
    // Bầu trời hành tinh xa: sky canvas, year bar, challenges, kind filter.
    '/journey/sky',
    '/games',
    '/games/education',
    '/games/education/health',
    '/daily',
    // Sổ tay học tập (doc 101), empty for a new guest.
    '/me/notebook',
    // Hộ chiếu Game9K (doc 136): signed out, the way into a game; the open book is in year-passport.test.mjs.
    '/me/passport/2026',
    // Điện thoại của Chip: chat bubbles, answer buttons, mission card.
    '/chip',
    // Nhà của Chip (doc 45): garden, care buttons, growth card.
    '/chip/home',
    '/chip/garage',
    // Trạm 9KShip (doc 75): the room with nine tap spots, the next piece, the list.
    '/chip/station',
    // Họ nhà Cún; the Chip tab bar sits on all six Chip pages (doc 61).
    '/chip/family',
    // Tiệm bánh nhà Chip: cake cards, the station room, the choose-a-cake dialog.
    '/chip/bakery',
    // Thiệp Giáng sinh 3D của Chip (doc 141): the framed card app, no sideways scroll.
    '/chip/holiday-card',
    '/chip/how-far',
    // Bài Viết từ Chip (doc 94): the list and one article.
    '/news',
    '/news/molecule-lab-guide',
    '/leaderboard',
    '/friends',
    '/family',
    '/universe',
    '/studio',
    // Bộ mẫu khởi đầu (tài liệu 72): download, steps, the sample behind a button.
    '/studio/starter-kit',
    '/launchpad',
    '/support',
    '/roadmap',
    // Tự làm game: tool links and the back link were 17–20px tall (QA 19/12/2026).
    '/playground',
    '/playground/box-puzzle',
    '/about',
    '/parents',
    '/terms',
    '/privacy',
    '/security',
];

const TILE = '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="200"><rect width="320" height="200" fill="#0ea5e9"/></svg>';
const STUB = '<body style="margin:0;display:grid;place-items:center;height:100vh;background:#334;color:#fff;font:20px sans-serif">game</body>';

export async function launch(engine) {
    // MOBILE_CHANNEL=chrome: use the Chrome already on this machine instead of Playwright's own browser.
    return (engine === 'webkit' ? webkit : chromium).launch(process.env.MOBILE_CHANNEL ? { channel: process.env.MOBILE_CHANNEL } : {});
}

/**
 * A page on an emulated phone. `ios` also removes element fullscreen, as on a
 * real iPhone, unless `keepFullscreen` is set. Collects uncaught errors.
 */
export async function phonePage(browser, phone, { keepFullscreen = false, rejectFullscreen = false, serviceWorkers = 'allow' } = {}) {
    const { defaultBrowserType: _ignored, ...options } = phone.device;
    const context = await browser.newContext({ ...options, deviceScaleFactor: 1, locale: 'vi-VN', serviceWorkers });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    if (phone.ios && !keepFullscreen) {
        await page.addInitScript(() => {
            delete Element.prototype.requestFullscreen;
            delete Element.prototype.webkitRequestFullscreen;
            Object.defineProperty(Document.prototype, 'fullscreenEnabled', { get: () => false });
        });
    }
    if (rejectFullscreen) {
        await page.addInitScript(() => {
            Element.prototype.requestFullscreen = () => Promise.reject(new TypeError('not allowed'));
        });
    }
    await page.route(/^https?:\/\/(?!localhost|127\.0\.0\.1)/, (r) => {
        const type = r.request().resourceType();
        if (type === 'image') return r.fulfill({ contentType: 'image/svg+xml', body: TILE });
        if (type === 'document') return r.fulfill({ contentType: 'text/html', body: STUB });
        return r.abort();
    });
    await page.route('**/api/auth/session', (r) => r.fulfill({ contentType: 'application/json', body: 'null' })); // signed out: NextAuth reads {} as a session
    return { page, context, errors };
}

export async function open(page, path) {
    const res = await page.goto(BASE + path, { waitUntil: 'networkidle', timeout: 45_000 }).catch(() => null);
    await page.waitForTimeout(600);
    return res;
}

/** The first playable game linked from /play, so the test follows the catalogue. */
export async function firstGamePath(page) {
    await open(page, '/play');
    // Not a cover of the "Chip bay tìm Game9K" card: those are drawn at random, the test needs the same game each run.
    const href = await page.locator('a[href^="/play/"]:not([href^="/play/random"]):not([data-testid="chip-launch-cover"])').first().getAttribute('href');
    if (!href) throw new Error('no game link on /play');
    return href;
}

/**
 * Pretends a soft keyboard of `keyboard` px opened: the visual viewport
 * shrinks and (as on iPhone) the browser scrolls the page by `scroll` px.
 * The layout viewport stays the same, which is exactly what breaks fixed sheets.
 * Only fires the events: the page answers them a frame or more later, so read
 * the result with `settle`, never after a fixed wait.
 */
export async function fakeKeyboard(page, keyboard, scroll) {
    await page.evaluate(
        ([kb, sc]) => {
            const vv = window.__fakeVV;
            vv.keyboard = kb;
            vv.offsetTop = sc;
            vv.dispatchEvent(new Event('resize'));
            vv.dispatchEvent(new Event('scroll'));
        },
        [keyboard, scroll],
    );
}

/**
 * Replaces window.visualViewport with one the test can drive. Call before navigation.
 * Its size follows the layout viewport, as a real one does: read once at start-up,
 * WebKit can still report the 980px-wide page before the viewport meta applies.
 */
export async function installFakeViewport(page) {
    await page.addInitScript(() => {
        const vv = new EventTarget();
        vv.keyboard = 0;
        Object.defineProperty(vv, 'height', { get: () => window.innerHeight - vv.keyboard });
        Object.defineProperty(vv, 'width', { get: () => window.innerWidth });
        vv.offsetTop = 0;
        vv.offsetLeft = 0;
        vv.pageTop = 0;
        vv.scale = 1;
        window.__fakeVV = vv;
        Object.defineProperty(window, 'visualViewport', { get: () => vv, configurable: true });
    });
}

/**
 * Reads `probe(arg)` in the page until `done(reading)` holds or `timeout` ms
 * pass, and returns the last reading for the caller to assert on. The page
 * follows events on its own schedule (a frame, a React render, longer while a
 * heavy page is busy), so a fixed wait is either too long or flaky.
 */
export async function settle(page, probe, done, { arg, timeout = 5_000 } = {}) {
    const end = Date.now() + timeout;
    for (;;) {
        const reading = await page.evaluate(probe, arg);
        if (done(reading) || Date.now() > end) return reading;
        await page.waitForTimeout(50);
    }
}

/** Saves a screenshot of a failing page when MOBILE_SHOTS names a folder (CI uploads it). */
export async function shotOnFailure(page, name) {
    const dir = process.env.MOBILE_SHOTS;
    if (!dir) return;
    const fs = await import('node:fs');
    fs.mkdirSync(dir, { recursive: true });
    const file = `${dir}/${name.replace(/[^a-z0-9]+/gi, '-').slice(0, 80)}.png`;
    await page.screenshot({ path: file, fullPage: false }).catch(() => undefined);
}
