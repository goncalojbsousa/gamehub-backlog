/**
 * Admin › Chia sẻ & SEO (docs/nghiep-vu/96-chia-se-va-seo.md): the rates, who stays anonymous, who may ask,
 * the SEO check, Google Search Console with made-up answers (no network), and the queries on a Postgres with
 * all migrations replayed (PGlite over a local socket).
 */
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { createVerify, generateKeyPairSync } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { createServer, type AddressInfo } from 'node:net';
import path from 'node:path';
import type { PGlite } from '@electric-sql/pglite';
import type { PGLiteSocketServer } from '@electric-sql/pglite-socket';
import { adminRefusal } from '../../src/lib/admin/refusal';
import { addDays, anonTag, bestChannel, mondays, parseRange, rate, sumChannels, sumSearch, sumWeeks } from '../../src/lib/admin/share-seo/figures';
import { GscError, PAGE_ROWS, articleOf, fetchSearchDays, gscConfig, parseRows, signedJwt, topQueries, type GscConfig, type GscRow } from '../../src/lib/admin/share-seo/gsc';
import { openNickname } from '../../src/lib/admin/share-seo/nickname';
import { checkArticle, englishSentence } from '../../src/lib/admin/share-seo/seo-check';
import { SEO_CHECKS } from '../../src/lib/admin/share-seo/types';
import { SHARE_IMAGES } from '../../src/lib/news/all.generated';
import { NEWS, findNews } from '../../src/lib/news/articles';
import { newsSlugOf, searchEngine } from '../../src/lib/news/search-source';
import { newsJsonLd, newsMetadata } from '../../src/lib/news/seo';

const read = (p: string) => readFileSync(p, 'utf8');

// ------------------------------------------------------------------- figures

test('a rate with nothing to divide by is unknown ("–"), never 0', () => {
    assert.equal(rate(0, 0), null);
    assert.equal(rate(3, 0), null);
    assert.equal(rate(0, 4), 0);
    assert.equal(rate(1, 4), 0.25);
    assert.deepEqual(sumSearch([]), { clicks: 0, impressions: 0, position: null });
});

test('periods, weeks and channels', () => {
    assert.deepEqual(['7', '90', '8', null, '7.0'].map(parseRange), [7, 90, 30, 30, 30]);
    assert.deepEqual(mondays('2026-12-23', 3), ['2026-12-07', '2026-12-14', '2026-12-21']);
    assert.deepEqual(mondays('2026-12-27', 1), ['2026-12-21'], 'Sunday belongs to the week before');
    assert.equal(addDays('2026-12-31', 1), '2027-01-01');
    const zalo = { channel: 'zalo', links: 2, opened: 1, opens: 4 };
    const qr = { channel: 'qr', links: 9, opened: 0, opens: 0 };
    assert.deepEqual(sumChannels([[qr, zalo], [zalo]])[0], { channel: 'zalo', links: 4, opened: 2, opens: 8 });
    assert.equal(bestChannel([qr, zalo]), 'zalo');
    assert.equal(bestChannel([qr]), null, 'no open, no strongest channel');
});

test('the average position is weighted by impressions; a week Google has no data for stays unknown', () => {
    assert.deepEqual(sumSearch([{ clicks: 1, impressions: 90, position: 2 }, { clicks: 2, impressions: 10, position: 12 }]), { clicks: 3, impressions: 100, position: 3 });
    const w = (share: number, google: number | null) => ({ weeks: [{ week: '2026-12-21', share, google }] });
    assert.deepEqual(sumWeeks([w(1, null), w(2, null)]), [{ week: '2026-12-21', share: 3, google: null }]);
    assert.deepEqual(sumWeeks([w(1, 4), w(2, 0)]), [{ week: '2026-12-21', share: 3, google: 4 }]);
});

// ------------------------------------------------------------------- who is shown, who may ask

test('a sharer is "Người chơi #" and 6 characters of the id', () => {
    assert.equal(anonTag('019b4a7c-1234-7abc-8def-0123456789ab'), '019B4A');
});

test('only a sure adult has a nickname to open; a child gets the same answer as a guest', () => {
    const adult = { username: 'cao-thu', birthYear: 1990, name: 'Trần Minh Khôi', email: 'mkt90@example.test' };
    assert.equal(openNickname(adult, 2026), 'cao-thu');
    for (const user of [
        { ...adult, birthYear: 2015 },
        { ...adult, birthYear: 2008 }, // the birthday may still be to come
        { ...adult, birthYear: null },
        { ...adult, username: null },
        { ...adult, username: 'a@example.test' },
        null,
        undefined,
    ]) assert.equal(openNickname(user, 2026), null, JSON.stringify(user));
});

