// Read-only Claude connector (docs/nghiep-vu/138): the real handlers and the real Prisma client on an in-memory
// Postgres with every migration replayed, so OAuth, PKCE, age, the "not open" switch and the limits are checked end to end.
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { PGLiteSocketServer } from '@electric-sql/pglite-socket';
import { migratedDb } from '../../tools/db-test/migrated-db.mjs';
import { localeAction } from '../../src/lib/i18n/locale-route';
import { safeReturnPath } from '../../src/lib/auth/safeReturnPath';

const PORT = 55447;
process.env.DATABASE_URL = `postgresql://postgres:postgres@127.0.0.1:${PORT}/postgres?sslmode=disable&connection_limit=1&pgbouncer=true`;
process.env.DIRECT_URL = process.env.DATABASE_URL;
process.env.AUTH_SECRET = 'test-secret';
process.env.SITE_URL = 'https://game9k.com';

const CALLBACK = 'https://claude.ai/api/mcp/auth_callback';
const RESOURCE = 'https://game9k.com/api/mcp';
const ADMIN = randomUUID(), PLAYER = randomUUID();

type Lib = {
    oauth: typeof import('../../src/lib/connector/oauth');
    mcp: typeof import('../../src/lib/connector/mcp');
    store: typeof import('../../src/lib/connector/store');
    config: typeof import('../../src/lib/connector/config');
    pending: typeof import('../../src/lib/connector/pending');
    prisma: typeof import('../../src/lib/prisma')['prisma'];
};
let lib: Lib;
let db: Awaited<ReturnType<typeof migratedDb>>['db'];
let socket: PGLiteSocketServer;

before(async () => {
    ({ db } = await migratedDb());
    socket = new PGLiteSocketServer({ db, port: PORT, host: '127.0.0.1' });
    await socket.start();
    lib = {
        oauth: await import('../../src/lib/connector/oauth'),
        mcp: await import('../../src/lib/connector/mcp'),
        store: await import('../../src/lib/connector/store'),
        config: await import('../../src/lib/connector/config'),
        pending: await import('../../src/lib/connector/pending'),
        prisma: (await import('../../src/lib/prisma')).prisma,
    };
    await lib.prisma.user.create({ data: { id: ADMIN, email: 'connector-admin@example.test', name: 'Secret Name', username: 'secret-username', role: 'ADMIN', birthYear: 1990 } });
    await lib.prisma.user.create({ data: { id: PLAYER, email: 'connector-player@example.test', birthYear: 1990 } });
});
after(async () => {
    await lib?.prisma.$disconnect();
    await socket?.stop();
    await db?.close();
});

const verifier = () => randomBytes(32).toString('base64url');
const challengeOf = (v: string) => createHash('sha256').update(v).digest('base64url');
const post = (path: string, body: Record<string, string>) => new Request(`https://game9k.com${path}`, { method: 'POST', body: new URLSearchParams(body) });

