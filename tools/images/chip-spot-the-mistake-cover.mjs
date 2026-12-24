// Ảnh bìa "Chip soi chỗ sai", vẽ bằng chính mô hình của game (public/g/chip-spot-the-mistake), không chữ.
//   node tools/images/chip-spot-the-mistake-cover.mjs
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import sharp from 'sharp';

const G = 'public/g/', js = (f) => readFileSync(G + f, 'utf8'), uri = (f) => `data:image/svg+xml;base64,${readFileSync(f).toString('base64')}`;
const browser = await chromium.launch(), tab = await browser.newPage({ viewport: { width: 1200, height: 900 } }), errors = [];
tab.on('pageerror', (e) => errors.push(e.message));
await tab.setContent(`<style>body{margin:0;overflow:hidden;background:radial-gradient(60% 50% at 45% 50%,#ffffffcc,#fff0),linear-gradient(#7cc8ee,#d5eef3 60%,#f6e7bd)}#s{position:absolute;inset:0}#s canvas{position:absolute;inset:0;width:100%;height:100%}img,svg{position:absolute}</style><div id="s"></div>`);
await tab.addScriptTag({ content: js('vendor/three-r128.min.js') }); await tab.addScriptTag({ content: js('chip-spot-the-mistake/models.js') });
// Trang trống không tải được tệp: đưa three.js sẵn có cho view.js thay vì để nó tự tải.
await tab.addScriptTag({ content: js('chip-spot-the-mistake/view.js').replace("s.src = '../vendor/three-r128.min.js';", 's.src = "data:text/javascript,0";') });
const ear = await tab.evaluate(async () => {
    const v = SpotView(document.getElementById('s'), { live: () => false, tap() {} }); v.resize(); v.show(SpotModels.build('junglefowl', ['ears', 'teeth', 'webbed'])); v.home(-0.75, 0.16); v.upgrade();
    for (let i = 0; i < 40; i++) { await new Promise((r) => setTimeout(r, 25)); v.zoom(i === 5 ? 1.42 : 1); v.shift(-130, 62); v.frame(0.05); }
    if (v.mode !== '3d') throw new Error('cover needs WebGL'); return v.spot('ears');
});
await tab.evaluate(({ ear, chip }) => {
    const r = 150, x = ear.x + 30, y = ear.y + 18;
    document.body.insertAdjacentHTML('beforeend', `<svg style="inset:0" width="1200" height="900"><g fill="none" stroke-linecap="round"><path d="M${x + r * 0.74} ${y + r * 0.74}L${x + r * 1.5} ${y + r * 1.5}" stroke="#22384a" stroke-width="54"/><path d="M${x + r * 0.95} ${y + r * 0.95}L${x + r * 1.5} ${y + r * 1.5}" stroke="#d9533f" stroke-width="32"/><circle cx="${x}" cy="${y}" r="${r}" fill="#ffffff38" stroke="#22384a" stroke-width="34"/><circle cx="${x}" cy="${y}" r="${r}" stroke="#ffc94d" stroke-width="17"/><path d="M${x - r * 0.62} ${y - r * 0.38}A${r * 0.74} ${r * 0.74} 0 0 1 ${x - r * 0.18} ${y - r * 0.72}" stroke="#fff" stroke-width="13"/></g></svg><img src="${chip}" style="right:4px;bottom:-26px;height:470px">`);
}, { ear, chip: uri('public/brand/chip-fox/chip-think.svg') });
await tab.waitForTimeout(300);
const shot = await tab.screenshot(); await browser.close(); if (errors.length) throw new Error(errors.join('\n'));
const base = 'public/g/covers/chip-spot-the-mistake';
await sharp(shot).resize(600, 450).png({ palette: true, colours: 200, quality: 100, dither: 0.3, effort: 10 }).toFile(`${base}.png`);
await sharp(shot).resize(600, 450).webp({ quality: 80 }).toFile(`${base}.webp`);
await sharp(shot).resize(320, 240).webp({ quality: 80 }).toFile(`${base}-320.webp`);
console.log('cover done');
