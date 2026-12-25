// Ảnh bìa Chip Và Con Nước, vẽ bằng chính hình của game (public/g/tide-maze/art.js và chip.svg).
//   node tools/images/tide-maze-cover.mjs
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import sharp from 'sharp';

const DIR = 'public/g/tide-maze/', browser = await chromium.launch(), tab = await browser.newPage({ viewport: { width: 1200, height: 900 } }), errors = [];
tab.on('pageerror', (e) => errors.push(e.message));
await tab.setContent(`<body style="margin:0"><canvas id="c" width="1200" height="900"></canvas><script>${readFileSync(DIR + 'art.js', 'utf8')}</script>`);
await tab.evaluate(async (svg) => {
    const c = document.getElementById('c').getContext('2d'), A = TideArt, s = 235, face = new Image(); face.src = 'data:image/svg+xml;base64,' + svg; await face.decode();
    A.sea(c, 1200, 900, s);
    const at = (x, y) => [70 + x * s, 150 + y * s], path = (k, cells, alpha) => { c.globalAlpha = alpha; const p = cells.map(([x, y, big]) => [...at(x, y), big]); A.ground(c, k, p.slice(1).map((q, i) => [p[i][0], p[i][1], q[0], q[1]]), p, s); c.globalAlpha = 1; };
    path(1, [[5.2, 1, 0], [4, 1, 1], [4, 3.4, 0]], 0.24); path(2, [[-1, 1, 0], [0, 1, 1], [1, 1, 0], [2, 1, 1], [3, 1, 0], [4, 1, 1]], 1); path(2, [[2, 1, 1], [2, 2, 0], [2, 3, 1], [2, 4, 0]], 1); path(4, [[4, 1, 1]], 1);
    [[0, 0, 1], [1, -0.1, 2], [2, 0, 3], [3, -0.1, 4], [5, 0, 6], [1, 2, 7], [0, 2.1, 8], [3, 2, 9], [5, 2.1, 10], [0.1, 3.1, 11], [1.1, 3.05, 12], [3.1, 3.1, 13], [4.95, 3.1, 14]].forEach(([x, y, n]) => A.tree(c, ...at(x, y), s * 1.02, n));
    const [hx, hy] = at(4, 1); A.hut(c, hx, hy - 30, s * 1.45);
    const [fx, fy] = at(4, 2.5); c.strokeStyle = 'rgba(228,248,244,.85)'; c.lineWidth = 9; A.oval(c, fx, fy + 34, 74, 28); c.stroke(); A.item(c, 'trash', 1, fx, fy, s * 0.85);
    A.item(c, 'trash', 0, ...at(0.05, 1), s * 0.95); A.item(c, 'trash', 3, ...at(2, 2.72), s * 0.95); A.young(c, ...at(3, 1), s * 0.8, false);
    A.chip(c, face, at(1.62, 1)[0], at(1.62, 1)[1] - 40, s * 1.75, 1, 0.2, true);
}, readFileSync(DIR + 'chip.svg').toString('base64'));
const shot = await tab.screenshot(); await browser.close(); if (errors.length) throw new Error(errors.join('\n'));
const base = 'public/g/covers/tide-maze';
await sharp(shot).resize(600, 450).png({ palette: true, colours: 256, quality: 100, dither: 0.4, effort: 10 }).toFile(`${base}.png`);
await sharp(shot).resize(600, 450).webp({ quality: 80 }).toFile(`${base}.webp`);
await sharp(shot).resize(320, 240).webp({ quality: 80 }).toFile(`${base}-320.webp`);
console.log('cover done');
