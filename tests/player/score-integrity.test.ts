// Chống gian lận điểm (docs/nghiep-vu/115-chong-gian-lan-diem.md): each rule on a Postgres with every migration replayed.
import { after, before, beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer, type AddressInfo } from 'node:net';
import { randomUUID } from 'node:crypto';
import type { PGlite } from '@electric-sql/pglite';
import type { PGLiteSocketServer } from '@electric-sql/pglite-socket';

const GAME = 'g9k-2048';
let db: PGlite;
let server: PGLiteSocketServer;
let prisma: typeof import('../../src/lib/prisma').prisma;
let me: string;

const freePort = () =>
    new Promise<number>((resolve, reject) => {
        const s = createServer().once('error', reject);
        s.listen(0, '127.0.0.1', () => {
            const { port } = s.address() as AddressInfo;
            s.close(() => resolve(port));
        });
    });
const guest = async () => {
    const id = randomUUID();
    await db.query(`insert into "Player"(id, status, "secretHash") values ($1, 'GUEST', repeat('a', 64))`, [id]);
    return id;
};

before(async () => {
    const { migratedDb } = await import('../../tools/db-test/migrated-db.mjs');
    const { PGLiteSocketServer: Server } = await import('@electric-sql/pglite-socket');
    db = (await migratedDb()).db;
    const port = await freePort();
    server = new Server({ db, port, host: '127.0.0.1' });
    await server.start();
    process.env.DATABASE_URL = process.env.DIRECT_URL = `postgresql://postgres:postgres@127.0.0.1:${port}/postgres?sslmode=disable&connection_limit=1`;
    ({ prisma } = await import('../../src/lib/prisma'));
    await db.query(`delete from "DailyChallenge"`);
});
after(async () => {
    await prisma?.$disconnect();
    await server?.stop();
    await db?.close();
});
beforeEach(async () => {
    me = await guest();
    await db.query(`delete from "GamePaceLimit"`);
});

// Seconds back from now; every test plays within the last hours.
const T0 = Date.now() - 3 * 3_600_000;
type Row = { clientEventId: string; originPlayerId: string; occurredAt: string; kind: 'play'; type: string; gameSlug: string; score?: number; durationMs?: number };
const at = (s: number, type: string, more: Partial<Row> = {}): Row => ({
    clientEventId: randomUUID(),
    originPlayerId: me,
    occurredAt: new Date(T0 + s * 1000).toISOString(),
    kind: 'play',
    type,
    gameSlug: GAME,
    ...more,
});
const start = (s: number, more: Partial<Row> = {}) => at(s, 'ROUND_START', more);
const end = (s: number, score: number, more: Partial<Row> = {}) => at(s, 'ROUND_END', { score, ...more });
const send = async (events: Row[], player = me) =>
    (await db.query<{ r: { accepted: string[]; rejected: unknown[] } }>(`select app_private.ingest_events($1, $2::jsonb) r`, [player, JSON.stringify(events)])).rows[0].r;
const flags = async (e: Row) => (await db.query<{ flags: number }>(`select flags from "PlayEvent" where "clientEventId" = $1`, [e.clientEventId])).rows[0].flags;
const best = async (player = me, game = GAME) =>
    (await db.query<{ b: number | null }>(`select "bestScore"::int b from "PlayerGameStat" where "playerId" = $1 and "gameSlug" = $2`, [player, game])).rows[0]?.b ?? null;
const board = async (from = 'date_trunc(\'week\', now() at time zone \'Asia/Ho_Chi_Minh\')::date - 7') =>
    (await db.query<{ id: string; score: number }>(`select "playerId" id, score::int from app_private.leaderboard_scores($1, ${from}, (now() at time zone 'Asia/Ho_Chi_Minh')::date)`, [GAME])).rows;
const xp = async (type: string) => (await db.query<{ n: number }>(`select count(*)::int n from "XpLedgerEntry" where "playerId" = $1 and "eventType" = $2`, [me, type])).rows[0].n;
const ceiling = (perSecond: number, minScore = 100) =>
    db.query(`insert into "GamePaceLimit" values ($1, $2, $3, 100, now()::date)`, [GAME, perSecond, minScore]);

