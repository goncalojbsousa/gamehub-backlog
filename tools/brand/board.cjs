const fs = require('fs');
const path = require('path');
const { mark, svg, NIGHT, GOLD, DEEP, CREAM } = require('./mark.cjs');
const { chromium } = require('playwright');
const OUT = process.argv[2];
const CHIP = '#2563EB', CORAL = '#F43F5E', TEXT = '#0F172A', AMBER = '#B45309';

// ---------- files for the repo ----------
const files = {
  'mark-light.svg': svg(mark(), { size: 512 }),
  'mark-dark.svg': svg(mark({ ink: '#FFFFFF', bg: DEEP }), { size: 512 }),
  'app-icon.svg': svg(mark({ ink: '#FFFFFF', bg: NIGHT, detail: 'small' }), { size: 512, bg: NIGHT, rounded: true, pad: 5 }),
  'favicon.svg': svg(mark({ ink: '#FFFFFF', bg: NIGHT, detail: 'small' }), { size: 64, bg: NIGHT, rounded: true, pad: 3 }),
};
for (const s of ['christmas', 'tet', 'forty', 'renewal', 'connect']) files[`season-${s}.svg`] = svg(mark({ ink: '#FFFFFF', bg: NIGHT, detail: 'small', season: s }), { size: 512, bg: NIGHT, rounded: true, pad: 5 });
fs.mkdirSync(OUT, { recursive: true });
for (const [n, c] of Object.entries(files)) fs.writeFileSync(path.join(OUT, n), c);

