// Sign-in / sign-out on the device against a fake server.
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { IDBFactory } from 'fake-indexeddb';
import { setIndexedDBFactory } from '../../src/lib/player/db';
import { getOrCreateGuest, readAccount } from '../../src/lib/player/identity';
import { recordEvent } from '../../src/lib/player/record';
import { pendingCount, flushOutbox } from '../../src/lib/player/sync';
import { reconcileIdentity } from '../../src/lib/player/link';

beforeEach(() => setIndexedDBFactory(new IDBFactory()));

type Call = { url: string; body: any; headers: Record<string, string> };

function fakeServer(options: { primaryFor?: Record<string, string>; linkStatus?: number[] } = {}) {
    const calls: Call[] = [];
    const linkStatus = [...(options.linkStatus ?? [])];
    const fetchImpl = (async (url: string, init: RequestInit) => {
        const body = init.body ? JSON.parse(String(init.body)) : null;
        calls.push({ url, body, headers: (init.headers ?? {}) as Record<string, string> });
        const json = (status: number, data: unknown) => new Response(JSON.stringify(data), { status });
        if (url === '/api/player/register') return json(201, { created: true });
        if (url === '/api/player/sync') return json(200, { accepted: body.events.map((e: any) => e.clientEventId), rejected: [] });
        if (url === '/api/player/link') {
            const status = linkStatus.shift() ?? 200;
            if (status !== 200) return json(status, { code: 'player.owned_by_other_user' });
            return json(200, { playerId: options.primaryFor?.[body.playerId] ?? body.playerId, merged: Boolean(options.primaryFor) });
        }
        return json(404, {});
    }) as unknown as typeof fetch;
    return { calls, fetchImpl };
}

test('sign-in drains the guest outbox as the guest, then links', async () => {
    const guest = await getOrCreateGuest();
    await recordEvent(guest.playerId, { kind: 'play', type: 'ROUND_END', gameSlug: 'tetrix', score: 9 });
    const { calls, fetchImpl } = fakeServer();

    const outcome = await reconcileIdentity('user-1', fetchImpl);
    assert.deepEqual(calls.map((c) => c.url), ['/api/player/register', '/api/player/sync', '/api/player/link']);
    assert.equal(calls[1].headers['X-Player-Id'], guest.playerId, 'guest batch sent with guest proof');
    assert.equal(outcome.identity.kind, 'account');
    assert.equal(outcome.identity.playerId, guest.playerId, 'new account keeps the anonymous UUID');
    assert.equal(await pendingCount(guest.playerId), 0);
});

test('sign-in into an existing account switches the device to the account player', async () => {
    const guest = await getOrCreateGuest();
    const { fetchImpl } = fakeServer({ primaryFor: { [guest.playerId]: '7d0e4a52-1111-4222-8333-444455556666' } });
    const outcome = await reconcileIdentity('user-1', fetchImpl);
    assert.equal(outcome.identity.playerId, '7d0e4a52-1111-4222-8333-444455556666');
    assert.equal(outcome.merged, true);
    assert.equal((await readAccount())?.userId, 'user-1');
});

test('a stale guest owned by another account is discarded and a fresh one linked', async () => {
    const stale = await getOrCreateGuest();
    const { calls, fetchImpl } = fakeServer({ linkStatus: [403, 200] });
    const outcome = await reconcileIdentity('user-2', fetchImpl);
    const linked = calls.filter((c) => c.url === '/api/player/link').map((c) => c.body.playerId);
    assert.equal(linked.length, 2);
    assert.equal(linked[0], stale.playerId);
    assert.notEqual(linked[1], stale.playerId);
    assert.equal(outcome.identity.playerId, linked[1]);
});

test('sign-out returns to a fresh guest; a network failure on link keeps the guest', async () => {
    const guest = await getOrCreateGuest();
    const { fetchImpl } = fakeServer();
    await reconcileIdentity('user-1', fetchImpl);
    const out = await reconcileIdentity(null, fetchImpl);
    assert.equal(out.identity.kind, 'guest');
    assert.notEqual(out.identity.playerId, guest.playerId);

    const failing = (async () => { throw new Error('offline'); }) as unknown as typeof fetch;
    await assert.rejects(reconcileIdentity('user-1', failing));
    const still = await getOrCreateGuest();
    assert.equal(still.playerId, out.identity.playerId, 'guest untouched after a failed link');
});

