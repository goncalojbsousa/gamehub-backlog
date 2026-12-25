// Ảnh bìa Tìm Chip trong vườn thú, vẽ bằng chính hình của game (public/g/chip-zoo/art.js) và Chip trong chip-kit.js.
//   node tools/images/chip-zoo-cover.mjs
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import sharp from 'sharp';

const browser = await chromium.launch(), tab = await browser.newPage({ viewport: { width: 1200, height: 900 } }), errors = [];
tab.on('pageerror', (e) => errors.push(e.message));
await tab.setContent('<html lang="vi"><body style="margin:0"><canvas id="c" width="1200" height="900"></canvas></body></html>');
for (const f of ['chip-kit.js', 'chip-zoo/core.js', 'chip-zoo/art.js']) await tab.addScriptTag({ content: readFileSync(`public/g/${f}`, 'utf8') });
await tab.evaluate(() => {
    const g = document.getElementById('c').getContext('2d'), A = window.ZooArt, sky = g.createLinearGradient(0, 0, 0, 520);
    sky.addColorStop(0, '#8fd0ee'); sky.addColorStop(1, '#e6f4ee'); g.fillStyle = sky; g.fillRect(0, 0, 1200, 900); g.fillStyle = '#c8cf7c'; g.beginPath(); g.ellipse(600, 640, 900, 230, 0, 0, 7); g.fill(); g.fillStyle = '#eccb78'; g.beginPath(); g.ellipse(600, 860, 1000, 330, 0, 0, 7); g.fill();
    const put = (k, x, y, z, more = {}) => { g.save(); g.translate(x, y); g.scale(z, z); A.draw(g, { k, x, y, v: 0, ...more }, 'savanna'); g.restore(); };
    put('acacia', 1040, 560, 2.5); put('elephant', 250, 620, 2.9); put('giraffe', 930, 700, 3.1, { f: -1 }); put('zebra', 1070, 800, 2.6, { f: -1 }); put('flamingo', 80, 800, 2.6);
    put('adult', 330, 800, 2.6, { v: 37 }); put('hood', 800, 820, 2.7, { v: 3, f: -1 });
    put('chip', 580, 800, 6.4); put('bush', 500, 890, 4.6); put('bush', 730, 900, 3.4); put('kid', 200, 890, 2.9, { v: 53 }); put('adult', 1000, 900, 2.7, { v: 111 });
});
const shot = await tab.screenshot(); await browser.close(); if (errors.length) throw new Error(errors.join('\n'));
const base = 'public/g/covers/chip-zoo';
await sharp(shot).resize(600, 450).png({ palette: true, colours: 256, quality: 100, dither: 0.8, effort: 10 }).toFile(`${base}.png`);
await sharp(shot).resize(600, 450).webp({ quality: 84 }).toFile(`${base}.webp`);
await sharp(shot).resize(320, 240).webp({ quality: 78 }).toFile(`${base}-320.webp`);
console.log('cover done');
