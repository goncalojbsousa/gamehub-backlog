// Passkeys (docs/nghiep-vu/115): the real checks against a small authenticator made here with node:crypto
// (ES256, attestation "none"), a table in memory instead of the database.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash, generateKeyPairSync, randomBytes, sign, type KeyObject } from 'node:crypto';
import { CHALLENGE_COOKIE, CHALLENGE_TTL_MS, challengeFrom, issueChallenge, readChallenge, type Challenge } from '../../src/lib/passkey/challenge';
import { relyingParty, type RelyingParty } from '../../src/lib/passkey/relying-party';
import { MAX_PASSKEYS, RECENT_SIGN_IN_MS, addRefusal, deviceFrom } from '../../src/lib/passkey/rules';
import { registrationOptions, savePasskey, signInOptions, signInWithPasskey } from '../../src/lib/passkey/server';
import { vnYear } from '../../src/lib/player/age';

process.env.AUTH_SECRET = 'test-secret';
const RP: RelyingParty = { id: 'game9k.com', origins: ['https://game9k.com'] };
const USER = '11500000-0000-4000-8000-000000000001';
const b64 = (b: Uint8Array) => Buffer.from(b).toString('base64url');
const sha = (b: string | Uint8Array) => createHash('sha256').update(b).digest();

/** A phone's authenticator: one ES256 key. Flags: 1 present, 4 verified (unlocked), 8+16 synced. */
class Phone {
    id = randomBytes(16);
    key: KeyObject;
    cose: Buffer;
    constructor() {
        const pair = generateKeyPairSync('ec', { namedCurve: 'P-256' });
        this.key = pair.privateKey;
        const { x, y } = pair.publicKey.export({ format: 'jwk' });
        // {1: 2, 3: -7, -1: 1, -2: x, -3: y}
        this.cose = Buffer.concat([Buffer.from('a5010203262001215820', 'hex'), Buffer.from(x!, 'base64url'), Buffer.from('225820', 'hex'), Buffer.from(y!, 'base64url')]);
    }
    client(type: string, challenge: string, origin: string) {
        return Buffer.from(JSON.stringify({ type, challenge, origin, crossOrigin: false }));
    }
    register(challenge: string, { origin = 'https://game9k.com', rpId = 'game9k.com', flags = 0x1d } = {}) {
        const auth = Buffer.concat([sha(rpId), Buffer.from([flags | 0x40]), Buffer.alloc(4), Buffer.alloc(16), Buffer.from([0, 16]), this.id, this.cose]);
        // {"fmt": "none", "attStmt": {}, "authData": bytes}
        const attestation = Buffer.concat([
            Buffer.from([0xa3, 0x63]), Buffer.from('fmt'), Buffer.from([0x64]), Buffer.from('none'),
            Buffer.from([0x67]), Buffer.from('attStmt'), Buffer.from([0xa0]),
            Buffer.from([0x68]), Buffer.from('authData'), Buffer.from([0x58, auth.length]), auth,
        ]);
        const response = { clientDataJSON: b64(this.client('webauthn.create', challenge, origin)), attestationObject: b64(attestation), transports: ['internal'] };
        return { id: b64(this.id), rawId: b64(this.id), type: 'public-key', clientExtensionResults: {}, response } as never;
    }
    signIn(challenge: string, { origin = 'https://game9k.com', rpId = 'game9k.com', flags = 0x1d } = {}) {
        const auth = Buffer.concat([sha(rpId), Buffer.from([flags]), Buffer.alloc(4)]);
        const client = this.client('webauthn.get', challenge, origin);
        const signature = sign('sha256', Buffer.concat([auth, sha(client)]), this.key);
        const response = { clientDataJSON: b64(client), authenticatorData: b64(auth), signature: b64(signature) };
        return { id: b64(this.id), rawId: b64(this.id), type: 'public-key', clientExtensionResults: {}, response } as never;
    }
}

