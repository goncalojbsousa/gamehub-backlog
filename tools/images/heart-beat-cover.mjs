// Ảnh bìa Chip Hoà Cùng Nhịp Đập, vẽ bằng chính hình của game (public/g/heart-beat/art.js) và Chip của Game9K.
//   node tools/images/heart-beat-cover.mjs
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import sharp from 'sharp';

const art = readFileSync('public/g/heart-beat/art.js', 'utf8'), chip = readFileSync('public/brand/chip-fox/chip-cheer.svg').toString('base64');
const paint = `
const c = document.getElementById('c').getContext('2d'), A = BeatArt;
let g = c.createLinearGradient(0, 0, 0, 900); g.addColorStop(0, '#fff0dc'); g.addColorStop(1, '#ffb1a6'); c.fillStyle = g; c.fillRect(0, 0, 1200, 900);
[[130, 130, 130], [1080, 170, 170], [90, 760, 180], [1130, 790, 150], [620, 60, 90]].forEach(([x, y, r]) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = 'rgba(255,255,255,.3)'; c.fill(); });
const pipe = (pts, k) => [[150, k[2]], [128, k[1]], [66, k[0]]].forEach(([w, s]) => { c.beginPath(); c.moveTo(pts[0], pts[1]); c.bezierCurveTo(...pts.slice(2)); c.lineWidth = w; c.strokeStyle = s; c.lineCap = 'round'; c.stroke(); });
pipe([-60, 330, 170, 180, 330, 330, 560, 480], ['#e6ccef', '#cfa5de', '#8a55a5']); pipe([640, 480, 860, 330, 960, 200, 1260, 300], ['#ffc2bd', '#ff9d9b', '#d8495f']);
const put = (id, x, y, s, r, o) => { c.save(); c.translate(x, y); c.rotate(r || 0); c.shadowColor = 'rgba(90,31,63,.28)'; c.shadowBlur = 26; c.shadowOffsetY = 14; A.draw(c, id, s, o || { mood: 'happy' }); c.restore(); };
put('cell', 90, 290, 170, -.2, { poor: true, mood: 'happy' }); put('cell', 265, 270, 165, .1, { poor: true, mood: 'happy' });
put('cell', 1110, 268, 200, .1); put('cell', 925, 300, 180, -.15, { mood: 'wow' });
put('pump', 600, 430, 720, 0, { mood: 'happy' });
put('lung', 180, 690, 270, -.08); put('white', 1075, 90, 130, 0);
`;
const browser = await chromium.launch();
const tab = await browser.newPage({ viewport: { width: 1200, height: 900 } }), errors = [];
tab.on('pageerror', (e) => errors.push(e.message));
await tab.setContent(`<body style="margin:0"><canvas id="c" width="1200" height="900"></canvas><img src="data:image/svg+xml;base64,${chip}" style="position:absolute;right:24px;bottom:-14px;height:500px;filter:drop-shadow(0 12px 14px rgba(90,31,63,.3))"><script>${art}</script><script>${paint}</script>`);
await tab.waitForTimeout(300); const shot = await tab.screenshot(); await browser.close();
if (errors.length) throw new Error(errors.join('\n'));
const base = 'public/g/covers/heart-beat';
await sharp(shot).resize(600, 450).png({ palette: true, colours: 160, dither: 0.3, effort: 10 }).toFile(`${base}.png`);
await sharp(shot).resize(600, 450).webp({ quality: 78 }).toFile(`${base}.webp`);
await sharp(shot).resize(320, 240).webp({ quality: 78 }).toFile(`${base}-320.webp`);
console.log('cover done');
