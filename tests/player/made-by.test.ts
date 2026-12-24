/**
 * Doc 115 · "Ai làm game này": the plain rules, the 12 languages, the forms, then how a declaration
 * follows the running build, as Prisma sends it to a Postgres with all migrations replayed (PGlite).
 */
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createServer, type AddressInfo } from 'node:net';
import type { PGlite } from '@electric-sql/pglite';
import type { PGLiteSocketServer } from '@electric-sql/pglite-socket';
import { LEVELS, PARTS, aiUseOf, grouped, levelsFor, madeByReviewSchema, madeBySchema, parseMadeBy, reviewMadeBy, sameMadeBy, type MadeBy } from '../../src/lib/made-by/rules';
import { madeByCopy } from '../../src/components/made-by/copy';
import { localeCodes } from '../../src/constants/locales';
import { sortQueue, type CurationRow } from '../../src/lib/admin/curation';
import { submissionSchema } from '../../src/lib/studio/rules';
import { buildSchema } from '../../src/lib/studio/builds';

const read = (p: string) => readFileSync(p, 'utf8');
const people: MadeBy = { art: 'HUMAN', audio: 'HUMAN', text: 'HUMAN', voice: 'NONE', code: 'HUMAN' };

test('a studio answers all five parts; "none" only for sound, text and voices', () => {
    assert.ok(madeBySchema.safeParse(people).success);
    for (const p of PARTS) {
        const { [p]: _gone, ...rest } = people;
        assert.equal(madeBySchema.safeParse(rest).success, false, `${p} missing`);
        assert.equal(madeBySchema.safeParse({ ...people, [p]: 'NONE' }).success, levelsFor(p).includes('NONE'), p);
    }
    assert.equal(madeBySchema.safeParse({ ...people, score: 90 }).success, false, 'no "human score"');
    assert.deepEqual([...levelsFor('art')], [...LEVELS]);
});

test('stored answers are read as they are or not at all, never guessed', () => {
    assert.deepEqual(parseMadeBy({ voice: 'AI' }), { voice: 'AI' });
    for (const bad of [null, undefined, {}, [], 'HUMAN', { art: 'human' }, { art: 'NONE' }]) assert.equal(parseMadeBy(bad), null);
    assert.deepEqual(grouped({ voice: 'AI', art: 'HUMAN', text: 'NONE' }), { groups: [{ level: 'HUMAN', parts: ['art'] }, { level: 'AI', parts: ['voice'] }], missing: ['audio', 'code'] });
});

test('one question about AI: the rights declaration follows the five answers', () => {
    assert.equal(aiUseOf(people), 'NONE');
    assert.equal(aiUseOf({ ...people, audio: 'ASSISTED' }), 'ASSISTED');
    assert.equal(aiUseOf({ ...people, art: 'AI', code: 'AI' }), 'ASSISTED', 'half is not most');
    assert.equal(aiUseOf({ ...people, art: 'AI', code: 'AI', audio: 'AI' }), 'MOSTLY');
    const issues = (body: unknown) => submissionSchema.safeParse(body).error?.issues.map((i) => i.message) ?? [];
    assert.ok(submissionSchema.shape.madeBy.safeParse(people).success);
    assert.ok(!issues({ madeBy: people }).includes('ai_mismatch'));
    const build = { version: '1.1', changeNote: 'Đổi nhạc nền của ba màn.', playUrl: 'https://a.example.com/', imageUrl: 'https://a.example.com/c.png', orientation: 'BOTH', usesSdk: false, gates: { legal: true, safety: true, fair: true, tech: true }, sameRights: true };
    assert.equal(buildSchema.safeParse(build).success, false, 'a new build says it too');
    assert.ok(buildSchema.safeParse({ ...build, madeBy: people }).success);
    assert.equal(buildSchema.safeParse({ ...build, madeBy: { ...people, audio: 'AI' } }).success, false, 'which tool?');
    assert.ok(buildSchema.safeParse({ ...build, madeBy: { ...people, audio: 'AI' }, aiNote: 'Suno, nhạc nền' }).success);
});

