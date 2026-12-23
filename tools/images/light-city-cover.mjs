// Ảnh bìa Chip Thắp Sáng Thành Phố, vẽ bằng chính hình của game (public/g/light-city/art.js) và Chip trong bộ khung (chip-kit.js).
//   node tools/images/light-city-cover.mjs
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import sharp from 'sharp';

const browser = await chromium.launch(), tab = await browser.newPage({ viewport: { width: 1200, height: 900 } }), errors = [];
tab.on('pageerror', (e) => errors.push(e.message));
const art = readFileSync('public/g/light-city/art.js', 'utf8'), kit = readFileSync('public/g/chip-kit.js', 'utf8'), cheer = JSON.parse(/"cheer": (".*?[^\\]")(?:,|\s*\n)/.exec(kit)[1]);
await tab.setContent(`<body style="margin:0;position:relative"><canvas id="c" width="1200" height="900"></canvas><div style="position:absolute;left:400px;top:385px;width:480px;filter:drop-shadow(0 0 26px rgba(255,214,120,.75)) drop-shadow(0 14px 10px rgba(10,14,50,.5))">${cheer}</div><script>${art}</script>`);
await tab.evaluate(() => {
    const g = document.getElementById('c').getContext('2d'), A = window.LightArt, u = 17, h = 19.15, W = 1200, H = 900;
    const at = [['home', 215, 420], ['clinic', 620, 340], ['home', 985, 430], ['sun', 225, 745], ['wind', 1030, 800], ['wind', 1130, 640]].map(([is, x, y], i) => ({ id: 'n' + i, is, x, y, mw: is === 'home' || is === 'clinic' ? 1 : 0 }));
    const v = { W, H, dpr: 1, u, X: (x) => x, Y: (y) => y, sx: 1, sy: 1, top: 235, shore: 815 };
    A.sky(g, W, 235, h, 'clear', 4, 16, 1);
    const land = A.land(v, at.map((p) => ({ ...p })), 9000, 4); g.drawImage(land.canvas, 0, 0);
    at.sort((a, b) => a.y - b.y).forEach((p, i) => { A.draw(g, p.is, p.x, p.y, u, false); if (p.is === 'wind') A.blades(g, p.x, p.y, u, 0.35 + i); });
    g.save(); g.clip(land.clip); g.globalCompositeOperation = 'multiply'; g.fillStyle = '#6672c6'; g.fillRect(0, 0, W, H); g.restore();
    at.forEach((p) => { if (p.mw) { g.globalCompositeOperation = 'lighter'; A.glow(g, p.x, p.y - 30, 300, 0.5); g.globalCompositeOperation = 'source-over'; } A.draw(g, p.is, p.x, p.y, u, true); });
    [[[215, 245], [430, 235], [620, 160]], [[620, 160], [800, 240], [985, 255]], [[320, 690], [215, 245]], [[1030, 740], [985, 255]]].forEach((w) => { g.beginPath(); g.moveTo(...w[0]); for (let i = 1; i < w.length; i++) { const a = w[i - 1], b = w[i]; g.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 45, b[0], b[1]); } g.lineCap = 'round'; g.strokeStyle = 'rgba(255,196,60,.35)'; g.lineWidth = 20; g.stroke(); g.strokeStyle = '#ffe07a'; g.lineWidth = 7; g.stroke(); });
});
await tab.waitForTimeout(300);
const shot = await tab.screenshot(); await browser.close(); if (errors.length) throw new Error(errors.join('\n'));
const base = 'public/g/covers/light-city';
await sharp(shot).resize(600, 450).png({ palette: true, colours: 256, quality: 100, dither: 0.8, effort: 10 }).toFile(`${base}.png`);
await sharp(shot).resize(600, 450).webp({ quality: 84 }).toFile(`${base}.webp`);
await sharp(shot).resize(320, 240).webp({ quality: 78 }).toFile(`${base}-320.webp`);
console.log('cover done');
