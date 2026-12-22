// Ảnh bìa Chip Chăm Ruộng Lúa, vẽ bằng chính hình của game (public/g/rice-field/art.js).
//   node tools/images/rice-field-cover.mjs
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import sharp from 'sharp';

const art = readFileSync('public/g/rice-field/art.js', 'utf8');
const paint = `
const c = document.getElementById('c').getContext('2d'), A = RiceArt, p = (gold, tillers) => ({ stage: 5, k: gold, h: 1, tillers, leaves: 4, boot: 0, out: 1, gold, sign: '', lean: 0 });
A.far(c, 1200, 400, 'mekong', 40);
let g = c.createLinearGradient(0, 400, 0, 900); g.addColorStop(0, '#d9ecd2'); g.addColorStop(1, '#5fb2c4'); c.fillStyle = g; c.fillRect(0, 400, 1200, 500);
for (let r = 0; r < 4; r++) { const y = 470 + r * 72, H = 150 + r * 62; for (let i = -6; i <= 6; i++) { const x = 600 + i * (105 + r * 48) + (r % 2 ? 50 : 0); if (r > 1 && Math.abs(x - 600) < 330) continue; A.still(c, x, y, H, p(.45 + r * .05, 5)); } c.fillStyle = 'rgba(240,247,222,' + (.3 - r * .07) + ')'; c.fillRect(0, 300, 1200, y - 290); }
g = c.createRadialGradient(600, 440, 40, 600, 440, 560); g.addColorStop(0, 'rgba(255,250,214,.95)'); g.addColorStop(.5, 'rgba(255,248,205,.6)'); g.addColorStop(1, 'rgba(255,248,205,0)'); c.fillStyle = g; c.fillRect(0, 0, 1200, 900);
A.egret(c, 150, 700, 78, 1); 
A.still(c, 600, 800, 730, p(.6, 7));
g = c.createLinearGradient(0, 770, 0, 900); g.addColorStop(0, 'rgba(126,205,224,.72)'); g.addColorStop(1, 'rgba(47,143,184,.95)'); c.fillStyle = g; c.beginPath(); c.moveTo(0, 900); for (let x = 0; x <= 1200; x += 10) c.lineTo(x, 776 + Math.sin(x * .017) * 7); c.lineTo(1200, 900); c.fill();
c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 7; c.beginPath(); for (let x = 0; x <= 1200; x += 10) c.lineTo(x, 776 + Math.sin(x * .017) * 7); c.stroke();
A.duck(c, 985, 790, 82, 1, false); A.duck(c, 850, 812, 44, 2, true); A.duck(c, 1120, 822, 42, 3, true);
`;
const browser = await chromium.launch();
const tab = await browser.newPage({ viewport: { width: 1200, height: 900 } });
const errors = [];
tab.on('pageerror', (e) => errors.push(e.message));
await tab.setContent(`<body style="margin:0"><canvas id="c" width="1200" height="900"></canvas><script>${art}</script><script>${paint}</script>`);
const shot = await tab.screenshot();
await browser.close();
if (errors.length) throw new Error(errors.join('\n'));
const base = 'public/g/covers/rice-field';
await sharp(shot).resize(600, 450).png({ palette: true, colours: 110, dither: 0, effort: 10 }).toFile(`${base}.png`);
await sharp(shot).resize(600, 450).webp({ quality: 76 }).toFile(`${base}.webp`);
await sharp(shot).resize(320, 240).webp({ quality: 76 }).toFile(`${base}-320.webp`);
console.log('cover done');