test('an admin confirms a studio\'s own words, declares only for Game9K, and nobody declares for other games', () => {
    assert.deepEqual(reviewMadeBy('studio', people, people, true), { ok: true });
    assert.deepEqual(reviewMadeBy('studio', people, { ...people, art: 'AI' }, true), { ok: false, error: 'changed' });
    assert.deepEqual(reviewMadeBy('studio', null, null, true), { ok: false, error: 'nothing_declared' });
    assert.deepEqual(reviewMadeBy('own', null, { voice: 'AI' }, true), { ok: true });
    assert.deepEqual(reviewMadeBy('own', { voice: 'AI' }, null, false), { ok: true });
    assert.deepEqual(reviewMadeBy('other', null, people, true), { ok: false, error: 'not_declarable' });
    assert.equal(madeByReviewSchema.safeParse({ madeBy: {}, confirmed: true }).success, false);
    const row = (slug: string, o: Partial<CurationRow> = {}): CurationRow => ({ slug, title: slug, category: '', shelf: 'SHELF', ageRating: 'ALL', primarySkill: null, secondarySkill: null, panelScore: null, hiddenReason: null, q: null, t: null, sessions: 0, updatedAt: '', ...o });
    const order = sortQueue([row('played', { sessions: 90 }), row('done', { madeBy: people, madeByConfirmed: true }), row('waiting', { madeBy: people })]).map((r) => r.slug);
    assert.deepEqual(order, ['waiting', 'played', 'done']);
});

test('12 languages, no judgement, no commas inside a part (the page lists them with commas)', async () => {
    for (const code of localeCodes) {
        const c = await madeByCopy(code);
        for (const p of PARTS) assert.ok(c.part[p] && !/[,،、]/.test(c.part[p]), `${code} ${p}`);
        assert.equal(new Set(Object.values(c.level)).size, 4, code);
    }
    const line = read('src/components/made-by/made-by-line.tsx');
    assert.ok(!/use client|red-|amber-|rose-|emerald-|%|score/.test(line), 'one look for every level, no script, no score');
});

test('the line is on the game page beside the knowledge label, not in the player', () => {
    const page = read('src/app/[lang]/play/[id]/page.tsx');
    assert.ok(page.indexOf('<MadeByLine') > page.indexOf('<KnowledgeBadge'));
    assert.ok(!read('src/app/[lang]/play/[id]/play-game-frame.tsx').includes('made-by'));
});

let db: PGlite;
let server: PGLiteSocketServer;
let prisma: typeof import('../../src/lib/prisma').prisma;
let made: typeof import('../../src/lib/made-by/server');

before(async () => {
    const { migratedDb } = await import('../../tools/db-test/migrated-db.mjs');
    const { PGLiteSocketServer: Server } = await import('@electric-sql/pglite-socket');
    db = (await migratedDb()).db;
    const port = await new Promise<number>((resolve, reject) => {
        const s = createServer().once('error', reject);
        s.listen(0, '127.0.0.1', () => {
            const { port } = s.address() as AddressInfo;
            s.close(() => resolve(port));
        });
    });
    server = new Server({ db, port, host: '127.0.0.1' });
    await server.start();
    process.env.DATABASE_URL = process.env.DIRECT_URL = `postgresql://postgres:postgres@127.0.0.1:${port}/postgres?sslmode=disable&connection_limit=1`;
    ({ prisma } = await import('../../src/lib/prisma'));
    made = await import('../../src/lib/made-by/server');
});
after(async () => {
    await prisma?.$disconnect();
    await server?.stop();
    await db?.close();
});

test('the declaration follows the running build: same answers stay confirmed, others wait again', async () => {
    const slug = 'st-abcd1234';
    const state = async () => {
        const r = await prisma.gameCuration.findUniqueOrThrow({ where: { gameSlug: slug }, select: { madeBy: true, madeByConfirmedAt: true } });
        return { madeBy: parseMadeBy(r.madeBy), confirmed: r.madeByConfirmedAt !== null };
    };
    const carry = (value: unknown) => prisma.$transaction((tx) => made.carryMadeBy(tx, slug, value));
    await prisma.gameCuration.create({ data: { gameSlug: slug, madeBy: people, madeByConfirmedAt: new Date() } });
    // jsonb keeps its own key order: the comparison must not depend on it.
    await carry({ code: 'HUMAN', voice: 'NONE', text: 'HUMAN', audio: 'HUMAN', art: 'HUMAN' });
    assert.equal((await state()).confirmed, true);
    const next = { ...people, audio: 'AI' };
    await carry(next);
    const now = await state();
    assert.ok(sameMadeBy(now.madeBy, next as MadeBy));
    assert.equal(now.confirmed, false);
    // Back to a build sent before declarations existed: not declared, not guessed.
    await carry(null);
    assert.deepEqual(await state(), { madeBy: null, confirmed: false });
    await carry(null);
});
