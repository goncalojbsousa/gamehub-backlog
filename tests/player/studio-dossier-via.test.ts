/**
 * G4 hồ sơ ra mắt và G5 link riêng của studio
 * (docs/nghiep-vu/57-ho-so-ra-mat-va-link-studio.md): who reads a dossier,
 * the sample threshold, what the studio link counts and what it never keeps.
 */
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';
import { DOSSIER_K, Q_MIN_SESSIONS, dossierAccess, dossierWindow, gate, milestoneEvidence, qualityView, type DossierViewer } from '../../src/lib/studio/dossier-rules';
import { VIA_K, isViaCode, notAVisit, overK, privacySignal, viaFromReferer, viaFromUrl, viaLink } from '../../src/lib/studio/via-rules';
import { viaSignature } from '../../src/lib/studio/via-edge';

const read = (p: string) => readFileSync(new URL(`../../${p}`, import.meta.url), 'utf8');
const headers = (h: Record<string, string>) => new Headers(h);
const CHROME = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';

test('dossier access: members of the game’s studio and admins only; another studio gets the same 404 as a missing game', () => {
    const base: DossierViewer = { signedIn: true, banned: false, admin: false, adult: true, studioGame: true, memberOfGameStudio: true };
    assert.equal(dossierAccess(base), 200);
    assert.equal(dossierAccess({ ...base, memberOfGameStudio: false }), 404, 'a member of another studio read the dossier');
    assert.equal(dossierAccess({ ...base, memberOfGameStudio: false, admin: true }), 200);
    assert.equal(dossierAccess({ ...base, memberOfGameStudio: false, admin: true, adult: false }), 200);
    assert.equal(dossierAccess({ ...base, signedIn: false }), 401);
    assert.equal(dossierAccess({ ...base, banned: true }), 403);
    assert.equal(dossierAccess({ ...base, banned: true, admin: true }), 403);
    assert.equal(dossierAccess({ ...base, adult: false }), 403);
    assert.equal(dossierAccess({ ...base, studioGame: false }), 404);
    assert.equal(dossierAccess({ ...base, studioGame: false, admin: true }), 404);

    // The route asks dossierAccess and studioRole (ACTIVE studios only), and reads the game's own studio.
    const route = read('src/app/api/studio/games/[slug]/dossier/route.ts');
    assert.ok(route.includes('dossierAccess(') && route.includes('studioRole(userId, game.studioId)'));
    assert.ok(route.includes("'private, no-store'"));
    // The page is not for search engines.
    assert.ok(read('src/app/[lang]/studio/games/[slug]/dossier/page.tsx').includes('index: false'));
});

test('dossier window: 28 whole Vietnam days up to yesterday, never before the game’s first day', () => {
    assert.deepEqual(dossierWindow('2026-10-01', '2026-12-20'), { from: '2026-11-22', to: '2026-12-19' });
    assert.deepEqual(dossierWindow('2026-12-10', '2026-12-20'), { from: '2026-12-10', to: '2026-12-19' });
    assert.deepEqual(dossierWindow('2026-12-19', '2026-12-20'), { from: '2026-12-19', to: '2026-12-19' });
    assert.equal(dossierWindow('2026-12-20', '2026-12-20'), null, 'a game live today has no whole day yet');
});

test('dossier threshold: under 20 players every figure is "not enough sample"; Q and P only from 200 sessions', () => {
    assert.equal(DOSSIER_K, 20);
    assert.deepEqual(gate(42, 19), { value: null, base: null });
    assert.deepEqual(gate(42, null), { value: null, base: null });
    assert.deepEqual(gate(42, 20), { value: 42, base: 20 });
    assert.deepEqual(gate(null, 25), { value: null, base: 25 });
    assert.equal(Q_MIN_SESSIONS, 200);
    assert.deepEqual(qualityView({ q: 71, p: 64, computedOn: new Date('2026-12-19T00:00:00Z'), sampleSessions: 199 }), { q: null, p: null, computedOn: '2026-12-19', sessions: 199, enough: false });
    assert.deepEqual(qualityView({ q: 71, p: 64, computedOn: '2026-12-19', sampleSessions: 200 }), { q: 71, p: 64, computedOn: '2026-12-19', sessions: 200, enough: true });
    assert.equal(qualityView(null), null);
    // Evidence links only once the milestone is accepted (as on /launchpad).
    assert.equal(milestoneEvidence('SUBMITTED', 'https://example.com/build'), null);
    assert.equal(milestoneEvidence('ACCEPTED', 'https://example.com/build'), 'https://example.com/build');

    // SQL never goes under 20 either, and the server shapes figures through gate().
    const sql = read('prisma/migrations/20270120130000_studio_dossier_via/migration.sql');
    assert.equal((sql.match(/greatest\(coalesce\(p_k, 20\), 20\)/g) ?? []).length, 2);
    const server = read('src/lib/studio/dossier.ts');
    assert.ok(server.includes('gate(value, base)'));
    const code = server.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, '');
    assert.ok(!/playerId|email|username|user: \{/.test(code), 'the dossier reads a personal field');
});

