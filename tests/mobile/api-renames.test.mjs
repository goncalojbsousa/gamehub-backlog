// URL-1 (20/12/2026): the 33 camelCase API routes moved to lowercase, hyphenated
// addresses; each old address is rewritten inside the server to the new one.
// Against the running build: the old and the new address answer alike (same
// status, same body), neither is missing, and a POST keeps its method and body
// through the rewrite (no redirect). No cookie, no database needed.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { API_RENAMES } from '../../next.config.mjs';
import { BASE } from './helpers.mjs';

/** Next's own 404 page (HTML): no route at this address. A route's JSON 404 ("Profile not found") is an answer. */
const missing = (r) => r.status === 404 && r.body.trimStart().startsWith('<');

async function call(path, init) {
    const res = await fetch(BASE + path, { redirect: 'manual', ...init });
    return { status: res.status, location: res.headers.get('location'), body: await res.text() };
}

test('every old API address answers like its new one, with no redirect', async () => {
    assert.equal(API_RENAMES.length, 33);
    for (const [from, to] of API_RENAMES) {
        const [old, now] = await Promise.all([call(`${from}?userId=x&gameId=1`), call(`${to}?userId=x&gameId=1`)]);
        assert.ok(!missing(now), `${to} is missing`);
        assert.ok(!missing(old), `${from} no longer reaches ${to}`);
        assert.ok(old.status < 300 || old.status >= 400 || old.location?.includes('/auth'), `${from} redirects to ${old.location}`);
        assert.equal(old.status, now.status, `${from} ${old.status} vs ${to} ${now.status}`);
        // Bodies carrying a time or an id differ run to run; the error shape must not.
        if (old.body.length < 400 && !/\d{4}-\d\d-\d\dT/.test(old.body)) assert.equal(old.body, now.body, from);
    }
});

test('a POST through an old address keeps its method and body', async () => {
    const body = JSON.stringify({ username: 'ab' });
    const init = { method: 'POST', headers: { 'content-type': 'application/json' }, body };
    const [old, now] = await Promise.all([call('/api/user/checkUsername', init), call('/api/user/check-username', init)]);
    assert.ok(!missing(now));
    assert.notEqual(now.status, 405, 'the new route answers POST');
    assert.equal(old.status, now.status);
    assert.equal(old.body, now.body);
});
