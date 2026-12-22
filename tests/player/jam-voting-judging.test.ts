/**
 * Doc 70 §6a, §7a, doc 79 · Voting, judging, blind pairs and their admin log as the pages do them: the queries Prisma sends, on a Postgres
 * with every migration replayed (PGlite over a local socket) and its triggers on. The rules of each
 * trigger on its own are in tools/db-test/game_jam.test.sql and jam_pairwise.test.sql.
 */
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire, registerHooks } from 'node:module';
import { createServer, type AddressInfo } from 'node:net';
import { pathToFileURL } from 'node:url';
import type { PGlite } from '@electric-sql/pglite';
import type { PGLiteSocketServer } from '@electric-sql/pglite-socket';

// Next resolves "server-only" itself; outside Next it is the empty module Next ships.
const empty = pathToFileURL(createRequire(import.meta.url).resolve('next/dist/compiled/server-only/empty.js')).href;
registerHooks({ resolve: (id, context, next) => (id === 'server-only' ? { url: empty, format: 'commonjs', shortCircuit: true } : next(id, context)) });

let db: PGlite;
let server: PGLiteSocketServer;
let prisma: typeof import('../../src/lib/prisma').prisma;
let votes: typeof import('../../src/lib/jams/votes');
let judging: typeof import('../../src/lib/jams/judging');
let jams: typeof import('../../src/lib/jams/server');
let pairs: typeof import('../../src/lib/jams/pairs');

const uuid = (n: number) => `a7000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const [ADMIN, OWNER, PLAYER, FRESH, JUDGE, OTHER] = [1, 2, 3, 4, 5, 6].map(uuid);
const [ST1, ST2] = [11, 12].map(uuid);
const [S1, S2] = [21, 22].map(uuid);
const [E1, E2] = [31, 32].map(uuid);
const JAM = 'christmas-2026';

const freePort = () =>
    new Promise<number>((resolve, reject) => {
        const s = createServer().once('error', reject);
        s.listen(0, '127.0.0.1', () => {
            const { port } = s.address() as AddressInfo;
            s.close(() => resolve(port));
        });
    });
/** The short code the API answers with, for a write the database refuses. */
const refused = (p: Promise<unknown>) => p.then(() => 'accepted', (e) => jams.jamError(e));

before(async () => {
    const { migratedDb } = await import('../../tools/db-test/migrated-db.mjs');
    const { PGLiteSocketServer: Server } = await import('@electric-sql/pglite-socket');
    db = (await migratedDb()).db;
    const vn = `(now() at time zone 'Asia/Ho_Chi_Minh')::date`;
    // The rows are laid down with the triggers off, then they are switched on for the writes under test.
    await db.exec(`
        set session_replication_role = replica;
        insert into "User"(id, email, username, role, "createdAt") values
            ('${ADMIN}', 'adm@example.com', 'adm', 'ADMIN', now() - interval '90 days'), ('${OWNER}', 'own@example.com', 'own', 'USER', now() - interval '90 days'),
            ('${PLAYER}', 'pl@example.com', 'pl', 'USER', now() - interval '90 days'), ('${FRESH}', 'fr@example.com', 'fr', 'USER', now() - interval '2 days'),
            ('${JUDGE}', 'Judge@example.com', 'jd', 'USER', now() - interval '90 days'), ('${OTHER}', 'ot@example.com', 'ot', 'USER', now() - interval '90 days');
        insert into "Studio"(id, name, "contactEmail") values ('${ST1}', 'Một', 'a@example.com'), ('${ST2}', 'Hai', 'b@example.com');
        insert into "StudioMember"("studioId", "userId", role) values ('${ST1}', '${OWNER}', 'OWNER');
        insert into "GameSubmission"(id, "studioId", title, "playUrl", category, description, status, "gameSlug", "qaGates") values
            ('${S1}', '${ST1}', 'Gói quà', 'https://a.example.com/', 'puzzle', 'Gói quà cho hàng xóm đêm đông.', 'APPROVED', 'st-one00001', '{"legal":"pass","safety":"pass","fair":"pass","tech":"pass"}'),
            ('${S2}', '${ST2}', 'Găng tay', 'https://b.example.com/', 'puzzle', 'Tìm đôi găng tay cho bạn nhỏ.', 'APPROVED', 'st-two00001', '{"legal":"pass","safety":"pass","fair":"pass","tech":"pass"}');
        update "GameJam" set "opensAt" = now() - interval '20 days', "closesAt" = now() - interval '9 days', "fixDeadline" = now() - interval '8 days',
            "playStartsOn" = ${vn} - 3, "d7LastFirstDay" = ${vn}, "playEndsOn" = ${vn} + 3, "resultsOn" = ${vn} + 8 where slug = '${JAM}';
        insert into "JamEntry"(id, "jamId", "submissionId", "studioId", status)
            select x.id::uuid, j.id, x.s::uuid, x.st::uuid, 'ACCEPTED' from "GameJam" j, (values ('${E1}', '${S1}', '${ST1}'), ('${E2}', '${S2}', '${ST2}')) x(id, s, st) where j.slug = '${JAM}';
        insert into "Player"(id, "userId", status) select id, id, 'LINKED' from "User";
        insert into "PlayEvent"("clientEventId", "playerId", "originPlayerId", type, "gameSlug", day, "occurredAt", "durationMs")
            select gen_random_uuid(), p, p, t, s, ${vn}, now(), ms from (values
                ('${PLAYER}'::uuid, 'ROUND_END', 'st-one00001', 5000), ('${PLAYER}'::uuid, 'PLAY_TIME', 'st-two00001', 60000),
                ('${OWNER}'::uuid, 'ROUND_END', 'st-one00001', 5000), ('${FRESH}'::uuid, 'ROUND_END', 'st-one00001', 5000)) v(p, t, s, ms);
        set session_replication_role = origin;`);
    const port = await freePort();
    server = new Server({ db, port, host: '127.0.0.1' });
    await server.start();
    process.env.DATABASE_URL = process.env.DIRECT_URL = `postgresql://postgres:postgres@127.0.0.1:${port}/postgres?sslmode=disable&connection_limit=1`;
    ({ prisma } = await import('../../src/lib/prisma'));
    [votes, judging, jams, pairs] = await Promise.all([import('../../src/lib/jams/votes'), import('../../src/lib/jams/judging'), import('../../src/lib/jams/server'), import('../../src/lib/jams/pairs')]);
});
after(async () => {
    await prisma?.$disconnect();
    await server?.stop();
    await db?.close();
});

