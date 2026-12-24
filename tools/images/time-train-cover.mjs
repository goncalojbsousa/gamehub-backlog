// Ảnh bìa Đoàn Tàu Thời Gian, vẽ bằng chính hình của game (public/g/time-train/art.js), không chữ, không năm.
//   node tools/images/time-train-cover.mjs
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import sharp from 'sharp';

const DIR = 'public/g/time-train/', read = (f) => readFileSync(f, 'utf8'), face = `data:image/svg+xml;base64,${readFileSync(DIR + 'chip.svg').toString('base64')}`;
const browser = await chromium.launch(), tab = await browser.newPage({ viewport: { width: 1200, height: 900 } }), errors = [];
tab.on('pageerror', (e) => errors.push(e.message));
await tab.setContent(`<style>${read('public/g/shell.css')}${read(DIR + 'game.css').replace(/@font-face[^}]+\}/g, '')}*{animation:none!important}body{background:none}.car .win{top:1.3em;height:7.1em}</style><canvas id="c" width="1200" height="900" style="position:absolute;inset:0"></canvas><div id="a" style="position:absolute;inset:0;overflow:hidden"></div><script>${read(DIR + 'art.js')}</script>`);
await tab.evaluate((face) => {
    const g = document.getElementById('c').getContext('2d'), part = (e, x, w) => { const t = document.createElement('canvas'); t.width = w; t.height = 830; const k = t.getContext('2d'); TrainArt.scene(k, e, 0, 0, w, 830, 3); if (e) { const f = k.createLinearGradient(0, 0, 200, 0); f.addColorStop(0, 'rgba(0,0,0,0)'); f.addColorStop(1, '#000'); k.globalCompositeOperation = 'destination-in'; k.fillStyle = f; k.fillRect(0, 0, w, 830); } g.drawImage(t, x, 0); };
    part(0, -260, 980); part(2, 540, 1000); TrainArt.track(g, 0, 828, 1200, 50, 2.6);
    const put = (html, x, w, route) => { const d = document.createElement('div'); d.className = `car r-${route}`; d.style.cssText = `left:${x}px;top:${832 - w * 1.14}px;width:${w}px;height:${w * 1.14}px;font-size:${w / 10}px`; d.innerHTML = `<div class="in">${html}</div>`; document.getElementById('a').appendChild(d); return d; };
    put(TrainArt.wagon('world') + '<div class="win">' + TrainArt.pic('great-pyramid') + '</div>', -205, 400, 'world'); put(TrainArt.wagon('sci') + '<div class="win">' + TrainArt.pic('balloon') + '</div>', 215, 400, 'sci');
    put(TrainArt.engine(face), 610, 590, 'vn').classList.add('loco');
    [[985, 215, 34], [930, 150, 46], [850, 90, 58]].forEach((q) => { g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.arc(q[0], q[1], q[2], 0, 7); g.fill(); });
}, face);
await tab.waitForTimeout(400);
const shot = await tab.screenshot(); await browser.close(); if (errors.length) throw new Error(errors.join('\n'));
const base = 'public/g/covers/time-train';
await sharp(shot).resize(600, 450).png({ palette: true, colours: 256, quality: 100, dither: 0.4, effort: 10 }).toFile(`${base}.png`);
await sharp(shot).resize(600, 450).webp({ quality: 80 }).toFile(`${base}.webp`);
await sharp(shot).resize(320, 240).webp({ quality: 80 }).toFile(`${base}-320.webp`);
console.log('cover done');
