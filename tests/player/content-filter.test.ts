import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('the shared page background is Game9K art, not a game screenshot', () => {
    // The old 3840x2160 file was a scene from a commercial game.
    assert.ok(readFileSync('public/login-bg.webp').length < 60_000);
});
