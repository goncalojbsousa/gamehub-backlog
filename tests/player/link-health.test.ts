import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { batchSize, checkLink, classifyError, classifyStatus, LINK_CHECK_USER_AGENT, pickBatch, probeUrl, runChecks, type Candidate, type HealthRow } from '../../src/lib/link-health/check';
import { isMissingSchema } from '../../src/lib/link-health/down';
import { linkHealthCopy } from '../../src/components/admin/link-health-copy';
import { playComboGames } from '../../src/data/playcombo-games';

// Doc 33 · Kiểm link game hằng đêm.

test('only 404 and 410 are dead; 403, 405, 429 and 5xx are unclear', () => {
    for (const s of [200, 204, 301, 302, 304]) assert.equal(classifyStatus(s), 'OK', String(s));
    for (const s of [404, 410]) assert.equal(classifyStatus(s), 'DEAD', String(s));
    for (const s of [400, 401, 403, 405, 429, 451, 500, 502, 503]) assert.equal(classifyStatus(s), 'UNCLEAR', String(s));
});

test('DNS, refused and timeout are dead; reset and TLS problems are unclear', () => {
    assert.deepEqual(classifyError(Object.assign(new Error('x'), { name: 'TimeoutError' })), { result: 'DEAD', error: 'timeout' });
    assert.deepEqual(classifyError(new TypeError('fetch failed', { cause: { code: 'ENOTFOUND' } })), { result: 'DEAD', error: 'dns' });
    assert.deepEqual(classifyError(new TypeError('fetch failed', { cause: { code: 'ECONNREFUSED' } })), { result: 'DEAD', error: 'refused' });
    assert.equal(classifyError(new TypeError('fetch failed', { cause: { code: 'ECONNRESET' } })).result, 'UNCLEAR');
    assert.equal(classifyError(new TypeError('fetch failed', { cause: { code: 'EAI_AGAIN' } })).result, 'UNCLEAR');
    assert.equal(classifyError(new TypeError('fetch failed', { cause: { code: 'CERT_HAS_EXPIRED' } })).result, 'UNCLEAR');
    assert.equal(classifyError(null).result, 'UNCLEAR');
});

test('GamePix is asked through its catalogue API; own games need no network', () => {
    assert.equal(probeUrl('https://play.gamepix.com/2048-ballz/embed?sid=NNO65'), 'https://api.gamepix.com/v3/games/ns/2048-ballz');
    assert.equal(probeUrl('https://html5.gamemonetize.co/abc/'), 'https://html5.gamemonetize.co/abc/');
    assert.equal(probeUrl('/g/do-min/'), null);
    assert.equal(probeUrl('javascript:alert(1)'), null);
});

function fakeFetch(answers: Record<string, number | Error>) {
    const calls: string[] = [];
    const impl = async (url: string, init?: RequestInit) => {
        const method = init?.method ?? 'GET';
        calls.push(`${method} ${url}`);
        assert.equal((init?.headers as Record<string, string>)['user-agent'], LINK_CHECK_USER_AGENT);
        const a = answers[`${method} ${url}`] ?? answers[url];
        if (a instanceof Error) throw a;
        return new Response(method === 'HEAD' ? null : 'body', { status: a ?? 200 });
    };
    return { impl, calls };
}

test('a publisher that refuses HEAD is asked with GET and counts as alive', async () => {
    const f = fakeFetch({ 'HEAD https://h.test/g': 405, 'GET https://h.test/g': 200 });
    const r = await checkLink('g', 'https://h.test/g', f.impl);
    assert.equal(r.result, 'OK');
    assert.deepEqual(f.calls, ['HEAD https://h.test/g', 'GET https://h.test/g']);
});

test('a bot wall (403 on both) is unclear, never dead', async () => {
    const f = fakeFetch({ 'https://h.test/g': 403 });
    assert.equal((await checkLink('g', 'https://h.test/g', f.impl)).result, 'UNCLEAR');
});

test('a 404 on HEAD is confirmed with GET before it counts', async () => {
    const wrong = fakeFetch({ 'HEAD https://h.test/g': 404, 'GET https://h.test/g': 200 });
    assert.equal((await checkLink('g', 'https://h.test/g', wrong.impl)).result, 'OK');
    const gone = fakeFetch({ 'https://h.test/g': 410 });
    const r = await checkLink('g', 'https://h.test/g', gone.impl);
    assert.equal(r.result, 'DEAD');
    assert.equal(r.status, 410);
});

test('a DNS failure is not asked twice', async () => {
    const f = fakeFetch({ 'HEAD https://gone.test/': new TypeError('fetch failed', { cause: { code: 'ENOTFOUND' } }) });
    const r = await checkLink('g', 'https://gone.test/', f.impl);
    assert.deepEqual([r.result, r.error, f.calls.length], ['DEAD', 'dns', 1]);
});

test('the result carries the game address, not the probe address', async () => {
    const f = fakeFetch({});
    const r = await checkLink('g', 'https://play.gamepix.com/x/embed?sid=1', f.impl);
    assert.equal(r.url, 'https://play.gamepix.com/x/embed?sid=1');
    assert.match(f.calls[0], /api\.gamepix\.com\/v3\/games\/ns\/x$/);
});

