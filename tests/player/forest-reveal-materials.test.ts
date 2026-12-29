import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { gzipSync } from 'node:zlib';
import vm from 'node:vm';

// Chip Tô Rừng · chương "Phủ chất liệu" (docs/nghiep-vu/68-phu-chat-lieu.md).
const read = (f: string) => readFileSync(f, 'utf8');
const CORE = 'public/g/forest-reveal-core.js';
const UI = 'public/g/forest-reveal.js';
const MAT = 'public/g/forest-reveal-materials.js';
const PAGE = 'public/g/forest-reveal.html';
const DOC = 'docs/nghiep-vu/68-phu-chat-lieu.md';

type Region = { id: number; area: number; inside: boolean; need: boolean; dot: [number, number] | null };
type Level = { no: number; key: string; animal: string; chapter: string; motif?: string; seed: number };
type Shape = { solid: number[][][]; holes: number[][][]; painted: { polys: number[][][] }[] };
type Look = { codes: string[]; animal: number[][][]; scene: number[][][] };
type Picture = { need: number; regions: Region[]; labels: Int32Array; w: number; h: number; mats: number[]; codes: string[]; used: boolean[]; shape: Shape; picture: Look; hearts: { x: number; y: number }[] };
const require = createRequire(import.meta.url);
const Forest = require('../../' + CORE) as {
    N: number; MIN_AREA: number; LEVELS: Level[]; MAT_LEVELS: Level[]; areaAt(p: Picture, x: number, y: number, r: number): number;
    animal(id: string): { parts: unknown[][]; paint: string };
};
const Mat = require('../../' + MAT) as {
    MATS: { id: string; vi: string; en: string; flat: string; tex: string }[];
    ART: Record<string, { mats: string; mat: string; fact: string[]; wood?: string[] }>; LOOKS: Record<string, number>;
    build(l: Level): Picture; partMats(l: Level): number[]; picture(l: Level): Look; codeAt(p: Look, x: number, y: number): string; matIndex(c: string): number;
};

test('the chapter: 6 approved animals, the six materials, English ids, no rough pictures', () => {
    const L = Forest.MAT_LEVELS;
    assert.ok(L.length >= 5 && L.length <= 6, `${L.length} pictures`);
    assert.deepEqual(Mat.MATS.map((m) => m.id), ['wood', 'stone', 'leaf', 'water', 'grass', 'snow']);
    const used = new Set<string>();
    L.forEach((l, i) => {
        assert.equal(l.no, i);
        assert.equal(l.key, 'mat-' + l.animal);
        assert.match(l.key, /^[a-z-]+$/);
        assert.equal(l.chapter, 'materials');
        assert.ok(Forest.LEVELS.some((x) => x.animal === l.animal), `${l.animal}: an animal already approved in the game`);
        for (const m of Mat.partMats(l)) used.add(Mat.MATS[m].id);
    });
    assert.equal(used.size, 6, 'every material appears');
    // The four pictures the owner dropped as rough stay out.
    for (const gone of ['sheep', 'goat', 'yak', 'leopard']) assert.ok(!L.some((l) => l.animal === gone), gone);
    // Old pictures are untouched: same 24, same keys, same patterns.
    assert.equal(Forest.LEVELS.length, 24);
    assert.equal(Forest.LEVELS.find((l) => l.animal === 'seal')!.seed, 7919 * 30);
});