test('voting: the panel offers finished games only, and the vote lands once a day', async () => {
    assert.deepEqual(await votes.voteState(JAM, null), { signedIn: false, tooNew: false, votedFor: null, choices: [] });
    assert.deepEqual((await votes.voteState(JAM, PLAYER)).choices, [E1], 'one minute of the other game is not a round');
    assert.deepEqual((await votes.voteState(JAM, OWNER)).choices, [], 'not their own studio');
    assert.equal((await votes.voteState(JAM, FRESH)).tooNew, true);

    // The panel and the trigger agree on every case.
    assert.equal(await refused(votes.castVote(JAM, E2, PLAYER)), 'vote_not_played');
    assert.equal(await refused(votes.castVote(JAM, E1, OWNER)), 'vote_own');
    assert.equal(await refused(votes.castVote(JAM, E1, FRESH)), 'vote_new_account');
    assert.equal(await refused(votes.castVote(JAM, uuid(99), PLAYER)), 'vote_entry');
    await votes.castVote(JAM, E1, PLAYER);
    assert.equal((await votes.voteState(JAM, PLAYER)).votedFor, E1);
    assert.equal(await refused(votes.castVote(JAM, E1, PLAYER)), 'already');
});

test('votes: an admin sees them and may set one aside; a player may not', async () => {
    const [v] = await votes.adminVotes(JAM);
    assert.equal(v.entryId, E1);
    assert.deepEqual([v.voided, v.voter.name, v.voter.votes], [false, 'pl', 1]);
    assert.equal(await refused(votes.setVoteVoided(JAM, v.id, true, PLAYER)), 'admin_only');
    assert.equal(await votes.setVoteVoided('lunar-new-year-2027', v.id, true, ADMIN), false, 'a vote of another jam');
    assert.equal(await votes.setVoteVoided(JAM, v.id, true, ADMIN), true);
    assert.equal((await votes.adminVotes(JAM))[0].voided, true);
    assert.equal(await votes.setVoteVoided(JAM, v.id, false, ADMIN), true);
});