test('GamePix API out of reach is unclear, its 404 is dead', async () => {
    const api = 'https://api.gamepix.com/v3/games/ns/x';
    const down = fakeFetch({ [`HEAD ${api}`]: new TypeError('fetch failed', { cause: { code: 'ENOTFOUND' } }) });
    const r = await checkLink('x', 'https://play.gamepix.com/x/embed', down.impl);
    assert.deepEqual([r.result, r.error], ['UNCLEAR', 'api dns']);
    const gone = fakeFetch({ [api]: 404 });
    assert.equal((await checkLink('x', 'https://play.gamepix.com/x/embed', gone.impl)).result, 'DEAD');
});

const now = new Date('2027-01-16T19:00:00Z');
const days = (n: number) => new Date(now.getTime() - n * 86_400_000);
const row = (gameSlug: string, lastCheckedAt: Date | null, consecutiveFailures = 0, demotedAt: Date | null = null): HealthRow => ({ gameSlug, lastCheckedAt, consecutiveFailures, demotedAt });
const c = (id: string, url = `https://h.test/${id}`): Candidate => ({ id, url });

test('tonight: suspects and demoted first, then never checked, then overdue; fresh and own games skipped', () => {
    const health = new Map([
        row('fresh', days(2)),
        row('old', days(8)),
        row('prio-old', days(4)),
        row('suspect', days(1), 1),
        row('down', days(1), 2, days(3)),
    ].map((r) => [r.gameSlug, r]));
    const picked = pickBatch([c('fresh'), c('old'), c('prio-old'), c('new'), c('suspect'), c('down'), c('own', '/g/x/')], health, new Set(['prio-old']), now).map((x) => x.id);
    assert.deepEqual(picked, ['down', 'suspect', 'new', 'prio-old', 'old']);
});

test('a priority game is due after 3 days, the rest after 7', () => {
    const health = new Map([row('p', days(3)), row('n', days(3))].map((r) => [r.gameSlug, r]));
    assert.deepEqual(pickBatch([c('p'), c('n')], health, new Set(['p']), now).map((x) => x.id), ['p']);
});

test('the whole catalogue fits in about a week of nights', () => {
    const n = playComboGames.length;
    assert.ok(batchSize(n) * 7 >= n, `${batchSize(n)} a night for ${n} games`);
    assert.ok(batchSize(n) <= 450);
    assert.equal(pickBatch(Array.from({ length: 1000 }, (_, i) => c(`g${i}`)), new Map(), new Set(), now, 50).length, 50);
});

test('checks stop starting once the time left cannot fit another', async () => {
    let clock = 0;
    const out = await runChecks(Array.from({ length: 20 }, (_, i) => c(`g${i}`)), 10_000, async (x) => {
        clock += 1_000;
        return { slug: x.id, url: x.url, result: 'OK', ms: 1_000 };
    }, 1, 2_000, () => clock);
    assert.equal(out.length, 8); // starts at 0…7 s: one more would end past 10 s
});

test('a missing table or function reads as "not migrated"', () => {
    assert.equal(isMissingSchema({ code: 'P2021' }), true);
    assert.equal(isMissingSchema({ code: 'P2010', meta: { code: '42883' } }), true);
    assert.equal(isMissingSchema({ message: 'relation "public.GameLinkHealth" does not exist' }), true);
    assert.equal(isMissingSchema({ message: 'function app_private.game_link_record(jsonb, integer) does not exist' }), true);
    assert.equal(isMissingSchema({ code: 'P1001', message: 'Can\'t reach database server' }), false);
    assert.equal(isMissingSchema(null), false);
});

test('admin wording exists in all 12 languages, with the same placeholders', () => {
    const vi = linkHealthCopy('vi');
    const holes = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join();
    for (const lang of ['en', 'zh', 'es', 'hi', 'ar', 'fr', 'pt', 'ru', 'ja', 'ko', 'it']) {
        const tr = linkHealthCopy(lang);
        for (const k of Object.keys(vi) as (keyof typeof vi)[]) {
            assert.ok(tr[k]?.trim(), `${lang}.${k} empty`);
            assert.equal(holes(tr[k]), holes(vi[k]), `${lang}.${k} placeholders`);
            assert.notEqual(tr[k], vi[k], `${lang}.${k} left in Vietnamese`);
        }
    }
});

test('the nightly cron runs the link check and Vercel keeps exactly two crons', () => {
    const route = readFileSync('src/app/api/cron/nightly/route.ts', 'utf8');
    assert.match(route, /runNightlyLinkCheck\(/);
    const crons = JSON.parse(readFileSync('vercel.json', 'utf8')).crons as { path: string }[];
    assert.deepEqual(crons.map((x) => x.path).sort(), ['/api/cron/daily-push', '/api/cron/nightly']);
});

test('shelves treat a link-down game as hidden, and survive the table missing', () => {
    const hidden = readFileSync('src/lib/shelves/hidden.ts', 'utf8');
    assert.match(hidden, /linkDownSlugs\(\)/);
    const server = readFileSync('src/lib/shelves/server.ts', 'utf8');
    assert.equal((server.match(/linkDownSlugs\(\)/g) ?? []).length, 2);
    const down = readFileSync('src/lib/link-health/down.ts', 'utf8');
    assert.match(down, /isMissingSchema\(error\)\) return \[\]/);
});
