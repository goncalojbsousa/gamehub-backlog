import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import vm from 'node:vm';
import {
    MATERIALS,
    createJob,
    fbm,
    generateSync,
    gradientNoise,
    valueNoise,
    worley,
    type MaterialName,
    type TexData,
} from '../../src/lib/procedural-textures/core';
import { pickSize } from '../../src/lib/procedural-textures/browser';
import { build } from '../../tools/textures/build-procedural-textures.mjs';

// Vân bề mặt viết bằng code: docs/nghiep-vu/66-van-be-mat-bang-code.md
const read = (f: string) => readFileSync(f, 'utf8');
const CORE = 'src/lib/procedural-textures/core.ts';
const BROWSER = 'src/lib/procedural-textures/browser.ts';
const PUBLIC = 'public/g/procedural-textures.js';
const SCENES = [
    'public/g/chess-3d-scene.js',
    'public/g/chess-ladder-3d.js',
    'public/g/chip-taxi-puzzle-3d.js',
    'public/g/snow-plow.js',
    'games/chip-courier/src/components/GameCanvas.tsx',
];
const DOC = 'docs/nghiep-vu/66-van-be-mat-bang-code.md';

const same = (a: TexData, b: TexData) =>
    Buffer.compare(Buffer.from(a.color), Buffer.from(b.color)) === 0 &&
    Buffer.compare(Buffer.from(a.normal), Buffer.from(b.normal)) === 0 &&
    Buffer.compare(Buffer.from(a.height.buffer), Buffer.from(b.height.buffer)) === 0;

test('the nine asked materials and more are there', () => {
    for (const m of ['wood', 'stone', 'leaf', 'water', 'grass', 'turf', 'snow', 'fabric', 'metal', 'scales', 'marble', 'asphalt']) {
        assert.ok(MATERIALS.includes(m as MaterialName), m);
    }
});

test('same name and seed give the same texture, byte for byte; another seed gives another', () => {
    for (const m of MATERIALS) {
        const a = generateSync(m, { size: 64, seed: 7 });
        const b = generateSync(m, { size: 64, seed: 7 });
        assert.ok(same(a, b), m);
        const c = generateSync(m, { size: 64, seed: 8 });
        assert.ok(!same(a, c), `${m}: seed should change the texture`);
    }
});

test('every material has real detail and a valid normal map', () => {
    for (const m of MATERIALS) {
        const d = generateSync(m, { size: 128, seed: 3 });
        assert.equal(d.color.length, 128 * 128 * 4);
        let sum = 0, sq = 0, minZ = 255, bumpy = 0;
        for (let i = 0; i < 128 * 128; i++) {
            const l = d.color[i * 4] + d.color[i * 4 + 1] + d.color[i * 4 + 2];
            sum += l;
            sq += l * l;
            assert.equal(d.color[i * 4 + 3], 255);
            minZ = Math.min(minZ, d.normal[i * 4 + 2]);
            if (Math.abs(d.normal[i * 4] - 128) > 3 || Math.abs(d.normal[i * 4 + 1] - 128) > 3) bumpy++;
        }
        const n = 128 * 128, sd = Math.sqrt(sq / n - (sum / n) ** 2);
        assert.ok(sd > 4, `${m}: colour too flat (sd ${sd.toFixed(1)})`);
        assert.ok(minZ >= 128, `${m}: normals must face out of the surface`);
        assert.ok(bumpy > n * 0.05, `${m}: normal map too flat`);
    }
});

test('noise wraps on whole periods, so textures tile without a seam', () => {
    for (const [x, y] of [[0.3, 0.7], [2.25, 1.5], [5.9, 3.1]]) {
        assert.ok(Math.abs(valueNoise(x, y, 4, 3, 5) - valueNoise(x + 4, y + 3, 4, 3, 5)) < 1e-12);
        assert.ok(Math.abs(gradientNoise(x, y, 4, 3, 5) - gradientNoise(x + 4, y - 3, 4, 3, 5)) < 1e-12);
        assert.ok(Math.abs(fbm(x, y, 4, 4, 5) - fbm(x + 4, y + 4, 4, 4, 5)) < 1e-12);
        const a = worley(x, y, 6, 6, 5, { f1: 0, f2: 0, id: 0 }), b = worley(x + 6, y, 6, 6, 5, { f1: 0, f2: 0, id: 0 });
        assert.ok(Math.abs(a.f1 - b.f1) < 1e-12 && a.id === b.id);
    }
    // The last column meets the first about as smoothly as any two neighbouring columns.
    for (const m of ['wood', 'stone', 'water', 'grass', 'snow'] as MaterialName[]) {
        const s = 128, d = generateSync(m, { size: s, seed: 2 });
        const col = (x: number, y: number) => d.height[y * s + x];
        let seam = 0, inner = 0;
        for (let y = 0; y < s; y++) {
            seam += Math.abs(col(s - 1, y) - col(0, y));
            for (let x = 1; x < s; x++) inner += Math.abs(col(x, y) - col(x - 1, y)) / (s - 1);
        }
        assert.ok(seam < inner * 2.5 + 0.5, `${m}: seam ${seam.toFixed(2)} vs mean column step ${inner.toFixed(2)}`);
    }
});

