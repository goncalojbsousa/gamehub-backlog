const fs = require('fs');
const G = JSON.parse(fs.readFileSync(__dirname + '/glyphs.json', 'utf8'));
const NIGHT = '#1E1B4B', GOLD = '#FBBF24', BLUE = '#2563EB', BLUE_D = '#1D4ED8', CORAL = '#F43F5E';
// Lay out text; returns [{ch,d,x}] in px and total width. size = px per em.
function layout(text, font, size, track = 0) {
  const f = G[font]; const s = size / f.upm; let x = 0; const out = [];
  for (const ch of text) { const g = f.g[ch]; out.push({ ch, d: g.d, x, b: g.bounds, s }); x += g.adv * s + track; }
  return { glyphs: out, width: x - track, s, cap: f.cap * s };
}
const glyph = (g, x0, base, attrs) => `<path d="${g.d}" transform="translate(${(x0 + g.x).toFixed(2)} ${base}) scale(${g.s.toFixed(5)} ${(-g.s).toFixed(5)})" ${attrs}/>`;
const star = (cx, cy, r, fill = GOLD) => { const k = r * 0.28; return `<path d="M${cx} ${cy - r} C${cx + k} ${cy - k} ${cx + k} ${cy - k} ${cx + r} ${cy} C${cx + k} ${cy + k} ${cx + k} ${cy + k} ${cx} ${cy + r} C${cx - k} ${cy + k} ${cx - k} ${cy + k} ${cx - r} ${cy} C${cx - k} ${cy - k} ${cx - k} ${cy - k} ${cx} ${cy - r}Z" fill="${fill}"/>`; };
const svg = (w, h, inner, bg) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w * 2}" height="${h * 2}">${bg ? `<rect width="${w}" height="${h}" fill="${bg}"/>` : ''}${inner}</svg>`;

