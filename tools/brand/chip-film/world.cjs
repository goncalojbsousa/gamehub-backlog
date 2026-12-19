/**
 * Bối cảnh và đạo cụ của phim Chip: trời, đồi cỏ, cây, mây, vũ trụ, Trái Đất, Mặt Trăng, hệ Mặt
 * Trời, phòng khách, sân chơi, Garage, điện thoại và màn chơi game. Vẽ phẳng cùng nét với Chip
 * (viền xanh đêm, màu brand book). Mọi hàm nhận t (giây) để cử động; cùng t thì cùng hình.
 *
 * Màu hành tinh lấy theo màu ảnh thật (ảnh NASA phạm vi công cộng, chỉ để tham khảo màu, không
 * chép ảnh): Sao Thủy xám nâu, Sao Kim vàng nhạt, Sao Hỏa đỏ gỉ, Sao Mộc dải be và nâu, Sao Thổ
 * vàng nhạt có vành, Sao Thiên Vương xanh lơ nhạt, Sao Hải Vương xanh lam đậm.
 */
const fs = require('fs');
const path = require('path');
const { r1, r2, clamp, lerp, wave } = require('./ease.cjs');
const L = require('../chipfox-brand/lib.cjs');
const { C, star } = L;
const N = C.night;
const ol = (w = 5) => `stroke="${N}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;

// ---------------------------------------------------------------- tiện ích
const g = (inner, { x = 0, y = 0, s = 1, r = 0, o = 1, sx, sy } = {}) => {
    const sc = sx !== undefined ? `${r2(sx * s)} ${r2((sy ?? 1) * s)}` : r2(s);
    const tf = `translate(${r1(x)} ${r1(y)})${r ? ` rotate(${r1(r)})` : ''}${sc !== '1' ? ` scale(${sc})` : ''}`;
    return `<g transform="${tf}"${o < 1 ? ` opacity="${r2(Math.max(0, o))}"` : ''}>${inner}</g>`;
};
/** Hạt giả ngẫu nhiên cố định. */
const rnd = (i, s = 1) => Math.abs(Math.sin(i * 12.9898 + s * 78.233) * 43758.5453) % 1;

// ---------------------------------------------------------------- trời ban ngày
function skyDay(W, H, { top = '#7DD3FC', bottom = '#E0F2FE', id = 'skyd' } = {}) {
    return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient></defs><rect x="-50" y="-50" width="${W + 100}" height="${H + 100}" fill="url(#${id})"/>`;
}
function sun(x, y, r, t) {
    const rays = Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2 + t * 0.15;
        const r0 = r * 1.25, r2_ = r * (1.55 + 0.08 * Math.sin(t * 2 + i));
        return `<path d="M${r1(x + Math.cos(a) * r0)} ${r1(y + Math.sin(a) * r0)}L${r1(x + Math.cos(a) * r2_)} ${r1(y + Math.sin(a) * r2_)}" stroke="${C.gold}" stroke-width="${r1(r * 0.12)}" stroke-linecap="round" opacity="0.8"/>`;
    }).join('');
    return `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r * 1.35)}" fill="${C.gold}" opacity="0.22"/>${rays}<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="${C.gold}" ${ol(r * 0.06)}/>`;
}
function cloud(x, y, s = 1, o = 0.96) {
    return g(`<g fill="#fff"><ellipse cx="0" cy="0" rx="70" ry="34"/><ellipse cx="50" cy="-18" rx="50" ry="36"/><ellipse cx="-50" cy="6" rx="44" ry="26"/><ellipse cx="-10" cy="-30" rx="40" ry="32"/></g><path d="M-92 14Q-40 30 20 26Q70 30 104 8" stroke="#BFDBFE" stroke-width="6" fill="none" stroke-linecap="round"/>`, { x, y, s, o });
}
/** Mây trôi: lớp mây lặp theo chiều ngang. */
function clouds(W, H, t, { speed = 12, n = 4, y0 = 0.12, y1 = 0.32, s = 1, seed = 3 } = {}) {
    return Array.from({ length: n }, (_, i) => {
        const span = W + 500;
        const x = ((rnd(i, seed) * span + t * speed * (0.6 + rnd(i, seed + 1) * 0.8)) % span) - 250;
        return cloud(x, H * lerp(y0, y1, rnd(i, seed + 2)), s * (0.7 + rnd(i, seed + 3) * 0.6));
    }).join('');
}
/** Đồi cỏ: mặt đất cong từ y, màu col, nhấp nhô theo seed. */
function hill(W, H, y, col, { amp = 40, seed = 1, stroke = true, dx = 0 } = {}) {
    const pts = [];
    for (let i = 0; i <= 8; i++) {
        const x = -200 + ((W + 400) * i) / 8 + dx;
        pts.push([x, y - amp * Math.sin(i * 1.3 + seed) - amp * 0.4 * Math.cos(i * 2.1 + seed * 2)]);
    }
    let d = `M${r1(pts[0][0])} ${r1(pts[0][1])}`;
    for (let i = 1; i < pts.length; i++) {
        const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
        d += `C${r1(x0 + (x1 - x0) / 2)} ${r1(y0)} ${r1(x0 + (x1 - x0) / 2)} ${r1(y1)} ${r1(x1)} ${r1(y1)}`;
    }
    return `<path d="${d}L${r1(W + 400 + dx)} ${H + 200}L${r1(-200 + dx)} ${H + 200}Z" fill="${col}"${stroke ? ` ${ol(5)}` : ''}/>`;
}
/** Cây tròn, tán đung đưa nhẹ theo gió. */
function tree(x, y, s, t, { col = '#16A34A', seed = 0 } = {}) {
    const sway = wave(t + seed, 3.2, 2.5);
    return g(`<path d="M-10 0L-7 -90L7 -90L10 0Z" fill="#92400E" ${ol(4)}/>${g(`<circle cx="0" cy="-130" r="62" fill="${col}" ${ol(5)}/><circle cx="-44" cy="-100" r="38" fill="${col}" ${ol(5)}/><circle cx="44" cy="-104" r="40" fill="${col}" ${ol(5)}/><circle cx="-20" cy="-150" r="18" fill="#4ADE80" opacity="0.7"/><circle cx="26" cy="-118" r="10" fill="${C.coral}" opacity="0.9"/><circle cx="-36" cy="-106" r="9" fill="${C.coral}" opacity="0.9"/>`, { r: sway })}`, { x, y, s });
}
/** Hoa nhỏ và cỏ lơ thơ. */
function flowers(W, y, t, n = 14, seed = 5) {
    return Array.from({ length: n }, (_, i) => {
        const x = rnd(i, seed) * W, yy = y + rnd(i, seed + 1) * 60, c = [C.gold, C.coral, '#fff', '#C4B5FD'][i % 4];
        const sw = wave(t + i, 2.6, 4);
        return g(`<path d="M0 0Q2 -10 0 -18" stroke="#15803D" stroke-width="3" fill="none"/><g transform="translate(0 -20)">${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-6" rx="4" ry="6" fill="${c}" transform="rotate(${a})"/>`).join('')}<circle r="3.5" fill="${C.gold}"/></g>`, { x, y: yy, r: sw, s: 1.4 });
    }).join('');
}
/** Chim bay xa (nét chữ v). */
function birds(W, H, t, n = 3) {
    return Array.from({ length: n }, (_, i) => {
        const x = ((t * 60 + i * 140) % (W + 300)) - 150, y = H * 0.18 + i * 26 + wave(t, 1.6, 6, i);
        const f = wave(t, 0.35, 8, i);
        return `<path d="M${r1(x - 14)} ${r1(y - f)}Q${r1(x - 6)} ${r1(y - 4)} ${r1(x)} ${r1(y)}Q${r1(x + 6)} ${r1(y - 4)} ${r1(x + 14)} ${r1(y - f)}" stroke="${N}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    }).join('');
}

// ---------------------------------------------------------------- vũ trụ
function space(W, H, t, { id = 'spc', n = 160, seed = 7 } = {}) {
    const stars = Array.from({ length: n }, (_, i) => {
        const x = rnd(i, seed) * W, y = rnd(i, seed + 1) * H, r = 0.8 + rnd(i, seed + 2) * 2.2;
        const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * (1 + rnd(i, seed + 3) * 2) + i));
        return `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="#fff" opacity="${r2(tw)}"/>`;
    }).join('');
    return `<defs><radialGradient id="${id}" cx="0.5" cy="0.4" r="0.8"><stop offset="0" stop-color="${C.night}"/><stop offset="1" stop-color="${C.space}"/></radialGradient></defs><rect x="-50" y="-50" width="${W + 100}" height="${H + 100}" fill="url(#${id})"/>${stars}`;
}
/** Sao lấp lánh bốn cánh vàng. */
const sparkle = (x, y, r, a = 1) => (a <= 0 ? '' : `<path d="${star(x, y, r)}" fill="${C.gold}" opacity="${r2(a)}"/>`);

