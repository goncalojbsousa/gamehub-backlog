// Ảnh bìa Chip Nối Mạch Carbon, vẽ bằng chính hình của game (public/g/carbon-chain/art.js).
//   node tools/images/carbon-chain-cover.mjs
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import sharp from 'sharp';

const code = ['core.js', 'art.js'].map((f) => readFileSync('public/g/carbon-chain/' + f, 'utf8')).map((t) => `<script>${t}</script>`).join('');
const paint = `
const c = document.getElementById('c').getContext('2d'), A = CarbonArt;
c.fillStyle = '#7fb6f5'; c.fillRect(0, 0, 1200, 900); c.fillStyle = '#94c5fa'; for (let i = 0; i < 12; i++) { c.save(); c.translate(600, 430); c.rotate(i * Math.PI / 6); c.beginPath(); c.moveTo(0, 0); c.lineTo(-130, -1100); c.lineTo(130, -1100); c.fill(); c.restore(); }
c.fillStyle = '#cfe8ff'; c.beginPath(); c.arc(600, 400, 330, 0, 7); c.fill(); c.fillStyle = '#fff1c4'; c.beginPath(); c.arc(600, 400, 235, 0, 7); c.fill();
const beads = (y, color, k) => { for (let x = -20; x < 1240; x += 58) { const v = y + Math.sin(x * .007 + k) * 34; c.beginPath(); c.arc(x, v, 25, 0, 7); c.fillStyle = color; c.fill(); c.lineWidth = 6; c.strokeStyle = 'rgba(42,51,88,.55)'; c.stroke(); c.beginPath(); c.arc(x - 8, v - 8, 7, 0, 7); c.fillStyle = 'rgba(255,255,255,.8)'; c.fill(); } };
beads(88, A.COLOR.ps, 0); beads(842, A.COLOR.pp, 2);
// A piece of silk protein: glycine, alanine, glycine…
const step = 172, pos = (d) => ({ x: (d - 3.15) * step + 600, y: 372 + Math.sin(d * .9) * 26, a: 0 });
c.save(); c.shadowColor = 'rgba(30,38,80,.35)'; c.shadowOffsetY = 12; A.row(c, A.CHAIN.silk, -1, 8, step, pos, 1); c.restore();
const put = (id, x, y, s, a) => { c.save(); c.translate(x, y); c.rotate(a); c.shadowColor = 'rgba(30,38,80,.4)'; c.shadowOffsetY = 10; c.scale(s, s); c.translate(-50, -50); A.thing(c, id); c.restore(); };
put('bottle', 190, 690, 2.9, -.14); put('tyre', 470, 712, 2.6, .1); put('shirt', 755, 705, 2.8, -.06); put('noodles', 1030, 700, 2.7, .08);
`;
const browser = await chromium.launch(), tab = await browser.newPage({ viewport: { width: 1200, height: 900 } }), errors = [];
tab.on('pageerror', (e) => errors.push(e.message));
await tab.setContent(`<body style="margin:0"><canvas id="c" width="1200" height="900"></canvas>${code}<script>${paint}</script>`);
const shot = await tab.screenshot(); await browser.close(); if (errors.length) throw new Error(errors.join('\n'));
const base = 'public/g/covers/carbon-chain';
await sharp(shot).resize(600, 450).png({ palette: true, colours: 160, dither: 0, effort: 10 }).toFile(`${base}.png`);
await sharp(shot).resize(600, 450).webp({ quality: 78 }).toFile(`${base}.webp`);
await sharp(shot).resize(320, 240).webp({ quality: 78 }).toFile(`${base}-320.webp`);
console.log('cover done');
