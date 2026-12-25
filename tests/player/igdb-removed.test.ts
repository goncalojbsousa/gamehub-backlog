/**
 * 23/12/2026: the PC/console catalogue (IGDB) left the code. Its old addresses
 * redirect, and its few old rows (2 statuses, 1 review) stay in the database
 * but never reach a page: the real route handlers run here on a Postgres with
 * every migration replayed (PGlite over a local socket).
 */
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { createRequire, registerHooks } from 'node:module';
import { createServer, type AddressInfo } from 'node:net';
import path from 'node:path';
import type { PGlite } from '@electric-sql/pglite';
import type { PGLiteSocketServer } from '@electric-sql/pglite-socket';
import config, { LANG_CODES } from '../../next.config.mjs';

// ------------------------------------------------------------------ redirects

const { pathToRegexp } = createRequire(import.meta.url)('next/dist/compiled/path-to-regexp') as { pathToRegexp: (source: string, keys: { name: string | number }[]) => RegExp };

type Redirect = { source: string; destination: string; permanent?: boolean };

async function redirectOf(address: string): Promise<{ to: string; permanent?: boolean } | null> {
    for (const r of (await config.redirects!()) as Redirect[]) {
        const keys: { name: string | number }[] = [];
        const m = pathToRegexp(r.source, keys).exec(address);
        if (!m) continue;
        const to = keys.reduce((dest, key, i) => dest.replace(`:${key.name}`, m[i + 1] ?? ''), r.destination);
        return { to, permanent: r.permanent };
    }
    return null;
}

test('/game/:slug goes to the games for good, in every language', async () => {
    assert.deepEqual(await redirectOf('/game/the-witcher-3-wild-hunt'), { to: '/games', permanent: true });
    for (const lang of LANG_CODES.filter((l) => l !== 'vi')) {
        assert.deepEqual(await redirectOf(`/${lang}/game/cut-the-rope-2`), { to: `/${lang}/games`, permanent: true });
    }
});

test('the redirect leaves the pages of today alone', async () => {
    for (const p of ['/games', '/en/games', '/play/2048', '/en/play/2048', '/api/game/status', '/xx/game/a']) assert.equal(await redirectOf(p), null, p);
    assert.equal(existsSync('src/app/[lang]/game'), false);
});

test('no IGDB service, image host or key is left', () => {
    const offenders: string[] = [];
    const walk = (dir: string) => {
        for (const name of readdirSync(dir)) {
            const f = path.join(dir, name);
            if (statSync(f).isDirectory()) walk(f);
            else if (/\.(tsx?|mjs|json)$/.test(name) && /igdb/i.test(readFileSync(f, 'utf8'))) offenders.push(f);
        }
    };
    walk('src');
    for (const f of ['next.config.mjs', '.env.example']) if (/igdb/i.test(readFileSync(f, 'utf8'))) offenders.push(f);
    assert.deepEqual(offenders, []);
});

// ------------------------------------------------------------------- old rows

// The routes ask Auth.js and Next for the visitor; here both answer from globals.
const g = globalThis as unknown as { __session: unknown; __headers: Headers };
g.__headers = new Headers({ 'x-forwarded-for': '203.0.113.7' });
const STUBS: Record<string, string> = {
    'stub:auth': 'exports.auth = async () => globalThis.__session;',
    'stub:headers': 'exports.headers = async () => globalThis.__headers; exports.cookies = async () => ({ get() {}, getAll: () => [], has: () => false });',
};
registerHooks({
    resolve: (id, context, next) => {
        const url = /(^|\/)auth\/authConfig$/.test(id) ? 'stub:auth' : id === 'next/headers' ? 'stub:headers' : null;
        return url ? { url, format: 'commonjs', shortCircuit: true } : next(id, context);
    },
    load: (url, context, next) => (url in STUBS ? { format: 'commonjs', source: STUBS[url], shortCircuit: true } : next(url, context)),
});