/** Trái Đất: biển xanh, lục địa xanh lá và nâu, mây trắng; rot 0–1 xoay. */
function earth(cx, cy, r, rot = 0, { id = 'earth' } = {}) {
    const lands = [
        [-0.55, -0.25, 0.35, 0.42], [-0.35, 0.3, 0.22, 0.38], [0.15, -0.3, 0.3, 0.25], [0.25, 0.15, 0.2, 0.35], [0.6, -0.05, 0.18, 0.2], [0.85, 0.45, 0.16, 0.12],
    ];
    const cl = [[-0.3, -0.5, 0.4, 0.07], [0.3, 0.55, 0.45, 0.07], [0.6, -0.4, 0.25, 0.06], [-0.6, 0.15, 0.3, 0.06]];
    const blob = ([x, y, w, h], col, shift, k = 0) => {
        const xx = ((((x + shift + 1) % 2) + 2) % 2) - 1;
        return [xx, xx - 2, xx + 2].map((v) => {
            const n = 11, pts = [];
            for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; const rr = 0.75 + 0.35 * rnd(i + k * 13, 61 + k); pts.push([cx + (v + Math.cos(a) * w * rr) * r, cy + (y + Math.sin(a) * h * rr) * r]); }
            let d = `M${r1((pts[0][0] + pts[n - 1][0]) / 2)} ${r1((pts[0][1] + pts[n - 1][1]) / 2)}`;
            for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; d += `Q${r1(p[0])} ${r1(p[1])} ${r1((p[0] + q[0]) / 2)} ${r1((p[1] + q[1]) / 2)}`; }
            return `<path d="${d}Z" fill="${col}"/>`;
        }).join('');
    };
    return `<defs><clipPath id="${id}c"><circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(r)}"/></clipPath><radialGradient id="${id}s" cx="0.35" cy="0.3" r="0.9"><stop offset="0.55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#0B1026" stop-opacity="0.55"/></radialGradient></defs>` +
        `<circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(r * 1.08)}" fill="#60A5FA" opacity="0.25"/>` +
        `<g clip-path="url(#${id}c)"><circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(r)}" fill="#1D5FBF"/>${lands.map((l, i) => blob(l, '#3E9B4F', rot * 2, i) + (i % 2 ? blob([l[0] + 0.05, l[1] + 0.04, l[2] * 0.45, l[3] * 0.4], '#B4894F', rot * 2, i + 7) : '')).join('')}<ellipse cx="${r1(cx)}" cy="${r1(cy - r * 0.95)}" rx="${r1(r * 0.6)}" ry="${r1(r * 0.14)}" fill="#F8FAFC"/><ellipse cx="${r1(cx)}" cy="${r1(cy + r * 0.97)}" rx="${r1(r * 0.6)}" ry="${r1(r * 0.12)}" fill="#F8FAFC"/>${cl.map((c, i) => blob(c, '#FFFFFF', rot * 2.6, i + 20)).join('')}<circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(r)}" fill="url(#${id}s)"/></g>` +
        `<circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(r)}" fill="none" ${ol(Math.max(2, r * 0.03))}/>`;
}
/** Mặt Trăng xám có hố. */
function moon(cx, cy, r, { id = 'moon' } = {}) {
    const craters = [[-0.3, -0.25, 0.18], [0.25, -0.35, 0.1], [0.3, 0.2, 0.2], [-0.25, 0.35, 0.12], [0.02, 0.02, 0.08], [-0.55, 0.05, 0.08]];
    return `<defs><clipPath id="${id}c"><circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(r)}"/></clipPath></defs><circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(r * 1.06)}" fill="#E5E7EB" opacity="0.18"/><g clip-path="url(#${id}c)"><circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(r)}" fill="#B8B8B5"/><ellipse cx="${r1(cx - r * 0.2)}" cy="${r1(cy - r * 0.1)}" rx="${r1(r * 0.45)}" ry="${r1(r * 0.3)}" fill="#8F8E8A" opacity="0.6"/>${craters.map(([x, y, s]) => `<circle cx="${r1(cx + x * r)}" cy="${r1(cy + y * r)}" r="${r1(s * r)}" fill="#9A9995" stroke="#7D7C78" stroke-width="${r1(r * 0.015)}"/>`).join('')}<circle cx="${r1(cx + r * 0.35)}" cy="${r1(cy + r * 0.2)}" r="${r1(r * 1.1)}" fill="#0B1026" opacity="0.18"/></g><circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(r)}" fill="none" ${ol(Math.max(2, r * 0.03))}/>`;
}
/** Mặt đất Mặt Trăng (bề mặt xám, hố). */
function moonGround(W, H, y) {
    const cr = Array.from({ length: 9 }, (_, i) => `<ellipse cx="${r1(rnd(i, 21) * W)}" cy="${r1(y + 40 + rnd(i, 22) * (H - y - 60))}" rx="${r1(30 + rnd(i, 23) * 70)}" ry="${r1(8 + rnd(i, 24) * 16)}" fill="#8F8E8A" stroke="#6B6A66" stroke-width="3"/>`).join('');
    return `<path d="M-200 ${y + 20}Q${W * 0.3} ${y - 30} ${W * 0.6} ${y + 6}T${W + 200} ${y}L${W + 200} ${H + 200}L-200 ${H + 200}Z" fill="#B8B8B5" ${ol(5)}/>${cr}`;
}

