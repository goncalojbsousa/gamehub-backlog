/**
 * Đường dẫn theo ngôn ngữ (docs/nghiep-vu/51-duong-dan-theo-ngon-ngu.md): tiếng Việt ở gốc,
 * 11 ngôn ngữ có tiền tố, hreflang đủ 12 bản và x-default, canonical trỏ về chính bản đó.
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { localeCodes } from '@/src/constants/locales';
import { PREFIXED_LOCALES, isLocalizablePath, localePath, splitLocalePath } from '@/src/lib/i18n/locale-path';
import { languageLinks, languagePaths, localeAlternates } from '@/src/lib/seo/alternates';
import { localizedEntries, urlsetXml } from '@/src/lib/seo/sitemap';
import { absoluteUrl } from '@/src/lib/site';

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
