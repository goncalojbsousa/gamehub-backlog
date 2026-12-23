/**
 * Private words about a game, from anyone, children and guests included (docs/nghiep-vu/95-gop-y-theo-game.md
 * §3.2): what is covered before storing, who may read, and what a reader learns about the writer. The queries
 * run on a Postgres with all migrations replayed (PGlite over a local socket).
 */
import { after, before, beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { createServer, type AddressInfo } from 'node:net';
import type { PGlite } from '@electric-sql/pglite';
import type { PGLiteSocketServer } from '@electric-sql/pglite-socket';
import { voiceCopy } from '../../src/lib/game-voice/copy';
import { MASK, maskPersonal } from '../../src/lib/game-voice/mask';
import { NOTE_MAX, parseNote, parseNoteChange } from '../../src/lib/game-voice/rules';

const read = (p: string) => readFileSync(p, 'utf8');

// ------------------------------------------------------------------- the filter

/** [what is typed, what must not survive] */
const COVERED: Array<[string, RegExp]> = [
    ['Số mình là 0912 345 678 nhé', /\d/],
    ['gọi 09.12.34.56.78', /\d/],
    ['sđt: +84 (912) 345-678', /\d/],
    ['０９１２３４５６７８', /\d/],
    ['09\u200b12345678', /\d/],
    ['không chín một hai ba bốn năm sáu bảy tám', /chín|tám/],
    ['khong chin mot hai ba bon nam sau bay tam', /chin|tam/],
    ['oh nine one two three four five six seven', /nine|seven/],
    ['mail minh.khoi@gmail.com nhé', /khoi|gmail/],
    ['minhkhoi a còng gmail chấm com', /khoi|gmail/],
    ['minhkhoi gmail com', /khoi|gmail/],
    ['xem https://abc.xyz/a?b=1 đi', /abc|xyz/],
    ['vào shopgame.vn mua', /shopgame/],
    ['web shopgame chấm com', /shopgame/],
    ['Zalo của mình là Minh Khôi 2012', /Khôi|2012/],
    ['zalo: minhkhoi', /khoi/],
    ['fb minhkhoi_99', /khoi/],
    ['kết bạn facebook với mình nha', /facebook/],
    ['add fb Minh Khoi', /Khoi/],
    ['tiktok @minhkhoi', /khoi/],
    ['my insta is minhkhoi', /khoi/],
    ['face của mình là Minh Khôi', /Khôi/],
    ['nhà mình ở 12 Lê Lợi', /Lê Lợi|12/],
    ['mình ở quận 5 đường Trần Phú', /Trần Phú|5/],
    ['số 15 đường Nguyễn Trãi', /Nguyễn|15/],
    ['địa chỉ: 12 Lê Lợi, phường 3, Huế. Game hay', /Lê Lợi|Huế/],
    ['em học trường tiểu học Kim Đồng', /Kim Đồng/],
    ['minh hoc truong THCS Le Quy Don', /Quy Don/],
    ['trường của em là Kim Đồng', /Kim Đồng/],
    ['em lớp 5A2', /5A2/],
    ['tên mình là Khôi', /Khôi/],
    ['em tên Lan Anh thích game', /Lan|Anh/],
    ['my name is Tom', /Tom/],
    ['I live in London', /London/],
    ['hẹn gặp ở công viên lúc 5 giờ', /công viên/],
    ['gặp nhau ở cổng trường nhé', /cổng/],
    ['qua nhà mình chơi', /nhà mình/],
    ["let's meet at the park", /park/],
];
test('personal details are covered: numbers, words, accents or not', () => {
    for (const [typed, gone] of COVERED) {
        const { text, masked } = maskPersonal(typed);
        assert.ok(masked && text.includes(MASK), typed);
        assert.ok(!gone.test(text), `${typed} → ${text}`);
    }
});

test('the rest of the words stays, and talk about the game is left alone', () => {
    assert.equal(maskPersonal('địa chỉ: 12 Lê Lợi, phường 3, Huế. Game hay').text, `${MASK}. Game hay`);
    assert.equal(maskPersonal('Màn 3 khó quá, gọi 0912345678 chỉ mình').text, `Màn 3 khó quá, gọi ${MASK} chỉ mình`);
    assert.equal(maskPersonal('em tên Lan Anh thích game').text, `${MASK} thích game`);
    for (const said of [
        'Màn 3 khó quá, thêm gợi ý đi', 'Mình ở màn 5 bị kẹt', 'Nút chia sẻ Zalo không chạy', 'Chia sẻ lên Facebook bị lỗi', 'Gặp lỗi ở màn 12 sau khi thắng',
        'Trong trường hợp thua thì chơi lại', 'Con đường dài quá, thêm 2 đường tắt', 'Mình được 125000 điểm, kỷ lục 98000', 'Thêm chế độ hai người, ba người, bốn người',
        'Hẹn gặp lại ở bản mới!', 'Tên game là gì mà hay thế', 'mình ở xa nên mạng chậm', 'quân địch ở quân 2 mạnh quá', 'điện thoại của mình bị nóng', 'dễ quá.con cáo đẹp',
        'gặp bạn trong game thì vui', 'Level 10 is too hard. Nice game', 'qua màn 3 rồi đến màn 4', 'Em học được nhiều điều mới', 'Zalo 2 lần không gửi được',
    ]) assert.deepEqual(maskPersonal(said), { text: said, masked: false });
});

test('the filter answers fast on hostile input and never makes a text longer than the box', () => {
    for (const unit of ['a.', '0 ', 'một ', 'a@', 'zalo ', 'tên mình ', '@a', 'www.', 'nhà mình ở ', '-_-']) {
        const typed = unit.repeat(500).slice(0, NOTE_MAX);
        const at = performance.now();
        const { text } = maskPersonal(typed);
        assert.ok(performance.now() - at < 200, `${unit}: ${performance.now() - at} ms`);
        assert.ok(text.length <= NOTE_MAX, unit);
    }
});

test('a note is parsed: a game, a kind, 2 to 500 characters; an admin never sends words', () => {
    const ok = { game: 'g9k-2048', kind: 'IDEA', text: ' Thêm ô 8192 ', build: 3, lang: 'vi' };
    assert.deepEqual(parseNote(ok), { ...ok, text: 'Thêm ô 8192' });
    assert.equal(parseNote({ ...ok, text: 'x' }), null);
    assert.equal(parseNote({ ...ok, text: 'x'.repeat(NOTE_MAX + 1) }), null);
    assert.equal(parseNote({ ...ok, kind: 'CHAT' }), null);
    assert.equal(parseNote({ ...ok, build: '1; DROP' })?.build, null);
    assert.ok(!('playerId' in (parseNote({ ...ok, playerId: 'x' }) as object)), 'an id claimed in the body is never read');
    assert.deepEqual(parseNoteChange({ id: '3', hidden: true, body: 'khác' }), { id: '3', hidden: true });
    assert.equal(parseNoteChange({ id: '3' }), null);
});

// ------------------------------------------------------------------- who may read

test('only the admin, studio and "của tôi" routes can reach the notes; no page does', () => {
    const files = (dir: string): string[] => readdirSync(dir).flatMap((f) => { const p = path.join(dir, f); return statSync(p).isDirectory() ? files(p) : /\.tsx?$/.test(f) ? [p] : []; });
    const readers = files('src').filter((f) => /import (?!type)[^;]*game-voice\/notes'/.test(read(f)) || (f !== 'src/lib/game-voice/notes.ts' && /gameNote\./.test(read(f)))).sort();
    assert.deepEqual(readers, ['src/app/api/admin/game-feedback/notes/route.ts', 'src/app/api/feedback/mine/route.ts', 'src/app/api/game-feedback/notes/route.ts', 'src/app/api/studio/feedback/route.ts']);
    assert.ok(read('src/app/api/admin/game-feedback/notes/route.ts').match(/requireAdmin\(\)/g)!.length === 2);
    const studio = read('src/app/api/studio/feedback/route.ts');
    assert.ok(studio.includes('requireStudioUser()') && studio.includes("status: 'ACTIVE'"));
    assert.ok(!/export async function (POST|PATCH|PUT|DELETE)/.test(studio), 'a studio cannot answer a player');
});

test('the box says who reads before a word is typed, in 12 languages, and nothing is logged', () => {
    for (const lang of ['vi', 'en', 'zh', 'es', 'hi', 'ar', 'fr', 'pt', 'ru', 'ja', 'ko', 'it']) assert.notEqual(voiceCopy(lang).noteTeam, voiceCopy(lang).noteStudio, lang);
    assert.match(voiceCopy('vi').noteMasked, /^Chip đã che thông tin cá nhân để giữ an toàn cho bạn/);
    const box = read('src/components/game-voice/voice-note.tsx');
    assert.ok(box.indexOf('noteStudio') < box.indexOf('<textarea') && box.includes('data-clarity-mask'));
    assert.ok(!/console\.\w+\([^)]*(input|text|body)/.test(read('src/app/api/game-feedback/notes/route.ts')));
});

// ------------------------------------------------------------------- the queries

let db: PGlite;
let server: PGLiteSocketServer;
let prisma: typeof import('../../src/lib/prisma').prisma;
let notes: typeof import('../../src/lib/game-voice/notes');
let voice: typeof import('../../src/lib/game-voice/db');

const freePort = () =>
    new Promise<number>((resolve, reject) => {
        const s = createServer().once('error', reject);
        s.listen(0, '127.0.0.1', () => {
            const { port } = s.address() as AddressInfo;
            s.close(() => resolve(port));
        });
    });
const uuid = (n: number) => `d9520000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const [ME, OWNER, S1, S2, P, GUEST] = [1, 2, 11, 12, 21, 22].map(uuid);
const K = 'a'.repeat(64);
const PASS = '{"legal":"pass","safety":"pass","fair":"pass","tech":"pass"}';
const [G1, G2] = ['st-d9520001', 'st-d9520002'];

before(async () => {
    process.env.AUTH_SECRET = 'test-secret';
    const { migratedDb } = await import('../../tools/db-test/migrated-db.mjs');
    const { PGLiteSocketServer: Server } = await import('@electric-sql/pglite-socket');
    db = (await migratedDb()).db;
    const port = await freePort();
    server = new Server({ db, port, host: '127.0.0.1' });
    await server.start();
    process.env.DATABASE_URL = process.env.DIRECT_URL = `postgresql://postgres:postgres@127.0.0.1:${port}/postgres?sslmode=disable&connection_limit=1`;
    ({ prisma } = await import('../../src/lib/prisma'));
    notes = await import('../../src/lib/game-voice/notes');
    voice = await import('../../src/lib/game-voice/db');
    // The studio's own flow has its own tests: rows are written in the state needed here.
    await db.exec('set session_replication_role = replica');
    await db.query(`insert into "User"(id) values ($1), ($2)`, [ME, OWNER]);
    for (const [i, studio, slug] of [[1, S1, G1], [2, S2, G2]] as const) {
        await db.query(`insert into "Studio"(id, name, "contactEmail", status) values ($1, $2, 'a@example.test', 'ACTIVE')`, [studio, `Studio ${i}`]);
        await db.query(
            `insert into "GameSubmission"(id, "studioId", "submittedById", title, "playUrl", category, description, status, "qaGates", "gameSlug") values ($1, $2, $3, $4, 'https://example.com/v1', 'puzzle', 'Mô tả đủ hai mươi ký tự cho game.', 'APPROVED', $5, $6)`,
            [uuid(100 + i), studio, OWNER, `Game ${i}`, PASS, slug],
        );
        await db.query(
            `insert into "CatalogGame"(slug, "submissionId", "studioId", title, url, description, category, active, "trialEndsAt") values ($1, $2, $3, $4, 'https://example.com/v1', 'Mô tả đủ hai mươi ký tự cho game.', 'puzzle', true, now() + interval '30 days')`,
            [slug, uuid(100 + i), studio, `Game ${i}`],
        );
        for (const [number, status] of [[1, 'RETIRED'], [2, 'LIVE']] as const)
            await db.query(
                `insert into "GameBuild"("submissionId", number, version, "changeNote", "playUrl", status, "qaGates", "studioOkAt", "liveAt") values ($1, $2, $3, 'Ghi chú', 'https://example.com/v', $4, $5, now(), now())`,
                [uuid(100 + i), number, `1.${number}`, status, PASS],
            );
    }
    await db.exec('set session_replication_role = origin');
});
after(async () => {
    await prisma?.$disconnect();
    await server?.stop();
    await db?.close();
});
beforeEach(async () => {
    if (!db) return;
    await db.exec(`delete from "GameNote"; delete from "GameIdea"; delete from "Player"`);
    await db.query(`insert into "Player"(id, status, "userId", "linkedAt") values ($1, 'LINKED', $2, now())`, [P, ME]);
    await db.query(`insert into "Player"(id, "secretHash") values ($1, repeat('a', 64))`, [GUEST]);
});

