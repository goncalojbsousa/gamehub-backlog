// The filter of lib/nav-cut.mjs: a request cut by a page change is not an error of the page, anything else is.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { uncaught } from './lib/nav-cut.mjs';

const CUT = ' due to access control checks.';

test('requests cut by a page change are left out: Next.js prefetches and /api/ calls', () => {
    const cut = [
        `/localhost:3005/family?_rsc=1m3c1${CUT}`,
        `/localhost:3005/play/g9k-2048?_rsc=1m3c1${CUT}`,
        `http://localhost:3005/?_rsc=1m3c1${CUT}`,
        `/localhost:3005/games?category=puzzle&_rsc=1m3c1${CUT}`,
        `/localhost:3005/api/player/sync${CUT}`,
        `/localhost:3005/api/daily${CUT}`,
    ];
    assert.deepEqual(uncaught(cut), []);
});

test('real errors and other resources are kept', () => {
    const kept = [
        'TypeError: x is undefined',
        "TypeError: undefined is not an object (evaluating 'data._rsc')",
        `/localhost:3005/family${CUT}`,
        `/localhost:3005/family?my_rsc=1${CUT}`,
        `/localhost:3005/_next/static/chunks/main.js${CUT}`,
        `https://example.com/family?_rsc=1m3c1${CUT}`,
        'Failed to load /localhost:3005/family?_rsc=1m3c1: 500',
    ];
    assert.deepEqual(uncaught(kept), kept);
});

test('a test can name the /api/ calls that may be cut; the others still fail it', () => {
    const only = { api: /player\/(register|sync)/ };
    const other = `/localhost:3005/api/player/updated${CUT}`;
    assert.deepEqual(uncaught([`/localhost:3005/api/player/sync${CUT}`, other, `/localhost:3005/family?_rsc=1m3c1${CUT}`], only), [other]);
});
