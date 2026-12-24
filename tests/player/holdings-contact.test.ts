/** The two forms of 9kholdings.com (docs/deploy/9kholdings-landing.md): mailed in two steps, only from that site. Resend is faked. */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, test } from 'node:test';
import { HOLDINGS_MAX, HOLDINGS_ORIGINS, HOLDINGS_TRAP, corsHeaders, handleHoldings } from '../../src/lib/holdings-contact/handle';
import { PER_ADDRESS, allowMail, resetMailLimit } from '../../src/lib/mail/limit';
import { copyLostMail } from '../../src/lib/mail/two-step';

const SECOND = 'second@example.com';
const MARK = 'dau-vet-loi-nhan';
interface Sent { to: string[]; subject: string; text: string; reply_to?: string; tags: { name: string; value: string }[] }
let sent: Sent[] = [];
let logged = '';
let fails: (to: string) => boolean;
const real = { fetch: globalThis.fetch, env: { ...process.env }, error: console.error };

beforeEach(() => {
    sent = [];
    logged = '';
    fails = () => false;
    resetMailLimit();
    Object.assign(process.env, { RESEND_API_KEY: 'test', EXPERT_MAIL_FROM: 'Game9K <x@example.com>', ADMIN_EMAIL: SECOND, SECURITY_REPORT_TO: 'security@example.com' });
    console.error = (...a: unknown[]) => void (logged += a.join(' '));
    globalThis.fetch = (async (url: string | URL, init?: RequestInit) => {
        assert.ok(String(url).startsWith('https://api.resend.com/emails'), String(url));
        if (init?.method !== 'POST') return Response.json({ subject: 's', text: MARK, reply_to: ['a@example.com'] });
        const mail = JSON.parse(String(init.body)) as Sent;
        sent.push(mail);
        return Response.json({}, { status: fails(mail.to[0]) ? 500 : 200 });
    }) as typeof fetch;
});
afterEach(() => {
    globalThis.fetch = real.fetch;
    process.env = { ...real.env };
    console.error = real.error;
});

const good = { topic: 'investor', name: 'An', email: 'an@example.com', message: MARK, lang: 'ja' };
const post = (body: unknown, headers: Record<string, string> = {}) =>
    handleHoldings(new Request('https://game9k.com/api/contact/holdings', { method: 'POST', headers: { origin: 'https://9kholdings.com', 'content-type': 'application/json', 'x-forwarded-for': '203.0.113.1', ...headers }, body: JSON.stringify(body) }));

test('a message goes to the site’s mailbox once, with a way to reply', async () => {
    const res = await post(good);
    assert.equal(res.status, 201);
    assert.equal(res.headers.get('access-control-allow-origin'), 'https://9kholdings.com');
    assert.equal(sent.length, 1);
    assert.deepEqual(sent[0].to, ['admin@game9k.com'], 'SECURITY_REPORT_TO is for security reports only');
    assert.equal(sent[0].reply_to, 'an@example.com');
    assert.deepEqual(sent[0].tags, [{ name: 'kind', value: 'holdings-contact' }]);
    for (const part of ['An', 'an@example.com', 'ja', MARK]) assert.ok(sent[0].text.includes(part), part);
    assert.ok(!sent[0].subject.includes(MARK) && sent[0].subject.includes('Nhà đầu tư'));
    await post({ ...good, topic: 'reviewer' });
    assert.ok(sent[1].subject.includes('Giám khảo khoa học'));
});

test('first mailbox fails: ADMIN_EMAIL; both fail: 502, with nothing personal in the log', async () => {
    fails = (to) => to !== SECOND;
    assert.equal((await post(good)).status, 201);
    assert.deepEqual(sent.map((m) => m.to[0]), ['admin@game9k.com', SECOND]);
    fails = () => true;
    assert.equal((await post(good)).status, 502);
    assert.ok(!logged.includes(MARK) && !logged.includes('@'));
});