test('judging: a seat, own marks only, a fact check, and standing aside', async () => {
    assert.equal(await judging.judgeSeat(JAM, JUDGE, false), null);
    assert.equal(await judging.saveJudge(JAM, { email: 'nobody@example.com', role: 'SCORE', bio: '' }, ADMIN), 'no_user');
    assert.equal(await judging.saveJudge(JAM, { email: 'judge@example.com', role: 'SCORE', bio: 'Người làm game' }, ADMIN), 'ok');
    let seat = (await judging.judgeSeat(JAM, JUDGE, false))!;
    assert.deepEqual([seat.canScore, seat.canFactCheck, seat.published], [true, false, false]);
    assert.equal(await judging.judgeSeat('lunar-new-year-2027', JUDGE, false), null, 'a seat in one jam is not a seat in the other');

    assert.equal(await judging.judgingWrite(seat, E1, JUDGE, { scores: { judgeScore: 70, themeScore: 80 } }), true);
    assert.equal(await judging.judgingWrite(seat, E1, JUDGE, { scores: { judgeScore: 75, themeScore: 80 } }), true, 'marks may change until the results');
    await judging.judgingWrite((await judging.judgeSeat(JAM, ADMIN, true))!, E1, ADMIN, { scores: { judgeScore: 10, themeScore: 10 } });
    assert.deepEqual((await judging.judgingEntries(seat, JUDGE)).find((e) => e.id === E1)?.mine, { judgeScore: 75, themeScore: 80 });
    assert.equal(await refused(judging.judgingWrite(seat, E1, JUDGE, { factCheck: 'PASS', note: '' })), 'judge_only');
    assert.equal(await refused(judging.judgingWrite(seat, E1, OTHER, { scores: { judgeScore: 1, themeScore: 1 } })), 'judge_only');
    assert.equal(await judging.judgingWrite(seat, uuid(98), JUDGE, { recuse: '' }), false);

    await judging.saveJudge(JAM, { email: 'judge@example.com', role: 'BOTH', bio: 'Người làm game' }, ADMIN);
    seat = (await judging.judgeSeat(JAM, JUDGE, false))!;
    await judging.judgingWrite(seat, E1, JUDGE, { factCheck: 'FAIL', note: 'Sai năm của sự kiện.' });
    assert.deepEqual((await votes.voteState(JAM, PLAYER)).choices, [], 'a failed game takes no votes');
    await judging.judgingWrite(seat, E1, JUDGE, { factCheck: 'PASS', note: '' });

    assert.equal(await judging.judgingWrite(seat, E2, JUDGE, { recuse: 'Có sinh viên trong đội' }), true);
    assert.equal((await judging.judgingEntries(seat, JUDGE)).find((e) => e.id === E2)?.recused, true);
    assert.equal(await refused(judging.judgingWrite(seat, E2, JUDGE, { scores: { judgeScore: 50, themeScore: 50 } })), 'recused');

    assert.deepEqual((await judging.adminJudges(JAM)).map((j) => [j.role, j.scored]), [['BOTH', 1]]);
    assert.equal(await judging.removeJudge(JAM, JUDGE), 1);
    assert.equal(await judging.judgeSeat(JAM, JUDGE, false), null);
});

