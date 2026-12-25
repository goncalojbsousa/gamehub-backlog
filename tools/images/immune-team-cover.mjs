// Ảnh bìa Chip Và Đội Bạch Cầu, vẽ bằng chính hình của game (public/g/immune-team/art.js) và mặt Chip có sẵn (chip-kit.js).
//   node tools/images/immune-team-cover.mjs
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import sharp from 'sharp';

const art = readFileSync('public/g/immune-team/art.js', 'utf8'), kit = readFileSync('public/g/chip-kit.js', 'utf8');
const chip = JSON.parse(kit.match(/"cheer": (".*?[^\\]")/)[1]);
const paint = `
const c = document.getElementById('c').getContext('2d'), A = TeamArt;
A.land(c, 'lungs', 1200, 900, 9, 800);
const put = (id, x, y, len, a, m) => { c.save(); c.translate(x, y); c.rotate(a || 0); A.draw(c, id, len, m); c.restore(); };
const marked = (id, x, y, len, a) => { c.beginPath(); c.arc(x, y, len * .62, 0, 7); c.fillStyle = 'rgba(120,240,170,.55)'; c.fill(); c.lineWidth = 9; c.strokeStyle = '#12b886'; c.stroke(); put(id, x, y, len, a, 'oops'); for (let i = 0; i < 6; i++) { const q = i * 1.047 + .2; put('antibody', x + Math.cos(q) * len * .56, y + Math.sin(q) * len * .56, len * .27, q - Math.PI / 2); } };
put('hpylori', 1050, 170, 250, .1, 'sly'); put('hbv', 150, 150, 210, 0, 'sly'); put('flu', 420, 110, 190, .1, 'sly');
marked('ecoli', 930, 470, 230, -.15); marked('staph', 720, 150, 200, 0);
put('plasma', 285, 330, 210, -.1, 'happy'); put('antibody', 640, 330, 84, .9);
c.save(); c.translate(520, 500); A.macrophage(c, 235, { t: 1.2, open: 1, look: { x: 1, y: -.3 } }); c.restore();
for (let i = 0; i < 8; i++) { c.save(); c.translate(i * 150, 745); A.wallCell(c, 'lungs', 150, 172, 'happy'); c.restore(); }`;
const browser = await chromium.launch();
const tab = await browser.newPage({ viewport: { width: 1200, height: 900 } });
const errors = [];
tab.on('pageerror', (e) => errors.push(e.message));
await tab.setContent(`<body style="margin:0"><canvas id="c" width="1200" height="900"></canvas><div style="position:absolute;left:10px;top:470px;width:300px">${chip}</div><script>${art}</script><script>${paint}</script>`);
const shot = await tab.screenshot();
await browser.close();
if (errors.length) throw new Error(errors.join('\n'));
const base = 'public/g/covers/immune-team';
await sharp(shot).resize(600, 450).png({ palette: true, colours: 256, quality: 100, dither: 0.4, effort: 10 }).toFile(`${base}.png`);
await sharp(shot).resize(600, 450).webp({ quality: 78 }).toFile(`${base}.webp`);
await sharp(shot).resize(320, 240).webp({ quality: 78 }).toFile(`${base}-320.webp`);
console.log('cover done');
