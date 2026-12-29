/**
 * P0 launchpad gates (reports/Gây quỹ và phát hành game studio.md, rows 1–5):
 * sample floor, genre thresholds, the play-time pair, SDK ready/loading/errors,
 * the frame sandbox and the own-domain refusal.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { join } from 'node:path';
import {
    DEFAULT_RETENTION, MIN_SOFT_LAUNCH_DAYS, MIN_SOFT_LAUNCH_PLAYS, canExpand, daysBetween, failingMetrics, retentionFor, sampleState, thresholdsFor, type Metrics,
} from '../../src/lib/expert/rules';
import { autoMetrics, crashFreePct, toLaunchStats, type LaunchStats } from '../../src/lib/expert/launch-math';
import { MAX_ERROR_REPORTS, parseSdkMessage } from '../../src/lib/player/playSession';
import { BASE_SANDBOX, frameSandbox } from '../../src/lib/player/sandbox';
import { isGame9kHost, isGame9kUrl } from '../../src/lib/studio/fields';

// ── 1. Sample and thresholds ───────────────────────────────────────────────
test('sample: 300 plays AND 7 days, whichever comes later', () => {
    assert.equal(MIN_SOFT_LAUNCH_PLAYS, 300);
    assert.equal(MIN_SOFT_LAUNCH_DAYS, 7);
    assert.deepEqual(sampleState(30, 14), { enough: false, playsLeft: 270, daysLeft: 0 });
    assert.deepEqual(sampleState(900, 3), { enough: false, playsLeft: 0, daysLeft: 4 });
    assert.deepEqual(sampleState(300, 7), { enough: true, playsLeft: 0, daysLeft: 0 });
    assert.deepEqual(sampleState(-5, -1), { enough: false, playsLeft: 300, daysLeft: 7 });
    assert.equal(daysBetween('2026-12-25', '2027-01-01'), 7);
    assert.equal(daysBetween('2027-01-01', '2027-01-01'), 0);
});

test('return thresholds: 12%/4% by default, lower for puzzle-like genres, adjustable defaults elsewhere', () => {
    assert.deepEqual(DEFAULT_RETENTION, { d1Pct: 12, d7Pct: 4 });
    assert.deepEqual(retentionFor('puzzle', DEFAULT_RETENTION), { d1Pct: 10, d7Pct: 3, source: 'genre' });
    assert.deepEqual(retentionFor('racing', { d1Pct: 15, d7Pct: 5 }), { d1Pct: 15, d7Pct: 5, source: 'default' });
    assert.deepEqual(retentionFor(null, DEFAULT_RETENTION), { d1Pct: 12, d7Pct: 4, source: 'default' });
    const t = thresholdsFor(DEFAULT_RETENTION);
    assert.equal(t.playMin, 3);
    assert.equal(t.over3Pct, 25);
    assert.equal(t.d1Pct, 12);
});

// ── 2. Play time (Poki Player Fit) ─────────────────────────────────────────
const good: Metrics = { crashFreePct: 99.5, loadSec: 3, firstRoundPct: 90, likePct: 85, d1Pct: 14, d7Pct: 5, playMin: 3.2, over3Pct: 10 };

test('play time: 3 minutes on average OR 25% of plays over 3 minutes', () => {
    const t = thresholdsFor(DEFAULT_RETENTION);
    assert.ok(canExpand(good, t), 'average alone');
    assert.ok(canExpand({ ...good, playMin: 1.5, over3Pct: 25 }, t), 'share alone');
    assert.deepEqual(failingMetrics({ ...good, playMin: 2.9, over3Pct: 24 }, t), ['playMin', 'over3Pct']);
    assert.deepEqual(failingMetrics({ ...good, playMin: null, over3Pct: null }, t), ['playMin', 'over3Pct']);
    assert.deepEqual(failingMetrics({ ...good, d1Pct: 11, playMin: 1, over3Pct: 40 }, t), ['d1Pct']);
    // A decision stored before the pair existed does not ask for it.
    const old = { ...t, playMin: null, over3Pct: null };
    assert.ok(canExpand({ ...good, playMin: null, over3Pct: null }, old));
});

const launch = (o: Partial<LaunchStats> = {}): LaunchStats => ({
    plays: 400, players: 250, playMin: 3.4, over3Pct: 31, roundMedianSec: 75, readyCount: 0, readyMedianMs: null, sdkPlays: 0, errorPlays: 0, crashFreePct: null, ...o,
});

test('launch numbers: crash-free from SDK plays, load time to G9K.ready() when reported', () => {
    assert.equal(crashFreePct(0, 0), null);
    assert.equal(crashFreePct(400, 2), 99.5);
    assert.equal(crashFreePct(3, 9), 0);
    const row = toLaunchStats({ slug: 'g', plays: BigInt(5), players: BigInt(4), play_min: 2.6, over3_pct: 40, round_median_sec: 90, ready_n: BigInt(2), ready_median_ms: 1500, sdk_plays: BigInt(2), error_plays: BigInt(1) });
    assert.equal(row.crashFreePct, 50);
    assert.equal(row.playMin, 2.6);
    const soft = { load_median_ms: 4500, first_round_pct: 88, d1_pct: 13, d7_pct: 4 };

    const frame = autoMetrics(soft, launch(), true);
    assert.equal(frame.loadFromReady, false);
    assert.equal(frame.metrics.loadSec, 4.5);
    assert.equal(frame.crashAuto, false, 'no SDK: crash-free stays manual');
    assert.equal(frame.metrics.crashFreePct, null);

    const sdk = autoMetrics(soft, launch({ readyCount: 120, readyMedianMs: 2340, sdkPlays: 380, errorPlays: 1, crashFreePct: 99.7 }), true);
    assert.equal(sdk.loadFromReady, true);
    assert.equal(sdk.metrics.loadSec, 2.3);
    assert.equal(sdk.crashAuto, true);
    assert.equal(sdk.metrics.crashFreePct, 99.7);
    assert.equal(sdk.metrics.over3Pct, 31);

    // Too small a sample: no automatic number is shown as a result.
    const early = autoMetrics(soft, launch(), false);
    assert.ok(Object.values(early.metrics).every((v) => v === null));
});

// ── 3. SDK ─────────────────────────────────────────────────────────────────
test('play page reads ready, loading and error kinds only', () => {
    const o = 'https://game.example';
    assert.deepEqual(parseSdkMessage({ type: 'g9k:ready' }, o, [o]), { type: 'ready' });
    assert.deepEqual(parseSdkMessage({ type: 'g9k:loading', pct: 140.4 }, o, [o]), { type: 'loading', pct: 100 });
    assert.equal(parseSdkMessage({ type: 'g9k:loading', pct: 'x' }, o, [o]), null);
    assert.deepEqual(parseSdkMessage({ type: 'g9k:error', kind: 'TypeError' }, o, [o]), { type: 'error', kind: 'TypeError' });
    // A message or a stack is never passed on as the kind.
    assert.deepEqual(parseSdkMessage({ type: 'g9k:error', kind: 'Cannot read x of undefined at main.js:1' }, o, [o]), { type: 'error', kind: 'Error' });
    assert.equal(parseSdkMessage({ type: 'g9k:ready' }, 'https://evil.example', [o]), null);
    assert.ok(MAX_ERROR_REPORTS <= 5);
});

/** Runs public/g/g9k.js with listeners we can fire. */
function sdk({ auto = false, page = 'https://game9khub.vercel.app', src = 'https://game9khub.vercel.app/g/g9k.js' } = {}) {
    const sent: Record<string, unknown>[] = [];
    const listeners: Record<string, ((e: unknown) => void)[]> = {};
    const window: Record<string, unknown> = {
        parent: { postMessage: (m: unknown) => sent.push({ ...(m as object) }) },
        addEventListener: (name: string, fn: (e: unknown) => void) => (listeners[name] ??= []).push(fn),
    };
    const context = vm.createContext({
        window,
        location: { ancestorOrigins: [page] },
        document: { currentScript: { src, hasAttribute: () => auto }, referrer: '' },
        navigator: { language: 'vi' },
        console: { warn: () => undefined },
        URL,
        Date,
    });
    vm.runInContext(readFileSync('public/g/g9k.js', 'utf8'), context);
    const fire = (name: string, e: unknown) => listeners[name]?.forEach((fn) => fn(e));
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return { sent, g: window as any, fire };
}

