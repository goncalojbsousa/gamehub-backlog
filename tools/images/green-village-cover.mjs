// Ảnh bìa Chip Xây Làng Xanh, vẽ bằng chính hình của game (public/g/green-village/art.js) và Chip trong bộ khung (chip-kit.js). Không chữ.
//   node tools/images/green-village-cover.mjs
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import sharp from 'sharp';

const browser = await chromium.launch(), tab = await browser.newPage({ viewport: { width: 1200, height: 900 } }), errors = [];
tab.on('pageerror', (e) => errors.push(e.message));
const kit = readFileSync('public/g/chip-kit.js', 'utf8'), cheer = JSON.parse(/"cheer": (".*?[^\\]")(?:,|\s*\n)/.exec(kit)[1]);
await tab.setContent(`<body style="margin:0;position:relative;background:#97cf80"><canvas id="c" width="1200" height="900"></canvas><div style="position:absolute;left:365px;top:400px;width:470px;filter:drop-shadow(0 0 0 #fff) drop-shadow(0 16px 10px rgba(20,60,30,.45))">${cheer}</div>`);
for (const f of ['core.js', 'art.js']) await tab.addScriptTag({ content: readFileSync(`public/g/green-village/${f}`, 'utf8') });
await tab.evaluate(() => {
    const g = document.getElementById('c').getContext('2d'), A = VillageArt, C = VillageCore, T = 225, at = (k) => ({ x: (k % C.COLS - 0.5) * T + 38, y: (Math.floor(k / C.COLS) - 1) * T + 60 });
    const land = Array(C.SIZE).fill('.'), cells = {}; for (let x = 0; x < C.COLS; x++) land[2 * C.COLS + x] = '~'; for (let y = 2; y < C.ROWS; y++) cells[y * C.COLS + 3] = { is: 'road' };
    g.drawImage(A.ground({ W: 1200, H: 900, dpr: 1, T, wide: false, seed: 3, x0: -400, x1: 1700, y0: -400, y1: 1500, at }, { land, gate: 8 * C.COLS + 3 }, cells, C), 0, 0);
    [['tree', 170, 182, 0, 0, 200], ['house', 370, 184, 0, 1, 225], ['house', 850, 184, 1, 1, 225], ['tree', 1050, 184, 1, 0, 200], ['shop', 165, 640, 0, 0, 290], ['house', 1030, 640, 3, 2, 290], ['tree', 330, 720, 2, 0, 220], ['bus', 880, 745, 0, 0, 200], ['tree', 120, 885, 1, 0, 270], ['tree', 1090, 890, 0, 0, 270]].forEach(([is, x, y, v, lv, s]) => A.draw(g, is, x, y, s, v, lv, 1));
    A.car(g, 655, 330, 330, Math.PI / 2, '#e8604c'); A.car(g, 540, 300, 330, -Math.PI / 2, '#2f7de0', true);
});
await tab.waitForTimeout(300);
const shot = await tab.screenshot(); await browser.close(); if (errors.length) throw new Error(errors.join('\n'));
const base = 'public/g/covers/green-village';
await sharp(shot).resize(600, 450).png({ palette: true, colours: 256, quality: 100, dither: 0.6, effort: 10 }).toFile(`${base}.png`);
await sharp(shot).resize(600, 450).webp({ quality: 84 }).toFile(`${base}.webp`);
await sharp(shot).resize(320, 240).webp({ quality: 78 }).toFile(`${base}-320.webp`);
console.log('cover done');