test('transient sync failures back off; permanent rejections leave the outbox', async () => {
    const guest = await getOrCreateGuest();
    const a = await recordEvent(guest.playerId, { kind: 'play', type: 'ROUND_END', gameSlug: 'tetrix', score: 1 });
    const b = await recordEvent(guest.playerId, { kind: 'play', type: 'ROUND_END', gameSlug: 'nope', score: 1 });
    const fetchImpl = (async (url: string, init: RequestInit) => {
        if (url === '/api/player/register') return new Response('{}', { status: 201 });
        return new Response(JSON.stringify({
            accepted: [a.event.clientEventId],
            rejected: [{ clientEventId: b.event.clientEventId, reason: 'unknown_game', permanent: true }],
        }), { status: 200 });
    }) as unknown as typeof fetch;
    const identity = { kind: 'guest' as const, playerId: guest.playerId, secret: guest.secret, registered: false, ephemeral: false as const };
    const result = await flushOutbox(identity, { fetchImpl });
    assert.equal(result.sent, 2);
    assert.equal(await pendingCount(guest.playerId), 0);

    await recordEvent(guest.playerId, { kind: 'play', type: 'ROUND_END', gameSlug: 'tetrix', score: 2 });
    const down = (async () => new Response('err', { status: 503 })) as unknown as typeof fetch;
    const r2 = await flushOutbox({ ...identity, registered: true }, { fetchImpl: down });
    assert.equal(r2.sent, 0);
    assert.equal(r2.remaining, 1);
    // Immediately after a failure the row is not due yet.
    const r3 = await flushOutbox({ ...identity, registered: true }, { fetchImpl });
    assert.equal(r3.sent, 0);
});

/** A server that no longer knows the guest until it registers again. */
function forgetfulServer(registerStatus: number) {
    const urls: string[] = [];
    let known = false;
    const fetchImpl = (async (url: string, init: RequestInit) => {
        urls.push(url);
        const body = JSON.parse(String(init.body));
        if (url === '/api/player/register') {
            known = registerStatus < 300;
            return new Response('{}', { status: registerStatus });
        }
        if (!known) return new Response(JSON.stringify({ error: 'Unknown', code: 'player.unknown' }), { status: 401 });
        return new Response(JSON.stringify({ accepted: body.events.map((e: any) => e.clientEventId), rejected: [] }), { status: 200 });
    }) as unknown as typeof fetch;
    return { urls, fetchImpl };
}

test('a guest the server forgot registers again and loses no round', async () => {
    const guest = await getOrCreateGuest();
    await recordEvent(guest.playerId, { kind: 'play', type: 'ROUND_END', gameSlug: 'tetrix', score: 9 });
    const identity = { kind: 'guest' as const, playerId: guest.playerId, secret: guest.secret, registered: true, ephemeral: false as const };
    const { urls, fetchImpl } = forgetfulServer(201);
    const result = await flushOutbox(identity, { fetchImpl });
    assert.deepEqual(urls, ['/api/player/sync', '/api/player/register', '/api/player/sync']);
    assert.equal(result.identityError, undefined);
    assert.equal(await pendingCount(guest.playerId), 0);
});

test('a guest the server keeps refusing is tried once per flush, and its rounds stay on the device', async () => {
    const guest = await getOrCreateGuest();
    await recordEvent(guest.playerId, { kind: 'play', type: 'ROUND_END', gameSlug: 'tetrix', score: 9 });
    const identity = { kind: 'guest' as const, playerId: guest.playerId, secret: guest.secret, registered: true, ephemeral: false as const };
    const { urls, fetchImpl } = forgetfulServer(409);
    const result = await flushOutbox(identity, { fetchImpl });
    assert.deepEqual(urls, ['/api/player/sync', '/api/player/register']);
    assert.ok(result.identityError);
    assert.equal(await pendingCount(guest.playerId), 1);
});

test('a new guest waits before its first sync, so the 500 ms throttle does not answer 429', async () => {
    const guest = await getOrCreateGuest();
    await recordEvent(guest.playerId, { kind: 'play', type: 'ROUND_END', gameSlug: 'tetrix', score: 3 });
    const at: Record<string, number> = {};
    let registeredAt = 0;
    const fetchImpl = (async (url: string, init: RequestInit) => {
        at[url] = Date.now();
        if (url === '/api/player/register') {
            registeredAt = Date.now();
            return new Response('{}', { status: 201 });
        }
        // The server's rule: a second write within 500 ms is refused.
        if (Date.now() - registeredAt < 500) return new Response('{}', { status: 429 });
        const body = JSON.parse(String(init.body));
        return new Response(JSON.stringify({ accepted: body.events.map((e: any) => e.clientEventId), rejected: [] }), { status: 200 });
    }) as unknown as typeof fetch;
    const identity = { kind: 'guest' as const, playerId: guest.playerId, secret: guest.secret, registered: false, ephemeral: false as const };
    const result = await flushOutbox(identity, { fetchImpl });
    assert.equal(result.sent, 1);
    assert.ok(at['/api/player/sync'] - at['/api/player/register'] >= 500);
});