test('SDK 3: loading only moves forward, ready counts once', () => {
    const { sent, g } = sdk();
    assert.equal(g.G9K.version, 3);
    g.G9K.loading(10);
    g.G9K.loading(5);
    g.G9K.loading(55.6);
    g.G9K.loading('x');
    g.G9K.ready();
    g.G9K.ready();
    g.G9K.loading(90);
    assert.deepEqual(sent, [{ type: 'g9k:loading', pct: 10 }, { type: 'g9k:loading', pct: 56 }, { type: 'g9k:ready' }]);
});

test('SDK 3: uncaught errors are sent as their kind only, a few at most', () => {
    const { sent, fire, g } = sdk();
    const err = new TypeError('player Lan has 3 lives at https://x/main.js');
    fire('error', { target: g, error: err, message: err.message, filename: 'https://x/main.js' });
    fire('error', { target: g, error: new TypeError('again') }); // same kind: once
    fire('error', { target: g, error: null, message: 'Script error.' }); // another origin
    fire('error', { target: { tagName: 'IMG' } }); // a missing picture is not a crash
    fire('error', { target: { tagName: 'script' } });
    fire('unhandledrejection', { reason: new RangeError('x') });
    fire('unhandledrejection', { reason: 'just a string' });
    fire('unhandledrejection', { reason: { name: 'a b c <script>' } });
    fire('error', { target: g, error: new SyntaxError('late') }); // over the cap
    assert.deepEqual(sent, [
        { type: 'g9k:error', kind: 'TypeError' },
        { type: 'g9k:error', kind: 'ScriptError' },
        { type: 'g9k:error', kind: 'ScriptLoadError' },
        { type: 'g9k:error', kind: 'RangeError' },
        { type: 'g9k:error', kind: 'UnhandledRejection' },
    ]);
    assert.ok(!JSON.stringify(sent).includes('Lan'), 'nothing of the message leaves the game');
});

