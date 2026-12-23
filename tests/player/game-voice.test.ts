/**
 * Góp ý theo từng game (docs/nghiep-vu/95-gop-y-theo-game.md): the plain rules and words, then every
 * query as Prisma sends it, on a Postgres with all migrations replayed (PGlite over a local socket).
 */
import { after, before, beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createServer, type AddressInfo } from 'node:net';
import type { PGlite } from '@electric-sql/pglite';
import type { PGLiteSocketServer } from '@electric-sql/pglite-socket';
import { ideaCard, voiceCopy } from '../../src/lib/game-voice/copy';
import { IDEA_STATUSES, IDEA_TITLE_MAX, REASON_MAX, STRIP_DAYS, TAG_KINDS, TAG_MAX, doneStrip, isOpenIdea, parseIdea, parseIdeaChange, parseTag, sortIdeas, type VoiceIdea } from '../../src/lib/game-voice/rules';
import { COMMON_TAGS, tagWords } from '../../src/lib/game-voice/tags';

const read = (p: string) => readFileSync(p, 'utf8');
const MIGRATION = read('prisma/migrations/20270124090000_game_feedback_ideas/migration.sql');
const LANGS = ['vi', 'en', 'zh', 'es', 'hi', 'ar', 'fr', 'pt', 'ru', 'ja', 'ko', 'it'];

const idea = (o: Partial<VoiceIdea> = {}): VoiceIdea => ({ id: '1', title: 'Thêm chế độ hai người', titleEn: null, status: 'REVIEW', reason: null, reasonEn: null, votes: 0, update: null, ...o });
const NOW = new Date('2027-01-10T05:00:00Z');
const post = (id: string, createdAt: string) => ({ id, title: `Tin ${id}`, createdAt });

test('the strip counts the "+1" behind the newest post, in Vietnam days', () => {
    const at = '2027-01-04T18:00:00Z'; // 01:00 on 05/01 in Vietnam
    const ideas = [
        idea({ id: '1', status: 'DONE', votes: 40, update: post('7', at) }),
        idea({ id: '2', status: 'DONE', votes: 6, update: post('7', at) }),
        idea({ id: '3', status: 'DONE', votes: 99, update: post('5', '2026-12-30T00:00:00Z') }),
        idea({ id: '4', status: 'PLANNED', votes: 500 }),
    ];
    assert.deepEqual(doneStrip(ideas, NOW), { updateId: '7', title: 'Tin 7', date: '05/01', n: 46 });
    assert.equal(voiceCopy('vi').strip.replace('{date}', '05/01').replace('{n}', '46'), 'Bản mới ngày 05/01: đã làm theo 46 góp ý');
});

test('no strip when nobody asked for it, nothing is linked, or it is old', () => {
    assert.equal(doneStrip([], NOW), null);
    assert.equal(doneStrip([idea({ status: 'DONE', votes: 9 })], NOW), null, 'done, but no post');
    assert.equal(doneStrip([idea({ status: 'DONE', votes: 0, update: post('7', NOW.toISOString()) })], NOW), null, 'never "đã làm theo 0 góp ý"');
    const old = new Date(NOW.getTime() - (STRIP_DAYS + 1) * 86_400_000).toISOString();
    assert.equal(doneStrip([idea({ status: 'DONE', votes: 9, update: post('7', old) })], NOW), null);
});

test('ideas: planned, then open by "+1", then done, then declined; "+1" only while open', () => {
    const list = sortIdeas([idea({ id: '1', status: 'DECLINED', votes: 99 }), idea({ id: '2', votes: 3 }), idea({ id: '3', votes: 8 }), idea({ id: '4', status: 'DONE' }), idea({ id: '5', status: 'PLANNED' })]);
    assert.deepEqual(list.map((i) => i.id), ['5', '3', '2', '4', '1']);
    assert.deepEqual(IDEA_STATUSES.filter(isOpenIdea), ['REVIEW', 'PLANNED']);
});