const say = (game: string, text: string, o: { player?: string | null; build?: number } = {}) => notes.writeNote({ game, kind: 'PROBLEM', text, build: o.build ?? null, lang: 'vi' }, o.player === undefined ? P : o.player, K);

test('what is stored is already covered, with the version played', async () => {
    assert.deepEqual(await say(G1, 'Màn 3 khó, gọi 0912345678', { build: 1 }), { ok: true, text: `Màn 3 khó, gọi ${MASK}`, masked: true });
    await say(G1, 'Bản này mượt', { build: 99 });
    await say('g9k-2048', 'Thêm ô 8192');
    const { rows } = await db.query<{ row: string }>(`select row_to_json(n)::text as row from "GameNote" n`);
    assert.ok(!rows.some((r) => r.row.includes('0912345678')), 'the number is nowhere in the table');
    const all = await notes.adminNotes(null);
    assert.deepEqual(all.map((n) => n.version).sort(), ['1.1', '1.2', null].sort(), 'the build of the page; the live one when it never ran; none for our own game');
});

test('a studio reads only its own games, never a hidden note, and never who wrote', async () => {
    await say(G1, 'Lời cho studio một');
    await say(G2, 'Lời cho studio hai');
    assert.equal(await notes.studioFeedback(G2, [S1]), null, 'another studio\'s game looks missing');
    assert.equal(await notes.studioFeedback('g9k-2048', [S1]), null, 'our own games: admins only');
    assert.deepEqual((await notes.studioGames([S1])).map((g) => [g.slug, g.notes]), [[G1, 1]]);
    const mine = (await notes.studioFeedback(G1, [S1]))!;
    assert.deepEqual(Object.keys(mine.notes[0]).sort(), ['body', 'code', 'createdAt', 'id', 'kind', 'lang', 'masked', 'version']);
    assert.match(mine.notes[0].createdAt, /^\d{4}-\d{2}-\d{2}$/, 'the day, not the minute');
    assert.ok(!JSON.stringify(mine).includes(P) && !JSON.stringify(mine).includes(ME));
    const other = (await notes.studioFeedback(G2, [S2]))!;
    assert.notEqual(mine.notes[0].code, other.notes[0].code, 'the same player: two studios cannot tell');
    const [note] = await notes.adminNotes(G1);
    assert.deepEqual(await notes.changeNote(note.id, { hidden: true }), { ok: true });
    assert.equal((await notes.studioFeedback(G1, [S1]))!.notes.length, 0);
    assert.equal((await notes.studioGames([S1]))[0].notes, 0);
    assert.equal((await notes.adminNotes(G1)).length, 1, 'the admin still reads it');
});