test('generation is sliced: a job stops at its deadline and resumes where it left', () => {
    let clock = 0;
    const job = createJob('stone', { size: 128, seed: 4 });
    let steps = 0;
    // Each check of the clock moves it 1 ms; a deadline 2 ms ahead stops the job after a few rows.
    while (!job.step(clock + 2, () => ++clock)) steps++;
    assert.ok(steps > 10, `expected many slices, got ${steps}`);
    assert.ok(same(job.result(), generateSync('stone', { size: 128, seed: 4 })), 'sliced result equals one-shot result');
});

test('size follows the device and the cap', () => {
    assert.equal(pickSize(256), 256);
    assert.ok([256, 512, 1024].includes(pickSize()));
    assert.equal(generateSync('fabric', { size: 100 }).size, 128, 'rounded up to a power of two');
    assert.equal(generateSync('fabric', { size: 5000 }).size, 1024, 'never above 1024');
});

test('public/g/procedural-textures.js is built from the same core and gives the same bytes', () => {
    assert.equal(read(PUBLIC), build(), 'run node tools/textures/build-procedural-textures.mjs');
    const ctx: { G9KTex?: { generateSync: typeof generateSync; MATERIALS: string[] } } = {};
    vm.createContext(ctx);
    vm.runInContext(read(PUBLIC), ctx);
    const G = ctx.G9KTex!;
    assert.deepEqual([...G.MATERIALS], [...MATERIALS]);
    for (const m of ['wood', 'marble', 'snow'] as MaterialName[]) {
        assert.ok(same(G.generateSync(m, { size: 32, seed: 9 }) as TexData, generateSync(m, { size: 32, seed: 9 })), m);
    }
    assert.ok(statSync(PUBLIC).size < 40_000, 'procedural-textures.js stays small');
});

test('no network, no image files, own licence', () => {
    for (const f of [CORE, BROWSER, PUBLIC, 'games/chip-courier/src/game/procedural-textures.ts']) {
        const src = read(f);
        assert.doesNotMatch(src, /\bfetch\(|XMLHttpRequest|WebSocket|importScripts|https?:\/\//, f);
        assert.doesNotMatch(src, /\.(png|jpe?g|webp|gif|ktx2?|basis)\b/i, f);
        assert.doesNotMatch(src, /\bGPL\b|General Public License/i, f);
    }
    assert.match(read(CORE), /Game9K tự viết toàn bộ, không chép mã nguồn nào/);
    assert.match(read(PUBLIC), /Game9K tự viết, không chép mã nguồn nào; không gọi mạng/);
    for (const f of SCENES) {
        const src = read(f);
        assert.match(src, /66-van-be-mat-bang-code|tài liệu 66/, f);
        assert.doesNotMatch(src.replace(/https?:\/\/(www\.)?(github\.com|threejs\.org)[^\s'"`]*/g, ''), /src\s*=\s*['"]https?:/, f);
    }
});

test('scenes load the textures after the first frame, can turn them off and drop them when slow', () => {
    for (const f of SCENES) {
        const src = read(f);
        assert.match(src, /enabled\(\)/, `${f}: honours ?tex=off`);
        assert.ok(/fpsGuard\(|degradeOnce\(\)[\s\S]*snowTexOn/.test(src), `${f}: drops textures when FPS is low`);
    }
    // First load stays the same: procedural-textures.js is never a <script> of the page itself.
    for (const page of ['chess-3d', 'chess-ladder', 'chip-taxi-puzzle', 'snow-plow']) {
        assert.doesNotMatch(read(`public/g/${page}.html`), /procedural-textures\.js/, page);
    }
    assert.match(read('public/g/chess-3d.js'), /tx\.src = 'procedural-textures\.js'/, 'loaded with three.js, only for the 3D board');
    // Chip Courier: the texture code is its own chunk, not part of game.js.
    assert.match(read('games/chip-courier/src/components/GameCanvas.tsx'), /import\('\.\.\/game\/procedural-textures'\)/);
    assert.doesNotMatch(read('public/g/chip-courier/game.js'), /1274126177/, 'texture code stays out of game.js');
    assert.match(read('public/g/chip-courier/procedural-textures.js'), /1274126177/);
});

test('planets are left alone and the doc records why', () => {
    const doc = read(DOC);
    assert.match(doc, /Hành tinh/);
    assert.match(doc, /không đổi/i);
    for (const f of ['src/components/journey/solar/textures.ts', 'src/components/journey/solar/surface-image.ts']) {
        assert.doesNotMatch(read(f), /procedural-textures/, f);
    }
});
