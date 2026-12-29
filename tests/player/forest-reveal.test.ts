import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { gzipSync } from 'node:zlib';
import { isOwnGame, OWN_GAME_SKILLS, OWN_GAMES_LOWER_IS_BETTER, ownGames, playPath } from '../../src/data/own-games';
import { getPlayComboGame } from '../../src/data/playcombo-games';
import { OWN_GAME_PLAY } from '../../src/components/play/play-extras';

// Chip Tô Rừng: tô vùng có chấm để hiện hình con vật. docs/nghiep-vu/65-game-to-hien-hinh.md
const read = (f: string) => readFileSync(f, 'utf8');
const ID = 'g9k-forest-reveal';
const PAGE = 'public/g/forest-reveal.html';
const CORE = 'public/g/forest-reveal-core.js';
const UI = 'public/g/forest-reveal.js';
const SHAPES = 'public/g/animal-shapes.js';
const MIGRATION = 'prisma/migrations/20270122100000_own_games_reveal/migration.sql';
const DOC = 'docs/nghiep-vu/65-game-to-hien-hinh.md';
const GAME_FILES = [PAGE, CORE, UI, SHAPES];

type Region = { id: number; area: number; inside: boolean; need: boolean; depth: number; dot: [number, number] | null };
type Level = { no: number; animal: string; chapter: string; seed: number; date?: string };
type Picture = {
    need: number; regions: Region[]; labels: Int32Array; mask: Uint8Array; hearts: { x: number; y: number; r: number }[];
    shape: { solid: number[][][]; holes: number[][][] }; w: number; h: number;
};
const require = createRequire(import.meta.url);
const Forest = require('../../' + CORE) as {
    N: number; NH: number; UH: number; MIN_AREA: number; LEVELS: Level[]; CHAPTERS: { id: string; ink: string }[];
    build(l: Level): Picture; areaAt(p: Picture, x: number, y: number, reach: number): number;
    score(need: number, s: number, m: number, h: number): number; stars(need: number, s: number, m: number, h: number): number;
    par(need: number): number; daily(date: string): Level;
};
const Shapes = require('../../' + SHAPES) as { ANIMALS: { id: string; vi: string; en: string }[]; contains(s: unknown, x: number, y: number): boolean };

test('Chip Tô Rừng is in the catalogue with page, cover, skills, controls and 12 names', () => {
    const g = ownGames.find((x) => x.id === ID);
    assert.ok(g);
    assert.equal(g.title, 'Chip Tô Rừng');
    assert.equal(g.url, '/g/forest-reveal.html');
    assert.ok(isOwnGame(ID));
    assert.equal(getPlayComboGame(ID)?.url, g.url);
    assert.equal(playPath(ID), '/play/g9k-forest-reveal'); // English address (doc 46)
    assert.deepEqual(OWN_GAME_SKILLS[ID], ['CREATIVITY', 'REFLEX']);
    assert.deepEqual(OWN_GAME_PLAY[ID]?.controls, ['touch', 'mouse']);
    assert.equal(OWN_GAMES_LOWER_IS_BETTER.has(ID), false, 'a higher score is better');
    for (const f of [...GAME_FILES, DOC, 'public/g/covers/forest-reveal.png', 'public/g/covers/forest-reveal.webp', 'public/g/covers/forest-reveal-320.webp']) {
        assert.ok(existsSync(f), f);
    }
    assert.ok(statSync('public/g/covers/forest-reveal.png').size < 60_000, 'cover too heavy for a card');
    for (const code of ['vi', 'en', 'zh', 'es', 'hi', 'ar', 'fr', 'pt', 'ru', 'ja', 'ko', 'it']) {
        assert.match(read(`src/constants/i18n/${code}.ts`), /"owngame\.g9k-forest-reveal\.title":\s*\n?\s*"[^"]*Chip[^"]*"/, code);
    }
});

