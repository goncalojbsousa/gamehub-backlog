import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { aiAllowedFor } from '../../src/lib/search/ai-gate';

test('only a signed-in adult with a birth year may have the question read by a model', () => {
    assert.equal(aiAllowedFor(null, 2026), false, 'guest');
    assert.equal(aiAllowedFor(undefined, 2026), false, 'guest');
    assert.equal(aiAllowedFor({ birthYear: null }, 2026), false, 'no birth year');
    assert.equal(aiAllowedFor({ birthYear: undefined }, 2026), false, 'no birth year');
    assert.equal(aiAllowedFor({ birthYear: 2015 }, 2026), false, 'child');
    assert.equal(aiAllowedFor({ birthYear: 2008 }, 2026), false, 'turns 18 this year: still a minor on the safe side');
    assert.equal(aiAllowedFor({ birthYear: 2007 }, 2026), true, 'adult');
    assert.equal(aiAllowedFor({ birthYear: 1980 }, 2026), true, 'adult');
    assert.equal(aiAllowedFor({ birthYear: 2007.5 }, 2026), false, 'not a year');
});

test('/api/finder asks the gate before the model and never caches answers that depend on the visitor', () => {
    const src = readFileSync(new URL('../../src/app/api/finder/route.ts', import.meta.url), 'utf8');
    assert.match(src, /aiAllowedFor\(/);
    assert.match(src, /mayUseAi = perVisitor && \(await adultAsker\(\)\)/);
    assert.match(src, /mayUseAi \? aiRead\(q\) : null/);
    assert.doesNotMatch(src, /aiEnabled\(\) && allowAi\(request\) \? aiRead/);
    assert.match(src, /'private, no-store'/);
});
