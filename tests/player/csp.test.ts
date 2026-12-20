// SEC-1 (QA report docs/kiem-thu/2026-12-ky-thuat.md, owner 20/12/2026): a
// Content-Security-Policy in report-only mode on every page, reports logged by
// /api/csp-report. Nothing is blocked yet.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CSP_SOURCES, cspHeader, parseCspReports } from '../../src/lib/security/csp';

test('the policy covers the main directives and reports to our endpoint', () => {
    const csp = cspHeader();
    for (const d of ['default-src', 'script-src', 'img-src', 'connect-src', 'frame-src', 'object-src', 'base-uri', 'form-action', 'frame-ancestors', 'report-uri', 'report-to']) {
        assert.match(csp, new RegExp(`(^|; )${d} `), d);
    }
    assert.match(csp, /frame-ancestors 'none'/);
    assert.match(cspHeader(true), /frame-ancestors 'self'/);
    assert.match(csp, /object-src 'none'/);
    assert.match(csp, /report-uri \/api\/csp-report/);
    assert.doesNotMatch(csp, /'unsafe-eval'/);
});

test('the sources Game9K uses today are allowed', () => {
    const has = (d: string, s: string) => assert.ok(CSP_SOURCES[d].includes(s), `${d} ${s}`);
    has('img-src', 'https://img.gamepix.com');
    has('img-src', 'https://img.gamemonetize.com');
    has('img-src', 'https://cdn.htmlgames.com');
    has('img-src', 'https://images.igdb.com');
    has('script-src', 'https://www.clarity.ms');
    has('connect-src', 'wss://0.peerjs.com');
    // Realtime project of Xe ủi tuyết, read from its config so the two never drift.
    const cfg = readFileSync('public/g/realtime-config.js', 'utf8');
    const host = /url: 'https:\/\/([^']+)'/.exec(cfg)?.[1];
    assert.ok(host);
    has('connect-src', `wss://${host}`);
});

test('middleware sends it as report-only, never enforced (yet)', () => {
    const mw = readFileSync('src/middleware.ts', 'utf8');
    assert.match(mw, /'Content-Security-Policy-Report-Only', cspHeader\(ownGame\)/);
    assert.doesNotMatch(mw, /'Content-Security-Policy',/);
    assert.match(mw, /'Reporting-Endpoints'/);
});

test('both report formats are read, without query strings', () => {
    const old = parseCspReports({ 'csp-report': { 'document-uri': 'https://game9k.com/c/ABC123?x=1', 'violated-directive': 'img-src', 'blocked-uri': 'https://evil.example/p.png?id=7', 'line-number': 3 } });
    assert.deepEqual(old, [{ directive: 'img-src', blocked: 'https://evil.example/p.png', page: 'https://game9k.com/c/ABC123', line: 3 }]);
    const api = parseCspReports([{ type: 'csp-violation', body: { documentURL: 'https://game9k.com/', effectiveDirective: 'script-src-elem', blockedURL: 'inline', sourceFile: 'https://game9k.com/_next/x.js?v=1', lineNumber: 9 } }, { type: 'deprecation', body: {} }]);
    assert.deepEqual(api, [{ directive: 'script-src-elem', blocked: 'inline', page: 'https://game9k.com/', source: 'https://game9k.com/_next/x.js', line: 9 }]);
    assert.deepEqual(parseCspReports('nonsense'), []);
    assert.deepEqual(parseCspReports(null), []);
});

test("Zod's eval probe is summed, not logged on every page view", () => {
    const route = readFileSync('src/app/api/csp-report/route.ts', 'utf8');
    assert.match(route, /if \(v\.blocked === 'eval'\)/);
    assert.match(route, /EVAL_EVERY_MS = 10 \* 60_000/);
});
