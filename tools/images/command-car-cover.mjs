// Ảnh bìa Chip Ra Lệnh, vẽ bằng chính hình của game (public/g/command-car/art.js).
//   node tools/images/command-car-cover.mjs
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import sharp from 'sharp';

const DIR = 'public/g/command-car/', browser = await chromium.launch(), tab = await browser.newPage({ viewport: { width: 1200, height: 900 } }), errors = [];
tab.on('pageerror', (e) => errors.push(e.message));
await tab.setContent(`<body style="margin:0"><canvas id="c" width="1200" height="900"></canvas><div id="b"></div><style>${readFileSync(DIR + 'game.css', 'utf8').replace(/@font-face[^}]*}/g, '')}#b{position:absolute;left:0;top:0;--tile:150px}#b .blk{position:absolute;border-radius:40px;box-shadow:inset 0 -13px 0 rgba(0,0,0,.22),inset 0 6px 0 rgba(255,255,255,.3),0 0 0 9px #1e1b4b,0 22px 26px rgba(30,27,75,.35)}</style>`);
for (const f of ['core.js', 'text.js', 'art.js']) await tab.addScriptTag({ content: readFileSync(DIR + f, 'utf8') });
await tab.addScriptTag({ content: 'window.T=(a)=>a;' + readFileSync(DIR + 'blocks.js', 'utf8') });
await tab.evaluate(() => {
    const A = CarArt, g = document.getElementById('c').getContext('2d'), lv = CarCore.map(['...G', '.#..', '.s..']), cam = new A.Camera(); lv.start = { x: 0, y: 2, d: 1 };
    cam.fit(4, 3, { l: -40, r: 1240, t: 250, b: 905 }, 400); g.drawImage(A.ground(1200, 900, 1, cam, lv, 2, 12), 0, 0);
    A.rocks(1, cam, lv, 2, 5).forEach((r) => g.drawImage(r.c, r.x, r.top, r.w, r.h)); A.flag(g, cam, 3, 0, 1, 1); A.sample(g, cam, 2.92, 1.05, 1.2, 1, 1.9);
    const big = new A.Camera(); big.S = 520; big.ox = 540; big.oy = 655; A.rover(g, big, 0, 0, Math.PI * 0.72, { beam: false, mood: 'happy' });
    const box = document.getElementById('b'), I = CarBlocks.ICON; [['F', 60, 80, -9, '#0d9d98'], ['n', 60, 300, 7, '#7557f0'], ['R', 985, 670, 9, '#0d9d98']].forEach(([k, x, y, r, c]) => { const e = document.createElement('div'); e.className = 'blk'; e.style.cssText = `left:${x}px;top:${y}px;transform:rotate(${r}deg);background:${c}`; e.innerHTML = I[k]; box.appendChild(e); });
});
const shot = await tab.screenshot(); await browser.close(); if (errors.length) throw new Error(errors.join('\n'));
const base = 'public/g/covers/command-car';
await sharp(shot).resize(600, 450).png({ palette: true, colours: 200, quality: 100, dither: 0.4, effort: 10 }).toFile(`${base}.png`);
await sharp(shot).resize(600, 450).webp({ quality: 78 }).toFile(`${base}.webp`);
await sharp(shot).resize(320, 240).webp({ quality: 78 }).toFile(`${base}-320.webp`);
console.log('cover done');
