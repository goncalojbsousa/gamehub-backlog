// Ảnh bìa Chip Lai Giống Lúa, vẽ bằng chính hình của game (public/g/rice-breeder/art.js), không chữ.
//   node tools/images/rice-breeder-cover.mjs
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import sharp from 'sharp';

const DIR = 'public/g/rice-breeder/', face = `data:image/svg+xml;base64,${readFileSync(DIR + 'chip.svg').toString('base64')}`;
const browser = await chromium.launch(), tab = await browser.newPage({ viewport: { width: 1200, height: 900 } }), errors = [];
tab.on('pageerror', (e) => errors.push(e.message));
await tab.setContent(`<style>body{margin:0}#land{position:absolute;left:-90px;top:0;width:1380px;height:900px}.it{position:absolute}.it svg,.it img{width:100%;height:100%;display:block;filter:drop-shadow(0 14px 0 rgba(20,50,30,.28))}</style><canvas id="land"></canvas><script>${readFileSync(DIR + 'art.js', 'utf8')}</script>`);
await tab.evaluate(async (face) => {
    const A = BreederArt, s = A.Scene(document.getElementById('land')), f = (kind) => ({ kind, days: 8, fit: 1, early: false, rest: false, on: false });
    s.size(60); s.draw([f('fair'), f('fair'), f('fair')], 0.93, 1);
    const put = (html, x, y, w, turn = 0) => { const d = document.createElement('div'); d.className = 'it'; d.style.cssText = `left:${x}px;top:${y}px;width:${w}px;transform:rotate(${turn}deg)`; d.innerHTML = html; document.body.appendChild(d); };
    put(A.bag([['U', 1]]), 610, 420, 290, -9); put(A.bag([['F', 1]]), 900, 440, 280, 10); put(A.bag([['A', 0.5], ['U', 0.25], ['F', 0.25]]), 735, 480, 345);
    put(A.sign('sub'), 610, 385, 130, -9); put(A.sign('salt'), 1055, 390, 130, 10); put(`<img src="${face}">`, 25, 285, 590, -3);
    await Promise.all([...document.images].map((i) => i.decode()));
}, face);
const shot = await tab.screenshot(); await browser.close(); if (errors.length) throw new Error(errors.join('\n'));
const base = 'public/g/covers/rice-breeder';
await sharp(shot).resize(600, 450).png({ palette: true, colours: 200, quality: 95, dither: 0.3, effort: 10 }).toFile(`${base}.png`);
await sharp(shot).resize(600, 450).webp({ quality: 78 }).toFile(`${base}.webp`);
await sharp(shot).resize(320, 240).webp({ quality: 78 }).toFile(`${base}-320.webp`);
console.log('cover done');
