// Soát logic 23/12/2026 (docs/bao-cao/test-logic-2026-12-23.md): the server code on a Postgres with every migration replayed.
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer, type AddressInfo } from 'node:net';
import { randomUUID } from 'node:crypto';
import type { PGlite } from '@electric-sql/pglite';
import type { PGLiteSocketServer } from '@electric-sql/pglite-socket';
import { syncEventSchema } from '../../src/lib/player/schema';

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

before(async () => {
    const { migratedDb } = await import('../../tools/db-test/migrated-db.mjs');
    const { PGLiteSocketServer: Server } = await import('@electric-sql/pglite-socket');
    db = (await migratedDb()).db;
    const port = await freePort();
    server = new Server({ db, port, host: '127.0.0.1' });
    await server.start();
    process.env.DATABASE_URL = process.env.DIRECT_URL = `postgresql://postgres:postgres@127.0.0.1:${port}/postgres?sslmode=disable&connection_limit=1`;
    ({ prisma } = await import('../../src/lib/prisma'));
});
after(async () => {
    await prisma?.$disconnect();
    await server?.stop();
    await db?.close();
});

async function account(username: string, name: string | null, birthYear: number | null = 1990): Promise<{ userId: string; playerId: string }> {
    const userId = randomUUID();
    const playerId = randomUUID();
    await db.query(`insert into "User"(id, name, email, username, "birthYear") values ($1, $2, $3, $4, $5)`, [userId, name, `${userId}@example.com`, username, birthYear]);
    await db.query(`insert into "Player"(id, status, "userId", "linkedAt") values ($1, 'LINKED', $2, now())`, [playerId, userId]);
    return { userId, playerId };
}
const guest = async () => {
    const id = randomUUID();
    await db.query(`insert into "Player"(id, status, "secretHash") values ($1, 'GUEST', repeat('a', 64))`, [id]);
    return id;
};
const ingest = async (playerId: string, events: object[]) =>
    (await db.query<{ r: { accepted: string[] } }>(`select app_private.ingest_events($1, $2::jsonb) r`, [playerId, JSON.stringify(events)])).rows[0].r;
const event = (playerId: string, body: object, daysAgo = 0) => ({
    clientEventId: randomUUID(),
    originPlayerId: playerId,
    occurredAt: new Date(Date.now() - daysAgo * 86_400_000).toISOString(),
    ...body,
});
const round = (playerId: string, daysAgo = 0) => event(playerId, { kind: 'play', type: 'ROUND_END', gameSlug: 'g9k-2048', score: 10 }, daysAgo);

test('a share link shows the chosen nickname, never the email an old account was named after', async () => {
    const { createShareLink, readShare } = await import('../../src/lib/share/server');
    const share = async (username: string, name: string | null, birthYear: number | null = 1990) => {
        const { playerId } = await account(username, name, birthYear);
        const code = randomUUID().replace(/-/g, '').slice(0, 10);
        assert.equal((await createShareLink(playerId, { code, kind: 'GAME', channel: 'zalo', gameSlug: 'g9k-2048' })).ok, true);
        return (await readShare(code))?.nickname;
    };
    assert.equal(await share('be.lan@gmail.com', null), null);
    assert.equal(await share('tran-thi-lan', 'Trần Thị Lan'), null);
    assert.equal(await share('SaoBang_9', 'Trần Thị Lan'), 'SaoBang_9');
    // V-21: under 18, or no birth year yet: no name, as on the board.
    assert.equal(await share('BeSao_9', null, new Date().getFullYear() - 12), null);
    assert.equal(await share('ChuaRo_9', null, null), null);
});

test('half an emoji in one event no longer blocks the outbox', async () => {
    const id = await guest();
    const raw = event(id, { kind: 'track', name: 'plan_stage_done', props: { term: `${'a'.repeat(199)}😀`.slice(0, 200) } });
    await assert.rejects(ingest(id, [raw]), /json/i, 'Postgres refuses it as sent');
    assert.equal((await ingest(id, [syncEventSchema.parse(raw), round(id)])).accepted.length, 2);
});

test('sending the same batch again changes nothing', async () => {
    const id = await guest();
    const batch = [round(id), round(id), event(id, { kind: 'play', type: 'PLAY_TIME', gameSlug: 'g9k-2048', durationMs: 60_000 })];
    const state = async () => (await db.query(`select s.rounds, s."playMs"::int ms, p."totalXp" xp from "PlayerGameStat" s join "PlayerProgress" p using ("playerId") where "playerId" = $1`, [id])).rows;
    await ingest(id, batch);
    const once = await state();
    await ingest(id, batch);
    assert.deepEqual(await state(), once);
});

