// Ảnh bìa Chip Thăm Tế Bào Lá, vẽ bằng chính hình của game (public/g/leaf-cell/art.js).
//   node tools/images/leaf-cell-cover.mjs
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import sharp from 'sharp';

const art = readFileSync('public/g/leaf-cell/art.js', 'utf8');
const paint = `
const c = document.getElementById('c').getContext('2d'), A = CellArt;
let g = c.createLinearGradient(0, 0, 0, 900); g.addColorStop(0, '#d8f08c'); g.addColorStop(1, '#6fb84f'); c.fillStyle = g; c.fillRect(0, 0, 1200, 900);
const rr = (x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
[[-1010, 40], [1130, -60], [-420, -830], [500, -850], [-300, 860], [660, 850]].forEach(([x, y]) => { rr(x, y, 1060, 840, 180); c.fillStyle = 'rgba(240,252,200,.55)'; c.fill(); c.lineWidth = 16; c.strokeStyle = 'rgba(94,160,66,.6)'; c.stroke(); });
rr(66, 74, 1068, 782, 190); c.fillStyle = 'rgba(30,80,36,.35)'; c.fill();
rr(62, 52, 1076, 788, 196); g = c.createLinearGradient(0, 50, 0, 840); g.addColorStop(0, '#c9ec74'); g.addColorStop(1, '#69ab40'); c.fillStyle = g; c.fill(); c.lineWidth = 6; c.strokeStyle = '#3f7f31'; c.stroke();
rr(88, 78, 1024, 736, 172); g = c.createRadialGradient(420, 230, 20, 600, 450, 720); g.addColorStop(0, '#fffee8'); g.addColorStop(.6, '#f0f7c0'); g.addColorStop(1, '#c9e291'); c.fillStyle = g; c.fill(); c.lineWidth = 9; c.strokeStyle = '#f1a93a'; c.stroke();
c.save(); rr(88, 78, 1024, 736, 172); c.clip(); c.fillStyle = 'rgba(255,251,200,.5)'; [250, 560, 880].forEach((x) => { c.beginPath(); c.moveTo(x + 90, 0); c.lineTo(x + 200, 0); c.lineTo(x + 20, 900); c.lineTo(x - 170, 900); c.fill(); });
const put = (id, x, y, len, a, o) => { c.save(); c.translate(x, y); c.rotate(a || 0); A.draw(c, id, len, o || {}); c.restore(); };
put('vacuole', 745, 468, 400, .04); // every organelle stays outside the vacuole
put('chloroplast', 330, 205, 320, -.2, { starch: .5 }); put('chloroplast', 690, 178, 310, .05, { starch: .9 }); put('chloroplast', 1012, 300, 280, 1.12, { starch: .3 }); put('chloroplast', 890, 722, 300, -.12, { starch: .6 });
put('er', 555, 600, 310); put('nucleus', 335, 575, 390);
put('mitochondrion', 1012, 560, 190, -1.1); put('mitochondrion', 610, 752, 230, .06); put('golgi', 170, 330, 150, -.2); put('ribosome', 505, 325, 130, .1);
put('atp', 716, 660, 78, .1); put('atp', 960, 420, 70, -.1); put('sugar', 512, 168, 62); put('sugar', 868, 262, 58);
c.restore();`;
const browser = await chromium.launch();
const tab = await browser.newPage({ viewport: { width: 1200, height: 900 } });
const errors = [];
tab.on('pageerror', (e) => errors.push(e.message));
await tab.setContent(`<body style="margin:0"><canvas id="c" width="1200" height="900"></canvas><script>${art}</script><script>${paint}</script>`);
const shot = await tab.screenshot();
await browser.close();
if (errors.length) throw new Error(errors.join('\n'));
const base = 'public/g/covers/leaf-cell';
await sharp(shot).resize(600, 450).png({ palette: true, colours: 200, dither: 0, effort: 10 }).toFile(`${base}.png`);
await sharp(shot).resize(600, 450).webp({ quality: 78 }).toFile(`${base}.webp`);
await sharp(shot).resize(320, 240).webp({ quality: 78 }).toFile(`${base}-320.webp`);
console.log('cover done');