test('one migration for both reveal games: shelf, all ages, score SDK, higher is better', () => {
    const sql = read(MIGRATION);
    assert.match(sql, /\('g9k-forest-reveal', 'SHELF', 'ALL', 'CREATIVITY', 'REFLEX', 'DESC', true\)/);
    assert.match(sql, /\('g9k-grid-reveal', 'SHELF', 'ALL', 'LOGIC', NULL, 'DESC', true\)/);
    assert.match(sql, /ON CONFLICT \("gameSlug"\) DO NOTHING/);
    assert.equal(sql.match(/INSERT INTO/g)?.length, 1);
});

test('the page loads the SDK first and stays far under 1 MB', () => {
    const page = read(PAGE);
    assert.match(page, /<html lang="vi">/);
    assert.match(page, /name="viewport" content="width=device-width, initial-scale=1/);
    const scripts = [...page.matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]);
    assert.deepEqual(scripts, ['g9k.js', 'shell.js', 'fx.js', 'clip.js', 'animal-shapes.js', 'forest-reveal-core.js', 'forest-reveal.js']);
    const files = [PAGE, 'public/g/shell.css', ...scripts.map((s) => `public/g/${s}`)];
    const raw = files.reduce((n, f) => n + statSync(f).size, 0);
    const gz = files.reduce((n, f) => n + gzipSync(readFileSync(f)).length, 0);
    // 160 → 162 KB on 23/12/2026: `round` and `show` of G9K.load() in g9k.js, shared by every game (doc 100). What travels is the gzip line below.
    assert.ok(raw < 178_000, `${raw} bytes raw (the round recorder, clip.js, is part of the load)`);
    assert.ok(gz < 58_000, `${gz} bytes gzip`);
});

