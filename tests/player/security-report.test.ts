/**
 * The report form of /security (docs/nghiep-vu/126-bounty-game9k.md): sent by email, second address when
 * the first fails, late bounces copied, nothing stored or logged. Resend is faked: no request leaves the test.
 */
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, test } from 'node:test';
import { POST as bounce } from '../../src/app/api/webhooks/resend/route';
import { handleReport as report } from '../../src/lib/security-report/handle';
import { PER_ADDRESS, PER_INSTANCE, resetReportLimit } from '../../src/lib/security-report/limit';
import { REPORT_MAX, TRAP, parseReport } from '../../src/lib/security-report/rules';
import { validSignature } from '../../src/lib/security-report/signature';
import { securityFormCopy } from '../../src/app/[lang]/(legal)/security/form-copy';
import { localeCodes } from '../../src/constants/locales';

const FIRST = 'first@example.com';
const SECOND = 'second@example.com';
const SECRET = `whsec_${Buffer.from('a test key, 32 bytes long, ok ok').toString('base64')}`;
const MARK = 'dau-vet-noi-dung-bao-cao';

interface Sent { to: string[]; subject: string; text: string; reply_to?: string; tags: { name: string; value: string }[]; key: string | null }
let sent: Sent[] = [];
let logged = '';
/** Answers a send to this address: a status, or a thrown timeout. */
let answer: (to: string) => number | 'timeout';
let stored: { status: number; body?: unknown };
const real = { fetch: globalThis.fetch, env: { ...process.env }, error: console.error, warn: console.warn, info: console.info, log: console.log };

beforeEach(() => {
    sent = [];
    logged = '';
    answer = () => 200;
    stored = { status: 200, body: { subject: '[Game9K] Báo lỗi bảo mật G9K-1', text: MARK, reply_to: ['finder@example.com'], tags: [{ name: 'kind', value: 'security-report' }] } };
    resetReportLimit();
    Object.assign(process.env, { RESEND_API_KEY: 'test', EXPERT_MAIL_FROM: 'Game9K <x@example.com>', SECURITY_REPORT_TO: FIRST, SECURITY_REPORT_FALLBACK: SECOND, RESEND_WEBHOOK_SECRET: SECRET });
    for (const k of ['error', 'warn', 'info', 'log'] as const)  console[k] = (...a: unknown[]) => void (logged += a.join(' '));
    globalThis.fetch = (async (url: string | URL, init?: RequestInit) => {
        assert.ok(String(url).startsWith('https://api.resend.com/emails'), `unexpected request to ${url}`);
        if (init?.method !== 'POST') return Response.json(stored.body ?? {}, { status: stored.status });
        const mail = JSON.parse(String(init.body)) as Sent;
        const result = answer(mail.to[0]);
        if (result === 'timeout') throw new DOMException(MARK, 'TimeoutError');
        sent.push({ ...mail, key: new Headers(init.headers).get('idempotency-key') });
        return Response.json({ id: 'x' }, { status: result });
    }) as typeof fetch;
});
afterEach(() => {
    globalThis.fetch = real.fetch;
    process.env = { ...real.env };
    for (const k of ['error', 'warn', 'info', 'log'] as const) console[k] = real[k];
});

const good = { description: `Lỗi: ${MARK}`, steps: '1. Mở trang\n2. Bấm', address: 'https://game9k.com/play', email: 'finder@example.com', credit: 'Cáo' };
const post = (body: unknown, ip = '203.0.113.1', type = 'application/json') =>
    report(new Request('https://game9k.com/api/security-report', { method: 'POST', headers: { 'content-type': type, 'x-forwarded-for': ip }, body: typeof body === 'string' ? body : JSON.stringify(body) }));

test('a report is mailed to the first address once, with its content and a way to reply', async () => {
    const res = await post(good);
    assert.equal(res.status, 201);
    const { id } = (await res.json()) as { id: string };
    assert.match(id, /^G9K-[0-9A-F]{8}$/);
    assert.equal(sent.length, 1);
    assert.deepEqual(sent[0].to, [FIRST]);
    assert.equal(sent[0].reply_to, 'finder@example.com');
    assert.deepEqual(sent[0].tags, [{ name: 'kind', value: 'security-report' }]);
    for (const part of [id, MARK, '1. Mở trang\n2. Bấm', 'https://game9k.com/play', 'Cáo']) assert.ok(sent[0].text.includes(part), part);
    assert.ok(!sent[0].subject.includes(MARK), 'the subject shows on lock screens');
    assert.equal(logged, '');
});

test('without SECURITY_REPORT_TO the site’s own address is used; only the description is required', async () => {
    delete process.env.SECURITY_REPORT_TO;
    assert.equal((await post({ description: good.description })).status, 201);
    assert.deepEqual(sent[0].to, ['admin@game9k.com']);
    assert.equal(sent[0].reply_to, undefined);
});