/** Thứ tự 10 chặng (docs/quy-tac/03) và màu ảnh thật của từng thiên thể. */
const STAGES = [
    { id: 'earth', vi: 'Trái Đất', en: 'Earth' },
    { id: 'moon', vi: 'Mặt Trăng', en: 'Moon', col: '#B8B8B5' },
    { id: 'mars', vi: 'Sao Hỏa', en: 'Mars', col: '#C1440E' },
    { id: 'venus', vi: 'Sao Kim', en: 'Venus', col: '#E6C88A' },
    { id: 'mercury', vi: 'Sao Thủy', en: 'Mercury', col: '#9C9690' },
    { id: 'jupiter', vi: 'Sao Mộc', en: 'Jupiter', col: '#D8CA9D' },
    { id: 'saturn', vi: 'Sao Thổ', en: 'Saturn', col: '#E3D3A0' },
    { id: 'uranus', vi: 'Sao Thiên Vương', en: 'Uranus', col: '#A8DDE3' },
    { id: 'neptune', vi: 'Sao Hải Vương', en: 'Neptune', col: '#3E66C9' },
    { id: 'sun', vi: 'Mặt Trời', en: 'Sun', col: '#FDB813' },
];
/** Một hành tinh theo id, tâm (cx, cy), bán kính r. */
function planet(id, cx, cy, r, t = 0) {
    const P = STAGES.find((s) => s.id === id);
    if (id === 'earth') return earth(cx, cy, r, t * 0.02, { id: `pl${id}` });
    if (id === 'moon') return moon(cx, cy, r, { id: `pl${id}` });
    if (id === 'sun') return `<circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(r * 1.5)}" fill="#FDB813" opacity="0.18"/><circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(r * 1.2)}" fill="#FDB813" opacity="0.3"/><circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(r)}" fill="#FFD95A"/><circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(r * 0.8)}" fill="#FFF3B0" opacity="0.6"/>`;
    const id2 = `pl${id}c`;
    let deco = '';
    if (id === 'jupiter') deco = [[-0.5, '#B07F35', 0.09], [-0.2, '#C9A46A', 0.07], [0.15, '#A86F35', 0.1], [0.45, '#C9A46A', 0.07]].map(([y, c, h]) => `<rect x="${r1(cx - r)}" y="${r1(cy + y * r)}" width="${r1(2 * r)}" height="${r1(h * r * 2)}" fill="${c}"/>`).join('') + `<ellipse cx="${r1(cx + r * 0.3)}" cy="${r1(cy + r * 0.32)}" rx="${r1(r * 0.18)}" ry="${r1(r * 0.1)}" fill="#C1502E"/>`;
    if (id === 'saturn') deco = [[-0.3, '#C9B47A', 0.08], [0.2, '#CDB98A', 0.1]].map(([y, c, h]) => `<rect x="${r1(cx - r)}" y="${r1(cy + y * r)}" width="${r1(2 * r)}" height="${r1(h * r * 2)}" fill="${c}"/>`).join('');
    if (id === 'mars') deco = `<ellipse cx="${r1(cx)}" cy="${r1(cy - r * 0.92)}" rx="${r1(r * 0.35)}" ry="${r1(r * 0.12)}" fill="#F1F5F9"/><ellipse cx="${r1(cx - r * 0.2)}" cy="${r1(cy + r * 0.1)}" rx="${r1(r * 0.4)}" ry="${r1(r * 0.15)}" fill="#8B2F0B" opacity="0.6"/>`;
    if (id === 'mercury') deco = [[-0.3, -0.2, 0.15], [0.3, 0.25, 0.12], [0.1, -0.4, 0.08]].map(([x, y, s]) => `<circle cx="${r1(cx + x * r)}" cy="${r1(cy + y * r)}" r="${r1(s * r)}" fill="#7E7873"/>`).join('');
    if (id === 'venus') deco = `<ellipse cx="${r1(cx)}" cy="${r1(cy - r * 0.2)}" rx="${r1(r)}" ry="${r1(r * 0.18)}" fill="#F3DDA8" opacity="0.7"/>`;
    const ring = id === 'saturn'
        ? (front) => `<ellipse cx="${r1(cx)}" cy="${r1(cy)}" rx="${r1(r * 2.1)}" ry="${r1(r * 0.55)}" fill="none" stroke="#D9C58F" stroke-width="${r1(r * 0.28)}" ${front ? `clip-path="url(#${id2}f)"` : ''} opacity="0.95"/>`
        : null;
    const shade = `<circle cx="${r1(cx + r * 0.35)}" cy="${r1(cy + r * 0.2)}" r="${r1(r * 1.05)}" fill="#0B1026" opacity="0.2"/>`;
    return `<defs><clipPath id="${id2}"><circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(r)}"/></clipPath>${ring ? `<clipPath id="${id2}f"><rect x="${r1(cx - r * 3)}" y="${r1(cy)}" width="${r1(r * 6)}" height="${r1(r * 2)}"/></clipPath>` : ''}</defs>${ring ? ring(false) : ''}<g clip-path="url(#${id2})"><circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(r)}" fill="${P.col}"/>${deco}${shade}</g><circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(r)}" fill="none" ${ol(Math.max(2, r * 0.04))}/>${ring ? ring(true) : ''}`;
}

