import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { zaloFetch, viaRelay, ZALO_TOKEN_URL, ZALO_PROFILE_URL, ZALO_ID_URL } from '../../src/lib/auth/zaloProvider';
import { customFetch } from 'next-auth';
import Zalo from '../../src/lib/auth/zaloProvider';

type Call = { url: string; init?: RequestInit };

function fake(reply: unknown, status = 200) {
    const calls: Call[] = [];
    const impl = (async (input: RequestInfo | URL, init?: RequestInit) => {
        calls.push({ url: String(input), init });
        return new Response(JSON.stringify(reply), { status, headers: { 'Content-Type': 'application/json' } });
    }) as typeof fetch;
    return { calls, impl };
}

test('token request is rewritten to Zalo form with secret_key header', async () => {
    const { calls, impl } = fake({ access_token: 'AT', refresh_token: 'RT', expires_in: '3600' });
    const f = zaloFetch('app1', 's3cret', impl);
    const res = await f(ZALO_TOKEN_URL, {
        method: 'POST',
        body: new URLSearchParams({ code: 'C', grant_type: 'authorization_code', code_verifier: 'V', client_id: 'app1', client_secret: 's3cret' }).toString(),
    });
    const sent = calls[0];
    const body = new URLSearchParams(sent.init?.body as URLSearchParams);
    assert.equal(body.get('app_id'), 'app1');
    assert.equal(body.get('code'), 'C');
    assert.equal(body.get('code_verifier'), 'V');
    assert.equal(body.get('client_secret'), null, 'the secret never goes in the body');
    assert.equal((sent.init?.headers as Record<string, string>).secret_key, 's3cret');
    const json = await res.json();
    assert.deepEqual(json, { access_token: 'AT', refresh_token: 'RT', expires_in: 3600, token_type: 'bearer' });
});

test('Zalo error answered with HTTP 200 becomes an OAuth error', async () => {
    const { impl } = fake({ error: -14014, error_name: 'Invalid code' });
    const res = await zaloFetch('a', 'b', impl)(ZALO_TOKEN_URL, { method: 'POST', body: 'code=x' });
    assert.equal(res.status, 400);
    assert.equal((await res.json()).error, 'invalid_grant');
});

test('profile request sends the token in the access_token header', async () => {
    const { calls, impl } = fake({ id: '123', name: 'An', picture: { data: { url: 'https://p/x.jpg' } } });
    const res = await zaloFetch('a', 'b', impl)(ZALO_PROFILE_URL, { headers: { Authorization: 'Bearer AT' } });
    assert.equal((calls[0].init?.headers as Record<string, string>).access_token, 'AT');
    assert.equal((await res.json()).id, '123');
});

test('profile error (error != 0) is rejected', async () => {
    const { impl } = fake({ error: 452, message: 'expired' });
    const res = await zaloFetch('a', 'b', impl)(ZALO_PROFILE_URL, { headers: { Authorization: 'Bearer AT' } });
    assert.equal(res.status, 401);
});

test('the Zalo fetch is filed under the symbol next-auth itself reads', () => {
    // Two copies of @auth/core can sit in node_modules, each with its own
    // Symbol("custom-fetch"). Filed under the wrong one, Auth.js skips our fetch
    // and live sign-in ends in error=Configuration (game9k.com, 20/12/2026).
    const provider = Zalo({ clientId: 'app1', clientSecret: 's3cret' }) as unknown as Record<symbol, unknown>;
    assert.equal(typeof provider[customFetch], 'function');
});

test('profile request carries appsecret_proof = HMAC-SHA256(token, secret)', async () => {
    const { createHmac } = await import('node:crypto');
    const { calls, impl } = fake({ id: '42', name: 'An' });
    await zaloFetch('app1', 's3cret', impl)(ZALO_PROFILE_URL, { headers: { authorization: 'Bearer AT' } });
    const proof = createHmac('sha256', 's3cret').update('AT').digest('hex');
    assert.equal((calls[0].init?.headers as Record<string, string>).appsecret_proof, proof);
});

test('a profile without Zalo id is refused, never filed under a random id', () => {
    // Auth.js falls back to crypto.randomUUID() when profile() gives no id: every sign-in
    // then made a new nameless account (game9k.com, 21/12/2026).
    const provider = Zalo({ clientId: 'app1', clientSecret: 's3cret' });
    assert.throws(() => provider.profile!({ error: 'invalid_token' } as never, {} as never));
    assert.equal((provider.profile!({ id: '42', name: 'An' } as never, {} as never) as { id: string }).id, '42');
});

