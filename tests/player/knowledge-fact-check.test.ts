/** Doc 76 · Nhãn "Đã kiểm chứng kiến thức": the pure rules, and that nothing but a real expert's signature gives it. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import {
    FACT_CHECKS, knowledgeActionSchema, knowledgeCreateSchema, knowledgeEditSchema, knowledgeProblems, parseSources, readSourceLines, showsLabel, sourceLines, totalOf,
    type KnowledgeResult, type RunningBuild,
} from '../../src/lib/expert/knowledge-rules';
import { FACT_CHECKS as JAM_FACT_CHECKS } from '../../src/lib/jams/rules';
import { signCodeText } from '../../src/lib/expert/mailer';
import { gamesHref } from '../../src/lib/shelves/games-route';
import { ownGames } from '../../src/data/own-games';
import { ownGameBuilds } from '../../tools/catalog/own-game-builds.mjs';

const ROOT = path.resolve(__dirname, '../..');
const read = (file: string) => readFileSync(path.join(ROOT, file), 'utf8');
const source = { name: 'OpenStax Microbiology 9.1', url: 'https://openstax.org/books/microbiology/pages/9-1-how-microbes-grow' };
const pass: KnowledgeResult = { correctCount: 69, clarifyCount: 12, wrongCount: 0, unsourcedCount: 5, sources: [source], note: '', verdict: 'PASS' };

test('one vocabulary with the jam', () => assert.equal(FACT_CHECKS, JAM_FACT_CHECKS));

test('what may be signed', () => {
    assert.equal(totalOf(pass), 86);
    assert.deepEqual(knowledgeProblems(pass), []);
    assert.deepEqual(knowledgeProblems({ ...pass, wrongCount: 1 }), ['wrong']);
    assert.deepEqual(knowledgeProblems({ ...pass, sources: [] }), ['sources']);
    assert.deepEqual(knowledgeProblems({ ...pass, correctCount: 0, clarifyCount: 0, unsourcedCount: 0 }), ['empty']);
    assert.deepEqual(knowledgeProblems({ ...pass, verdict: 'PENDING' }), ['verdict']);
    assert.deepEqual(knowledgeProblems({ ...pass, verdict: 'FAIL', wrongCount: 7 }), ['note']);
    assert.deepEqual(knowledgeProblems({ ...pass, verdict: 'FAIL', wrongCount: 7, note: 'Luân trùng là động vật.' }), []);
    assert.deepEqual(knowledgeProblems({ ...pass, verdict: 'NOT_NEEDED' }), ['notNeeded']);
});

test('the label: signed by a person, PASS, no wrong sentence, the running build', () => {
    const form = { status: 'SIGNED', verdict: 'PASS', wrongCount: 0, signedById: 'u1', buildHash: 'abcdef1' };
    const running: RunningBuild = { kind: 'known', version: '1.0', hash: 'abcdef1' };
    assert.equal(showsLabel(form, running), true);
    assert.equal(showsLabel(form, { kind: 'external' }), true);
    assert.equal(showsLabel(form, { ...running, hash: 'abcdef2' }), false);
    assert.equal(showsLabel(form, { kind: 'missing' }), false);
    assert.equal(showsLabel({ ...form, signedById: null }, running), false);
    assert.equal(showsLabel({ ...form, wrongCount: 1 }, running), false);
    for (const status of ['DRAFT', 'SUPERSEDED']) assert.equal(showsLabel({ ...form, status }, running), false);
    for (const verdict of ['PENDING', 'FAIL', 'NOT_NEEDED']) assert.equal(showsLabel({ ...form, verdict }, running), false);
});

test('sources: pasted lines, https only', () => {
    const { sources, badLines } = readSourceLines(`${source.name} | ${source.url}\n\n- [Herron 2019](https://pmc.ncbi.nlm.nih.gov/articles/PMC6382799/)\nGibson 2018 https://pmc.ncbi.nlm.nih.gov/articles/PMC6015860/\nchỉ có tên\nSách | javascript:alert(1)\nSách | http://a.org/x`);
    assert.deepEqual(sources.map((s) => s.name), [source.name, 'Herron 2019', 'Gibson 2018']);
    assert.deepEqual(badLines, [5, 6, 7]);
    assert.deepEqual(readSourceLines(sourceLines(sources)).sources, sources);
    assert.deepEqual(parseSources([source, { name: 'x', url: 'https://a.org' }, 'y', null]), [source]);
    assert.ok(!knowledgeEditSchema.safeParse({ sources: Array(61).fill(source) }).success);
});

test('the API takes no signer, no status and no signature from the outside', () => {
    assert.ok(knowledgeCreateSchema.safeParse({ gameSlug: 'g9k-pond-drop' }).success);
    for (const extra of [{ status: 'SIGNED' }, { signedById: 'u1' }, { verdict: 'PASS' }]) assert.ok(!knowledgeCreateSchema.safeParse({ gameSlug: 'g9k-pond-drop', ...extra }).success);
    for (const extra of [{ status: 'SIGNED' }, { signedById: 'u1' }, { signedAt: '2026-12-22' }]) assert.ok(!knowledgeEditSchema.safeParse({ verdict: 'PASS', ...extra }).success);
    // The expert says they checked it themselves: without that there is no signature.
    assert.ok(knowledgeActionSchema.safeParse({ action: 'sign', code: '123456', attest: true }).success);
    assert.ok(!knowledgeActionSchema.safeParse({ action: 'sign', code: '123456' }).success);
    assert.ok(!knowledgeActionSchema.safeParse({ action: 'sign', code: '123456', attest: false }).success);
});

test('an AI review, a script or a migration never gives the label: one signing path in the whole repository', () => {
    const files = ['src', 'tools', 'prisma/migrations', 'public/g'].flatMap((dir) =>
        readdirSync(path.join(ROOT, dir), { recursive: true, withFileTypes: true })
            .filter((e) => e.isFile() && /\.(ts|tsx|js|mjs|cjs|sql)$/.test(e.name))
            .map((e) => path.relative(ROOT, path.join(e.parentPath, e.name))),
    );
    // Every write goes through the expert's own route file; tests of the database are rolled back.
    const writes = files.filter((f) => !f.endsWith('.test.sql') && /expertKnowledgeCheck\s*\.\s*(create|update|upsert)|(INSERT INTO|UPDATE)\s+(public\.)?"ExpertKnowledgeCheck"/i.test(read(f)));
    assert.deepEqual(writes, ['src/lib/expert/knowledge.ts']);
    const server = read('src/lib/expert/knowledge.ts');
    assert.equal(server.match(/status: 'SIGNED', signedById/g)?.length, 1);
    const sign = server.slice(server.indexOf('export async function signKnowledgeCheck'), server.indexOf('export async function markKnowledgeNewBuild'));
    assert.match(sign, /signable\(v, id\)/);
    assert.match(sign, /matchSignCode\(v, /);
    // The admin side cannot sign: a draft is only opened to an active expert.
    assert.match(server, /async function draft[\s\S]{0,160}if \(!v\.expert\) return fail\('forbidden', 403\)/);
    // The label reads signed rows only, never the review documents or the game data.
    const label = read('src/lib/expert/knowledge-checked.ts');
    assert.match(label, /showsLabel\(/);
    assert.doesNotMatch(label, /readFile|docs\/|own-games/);
    assert.match(read('docs/nghiep-vu/76-nhan-kiem-chung-kien-thuc.md'), /không bao giờ tự trao nhãn/);
});

test('the public view carries a field, never a person', () => {
    const label = read('src/lib/expert/knowledge-checked.ts');
    assert.doesNotMatch(label, /prisma\.user\b|username|email:/);
    assert.doesNotMatch(label.slice(label.indexOf('view: {')), /note|signedById:/);
});

test('beside the X5 badge under the game, closed, with no countdown', () => {
    const page = read('src/app/[lang]/play/[id]/page.tsx');
    assert.match(page, /<ExpertBadge gameSlug=\{game\.id\} \/>\s*<KnowledgeBadge gameSlug=\{game\.id\} \/>/);
    assert.ok(page.indexOf('<KnowledgeBadge') > page.indexOf('notes={'));
    const badge = read('src/components/expert/knowledge-badge-view.tsx');
    assert.match(badge, /<details data-testid="knowledge-badge"/);
    assert.doesNotMatch(badge, /<details[^>]*\sopen|red-|setInterval|animate-/);
});

test('own games: the build is the files, the shared kit is not part of it', () => {
    const builds: Record<string, string> = ownGameBuilds(path.join(ROOT, 'public'));
    for (const g of ownGames) assert.match(builds[g.url] ?? '', /^[0-9a-f]{16}$/, g.id);
    const dir = mkdtempSync(path.join(tmpdir(), 'g9k-builds-'));
    try {
        for (const f of ['pond-drop', 'g9k.js', 'news-page.js', 'news-page.css', 'sudoku.html', 'sudoku.js', 'chess-ladder.html', 'chess-ladder.js', 'chess-core.js']) cpSync(path.join(ROOT, 'public/g', f), path.join(dir, 'g', f), { recursive: true });
        const before = ownGameBuilds(dir);
        const append = (f: string) => writeFileSync(path.join(dir, 'g', f), `${readFileSync(path.join(dir, 'g', f), 'utf8')}\n// x`);
        for (const f of ['g9k.js', 'news-page.js', 'news-page.css']) append(f);
        assert.deepEqual(ownGameBuilds(dir), before);
        append('pond-drop/text.js');
        append('chess-core.js');
        const after = ownGameBuilds(dir);
        assert.notEqual(after['/g/pond-drop/index.html'], before['/g/pond-drop/index.html']);
        assert.notEqual(after['/g/chess-ladder.html'], before['/g/chess-ladder.html']);
        assert.equal(after['/g/sudoku.html'], before['/g/sudoku.html']);
    } finally {
        rmSync(dir, { recursive: true });
    }
});

test('the shared news page is only a frame: no sentence of its own, so it may stay out of a signed build', () => {
    for (const f of ['news-page.js', 'news-page.css']) {
        const code = read(`public/g/${f}`).replace(/\/\*[\s\S]*?\*\//g, '');
        assert.doesNotMatch(code, /[^\x00-\x7F]/, `${f}: no Vietnamese text`);
        for (const [, text] of code.matchAll(/'([^'\n]*)'/g)) assert.ok(text.trim().split(/\s+/).length <= 3, `${f}: "${text}" reads like a sentence`);
    }
});

test('the code mail says which form it signs; the list has an English address', () => {
    const mail = { to: 'a@example.com', code: '012345', gameTitle: 'Giọt Nước Ao', buildVersion: '1.0', minutes: 10 };
    assert.match(signCodeText({ ...mail, form: 'knowledge' }).subject, /kiểm chứng kiến thức 012345/);
    assert.match(signCodeText(mail).subject, /xác nhận 012345/);
    assert.equal(gamesHref({ shelf: 'fact-checked' }, 'q', 1), '/games?shelf=fact-checked');
});