// ---------------------------------------------------------------- nhà, sân, Garage
/** Phòng khách buổi tối (8 giờ): tường ấm, cửa sổ trời đêm, đèn, sofa, đồng hồ 8:00. */
function livingRoom(W, H, t) {
    const fy = H * 0.74;
    const win = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="18" fill="${C.night}" ${ol(6)}/>${moon(x + w * 0.72, y + h * 0.3, h * 0.12, { id: 'lrm' })}${[0, 1, 2, 3, 4, 5].map((i) => sparkle(x + w * (0.12 + rnd(i, 31) * 0.5), y + h * (0.15 + rnd(i, 32) * 0.6), 6 + 3 * Math.sin(t * 2 + i), 0.9)).join('')}<path d="M${x + w / 2} ${y}V${y + h}M${x} ${y + h / 2}H${x + w}" stroke="#FDE68A" stroke-width="10"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="18" fill="none" ${ol(6)}/>`;
    const clock = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" ${ol(5)}/><path d="M${x} ${y}V${y - r * 0.6}" stroke="${N}" stroke-width="6" stroke-linecap="round"/><path d="M${x} ${y}L${r1(x - r * 0.42)} ${r1(y + r * 0.25)}" stroke="${N}" stroke-width="7" stroke-linecap="round"/>${[0, 3, 6, 9].map((i) => `<circle cx="${r1(x + Math.sin(i * Math.PI / 6) * r * 0.8)}" cy="${r1(y - Math.cos(i * Math.PI / 6) * r * 0.8)}" r="4" fill="${N}"/>`).join('')}`;
    return `<rect x="-50" y="-50" width="${W + 100}" height="${H + 100}" fill="#FDE7C7"/><rect x="-50" y="${fy}" width="${W + 100}" height="${H}" fill="#D6A26A" ${ol(5)}/>${Array.from({ length: 12 }, (_, i) => `<path d="M${i * 180 - 40} ${fy}L${i * 180 - 140} ${H + 20}" stroke="#B9844F" stroke-width="4"/>`).join('')}` +
        win(W * 0.08, H * 0.12, W * 0.24, H * 0.36) + clock(W * 0.5, H * 0.2, Math.min(W, H) * 0.06) +
        `<g><path d="M${W * 0.86} ${fy}V${H * 0.3}" stroke="${N}" stroke-width="8"/><path d="M${W * 0.8} ${H * 0.3}L${W * 0.92} ${H * 0.3}L${W * 0.89} ${H * 0.18}L${W * 0.83} ${H * 0.18}Z" fill="${C.gold}" ${ol(5)}/><ellipse cx="${W * 0.86}" cy="${H * 0.36}" rx="${W * 0.12}" ry="${H * 0.1}" fill="#FDE68A" opacity="0.35"/></g>`;
}
/** Sofa (vườn hoặc phòng khách). */
function sofa(x, y, w, col = '#FDBA74') {
    const h = w * 0.36;
    return `<g transform="translate(${r1(x)} ${r1(y)})"><rect x="0" y="${r1(-h)}" width="${r1(w)}" height="${r1(h * 0.62)}" rx="${r1(h * 0.2)}" fill="${col}" ${ol(5)}/><rect x="${r1(-w * 0.04)}" y="${r1(-h * 0.5)}" width="${r1(w * 1.08)}" height="${r1(h * 0.5)}" rx="${r1(h * 0.16)}" fill="${col}" ${ol(5)}/><rect x="${r1(w * 0.04)}" y="0" width="12" height="18" fill="${N}"/><rect x="${r1(w * 0.92)}" y="0" width="12" height="18" fill="${N}"/></g>`;
}
/** Sân chơi giờ ra chơi: không tên trường, không biển hiệu. */
function schoolyard(W, H, t) {
    const gy = H * 0.7;
    return skyDay(W, H, { id: 'sky-school' }) + sun(W * 0.86, H * 0.16, Math.min(W, H) * 0.06, t) + clouds(W, H, t, { n: 3, seed: 9 }) +
        `<rect x="-50" y="${gy - 140}" width="${W + 100}" height="140" fill="#FCD9B6" ${ol(5)}/>${Array.from({ length: Math.ceil(W / 160) + 1 }, (_, i) => `<rect x="${i * 160 + 30}" y="${gy - 110}" width="90" height="60" rx="8" fill="${C.sky}" ${ol(4)}/>`).join('')}` +
        `<rect x="-50" y="${gy}" width="${W + 100}" height="${H}" fill="#86EFAC" ${ol(5)}/><path d="M-50 ${gy + 30}H${W + 50}" stroke="#4ADE80" stroke-width="8" stroke-dasharray="30 30"/>` +
        tree(W * 0.08, gy + 10, 1.3, t, { seed: 1 }) + tree(W * 0.94, gy + 20, 1.1, t, { seed: 2 });
}
/** Garage của Chip: tường gỗ, bảng dụng cụ, bàn làm việc, cửa cuốn, đèn. */
function garage(W, H, t) {
    const fy = H * 0.76;
    const tool = (x, y, k) => [
        `<path d="M${x} ${y}v60" stroke="${N}" stroke-width="8" stroke-linecap="round"/><path d="M${x - 16} ${y}h32v16h-32z" fill="${C.blue}" ${ol(4)}/>`,
        `<path d="M${x - 10} ${y + 60}L${x} ${y}L${x + 10} ${y + 60}" stroke="${N}" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="${x}" cy="${y + 8}" r="12" fill="none" stroke="${C.orange}" stroke-width="7"/>`,
        `<rect x="${x - 8}" y="${y}" width="16" height="66" rx="6" fill="${C.gold}" ${ol(4)}/>`,
    ][k % 3];
    return `<rect x="-50" y="-50" width="${W + 100}" height="${H + 100}" fill="#E9D5B5"/>${Array.from({ length: Math.ceil(W / 120) + 2 }, (_, i) => `<path d="M${i * 120 - 20} -50V${fy}" stroke="#D4B98F" stroke-width="5"/>`).join('')}` +
        `<rect x="${W * 0.06}" y="${H * 0.14}" width="${W * 0.3}" height="${H * 0.26}" rx="14" fill="#A16207" ${ol(5)}/>${[0, 1, 2, 3, 4].map((i) => tool(W * 0.09 + i * W * 0.055, H * 0.18, i)).join('')}` +
        `<rect x="${W * 0.62}" y="${H * 0.08}" width="${W * 0.34}" height="${H * 0.5}" rx="10" fill="#CBD5E1" ${ol(5)}/>${Array.from({ length: 8 }, (_, i) => `<path d="M${W * 0.62} ${H * 0.08 + (i + 1) * H * 0.0555}H${W * 0.96}" stroke="#94A3B8" stroke-width="4"/>`).join('')}` +
        `<path d="M${W * 0.5} -50V${H * 0.06}" stroke="${N}" stroke-width="4"/><path d="M${W * 0.46} ${H * 0.06}H${W * 0.54}L${W * 0.52} ${H * 0.11}H${W * 0.48}Z" fill="${C.gold}" ${ol(4)}/><ellipse cx="${W * 0.5}" cy="${H * 0.5}" rx="${W * 0.22}" ry="${H * 0.36}" fill="#FEF3C7" opacity="${r2(0.25 + 0.03 * Math.sin(t * 3))}"/>` +
        `<rect x="-50" y="${fy}" width="${W + 100}" height="${H}" fill="#94A3B8" ${ol(5)}/><path d="M-50 ${fy + 40}H${W + 50}" stroke="#CBD5E1" stroke-width="6" stroke-dasharray="60 40"/>` +
        `<rect x="${W * 0.04}" y="${fy - 120}" width="${W * 0.26}" height="22" rx="6" fill="#B45309" ${ol(4)}/><path d="M${W * 0.06} ${fy - 98}V${fy}M${W * 0.28} ${fy - 98}V${fy}" stroke="${N}" stroke-width="8"/>`;
}