test('a username made from the real name or the email at sign-up is not a nickname', () => {
    const who = { birthYear: 1990, name: 'Trần Minh Khôi', email: 'dang.lan88@example.test' };
    for (const username of ['tran-minh-khoi', 'tran-minh-khoi1', 'khoitran', 'Khoi_2k', 'dang.lan88', 'danglan881', 'lan-pro']) assert.equal(openNickname({ ...who, username }, 2026), null, username);
    assert.equal(openNickname({ ...who, name: 'Иван Петров', username: 'ivan-petrov' }, 2026), null, 'spelt in Latin letters at sign-up');
    for (const username of ['cao-thu', 'sao_bang9']) assert.equal(openNickname({ ...who, username }, 2026), username);
});

test('admins only: 401 without an account, 403 for anyone else, and every route asks before it reads', () => {
    assert.equal(adminRefusal(undefined, 'ADMIN'), 401);
    assert.equal(adminRefusal('u1', 'USER'), 403);
    assert.equal(adminRefusal('u1', null), 403);
    assert.equal(adminRefusal('u1', 'ADMIN'), null);
    const dir = 'src/app/api/admin/share-seo';
    const routes = (readdirSync(dir, { recursive: true }) as string[]).filter((f) => f.endsWith('route.ts'));
    assert.equal(routes.length, 2);
    for (const f of routes) {
        const text = read(path.join(dir, f));
        const handlers = text.split(/export async function /).slice(1);
        assert.ok(handlers.length > 0, f);
        for (const h of handlers) assert.match(h, /^\w+\([^)]*\) \{\n    const admin = await requireAdmin\(\);\n    if \(admin instanceof NextResponse\) return admin;/, f);
    }
    assert.match(read('src/app/[lang]/admin/share-seo/page.tsx'), /if \(adminRefusal\(session\.user\.id, user\?\.role\)\) redirect/);
});

test('the report reads no email and no real name; the nickname route only compares them', () => {
    const text = read('src/lib/admin/share-seo/server.ts');
    const [report, nickname] = text.split('export async function sharerNickname');
    assert.doesNotMatch(report, /\bemail\b|"User"|\bname: true/);
    assert.match(nickname, /return openNickname\(player\?\.user\);/);
});

// ------------------------------------------------------------------- arrivals from search

test('search engines are told by the referrer; other sites and lookalikes are not', () => {
    const yes = { 'https://www.google.com/': 'google', 'https://www.google.com.vn/': 'google', 'https://google.vn/search?q=x': 'google', 'android-app://com.google.android.googlequicksearchbox/': 'google', 'https://www.bing.com/': 'bing', 'https://coccoc.com/search?query=x': 'coccoc', 'https://duckduckgo.com/': 'duckduckgo' };
    for (const [ref, engine] of Object.entries(yes)) assert.equal(searchEngine(ref), engine, ref);
    for (const ref of ['', null, 'x', 'https://mail.google.com/', 'https://google.evil.example/', 'https://notgoogle.com/', 'https://www.google.com.evil.example/', 'https://game9k.com/', 'https://zalo.me/']) assert.equal(searchEngine(ref), null, String(ref));
    assert.equal(newsSlugOf('/news/leaf-cell-guide'), 'leaf-cell-guide');
    assert.equal(newsSlugOf('/news'), null);
    assert.equal(newsSlugOf('/play/x'), null);
});