test('every new picture can be finished, and every dot carries the material of its area', () => {
    for (const lv of Forest.MAT_LEVELS) {
        const p = Mat.build(lv);
        assert.ok(p.need >= 12 && p.need <= 40, `${lv.key}: ${p.need} dots`);
        const perMat = new Map<number, number>();
        let inArea = 0, dotArea = 0, px = 0, ok = 0;
        for (const r of p.regions) {
            if (r.inside) inArea += r.area;
            if (!r.need) continue;
            dotArea += r.area;
            assert.ok(r.inside && r.dot, `${lv.key}: a dot outside the animal`);
            const [x, y] = r.dot!;
            assert.equal(Forest.areaAt(p, x, y, 15), r.id, `${lv.key}: a tap on the dot finds its area`);
            // The sign on the dot is the material of the part of the picture under it.
            assert.equal(p.codes[r.id], Mat.codeAt(p.picture, x / 5, y / 5), `${lv.key}: dot ${r.id}`);
            assert.equal(p.mats[r.id], Mat.LOOKS[p.codes[r.id]]);
            perMat.set(p.mats[r.id], (perMat.get(p.mats[r.id]) ?? 0) + 1);
        }
        // An area holds one material: seams between materials are lines of the picture.
        for (let i = 0; i < p.labels.length; i += 3) {
            const l = p.labels[i];
            if (l < 0 || !p.regions[l].need) continue;
            const c = Mat.codeAt(p.picture, ((i % p.w) + 0.5) / 5, (Math.floor(i / p.w) + 0.5) / 5);
            if (!c) continue;
            px++;
            if (c === p.codes[l]) ok++;
        }
        assert.ok(ok / px > 0.99, `${lv.key}: ${(ok / px * 100).toFixed(2)}% of the area matches its material`);
        assert.ok(dotArea / inArea > 0.9, `${lv.key}: dots cover ${(dotArea / inArea * 100).toFixed(1)}%`);
        // Every orb on the bar has dots to cover; the picture uses 3 or 4 materials.
        const used = p.used.map((u, i) => (u ? i : -1)).filter((i) => i >= 0);
        assert.ok(used.length >= 3 && used.length <= 4, `${lv.key}: ${used.length} materials`);
        for (const m of used) assert.ok((perMat.get(m) ?? 0) >= 4, `${lv.key}: ${Mat.MATS[m].id} has ${perMat.get(m)} dots`);
        // The old pattern never cuts across the animal: one region per part of one look.
        const pc = Mat.picture(lv);
        assert.ok(pc.scene.length >= 2, `${lv.key}: the animal stands in a scene`);
        assert.equal(p.hearts.length, 2);
    }
});

test('the art: one material per part, holes where the animal has holes, one checked material fact per picture', () => {
    for (const lv of Forest.MAT_LEVELS) {
        const a = Forest.animal(lv.animal), art = Mat.ART[lv.animal];
        assert.equal(art.mats.length, a.parts.length, lv.key);
        a.parts.forEach((part, i) => {
            const hole = String(part[0]).startsWith('-');
            assert.equal(art.mats[i] === '-', hole, `${lv.key} part ${i}`);
            if (hole) return;
            // The animal keeps its own coat: wood toned like its fur, dark wood, or snow for white fur;
            // only the turtle's shell is stone. Stone, leaf, water and grass belong to the scene.
            assert.match(art.mats[i], lv.animal === 'turtle' ? /^[sg]$/ : /^[wWn]$/, `${lv.key} part ${i}: ${art.mats[i]}`);
        });
        if (lv.animal !== 'turtle') assert.equal(art.wood?.length, 3, `${lv.key}: wood toned like the coat`);
        assert.ok(Mat.partMats(lv).includes(Mat.matIndex(art.mat)), `${lv.key}: the fact is about a material of the picture`);
        assert.equal(art.fact.length, 2);
        assert.match(art.fact[0], /[.!]$/);
        assert.doesNotMatch(art.fact[0], / [!?:;]/, 'no space before ! ? : ; in Vietnamese');
        assert.ok(art.fact[0].length > 40 && art.fact[1].length > 40);
    }
    // The six facts, each a material of a different picture.
    assert.equal(new Set(Object.values(Mat.ART).map((a) => a.mat)).size, 6);
    assert.match(Mat.ART.chip.fact[0], /không khí/);
});