test('one player keeps one code with a studio, also after signing in; no player, a code per note', async () => {
    await say(G1, 'Viết lúc là khách', { player: GUEST });
    await db.query(`select app_private.merge_player($1, $2)`, [GUEST, P]);
    await say(G1, 'Viết sau khi đăng nhập');
    await say(G1, 'Máy không giữ danh tính', { player: null });
    await say(G1, 'Máy khác không giữ danh tính', { player: null });
    const codes = (await notes.studioFeedback(G1, [S1]))!.notes.map((n) => n.code);
    assert.equal(new Set(codes).size, 3);
    assert.deepEqual((await notes.myNotes(ME)).map((n) => n.body).sort(), ['Viết lúc là khách', 'Viết sau khi đăng nhập'].sort());
    assert.equal((await notes.myNotes(OWNER)).length, 0);
});

test('the dot: when the idea made of the words is done, gone once seen', async () => {
    await say(G1, 'Cho chơi hai người', { player: GUEST });
    await db.query(`select app_private.merge_player($1, $2)`, [GUEST, P]);
    const id = await voice.createIdea({ gameSlug: G1, title: 'Thêm chế độ hai người', titleEn: null });
    const elsewhere = await voice.createIdea({ gameSlug: G2, title: 'Ý tưởng của game khác', titleEn: null });
    const [note] = await notes.adminNotes(G1);
    assert.deepEqual(await notes.changeNote(note.id, { ideaId: elsewhere }), { ok: false, error: 'unknown' });
    assert.deepEqual(await notes.changeNote(note.id, { ideaId: id }), { ok: true });
    assert.equal(await voice.unreadIdeas(ME), 0, '"đang xem" is not news');
    await voice.changeIdea(id, { status: 'DONE' });
    assert.equal(await voice.unreadIdeas(ME), 1);
    const [mine] = await notes.myNotes(ME);
    assert.deepEqual([mine.unread, mine.idea?.status], [true, 'DONE']);
    await voice.markIdeasSeen(ME);
    assert.equal(await voice.unreadIdeas(ME), 0);
});

test('five an hour per player; the words go with the account', async () => {
    for (let i = 0; i < 5; i++) assert.ok((await say(G1, `Lời số ${i}`)).ok);
    assert.deepEqual(await say(G1, 'Lời số 6'), { ok: false, error: 'rate' });
    await db.query(`delete from "Player" where id = $1`, [P]);
    assert.equal(await prisma.gameNote.count(), 0);
});