const USER = 'b8000000-0000-4000-8000-000000000001';
const ADMIN = 'b8000000-0000-4000-8000-000000000002';
const GAME = '2048';
let slug = '';
let db: PGlite;
let server: PGLiteSocketServer;
let prisma: typeof import('../../src/lib/prisma').prisma;

const freePort = () =>
    new Promise<number>((resolve, reject) => {
        const s = createServer().once('error', reject);
        s.listen(0, '127.0.0.1', () => {
            const { port } = s.address() as AddressInfo;
            s.close(() => resolve(port));
        });
    });

const as = (id: string | null) => void (g.__session = id ? { user: { id, email: `${id}@test.invalid` } } : null);
const url = (p: string) => `http://localhost${p}`;
const send = (method: string, body: unknown) => new Request(url('/x'), { method, headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });

before(async () => {
    const { migratedDb } = await import('../../tools/db-test/migrated-db.mjs');
    const { PGLiteSocketServer: Server } = await import('@electric-sql/pglite-socket');
    db = (await migratedDb()).db;
    const port = await freePort();
    server = new Server({ db, port, host: '127.0.0.1' });
    await server.start();
    process.env.DATABASE_URL = process.env.DIRECT_URL = `postgresql://postgres:postgres@127.0.0.1:${port}/postgres?sslmode=disable&connection_limit=1`;
    ({ prisma } = await import('../../src/lib/prisma'));
    const { playComboGames } = await import('../../src/data/playcombo-games');
    slug = (playComboGames.find((x) => x.id === GAME) ?? playComboGames[0]).id;

    for (const [id, username, role] of [[USER, 'oldrows', 'USER'], [ADMIN, 'boss', 'ADMIN']] as const) {
        await prisma.user.create({ data: { id, username, name: username, email: `${username}@test.invalid`, role, isProfilePublic: true, areReviewsPublic: true } });
    }
    // The rows as production has them: two statuses and one review of PC/console games, next to one of each of today's.
    await prisma.userGameStatus.createMany({
        data: [
            { userId: USER, source: 'IGDB', gameId: 1942, status: 'Played' },
            { userId: USER, source: 'IGDB', gameId: 1020, status: 'Dropped' },
            { userId: USER, source: 'PLAYCOMBO', playComboId: slug, status: 'Playing' },
        ],
    });
    await prisma.review.create({ data: { userId: USER, source: 'IGDB', gameId: 1942, rating: 1, content: 'old PC game' } });
    await prisma.review.create({ data: { userId: USER, source: 'PLAYCOMBO', playComboId: slug, rating: 5, content: 'fun' } });
});
after(async () => {
    await prisma?.$disconnect();
    await server?.stop();
    await db?.close();
});

test('the profile lists and counts only games on Game9K', async () => {
    as(null);
    const { GET: initial } = await import('../../src/app/api/profile/initial-data/route');
    const { NextRequest } = await import('next/server');
    const res = await initial(new NextRequest(url(`/api/profile/initial-data?userId=${USER}&status=all`)));
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.deepEqual(data.statusCounts, { Playing: 1 });
    assert.equal(data.games.pagination.totalItems, 1);
    assert.deepEqual(data.games.items.map((i: { playComboGame: { id: string } }) => i.playComboGame.id), [slug]);
    assert.equal(data.reviews.pagination.totalReviews, 1);
    assert.deepEqual(data.reviews.items.map((r: { playComboId: string }) => r.playComboId), [slug]);

    const { GET: statuses } = await import('../../src/app/api/game/user-statuses/route');
    const list = async (status: string) => (await statuses(new Request(url(`/x?userId=${USER}&status=${encodeURIComponent(status)}&page=1`)))).json();
    assert.equal((await list('all')).games.length, 1);
    assert.deepEqual((await list('Dropped')).games, [], 'a filter with only an old row is empty, not a broken card');

    const { GET: has } = await import('../../src/app/api/game/user-has-games/route');
    assert.deepEqual(await (await has(new Request(url(`/x?userId=${USER}`)))).json(), { hasGames: true, totalGames: 1, statusCounts: { Playing: 1 } });

    const { GET: reviews } = await import('../../src/app/api/review/user-reviews/route');
    assert.equal((await (await reviews(new NextRequest(url(`/x?userId=${USER}`)))).json()).pagination.totalReviews, 1);
    const { GET: count } = await import('../../src/app/api/review/user-review-count/route');
    assert.deepEqual(await (await count(new NextRequest(url(`/x?userId=${USER}`)))).json(), { count: 1 });
});

