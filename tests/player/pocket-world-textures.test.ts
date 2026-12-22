import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { terrainTexturesAllowed } from '../../src/features/pocket-world/three/textureRules';

// Vân bề mặt cho Pocket World: docs/nghiep-vu/69-pocket-world-van-be-mat.md (nối tiếp tài liệu 66).
const read = (f: string) => readFileSync(f, 'utf8');
const DIR = 'src/features/pocket-world/three/';
const TEX = DIR + 'SurfaceTextures.ts';
const SCENE = DIR + 'PocketWorldScene.ts';
const DOC = 'docs/nghiep-vu/69-pocket-world-van-be-mat.md';
// Dấu vân tay của lõi vân sau khi rút gọn: khoá localStorage "g9k-tex" (browser.ts) và khoá shader của địa hình.
const CORE_MARK = 'g9k-tex';
const SCENE_MARK = 'g9k-tp-';

test('Pocket World honours ?tex=off and drops textures when FPS is low', () => {
    const src = read(TEX);
    assert.match(src, /if \(!enabled\(\)\) return null;/, 'no textures when ?tex=off or localStorage g9k-tex = off');
    assert.match(src, /fpsGuard\(\)/, 'fpsGuard strips textures on a slow device');
    assert.match(src, /onStrip\(/, 'the terrain shader is undone with the other textures');
    assert.match(src, /pickSize\(512\)/, 'size follows the device: 256 on a phone');
    // Ground and water (the heavier shader) only on mid and strong devices; phones keep the cheap object textures.
    assert.match(src, /const ground = forced \|\| tier\(\) >= 1;/);
    assert.match(src, /if \(ground\) Promise\.all\(\[/);
    assert.match(src, /if \(ground\) load\('water'/);
    assert.match(read('src/lib/procedural-textures/browser.ts'), /export function onStrip/);
});

test('the texture core loads with the 3D scene, never in the first load of a page', () => {
    const scene = read(SCENE);
    assert.match(scene, /import\('\.\/SurfaceTextures'\)/, 'loaded with import()');
    assert.doesNotMatch(scene, /^import \{[^}]*\} from '\.\/SurfaceTextures'/m, 'no static import of the textures');
    assert.doesNotMatch(scene, /procedural-textures/, 'the scene itself does not pull the core in');
    for (const f of ['src/components/planet/planet-viewer-3d.tsx', 'src/app/[lang]/friends/[id]/planet/planet-workshop.tsx', 'src/components/planet/planet-menus.tsx']) {
        assert.doesNotMatch(read(f), /procedural-textures|SurfaceTextures/, f);
    }
});

test('the page bundle does not carry the texture core (after next build)', (t) => {
    const manifest = '.next/app-build-manifest.json';
    if (!existsSync(manifest)) return t.skip('no build: run npm run build');
    const pages = JSON.parse(read(manifest)).pages as Record<string, string[]>;
    const routes = Object.keys(pages).filter((r) => r.includes('/friends/[id]'));
    assert.ok(routes.length, 'the group pages are in the build');
    for (const r of routes) {
        for (const chunk of pages[r]) {
            if (!chunk.endsWith('.js')) continue;
            assert.ok(!read(join('.next', chunk)).includes(CORE_MARK), `${r}: ${chunk} carries the texture core`);
        }
    }
    // It is built, in a chunk of its own that only the 3D scene asks for.
    const chunks = readdirSync('.next/static/chunks').filter((f) => f.endsWith('.js'));
    const lazy = chunks.filter((f) => read(join('.next/static/chunks', f)).includes(CORE_MARK));
    assert.ok(lazy.length, 'the core is still built as a lazy chunk');
    assert.ok(lazy.some((f) => read(join('.next/static/chunks', f)).includes(SCENE_MARK)), 'together with the Pocket World textures');
});

test('real planets keep their real surface: no made-up texture on the Sun, the Moon or the planets', () => {
    for (const f of ['SpacePlanets.ts', 'RoomEnvironment.ts']) {
        assert.doesNotMatch(read(DIR + f), /procedural-textures|SurfaceTextures/, f);
    }
    const src = read(TEX).replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
    // Only the group planet's terrain, its water and the objects on it are passed in.
    assert.doesNotMatch(src, /spaceGroup|solarSun|moonGroup|SpacePlanet/);
    const call = read(SCENE).match(/attachSurfaceTextures\(([\s\S]*?)\n {10}\);/)?.[1] ?? '';
    assert.match(call, /objectGroups: \[this\.objectsGroup, this\.inhabitantsGroup, this\.snowPlowGroup\]/);
    assert.doesNotMatch(call, /space|sun|moon|Planet/i);
    // Themes dressed as another real planet keep flat colours; the group's own planet may be textured.
    for (const id of ['mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune'] as const) assert.equal(terrainTexturesAllowed(id), false, id);
    for (const id of ['earth', 'meadow', 'winter', 'tet'] as const) assert.equal(terrainTexturesAllowed(id), true, id);
    assert.match(read(SCENE), /setTerrainAllowed\(terrainTexturesAllowed\(theme\.id\)\)/);
    // The journey's real planet maps stay untouched too.
    for (const f of ['src/components/journey/solar/textures.ts', 'src/components/journey/solar/surface-image.ts']) {
        assert.doesNotMatch(read(f), /procedural-textures|SurfaceTextures/, f);
    }
    const doc = read(DOC);
    assert.match(doc, /Hành tinh nhóm/);
    assert.match(doc, /không bịa/);
});

test('objects get a material by name and keep their toy colours', async () => {
    const { lookFor } = await import('../../src/features/pocket-world/three/SurfaceTextures');
    const cases: [string, string | null][] = [
        ['woodMat', 'wood'],
        ['darkWoodMat', 'wood'],
        ['trunkMat', 'wood'],
        ['stoneMat', 'stone'],
        ['chimneyMat', 'stone'],
        ['chimneyRimMat', null],
        ['ironMat', 'metal'],
        ['brassMat', 'metal'],
        ['ropeMat', 'fabric'],
        ['canvasSailMat', 'fabric'],
        ['skinMat', null],
        ['winMat', null],
        ['woolMat', null],
        ['', null],
    ];
    for (const [name, want] of cases) assert.equal(lookFor(name), want, name);
    // Near-white palettes: the texture multiplies the material colour, it does not repaint it.
    const src = read(TEX);
    for (const m of src.matchAll(/colors: \[([^\]]+)\]/g)) {
        for (const hex of m[1].match(/#[0-9a-f]{6}/g) ?? []) {
            const n = parseInt(hex.slice(1), 16);
            const r = n >> 16, g = (n >> 8) & 255, b = n & 255;
            assert.ok(Math.max(r, g, b) - Math.min(r, g, b) < 32 && r + g + b > 400, `${hex} is light and near grey, not a new colour`);
        }
    }
});

test('no network, no image files, and the old unused textures are gone', () => {
    for (const f of [TEX, DIR + 'textureRules.ts', 'src/features/pocket-world/utils/textures.ts']) {
        const src = read(f);
        assert.doesNotMatch(src, /\bfetch\(|XMLHttpRequest|WebSocket|importScripts|https?:\/\//, f);
        assert.doesNotMatch(src, /\.(png|jpe?g|webp|gif|ktx2?|basis)\b/i, f);
    }
    const old = read('src/features/pocket-world/utils/textures.ts');
    assert.doesNotMatch(old, /createWalnutTextures|createLinenTextures|createChalkyWindowsillTextures/);
    assert.match(old, /export function createRoomEnvTexture/);
    assert.match(read(TEX), /from '\.\.\/\.\.\/\.\.\/lib\/procedural-textures'/, 'one shared core, not a second one');
});
