/**
 * D3b · Hỏi tuổi khách (docs/nghiep-vu/50-hoi-tuoi-khach.md).
 *
 * 1. When to ask: 10 minutes of play, at a break; again only ≥ 24 hours later,
 *    after the first round of a new day; 3 times in all.
 * 2. The band never leaves the device: no network code, no event, no outbox,
 *    no API reads it.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import {
    EMPTY_GUEST_AGE,
    GUEST_AGE_ASK_AGAIN_MS,
    GUEST_AGE_EVENT,
    GUEST_AGE_FIRST_ASK_MS,
    GUEST_AGE_KEY,
    GUEST_AGE_MAX_ASKS,
    bandAge,
    bandIsMinor,
    guestAgeForNavigator,
    guestAgeAskDue,
    markAsked,
    parseGuestAge,
    readGuestAge,
    withBand,
    writeGuestAge,
    type GuestAgeState,
} from '../../src/lib/player/guest-age';
import { UNKNOWN_AGE_MAX, earlyStep, knownAge, maxAgeFor } from '../../src/lib/chip/next-step';

const ROOT = path.resolve(__dirname, '../..');
const read = (rel: string) => readFileSync(path.join(ROOT, rel), 'utf8');
const MIN = 60_000;
const HOUR = 60 * MIN;
/** 20:00 in Vietnam, 19/12/2026. */
const T0 = Date.parse('2026-12-19T13:00:00Z');

const due = (state: GuestAgeState, over: Partial<{ isGuest: boolean; totalPlayMs: number; roundsToday: number; now: number }> = {}) =>
    guestAgeAskDue({ isGuest: true, totalPlayMs: 30 * MIN, roundsToday: 1, now: T0, ...over }, state);

// ─── 1. When to ask ─────────────────────────────────────────────────────────

test('first ask: only once the guest has played 10 minutes in all', () => {
    assert.equal(GUEST_AGE_FIRST_ASK_MS, 10 * MIN);
    assert.equal(due(EMPTY_GUEST_AGE, { totalPlayMs: 0 }), false);
    assert.equal(due(EMPTY_GUEST_AGE, { totalPlayMs: 10 * MIN - 1 }), false);
    assert.equal(due(EMPTY_GUEST_AGE, { totalPlayMs: 10 * MIN }), true);
    // Any round of the day may carry the first ask: what counts is the total.
    assert.equal(due(EMPTY_GUEST_AGE, { totalPlayMs: 12 * MIN, roundsToday: 7 }), true);
});

test('only guests are asked; accounts keep the D3 birth-year sheet', () => {
    assert.equal(due(EMPTY_GUEST_AGE, { isGuest: false }), false);
});

test('a guest who answered is never asked again', () => {
    for (const band of ['under13', '13-15', '16-17', '18+'] as const) {
        assert.equal(due(withBand(EMPTY_GUEST_AGE, band)), false, band);
        assert.equal(due(withBand(markAsked(EMPTY_GUEST_AGE, T0 - 48 * HOUR), band), { now: T0 }), false, band);
    }
});

test('after "Đóng" or "Không muốn nói": not again the same day, nor before 24 hours', () => {
    const asked = markAsked(EMPTY_GUEST_AGE, T0);
    assert.equal(asked.asks, 1);
    assert.equal(due(asked, { now: T0 + 5 * MIN, roundsToday: 1 }), false, 'same evening');
    // 23:59 next day would be > 24 h; 08:00 next morning is a new day but only 12 h later.
    assert.equal(due(asked, { now: T0 + 12 * HOUR, roundsToday: 1 }), false, 'next morning, under 24 hours');
    assert.equal(due(asked, { now: T0 + GUEST_AGE_ASK_AGAIN_MS - 1, roundsToday: 1 }), false, 'one millisecond short');
});

test('asked again ≥ 24 hours later, at the break after that day\'s first round only', () => {
    const asked = markAsked(EMPTY_GUEST_AGE, T0);
    const nextDay = T0 + GUEST_AGE_ASK_AGAIN_MS;
    assert.equal(due(asked, { now: nextDay, roundsToday: 1 }), true, 'first round of the next day');
    assert.equal(due(asked, { now: nextDay + HOUR, roundsToday: 2 }), false, 'second round: wait for another day');
    assert.equal(due(asked, { now: T0 + 3 * 24 * HOUR, roundsToday: 1 }), true, 'days later, first round');
});

