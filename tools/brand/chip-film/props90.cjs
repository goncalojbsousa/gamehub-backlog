/**
 * Đạo cụ riêng của phim 90 giây: màn hình kệ game minh hoạ, quả cầu Trái Đất mini của nhóm,
 * bản đồ 10 chặng hệ Mặt Trời theo kinh độ thật, cờ trọng tài, quả bóng, ghế dài.
 *
 * Màn hình điện thoại ở đây là hình minh hoạ (khối màu thay ảnh bìa, như ảnh bìa đã làm mờ), không
 * vẽ lại giao diện thật của game9k.com. Khi dựng bản cuối, thay hàm homeScreen() bằng khung quay
 * màn hình thật (kịch bản 11, mục "Cảnh có giao diện thật").
 */
const { r1, r2, clamp, lerp, wave, E, prog } = require('./ease.cjs');
const Wd = require('./world.cjs');
const { star } = require('./rig.cjs');
const N = '#1E1B4B';

/** Kệ game minh hoạ trong hệ 100 × 200; scroll px cuộn dọc, shift px trượt ngang hàng đầu. */
function homeScreen(scroll = 0, shift = 0, { highlight = -1, lang = 'vi' } = {}) {
    const cols = [['#FDE68A', '#F59E0B'], ['#93C5FD', '#2563EB'], ['#86EFAC', '#16A34A'], ['#FCA5A5', '#EF4444'], ['#C4B5FD', '#7C3AED'], ['#FDBA74', '#EA580C'], ['#F9A8D4', '#DB2777'], ['#A5F3FC', '#0891B2']];
    let rows = '';
    for (let r = 0; r < 6; r++) {
        const y = 46 + r * 44 - scroll;
        if (y < -40 || y > 210) continue;
        rows += `<rect x="8" y="${r1(y)}" width="${30 + (r % 3) * 8}" height="5" rx="2.5" fill="#94A3B8"/>`;
        for (let c = 0; c < 4; c++) {
            const x = 8 + c * 30 - (r === 0 ? shift : (r % 2) * shift * 0.4);
            const [a, b] = cols[(r * 3 + c) % cols.length];
            const id = `hs${r}${c}`;
            const hi = r === 0 && c === 0 && highlight >= 0;
            rows += `<defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect x="${r1(x)}" y="${r1(y + 8)}" width="26" height="26" rx="5" fill="url(#${id})"${hi ? ` stroke="${N}" stroke-width="${r1(1 + highlight)}"` : ''}/>`;
            if (hi) rows += `<text x="${r1(x + 13)}" y="${r1(y + 25)}" font-family="Inter" font-weight="900" font-size="8" text-anchor="middle" fill="#fff">2048</text>`;
            rows += `<rect x="${r1(x)}" y="${r1(y + 36)}" width="20" height="3" rx="1.5" fill="#CBD5E1"/>`;
        }
    }
    return `<rect width="100" height="200" fill="#F8FAFC"/>${rows}<rect x="0" y="0" width="100" height="34" fill="#fff"/><rect x="0" y="33" width="100" height="1" fill="#E2E8F0"/><text x="10" y="26" font-family="Inter" font-weight="900" font-size="10" fill="${N}">Game<tspan fill="#2563EB">9K</tspan></text><rect x="62" y="17" width="30" height="11" rx="5.5" fill="#EFF6FF" stroke="#BFDBFE" stroke-width="1"/><circle cx="68" cy="22.5" r="2.4" fill="none" stroke="#2563EB" stroke-width="1"/>`;
}

