// Ảnh bìa "Ngọc lục giác": vẽ bàn tổ ong và cụm ngọc của game (public/g/hex-gems/core.js),
// không chữ. Không cần trình duyệt: dựng SVG rồi rasterize bằng sharp.
//   node tools/images/hex-gems-cover.mjs
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
import sharp from 'sharp';

const require = createRequire(import.meta.url);
const C = require('../../public/g/hex-gems/core.js');

const W = 1200, H = 900, SQ3 = Math.sqrt(3);
const BOARD_X = 600, BOARD_Y = 400, SIZE = 50; // bàn chặng 1 (bán kính 3), lớn giữa ảnh
const TRAY_Y = 760, TRAY_SIZE = 30;             // ba cụm ngọc đang chờ ở khay
const f = (n) => n.toFixed(1);

function hexPts(x, y, s) {
    const pts = [];
    for (let i = 0; i < 6; i++) {
        const a = Math.PI / 3 * i - Math.PI / 6;
        pts.push(`${f(x + s * Math.cos(a))},${f(y + s * Math.sin(a))}`);
    }
    return pts.join(' ');
}

function gemSvg(x, y, s, colorIndex) {
    const G = C.GEMS[colorIndex];
    return [
        `<polygon points="${hexPts(x, y, s * 0.92)}" fill="${G.face}" stroke="${G.edge}" stroke-width="3" stroke-linejoin="round"/>`,
        `<polygon points="${hexPts(x - s * 0.18, y - s * 0.2, s * 0.34)}" fill="${G.light}" opacity="0.85"/>`,
    ].join('');
}

// Toạ độ axial (q, r) -> pixel, tâm (cx, cy), cỡ ô s.
const toPx = (q, r, cx, cy, s) => [cx + s * SQ3 * (q + r / 2), cy + s * 1.5 * r];

const st = C.createRun();
const parts = [];

for (const cell of st.board.cells) {
    const [x, y] = toPx(cell.q, cell.r, BOARD_X, BOARD_Y, SIZE);
    parts.push(`<polygon points="${hexPts(x, y, SIZE * 0.92)}" fill="#1e1b4b" stroke="#4c4a8a" stroke-width="2"/>`);
}
for (const id of Object.keys(st.tiles)) {
    const [q, r] = id.split(':').map(Number);
    const [x, y] = toPx(q, r, BOARD_X, BOARD_Y, SIZE);
    parts.push(gemSvg(x, y, SIZE, st.tiles[id]));
}

// Khay: ba cụm ngọc, căn giữa quanh tâm của mỗi cụm.
const trayXs = [200, 600, 1000];
st.tray.slice(0, 3).forEach((piece, i) => {
    let cq = 0, cr = 0;
    piece.offsets.forEach(([q, r]) => { cq += q; cr += r; });
    cq /= piece.offsets.length; cr /= piece.offsets.length;
    const cells = piece.offsets.map(([q, r]) => {
        const [x, y] = toPx(q - cq, r - cr, trayXs[i], TRAY_Y, TRAY_SIZE);
        return gemSvg(x, y, TRAY_SIZE, piece.color);
    });
    parts.push(`<g filter="url(#shadow)">${cells.join('')}</g>`);
});

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<defs>
  <radialGradient id="bg" cx="600" cy="420" r="760" gradientUnits="userSpaceOnUse">
    <stop offset="0" stop-color="#4c1d95"/><stop offset="0.55" stop-color="#312e81"/><stop offset="1" stop-color="#171430"/>
  </radialGradient>
  <filter id="shadow" x="-30%" y="-30%" width="160%" height="160%">
    <feDropShadow dx="0" dy="8" stdDeviation="10" flood-color="#000" flood-opacity="0.45"/>
  </filter>
</defs>
<rect width="${W}" height="${H}" fill="url(#bg)"/>
${parts.join('\n')}
</svg>`;

const base = 'public/g/covers/hex-gems';
const raster = await sharp(Buffer.from(svg)).png().toBuffer();
await sharp(raster).resize(600, 450).png({ palette: true, colours: 200, quality: 100, dither: 0.3, effort: 10 }).toFile(`${base}.png`);
await sharp(raster).resize(600, 450).webp({ quality: 80 }).toFile(`${base}.webp`);
await sharp(raster).resize(320, 240).webp({ quality: 80 }).toFile(`${base}-320.webp`);
writeFileSync('/tmp/hex-gems-cover.svg', svg);
console.log('cover done');