test('3 asks in all, then never again (only the menu entry remains)', () => {
    assert.equal(GUEST_AGE_MAX_ASKS, 3);
    let state = EMPTY_GUEST_AGE;
    let now = T0;
    let shown = 0;
    for (let day = 0; day < 10; day += 1) {
        if (due(state, { now, roundsToday: 1 })) {
            state = markAsked(state, now);
            shown += 1;
        }
        now += 24 * HOUR;
    }
    assert.equal(shown, 3);
    assert.equal(state.asks, 3);
    assert.equal(due(state, { now: now + 365 * 24 * HOUR, roundsToday: 1 }), false);
    // The menu can still set a band after the 3 asks.
    assert.equal(withBand(state, '13-15').band, '13-15');
});

test('a broken or tampered value counts as "never asked", asks are clamped', () => {
    assert.deepEqual(parseGuestAge(null), EMPTY_GUEST_AGE);
    assert.deepEqual(parseGuestAge('{oops'), EMPTY_GUEST_AGE);
    assert.deepEqual(parseGuestAge('"18+"'), EMPTY_GUEST_AGE);
    assert.deepEqual(parseGuestAge(JSON.stringify({ band: '21', asks: 99, lastAskedAt: 'x' })), { band: null, asks: 3, lastAskedAt: null });
    assert.deepEqual(parseGuestAge(JSON.stringify({ band: '16-17', asks: 1, lastAskedAt: T0 })), { band: '16-17', asks: 1, lastAskedAt: T0 });
});

test('bands: under 18 gets the limits; ages on the safe side for game labels', () => {
    assert.equal(bandIsMinor('under13'), true);
    assert.equal(bandIsMinor('13-15'), true);
    assert.equal(bandIsMinor('16-17'), true);
    assert.equal(bandIsMinor('18+'), false);
    assert.equal(bandIsMinor(null), false, 'unknown: no hard limit, only Chip\'s eye-rest line');
    assert.ok(bandAge('under13') < 12, 'under 13 is below every 12+ game');
    assert.ok(bandAge('13-15') < 16);
    assert.ok(bandAge('16-17') < 18);
});

test('Chip hoa tiêu: an under-18 guest band feeds knownAge; the account age still wins', () => {
    assert.equal(guestAgeForNavigator(null), null);
    assert.equal(guestAgeForNavigator(undefined), null);
    assert.equal(guestAgeForNavigator('18+'), null, 'a guest saying 18+ keeps the general shelf');
    assert.equal(knownAge(null, guestAgeForNavigator('under13')), 11);
    assert.equal(maxAgeFor(knownAge(null, guestAgeForNavigator('under13'))), 11, 'no 12+ game offered to an under-13 guest');
    assert.equal(maxAgeFor(knownAge(null, guestAgeForNavigator('13-15'))), 13);
    assert.equal(maxAgeFor(knownAge(null, guestAgeForNavigator('16-17'))), 16);
    assert.equal(maxAgeFor(knownAge(null, guestAgeForNavigator('18+'))), UNKNOWN_AGE_MAX);
    assert.equal(knownAge(30, guestAgeForNavigator('under13')), 30, 'birth year of the account first');
});

