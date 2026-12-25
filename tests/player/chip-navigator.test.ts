/**
 * Chip hoa tiêu (docs/nghiep-vu/49-chip-hoa-tieu.md): one next step on the
 * result card. Order of the rules, 0-point rounds, removed games, age, the
 * light/big card, and Chip reads aloud without ever listening.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import {
    chooseNextStep,
    earlyStep,
    isGoneGame,
    knownAge,
    laterStep,
    maxAgeFor,
    recordGap,
    LIMIT_NOTE_MS,
    REST_AFTER_MS,
    UNKNOWN_AGE_MAX,
    type NextStepGame,
    type TimeFacts,
} from '../../src/lib/chip/next-step';
import { isBigResult } from '../../src/components/play/play-extras';
import { RETIRED_OWN_GAMES } from '../../src/data/own-games';
import { LORE_REMOVED_IDS, REMOVED_GAME_IDS } from '../../src/data/playcombo';
import { translations } from '../../src/constants/translations';
import { localeCodes } from '../../src/constants/locales';

const calm: TimeFacts = { hit: false, leftMs: null, continuousMs: 5 * 60_000, breakDue: false };
const near = { score: 900, best: 1000, previousBest: 1000, personalBest: false };
const far = { score: 100, best: 1000, previousBest: 1000, personalBest: false };
const daily = { game: { id: 'g9k-tinh-nham', title: 'Tính nhẩm', age: 0 }, played: false, minutes: 3 };
const games: NextStepGame[] = [
    { id: 'a-game', title: 'A', age: 0 },
    { id: 'b-game', title: 'B', age: 12 },
];
const base = { gameSlug: 'g9k-2048', candidates: games, maxAge: 12, isGone: () => false };

test('order: time first, then a near record, then today, then one game', () => {
    const all = { ...base, round: near, daily, time: { ...calm, continuousMs: REST_AFTER_MS } };
    assert.equal(chooseNextStep(all)?.kind, 'rest');
    assert.equal(chooseNextStep({ ...all, time: { ...calm, hit: true } })?.kind, 'limitHit');
    assert.equal(chooseNextStep({ ...all, time: { ...calm, leftMs: LIMIT_NOTE_MS } })?.kind, 'limit');
    assert.equal(chooseNextStep({ ...all, time: { ...calm, breakDue: true } })?.kind, 'rest');
    assert.deepEqual(chooseNextStep({ ...all, time: calm }), { kind: 'record', gap: 100, lowerIsBetter: false });
    assert.deepEqual(chooseNextStep({ ...all, time: calm, round: far }), { kind: 'daily', game: daily.game, minutes: 3 });
    assert.deepEqual(chooseNextStep({ ...all, time: calm, round: far, daily: { ...daily, played: true } }), { kind: 'suggest', game: games[0] });
    assert.deepEqual(chooseNextStep({ ...all, time: calm, round: far, daily: null }), { kind: 'suggest', game: games[0] });
    assert.equal(chooseNextStep({ ...all, time: calm, round: far, daily: null, candidates: [] }), null);
});

test('limit note only under 18 and only near the end; no limit at all otherwise', () => {
    assert.equal(earlyStep({ round: far, time: { ...calm, leftMs: LIMIT_NOTE_MS + 1 } }), null);
    assert.equal(earlyStep({ round: far, time: { ...calm, leftMs: null } }), null);
    assert.equal(earlyStep({ round: far, time: { ...calm, continuousMs: REST_AFTER_MS - 1 } }), null);
});

test('near record: within 20%, never after 0 points, never for a new record', () => {
    assert.equal(recordGap({ score: 800, best: 1000, previousBest: 1000, personalBest: false }, false), 200);
    assert.equal(recordGap({ score: 799, best: 1000, previousBest: 1000, personalBest: false }, false), null);
    assert.equal(recordGap({ score: 0, best: 10, previousBest: 10, personalBest: false }, false), null);
    assert.equal(recordGap({ score: 0, best: 0, previousBest: 0, personalBest: false }, false), null);
    assert.equal(recordGap({ score: null, best: 10, previousBest: 10, personalBest: false }, false), null);
    assert.equal(recordGap({ score: 1200, best: 1200, previousBest: 1000, personalBest: true }, false), null);
    assert.equal(recordGap({ score: 1000, best: 1000, previousBest: 1000, personalBest: false }, false), null);
    // Timed games: fewer seconds is better.
    assert.equal(recordGap({ score: 110, best: 100, previousBest: 100, personalBest: false }, true), 10);
    assert.equal(recordGap({ score: 130, best: 100, previousBest: 100, personalBest: false }, true), null);
    // A 0-point round falls through to today's challenge, not "N points to the record".
    const zero = { score: 0, best: 50, previousBest: 50, personalBest: false };
    assert.equal(chooseNextStep({ ...base, round: zero, daily, time: calm })?.kind, 'daily');
});

test('removed, retired and lore-removed games are never offered', () => {
    for (const id of [...REMOVED_GAME_IDS, ...LORE_REMOVED_IDS, ...RETIRED_OWN_GAMES]) assert.ok(isGoneGame(id), id);
    assert.ok(!isGoneGame('g9k-2048'));
    const retired = [...RETIRED_OWN_GAMES][0];
    const removed = [...REMOVED_GAME_IDS][0];
    const step = laterStep({
        gameSlug: 'g9k-2048',
        daily: { ...daily, game: { id: retired, title: 'x', age: 0 } },
        candidates: [{ id: removed, title: 'gone', age: 0 }, ...games],
        maxAge: 18,
        isGone: isGoneGame,
    });
    assert.deepEqual(step, { kind: 'suggest', game: games[0] });
    // Never the game just played, either.
    assert.deepEqual(laterStep({ ...base, daily: { ...daily, game: { id: 'g9k-2048', title: '2048', age: 0 } } }), { kind: 'suggest', game: games[0] });
});

test('age: only games for the player age; unknown age gets the general shelf (12)', () => {
    const older: NextStepGame[] = [{ id: 'old', title: 'Old', age: 16 }, { id: 'kid', title: 'Kid', age: 0 }];
    assert.equal(laterStep({ ...base, daily: null, candidates: older, maxAge: maxAgeFor(10) })?.kind === 'suggest' && 'kid', 'kid');
    const pick = (maxAge: number) => {
        const s = laterStep({ ...base, daily: null, candidates: older, maxAge });
        return s?.kind === 'suggest' ? s.game.id : null;
    };
    assert.equal(pick(maxAgeFor(10)), 'kid');
    assert.equal(pick(maxAgeFor(null)), 'kid');
    assert.equal(pick(maxAgeFor(20)), 'old');
    assert.equal(maxAgeFor(null), UNKNOWN_AGE_MAX);
    // A game without a known age counts as 18+.
    assert.equal(laterStep({ ...base, daily: null, candidates: [{ id: 'x', title: 'X' }], maxAge: 12 }), null);
    // Account age first; the guest answer (Hỏi tuổi khách) only when the account has none.
    assert.equal(knownAge(15, 30), 15);
    assert.equal(knownAge(null, 9), 9);
    assert.equal(knownAge(undefined), null);
});

test('the big card only for a new record; every other round gets the light card', () => {
    assert.equal(isBigResult({ score: 500, previousBest: 420, personalBest: true }), true);
    assert.equal(isBigResult({ score: 420, previousBest: null, personalBest: true }), false);
    assert.equal(isBigResult({ score: 300, previousBest: 420, personalBest: false }), false);
    assert.equal(isBigResult({ score: null, previousBest: 420, personalBest: false }), false);
    assert.equal(isBigResult({ score: 0, previousBest: 0, personalBest: true }), false);
});

test('every Chip line exists in 12 languages, writes "Chip" and never pushes', () => {
    const vi = readFileSync('src/components/play/chip-navigator.tsx', 'utf8');
    const keys = [...vi.matchAll(/t\('(navi\.[a-zA-Z]+)'/g)].map((m) => m[1]);
    assert.ok(keys.length >= 12);
    assert.equal(localeCodes.length, 12);
    for (const code of localeCodes) {
        const cat = translations[code] as Record<string, string>;
        for (const k of keys) assert.ok(cat[k], `${k} [${code}]`);
    }
    const batch = JSON.parse(readFileSync('tools/i18n/batches/chip-hoa-tieu.json', 'utf8')) as Record<string, string[]>;
    for (const [key, values] of Object.entries(batch)) {
        assert.equal(values.length, 12, key);
        for (const v of values) {
            assert.doesNotMatch(v, /Chíp|đừng bỏ lỡ|chỉ còn|nhanh lên|don't miss|only \d|hurry/i, `${key}: ${v}`);
            if (/chip/i.test(v)) assert.match(v, /\bChip\b/, `${key}: ${v}`);
        }
    }
});

test('no auto-start, no countdown, no extra button beside "Chơi lại"', () => {
    const nav = readFileSync('src/components/play/chip-navigator.tsx', 'utf8');
    const card = readFileSync('src/components/play/result-card.tsx', 'utf8');
    for (const src of [nav]) {
        assert.doesNotMatch(src, /router\.push|location\.(href|assign|replace)|setInterval/);
    }
    // One Link per step kind, never two in one render path; the voice switch is beside the line, not the button.
    assert.equal((nav.match(/data-testid="chip-navigator-go"/g) ?? []).length, 3);
    assert.match(card, /result-play-again/);
    // Loaded with the card, not with the game.
    assert.match(card, /dynamic\(\(\) => import\('@\/src\/components\/play\/chip-navigator'\)/);
    assert.doesNotMatch(readFileSync('src/app/[lang]/play/[id]/play-game-frame.tsx', 'utf8'), /from '@\/src\/components\/play\/chip-navigator'/);
});

/** Every source file a player's browser could run. */
function sourceFiles(dir: string, out: string[] = []): string[] {
    for (const name of readdirSync(dir)) {
        const full = path.join(dir, name);
        if (statSync(full).isDirectory()) {
            if (name === 'vendor' || name === 'node_modules') continue;
            sourceFiles(full, out);
        } else if (/\.(tsx?|m?js)$/.test(name)) out.push(full);
    }
    return out;
}

