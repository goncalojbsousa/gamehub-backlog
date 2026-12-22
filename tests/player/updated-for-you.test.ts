/**
 * Kệ "Có bản mới cho bạn" and "Người chơi cũ quay lại"
 * (docs/nghiep-vu/71-ke-co-ban-moi.md): the four conditions as plain functions,
 * then the two queries as Prisma sends them, on a Postgres with every migration
 * replayed (PGlite over a local socket). The SQL is checked against `qualifies`.
 */
import { after, before, beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer, type AddressInfo } from 'node:net';
import type { PGlite } from '@electric-sql/pglite';
import type { PGLiteSocketServer } from '@electric-sql/pglite-socket';
import { OWN_NOTE_MAX, UPDATED_MAX, cardNote, daysAgo, qualifies, reallyPlayed, sortCards, type PlayStat, type UpdateFacts } from '../../src/lib/shelves/updated-for-you-rules';
import type { ShelfCatalogue, UpdatedRow } from '../../src/lib/shelves/updated-for-you';
import { ownGames } from '../../src/data/own-games';

const DAY = 86_400_000;
const NOW = new Date('2026-12-22T05:00:00Z');
const ago = (days: number) => new Date(NOW.getTime() - days * DAY);

// ---------------------------------------------------------------- plain rules

const stat = (o: Partial<PlayStat> = {}): PlayStat => ({ rounds: 5, playMs: 0, favorite: false, lastPlayedAt: ago(10), ...o });
const facts = (o: Partial<UpdateFacts> = {}): UpdateFacts => ({ liveAt: ago(2), hasNote: true, devlogAt: null, shown: true, ...o });

test('condition 1: two rounds, three minutes or a favourite', () => {
    assert.equal(reallyPlayed({ rounds: 1, playMs: 179_999, favorite: false }), false);
    assert.equal(reallyPlayed({ rounds: 2, playMs: 0, favorite: false }), true);
    assert.equal(reallyPlayed({ rounds: 0, playMs: 180_000, favorite: false }), true);
    assert.equal(reallyPlayed({ rounds: 0, playMs: 0, favorite: true }), true);
});

test('all four conditions are needed', () => {
    assert.equal(qualifies(stat(), facts(), NOW), true);
    assert.equal(qualifies(stat({ rounds: 1 }), facts(), NOW), false, 'barely opened');
    assert.equal(qualifies(stat(), facts({ liveAt: null }), NOW), false, 'no live build');
    assert.equal(qualifies(stat({ lastPlayedAt: ago(40) }), facts({ liveAt: ago(31) }), NOW), false, 'older than 30 days');
    assert.equal(qualifies(stat({ lastPlayedAt: ago(1) }), facts(), NOW), false, 'played the new version already');
    assert.equal(qualifies(stat(), facts({ hasNote: false }), NOW), false, 'nothing says what changed');
    assert.equal(qualifies(stat(), facts({ hasNote: false, devlogAt: ago(1) }), NOW), true, 'a devlog since');
    assert.equal(qualifies(stat(), facts({ hasNote: false, devlogAt: ago(11) }), NOW), false, 'a devlog already seen');
    assert.equal(qualifies(stat(), facts({ shown: false }), NOW), false, 'hidden or wrong age');
});

test('the card: one line of at most 80 characters, Vietnam days, newest eight', () => {
    assert.equal(cardNote('Thêm 5 màn Tết,\n chơi được hai người'), 'Thêm 5 màn Tết, chơi được hai người');
    const long = cardNote('Thêm màn mới '.repeat(20));
    assert.ok([...long].length <= 80 && long.endsWith('…'));
    // 23:30 in Vietnam is yesterday half an hour past midnight.
    assert.equal(daysAgo('2026-12-21T16:30:00Z', new Date('2026-12-21T17:30:00Z')), 1);
    assert.equal(daysAgo('2026-12-21T17:30:00Z', new Date('2026-12-22T16:00:00Z')), 0);
    const cards = Array.from({ length: 12 }, (_, i) => ({ liveAt: ago(i).toISOString() })).reverse();
    assert.deepEqual(sortCards(cards), [...cards].reverse().slice(0, UPDATED_MAX));
});

test('own games: updatedOn and updateNote come together, with a time zone and a short note', () => {
    for (const g of ownGames) {
        assert.equal(Boolean(g.updatedOn), Boolean(g.updateNote), g.id);
        if (!g.updatedOn || !g.updateNote) continue;
        assert.match(g.updatedOn, /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\+07:00$/, g.id);
        for (const note of [g.updateNote.vi, g.updateNote.en]) assert.ok(note.trim() && [...note].length <= OWN_NOTE_MAX, g.id);
    }
});