function exchange(code: string, v: string, more: Record<string, string> = {}) {
    return lib.oauth.token(post('/api/oauth/token', { grant_type: 'authorization_code', client_id: 'claude', code, redirect_uri: CALLBACK, code_verifier: v, resource: RESOURCE, ...more }));
}
const refresh = (token: string) => lib.oauth.token(post('/api/oauth/token', { grant_type: 'refresh_token', client_id: 'claude', refresh_token: token }));
interface TokenAnswer { access_token: string; refresh_token: string; scope: string; token_type: string; expires_in: number; error?: string }
async function connect(userId = ADMIN, scopes: ('xp:read' | 'chip:read')[] = ['xp:read', 'chip:read']): Promise<TokenAnswer> {
    const v = verifier();
    const res = await exchange(await lib.store.createCode(userId, challengeOf(v), scopes), v);
    assert.equal(res.status, 200);
    return res.json();
}
function rpc(token: string | null, method: string, params: unknown = {}, headers: Record<string, string> = {}) {
    return lib.mcp.handleMcp(new Request(RESOURCE, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream', ...(token ? { Authorization: `Bearer ${token}` } : {}), ...headers },
        body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
    }));
}
/** The JSON-RPC answer, sent as JSON or as one SSE message: a client must take both. */
async function result(res: Response) {
    assert.equal(res.status, 200);
    const text = await res.text();
    const json = JSON.parse(text.startsWith('{') ? text : /^data: (\{.*)$/m.exec(text)![1]);
    assert.ok(json.result, text);
    return json.result;
}
const call = async (token: string, name: string, args: object = {}) => result(await rpc(token, 'tools/call', { name, arguments: args }));
const freshLimits = () => lib.prisma.connectorReadDay.deleteMany({});

test('Claude finds the OAuth documents, and the language middleware leaves them alone', async () => {
    const as = lib.config.authorizationServerMetadata(), pr = lib.config.protectedResourceMetadata();
    assert.equal(pr.resource, RESOURCE);
    assert.deepEqual(pr.authorization_servers, ['https://game9k.com']);
    assert.equal(as.issuer, pr.authorization_servers[0]);
    assert.deepEqual(as.code_challenge_methods_supported, ['S256']);
    assert.deepEqual(as.token_endpoint_auth_methods_supported, ['none']);
    for (const path of ['/.well-known/oauth-authorization-server', '/.well-known/oauth-protected-resource', '/.well-known/oauth-protected-resource/api/mcp', '/api/mcp']) {
        assert.deepEqual(localeAction({ pathname: path, search: '', chosen: 'en', document: true }), { type: 'next', locale: null, path });
    }
    assert.equal(localeAction({ pathname: '/oauth/authorize', search: '' }).type, 'rewrite', 'the consent page has its 12 languages');
});

test('registration: Claude gets the one fixed client, anyone else is refused, nothing is stored', async () => {
    const ask = (redirect_uris: unknown) => lib.oauth.register(new Request('https://game9k.com/api/oauth/register', { method: 'POST', body: JSON.stringify({ client_name: 'x', redirect_uris }) }));
    const ok = await ask([CALLBACK]);
    assert.equal(ok.status, 201);
    const body = await ok.json();
    assert.equal(body.client_id, 'claude');
    assert.equal(body.token_endpoint_auth_method, 'none');
    assert.equal(body.client_secret, undefined);
    for (const bad of [['https://evil.example/cb'], [CALLBACK, 'https://evil.example/cb'], [`${CALLBACK}/`], [], undefined]) assert.equal((await ask(bad)).status, 400);
    assert.equal(await lib.prisma.connectorClient.count(), 1);
});

test('authorize: a good request waits in a signed cookie; the way back after sign-in is short', () => {
    const go = (over: Record<string, string | null> = {}) => {
        const url = new URL('https://game9k.com/api/oauth/authorize');
        const q = { response_type: 'code', client_id: 'claude', redirect_uri: CALLBACK, code_challenge: challengeOf('x'), code_challenge_method: 'S256', state: 's'.repeat(900), scope: 'xp:read chip:read', resource: RESOURCE, ...over };
        for (const [k, v] of Object.entries(q)) if (v !== null) url.searchParams.set(k, v);
        assert.ok(url.search.length > 512, 'longer than safeReturnPath takes');
        return lib.oauth.authorize(new Request(url));
    };
    const ok = go();
    assert.equal(ok.headers.get('location'), '/oauth/authorize');
    assert.equal(safeReturnPath('/oauth/authorize'), '/oauth/authorize');
    const cookie = ok.cookies.get(lib.pending.PENDING_COOKIE)!;
    assert.ok(cookie.httpOnly && cookie.sameSite === 'lax' && cookie.value.length < 4000);
    const p = lib.pending.openPending(cookie.value)!;
    assert.equal(p.state, 's'.repeat(900));
    assert.deepEqual(p.scopes, ['xp:read', 'chip:read']);
    assert.equal(lib.pending.openPending(cookie.value, Date.now() + 11 * 60_000), null, 'after ten minutes');
    assert.equal(lib.pending.openPending(`${cookie.value.slice(0, -2)}xx`), null, 'forged');
    // The button works for this request and this account only.
    const ticket = lib.pending.consentTicket(p, ADMIN);
    assert.ok(lib.pending.ticketMatches(ticket, p, ADMIN));
    assert.ok(!lib.pending.ticketMatches(ticket, p, PLAYER));
    assert.ok(!lib.pending.ticketMatches(ticket, { ...p, nonce: 'other' }, ADMIN));

    // Never sent to an address that is not Claude's.
    const strangers: Record<string, string | null>[] = [{ redirect_uri: 'https://evil.example/cb' }, { client_id: 'other' }, { redirect_uri: null }];
    for (const bad of strangers) {
        const res = go(bad);
        assert.equal(res.headers.get('location'), '/oauth/authorize');
        assert.equal(res.cookies.get(lib.pending.PENDING_COOKIE)?.value, '');
    }
    const errorOf = (over: Record<string, string | null>) => {
        const to = new URL(go(over).headers.get('location')!);
        assert.equal(`${to.origin}${to.pathname}`, CALLBACK);
        assert.equal(to.searchParams.get('iss'), 'https://game9k.com');
        return to.searchParams.get('error');
    };
    assert.equal(errorOf({ code_challenge: null }), 'invalid_request');
    assert.equal(errorOf({ code_challenge_method: 'plain' }), 'invalid_request');
    assert.equal(errorOf({ code_challenge_method: null }), 'invalid_request');
    assert.equal(errorOf({ response_type: 'token' }), 'unsupported_response_type');
    assert.equal(errorOf({ resource: 'https://game9k.com/api/other' }), 'invalid_target');
    assert.equal(errorOf({ scope: 'xp:write' }), 'invalid_scope');
    assert.equal(errorOf({ state: 's'.repeat(3000) }), 'invalid_request');
});

test('code to token: PKCE decides, a code works once, only hashes are kept', async () => {
    const v = verifier();
    const wrong = await lib.store.createCode(ADMIN, challengeOf(v), ['xp:read']);
    const refused = await exchange(wrong, verifier());
    assert.equal(refused.status, 400);
    assert.equal((await refused.json()).error, 'invalid_grant');
    assert.equal((await exchange(wrong, v)).status, 400, 'a wrong try uses the code up');
    assert.equal((await exchange(await lib.store.createCode(ADMIN, challengeOf(v), ['xp:read']), 'short')).status, 400);

    const code = await lib.store.createCode(ADMIN, challengeOf(v), ['xp:read']);
    const ok = await exchange(code, v);
    assert.equal(ok.headers.get('cache-control'), 'no-store');
    const t = (await ok.json()) as TokenAnswer;
    assert.equal(t.token_type, 'Bearer');
    assert.equal(t.expires_in, 3600);
    assert.equal(t.scope, 'xp:read');
    assert.equal((await exchange(code, v)).status, 400, 'the same code again');

    const fresh = () => lib.store.createCode(ADMIN, challengeOf(v), ['xp:read']);
    assert.equal((await exchange(await fresh(), v, { redirect_uri: `${CALLBACK}?x=1` })).status, 400);
    assert.equal((await exchange(await fresh(), v, { resource: 'https://game9k.com/' })).status, 400);
    assert.equal((await exchange(await fresh(), v, { client_id: 'other' })).status, 401);
    const old = await lib.store.createCode(ADMIN, challengeOf(v), ['xp:read'], new Date(Date.now() - 61_000));
    assert.equal((await exchange(old, v)).status, 400, 'older than 60 seconds');

    const kept = JSON.stringify([await lib.prisma.connectorToken.findMany(), await lib.prisma.connectorCode.findMany(), await lib.prisma.connectorGrant.findMany()]);
    for (const s of [t.access_token, t.refresh_token, code]) assert.ok(!kept.includes(s), 'stored in the clear');
});

test('refresh: a new pair each time; expired, cut and unknown tokens get one and the same 401', async () => {
    const a = await connect();
    const res = await refresh(a.refresh_token);
    const b = (await res.json()) as TokenAnswer;
    assert.notEqual(b.refresh_token, a.refresh_token);
    assert.equal((await rpc(b.access_token, 'tools/list')).status, 200);
    assert.equal((await refresh(a.access_token)).status, 400, 'an access token is not a refresh token');

    const bodies = new Set<string>();
    const denied = async (token: string | null) => {
        const r = await rpc(token, 'tools/list');
        assert.equal(r.status, 401);
        assert.match(r.headers.get('www-authenticate')!, /^Bearer resource_metadata="https:\/\/game9k\.com\/\.well-known\/oauth-protected-resource\/api\/mcp"/);
        bodies.add(`${r.headers.get('www-authenticate')} ${await r.text()}`);
    };
    await denied(null);
    await denied('g9k_at_unknown');
    await denied(b.refresh_token);
    await lib.prisma.connectorToken.update({ where: { tokenHash: lib.store.sha256(b.access_token) }, data: { expiresAt: new Date(Date.now() - 1000) } });
    await denied(b.access_token);

    // The player cuts it: works at once, for refresh too. Another account cannot cut it.
    const c = await connect();
    const list = (await lib.store.listConnections(ADMIN))!;
    assert.equal(await lib.store.disconnect(PLAYER, list.items[0].id), false);
    assert.equal(await lib.store.renew(ADMIN, list.items[0].id), false, 'too early to extend');
    assert.equal(await lib.store.disconnect(ADMIN, list.items[0].id), true);
    await denied(c.access_token);
    const again = await refresh(c.refresh_token);
    assert.equal(again.status, 400);
    assert.equal((await again.json()).error, 'invalid_grant');

    // Claude gives it up (RFC 7009).
    const d = await connect();
    assert.equal((await lib.oauth.revoke(post('/api/oauth/revoke', { token: d.refresh_token }))).status, 200);
    await denied(d.access_token);
    assert.equal(bodies.size, 1, 'every reason sounds the same');
});

test('not open yet: only an admin connects; open and close work on the next request', async () => {
    assert.equal((await lib.store.linkAccount(ADMIN))!.refusal, null);
    assert.equal((await lib.store.linkAccount(PLAYER))!.refusal, 'soon');
    const v = verifier();
    assert.equal((await exchange(await lib.store.createCode(PLAYER, challengeOf(v), ['xp:read']), v)).status, 400, 'the database refuses too');

    await lib.store.switchConnector('open');
    assert.equal((await lib.store.linkAccount(PLAYER))!.refusal, null);
    const t = await connect(PLAYER);
    assert.equal((await rpc(t.access_token, 'tools/list')).status, 200);
    await lib.store.switchConnector('close');
    assert.equal((await rpc(t.access_token, 'tools/list')).status, 401);
    await lib.store.switchConnector('open');
});

test('under 18, no birth year, banned: no connection, and a live one stops at the next read', async () => {
    const t = await connect(PLAYER);
    const { vnYear } = await import('../../src/lib/player/age');
    const cases = [
        [{ birthYear: vnYear() - 18 }, 'minor'],
        [{ birthYear: vnYear() - 10 }, 'minor'],
        [{ birthYear: null }, 'birth_year'],
        [{ birthYear: 1990, isBanned: true }, 'banned'],
    ] as const;
    for (const [data, refusal] of cases) {
        await lib.prisma.user.update({ where: { id: PLAYER }, data });
        assert.equal((await lib.store.linkAccount(PLAYER))!.refusal, refusal);
        assert.equal((await rpc(t.access_token, 'tools/call', { name: 'get_xp_today', arguments: {} })).status, 401, refusal);
        assert.equal((await refresh(t.refresh_token)).status, 400, refusal);
        const v = verifier();
        assert.equal((await exchange(await lib.store.createCode(PLAYER, challengeOf(v), ['xp:read']), v)).status, 400, refusal);
    }
    await lib.prisma.user.update({ where: { id: PLAYER }, data: { birthYear: vnYear() - 19, isBanned: false } });
    assert.equal((await rpc(t.access_token, 'tools/list')).status, 200, '19 this year is an adult');
});

test('MCP: handshake, three read-only tools, only the allowed ones', async () => {
    await freshLimits();
    const t = await connect();
    const hello = await result(await rpc(t.access_token, 'initialize', { protocolVersion: '2025-11-25', capabilities: {}, clientInfo: { name: 'test', version: '1' } }));
    assert.equal(hello.protocolVersion, '2025-11-25');
    assert.equal(hello.serverInfo.name, 'game9k');
    const { tools } = await result(await rpc(t.access_token, 'tools/list'));
    // A new tool must be decided, not slip in.
    assert.deepEqual(tools.map((x: { name: string }) => x.name).sort(), ['get_chip_outfit', 'get_level', 'get_xp_today']);
    for (const x of tools) {
        assert.ok(x.title && x.name.length <= 64);
        assert.equal(x.annotations.readOnlyHint, true);
        assert.equal(x.annotations.destructiveHint, false);
        assert.ok(x.outputSchema);
        assert.deepEqual(Object.keys(x.inputSchema.properties ?? {}), x.name === 'get_level' ? ['lang'] : [], 'never a player id');
    }
    const xpOnly = await connect(ADMIN, ['xp:read']);
    const listed = await result(await rpc(xpOnly.access_token, 'tools/list'));
    assert.deepEqual(listed.tools.map((x: { name: string }) => x.name).sort(), ['get_level', 'get_xp_today']);
    const no = await rpc(xpOnly.access_token, 'tools/call', { name: 'get_chip_outfit', arguments: {} });
    assert.equal(no.status, 403);
    assert.match(no.headers.get('www-authenticate')!, /insufficient_scope/);

    const get = await lib.mcp.handleMcp(new Request(RESOURCE, { headers: { Authorization: `Bearer ${t.access_token}` } }));
    assert.equal(get.status, 405);
    assert.equal((await rpc(t.access_token, 'tools/list', {}, { Origin: 'https://evil.example' })).status, 403);
    const cookie = await rpc(null, 'tools/list', {}, { Cookie: 'authjs.session-token=x' });
    assert.equal(cookie.status, 401, 'a session cookie opens nothing');
});

test('the numbers match the ledger, stop at the cap, follow the Vietnam day, and never say who', async () => {
    await freshLimits();
    const playerId = (await lib.prisma.player.findFirstOrThrow({ where: { userId: ADMIN } })).id;
    const { vnDay } = await import('../../src/lib/player/ids');
    const today = new Date(`${vnDay()}T00:00:00Z`), yesterday = new Date(today.getTime() - 86_400_000);
    const add = (eventType: string, xp: number, n: number, utcDay = today) =>
        lib.prisma.xpLedgerEntry.createMany({ data: Array.from({ length: n }, () => ({ playerId, eventType, xp, utcDay, idempotencyKey: randomUUID() })) });
    await add('NEW_GAME_TRIED', 5, 2);
    await add('PERSONAL_BEST', 5, 7); // a merged guest: more rows than the cap of 5
    await add('ROUND_FINISHED', 2, 9);
    await add('ROUND_FINISHED', 2, 4, yesterday);
    await add('STREAK_MILESTONE', 30, 1);
    await add('DAILY_CHALLENGE_DONE', 20, 1);
    await lib.prisma.playerProgress.upsert({ where: { playerId }, create: { playerId, totalXp: 1480 }, update: { totalXp: 1480 } });
    // A borrowed crown: an item this player has not earned.
    const props = { vehicle: '9kship', head: 'beanie', paint: 'paint-snow', note: 'connector-admin@example.test' };
    await lib.prisma.trackEvent.create({ data: { clientEventId: randomUUID(), playerId, name: 'chip_loadout', props, day: today, occurredAt: new Date() } });

    const t = await connect();
    const xp = await call(t.access_token, 'get_xp_today');
    assert.deepEqual(JSON.parse(xp.content[0].text), xp.structuredContent);
    const { asOf, resetsAt, ...rest } = xp.structuredContent;
    assert.ok(Date.parse(resetsAt) > Date.parse(asOf) && Date.parse(resetsAt) - Date.parse(asOf) <= 86_400_000);
    assert.deepEqual(rest, {
        day: vnDay(), timeZone: 'Asia/Ho_Chi_Minh',
        dailyChallenge: { done: true, xp: 20 },
        newGame: { xpEach: 5, earned: 2, cap: 5 },
        personalBest: { xpEach: 5, earned: 5, cap: 5 },
        roundFinished: { xpEach: 2, earned: 9, cap: 20 },
        xpFromThese: 20 + 10 + 25 + 18,
    });
    const level = (await call(t.access_token, 'get_level', { lang: 'en' })).structuredContent;
    assert.deepEqual({ ...level, title: '' }, { totalXp: 1480, level: 4, maxLevel: 9, title: '', levelXp: 1225, nextLevelXp: 2500, percent: 20 });
    const vi = (await call(t.access_token, 'get_level')).structuredContent;
    assert.notEqual(vi.title, level.title);
    const outfit = (await call(t.access_token, 'get_chip_outfit')).structuredContent.outfit;
    assert.deepEqual(Object.keys(outfit).sort(), ['back', 'decal', 'face', 'head', 'neck', 'paint', 'vehicle']);
    assert.equal(outfit.paint, 'paint-classic', 'not earned: dropped');

    // Quick Settings can be read on a locked phone: no answer may name the player.
    const all = JSON.stringify([xp, level, vi, outfit]);
    for (const secret of [playerId, ADMIN, 'Secret Name', 'secret-username', 'example.test', '1990']) assert.ok(!all.includes(secret), secret);
});

test('10 reads a minute for the account, over every connection; the list is not a read', async () => {
    await freshLimits();
    // Keep the run inside one minute of the clock.
    const left = 60_000 - (Date.now() % 60_000);
    if (left < 10_000) await new Promise((r) => setTimeout(r, left + 50));
    const [a, b] = [await connect(), await connect()];
    for (let i = 0; i < 10; i++) assert.ok(!(await call(i % 2 ? a.access_token : b.access_token, 'get_xp_today')).isError, `read ${i + 1}`);
    const over = await call(a.access_token, 'get_xp_today');
    assert.equal(over.isError, true);
    assert.match(over.content[0].text, /^Too many reads\. Try again in \d+ seconds\.$/);
    assert.equal((await rpc(a.access_token, 'tools/list')).status, 200);
    const reads = (await lib.store.listConnections(ADMIN))!.reads;
    assert.equal(reads.length, 7);
    assert.equal(reads.at(-1)!.reads, 10);

    // 200 a day.
    await lib.prisma.connectorReadDay.updateMany({ data: { reads: 200, minuteStart: new Date(0) } });
    assert.equal((await call(a.access_token, 'get_level')).isError, true);
    await freshLimits();
});

test('pause: 503 for reads and refresh, never 401; resume and everyone goes on; cut all ends every token', async () => {
    const t = await connect();
    await lib.store.switchConnector('pause');
    const res = await rpc(t.access_token, 'tools/list');
    assert.equal(res.status, 503);
    assert.ok(res.headers.get('retry-after'));
    assert.equal((await refresh(t.refresh_token)).status, 503);
    assert.equal((await lib.store.linkAccount(ADMIN))!.refusal, 'off');
    await lib.store.switchConnector('resume');
    assert.equal((await rpc(t.access_token, 'tools/list')).status, 200);
    const report = (await lib.store.connectorReport())!;
    assert.ok(report.live > 0 && report.days.length === 7 && report.days[6].connected > 0);

    await lib.store.switchConnector('revoke_all');
    assert.equal((await lib.store.connectorReport())!.live, 0);
    await lib.store.switchConnector('resume');
    assert.equal((await rpc(t.access_token, 'tools/list')).status, 401);
    await lib.store.purgeConnectors();
});

test('no read ever writes: the player’s own tables are the same before and after', async () => {
    const t = await connect();
    const shot = async () => JSON.stringify([
        await lib.prisma.xpLedgerEntry.findMany({ orderBy: { id: 'asc' } }), await lib.prisma.playerProgress.findMany(), await lib.prisma.playerDay.findMany(),
        await lib.prisma.journeyStage.findMany(), await lib.prisma.playerGameStat.findMany(), await lib.prisma.trackEvent.count(), await lib.prisma.gamificationProfile.findMany(),
    ]);
    const beforeReads = await shot();
    for (const name of ['get_xp_today', 'get_level', 'get_chip_outfit']) assert.ok(!(await call(t.access_token, name)).isError, name);
    for (const name of ['add_xp', 'set_chip_outfit']) {
        const res = await rpc(t.access_token, 'tools/call', { name, arguments: { xp: 1000 } });
        const text = await res.text();
        assert.match(text, /"error"|"isError":true/, name);
    }
    assert.equal(await shot(), beforeReads);

    const code = readdirSync('src/lib/connector').map((f) => readFileSync(`src/lib/connector/${f}`, 'utf8').replace(/\/\/.*/g, '')).join('\n');
    assert.doesNotMatch(code, /award_xp|ingest_events|syncPlayerJourney|recordEvent|xpLedgerEntry\.(create|update|delete|upsert)|journeyStage\.(create|update|delete|upsert)/);
    assert.doesNotMatch(readFileSync('src/lib/connector/read.ts', 'utf8'), /\.(create|createMany|update|updateMany|upsert|delete|deleteMany)\(|\$execute/);
});