test('SDK 3 automatic mode: Poki gameLoadingFinished and CrazyGames loadingStop mean ready', async () => {
    const poki = sdk({ auto: true });
    poki.g.PokiSDK.gameLoadingProgress({ percentageDone: 30 });
    poki.g.PokiSDK.gameLoadingFinished();
    assert.deepEqual(poki.sent, [{ type: 'g9k:loading', pct: 30 }, { type: 'g9k:ready' }]);
    const crazy = sdk({ auto: true });
    crazy.g.CrazyGames.SDK.game.loadingStart();
    crazy.g.CrazyGames.SDK.game.loadingStop();
    assert.deepEqual(crazy.sent, [{ type: 'g9k:loading', pct: 0 }, { type: 'g9k:ready' }]);
});

test('SDK 3 automatic mode works on game9k.com whichever Game9K address the game loads it from', () => {
    for (const [page, src] of [
        ['https://game9k.com', 'https://game9khub.vercel.app/g/g9k.js'],
        ['https://game9k.com', 'https://game9k.com/g/g9k.js'],
        ['https://www.game9k.com', 'https://game9k.com/g/g9k.js'],
    ]) {
        const run = sdk({ auto: true, page, src });
        run.g.PokiSDK.gameLoadingFinished();
        assert.deepEqual(run.sent, [{ type: 'g9k:ready' }], `${page} ← ${src}`);
    }
    const elsewhere = sdk({ auto: true, page: 'https://poki.com', src: 'https://game9k.com/g/g9k.js' });
    assert.equal(elsewhere.g.PokiSDK, undefined, 'on another site the line does nothing');
});

