// Ảnh bìa Chip chinh phục tháp cao nhất Thế Giới, vẽ bằng chính hình của game (public/g/chip-tallest-tower/art.js).
//   node tools/images/chip-tallest-tower-cover.mjs
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import sharp from 'sharp';

const DIR = 'public/g/chip-tallest-tower/', browser = await chromium.launch(), tab = await browser.newPage({ viewport: { width: 1200, height: 900 } }), errors = [];
tab.on('pageerror', (e) => errors.push(e.message));
await tab.setContent(`<body style="margin:0;overflow:hidden"><canvas id="c" width="1200" height="900"></canvas><div style="position:absolute;left:30px;bottom:-46px;width:520px;filter:drop-shadow(0 16px 18px rgba(20,20,60,.45))">${readFileSync(DIR + 'chip.svg', 'utf8').replace('width="400" height="400"', 'width="520" height="563"')}</div></body>`);
for (const f of ['core.js', 'art.js']) await tab.addScriptTag({ content: readFileSync(DIR + f, 'utf8') });
await tab.evaluate(() => {
    const g = document.getElementById('c').getContext('2d'), v = { x: 420, y: 20, w: 720, h: 890 };
    TowerArt.site(g, 1200, 900, v, { mood: 'dusk', built: 0.79, clad: 0.79, spire: 1, lights: 0.55, fat: 1.5, t: 0.5 }); TowerArt.twinkle(g, v, 2.2);
    // Mũ bảo hộ của Chip.
    const s = document.querySelector('svg'); s.insertAdjacentHTML('beforeend', '<g stroke="#1E1B4B" stroke-width="3.2" stroke-linejoin="round"><path d="M62 50C62 24 78 12 100 12C122 12 138 24 138 50Z" fill="#FFC53D"/><path d="M92 12.500Q100 9 108 12.500L108 40L92 40Z" fill="#FFE08A"/><path d="M52 50Q100 38 148 50Q150 58 144 58Q100 47 56 58Q50 58 52 50Z" fill="#F5A800"/></g>');
});
const shot = await tab.screenshot(); await browser.close(); if (errors.length) throw new Error(errors.join('\n'));
const base = 'public/g/covers/chip-tallest-tower';
await sharp(shot).resize(600, 450).png({ palette: true, colours: 160, quality: 100, dither: 0.3, effort: 10 }).toFile(`${base}.png`);
await sharp(shot).resize(600, 450).webp({ quality: 80 }).toFile(`${base}.webp`);
await sharp(shot).resize(320, 240).webp({ quality: 78 }).toFile(`${base}-320.webp`);
console.log('cover done');