/** Quả cầu Trái Đất mini của nhóm: cối xay gió, hàng dừa, nhà, mây và mưa nhẹ. rot độ quay quả cầu. */
function pocketWorld(cx, cy, r, t, { rot = 0, rain = 0, windmill = 1 } = {}) {
    const items = [
        { a: -60, kind: 'windmill' }, { a: -20, kind: 'palm' }, { a: 0, kind: 'house' }, { a: 22, kind: 'palm' }, { a: 45, kind: 'tree' }, { a: 75, kind: 'palm' }, { a: 120, kind: 'tree' }, { a: 170, kind: 'house' }, { a: 220, kind: 'windmill' }, { a: 280, kind: 'tree' },
    ];
    const s = r / 300;
    const obj = (kind, k) => {
        if (kind === 'windmill') return `<path d="M-14 0L-6 -130L6 -130L14 0Z" fill="#fff" stroke="${N}" stroke-width="5"/><g transform="translate(0 -130) rotate(${r1(t * 160 * windmill + k * 40)})">${[0, 90, 180, 270].map((a) => `<path d="M0 0L-10 -70L10 -70Z" fill="${a % 180 ? '#FBBF24' : '#fff'}" stroke="${N}" stroke-width="4" transform="rotate(${a})"/>`).join('')}<circle r="9" fill="${N}"/></g>`;
        if (kind === 'palm') return `<path d="M0 0Q8 -50 2 -100" stroke="#92400E" stroke-width="12" fill="none" stroke-linecap="round"/><g transform="translate(2 -100) rotate(${r1(wave(t + k, 2.2, 10))})">${[-60, -20, 20, 60, 100].map((a) => `<path d="M0 0Q30 -20 60 10Q30 0 0 6Z" fill="#16A34A" stroke="${N}" stroke-width="3" transform="rotate(${a - 40})"/>`).join('')}<circle cx="-4" cy="8" r="7" fill="#7C2D12"/><circle cx="6" cy="10" r="7" fill="#7C2D12"/></g>`;
        if (kind === 'house') return `<rect x="-36" y="-56" width="72" height="56" fill="#FFF7ED" stroke="${N}" stroke-width="5"/><path d="M-46 -54L0 -96L46 -54Z" fill="#F97316" stroke="${N}" stroke-width="5"/><rect x="-10" y="-34" width="20" height="34" fill="#2563EB"/>`;
        return Wd.tree(0, 0, 0.6, t, { seed: k });
    };
    const id = `pw${Math.round(cx)}`;
    let o = `<circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(r * 1.12)}" fill="#93C5FD" opacity="0.35"/>`;
    o += `<defs><clipPath id="${id}"><circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(r)}"/></clipPath></defs><g clip-path="url(#${id})"><circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(r)}" fill="#4ADE80"/><g transform="rotate(${r1(rot)} ${r1(cx)} ${r1(cy)})"><path d="M${r1(cx - r)} ${r1(cy + r * 0.2)}Q${r1(cx)} ${r1(cy + r * 0.6)} ${r1(cx + r)} ${r1(cy + r * 0.1)}L${r1(cx + r)} ${r1(cy + r)}L${r1(cx - r)} ${r1(cy + r)}Z" fill="#3B82F6"/><path d="M${r1(cx - r * 0.6)} ${r1(cy - r * 0.2)}q${r1(r * 0.3)} ${r1(-r * 0.2)} ${r1(r * 0.5)} 0" stroke="#22C55E" stroke-width="${r1(r * 0.08)}" fill="none" stroke-linecap="round"/></g></g><circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(r)}" fill="none" stroke="${N}" stroke-width="6"/>`;
    o += items.map((it, k) => { const a = it.a + rot; if (Math.cos((a * Math.PI) / 180) < -0.1) return ''; return `<g transform="rotate(${r1(a)} ${r1(cx)} ${r1(cy)}) translate(${r1(cx)} ${r1(cy - r + 4)}) scale(${r2(s * 1.1)})">${obj(it.kind, k)}</g>`; }).join('');
    // mây và mưa nhẹ
    const cxl = cx + r * 0.55, cyl = cy - r * 1.25;
    o += Wd.cloud(cxl, cyl, r / 330);
    if (rain > 0) o += Array.from({ length: 12 }, (_, i) => { const x = cxl - r * 0.25 + (i % 6) * r * 0.09, y = cyl + r * 0.12 + (((t * 1.6 + i * 0.37) % 1) * r * 0.45); return `<path d="M${r1(x)} ${r1(y)}l-4 14" stroke="#3B82F6" stroke-width="4" stroke-linecap="round" opacity="${r2(rain)}"/>`; }).join('');
    return o;
}

