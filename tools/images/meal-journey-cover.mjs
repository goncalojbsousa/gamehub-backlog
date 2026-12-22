// Ảnh bìa Chip Du Lịch Trong Bụng, vẽ bằng chính hình của game (public/g/meal-journey/art.js).
//   node tools/images/meal-journey-cover.mjs
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import sharp from 'sharp';

const art = readFileSync('public/g/meal-journey/art.js', 'utf8');
const paint = `
const c = document.getElementById('c').getContext('2d'), A = MealArt, INK = A.INK, TAU = Math.PI * 2;
let g = c.createLinearGradient(0, 0, 0, 900); g.addColorStop(0, '#ffd77a'); g.addColorStop(1, '#ff9d6c'); c.fillStyle = g; c.fillRect(0, 0, 1200, 900);
c.save(); c.translate(560, 470); c.fillStyle = 'rgba(255,255,255,.2)'; for (let i = 0; i < 16; i++) { c.rotate(TAU / 16); c.beginPath(); c.moveTo(0, 0); c.lineTo(1100, -95); c.lineTo(1100, 95); c.fill(); } c.restore();
c.lineCap = c.lineJoin = 'round';
// the gullet comes in, the stomach is the hero, the intestine runs out to the right
const way = (pts) => { c.beginPath(); c.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 6) c.bezierCurveTo(...pts.slice(i, i + 6)); };
const tube = (pts, w) => [[INK, w + 22], ['#f58c7a', w + 4], ['#ffdccb', w - 38]].forEach(([s, l]) => { c.strokeStyle = s; c.lineWidth = l; way(pts); c.stroke(); });
tube([330, 720, 180, 800, 220, 960, 420, 830, 620, 720, 760, 900, 900, 800, 1010, 720, 1080, 760, 1260, 740], 118);
c.save(); c.translate(60, -40); c.scale(8.7, 8.7); A.stomachPath(c); c.shadowColor = 'rgba(90,20,50,.35)'; c.shadowBlur = 30; c.shadowOffsetY = 18; c.fillStyle = A.shade(c, 52, 38, 56, ['#ffd3c9', '#ee7a74']); c.fill(); c.shadowColor = 'transparent';
c.save(); A.stomachPath(c); c.clip(); c.fillStyle = 'rgba(255,205,80,.75)'; c.beginPath(); c.moveTo(0, 100); for (let x = 0; x <= 100; x += 2) c.lineTo(x, 66 + Math.sin(x * .28) * 2); c.lineTo(100, 100); c.fill(); [[48, 76, 2], [70, 73, 1.4], [59, 83, 1.2], [80, 70, 1.8]].forEach((b) => A.blob(c, b[0], b[1], b[2], b[2], 'rgba(255,255,255,.75)')); c.restore();
A.stomachPath(c); c.lineWidth = 2.1; c.strokeStyle = INK; c.stroke(); A.blob(c, 60, 26, 9, 3.4, 'rgba(255,255,255,.6)'); A.face(c, 63, 47, 21, ''); c.restore();
const put = (k, s, x, y, r, a) => { c.save(); c.translate(x, y); c.rotate(a || 0); A.piece(c, k, s, r, .4, ''); c.restore(); };
put('starch', 1, 640, 805, 62, .15); put('vitamin', 0, 905, 815, 58, .2); put('fibre', 0, 1085, 748, 58, 0); put('protein', 0, 455, 640, 78, -.1); put('fat', 0, 745, 640, 66, .1);
const dish = (id, x, y, s, a) => { c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); c.translate(-50, -50); A.dish(c, id); c.restore(); };
dish('rice', 152, 190, 3.1, -.12); dish('fish', 1030, 190, 3.0, .1); dish('greens', 1040, 500, 2.5, -.08);
const help = (id, x, y, s, a) => { c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); c.translate(-50, -50); A.helper(c, id, 0); c.restore(); };
help('amylase', 150, 500, 2.1, -.15);
`;
const browser = await chromium.launch();
const tab = await browser.newPage({ viewport: { width: 1200, height: 900 } });
const errors = [];
tab.on('pageerror', (e) => errors.push(e.message));
await tab.setContent(`<body style="margin:0"><canvas id="c" width="1200" height="900"></canvas><script>${art}</script><script>${paint}</script>`);
const shot = await tab.screenshot();
await browser.close();
if (errors.length) throw new Error(errors.join('\n'));
const base = 'public/g/covers/meal-journey';
await sharp(shot).resize(600, 450).png({ palette: true, colours: 200, dither: 0.4, effort: 10 }).toFile(`${base}.png`);
await sharp(shot).resize(600, 450).webp({ quality: 78 }).toFile(`${base}.webp`);
await sharp(shot).resize(320, 240).webp({ quality: 78 }).toFile(`${base}-320.webp`);
console.log('cover done');