// ── 4. Isolation ───────────────────────────────────────────────────────────
test('Game9K hosts: the site, its subdomains and previews; not look-alikes', () => {
    assert.ok(isGame9kHost('game9khub.vercel.app'));
    assert.ok(isGame9kHost('game9k.com'));
    assert.ok(isGame9kHost('www.game9k.com'));
    assert.ok(isGame9kHost('9kholdings.com'));
    assert.ok(!isGame9kHost('game9k.com.evil.com'));
    assert.ok(!isGame9kHost('notgame9k.com'));
    assert.ok(isGame9kUrl('https://www.game9k.com/g/snow-plow/'));
    assert.ok(isGame9kHost('GAME9KHUB.vercel.app.'));
    assert.ok(isGame9kHost('game9khub-git-main-team.vercel.app'));
    assert.ok(isGame9kHost('cdn.game9k.vn', ['game9k.vn']));
    assert.ok(!isGame9kHost('game9khub.vercel.app.evil.com'));
    assert.ok(!isGame9kHost('my-game9khub.vercel.app'));
    assert.ok(!isGame9kHost('studio.itch.io'));
    assert.ok(isGame9kUrl('https://game9khub.vercel.app/g/snow-plow/'));
    assert.ok(!isGame9kUrl('not a url'));
});

test('the submission refuses a game served from Game9K itself', async () => {
    const { submissionSchema } = await import('../../src/lib/studio/rules');
    const base = {
        studioId: '6f1c2c1e-1b7a-4e0e-9a51-0f6d1b2c3d4e', title: 'Game thử', imageUrl: 'https://cdn.example.com/a.png', category: 'puzzle',
        description: 'Một game giải đố đủ dài để qua kiểm tra.', ageRating: 'ALL', primarySkill: null, orientation: 'BOTH', usesSdk: false,
        gates: { legal: true, safety: true, fair: true, tech: true }, declaration: {},
    };
    const r = submissionSchema.safeParse({ ...base, playUrl: 'https://game9khub.vercel.app/g/x/index.html' });
    assert.ok(!r.success);
    assert.ok(r.error.issues.some((i) => i.path[0] === 'playUrl' && i.message === 'own_domain'));
    const other = submissionSchema.safeParse({ ...base, playUrl: 'https://studio.itch.io/game' });
    assert.ok(other.success || !other.error.issues.some((i) => i.path[0] === 'playUrl'));
});

test('frame sandbox: allow-same-origin only where it cannot reach Game9K', () => {
    const page = 'https://game9khub.vercel.app';
    const same = `${BASE_SANDBOX} allow-same-origin`;
    assert.deepEqual(frameSandbox('/g/snow-plow/', page, true), { sandbox: `${same} allow-downloads`, opaque: false });
    assert.deepEqual(frameSandbox('https://html5.gamemonetize.co/abc/', page, false), { sandbox: same, opaque: false });
    for (const url of ['/g/rogue.html', 'https://game9khub.vercel.app/x', 'https://game9khub-git-dev.vercel.app/x', 'http://localhost:3000/x']) {
        const pageOrigin = url.startsWith('http://localhost') ? 'http://localhost:3000' : page;
        const s = frameSandbox(url, pageOrigin, false);
        assert.equal(s.opaque, true, url);
        assert.ok(!s.sandbox.includes('allow-same-origin'), url);
        assert.ok(s.sandbox.includes('allow-scripts'), url);
    }
});