for (const failure of [500, 'timeout'] as const) {
    test(`first address fails (${failure}): the report goes to the second one`, async () => {
        answer = (to) => (to === FIRST ? failure : 200);
        assert.equal((await post(good)).status, 201);
        const last = sent.at(-1)!;
        assert.deepEqual(last.to, [SECOND]);
        assert.ok(last.text.includes(MARK));
        assert.notEqual(last.tags[0].value, 'security-report', 'the copy must never be copied again');
        assert.ok(!logged.includes(MARK) && !logged.includes('@'), 'no content or address in the log');
    });
}

test('both fail, no second address, or Resend is off: an error the page can show', async () => {
    answer = () => 500;
    let res = await post(good);
    assert.equal(res.status, 502);
    assert.deepEqual(await res.json(), { error: 'send' });
    assert.equal(sent.length, 2);
    sent = [];
    delete process.env.SECURITY_REPORT_FALLBACK;
    assert.equal((await post(good)).status, 502);
    assert.equal(sent.length, 1);
    sent = [];
    delete process.env.RESEND_API_KEY;
    res = await post(good);
    assert.equal(res.status, 502);
    assert.equal(sent.length, 0);
});

test('the hidden field: nothing is sent, and the page is told so, in case a browser filled it', async () => {
    const res = await post({ ...good, [TRAP]: 'http://spam.example' });
    assert.equal(res.status, 422);
    assert.equal(sent.length, 0);
});

test('limits: a few reports an hour per address, and a cap for everyone', async () => {
    for (let i = 0; i < PER_ADDRESS; i++) assert.equal((await post(good)).status, 201);
    assert.equal((await post(good)).status, 429);
    assert.equal(sent.length, PER_ADDRESS);
    for (let i = PER_ADDRESS; i < PER_INSTANCE; i++) assert.equal((await post(good, `198.51.100.${i}`)).status, 201);
    assert.equal((await post(good, '192.0.2.9')).status, 429);
});

test('bad input is refused before anything is sent', async () => {
    assert.equal((await post('{')).status, 400);
    assert.equal((await post(good, '203.0.113.2', 'text/plain')).status, 415);
    assert.equal((await post({ description: 'x'.repeat(70_000) })).status, 413);
    const res = await post({ ...good, description: ' ngắn ', email: 'a@b' });
    assert.equal(res.status, 400);
    assert.deepEqual(((await res.json()) as { fields: string[] }).fields, ['description', 'email']);
    assert.equal(sent.length, 0);
    assert.deepEqual(parseReport(null), { bad: ['description'] });
    assert.deepEqual(parseReport({ ...good, email: 'x@example.com\nBcc: y@example.com' }), { bad: ['email'] });
    assert.deepEqual(parseReport({ ...good, credit: 'a'.repeat(REPORT_MAX.credit + 1) }), { bad: ['credit'] });
    const clean = parseReport({ ...good, credit: 'Cáo\r\nCon', steps: 'a\r\nb\u0000' });
    assert.ok(!('bad' in clean));
    assert.deepEqual([clean.credit, clean.steps], ['Cáo Con', 'a\nb']);
});

// ---- Late bounces ----

const event = (over: object = {}, type = 'email.bounced') => JSON.stringify({ type, data: { email_id: 'mail-1', to: [FIRST], tags: { kind: 'security-report' }, ...over } });
function hook(body: string, { secret = SECRET, at = Date.now(), signature }: { secret?: string; at?: number; signature?: string } = {}) {
    const ts = String(Math.floor(at / 1000));
    const mac = createHmac('sha256', Buffer.from(secret.slice(6), 'base64')).update(`msg_1.${ts}.${body}`).digest('base64');
    return bounce(new Request('https://game9k.com/api/webhooks/resend', { method: 'POST', headers: { 'svix-id': 'msg_1', 'svix-timestamp': ts, 'svix-signature': signature ?? `v1,${mac}` }, body }));
}

test('webhook: 503 without a secret, 401 for a wrong, missing, old or foreign signature', async () => {
    assert.equal((await hook(event(), { secret: `whsec_${Buffer.from('another key').toString('base64')}` })).status, 401);
    assert.equal((await hook(event(), { signature: 'v1,AAAA' })).status, 401);
    assert.equal((await hook(event(), { signature: '' })).status, 401);
    assert.equal((await hook(event(), { at: Date.now() - 10 * 60_000 })).status, 401);
    delete process.env.RESEND_WEBHOOK_SECRET;
    assert.equal((await hook(event())).status, 503);
    assert.equal(sent.length, 0);
});