test('asking about an old numeric game id is a clean 4xx, never a 500, and changes nothing', async () => {
    as(USER);
    const reads = {
        status: await import('../../src/app/api/game/status/route'),
        rating: await import('../../src/app/api/game/rating/route'),
        gameReviews: await import('../../src/app/api/review/game-reviews/route'),
        userReview: await import('../../src/app/api/review/user-review/route'),
    };
    for (const [name, route] of Object.entries(reads)) assert.equal((await route.GET(new Request(url(`/x?gameId=1942&userId=${USER}`)))).status, 400, name);

    const { POST: update } = await import('../../src/app/api/game/update-status/route');
    const { DELETE: remove } = await import('../../src/app/api/game/remove-status/route');
    const { POST: create } = await import('../../src/app/api/review/create/route');
    const { PUT: edit } = await import('../../src/app/api/review/update/route');
    const { DELETE: drop } = await import('../../src/app/api/review/delete/route');
    assert.equal((await update(send('POST', { gameId: 1942, status: 'Playing' }))).status, 400);
    assert.equal((await remove(send('DELETE', { gameId: 1942 }))).status, 400);
    assert.equal((await create(send('POST', { gameId: 7346, rating: 5 }))).status, 400);
    assert.equal((await edit(send('PUT', { gameId: 1942, rating: 5 }))).status, 400);
    assert.equal((await drop(new Request(url('/x?gameId=1942'), { method: 'DELETE' }))).status, 400);

    const { POST: statuses } = await import('../../src/app/api/game/statuses/route');
    const res = await statuses(send('POST', { gameIds: [1942, 1020], playComboIds: [slug] }));
    assert.deepEqual(await res.json(), { statusMap: { [`play:${slug}`]: 'Playing' } }, 'a page opened before the deploy still gets its answer');

    assert.equal(await prisma.userGameStatus.count({ where: { source: 'IGDB' } }), 2, 'old statuses untouched');
    assert.equal(await prisma.review.count({ where: { source: 'IGDB', rating: 1 } }), 1, 'old review untouched');
});

test('a status of a game on Game9K is still set, changed and removed', async () => {
    as(USER);
    const { POST: update } = await import('../../src/app/api/game/update-status/route');
    const { DELETE: remove } = await import('../../src/app/api/game/remove-status/route');
    const now = () => prisma.userGameStatus.findMany({ where: { userId: USER, playComboId: slug }, select: { status: true, source: true } });
    assert.equal((await update(send('POST', { playComboId: slug, status: 'Dropped' }))).status, 200);
    assert.deepEqual(await now(), [{ status: 'Dropped', source: 'PLAYCOMBO' }]);
    assert.equal((await remove(send('DELETE', { playComboId: slug }))).status, 200);
    assert.deepEqual(await now(), []);
    assert.equal((await update(send('POST', { playComboId: slug, status: 'Plan to play' }))).status, 200);
    assert.deepEqual(await now(), [{ status: 'Plan to play', source: 'PLAYCOMBO' }]);
});

test('admin: the review list names games from the catalogue and leaves the old review out', async () => {
    as(ADMIN);
    const { GET: list } = await import('../../src/app/api/admin/reviews/route');
    const { reviews } = await (await list()).json();
    const { getPlayComboGame } = await import('../../src/data/playcombo-games');
    assert.deepEqual(reviews.map((r: { playComboId: string; gameTitle: string }) => [r.playComboId, r.gameTitle]), [[slug, getPlayComboGame(slug)!.title]]);
    const { GET: stats } = await import('../../src/app/api/admin/stats/route');
    const s = (await (await stats()).json()).stats;
    assert.deepEqual([s.totalReviews, s.totalGames, s.averageRating], [1, 1, 5]);
});