test('blind pairs: a lock after the answer, never the judge’s own studio', async () => {
    const next = async (id: string) => pairs.nextPair((await judging.judgeSeat(JAM, id, id === ADMIN))!, JAM, id, 'https://game9k.com');
    for (const email of ['ot@example.com', 'own@example.com']) await judging.saveJudge(JAM, { email, role: 'SCORE', bio: '' }, ADMIN);
    assert.equal(await refused(next(OTHER)), 'pairs_off', 'the old way until the organisers choose');
    assert.equal(await refused(jams.setJudging(JAM, { judgingMode: 'PAIRS', pairRounds: 3 }, OTHER)), 'admin_only');
    assert.equal(await jams.setJudging(JAM, { judgingMode: 'PAIRS', pairRounds: 3 }, ADMIN), true);
    const seat = (await judging.judgeSeat(JAM, OTHER, false))!;
    assert.equal(seat.mode, 'PAIRS');
    assert.equal(await refused(judging.judgingWrite(seat, E1, OTHER, { scores: { judgeScore: 50, themeScore: 50 } })), 'marks_off');

    const state = await next(OTHER);
    assert.deepEqual([state.done, state.left], [0, 1]);
    const told = JSON.stringify(state);
    for (const secret of ['Gói quà', 'Găng tay', 'Một', 'Hai', 'example.com', 'st-one', 'st-two', E1, E2]) assert.ok(!told.includes(secret), `the pair tells ${secret}`);
    const id = state.pair!.id;
    assert.equal((await next(OTHER)).pair!.id, id, 'the same pair until it is answered');

    // Another judge can neither open nor answer it.
    const admin = (await judging.judgeSeat(JAM, ADMIN, true))!;
    assert.equal(await pairs.pairPlayUrl(admin, id, ADMIN, 'A'), null);
    assert.equal(await pairs.writePair(admin, id, ADMIN, { skip: true }), false);

    // A is the game its frame opens, the one named afterwards, and the one the choice is stored for.
    const urlA = await pairs.pairPlayUrl(seat, id, OTHER, 'A');
    assert.equal(await pairs.writePair(seat, id, OTHER, { picks: { judgeScore: 'A', themeScore: 'TIE' } }), true);
    const aIsOne = urlA === 'https://a.example.com/';
    const end = await next(OTHER);
    assert.deepEqual([end.pair, end.done, end.left, end.history!.length], [null, 1, 0, 1]);
    const { sides, picks } = end.history![0];
    assert.deepEqual(picks, { judgeScore: 'A', themeScore: 'TIE' });
    assert.deepEqual([sides.A.title, sides.A.studio, sides.B.title], aIsOne ? ['Gói quà', 'Một', 'Găng tay'] : ['Găng tay', 'Hai', 'Gói quà']);
    const points = await prisma.$queryRaw<Array<{ entryId: string; j: number; t: number }>>`SELECT "entryId", "judgePoints"::float AS j, "themePoints"::float AS t FROM app_private.jam_counted_pairs(${seat.jamId}::uuid)`;
    assert.deepEqual(points.find((x) => x.entryId === (aIsOne ? E1 : E2)), { entryId: aIsOne ? E1 : E2, j: 1, t: 0.5 });
    assert.equal(await refused(pairs.writePair(seat, id, OTHER, { picks: { judgeScore: 'B', themeScore: 'B' } })), 'pair_done');
    assert.equal(await refused(pairs.writePair(seat, id, OTHER, { recuse: 'A' })), 'pair_done');

    // The owner of studio 1 sits on the panel: with two games in the jam there is nothing they may compare.
    assert.equal((await next(OWNER)).pair, null);
    assert.deepEqual((await judging.jamStudios((await judging.judgeSeat(JAM, OWNER, false))!, OWNER)).map((x) => [x.name, x.recused]), [['Hai', false], ['Một', true]]);

    // Standing aside from inside a pair retires it.
    const own = await next(ADMIN);
    assert.equal(await pairs.writePair(admin, own.pair!.id, ADMIN, { recuse: 'B' }), true);
    assert.equal((await next(ADMIN)).pair, null);
    assert.deepEqual((await judging.adminJudges(JAM)).map((j) => j.pairs), [1, 0]);
});

test('blind pairs: the server tells no name while the judge has a pair left', async () => {
    const [ST3, S3, E3] = [13, 23, 33].map(uuid);
    await db.exec(`
        set session_replication_role = replica;
        insert into "Studio"(id, name, "contactEmail") values ('${ST3}', 'Ba', 'c@example.com');
        insert into "GameSubmission"(id, "studioId", title, "playUrl", category, description, status, "gameSlug", "qaGates") values
            ('${S3}', '${ST3}', 'Thư gửi bà', 'https://c.example.com/', 'puzzle', 'Viết thư gửi bà đêm đông.', 'APPROVED', 'st-thr00001', '{"legal":"pass","safety":"pass","fair":"pass","tech":"pass"}');
        insert into "JamEntry"(id, "jamId", "submissionId", "studioId", status) select '${E3}', id, '${S3}', '${ST3}', 'ACCEPTED' from "GameJam" where slug = '${JAM}';
        set session_replication_role = origin;`);
    const secrets = ['Gói quà', 'Găng tay', 'Thư gửi bà', 'example.com', 'st-one', 'st-two', 'st-thr', E1, E2, E3];
    const seat = (await judging.judgeSeat(JAM, OTHER, false))!;
    // One pair was answered before the third game came: its names are held back again until the two new pairs are done.
    for (const left of [2, 1]) {
        const state = await pairs.nextPair(seat, JAM, OTHER, 'https://game9k.com');
        assert.deepEqual([state.left, state.history], [left, null]);
        for (const secret of secrets) assert.ok(!JSON.stringify(state).includes(secret), `the pair tells ${secret}`);
        assert.equal(await pairs.pairsFinished(JAM, OTHER), false, 'the list with names stays shut');
        assert.equal(await pairs.writePair(seat, state.pair!.id, OTHER, { picks: { judgeScore: 'B', themeScore: 'B' } }), true, 'an answer says nothing but yes');
    }
    assert.equal(await pairs.pairsFinished(JAM, OTHER), true);
    const end = await pairs.nextPair(seat, JAM, OTHER, 'https://game9k.com');
    assert.equal(end.history!.length, 3);
    for (const title of secrets.slice(0, 3)) assert.equal(JSON.stringify(end.history).split(title).length - 1, 2, `${title} was compared twice`);
});