// game9k.com, 21/12/2026: Vercel calls Zalo from Singapore/Hong Kong, and Zalo answers
// -501 "Personal information is limited due to IP address not inside Vietnam".
function sequence(...replies: unknown[]) {
    const calls: Call[] = [];
    const impl = (async (input: RequestInfo | URL, init?: RequestInit) => {
        calls.push({ url: String(input), init });
        const reply = replies[Math.min(calls.length - 1, replies.length - 1)];
        return new Response(JSON.stringify(reply), { status: 200, headers: { 'Content-Type': 'application/json' } });
    }) as typeof fetch;
    return { calls, impl };
}

test('outside Vietnam (-501), sign-in asks once more for the id alone', async () => {
    const warn = console.warn;
    console.warn = () => {};
    try {
        const { calls, impl } = sequence({ error: -501, message: 'Personal information is limited due to IP address not inside Vietnam' }, { id: '777' });
        const res = await zaloFetch('a', 'b', impl, undefined)(ZALO_PROFILE_URL, { headers: { Authorization: 'Bearer AT' } });
        assert.equal(res.status, 200);
        assert.equal((await res.json()).id, '777');
        assert.equal(calls.length, 2);
        assert.equal(calls[1].url, ZALO_ID_URL);
        assert.equal((calls[1].init?.headers as Record<string, string>).access_token, 'AT');
    } finally {
        console.warn = warn;
    }
});

test('if even the id is withheld, sign-in is refused, not filed under a random id', async () => {
    const [warn, err] = [console.warn, console.error];
    console.warn = console.error = () => {};
    try {
        const { calls, impl } = sequence({ error: -501, message: 'limited' });
        const res = await zaloFetch('a', 'b', impl, undefined)(ZALO_PROFILE_URL, { headers: { Authorization: 'Bearer AT' } });
        assert.equal(res.status, 401);
        assert.equal(calls.length, 2);
    } finally {
        [console.warn, console.error] = [warn, err];
    }
});

test('a -501 answer that still carries the id signs in at once, without the error fields', async () => {
    const warn = console.warn;
    console.warn = () => {};
    try {
        const { calls, impl } = sequence({ id: '888', error: -501, message: 'Personal information is limited due to IP address not inside Vietnam' });
        const res = await zaloFetch('a', 'b', impl, undefined)(ZALO_PROFILE_URL, { headers: { Authorization: 'Bearer AT' } });
        assert.equal(res.status, 200);
        assert.deepEqual(await res.json(), { id: '888' });
        assert.equal(calls.length, 1);
    } finally {
        console.warn = warn;
    }
});

test('the id-only retry may answer -501 too: its id is still enough', async () => {
    const warn = console.warn;
    console.warn = () => {};
    try {
        const { calls, impl } = sequence({ error: -501, message: 'limited' }, { id: '999', error: -501, message: 'limited' });
        const res = await zaloFetch('a', 'b', impl, undefined)(ZALO_PROFILE_URL, { headers: { Authorization: 'Bearer AT' } });
        assert.equal(res.status, 200);
        assert.equal((await res.json()).id, '999');
        assert.equal(calls.length, 2);
    } finally {
        console.warn = warn;
    }
});

test('other Zalo errors are not retried', async () => {
    const err = console.error;
    console.error = () => {};
    try {
        const { calls, impl } = sequence({ error: 452, message: 'expired' });
        await zaloFetch('a', 'b', impl, undefined)(ZALO_PROFILE_URL, { headers: { Authorization: 'Bearer AT' } });
        assert.equal(calls.length, 1);
    } finally {
        console.error = err;
    }
});

