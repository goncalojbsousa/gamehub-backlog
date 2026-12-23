// Ảnh bìa Chip Hoà Nhạc, vẽ bằng chính hình của game (public/g/music-hall/art.js).
//   node tools/images/music-hall-cover.mjs
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import sharp from 'sharp';

const art = readFileSync('public/g/music-hall/art.js', 'utf8'), svg = (f) => `data:image/svg+xml;base64,${readFileSync(f).toString('base64')}`;
const paint = `(async () => {
const load = (s) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.src = s; }), c = document.getElementById('c').getContext('2d'), A = HallArt;
const chip = await load('${svg('public/g/music-hall/chip.svg')}');
A.backdrop(c, 1200, 900, 560, 'yard'); A.glow(c, 520, 420, 560, '#ffb347', 0.5);
const g = { x: 960, w: 620, top: 250, hit: 760, bottom: 900, k: 0.34 };
c.save(); c.transform(1, 0, -0.16, 1, 128, 0); A.board(c, g, { id: 'x', inst: 'drum' }, 4, 'yard'); c.restore();
[[1025, 300, 0.42, 2, 'string'], [905, 385, 0.55, 1, 'trung'], [1078, 480, 0.72, 3, 'flute'], [760, 600, 0.95, 0, 'string']].forEach(([x, y, s, l, k]) => { const d = A.disc(104 * s, l, k, 1); A.glow(c, x, y, 190 * s, A.LANE[l][0], 0.45); c.drawImage(d.k, x - d.x, y - d.y); });
[70, 215, 360, 505, 650, 795, 940, 1085].forEach((x, i) => A.lantern(c, x, 36 + 26 * Math.sin((i + 0.5) / 8 * Math.PI), 31, 1, (i % 3 - 1) * 0.06));
A.player(c, chip, 'moon', 385, 872, 3.35, { t: 0, beat: 0.5, hit: [0, 0, 0.4, 0] });
document.title = 'ok'; })();`;
const browser = await chromium.launch(), tab = await browser.newPage({ viewport: { width: 1200, height: 900 } }), errors = [];
tab.on('pageerror', (e) => errors.push(e.message));
await tab.setContent(`<body style="margin:0"><canvas id="c" width="1200" height="900"></canvas><script>${art}</script>`); await tab.addScriptTag({ content: paint }); await tab.waitForFunction(() => document.title === 'ok');
const shot = await tab.screenshot(); await browser.close(); if (errors.length) throw new Error(errors.join('\n'));
const base = 'public/g/covers/music-hall';
await sharp(shot).resize(600, 450).png({ palette: true, colours: 256, quality: 100, dither: 0.4, effort: 10 }).toFile(`${base}.png`);
await sharp(shot).resize(600, 450).webp({ quality: 80 }).toFile(`${base}.webp`); await sharp(shot).resize(320, 240).webp({ quality: 80 }).toFile(`${base}-320.webp`);
console.log('cover done');
