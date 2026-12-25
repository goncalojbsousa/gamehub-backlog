// Ảnh bìa "Phòng màu của Chip", vẽ bằng chính hình của game (public/g/color-lab/art.js), không chữ.
//   node tools/images/color-lab-cover.mjs
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import sharp from 'sharp';

const DIR = 'public/g/color-lab/', face = `data:image/svg+xml;base64,${readFileSync(DIR + 'chip.svg').toString('base64')}`;
const browser = await chromium.launch(), tab = await browser.newPage({ viewport: { width: 1200, height: 900 } }), errors = [];
tab.on('pageerror', (e) => errors.push(e.message));
await tab.setContent(`<style>body{margin:0;overflow:hidden}img{position:absolute;left:350px;top:440px;filter:drop-shadow(0 0 0 #fff) drop-shadow(0 10px 18px rgba(0,0,0,.45))}</style><canvas id="c" width="1200" height="900"></canvas><img src="${face}" width="500" height="500"><script>${readFileSync(DIR + 'core.js', 'utf8')}</script><script>${readFileSync(DIR + 'art.js', 'utf8')}</script>`);
await tab.evaluate(() => {
    const c = document.getElementById('c').getContext('2d'), g = c.createRadialGradient(600, 380, 80, 600, 450, 800); g.addColorStop(0, '#3a3470'); g.addColorStop(1, '#15122b'); c.fillStyle = g; c.fillRect(0, 0, 1200, 900);
    const spot = [[395, 455, 'rgb(255,0,0)'], [600, 235, 'rgb(0,255,0)'], [805, 455, 'rgb(0,0,255)']], ring = (x, y) => { c.beginPath(); c.arc(x, y, 250, 0, 7); };
    c.fillStyle = '#000'; spot.forEach(([x, y]) => { ring(x, y); c.fill(); }); c.globalCompositeOperation = 'lighter'; spot.forEach(([x, y, col]) => { c.fillStyle = col; ring(x, y); c.fill(); }); c.globalCompositeOperation = 'source-over';
    const beaker = (x, y, w, h, mix) => { c.beginPath(); c.roundRect(x, y, w, h, [8, 8, 40, 40]); c.fillStyle = '#fff'; c.fill(); c.save(); c.clip(); c.fillStyle = ColorCore.css('ink', mix); c.fillRect(x, y + h * 0.3, w, h); c.restore(); c.strokeStyle = '#241f3d'; c.lineWidth = 9; c.beginPath(); c.roundRect(x, y, w, h, [8, 8, 40, 40]); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 12; c.lineCap = 'round'; c.beginPath(); c.moveTo(x + 32, y + h * 0.42); c.lineTo(x + 32, y + h * 0.72); c.stroke(); };
    beaker(70, 610, 200, 240, [3, 0, 0]); beaker(930, 610, 200, 240, [0, 0, 4]);
});
await tab.waitForTimeout(200);
const shot = await tab.screenshot(); await browser.close(); if (errors.length) throw new Error(errors.join('\n'));
const base = 'public/g/covers/color-lab';
await sharp(shot).resize(600, 450).png({ palette: true, colours: 200, quality: 100, dither: 0.3, effort: 10 }).toFile(`${base}.png`);
await sharp(shot).resize(600, 450).webp({ quality: 80 }).toFile(`${base}.webp`);
await sharp(shot).resize(320, 240).webp({ quality: 80 }).toFile(`${base}-320.webp`);
console.log('cover done');
