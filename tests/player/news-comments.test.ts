/**
 * Comments under an article (docs/nghiep-vu/140-gop-y-bai-viet-chip.md): who may send what, that nothing is public
 * before an admin approves it, the daily limits, what a reader learns about the writer. The queries run on a
 * Postgres with all migrations replayed (PGlite over a local socket).
 */
import { after, before, beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createServer, type AddressInfo } from 'node:net';
import type { PGlite } from '@electric-sql/pglite';
import type { PGLiteSocketServer } from '@electric-sql/pglite-socket';
import { localeCodes } from '../../src/constants/locales';
import { vnYear } from '../../src/lib/player/age';
import { commentCopy } from '../../src/lib/news-comments/copy';
import { BODY_MAX, DROP_AFTER_DAYS, PER_DAY, PRESETS, REPORT_REASONS, fill, parseAdminChange, parseComment, parseReason, type CommentInput } from '../../src/lib/news-comments/rules';
import { screenText } from '../../src/lib/news-comments/screen';

const read = (p: string) => readFileSync(p, 'utf8');
const SLUG = 'leaf-cell-guide';

// ------------------------------------------------------------------- the rules

test('a comment is a ready-made sentence or own words, never both; the sender is never read from the body', () => {
    assert.deepEqual(parseComment({ article: SLUG, preset: 'EASY', lang: 'vi' }), { slug: SLUG, lang: 'vi', preset: 'EASY', topic: null, body: null });
    assert.deepEqual(parseComment({ article: SLUG, preset: 'MORE', topic: 'plants' }), { slug: SLUG, lang: null, preset: 'MORE', topic: 'plants', body: null });
    assert.deepEqual(parseComment({ article: SLUG, text: ' Hay quá ', userId: 'x', status: 'APPROVED' }), { slug: SLUG, lang: null, preset: null, topic: null, body: 'Hay quá' });
    for (const bad of [
        null, {}, { article: SLUG }, { article: '../x', preset: 'EASY' }, { article: SLUG, preset: 'WOW' }, { article: SLUG, preset: 'MORE' }, { article: SLUG, preset: 'MORE', topic: 'casino' },
        { article: SLUG, preset: 'EASY', topic: 'plants' }, { article: SLUG, preset: 'EASY', text: 'lén gửi chữ' }, { article: SLUG, text: 'x' }, { article: SLUG, text: 'x'.repeat(BODY_MAX + 1) }, { article: SLUG, text: { a: 1 } },
    ]) assert.equal(parseComment(bad), null, JSON.stringify(bad));
    assert.equal(parseReason({ reason: 'MEAN' }), 'MEAN');
    assert.equal(parseReason({ reason: 'mean' }), null);
});

test('an admin approves, refuses or replies; a name is shown only when asked for together with a yes', () => {
    assert.deepEqual(parseAdminChange({ id: '3', status: 'APPROVED' }), { id: '3', change: { status: 'APPROVED', showName: false } });
    assert.deepEqual(parseAdminChange({ id: '3', status: 'REJECTED', showName: true }), { id: '3', change: { status: 'REJECTED' } });
    assert.deepEqual(parseAdminChange({ id: '3', reply: '  ' }), { id: '3', change: { reply: null } });
    for (const bad of [{ id: 'x', status: 'APPROVED' }, { id: '3' }, { id: '3', status: 'WITHDRAWN' }, { id: '3', reply: 'x' }, { id: '3', body: 'khác' }]) assert.equal(parseAdminChange(bad), null);
});

test('own words: personal details, links, swearing, gambling and other game sites are refused; talk about the article is not', () => {
    for (const said of ['Gọi mình 0912 345 678', 'mail minh@gmail.com nhé', 'xem https://abc.xyz', 'tên mình là Khôi', 'em học trường tiểu học Kim Đồng', 'zalo: minhkhoi'])
        assert.deepEqual(screenText(said), { ok: false, why: 'personal' }, said);
    for (const said of ['Bài như cặc', 'đ.m bài dở', 'thằng ngu nào viết', 'what the f.u.c.k', 'This is bullshit', 'vào casino chơi đi', 'giống tài xỉu', 'có ma quỷ không', 'sang CrazyGames mà chơi'])
        assert.deepEqual(screenText(said), { ok: false, why: 'words' }, said);
    for (const said of ['Bài hay quá, mình hiểu lục lạp rồi', 'Các bạn nên thử màn 3', 'Uống lon nước rồi đọc tiếp', 'Mẹ mình cũng thích bài này', 'Con chó trong ảnh dễ thương', 'Đeo kính vào đọc cho rõ', 'I love this guide, class was fun', 'Buổi tối đọc bài này rất vui'])
        assert.deepEqual(screenText(said), { ok: true, text: said }, said);
});

