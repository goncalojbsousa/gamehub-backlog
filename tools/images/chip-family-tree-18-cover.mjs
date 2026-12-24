// Ảnh bìa "Chip tập gọi tên gia phả 18 đời", vẽ bằng chính hình của game (public/g/chip-family-tree-18/art.js), không chữ.
//   node tools/images/chip-family-tree-18-cover.mjs
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import sharp from 'sharp';

const DIR = 'public/g/chip-family-tree-18/', face = `data:image/svg+xml;base64,${readFileSync(DIR + 'chip.svg').toString('base64')}`;
const browser = await chromium.launch(), tab = await browser.newPage({ viewport: { width: 1200, height: 900 } }), errors = [];
tab.on('pageerror', (e) => errors.push(e.message));
await tab.setContent(`<style>body{margin:0;overflow:hidden}div{position:absolute}svg{display:block;width:100%;height:100%}.l{filter:drop-shadow(0 0 34px #ffd884)}</style><div id="s"></div><div id="a" style="inset:0"></div><script>${readFileSync(DIR + 'art.js', 'utf8')}</script>`);
await tab.evaluate((face) => {
    const spots = [[340, 190, -1], [860, 250, 1], [330, 430, -1], [870, 500, 1], [380, 700, -1], [850, 745, 1]].map(([x, y, side]) => ({ x, y: y - 90, side }));
    document.getElementById('s').innerHTML = FamilyArt.scene(1200, 900, 600, 560, spots, 2.7);
    const put = (html, x, y, w, h, cls) => { const d = document.createElement('div'); d.className = cls || ''; d.style.cssText = `left:${x - w / 2}px;top:${y}px;width:${w}px;height:${h}px`; d.innerHTML = html; document.getElementById('a').appendChild(d); };
    spots.forEach((s) => put(FamilyArt.lantern(true), s.x, s.y - 6, 172, 215, 'l'));
    put(`<img src="${face}" width="440" height="440">`, 600, 330, 440, 440);
    put(FamilyArt.pair('#c8413a', '#2b2a66'), 130, 640, 250, 208); put(FamilyArt.pair('#e0843e', '#7a4a86'), 1075, 640, 250, 208);
}, face);
await tab.waitForTimeout(300);
const shot = await tab.screenshot(); await browser.close(); if (errors.length) throw new Error(errors.join('\n'));
const base = 'public/g/covers/chip-family-tree-18';
await sharp(shot).resize(600, 450).png({ palette: true, colours: 200, quality: 100, dither: 0.3, effort: 10 }).toFile(`${base}.png`);
await sharp(shot).resize(600, 450).webp({ quality: 80 }).toFile(`${base}.webp`);
await sharp(shot).resize(320, 240).webp({ quality: 80 }).toFile(`${base}-320.webp`);
console.log('cover done');