test('a round with its start goes on the board, and the server times it', async () => {
    const e = end(90, 500);
    await send([start(0), e]);
    assert.equal(await flags(e), 0);
    assert.equal(await best(), 500);
    assert.ok((await board()).some((r) => r.id === me && r.score === 500));
    const { rows } = await db.query<{ roundMs: number; durationMs: number | null }>(`select "roundMs", "durationMs" from "PlayEvent" where "clientEventId" = $1`, [e.clientEventId]);
    // The jam boards add durationMs up as play time: the round's length must not land there.
    assert.deepEqual(rows[0], { roundMs: 90_000, durationMs: null });
});

test('a score with no round start stays off the board, is kept, and nobody is told', async () => {
    const e = end(90, 500);
    const answer = await send([e]);
    assert.deepEqual(answer, { accepted: [e.clientEventId], rejected: [] }, 'the answer is the same as for any score');
    assert.equal(await flags(e), 2 | 8);
    assert.equal(await best(), null);
    assert.equal((await board()).some((r) => r.id === me), false);
    const { rows } = await db.query<{ score: number }>(`select score::int from "PlayEvent" where "clientEventId" = $1`, [e.clientEventId]);
    assert.equal(rows[0].score, 500);
    assert.equal(await xp('ROUND_FINISHED'), 1);
});

test('only our own games must send a start', async () => {
    const e = end(90, 500, { gameSlug: 'some-studio-game' });
    await send([e]);
    assert.equal(await flags(e), 0);
    assert.equal(await best(me, 'some-studio-game'), 500);
});

test('a start the network brings late puts the score back, challenge included', async () => {
    const owner = await guest();
    const code = randomUUID().replace(/-/g, '').slice(0, 10);
    await db.query(`insert into "ShareLink"(code, kind, "creatorPlayerId", channel, "gameSlug", score, "expiresAt") values ($1, 'CHALLENGE', $2, 'zalo', $3, 400, now() + interval '7 days')`, [code, owner, GAME]);
    await db.query(`insert into "ChallengeAttempt"("shareCode", "playerId", "firstAt") values ($1, $2, $3)`, [code, me, new Date(T0 - 1000).toISOString()]);
    const e = end(90, 500);
    await send([e]);
    assert.equal(await best(), null);
    await send([start(0)]);
    assert.equal(await flags(e), 0);
    assert.equal(await best(), 500);
    assert.ok((await board()).some((r) => r.id === me && r.score === 500));
    const { rows } = await db.query<{ b: number; rounds: number }>(`select "bestScore"::int b, rounds from "ChallengeAttempt" where "playerId" = $1`, [me]);
    assert.deepEqual(rows[0], { b: 500, rounds: 1 });
});

test('start and end in the same millisecond count, whichever comes first in the batch', async () => {
    const e = end(5, 70);
    await send([e, start(5)]);
    assert.equal(await flags(e), 0);
    assert.equal(await best(), 70);
});

test('too many points for the time played: off the board, no reward', async () => {
    await ceiling(100);
    const fine = end(10, 1000);
    const fast = end(30, 1001);
    await send([start(0), fine, start(20), fast]);
    assert.equal(await flags(fine), 0, 'exactly the ceiling is fine');
    assert.equal(await flags(fast), 2 | 16);
    assert.equal(await best(), 1000);
    assert.equal(await xp('PERSONAL_BEST'), 0);
});

test('a quick round below the score 99% of players reach is never too fast', async () => {
    await ceiling(1, 5000);
    const e = end(1, 5000);
    await send([start(0), e]);
    assert.equal(await flags(e), 0);
});

test('a round carried on from a save counts the play time of the earlier visits', async () => {
    await ceiling(1);
    const visits = [0, 300, 600, 900].map((s) => at(s, 'PLAY_TIME', { durationMs: 300_000 }));
    const e = end(5001, 1200);
    await send([...visits, start(5000), e]);
    assert.equal(await flags(e), 0);
    // The same play time does not carry a second score.
    const again = end(5003, 1200);
    await send([start(5002), again]);
    assert.equal(await flags(again), 2 | 16);
});