test('the words are there in 12 languages, with their blanks, and Chip keeps its name', () => {
    const vi = commentCopy('vi');
    const blanks = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join();
    for (const code of localeCodes) {
        const c = commentCopy(code);
        for (const key of Object.keys(vi) as Array<keyof typeof vi>) {
            assert.ok(c[key]?.trim(), `${code}.${key}`);
            assert.equal(blanks(c[key]), blanks(vi[key]), `${code}.${key}`);
        }
        assert.ok(c.title.includes('Chip'), code);
        if (code !== 'vi') assert.notEqual(c.lead, vi.lead, code);
        for (const p of PRESETS) assert.ok(c[`p_${p}`]);
        for (const r of REPORT_REASONS) assert.ok(c[`r_${r}`]);
    }
    assert.equal(fill(vi.more, { topic: 'Hoá học' }), 'Mình muốn Chip viết thêm về: Hoá học');
});

test('the routes: a guest is refused before anything is read, admins only for the queue, no push, no likes', () => {
    for (const f of ['src/app/api/news/comments/route.ts', 'src/app/api/news/comments/[id]/route.ts', 'src/app/api/news/comments/[id]/report/route.ts']) {
        const s = read(f);
        const handler = s.slice(s.search(/export async function (POST|DELETE)/));
        assert.match(handler, /const user = await requireApiUser\(\);\s*if \(user instanceof NextResponse\) return user;/, f);
        assert.ok(handler.indexOf('requireApiUser()') < handler.search(/readJson\(|withdrawComment\(|reportComment\(/), f);
    }
    assert.equal(read('src/app/api/admin/news-comments/route.ts').match(/await requireAdmin\(\)/g)?.length, 2);
    assert.ok(read('src/app/api/cron/nightly/route.ts').includes('await purgeDroppedComments()'));
    for (const f of ['src/lib/news-comments/db.ts', 'src/app/api/news/comments/route.ts', 'src/app/api/admin/news-comments/route.ts']) assert.doesNotMatch(read(f), /lib\/push|sendPush|sendMail|likes?\b/i, f);
    // The other eleven languages stay on the server; the box for own words waits for the server's word.
    for (const f of ['comments-island', 'comments-live', 'comment-form', 'comment-item']) assert.doesNotMatch(read(`src/components/news-comments/${f}.tsx`), /import (?!type)[^;]*news-comments\/copy'/, f);
    assert.match(read('src/components/news-comments/comment-form.tsx'), /\{canWrite \? \(/);
});

// ------------------------------------------------------------------- the queries

let db: PGlite;
let server: PGLiteSocketServer;
let prisma: typeof import('../../src/lib/prisma').prisma;
let lib: typeof import('../../src/lib/news-comments/db');

const freePort = () =>
    new Promise<number>((resolve, reject) => {
        const s = createServer().once('error', reject);
        s.listen(0, '127.0.0.1', () => {
            const { port } = s.address() as AddressInfo;
            s.close(() => resolve(port));
        });
    });
const uuid = (n: number) => `d1400000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const [ADULT, TEEN, NO_YEAR, ADMIN, R1, R2, R3] = [1, 2, 3, 4, 5, 6, 7].map(uuid);

before(async () => {
    const { migratedDb } = await import('../../tools/db-test/migrated-db.mjs');
    const { PGLiteSocketServer: Server } = await import('@electric-sql/pglite-socket');
    db = (await migratedDb()).db;
    const port = await freePort();
    server = new Server({ db, port, host: '127.0.0.1' });
    await server.start();
    process.env.DATABASE_URL = process.env.DIRECT_URL = `postgresql://postgres:postgres@127.0.0.1:${port}/postgres?sslmode=disable&connection_limit=1`;
    ({ prisma } = await import('../../src/lib/prisma'));
    lib = await import('../../src/lib/news-comments/db');
});
after(async () => {
    await prisma?.$disconnect();
    await server?.stop();
    await db?.close();
});
beforeEach(async () => {
    if (!db) return;
    await db.exec(`delete from "NewsComment"; delete from "User" where id::text like 'd1400000-%'`);
    const y = vnYear();
    const add = (id: string, birthYear: number | null, username: string, name: string) => db.query(`insert into "User"(id, "birthYear", username, name, email) values ($1, $2, $3, $4, $5)`, [id, birthYear, username, name, `${username}@example.test`]);
    await add(ADULT, y - 30, 'sao-bang', 'Nguyen Van An');
    // Turns 18 this year: the birthday is taken as still to come.
    await add(TEEN, y - 18, 'cun-con', 'Tran Thi Be');
    await add(NO_YEAR, null, 'chua-khai', 'Le Van Cu');
    for (const [i, id] of [ADMIN, R1, R2, R3].entries()) await add(id, y - 40, `nguoi-${i}`, 'X');
});

const words = (body: string): CommentInput => ({ slug: SLUG, lang: 'vi', preset: null, topic: null, body });
const EASY: CommentInput = { slug: SLUG, lang: 'vi', preset: 'EASY', topic: null, body: null };
const firstId = async (user: string) => (await lib.myComments(user, SLUG)).items[0].id;

test('under 18, or without a birth year: own words are refused, a ready-made sentence is taken', async () => {
    for (const who of [TEEN, NO_YEAR]) {
        assert.deepEqual(await lib.addComment(who, words('Bài hay quá')), { ok: false, error: 'age' });
        assert.deepEqual(await lib.addComment(who, words('gọi 0912345678')), { ok: false, error: 'age' }, 'nothing about the filter');
        assert.equal(await prisma.newsComment.count(), 0);
        // Past the server's own check, the database still says no.
        await assert.rejects(prisma.newsComment.create({ data: { newsSlug: SLUG, userId: who, body: 'Lách luật' } }), /news_comment\.age/);
        assert.deepEqual(await lib.addComment(who, EASY), { ok: true });
        const mine = await lib.myComments(who, SLUG);
        assert.deepEqual([mine.canWrite, mine.name, mine.items.length], [false, null, 1]);
        await prisma.newsComment.deleteMany();
    }
    assert.deepEqual(await lib.addComment(ADULT, words('Bài hay quá')), { ok: true });
    assert.deepEqual(await lib.addComment(ADULT, words('gọi 0912345678')), { ok: false, error: 'personal' });
    assert.deepEqual(await lib.addComment(ADULT, words('đm dở')), { ok: false, error: 'words' });
    assert.equal(await prisma.newsComment.count(), 1);
});

test('nothing is public before a yes, a ready-made sentence neither; the writer alone sees it waiting', async () => {
    await lib.addComment(ADULT, words('Bài hay quá'));
    await lib.addComment(TEEN, EASY);
    assert.deepEqual(await lib.publicComments(SLUG), []);
    assert.deepEqual((await lib.myComments(ADULT, SLUG)).items.map((i) => i.status), ['PENDING']);
    assert.deepEqual((await lib.myComments(R1, SLUG)).items, []);

    const { items, pending } = await lib.adminComments('PENDING');
    assert.deepEqual([pending, items.map((i) => i.body)], [2, ['Bài hay quá', null]], 'oldest first');
    assert.deepEqual(items.map((i) => i.nickname), ['sao-bang', null], 'no name is offered for a minor');
    assert.equal(await lib.reviewComment(ADMIN, items[0].id, { status: 'REJECTED' }), true);
    assert.deepEqual(await lib.publicComments(SLUG), []);
    assert.equal(await lib.reviewComment(ADMIN, items[1].id, { status: 'APPROVED', showName: true }), true);
    assert.deepEqual((await lib.publicComments(SLUG)).map((i) => [i.preset, i.name]), [['EASY', null]], 'a minor is "Một bạn chơi" even if a name was asked for');
    assert.deepEqual(await lib.publicComments('pond-drop-guide'), []);
});

test('the name: only an approved nickname, only while it is still theirs; nothing else about the account', async () => {
    await lib.addComment(ADULT, words('Bài hay quá'));
    const id = await firstId(ADULT);
    await lib.reviewComment(ADMIN, id, { status: 'APPROVED', showName: false });
    assert.equal((await lib.publicComments(SLUG))[0].name, null);
    await lib.reviewComment(ADMIN, id, { status: 'APPROVED', showName: true, reply: 'Cảm ơn bạn' });
    const [shown] = await lib.publicComments(SLUG);
    assert.deepEqual(Object.keys(shown).sort(), ['body', 'day', 'id', 'lang', 'name', 'preset', 'reply', 'topic']);
    assert.deepEqual([shown.name, shown.reply], ['sao-bang', 'Cảm ơn bạn']);
    assert.doesNotMatch(JSON.stringify([shown, await lib.adminComments('APPROVED')]), new RegExp(`${ADULT}|${ADMIN}|example\\.test|Nguyen|birth`));
    await prisma.user.update({ where: { id: ADULT }, data: { username: 'ten-moi' } });
    assert.equal((await lib.publicComments(SLUG))[0].name, null, 'the new nickname was approved by nobody');
});

test('three a day per account, taken back or refused ones included', async () => {
    for (let i = 0; i < PER_DAY; i++) assert.deepEqual(await lib.addComment(ADULT, words(`Góp ý số ${i}`)), { ok: true });
    assert.deepEqual(await lib.addComment(ADULT, words('Thêm nữa')), { ok: false, error: 'rate' });
    assert.equal(await lib.withdrawComment(ADULT, await firstId(ADULT)), SLUG);
    await lib.reviewComment(ADMIN, await firstId(ADULT), { status: 'REJECTED' });
    assert.deepEqual(await lib.addComment(ADULT, EASY), { ok: false, error: 'rate' });
    assert.deepEqual(await lib.addComment(TEEN, EASY), { ok: true }, 'another account has its own three');
    await db.exec('set session_replication_role = replica');
    await db.query(`update "NewsComment" set "createdAt" = now() - interval '1 day' where "userId" = $1`, [ADULT]);
    await db.exec('set session_replication_role = origin');
    assert.deepEqual(await lib.addComment(ADULT, EASY), { ok: true }, 'the next day');
});

test('taking back: only one\'s own, and the words are gone from the table', async () => {
    await lib.addComment(ADULT, words('Câu mình muốn xoá'));
    const id = await firstId(ADULT);
    await lib.reviewComment(ADMIN, id, { status: 'APPROVED' });
    assert.equal(await lib.withdrawComment(R1, id), null);
    assert.equal((await lib.publicComments(SLUG)).length, 1);
    assert.equal(await lib.withdrawComment(ADULT, id), SLUG);
    assert.deepEqual([await lib.publicComments(SLUG), (await lib.myComments(ADULT, SLUG)).items], [[], []]);
    const { rows } = await db.query<{ row: string }>(`select row_to_json(c)::text as row from "NewsComment" c`);
    assert.ok(!rows[0].row.includes('muốn xoá'));
    assert.equal(await lib.reviewComment(ADMIN, id, { status: 'APPROVED' }), false);
});

test('three people report: hidden and back in the queue with the reasons; the same person counts once', async () => {
    await lib.addComment(ADULT, words('Câu bị báo cáo'));
    const id = await firstId(ADULT);
    assert.deepEqual(await lib.reportComment(R1, id, 'MEAN'), { ok: false, error: 'unknown' }, 'one that is not public');
    await lib.reviewComment(ADMIN, id, { status: 'APPROVED' });
    assert.deepEqual(await lib.reportComment(ADULT, id, 'MEAN'), { ok: false, error: 'unknown' }, 'one\'s own');
    for (const who of [R1, R1, R2]) assert.deepEqual(await lib.reportComment(who, id, 'MEAN'), { ok: true, hidden: false });
    assert.equal((await lib.publicComments(SLUG)).length, 1);
    assert.deepEqual(await lib.reportComment(R3, id, 'SPAM'), { ok: true, hidden: true });
    assert.deepEqual(await lib.publicComments(SLUG), []);
    assert.deepEqual((await lib.adminComments('PENDING')).items[0].reports.sort(), ['MEAN', 'MEAN', 'SPAM']);
    await lib.reviewComment(ADMIN, id, { status: 'APPROVED' });
    assert.equal((await lib.publicComments(SLUG)).length, 1);
    assert.deepEqual((await lib.adminComments('APPROVED')).items[0].reports, []);
});

test('a banned account, or one whose birth year became a minor\'s, is no longer shown; old refused ones are deleted', async () => {
    await lib.addComment(ADULT, words('Chữ tự do'));
    await lib.reviewComment(ADMIN, await firstId(ADULT), { status: 'APPROVED' });
    await prisma.user.update({ where: { id: ADULT }, data: { isBanned: true } });
    assert.deepEqual(await lib.publicComments(SLUG), []);
    await prisma.user.update({ where: { id: ADULT }, data: { isBanned: false, birthYear: vnYear() - 12 } });
    assert.deepEqual(await lib.publicComments(SLUG), []);

    await lib.addComment(TEEN, EASY);
    await lib.reviewComment(ADMIN, await firstId(TEEN), { status: 'REJECTED' });
    assert.equal(await lib.purgeDroppedComments(), 0);
    await db.exec('set session_replication_role = replica');
    await db.query(`update "NewsComment" set "createdAt" = now() - $1 * interval '1 day'`, [DROP_AFTER_DAYS + 1]);
    await db.exec('set session_replication_role = origin');
    assert.equal(await lib.purgeDroppedComments(), 1, 'the refused one, not the approved one');
});
