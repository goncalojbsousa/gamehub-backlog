// Ảnh bìa Chip Tìm Đồ Bằng Tiếng Anh, vẽ bằng chính hình của game (public/g/english-hunt/art.js).
//   node tools/images/english-hunt-cover.mjs
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { chromium } from 'playwright';
import sharp from 'sharp';

const require = createRequire(import.meta.url), A = require('../../public/g/english-hunt/art.js'), chip = readFileSync('docs/brand/chip-fox/chip-chi-duong.svg', 'utf8').replace(/ width="400" height="400"/, '');
const put = (id, look, x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})">${A.size(id)[2](look)}</g>`;
const scene = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900" width="1200" height="900">${A.OPEN}${`<g transform="scale(1.5)">${A.BACK.kitchen(330, 'l')}</g>`}
${put('window', '', 250, 372, 1.55)}${put('shelf', '', 880, 262, 1.5)}${put('cup', 'blue', 690, 262, 1.7)}${put('plate', '', 860, 262, 1.6)}
${put('table', '', 600, 1130, 2.9)}${put('spoon', '', 1090, 590, 1.7)}${put('bread', '', 150, 585, 2)}
<g transform="translate(850 400) scale(1.22)"><path d="M120 128L214 226" stroke-width="62"/><path d="M120 128L214 226" stroke-width="42" stroke="#ef4f5f"/><circle r="172" fill="#5b3fc4" stroke-width="9"/><circle r="146" fill="#e9f8ff" stroke-width="7"/>${put('apple', 'red', 0, 108, 2.55)}<path d="M-112 -50Q-92 -100 -46 -118" fill="none" stroke="#fff" stroke-width="16"/></g></g></svg>`;
const browser = await chromium.launch(), tab = await browser.newPage({ viewport: { width: 1200, height: 900 } });
await tab.setContent(`<body style="margin:0;overflow:hidden"><div style="position:absolute">${scene}</div><div style="position:absolute;left:20px;top:215px;width:720px"><style>#c svg{width:100%;height:auto;display:block}</style><div id="c">${chip}</div></div></body>`);
const shot = await tab.screenshot(); await browser.close();
const base = 'public/g/covers/english-hunt';
await sharp(shot).resize(600, 450).png({ palette: true, colours: 256, quality: 100, dither: 0.3, effort: 10 }).toFile(`${base}.png`);
await sharp(shot).resize(600, 450).webp({ quality: 80 }).toFile(`${base}.webp`);
await sharp(shot).resize(320, 240).webp({ quality: 80 }).toFile(`${base}-320.webp`);
console.log('cover done');
