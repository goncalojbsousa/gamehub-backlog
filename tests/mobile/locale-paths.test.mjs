// Đường dẫn theo ngôn ngữ (docs/nghiep-vu/52-duong-dan-theo-ngon-ngu.md), against the running build:
// each language answers HTML in that language (html lang, title, an interface string),
// hreflang and canonical are right, the sitemap lists 12 versions and x-default, the old
// address without a prefix is still Vietnamese, the switcher changes the address, the
// middleware sends a visitor who chose a language there once (never a bot), and phones
// do not scroll sideways in the prefixed versions.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BASE, ENGINES, PHONES, launch, phonePage, open } from './helpers.mjs';

const CODES = ['vi', 'en', 'zh', 'es', 'hi', 'ar', 'fr', 'pt', 'ru', 'ja', 'ko', 'it'];
const prefix = (code) => (code === 'vi' ? '' : `/${code}`);

/** One string of a catalogue (src/constants/i18n/<code>.ts), read as text: this test runs without TypeScript. */
function catalogue(code, key) {
    const text = readFileSync(new URL(`../../src/constants/i18n/${code}.ts`, import.meta.url), 'utf8');
    const m = new RegExp(`"${key.replace(/\./g, '\\.')}":\\s*("(?:[^"\\\\]|\\\\.)*")`).exec(text);
    if (!m) throw new Error(`${code}: no ${key}`);
    return JSON.parse(m[1]);
}

const decode = (s) =>
    s
        .replace(/&amp;/g, '&')
        .replace(/&#x27;|&#39;/g, "'")
        .replace(/&quot;/g, '"')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>');

async function get(path, init = {}) {
    const res = await fetch(BASE + path, { redirect: 'manual', ...init });
    return { status: res.status, location: res.headers.get('location'), setCookie: res.headers.get('set-cookie') ?? '', body: await res.text() };
}

function head(html) {
    const lang = /<html[^>]*\slang="([^"]+)"/.exec(html)?.[1];
    const dir = /<html[^>]*\sdir="([^"]+)"/.exec(html)?.[1];
    const title = decode(/<title>([^<]*)<\/title>/.exec(html)?.[1] ?? '');
    const canonical = /<link rel="canonical" href="([^"]+)"/.exec(html)?.[1];
    const alternates = Object.fromEntries([...html.matchAll(/<link rel="alternate" hrefLang="([^"]+)" href="([^"]+)"/g)].map((m) => [m[1], m[2]]));
    return { lang, dir, title, canonical, alternates };
}

test('mỗi ngôn ngữ trả HTML đúng ngôn ngữ: lang, dir, tiêu đề, chữ giao diện, canonical, hreflang', async () => {
    for (const code of CODES) {
        const path = `${prefix(code)}/events`;
        const res = await get(path);
        assert.equal(res.status, 200, path);
        const h = head(res.body);
        assert.equal(h.lang, code, `${path} <html lang>`);
        assert.equal(h.dir, code === 'ar' ? 'rtl' : 'ltr', `${path} <html dir>`);
        assert.equal(h.title, `${catalogue(code, 'seo.events.title')} | Game9K`, `${path} <title>`);
        // An interface string rendered on the server by a client component (the footer), in the page's language.
        assert.ok(decode(res.body).includes(catalogue(code, 'footer.about')), `${path}: "${catalogue(code, 'footer.about')}" in the HTML`);
        assert.match(h.canonical ?? '', new RegExp(`${prefix(code)}/events$`), `${path} canonical`);
        assert.equal(Object.keys(h.alternates).length, 13, `${path}: 12 languages and x-default`);
        for (const other of CODES) assert.match(h.alternates[other] ?? '', new RegExp(`[^/]${prefix(other)}/events$`), `${path} hreflang ${other}`);
        assert.match(h.alternates['x-default'], /[^/]\/events$/, `${path} x-default is the Vietnamese root`);
    }
});

test('trang chủ và trang game cũng có đủ hreflang, canonical tự trỏ', async () => {
    const home = head((await get('/ja')).body);
    assert.equal(home.lang, 'ja');
    assert.match(home.canonical ?? '', /\/ja$/);
    assert.equal(Object.keys(home.alternates).length, 13);
    const game = await get('/en/play/g9k-snake');
    assert.equal(game.status, 200);
    const g = head(game.body);
    assert.equal(g.lang, 'en');
    assert.match(g.canonical ?? '', /\/en\/play\/g9k-snake$/);
    assert.match(g.alternates['x-default'] ?? '', /[^/]\/play\/g9k-snake$/);
});

