// Ảnh bìa Chip Bắc Cầu, vẽ bằng chính hình của game (public/g/bridge-builder/art.js).
//   node tools/images/bridge-builder-cover.mjs
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import sharp from 'sharp';

const DIR = 'public/g/bridge-builder/', js = (f) => `<script>${readFileSync(DIR + f, 'utf8')}</script>`;
const browser = await chromium.launch(), tab = await browser.newPage({ viewport: { width: 1200, height: 900 } }), errors = [];
tab.on('pageerror', (e) => errors.push(e.message));
await tab.setContent(`<body style="margin:0"><canvas id="c" width="1200" height="900"></canvas>${js('core.js')}${js('art.js')}`);
await tab.evaluate(async (face) => {
    const A = BridgeArt, c = document.getElementById('c').getContext('2d'), W = 1200, H = 900, s = 235;
    const level = { scene: 0, gap: 4, water: -1.05, anchors: [[0, 0], [4, 0]] }, v = { s, pad: 0.5, X: (x) => 130 + x * s, Y: (y) => 640 - y * s };
    const chip = new Image(); chip.src = face; await chip.decode();
    A.sky(c, W, H, 790, 0); A.cloud(c, 150, 170, 80, '#ffffff', 0.85); A.cloud(c, 560, 110, 56, '#ffffff', 0.7);
    A.water(c, W, H, v.Y(level.water), 790, 1, 0); A.banks(c, W, H, v, level);
    const bar = (m, x1, y1, x2, y2, load) => A.bar(c, m, v.X(x1), v.Y(y1), v.X(x2), v.Y(y2), s * 1.35, load, { marks: true });
    bar('wood', 1, 2, 2, 0, 0.75); bar('wood', 2, 0, 3, 2, 0.75);
    bar('wood', 0, 0, 1, 2, -0.95); bar('wood', 1, 2, 3, 2, -1); bar('wood', 3, 2, 4, 0, -0.95);
    bar('road', 0, 0, 2, 0, 0); bar('road', 2, 0, 4, 0, 0);
    [[1, 2], [3, 2], [2, 0]].forEach(([x, y]) => A.joint(c, v.X(x), v.Y(y), s * 1.35, false)); [[0, 0], [4, 0]].forEach(([x, y]) => A.joint(c, v.X(x), v.Y(y), s * 1.35, true));
    const k = 285, u = { s: k, X: (x) => 585 + x * k, Y: (y) => 630 - y * k }, w = (x) => ({ x, y: Bridge.WHEEL, spin: 0.4 });
    A.car(c, u, { state: 'stop', car: { kind: 'mini', links: [1.05], wheels: [w(0.5), w(-0.55)] } }, chip, 0);
    c.save(); A.channel(c, v, level, H); c.clip(); A.front(c, W, H, v.Y(level.water), 1, 0); c.restore();
}, 'data:image/svg+xml;base64,' + readFileSync(DIR + 'chip.svg').toString('base64'));
const shot = await tab.screenshot(); await browser.close(); if (errors.length) throw new Error(errors.join('\n'));
const base = 'public/g/covers/bridge-builder';
await sharp(shot).resize(600, 450).png({ palette: true, colours: 256, quality: 100, dither: 0.4, effort: 10 }).toFile(`${base}.png`);
await sharp(shot).resize(600, 450).webp({ quality: 78 }).toFile(`${base}.webp`);
await sharp(shot).resize(320, 240).webp({ quality: 78 }).toFile(`${base}-320.webp`);
console.log('cover done');
