import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { isOwnGame, OWN_GAME_SCIENCE_LINKS, OWN_GAME_SKILLS, OWN_GAMES_LOWER_IS_BETTER, ownGames, playPath } from '../../src/data/own-games';
import { getPlayComboGame } from '../../src/data/playcombo-games';
import { OWN_GAME_PLAY } from '../../src/components/play/play-extras';

// Gấp chuỗi: game gấp chuỗi 2D (mô hình HP). docs/nghiep-vu/29-game-gap-chuoi.md
const read = (f: string) => readFileSync(f, 'utf8');
const ID = 'g9k-gap-chuoi';
const PAGE = 'public/g/chain-fold.html';
const CORE = 'public/g/chain-fold-core.js';
const UI = 'public/g/chain-fold.js';
const MIGRATION = 'prisma/migrations/20270107110000_own_game_gap_chuoi/migration.sql';
const DOC = 'docs/nghiep-vu/29-game-gap-chuoi.md';

type Pos = number[][];
type Level = { id: string; seq: string; target: number; bench?: boolean };
const Fold = createRequire(import.meta.url)('../../' + CORE) as {
    LEVELS: Level[];
    startPos(n: number): Pos;
    isValid(p: Pos): boolean;
    energy(seq: string, p: Pos): number;
    contacts(seq: string, p: Pos): number[][];
    pullMoves(p: Pos, i: number): Pos[];
    pivot(p: Pos, i: number, side: number, ccw: boolean): Pos | null;
    bruteForceMin(seq: string): number;
    findHint(seq: string, p: Pos): { pos: Pos; e: number } | null;
    scoreOf(level: Level, e: number): number;
    decode(moves: string): Pos;
    encode(p: Pos): string;
};

/**
 * A fold reaching the published best energy of each benchmark chain, found by our
 * own replica-exchange search over pull moves (docs, "Kiểm năng lượng tối ưu").
 * It proves each target can be reached in this game with these very rules.
 */
const BENCH_FOLDS: Record<string, string> = {
    s20: 'RUULDLULLDRDRDLDRRU',
    s24: 'RDRURRRDRURULULDLLLULDL',
    s25: 'LURULURULLDLLLDRRDLDRRUU',
    s36: 'LLULDLULLLUURRDRURDRRULURULLDLULDLU',
    s48: 'RULURULURULURRRDLDDDRRDLLDRRRRULURULURULULDDDLU',
    s50: 'ULDDRDRRULUURDRRDLDRDDRRDLLDDLLDLUULURRDRUULULLDR',
};
/** Unger & Moult 1993; Shmygelska & Hoos 2005, table 1 (S1-1…S1-6). */
const PUBLISHED: Record<number, number> = { 20: -9, 24: -9, 25: -8, 36: -14, 48: -23, 50: -21 };

test('Gấp chuỗi is in the catalogue with page, cover, skill and controls', () => {
    const g = ownGames.find((x) => x.id === ID);
    assert.ok(g);
    assert.equal(g.title, 'Gấp chuỗi');
    assert.equal(g.url, '/g/chain-fold.html');
    assert.ok(isOwnGame(ID));
    assert.equal(getPlayComboGame(ID)?.url, g.url);
    assert.equal(playPath(ID), '/play/g9k-chain-fold'); // English address, stored id kept (doc 46)
    assert.deepEqual(OWN_GAME_SKILLS[ID], ['LOGIC']);
    assert.ok(OWN_GAME_PLAY[ID]?.controls.includes('touch'));
    assert.equal(OWN_GAMES_LOWER_IS_BETTER.has(ID), false);
    assert.ok(g.description.length > 40 && g.description.length < 300);
    for (const f of [PAGE, CORE, UI, `public${g.image}`]) assert.ok(existsSync(f), f);
    assert.ok(statSync(`public${g.image}`).size < 60_000, 'cover too heavy for a card');
    // The rule-of-thumb name of the famous game is not ours to use.
    assert.doesNotMatch(`${g.title} ${g.description} ${read(PAGE)} ${read(UI)} ${read(CORE)}`, /foldit/i);
});

test('one migration row: shelf, all ages, score SDK, higher is better', () => {
    const sql = read(MIGRATION);
    assert.match(sql, /\('g9k-gap-chuoi', 'SHELF', 'ALL', 'LOGIC', NULL, 'DESC', true\)/);
    assert.match(sql, /ON CONFLICT \("gameSlug"\) DO NOTHING/);
});