// ---------------------------------------------------------------- hệ Mặt Trời theo kinh độ thật
/**
 * Kinh độ hoàng đạo nhật tâm xấp xỉ của các hành tinh (phần tử quỹ đạo J2000 của NASA JPL,
 * "Approximate Positions of the Planets", bảng 1; bỏ qua độ nghiêng, thêm phương trình tâm).
 */
const ELEM = {
    mercury: [252.2503235, 149472.67411175, 77.45779628, 0.20563593],
    venus: [181.9790995, 58517.81538729, 131.60246718, 0.00677672],
    earth: [100.46457166, 35999.37244981, 102.93768193, 0.01671123],
    mars: [-4.55343205, 19140.30268499, -23.94362959, 0.0933941],
    jupiter: [34.39644051, 3034.74612775, 14.72847983, 0.04838624],
    saturn: [49.95424423, 1222.49362201, 92.59887831, 0.05386179],
    uranus: [313.23810451, 428.48202785, 170.95427630, 0.04725744],
    neptune: [-55.12002969, 218.45945325, 44.96476227, 0.00859048],
};
function longitude(id, date) {
    const T = (date.getTime() / 86400000 + 2440587.5 - 2451545.0) / 36525;
    const [L0, Ld, w, e] = ELEM[id];
    const M = (((L0 + Ld * T - w) % 360) + 360) % 360 * (Math.PI / 180);
    const nu = M + (2 * e - (e ** 3) / 4) * Math.sin(M) + (5 / 4) * e * e * Math.sin(2 * M);
    return ((((nu * 180) / Math.PI + w) % 360) + 360) % 360;
}
/** Bán kính quỹ đạo kiểu "Dễ nhìn" (giữ thứ tự, không đúng tỉ lệ). */
const EASY = { mercury: 1, venus: 1.55, earth: 2.15, mars: 2.8, jupiter: 3.7, saturn: 4.5, uranus: 5.2, neptune: 5.85 };
const SIZE = { mercury: 0.16, venus: 0.24, earth: 0.25, mars: 0.2, jupiter: 0.5, saturn: 0.42, uranus: 0.32, neptune: 0.32, moon: 0.1, sun: 0.62 };
const DATE = new Date(Date.UTC(2026, 11, 19));
/** Toạ độ của từng chặng trên bản đồ (tâm cx, cy, đơn vị u px). */
function stagePos(cx, cy, u) {
    const pos = { sun: [cx, cy] };
    for (const id of Object.keys(EASY)) {
        const a = (longitude(id, DATE) * Math.PI) / 180;
        pos[id] = [cx + Math.cos(a) * EASY[id] * u, cy - Math.sin(a) * EASY[id] * u];
    }
    const ea = (longitude('earth', DATE) * Math.PI) / 180;
    pos.moon = [pos.earth[0] + Math.cos(ea + 0.9) * u * 0.38, pos.earth[1] - Math.sin(ea + 0.9) * u * 0.38];
    return pos;
}
/** Bản đồ 10 chặng: quỹ đạo, hành tinh, đường đi đánh số vẽ dần (route 0–1). */
function solarMap(cx, cy, u, t, { route = 1, lang = 'vi', labels = true, names = false } = {}) {
    const pos = stagePos(cx, cy, u);
    let o = Object.keys(EASY).map((id) => `<circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(EASY[id] * u)}" fill="none" stroke="#94A3B8" stroke-width="2" opacity="0.35"/>`).join('');
    const order = Wd.STAGES.map((s) => s.id);
    // đường đi theo thứ tự chặng, vẽ dần
    const segs = order.slice(1).map((id, i) => [pos[order[i]], pos[id]]);
    const total = segs.length;
    segs.forEach(([a, b], i) => {
        const k = clamp(route * total - i);
        if (k <= 0) return;
        const x2 = lerp(a[0], b[0], k), y2 = lerp(a[1], b[1], k);
        o += `<path d="M${r1(a[0])} ${r1(a[1])}L${r1(x2)} ${r1(y2)}" stroke="#FBBF24" stroke-width="4" stroke-dasharray="2 12" stroke-linecap="round" opacity="0.9"/>`;
    });
    for (const id of order) {
        const [x, y] = pos[id];
        o += Wd.planet(id, x, y, SIZE[id] * u, t);
    }
    if (labels) order.forEach((id, i) => {
        const k = clamp(route * total - i + 1);
        if (k <= 0) return;
        const [x, y] = pos[id];
        const st = Wd.STAGES[i];
        const off = SIZE[id] * u + 26;
        const bx = x + off * 0.62, by = y - off * 0.62;
        o += `<g opacity="${r2(k)}" transform="translate(${r1(bx)} ${r1(by)}) scale(${r2(E.outBack(k, 2))})"><circle r="19" fill="#FBBF24" stroke="${N}" stroke-width="3"/><text y="8" font-family="Inter" font-weight="900" font-size="22" text-anchor="middle" fill="${N}">${i + 1}</text></g>`;
        if (names) o += `<text x="${r1(x)}" y="${r1(y + off + 12)}" opacity="${r2(k)}" font-family="Inter" font-weight="700" font-size="22" text-anchor="middle" fill="#fff" stroke="${N}" stroke-width="5" paint-order="stroke">${lang === 'en' ? st.en : st.vi}</text>`;
    });
    return { svg: o, pos };
}

