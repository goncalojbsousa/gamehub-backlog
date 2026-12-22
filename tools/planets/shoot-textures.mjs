#!/usr/bin/env node
/**
 * Ảnh trước/sau cho vân bề mặt của Pocket World (docs/nghiep-vu/69-pocket-world-van-be-mat.md).
 * Chụp cùng góc máy, cùng hạt giống Math.random, ở 390×844 và 1440×900. Không cần mạng.
 *
 *   node tools/planets/shoot-textures.mjs <thư-mục-ra> [tex=off]
 *
 * Cảnh: planet (toàn cảnh hành tinh nhóm), village (đồ vật nhỏ, rất gần), surface (mặt đất, gần vừa),
 * winter (địa hình tuyết), plow (xe ủi tuyết), space (Mặt Trời: phải giữ nguyên), moon (Mặt Trăng: giữ nguyên).
 * Ghi <cảnh>-<rộng>x<cao>.webp. Chromium vẽ WebGL bằng CPU (SwiftShader), khoảng 15 giây một ảnh.
 */

import { mkdtempSync, mkdirSync, writeFileSync, existsSync, createReadStream } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join, extname, resolve } from 'node:path';
import { build } from 'esbuild';
import sharp from 'sharp';
import { chromium } from 'playwright';

const root = resolve(new URL('../..', import.meta.url).pathname);
const out = resolve(process.argv[2] || join(root, 'docs/screenshots/pocket-world-textures/after'));
const extra = process.argv[3] ? `&${process.argv[3]}` : '';
const SIZES = (process.env.SIZES || '390x844,1440x900').split(',').map((x) => x.split('x').map(Number));
const SCENES = (process.env.SCENES || 'planet,village,surface,winter,plow,space,moon').split(',');

const dir = mkdtempSync(join(tmpdir(), 'pw-tex-'));
writeFileSync(
    join(dir, 'entry.ts'),
    `
// Cùng hạt giống cho mọi lần chụp: đồ vật đặt ngẫu nhiên vẫn ở đúng chỗ cũ.
let s = 20261222;
Math.random = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const { PocketWorldController } = await import(${JSON.stringify(join(root, 'src/features/pocket-world/three/PocketWorldScene'))});
const q = new URLSearchParams(location.search);
const scene = q.get('scene');
const world = new PocketWorldController(document.getElementById('c')!, () => {}, { localSpacePlanets: false });
(window as any).world = world;
world.setReadOnly(true);
world.setAutoRotate(false);
world.setShowCoordinateAxes(false);
world.setWorldTheme((scene === 'winter' ? 'winter' : 'earth') as never, false);
world.setTimeMode('day' as never);
const tall = innerHeight > innerWidth;
if (scene === 'planet' || scene === 'winter') world.zoomBy(tall ? 1 / 1.5 : 1 / 1.15);
if (scene === 'village') world.zoomBy(tall ? 2.2 : 3.2);
if (scene === 'surface') world.zoomBy(tall ? 1.3 : 1.7);
if (scene === 'plow') {
  world.syncMultiplayerRoom('me', [], []);
  world.upsertMultiplayerPlayer({ id: 'me', name: 'A', characterId: 'red_plow', dir: [-0.16, 0.3, 0.94], yaw: 0.6, speed: 0, plowActive: true, boostActive: false, snowCleared: 3, cargoMass: 40, cargoType: 'snow', bossKills: 0, emote: null, emoteUntil: 0, updatedAt: Date.now() } as never);
  world.dustPlanetWithSnow();
  world.focusMultiplayerPlayer('me');
  world.zoomBy(tall ? 2.4 : 3.0);
}
if (scene === 'space') world.focusCelestialBody('sun' as never);
if (scene === 'moon') world.focusCelestialBody('moon' as never);
`,
);
await build({ entryPoints: [join(dir, 'entry.ts')], bundle: true, format: 'esm', splitting: true, outdir: dir, logLevel: 'error' });
writeFileSync(join(dir, 'index.html'), '<!doctype html><meta charset="utf-8"><style>html,body,#c{margin:0;width:100%;height:100%;overflow:hidden;background:#000}</style><div id="c"></div><script type="module" src="/entry.js"></script>');

