// Ảnh bìa Chip Vượt Ải Cơ Thể, vẽ bằng chính hình của game (public/g/chip-runner/art.js).
//   node tools/images/chip-runner-cover.mjs
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import sharp from 'sharp';

const art = readFileSync('public/g/chip-runner/art.js', 'utf8');
const paint = `
const c = document.getElementById('c').getContext('2d'), A = RunnerArt, L = A.LAND.lungs, u = 150, at = (x, y, f) => { c.save(); c.translate(x, y); f(); c.restore(); };
const g = c.createLinearGradient(0, 0, 0, 900); g.addColorStop(0, L.sky[0]); g.addColorStop(0.5, L.sky[1]); g.addColorStop(1, L.sky[2]); c.fillStyle = g; c.fillRect(0, 0, 1200, 900);
c.globalAlpha = 0.3; c.drawImage(A.backdrop('lungs', 1200, 900, 110, false), 0, 0); c.globalAlpha = 1; c.drawImage(A.backdrop('lungs', 1400, 880, 105, true), -90, 0);
for (let i = 0; i < 7; i++) at(890, 330, () => { c.rotate(i * 0.9 + 0.2); c.beginPath(); c.moveTo(0, 0); c.lineTo(900, -70); c.lineTo(900, 70); c.closePath(); c.fillStyle = 'rgba(255,255,255,.16)'; c.fill(); });
const land = A.ground('lungs', [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], 1, 9, u, 2); c.drawImage(land, -land.off - 40, 775 - A.UP * u);
at(890, 330, () => A.crowd(c, 'pneumo', 225, { t: 0.7, tell: 0, shell: 0, hurt: 0, put: (id, x, y, len, a, m) => { c.save(); c.translate(x, y); c.rotate(a); A.draw(c, id, len, m); c.restore(); } }));
at(1050, 690, () => A.draw(c, 'flu', 185, 'oops')); at(150, 690, () => A.draw(c, 'neutrophil', 170, 'happy'));
at(400, 735, () => { c.rotate(-0.05); A.runner(c, 305, { dir: 1, run: 0.6, vx: 6, vy: 6, ground: false, aim: 0.42, t: 0.3, dpr: 1.6, mood: '' }); });
[[640, 480], [735, 435]].forEach(([x, y]) => at(x, y, () => { c.rotate(Math.PI / 2 - 0.42); A.draw(c, 'antibody', 92); }));`;
const browser = await chromium.launch(), tab = await browser.newPage({ viewport: { width: 1200, height: 900 } }), errors = [];
tab.on('pageerror', (e) => errors.push(e.message));
await tab.setContent(`<body style="margin:0"><canvas id="c" width="1200" height="900"></canvas><script>${art}</script>`); await tab.addScriptTag({ content: paint });
const shot = await tab.screenshot(); await browser.close(); if (errors.length) throw new Error(errors.join('\n'));
const base = 'public/g/covers/chip-runner';
await sharp(shot).resize(600, 450).png({ palette: true, colours: 256, quality: 100, dither: 0.4, effort: 10 }).toFile(`${base}.png`);
await sharp(shot).resize(600, 450).webp({ quality: 78 }).toFile(`${base}.webp`); await sharp(shot).resize(320, 240).webp({ quality: 78 }).toFile(`${base}-320.webp`);
console.log('cover done');
