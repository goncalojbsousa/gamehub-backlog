// Owner 20/12/2026 (QA report docs/kiem-thu/2026-12-ky-thuat.md, API-9): a
// banned account may not write. Every POST, PUT, PATCH and DELETE handler under
// src/app/api must start with refuseBanned() (src/lib/auth/active-user.ts),
// which answers 403. One test per route group, so a new route without the
// check shows up by name.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { BANNED_ERROR, bannedResponse } from '../../src/lib/auth/banned';

const API = 'src/app/api';

/** Routes with no account behind them: sign-in itself, Vercel cron (a secret), browser reports. */
const EXEMPT: Record<string, string> = {
    'auth': 'Auth.js sign-in, sign-out and callbacks: a banned account must still be able to sign out',
    'cron': 'called by Vercel with CRON_SECRET, never by an account',
    'csp-report': 'the browser posts policy reports by itself, without credentials',
    'mcp': 'called by Claude with a connector token; app_private.connector_read refuses a banned account (tests/player/connector.test.ts)',
    'oauth': 'called by Claude without a session; a banned account gets no token (same test). The consent button is POST /api/player/connections',
    'webhooks': 'called by an outside service (Resend) with a signature checked first, never by an account',
};

function routes(dir: string): string[] {
    return readdirSync(dir).flatMap((f) => {
        const p = path.join(dir, f);
        return statSync(p).isDirectory() ? routes(p) : f === 'route.ts' ? [p] : [];
    });
}

interface Handler { file: string; method: string; guarded: boolean }

function writeHandlers(file: string): Handler[] {
    const text = readFileSync(file, 'utf8');
    const out: Handler[] = [];
    for (const m of text.matchAll(/export async function (POST|PUT|PATCH|DELETE)\s*\(/g)) {
        // The first statements of the body: after the parameter list closes.
        let i = m.index! + m[0].length;
        let depth = 1;
        while (depth && i < text.length) {
            if (text[i] === '(') depth++;
            else if (text[i] === ')') depth--;
            i++;
        }
        const body = text.slice(text.indexOf('{', i) + 1, text.indexOf('{', i) + 160);
        out.push({
            file,
            method: m[1],
            guarded: /^\s*const banned = await refuseBanned\(\);\s*if \(banned\) return banned;/.test(body),
        });
    }
    return out;
}

const byGroup = new Map<string, Handler[]>();
for (const file of routes(API)) {
    const group = path.relative(API, file).split(path.sep)[0];
    if (group in EXEMPT) continue;
    for (const h of writeHandlers(file)) byGroup.set(group, [...(byGroup.get(group) ?? []), h]);
}

test('there are write routes to check (the scan itself works)', () => {
    const all = [...byGroup.values()].flat();
    assert.ok(all.length >= 100, `only ${all.length} write handlers found`);
});

for (const [group, handlers] of [...byGroup].sort(([a], [b]) => a.localeCompare(b))) {
    test(`/api/${group}: every write handler refuses a banned account first`, () => {
        const missing = handlers.filter((h) => !h.guarded).map((h) => `${h.method} ${h.file}`);
        assert.deepEqual(missing, []);
    });
}

test('exempt groups really carry no account', () => {
    for (const group of Object.keys(EXEMPT)) {
        const dir = path.join(API, group);
        let files: string[] = [];
        try { files = routes(dir); } catch { continue; }
        for (const f of files) {
            const text = readFileSync(f, 'utf8');
            if (group === 'cron') assert.match(text, /CRON_SECRET/, f);
            if (group === 'webhooks') assert.match(text, /validSignature\(/, f);
        }
    }
});

test('the refusal is a 403 with a stable error code', async () => {
    const res = bannedResponse();
    assert.equal(res.status, 403);
    assert.equal((await res.json()).error, BANNED_ERROR);
});
