// Ảnh bìa Chip Nối Đường Thần Kinh, vẽ bằng chính hình của game (public/g/nerve-path/art.js).
//   node tools/images/nerve-path-cover.mjs
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import sharp from 'sharp';
const code = ['levels', 'core', 'art'].map((f) => readFileSync(`public/g/nerve-path/${f}.js`, 'utf8'));
const paint = `
const c = document.getElementById('c').getContext('2d'), A = NerveArt, C = A.C;
let g = c.createRadialGradient(600, 420, 60, 600, 450, 820); g.addColorStop(0, '#f3eeff'); g.addColorStop(.6, '#c3b4f5'); g.addColorStop(1, '#8a72dd'); c.fillStyle = g; c.fillRect(0, 0, 1200, 900);
for (let x = 60; x < 1200; x += 120) for (let y = 60; y < 900; y += 120) A.dot(c, x, y, 6, 'rgba(255,255,255,.4)');
const path = (p, col) => { c.lineJoin = 'round'; A.line(c, p, 70, '#fff'); A.line(c, p, 44, col); };
path([[190, 640], [190, 190], [560, 190]], C.sky); path([[640, 190], [1010, 190], [1010, 640]], C.coral);
const wrap = (x, y, w, h) => { A.rr(c, x - w / 2 - 4, y - h / 2 - 2, w + 8, h + 8, 30, '#c9b68a'); A.rr(c, x - w / 2, y - h / 2, w, h, 28, '#fff1cf'); w > h ? A.rr(c, x - w / 2 + 16, y - h / 2 + 12, w - 32, 13, 7, '#fff') : A.rr(c, x - w / 2 + 12, y - h / 2 + 16, 13, h - 32, 7, '#fff'); };
wrap(190, 330, 84, 116); wrap(190, 470, 84, 116); wrap(340, 190, 116, 84); wrap(860, 190, 116, 84); wrap(1010, 330, 84, 116); wrap(1010, 470, 84, 116);
A.rr(c, 440, 752, 320, 260, 100, C.shirt); A.head(c, 600, 600, 5.1, { mouth: 'big', eyes: .1, up: -.4 });
A.token(c, 'move', 600, 190, 128, { t: 0 }); A.token(c, 'eye', 190, 690, 142, { t: 0, look: .3 }); A.token(c, 'arm', 1010, 690, 142, { t: 0, act: 1 });
A.spark(c, 480, 100, 62, .1); A.spark(c, 1100, 250, 50, .4);
`;
const browser = await chromium.launch(), tab = await browser.newPage({ viewport: { width: 1200, height: 900 } }), errors = [];
tab.on('pageerror', (e) => errors.push(e.message));
await tab.setContent(`<body style="margin:0"><canvas id="c" width="1200" height="900"></canvas>${code.map((s) => `<script>${s}</script>`).join('')}<script>${paint}</script>`);
const shot = await tab.screenshot(); await browser.close(); if (errors.length) throw new Error(errors.join('\n'));
const base = 'public/g/covers/nerve-path';
await sharp(shot).resize(600, 450).png({ palette: true, colours: 160, dither: 0.3, effort: 10 }).toFile(`${base}.png`);
await sharp(shot).resize(600, 450).webp({ quality: 80 }).toFile(`${base}.webp`);
await sharp(shot).resize(320, 240).webp({ quality: 80 }).toFile(`${base}-320.webp`);
