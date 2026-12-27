// Ảnh bìa "Ngọc Lục Giác", vẽ bằng chính hình của game (public/g/hex-gems/art.js), không chữ.
//   node tools/images/hex-gems-cover.mjs
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import sharp from 'sharp';

const browser = await chromium.launch(), tab = await browser.newPage({ viewport: { width: 1200, height: 900 } }), errors = [];
tab.on('pageerror', (e) => errors.push(e.message));
await tab.setContent(`<style>body{margin:0;overflow:hidden}</style><canvas id="c" width="1200" height="900"></canvas><script>${readFileSync('public/g/hex-gems/art.js', 'utf8')}</script>`);
await tab.evaluate(() => {
    const c = document.getElementById('c').getContext('2d'), g = c.createRadialGradient(600, 400, 80, 600, 450, 800);
    g.addColorStop(0, '#3b4f8c'); g.addColorStop(1, '#0d1330'); c.fillStyle = g; c.fillRect(0, 0, 1200, 900);
    c.save(); c.translate(150, 20); HexArt.emblem(c, 900, 860); c.restore();
    [[150, 190, 70, 2], [1060, 700, 78, 3], [1040, 180, 46, 0], [160, 720, 52, 1]].forEach(([x, y, s, k]) => HexArt.gem(c, x, y, s, k));
});
await tab.waitForTimeout(200);
const shot = await tab.screenshot(); await browser.close(); if (errors.length) throw new Error(errors.join('\n'));
const base = 'public/g/covers/hex-gems';
await sharp(shot).resize(600, 450).png({ palette: true, colours: 200, quality: 100, dither: 0.3, effort: 10 }).toFile(`${base}.png`);
await sharp(shot).resize(600, 450).webp({ quality: 80 }).toFile(`${base}.webp`);
await sharp(shot).resize(320, 240).webp({ quality: 80 }).toFile(`${base}-320.webp`);
console.log('cover done');