// ---------- the board ----------
const word = (dark, size) => `<span class="word" style="font-size:${size}px"><span style="color:${dark ? '#fff' : NIGHT}">Game</span><span style="color:${dark ? GOLD : CHIP}">9K</span></span>`;
const lockup = (dark, size) => `<div class="lockup"><span class="word" style="font-size:${size}px;color:${dark ? '#fff' : NIGHT}">Game</span>${svg(mark(dark ? { ink: dark === DEEP || dark === NIGHT ? '#fff' : NIGHT, bg: dark } : { bg: '#fff', ink: NIGHT }), { size: size * 1.22 })}</div>`;
const icon = (s, season) => svg(mark({ ink: '#fff', bg: NIGHT, detail: 'small', season }), { size: s, bg: NIGHT, rounded: true, pad: s < 40 ? 3 : 5 });
const swatch = (hex, name, use, ink = '#fff') => `<div class="sw"><div class="chip" style="background:${hex};color:${ink}">${hex}</div><b>${name}</b><span>${use}</span></div>`;
const seasons = [
  ['christmas', 'Mùa Giáng Sinh', 'Sao có quầng sáng, vài bông tuyết'],
  ['tet', 'Tết', 'Sao thành bông mai vàng'],
  ['forty', '40 ngày tử tế', 'Quỹ đạo thành 40 chấm'],
  ['renewal', 'Mùa Hồi Sinh', 'Chồi non trên hành tinh'],
  ['connect', 'Mùa Kết Nối', 'Nhiều sao nhỏ nối nhau'],
];
const html = `<!doctype html><html lang="vi"><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@500;700;800&family=Inter:wght@400;600&display=swap" rel="stylesheet">
<style>
*{box-sizing:border-box;margin:0}
body{font-family:Inter,system-ui,sans-serif;color:${TEXT};background:${CREAM};width:1440px}
h1,h2,.word{font-family:'Be Vietnam Pro',sans-serif}
.word{font-weight:800;letter-spacing:-0.02em;line-height:1}
section{padding:72px 96px}
h2{font-size:34px;font-weight:700;margin-bottom:12px}
p.lead{font-size:17px;line-height:1.6;color:#475569;max-width:760px;margin-bottom:36px}
.hero{background:${DEEP};color:#fff;display:grid;grid-template-columns:1.1fr 1fr;gap:48px;align-items:center;padding:88px 96px}
.hero h1{font-size:52px;font-weight:800;line-height:1.08;margin-bottom:18px}
.hero p{font-size:18px;line-height:1.6;color:#C7D2FE;max-width:520px}
.hero .tag{display:inline-block;font-size:14px;color:${GOLD};margin-bottom:20px}
.ideas{display:grid;grid-template-columns:repeat(4,1fr);gap:20px}
.idea{background:#fff;border:1px solid #E7E2DA;border-radius:18px;padding:22px}
.idea b{display:block;font-family:'Be Vietnam Pro';font-size:19px;margin:12px 0 6px}
.idea span{font-size:15px;line-height:1.55;color:#475569}
.row{display:flex;gap:24px;align-items:stretch}
.panel{flex:1;border-radius:22px;padding:48px;display:flex;align-items:center;justify-content:center;min-height:230px}
.lockup{display:flex;align-items:center;gap:10px}
.sizes{display:flex;gap:40px;align-items:flex-end;background:#fff;border:1px solid #E7E2DA;border-radius:22px;padding:40px 48px}
.sizes div{display:flex;flex-direction:column;align-items:center;gap:12px;font-size:14px;color:#64748B}
.sws{display:grid;grid-template-columns:repeat(7,1fr);gap:16px}
.sw{display:flex;flex-direction:column;gap:6px;font-size:14px}
.sw .chip{height:120px;border-radius:16px;display:flex;align-items:flex-end;padding:12px;font-weight:600;font-size:14px;border:1px solid rgba(0,0,0,.06)}
.sw b{font-size:15px;margin-top:6px}.sw span{color:#64748B;line-height:1.45}
.type{display:grid;grid-template-columns:1fr 1fr;gap:24px}
.type>div{background:#fff;border:1px solid #E7E2DA;border-radius:22px;padding:36px}
.type small{display:block;color:#64748B;font-size:14px;margin-bottom:14px}
.seasons{display:grid;grid-template-columns:repeat(5,1fr);gap:20px}
.season{background:#fff;border:1px solid #E7E2DA;border-radius:20px;padding:24px;display:flex;flex-direction:column;align-items:center;text-align:center;gap:10px}
.season b{font-family:'Be Vietnam Pro';font-size:17px}.season span{font-size:14px;color:#64748B;line-height:1.45}
.ctx{display:grid;grid-template-columns:1.4fr 1fr;gap:24px}
.nav{border-radius:18px;padding:16px 22px;display:flex;align-items:center;gap:22px;font-size:15px;margin-bottom:16px;white-space:nowrap}
.nav .sp{flex:1}.nav .btn{background:${NIGHT};color:#fff;border-radius:10px;padding:10px 16px;font-weight:600}
.tab{background:#E2E8F0;border-radius:14px 14px 0 0;padding:10px 16px;display:inline-flex;gap:10px;align-items:center;font-size:14px}
.phone{background:linear-gradient(160deg,#334155,#0F172A);border-radius:36px;padding:44px 30px;display:grid;grid-template-columns:repeat(4,1fr);gap:22px 18px;justify-items:center}
.phone .app{display:flex;flex-direction:column;align-items:center;gap:6px;color:#fff;font-size:12px}
.phone .ph{width:64px;height:64px;border-radius:15px;background:rgba(255,255,255,.14)}
.dont{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;font-size:15px;line-height:1.55}
.dont div{background:#fff;border:1px solid #E7E2DA;border-radius:16px;padding:18px 20px}
</style></head><body>
<div class="hero">
  <div>
    <span class="tag">Hướng A · Ngôi sao chạm · bản phác 1 · 18/12/2026</span>
    <h1>Logo và bộ nhận diện Game9K</h1>
    <p>Hình chính là chữ 9K. Phần tròn của số 9 là một hành tinh nhỏ có vòng quỹ đạo, cũng là vòng sóng khi bạn chạm vào màn hình. Nét trên của chữ K vươn tới ngôi sao vàng. Hai chấm nhỏ trên quỹ đạo là hai người bạn chơi cùng nhau.</p>
  </div>
  <div style="display:flex;justify-content:center">${lockup(DEEP, 92)}</div>
</div>

<section>
  <h2>Bốn ý trong một hình</h2>
  <p class="lead">Logo chỉ dùng hai màu: xanh đêm (hoặc trắng trên nền tối) và vàng ánh sao. Nét tròn đầu, không chuyển màu.</p>
  <div class="ideas">
    <div class="idea">${svg(`<circle cx="50" cy="50" r="30" fill="${NIGHT}"/>`, { size: 56 })}<b>Thế giới</b><span>Phần tròn của chữ 9 là một hành tinh: mỗi nhóm có một thế giới để chăm sóc.</span></div>
    <div class="idea">${svg(`<ellipse cx="50" cy="50" rx="40" ry="14" transform="rotate(-22 50 50)" fill="none" stroke="${GOLD}" stroke-width="7"/>`, { size: 56 })}<b>Một chạm là chơi</b><span>Vòng quỹ đạo cũng là vòng sóng lan ra khi ngón tay chạm màn hình.</span></div>
    <div class="idea">${svg(`<path d="M50 14 C58 42 58 42 86 50 C58 58 58 58 50 86 C42 58 42 58 14 50 C42 42 42 42 50 14Z" fill="${GOLD}"/>`, { size: 56 })}<b>Ánh sao</b><span>Chữ K vươn tới ngôi sao bốn cánh màu vàng, dấu riêng của Game9K, đổi theo từng mùa.</span></div>
    <div class="idea">${svg(`<circle cx="36" cy="54" r="12" fill="${NIGHT}"/><circle cx="66" cy="46" r="12" fill="${NIGHT}"/>`, { size: 56 })}<b>Cùng nhau</b><span>Hai chấm nhỏ trên quỹ đạo: bạn bè, gia đình cùng đi một hành trình.</span></div>
  </div>
</section>

<section style="padding-top:0">
  <h2>Logo trên nền sáng và nền tối</h2>
  <p class="lead">Logo ngang là chữ "Game" đứng trước hình 9K, nên chữ 9K không lặp lại. Nền sáng dùng màu đêm, nền tối dùng màu trắng; ngôi sao và quỹ đạo luôn vàng. Chỗ hẹp dùng hình 9K đứng riêng hoặc ô icon.</p>
  <div class="row">
    <div class="panel" style="background:#fff;border:1px solid #E7E2DA">${lockup(null, 64)}</div>
    <div class="panel" style="background:${DEEP}">${lockup(DEEP, 64)}</div>
    <div class="panel" style="background:${NIGHT};flex:.55">${icon(150)}</div>
  </div>
</section>

<section style="padding-top:0">
  <h2>Rõ ở mọi cỡ</h2>
  <p class="lead">Ở cỡ nhỏ, hai chấm được bỏ, nét chữ và quỹ đạo dày hơn để vẫn đọc ra 9K và ngôi sao. Từ 32 px trở lên đọc rõ; ở 16 px chỉ còn dáng hình.</p>
  <div class="sizes">
    ${[16, 24, 32, 48, 64, 120, 180].map((s) => `<div>${icon(s)}<span>${s} px</span></div>`).join('')}
    <div style="margin-left:auto">${svg(mark({ bg: '#fff' }), { size: 180 })}<span>Biểu tượng đầy đủ</span></div>
  </div>
</section>

<section style="padding-top:0">
  <h2>Màu</h2>
  <p class="lead">Vàng ánh sao chỉ dùng cho hình và chữ trên nền tối (tương phản 9,58). Trên nền sáng, chữ cam vàng dùng #B45309. Xanh Chip giữ cho nút bấm.</p>
  <div class="sws">
    ${swatch(NIGHT, 'Xanh trời đêm', 'Màu chính, chữ và hình 9K')}
    ${swatch(DEEP, 'Đêm sâu', 'Nền tối, đầu trang')}
    ${swatch(GOLD, 'Vàng ánh sao', 'Ngôi sao, quỹ đạo, chữ trên nền tối', NIGHT)}
    ${swatch(CHIP, 'Xanh Chip', 'Nút bấm và liên kết')}
    ${swatch(CORAL, 'San hô', 'Hình và chữ từ 24 px')}
    ${swatch(CREAM, 'Kem ấm', 'Nền trang', TEXT)}
    ${swatch(AMBER, 'Hổ phách', 'Chữ cam vàng trên nền sáng')}
  </div>
</section>

<section style="padding-top:0">
  <h2>Chữ</h2>
  <div class="type">
    <div><small>Be Vietnam Pro · tiêu đề và chữ thương hiệu</small><div style="font-family:'Be Vietnam Pro';font-weight:800;font-size:46px;line-height:1.12">Một thế giới trong tim hay trong đầu</div><div style="font-family:'Be Vietnam Pro';font-weight:500;font-size:20px;margin-top:14px;color:#475569">Aa Ăă Ââ Đđ Êê Ôô Ơơ Ưư · 0123456789</div></div>
    <div><small>Inter · chữ giao diện</small><div style="font-size:22px;font-weight:600;margin-bottom:10px">Chơi ngay, không cần tải về</div><div style="font-size:17px;line-height:1.6;color:#475569">Mình chọn sẵn vài game hợp với bạn hôm nay. Chạm một lần là chơi, chơi xong thì cùng nhóm tưới thêm một hành tinh.</div></div>
  </div>
</section>

<section style="padding-top:0">
  <h2>Ngôi sao đổi theo mùa</h2>
  <p class="lead">Hình 9K giữ nguyên, chỉ ngôi sao và quỹ đạo đổi. Không dùng biểu tượng tôn giáo hay hình gợi cờ bạc.</p>
  <div class="seasons">${seasons.map(([k, n, d]) => `<div class="season">${icon(132, k)}<b>${n}</b><span>${d}</span></div>`).join('')}</div>
</section>

<section style="padding-top:0">
  <h2>Khi đặt lên sản phẩm</h2>
  <div class="ctx">
    <div>
      <div class="tab">${icon(18)}<span>Game9K · Chơi game ngay</span></div>
      <div class="nav" style="background:#fff;border:1px solid #E7E2DA;border-top-left-radius:0">${lockup(null, 26)}<span>Trang chủ</span><span>Chơi ngay</span><span>Sự kiện</span><span>Thử thách</span><span class="sp"></span><span class="btn">Đăng nhập</span></div>
      <div class="nav" style="background:${DEEP};color:#E2E8F0">${lockup(DEEP, 26)}<span>Trang chủ</span><span>Chơi ngay</span><span>Sự kiện</span><span>Thử thách</span><span class="sp"></span><span class="btn" style="background:${GOLD};color:${NIGHT}">Đăng nhập</span></div>
    </div>
    <div class="phone">
      ${['', '', '', ''].map(() => '<div class="app"><div class="ph"></div><span>&nbsp;</span></div>').join('')}
      <div class="app">${icon(64)}<span>Game9K</span></div>
      ${['', '', ''].map(() => '<div class="app"><div class="ph"></div><span>&nbsp;</span></div>').join('')}
    </div>
  </div>
</section>

<section style="padding-top:0;padding-bottom:88px">
  <h2>Không làm</h2>
  <div class="dont">
    <div>Không đổi màu chữ 9K sang màu khác ngoài đêm hoặc trắng.</div>
    <div>Không thêm bóng đổ, viền phát sáng neon hay chuyển màu nhiều tầng.</div>
    <div>Không dùng xu, đá quý, xúc xắc hay biểu tượng tôn giáo trong biến thể mùa.</div>
    <div>Không kéo méo, xoay hay cắt mất ngôi sao.</div>
    <div>Không đặt vàng ánh sao làm chữ trên nền sáng.</div>
    <div>Không viết in hoa toàn bộ "GAME9K".</div>
  </div>
</section>
</body></html>`;
fs.writeFileSync(path.join(OUT, 'board.html'), html);
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: Number(process.argv[3] || 1) });
  await p.setContent(html, { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: path.join(OUT, 'board.png'), fullPage: true });
  await b.close();
})();