// ---------------------------------------------------------------- điện thoại, game, giao diện
/** Điện thoại đứng, góc trên trái (x, y), rộng w, cao 2w. screen: svg trong hệ 100 × 200. */
function phoneFrame(x, y, w, screen = '', { tilt = 0, glow = 0 } = {}) {
    const s = w / 100;
    const id = `ph${Math.round(x)}x${Math.round(y)}`;
    return g(`${glow ? `<rect x="-8" y="-8" width="116" height="216" rx="22" fill="${C.gold}" opacity="${r2(glow * 0.5)}"/>` : ''}<rect width="100" height="200" rx="16" fill="${N}"/><defs><clipPath id="${id}"><rect x="6" y="10" width="88" height="180" rx="9"/></clipPath></defs><rect x="6" y="10" width="88" height="180" rx="9" fill="#EFF6FF"/><g clip-path="url(#${id})">${screen}</g><rect x="38" y="4" width="24" height="3" rx="1.5" fill="#475569"/>`, { x, y, s, r: tilt });
}
/** Màn chơi game ghép số (kiểu 2048), hệ 100 × 200; merge 0–1 làm hai ô gộp lại. */
function game2048(merge = 0, t = 0) {
    const vals = [2, 4, 8, 2, 0, 16, 4, 2, 8, 2, 32, 0, 4, 0, 2, 64];
    const col = { 0: '#E2E8F0', 2: '#FDE68A', 4: '#FDBA74', 8: '#FCA5A5', 16: '#F9A8D4', 32: '#C4B5FD', 64: '#93C5FD', 128: '#86EFAC' };
    let cells = '';
    vals.forEach((v, i) => {
        const cx = 12 + (i % 4) * 20, cy = 62 + Math.floor(i / 4) * 20;
        let vv = v, sc = 1, dx = 0;
        if (i === 0 && merge > 0) { dx = Math.min(1, merge * 2) * 20; if (merge > 0.5) return; }
        if (i === 1 && merge > 0.5) { vv = 8; sc = 1 + 0.25 * Math.sin(Math.min(1, (merge - 0.5) * 3) * Math.PI); }
        cells += `<g transform="translate(${r1(cx + 8 + dx)} ${cy + 8}) scale(${r2(sc)})"><rect x="-8" y="-8" width="16" height="16" rx="3" fill="${col[vv]}"/>${vv ? `<text y="3" font-family="Inter" font-weight="800" font-size="${vv > 9 ? 6.5 : 8}" text-anchor="middle" fill="${N}">${vv}</text>` : ''}</g>`;
    });
    return `<rect width="100" height="200" fill="#FFF7ED"/><rect x="6" y="10" width="88" height="22" fill="${C.blue}"/><text x="50" y="25" font-family="Inter" font-weight="800" font-size="8" text-anchor="middle" fill="#fff">Ghép số</text><rect x="9" y="59" width="82" height="82" rx="5" fill="#CBD5E1"/>${cells}<text x="50" y="160" font-family="Inter" font-weight="700" font-size="6" text-anchor="middle" fill="${N}">Điểm ${merge > 0.5 ? 132 : 124}</text>`;
}
/** Lưới ô màu kiểu game ghép (đơn giản, không chữ), hệ 100 × 200. */
function tilesGame(t, pulse = -1) {
    const cols = ['#FDE68A', '#FDBA74', '#FCA5A5', '#93C5FD', '#86EFAC', '#C4B5FD', '#FDE68A', '#FDBA74', '#F9A8D4', '#93C5FD', '#86EFAC', '#FCA5A5'];
    return `<rect width="100" height="200" fill="#EFF6FF"/>${cols.map((c, i) => { const k = i === pulse ? 1.15 : 1; const x = 14 + (i % 3) * 26, y = 50 + Math.floor(i / 3) * 26; return `<g transform="translate(${x + 11} ${y + 11}) scale(${k})"><rect x="-11" y="-11" width="22" height="22" rx="5" fill="${c}" stroke="${N}" stroke-width="1.5"/></g>`; }).join('')}`;
}
/** Bàn cờ caro, hệ 100 × 200. */
function caroGame(n = 4) {
    const marks = [[1, 1, 'x'], [2, 2, 'o'], [2, 1, 'x'], [3, 1, 'o'], [1, 2, 'x'], [3, 3, 'o'], [1, 3, 'x']].slice(0, n);
    return `<rect width="100" height="200" fill="#FFF7ED"/><rect x="6" y="10" width="88" height="22" fill="${C.blue}"/><text x="50" y="25" font-family="Inter" font-weight="800" font-size="8" text-anchor="middle" fill="#fff">Cờ caro</text>${Array.from({ length: 6 }, (_, i) => `<path d="M${12 + i * 15} 55V145M12 ${55 + i * 18}H87" stroke="#94A3B8" stroke-width="1"/>`).join('')}${marks.map(([x, y, m]) => m === 'x' ? `<path d="M${16 + x * 15} ${59 + y * 18}l7 9m0 -9l-7 9" stroke="${C.coral}" stroke-width="2.5" stroke-linecap="round"/>` : `<circle cx="${19.5 + x * 15}" cy="${63.5 + y * 18}" r="4.5" fill="none" stroke="${C.blue}" stroke-width="2.5"/>`).join('')}`;
}
/** Bàn Ô ăn quan (trò chơi dân gian), hệ 100 × 200. */
function oAnQuan(k = 0) {
    const pits = Array.from({ length: 10 }, (_, i) => { const x = 22 + (i % 5) * 13, y = i < 5 ? 88 : 106; const n = 5 - (i === 2 ? Math.floor(k * 5) : 0); return `<rect x="${x}" y="${y}" width="12" height="16" fill="#FDE68A" stroke="${N}" stroke-width="1"/>${Array.from({ length: n }, (_, j) => `<circle cx="${x + 3 + (j % 3) * 3}" cy="${y + 4 + Math.floor(j / 3) * 4}" r="1.3" fill="${N}"/>`).join('')}`; }).join('');
    return `<rect width="100" height="200" fill="#FFF7ED"/><rect x="6" y="10" width="88" height="22" fill="${C.blue}"/><text x="50" y="25" font-family="Inter" font-weight="800" font-size="8" text-anchor="middle" fill="#fff">Ô ăn quan</text><path d="M22 88Q8 88 8 105Q8 122 22 122Z" fill="#FDE68A" stroke="${N}" stroke-width="1"/><path d="M87 88Q100 88 100 105Q100 122 87 122Z" fill="#FDE68A" stroke="${N}" stroke-width="1"/><circle cx="16" cy="105" r="4" fill="${C.orange}"/><circle cx="93" cy="105" r="4" fill="${C.orange}"/>${pits}`;
}
/** Đấu pháo tuyết (game của Game9K): sân tuyết, hai đội, quả cầu tuyết bay. */
function snowGame(t) {
    const p = (t * 0.9) % 1;
    const bx = lerp(26, 74, p), by = 110 - Math.sin(p * Math.PI) * 30;
    const kid = (x, c) => `<circle cx="${x}" cy="118" r="6" fill="#F2C9A0" stroke="${N}" stroke-width="1"/><rect x="${x - 6}" y="124" width="12" height="14" rx="4" fill="${c}" stroke="${N}" stroke-width="1"/>`;
    return `<rect width="100" height="200" fill="#DBEAFE"/><rect x="0" y="136" width="100" height="64" fill="#fff"/><rect x="6" y="10" width="88" height="22" fill="${C.blue}"/><text x="50" y="25" font-family="Inter" font-weight="800" font-size="7" text-anchor="middle" fill="#fff">Đấu pháo tuyết</text>${kid(20, C.orange)}${kid(80, C.blue)}<circle cx="${r1(bx)}" cy="${r1(by)}" r="3.5" fill="#fff" stroke="${N}" stroke-width="1"/><path d="M40 136q10 -10 20 0" fill="#fff" stroke="#BFDBFE" stroke-width="1"/>`;
}
/** Mã QR minh hoạ (ô vuông giả, không mã hoá gì), cạnh s. */
function qr(x, y, s) {
    const n = 21, c = s / n;
    let d = '';
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        const finder = (a, b) => a < 7 && b < 7;
        const inF = finder(i, j) || finder(n - 1 - i, j) || finder(i, n - 1 - j);
        if (inF) continue;
        if (rnd(i * 31 + j, 41) > 0.52) d += `M${r1(x + j * c)} ${r1(y + i * c)}h${r1(c)}v${r1(c)}h${r1(-c)}z`;
    }
    const fp = (fx, fy) => `<rect x="${r1(fx)}" y="${r1(fy)}" width="${r1(7 * c)}" height="${r1(7 * c)}" fill="${N}"/><rect x="${r1(fx + c)}" y="${r1(fy + c)}" width="${r1(5 * c)}" height="${r1(5 * c)}" fill="#fff"/><rect x="${r1(fx + 2 * c)}" y="${r1(fy + 2 * c)}" width="${r1(3 * c)}" height="${r1(3 * c)}" fill="${N}"/>`;
    return `<rect x="${r1(x - c)}" y="${r1(y - c)}" width="${r1(s + 2 * c)}" height="${r1(s + 2 * c)}" fill="#fff"/><path d="${d}" fill="${N}"/>${fp(x, y)}${fp(x + (n - 7) * c, y)}${fp(x, y + (n - 7) * c)}`;
}
/** Thanh XP nhóm. */
function xpBar(x, y, w, pct, { h = 34, label = '' } = {}) {
    return `<g><rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${h}" rx="${h / 2}" fill="#fff" ${ol(4)}/><rect x="${r1(x + 6)}" y="${r1(y + 6)}" width="${r1(Math.max(0, (w - 12) * clamp(pct)))}" height="${h - 12}" rx="${(h - 12) / 2}" fill="${C.gold}"/><path d="${star(x + w + h * 0.8, y + h / 2, h * 0.6)}" fill="${C.gold}" ${ol(3)}/>${label ? `<text x="${r1(x + w / 2)}" y="${r1(y + h * 0.7)}" font-family="Inter" font-weight="800" font-size="${r1(h * 0.55)}" text-anchor="middle" fill="${N}">${label}</text>` : ''}</g>`;
}
/** Vòng sáng "chạm" lan ra: p 0–1. */
function tapRipple(x, y, r, p, col = C.gold) {
    if (p <= 0 || p >= 1) return '';
    return [0, 0.2, 0.4].map((d) => { const q = clamp((p - d) / (1 - d)); return q > 0 ? `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r * q)}" fill="none" stroke="${col}" stroke-width="${r1(10 * (1 - q) + 2)}" opacity="${r2(1 - q)}"/>` : ''; }).join('');
}
/** Ngón tay chạm (bàn tay hoạt hình, không phải tay người thật). */
function finger(x, y, s = 1, press = 0) {
    return g(`<path d="M-10 ${-60 + press * 10}C-14 20 0 120 20 180L100 180C110 120 100 60 80 20L60 -40C52 -60 30 -60 26 -40L22 -60C18 -110 -10 -110 -10 -60Z" fill="#F2C9A0" ${ol(5)}/><path d="M-6 -70Q6 -78 18 -70" stroke="#E8A87C" stroke-width="5" fill="none" stroke-linecap="round"/>`, { x, y, s });
}
/** Mảnh tàu (tấm kem có sọc xanh và sao vàng). */
function shipPiece(x, y, s = 1, r = 0) {
    return g(`<rect x="-55" y="-35" width="110" height="70" rx="12" fill="${C.cream}" ${ol(5)}/><path d="M-55 0H55" stroke="${C.blue}" stroke-width="12"/><path d="${star(0, -2, 16)}" fill="${C.gold}" ${ol(2.5)}/>`, { x, y, s, r });
}
/** Ngôi sao XP bay theo đường cong từ a tới b, p 0–1. */
function flyingStar(a, b, p, r = 18, lift = 160) {
    if (p <= 0 || p >= 1) return '';
    const x = lerp(a[0], b[0], p), y = lerp(a[1], b[1], p) - Math.sin(p * Math.PI) * lift;
    const tail = [0.06, 0.12, 0.18].map((d, i) => { const q = Math.max(0, p - d); const xx = lerp(a[0], b[0], q), yy = lerp(a[1], b[1], q) - Math.sin(q * Math.PI) * lift; return `<circle cx="${r1(xx)}" cy="${r1(yy)}" r="${r1(r * (0.4 - i * 0.1))}" fill="${C.gold}" opacity="${r2(0.6 - i * 0.18)}"/>`; }).join('');
    return tail + `<path d="${star(x, y, r)}" fill="${C.gold}" ${ol(2.5)}/>`;
}
/** Sao giấy rơi (vui mừng). */
function confetti(W, H, t, t0, n = 40) {
    if (t < t0) return '';
    const cols = [C.gold, C.coral, C.blue, '#86EFAC', C.orange];
    return Array.from({ length: n }, (_, i) => {
        const dt = t - t0 - rnd(i, 51) * 0.6;
        if (dt < 0) return '';
        const x = rnd(i, 52) * W + wave(dt, 1.4, 30, i), y = -40 + dt * (180 + rnd(i, 53) * 140);
        if (y > H + 40) return '';
        return `<path d="${star(x, y, 9 + rnd(i, 54) * 8)}" fill="${cols[i % 5]}" transform="rotate(${r1(dt * 160 + i * 40)} ${r1(x)} ${r1(y)})"/>`;
    }).join('');
}
/** Khói trắng cất cánh: p 0–1. */
function smoke(x, y, w, p) {
    if (p <= 0) return '';
    return Array.from({ length: 9 }, (_, i) => {
        const side = i % 2 ? 1 : -1, k = (i + 1) / 9;
        const xx = x + side * w * k * (0.3 + p * 0.9), yy = y - 20 * k + p * 10;
        const r = w * (0.18 + 0.22 * p) * (1 - k * 0.4);
        return `<circle cx="${r1(xx)}" cy="${r1(yy)}" r="${r1(r)}" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="4" opacity="${r2(Math.min(1, (1.2 - p) * 1.4))}"/>`;
    }).join('');
}

