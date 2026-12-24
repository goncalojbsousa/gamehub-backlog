// Ảnh bìa Chip tìm hiểu Thoát Vị, vẽ bằng chính hình của game (public/g/chip-spine-disc/art.js) và Chip trong bộ khung (chip-kit.js).
//   node tools/images/chip-spine-disc-cover.mjs
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import sharp from 'sharp';

const browser = await chromium.launch(), tab = await browser.newPage({ viewport: { width: 1200, height: 900 } }), errors = [];
tab.on('pageerror', (e) => errors.push(e.message));
const art = readFileSync('public/g/chip-spine-disc/art.js', 'utf8'), kit = readFileSync('public/g/chip-kit.js', 'utf8'), wave = JSON.parse(/"wave": (".*?[^\\]")(?:,|\s*\n)/.exec(kit)[1]);
await tab.setContent(`<body style="margin:0;position:relative"><canvas id="c" width="1200" height="900"></canvas><div style="position:absolute;left:770px;top:530px;width:330px;filter:drop-shadow(0 12px 10px rgba(43,58,85,.3))">${wave}</div><script>${art}</script>`);
await tab.evaluate(() => {
    const g = document.getElementById('c').getContext('2d'), A = window.SpineArt; A.place(g, 1200, 900, 800, 6.4, 'street', 9);
    g.fillStyle = 'rgba(43,58,85,.14)'; g.beginPath(); g.ellipse(350, 806, 210, 24, 0, 0, 7); g.fill();
    A.person(g, 350, 800, 8.2, { ...A.POSE.knees, x: -4 }, 'lan', { t: 0, box: 1, spot: 1 });
    // Kính lúp phóng to đĩa đệm
    g.save(); g.shadowColor = 'rgba(43,58,85,.35)'; g.shadowBlur = 40; g.shadowOffsetY = 14; g.fillStyle = '#ffffff'; g.beginPath(); g.arc(880, 290, 262, 0, 7); g.fill(); g.restore();
    g.save(); g.beginPath(); g.arc(880, 290, 240, 0, 7); g.clip(); g.fillStyle = '#dfeaf8'; g.fillRect(600, 30, 560, 560); g.translate(590, 30); A.spine(g, 580, 500, { load: 0.04, water: 100, flex: 0, flow: 1, t: 0.4 }); g.restore();
});
await tab.waitForTimeout(300);
const shot = await tab.screenshot(); await browser.close(); if (errors.length) throw new Error(errors.join('\n'));
const base = 'public/g/covers/chip-spine-disc';
await sharp(shot).resize(600, 450).png({ palette: true, colours: 256, quality: 100, dither: 0.8, effort: 10 }).toFile(`${base}.png`);
await sharp(shot).resize(600, 450).webp({ quality: 84 }).toFile(`${base}.webp`);
await sharp(shot).resize(320, 240).webp({ quality: 78 }).toFile(`${base}-320.webp`);
console.log('cover done');