test('an arrival is noted only behind the consent decision, without the address or the words searched', () => {
    assert.match(read('src/components/clarity/clarity-gate.tsx'), /if \(decision === 'run'\) noteSearchVisit\(/);
    const text = read('src/components/clarity/search-visit.ts');
    assert.match(text, /props: \{ slug, source, lang \}/);
    const users = (readdirSync('src', { recursive: true }) as string[]).filter((f) => /\.tsx?$/.test(f) && /noteSearchVisit/.test(read(path.join('src', f))));
    assert.deepEqual(users.sort(), ['components/clarity/clarity-gate.tsx', 'components/clarity/search-visit.ts']);
});

// ------------------------------------------------------------------- SEO check

/** Loaded late: it brings Prisma, which must find the test database's address. */
const sitemapOf = async () => (await import('../../src/lib/seo/sitemap-data')).sitemapEntries('pages');
const GUIDE = findNews('merge-2048-guide')!;

test('every article is checked on every point, and the site itself gives all but the lengths', async () => {
    const sitemap = await sitemapOf();
    for (const n of NEWS) {
        const checks = checkArticle(n, sitemap);
        assert.deepEqual(checks.map((c) => c.id), [...SEO_CHECKS]);
        for (const c of checks) if (c.id !== 'title') assert.ok(c.ok, `${n.slug} ${c.id}: ${c.detail}`);
    }
});

test('each point fails on its own fault', async () => {
    const sitemap = await sitemapOf();
    const failed = (news = GUIDE, map = sitemap, source: Parameters<typeof checkArticle>[2] = {}) => checkArticle(news, map, source).filter((c) => !c.ok).map((c) => c.id);
    assert.deepEqual(failed(), []);
    const vi = (part: Partial<typeof GUIDE.vi>) => ({ ...GUIDE, vi: { ...GUIDE.vi, ...part } });
    assert.deepEqual(failed(vi({ title: 'Tiêu đề dài '.repeat(9) })), ['title']);
    assert.deepEqual(failed(vi({ dek: 'Ngắn quá' })), ['description']);
    assert.deepEqual(failed(GUIDE, []), ['sitemap']);
    assert.deepEqual(failed(GUIDE, sitemap, { shareImages: [] }), ['ogImage']);
    assert.deepEqual(failed({ ...GUIDE, cards: { ...GUIDE.cards, ja: '' } }), ['languages']);
    assert.deepEqual(failed(GUIDE, sitemap, { jsonLd: (l) => ({ ...newsJsonLd(GUIDE, l), '@type': 'WebPage' }) }), ['jsonLd']);
    assert.deepEqual(failed(GUIDE, sitemap, { metadata: (l) => ({ ...newsMetadata(GUIDE, l), alternates: { ...newsMetadata(GUIDE, l).alternates, canonical: '/news' } }) }), ['canonical']);
    assert.deepEqual(failed(vi({ tips: ['Giữ ô lớn ở góc.', 'Keep the biggest tile in a corner and play slowly.'] })), ['viOnly']);
});

test('an English sentence is found; a game name or Vietnamese without marks is not', () => {
    assert.equal(englishSentence(['Chào bạn. This is the best way to win.']), 'This is the best way to win.');
    assert.equal(englishSentence(['Mở Merge 2048 rồi vuốt.', 'Chip Taxi Puzzle', 'Vuốt lên, xuống, trái, phải.', 'to hon ta lam gi']), null);
});

test('the article page serves Article data and the list of share pictures is the folder', () => {
    const ld = newsJsonLd(GUIDE, 'ja');
    assert.equal(ld['@type'], 'BlogPosting');
    assert.equal(ld.inLanguage, 'en');
    assert.match(String(ld.mainEntityOfPage), /\/en\/news\/merge-2048-guide$/);
    assert.match(read('src/app/[lang]/news/[slug]/page.tsx'), /newsJsonLd\(news, locale\)/);
    assert.equal(SHARE_IMAGES.length, readdirSync('public/news/share').filter((f) => f.endsWith('.jpg')).length);
});

// ------------------------------------------------------------------- Google Search Console, made-up answers

const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
const PEM = privateKey.export({ type: 'pkcs8', format: 'pem' }).toString();
const KEY = JSON.stringify({ client_email: 'seo@example.test', private_key: PEM });
const SITE = 'sc-domain:game9k.com';
const config = gscConfig({ GSC_SERVICE_ACCOUNT_JSON: KEY, GSC_SITE_URL: SITE }) as GscConfig;

test('the two variables: missing, unreadable, or ready (JSON, base64, "\\n" kept as two characters)', () => {
    assert.equal(gscConfig({}), 'missing');
    assert.equal(gscConfig({ GSC_SERVICE_ACCOUNT_JSON: KEY }), 'missing');
    assert.equal(gscConfig({ GSC_SERVICE_ACCOUNT_JSON: '{', GSC_SITE_URL: SITE }), 'invalid');
    assert.equal(gscConfig({ GSC_SERVICE_ACCOUNT_JSON: '{"client_email":"a","private_key":"b"}', GSC_SITE_URL: SITE }), 'invalid');
    assert.equal(gscConfig({ GSC_SERVICE_ACCOUNT_JSON: KEY, GSC_SITE_URL: 'game9k.com' }), 'invalid');
    for (const raw of [KEY, Buffer.from(KEY).toString('base64'), JSON.stringify({ client_email: 'seo@example.test', private_key: PEM.replace(/\n/g, '\\n') })]) {
        const c = gscConfig({ GSC_SERVICE_ACCOUNT_JSON: raw, GSC_SITE_URL: 'https://game9k.com/' });
        assert.ok(typeof c === 'object' && c.email === 'seo@example.test');
    }
});

test('the token request is signed with the key, for reading only', () => {
    const [head, body, sign] = signedJwt(config, Date.UTC(2026, 11, 23)).split('.');
    assert.ok(createVerify('RSA-SHA256').update(`${head}.${body}`).verify(publicKey, sign, 'base64url'));
    const claims = JSON.parse(Buffer.from(body, 'base64url').toString());
    assert.equal(claims.scope, 'https://www.googleapis.com/auth/webmasters.readonly');
    assert.equal(claims.exp - claims.iat, 600);
});

test('Google rows: one address whatever the anchor, position weighted, other pages and broken rows left out', () => {
    assert.deepEqual(articleOf('https://game9k.com/ja/news/a-guide/?utm=1#tips'), { url: '/ja/news/a-guide', slug: 'a-guide', lang: 'ja' });
    for (const page of ['https://game9k.com/news', 'https://game9k.com/play/x', 'https://game9k.com/news/A B', 'x', null]) assert.equal(articleOf(page), null);
    const day = '2026-12-20';
    const rows = parseRows([
        { keys: [day, 'https://game9k.com/news/a-guide'], clicks: 3, impressions: 90, ctr: 0.03, position: 2 },
        { keys: [day, 'https://www.game9k.com/news/a-guide#tips'], clicks: 1, impressions: 10, ctr: 0.1, position: 12 },
        { keys: [day, 'https://game9k.com/play/x'], clicks: 9, impressions: 9, position: 1 },
        { keys: [day], clicks: 1 },
        { keys: ['hôm qua', 'https://game9k.com/news/a-guide'], clicks: 1, impressions: 1, position: 1 },
        { keys: [day, 'https://game9k.com/news/b-guide'], clicks: -1, impressions: 1, position: 1 },
        null,
    ], false);
    assert.deepEqual(rows, [{ day, url: '/news/a-guide', query: '', slug: 'a-guide', lang: 'vi', clicks: 4, impressions: 100, ctr: 0.04, position: 3 }]);
    assert.deepEqual(parseRows(undefined, false), []);
    assert.equal(parseRows([{ keys: [day, 'https://game9k.com/news/a-guide', ' '], clicks: 1, impressions: 1, position: 1 }], true).length, 0, 'an empty word is not the total');
    const long = parseRows([{ keys: [day, 'https://game9k.com/news/a-guide', 'ồ'.repeat(400)], clicks: 1, impressions: 1, position: 1 }], true);
    assert.equal(long[0].query.length, 200);
    const words = Array.from({ length: 5 }, (_, i) => ({ ...long[0], query: `q${i}`, clicks: i }));
    assert.deepEqual(topQueries(words, 2).map((r) => r.query), ['q4', 'q3']);
});

type Asked = { url: string; body: string };
/** Answers as Google would: a token, then `pages` for the totals and `words` for the queries. */
function google(totals: object[][], words: object[][], asked: Asked[] = []): typeof fetch {
    return (async (url: string | URL | Request, init?: RequestInit) => {
        const body = String(init?.body);
        asked.push({ url: String(url), body });
        if (String(url).includes('oauth2')) return Response.json({ access_token: 'made-up' });
        const q = JSON.parse(body) as { dimensions: string[]; startRow: number };
        const rows = (q.dimensions.length === 3 ? words : totals)[q.startRow / PAGE_ROWS];
        return Response.json(rows ? { rows } : {});
    }) as typeof fetch;
}
const row = (day: string, page: string, clicks: number, impressions: number, position: number, query?: string) => ({ keys: [day, `https://game9k.com${page}`, ...(query ? [query] : [])], clicks, impressions, ctr: clicks / impressions, position });
const signal = () => AbortSignal.timeout(5_000);

test('totals and words are asked apart, page after page; an answer without rows is an empty day', async () => {
    const asked: Asked[] = [];
    const full = Array.from({ length: PAGE_ROWS }, () => row('2026-12-20', '/news/a-guide', 0, 1, 5));
    const rows = await fetchSearchDays(config, '2026-12-18', '2026-12-23', signal(), google([full, [row('2026-12-20', '/news/a-guide', 1, 1, 5)]], [], asked));
    assert.deepEqual(rows.map((r) => [r.query, r.clicks, r.impressions]), [['', 1, PAGE_ROWS + 1]]);
    assert.equal(asked.length, 4);
    assert.equal(asked[1].url, 'https://www.googleapis.com/webmasters/v3/sites/sc-domain%3Agame9k.com/searchAnalytics/query');
    const body = JSON.parse(asked[1].body);
    assert.deepEqual([body.startDate, body.endDate, body.dataState, body.dimensions], ['2026-12-18', '2026-12-23', 'final', ['date', 'page']]);
});

test('a refusal is a safe word: neither the key nor what Google said', async () => {
    const refuse = (at: string) => (async (url: string | URL | Request) => (String(url).includes(at) ? new Response('secret detail', { status: 403 }) : Response.json({ access_token: 't' }))) as typeof fetch;
    const is = (word: string) => (e: unknown) => e instanceof GscError && e.message === word;
    await assert.rejects(fetchSearchDays(config, 'a', 'b', signal(), refuse('oauth2')), is('token_http_403'));
    await assert.rejects(fetchSearchDays(config, 'a', 'b', signal(), refuse('searchAnalytics')), is('query_http_403'));
    await assert.rejects(fetchSearchDays(config, 'a', 'b', signal(), (async () => { throw new Error(KEY); }) as typeof fetch), is('token_unreachable'));
    const cron = read('src/app/api/cron/nightly/route.ts');
    assert.ok(cron.indexOf('CRON_SECRET') < cron.indexOf('await syncSearchConsole()') && cron.indexOf('await syncSearchConsole()') < cron.indexOf('await runNightlyLinkCheck('));
});

// ------------------------------------------------------------------- the queries

let db: PGlite;
let server: PGLiteSocketServer;
let prisma: typeof import('../../src/lib/prisma').prisma;
let area: typeof import('../../src/lib/admin/share-seo/server');
let store: typeof import('../../src/lib/admin/share-seo/gsc-store');

const freePort = () =>
    new Promise<number>((resolve, reject) => {
        const s = createServer().once('error', reject);
        s.listen(0, '127.0.0.1', () => {
            const { port } = s.address() as AddressInfo;
            s.close(() => resolve(port));
        });
    });
const uuid = (n: number) => `96000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const [ADULT, CHILD, A, B, C, D] = [1, 2, 11, 12, 13, 14].map(uuid);
const TODAY = '2026-12-23';
const NO_GAME = NEWS.find((n) => n.game === null)!;
const at = (day: string, time = '12:00') => `${day}T${time}:00+07:00`;
let events = 1000;

before(async () => {
    for (const k of ['GSC_SERVICE_ACCOUNT_JSON', 'GSC_SITE_URL']) delete process.env[k];
    const { migratedDb } = await import('../../tools/db-test/migrated-db.mjs');
    const { PGLiteSocketServer: Server } = await import('@electric-sql/pglite-socket');
    db = (await migratedDb()).db;
    const port = await freePort();
    server = new Server({ db, port, host: '127.0.0.1' });
    await server.start();
    process.env.DATABASE_URL = process.env.DIRECT_URL = `postgresql://postgres:postgres@127.0.0.1:${port}/postgres?sslmode=disable&connection_limit=1`;
    ({ prisma } = await import('../../src/lib/prisma'));
    area = await import('../../src/lib/admin/share-seo/server');
    store = await import('../../src/lib/admin/share-seo/gsc-store');

    await db.query(`insert into "User"(id, name, email, username, "birthYear") values ($1, 'Tên Thật', 'that@example.test', 'cao-thu', 1990), ($2, 'Bé Thật', 'be@example.test', 'be-na', 2015)`, [ADULT, CHILD]);
    await db.query(`insert into "Player"(id, status, "userId", "linkedAt") values ($1, 'LINKED', $2, now()), ($3, 'LINKED', $4, now())`, [A, ADULT, B, CHILD]);
    for (const p of [C, D]) await db.query(`insert into "Player"(id, "secretHash") values ($1, repeat('a', 64))`, [p]);
    const link = (code: string, by: string, channel: string, n: { no: number; game: string | null } | null, opens: number, day: string) =>
        db.query(`insert into "ShareLink"(code, kind, "creatorPlayerId", channel, "gameSlug", score, "openCount", "createdAt") values ($1, 'GAME', $2, $3, $4, $5, $6, $7)`, [code, by, channel, n ? n.game : 'g9k-2048', n?.no ?? null, opens, at(day)]);
    await link('AAAAAAAAA1', A, 'zalo', GUIDE, 5, '2026-12-20');
    await link('AAAAAAAAA2', A, 'qr', GUIDE, 0, '2026-12-20');
    await link('AAAAAAAAA3', B, 'copy', NO_GAME, 2, '2026-12-01');
    await link('AAAAAAAAA4', A, 'zalo', null, 99, '2026-12-20'); // a plain game link, not an article's
    const track = (who: string, name: string, props: object, day: string, time?: string) =>
        db.query(`insert into "TrackEvent"("clientEventId", "playerId", name, props, day, "occurredAt") values ($1, $2, $3, $4, $5, $6)`, [uuid(events++), who, name, JSON.stringify(props), day, at(day, time)]);
    const play = (who: string, game: string, type: string, day: string, time?: string) =>
        db.query(`insert into "PlayEvent"("clientEventId", "playerId", "originPlayerId", type, "gameSlug", day, "occurredAt") values ($1, $2, $2, $3, $4, $5, $6)`, [uuid(events++), who, type, game, day, at(day, time)]);
    await track(A, 'share_open', { code: 'AAAAAAAAA1', outcome: 'self' }, '2026-12-20');
    await track(C, 'share_open', { code: 'AAAAAAAAA1', outcome: 'referred' }, '2026-12-20');
    await track(C, 'share_open', { code: 'AAAAAAAAA1', outcome: 'not_new' }, '2026-12-20', '13:00');
    await play(C, GUIDE.game!, 'ROUND_START', '2026-12-20', '12:05');
    await play(C, 'other-game', 'ROUND_START', '2026-12-21');
    await track(D, 'share_open', { code: 'AAAAAAAAA1', outcome: 'referred' }, '2026-12-20');
    await play(D, GUIDE.game!, 'ROUND_START', '2026-12-20', '11:00'); // before the link: not thanks to it
    await play(D, GUIDE.game!, 'GAME_LOAD', '2026-12-20', '12:30'); // only opened the page
    await track(A, 'share_template_copy', { template: 3, channel: 'zalo', code: 'AAAAAAAAA1', surface: 'news-top' }, '2026-12-20');
    await track(A, 'share_template_copy', { template: 3, channel: 'copy', code: 'neverstored', surface: 'news-top' }, '2026-12-20');
    await track(A, 'share_template_copy', { template: 'x', code: 'AAAAAAAAA1' }, '2026-12-20');
    await track(A, 'news_view', { slug: GUIDE.slug, source: 'google', lang: 'vi' }, '2026-12-22');
    await track(A, 'news_view', { slug: GUIDE.slug, source: 'nowhere', lang: 'vi' }, '2026-12-22');
});
after(async () => {
    await prisma?.$disconnect();
    await server?.stop();
    await db?.close();
});

