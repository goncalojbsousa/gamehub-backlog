import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { DEFAULT_SITE_URL, SITE_URL, siteUrl } from '@/src/lib/site';
import { ROBOTS_ALLOW, ROBOTS_DISALLOW, robotsFor } from '@/src/lib/seo/robots';
import { PRIVATE_PREFIXES, SITEMAP_FILES, SITEMAP_PAGES, isPrivatePath, sitemapIndexXml, urlsetXml, xmlEscape } from '@/src/lib/seo/sitemap';
import { sitemapEntries } from '@/src/lib/seo/sitemap-data';
import { SEO_PAGES, SEO_PATHS, brandTitle, fillTokens, seoPageOf, type SeoPage } from '@/src/lib/seo/pages';
import { clip, pageMeta, seoMetadata } from '@/src/lib/seo/meta';
import { breadcrumbJsonLd, itemListJsonLd, jsonLdText, organizationJsonLd, websiteJsonLd } from '@/src/lib/seo/jsonld';
import { gameJsonLd } from '@/src/lib/catalog/jsonld';
import { playHref } from '@/src/components/play/play-extras';
import { isRemovedGame } from '@/src/data/playcombo';
import { allPlayComboGames, isSelectedGame } from '@/src/data/playcombo-games';
import { translations } from '@/src/constants/translations';
import { locales } from '@/src/constants/locale-labels';

/** The Vietnamese version of each page: the address without a language prefix. */
const vietnamese = <T extends { loc: string }>(entries: T[]): T[] => entries.filter((e) => !/^\/(en|zh|es|hi|ar|fr|pt|ru|ja|ko|it)(\/|$)/.test(new URL(e.loc).pathname));

const esc = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Words docs/quy-tac/02 keeps out of every text a player or a search result shows. */
const BANNED = /casino|cờ bạc|đỏ đen|xổ số|lô đề|tài xỉu|poker|slot|crypto|NFT|token|người ngoài hành tinh|UFO|kinh thánh/i;

// --- the site's address -----------------------------------------------------

test('the address comes from SITE_URL, then NEXTAUTH_URL, then game9k.com (no www)', () => {
    assert.equal(DEFAULT_SITE_URL, 'https://game9k.com');
    assert.equal(siteUrl(undefined, undefined), 'https://game9k.com');
    assert.equal(siteUrl('', 'not a url'), 'https://game9k.com');
    assert.equal(siteUrl('javascript:alert(1)'), 'https://game9k.com');
    assert.equal(siteUrl(undefined, 'https://game9k.com/'), 'https://game9k.com');
    assert.equal(siteUrl('https://staging.example.com/some/path/', 'https://game9k.com'), 'https://staging.example.com');
    assert.doesNotMatch(SITE_URL, /\/$/);
});

// --- robots.txt (RFC 9309) --------------------------------------------------

test('robots.txt blocks private areas, keeps public pages and the arcade API open, and names the sitemap', () => {
    const robots = robotsFor('https://game9k.com');
    assert.equal(robots.sitemap, 'https://game9k.com/sitemap.xml');
    for (const path of ['/admin', '/api/', '/auth/', '/me/']) assert.ok(ROBOTS_DISALLOW.includes(path), path);
    assert.ok(ROBOTS_ALLOW.includes('/api/arcade'), 'the arcade loads its rows from /api/arcade while Google renders /play');
    // Rendering needs the scripts; and noindex pages must stay fetchable so the tag is seen.
    for (const open of ['/', '/play', '/games', '/_next/', '/s/', '/c/', '/user/', '/search']) {
        assert.ok(!ROBOTS_DISALLOW.some((rule) => open.startsWith(rule)), `${open} must not be blocked`);
    }
});

// --- sitemaps (sitemaps.org) ------------------------------------------------