test('đường cũ không tiền tố vẫn là tiếng Việt; /vi/... chuyển 308 về đường gốc', async () => {
    for (const path of ['/', '/events', '/play', '/games?category=puzzle', '/play/g9k-snake']) {
        const res = await get(path);
        assert.equal(res.status, 200, path);
        assert.equal(head(res.body).lang, 'vi', path);
    }
    const vi = await get('/vi/events?x=1');
    assert.equal(vi.status, 308);
    assert.match(vi.location ?? '', /\/events\?x=1$/);
    // The /games rewrite and the own-game slug still work under a prefix.
    assert.equal((await get('/en/games?category=puzzle')).status, 200);
    // Unknown pages and games are a real 404 in every language.
    assert.equal((await get('/en/play/no-such-game-zzz')).status, 404);
    assert.equal((await get('/fr/no-such-page')).status, 404);
    // API and own games never have a prefix.
    assert.equal((await get('/api/arcade')).status < 500, true);
    assert.equal((await get('/g/snake.html')).status, 200);
});

test('sitemap có đủ 12 bản và x-default', async () => {
    const xml = (await get('/sitemaps/pages.xml')).body;
    assert.match(xml, /xmlns:xhtml="http:\/\/www\.w3\.org\/1999\/xhtml"/);
    for (const code of CODES) assert.match(xml, new RegExp(`<loc>[^<]+${prefix(code)}/events</loc>`), code);
    const url = /<url><loc>[^<]+\/en\/events<\/loc>(.*?)<\/url>/s.exec(xml)?.[1] ?? '';
    assert.equal((url.match(/<xhtml:link /g) ?? []).length, 13);
    assert.match(url, /hreflang="x-default" href="[^"]+[^/]\/events"/);
    const robots = (await get('/robots.txt')).body;
    assert.match(robots, /Disallow: \/en\/admin/);
});

test('người đã tự chọn ngôn ngữ được chuyển một lần; bot và người chưa chọn thì không', async () => {
    const page = { 'sec-fetch-dest': 'document', 'user-agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile Safari/604.1' };
    const chose = await get('/events', { headers: { ...page, cookie: 'language=en' } });
    assert.equal(chose.status, 307);
    assert.match(chose.location ?? '', /\/en\/events$/);
    assert.match(chose.setCookie, /language_redirected=1/);
    assert.equal((await get('/events', { headers: { ...page, cookie: 'language=en; language_redirected=1' } })).status, 200, 'only once a session');
    assert.equal((await get('/events', { headers: { ...page, cookie: 'language=en', 'user-agent': 'Mozilla/5.0 (compatible; Googlebot/2.1)' } })).status, 200, 'never a bot');
    assert.equal((await get('/events', { headers: page })).status, 200, 'no choice: no redirect');
});

test('đổi ngôn ngữ thì đổi đường dẫn', async () => {
    // The engine of this run (CI runs Chromium and WebKit in separate jobs, each with only its own browser).
    for (const engine of ENGINES) {
        const browser = await launch(engine);
        try {
            const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, locale: 'vi-VN' });
            const page = await context.newPage();
            await page.route(/^https?:\/\/(?!localhost|127\.0\.0\.1)/, (r) => r.abort());
            await page.goto(`${BASE}/events`, { waitUntil: 'domcontentloaded' });
            await page
                .getByRole('button', { name: catalogue('vi', 'nav.languageChange') })
                .first()
                .click();
            await Promise.all([page.waitForURL(/\/en\/events$/), page.getByRole('option', { name: /English/ }).click()]);
            assert.equal(await page.evaluate(() => document.documentElement.lang), 'en');
            assert.equal(await page.title(), `${catalogue('en', 'seo.events.title')} | Game9K`);
            // Links inside the English page stay English.
            const href = await page.locator('footer a[href^="/"]').first().getAttribute('href');
            assert.match(href ?? '', /^\/en(\/|$)/);
            // Back to Vietnamese: the address loses its prefix.
            await page
                .getByRole('button', { name: catalogue('en', 'nav.languageChange') })
                .first()
                .click();
            await Promise.all([page.waitForURL(/\/events$/), page.getByRole('option', { name: /Tiếng Việt/ }).click()]);
            assert.equal(new URL(page.url()).pathname, '/events');
            await context.close();
        } finally {
            await browser.close();
        }
    }
});

test('điện thoại: bản có tiền tố không cuộn ngang, không lỗi hydrate', async () => {
    for (const engine of ENGINES) {
        const browser = await launch(engine);
        try {
            for (const phone of PHONES) {
                const { page, context, errors } = await phonePage(browser, phone);
                for (const path of ['/en', '/ar/events', '/ja/play', '/ru/chip', '/hi/studio']) {
                    const res = await open(page, path);
                    assert.equal(res?.status(), 200, `${phone.name} ${path}`);
                    const wide = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
                    assert.ok(wide <= 1, `${engine} ${phone.name} ${path}: ${wide}px wider than the screen`);
                }
                assert.deepEqual(
                    errors.filter((e) => /hydrat|did not match/i.test(e)),
                    [],
                    `${engine} ${phone.name}`,
                );
                await context.close();
            }
        } finally {
            await browser.close();
        }
    }
});
