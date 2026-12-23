// Ảnh bìa Chip Tuần Tra Tế Bào, vẽ bằng chính hình của game (public/g/cell-patrol/art.js) và mặt Chip có sẵn (chip-kit.js).
//   node tools/images/cell-patrol-cover.mjs
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import sharp from 'sharp';

const art = readFileSync('public/g/cell-patrol/art.js', 'utf8'), kit = readFileSync('public/g/chip-kit.js', 'utf8');
const chip = JSON.parse(kit.match(/"cheer": (".*?[^\\]")/)[1]);
const paint = `
const c = document.getElementById('c').getContext('2d'), A = PatrolArt;
A.land(c, 0, 1200, 900, 10);
const g = c.createRadialGradient(720, 330, 60, 720, 330, 560); g.addColorStop(0, 'rgba(255,190,255,.55)'); g.addColorStop(1, 'rgba(255,190,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 1200, 900);
const put = (id, x, y, len, a) => { c.save(); c.translate(x, y); c.rotate(a || 0); A.draw(c, id, len); c.restore(); };
[['hidden', 395, 175, 215], ['card', 1080, 190, 215], ['brake', 1075, 455, 220], ['hidden', 885, 80, 0], ['self', 160, 130, 170]].forEach((q) => q[3] && put(...q));
c.save(); c.translate(735, 330); A.boss(c, 'silly', 250, { t: 1, kind: 'card' }); c.restore();
const trail = (x, y, x2, y2, col) => { c.beginPath(); c.moveTo(x, y); c.lineTo(x2, y2); c.lineWidth = 62; c.lineCap = 'round'; c.strokeStyle = col; c.stroke(); };
trail(560, 630, 640, 585, 'rgba(85,195,255,.4)'); put('t', 650, 578, 165, .5); trail(700, 800, 850, 690, 'rgba(255,155,82,.45)'); put('nk', 865, 680, 185, .4);
put('virus', 1090, 780, 170, .2); put('crumb', 935, 555, 0.1); put('puff', 330, 420, 120);
c.save(); c.translate(480, 715); A.macrophage(c, 165, { t: 1.2, open: 1, look: { x: .8, y: -.7 } }); c.restore();`;
const browser = await chromium.launch(), tab = await browser.newPage({ viewport: { width: 1200, height: 900 } }), errors = [];
tab.on('pageerror', (e) => errors.push(e.message));
await tab.setContent(`<body style="margin:0"><canvas id="c" width="1200" height="900"></canvas><div style="position:absolute;left:14px;top:555px;width:310px">${chip}</div><script>${art}</script><script>${paint}</script>`);
const shot = await tab.screenshot(); await browser.close(); if (errors.length) throw new Error(errors.join('\n'));
const base = 'public/g/covers/cell-patrol';
await sharp(shot).resize(600, 450).png({ palette: true, colours: 256, quality: 100, dither: 0.4, effort: 10 }).toFile(`${base}.png`);
await sharp(shot).resize(600, 450).webp({ quality: 78 }).toFile(`${base}.webp`);
await sharp(shot).resize(320, 240).webp({ quality: 78 }).toFile(`${base}-320.webp`);
console.log('cover done');