// ---------- A: Huy hiệu (badge) ----------
function A(ink = NIGHT) {
  const size = 86, base = 86;
  const game = layout('Game', 'blackit', size, -1);
  const nk = layout('9K', 'blackit', size, 1);
  const bx = game.width + 10, padX = 16, bw = nk.width + padX * 2 + 4, top = 18, bh = 82, sk = 10;
  const poly = (dx, dy) => `M${bx + sk + dx} ${top + dy} H${bx + bw + sk + dx} L${bx + bw - sk + dx} ${top + bh + dy} H${bx - sk + dx} Z`;
  let s = '';
  s += game.glyphs.map((g) => glyph(g, 0, base, `style="fill:${ink}"`)).join('');
  s += `<path d="${poly(0, 6)}" fill="${BLUE_D}" stroke="${BLUE_D}" stroke-width="10" stroke-linejoin="round"/>`;
  s += `<path d="${poly(0, 0)}" fill="${BLUE}" stroke="${BLUE}" stroke-width="10" stroke-linejoin="round"/>`;
  s += nk.glyphs.map((g) => glyph(g, bx + padX, base, 'fill="#FFFFFF"')).join('');
  s += star(bx + bw + sk - 2, top + 2, 17);
  return { w: bx + bw + sk + 22, h: 112, s };
}
function Aicon() {
  const nk = layout('9K', 'blackit', 50, 1);
  const x = (100 - nk.width) / 2 - 1;
  return `<rect width="100" height="100" rx="22" fill="${BLUE}"/><rect y="88" width="100" height="12" fill="${BLUE_D}" clip-path="inset(0 round 22px)"/>` +
    nk.glyphs.map((g) => glyph(g, x, 68, 'fill="#FFFFFF"')).join('') + star(80, 20, 11);
}
// ---------- B: Sticker ----------
function B() {
  const size = 92, base = 88;
  const t = layout('Game9K', 'blackit', size, 2);
  const x0 = 12; let s = '';
  const fills = { G: '#FFFFFF', a: '#FFFFFF', m: '#FFFFFF', e: '#FFFFFF', 9: GOLD, K: GOLD };
  s += t.glyphs.map((g) => glyph(g, x0 + 3, base + 6, `fill="${NIGHT}" stroke="${NIGHT}" stroke-width="${(16 / g.s).toFixed(0)}" stroke-linejoin="round"`)).join('');
  s += t.glyphs.map((g) => glyph(g, x0, base, `fill="${NIGHT}" stroke="${NIGHT}" stroke-width="${(16 / g.s).toFixed(0)}" stroke-linejoin="round"`)).join('');
  s += t.glyphs.map((g) => glyph(g, x0, base, `fill="${fills[g.ch]}"`)).join('');
  s += star(x0 + t.width + 12, 20, 15);
  return { w: x0 + t.width + 34, h: 112, s };
}
function Bicon() {
  const t = layout('9K', 'blackit', 52, 1); const x = (100 - t.width) / 2 - 2; const b = 70;
  return `<rect width="100" height="100" rx="22" fill="${CORAL}"/>` +
    t.glyphs.map((g) => glyph(g, x + 2, b + 4, `fill="${NIGHT}" stroke="${NIGHT}" stroke-width="${(12 / g.s).toFixed(0)}" stroke-linejoin="round"`)).join('') +
    t.glyphs.map((g) => glyph(g, x, b, `fill="${NIGHT}" stroke="${NIGHT}" stroke-width="${(12 / g.s).toFixed(0)}" stroke-linejoin="round"`)).join('') +
    t.glyphs.map((g) => glyph(g, x, b, `fill="${GOLD}"`)).join('') + star(82, 18, 10, '#FFFFFF');
}
// ---------- C: Quỹ đạo (orbit around the 9) ----------
function C(ink = NIGHT, id = 'c') {
  const size = 86, base = 86;
  const game = layout('Game', 'black', size, -1);
  const nk = layout('9K', 'black', size, 2);
  const x9 = game.width + 8; const g9 = nk.glyphs[0];
  const [xmin, , xmax, ymax] = g9.b; // font units
  const cx = x9 + ((xmin + xmax) / 2) * g9.s, cy = base - ymax * g9.s * 0.66;
  const rx = 40, ry = 10, rot = -16;
  const front = `M${cx - rx} ${cy} A${rx} ${ry} 0 0 0 ${cx + rx} ${cy}`, back = `M${cx - rx} ${cy} A${rx} ${ry} 0 0 1 ${cx + rx} ${cy}`;
  let s = `<defs><mask id="${id}m" maskUnits="userSpaceOnUse" x="0" y="0" width="600" height="200"><rect width="600" height="200" fill="#fff"/><path d="${front}" transform="rotate(${rot} ${cx} ${cy})" fill="none" stroke="#000" stroke-width="10"/></mask></defs>`;
  s += game.glyphs.map((g) => glyph(g, 0, base, `style="fill:${ink}"`)).join('');
  s += `<path d="${back}" transform="rotate(${rot} ${cx} ${cy})" fill="none" stroke="${GOLD}" stroke-width="6" stroke-linecap="round"/>`;
  s += `<g mask="url(#${id}m)">${glyph(g9, x9, base, `fill="${BLUE}"`)}</g>`;
  s += `<path d="${front}" transform="rotate(${rot} ${cx} ${cy})" fill="none" stroke="${GOLD}" stroke-width="6" stroke-linecap="round"/>`;
  s += glyph(nk.glyphs[1], x9, base, `style="fill:${ink}"`);
  const end = x9 + nk.width;
  s += star(end + 14, 20, 15);
  return { w: end + 34, h: 112, s };
}
function Cicon() {
  const nk = layout('9K', 'black', 50, 1); const x = (100 - nk.width) / 2; const base = 70; const g9 = nk.glyphs[0];
  const [xmin, , xmax, ymax] = g9.b; const cx = x + ((xmin + xmax) / 2) * g9.s, cy = base - ymax * g9.s * 0.69;
  const rx = 28, ry = 8, rot = -18;
  const front = `M${cx - rx} ${cy} A${rx} ${ry} 0 0 0 ${cx + rx} ${cy}`, back = `M${cx - rx} ${cy} A${rx} ${ry} 0 0 1 ${cx + rx} ${cy}`;
  return `<defs><mask id="cim" maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100"><rect width="100" height="100" fill="#fff"/><path d="${front}" transform="rotate(${rot} ${cx} ${cy})" fill="none" stroke="#000" stroke-width="8"/></mask></defs>` +
    `<rect width="100" height="100" rx="22" fill="${NIGHT}"/><path d="${back}" transform="rotate(${rot} ${cx} ${cy})" fill="none" stroke="${GOLD}" stroke-width="4" stroke-linecap="round"/>` +
    `<g mask="url(#cim)">${glyph(g9, x, base, 'fill="#60A5FA"')}</g><path d="${front}" transform="rotate(${rot} ${cx} ${cy})" fill="none" stroke="${GOLD}" stroke-width="4" stroke-linecap="round"/>` +
    glyph(nk.glyphs[1], x, base, 'fill="#FFFFFF"') + star(82, 18, 10);
}
const dir = process.argv[2]; fs.mkdirSync(dir, { recursive: true });
const write = (n, o, bg) => fs.writeFileSync(`${dir}/${n}.svg`, svg(o.w, o.h, o.s, bg));
const a = A(), ad = A('#FFFFFF'), b = B(), c = C(), cd = C('#FFFFFF', 'cd');
write('a-light', a); write('a-dark', ad); write('b-light', b); write('b-dark', b); write('c-light', c); write('c-dark', cd);
for (const [n, f] of [['a-icon', Aicon], ['b-icon', Bicon], ['c-icon', Cicon]]) fs.writeFileSync(`${dir}/${n}.svg`, svg(100, 100, f()));
// Board
const card = (title, note, n) => `<section><h2>${title}</h2><p>${note}</p><div class="row"><div class="tile light"><img src="${n}-light.svg"></div><div class="tile dark"><img src="${n}-dark.svg"></div></div>
<div class="row small"><div class="nav"><img class="navlogo" src="${n}-light.svg"><span>Trang chủ</span><span>Chơi ngay</span><span>Sự kiện</span></div><img class="ic" src="${n}-icon.svg" style="width:96px"><img class="ic" src="${n}-icon.svg" style="width:48px"><img class="ic" src="${n}-icon.svg" style="width:24px"></div></section>`;
fs.writeFileSync(`${dir}/board.html`, `<!doctype html><meta charset="utf-8"><style>
body{margin:0;padding:36px 44px;background:#F7F5F2;font-family:Inter,sans-serif;color:#0F172A;width:1300px}
h1{font-size:30px;margin:0 0 6px}h1+p{margin:0 0 22px;color:#475569;font-size:17px}
section{background:#fff;border-radius:18px;padding:22px 26px;margin-bottom:22px;box-shadow:0 1px 3px #0001}
h2{margin:0;font-size:22px}section p{margin:4px 0 14px;color:#475569;font-size:15px}
.row{display:flex;gap:18px;align-items:center}.row.small{margin-top:14px}
.tile{flex:1;height:150px;border-radius:14px;display:flex;align-items:center;justify-content:center}.tile img{height:100px}
.light{background:#fff;border:1px solid #E2E8F0}.dark{background:#0B1026}
.nav{flex:1;display:flex;align-items:center;gap:22px;border:1px solid #E2E8F0;border-radius:12px;padding:10px 16px;font-weight:600;font-size:16px}.navlogo{height:36px;margin-right:12px}
.ic{border-radius:22%}
</style><h1>Logo Game9K, bản phác 2</h1><p>Số 9 giờ là chữ số in hoa: cao bằng chữ K, đứng trên cùng đường chân chữ, không còn đuôi thò xuống như chữ g.</p>
${card('A · Huy hiệu', 'Chữ "Game" đậm nghiêng, "9K" trắng trong huy hiệu xanh Chip, sao vàng ở góc. Dễ nhận ra nhất khi thu nhỏ.', 'a')}
${card('B · Sticker game', 'Cả chữ viền đậm, đổ bóng 3D như logo game arcade; "9K" màu vàng. Vui và nổi bật nhất.', 'b')}
${card('C · Quỹ đạo', 'Giữ ý hành tinh: vòng quỹ đạo vàng quay quanh số 9 xanh. Gần bản hiện tại nhất.', 'c')}`);
console.log('ok', a.w, b.w, c.w);
