/**
 * Review boards for the 9KShip directions and the two vehicles: board-sang.png, board-toi.png
 * and before-after.png in docs/brand/9kship/. Offline: system fonts, every picture inlined
 * as a data URI (each its own SVG document, so clip ids never clash). deviceScaleFactor 2.
 */
const path = require('path');
const { execFileSync } = require('child_process');

/** The draft ship of PR #193 (brand book), read from its branch if this clone has it. */
function draftShip(ROOT) {
    try {
        return execFileSync('git', ['show', 'origin/claude/nhan-dien-chip:docs/brand/chipfox-brand/9kship.svg'], { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
    } catch {
        return null;
    }
}

const STAGES = ['Mặt Trăng', 'Sao Hỏa', 'Sao Kim', 'Sao Thủy', 'Sao Mộc', 'Sao Thổ', 'Thiên Vương', 'Hải Vương', 'Mặt Trời'];
const PART_NAMES = ['Chân đáp lò xo', 'Dù hãm', 'Khiên nhiệt', 'Tấm che nắng', 'Cánh pin', 'Ăng-ten chảo', 'Đèn pha', 'Chăn cách nhiệt', 'Kính lọc sáng'];
const PAINT_NAMES = { 'paint-classic': 'Trắng xanh', 'paint-sunset': 'Cam hoàng hôn', 'paint-night': 'Đêm sao', 'paint-snow': 'Tuyết xanh' };
const DECAL_NAMES = { 'decal-star': 'Ngôi sao', 'decal-earth': 'Trái Đất', 'decal-boot': 'Dấu giày', 'decal-rings': 'Vành đai', 'decal-blossom': 'Hoa mai' };

const NOTES = {
    a: {
        good: 'Gợi rõ tàu tái sử dụng: thân trụ, cánh lái, đáp đứng. Đẹp nhất ở sân khấu lớn.',
        bad: 'Thon nên ô kính nhỏ: ở 56 px khó thấy Chip.',
    },
    b: {
        good: 'Giữ đúng tàu của phim (PR #193), chi tiết hơn nhiều. Chip to, rõ ở mọi cỡ; đọc ngay là "tên lửa"; 3 chân đáp để bay lại.',
        bad: 'Ít dáng "tàu thép tái sử dụng" hơn A.',
    },
    c: {
        good: 'Lạ mắt, có cánh nên bóng dáng to ở thẻ nhỏ.',
        bad: 'Buồng lái hẹp nên Chip nhỏ; dáng tàu con thoi ít gợi "tái sử dụng hạ cánh đứng".',
    },
};

module.exports = async function board(K, OUT) {
    const { chromium } = require('playwright');
    const { ROOT, SHIPS, CARS, PLOWS, PARTS, PAINTS, DECAL_IDS, ship, filmShip, vehicle, oldShip, doc, BOX } = K;
    const draft = draftShip(ROOT);
    const uri = (s) => `data:image/svg+xml;base64,${Buffer.from(s).toString('base64')}`;
    const img = (inner, w, { box = BOX, h } = {}) => {
        const [, , bw, bh] = box.split(' ').map(Number);
        return `<img src="${uri(doc(inner, { box }))}" width="${w}" height="${h ?? Math.round((w * bh) / bw)}" alt="">`;
    };
    const CAR_BOX = '0 56 200 164';

    const css = (bg, ink, card) => `*{box-sizing:border-box;margin:0}html,body{overflow:hidden}body{background:${bg};color:${ink};font-family:system-ui,"Segoe UI",sans-serif;width:1440px;padding:36px 40px}
h1{font-size:30px}h2{font-size:21px;margin:34px 0 12px}p.l{opacity:.78;font-size:15px;margin-top:6px;max-width:1100px;line-height:1.45}
.dirs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:20px}.card{background:${card};border-radius:18px;padding:16px}
.card h3{font-size:18px;margin-bottom:4px}.card p{font-size:13.5px;line-height:1.45;opacity:.85}.poses{display:flex;align-items:flex-end;justify-content:center;gap:4px;margin:6px 0}
.poses figure{display:flex;flex-direction:column;align-items:center;font-size:12px;opacity:.95}.ok{color:#16A34A;font-weight:600}.no{color:#E11D48;font-weight:600}
.row{display:flex;gap:6px;align-items:flex-end;background:${card};border-radius:16px;padding:10px 12px;margin-bottom:10px;overflow:hidden}
.row .k{width:28px;font-weight:700;font-size:15px;align-self:center;flex:none}.row figure{display:flex;flex-direction:column;align-items:center;font-size:11px;line-height:1.2;text-align:center;width:86px;flex:none}
.row figure b{font-size:11px}.cut{width:2px;align-self:stretch;background:${ink};opacity:.15;margin:0 4px}
.veh{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px}.veh .card{display:flex;flex-direction:column;align-items:center;text-align:center}
.mini{display:flex;gap:4px;justify-content:center}
.sizes{display:flex;gap:18px;flex-wrap:wrap}.tile{display:flex;gap:10px;align-items:center;border-radius:14px;padding:10px 14px;background:${card}}
.tile .t{font-size:13px;line-height:1.35}.tile .t b{display:block;font-size:14px}`;

    const dirCard = (k) => {
        const s = SHIPS[k];
        return `<div class="card"><h3>${s.name}</h3><p>${s.short}</p>
<div class="poses"><figure>${img(ship(k, { parts: [] }), 196)}Sẵn sàng</figure><figure>${img(ship(k, { pose: 'fly', parts: ["part-legs"] }), 106)}Đang bay</figure><figure>${img(ship(k, { pose: "land" }), 106)}Đã đáp</figure></div>
<p><span class="ok">Được:</span> ${NOTES[k].good}<br><span class="no">Chưa:</span> ${NOTES[k].bad}</p></div>`;
    };

    const buildRow = (k) => {
        const frames = [1, 2, 3, 4].map((st) => `<figure>${img(ship(k, { stage: st, pose: st < 4 ? 'build' : 'idle' }), 82)}<b>${st * 25}%</b>${['Khung', 'Vỏ thân', 'Động cơ', 'Mũi · cất cánh'][st - 1]}</figure>`);
        const adds = PARTS.map((id, i) => `<figure>${img(ship(k, { parts: PARTS.slice(0, i + 1) }), 82)}<b>+ ${PART_NAMES[i]}</b>${i + 2}. ${STAGES[i]}</figure>`);
        return `<div class="row"><div class="k">${k.toUpperCase()}</div>${frames.join('')}<div class="cut"></div>${adds.join('')}</div>`;
    };

    const paintRow = (k) => {
        const paints = Object.keys(PAINTS).map((pid, i) => `<figure>${img(ship(k, { paint: pid, decal: DECAL_IDS[i] }), 112)}<b>${PAINT_NAMES[pid]}</b>${DECAL_NAMES[DECAL_IDS[i]]}</figure>`);
        const extra = `<figure>${img(ship(k, { paint: 'paint-sunset', decal: 'decal-blossom', parts: PARTS }), 112)}<b>Cam + đủ món</b>Hoa mai</figure><figure>${img(ship(k, { paint: 'paint-night', decal: 'decal-rings', parts: PARTS }), 112)}<b>Đêm sao + đủ món</b>Vành đai</figure>`;
        return `<div class="row"><div class="k">${k.toUpperCase()}</div>${paints.join('')}<div class="cut"></div>${extra}</div>`;
    };

    const sizeTiles = (bg, ink) =>
        Object.keys(SHIPS)
            .map(
                (k) => `<div class="tile" style="background:${bg};color:${ink}">${img(ship(k, { parts: ['part-legs', 'part-chute'] }), 47, { box: '20 0 160 216', h: 64 })}${img(ship(k, { parts: ['part-legs', 'part-chute'] }), 71, { box: '20 0 160 216', h: 96 })}<div class="t"><b>Hướng ${k.toUpperCase()}</b>Hành trình · chặng 3<br>Sao Hỏa · 42%</div></div>`,
            )
            .join('');

    const vehCard = (def, k, kind) => {
        const big = img(vehicle(def), 290, { box: CAR_BOX });
        const minis = ['paint-sunset', 'paint-night', 'paint-snow'].map((pid, i) => img(vehicle(def, { paint: pid, decal: DECAL_IDS[i + 1] }), 96, { box: CAR_BOX })).join('');
        return `<div class="card"><h3>${def.name}</h3>${big}<div class="mini">${minis}</div><p>${def.short}</p><p style="margin-top:4px;opacity:.6;font-size:12px">${kind} · hướng ${k.toUpperCase()}</p></div>`;
    };

    const page = (dark) => {
        const bg = dark ? '#0B1026' : '#FFFFFF';
        const ink = dark ? '#F8FAFC' : '#0F172A';
        const card = dark ? '#151B3A' : '#F1F5F9';
        return `<!doctype html><html lang="vi"><head><meta charset="utf-8"><style>${css(bg, ink, card)}</style></head><body>
<h1>9KShip · 3 hướng thiết kế, 9KCar và 9KPlow · đã duyệt 19/12/2026: 9KShip B, 9KCar A, 9KPlow A</h1>
<p class="l">Vẽ bằng mã (tools/brand/9kship/ships.cjs), cùng nét với Chip: viền đậm, mảng phẳng, một vệt sáng và một vệt bóng, bảng 7 màu của brand book ChipFox (PR #193), viền xanh đêm. Khung 200 × 240 của Garage, mặt đất y 206. Chip trong ô kính, huy hiệu 9K và nhãn dán là file có sẵn. Không có đĩa bay, không người ngoài hành tinh. Nền ${dark ? 'tối' : 'sáng'}.</p>
<h2>1 · Ba hướng 9KShip: sẵn sàng, đang bay, đã đáp</h2><div class="dirs">${['a', 'b', 'c'].map(dirCard).join('')}</div>
<h2>1b · Hướng B nâng cấp tàu nháp của brand book (PR #193) · tỉ lệ đã chốt</h2>
<div class="dirs" style="grid-template-columns:minmax(0,1fr) minmax(0,2fr)"><div class="card" style="display:flex;justify-content:space-around;align-items:flex-end">${draft ? `<figure style="display:flex;flex-direction:column;align-items:center;font-size:13px"><img src="${uri(draft)}" width="160" height="240" alt="">Bản nháp PR #193</figure>` : '<p>Không đọc được nhánh PR #193</p>'}<figure style="display:flex;flex-direction:column;align-items:center;font-size:13px">${img(filmShip(), 160, { box: '0 0 200 300' })}Hướng B, cùng khung phim 200 × 300</figure></div>
<div class="card"><div style="position:relative;height:250px;border-bottom:3px solid ${ink};margin:8px 20px 0">
<div style="position:absolute;left:0;right:0;bottom:160px;border-top:2px dashed ${ink};opacity:.5;font-size:12px">người lớn 1,0</div>
<div style="position:absolute;left:0;right:0;bottom:176px;border-top:2px dashed #F97316;font-size:12px;color:#F97316;text-align:right">9KShip tối thiểu 1,1</div>
<div style="position:absolute;left:0;right:0;bottom:80px;border-top:2px dashed ${ink};opacity:.35;font-size:12px">Chip 0,5</div>
<img src="${uri(require('fs').readFileSync(path.join(ROOT, 'docs/brand/chip-fox/chip-toan-than.svg'), 'utf8'))}" style="position:absolute;left:120px;bottom:0;height:80px" alt="">
<div style="position:absolute;left:230px;bottom:0;height:206px;width:172px">${img(ship('b', { parts: ['part-legs'], scenery: false }), 172, { box: '0 -4 200 210', h: 206 })}</div>
${['a', 'c'].map((k, i) => `<div style="position:absolute;left:${430 + i * 190}px;bottom:0;height:206px;width:172px;opacity:.9">${img(ship(k, { parts: ['part-legs'], scenery: false }), 172, { box: '0 -4 200 210', h: 206 })}</div>`).join('')}
</div><p style="margin-top:8px">Brand book mục 6: Chip cao khoảng 0,5 người lớn; 9KShip đứng trên chân đáp cao ít nhất 1,1. Ở đây 9KShip khoảng 1,29 (206/160), Chip vừa ô kính tròn. Thứ tự: Chip, B, A, C.</p></div></div>
<h2>2 · Ráp theo Hành trình: chặng 1 (25 → 100%), rồi mỗi chặng thêm một món (cỡ 82 px)</h2>
<p class="l" style="margin:-4px 0 10px">Khi chưa xong, tàu đứng trong xưởng: giàn cẩu, khung sườn, nét xanh "bản vẽ" cho phần còn thiếu, Chip đội mũ thợ đứng chờ. Chip chỉ vào buồng lái khi tàu xong.</p>
${['a', 'b', 'c'].map(buildRow).join('')}
<h2>3 · 4 màu sơn × 5 nhãn dán</h2>${['a', 'b', 'c'].map(paintRow).join('')}
<h2>4 · Cỡ nhỏ: thẻ Hành trình 64 px và 96 px</h2>
<div class="sizes">${sizeTiles(dark ? '#111827' : '#FFFFFF', ink)}</div><div class="sizes" style="margin-top:10px">${sizeTiles(dark ? '#FFFFFF' : '#0B1026', dark ? '#0F172A' : '#F8FAFC')}</div>
<h2>5 · 9KCar (xe thám hiểm 6 bánh) và 9KPlow (xe ủi tuyết): mỗi xe 2 hướng</h2>
<div class="veh">${vehCard(CARS.a, 'a', '9KCar')}${vehCard(CARS.b, 'b', '9KCar')}${vehCard(PLOWS.a, 'a', '9KPlow')}${vehCard(PLOWS.b, 'b', '9KPlow')}</div>
</body></html>`;
    };

    const before = () => `<!doctype html><html lang="vi"><head><meta charset="utf-8"><style>${css('#FFFFFF', '#0F172A', '#F1F5F9')}
.ba{display:grid;grid-template-columns:1fr 3fr;gap:20px}.ba .card{display:flex;flex-direction:column;align-items:center}.ba .three{display:flex;justify-content:space-around;width:100%}.ba figure{display:flex;flex-direction:column;align-items:center;font-size:14px;font-weight:600}</style></head><body>
<h1>Trước / sau · 9KShip trong Garage của Chip</h1>
<p class="l">Cùng 9 món đã lắp (chặng 2 → 10), sơn Trắng xanh, nhãn Ngôi sao. Trái: khung chờ nét đứt hiện tại (PR #192). Phải: ba hướng mới.</p>
<div class="ba" style="margin-top:20px"><div class="card"><h3>Trước</h3>${img(oldShip(), 300)}<p>Khung chờ + bộ phận vẽ sơ</p>${draft ? `<img src="${uri(draft)}" width="110" height="165" alt=""><p>Bản nháp brand book (PR #193)</p>` : ''}</div>
<div class="card"><h3>Sau</h3><div class="three">${['a', 'b', 'c'].map((k) => `<figure>${img(ship(k, { parts: PARTS }), 300)}${SHIPS[k].name}</figure>`).join('')}</div></div></div>
<div class="ba" style="margin-top:20px"><div class="card"><h3>Trước · cỡ 96 px</h3>${img(oldShip(), 80)}</div><div class="card"><h3>Sau · cỡ 96 px</h3><div class="three">${['a', 'b', 'c'].map((k) => img(ship(k, { parts: PARTS }), 80)).join('')}</div></div></div>
</body></html>`;

    const browser = await chromium.launch();
    const p = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
    for (const [name, html] of [
        ['board-sang.png', page(false)],
        ['board-toi.png', page(true)],
        ['before-after.png', before()],
    ]) {
        await p.setViewportSize({ width: 1440, height: 400 });
        await p.setContent(html);
        await p.screenshot({ path: path.join(OUT, name), fullPage: true });
        console.log('wrote', name);
    }
    await browser.close();
};
