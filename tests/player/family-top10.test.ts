/**
 * "Top 10 nhà mình" and the number of rounds on a card (docs/nghiep-vu/79-the-chip-va-top-10-nha-minh.md):
 * the rules, then the queries as Prisma sends them on a Postgres with every migration replayed.
 */
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer, type AddressInfo } from 'node:net';
import type { PGlite } from '@electric-sql/pglite';
import type { PGLiteSocketServer } from '@electric-sql/pglite-socket';
import type { MemberPlay } from '../../src/lib/friends/top-games';
import { playsText } from '../../src/lib/catalog/plays';
import { playComboGames } from '../../src/data/playcombo-games';
import { vnDay } from '../../src/lib/player/ids';

let db: PGlite;
let server: PGLiteSocketServer;
let prisma: typeof import('../../src/lib/prisma').prisma;
let top: typeof import('../../src/lib/friends/top-games');
let counts: typeof import('../../src/lib/shelves/play-counts');

const freePort = () =>
    new Promise<number>((resolve, reject) => {
        const s = createServer().once('error', reject);
        s.listen(0, '127.0.0.1', () => {
            const { port } = s.address() as AddressInfo;
            s.close(() => resolve(port));
        });
    });

before(async () => {
    const { migratedDb } = await import('../../tools/db-test/migrated-db.mjs');
    const { PGLiteSocketServer: Server } = await import('@electric-sql/pglite-socket');
    db = (await migratedDb()).db;
    await db.exec(`set session_replication_role = replica`);
    const port = await freePort();
    server = new Server({ db, port, host: '127.0.0.1' });
    await server.start();
    process.env.DATABASE_URL = process.env.DIRECT_URL = `postgresql://postgres:postgres@127.0.0.1:${port}/postgres?sslmode=disable&connection_limit=1`;
    ({ prisma } = await import('../../src/lib/prisma'));
    top = await import('../../src/lib/friends/top-games');
    counts = await import('../../src/lib/shelves/play-counts');
});
after(async () => {
    await prisma?.$disconnect();
    await server?.stop();
    await db?.close();
});

const mp = (o: Partial<MemberPlay>): MemberPlay => ({ playerId: 'a', gameSlug: 'g9k-2048', playMs: 60_000, rounds: 1, kind: 'FRIENDS', guided: false, birthYear: 1990, ...o });

test('most played first, and never one person’s list', () => {
    const { rankGroupGames } = top;
    assert.deepEqual(rankGroupGames([mp({}), mp({ gameSlug: 'g9k-ban-sao' })]), [], 'one member only');
    assert.deepEqual(rankGroupGames([mp({}), mp({ playerId: 'b', playMs: 0, rounds: 0 })]), [], 'opened, never played');
    assert.deepEqual(
        rankGroupGames([mp({ gameSlug: 'x', playMs: 50 }), mp({ gameSlug: 'y', playMs: 80 }), mp({ playerId: 'b', gameSlug: 'x', playMs: 40 })]),
        ['x', 'y'],
    );
});

test('a family hears nothing of a child who has not agreed', () => {
    const { rankGroupGames } = top;
    const year = new Date().getUTCFullYear();
    const child = { playerId: 'kid', kind: 'FAMILY', birthYear: year - 10, gameSlug: 'kid-game' };
    const parents = [mp({ kind: 'FAMILY' }), mp({ playerId: 'b', kind: 'FAMILY' })];
    assert.deepEqual(rankGroupGames([...parents, mp(child)]), ['g9k-2048']);
    assert.ok(rankGroupGames([...parents, mp({ ...child, guided: true })]).includes('kid-game'));
    assert.deepEqual(rankGroupGames([parents[0], mp(child)]), [], 'one adult and a child who has not agreed');
});