/** Cờ trọng tài vàng có sao, cán dài len. */
function flag(x, y, len, t, up = 1) {
    const w = wave(t, 0.5, 6);
    return `<path d="M${r1(x)} ${r1(y)}L${r1(x)} ${r1(y - len)}" stroke="${N}" stroke-width="6" stroke-linecap="round"/><path d="M${r1(x)} ${r1(y - len)}Q${r1(x + 40)} ${r1(y - len - 14 + w)} ${r1(x + 80)} ${r1(y - len + w)}L${r1(x + 80)} ${r1(y - len + 50 + w)}Q${r1(x + 40)} ${r1(y - len + 36 + w)} ${r1(x)} ${r1(y - len + 50)}Z" fill="#FBBF24" stroke="${N}" stroke-width="4" stroke-linejoin="round"/><path d="${star(x + 40, y - len + 22 + w * 0.6, 12)}" fill="#fff"/>`;
}
function ball(x, y, r, t) {
    return `<g transform="rotate(${r1(t * 400)} ${r1(x)} ${r1(y)})"><circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="#fff" stroke="${N}" stroke-width="4"/><path d="${star(x, y, r * 0.5)}" fill="${N}"/></g>`;
}
function bench(x, y, w) {
    return `<rect x="${r1(x)}" y="${r1(y - 46)}" width="${r1(w)}" height="16" rx="8" fill="#B45309" stroke="${N}" stroke-width="4"/><rect x="${r1(x)}" y="${r1(y - 90)}" width="${r1(w)}" height="14" rx="7" fill="#B45309" stroke="${N}" stroke-width="4"/><path d="M${r1(x + 20)} ${r1(y - 30)}V${r1(y)}M${r1(x + w - 20)} ${r1(y - 30)}V${r1(y)}M${r1(x + 24)} ${r1(y - 76)}V${r1(y - 46)}M${r1(x + w - 24)} ${r1(y - 76)}V${r1(y - 46)}" stroke="${N}" stroke-width="8" stroke-linecap="round"/>`;
}
/** Trời chiều tối (hoàng hôn). */
function skyDusk(W, H) {
    return `<defs><linearGradient id="dusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4C1D95"/><stop offset="0.55" stop-color="#F472B6"/><stop offset="1" stop-color="#FDBA74"/></linearGradient></defs><rect x="-300" y="-300" width="${W + 600}" height="${H + 600}" fill="url(#dusk)"/>`;
}
/** Trời bình minh. */
function skyDawn(W, H, k = 0) {
    const top = k < 0.5 ? '#FDA4AF' : '#7DD3FC';
    return `<defs><linearGradient id="dawn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#93C5FD"/><stop offset="0.7" stop-color="#FBCFE8"/><stop offset="1" stop-color="#FDE68A"/></linearGradient></defs><rect x="-300" y="-300" width="${W + 600}" height="${H + 600}" fill="url(#dawn)"/>${top ? '' : ''}`;
}
/** Mặt đất Sao Hỏa (đỏ gỉ, đá) và bầu trời ban ngày màu vàng nâu nhạt như ảnh của xe tự hành NASA. */
function mars(W, H, gy) {
    const rocks = Array.from({ length: 10 }, (_, i) => `<ellipse cx="${r1(Wd.rnd(i, 71) * W)}" cy="${r1(gy + 40 + Wd.rnd(i, 72) * (H - gy - 60))}" rx="${r1(14 + Wd.rnd(i, 73) * 30)}" ry="${r1(8 + Wd.rnd(i, 74) * 12)}" fill="#7C2D12" stroke="${N}" stroke-width="3"/>`).join('');
    return `<defs><linearGradient id="marssky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C8946B"/><stop offset="1" stop-color="#E8C39E"/></linearGradient></defs><rect x="-300" y="-300" width="${W + 600}" height="${H + 600}" fill="url(#marssky)"/><path d="M-200 ${gy - 80}Q${W * 0.3} ${gy - 160} ${W * 0.6} ${gy - 90}T${W + 200} ${gy - 100}L${W + 200} ${gy}L-200 ${gy}Z" fill="#A9542B" stroke="${N}" stroke-width="5"/><path d="M-200 ${gy + 10}Q${W * 0.4} ${gy - 30} ${W + 200} ${gy}L${W + 200} ${H + 300}L-200 ${H + 300}Z" fill="#C1440E" stroke="${N}" stroke-width="5"/>${rocks}`;
}