test('admin input: a tag, an idea, a change', () => {
    assert.deepEqual(parseTag({ gameSlug: 'g9k-2048', kind: 'IDEA', label: ' Thêm ô 8192 ', labelEn: '' }), { gameSlug: 'g9k-2048', kind: 'IDEA', label: 'Thêm ô 8192', labelEn: null });
    assert.equal(parseTag({ gameSlug: 'G9K 2048', kind: 'IDEA', label: 'Thêm' }), null);
    assert.equal(parseTag({ gameSlug: 'g9k-2048', kind: 'CHAT', label: 'Thêm' }), null);
    assert.equal(parseTag({ gameSlug: 'g9k-2048', kind: 'IDEA', label: 'x'.repeat(TAG_MAX + 1) }), null);
    assert.deepEqual(parseIdea({ gameSlug: 'g9k-2048', title: 'Thêm chế độ hai người' }), { gameSlug: 'g9k-2048', title: 'Thêm chế độ hai người', titleEn: null });
    assert.equal(parseIdea({ gameSlug: 'g9k-2048', title: 'Thêm' }), null);
    assert.equal(parseIdeaChange({ id: '3', status: 'DECLINED' }), null, 'a reason is required');
    assert.equal(parseIdeaChange({ id: '3', status: 'DECLINED', reason: 'Không' }), null, 'a real reason');
    assert.deepEqual(parseIdeaChange({ id: '3', status: 'DECLINED', reason: ' Màn hình quá nhỏ. ' }), { id: '3', change: { status: 'DECLINED', reason: 'Màn hình quá nhỏ.' } });
    assert.equal(parseIdeaChange({ id: '3', status: 'PLANNED', updateId: '9' }), null, 'a linked post means done');
    assert.deepEqual(parseIdeaChange({ id: '3', status: 'DONE', updateId: '9' }), { id: '3', change: { status: 'DONE', updateId: '9' } });
    assert.equal(parseIdeaChange({ id: '3' }), null);
    assert.equal(parseIdeaChange({ id: 'abc', status: 'DONE' }), null);
});