const server = createServer((req, res) => {
    const path = req.url.split('?')[0];
    const file = join(dir, path === '/' ? 'index.html' : path);
    if (!existsSync(file)) return res.writeHead(404).end();
    res.writeHead(200, { 'content-type': extname(file) === '.js' ? 'text/javascript' : 'text/html' });
    createReadStream(file).pipe(res);
}).listen(0);
const port = server.address().port;

mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
try {
    for (const scene of SCENES) {
        for (const [w, h] of SIZES) {
            const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
            const errors = [];
            page.on('pageerror', (e) => errors.push(e.message));
            if (process.env.DEBUG) page.on('console', (m) => console.log('  console:', m.text().slice(0, 400)));
            const requests = [];
            page.on('request', (r) => requests.push(r.url()));
            await page.goto(`http://localhost:${port}/?scene=${scene}${extra}`);
            await page.waitForTimeout(Number(process.env.WAIT || 12000));
            if (extra.includes('tex=on')) {
                // Máy chụp vẽ bằng CPU (1–3 FPS) nên vân tạo dần rất chậm: chờ tới khi địa hình, nước, đồ vật đã phủ xong.
                let last = -1;
                for (let i = 0; i < 90; i++) {
                    const s = await page.evaluate(() => {
                        const w = window.world;
                        let maps = 0;
                        for (const g of [w.objectsGroup, w.snowPlowGroup]) g.traverse((o) => { if (o.isMesh && o.material.map) maps++; });
                        const k = (m) => m.customProgramCacheKey();
                        return { ground: k(w.terrain.terrainMesh.material).includes('g9k-tp') || w.activeThemeId !== 'earth' && w.activeThemeId !== 'winter', water: k(w.terrain.waterMesh.material).includes('g9k-tp'), maps };
                    });
                    if (s.ground && s.water && s.maps > 0 && s.maps === last) break;
                    last = s.maps;
                    await page.waitForTimeout(2000);
                }
                await page.waitForTimeout(3000);
            }
            if (scene === 'plow') {
                // Tuyết tan dần: rắc lại ngay trước khi chụp để ảnh trước và sau cùng một lớp tuyết.
                await page.evaluate(() => window.world.dustPlanetWithSnow());
                await page.waitForTimeout(2500);
            }
            if (errors.length) throw new Error(`${scene}: ${errors.join(' | ')}`);
            const outside = requests.filter((u) => !u.startsWith(`http://localhost:${port}/`));
            if (outside.length) throw new Error(`${scene}: gọi mạng ngoài ${outside.join(', ')}`);
            if (process.env.DEBUG) {
                // Đo FPS: 60 khung liền, khung trung vị và khung chậm nhất (máy chụp vẽ bằng CPU, chỉ để so trước/sau).
                const m = await page.evaluate(() => new Promise((ok) => {
                    const gaps = [];
                    let last = performance.now();
                    const f = (t) => { gaps.push(t - last); last = t; if (gaps.length < 60) requestAnimationFrame(f); else { const s = gaps.slice(1).sort((a, b) => a - b); ok({ fps: +(1000 / (s.reduce((a, b) => a + b, 0) / s.length)).toFixed(2), median: Math.round(s[s.length >> 1]), worst: Math.round(s[s.length - 1]) }); } };
                    requestAnimationFrame(f);
                }));
                console.log('  ', scene, `${w}x${h}`, JSON.stringify(m));
            }
            const png = await page.screenshot();
            await page.close();
            await sharp(png).webp({ quality: 82 }).toFile(join(out, `${scene}-${w}x${h}.webp`));
            console.log(scene, `${w}x${h}`);
        }
    }
} finally {
    await browser.close();
    server.close();
}