test('Chip hoa tiêu step 1 (time) works for an under-18 guest: the guard gives leftMs, the frame passes guestAge', () => {
    // An under-18 guest is "minor" in the guard, so leftMs() is a number and earlyStep sees the limit.
    const guard = read('src/components/play/use-time-guard.ts');
    assert.match(guard, /setMinor\(bandIsMinor\(band\)\)/);
    assert.match(guard, /const leftMs = useCallback\(\(\): number \| null => \{\s*if \(!minor \|\| !base\.current\) return null;/);
    assert.match(guard, /const guestAge = userId \? null : guestAgeForNavigator\(band\);/);
    const frame = read('src/app/[lang]/play/[id]/play-game-frame.tsx');
    assert.match(frame, /knownAge\(birthYear == null \? null : safeAge\(birthYear\), guard\.guestAge\)/);
    assert.match(frame, /breakDue: guard\.state\.kind === 'nudge'/);
    const round = { score: 48, best: 50, previousBest: 50, personalBest: false };
    assert.equal(earlyStep({ round, time: { hit: false, leftMs: 5 * MIN, continuousMs: 0, breakDue: false } })?.kind, 'limit', 'under-18 guest near the limit');
    assert.equal(earlyStep({ round, time: { hit: true, leftMs: 0, continuousMs: 0, breakDue: false } })?.kind, 'limitHit');
    assert.equal(earlyStep({ round, time: { hit: false, leftMs: null, continuousMs: 0, breakDue: true } })?.kind, 'rest', 'unknown-age guest with the eye-rest line');
});

test('one ask per card: a round that asks the age shows no Chip hoa tiêu line', () => {
    const card = read('src/components/play/result-card.tsx');
    assert.match(card, /const nav = props\.ageAsk \? null : \(props\.navigator \?\? null\);/);
    assert.match(card, /\{nav \? \(\s*<ChipNavigator/);
});

// ─── 2. Never sent ──────────────────────────────────────────────────────────

test('reading and writing the band makes no request of any kind', () => {
    const calls: string[] = [];
    const g = globalThis as Record<string, unknown>;
    const saved = { fetch: g.fetch, XMLHttpRequest: g.XMLHttpRequest, WebSocket: g.WebSocket, navigator: g.navigator, window: g.window };
    const spy = (name: string) =>
        function () {
            calls.push(name);
            throw new Error(`${name} must not be called`);
        };
    const mem = new Map<string, string>();
    const events: string[] = [];
    try {
        g.fetch = spy('fetch');
        g.XMLHttpRequest = spy('XMLHttpRequest');
        g.WebSocket = spy('WebSocket');
        Object.defineProperty(g, 'navigator', { value: { sendBeacon: spy('sendBeacon') }, configurable: true, writable: true });
        g.window = {
            localStorage: { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v) },
            dispatchEvent: (e: Event) => void events.push(e.type),
        };
        writeGuestAge(markAsked(EMPTY_GUEST_AGE, T0));
        writeGuestAge(withBand(readGuestAge(), 'under13'));
        assert.equal(readGuestAge().band, 'under13');
        writeGuestAge(withBand(readGuestAge(), null));
        assert.equal(readGuestAge().band, null);
    } finally {
        g.fetch = saved.fetch;
        g.XMLHttpRequest = saved.XMLHttpRequest;
        g.WebSocket = saved.WebSocket;
        Object.defineProperty(g, 'navigator', { value: saved.navigator, configurable: true, writable: true });
        g.window = saved.window;
    }
    assert.deepEqual(calls, []);
    assert.deepEqual([...mem.keys()], [GUEST_AGE_KEY], 'one localStorage key, nothing else');
    assert.ok(events.every((e) => e === GUEST_AGE_EVENT), 'only the same-tab change signal');
});

function walk(dir: string, out: string[] = []): string[] {
    for (const name of readdirSync(dir)) {
        const full = path.join(dir, name);
        if (statSync(full).isDirectory()) walk(full, out);
        else if (/\.(ts|tsx|mjs|js)$/.test(name)) out.push(full);
    }
    return out;
}

/** The only files that may touch the band. None of them is an API route, the sync, the outbox or the event recorder. */
const GUEST_AGE_READERS = [
    'src/components/age/guest-age-ask.tsx',
    'src/components/age/use-guest-age.ts',
    'src/components/play/use-play-session.ts',
    'src/components/play/use-time-guard.ts',
];

test('only the allowed client files import the guest-age module; no API, sync or outbox does', () => {
    const files = walk(path.join(ROOT, 'src'));
    const importers = files
        .filter((f) => /from ['"][^'"]*\/guest-age['"]/.test(readFileSync(f, 'utf8')))
        .map((f) => path.relative(ROOT, f).split(path.sep).join('/'))
        .sort();
    assert.deepEqual(importers, [...GUEST_AGE_READERS].sort());
    for (const f of importers) {
        assert.ok(!f.startsWith('src/app/api/'), f);
        assert.match(read(f), /^'use client';/, `${f} runs in the browser only`);
    }
    // The storage key is written in one place only.
    const keyFiles = files.filter((f) => readFileSync(f, 'utf8').includes('game9k.guestAge')).map((f) => path.relative(ROOT, f));
    assert.deepEqual(keyFiles, [path.join('src', 'lib', 'player', 'guest-age.ts')]);
});

test('the guest-age module and its sheet contain no network or tracking code', () => {
    for (const f of ['src/lib/player/guest-age.ts', 'src/components/age/guest-age-ask.tsx', 'src/components/age/use-guest-age.ts']) {
        const code = read(f).replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
        assert.doesNotMatch(code, /\bfetch\s*\(|XMLHttpRequest|sendBeacon|WebSocket|EventSource|\.record\s*\(|\btrack\s*\(|outbox|indexedDB|authHeaders/, f);
    }
});

test('the session asks at the round\'s end and records nothing about it', () => {
    const code = read('src/components/play/use-play-session.ts');
    const start = code.indexOf('// D3b:');
    const end = code.indexOf('setResult({', start);
    assert.ok(start > 0 && end > start, 'the D3b block sits in finishRound, before the card opens');
    assert.ok(code.indexOf('let saveShowing', end) > end, 'and before the save prompt');
    const block = code.slice(start, end);
    assert.doesNotMatch(block, /track\(|record\(|fetch\(/, 'no event and no request around the age question');
    assert.ok(code.indexOf('const finishRound') < start, 'asked only when a round has ended');
});

test('a guest\'s limits make no request: only accounts ask the server for today\'s time', () => {
    const code = read('src/components/play/use-time-guard.ts');
    const fetchAt = code.indexOf("fetch(`/api/player/time");
    assert.ok(fetchAt > 0);
    const guard = code.lastIndexOf('if (userId && !bandOnly.current) {', fetchAt);
    assert.ok(guard > 0 && fetchAt - guard < 200, 'the /api/player/time request is made only when the server already knows the age');
    // Unknown age: a line, never a stop.
    const nudge = code.slice(code.indexOf("kind: 'nudge' }));") - 400, code.indexOf("kind: 'nudge' }));"));
    assert.doesNotMatch(nudge, /halt\(true\)/);
});

test('no API route or server module reads a guest age band', () => {
    for (const f of walk(path.join(ROOT, 'src/app/api')).concat(walk(path.join(ROOT, 'src/lib/player')).filter((f) => !f.endsWith('guest-age.ts')))) {
        assert.doesNotMatch(readFileSync(f, 'utf8'), /guestAge|guest-age|ageBand/, path.relative(ROOT, f));
    }
});

// ─── 3. Words ───────────────────────────────────────────────────────────────

const KEYS = [
    'guestAge.title',
    'guestAge.local',
    'guestAge.why',
    'guestAge.band.under13',
    'guestAge.band.13to15',
    'guestAge.band.16to17',
    'guestAge.band.adult',
    'guestAge.skip',
    'guestAge.close',
    'guestAge.saved',
    'guestAge.minorRule',
    'guestAge.editHint',
    'guestAge.cleared',
    'guestAge.menu',
    'time.nudge',
];

test('every string is in the 12 languages; Vietnamese as approved; Chip is "Chip"', () => {
    for (const code of ['vi', 'en', 'zh', 'es', 'hi', 'ar', 'fr', 'pt', 'ru', 'ja', 'ko', 'it']) {
        const src = read(`src/constants/i18n/${code}.ts`);
        for (const key of KEYS) assert.ok(src.includes(`"${key}":`), `${code} ${key}`);
    }
    const vi = read('src/constants/i18n/vi.ts');
    assert.ok(vi.includes('"Bạn bao nhiêu tuổi?"'));
    assert.ok(vi.includes('"Chỉ lưu trên máy này, không gửi đi đâu."'));
    for (const label of ['"Dưới 13"', '"13–15"', '"16–17"', '"18+"', '"Không muốn nói"', '"Đóng"', '"Tuổi của bạn"']) assert.ok(vi.includes(label), label);
    assert.match(vi, /"time\.nudge":\s*"Chip nhắc:/);
});

test('the six buttons share one size and one style: no greyed or smaller way out', () => {
    const code = read('src/components/age/guest-age-ask.tsx');
    assert.equal((code.match(/data-band=/g) ?? []).length, 3, 'the band buttons (one per band, mapped), "Không muốn nói" and "Đóng"');
    assert.match(code, /className=\{`\$\{BUTTON\} \$\{variant === 'sheet' && current === band \? PICKED : IDLE\}`\}/);
    assert.match(code, /data-band="skip" onClick=\{skip\} className=\{`\$\{BUTTON\} \$\{IDLE\}`\}/);
    assert.match(code, /data-band="close" onClick=\{onDone\} className=\{`\$\{BUTTON\} \$\{IDLE\}`\}/);
    assert.match(code, /const BUTTON =\s*'[^']*min-h-11[^']*text-base/);
    assert.doesNotMatch(code, /opacity-\d|text-xs/, 'nothing faded or tiny');
});
