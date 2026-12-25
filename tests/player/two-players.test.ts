/**
 * Two players on one device (docs/nghiep-vu/98-hai-nguoi-cung-may.md): the shared part
 * (public/g/two-players.js), the three turn-based games that use it, and the places that promise
 * "two on one device" (/family and the finder), which may only name games that keep the promise.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ownGames } from '../../src/data/own-games';
import { playComboGames } from '../../src/data/playcombo-games';
import { buildFamilyRows } from '../../src/lib/shelves/family';
import { OWN_TOGETHER_IDS, OWNER_TOGETHER_IDS, TOGETHER_IDS } from '../../src/lib/shelves/lobby';
import { answerQuestion } from '../../src/lib/search/finder';
import { searchArcadeGames } from '../../src/lib/searchArcade';

const read = (f: string) => readFileSync(f, 'utf8');
const KIT = 'public/g/two-players.js';
const TURN_BASED: Record<string, string> = {
    'g9k-co-caro': 'gomoku',
    'g9k-o-an-quan': 'mandarin-square-capturing',
    'g9k-co-vua-3d': 'chess-3d',
};
/** Where each own game's two-player mode shows in its code. */
const PROOF: Record<string, [string, RegExp]> = {
    ...Object.fromEntries(Object.entries(TURN_BASED).map(([id, f]) => [id, [`public/g/${f}.js`, /duo = TwoPlayers\(\{/] as [string, RegExp]])),
    'g9k-tinh-nham': ['public/g/mental-math-duo.js', /T\('2 người cùng máy', '2 on one device'\)/],
    'g9k-fair-slice': ['public/g/fair-slice/game.js', /T\('Hai người, một máy', 'Two players, one device'\)/],
    'g9k-animal-guess': ['public/g/animal-guess/game.js', /T\('Hai người, một máy', 'Two players, one device'\)/],
    'g9k-time-train': ['public/g/time-train/text.js', /TWO: \['Hai người', 'Two players'\]/],
    'g9k-dau-phao-tuyet': ['public/g/snow-duel.js', /T\('2 người', '2 players'\)/],
    'g9k-immune-team': ['public/g/immune-team/game.js', /T\('2 người cùng đội'/],
    'g9k-organ-tank': ['public/g/organ-tank/game.js', /T\('2 người cùng đội'/],
    'g9k-cell-patrol': ['public/g/cell-patrol/game.js', /T\('2 người cùng đội'/],
    'g9k-music-hall': ['public/g/music-hall/text.js', /DUO: \['Hai bạn', 'Two players'\]/],
    'g9k-winter-bells': ['public/g/winter-bells/text.js', /TWO: \['Hai người', 'Two players'\]/],
    'g9k-earth-pin': ['public/g/earth-pin/game.js', /T\('Hai người', 'Two players'\)/],
    'g9k-chip-runner': ['public/g/chip-runner/game.js', /T\('2 người cùng đội'/],
    'g9k-orbit-launch': ['public/g/orbit-launch/text.js', /duel: \['Hai người, một máy', 'Two players, one device'\]/],
};

test('every own game promised for two has the mode in its code and says so in its description', () => {
    assert.deepEqual([...OWN_TOGETHER_IDS].sort(), Object.keys(PROOF).sort());
    for (const id of OWN_TOGETHER_IDS) {
        const [file, re] = PROOF[id];
        assert.match(read(file), re, id);
        assert.match(ownGames.find((g) => g.id === id)!.description, /(hai|2) (người|bạn)/i, id);
    }
});

/** Kept for two by the owner (23/12/2026), though their makers only speak of an AI opponent. */
const OWNER_KEEPS = OWNER_TOGETHER_IDS;

test('a publisher’s game is on the list when its maker speaks of a second person, or the owner keeps it', () => {
    for (const id of OWNER_KEEPS) assert.ok(TOGETHER_IDS.includes(id), id);
    for (const id of TOGETHER_IDS.filter((x) => !OWNER_KEEPS.includes(x))) {
        const g = playComboGames.find((x) => x.id === id);
        assert.ok(g, id);
        assert.match(`${g.title} ${g.description}`, /friend|two[- ]player|two players/i, id);
    }
});

test('/family: the play-together row holds every own game for two, and only games for two', () => {
    const row = buildFamilyRows().find((r) => r.id === 'together')!;
    const ids = row.games.map((g) => g.id);
    for (const id of OWN_TOGETHER_IDS) assert.ok(ids.includes(id), id);
    assert.deepEqual(OWNER_KEEPS, ['checkers-legend', 'chess-master-3d']);
    for (const id of OWNER_KEEPS) assert.ok(ids.slice(0, 10).includes(id), `${id}: a small laptop shows ten cards`);
    for (const id of ids) assert.ok([...OWN_TOGETHER_IDS, ...TOGETHER_IDS].includes(id), id);
});

test('the finder’s "two on one device" keeps every own game for two and shows some at once', () => {
    const picks = answerQuestion('Game 2 người chơi chung một máy').picks.map((p) => p.game.id);
    assert.ok(picks.filter((id) => OWN_TOGETHER_IDS.includes(id)).length >= 3, picks.join());
    assert.ok(picks.some((id) => TOGETHER_IDS.includes(id)), picks.join());
    const found = searchArcadeGames('hai người').map((g) => g.id);
    for (const id of OWN_TOGETHER_IDS) assert.ok(found.includes(id), id);
    assert.ok(!picks.includes('g9k-co-vua-thang-dau'));
});

test('the three games load the shared part before their own script', () => {
    for (const f of Object.values(TURN_BASED)) {
        const scripts = [...read(`public/g/${f}.html`).matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]);
        assert.ok(scripts.indexOf('two-players.js') > scripts.indexOf('shell.js'), f);
        assert.ok(scripts.indexOf('two-players.js') < scripts.indexOf(`${f}.js`), f);
    }
});

test('a two-player game reports nothing: no record, no leaderboard, no XP', () => {
    for (const f of Object.values(TURN_BASED)) {
        const js = read(`public/g/${f}.js`);
        assert.match(js, /round\.end\(undefined, (end|res)\)/, f);
        assert.doesNotMatch(js, /G9K\.round(Start|End)/, `${f}: Round() reports the round, once`);
    }
    // Owner, 23/12/2026: no XP either. The round is not reported at all (shell.js, silent).
    assert.equal(read(KIT).match(/silent: true, /g)?.length, 2, 'finished and stopped games');
    assert.match(read('public/g/shell.js'), /if \(!o\.silent\)/);
    // The page counts play time by itself, so the limit for under-18s holds in both modes.
    assert.doesNotMatch(read(KIT), /G9K\.|postMessage/);
    assert.match(read('public/g/gomoku.js'), /!moves \|\| duo\.on\) return null/, 'the moment card means "you against the computer"');
});

test('the shared part: computer first, no clock, no real names, no network, nothing stored', () => {
    const js = read(KIT);
    assert.match(js, /var picked = false/, 'playing the computer stays the default');
    assert.match(js, /T\('Người 1', 'Player 1'\), T\('Người 2', 'Player 2'\)/);
    assert.doesNotMatch(js, /Clock\(|setInterval|localStorage|sessionStorage|\bfetch\s*\(|XMLHttpRequest|WebSocket|https?:|nickname|email/i);
    assert.doesNotMatch(js, /cược|đặt điểm|\bbet\b/i);
    // Taps of 44px or more, words of 14px or more.
    for (const m of js.matchAll(/min-height:(\d+)px/g)) assert.ok(+m[1] >= 44, m[0]);
    for (const m of js.matchAll(/font-size:(\d+)px/g)) assert.ok(+m[1] >= 14, m[0]);
    for (const [, en] of js.matchAll(/T\('[^']*', '([^']*)'\)/g)) assert.doesNotMatch(en, /[ăđơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i);
});
