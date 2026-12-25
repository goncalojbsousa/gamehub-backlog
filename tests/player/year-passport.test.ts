/**
 * Hộ chiếu Game9K (docs/nghiep-vu/136-ho-chieu-game9k.md): the numbers of the year, who may open one in a
 * group, no public sharing under 18, nothing that tells who the holder is. Runs the server code on a
 * Postgres with every migration replayed.
 */
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer, type AddressInfo } from 'node:net';
import { readFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import type { PGlite } from '@electric-sql/pglite';
import type { PGLiteSocketServer } from '@electric-sql/pglite-socket';
import { latestPassportYear, longestRun, passportOpen, passportSeason, type YearPassport } from '../../src/lib/year-passport/window';

let db: PGlite;
let server: PGLiteSocketServer;
let prisma: typeof import('../../src/lib/prisma').prisma;
let S: typeof import('../../src/lib/year-passport/server');

/** 27/12/2026 in Vietnam: the 2026 passport is open. */
const NOW = new Date('2026-12-27T05:00:00Z');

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
    S = await import('../../src/lib/year-passport/server');
});
after(async () => {
    await prisma?.$disconnect();
    await server?.stop();
    await db?.close();
});

interface Person { userId: string; playerId: string; username: string; name: string; email: string }
async function account(birthYear: number | null, open = false): Promise<Person> {
    const userId = randomUUID();
    const playerId = randomUUID();
    const p = { userId, playerId, username: `chosen-${userId.slice(0, 6)}`, name: `Real Name ${userId.slice(0, 4)}`, email: `${userId}@example.com` };
    await db.query(`insert into "User"(id, name, email, username, "birthYear", "isProfilePublic") values ($1, $2, $3, $4, $5, $6)`, [userId, p.name, p.email, p.username, birthYear, open]);
    await db.query(`insert into "Player"(id, status, "userId", "linkedAt") values ($1, 'LINKED', $2, now())`, [playerId, userId]);
    return p;
}
async function group(kind: 'FRIENDS' | 'FAMILY', ...people: Person[]): Promise<string> {
    const id = randomUUID();
    await db.query(`insert into "FriendGroup"(id, name, kind, "ownerPlayerId") values ($1, 'Nhóm', $2, $3)`, [id, kind, people[0].playerId]);
    for (const [i, p] of people.entries()) {
        await db.query(`insert into "FriendGroupMember"("groupId", "playerId", role, nickname, "joinedAt") values ($1, $2, $3, $4, '2026-01-01')`, [id, p.playerId, i ? 'MEMBER' : 'OWNER', `Bạn ${i}`]);
    }
    return id;
}
const played = (p: Person, day: string, slug: string, rounds: number, minutes: number, best: number | null = null) =>
    db.query(`insert into "PlayerGameDay"("playerId", day, "gameSlug", rounds, "playMs", "bestScore") values ($1, $2, $3, $4, $5, $6)`, [p.playerId, day, slug, rounds, minutes * 60_000, best]);
const day = (p: Person, d: string, challenge = false) =>
    db.query(`insert into "PlayerDay"("playerId", day, rounds, "challengeDoneAt") values ($1, $2, 1, $3)`, [p.playerId, d, challenge ? `${d}T05:00:00Z` : null]);
const xp = (p: Person, at: string, n: number, type = 'ROUND') =>
    db.query(`insert into "XpLedgerEntry"("playerId", "eventType", xp, "utcDay", "idempotencyKey", "createdAt") values ($1, $2, $3, $4::timestamptz::date, $5, $4::timestamptz)`, [p.playerId, type, n, at, randomUUID()]);
const code = async (run: Promise<unknown>) => run.then(() => 'ok', (e: { code?: string; message: string }) => e.code ?? e.message);

test('opens on 26/12 Vietnam time, is celebrated to 20/2 and never closes again', () => {
    const at = (iso: string) => new Date(iso);
    assert.equal(latestPassportYear(at('2026-12-25T16:59:00Z')), null);
    assert.equal(latestPassportYear(at('2026-12-25T17:00:00Z')), 2026);
    assert.equal(passportSeason(at('2027-02-20T12:00:00Z')), 2026);
    assert.equal(passportSeason(at('2027-02-21T12:00:00Z')), null);
    assert.equal(passportOpen(2026, at('2029-07-01T00:00:00Z')), true, 'an old passport still opens');
    assert.equal(passportOpen(2027, at('2027-06-01T00:00:00Z')), false);
    assert.equal(passportOpen(2025, at('2027-06-01T00:00:00Z')), false);
    assert.equal(passportOpen(NaN, NOW), false);
});

