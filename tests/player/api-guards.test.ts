// QA 19/12/2026 (docs/kiem-thu/2026-12-ky-thuat.md, API-4): isPlayComboId is
// async. Written as `!isPlayComboId(x)` it tests a Promise, which is never
// false, so five routes stored reviews and statuses for games that do not exist.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';

function files(dir: string): string[] {
    return readdirSync(dir).flatMap((f) => {
        const p = path.join(dir, f);
        return statSync(p).isDirectory() ? files(p) : /\.tsx?$/.test(f) ? [p] : [];
    });
}

const ASYNC_GUARDS = ['isPlayComboId'];

test('async guards are always awaited', () => {
    const bad: string[] = [];
    for (const f of files('src')) {
        const text = readFileSync(f, 'utf8');
        for (const name of ASYNC_GUARDS) {
            const re = new RegExp(`(?<!await\\s)(?<!await\\s\\()\\b${name}\\(`, 'g');
            for (const m of text.matchAll(re)) {
                const line = text.slice(0, m.index).split('\n').length;
                const src = text.split('\n')[line - 1];
                if (/export (async )?function/.test(src) || /^\s*import/.test(src) || /^\s*(\*|\/\/)/.test(src)) continue;
                bad.push(`${f}:${line}: ${src.trim()}`);
            }
        }
    }
    assert.deepEqual(bad, []);
});

// API-2: the profile APIs follow the page's visibility rule.
test('profile game lists check who may see the profile', () => {
    for (const f of ['src/app/api/profile/getInitialData/route.ts', 'src/app/api/game/getAllGameStatusByUserId/route.ts']) {
        const text = readFileSync(f, 'utf8');
        const check = text.indexOf('canViewProfileOf(');
        const read = text.indexOf('prisma.userGameStatus');
        assert.ok(check > 0, `${f} has no canViewProfileOf()`);
        assert.ok(check < read, `${f} reads games before checking visibility`);
    }
});

// API-3: lookups by username never give the role, and hide private profiles.
test('username lookups hide private profiles and never return the role', () => {
    for (const f of ['src/app/api/user/getUserByUsername/route.ts', 'src/app/api/user/getUserData/route.ts']) {
        const text = readFileSync(f, 'utf8');
        assert.doesNotMatch(text, /role:\s*true/, f);
        assert.match(text, /checkCanViewProfile\(/, f);
    }
});