test('dossier wording: every figure has a label and a source; no promise of profit; all 12 languages', () => {
    const copy = read('src/app/[lang]/studio/games/[slug]/dossier/copy.ts');
    for (const key of ['players', 'sessions', 'loads', 'rounds', 'minutesPerPlayer', 'over3Pct', 'd1Pct', 'd7Pct', 'crashFreePct']) {
        assert.equal((copy.match(new RegExp(`\\n        ${key}: '`, 'g')) ?? []).length, 4, `${key}: label and method in vi and en`);
    }
    const langs = readdirSync(new URL('../../src/app/[lang]/studio/games/[slug]/dossier/copy-locales/', import.meta.url)).sort();
    assert.deepEqual(langs, ['ar.ts', 'es.ts', 'fr.ts', 'hi.ts', 'it.ts', 'ja.ts', 'ko.ts', 'pt.ts', 'ru.ts', 'zh.ts']);
    for (const f of langs) {
        assert.ok(read(`src/app/[lang]/studio/insights/copy-locales/${f}`).includes('via: {'), `insights ${f} lacks the studio link`);
    }
    assert.ok(!/\b(token|NFT|crypto|USDT|cổ phần|lãi suất)\b/i.test(copy));
});

test('studio link: valid codes, studio games only, English lowercase query key', () => {
    assert.ok(isViaCode('ab12cd34'));
    for (const bad of ['AB12CD34', 'ab12cd3', 'ab12cd345', 'ab12-d34', '', null]) assert.equal(isViaCode(bad), false, String(bad));
    const t = viaFromUrl('/play/st-1a2b3c4d', new URLSearchParams('via=ab12cd34'));
    assert.deepEqual(t, { code: 'ab12cd34', segment: 'st-1a2b3c4d', slugs: ['st-1a2b3c4d'] });
    assert.equal(viaFromUrl('/play/st-1a2b3c4d', new URLSearchParams('via=AB12CD34')), null);
    assert.equal(viaFromUrl('/play/st-1a2b3c4d', new URLSearchParams('ref=ab12cd34')), null);
    assert.equal(viaFromUrl('/play/6z0zgn4rj', new URLSearchParams('via=ab12cd34')), null, 'only studio games have a studio link');
    assert.equal(viaFromUrl('/games/st-1a2b3c4d', new URLSearchParams('via=ab12cd34')), null);
    assert.equal(viaLink('https://game9k.com/', '/play/st-1a2b3c4d', 'ab12cd34'), 'https://game9k.com/play/st-1a2b3c4d?via=ab12cd34');

    // The sync counts only when sent from a page of this site that still carries ?via.
    assert.deepEqual(viaFromReferer('https://game9k.com/play/st-1a2b3c4d?via=ab12cd34', 'https://game9k.com/api/player/sync')?.slugs, ['st-1a2b3c4d']);
    assert.equal(viaFromReferer('https://evil.example/play/st-1a2b3c4d?via=ab12cd34', 'https://game9k.com/api/player/sync'), null);
    assert.equal(viaFromReferer('https://game9k.com/play/st-1a2b3c4d', 'https://game9k.com/api/player/sync'), null);
    assert.equal(viaFromReferer(null, 'https://game9k.com/api/player/sync'), null);
});

test('studio link: no counting for GPC/DNT, robots, link previews or prefetches; totals under 20 hidden', () => {
    assert.equal(privacySignal(headers({ 'sec-gpc': '1' })), true);
    assert.equal(privacySignal(headers({ dnt: '1' })), true);
    assert.equal(privacySignal(headers({})), false);
    assert.equal(notAVisit(headers({ 'user-agent': CHROME })), false);
    for (const ua of ['Googlebot/2.1', 'facebookexternalhit/1.1', 'TelegramBot (like TwitterBot)', 'curl/8.0', '']) {
        assert.equal(notAVisit(headers({ 'user-agent': ua })), true, ua);
    }
    assert.equal(notAVisit(headers({ 'user-agent': CHROME, 'next-router-prefetch': '1' })), true);
    assert.equal(notAVisit(headers({ 'user-agent': CHROME, 'sec-purpose': 'prefetch;prerender' })), true);
    assert.equal(VIA_K, 20);
    assert.equal(overK(19), null);
    assert.equal(overK(20), 20);
    assert.equal(overK(null), null);
});

