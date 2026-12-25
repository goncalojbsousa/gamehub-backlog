// Bản đồ của Chip Thả Ghim Trái Đất (docs/nghiep-vu/106-chip-tha-ghim-trai-dat.md), đóng gói từ Natural Earth (phạm vi công cộng).
//   node tools/games/earth-pin-map.mjs <thư mục chứa tệp Natural Earth>
// Cần: ne_10m_land, ne_10m_minor_islands, ne_50m_lakes, ne_50m_rivers_lake_centerlines (.geojson, kho nvkelso/natural-earth-vector)
// và HYP_50M_SR.tif (kho nvkelso/natural-earth-raster). Chỉ lấy hình tự nhiên: KHÔNG tải, không đọc lớp biên giới nước nào.
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const SRC = process.argv[2], OUT = 'public/g/earth-pin/map/', LAT = 84, DEG = 180 / Math.PI;
if (!SRC) { console.error('Thiếu thư mục nguồn'); process.exit(2); }
const load = (n) => JSON.parse(readFileSync(path.join(SRC, n + '.geojson'), 'utf8')).features;
const Y = (lat) => DEG * 1.25 * Math.asinh(Math.tan(0.8 * lat / DEG)), LATOF = (y) => DEG * 1.25 * Math.atan(Math.sinh(0.8 * y / DEG)), TOP = Y(LAT);

// ─── Lines: simplified more far from Vietnam than near it ───
const nearVN = ([x, y]) => x > 98 && x < 120 && y > 4 && y < 25;
function simplify(pts, tol) {
    const keep = new Uint8Array(pts.length), stack = [[0, pts.length - 1]]; keep[0] = keep[pts.length - 1] = 1;
    while (stack.length) {
        const [a, b] = stack.pop(), [ax, ay] = pts[a], [bx, by] = pts[b], dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy; let far = -1, most = 0;
        for (let i = a + 1; i < b; i++) {
            const [px, py] = pts[i], t = l ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l)) : 0, k = Math.cos(py / DEG) * 0.6 + 0.4;
            const d = Math.hypot((px - ax - t * dx) * k, py - ay - t * dy) / (nearVN(pts[i]) ? 0.16 : 1); if (d > most) { most = d; far = i; }
        }
        if (most > tol) { keep[far] = 1; stack.push([a, far], [far, b]); }
    }
    return pts.filter((_, i) => keep[i]);
}
function ring(pts, tol) { // a closed ring is cut at its farthest point, so both halves keep their shape
    let far = 0, most = 0; pts.forEach((p, i) => { const d = Math.hypot(p[0] - pts[0][0], p[1] - pts[0][1]); if (d > most) { most = d; far = i; } });
    return simplify(pts.slice(0, far + 1), tol).concat(simplify(pts.slice(far), tol).slice(1));
}
const area = (r) => Math.abs(r.reduce((s, [x, y], i) => { const [u, v] = r[(i + 1) % r.length]; return s + x * v - u * y; }, 0) / 2);
const polys = (f) => f.flatMap(({ geometry: g }) => !g ? [] : g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : []);
const box = (r) => [Math.min(...r.map((p) => p[0])), Math.min(...r.map((p) => p[1])), Math.max(...r.map((p) => p[0])), Math.max(...r.map((p) => p[1]))];
// Two archipelagos of Viet Nam: every islet Natural Earth has is kept, however small.
const HOANG_SA = [110.9, 15.6, 113.1, 17.3], TRUONG_SA = [111.3, 6.8, 116.2, 12.1], inside = (r, b) => r[0][0] > b[0] && r[0][0] < b[2] && r[0][1] > b[1] && r[0][1] < b[3];
const SMALL_BUT_ASKED = [[-109.35, -27.12], [142.2, 11.35], [144.8, 13.45], [119.49, -8.55]];
const land = [], seen = new Set();
for (const p of polys([...load('ne_10m_land'), ...load('ne_10m_minor_islands')])) {
    const a = area(p[0]), at = p[0][0], ours = inside(p[0], HOANG_SA) || inside(p[0], TRUONG_SA), key = p[0].slice(0, 2).join(); if (seen.has(key)) continue; seen.add(key);
    const asked = SMALL_BUT_ASKED.some(([x, y]) => Math.hypot(at[0] - x, at[1] - y) < 1.2);
    if (!ours && !asked && a < (nearVN(at) ? 0.0025 : 0.05)) continue;
    p.forEach((r, i) => { if (i && area(r) < 0.2) return; const s = ours || asked ? r : ring(r, 0.07); if (s.length > 3) land.push(s.slice(0, -1)); });
}
const lakes = polys(load('ne_50m_lakes')).filter((p) => area(p[0]) > (nearVN(p[0][0]) ? 0.05 : 0.22)).map((p) => ring(p[0], 0.06).slice(0, -1)).filter((r) => r.length > 3);
const rivers = [], RIVERS = /^(Mekong|Lancang|Red|Sông|Hong|Yuan|Colorado|Orange|Okavango|Cubango|Zambezi)/i;
for (const f of load('ne_50m_rivers_lake_centerlines')) if ((f.properties.scalerank <= 3 || RIVERS.test(f.properties.name || '')) && f.geometry)
    for (const l of f.geometry.type === 'LineString' ? [f.geometry.coordinates] : f.geometry.coordinates) if (l.length > 2) rivers.push(simplify(l, 0.09));
