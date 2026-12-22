#!/usr/bin/env node
/**
 * Covers of Chip Tô Rừng and Chip Tranh Ô Số (docs/nghiep-vu/65-game-to-hien-hinh.md), drawn from the
 * games' own code and Chip's canonical drawings, then saved as PNG (600x450) with WebP copies.
 *
 *   node tools/images/reveal-covers.mjs
 */
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import sharp from 'sharp';

const read = (f) => readFileSync(new URL(`../../${f}`, import.meta.url), 'utf8');
const scripts = ['public/g/animal-shapes.js', 'public/g/forest-reveal-core.js', 'public/g/grid-reveal-core.js'].map(read).join('\n;\n');
const point = read('public/brand/chip-fox/chip-point.svg').replace(/width="400" height="400"/, 'width="230" height="242"');
const think = read('public/brand/chip-fox/chip-think.svg').replace(/width="400" height="400"/, 'width="220" height="231"');

const forest = `
const c = document.getElementById('c'), x = c.getContext('2d'), W = 1200, H = 900; c.width = W; c.height = H;
const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#fff4d8'); g.addColorStop(1, '#d9e8cf'); x.fillStyle = g; x.fillRect(0, 0, W, H);
const lv = ForestCore.LEVELS[1], p = ForestCore.build(lv), ch = ForestCore.chapter('forest'), cut = (p.shape.box[1] + p.shape.box[3]) / 2 + 2;
const k = 6.6, ox = 70, oy = -60, pw = 100 * k, ph = 125 * k;
x.save(); x.translate(ox, oy); x.rotate(-0.035);
x.shadowColor = 'rgba(40,60,30,.35)'; x.shadowBlur = 40; x.shadowOffsetY = 14; x.fillStyle = ch.paper;
x.beginPath(); x.roundRect(0, 0, pw, ph * 0.98, 34); x.fill(); x.shadowColor = 'transparent';
x.beginPath(); x.roundRect(0, 0, pw, ph * 0.98, 34); x.clip();
// The animal half coloured: the lower part filled, the upper part still dotted.
x.save(); x.beginPath(); x.rect(0, cut * k, pw, ph); x.clip(); x.fillStyle = ch.ink; x.beginPath();
p.shape.solid.forEach((pl) => { pl.forEach((q, i) => x[i ? 'lineTo' : 'moveTo'](q[0] * k, q[1] * k)); x.closePath(); }); x.fill('nonzero'); x.restore();
x.strokeStyle = ch.ink; x.lineWidth = 0.62 * k; x.lineJoin = 'round'; x.lineCap = 'round';
p.lines.forEach((l) => { x.beginPath(); for (let j = 0; j < l.p.length; j += 2) x[j ? 'lineTo' : 'moveTo'](l.p[j] * k, l.p[j + 1] * k); if (l.closed) x.closePath(); x.stroke(); });
const o = document.createElement('canvas'); o.width = pw; o.height = ph; const oc = o.getContext('2d');
oc.strokeStyle = ch.ink; oc.lineWidth = 1.3 * k; oc.lineJoin = 'round';
p.shape.solid.forEach((pl) => { oc.beginPath(); pl.forEach((q, i) => oc[i ? 'lineTo' : 'moveTo'](q[0] * k, q[1] * k)); oc.closePath(); oc.stroke(); });
oc.globalCompositeOperation = 'destination-out'; oc.beginPath(); p.shape.solid.forEach((pl) => { pl.forEach((q, i) => oc[i ? 'lineTo' : 'moveTo'](q[0] * k, q[1] * k)); oc.closePath(); }); oc.fill('nonzero');
x.drawImage(o, 0, 0);
p.regions.forEach((r) => { if (r.need && r.dot[1] / 5 < cut) { x.beginPath(); x.arc(r.dot[0] / 5 * k, r.dot[1] / 5 * k, 1.6 * k, 0, 7); x.fillStyle = ch.paper; x.fill(); x.beginPath(); x.arc(r.dot[0] / 5 * k, r.dot[1] / 5 * k, 1.25 * k, 0, 7); x.fillStyle = '#ee9a2f'; x.fill(); } });
p.hearts.forEach((h, i) => { if (i) return; const l = ForestCore.heartLine(h.x, h.y, h.r).p; x.beginPath(); for (let j = 0; j < l.length; j += 2) x[j ? 'lineTo' : 'moveTo'](l[j] * k, l[j + 1] * k); x.closePath(); x.fillStyle = '#e0584b'; x.fill(); });
x.restore();
`;
const grid = `
const c = document.getElementById('c'), x = c.getContext('2d'), W = 1200, H = 900; c.width = W; c.height = H;
const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#fff4d8'); g.addColorStop(1, '#cfe2e4'); x.fillStyle = g; x.fillRect(0, 0, W, H);
const L = GridCore.LEVELS.filter((l) => l.a === 'chip').pop(), p = GridCore.parse(L), cl = GridCore.clues(p), n = p.n, A = AnimalShapes.ANIMALS.find((a) => a.id === 'chip'), cols = L.c.split('/').join('');
const cs = 40, LW = 130, TH = 130, ox = 60, oy = 50, ink = '#1b3c63';
x.save(); x.translate(ox, oy); x.rotate(-0.03);
x.shadowColor = 'rgba(30,50,60,.35)'; x.shadowBlur = 40; x.shadowOffsetY = 14; x.fillStyle = '#f6f0e1';
x.beginPath(); x.roundRect(0, 0, LW + n * cs + 24, TH + n * cs + 24, 30); x.fill(); x.shadowColor = 'transparent';
const gx = LW + 12, gy = TH + 12;
x.fillStyle = A.bg; x.fillRect(gx, gy, n * cs, n * cs);
x.fillStyle = '#1f3640'; x.font = '800 26px system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
for (let i = 0; i < n; i += 1) { const r = cl.rows[i]; if (i % 2 === 0) x.fillText(r.join(' '), gx - 58, gy + i * cs + cs / 2 + 1); const cc = cl.cols[i]; if (i % 2 === 0) cc.forEach((v, j) => x.fillText(v, gx + i * cs + cs / 2, gy - 20 - (cc.length - 1 - j) * 28)); }
for (let k = 0; k < n * n; k++) { const cx = k % n, cy = Math.floor(k / n); if (!p.cells[k]) { if (cy < 5 && cx % 3 !== 1) { x.strokeStyle = 'rgba(110,100,80,.45)'; x.lineWidth = 3; const m = 14; x.beginPath(); x.moveTo(gx + cx * cs + m, gy + cy * cs + m); x.lineTo(gx + cx * cs + cs - m, gy + cy * cs + cs - m); x.moveTo(gx + cx * cs + cs - m, gy + cy * cs + m); x.lineTo(gx + cx * cs + m, gy + cy * cs + cs - m); x.stroke(); } continue; }
  if (cy > 11 && cx > 7) continue; x.fillStyle = A.pal[+cols.charAt(k) || 0]; x.beginPath(); x.roundRect(gx + cx * cs + 2, gy + cy * cs + 2, cs - 4, cs - 4, 7); x.fill(); }
for (let i = 0; i <= n; i++) { const t = i % 5 === 0 || i === n; x.strokeStyle = t ? 'rgba(29,74,90,.6)' : 'rgba(29,74,90,.18)'; x.lineWidth = t ? 3 : 1.5; x.beginPath(); x.moveTo(gx + i * cs, gy); x.lineTo(gx + i * cs, gy + n * cs); x.moveTo(gx, gy + i * cs); x.lineTo(gx + n * cs, gy + i * cs); x.stroke(); }
x.restore();
`;