// ---------------------------------------------------------------- logo
const BRAND = path.join(L.ROOT, 'docs/brand/chipfox-brand');
function readSvg(file) {
    const raw = fs.readFileSync(file, 'utf8');
    const vb = raw.match(/viewBox="([^"]+)"/)[1].split(/\s+/).map(Number);
    return { vb, inner: raw.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '') };
}
let lid = 0;
/** Logo đã duyệt từ brand book, nhúng nguyên (file không đuôi .svg), canh giữa ở (cx, cy), rộng w. */
function brandLogo(name, cx, cy, w) {
    const s = readSvg(path.join(BRAND, name + '.svg'));
    const h = (w * s.vb[3]) / s.vb[2];
    const n = ++lid;
    const inner = s.inner.replace(/id="(\w+)"/g, `id="$1L${n}"`).replace(/url\(#(\w+)\)/g, `url(#$1L${n})`);
    return { h, svg: `<svg x="${r1(cx - w / 2)}" y="${r1(cy - h / 2)}" width="${r1(w)}" height="${r1(h)}" viewBox="${s.vb.join(' ')}" overflow="visible">${inner}</svg>` };
}

module.exports = {
    g, rnd, skyDay, sun, cloud, clouds, hill, tree, flowers, birds, space, sparkle, earth, moon, moonGround, STAGES, planet,
    livingRoom, sofa, schoolyard, garage, phoneFrame, game2048, tilesGame, caroGame, oAnQuan, snowGame, qr, xpBar, tapRipple, finger,
    shipPiece, flyingStar, confetti, smoke, brandLogo, ol,
};