test('the longest run follows the site streak: one rest day a week, not counted', () => {
    assert.equal(longestRun([]), 0);
    assert.equal(longestRun(['2026-12-03', '2026-12-01', '2026-12-02', '2026-12-02']), 3);
    // Mon 7, Tue 8, (Wed 9 rests), Thu 10, (Fri 11: second rest of the week breaks it), Sat 12.
    assert.equal(longestRun(['2026-12-07', '2026-12-08', '2026-12-10', '2026-12-12']), 3);
    assert.equal(longestRun(['2026-12-07', '2026-12-10']), 1);
});

test('numbers of the year only, dice and removed games never shown, records are the holder’s own', async () => {
    const an = await account(1990);
    await played(an, '2026-12-01', 'g9k-2048', 4, 30, 900);
    await played(an, '2026-12-02', 'g9k-2048', 3, 30, 1200);
    await played(an, '2026-12-02', 'g9k-sudoku', 2, 20, 300);
    await played(an, '2026-12-03', 'g9k-sudoku', 1, 20, 240);
    await played(an, '2027-01-02', 'g9k-2048', 50, 90, 99_999);
    for (const [d, done] of [['2026-12-01', true], ['2026-12-02', false], ['2026-12-03', true], ['2027-01-02', true]] as const) await day(an, d, done);
    await xp(an, '2026-12-01T05:00:00Z', 450);
    await xp(an, '2026-12-02T05:00:00Z', 10, 'PERSONAL_BEST');
    await xp(an, '2027-01-02T05:00:00Z', 5000, 'PERSONAL_BEST');
    const p = await S.yearPassport(an.playerId, 2026, null, NOW);
    assert.deepEqual([p.rounds, p.gamesPlayed, p.daysPlayed, p.challengeDays, p.longestStreak, p.records, p.level], [10, 2, 3, 2, 3, 1, 3]);
    assert.deepEqual(p.topGames.map((g) => [g.slug, g.rounds, g.best]), [['g9k-2048', 7, 1200], ['g9k-sudoku', 3, 240]], 'sudoku: the shortest time');
    assert.deepEqual(p.postcards, [], 'a place is kept for them');

    const { HOME_EXCLUDED } = await import('../../src/lib/shelves/home-excluded');
    await played(an, '2026-12-05', [...HOME_EXCLUDED][0], 99, 600);
    await db.query(`insert into "GameCuration"("gameSlug", shelf, "updatedAt") values ('g9k-sudoku', 'HIDDEN', now()) on conflict ("gameSlug") do update set shelf = 'HIDDEN'`);
    assert.deepEqual((await S.yearPassport(an.playerId, 2026, null, NOW)).topGames.map((g) => g.slug), ['g9k-2048']);
    await db.query(`update "GameCuration" set shelf = 'SHELF', "ageRating" = '16+' where "gameSlug" = 'g9k-sudoku'`);
    assert.deepEqual((await S.yearPassport(an.playerId, 2026, 10, NOW)).topGames.map((g) => g.slug), ['g9k-2048'], 'a ten-year-old reader does not see a 16+ game');
});

test('planets: my own ship by XP, a group’s ship since I joined, nothing after the year', async () => {
    const an = await account(1990);
    const g = await group('FRIENDS', an);
    for (let i = 1; i <= 26; i += 1) await xp(an, `2026-12-${String(i).padStart(2, '0')}T05:00:00Z`, 60);
    assert.deepEqual((await S.yearPassport(an.playerId, 2026, null, NOW)).planets, [1], '26 × 60 XP finishes the Earth although the Journey page was never opened');
    for (const [stage, start, done, target, from] of [[1, '2026-02-01', '2026-03-01', 3000, 0], [2, '2026-03-01', '2027-01-05', 1200, 3000]] as const) {
        await db.query(`insert into "JourneyStage"("groupId", stage, "startedAt", "xpAtStart") values ($1, $2, $3, $4)`, [g, stage, start, from]);
        await db.query(`update "JourneyStage" set "completedAt" = $3, target = $4, "memberCount" = 2 where "groupId" = $1 and stage = $2`, [g, stage, done, target]);
    }
    assert.deepEqual((await S.yearPassport(an.playerId, 2026, null, NOW)).planets, [1]);
    assert.deepEqual((await S.yearPassport(an.playerId, 2027, null, NOW)).planets, [1, 2]);
});