test('awards: nothing until published, then the valid votes and the locked marks', async () => {
    const { readJamResults } = await import('../../src/lib/jams/awards');
    assert.equal(await readJamResults(JAM), null);
    await db.exec(`set session_replication_role = replica;
        update "JamEntry" set "factCheck" = 'PASS', ranked = true, "metricsScore" = 60, "finalScore" = 70, "judgeScore" = 80, "themeScore" = 80 where id = '${E1}';
        update "JamEntry" set "factCheck" = 'NOT_NEEDED', ranked = false, "judgeScore" = 75, "themeScore" = 75 where id = '${E2}';
        update "GameJam" set "scoredAt" = now(), "publishedAt" = now(), "publishedById" = '${ADMIN}' where slug = '${JAM}';
        set session_replication_role = origin;`);
    const results = (await readJamResults(JAM))!;
    assert.deepEqual(results.winners.map((w) => [w.gameSlug, w.studio, w.awards]).sort(), [['st-one00001', 'Một', ['first', 'data', 'votes', 'judges']], ['st-two00001', 'Hai', ['judges']]]);
    assert.deepEqual(results.votes, { [E1]: 1 });
    // A vote set aside does not count.
    await db.exec(`set session_replication_role = replica; update "JamVote" set "voidedAt" = now(); set session_replication_role = origin;`);
    assert.deepEqual((await readJamResults(JAM))!.votes, {});
});

test('private trial link: members and admins only, the build under review first', async () => {
    const { privatePreview } = await import('../../src/lib/studio/private-preview');
    const member = { id: OWNER, isAdmin: false };
    assert.deepEqual(await privatePreview(S1, member), { title: 'Gói quà', url: 'https://a.example.com/' });
    assert.equal(await privatePreview(S1, { id: PLAYER, isAdmin: false }), null, 'a player');
    assert.equal(await privatePreview(S2, member), null, 'another studio');
    assert.equal(await privatePreview('not-an-id', member), null);
    assert.ok(await privatePreview(S2, { id: ADMIN, isAdmin: true }), 'QA');
    await db.exec(`set session_replication_role = replica;
        insert into "GameBuild"("submissionId", number, version, "changeNote", "playUrl", status) values ('${S1}', 1, '1.0', 'Bản đầu', 'https://a.example.com/v1/', 'CANCELLED'), ('${S1}', 2, '1.1', 'Thêm màn Noel', 'https://a.example.com/v2/', 'IN_QA');
        set session_replication_role = origin;`);
    assert.equal((await privatePreview(S1, member))?.url, 'https://a.example.com/v2/');
});

test('admin log: a jam goes by its slug, and its rows are written', async () => {
    const { logAdminAction } = await import('../../src/utils/adminLogger');
    const who = { adminId: ADMIN, adminEmail: 'adm@example.com', targetType: 'GameJam' };
    await logAdminAction({ ...who, action: 'JAM_PUBLISH', details: JSON.stringify({ slug: JAM }) });
    await logAdminAction({ ...who, action: 'JAM_COMPUTE', targetId: JAM, details: '{"entries":3}' });
    await logAdminAction({ ...who, action: 'JAM_JUDGE', targetId: E1 });
    const rows = await prisma.adminLog.findMany({ where: { adminId: ADMIN }, orderBy: { action: 'asc' }, select: { action: true, targetId: true, details: true } });
    assert.deepEqual(rows, [
        { action: 'JAM_COMPUTE', targetId: null, details: `target: ${JAM} {"entries":3}` },
        { action: 'JAM_JUDGE', targetId: E1, details: null },
        { action: 'JAM_PUBLISH', targetId: null, details: `{"slug":"${JAM}"}` },
    ]);
});