test('no gambling, dice, hidden, removed or too-old game reaches the shelf', () => {
    const games = { get: (id: string) => (id === 'luck' ? { id, title: 'Coin Toss', url: 'https://x.example', image: '', description: '', category: 'arcade' as const } : playComboGames.find((g) => g.id === id)) };
    const none = { games, hidden: [] as string[], ratings: {} };
    const ids = (slugs: string[], year: number | null, at = none) => top.visibleTop(slugs, year, at).map((g) => g.id);
    assert.deepEqual(ids(['luck', 'ludo-legend', 'ysoirfjty', 'neuycpvel', 'hqmgx0v7q', 'gone', 'g9k-2048'], 1990), ['g9k-2048']);
    assert.deepEqual(ids(['g9k-2048'], 1990, { ...none, hidden: ['g9k-2048'] }), []);
    assert.deepEqual(ids(['g9k-2048'], new Date().getUTCFullYear() - 9, { ...none, ratings: { 'g9k-2048': '12+' } }), []);
    const pix = playComboGames.find((g) => g.url.includes('gamepix.com'))!;
    assert.deepEqual(ids([pix.id], new Date().getUTCFullYear() - 9), [], 'its player tracks before consent');
});

const id = (n: number) => `d7900000-0000-4000-8000-${String(n).padStart(12, '0')}`;

test('the query: seven days, the group only, paused members out; the shelf is for members', async () => {
    const now = new Date();
    const day = (back: number) => vnDay(new Date(now.getTime() - back * 86_400_000));
    for (const n of [1, 2, 3, 4]) {
        await db.query(`insert into "User"(id, email, "birthYear") values ($1, $2, 1990)`, [id(100 + n), `p${n}@example.com`]);
        await db.query(`insert into "Player"(id, status, "userId") values ($1, 'LINKED', $2)`, [id(n), id(100 + n)]);
    }
    for (const [g, kind] of [[50, 'FRIENDS'], [51, 'FAMILY']] as const) await db.query(`insert into "FriendGroup"(id, name, kind, "ownerPlayerId") values ($1, $2, $3, $4)`, [id(g), `Nhóm ${kind}`, kind, id(1)]);
    const join = (g: number, p: number, paused = false) => db.query(`insert into "FriendGroupMember"("groupId", "playerId", nickname, "sharePaused") values ($1, $2, 'x', $3)`, [id(g), id(p), paused]);
    await join(50, 1);
    await join(50, 2);
    await join(50, 3, true);
    await join(51, 1);
    const play = (p: number, slug: string, back: number, ms: number) => db.query(`insert into "PlayerGameDay"("playerId", "gameSlug", day, rounds, "playMs") values ($1, $2, $3, 1, $4)`, [id(p), slug, day(back), ms]);
    await play(1, 'g9k-2048', 0, 1000);
    await play(2, 'g9k-2048', 6, 1000);
    await play(2, 'g9k-ban-sao', 1, 5000);
    await play(1, 'g9k-xay-thap', 2, 500);
    await play(1, 'g9k-lat-the', 7, 90_000);
    await play(3, 'g9k-tinh-nham', 0, 90_000);
    await play(4, 'g9k-sudoku', 0, 90_000);

    assert.deepEqual(await top.groupTopSlugs(id(50), now), ['g9k-ban-sao', 'g9k-2048', 'g9k-xay-thap'], 'not the eighth day, the paused member or the outsider');
    assert.deepEqual(await top.groupTopSlugs(id(51), now), [], 'a family of one');
});

test('rounds on a card: from 1,000 up, never rounded up', async () => {
    const add = (p: number, slug: string, rounds: number) =>
        db.query(`insert into "PlayerGameStat"("playerId", "gameSlug", rounds, "firstPlayedAt", "lastPlayedAt") values ($1, $2, $3, now(), now())`, [id(p), slug, rounds]);
    await add(1, 'big', 700);
    await add(2, 'big', 300);
    await add(1, 'small', 999);
    assert.deepEqual(await prisma.$queryRawUnsafe(counts.PLAY_COUNTS_SQL, 1000), [{ gameSlug: 'big', rounds: 1000 }]);
    assert.equal(playsText(77_249, 'vi'), '77,2K');
    assert.equal(playsText(77_299, 'en'), '77.2K');
    assert.equal(playsText(1000, 'vi'), '1K');
    assert.equal(playsText(999_999, 'vi'), '999,9K');
    assert.equal(playsText(1_250_000, 'vi'), '1,2M');
    assert.equal(playsText(999, 'vi'), null);
    assert.equal(playsText(undefined, 'vi'), null);
});