test('Garage: what Chip wears is what the holder owns', async () => {
    const an = await account(1990);
    await xp(an, '2026-12-01T05:00:00Z', 450);
    const wear = (props: object) =>
        db.query(`insert into "TrackEvent"("clientEventId", "playerId", name, props, day, "occurredAt") values ($1, $2, 'chip_loadout', $3::jsonb, '2026-12-02', now())`, [randomUUID(), an.playerId, JSON.stringify(props)]);
    await wear({ face: 'goggles', head: 'helmet', paint: 'paint-sunset' });
    const { garage } = await S.yearPassport(an.playerId, 2026, null, NOW);
    assert.ok(garage.chip.includes('goggles.svg'));
    assert.ok(!garage.chip.includes('helmet.svg'), 'the helmet is not earned');
    assert.equal(garage.paint, 'paint-sunset');
});

test('groups: members only, one a year, gone when the member leaves', async () => {
    const [an, bao, stranger] = [await account(1990), await account(1991), await account(1992)];
    const g = await group('FRIENDS', an, bao);
    assert.equal(await code(S.postPassport(an.playerId, g, 2026, new Date('2026-12-20T00:00:00Z'))), 'passport.closed');
    const { id } = await S.postPassport(an.playerId, g, 2026, NOW);
    assert.equal((await S.postPassport(an.playerId, g, 2026, NOW)).id, id, 'twice is once');
    assert.equal(await code(S.postPassport(stranger.playerId, g, 2026, NOW)), 'friends.not_member');

    assert.deepEqual(await S.groupPassports(bao.playerId, g), [{ id, year: 2026, nickname: 'Bạn 0', mine: false, canRemove: false }]);
    assert.equal((await S.openGroupPassport(bao.playerId, g, id)).name, 'Bạn 0');
    assert.equal(await code(S.groupPassports(stranger.playerId, g)), 'friends.not_member');
    assert.equal(await code(S.openGroupPassport(stranger.playerId, g, id)), 'friends.not_member');
    const other = await group('FRIENDS', stranger);
    assert.equal(await code(S.openGroupPassport(stranger.playerId, other, id)), 'passport.missing', 'not through another group either');
    assert.equal(await code(S.removeGroupPassport(bao.playerId, g, id)), 'passport.forbidden');
    assert.equal(await code(S.removeGroupPassport(stranger.playerId, other, id)), 'ok');
    assert.equal((await S.groupPassports(an.playerId, g)).length, 1, 'a stranger’s delete changes nothing');

    await db.query(`delete from "FriendGroupMember" where "groupId" = $1 and "playerId" = $2`, [g, an.playerId]);
    assert.deepEqual(await S.groupPassports(bao.playerId, g), []);
});

test('under 18: family groups only, and never a public link', async () => {
    const [parent, child, unknown] = [await account(1985), await account(2014, true), await account(null, true)];
    const family = await group('FAMILY', parent, child, unknown);
    const friends = await group('FRIENDS', parent, child);
    assert.equal(await code(S.postPassport(child.playerId, friends, 2026, NOW)), 'passport.family_only');
    const { id } = await S.postPassport(child.playerId, family, 2026, NOW);
    assert.equal((await S.openGroupPassport(parent.playerId, family, id)).passport.year, 2026);
    assert.equal(await code(S.postPassport(unknown.playerId, family, 2026, NOW)), 'passport.birth_year');
    assert.deepEqual((await S.passportGroups(child.playerId, 2026)).groups.map((g) => [g.kind, g.canPost]).sort(), [['FAMILY', true], ['FRIENDS', false]]);

    const guest = randomUUID();
    await db.query(`insert into "Player"(id, status, "secretHash") values ($1, 'GUEST', repeat('a', 64))`, [guest]);
    const blocks = await Promise.all([parent.playerId, child.playerId, unknown.playerId, guest].map((p) => S.passportAccess(p)));
    assert.deepEqual(blocks.map((b) => b.publicBlock), [null, 'minor', 'birth_year', 'sign_in']);
    assert.equal(blocks[1].name, null, 'a child’s name is never offered, public profile or not');
    for (const p of [child.playerId, unknown.playerId, guest]) assert.equal(await S.shareablePassport(p, 2026, NOW), false);
    assert.equal(await S.shareablePassport(parent.playerId, 2026, NOW), true);
    assert.equal(await S.shareablePassport(parent.playerId, 2027, NOW), false);

    const { createShareLink } = await import('../../src/lib/share/server');
    const refused = await createShareLink(child.playerId, { code: 'pspChild001', kind: 'PASSPORT', channel: 'copy', score: 2026 });
    assert.deepEqual(refused, { ok: false, error: 'share.passport' });

    // A link made by someone now known to be a child, or banned, opens nothing.
    await db.query(`insert into "ShareLink"(code, kind, "creatorPlayerId", channel, score) values ('pspLink0001', 'PASSPORT', $1, 'copy', 2026)`, [parent.playerId]);
    assert.equal((await S.passportForShare('pspLink0001'))?.passport.year, 2026);
    await db.query(`update "User" set "birthYear" = 2014 where id = $1`, [parent.userId]);
    assert.equal(await S.passportForShare('pspLink0001'), null);
    await db.query(`update "User" set "birthYear" = 1985, "isBanned" = true where id = $1`, [parent.userId]);
    assert.equal(await S.passportForShare('pspLink0001'), null);
});