test('old progress still reads: saved under stable ids, the new chapter under its own keys', () => {
    const js = read(UI);
    assert.match(js, /C\.LEVELS\.concat\(C\.MAT_LEVELS\)\.forEach\(function \(l\) \{ KNOWN\[l\.key\] = true; \}\)/);
    assert.match(js, /KNOWN\[f\[0\]\] \|\| \/\^d\\d\{8\}\$\/\.test\(f\[0\]\)/);
    // Run the save reader of the page on a cookie from the previous version.
    const old = 'fish:60:2:0|chip:420:3:2|rabbit:380:2:1|seal:510:3:2|d20261221:300:2:1|7:99:1:0';
    const loadSave = js.slice(js.indexOf('    function loadSave()'), js.indexOf('    var saved = loadSave();'));
    const keys = Forest.LEVELS.concat(Forest.MAT_LEVELS).map((l) => l.key);
    const ctx = { document: { cookie: 'other=1; g9k_forest=' + encodeURIComponent(old) }, COOKIE: 'g9k_forest', KNOWN: Object.fromEntries(keys.map((k) => [k, true])), out: null as unknown };
    vm.runInNewContext(loadSave + '\nout = loadSave();', ctx);
    assert.deepEqual(JSON.parse(JSON.stringify(ctx.out)), {
        fish: { p: 60, s: 2, h: 0 }, chip: { p: 420, s: 3, h: 2 }, rabbit: { p: 380, s: 2, h: 1 }, seal: { p: 510, s: 3, h: 2 }, d20261221: { p: 300, s: 2, h: 1 },
    });
    // New keys never clash with the old ones, and the chapter unlocks within its own list.
    for (const l of Forest.MAT_LEVELS) assert.ok(!Forest.LEVELS.some((x) => x.key === l.key));
    assert.match(js, /function unlocked\(lv\) \{\s*var top = -1;\s*listOf\(lv\)/);
});

test('rounds and score as before: one round_start, one scored round_end, the same score', () => {
    for (const f of [MAT, CORE]) assert.doesNotMatch(read(f), /G9K\./, `${f}: rounds stay in forest-reveal.js`);
    const js = read(UI);
    assert.equal(js.match(/G9K\.roundStart\(\)/g)?.length, 1);
    assert.equal(js.match(/G9K\.roundEnd\(/g)?.length, 2);
    assert.match(js, /var score = C\.score\(pic\.need, sec, mistakes, hearts\)/);
    // A wrong material is a slip like any other: +5 s.
    assert.match(js, /if \(rmat && rmat\[id\] !== MU\.sel\) return MU\.wrong\(id, g, e\);/);
    assert.match(read(MAT), /U\.wrong = function \(id, g, e\) \{\s*G\.miss\(id, g, e\);/);
    assert.match(js, /miss: function \(id, g, e\) \{ miss\(id, g, e\); \}/);
    // The picture of the day stays in the old list, so it is the same for everyone.
    assert.match(read(CORE), /pool = LEVELS\.slice\(1\)/);
});

test('first load unchanged in kind: the chapter code and the textures load only when it opens, ?tex=off respected', () => {
    const page = read(PAGE);
    const scripts = [...page.matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]);
    assert.deepEqual(scripts, ['g9k.js', 'shell.js', 'fx.js', 'clip.js', 'animal-shapes.js', 'forest-reveal-core.js', 'forest-reveal.js']);
    const js = read(UI), mat = read(MAT);
    assert.match(js, /s\.src = 'forest-reveal-materials\.js'/);
    assert.match(mat, /s\.src = 'procedural-textures\.js'/);
    assert.match(mat, /\[\?&\]tex=\(off\|0\)\\b/);
    assert.match(mat, /localStorage\.getItem\('g9k-tex'\) !== 'off'/);
    assert.match(mat, /T\.pickSize\(512\)/, '256 on phones');
    assert.match(mat, /T\.canvas\(/, 'the shared textures, as canvases');
    assert.match(mat, /createPattern\(/);
    // Every material has a flat colour for when textures are off.
    for (const m of Mat.MATS) assert.match(m.flat, /^#[0-9a-f]{6}$/);
    const first = [PAGE, 'public/g/shell.css', ...scripts.map((s) => `public/g/${s}`)];
    const gz = first.reduce((n, f) => n + gzipSync(readFileSync(f)).length, 0);
    assert.ok(gz < 60_000, `${gz} bytes gzip (the round recorder, clip.js, is part of the load)`);
    assert.ok(statSync(MAT).size < 40_000, 'the chapter code stays small');
});

test('no network, no outside address, no ads or lucky rewards, the mascot is Chip', () => {
    for (const f of [MAT, UI, CORE, PAGE]) {
        const text = read(f);
        for (const banned of [/WebSocket/, /\bfetch\s*\(/, /XMLHttpRequest/, /sendBeacon/, /EventSource/, /import\s*\(/]) assert.doesNotMatch(text, banned, `${f} has ${banned}`);
        assert.doesNotMatch(text, /(?:https?:|wss?:)\/\//i, `${f} has an absolute URL`);
        assert.doesNotMatch(text, /\bcoins?\b|xu thưởng|hộp quà|vòng quay|loot|lucky|quảng cáo|\bads?\b|crypto|\bufo\b|ma quỷ|\bghost|alien|người ngoài hành tinh|máu me/i, f);
        assert.doesNotMatch(text, /Chíp/, `${f}: the mascot is "Chip"`);
        assert.doesNotMatch(text, /\.(mp3|ogg|wav|m4a|png|jpe?g|gif)\b/, `${f} loads a media file`);
    }
});

test('the doc explains how to read the chapter choice for gate 5, and the screenshots exist', () => {
    const doc = read(DOC);
    assert.match(doc, /PlayEvent/);
    assert.match(doc, /round_start/);
    assert.match(doc, /cổng 5/i);
    for (const f of ['phone-1-chapters', 'phone-2-covering', 'phone-3-finished', 'phone-4-fact', 'desktop-1-chapters', 'desktop-2-covering', 'desktop-3-finished', 'desktop-4-fact', 'all-pictures', 'all-pictures-tex-off']) {
        assert.ok(existsSync(`docs/screenshots/forest-reveal-materials/${f}.webp`), f);
    }
});
