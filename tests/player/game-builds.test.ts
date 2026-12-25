/**
 * G1 · New builds of a live studio game (docs/nghiep-vu/54-cap-nhat-ban-moi-game-studio.md):
 * the flow QA → trial → live, rollback, and who may do what.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import {
    adminBuildTransition,
    buildSchema,
    canSendBuild,
    isOpenBuild,
    nextBuildNumber,
    previousBuild,
    studioBuildTransition,
    BUILD_STATUSES,
    VERSION_RE,
    type BuildStatus,
} from '../../src/lib/studio/builds';

const read = (p: string) => readFileSync(new URL(`../../${p}`, import.meta.url), 'utf8');
const pass = { legal: 'pass', safety: 'pass', fair: 'pass', tech: 'pass' } as const;

const valid = {
    version: '1.2.0',
    changeNote: 'Sửa lỗi văng trên iPhone, thêm 5 màn mới.',
    playUrl: 'https://studio.example.com/game/v1-2/',
    imageUrl: 'https://studio.example.com/cover.webp',
    orientation: 'PORTRAIT',
    usesSdk: true,
    gates: { legal: true, safety: true, fair: true, tech: true },
    sameRights: true,
    madeBy: { art: 'HUMAN', audio: 'HUMAN', text: 'HUMAN', voice: 'NONE', code: 'HUMAN' },
};

test('a new build carries a version label, a change note, an https link off Game9K, the four commitments and the rights box', () => {
    assert.ok(buildSchema.safeParse(valid).success);
    for (const bad of [
        { ...valid, version: '' },
        { ...valid, version: '1 2' },
        { ...valid, version: 'phiên-bản' },
        { ...valid, version: 'x'.repeat(21) },
        { ...valid, changeNote: 'sửa lỗi' },
        { ...valid, playUrl: 'http://studio.example.com/' },
        { ...valid, playUrl: 'https://game9k.com/g/x/' },
        { ...valid, playUrl: 'https://cdn.game9k.com/x/' },
        { ...valid, gates: { ...valid.gates, safety: false } },
        { ...valid, sameRights: false },
        { ...valid, title: 'Đổi tên' },
    ])
        assert.equal(buildSchema.safeParse(bad).success, false, JSON.stringify(bad).slice(0, 80));
    for (const ok of ['1.0', 'v2', '2026-12b', '1.2.0+build.7', '3_beta']) assert.ok(VERSION_RE.test(ok), ok);
});

test('only an active studio member sends a build, for an approved game, one open build at a time', () => {
    const base = { role: 'MEMBER' as const, studioActive: true, gameStatus: 'APPROVED', openBuild: false };
    assert.equal(canSendBuild(base), true, 'a member sends builds, as for a first submission');
    assert.equal(canSendBuild({ ...base, role: 'OWNER' }), true);
    assert.equal(canSendBuild({ ...base, role: null }), false, 'someone outside the studio');
    assert.equal(canSendBuild({ ...base, studioActive: false }), false, 'paused studio');
    for (const s of ['SUBMITTED', 'IN_QA', 'CHANGES', 'REJECTED', 'WITHDRAWN']) assert.equal(canSendBuild({ ...base, gameStatus: s }), false, s);
    assert.equal(canSendBuild({ ...base, openBuild: true }), false, 'a build already under review');
    assert.equal(nextBuildNumber([]), 1);
    assert.equal(nextBuildNumber([1, 3, 2]), 4);
});

test('the admin moves a build QA → trial → live; sending back needs a note and G9K rules; live needs the studio to have played it', () => {
    assert.deepEqual(adminBuildTransition('SUBMITTED', 'take'), { ok: true, to: 'IN_QA' });
    assert.deepEqual(adminBuildTransition('IN_QA', 'test', { gates: { ...pass, fair: 'fail' } }), { ok: false, error: 'gates_required' });
    assert.deepEqual(adminBuildTransition('IN_QA', 'test', { gates: pass }), { ok: true, to: 'TESTING' });
    assert.deepEqual(adminBuildTransition('IN_QA', 'live', { studioOk: true }), { ok: false, error: 'bad_state' }, 'no shelf without the trial');
    assert.deepEqual(adminBuildTransition('TESTING', 'live'), { ok: false, error: 'studio_ok_required' });
    assert.deepEqual(adminBuildTransition('TESTING', 'live', { studioOk: true }), { ok: true, to: 'LIVE' });
    assert.deepEqual(adminBuildTransition('IN_QA', 'changes', { note: 'Có quảng cáo', rules: [] }), { ok: false, error: 'rules_required' });
    assert.deepEqual(adminBuildTransition('IN_QA', 'changes', { rules: ['G9K-4'] }), { ok: false, error: 'note_required' });
    assert.deepEqual(adminBuildTransition('TESTING', 'reject', { note: 'Văng khi mở', rules: ['G9K-9'] }), { ok: true, to: 'REJECTED' });
    for (const s of ['LIVE', 'RETIRED', 'ROLLED_BACK', 'CHANGES', 'REJECTED', 'CANCELLED'] as BuildStatus[])
        assert.equal(adminBuildTransition(s, 'changes', { note: 'x', rules: ['G9K-1'] }).ok, false, s);
});

test('rollback takes the live build off with a reason and puts the newest older build back', () => {
    assert.deepEqual(adminBuildTransition('LIVE', 'rollback', { note: 'ngắn', hasPrevious: true }), { ok: false, error: 'note_required' });
    assert.deepEqual(adminBuildTransition('LIVE', 'rollback', { note: 'Bản 1.1 văng trên iPhone 12', hasPrevious: false }), { ok: false, error: 'no_previous' });
    assert.deepEqual(adminBuildTransition('LIVE', 'rollback', { note: 'Bản 1.1 văng trên iPhone 12', hasPrevious: true }), { ok: true, to: 'ROLLED_BACK' });
    assert.deepEqual(adminBuildTransition('RETIRED', 'rollback', { note: 'Bản 1.1 văng trên iPhone 12', hasPrevious: true }).ok, false);
    const builds = [
        { number: 1, status: 'RETIRED' as BuildStatus },
        { number: 2, status: 'ROLLED_BACK' as BuildStatus },
        { number: 3, status: 'RETIRED' as BuildStatus },
        { number: 4, status: 'CHANGES' as BuildStatus },
        { number: 5, status: 'LIVE' as BuildStatus },
    ];
    assert.equal(previousBuild(builds, 5)?.number, 3, 'skips builds that were taken off or never went live');
    assert.equal(previousBuild(builds.slice(1, 2), 5), null);
});

test('the studio confirms a build in trial or cancels one not yet live; nothing else', () => {
    assert.deepEqual(studioBuildTransition('TESTING', 'ok'), { ok: true, to: null });
    assert.equal(studioBuildTransition('IN_QA', 'ok').ok, false);
    for (const s of ['SUBMITTED', 'IN_QA', 'TESTING'] as BuildStatus[]) assert.deepEqual(studioBuildTransition(s, 'cancel'), { ok: true, to: 'CANCELLED' });
    for (const s of ['LIVE', 'RETIRED', 'ROLLED_BACK', 'CHANGES', 'REJECTED', 'CANCELLED'] as BuildStatus[]) assert.equal(studioBuildTransition(s, 'cancel').ok, false, s);
    assert.deepEqual(BUILD_STATUSES.filter(isOpenBuild), ['SUBMITTED', 'IN_QA', 'TESTING']);
});

test('studio routes check membership of the game\'s own studio and answer 404 to anyone else', () => {
    for (const path of ['src/app/api/studio/games/[slug]/builds/route.ts', 'src/app/api/studio/games/[slug]/builds/[number]/route.ts']) {
        const src = read(path);
        assert.ok(src.includes('requireStudioUser()'), `${path}: no adult signed-in check`);
        assert.ok(src.includes('studioRole(user.id, game.studioId)'), `${path}: membership not checked against the game's studio`);
        assert.ok(/if \(!game \|\| !role\) return NextResponse\.json\(\{ error: 'Not found' \}, \{ status: 404 \}\)/.test(src), `${path}: another studio's game is not a 404`);
    }
    const post = read('src/app/api/studio/games/[slug]/builds/route.ts');
    const at = post.indexOf('export async function POST');
    const body = post.slice(at);
    assert.ok(body.indexOf('refuseBanned()') < body.indexOf('requireStudioUser()'), 'banned accounts are not refused first');
    assert.ok(body.includes('canSendBuild('), 'POST does not apply canSendBuild');
    // Checked as a new submission: own domain, the link scan, the waiting cap.
    for (const s of ['isOwnDomainUrl(', 'checkGame(', 'blockers(', 'MAX_WAITING']) assert.ok(body.includes(s), `POST skips ${s}`);
    assert.ok(body.indexOf('canSendBuild(') < body.indexOf('gameBuild.create'), 'creates before checking who may send');
    const patch = read('src/app/api/studio/games/[slug]/builds/[number]/route.ts');
    assert.ok(patch.includes('where: { id: build.id, status: build.status }'), 'studio action not guarded on the status it read');
    assert.ok(patch.includes('submissionId_number: { submissionId: game.submissionId, number }'), 'build looked up outside the game');
});

test('admin routes need an admin, and putting live swaps the arcade entry in the same transaction', () => {
    const list = read('src/app/api/admin/studio/builds/route.ts');
    assert.ok(list.includes('requireAdmin()'));
    const src = read('src/app/api/admin/studio/builds/[id]/route.ts');
    assert.ok(src.indexOf('refuseBanned()') < src.indexOf('requireAdmin()'));
    assert.ok(src.includes('adminBuildTransition('));
    assert.ok(src.includes("status: 'RETIRED'") && src.includes('pointGameAt(tx'), 'live does not retire the old build and swap the game');
    assert.ok(src.includes("studio_suspended"), 'a paused studio\'s build can go live');
    assert.ok(src.includes('revalidateTag(CATALOG_TAG)'));
    const swap = read('src/lib/studio/builds-server.ts');
    assert.ok(/catalogGame\.update\(\{ where: \{ slug: game\.slug \}, data: \{ url: build\.playUrl/.test(swap), 'the arcade entry keeps its slug and takes the new link');
    assert.ok(!/slug:\s*studioSlugFor/.test(swap), 'a new slug is made for a build');
    // Approving a game makes its first build.
    assert.ok(read('src/app/api/admin/studio/submissions/[id]/route.ts').includes('number: 1,'), 'approval does not create build #1');
});

test('the "changes needed" note of the expert board leads to the new-build form, and /studio links every live game to its builds', () => {
    const expert = read('src/app/[lang]/studio/studio-expert.tsx');
    assert.ok(expert.includes('/studio/games/${x.gameSlug}/builds#new-build'));
    assert.ok(read('src/app/[lang]/studio/games/[slug]/builds/builds-view.tsx').includes('id="new-build"'));
    assert.ok(read('src/app/[lang]/studio/studio-view.tsx').includes('/studio/games/${g.gameSlug}/builds'));
});

test('the migration keeps builds immutable, one live and one open per game, no grants and an empty search_path', () => {
    const sql = read('prisma/migrations/20270120100000_game_builds/migration.sql');
    assert.ok(sql.includes('CREATE UNIQUE INDEX "GameBuild_one_live"'));
    assert.ok(sql.includes('CREATE UNIQUE INDEX "GameBuild_one_open"'));
    assert.ok(sql.includes('ENABLE ROW LEVEL SECURITY'));
    assert.ok(!/GRANT /i.test(sql), 'a grant');
    assert.ok(!/DROP TABLE/i.test(sql), 'drops a table');
    const fns = sql.match(/CREATE OR REPLACE FUNCTION app_private\.\w+/g) ?? [];
    assert.equal(fns.length, 3);
    assert.equal((sql.match(/SET search_path = ''/g) ?? []).length, fns.length);
    for (const f of fns) assert.ok(sql.includes(`REVOKE ALL ON FUNCTION ${f.replace('CREATE OR REPLACE FUNCTION ', '')}() FROM PUBLIC`), f);
});

test('the trial frame uses the /play sandbox and only loads on demand', () => {
    const frame = read('src/components/studio-builds/build-frame.tsx');
    assert.ok(frame.includes('frameSandbox('));
    assert.ok(frame.includes('referrerPolicy="no-referrer"'));
    assert.ok(read('src/app/[lang]/studio/games/[slug]/builds/builds-view.tsx').includes("dynamic(() => import('@/src/components/studio-builds/build-frame')"));
});
