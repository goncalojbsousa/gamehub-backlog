// Ảnh bìa Chip Thám Tử Qua Sông, vẽ bằng chính hình của game (public/g/river-detective/art.js).
//   node tools/images/river-detective-cover.mjs
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import sharp from 'sharp';

const DIR = 'public/g/river-detective/', inline = (s) => s.replace(/href="(\w+\.svg)"/g, (_, f) => `href="data:image/svg+xml;base64,${readFileSync(DIR + f).toString('base64')}"`);
const browser = await chromium.launch(), tab = await browser.newPage({ viewport: { width: 1200, height: 900 } }), errors = [];
tab.on('pageerror', (e) => errors.push(e.message));
await tab.setContent(`<body style="margin:0"><canvas id="c" width="1200" height="900"></canvas><div id="a"></div><script>${readFileSync(DIR + 'art.js', 'utf8')}</script>`);
const parts = await tab.evaluate(() => {
    RiverArt.land(document.getElementById('c').getContext('2d'), 'morning', 1200, 900, { farTop: 250, farEdge: 350, nearEdge: 880 }, 2.7);
    const boat = { x: 60, y: 480, w: 1080, h: 405 }, box = (svg, x, y, w, h) => `<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px"><style>svg{width:100%;height:100%;display:block}</style>${svg}</div>`;
    return box(RiverArt.boatBack(), boat.x, boat.y, boat.w, boat.h) + ['wolf', 'chip', 'goat', 'panda'].map((a, i) => { const h = a === 'chip' ? 590 : 480, w = h / 1.3625; return [a === 'chip' ? 1 : 0, box(RiverArt.svg(a), [90, 290, 605, 800][i], 725 - h, w, h)]; }).sort((p, q) => p[0] - q[0]).map((p) => p[1]).join('') + box(RiverArt.boatFront(), boat.x, boat.y, boat.w, boat.h);
});
await tab.evaluate((html) => { document.getElementById('a').innerHTML = html; }, inline(parts)); await tab.waitForTimeout(400);
const shot = await tab.screenshot(); await browser.close(); if (errors.length) throw new Error(errors.join('\n'));
const base = 'public/g/covers/river-detective';
await sharp(shot).resize(600, 450).png({ palette: true, colours: 256, quality: 100, dither: 0.4, effort: 10 }).toFile(`${base}.png`);
await sharp(shot).resize(600, 450).webp({ quality: 78 }).toFile(`${base}.webp`);
await sharp(shot).resize(320, 240).webp({ quality: 78 }).toFile(`${base}-320.webp`);
console.log('cover done');
