// 21/12/2026: after two broken Zalo accounts were deleted, the browsers that had
// used them kept their cookie. The site still counted them as signed in, so the
// sign-in page sent them straight back and the button seemed dead, while every
// API answered 401. A token whose account is gone must now clear the cookie.
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { syncToken, type TokenUser } from '../../src/lib/auth/sessionToken';

const USER: TokenUser = {
    id: 'u1',
    name: 'Lan',
    email: 'lan@example.com',
    image: null,
    username: 'lan',
    role: 'USER',
};

test('a deleted account clears the cookie (null)', async () => {
    const out = await syncToken({ id: 'gone' }, 'gone', async () => null);
    assert.equal(out, null);
});

test('an existing account copies its current fields onto the token', async () => {
    const out = await syncToken({ id: 'u1', name: 'old' }, 'u1', async () => USER);
    assert.deepEqual(out, { id: 'u1', name: 'Lan', email: 'lan@example.com', picture: null, username: 'lan', role: 'USER' });
});

test('a database error keeps the token: nobody is signed out by a hiccup', async () => {
    const token = { id: 'u1', name: 'Lan' };
    const err = console.error;
    console.error = () => {};
    try {
        const out = await syncToken(token, 'u1', async () => { throw new Error('db down'); });
        assert.equal(out, token);
    } finally {
        console.error = err;
    }
});

test('a token without an id (signed out) is left alone and nothing is looked up', async () => {
    let asked = false;
    const out = await syncToken({}, undefined, async () => { asked = true; return USER; });
    assert.deepEqual(out, {});
    assert.equal(asked, false);
});
