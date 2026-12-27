import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { isOwnGame, OWN_GAME_SKILLS, OWN_GAMES_LOWER_IS_BETTER, ownGames } from '../../src/data/own-games';
import { getPlayComboGame } from '../../src/data/playcombo-games';
import { OWN_GAME_PLAY } from '../../src/components/play/play-extras';

// Ngọc Lục Giác: luật, mười chặng, bản lưu, chữ, giấy phép. docs/nghiep-vu/146-ngoc-luc-giac.md
const read = (f: string) => readFileSync(f, 'utf8');
const ID = 'g9k-hex-gems', DIR = 'public/g/hex-gems/';
const CODES = ['vi', 'en', 'zh', 'es', 'hi', 'ar', 'fr', 'pt', 'ru', 'ja', 'ko', 'it'];
const C = createRequire(import.meta.url)('../../' + DIR + 'core.js');
type Game = ReturnType<typeof C.create>;
const words = Object.fromEntries(CODES.map((c) => { let t!: Record<string, string | string[]>; new Function('HexText', read(`${DIR}locales/${c}.js`))((x: typeof t) => { t = x; }); return [c, t]; }));

/** A beam search that plays a stage: it proves the authored stage can be won. */
function solve(index: number): Game | null {
    let beam: Game[] = [C.create(index)];
    for (let step = 0; step < 80 && beam.length; step++) {
        const next: { g: Game; h: number }[] = [], seen = new Set<string>();
        for (const b of beam) for (let slot = 0; slot < C.SLOTS; slot++) for (const c of b.board.cells) {
            if (!b.tray[slot] || !C.fits(b, b.tray[slot], c.q, c.r)) continue;
            const g = C.resume(C.pack(b));
            C.place(g, slot, c.q, c.r);
            if (g.over === 'win') return g;
            if (g.over) continue;
            const key = `${Object.keys(g.tiles).sort().join()}|${g.tray.map((p: unknown) => !!p)}|${g.cursor}|${g.lines}`;
            if (seen.has(key)) continue;
            seen.add(key);
            let h = g.lines * 1000 - Object.keys(g.tiles).length * 8;
            for (const line of g.board.groups) h += (line.filter((x: { id: string }) => g.tiles[x.id] !== undefined).length / line.length) ** 3 * 20;
            next.push({ g, h });
        }
        beam = next.sort((a, b) => b.h - a.h).slice(0, 60).map((x) => x.g);
    }
    return null;
}

test('the game is in the catalogue with its files, cover, skills and controls', () => {
    const g = ownGames.find((x) => x.id === ID)!;
    assert.ok(isOwnGame(ID));
    assert.equal(getPlayComboGame(ID)?.url, '/g/hex-gems/index.html');
    assert.equal(g.title, words.vi.title);
    for (const f of ['index.html', 'game.css', 'core.js', 'art.js', 'game.js', 'licenses.txt', ...CODES.map((c) => `locales/${c}.js`)]) assert.ok(existsSync(DIR + f), f);
    for (const f of ['.png', '.webp', '-320.webp']) assert.ok(existsSync(`public/g/covers/hex-gems${f}`), f);
    assert.deepEqual(OWN_GAME_SKILLS[ID], ['LOGIC']);
    assert.ok(OWN_GAME_PLAY[ID].controls.includes('touch'));
    assert.equal(OWN_GAMES_LOWER_IS_BETTER.has(ID), false);
    assert.match(read(DIR + 'licenses.txt'), /MIT License[\s\S]*Copyright/);
});

test('every language has every word', () => {
    for (const c of CODES) {
        assert.deepEqual(Object.keys(words[c]), Object.keys(words.vi), c);
        assert.equal(words[c].names.length, C.LEVELS.length, c);
    }
});

test('every stage starts open, without a full line, and can be won', () => {
    for (let i = 0; i < C.LEVELS.length; i++) {
        const g = C.create(i);
        assert.ok(C.hasMove(g), `stage ${i + 1}`);
        assert.equal(C.fullLines(g).length, 0, `stage ${i + 1}`);
        assert.ok(solve(i), `no win found for stage ${i + 1}`);
    }
});

test('a bad move changes nothing; the first move of the first stage clears a line', () => {
    const g = C.create(0), before = JSON.stringify(C.pack(g));
    assert.equal(C.place(g, 0, -3, 0), null);
    assert.equal(C.place(g, 0, 9, 0), null);
    assert.equal(JSON.stringify(C.pack(g)), before);
    const move = C.place(g, 0, 0, 0);
    assert.equal(move.lines.length, 1);
    assert.equal(g.lines, 1);
    assert.ok(g.score > 0);
});

test('a save is checked: a broken board is dropped, a locked stage is not opened', () => {
    const g = C.create(0);
    C.place(g, 0, 0, 0);
    assert.deepEqual(C.pack(C.resume(C.pack(g))), C.pack(g));
    for (const bad of [null, 7, {}, { i: 99 }, { ...C.pack(g), tiles: [['9:9', 0]] }, { ...C.pack(g), cursor: 4 }, { ...C.pack(g), score: -1 }]) assert.equal(C.resume(bad), null, JSON.stringify(bad));
    assert.deepEqual(C.clean({ done: 'x', best: -3, now: C.pack(C.create(5)) }), { done: 0, best: 0, now: null });
    assert.equal(C.clean({ done: 2, best: 10, now: C.pack(C.create(2)) }).now.i, 2);
    assert.equal(C.label({ done: 10, best: 5 }).done, true);
});

test('one round, one score; no network and no storage of its own', () => {
    const js = read(DIR + 'game.js');
    assert.equal(js.match(/G9K\.roundStart\(\)/g)?.length, 1);
    assert.equal(js.match(/G9K\.roundEnd\(g\.score\)/g)?.length, 1);
    assert.equal(js.match(/G9K\.ready\(\)/g)?.length, 1);
    for (const f of ['core.js', 'art.js', 'game.js']) for (const banned of [/WebSocket/, /\bfetch\s*\(/, /XMLHttpRequest/, /sendBeacon/, /(?:https?:|wss?:)\/\//i, /localStorage/]) assert.doesNotMatch(read(DIR + f), banned, `${f} ${banned}`);
});