const page = (draw, svg, left) => `<!doctype html><html><body style="margin:0;width:1200px;height:900px;position:relative;overflow:hidden">
<canvas id="c" style="position:absolute;inset:0;width:1200px;height:900px"></canvas>
<div style="position:absolute;left:${left}px;bottom:10px;transform:scale(2.1);transform-origin:bottom left;filter:drop-shadow(0 8px 10px rgba(0,0,0,.25))">${svg}</div>
<script>${scripts}</script><script>{${draw}}</script></body></html>`;

const browser = await chromium.launch();
const errors = [];
const tab = await browser.newPage({ viewport: { width: 1200, height: 900 } });
tab.on('pageerror', (e) => errors.push(e.message));
for (const [name, html] of [['forest-reveal', page(forest, point, 690)], ['grid-reveal', page(grid, think, 735)]]) {
    await tab.setContent(html);
    await tab.waitForTimeout(200);
    const shot = await tab.screenshot({ type: 'png' });
    const base = `public/g/covers/${name}`;
    await sharp(shot).resize(600, 450).png({ palette: true, quality: 90 }).toFile(`${base}.png`);
    await sharp(shot).resize(600, 450).webp({ quality: 78 }).toFile(`${base}.webp`);
    await sharp(shot).resize(320, 240).webp({ quality: 78 }).toFile(`${base}-320.webp`);
}
await browser.close();
if (errors.length) throw new Error(errors.join('\n'));
console.log('covers done');
