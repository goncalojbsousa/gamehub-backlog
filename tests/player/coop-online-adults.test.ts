// Owner 20/12/2026 (QA report docs/kiem-thu/2026-12-ky-thuat.md G-2): online
// rooms of Xe ủi tuyết reach a public PeerJS server, STUN and Supabase, which
// see the player's IP. Only a signed-in adult with a birth year may use them.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { onlineCoopAllowed } from '../../src/lib/coop/online';

test('only a signed-in adult with a birth year may play online', () => {
    assert.equal(onlineCoopAllowed(true, { birthYear: 1990, minor: false }), true);
    assert.equal(onlineCoopAllowed(true, { birthYear: 2012, minor: true }), false);
    assert.equal(onlineCoopAllowed(true, { birthYear: null, minor: false }), false);
    assert.equal(onlineCoopAllowed(true, null), false);
    assert.equal(onlineCoopAllowed(false, { birthYear: 1990, minor: false }), false);
});

test('the game asks the server before loading any network code', () => {
    const js = readFileSync('public/g/snow-plow.js', 'utf8');
    const open = js.slice(js.indexOf('function coopOpen(code)'), js.indexOf('function coopOpenAllowed(code)'));
    assert.match(open, /coopAllowed\(\)\.then\(\(ok\) => \{\s*if \(ok\) coopOpenAllowed\(code\);/);
    assert.doesNotMatch(open, /loadCoopScripts|coopJoin/);
    assert.match(js, /fetch\('\/api\/coop\/allowed'/);
    // The buttons start hidden and show only after a yes.
    assert.match(js, /coopButtons\(false\);\s*if \(COOP_ENABLED\) coopAllowed\(\)\.then\(\(ok\) => \{ if \(ok\) coopButtons\(true\); \}\);/);
    assert.match(readFileSync('public/g/snow-plow.css', 'utf8'), /\.coop-open-btn\[hidden\], \.summary-action-btn\[hidden\] \{ display: none !important; \}/);
});

test('the server answers from the account, and pages link to rooms only for adults', () => {
    const api = readFileSync('src/app/api/coop/allowed/route.ts', 'utf8');
    assert.match(api, /getUserId\(\)/);
    assert.match(api, /onlineCoopAllowed\(true, \{ birthYear: user\.birthYear, minor: isMinor\(user\.birthYear\) \}\)/);
    for (const f of ['src/components/season/season-feature.tsx', 'src/components/planet/planet-menu-sheet.tsx', 'src/features/pocket-world/ui/world-panel.tsx']) {
        assert.match(readFileSync(f, 'utf8'), /useOnlineCoop\(\)/, f);
    }
});