// ------------------------------------------------------------- the two queries

let db: PGlite;
let server: PGLiteSocketServer;
let prisma: typeof import('../../src/lib/prisma').prisma;
let shelf: typeof import('../../src/lib/shelves/updated-for-you');
let returns: typeof import('../../src/lib/studio/build-return');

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
    // Rows are written in the state a test needs; the status chart has its own test (game_builds.test.sql).
    await db.exec(`set session_replication_role = replica`);
    const port = await freePort();
    server = new Server({ db, port, host: '127.0.0.1' });
    await server.start();
    process.env.DATABASE_URL = process.env.DIRECT_URL = `postgresql://postgres:postgres@127.0.0.1:${port}/postgres?sslmode=disable&connection_limit=1`;
    ({ prisma } = await import('../../src/lib/prisma'));
    shelf = await import('../../src/lib/shelves/updated-for-you');
    returns = await import('../../src/lib/studio/build-return');
});
after(async () => {
    await prisma?.$disconnect();
    await server?.stop();
    await db?.close();
});
beforeEach(async () => {
    if (db) await db.exec(`delete from "PlayerGameDay"; delete from "PlayerGameStat"; delete from "GameDevlog"; delete from "GameBuild"; delete from "CatalogGame"; delete from "GameSubmission"; delete from "Player"; delete from "User"`);
});