test('studio link: an open is posted only with an HMAC over code, path, time and IP', async () => {
    const a = await viaSignature('secret', 'ab12cd34', 'st-1a2b3c4d', '1000', '1.2.3.4');
    assert.match(a, /^[0-9a-f]{64}$/);
    assert.equal(a, await viaSignature('secret', 'ab12cd34', 'st-1a2b3c4d', '1000', '1.2.3.4'));
    assert.notEqual(a, await viaSignature('secret', 'ab12cd34', 'st-1a2b3c4d', '1000', '1.2.3.5'));
    assert.notEqual(a, await viaSignature('other', 'ab12cd34', 'st-1a2b3c4d', '1000', '1.2.3.4'));
    const route = read('src/app/api/studio/via/route.ts');
    assert.ok(route.includes('timingSafeEqual') && route.includes('VIA_SIG_TTL_MS') && route.includes('allowOpen('));
    assert.ok(route.includes('status: 204'), 'the answer must not tell whether a code exists');
});

test('studio link keeps nothing about the player: no cookie, no storage, no player column', () => {
    const sql = read('prisma/migrations/20270120130000_studio_dossier_via/migration.sql');
    const tables = sql.slice(sql.indexOf('CREATE TABLE IF NOT EXISTS "StudioViaCode"'), sql.indexOf('ALTER TABLE "StudioViaCode" ENABLE'));
    assert.ok(!/player|user|"ip"|agent|cookie/i.test(tables.replace(/--[^\n]*/g, '')), 'a via table has a personal column');
    assert.ok(sql.includes('ALTER TABLE "StudioViaCode" ENABLE ROW LEVEL SECURITY') && sql.includes('ALTER TABLE "StudioViaDay" ENABLE ROW LEVEL SECURITY'));
    assert.equal((sql.match(/SECURITY DEFINER SET search_path = ''/g) ?? []).length, 4);
    assert.equal((sql.match(/REVOKE ALL ON FUNCTION app_private\.studio_(via|dossier)_\w+\([^)]*\) FROM PUBLIC;/g) ?? []).length, 4);

    for (const f of ['src/lib/studio/via-rules.ts', 'src/lib/studio/via-edge.ts', 'src/lib/studio/via.ts', 'src/app/api/studio/via/route.ts']) {
        const src = read(f).replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, '');
        assert.ok(!/cookies\(|set-cookie|localStorage|sessionStorage|indexedDB/i.test(src), `${f} stores something on the device`);
    }
    // The flood guard keeps a hash of the IP in memory only, never in the database.
    const server = read('src/lib/studio/via.ts');
    assert.ok(server.includes("createHash('sha256')") && !/INSERT[^`]*ip/i.test(server));
});

test('studio link does not make /play heavier: counted in the middleware and the sync API, nothing on the play page', () => {
    const mw = read('src/middleware.ts');
    assert.ok(mw.includes('countViaOpen(request, event)'));
    for (const f of readdirSync(new URL('../../src/app/[lang]/play/[id]/', import.meta.url)).filter((x) => /\.tsx?$/.test(x))) {
        assert.ok(!/via-rules|via-edge|studio\/via|[?&]via=/.test(read(`src/app/[lang]/play/[id]/${f}`)), `src/app/[lang]/play/[id]/${f} touches the studio link`);
    }
    for (const f of ['src/components/play/use-play-session.ts', 'src/lib/player/sync.ts', 'src/lib/player/record.ts', 'src/context/playerContext.tsx']) {
        assert.ok(!/via-rules|studio\/via/.test(read(f)), `${f} touches the studio link`);
    }
    // The sync adds the batch to the totals in the same transaction, behind a savepoint.
    const sync = read('src/app/api/player/sync/route.ts');
    assert.ok(sync.includes('viaFromReferer(') && sync.includes('privacySignal(') && sync.includes('$transaction') && sync.includes('SAVEPOINT via'));
});

test('studio link: no reward or ad for clicking, and the copy says so in every language', () => {
    const copy = read('src/app/[lang]/studio/insights/copy.ts');
    assert.ok(copy.includes('không tặng quà, điểm hay vật phẩm cho người chơi vì bấm link'));
    assert.ok(copy.includes('no gifts, points or items for players for clicking the link'));
    for (const f of ['src/lib/studio/via.ts', 'src/lib/studio/via-rules.ts', 'src/app/api/studio/via/route.ts', 'src/app/[lang]/studio/insights/via-section.tsx']) {
        assert.ok(!/\b(xp|addXp|reward\w*|grant\w*|coins?|bonus)\b/i.test(read(f).replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, '')), `${f} rewards a click`);
    }
});