test('webhook signature: known value, any of several keys, and not one byte changed', () => {
    const now = 1_800_000_000_000;
    // Signed with the official standardwebhooks 1.4.2 package.
    const key = 'whsec_MDEyMzQ1Njc4OWFiY2RlZjAxMjM0NTY3ODlhYmNkZWY=';
    const sig = 'v1,Ml9ld/b72k9vSgJQ3R6I65sRrSJZ7gToIgeyqxU4LLU=';
    const h = (s: string) => new Headers({ 'svix-id': 'msg_1', 'svix-timestamp': '1800000000', 'svix-signature': s });
    assert.equal(validSignature('{"a":"é"}', h(sig), key, now), true);
    assert.equal(validSignature('{"a":"é"}', h(`v1,AAAA ${sig}`), key, now), true);
    assert.equal(validSignature('{"a":"é"} ', h(sig), key, now), false);
    assert.equal(validSignature('{"a":"é"}', h(sig.replace('v1,', 'v2,')), key, now), false);
});

for (const type of ['email.bounced', 'email.failed', 'email.suppressed']) {
    test(`webhook ${type}: the report is read back from Resend and copied to the second address`, async () => {
        const res = await hook(event({}, type));
        assert.equal(res.status, 200);
        assert.deepEqual(await res.json(), { result: 'copied' });
        assert.equal(sent.length, 1);
        assert.deepEqual(sent[0].to, [SECOND]);
        assert.ok(sent[0].text.includes(MARK));
        assert.equal(sent[0].reply_to, 'finder@example.com');
        assert.equal(sent[0].key, 'security-report-copy-mail-1', 'a repeated event is delivered once');
        assert.equal(logged, '');
    });
}

test('webhook: other mail, other events, the copy itself, or no second address send nothing', async () => {
    for (const body of [event({}, 'email.delivered'), event({ to: ['someone@example.com'] }), event({ tags: { kind: 'other' } }), event({ to: [SECOND], tags: { kind: 'security-report-copy' } }), 'null']) {
        const res = await hook(body);
        assert.deepEqual([res.status, await res.json()], [200, { result: 'ignored' }], body);
    }
    delete process.env.SECURITY_REPORT_FALLBACK;
    assert.deepEqual(await (await hook(event())).json(), { result: 'ignored' });
    assert.equal(sent.length, 0);
});

test('webhook: a send-only key still tells where the report is; a passing failure asks Resend to try again', async () => {
    stored = { status: 401 };
    assert.equal((await hook(event())).status, 200);
    assert.ok(sent[0].text.includes('mail-1'));
    stored = { status: 500 };
    assert.equal((await hook(event())).status, 502);
    stored = { status: 200, body: { subject: 's', text: MARK, reply_to: null } };
    answer = () => 500;
    assert.equal((await hook(event())).status, 502);
});

// ---- What the code may hold ----

const FILES = ['src/lib/mail/resend.ts', 'src/lib/security-report/send.ts', 'src/lib/security-report/rules.ts', 'src/lib/security-report/limit.ts', 'src/lib/security-report/signature.ts', 'src/lib/security-report/handle.ts', 'src/app/api/security-report/route.ts', 'src/app/api/webhooks/resend/route.ts', 'src/app/[lang]/(legal)/security/report-form.tsx', 'src/app/[lang]/(legal)/security/page.tsx'];

test('no database, no content in the log, no private address, no outside service from the browser', () => {
    for (const f of FILES) {
        const src = readFileSync(f, 'utf8');
        assert.doesNotMatch(src, /prisma|supabase/i, f);
        assert.doesNotMatch(src, /console\.(log|info|warn|debug)/, f);
        for (const [address] of src.matchAll(/[\w.+-]+@[\w-]+\.[a-z]{2,}/gi)) assert.equal(address, 'admin@game9k.com', f);
    }
    const mail = readFileSync('src/lib/mail/resend.ts', 'utf8');
    for (const [line] of mail.matchAll(/console\.error\(.*/g)) assert.doesNotMatch(line, /mail\.|\.message|subject|text/, line);
    for (const f of [...FILES, '.env.example', 'docs/nghiep-vu/126-bounty-game9k.md']) assert.doesNotMatch(readFileSync(f, 'utf8'), /[\w.+-]+@gmail\.com/i, f);
    const form = readFileSync('src/app/[lang]/(legal)/security/report-form.tsx', 'utf8');
    assert.deepEqual([...form.matchAll(/fetch\('([^']+)'/g)].map((m) => m[1]), ['/api/security-report']);
    assert.match(form, /import type \{ SecurityFormCopy \}/, 'the 12 languages stay on the server');
});

test('the form has every word in 12 languages, and says who carries the report', () => {
    for (const code of localeCodes) {
        const c = securityFormCopy(code);
        for (const [key, text] of Object.entries(c)) assert.ok(text?.trim(), `${code}.${key}`);
        assert.ok(c.doneText.includes('{id}'), code);
        assert.match(c.privacy, /Resend/, code);
        assert.match(c.creditHint, /18/, code);
    }
});
