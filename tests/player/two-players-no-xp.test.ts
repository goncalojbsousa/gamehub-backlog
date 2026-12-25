/**
 * Owner, 23/12/2026: two people on one device earn no XP, though play time still counts for the
 * "play N minutes" challenge. XP comes with ROUND_END, so such a round must never send round_end:
 * G9K.together(true) in the SDK, or `silent` in shell.js for the games built on Round(), or no round
 * at all: roundStart() only when the mode is not 'two'.
 * tests/mobile/two-players-no-xp.test.mjs plays the games and listens.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { ownGames } from '../../src/data/own-games';
import { OWN_TOGETHER_IDS } from '../../src/lib/shelves/lobby';
import { PlayClock, PLAY_SAMPLE_MS } from '../../src/lib/player/playSession';

const ROOT = path.join(import.meta.dirname ?? __dirname, '..', '..');
const read = (f: string) => readFileSync(path.join(ROOT, f), 'utf8');

/** The scripts of one game: those beside its page, or for a page in public/g/ the ones it loads. */
function code(url: string): string {
    const page = `public${url}`, dir = path.dirname(page);
    if (dir !== 'public/g') return readdirSync(path.join(ROOT, dir)).filter((f) => f.endsWith('.js')).map((f) => read(`${dir}/${f}`)).join('\n');
    return [...read(page).matchAll(/<script src="([^"?]+\.js)/g)].map((m) => m[1]).filter((f) => !/^(g9k|shell|fx|chip-kit)\.js$|\//.test(f)).map((f) => read(`${dir}/${f}`)).join('\n');
}

function sdk() {
    const sent: Array<{ type: string; score?: number }> = [];
    const window: Record<string, unknown> = { console: { warn() {} } };
    window.parent = { postMessage: (m: { type: string }) => sent.push(m) };
    vm.runInContext(read('public/g/g9k.js'), vm.createContext({ window, document: { currentScript: null }, console: { warn() {} } }));
    return { G9K: window.G9K as { together(on?: unknown): void; roundStart(): void; roundEnd(n?: number): void; score(n: number): void }, sent: () => JSON.parse(JSON.stringify(sent)) };
}

test('SDK: a round for two starts and ends without a word, and the next one alone is sent again', () => {
    const { G9K, sent } = sdk();
    G9K.together(true);
    G9K.roundStart();
    G9K.score(70);
    G9K.roundEnd(90); // even a game that sends a score by mistake
    G9K.roundStart();
    G9K.roundEnd(); // left midway
    G9K.together(false);
    G9K.roundStart();
    G9K.roundEnd(12);
    assert.deepEqual(sent(), [{ type: 'g9k:round_start' }, { type: 'g9k:round_start' }, { type: 'g9k:round_start' }, { type: 'g9k:round_end', score: 12 }]);
});

test('every own game for two on one device keeps its two-player rounds to itself', () => {
    for (const id of OWN_TOGETHER_IDS) {
        const js = code(ownGames.find((g) => g.id === id)!.url);
        assert.match(js, /G9K\.together\((?!false|true)[^)]+\); G9K\.roundStart\(\)|silent: true|if \([\w.]+ !== 'two'\) \{ inRound = true; G9K\.roundStart\(\); \}/, `${id}: say G9K.together(...) before roundStart()`);
    }
});

test('an own game that offers two players on one device is on the list, so the rule above covers it', () => {
    const offers = (g: (typeof ownGames)[number]) => /(hai|2) (người|bạn)/i.test(g.description) || /\b(2|two)[ -]players?\b/i.test(g.searchEn ?? '');
    assert.deepEqual(ownGames.filter(offers).map((g) => g.id).filter((id) => !OWN_TOGETHER_IDS.includes(id)), []);
});

test('play time needs no round: it counts through a two-player game', () => {
    const clock = new PlayClock();
    for (let i = 0; i <= 12; i++) clock.sample(i * PLAY_SAMPLE_MS, true);
    assert.equal(clock.totalMs, 12 * PLAY_SAMPLE_MS);
});
