// Ảnh bìa Chip Chia Phần và Chip Đoán Con Gì, vẽ bằng chính hình của game (public/g/fair-slice, public/g/animal-guess).
//   node tools/images/edu-games-covers.mjs
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import sharp from 'sharp';

const read = (f) => readFileSync('public/g/' + f, 'utf8'), chip = 'data:image/svg+xml;base64,' + Buffer.from(read('fair-slice/chip.svg')).toString('base64');
const browser = await chromium.launch(), errors = [];
async function shoot(name, scripts, html, paint) {
    const tab = await browser.newPage({ viewport: { width: 1200, height: 900 } }); tab.on('pageerror', (e) => errors.push(e.message));
    await tab.setContent(`<style>body{margin:0;overflow:hidden}svg{width:100%;height:100%;display:block}.a{position:absolute}</style>${html}${scripts.map((s) => `<script>${read(s)}</script>`).join('')}`);
    await tab.evaluate(paint); await tab.waitForTimeout(300); const shot = await tab.screenshot(), base = `public/g/covers/${name}`; await tab.close();
    await sharp(shot).resize(600, 450).png({ palette: true, colours: 256, quality: 100, dither: 0.4, effort: 10 }).toFile(`${base}.png`);
    await sharp(shot).resize(600, 450).webp({ quality: 80 }).toFile(`${base}.webp`);
    await sharp(shot).resize(320, 240).webp({ quality: 80 }).toFile(`${base}-320.webp`);
}
await shoot('fair-slice', ['fair-slice/core.js', 'fair-slice/art.js'], `<canvas id="c" width="1200" height="900"></canvas><img class="a" src="${chip}" style="left:30px;bottom:-60px;width:520px">`, () => {
    const c = document.getElementById('c').getContext('2d'), P = SliceCore, A = SliceArt; A.table(c, 1200, 900, 690, 400, 480);
    c.save(); c.translate(720, 380); P.pieces('pizza', [{ x: 0, y: 0, a: 0.5 }, { x: 0, y: 0, a: 0.5 + Math.PI / 2 }]).forEach((p, i) => { const m = p.pts.reduce((s, q) => [s[0] + q[0] / p.pts.length, s[1] + q[1] / p.pts.length], [0, 0]), l = Math.hypot(m[0], m[1]); A.piece(c, 'pizza', P.FOODS.pizza.pts, p.pts, 0, 335, m[0] / l * (i === 1 ? 0.3 : 0.07), m[1] / l * (i === 1 ? 0.3 : 0.07), i === 1 ? 0.06 : 0, i === 1 ? '#ffd84a' : null); }); c.restore();
});
await shoot('animal-guess', ['animal-guess/art.js'], `<body style="background:linear-gradient(180deg,#c9ecff,#a9dd8c)"><div id="b"></div><img class="a" src="${chip}" style="left:330px;top:250px;width:540px">`, () => {
    const spots = [['saola', 20, 20, 330], ['octopus', 850, 30, 330], ['frog', 20, 560, 330], ['clownfish', 850, 560, 330], ['elephant', 435, -20, 330]];
    document.getElementById('b').innerHTML = spots.map(([k, x, y, s]) => `<div class="a" style="left:${x}px;top:${y}px;width:${s}px;height:${s}px;background:#fff;border-radius:70px;box-shadow:0 14px 0 rgba(30,42,74,.18);padding:22px;box-sizing:border-box">${GuessArt.svg(k)}</div>`).join('');
});
await browser.close(); if (errors.length) throw new Error(errors.join('\n')); console.log('covers done');
