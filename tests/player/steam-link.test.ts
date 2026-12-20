// QA 19/12/2026 (docs/kiem-thu/2026-12-ky-thuat.md, API-1): the Steam link
// cookie must be signed by the server, or anyone could set another person's id
// in their own browser and attach their Steam login to that account.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { readSteamLink, signSteamLink, STEAM_LINK_TTL_MS } from '../../src/lib/auth/steam-link';

// The secret is read on every call, so setting it here is enough.
process.env.AUTH_SECRET = 'test-secret-for-steam-link-0123456789';

const ID = '3f2b8c1e-1111-4a2b-9c3d-123456789abc';

test('a cookie the server signed reads back as its user', () => {
    const value = signSteamLink(ID, 1_000_000);
    assert.ok(value);
    assert.equal(readSteamLink(value, 1_000_000 + 1000), ID);
});

test('a bare user id, as the old cookie held, is refused', () => {
    assert.equal(readSteamLink(ID), undefined);
});

test('another id under a signature made for someone else is refused', () => {
    const value = signSteamLink(ID, 1_000_000)!;
    const [, expiry, sig] = value.split('.');
    assert.equal(readSteamLink(`00000000-0000-0000-0000-000000000000.${expiry}.${sig}`, 1_000_000), undefined);
});

test('an expired cookie is refused', () => {
    const value = signSteamLink(ID, 1_000_000)!;
    assert.equal(readSteamLink(value, 1_000_000 + STEAM_LINK_TTL_MS + 1), undefined);
});

test('a cookie signed with another secret is refused', () => {
    const value = signSteamLink(ID)!;
    process.env.AUTH_SECRET = 'some-other-secret-9876543210';
    try {
        assert.equal(readSteamLink(value), undefined);
    } finally {
        process.env.AUTH_SECRET = 'test-secret-for-steam-link-0123456789';
    }
});

test('every reader of the cookie goes through readSteamLink', () => {
    for (const f of ['src/app/api/user/complete-steam-link/route.ts', 'src/lib/auth/authConfig.ts']) {
        assert.match(readFileSync(f, 'utf8'), /readSteamLink\(/, f);
    }
    assert.match(readFileSync('src/app/api/auth/link/steam/route.ts', 'utf8'), /signSteamLink\(/);
});