/** The few Prisma calls the module makes, on an array. */
function table() {
    const rows: Record<string, any>[] = [];
    const passkey = {
        count: async ({ where }: any) => rows.filter((r) => r.userId === where.userId).length,
        findUnique: async ({ where }: any) => rows.find((r) => r.credentialId === where.credentialId) ?? null,
        create: async ({ data }: any) => {
            const row = { id: `p${rows.length}`, createdAt: new Date(), lastUsedAt: null, lastChallengeAt: null, ...data };
            rows.push(row);
            return row;
        },
        updateMany: async ({ where, data }: any) => {
            const hit = rows.filter((r) => r.id === where.id && r.counter === where.counter && (!r.lastChallengeAt || r.lastChallengeAt < where.OR[1].lastChallengeAt.lt));
            hit.forEach((r) => Object.assign(r, data));
            return { count: hit.length };
        },
    };
    const db = { passkey, $queryRaw: async () => [], $transaction: async (fn: any) => fn(db) };
    return { rows, db: db as never };
}
function challenge(purpose: 'add' | 'sign-in', now = Date.now()): Challenge {
    const user = purpose === 'add' ? USER : null;
    return readChallenge(issueChallenge(purpose, user, now)!.cookie, purpose, user, now)!;
}
async function registered() {
    const phone = new Phone(), { rows, db } = table(), c = challenge('add');
    const saved = await savePasskey(db, { rp: RP, userId: USER, challenge: c, response: phone.register(c.challenge), device: 'iphone' });
    assert.equal(saved.ok, true);
    return { phone, rows, db };
}

test('a passkey is added, then signs in, and each challenge works once', async () => {
    const { phone, rows, db } = await registered();
    assert.equal(rows[0].userId, USER);
    assert.equal(rows[0].synced, true);
    const c = challenge('sign-in'), response = phone.signIn(c.challenge);
    assert.equal(await signInWithPasskey(db, { rp: RP, challenge: c, response }), USER);
    assert.ok(rows[0].lastUsedAt);
    assert.equal(await signInWithPasskey(db, { rp: RP, challenge: c, response }), null, 'the same answer again');
    const older = challenge('sign-in', Date.now() - 60_000);
    assert.equal(await signInWithPasskey(db, { rp: RP, challenge: older, response: phone.signIn(older.challenge) }), null, 'an older challenge');
});

test('two copies of one answer sent at once: one signs in', async () => {
    const { phone, db } = await registered();
    const c = challenge('sign-in'), response = phone.signIn(c.challenge);
    const both = await Promise.all([1, 2].map(() => signInWithPasskey(db, { rp: RP, challenge: c, response })));
    assert.deepEqual(both.filter(Boolean), [USER]);
});

test('refused: another site, another challenge, a device that was not unlocked, an unknown or swapped key', async () => {
    const { phone, rows, db } = await registered();
    const c = challenge('sign-in');
    const tries: Record<string, never> = {
        'origin of another site': phone.signIn(c.challenge, { origin: 'https://game9k.example' }),
        'made for another domain': phone.signIn(c.challenge, { rpId: 'game9k.example' }),
        'challenge not ours': phone.signIn(challenge('sign-in').challenge),
        'not unlocked': phone.signIn(c.challenge, { flags: 0x19 }),
        'unknown passkey': new Phone().signIn(c.challenge),
        'nonsense': { id: rows[0].credentialId } as never,
        'no id': {} as never,
    };
    const forged = new Phone();
    forged.id = phone.id;
    tries['another key under the same id'] = forged.signIn(c.challenge);
    for (const [why, response] of Object.entries(tries)) assert.equal(await signInWithPasskey(db, { rp: RP, challenge: c, response }), null, why);
    assert.equal(rows[0].lastUsedAt, null);
});

test('adding is refused for another site, a locked device, a used credential and past the limit', async () => {
    const { phone, rows, db } = await registered();
    const c = challenge('add');
    const add = (response: never) => savePasskey(db, { rp: RP, userId: USER, challenge: c, response, device: 'mac' });
    assert.deepEqual(await add(new Phone().register(c.challenge, { origin: 'https://game9k.example' })), { ok: false, code: 'passkey.invalid' });
    assert.deepEqual(await add(new Phone().register(c.challenge, { flags: 0x19 })), { ok: false, code: 'passkey.invalid' });
    assert.deepEqual(await add({} as never), { ok: false, code: 'passkey.invalid' });
    assert.deepEqual(await add(phone.register(c.challenge)), { ok: false, code: 'passkey.exists' });
    while (rows.length < MAX_PASSKEYS) rows.push({ userId: USER });
    assert.deepEqual(await add(new Phone().register(c.challenge)), { ok: false, code: 'passkey.too_many' });
});