test('the streak a player and their group see ends when they stop playing', async () => {
    const { progressSnapshot } = await import('../../src/lib/player/store');
    const id = await guest();
    await db.query(`insert into "PlayerProgress"("playerId", "currentStreak", "longestStreak", "lastActiveDay") values ($1, 11, 11, (now() at time zone 'Asia/Ho_Chi_Minh')::date - 10)`, [id]);
    const s = await progressSnapshot(id);
    assert.deepEqual([s.currentStreak, s.longestStreak], [0, 11]);
});

test('soft launch: the return day that ends today is not counted yet', async () => {
    const { softLaunchBoard } = await import('../../src/lib/expert/soft-launch');
    const slug = 'st-audit001';
    const { rows } = await db.query<{ id: string }>(`insert into "Studio"(name, "contactEmail") values ('Audit', 'a@example.com') returning id`);
    await db.query(`insert into "CatalogGame"(slug, "studioId", title, url, description, category, "trialEndsAt") values ($1, $2, 'Audit', 'https://example.com/g', 'x', 'puzzle', now() + interval '30 days')`, [slug, rows[0].id]);
    // 7 days ago: 200 new players, 100 came back the next day. Yesterday: 100 new, nobody back yet (today is not over).
    await db.query(`create temp table a as select gen_random_uuid() id, case when n <= 200 then 7 else 1 end ago, n <= 100 back from generate_series(1, 300) n`);
    await db.query(`insert into "Player"(id, status, "secretHash") select id, 'GUEST', repeat('a', 64) from a`);
    await db.query(`insert into "PlayerGameStat"("playerId", "gameSlug", rounds, "firstPlayedAt", "lastPlayedAt") select id, 'st-audit001', 1, now() - ago * interval '1 day', now() - ago * interval '1 day' from a`);
    const days = `select id, (now() at time zone 'Asia/Ho_Chi_Minh')::date - ago d from a union all select id, (now() at time zone 'Asia/Ho_Chi_Minh')::date - ago + 1 from a where back`;
    await db.query(`insert into "PlayerGameDay"("playerId", "gameSlug", day, rounds) select id, 'st-audit001', d, 1 from (${days}) x`);
    await db.query(`insert into "PlayEvent"("clientEventId", "playerId", "originPlayerId", type, "gameSlug", day, "occurredAt") select gen_random_uuid(), id, id, 'GAME_LOAD', 'st-audit001', d, d from (${days}) x`);
    const board = await softLaunchBoard(slug, 'Audit', new Date(Date.now() - 7 * 86_400_000));
    assert.equal(board.enoughPlayers, true, `${board.plays} plays, ${board.daysRunning} days`);
    assert.equal(board.players, 300, 'today and yesterday count for the sample');
    // Counting today: D1 100/300 = 33% and D7 0% (the board would refuse EXPAND).
    assert.deepEqual([board.metrics.d1Pct, board.metrics.d7Pct], [50, null]);
});

test('a guess stays right, and its frame stays, long after the event', async () => {
    const { awardedGroups } = await import('../../src/lib/astro/server');
    const { playerId } = await account('AstroOne', null);
    const g = (await db.query<{ id: string }>(`insert into "FriendGroup"(name, "ownerPlayerId") values ('A', $1) returning id`, [playerId])).rows[0].id;
    await db.query(`alter table "AstroGuess" disable trigger user`);
    await db.query(`alter table "AstroEvent" disable trigger user`);
    await db.query(`insert into "AstroEvent" select (jsonb_populate_record(null::"AstroEvent", jsonb_build_object('id', 'parade-20270217', 'kind', 'parade', 'at', '2027-02-17T06:29:11Z', 'startsAt', '2027-02-17T06:19:11Z', 'endsAt', '2027-02-17T06:39:11Z', 'big', true, 'bodies', array['venus','mars'], 'createdAt', now()))).* on conflict do nothing`);
    await db.query(`insert into "AstroChallenge"("eventId", planets, "opensAt", deadline, "answerAt") values ('parade-20270217', array['venus','mars'], '2026-12-16Z', '2027-02-15T06:29:11Z', '2027-02-17T06:29:11Z')`);
    await db.query(`insert into "AstroGuess" select (jsonb_populate_record(null::"AstroGuess", jsonb_build_object('eventId', 'parade-20270217', 'groupId', $1::text, 'playerId', $2::text, 'guessAt', '2027-02-17T09:00:00Z', 'updatedAt', now(), 'createdAt', now()))).*`, [g, playerId]);
    assert.equal((await awardedGroups([g], new Date('2027-02-01T00:00:00Z'))).has(g), false, 'not told before the deadline');
    assert.equal((await awardedGroups([g], new Date('2027-02-18T00:00:00Z'))).has(g), true);
    assert.equal((await awardedGroups([g], new Date('2027-06-01T00:00:00Z'))).has(g), true, 'still there months later');
});