test('games where lower is better have no pace rule', async () => {
    await db.query(`insert into "GamePaceLimit" values ('g9k-sudoku', 0.0001, 1, 100, now()::date)`);
    const e = end(300, 300, { gameSlug: 'g9k-sudoku' });
    await send([start(0, { gameSlug: 'g9k-sudoku' }), e]);
    assert.equal(await flags(e), 0);
});

test('at most 30 scored rounds of one game in a minute; other games and offline batches are untouched', async () => {
    const rounds = Array.from({ length: 31 }, (_, i) => [start(i), end(i + 0.5, 100 + i)]).flat();
    await send(rounds);
    assert.equal(await flags(rounds[59]), 0);
    assert.equal(await flags(rounds[61]), 2 | 32);
    assert.equal(await best(), 129);
    const other = end(31.8, 7, { gameSlug: 'g9k-xep-chong' });
    await send([start(31, { gameSlug: 'g9k-xep-chong' }), other]);
    assert.equal(await flags(other), 0);
    // 45 rounds played offline over 45 minutes and sent at once.
    const offline = Array.from({ length: 45 }, (_, i) => [start(200 + i * 60), end(250 + i * 60, 200)]).flat();
    await send(offline);
    assert.equal(await flags(offline[89]), 0);
});

test('a round whose time is not known goes on no board', async () => {
    const e = end(-40 * 86_400, 900);
    await send([start(-40 * 86_400 - 60), e]);
    assert.equal(await flags(e), 1 | 2);
    assert.equal(await best(), null);
});

test('one account is one line on the week board: several days, and a guest merged on sign-in', async () => {
    const user = randomUUID();
    const account = randomUUID();
    await db.query(`insert into "User"(id, email) values ($1, $2)`, [user, `${user}@example.com`]);
    await db.query(`insert into "Player"(id, status, "userId", "linkedAt") values ($1, 'LINKED', $2, now())`, [account, user]);
    const by = (rows: Row[], id: string) => rows.map((r) => ({ ...r, originPlayerId: id }));
    await send(by([start(0), end(60, 300), start(-86_400), end(-86_340, 350)], account), account);
    await send([start(0), end(60, 420)]);
    await db.query(`select app_private.merge_player($1, $2)`, [me, account]);
    const rows = (await board()).filter((r) => r.id === account || r.id === me);
    assert.deepEqual(rows, [{ id: account, score: 420 }]);
    await assert.rejects(db.query(`insert into "Player"(id, status, "userId", "linkedAt") values ($1, 'LINKED', $2, now())`, [randomUUID(), user]));
});

test('a challenge link needs a score that may stand on the board', async () => {
    const { createShareLink } = await import('../../src/lib/share/server');
    const challenge = (score: number) => createShareLink(me, { code: randomUUID().replace(/-/g, '').slice(0, 10), kind: 'CHALLENGE', channel: 'zalo', gameSlug: GAME, score });
    await send([start(0), end(60, 300)]);
    const other = await guest();
    await send([{ ...end(60, 999_999), originPlayerId: other }], other);
    assert.equal((await challenge(300)).ok, true);
    assert.deepEqual(await challenge(999_999), { ok: false, error: 'share.score_unverified' });
    me = other;
    assert.deepEqual(await challenge(999_999), { ok: false, error: 'share.score_unverified' });
});

test('at most 30 new share links in ten minutes; a link already stored still answers', async () => {
    const { createShareLink, SHARE_LIMIT } = await import('../../src/lib/share/server');
    const codes = Array.from({ length: SHARE_LIMIT + 1 }, () => randomUUID().replace(/-/g, '').slice(0, 10));
    const link = (code: string) => createShareLink(me, { code, kind: 'GAME', channel: 'zalo', gameSlug: GAME });
    for (const code of codes.slice(0, SHARE_LIMIT)) assert.equal((await link(code)).ok, true);
    assert.deepEqual(await link(codes[SHARE_LIMIT]), { ok: false, error: 'share.too_many' });
    assert.equal((await link(codes[0])).ok, true);
    await db.query(`update "ShareLink" set "createdAt" = now() - interval '11 minutes' where "creatorPlayerId" = $1`, [me]);
    assert.equal((await link(codes[SHARE_LIMIT])).ok, true);
});
