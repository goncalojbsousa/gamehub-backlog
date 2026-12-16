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
    '/events',
    '/games',
    '/daily',
    '/pc',
    '/friends',
    '/family',
    '/universe',
    '/studio',
    '/launchpad',
    '/roadmap',
    '/about',
    '/parents',
    '/terms',
    '/privacy',
];

const TILE = '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="200"><rect width="320" height="200" fill="#0ea5e9"/></svg>';
const STUB = '<body style="margin:0;display:grid;place-items:center;height:100vh;background:#334;color:#fff;font:20px sans-serif">game</body>';

export async function launch(engine) {
    return (engine === 'webkit' ? webkit : chromium).launch();
}

/**
 * A page on an emulated phone. `ios` also removes element fullscreen, as on a
 * real iPhone, unless `keepFullscreen` is set. Collects uncaught errors.
 */
export async function phonePage(browser, phone, { keepFullscreen = false, rejectFullscreen = false } = {}) {
    const { defaultBrowserType: _ignored, ...options } = phone.device;
    const context = await browser.newContext({ ...options, deviceScaleFactor: 1, locale: 'vi-VN' });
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
    await page.route('**/api/auth/session', (r) => r.fulfill({ json: {} }));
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
    const href = await page.locator('a[href^="/play/"]:not([href^="/play/random"])').first().getAttribute('href');
    if (!href) throw new Error('no game link on /play');
    return href;
}

/**
 * Pretends a soft keyboard of `keyboard` px opened: the visual viewport
 * shrinks and (as on iPhone) the browser scrolls the page by `scroll` px.
 * The layout viewport stays the same, which is exactly what breaks fixed sheets.
 */
export async function fakeKeyboard(page, keyboard, scroll) {
    await page.evaluate(
        ([kb, sc]) => {
            const vv = window.__fakeVV;
            vv.height = window.innerHeight - kb;
            vv.offsetTop = sc;
            vv.dispatchEvent(new Event('resize'));
            vv.dispatchEvent(new Event('scroll'));
        },
        [keyboard, scroll],
    );
    await page.waitForTimeout(150);
}

/** Replaces window.visualViewport with one the test can drive. Call before navigation. */
export async function installFakeViewport(page) {
    await page.addInitScript(() => {
        const vv = new EventTarget();
        vv.height = window.innerHeight;
        vv.width = window.innerWidth;
        vv.offsetTop = 0;
        vv.offsetLeft = 0;
        vv.pageTop = 0;
        vv.scale = 1;
        window.__fakeVV = vv;
        Object.defineProperty(window, 'visualViewport', { get: () => vv, configurable: true });
    });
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