test('merging a guest pays "first time in this game" once', async () => {
    const { userId, playerId } = await account('MergeOne', null);
    const g = await guest();
    for (const p of [playerId, g]) await ingest(p, [event(p, { kind: 'play', type: 'GAME_LOAD', gameSlug: 'g9k-2048' })]);
    await db.query(`select app_private.link_player($1, $2)`, [g, userId]);
    const xp = (await db.query<{ xp: number }>(`select sum(xp)::int xp from "XpLedgerEntry" where "playerId" = $1`, [playerId])).rows[0].xp;
    assert.equal(xp, 5);
});

test('a 7-day streak pays once, also when an older day syncs later', async () => {
    const id = await guest();
    await ingest(id, [6, 5, 4, 3, 2, 1, 0].map((d) => round(id, d)));
    await ingest(id, [round(id, 7)]);
    const n = (await db.query<{ n: number }>(`select count(*)::int n from "XpLedgerEntry" where "playerId" = $1 and "eventType" = 'STREAK_MILESTONE'`, [id])).rows[0].n;
    assert.equal(n, 1);
});

test('a phone set back a day files its play under today; a late offline batch keeps its own days', async () => {
    const { correctSkew } = await import('../../src/lib/player/skew');
    const id = await guest();
    const DAY = 86_400_000;
    const days = async () =>
        (await db.query<{ ago: number; ms: number }>(`select (now() at time zone 'Asia/Ho_Chi_Minh')::date - day ago, "playMs"::int ms from "PlayerDay" where "playerId" = $1 order by 1`, [id])).rows.map((r) => [r.ago, r.ms]);
    const play = (daysAgo: number) => event(id, { kind: 'play', type: 'PLAY_TIME', gameSlug: 'g9k-2048', durationMs: 60_000 }, daysAgo);
    await ingest(id, correctSkew([play(1)], new Date(Date.now() - DAY).toISOString()));
    assert.deepEqual(await days(), [[0, 60_000]]);
    await ingest(id, correctSkew([play(20)], new Date().toISOString()));
    assert.deepEqual(await days(), [[0, 60_000], [20, 60_000]]);
});

test('the one-time rename: emails and real names become neutral, chosen names stay, running it twice changes nothing', async () => {
    const { readFileSync } = await import('node:fs');
    const sql = readFileSync('prisma/migrations/20270126090000_logic_audit_fixes/migration.sql', 'utf8');
    const NEUTRAL = /^player-[a-z0-9]{8}$/;
    const made: [string, string, string | null][] = [
        ['email', 'le.an+1@gmail.com', null],
        ['empty', '', '李小龙'],
        ['name', 'nguyen-van-an', 'Nguyễn Văn An'],
        ['name with a number', 'dang-thi-hoa12', 'Đặng Thị Hoà'],
        ['accents of every kind', 'to-uyen-nhi-ky-duyen', 'Tố Uyên  Nhị Kỳ Duyên'],
        ['decomposed letters', 'pham-duc', 'Phạm Đức'.normalize('NFD')],
        ['french', 'francois-noel', 'François Noël'],
    ];
    const kept: [string, string, string | null][] = [
        ['chosen', 'SaoBang_99', 'Nguyễn Văn An'],
        ['no name', 'be-sao', null],
        ['starts like the name, goes on', 'an-pro', 'An'],
        ['chosen in the settings though it is the name', 'tran-binh', 'Trần Bình'],
        ['already neutral', 'player-abcd2345', 'Player'],
    ];
    const ids = new Map<string, string>();
    for (const [what, username, name] of [...made, ...kept]) ids.set(what, (await account(username, name)).userId);
    await db.query(`insert into "UserLog"(action, "userId", "oldValue", "newValue") values ('USERNAME_CHANGE', $1, 'x', 'tran-binh')`, [ids.get('chosen in the settings though it is the name')]);
    const now = async (what: string) => (await db.query<{ u: string }>(`select username u from "User" where id = $1`, [ids.get(what)])).rows[0].u;
    await db.exec(sql);
    const first = new Map<string, string>();
    for (const [what] of made) {
        first.set(what, await now(what));
        assert.match(first.get(what)!, NEUTRAL, what);
    }
    assert.equal(new Set(first.values()).size, made.length);
    for (const [what, username] of kept) assert.equal(await now(what), username, what);
    await db.exec(sql);
    for (const [what] of made) assert.equal(await now(what), first.get(what), what);
});
