import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import {
    CONSENT_TTL_MS,
    adultForSure,
    decide,
    excludedPath,
    pageTag,
    parseConsent,
    privacySignal,
    serializeConsent,
    validClarityId,
    type AgeView,
    type DecisionInput,
} from '../../src/lib/clarity/policy';

const NOW = Date.UTC(2026, 11, 19);
const adult: AgeView = { signedIn: true, birthYear: 1990, minor: false, needsBirthYear: false };
const yes = parseConsent(serializeConsent('yes', NOW), NOW);
const no = parseConsent(serializeConsent('no', NOW), NOW);
const base: DecisionInput = { id: 'abc123xyz9', pathname: '/', signal: false, age: adult, consent: null };

test('no NEXT_PUBLIC_CLARITY_ID (or a malformed one): off, whatever else holds', () => {
    for (const id of [undefined, null, '', '  ', 'ABC', 'abc"><script>', 'a b c d e f']) {
        assert.equal(decide({ ...base, id, consent: yes }), 'off', String(id));
    }
    assert.ok(validClarityId('abc123xyz9'));
});

test('with an id but no answer yet: ask, never run', () => {
    assert.equal(decide(base), 'ask');
    assert.equal(decide({ ...base, pathname: '/games' }), 'ask');
    // While a game is playing the prompt waits (P2), and still nothing loads.
    assert.equal(decide({ ...base, pathname: '/play/g9k-memory-match' }), 'wait');
    assert.equal(decide({ ...base, pathname: '/game/some-game' }), 'wait');
});

test('only "yes" runs it; "no" is off and is not asked again', () => {
    assert.equal(decide({ ...base, consent: yes }), 'run');
    assert.equal(decide({ ...base, consent: no }), 'off');
});

test('a choice is kept 6 months, then asked once more; junk counts as no answer', () => {
    assert.equal(parseConsent(serializeConsent('no', NOW), NOW + CONSENT_TTL_MS - 1)?.choice, 'no');
    assert.equal(parseConsent(serializeConsent('yes', NOW), NOW + CONSENT_TTL_MS), null);
    assert.equal(decide({ ...base, consent: parseConsent(serializeConsent('yes', NOW), NOW + CONSENT_TTL_MS) }), 'ask');
    for (const raw of [null, '', 'yes', '{"v":1,"choice":"maybe","at":1}', '{"v":2,"choice":"yes","at":1}', `{"v":1,"choice":"yes","at":${NOW + 86_400_000}}`]) {
        assert.equal(parseConsent(raw, NOW), null, String(raw));
    }
});

test('under 18, guests, unknown or missing birth year: never asked, never run', () => {
    const cases: (AgeView | null)[] = [
        null,
        { ...adult, signedIn: false },
        { ...adult, minor: true, birthYear: 2012 },
        { ...adult, minor: true, birthYear: 2008 },
        { ...adult, birthYear: null },
        { ...adult, needsBirthYear: true },
        { ...adult, minor: undefined },
        { ...adult, needsBirthYear: undefined },
    ];
    for (const age of cases) {
        assert.equal(adultForSure(age), false, JSON.stringify(age));
        assert.equal(decide({ ...base, age }), 'off', JSON.stringify(age));
        assert.equal(decide({ ...base, age, consent: yes }), 'off', JSON.stringify(age));
    }
    assert.equal(adultForSure(adult), true);
});

test('excluded pages: parents, family, sign-in, admin, studio, own games, API', () => {
    const excluded = ['/parents', '/family', '/family/abc', '/auth/sign-in', '/auth/auth-success', '/admin', '/admin/users', '/studio', '/studio/submit', '/studio/insights', '/expert', '/user/settings', '/g/memory-match.html', '/g/g9k.js', '/api/player/me', '/FAMILY', null, ''];
    for (const p of excluded) {
        assert.ok(excludedPath(p), String(p));
        assert.equal(decide({ ...base, pathname: p, consent: yes }), 'off', String(p));
    }
    for (const p of ['/', '/games', '/play/x', '/privacy', '/journey', '/familyx', '/gamification']) assert.equal(excludedPath(p), false, p);
});