test('the challenge cookie: signed, 5 minutes, one purpose, one account', () => {
    const now = Date.now(), { cookie } = issueChallenge('add', USER, now)!;
    assert.ok(readChallenge(cookie, 'add', USER, now));
    assert.ok(challengeFrom(new Headers({ cookie: `a=b; ${CHALLENGE_COOKIE}=${cookie}` }), 'add', USER));
    assert.equal(readChallenge(cookie, 'sign-in', null, now), null);
    assert.equal(readChallenge(cookie, 'add', '11500000-0000-4000-8000-000000000002', now), null);
    assert.equal(readChallenge(cookie, 'add', USER, now + CHALLENGE_TTL_MS + 1), null);
    assert.equal(readChallenge(cookie.replace(String(now), String(now + 1)), 'add', USER, now + 2), null);
    for (const bad of [undefined, '', 'a.b', `${cookie}x`]) assert.equal(readChallenge(bad, 'add', USER, now), null);
});

test('options: unlocking is required and the email never reaches the password manager', async () => {
    const bytes = new Uint8Array(32);
    const add = await registrationOptions(RP, { id: USER, username: 'player-abcdefgh', name: 'me@example.test' }, [], bytes);
    assert.equal(add.authenticatorSelection?.userVerification, 'required');
    assert.equal(add.authenticatorSelection?.residentKey, 'required');
    assert.equal(add.attestation, 'none');
    assert.ok(!JSON.stringify(add).includes('@'));
    const enter = await signInOptions(RP, bytes);
    assert.equal(enter.userVerification, 'required');
    assert.equal(enter.allowCredentials?.length ?? 0, 0);
});

test('the domain comes from a fixed list, never from the host header as sent', () => {
    const at = (host: string, env = {}) => relyingParty(new Headers({ host }), env)?.id ?? null;
    const live = { VERCEL: '1', VERCEL_ENV: 'production', VERCEL_URL: 'game9k-abc.vercel.app' };
    assert.equal(at('game9k.com', live), 'game9k.com');
    for (const host of ['www.game9k.com', 'evil.example', 'game9k.com.evil.example', 'game9k-abc.vercel.app', 'localhost:3000', '']) assert.equal(at(host, live), null, host);
    assert.equal(at('game9k-abc.vercel.app', { ...live, VERCEL_ENV: 'preview' }), 'game9k-abc.vercel.app');
    assert.equal(at('localhost:3000'), 'localhost');
    assert.equal(at('localhost.evil.example'), null);
});

test('who may add one: a known adult who signed in just now', () => {
    const now = Date.now(), adult = vnYear() - 40;
    const ask = (over: object) => addRefusal({ birthYear: adult, count: 0, authAt: now - 1000, ...over }, now);
    assert.equal(ask({}), null);
    assert.equal(ask({ birthYear: null }), 'passkey.needs_birth_year');
    assert.equal(ask({ birthYear: vnYear() - 18 }), 'passkey.minor');
    assert.equal(ask({ count: MAX_PASSKEYS }), 'passkey.too_many');
    for (const authAt of [undefined, now - RECENT_SIGN_IN_MS - 1, now + 5000]) assert.equal(ask({ authAt }), 'passkey.recent_sign_in');
});

test('the device kind is read from the browser', () => {
    assert.equal(deviceFrom('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)'), 'iphone');
    assert.equal(deviceFrom('Mozilla/5.0 (Linux; Android 15; SM-A556E)'), 'android');
    assert.equal(deviceFrom('Mozilla/5.0 (Windows NT 10.0; Win64; x64)'), 'windows');
    assert.equal(deviceFrom('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)'), 'mac');
    assert.equal(deviceFrom(null), 'other');
});