test('rules match the migration', () => {
    assert.ok(MIGRATION.includes(`CHECK ("status" IN (${IDEA_STATUSES.map((s) => `'${s}'`).join(', ')}))`));
    assert.ok(MIGRATION.includes(`CHECK ("kind" IN (${TAG_KINDS.map((s) => `'${s}'`).join(', ')}))`));
    assert.ok(MIGRATION.includes(`BETWEEN 2 AND ${TAG_MAX}`));
    assert.ok(MIGRATION.includes(`BETWEEN 6 AND ${IDEA_TITLE_MAX}`));
    assert.ok(MIGRATION.includes(`BETWEEN 10 AND ${REASON_MAX}`));
    const seeded = [...MIGRATION.matchAll(/^ {4}\('([a-z-]+)',\s+'(LIKE|PROBLEM|IDEA)',\s+'([^']+)'/gm)];
    assert.deepEqual(seeded.map((m) => m[1]).sort(), Object.keys(COMMON_TAGS).sort());
    for (const [, code, , vi] of seeded) assert.equal(COMMON_TAGS[code][0], vi, code);
});

test('every word in 12 languages; an own tag falls back from English to Vietnamese', () => {
    for (const [code, words] of Object.entries(COMMON_TAGS)) assert.ok(words.length === 12 && words.every((w) => w.trim()), code);
    const vi = voiceCopy('vi');
    for (const lang of LANGS) {
        const c = voiceCopy(lang);
        for (const [key, text] of Object.entries(c)) {
            assert.ok(text?.trim(), `${lang}.${key}`);
            assert.deepEqual([...text.matchAll(/\{\w+\}/g)].map(String).sort(), [...vi[key as keyof typeof vi].matchAll(/\{\w+\}/g)].map(String).sort(), `${lang}.${key} tokens`);
        }
    }
    const own = { code: null, label: 'Thêm trùng roi', labelEn: 'Add Euglena' };
    assert.equal(tagWords('vi', own), 'Thêm trùng roi');
    assert.equal(tagWords('ja', own), 'Add Euglena');
    assert.equal(tagWords('ja', { ...own, labelEn: null }), 'Thêm trùng roi');
    assert.equal(tagWords('ko', { code: 'bug', label: 'Gặp lỗi', labelEn: 'Hit a bug' }), COMMON_TAGS.bug[10]);
});

test('no pressure in the words: no countdown, no "only N left", no hurry', () => {
    for (const lang of ['vi', 'en']) assert.ok(!/chỉ còn|còn \{n\}|nhanh lên|đừng bỏ lỡ|hurry|only \{n\}|don.t miss|last chance/i.test(Object.values(voiceCopy(lang)).join('\n')), lang);
    const parts = read('src/components/game-voice/voice-parts.tsx');
    assert.ok(!/(text|bg|border)-red/.test(parts), 'no red number');
});

test('on the page players only tap: nothing to type outside the private box, no sender or account in what a page gets', () => {
    for (const f of ['voice-parts', 'voice-live', 'game-voice', 'voice-island']) {
        const source = read(`src/components/game-voice/${f}.tsx`);
        assert.ok(!/<textarea|<input|contentEditable/.test(source), f);
        assert.ok(!/senderKey|userId|email|username/.test(source), f);
    }
    for (const f of ['taps', 'votes']) assert.ok(!/message|text:|x-forwarded-for/.test(read(`src/app/api/game-feedback/${f}/route.ts`)), f);
    assert.ok(read('src/components/game-voice/voice-island.tsx').includes("import('./voice-live')"), 'the buttons load on scroll');
});

test('the shared card holds the team\'s words and never a player\'s name', () => {
    const open = ideaCard({ title: 'Thêm chế độ hai người', status: 'REVIEW', votes: 3 }, 'Chip Soi Giọt Nước Màu');
    assert.equal(open.title, 'Game thủ Game9K mong: Thêm chế độ hai người — vào +1 cùng mình!');
    const done = ideaCard({ title: 'Thêm chế độ hai người', status: 'DONE', votes: 3 }, 'Chip Soi Giọt Nước Màu');
    assert.equal(done.lead, 'Game9K đã làm theo góp ý của game thủ!');
    assert.ok(!/nickname|username/.test(read('src/app/[lang]/s/[code]/idea-image.tsx') + read('src/lib/game-voice/share.ts')));
});

// ------------------------------------------------------------------ the queries

let db: PGlite;
let server: PGLiteSocketServer;
let prisma: typeof import('../../src/lib/prisma').prisma;
let voice: typeof import('../../src/lib/game-voice/db');

const freePort = () =>
    new Promise<number>((resolve, reject) => {
        const s = createServer().once('error', reject);
        s.listen(0, '127.0.0.1', () => {
            const { port } = s.address() as AddressInfo;
            s.close(() => resolve(port));
        });
    });

const ME = 'd9500000-0000-4000-8000-000000000001';
const A = 'a'.repeat(64);
const B = 'b'.repeat(64);
const GAME = 'g9k-pond-drop';

before(async () => {
    const { migratedDb } = await import('../../tools/db-test/migrated-db.mjs');
    const { PGLiteSocketServer: Server } = await import('@electric-sql/pglite-socket');
    db = (await migratedDb()).db;
    const port = await freePort();
    server = new Server({ db, port, host: '127.0.0.1' });
    await server.start();
    process.env.DATABASE_URL = process.env.DIRECT_URL = `postgresql://postgres:postgres@127.0.0.1:${port}/postgres?sslmode=disable&connection_limit=1`;
    ({ prisma } = await import('../../src/lib/prisma'));
    voice = await import('../../src/lib/game-voice/db');
});
after(async () => {
    await prisma?.$disconnect();
    await server?.stop();
    await db?.close();
});
beforeEach(async () => {
    if (!db) return;
    await db.exec(`delete from "GameIdea"; delete from "GameFeedbackTap"; delete from "GameFeedbackTag" where "gameSlug" is not null; delete from "SiteUpdate"; delete from "User"`);
    await db.query(`insert into "User"(id) values ($1)`, [ME]);
});

const tagId = async (code: string) => String((await db.query<{ id: number }>(`select id from "GameFeedbackTag" where code = $1`, [code])).rows[0].id);
const newPost = async () => (await prisma.siteUpdate.create({ data: { kind: 'NEW', title: 'Hai người chơi được rồi', body: 'Giờ hai người chơi chung một máy.' }, select: { id: true } })).id.toString();

test('a tag: counted once per sender and game; own tags first; a hidden one leaves the page', async () => {
    const looks = await tagId('looks');
    assert.deepEqual(await voice.tapTag(GAME, looks, A), { ok: true, count: 1 });
    assert.deepEqual(await voice.tapTag(GAME, looks, A), { ok: true, count: 1 }, 'again: accepted, not counted');
    assert.deepEqual(await voice.tapTag(GAME, looks, B), { ok: true, count: 2 });
    const own = await voice.createTag({ gameSlug: GAME, kind: 'IDEA', label: 'Thêm trùng roi', labelEn: null });
    assert.deepEqual(await voice.tapTag('g9k-2048', own, A), { ok: false, error: 'unknown' }, 'another game\'s tag');
    let page = await voice.readVoice(GAME);
    assert.equal(page.tags[0].id, own);
    assert.equal(page.tags.find((t) => t.code === 'looks')?.count, 2);
    assert.equal((await voice.readVoice('g9k-2048')).tags.find((t) => t.code === 'looks')?.count, 0, 'counted per game');
    assert.equal(await voice.setTagActive(own, false), GAME);
    page = await voice.readVoice(GAME);
    assert.ok(!page.tags.some((t) => t.id === own));
    assert.ok((await voice.adminVoice(GAME)).tags.some((t) => t.id === own && !t.active));
    assert.equal(await voice.setTagActive(looks, false), null, 'a common tag is not one game\'s to hide');
});

test('60 taps an hour, then a polite no', async () => {
    const looks = await tagId('looks');
    for (let i = 0; i < 60; i++) assert.ok((await voice.tapTag(`game-${i}`, looks, A)).ok);
    assert.deepEqual(await voice.tapTag('game-60', looks, A), { ok: false, error: 'rate' });
});

test('"+1": once per guest key, once per account; closed once done', async () => {
    const id = await voice.createIdea({ gameSlug: GAME, title: 'Thêm chế độ hai người', titleEn: 'Two-player mode' });
    await voice.voteIdea(id, null, A);
    assert.deepEqual(await voice.voteIdea(id, null, A), { ok: true, count: 1 });
    assert.deepEqual(await voice.voteIdea(id, ME, A), { ok: true, count: 2 });
    assert.deepEqual(await voice.voteIdea(id, ME, B), { ok: true, count: 2 }, 'the same account on another network');
    assert.deepEqual(await voice.votedIdeas(ME, GAME), [id]);
    assert.deepEqual(await voice.votedIdeas(ME, 'g9k-2048'), []);
    await voice.changeIdea(id, { status: 'DONE' });
    assert.deepEqual(await voice.voteIdea(id, null, B), { ok: false, error: 'closed' });
    assert.deepEqual(await voice.voteIdea('999999', null, B), { ok: false, error: 'closed' });
});

test('the dot: news for the account that tapped "+1", gone once seen (doc 62)', async () => {
    const id = await voice.createIdea({ gameSlug: GAME, title: 'Thêm chế độ hai người', titleEn: null });
    await voice.voteIdea(id, ME, A);
    assert.equal(await voice.unreadIdeas(ME), 0);
    await voice.changeIdea(id, { title: 'Thêm chế độ hai người chơi' });
    assert.equal(await voice.unreadIdeas(ME), 0, 'new wording is not news');
    const up = await newPost();
    assert.equal(await voice.changeIdea(id, { updateId: up }), GAME);
    assert.equal(await voice.unreadIdeas(ME), 1);
    const [mine] = await voice.myIdeas(ME);
    assert.deepEqual([mine.status, mine.unread, mine.update?.id], ['DONE', true, up]);
    await voice.markIdeasSeen(ME);
    assert.equal(await voice.unreadIdeas(ME), 0);
    assert.equal((await voice.myIdeas(ME))[0].unread, false);
});

test('a post: its games, its "+1", and what the page says', async () => {
    const id = await voice.createIdea({ gameSlug: GAME, title: 'Thêm chế độ hai người', titleEn: null });
    await voice.voteIdea(id, ME, A);
    await voice.voteIdea(id, null, B);
    const up = await newPost();
    await voice.changeIdea(id, { updateId: up });
    assert.deepEqual(await voice.gamesOfUpdate(up), [GAME]);
    assert.equal((await voice.votesByUpdate()).get(up), 2);
    assert.equal(doneStrip((await voice.readVoice(GAME)).ideas, new Date())?.n, 2);
    assert.deepEqual(await voice.activeGames(), [{ slug: GAME, taps: 0, ideas: 1, votes: 2, notes: 0 }]);
    assert.equal((await voice.ideaById(Number(id)))?.votes, 2);
    assert.equal(await voice.ideaById(0), null);
    // Declined without a reason never reaches the page, whatever asks for it.
    await assert.rejects(voice.changeIdea(id, { status: 'DECLINED' }), /declined_check/);
    assert.equal(await voice.deleteIdea(id), GAME);
    assert.equal(await prisma.gameIdeaVote.count(), 0);
});