/** Whole hundredths of a degree, each point as the step from the one before; two or more characters of base 64 a number. */
const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const num = (n) => { let v = n < 0 ? -2 * n - 1 : 2 * n, s = ''; do { const d = v & 31; v >>= 5; s += ABC[v ? d | 32 : d]; } while (v); return s; };
const pack = (lists) => lists.map((r) => { let px = 0, py = 0, s = ''; for (const [x, y] of r) { const X = Math.round(x * 100), W = Math.round(y * 100); if (s && X === px && W === py) continue; s += num(X - px) + num(W - py); px = X; py = W; } return s; }).join(' ');
const js = `/** Coasts, lakes and rivers of Chip Thả Ghim Trái Đất, made by tools/games/earth-pin-map.mjs from Natural Earth (public domain, naturalearthdata.com). No country borders. */
(function (root) { var EarthMap = { land: '${pack(land)}', lakes: '${pack(lakes)}', rivers: '${pack(rivers)}' }; if (typeof module !== 'undefined' && module.exports) module.exports = EarthMap; else root.EarthMap = EarthMap; })(typeof window !== 'undefined' ? window : this);
`;
writeFileSync(OUT + 'coast.js', js);
console.log('land', land.length, land.reduce((n, r) => n + r.length, 0), 'lakes', lakes.length, 'rivers', rivers.length, 'kB', (js.length / 1024).toFixed(0));

// ─── The painted ground: Natural Earth's cross-blended relief, in brighter colours ───
const W = 5400, H = 2700, raw = await sharp(path.join(SRC, 'HYP_50M_SR.tif'), { limitInputPixels: false }).resize(W, H).removeAlpha().raw().toBuffer();
const d = (r) => 'M' + r.map(([x, y]) => `${((x + 180) * W / 360).toFixed(1)} ${((90 - y) * H / 180).toFixed(1)}`).join('L') + 'Z';
const mask = await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="100%" height="100%" fill="#000"/><path fill-rule="evenodd" d="${land.map(d).join('')}" fill="#fff"/></svg>`), { limitInputPixels: false, unlimited: true }).greyscale().erode?.(1).raw().toBuffer();
const paint = Buffer.alloc(W * H * 3), clamp = (v) => Math.max(0, Math.min(255, v));
for (let i = 0; i < W * H; i++) {
    let r = raw[i * 3], g = raw[i * 3 + 1], b = raw[i * 3 + 2]; const l = 0.3 * r + 0.59 * g + 0.11 * b, ice = clamp((b - r + 12) * 9) / 255 * clamp((l - 135) * 3) / 255, green = clamp((g - r + 4) * 7) / 255;
    const s = 1.7, L = 138 + (l - 158) * 1.35; // more colour, more relief
    r = L + (r - l) * s + 42 * (1 - green) + 2 * green; g = L + (g - l) * s + 27 * (1 - green) + 34 * green; b = L + (b - l) * s - 32 * (1 - green) - 12 * green;
    const w = 150 + (l - 150) * 1.15; r = r * (1 - ice) + (w + 24) * ice; g = g * (1 - ice) + (w + 32) * ice; b = b * (1 - ice) + (w + 42) * ice;
    paint[i * 3] = clamp(r); paint[i * 3 + 1] = clamp(g); paint[i * 3 + 2] = clamp(b);
}
// Colours run out past the coast, so the crisp drawn coastline never shows a white edge.
const m1 = Buffer.from(mask.map((v) => v > 250 ? 1 : 0)), pre = Buffer.from(paint.map((v, i) => m1[i / 3 | 0] ? v : 0));
const ch = mask.length / (W * H) | 0; if (ch !== 1) throw new Error('mask');
const soft = async (sigma) => [await sharp(pre, { raw: { width: W, height: H, channels: 3 } }).blur(sigma).raw().toBuffer(), await sharp(Buffer.from(m1.map((v) => v * 255)), { raw: { width: W, height: H, channels: 1 } }).blur(sigma).greyscale().raw().toBuffer()];
const near = await soft(3), wide = await soft(16);
for (let i = 0; i < W * H; i++) if (!m1[i]) for (let c = 0; c < 3; c++) { const a = near[1][i] > 20 ? near : wide; paint[i * 3 + c] = a[1][i] > 6 ? clamp(a[0][i * 3 + c] / (a[1][i] / 255)) : [120, 180, 130][c]; }
async function tile(name, w, x0, y0, x1, y1, q) { // degrees across, Miller units down
    const h = Math.round(w * (y1 - y0) / (x1 - x0)), px = Buffer.alloc(w * h * 3), at = (x, y, c) => paint[(Math.max(0, Math.min(H - 1, y)) * W + (x + W) % W) * 3 + c];
    const step = W / 360 * (x1 - x0) / w, n = Math.max(1, Math.round(step * 1.4));
    for (let j = 0; j < h; j++) { const sy = (90 - LATOF(y1 - (j + 0.5) / h * (y1 - y0))) * H / 180 - 0.5; for (let i = 0; i < w; i++) { const sx = (x0 + (i + 0.5) / w * (x1 - x0) + 180) * W / 360 - 0.5; for (let c = 0; c < 3; c++) { let v = 0; for (let k = 0; k < n; k++) { const X = sx + (n > 1 ? (k / (n - 1) - 0.5) * step : 0), ix = Math.floor(X), iy = Math.floor(sy), fx = X - ix, fy = sy - iy; v += (at(ix, iy, c) * (1 - fx) + at(ix + 1, iy, c) * fx) * (1 - fy) + (at(ix, iy + 1, c) * (1 - fx) + at(ix + 1, iy + 1, c) * fx) * fy; } px[(j * w + i) * 3 + c] = v / n; } } }
    const o = await sharp(px, { raw: { width: w, height: h, channels: 3 } }).webp({ quality: q, effort: 6 }).toFile(OUT + name); console.log(name, w, h, (o.size / 1024).toFixed(0) + ' kB');
}
await tile('ground.webp', 2048, -180, -TOP, 180, TOP, 58);
await tile('ground-fine.webp', 4096, -180, -TOP, 180, TOP, 52);