test('the page loads the SDK first, the game last, and three.js only on demand', () => {
    const page = read(PAGE);
    assert.match(page, /<html lang="vi">/);
    assert.match(page, /name="viewport" content="width=device-width, initial-scale=1/);
    const scripts = [...page.matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]);
    assert.deepEqual(scripts, ['g9k.js', 'shell.js', 'fx.js', 'clip.js', 'chain-fold-core.js', 'chain-fold.js']);
    assert.doesNotMatch(page, /three/i);
    const js = read(UI);
    assert.match(js, /s\.src = 'vendor\/three-r128\.min\.js'/);
    assert.ok(existsSync('public/g/vendor/three-r128.min.js'));
    // First load (page, its scripts and stylesheet) far under 1 MB.
    const first = [PAGE, 'public/g/shell.css', ...scripts.map((s) => `public/g/${s}`)].reduce((n, f) => n + statSync(f).size, 0);
    assert.ok(first < 1_000_000, `${first} bytes`);
    assert.ok(first < 134_000, `${first} bytes: keep the 2D game light (the round recorder, clip.js, is part of the load)`);
});

test('every round sends exactly one round_end, with a number when it counts', () => {
    const js = read(UI);
    assert.equal(js.match(/G9K\.roundStart\(\)/g)?.length, 1);
    // finish(): the scored end; loadLevel(): leaving a level midway ends without a score.
    assert.match(js, /G9K\.roundEnd\(score\)/);
    assert.match(js, /if \(playing\) \{ playing = false; G9K\.score\(undefined\); G9K\.roundEnd\(\); \}/);
    assert.match(js, /if \(!playing\) return;\s*playing = false;/);
    assert.match(js, /G9K\.ready\(\)/);
});