const one = async (days: 7 | 30 | 90, slug = GUIDE.slug) => (await area.shareSeoReport(days, TODAY)).articles.find((x) => x.slug === slug)!;

test('an article: its links by channel, who opened, then played its game, then came back another day', async () => {
    const a = await one(7);
    assert.deepEqual(sumChannels([a.channels]), [{ channel: 'zalo', links: 1, opened: 1, opens: 5 }, { channel: 'qr', links: 1, opened: 0, opens: 0 }]);
    assert.deepEqual([a.openers, a.played, a.returned], [2, 1, 1], 'the sharer and the play before the link do not count');
    assert.deepEqual(a.engines, { google: 1 });
    assert.deepEqual(a.weeks.slice(-2).map((w) => [w.week, w.share, w.google]), [['2026-12-14', 4, null], ['2026-12-21', 0, null]]);
    assert.equal(a.weeks.length, 12);
});

test('the period counts the links made in it', async () => {
    assert.deepEqual((await one(7, NO_GAME.slug)).channels, []);
    assert.equal((await one(30, NO_GAME.slug)).channels[0].opens, 2);
    assert.equal((await one(30, NO_GAME.slug)).hasGame, false);
});

test('messages and sharers; nothing that names a person leaves with the report', async () => {
    const r = await area.shareSeoReport(30, TODAY);
    assert.deepEqual(r.templates.map((t) => [t.no, t.copies, t.opens]), [[1, 0, 0], [2, 0, 0], [3, 2, 5], [4, 0, 0], [5, 0, 0], [6, 0, 0], [7, 0, 0]]);
    assert.deepEqual(r.sharers.map((s) => [s.tag, s.links, s.opens]), [['960000', 2, 5], ['960000', 1, 2]]);
    assert.doesNotMatch(JSON.stringify(r), /cao-thu|be-na|example\.test|Thật|birthYear|minor/);
    assert.equal(r.google.status, 'missing');
    assert.deepEqual(await Promise.all([A, B, C, uuid(999)].map(area.sharerNickname)), ['cao-thu', null, null, null]);
});