test('a message returned later is copied to ADMIN_EMAIL, and the copy never again', async () => {
    const event = (tags: Record<string, string>, to = 'admin@game9k.com') => ({ type: 'email.bounced', data: { email_id: 'm1', to: [to], tags } });
    assert.equal(await copyLostMail(event({ kind: 'holdings-contact' })), 'copied');
    assert.deepEqual([sent[0].to[0], sent[0].reply_to, sent[0].text.includes(MARK)], [SECOND, 'a@example.com', true]);
    assert.equal(await copyLostMail(event({ kind: sent[0].tags[0].value }, SECOND)), 'ignored');
    assert.equal(sent.length, 1);
});

test('both addresses of 9kholdings.com may call it, with JSON; nobody else', async () => {
    assert.deepEqual(HOLDINGS_ORIGINS, ['https://9kholdings.com', 'https://www.9kholdings.com']);
    for (const origin of HOLDINGS_ORIGINS) {
        const res = await post(good, { origin });
        assert.equal(res.status, 201, origin);
        assert.equal(res.headers.get('access-control-allow-origin'), origin);
        assert.equal(corsHeaders(origin)['Access-Control-Allow-Origin'], origin);
        assert.ok(!('Access-Control-Allow-Credentials' in corsHeaders(origin)));
    }
    sent = [];
    for (const origin of ['https://game9k.com', 'https://evil.9kholdings.com', 'https://9kholdings.com.example.com', 'http://9kholdings.com', 'null', '']) {
        const res = await post(good, { origin });
        assert.equal(res.status, 403, origin);
        assert.equal(res.headers.get('access-control-allow-origin'), null, origin);
        assert.deepEqual(corsHeaders(origin), { Vary: 'Origin' });
    }
    assert.equal((await post(good, { 'content-type': 'text/plain' })).status, 415);
    assert.equal(sent.length, 0);
});

test('bad input, the trap and too many messages send nothing', async () => {
    for (const bad of [null, {}, { ...good, topic: 'toString' }, { ...good, name: ' ' }, { ...good, email: 'x' }, { ...good, email: 'a@example.com\nBcc: b@example.com' }, { ...good, message: '' }, { ...good, message: 'x'.repeat(HOLDINGS_MAX.message + 1) }])
        assert.equal((await post(bad)).status, 400, JSON.stringify(bad)?.slice(0, 80));
    assert.equal((await post({ ...good, message: 'x'.repeat(40_000) })).status, 413);
    assert.equal((await post({ ...good, [HOLDINGS_TRAP]: 'x' })).status, 422);
    assert.equal(sent.length, 0);
    for (let i = 0; i < PER_ADDRESS; i++) assert.equal((await post(good)).status, 201);
    assert.equal((await post(good)).status, 429);
    assert.equal(allowMail('security-report', new Request('https://game9k.com', { headers: { 'x-forwarded-for': '203.0.113.1' } })), true, 'the forms count apart');
});

test('the page and the route agree on limits, trap and topics; no private address anywhere', () => {
    const build = readFileSync('sites/9kholdings/build.mjs', 'utf8');
    assert.ok(build.includes(`name="${HOLDINGS_TRAP}"`));
    for (const [field, max] of Object.entries(HOLDINGS_MAX)) assert.match(build, new RegExp(`name="${field}"[^>]*maxlength="${max}"`), field);
    for (const topic of ['investor', 'reviewer']) assert.ok(build.includes(`contact('${topic}'`));
    for (const f of ['sites/9kholdings/build.mjs', 'sites/9kholdings/public/assets/contact.js', 'src/lib/holdings-contact/handle.ts', 'src/lib/mail/two-step.ts', 'docs/deploy/9kholdings-landing.md'])
        for (const [address] of readFileSync(f, 'utf8').matchAll(/[\w.+-]+@[\w-]+\.[a-z]{2,}/gi)) assert.equal(address, 'admin@game9k.com', f);
});
