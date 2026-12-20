/**
 * Đường dẫn theo ngôn ngữ (docs/nghiep-vu/52-duong-dan-theo-ngon-ngu.md): tiếng Việt ở gốc,
 * 11 ngôn ngữ có tiền tố, hreflang đủ 12 bản và x-default, canonical trỏ về chính bản đó.
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { dirOf, localeCodes } from '@/src/constants/locales';
import { locales } from '@/src/constants/locale-labels';
import { isLocalizablePath, localePath, splitLocalePath } from '@/src/lib/i18n/locale-path';
import { PREFIXED_LOCALES } from '@/src/lib/i18n/locale-codes';
import { languageLinks, languagePaths, localeAlternates } from '@/src/lib/seo/alternates';
import { localizedEntries, urlsetXml } from '@/src/lib/seo/sitemap';
import { absoluteUrl } from '@/src/lib/site';
import { localeAction } from '@/src/lib/i18n/locale-route';
import { isBotAgent } from '@/src/lib/i18n/browser-locale';
import { ROBOTS_DISALLOW_ALL } from '@/src/lib/seo/robots';
import { isPrivatePath } from '@/src/lib/seo/sitemap';
import { seoMetadata } from '@/src/lib/seo/meta';
import { SEO_PAGES, type SeoPage } from '@/src/lib/seo/pages';
import { translations } from '@/src/constants/translations';

test('tiếng Việt không có tiền tố, 11 ngôn ngữ còn lại có', () => {
    assert.equal(PREFIXED_LOCALES.length, 11);
    assert.ok(!PREFIXED_LOCALES.includes('vi'));
    assert.equal(localePath('/games', 'vi'), '/games');
    assert.equal(localePath('/games', 'en'), '/en/games');
    assert.equal(localePath('/', 'vi'), '/');
    assert.equal(localePath('/', 'ja'), '/ja');
    assert.equal(localePath('/play/g9k-snake', 'ar'), '/ar/play/g9k-snake');
});

test('đổi ngôn ngữ trên địa chỉ đang mở, giữ query và anchor', () => {
    assert.equal(localePath('/en/games?category=puzzle&page=2', 'ja'), '/ja/games?category=puzzle&page=2');
    assert.equal(localePath('/en/games?category=puzzle', 'vi'), '/games?category=puzzle');
    assert.equal(localePath('/ko', 'vi'), '/');
    assert.equal(localePath('/ko?x=1', 'vi'), '/?x=1');
    assert.equal(localePath('/?x=1', 'fr'), '/fr?x=1');
    assert.equal(localePath('/gamification#badges', 'it'), '/it/gamification#badges');
    assert.equal(localePath('/vi/events', 'vi'), '/events');
    assert.equal(localePath('/vi/events', 'es'), '/es/events');
});

test('API, /g/, file tĩnh, sitemap, robots không bao giờ có tiền tố', () => {
    for (const path of [
        '/api/me',
        '/api',
        '/g/snake.html',
        '/g/covers/gomoku-320.webp',
        '/sitemap.xml',
        '/sitemaps/games.xml',
        '/robots.txt',
        '/manifest.webmanifest',
        '/favicon.ico',
        '/og-default.jpg',
        '/planets/earth-600.webp',
        'https://example.com/x',
        '//evil.example/x',
    ]) {
        assert.equal(isLocalizablePath(path), false, path);
        assert.equal(localePath(path, 'en'), path, path);
    }
    // Một trang có chữ "g" hay "api" ở giữa tên vẫn là trang.
    for (const path of ['/games', '/gamification', '/apis-are-not-a-page-but-ok', '/play/x']) {
        assert.equal(isLocalizablePath(path), true, path);
    }
});

test('tách tiền tố: chỉ đúng mã ngôn ngữ, cả đoạn', () => {
    assert.deepEqual(splitLocalePath('/en/games'), { locale: 'en', path: '/games', prefixed: true });
    assert.deepEqual(splitLocalePath('/en'), { locale: 'en', path: '/', prefixed: true });
    assert.deepEqual(splitLocalePath('/vi/games'), { locale: 'vi', path: '/games', prefixed: true });
    assert.deepEqual(splitLocalePath('/games'), { locale: 'vi', path: '/games', prefixed: false });
    // "/es" là ngôn ngữ, "/events" và "/english" thì không.
    assert.equal(splitLocalePath('/events').prefixed, false);
    assert.equal(splitLocalePath('/english').prefixed, false);
    assert.equal(splitLocalePath('/de/games').prefixed, false); // tiếng Đức không nằm trong 12 ngôn ngữ
});

test('mọi đoạn route hiện có không trùng một mã ngôn ngữ', async () => {
    const { readdirSync } = await import('node:fs');
    const top = readdirSync('src/app', { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
    for (const name of top) assert.ok(!localeCodes.includes(name as never), `src/app/${name} trùng mã ngôn ngữ`);
});

test('hreflang: 12 bản và x-default trỏ về tiếng Việt ở gốc', () => {
    const paths = languagePaths('/games');
    assert.equal(Object.keys(paths).length, 13);
    assert.equal(paths.vi, '/games');
    assert.equal(paths.en, '/en/games');
    assert.equal(paths.zh, '/zh/games');
    assert.equal(paths['x-default'], '/games');
    for (const code of localeCodes) assert.ok(paths[code], code);
    assert.deepEqual(languagePaths('/en/games'), paths, 'đưa vào bản có tiền tố cũng ra cùng một bộ');
    assert.equal(languagePaths('/')['ja'], '/ja');
});

test('canonical: mỗi bản trỏ về chính nó, giữ query mang nghĩa, bỏ anchor', () => {
    assert.equal(localeAlternates('/games', 'vi').canonical, '/games');
    assert.equal(localeAlternates('/games', 'en').canonical, '/en/games');
    assert.equal(localeAlternates('/games?category=puzzle', 'ko').canonical, '/ko/games?category=puzzle');
    assert.equal(localeAlternates('/gamification#badges', 'fr').canonical, '/fr/gamification');
    for (const code of localeCodes) {
        const alt = localeAlternates('/play/g9k-snake', code);
        assert.equal(alt.canonical, (alt.languages as Record<string, string>)[code]);
    }
});

test('sitemap: mỗi trang thành 12 <url>, mỗi <url> liệt kê đủ 12 bản và x-default', () => {
    const entries = localizedEntries([{ loc: absoluteUrl('/games?category=puzzle'), images: ['https://img.example.com/a.png'] }], languageLinks);
    assert.equal(entries.length, 12);
    const locs = entries.map((e) => e.loc);
    assert.ok(locs.includes(absoluteUrl('/games?category=puzzle')));
    assert.ok(locs.includes(absoluteUrl('/en/games?category=puzzle')));
    for (const e of entries) {
        assert.equal(e.alternates?.length, 13);
        assert.deepEqual(e.images, ['https://img.example.com/a.png']);
    }
    const xml = urlsetXml(entries);
    assert.match(xml, /xmlns:xhtml="http:\/\/www\.w3\.org\/1999\/xhtml"/);
    assert.match(xml, /<xhtml:link rel="alternate" hreflang="x-default" href="[^"]+\/games\?category=puzzle"\/>/);
    assert.match(xml, /hreflang="ja" href="[^"]+\/ja\/games\?category=puzzle"/);
    assert.equal((xml.match(/<url>/g) ?? []).length, 12);
    assert.equal((xml.match(/<xhtml:link /g) ?? []).length, 12 * 13);
    // & trong query được thoát trong thuộc tính href.
    const amp = urlsetXml(localizedEntries([{ loc: absoluteUrl('/games?category=a&page=2') }], languageLinks));
    assert.match(amp, /href="[^"]+\/games\?category=a&amp;page=2"/);
    // Sitemap không có bản ngôn ngữ thì không khai báo xhtml.
    assert.doesNotMatch(urlsetXml([{ loc: absoluteUrl('/') }]), /xmlns:xhtml/);
});

// --- middleware (src/lib/i18n/locale-route.ts) -----------------------------

test('middleware: không tiền tố là tiếng Việt, phục vụ từ /vi/... mà thanh địa chỉ giữ nguyên', () => {
    assert.deepEqual(localeAction({ pathname: '/games', search: '?category=puzzle' }), { type: 'rewrite', locale: 'vi', path: '/games', to: '/vi/games?category=puzzle' });
    assert.deepEqual(localeAction({ pathname: '/', search: '' }), { type: 'rewrite', locale: 'vi', path: '/', to: '/vi' });
    assert.deepEqual(localeAction({ pathname: '/en/games', search: '' }), { type: 'next', locale: 'en', path: '/games' });
    assert.deepEqual(localeAction({ pathname: '/ja', search: '' }), { type: 'next', locale: 'ja', path: '/' });
});

test('middleware: /vi/... chuyển 308 về địa chỉ không tiền tố, giữ query', () => {
    assert.deepEqual(localeAction({ pathname: '/vi/games', search: '?page=2' }), { type: 'redirect', status: 308, to: '/games?page=2', once: false });
    assert.deepEqual(localeAction({ pathname: '/vi', search: '' }), { type: 'redirect', status: 308, to: '/', once: false });
});

test('middleware: API, /g/, file, sitemap, robots và địa chỉ nội bộ của Next không bị đụng', () => {
    for (const pathname of ['/api/arcade', '/g/snake.html', '/sitemap.xml', '/sitemaps/games.xml', '/robots.txt', '/og-default.jpg', '/_next/data/x.json', '/__nextjs_original-stack-frame']) {
        assert.equal(localeAction({ pathname, search: '', chosen: 'en', document: true }).type, 'next', pathname);
    }
});

test('middleware: người đã tự chọn ngôn ngữ được chuyển 307 một lần; bot, lần thứ hai, yêu cầu không phải tải trang thì không', () => {
    const person = { pathname: '/play/g9k-snake', search: '?x=1', chosen: 'en', document: true };
    assert.deepEqual(localeAction(person), { type: 'redirect', status: 307, to: '/en/play/g9k-snake?x=1', once: true });
    assert.equal(localeAction({ ...person, bot: true }).type, 'rewrite', 'bot');
    assert.equal(localeAction({ ...person, redirected: true }).type, 'rewrite', 'đã chuyển một lần trong phiên');
    assert.equal(localeAction({ ...person, document: false }).type, 'rewrite', 'prefetch, RSC, fetch()');
    assert.equal(localeAction({ ...person, chosen: 'vi' }).type, 'rewrite', 'chọn tiếng Việt');
    assert.equal(localeAction({ ...person, chosen: null }).type, 'rewrite', 'chưa chọn (P11: chỉ gợi ý)');
    assert.equal(localeAction({ ...person, chosen: 'de' }).type, 'rewrite', 'mã lạ');
    // Địa chỉ có tiền tố là lựa chọn rõ ràng: không chuyển dù cookie khác.
    assert.equal(localeAction({ ...person, pathname: '/ja/play/g9k-snake' }).type, 'next');
});

test('bot: máy tìm kiếm và trình xem trước liên kết không bao giờ bị chuyển', () => {
    for (const ua of ['Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)', 'Mozilla/5.0 (compatible; bingbot/2.0)', 'facebookexternalhit/1.1', 'Mozilla/5.0 HeadlessChrome/120']) {
        assert.equal(isBotAgent(ua), true, ua);
    }
    assert.equal(isBotAgent('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Zalo iOS'), false);
});

test('robots: trang riêng tư bị chặn ở cả 12 ngôn ngữ, /api/ không có tiền tố', () => {
    assert.ok(ROBOTS_DISALLOW_ALL.includes('/admin'));
    assert.ok(ROBOTS_DISALLOW_ALL.includes('/en/admin'));
    assert.ok(ROBOTS_DISALLOW_ALL.includes('/ja/me/'));
    assert.ok(!ROBOTS_DISALLOW_ALL.includes('/en/api/'));
    assert.equal(isPrivatePath('/en/admin'), true);
    assert.equal(isPrivatePath('/ko/friends/1'), true);
    assert.equal(isPrivatePath('/en/events'), false);
    assert.equal(isPrivatePath('/events'), false);
});

test('metadata: tiêu đề, mô tả, canonical và hreflang theo ngôn ngữ của trang', () => {
    const en = seoMetadata('events', undefined, { locale: 'en' });
    assert.equal(en.title, 'Events | Game9K');
    assert.equal(en.alternates?.canonical, '/en/events');
    assert.equal((en.alternates?.languages as Record<string, string>)['x-default'], '/events');
    assert.equal((en.openGraph as { locale?: string }).locale, 'en_US');
    const vi = seoMetadata('events');
    assert.equal(vi.title, 'Sự kiện | Game9K');
    assert.equal(vi.alternates?.canonical, '/events');
    // Mọi trang trong sitemap có tiêu đề riêng ở 12 ngôn ngữ (không còn câu tiếng Việt cứng).
    for (const code of localeCodes) {
        for (const page of Object.keys(SEO_PAGES) as SeoPage[]) {
            const keys = SEO_PAGES[page];
            assert.ok(translations[code][keys.title], `${code} ${keys.title}`);
        }
    }
});

test('nút đổi ngôn ngữ hiện mã ngôn ngữ viết hoa, đúng như cột short của danh sách', () => {
    for (const l of locales) assert.equal(l.short, l.code.toUpperCase(), l.code);
});

test('mã, nhãn và hướng chữ của 12 ngôn ngữ khớp nhau', () => {
    assert.deepEqual(locales.map((l) => l.code), [...localeCodes]);
    for (const l of locales) assert.equal(dirOf(l.code), l.dir, l.code);
});