test('Chip only speaks: no microphone, no speech recognition (A7)', () => {
    const listen = /SpeechRecognition|webkitSpeechRecognition|getUserMedia|mediaDevices|AudioWorklet|MediaRecorder/;
    for (const file of ['src/components/play/chip-navigator.tsx', 'src/components/chip-talk/use-voice.ts', 'src/components/play/result-card.tsx', 'src/lib/chip/next-step.ts']) {
        assert.doesNotMatch(readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, ''), listen, file);
    }
    // No speech recognition anywhere in the site or our own games, and no microphone request.
    for (const file of [...sourceFiles('src'), ...sourceFiles('public/g')]) {
        const code = readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
        assert.doesNotMatch(code, /SpeechRecognition/, file);
        assert.doesNotMatch(code, /getUserMedia\(\s*\{[^}]*audio\s*:\s*(true|\{)/, file);
    }
    // The voice uses speechSynthesis only, and keeps its own switch, off by default.
    const voice = readFileSync('src/components/chip-talk/use-voice.ts', 'utf8');
    assert.match(voice, /speechSynthesis/);
    assert.match(voice, /useState\(false\)/);
    assert.match(readFileSync('src/components/play/chip-navigator.tsx', 'utf8'), /useChipVoice\(locale, NAVI_VOICE_KEY\)/);
});

test('the browser blocks the microphone on every page', () => {
    const mw = readFileSync('src/middleware.ts', 'utf8');
    assert.match(mw, /microphone=\(\)/);
});
