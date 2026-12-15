// Device identity + local store tests (node:test + fake-indexeddb).
//   npm run test:player
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { IDBFactory } from 'fake-indexeddb';
import { setIndexedDBFactory } from '../../src/lib/player/db';
import {
    commitLink,
    getOrCreateGuest,
    readAccount,
    resolveActiveIdentity,
    signOutDevice,
} from '../../src/lib/player/identity';
import { readGameStat, readRecent, recordEvent, applyToStat } from '../../src/lib/player/record';
import { pendingCount } from '../../src/lib/player/sync';
import { migrateLegacyStorage } from '../../src/lib/player/legacy';
import { isUuid, uuidv7, vnDay, newShareCode, SHARE_CODE_RE } from '../../src/lib/player/ids';

beforeEach(() => setIndexedDBFactory(new IDBFactory()));

test('first visit creates exactly one guest, even when called concurrently', async () => {
    const [a, b, c] = await Promise.all([getOrCreateGuest(), getOrCreateGuest(), getOrCreateGuest()]);
    assert.equal(a.playerId, b.playerId);
    assert.equal(b.playerId, c.playerId);
    assert.ok(isUuid(a.playerId));
    assert.match(a.secret, /^[0-9a-f]{64}$/);
    const again = await getOrCreateGuest();
    assert.equal(again.playerId, a.playerId, 'reopening reuses the same id');
});

test('UID chain: guest → new account keeps id → sign out → new guest → old account merges', async () => {
    const g1 = await getOrCreateGuest();
    await recordEvent(g1.playerId, { kind: 'play', type: 'ROUND_END', gameSlug: 'tetrix', score: 100 });

    // New account: the server links g1 and returns the same id.
    await commitLink(g1.playerId, { playerId: g1.playerId, userId: 'user-1', linkedAt: new Date().toISOString() });
    let active = await resolveActiveIdentity('user-1');
    assert.equal(active.kind, 'account');
    assert.equal(active.playerId, g1.playerId);
    assert.ok((await readGameStat(g1.playerId, 'tetrix')), 'local progress kept when the id is kept');

    // Sign out: outbox still holds g1's event, so its local copy stays (hidden).
    const g2 = await signOutDevice();
    assert.notEqual(g2.playerId, g1.playerId);
    assert.equal(await readAccount(), null);
    active = await resolveActiveIdentity(null);
    assert.equal(active.playerId, g2.playerId);

    // g2 plays, then signs into the OLD account: server merges g2 into g1.
    await recordEvent(g2.playerId, { kind: 'play', type: 'GAME_LOAD', gameSlug: 'mahjong', durationMs: 800 });
    await recordEvent(g2.playerId, { kind: 'play', type: 'ROUND_END', gameSlug: 'mahjong', score: 5 });
    await commitLink(g2.playerId, { playerId: g1.playerId, userId: 'user-1', linkedAt: new Date().toISOString() });

    active = await resolveActiveIdentity('user-1');
    assert.equal(active.playerId, g1.playerId);
    assert.equal(await pendingCount(g2.playerId), 0, 'guest outbox re-keyed');
    assert.equal(await pendingCount(g1.playerId), 3, 'all unsent events now go as the account');
    assert.equal(await readGameStat(g2.playerId, 'mahjong'), null, 'guest projection dropped (server snapshot wins)');
    assert.deepEqual(await readRecent(g1.playerId), ['mahjong']);

    // A different user on the same device never sees user-1's cache.
    active = await resolveActiveIdentity('user-2');
    assert.equal(active.kind, 'guest');
});

test('commitLink does not consume a newer guest created by another tab', async () => {
    const g1 = await getOrCreateGuest();
    // Another tab already consumed g1 and created g2.
    await commitLink(g1.playerId, { playerId: g1.playerId, userId: 'u', linkedAt: '' });
    await signOutDevice();
    const g2 = await getOrCreateGuest();
    // A late duplicate commit for g1 must leave g2 alone.
    await commitLink(g1.playerId, { playerId: g1.playerId, userId: 'u', linkedAt: '' });
    const guest = await getOrCreateGuest();
    assert.equal(guest.playerId, g2.playerId);
});

test('sign-out with an empty outbox removes the account copy from the device', async () => {
    const g1 = await getOrCreateGuest();
    await commitLink(g1.playerId, { playerId: g1.playerId, userId: 'u', linkedAt: '' });
    await recordEvent(g1.playerId, { kind: 'play', type: 'ROUND_END', gameSlug: 'tetrix', score: 1 });
    // Simulate a successful sync by clearing the outbox through the store.
    const { inTx, req } = await import('../../src/lib/player/db');
    await inTx(['outbox'], 'readwrite', (tx) => req(tx.objectStore('outbox').clear()));
    await signOutDevice();
    assert.equal(await readGameStat(g1.playerId, 'tetrix'), null);
});

test('personal best honours the score order', () => {
    const at = new Date().toISOString();
    const first = applyToStat(undefined, 'p', { kind: 'play', type: 'ROUND_END', gameSlug: 'speed', score: 40 }, at, 'ASC');
    assert.equal(first.personalBest, true);
    const worse = applyToStat(first.stat, 'p', { kind: 'play', type: 'ROUND_END', gameSlug: 'speed', score: 55 }, at, 'ASC');
    assert.equal(worse.personalBest, false);
    assert.equal(worse.stat.bestScore, 40);
    assert.equal(worse.stat.rounds, 2);
});

test('legacy localStorage moves in once', async () => {
    const data = new Map<string, string>([
        ['game9k.recentlyPlayed.v1', JSON.stringify(['a', 'b'])],
        ['g9k:plan:v1:toan lop 3', JSON.stringify({ v: 1, term: 'toán lớp 3', done: [1], current: 2, updated: 1 })],
        ['g9k:passport:v1', JSON.stringify({ v: 1, shares: 3, updated: 1 })],
    ]);
    const storage = {
        get length() { return data.size; },
        key: (i: number) => [...data.keys()][i] ?? null,
        getItem: (k: string) => data.get(k) ?? null,
        setItem: () => undefined, removeItem: () => undefined, clear: () => undefined,
    } as Storage;
    const g = await getOrCreateGuest();
    assert.equal(await migrateLegacyStorage(g.playerId, storage), true);
    assert.equal(await migrateLegacyStorage(g.playerId, storage), false, 'second run is a no-op');
    assert.deepEqual(await readRecent(g.playerId), ['a', 'b']);
});

test('ids: uuidv7 is ordered and valid, VN day, share codes', () => {
    const a = uuidv7(1_700_000_000_000);
    const b = uuidv7(1_700_000_000_001);
    assert.ok(isUuid(a) && isUuid(b));
    assert.equal(a[14], '7');
    assert.ok(a < b);
    // 2026-12-15 17:30 UTC is already 16/12 in Vietnam.
    assert.equal(vnDay(new Date('2026-12-15T17:30:00Z')), '2026-12-16');
    assert.match(newShareCode(), SHARE_CODE_RE);
});