module.exports = { homeScreen, pocketWorld, solarMap, stagePos, longitude, flag, ball, bench, skyDusk, skyDawn, mars, DATE };

// ---------------------------------------------------------------- quay màn hình thật (capture.cjs)
const fsx = require('fs');
const pathx = require('path');
const CAP = pathx.join(__dirname, '.cache/cap');
const capCache = {};
/** Số khung đã quay của một đoạn (0 nếu chưa quay: phim dùng màn minh hoạ). */
function capCount(name) {
    try { return JSON.parse(fsx.readFileSync(pathx.join(CAP, name, 'meta.json'), 'utf8')).frames; } catch { return 0; }
}
/** Khung i của đoạn quay, đặt vừa màn hình điện thoại hệ 100 × 200; null nếu không có. */
function capScreen(name, i, max) {
    const n = Math.min(capCount(name), max || 1e9);
    if (!n) return null;
    const k = Math.max(0, Math.min(n - 1, Math.floor(i)));
    const key = `${name}/${k}`;
    if (!capCache[key]) {
        const f = pathx.join(CAP, name, `f${String(k + 1).padStart(4, '0')}.jpg`);
        if (!fsx.existsSync(f)) return null;
        capCache[key] = 'data:image/jpeg;base64,' + fsx.readFileSync(f).toString('base64');
    }
    return `<rect x="6" y="10" width="88" height="180" fill="#fff"/><image href="${capCache[key]}" x="6" y="10" width="88" height="180" preserveAspectRatio="xMidYMin slice"/>`;
}
module.exports.capScreen = capScreen;
module.exports.capCount = capCount;

/**
 * Trái Đất 3D thật (đoạn quay earth3d) cắt tròn quanh quả cầu: tâm quả cầu trong khung quay ở
 * (195, 400), bán kính khoảng 160 px. Đặt tâm ở (cx, cy), bán kính quả cầu r. null nếu chưa quay.
 */
function capGlobe(name, i, cx, cy, r) {
    const img = capScreen(name, i);
    if (!img) return null;
    const href = /href="([^"]+)"/.exec(img)[1];
    const k = r / 160, R = r * 1.32;
    const id = `glb${Math.round(cx)}`;
    return `<circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(R + 10)}" fill="#93C5FD" opacity="0.35"/><defs><clipPath id="${id}"><circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(R)}"/></clipPath></defs><g clip-path="url(#${id})"><rect x="${r1(cx - R)}" y="${r1(cy - R)}" width="${r1(2 * R)}" height="${r1(2 * R)}" fill="#1E1B4B"/><image href="${href}" x="${r1(cx - 195 * k)}" y="${r1(cy - 400 * k)}" width="${r1(390 * k)}" height="${r1(844 * k)}"/></g><circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(R)}" fill="none" stroke="${N}" stroke-width="6"/>`;
}
module.exports.capGlobe = capGlobe;