test('a relay in Vietnam receives the Graph call when ZALO_GRAPH_RELAY names one', async () => {
    assert.equal(viaRelay(ZALO_PROFILE_URL, 'https://relay.example.vn'), 'https://relay.example.vn/v2.0/me?fields=id,name,picture');
    assert.equal(viaRelay(ZALO_PROFILE_URL, 'https://relay.example.vn/zalo/'), 'https://relay.example.vn/zalo/v2.0/me?fields=id,name,picture');
    // Never over plain http (the token would travel in clear), never for other hosts, never a broken value.
    assert.equal(viaRelay(ZALO_PROFILE_URL, 'http://relay.example.vn'), ZALO_PROFILE_URL);
    assert.equal(viaRelay('https://example.com/x', 'https://relay.example.vn'), 'https://example.com/x');
    assert.equal(viaRelay(ZALO_PROFILE_URL, 'not a url'), ZALO_PROFILE_URL);
    assert.equal(viaRelay(ZALO_PROFILE_URL, undefined), ZALO_PROFILE_URL);

    const { calls, impl } = fake({ id: '9' });
    await zaloFetch('a', 'b', impl, 'https://relay.example.vn')(ZALO_PROFILE_URL, { headers: { Authorization: 'Bearer AT' } });
    assert.equal(calls[0].url, 'https://relay.example.vn/v2.0/me?fields=id,name,picture');
});

test('the relay key goes only to the relay, never to Zalo itself', async () => {
    const viaRelayCall = fake({ id: '9' });
    await zaloFetch('a', 'b', viaRelayCall.impl, 'https://relay.example.vn', 'k3y')(ZALO_PROFILE_URL, { headers: { Authorization: 'Bearer AT' } });
    assert.equal((viaRelayCall.calls[0].init?.headers as Record<string, string>)['x-relay-key'], 'k3y');

    const direct = fake({ id: '9' });
    await zaloFetch('a', 'b', direct.impl, undefined, 'k3y')(ZALO_PROFILE_URL, { headers: { Authorization: 'Bearer AT' } });
    assert.equal(direct.calls[0].url, ZALO_PROFILE_URL);
    assert.equal((direct.calls[0].init?.headers as Record<string, string>)['x-relay-key'], undefined);
});

// Owner 21/12/2026: Zalo withholds even the id outside Vietnam, so the button stays hidden
// (and the provider unregistered) until an https relay in Vietnam is set.
test('Zalo is offered only with its credentials and an https relay in Vietnam', async () => {
    const { isZaloReady } = await import('../../src/lib/auth/providerStatus');
    const keys = { AUTH_ZALO_ID: '594', AUTH_ZALO_SECRET: 's' };
    assert.equal(isZaloReady({ ...keys }), false, 'no relay: hidden');
    assert.equal(isZaloReady({ ...keys, ZALO_GRAPH_RELAY: '' }), false);
    assert.equal(isZaloReady({ ...keys, ZALO_GRAPH_RELAY: 'http://relay.example.vn' }), false, 'never over http');
    assert.equal(isZaloReady({ ...keys, ZALO_GRAPH_RELAY: 'not a url' }), false);
    assert.equal(isZaloReady({ ZALO_GRAPH_RELAY: 'https://relay.example.vn' }), false, 'no credentials');
    assert.equal(isZaloReady({ ...keys, AUTH_ZALO_SECRET: 'REPLACE_ME', ZALO_GRAPH_RELAY: 'https://relay.example.vn' }), false);
    assert.equal(isZaloReady({ ...keys, ZALO_GRAPH_RELAY: 'https://zalo-relay.game9k.com' }), true);
});

test('the sign-in page and Auth.js ask the same question about Zalo', () => {
    const read = (f: string) => readFileSync(path.join(__dirname, '../..', f), 'utf8');
    assert.match(read('src/lib/auth/providerStatus.ts'), /zalo: isZaloReady\(\)/);
    assert.match(read('src/lib/auth/authConfig.ts'), /if \(isZaloReady\(\)\) \{\s*providers\.push\(Zalo\(/);
});

test('Zalo sits last under "Cách khác", never at the top, even once the relay is up (owner 21/12/2026)', () => {
    const page = readFileSync(path.join(process.cwd(), 'src/app/[lang]/auth/sign-in/signin.tsx'), 'utf8');
    const details = page.indexOf('<details');
    const end = page.indexOf('</details>');
    const zalo = page.indexOf('{providers.zalo && (');
    assert.ok(details > 0 && zalo > details && zalo < end, 'the Zalo button is inside the "Cách khác" fold');
    assert.ok(zalo > page.indexOf('{providers.steam && ('), 'Zalo comes after Steam, last in the fold');
    assert.match(page, /const primaryCount = Number\(providers\.google\);/);
    assert.match(page, /const hasOthers = [^;]*providers\.zalo/);
});
