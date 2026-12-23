// Ảnh bìa Chip Phóng Tàu, vẽ bằng chính hình của game (public/g/orbit-launch/art.js và ship.svg).
//   node tools/images/orbit-launch-cover.mjs
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import sharp from 'sharp';

const DIR = 'public/g/orbit-launch/', browser = await chromium.launch(), tab = await browser.newPage({ viewport: { width: 1200, height: 900 } }), errors = [];
tab.on('pageerror', (e) => errors.push(e.message));
await tab.setContent(`<body style="margin:0"><canvas id="c" width="1200" height="900"></canvas><script>${readFileSync(DIR + 'art.js', 'utf8')}</script>`);
await tab.evaluate(async (svg) => {
    const c = document.getElementById('c').getContext('2d'), A = OrbitArt, ship = new Image(); ship.src = 'data:image/svg+xml;base64,' + svg; await ship.decode();
    const put = (id, x, y, r) => { const s = A.sprite(id, r); c.drawImage(s.pic, x - s.half, y - s.half); };
    c.drawImage(A.sky(1200, 900, 1, 0), 0, 0); put('saturn', 1010, 190, 92); put('moon', 118, 150, 58); put('mars', 1118, 700, 86); put('earth', 20, 930, 250); put('jupiter', 560, 470, 270);
    // The slingshot: in from the top, round Jupiter, out towards us and up. It warms from blue to gold as the ship speeds up.
    const P = [[640, -40], [1010, 60], [1010, 560], [880, 960], [420, 900], [268, 640]], at = (t) => { const q = P.map((p) => [...p]); for (let n = q.length - 1; n > 0; n--) for (let i = 0; i < n; i++) { q[i][0] += (q[i + 1][0] - q[i][0]) * t; q[i][1] += (q[i + 1][1] - q[i][1]) * t; } return q[0]; };
    const HEAT = [[92, 160, 255], [120, 226, 255], [255, 232, 120], [255, 170, 60], [255, 96, 120]], N = 220;
    const heat = (t) => { const v = Math.min(3.999, t * 4), i = Math.floor(v), f = v - i; return `rgb(${HEAT[i].map((a, k) => Math.round(a + (HEAT[i + 1][k] - a) * f)).join()})`; };
    c.lineCap = 'round'; for (const [wide, dark] of [[1.5, true], [1, false]]) for (let i = 0; i < N; i++) { const a = at(i / N), b = at((i + 1) / N), w = 10 + 44 * (i / N); c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.lineWidth = dark ? w + 13 : w * wide; c.strokeStyle = dark ? A.INK : heat(i / N); c.stroke(); }
    const h = 400, w = h * 200 / 210; c.save(); c.translate(312, 430); c.rotate(0.22);
    c.beginPath(); c.moveTo(-54, h * 0.4); c.quadraticCurveTo(0, h * 0.86, 54, h * 0.4); c.closePath(); c.fillStyle = '#FB7185'; c.fill(); c.lineWidth = 8; c.strokeStyle = A.INK; c.stroke(); c.beginPath(); c.moveTo(-28, h * 0.4); c.quadraticCurveTo(0, h * 0.66, 28, h * 0.4); c.closePath(); c.fillStyle = '#FFD84D'; c.fill(); c.drawImage(ship, -w / 2, -h / 2, w, h); c.restore();
    for (const [x, q, r] of [[760, 110, 26], [250, 60, 18], [900, 800, 20], [1130, 420, 16], [90, 420, 20]]) A.star(c, x, q, r, '#FFE9A6');
}, readFileSync(DIR + 'ship.svg').toString('base64'));
const shot = await tab.screenshot(); await browser.close(); if (errors.length) throw new Error(errors.join('\n'));
const base = 'public/g/covers/orbit-launch';
await sharp(shot).resize(600, 450).png({ palette: true, colours: 256, quality: 100, dither: 0.4, effort: 10 }).toFile(`${base}.png`);
await sharp(shot).resize(600, 450).webp({ quality: 80 }).toFile(`${base}.webp`);
await sharp(shot).resize(320, 240).webp({ quality: 80 }).toFile(`${base}-320.webp`);
console.log('cover done');