test('sitemap XML escapes addresses and declares the image namespace only when it is used', () => {
    assert.equal(xmlEscape(`a&b<c>"d'`), 'a&amp;b&lt;c&gt;&quot;d&apos;');
    const plain = urlsetXml([{ loc: 'https://game9k.com/games?category=puzzle&page=2' }]);
    assert.match(plain, /<loc>https:\/\/game9k\.com\/games\?category=puzzle&amp;page=2<\/loc>/);
    assert.doesNotMatch(plain, /xmlns:image/);
    const withImage = urlsetXml([{ loc: 'https://game9k.com/play/x', images: ['https://img.example.com/a.png?w=600&h=1'] }]);
    assert.match(withImage, /xmlns:image="http:\/\/www\.google\.com\/schemas\/sitemap-image\/1\.1"/);
    assert.match(withImage, /<image:loc>https:\/\/img\.example\.com\/a\.png\?w=600&amp;h=1<\/image:loc>/);
    const index = sitemapIndexXml(SITEMAP_FILES.map((f) => `https://game9k.com/sitemaps/${f}.xml`));
    assert.match(index, /^<\?xml version="1\.0" encoding="UTF-8"\?>\n<sitemapindex xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">/);
    assert.equal(index.match(/<sitemap>/g)?.length, 3);
});

test('no private address is ever listed, and the listed pages are real routes', () => {
    for (const path of SITEMAP_PAGES) assert.equal(isPrivatePath(path), false, path);
    for (const path of ['/admin', '/admin/review/1', '/api/arcade', '/auth/sign-in', '/me/time', '/user/abc', '/s/ABC', '/c/ABC', '/search', '/search?term=x', '/friends/1', '/family', '/game/doom']) {
        assert.equal(isPrivatePath(path), true, path);
    }
    for (const path of ['/play', '/studio', '/studio/rules', '/studio/submit', '/games', '/about']) assert.equal(isPrivatePath(path), false, path);
    assert.ok(PRIVATE_PREFIXES.length > 5);
    // Every listed page has a page file (a typo would list a 404).
    for (const path of SITEMAP_PAGES) {
        const parts = path === '/' ? [] : path.slice(1).split('/');
        const candidates = [`src/app/[lang]/${[...parts, 'page.tsx'].join('/')}`, `src/app/[lang]/(legal)/${[...parts, 'page.tsx'].join('/')}`];
        assert.ok(candidates.some((file) => { try { readFileSync(file); return true; } catch { return false; } }), `${path} has no page`);
    }
});

test('the games sitemap holds only indexable games, at their canonical address, never a removed one', async () => {
    // 12 versions of each page (doc 52): check the Vietnamese ones, then that each has its 12 and x-default.
    const allGames = await sitemapEntries('games');
    const games = vietnamese(allGames);
    assert.ok(games.length > 50, 'the selection is listed');
    assert.equal(allGames.length, games.length * 12, 'every game in 12 languages');
    assert.ok(allGames.length < 50_000, 'one file holds at most 50,000 addresses');
    for (const entry of allGames) assert.equal(entry.alternates?.length, 13, entry.loc);
    const removed = new Set(allPlayComboGames.filter((g) => isRemovedGame(g)).map((g) => `${SITE_URL}${playHref(g.id, g.title)}`));
    const unselected = new Set(allPlayComboGames.filter((g) => !isSelectedGame(g.id)).map((g) => `${SITE_URL}${playHref(g.id, g.title)}`));
    assert.ok(removed.size > 0 && unselected.size > 0, 'the check has something to catch');
    for (const entry of games) {
        assert.match(entry.loc, new RegExp(`^${esc(SITE_URL)}/play/[^?#]+$`));
        assert.equal(removed.has(entry.loc), false, `${entry.loc} was removed`);
        assert.equal(unselected.has(entry.loc), false, `${entry.loc} is outside the selection (noindex)`);
        for (const image of entry.images ?? []) assert.match(image, /^https:\/\//);
    }
    assert.equal(new Set(games.map((g) => g.loc)).size, games.length, 'no address twice');
    const categories = vietnamese(await sitemapEntries('categories'));
    assert.ok(categories.length > 3);
    for (const entry of categories) assert.match(entry.loc, new RegExp(`^${esc(SITE_URL)}/games\\?category=[a-z0-9-]+$`));
    const allPages = await sitemapEntries('pages', new Date('2026-12-18T00:00:00Z'));
    const pages = vietnamese(allPages);
    const locs = pages.map((p) => p.loc);
    assert.ok(allPages.some((p) => p.loc === `${SITE_URL}/en/events`), 'the English versions are listed');
    for (const p of allPages) assert.equal(isPrivatePath(new URL(p.loc).pathname), false, p.loc);
    assert.ok(locs.includes(`${SITE_URL}/`));
    assert.ok(locs.includes(`${SITE_URL}/events/christmas-2026`));
    assert.ok(locs.some((l) => l.startsWith(`${SITE_URL}/events/sky/`)), 'upcoming sky appointments are listed');
    for (const loc of locs) assert.equal(isPrivatePath(new URL(loc).pathname), false, loc);
});

// --- titles and descriptions ------------------------------------------------

test('every public page kind has a branded Vietnamese title, a short description and a clean canonical', () => {
    for (const page of Object.keys(SEO_PAGES) as SeoPage[]) {
        const meta = seoMetadata(page, { count: 351 });
        const title = String(meta.title);
        const description = String(meta.description);
        assert.match(title, /Game9K/, page);
        assert.ok(title.length <= 70, `${page} title is ${title.length} characters`);
        assert.ok(description.length >= 50 && description.length <= 160, `${page} description is ${description.length} characters`);
        assert.doesNotMatch(`${title} ${description}`, /\{\w+\}/, `${page} has an unfilled token`);
        assert.doesNotMatch(`${title} ${description}`, BANNED, page);
        assert.equal(meta.alternates?.canonical, SEO_PATHS[page]);
        assert.doesNotMatch(SEO_PATHS[page], /[?#]/);
        assert.equal((meta.openGraph as { url?: string }).url, SEO_PATHS[page]);
        assert.ok((meta.openGraph as { images?: unknown[] }).images?.length, `${page} has a share image`);
        assert.equal(meta.robots, undefined, `${page} is indexable`);
    }
    // Events say there is no betting (docs/quy-tac/02).
    assert.match(String(seoMetadata('events').description), /không cá cược/);
});

test('the seo strings exist in all 12 languages with the same placeholders', () => {
    const keys = Object.keys(translations.vi).filter((k) => k.startsWith('seo.'));
    assert.ok(keys.length >= 30);
    assert.equal(locales.length, 12);
    for (const { code } of locales) {
        for (const key of keys) {
            const text = (translations[code] as Record<string, string>)[key];
            assert.ok(text && text.trim(), `${code} ${key}`);
            const tokens = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join();
            assert.equal(tokens(text), tokens((translations.vi as Record<string, string>)[key]), `${code} ${key}`);
        }
    }
});

test('titles get the brand once, descriptions are cut at a word, tokens are filled', () => {
    assert.equal(brandTitle('Kho game'), 'Kho game | Game9K');
    assert.equal(brandTitle('Game9K — trang chủ'), 'Game9K — trang chủ');
    assert.equal(fillTokens('{count} game {label}', { count: 3, label: 'giải đố' }), '3 game giải đố');
    const long = 'từ '.repeat(100);
    const cut = clip(long);
    assert.ok(cut.length <= 160);
    assert.match(cut, /từ…$/);
    assert.equal(clip('  ngắn   gọn '), 'ngắn gọn');
    assert.equal(seoPageOf('/play'), 'play');
    assert.equal(seoPageOf('/play/'), 'play');
    assert.equal(seoPageOf('/play/g9k-2048'), null);
    assert.equal(seoPageOf('/'), 'home');
});

test('a page can be kept out of the index and still be followed', () => {
    const meta = pageMeta({ title: 'X', description: 'y'.repeat(60), path: '/x', noindex: true });
    assert.deepEqual(meta.robots, { index: false, follow: true });
    assert.equal(meta.alternates?.canonical, '/x');
});

test('private and thin pages say noindex in their own files', () => {
    const noindex = /robots:\s*\{\s*index:\s*false/;
    for (const file of ['src/app/[lang]/user/layout.tsx', 'src/app/[lang]/game/layout.tsx', 'src/app/[lang]/admin/layout.tsx', 'src/app/[lang]/auth/layout.tsx', 'src/app/api/docs/layout.tsx', 'src/app/[lang]/test-security/layout.tsx', 'src/app/[lang]/search/page.tsx', 'src/app/[lang]/journey/page.tsx', 'src/app/[lang]/friends/page.tsx', 'src/app/[lang]/family/page.tsx']) {
        assert.match(readFileSync(file, 'utf8'), noindex, file);
    }
    // The 404 must not name "/_not-found" as its address.
    assert.match(readFileSync('src/app/global-not-found.tsx', 'utf8'), /canonical:\s*null/);
    // Share links are noindex, nofollow.
    for (const file of ['src/app/[lang]/s/[code]/page.tsx', 'src/app/[lang]/c/[code]/page.tsx']) assert.match(readFileSync(file, 'utf8'), /index:\s*false/, file);
});

// --- structured data (schema.org) -------------------------------------------

test('organization and website data name the canonical host and a working search address', () => {
    const org = organizationJsonLd();
    assert.equal(org['@type'], 'Organization');
    assert.equal(org.url, `${SITE_URL}/`);
    const site = websiteJsonLd();
    const action = site.potentialAction as { target: { urlTemplate: string }; 'query-input': string };
    assert.equal(action.target.urlTemplate, `${SITE_URL}/search?term={search_term_string}`);
    assert.equal(action['query-input'], 'required name=search_term_string');
    // The search page reads `term`.
    assert.match(readFileSync('src/app/[lang]/search/page.tsx', 'utf8'), /term\?: string/);
});

test('breadcrumbs and item lists are numbered from 1 with absolute addresses', () => {
    const crumbs = breadcrumbJsonLd([{ name: 'Game9K', path: '/' }, { name: 'Giải đố', path: '/games?category=puzzle' }, { name: 'Game' }]);
    const items = crumbs.itemListElement as Array<{ position: number; item?: string }>;
    assert.deepEqual(items.map((i) => i.position), [1, 2, 3]);
    assert.equal(items[1].item, `${SITE_URL}/games?category=puzzle`);
    assert.equal(items[2].item, undefined);
    const list = itemListJsonLd('Giải đố', ['/play/a', '/play/b'], 37);
    assert.deepEqual((list.itemListElement as Array<{ position: number; url: string }>).map((i) => [i.position, i.url]), [[37, `${SITE_URL}/play/a`], [38, `${SITE_URL}/play/b`]]);
    assert.equal(jsonLdText({ a: '</script>' }).includes('<'), false);
});

test('a game page states only what is true: its canonical address, free, no rating', () => {
    const game = { id: 'g9k-2048', title: 'Ghép số 2048', url: '/g/merge-2048.html', image: '/g/covers/merge-2048.png', description: 'Vuốt để dồn ô.', category: 'puzzle' as const };
    const data = JSON.parse(gameJsonLd(game, 0, 'Giải đố'));
    assert.equal(data.url, `${SITE_URL}${playHref(game.id, game.title)}`);
    assert.equal(data.isAccessibleForFree, true);
    assert.equal(data.offers.price, 0);
    for (const fake of ['aggregateRating', 'review', 'interactionStatistic']) assert.equal(data[fake], undefined, fake);
});