test('every picture reports one round: start on the first touch, one scored end, an unscored end when left', () => {
    const js = read(UI);
    assert.equal(js.match(/G9K\.roundStart\(\)/g)?.length, 1);
    assert.equal(js.match(/G9K\.roundEnd\(/g)?.length, 2);
    assert.match(js, /if \(playing \|\| phase !== 'color'\) return;\s*playing = true;\s*G9K\.roundStart\(\);/);
    assert.match(js, /if \(playing\) \{ playing = false; G9K\.roundEnd\(score\); \}/);
    assert.match(js, /if \(playing\) \{ playing = false; G9K\.roundEnd\(\); \} \/\/ left midway: no score/);
    assert.match(js, /G9K\.ready\(\)/);
    assert.match(js, /Chip\(function \(\) \{ return cover === mine; \}, 'result'/);
    // Pauses with the tab: no new frame while hidden, and the clock (shell.js) counts only visible time.
    assert.match(js, /if \(busy && !document\.hidden\) raf = requestAnimationFrame\(frameLoop\)/);
    assert.match(js, /Clock\(/);
});

test('no network, no outside address, no paid or lucky rewards, no borrowed names', () => {
    for (const f of GAME_FILES) {
        const text = read(f);
        for (const banned of [/WebSocket/, /\bfetch\s*\(/, /XMLHttpRequest/, /sendBeacon/, /EventSource/, /import\s*\(/]) {
            assert.doesNotMatch(text, banned, `${f} has ${banned}`);
        }
        assert.doesNotMatch(text, /(?:https?:|wss?:)\/\//i, `${f} has an absolute URL`);
        assert.doesNotMatch(text, /\bcoins?\b|xu thưởng|hộp quà|vòng quay|loot|lucky|quảng cáo|\bads?\b|crypto|\bufo\b|ma quỷ|\bghost/i, `${f} has a banned reward or topic`);
        // The book this genre came from is not named, nor are trademarked puzzle names.
        assert.doesNotMatch(text, /hidden\s*forest|liti|picross|fill-a-pix/i, `${f} names someone else's product`);
        assert.doesNotMatch(text, /Chíp/, `${f}: the mascot is "Chip"`);
        assert.doesNotMatch(text, /\.(mp3|ogg|wav|m4a|png|jpe?g|gif)\b/, `${f} loads a media file`);
    }
});

test('24 pictures: a practice page, then Chip first in the forest, five chapters', () => {
    const L = Forest.LEVELS;
    assert.equal(L.length, 24, `${L.length} pictures`);
    assert.equal(L[0].chapter, 'practice');
    assert.equal(L[1].animal, 'chip');
    assert.equal(L[1].chapter, 'forest');
    for (const ch of ['forest', 'meadow', 'river', 'mountain', 'sea']) {
        assert.ok(L.filter((l) => l.chapter === ch).length >= (ch === 'mountain' ? 2 : 5), ch);
    }
    // Not the book's animals (owl, raccoon or panda, frog, whale, kingfisher): our own list.
    for (const a of Shapes.ANIMALS) assert.doesNotMatch(a.id, /owl|raccoon|panda|frog|whale|kingfisher/);
    assert.equal(new Set(L.map((l) => l.animal)).size, L.length, 'each animal once');
});

test('every picture can be finished: dots only inside the animal, enough of them, and colouring them shows the animal', () => {
    for (const lv of Forest.LEVELS) {
        const p = Forest.build(lv);
        const min = lv.chapter === 'practice' ? 2 : 6;
        assert.ok(p.need >= min && p.need <= 45, `picture ${lv.no} (${lv.animal}): ${p.need} dots`);
        let inArea = 0, dotArea = 0;
        for (const r of p.regions) {
            if (r.inside) inArea += r.area;
            if (!r.need) continue;
            dotArea += r.area;
            assert.ok(r.inside, `picture ${lv.no}: a dot outside the animal`);
            assert.ok(r.area >= Forest.MIN_AREA && r.dot, `picture ${lv.no}: a dot area too small`);
            // The dot sits inside its own area, and a tap on the dot finds that area.
            const [x, y] = r.dot!;
            assert.equal(p.labels[Math.floor(y) * p.w + Math.floor(x)], r.id);
            assert.equal(Forest.areaAt(p, x, y, 15), r.id);
        }
        // Coloured dots cover at least 90% of the animal; the rest are slivers filled at the reveal.
        assert.ok(dotArea / inArea > 0.9, `picture ${lv.no}: dots cover ${(dotArea / inArea * 100).toFixed(1)}%`);
        // Two hearts, outside the animal, inside the page, apart.
        assert.equal(p.hearts.length, 2, `picture ${lv.no}: hearts`);
        for (const h of p.hearts) {
            assert.ok(!Shapes.contains(p.shape, h.x, h.y), `picture ${lv.no}: a heart on the animal`);
            assert.ok(h.x > 5 && h.x < 95 && h.y > 5 && h.y < Forest.UH - 5);
        }
        assert.ok(Math.hypot(p.hearts[0].x - p.hearts[1].x, p.hearts[0].y - p.hearts[1].y) >= 30);
    }
});

test('every animal has a checked fact in both languages, colours for every part, and white details', () => {
    const All = Shapes as unknown as { ANIMALS: { id: string; vi: string; en: string; fact: string[]; pal: string[]; bg: string; paint: string; parts: unknown[][] }[] };
    for (const a of All.ANIMALS) {
        assert.equal(a.fact.length, 2, a.id);
        assert.ok(a.fact[0].length > 30 && a.fact[1].length > 30, `${a.id}: a real sentence`);
        assert.match(a.fact[0], /[.!]$/);
        assert.doesNotMatch(a.fact[0] + a.vi, / [!?:;]/, `${a.id}: no space before ! ? : ; in Vietnamese`);
        assert.ok(a.pal.length >= 3 && a.pal.length <= 5, `${a.id}: 3-5 colours`);
        assert.match(a.bg, /^#[0-9a-f]{6}$/);
        assert.equal(a.paint.length, a.parts.length, `${a.id}: one colour per part`);
        a.parts.forEach((p, i) => {
            const hole = String(p[0]).startsWith('-');
            assert.equal(a.paint[i] === '-', hole, `${a.id} part ${i}`);
            if (!hole) assert.ok(+a.paint[i] < a.pal.length, `${a.id} part ${i}: colour out of the palette`);
        });
        assert.ok(a.parts.some((p) => String(p[0]).startsWith('-')), `${a.id}: an eye or another white detail`);
    }
    // The pattern is laid out with intent: no loose ripples, and every line the same width.
    for (const f of [CORE]) assert.doesNotMatch(read(f), /decoys|blob\(/);
});

test('the reveal: stained-glass animal, a fact card, then the hearts; texts without a space before ! or ?', () => {
    const js = read(UI);
    assert.match(js, /C\.drawAnimal\(sc, level, 0, \{ page: true, scale: s \}\)/);
    assert.match(js, /function factCard\(\)/);
    assert.doesNotMatch(js, /' !'|' \?'/);
    assert.doesNotMatch(read('public/g/grid-reveal.js'), /' !'|' \?'/);
    // A slip shows "+5 s" on the board next to the touch, not in the page corner.
    assert.match(js, /pops\.push\(\{ x: g\[0\] \/ N \* B, y: g\[1\] \/ N \* B, t: performance\.now\(\), text: T\('\+5 giây', '\+5 s'\) \}\)/);
});

test('saved progress is kept under the animal, so dropping a picture shifts nothing; unknown entries are skipped', () => {
    const js = read(UI);
    assert.match(js, /KNOWN\[f\[0\]\] \|\| \/\^d\\d\{8\}\$\/\.test\(f\[0\]\)/);
    assert.doesNotMatch(js, /saved\[l\.no\]|String\(level\.no\)/);
    // The pictures dropped after review stay out, and each picture keeps the pattern it was approved with.
    for (const gone of ['sheep', 'goat', 'yak', 'leopard']) assert.ok(!Forest.LEVELS.some((l) => l.animal === gone), gone);
    assert.equal(Forest.LEVELS.find((l) => l.animal === 'seal')!.seed, 7919 * 30);
    assert.ok(Forest.LEVELS.every((l, i) => l.no === i && (l as { key?: string }).key === l.animal));
});

test('the same picture for everyone: building twice gives the same areas, and the daily picture follows the date', () => {
    const a = Forest.build(Forest.LEVELS[5]), b = Forest.build(Forest.LEVELS[5]);
    assert.equal(a.regions.length, b.regions.length);
    assert.deepEqual(a.regions.map((r) => r.dot), b.regions.map((r) => r.dot));
    const d1 = Forest.daily('2026-12-21'), d2 = Forest.daily('2026-12-21'), d3 = Forest.daily('2026-12-22');
    assert.deepEqual(d1, d2);
    assert.notDeepEqual(d1, d3);
    assert.ok(Forest.build(d1).need >= 6);
});

test('score: a whole number, higher is better, faster and cleaner and both hearts score more', () => {
    assert.equal(Forest.score(20, 50, 0, 0), 200);
    assert.equal(Forest.score(20, 30, 0, 2), 200 + 80 + 100);
    assert.ok(Forest.score(20, 30, 0, 0) > Forest.score(20, 30, 1, 0), 'a mistake costs');
    assert.ok(Forest.score(30, 70, 0, 0) > Forest.score(10, 30, 0, 0), 'a bigger picture scores more at par');
    for (const s of [0, 7, 33, 120]) for (const m of [0, 1, 4]) assert.ok(Number.isInteger(Forest.score(17, s, m, m % 3)));
    assert.equal(Forest.stars(20, 50, 0, 2), 3);
    assert.equal(Forest.stars(20, 50, 1, 2), 2);
    assert.equal(Forest.stars(20, 20, 0, 1), 2);
});

test('the business document has the green-light section, sources, both G scores at least 70 and the score direction', () => {
    const doc = read(DOC);
    assert.match(doc, /## 1\. Vì sao làm game này/);
    const gs = [...doc.matchAll(/\| \*\*G\*\* \| \*\*(\d+)\*\*/g)].map((m) => Number(m[1]));
    assert.equal(gs.length, 2);
    for (const g of gs) assert.ok(g >= 70, `G ${g}`);
    assert.ok((doc.match(/\]\(https:\/\//g) ?? []).length >= 8, 'sources are linked');
    assert.match(doc, /CAO HƠN LÀ TỐT HƠN/);
});
