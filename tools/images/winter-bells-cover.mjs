// Ảnh bìa Chip Rung Chuông Đêm Đông, vẽ bằng chính hình của game (public/g/winter-bells/art.js).
//   node tools/images/winter-bells-cover.mjs
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import sharp from 'sharp';

const dir = 'public/g/winter-bells/', art = readFileSync(dir + 'art.js', 'utf8'), chip = 'data:image/svg+xml;base64,' + readFileSync(dir + 'chip.svg').toString('base64');
const paint = `(async () => {
const c = document.getElementById('c').getContext('2d'), A = WinterArt, t = A.town(1200, 900, 760, 1), at = (x, y, r, f) => { c.save(); c.translate(x, y); c.rotate(r); f(); c.restore(); };
c.drawImage(t.n, 0, 0); t.panes.forEach((p) => A.pane(c, p, true)); A.topStar(c, t.star, 0);
const veil = c.createLinearGradient(0, 0, 0, 900); veil.addColorStop(0, 'rgba(14,17,64,0)'); veil.addColorStop(1, 'rgba(14,17,64,.3)'); c.fillStyle = veil; c.fillRect(0, 0, 1200, 900);
const g = c.createRadialGradient(800, 420, 40, 800, 420, 470); g.addColorStop(0, 'rgba(255,230,140,.85)'); g.addColorStop(1, 'rgba(255,215,110,0)'); c.fillStyle = g; c.fillRect(0, 0, 1200, 900);
[300, 385].forEach((r, i) => { c.strokeStyle = i ? 'rgba(255,240,180,.45)' : 'rgba(255,246,205,.9)'; c.lineWidth = i ? 9 : 14; c.beginPath(); c.arc(800, 430, r, 0, 7); c.stroke(); });
const face = new Image(); face.src = ${JSON.stringify(chip)}; await face.decode();
at(330, 880, 0, () => A.person(c, face, 640, '#2f6df0', 0.2));
at(800, 430, 0.16, () => A.bell(c, 215, A.COLORS[0], ''));
[[610, 160, 20], [1050, 230, 27], [1090, 620, 20], [560, 700, 15], [900, 90, 16]].forEach(([x, y, r]) => at(x, y, 0.2, () => { A.star(c, 0, 0, r * 1.5, 4, 0.36); c.fillStyle = '#fff3bf'; c.fill(); }));
const rnd = A.dice(5); c.fillStyle = 'rgba(255,255,255,.9)'; for (let i = 0; i < 46; i++) { c.beginPath(); c.arc(rnd() * 1200, rnd() * 900, 3 + rnd() * 6, 0, 7); c.fill(); }
document.title = 'ready'; })();`;
const browser = await chromium.launch(), tab = await browser.newPage({ viewport: { width: 1200, height: 900 } }), errors = [];
tab.on('pageerror', (e) => errors.push(e.message));
await tab.setContent(`<body style="margin:0"><canvas id="c" width="1200" height="900"></canvas><script>${art}</script>`); await tab.addScriptTag({ content: paint }); await tab.waitForFunction(() => document.title === 'ready');
const shot = await tab.screenshot(); await browser.close(); if (errors.length) throw new Error(errors.join('\n'));
const base = 'public/g/covers/winter-bells';
await sharp(shot).resize(600, 450).png({ palette: true, colours: 200, quality: 100, dither: 0.3, effort: 10 }).toFile(`${base}.png`);
await sharp(shot).resize(600, 450).webp({ quality: 78 }).toFile(`${base}.webp`); await sharp(shot).resize(320, 240).webp({ quality: 78 }).toFile(`${base}-320.webp`);
console.log('cover done');