const uuid = (n: number) => `d7100000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const STUDIO = uuid(900);
const ME = uuid(1);
const PASS = '{"legal":"pass","safety":"pass","fair":"pass","tech":"pass"}';

interface Build {
    number: number;
    status: string;
    liveAt: Date;
    note?: string;
}

async function game(n: number, builds: Build[], { active = true, studio = STUDIO } = {}): Promise<string> {
    const slug = `st-d71000${String(n).padStart(2, '0')}`;
    const sub = uuid(100 + n);
    await db.query(
        `insert into "GameSubmission"(id, "studioId", "submittedById", title, "playUrl", category, description, status, "qaGates", "gameSlug")
         values ($1, $2, $3, $4, 'https://example.com/v1', 'puzzle', 'Mô tả đủ hai mươi ký tự cho game.', 'APPROVED', $5, $6)`,
        [sub, studio, uuid(901), `Game ${n}`, PASS, slug],
    );
    await db.query(
        `insert into "CatalogGame"(slug, "submissionId", "studioId", title, url, description, category, active, "trialEndsAt")
         values ($1, $2, $3, $4, 'https://example.com/v1', 'Mô tả đủ hai mươi ký tự cho game.', 'puzzle', $5, now() + interval '30 days')`,
        [slug, sub, studio, `Game ${n}`, active],
    );
    for (const b of builds)
        await db.query(
            `insert into "GameBuild"("submissionId", number, version, "changeNote", "playUrl", status, "qaGates", "studioOkAt", "liveAt", "reviewerNote")
             values ($1, $2, $3, $4, 'https://example.com/v', $5, $6, $7, $7, 'Ghi chú của người kiểm tra')`,
            [sub, b.number, `1.${b.number}`, b.note ?? (b.number === 1 ? '-' : `Bản số ${b.number}`), b.status, PASS, b.liveAt],
        );
    return slug;
}

async function play(slug: string, o: Partial<PlayStat> = {}, player = ME) {
    const s = stat(o);
    await db.query(`insert into "Player"(id, "secretHash") values ($1, repeat('a', 64)) on conflict do nothing`, [player]);
    await db.query(
        `insert into "PlayerGameStat"("playerId", "gameSlug", rounds, "playMs", favorite, "firstPlayedAt", "lastPlayedAt") values ($1, $2, $3, $4, $5, $6, $6)`,
        [player, slug, s.rounds, s.playMs, s.favorite, s.lastPlayedAt],
    );
}

const devlog = (slug: string, at: Date, status = 'PUBLISHED') =>
    db.query(`insert into "GameDevlog"("gameSlug", "studioId", body, status, "publishedAt", "reviewedAt") values ($1, $2, 'Nhật ký: thêm nhạc nền mới', $3, $4, $4)`, [slug, STUDIO, status, at]);

const rows = (ids = [ME], own: ReturnType<typeof shelf.ownUpdates> = []) => prisma.$queryRawUnsafe<UpdatedRow[]>(shelf.UPDATED_SQL, ...shelf.updatedParams(ids, NOW, own));
const slugs = async (...a: Parameters<typeof rows>) => (await rows(...a)).map((r) => r.slug);
const V1: Build = { number: 1, status: 'RETIRED', liveAt: ago(60) };
const V2: Build = { number: 2, status: 'LIVE', liveAt: ago(2) };

test('the SQL agrees with the rule, for every mix of play, date and note', async () => {
    const plays = [{ rounds: 1 }, { rounds: 2 }, { rounds: 0, playMs: 180_000 }, { rounds: 0, favorite: true }, { lastPlayedAt: ago(1) }, { lastPlayedAt: ago(40) }];
    const lives = [ago(2), ago(35), new Date(NOW.getTime() + DAY)];
    let n = 0;
    const expected: string[] = [];
    for (const p of plays)
        for (const liveAt of lives)
            for (const note of ['Thêm màn mới', '-']) {
                const slug = await game(n++, [V1, { ...V2, liveAt, note }]);
                await play(slug, p);
                if (qualifies(stat(p), facts({ liveAt, hasNote: note !== '-' }), NOW)) expected.push(slug);
            }
    assert.ok(expected.length > 2 && expected.length < n);
    assert.deepEqual((await slugs()).sort(), expected.sort());
});

test('the game leaves the shelf once the new version has been played', async () => {
    const slug = await game(1, [V1, V2]);
    await play(slug);
    const [row] = await rows();
    assert.deepEqual([row.slug, row.note, new Date(row.liveAt).getTime()], [slug, 'Bản số 2', V2.liveAt.getTime()]);
    await db.query(`update "PlayerGameStat" set "lastPlayedAt" = $1`, [ago(1)]);
    assert.deepEqual(await slugs(), []);
});

test('a build put back by a rollback is not new, even with a devlog; the next update is', async () => {
    const slug = await game(1, [V1, { number: 2, status: 'LIVE', liveAt: ago(1) }, { number: 3, status: 'ROLLED_BACK', liveAt: ago(3) }]);
    await play(slug);
    await devlog(slug, ago(1));
    assert.deepEqual(await slugs(), []);
    const next = await game(2, [V1, { number: 2, status: 'ROLLED_BACK', liveAt: ago(5) }, { number: 3, status: 'LIVE', liveAt: ago(1) }]);
    await play(next);
    assert.deepEqual(await slugs(), [next]);
});

test('a devlog published since the last play stands in for a missing note', async () => {
    const [seen, fresh, pending] = [await game(1, [V1, { ...V2, note: '-' }]), await game(2, [V1, { ...V2, note: '-' }]), await game(3, [V1, { ...V2, note: '-' }])];
    for (const s of [seen, fresh, pending]) await play(s);
    await devlog(seen, ago(11));
    await devlog(fresh, ago(1));
    await devlog(pending, ago(1), 'PENDING');
    assert.deepEqual((await rows()).map((r) => [r.slug, r.note]), [[fresh, 'Nhật ký: thêm nhạc nền mới']]);
});

test('a game off the shelf is left out; an account counts all its devices; others never leak in', async () => {
    await play(await game(1, [V1, V2], { active: false }));
    const shared = await game(2, [V1, V2]);
    await play(shared, { rounds: 1 });
    await play(shared, { rounds: 1 }, uuid(2));
    await play(await game(3, [V1, V2]), {}, uuid(3));
    assert.deepEqual(await slugs([ME]), []);
    assert.deepEqual(await slugs([ME, uuid(2)]), [shared]);
    // Played the new version on the other device.
    await db.query(`update "PlayerGameStat" set "lastPlayedAt" = $1 where "playerId" = $2`, [ago(1), uuid(2)]);
    assert.deepEqual(await slugs([ME, uuid(2)]), []);
});

test('an own game shows from its updatedOn, with its own note', async () => {
    const own = [
        { id: 'g9k-2048', at: ago(2).toISOString(), vi: 'Thêm bàn mới', en: 'New boards' },
        { id: 'g9k-tinh-nham', at: ago(31).toISOString(), vi: 'Cũ', en: 'Old' },
    ];
    await play('g9k-2048');
    await play('g9k-tinh-nham', { lastPlayedAt: ago(50) });
    const found = await rows([ME], own);
    assert.deepEqual(found.map((r) => r.slug), ['g9k-2048']);
    const { getPlayComboGame } = await import('../../src/data/playcombo-games');
    const [card] = shelf.toCards(found, 12, { games: { get: getPlayComboGame }, hidden: [], ratings: {} }, own);
    assert.deepEqual([card.note, card.noteEn, card.liveAt], ['Thêm bàn mới', 'New boards', own[0].at]);
});

test('condition 4: hidden, wrong age and home-excluded games never become cards', () => {
    const list = ['st-a', 'st-hidden', 'st-16', 'st-gone', 'ludo-legend'];
    const cat: ShelfCatalogue = {
        games: { get: (id) => (id === 'st-gone' ? undefined : { id, title: id, url: 'https://example.com', image: '', description: 'secret', category: 'puzzle' }) },
        hidden: ['st-hidden'],
        ratings: { 'st-16': '16+' },
    };
    const found = list.map((slug) => ({ slug, liveAt: ago(1), note: 'Thêm màn' }));
    const ids = (birthYear: number | null) => shelf.toCards(found, shelf.shelfAge(birthYear), cat, []).map((c) => c.id);
    assert.deepEqual(ids(null), ['st-a'], 'guest: as the home page');
    assert.deepEqual(ids(1990), ['st-a', 'st-16']);
    assert.deepEqual(shelf.toCards([], 12, cat, []), [], 'nothing new, no shelf');
});

test('the whole read runs for a player with nothing new', async () => {
    await play(await game(1, [V1, V2]), { lastPlayedAt: ago(1) }, uuid(50));
    assert.deepEqual(await shelf.updatedForYou([uuid(50)], null, NOW), []);
});

// ---------------------------------------------------- "Người chơi cũ quay lại"

/** Days are offsets from the live day, 2026-12-01 in Vietnam. `into`: an old device merged into that player of the same account. */
async function days(slug: string, player: number, offsets: number[], user: string | null = null, into: number | null = null) {
    await db.query(
        `insert into "Player"(id, "userId", status, "secretHash", "mergedIntoId", "mergedAt")
         values ($1, $2::uuid, $3, case when $2::uuid is null then repeat('a', 64) end, $4::uuid, case when $4::uuid is not null then now() end)`,
        [uuid(player), user, into ? 'MERGED' : user ? 'LINKED' : 'GUEST', into && uuid(into)],
    );
    for (const o of offsets) await db.query(`insert into "PlayerGameDay"("playerId", "gameSlug", day) values ($1, $2, '2026-12-01'::date + $3::int)`, [uuid(player), slug, o]);
}
// 00:30 on 1 December in Vietnam, still 30 November in UTC.
const LIVE = new Date('2026-11-30T17:30:00Z');

test('earlier players who came back within 14 days, an account once', async () => {
    const slug = await game(1, [V1, { number: 2, status: 'LIVE', liveAt: LIVE }]);
    for (let i = 0; i < 9; i++) await days(slug, 200 + i, [-3]); // never back
    await days(slug, 220, [-1, 0]); // back on the day itself
    await days(slug, 221, [-20, 13]); // last day that counts
    await days(slug, 222, [-20, 14]); // one day late
    await days(slug, 223, [0, 1, 2]); // new player, not an earlier one
    await days(slug, 224, [-5], uuid(950)); // one account, two devices
    await days(slug, 225, [2], uuid(950), 224);
    const [r, ...rest] = await returns.buildReturns([STUDIO], '2026-12-22');
    assert.equal(rest.length, 0, 'build 1 is not an update');
    assert.deepEqual(r, { slug, title: 'Game 1', number: 2, version: '1.2', liveDay: '2026-12-01', lastDay: '2026-12-14', counting: false, before: 13, back: 3 });
    assert.equal((await returns.buildReturns([STUDIO], '2026-12-14'))[0].counting, true);
    assert.equal((await returns.buildReturns([STUDIO], '2026-12-15'))[0].counting, false);
});

test('under 10 earlier players there is no number; other studios and restored builds are left out', async () => {
    const few = await game(1, [V1, { number: 2, status: 'LIVE', liveAt: LIVE }]);
    for (let i = 0; i < 9; i++) await days(few, 200 + i, [-3, 1]);
    await game(2, [V1, { number: 2, status: 'LIVE', liveAt: LIVE }], { studio: uuid(999) });
    const back = await game(3, [V1, { number: 2, status: 'LIVE', liveAt: ago(5) }, { number: 3, status: 'ROLLED_BACK', liveAt: ago(6) }]);
    const found = await returns.buildReturns([STUDIO], '2026-12-22');
    assert.deepEqual(found.map((r) => [r.slug, r.number, r.before, r.back]), [[back, 3, null, null], [few, 2, null, null]]);
    assert.deepEqual(await returns.buildReturns([], '2026-12-22'), []);
});
