// Ảnh bìa Chip Thả Ghim Trái Đất: quả địa cầu tô từ bản đồ của game, Chip và chiếc ghim.
//   node tools/images/earth-pin-cover.mjs
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { chromium } from 'playwright';
import sharp from 'sharp';

const DIR = 'public/g/earth-pin/', A = createRequire(import.meta.url)('../../' + DIR + 'art.js'), b64 = (f, t) => `data:${t};base64,${readFileSync(f).toString('base64')}`;
const W = 1200, H = 900, R = 430, CX = 600, CY = 520;
// The game's own land shapes on a globe seen from above the East Sea, painted with the game's ground.
const src = await sharp(DIR + 'map/ground-fine.webp').raw().toBuffer({ resolveWithObject: true });
const browser = await chromium.launch(), tab = await browser.newPage({ viewport: { width: W, height: H } });
await tab.setContent(`<canvas id="m" width="2048" height="1305"></canvas><script>${readFileSync(DIR + 'map/coast.js', 'utf8')}</script>`);
const mask = Buffer.from(await tab.evaluate(() => {
    const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', c = document.getElementById('m').getContext('2d'), D = 180 / Math.PI, Y = (l) => D * 1.25 * Math.asinh(Math.tan(0.8 * l / D)), T = Y(84);
    c.fillStyle = '#fff'; c.beginPath();
    for (const s of EarthMap.land.split(' ')) { let k = 0, x = 0, y = 0, f = true; const n = () => { let v = 0, b = 0, d; do { d = ABC.indexOf(s[k++]); v |= (d & 31) << b; b += 5; } while (d & 32); return v & 1 ? -(v + 1) / 2 : v / 2; }; while (k < s.length) { x += n(); y += n(); const X = (x / 100 + 180) / 360 * 2048, Z = (T - Y(Math.max(-89, y / 100))) / (2 * T) * 1305; f ? c.moveTo(X, Z) : c.lineTo(X, Z); f = false; } c.closePath(); }
    c.fill('evenodd'); const p = c.getImageData(0, 0, 2048, 1305).data, o = new Array(2048 * 1305); for (let i = 0; i < o.length; i++) o[i] = p[i * 4 + 3]; return o;
}));
const soft = await sharp(mask, { raw: { width: 2048, height: 1305, channels: 1 } }).blur(7).greyscale().raw().toBuffer();
const D = 180 / Math.PI, MY = (l) => D * 1.25 * Math.asinh(Math.tan(0.8 * l / D)), TOP = MY(84), px = Buffer.alloc(W * H * 4), lat0 = 14 / D, lon0 = 104 / D;
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const u = (x - CX) / R, v = (CY - y) / R, q = u * u + v * v; if (q > 1) continue;
    const w = Math.sqrt(1 - q), lat = Math.asin(v * Math.cos(lat0) + w * Math.sin(lat0)), lon = ((lon0 + Math.atan2(u, w * Math.cos(lat0) - v * Math.sin(lat0))) * D + 540) % 360 / 360, my = (TOP - MY(Math.max(-83.9, Math.min(83.9, lat * D)))) / (2 * TOP);
    const mi = Math.min(1304, Math.floor(my * 1305)) * 2048 + Math.min(2047, Math.floor(lon * 2048)), si = (Math.min(src.info.height - 1, Math.floor(my * src.info.height)) * src.info.width + Math.min(src.info.width - 1, Math.floor(lon * src.info.width))) * 3;
    const land = Math.min(1, mask[mi] / 255), glow = soft[mi] / 255, sea = [46 + 90 * glow, 158 + 60 * glow, 214 + 30 * glow], light = Math.min(1.08, 0.62 + 0.5 * Math.max(0, w * 0.8 - u * 0.35 + v * 0.42)), edge = Math.min(1, (1 - Math.sqrt(q)) * R / 1.5);
    for (let c = 0; c < 3; c++) px[(y * W + x) * 4 + c] = Math.max(0, Math.min(255, (src.data[si + c] * land + sea[c] * (1 - land)) * light)); px[(y * W + x) * 4 + 3] = 255 * edge;
}
const globe = (await sharp(px, { raw: { width: W, height: H, channels: 4 } }).png().toBuffer()).toString('base64');
const pin = '<svg viewBox="0 0 52 68" width="100%" height="100%"><path d="M26 66Q4 40 4 25A22 22 0 0 1 48 25Q48 40 26 66Z" fill="#e8553a" stroke="#1e1b4b" stroke-width="2.2"/><circle cx="26" cy="24" r="15" fill="#fffaf0"/><path d="M26 12l3.6 7.4 8.1 1.1-5.9 5.7 1.4 8.100L26 30.500l-7.2 3.8 1.4-8.1-5.9-5.7 8.1-1.100Z" fill="#ffc52e" stroke="#a86f00" stroke-width="1.4"/></svg>';
const life = (k, x, y, s, flip) => `<svg style="position:absolute;left:0;top:0" width="${W}" height="${H}">${A.creature(k, x, y, s, flip)}</svg>`;
await tab.setContent(`<body style="margin:0;width:${W}px;height:${H}px;overflow:hidden;position:relative;background:radial-gradient(circle at 50% 55%,#ffe9a8 0,#ffc861 38%,#ff9d5c 100%)">
<img src="data:image/png;base64,${globe}" style="position:absolute;left:0;top:0;filter:drop-shadow(0 18px 30px rgba(120,50,10,.45))">
<div style="position:absolute;left:${CX - R}px;top:${CY - R}px;width:${2 * R}px;height:${2 * R}px;border-radius:50%;box-shadow:inset 0 0 0 7px rgba(255,255,255,.35)"></div>
${life('elephant', 960, 872, 3.7)}${life('puffin', 1040, 330, 2.9)}${life('butterfly', 170, 190, 4)}
<div style="position:absolute;left:478px;top:48px;width:352px;height:460px;transform:rotate(7deg);filter:drop-shadow(0 16px 14px rgba(20,30,70,.45))">${pin}</div>
<img src="${b64(DIR + 'chip.svg', 'image/svg+xml')}" style="position:absolute;left:40px;top:385px;width:540px;filter:drop-shadow(0 12px 14px rgba(20,30,70,.4))">`);
await tab.waitForTimeout(400); const shot = await tab.screenshot(); await browser.close();
const base = 'public/g/covers/earth-pin';
await sharp(shot).resize(600, 450).png({ palette: true, colours: 256, quality: 100, dither: 0.6, effort: 10 }).toFile(`${base}.png`);
await sharp(shot).resize(600, 450).webp({ quality: 80 }).toFile(`${base}.webp`);
await sharp(shot).resize(320, 240).webp({ quality: 80 }).toFile(`${base}-320.webp`);
console.log('cover done');