test('Global Privacy Control or Do Not Track: off, and the prompt is not shown', () => {
    assert.ok(privacySignal({ globalPrivacyControl: true }));
    assert.ok(privacySignal({ doNotTrack: '1' }));
    assert.ok(privacySignal({ msDoNotTrack: '1' }));
    assert.ok(privacySignal({}, { doNotTrack: '1' }));
    assert.equal(privacySignal({ doNotTrack: '0', globalPrivacyControl: false }), false);
    assert.equal(privacySignal({ doNotTrack: 'unspecified' }), false);
    assert.equal(decide({ ...base, signal: true }), 'off');
    assert.equal(decide({ ...base, signal: true, consent: yes }), 'off');
});

test('session tags are coarse: a section name, never an id or a code', () => {
    assert.equal(pageTag('/'), 'home');
    assert.equal(pageTag('/play/g9k-memory-match'), 'play');
    assert.equal(pageTag('/user/someone'), 'user');
    assert.equal(pageTag('/s/AB12CD'), 's');
    assert.equal(pageTag('/12345'), 'other');
});

const root = path.join(import.meta.dirname, '../..');
const read = (p: string) => readFileSync(path.join(root, p), 'utf8');
function walk(dir: string, out: string[] = []): string[] {
    for (const name of readdirSync(path.join(root, dir))) {
        const rel = path.join(dir, name);
        if (statSync(path.join(root, rel)).isDirectory()) walk(rel, out);
        else out.push(rel);
    }
    return out;
}

test('without the id nothing of Clarity is in the page: the layout and the root are gated, the code is lazy', () => {
    // The document around every page (doc 52: shared by the [lang] layout and the 404).
    const layout = read('src/components/app-shell.tsx');
    assert.match(layout, /process\.env\.NEXT_PUBLIC_CLARITY_ID \? <ClarityRoot \/> : null/);
    const rootFile = read('src/components/clarity/clarity-root.tsx');
    assert.match(rootFile, /process\.env\.NEXT_PUBLIC_CLARITY_ID \? dynamic\(\(\) => import\('\.\/clarity-gate'\), \{ ssr: false \}\) : null/);
    assert.match(rootFile, /Gate \? <Gate/);
    assert.doesNotMatch(rootFile, /clarity\.ms/);
    // The Clarity host appears in exactly one source file: the loader the lazy gate imports.
    const withHost = walk('src').filter((f) => /\.(ts|tsx)$/.test(f) && /clarity\.ms\/tag/.test(read(f)));
    assert.deepEqual(withHost, [path.join('src', 'components', 'clarity', 'load.ts')]);
    // Nothing else imports the loader or the gate.
    const importers = walk('src').filter((f) => /\.(ts|tsx)$/.test(f) && /clarity\/(load|clarity-gate)'/.test(read(f)));
    assert.deepEqual(importers, []);
});

test('never inside a game: no Clarity in public/g', () => {
    for (const f of walk('public/g')) {
        if (!/\.(html|js|css|json)$/.test(f)) continue;
        assert.doesNotMatch(read(f), /clarity/i, f);
    }
});

test('no personal data goes to Clarity: no identify, tags are language, device and page only', () => {
    for (const f of walk('src').filter((f) => /\.(ts|tsx)$/.test(f))) {
        assert.doesNotMatch(read(f), /clarity\??\.?\(?\s*['"]identify['"]/, f);
    }
    const gate = read('src/components/clarity/clarity-gate.tsx');
    assert.match(gate, /loadClarity\(id, \{ lang: locale, device: deviceTag\(window\.innerWidth\), page: pageTag\(pathname\) \}\)/);
    assert.match(read('src/components/clarity/load.ts'), /data-clarity-mask/);
    // id="clarity" would turn window.clarity into an element and break the queue.
    for (const f of walk('src').filter((f) => /\.tsx$/.test(f))) assert.doesNotMatch(read(f), /id=["']clarity["']/, f);
});

test('the prompt has two buttons of equal weight and no close-and-ask-again', () => {
    const prompt = read('src/components/clarity/consent-prompt.tsx');
    assert.equal((prompt.match(/className=\{button\}/g) ?? []).length, 2);
    assert.match(prompt, /onChoose\('yes'\)/);
    assert.match(prompt, /onChoose\('no'\)/);
    assert.doesNotMatch(prompt, /bg-color_accent/);
    assert.doesNotMatch(prompt, /fixed inset-0/);
});
