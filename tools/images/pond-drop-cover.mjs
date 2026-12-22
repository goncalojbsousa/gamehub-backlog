// Ảnh bìa Giọt Nước Ao, vẽ bằng chính hình của game (public/g/pond-drop/art.js).
//   node tools/images/pond-drop-cover.mjs
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import sharp from 'sharp';

const art = readFileSync('public/g/pond-drop/art.js', 'utf8');
const paint = `
const c = document.getElementById('c').getContext('2d'), A = PondArt;
let g = c.createLinearGradient(0, 0, 0, 900); g.addColorStop(0, '#bfe9d2'); g.addColorStop(1, '#4aa58c'); c.fillStyle = g; c.fillRect(0, 0, 1200, 900);
c.fillStyle = '#2f8a66'; [[60, 90, 170], [1130, 760, 210], [40, 830, 180], [1150, 70, 130]].forEach(([x, y, r], i) => { c.globalAlpha = .55; c.beginPath(); c.moveTo(x, y); c.ellipse(x, y, r, r * .74, i * 1.4, .3, 6); c.closePath(); c.fill(); }); c.globalAlpha = 1;
const drop = (d) => { c.beginPath(); c.ellipse(600, 450, 500 + d, 415 + d, 0, 0, 7); };
c.save(); c.translate(0, 22); drop(12); c.fillStyle = 'rgba(10,60,64,.28)'; c.fill(); c.restore();
drop(0); g = c.createRadialGradient(450, 250, 20, 600, 450, 560); g.addColorStop(0, '#fbffe2'); g.addColorStop(.55, '#aee6cc'); g.addColorStop(1, '#46b0a0'); c.fillStyle = g; c.fill();
c.save(); drop(0); c.clip(); c.fillStyle = 'rgba(255,250,205,.35)'; [230, 500, 790].forEach((x) => { c.beginPath(); c.moveTo(x + 110, 0); c.lineTo(x + 230, 0); c.lineTo(x + 60, 900); c.lineTo(x - 160, 900); c.fill(); });
const put = (id, x, y, len, a, flip, mood, v) => { c.save(); c.translate(x, y); c.rotate(flip ? Math.PI - a : a); A.draw(c, id, len, { t: 1.3, px: 320, a: flip ? Math.PI - a : a, flip, mood, v }); c.restore(); };
put('euglena', 800, 185, 270, -.2); put('cyano', 400, 745, 290, -.05); put('paramecium', 350, 270, 340, -.3); put('tardigrade', 560, 520, 470, .05);
put('rotifer', 900, 610, 300, -2.2, false, 'o'); put('algae', 985, 385, 110, 2.6); put('algae', 690, 770, 115, .4); put('bacteria', 560, 130, 100, .3); put('bacteria', 245, 470, 110, -.7); put('bacteria', 800, 370, 100, 2.7); put('phage', 220, 590, 95, -.6);
c.restore();
drop(-4); c.lineWidth = 14; c.strokeStyle = 'rgba(255,255,255,.75)'; c.stroke(); drop(6); c.lineWidth = 6; c.strokeStyle = 'rgba(18,88,92,.5)'; c.stroke();
c.lineCap = 'round'; c.lineWidth = 26; c.strokeStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.ellipse(600, 450, 452, 368, 0, 3.55, 4.02); c.stroke(); 
`;
const browser = await chromium.launch();
const tab = await browser.newPage({ viewport: { width: 1200, height: 900 } });
const errors = [];
tab.on('pageerror', (e) => errors.push(e.message));
await tab.setContent(`<body style="margin:0"><canvas id="c" width="1200" height="900"></canvas><script>${art}</script><script>${paint}</script>`);
const shot = await tab.screenshot();
await browser.close();
if (errors.length) throw new Error(errors.join('\n'));
const base = 'public/g/covers/pond-drop';
await sharp(shot).resize(600, 450).png({ palette: true, colours: 200, dither: 0.4, effort: 10 }).toFile(`${base}.png`);
await sharp(shot).resize(600, 450).webp({ quality: 78 }).toFile(`${base}.webp`);
await sharp(shot).resize(320, 240).webp({ quality: 78 }).toFile(`${base}-320.webp`);
console.log('cover done');
