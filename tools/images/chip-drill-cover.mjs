// Ảnh bìa "Chip Khoan Lòng Đất", vẽ bằng chính hình của game (public/g/chip-drill/art.js), không chữ.
//   node tools/images/chip-drill-cover.mjs
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import sharp from 'sharp';

const browser = await chromium.launch(), tab = await browser.newPage({ viewport: { width: 1200, height: 900 } }), errors = [];
tab.on('pageerror', (e) => errors.push(e.message));
await tab.setContent(`<style>body{margin:0;overflow:hidden}</style><canvas id="c" width="1200" height="900"></canvas><script>${readFileSync('public/g/chip-drill/art.js', 'utf8')}</script>`);
await tab.evaluate(() => {
    const c = document.getElementById('c').getContext('2d'), s = 200;
    c.fillStyle = '#2a1d45'; c.fillRect(0, 0, 1200, 900);
    ['soil', 'soil', 'sandstone', 'slate', 'granite'].forEach((layer, row) => {
        for (let x = 0; x < 6; x++) {
            const open = row === 0 || (x === 2 && row < 3);
            const ore = { '2,4': 'quartz', '3,1': 'hematite', '4,5': 'gold', '4,1': 'pyrite', '1,4': 'gypsum' }[row + ',' + x];
            DrillArt.tile(c, layer, open ? { open: true } : ore ? { ore } : (row * 5 + x) % 7 === 3 ? { rock: true } : {}, x * s, row * s - 60, s, row * 6 + x + 1);
        }
    });
    c.fillStyle = '#7fc8ee'; c.fillRect(0, 0, 1200, 140); c.fillStyle = '#5cbf5a'; c.fillRect(0, 118, 1200, 26);
    DrillArt.chip(c, 500, 450, 430, 'down', 0.2);
});
await tab.waitForTimeout(200);
const shot = await tab.screenshot(); await browser.close(); if (errors.length) throw new Error(errors.join('\n'));
const base = 'public/g/covers/chip-drill';
await sharp(shot).resize(600, 450).png({ palette: true, colours: 200, quality: 100, dither: 0.3, effort: 10 }).toFile(`${base}.png`);
await sharp(shot).resize(600, 450).webp({ quality: 80 }).toFile(`${base}.webp`);
await sharp(shot).resize(320, 240).webp({ quality: 80 }).toFile(`${base}-320.webp`);
console.log('cover done');
