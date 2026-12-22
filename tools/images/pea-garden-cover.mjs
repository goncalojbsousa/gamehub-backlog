// Ảnh bìa Chip Trồng Vườn Đậu, vẽ bằng chính hình của game (public/g/pea-garden/art.js).
//   node tools/images/pea-garden-cover.mjs
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import sharp from 'sharp';

const art = readFileSync('public/g/pea-garden/art.js', 'utf8');
const paint = `
const c = document.getElementById('c').getContext('2d'), A = PeaArt, TAU = Math.PI * 2;
let g = c.createLinearGradient(0, 0, 0, 620); g.addColorStop(0, '#86cbea'); g.addColorStop(1, '#f2fadf'); c.fillStyle = g; c.fillRect(0, 0, 1200, 900);
g = c.createRadialGradient(1010, 120, 10, 1010, 120, 330); g.addColorStop(0, '#fffbd0'); g.addColorStop(.25, 'rgba(255,240,160,.8)'); g.addColorStop(1, 'rgba(255,240,160,0)'); c.fillStyle = g; c.fillRect(0, 0, 1200, 900);
[[180, 640, 460, 200, '#a4cfa6'], [900, 640, 520, 230, '#8cc092']].forEach(([x, y, w, h, k]) => { c.fillStyle = k; c.beginPath(); c.ellipse(x, y, w, h, 0, 0, TAU); c.fill(); });
g = c.createLinearGradient(0, 560, 0, 900); g.addColorStop(0, '#93cf7c'); g.addColorStop(1, '#5da654'); c.fillStyle = g; c.fillRect(0, 580, 1200, 320);
for (let x = 20; x < 1220; x += 58) { c.fillStyle = '#fffdf4'; c.beginPath(); c.moveTo(x - 17, 640); c.lineTo(x - 17, 520); c.lineTo(x, 492); c.lineTo(x + 17, 520); c.lineTo(x + 17, 640); c.fill(); } c.fillRect(0, 545, 1200, 16); c.fillRect(0, 602, 1200, 16);
const bed = (x, w) => { c.fillStyle = '#a8743f'; c.beginPath(); c.roundRect(x - w / 2, 720, w, 80, 16); c.fill(); c.fillStyle = '#5f3c22'; c.beginPath(); c.ellipse(x, 750, w * .45, 27, 0, 0, TAU); c.fill(); };
const front = (x, w) => { c.fillStyle = '#c98f52'; c.beginPath(); c.roundRect(x - w / 2, 775, w, 92, 14); c.fill(); c.fillStyle = 'rgba(255,240,200,.4)'; c.fillRect(x - w / 2 + 12, 780, w - 24, 6); };
bed(270, 440); bed(930, 440); A.plant(c, 250, 752, 610, { A: 1 }, { seed: .4, stick: true }); A.plant(c, 950, 752, 610, { A: 0 }, { seed: 2.1, stick: true }); front(270, 440); front(930, 440);
c.save(); c.shadowColor = 'rgba(40,60,20,.45)'; c.shadowBlur = 26; c.shadowOffsetY = 12;
const tile = (x, y, on) => { c.fillStyle = on ? '#ffe08a' : '#fffdf6'; c.beginPath(); c.roundRect(x, y, 158, 158, 26); c.fill(); };
[[0, 0], [1, 0], [0, 1], [1, 1]].forEach(([i, j]) => tile(438 + i * 170, 500 + j * 170, i && j)); c.restore();
A.flower(c, 517, 588, 58, true); A.flower(c, 687, 588, 58, true); A.flower(c, 517, 758, 58, true); A.flower(c, 687, 758, 58, false);
`;
const browser = await chromium.launch();
const tab = await browser.newPage({ viewport: { width: 1200, height: 900 } });
const errors = [];
tab.on('pageerror', (e) => errors.push(e.message));
await tab.setContent(`<body style="margin:0"><canvas id="c" width="1200" height="900"></canvas><script>${art}</script><script>${paint}</script>`);
const shot = await tab.screenshot();
await browser.close();
if (errors.length) throw new Error(errors.join('\n'));
const base = 'public/g/covers/pea-garden';
await sharp(shot).resize(600, 450).png({ palette: true, colours: 150, dither: 0.4, effort: 10 }).toFile(`${base}.png`);
await sharp(shot).resize(600, 450).webp({ quality: 78 }).toFile(`${base}.webp`);
await sharp(shot).resize(320, 240).webp({ quality: 78 }).toFile(`${base}-320.webp`);
console.log('cover done');