test('the nightly job: skipped without a key; run twice it overwrites and never doubles', async () => {
    assert.deepEqual(await store.syncSearchConsole(google([], []), TODAY), { skipped: 'missing' });
    process.env.GSC_SERVICE_ACCOUNT_JSON = KEY;
    process.env.GSC_SITE_URL = SITE;
    try {
        assert.equal((await area.shareSeoReport(7, TODAY)).google.status, 'waiting');
        const page = `/news/${GUIDE.slug}`;
        const totals = (clicks: number) => [[row('2026-12-15', page, 1, 10, 9), row('2026-12-20', page, clicks, 100, 4), row('2026-12-20', `/en${page}`, 1, 100, 8), row('2026-12-20', '/news/gone-guide', 7, 7, 1)]];
        const words = [[row('2026-12-20', page, 2, 40, 3, "ghép số '2048'"), row('2026-12-20', page, 1, 10, 5, 'game 2048')]];
        const asked: Asked[] = [];
        assert.deepEqual(await store.syncSearchConsole(google(totals(3), words, asked), TODAY), { from: '2026-09-24', to: TODAY, rows: 6 });
        assert.deepEqual(await store.syncSearchConsole(google(totals(5), words, asked), TODAY), { from: '2026-12-17', to: TODAY, rows: 6 });
        assert.equal((await db.query<{ n: number }>(`select count(*)::int as n from "SearchConsoleDay"`)).rows[0].n, 6);
        const r = await area.shareSeoReport(7, TODAY);
        const a = r.articles.find((x) => x.slug === GUIDE.slug)!;
        assert.deepEqual(a.google, { clicks: 6, impressions: 200, position: 6 }, 'both languages, the last 7 days, words not added on top');
        assert.deepEqual(a.queries.map((q) => [q.query, q.clicks]), [["ghép số '2048'", 2], ['game 2048', 1]]);
        assert.deepEqual(a.weeks.slice(-3).map((w) => w.google), [null, 7, null], 'only the weeks Google covers');
        assert.deepEqual([r.google.status, r.google.lastDay, r.google.queries.length], ['ready', '2026-12-20', 2]);
        assert.equal(store.syncStart('2026-01-01', TODAY), addDays(TODAY, -store.BACKFILL_DAYS), 'after a long stop it catches up as far as the first run');
        // Before the migration is applied: a note on the page, not an error.
        await db.exec('alter table "SearchConsoleDay" rename to "Gone"');
        assert.equal((await area.shareSeoReport(7, TODAY)).google.status, 'not_migrated');
        assert.deepEqual(await store.syncSearchConsole(google([], []), TODAY), { skipped: 'not_migrated' });
        await db.exec('alter table "Gone" rename to "SearchConsoleDay"');
    } finally {
        for (const k of ['GSC_SERVICE_ACCOUNT_JSON', 'GSC_SITE_URL']) delete process.env[k];
    }
});

test('the chart: a round top with whole steps, and a gap where there is no number', async () => {
    const { axisTop, runs } = await import('../../src/app/[lang]/admin/share-seo/week-chart');
    for (const [max, top] of [[0, 4], [4, 4], [5, 8], [9, 20], [100, 100], [101, 200], [900, 1000]]) assert.equal(axisTop(max), top, String(max));
    assert.deepEqual(runs([null, 1, 2, null, 3]), [[1, 2], [4]]);
});