test('no network, no storage, no outside address in the game files', () => {
    for (const f of [PAGE, CORE, UI]) {
        const text = read(f);
        for (const banned of [/WebSocket/, /\bfetch\s*\(/, /XMLHttpRequest/, /sendBeacon/, /EventSource/, /localStorage/, /sessionStorage/, /import\s*\(/]) {
            assert.doesNotMatch(text, banned, `${f} has ${banned}`);
        }
        assert.doesNotMatch(text, /cdnjs|unpkg|jsdelivr|googleapis|gstatic/i, `${f} calls a CDN`);
        // Only the source credit names an address.
        assert.doesNotMatch(text.replaceAll('https://github.com/kraewon7422/protein-origami', ''), /(?:https?:|wss?:)\/\//i, `${f} has an absolute URL`);
    }
});

test('MIT code keeps its licence at the top and names its source', () => {
    for (const f of [CORE, UI]) {
        const head = read(f).slice(0, 2600);
        assert.ok(head.includes('Copyright (c) 2026 kraewon7422'), f);
        assert.match(head, /Permission is hereby granted, free of charge/, f);
        assert.match(head, /THE SOFTWARE IS PROVIDED "AS IS"/, f);
        assert.match(head, /github\.com\/kraewon7422\/protein-origami/, f);
    }
    const doc = read(DOC);
    assert.ok(doc.includes('kraewon7422/protein-origami'));
    assert.match(doc, /MIT/);
});

test('warm-up targets are the true optimum (every fold tried)', () => {
    const warm = Fold.LEVELS.filter((l) => !l.bench);
    assert.equal(warm[0].seq.length, 8);
    for (const l of warm) assert.equal(Fold.bruteForceMin(l.seq), l.target, l.id);
});

test('benchmark targets match the literature and a real fold reaches each', () => {
    const bench = Fold.LEVELS.filter((l) => l.bench);
    assert.deepEqual(bench.map((l) => l.seq.length), [20, 24, 25, 36, 48, 50]);
    for (const l of bench) {
        assert.equal(l.target, PUBLISHED[l.seq.length], l.id);
        assert.match(l.seq, /^[HP]+$/);
        const fold = Fold.decode(BENCH_FOLDS[l.id]);
        assert.equal(fold.length, l.seq.length, l.id);
        assert.ok(Fold.isValid(fold), `${l.id} fold crosses itself`);
        assert.equal(Fold.energy(l.seq, fold), l.target, l.id);
    }
    assert.ok(Fold.LEVELS.length >= 8 && Fold.LEVELS.length <= 12);
});

test('rules: contacts, no self-crossing, moves keep the chain whole', () => {
    assert.equal(Fold.energy('HPPH', [[0, 0], [1, 0], [1, 1], [0, 1]]), -1);
    assert.equal(Fold.energy('HH', [[0, 0], [1, 0]]), 0, 'chain neighbours never count');
    assert.equal(Fold.isValid([[0, 0], [1, 0], [1, 1], [0, 1], [0, 0]]), false);
    assert.equal(Fold.isValid([[0, 0], [2, 0]]), false);
    assert.equal(Fold.pivot([[1, 1], [1, 0], [0, 0], [0, 1]], 1, 1, true), null);
    let s = 7;
    const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (const l of Fold.LEVELS) {
        let p = Fold.startPos(l.seq.length);
        assert.ok(Fold.isValid(p) && Fold.energy(l.seq, p) === 0, `${l.id} start`);
        assert.equal(Fold.encode(Fold.decode(Fold.encode(p))), Fold.encode(p));
        for (let k = 0; k < 600; k++) {
            const m = Fold.pullMoves(p, Math.floor(r() * p.length));
            if (m.length) p = m[Math.floor(r() * m.length)];
            assert.ok(Fold.isValid(p), `${l.id} broke at move ${k}`);
        }
    }
    const h = Fold.findHint('HPPH', [[0, 0], [1, 0], [2, 0], [3, 0]]);
    assert.ok(h && Fold.isValid(h.pos));
});

test('score: higher is better, grows with harder chains, a bonus at the goal', () => {
    const [first] = Fold.LEVELS;
    const last = Fold.LEVELS[Fold.LEVELS.length - 1];
    assert.equal(Fold.scoreOf(first, 0), 0);
    assert.equal(Fold.scoreOf(first, -1), 100);
    assert.equal(Fold.scoreOf(first, first.target), 100 * -first.target + 300);
    assert.ok(Fold.scoreOf(last, last.target) > Fold.scoreOf(first, first.target));
    for (const l of Fold.LEVELS) assert.ok(Number.isInteger(Fold.scoreOf(l, l.target)));
});

test('real science is linked on the Game9K page, not inside the game, without overclaiming', () => {
    assert.deepEqual(OWN_GAME_SCIENCE_LINKS[ID].map((l) => l.name), ['Foldit', 'Eterna', 'Phylo']);
    for (const l of OWN_GAME_SCIENCE_LINKS[ID]) assert.match(l.url, /^https:\/\//);
    const frame = read('src/app/[lang]/play/[id]/play-game-frame.tsx');
    assert.match(frame, /OWN_GAME_SCIENCE_LINKS\[game\.id\]/);
    assert.match(frame, /rel="noopener noreferrer nofollow"/);
    for (const f of [UI, PAGE]) assert.doesNotMatch(read(f), /góp sức cho (khoa học|nghiên cứu)|help(s)? real (science|research)/i, f);
});

test('gate 2: touch targets of 44 px, level transition, celebration, side column on laptops', () => {
    const js = read(UI);
    const page = read(PAGE);
    // A tap on beads drawn under 44 px zooms that spot in first; pinch and the 🔍 button go back.
    assert.match(js, /var TOUCH = 44;/);
    assert.match(js, /e\.pointerType !== 'mouse' && tooSmall\(\)/);
    assert.match(js, /view\.touch && !pinch\) view\.zoom = Math\.max\(view\.zoom, Math\.min\(maxZoom\(\), TOUCH \* 1\.15 \/ fs\)\)/);
    assert.match(page, /id="bZoom"/);
    // Level change: the board slides in and the level name pops up; the optimum gets its own banner.
    assert.match(js, /cv\.classList\.add\('enter'\)/);
    assert.match(page, /#board\.enter \{ animation: enter/);
    assert.match(js, /banner\(lv\.bench \?/);
    // 880 px and wider: progress, best on this device, every level with its best known energy.
    assert.match(page, /<aside class="side" id="side"/);
    assert.match(page, /@media \(min-width: 880px\) \{\n  \.side \{ display: flex;/);
    assert.match(js, /T\('tốt nhất ', 'best '\) \+ fmtE\(l\.target\)/);
    // Readable text: nothing under 14 px except the bar on phones narrower than 360 px.
    const small = [...page.matchAll(/font-size: (\d+)px/g)].map((m) => Number(m[1])).filter((n) => n < 14);
    assert.deepEqual(small, [13]);
    // Warm-up chains get beads of 44 px or more with no zoom, even in the ~354 px frame of the play page on a phone.
    assert.match(js, /pad = narrow \? 6 : 30, m = narrow \? 0\.7 : 2/);
    for (const l of Fold.LEVELS.filter((x) => !x.bench)) {
        const p = Fold.startPos(l.seq.length);
        const w = Math.max(...p.map((q) => q[0])) - Math.min(...p.map((q) => q[0]));
        assert.ok((354 - 12) / (w + 0.7) >= 44, l.id);
    }
});

test('no gambling, chance rewards or crypto', () => {
    const text = `${read(PAGE)} ${read(UI)} ${read(CORE)}`;
    assert.doesNotMatch(text, /casino|cá cược|đặt cược|quay thưởng|\bbet\b|jackpot|nft|crypto|Math\.random/i);
});
