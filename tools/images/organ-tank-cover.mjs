// Ảnh bìa Chip Và Xe Tăng Tí Hon, vẽ bằng chính hình của game (public/g/organ-tank/art.js).
//   node tools/images/organ-tank-cover.mjs
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import sharp from 'sharp';

const dir = 'public/g/organ-tank/', art = readFileSync(dir + 'art.js', 'utf8'), chip = readFileSync(dir + 'chip.svg').toString('base64');
const paint = `
const c = document.getElementById('c').getContext('2d'), A = TankArt, u = 150, at = (x, y, f) => { c.save(); c.translate(x, y); f(); c.restore(); };
const map = ['##...##...#', '##...##...#', '...........', '...........', '...........', '##......###', '...........', '...........', '...........', '...........', '...........', '...........', '...........'];
c.save(); c.translate(-75, -20); A.board(c, 'lungs', map, u); c.restore();
at(150, 510, () => A.draw(c, 'lungs', 380, 'happy'));
at(350, 470, () => A.shield(c, 235, { dir: 'right', hp: 5, of: 5, age: 1 }));
at(610, 480, () => { A.tank(c, 178, { dir: 'right' }); A.driver(c, document.getElementById('i'), -4, 14, 250, {}); });
[[860, 484, 44], [935, 484, 52]].forEach(([x, y, r]) => at(x, y, () => A.draw(c, 'star', r * 1.5)));
at(1075, 478, () => A.draw(c, 'ecoli', 230, 'oops')); at(960, 190, () => A.draw(c, 'flu', 190, 'sly')); at(480, 180, () => A.draw(c, 'pneumo', 200, 'sly')); at(900, 760, () => A.draw(c, 'staph', 215, 'sly')); at(420, 800, () => A.draw(c, 'hpylori', 180, 'sly'));`;
const browser = await chromium.launch();
const tab = await browser.newPage({ viewport: { width: 1200, height: 900 } });
const errors = [];
tab.on('pageerror', (e) => errors.push(e.message));
await tab.setContent(`<body style="margin:0"><canvas id="c" width="1200" height="900"></canvas><img id="i" hidden src="data:image/svg+xml;base64,${chip}"><script>${art}</script>`);
await tab.waitForFunction(() => document.getElementById('i').naturalWidth > 0);
await tab.addScriptTag({ content: paint });
const shot = await tab.screenshot({ clip: { x: 0, y: 0, width: 1200, height: 900 } });
await browser.close();
if (errors.length) throw new Error(errors.join('\n'));
const base = 'public/g/covers/organ-tank';
await sharp(shot).resize(600, 450).png({ palette: true, colours: 256, quality: 100, dither: 0.4, effort: 10 }).toFile(`${base}.png`);
await sharp(shot).resize(600, 450).webp({ quality: 78 }).toFile(`${base}.webp`);
await sharp(shot).resize(320, 240).webp({ quality: 78 }).toFile(`${base}-320.webp`);
console.log('cover done');