// ── 5. Numbered rules and feedback ─────────────────────────────────────────
test('G9K rules: numbered in order, unique, each tied to a QA gate, the required topics present', async () => {
    const { GAME_RULES, RULE_CODE_RE, cleanRuleCodes, gatesOfRules } = await import('../../src/lib/studio/game-rules');
    GAME_RULES.forEach((r, i) => {
        assert.equal(r.code, `G9K-${i + 1}`);
        assert.match(r.code, RULE_CODE_RE);
        assert.ok(['legal', 'safety', 'fair', 'tech'].includes(r.gate), r.code);
        for (const lang of [r.vi, r.en]) assert.ok(lang.title.length > 5 && lang.text.length > 20, r.code);
    });
    const vi = GAME_RULES.map((r) => `${r.vi.title} ${r.vi.text}`.toLowerCase()).join('\n');
    for (const topic of ['cờ bạc', 'game bài', 'crypto', 'nft', 'token', 'quảng cáo riêng', 'link ra ngoài', 'quảng bá chéo', 'tắt tiếng', 'lớp phủ', 'nhãn tuổi', 'điện thoại']) {
        assert.ok(vi.includes(topic), topic);
    }
    assert.deepEqual(cleanRuleCodes(['G9K-7', 'G9K-3', 'G9K-7', 'G9K-99', 7, 'x']), ['G9K-3', 'G9K-7']);
    assert.deepEqual(gatesOfRules(['G9K-7', 'G9K-3', 'G9K-1']), ['legal', 'safety', 'tech']);
});

test('QA verdicts carry rules; the studio writes and resubmits with a note', async () => {
    const { canMessage, messageSchema, resubmitSchema, reviewSchema, reviewTransition } = await import('../../src/lib/studio/rules');
    assert.ok(reviewSchema.safeParse({ action: 'changes', note: 'Âm thanh còn kêu', rules: ['G9K-7'] }).success);
    assert.ok(!reviewSchema.safeParse({ action: 'changes', note: 'x', rules: ['G9K-0'] }).success);
    assert.ok(!reviewSchema.safeParse({ action: 'changes', note: 'x', rules: Array.from({ length: 13 }, (_, i) => `G9K-${i + 1}`) }).success);
    assert.deepEqual(reviewTransition('SUBMITTED', 'changes', 'Âm thanh còn kêu'), { ok: false, error: 'rules_required' });
    assert.deepEqual(reviewTransition('SUBMITTED', 'changes', 'Âm thanh còn kêu', {}, ['G9K-7']), { ok: true, to: 'CHANGES' });
    assert.ok(messageSchema.safeParse({ body: 'Đã sửa, nhờ xem lại' }).success);
    assert.ok(!messageSchema.safeParse({ body: '   ' }).success);
    assert.ok(!messageSchema.safeParse({ body: 'x'.repeat(2001) }).success);
    assert.equal(resubmitSchema.shape.changeNote.parse(undefined), '');
    assert.equal(canMessage('CHANGES'), true);
    assert.equal(canMessage('WITHDRAWN'), false);
});

test('rules page is public and linked from the studio guide and the submit form', () => {
    const page = readFileSync('src/app/[lang]/studio/rules/rules-view.tsx', 'utf8');
    assert.ok(!/requireStudioUser|useSession/.test(page), 'no sign-in needed to read the rules');
    assert.ok(readFileSync('src/app/[lang]/studio/studio-guide.tsx', 'utf8').includes('/studio/rules'));
    assert.ok(readFileSync('src/app/[lang]/studio/submit/submit-view.tsx', 'utf8').includes('/studio/rules'));
    // A verdict is written to the thread in the same transaction as the status.
    const admin = readFileSync('src/app/api/admin/studio/submissions/[id]/route.ts', 'utf8');
    assert.match(admin, /submissionMessage\.create\([^)]*kind: 'VERDICT'/);
});

test('round videos: own games load the recorder (every canvas game now, doc 151), which starts off and records no camera or mic', () => {
    const read = (path: string) => readFileSync(join(process.cwd(), path), 'utf8');
    for (const slug of ['chip-runner', 'chip-garden-design', 'organ-tank']) assert.match(read(`public/g/${slug}/index.html`), /<script src="\.\.\/clip\.js"[^>]*data-id="g9k-[a-z0-9-]+"><\/script>/, slug);
    const code = read('public/g/clip.js');
    assert.doesNotMatch(code, /getUserMedia|getDisplayMedia|fetch\(|XMLHttpRequest|sendBeacon/);
    assert.match(code, /localStorage\.getItem\(KEY\) === '1'/);
});
