/**
 * Bộ hình của phim: tư thế, biểu cảm, khẩu hình của Chip; bối cảnh; đạo cụ. Mỗi hình một file SVG
 * (vector, mở được trong Figma, Illustrator, Inkscape) và ba bảng PNG xem nhanh.
 *   node tools/brand/chip-film/sheet.cjs   → docs/video/chip-phim-intro/hinh/{nhan-vat,boi-canh,dao-cu}/*.svg, bang-*.png
 */
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const { rig, portrait, sleeping, ARM } = require('./rig.cjs');
const { filmShip9k, filmCar9k } = require('./ship.cjs');
const { hop } = require('./ease.cjs');
const Wd = require('./world.cjs');
const P = require('./props90.cjs');
const F30 = require('./film-30s.cjs');

const OUT = path.join(__dirname, '..', '..', '..', 'docs/video/chip-phim-intro/hinh');
const doc = (inner, box, title) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" role="img" aria-label="${title.replace(/"/g, "&quot;")}">${inner}</svg>\n`;
const FOX = '-4 -6 216 212';
const j = (k) => { const h = hop(k, 0, 0.6, 60); return h; };
const sq = (k) => { const h = j(k); return rig({ pose: 'cheer', sx: h.sx, sy: h.sy, extras: false }); };

const CHAR = {
    'tu-the-dung': ['Đứng', rig({ pose: 'stand' })],
    'tu-the-vay-tay': ['Vẫy tay', rig({ pose: 'wave' })],
    'tu-the-chi-duong': ['Chỉ đường', rig({ pose: 'point' })],
    'tu-the-vui-mung': ['Vui mừng', rig({ pose: 'cheer' })],
    'tu-the-suy-nghi': ['Suy nghĩ', rig({ pose: 'think' })],
    'tu-the-chi-len-troi': ['Chỉ lên trời', rig({ pose: 'stand', armR: ARM.upR, mood: 'wow', extras: false })],
    'tu-the-dui-mat': ['Dụi mắt (thức dậy)', rig({ pose: 'stand', armL: ARM.rubL, mood: 'happy', extras: false })],
    'tu-the-keo-do': ['Kéo đồ (nghiêng người)', rig({ pose: 'stand', armR: [126, 144, 156, 140, 146, 150], lean: -8, extras: false })],
    'tu-the-ngap': ['Ngáp', rig({ pose: 'stand', mood: 'yawn', extras: false })],
    'tu-the-ngu': ['Ngủ cuộn đuôi', sleeping({ breathe: 0.5 })],
    'nhay-1-lay-da': ['Nhảy 1 · lấy đà (bẹt)', sq(-0.12)],
    'nhay-2-bay-len': ['Nhảy 2 · bay lên (giãn)', sq(0.25)],
    'nhay-3-tiep-dat': ['Nhảy 3 · tiếp đất (bẹt)', sq(0.66)],
    'bieu-cam-cuoi': ['Cười', portrait({ mood: 'smile' })],
    'bieu-cam-vui': ['Vui', portrait({ mood: 'happy' })],
    'bieu-cam-ngac-nhien': ['Ngạc nhiên', portrait({ mood: 'wow' })],
    'bieu-cam-suy-nghi': ['Suy nghĩ', portrait({ mood: 'think' })],
    'bieu-cam-ngu': ['Ngủ', portrait({ mood: 'sleep' })],
    'bieu-cam-chop-mat': ['Chớp mắt (nửa chừng)', portrait({ blink: 0.6 })],
    'bieu-cam-liec': ['Liếc lên', portrait({ look: [3, -3] })],
    'khau-hinh-m': ['Khẩu hình M (ngậm)', portrait({ talk: { v: 'M', k: 0 } })],
    'khau-hinh-a': ['Khẩu hình A', portrait({ talk: { v: 'A', k: 1 } })],
    'khau-hinh-e': ['Khẩu hình E, I', portrait({ talk: { v: 'E', k: 1 } })],
    'khau-hinh-o': ['Khẩu hình O, U', portrait({ talk: { v: 'O', k: 1 } })],
    'duoi-dung-dua': ['Đuôi đung đưa (±9°)', rig({ pose: 'stand', tail: 9, flutter: 7 })],
};
const PORTRAIT = '28 2 144 144';

const W = 1920, H = 1080;
const BG = {
    'doi-co-buoi-sang': ['Đồi cỏ buổi sáng', F30.morning(W, H, 1, H * 0.8)],
    'binh-minh': ['Bình minh', P.skyDawn(W, H) + Wd.sun(W * 0.8, H * 0.5, 80, 0) + Wd.hill(W, H, H * 0.72, '#86EFAC', { amp: 40, seed: 3 }) + Wd.hill(W, H, H * 0.8, '#4ADE80', { amp: 14, seed: 6 }) + Wd.tree(W * 0.2, H * 0.81, 1.7, 0)],
    'chieu-toi': ['Chiều tối', P.skyDusk(W, H) + Wd.sun(W * 0.8, H * 0.8, 70, 0) + Wd.hill(W, H, H * 0.78, '#16A34A', { amp: 40, seed: 7 }) + Wd.hill(W, H, H * 0.86, '#22C55E', { amp: 12, seed: 9 }) + P.bench(W * 0.08, H * 0.87, 360)],
    'phong-khach-8-gio-toi': ['Phòng khách 8 giờ tối', Wd.livingRoom(W, H, 0) + Wd.sofa(W * 0.36, H * 0.92, 1100)],
    'san-truong': ['Sân chơi giờ ra chơi (không tên, không biển hiệu)', Wd.schoolyard(W, H, 0)],
    'garage': ['Garage của Chip', Wd.garage(W, H, 0)],
    'vu-tru': ['Vũ trụ', Wd.space(W, H, 0)],
    'trai-dat-va-mat-trang': ['Trái Đất và Mặt Trăng', Wd.space(W, H, 0) + Wd.earth(W * 0.25, H * 0.65, 240, 0.2) + Wd.moon(W * 0.78, H * 0.3, 110)],
    'mat-trang-trai-dat-moc': ['Mặt Trăng, Trái Đất mọc', Wd.space(W, H, 0) + Wd.earth(W * 0.3, H * 0.6, 160, 0.4) + Wd.moonGround(W, H, H * 0.8)],
    'sao-hoa': ['Sao Hỏa', P.mars(W, H, H * 0.84)],
    'he-mat-troi-10-chang': ['Hệ Mặt Trời: 10 chặng, kinh độ thật 19/12/2026, khoảng cách kiểu Dễ nhìn', Wd.space(W, H, 0) + P.solarMap(W / 2, H / 2, 88, 0, { route: 1, names: true }).svg],
    'qua-cau-trai-dat-mini': ['Trái Đất mini của nhóm (chặng 1)', `<rect width="${W}" height="${H}" fill="#DBEAFE"/>` + P.pocketWorld(W / 2, H * 0.58, 320, 0.5, { rain: 1 })],
    'man-choi-ghep-so': ['Màn chơi game: ghép số', `<rect width="${W}" height="${H}" fill="#F7F5F2"/>` + Wd.phoneFrame(W / 2 - 220, 80, 440, Wd.game2048(0.7, 0))],
};
const PROP = {
    '9kship-dang-dong-0': ['9KShip đang đóng 0%', filmShip9k({ build: 0 }), '0 0 200 300'],
    '9kship-dang-dong-50': ['9KShip đang đóng 50%', filmShip9k({ build: 0.5 }), '0 0 200 300'],
    '9kship-dang-dong-80': ['9KShip đang đóng 80%', filmShip9k({ build: 0.8 }), '0 0 200 300'],
    '9kship-san-sang': ['9KShip sẵn sàng, Chip trong cửa sổ', filmShip9k({ build: 1 }), '0 0 200 300'],
    '9kship-bay': ['9KShip bay (co chân, lửa)', filmShip9k({ build: 1, legs: 0, flame: 1 }), '0 0 200 330'],
    '9kcar': ['9KCar hướng A (PR #195)', filmCar9k(200), '0 0 200 160'],
    'dien-thoai-ke-game': ['Điện thoại: kệ game minh hoạ', Wd.phoneFrame(0, 0, 100, P.homeScreen(0, 0, { highlight: 1 })), '-6 -6 112 212'],
    'dien-thoai-qr': ['Điện thoại: mã QR nhóm (minh hoạ)', Wd.phoneFrame(0, 0, 100, `<rect width="100" height="200" fill="#EFF6FF"/>${Wd.qr(25, 60, 50)}`), '-6 -6 112 212'],
    'thanh-xp': ['Thanh XP nhóm', Wd.xpBar(10, 10, 400, 0.7, { h: 40 }), '0 0 470 60'],
    'manh-tau': ['Mảnh tàu', Wd.shipPiece(70, 45, 1), '0 0 140 90'],
    'co-trong-tai': ['Cờ trọng tài', P.flag(10, 160, 150, 0), '0 0 110 170'],
    'qua-bong': ['Quả bóng', P.ball(40, 40, 30, 0), '0 0 80 80'],
    'sofa': ['Sofa', Wd.sofa(10, 100, 300), '0 0 330 130'],
};

(async () => {
    for (const d of ['nhan-vat', 'boi-canh', 'dao-cu']) fs.mkdirSync(path.join(OUT, d), { recursive: true });
    const write = (d, n, s) => fs.writeFileSync(path.join(OUT, d, n + '.svg'), s);
    for (const [n, [title, inner]] of Object.entries(CHAR)) write('nhan-vat', n, doc(inner, /^(bieu-cam|khau-hinh)/.test(n) ? PORTRAIT : FOX, `ChipFox · ${title}`));
    for (const [n, [title, inner]] of Object.entries(BG)) write('boi-canh', n, doc(inner, `0 0 ${W} ${H}`, title));
    for (const [n, [title, inner, box]] of Object.entries(PROP)) write('dao-cu', n, doc(inner, box, title));
    const b = await chromium.launch();
    const board = async (name, dir, items, cols, cell) => {
        const html = `<body style="margin:0;background:#F7F5F2;font:600 18px Inter;color:#1E1B4B;display:grid;grid-template-columns:repeat(${cols},1fr);gap:14px;padding:20px;width:${cols * cell + 40 + (cols - 1) * 14}px;box-sizing:border-box">${items.map(([n, t]) => `<figure style="margin:0;background:#fff;border-radius:16px;padding:10px;text-align:center"><img src="${dir}/${n}.svg" style="width:100%;height:${Math.round(cell * (dir === 'boi-canh' ? 0.5625 : 1))}px;object-fit:contain"><figcaption>${t}</figcaption></figure>`).join('')}</body>`;
        const f = path.join(OUT, `.${name}.html`);
        fs.writeFileSync(f, html);
        const p = await b.newPage({ viewport: { width: cols * cell + 40 + (cols - 1) * 14, height: 600 } });
        await p.goto('file://' + f);
        await p.waitForTimeout(400);
        await p.screenshot({ path: path.join(OUT, name + '.png'), fullPage: true });
        await p.close();
        fs.rmSync(f);
    };
    await board('bang-nhan-vat', 'nhan-vat', Object.entries(CHAR).map(([n, [t]]) => [n, t]), 5, 260);
    await board('bang-boi-canh', 'boi-canh', Object.entries(BG).map(([n, [t]]) => [n, t]), 3, 520);
    await board('bang-dao-cu', 'dao-cu', Object.entries(PROP).map(([n, [t]]) => [n, t]), 5, 240);
    await b.close();
    console.log('wrote', Object.keys(CHAR).length + Object.keys(BG).length + Object.keys(PROP).length, 'SVG + 3 bảng PNG');
})();