test('/me/recap under 18: no public link, no picture, and an old link shows nothing (owner 25/12/2026)', async () => {
    const { createShareLink } = await import('../../src/lib/share/server');
    const { recapForShare, recapStaysPrivate } = await import('../../src/lib/recap/server');
    const [adult, child] = [await account(1990), await account(2014)];
    // A link made in the year recap's window; the check of the year itself is in recap.test.ts.
    const link = (p: Person, c: string) => createShareLink(p.playerId, { code: c, kind: 'RECAP', channel: 'copy', score: 2026 });
    assert.deepEqual(await link(child, 'rcpChild01'), { ok: false, error: 'share.recap_minor' });
    assert.equal((await link(adult, 'rcpAduLt01')).ok, true);
    assert.deepEqual([await recapStaysPrivate(child.playerId), await recapStaysPrivate(adult.playerId)], [true, false]);
    assert.equal((await recapForShare('rcpAduLt01'))?.recap.year, 2026);
    await db.query(`insert into "ShareLink"(code, kind, "creatorPlayerId", channel, score) values ('rcpOLd0001', 'RECAP', $1, 'copy', 2026)`, [child.playerId]);
    assert.equal(await recapForShare('rcpOLd0001'), null);
    const card = readFileSync('src/app/api/player/recap/card/route.ts', 'utf8');
    assert.match(card, /recapStaysPrivate\(writer\.playerId\)\) return playerError\(403/);
});

test('a passport and its picture never say who the holder is', async () => {
    const [hidden, open] = [await account(1990), await account(1990, true)];
    for (const [i, p] of [hidden, open].entries()) {
        await played(p, '2026-12-01', 'g9k-2048', 4, 77, 900);
        await db.query(`insert into "ShareLink"(code, kind, "creatorPlayerId", channel, score) values ($1, 'PASSPORT', $2, 'copy', 2026)`, [`pspLeak000${i}`, p.playerId]);
        const shared = await S.passportForShare(`pspLeak000${i}`);
        const said = JSON.stringify(shared);
        for (const secret of [p.playerId, p.userId, p.email, p.name, '1990', 'birthYear', 'playMs', 'minutes']) assert.ok(!said.includes(secret), `leaks ${secret}`);
        assert.equal(shared?.name, i ? p.username : null, 'the name shows only for a public profile');
    }
    const { passportCopy, passportStats } = await import('../../src/lib/year-passport/card');
    const empty: YearPassport = { ...(await S.yearPassport(hidden.playerId, 2026, null, NOW)), records: 0, planets: [], challengeDays: 0, longestStreak: 0 };
    assert.deepEqual(passportStats(empty).map(([, label]) => label), ['game đã chơi', 'lượt chơi'], 'no row of zeros');
    assert.equal(passportCopy(empty, null).title, 'Hộ chiếu Game9K 2026');
    // The picture is drawn from the passport and that name only: the drawing code asks the database for nothing else.
    const card = readFileSync('src/lib/year-passport/card.tsx', 'utf8');
    assert.ok(!/prisma|playerId|email|birthYear/.test(card.replace(/\/\*[\s\S]*?\*\//g, '')));
});

test('the picture is for adults: the route asks the same rule as the public link', () => {
    const route = readFileSync('src/app/api/player/passport/[year]/card/route.ts', 'utf8');
    assert.match(route, /if \(access\.publicBlock\) return playerError\(403/);
});
