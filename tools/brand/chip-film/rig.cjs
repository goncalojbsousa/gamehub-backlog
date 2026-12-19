/**
 * Chip có khớp để làm phim hoạt hình (chớp mắt, khẩu hình, tay, chân, đuôi, co giãn).
 *
 * Mọi nét, màu và tỉ lệ chép đúng từ hình gốc đã duyệt ở tools/brand/chip-fox/make.cjs (PR #187):
 * cùng hộp 200 × 200, cùng đường path, cùng viền 3,2. Chỉ thêm tham số để các bộ phận cử động.
 * Ở tư thế đứng yên (rig({})), hình ra trùng khít chip-toan-than.svg: kiểm bằng
 * `node tools/brand/chip-film/check-rig.cjs` (so từng điểm ảnh với hình gốc).
 *
 * Không vẽ thêm nét nhận diện nào mới: lông cam, mặt và bụng kem, viền xanh đêm, hai chấm lông
 * mày, mắt ánh sao vàng, má hồng, khăn xanh có ghim sao, một đuôi đầu trắng.
 */
const { r1, lerp } = require('./ease.cjs');

const C = {
    orange: '#F97316', shade: '#EA580C', cream: '#FFF7ED', brown: '#7C2D12',
    blue: '#2563EB', gold: '#FBBF24', coral: '#FB7185', night: '#1E1B4B',
};
const SW = 3.2;
const ol = `stroke="${C.night}" stroke-width="${SW}" stroke-linejoin="round" stroke-linecap="round"`;
function star(x, y, r) {
    const k = r * 0.28;
    return `M${r1(x)} ${r1(y - r)}Q${r1(x + k)} ${r1(y - k)} ${r1(x + r)} ${r1(y)}Q${r1(x + k)} ${r1(y + k)} ${r1(x)} ${r1(y + r)}Q${r1(x - k)} ${r1(y + k)} ${r1(x - r)} ${r1(y)}Q${r1(x - k)} ${r1(y - k)} ${r1(x)} ${r1(y - r)}Z`;
}

// ---------------------------------------------------------------- head (như make.cjs)
function ear(side, F) {
    const m = (x) => (side < 0 ? x : 200 - x);
    const A = [m(50), 70], B = [m(88), 42], T = [m(42), 10];
    const lp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
    const a = lp(T, A, 0.36), b = lp(T, B, 0.36);
    const cx = (A[0] + B[0] + T[0]) / 3, cy = (A[1] + B[1] + T[1]) / 3;
    const shrink = (p, k) => [cx + (p[0] - cx) * k, cy + (p[1] - cy) * k + 4];
    const iA = shrink(A, 0.55), iB = shrink(B, 0.55), iT = shrink(T, 0.5);
    const P = (p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
    return [
        `<path d="M${P(A)}Q${P(lp(A, T, 0.5))} ${P(T)}Q${P(lp(B, T, 0.45))} ${P(B)}Z" fill="${F.fur}" ${ol}/>`,
        `<path d="M${P(iA)}Q${P(lp(iA, iT, 0.5))} ${P(iT)}Q${P(lp(iB, iT, 0.5))} ${P(iB)}Z" fill="${C.cream}"/>`,
        `<path d="M${P(a)}Q${P(lp(a, T, 0.5))} ${P(T)}Q${P(lp(b, T, 0.5))} ${P(b)}Q${P(lp(a, b, 0.5).map((v, i) => v + (i ? 2 : 0)))} ${P(a)}Z" fill="${C.brown}" ${ol}/>`,
    ].join('');
}

/** Mắt. blink 0–1 (1 = nhắm), look = [dx, dy] liếc. */
function eyes(mood, F, blink = 0, look = [0, 0]) {
    const L = 78, R = 122, Y = 82;
    const closed = (x) => `<path d="M${x - 9} ${Y} Q${x} ${Y + 8} ${x + 9} ${Y}" stroke="${C.night}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    if (mood === 'sleep') return [L, R].map(closed).join('');
    if (mood === 'happy') return [L, R].map((x) => `<path d="M${x - 9} ${Y + 4} Q${x} ${Y - 9} ${x + 9} ${Y + 4}" stroke="${C.night}" stroke-width="4.6" fill="none" stroke-linecap="round"/>`).join('');
    if (blink > 0.82) return [L, R].map(closed).join('');
    const up = mood === 'think';
    const big = mood === 'wow';
    const rx = (big ? 10.5 : 9) * F.eye, ry = (big ? 13 : 11.5) * F.eye * (1 - blink * 0.85);
    const [dx, dy] = look;
    return [L, R]
        .map((x0) => {
            const x = x0 + dx, y = Y + dy;
            const gx = x + (up ? 3.2 : 2.4), gy = y - (up ? 5.5 : 4);
            const shut = blink > 0.35;
            return `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(rx)}" ry="${r1(ry)}" fill="${C.night}"/>${shut ? '' : `<path d="${star(gx, gy, 4.2)}" fill="${C.gold}"/><circle cx="${r1(x - 3.5)}" cy="${r1(y + 5)}" r="1.8" fill="#fff"/>`}`;
        })
        .join('');
}

/**
 * Miệng. `talk` = { v: 'A'|'O'|'E'|'M', k: 0–1 } để nói; không có thì theo mood như hình gốc.
 */
function mouth(mood, talk) {
    if (talk && talk.k > 0.05 && talk.v !== 'M') {
        const k = talk.k;
        const [w, h, up] = { A: [9, 13, 1], O: [5.5, 11, 0], E: [10, 6.5, 1.5] }[talk.v] || [8, 10, 1];
        const hw = w * (0.7 + 0.3 * k), hh = 3 + h * k;
        const y = 106;
        const top = `M${r1(100 - hw)} ${y}Q100 ${r1(y - up * k * 2)} ${r1(100 + hw)} ${y}`;
        const d = `${top}Q${r1(100 + hw * 0.9)} ${r1(y + hh)} 100 ${r1(y + hh)}Q${r1(100 - hw * 0.9)} ${r1(y + hh)} ${r1(100 - hw)} ${y}Z`;
        const tongue = hh > 7 ? `<ellipse cx="100" cy="${r1(y + hh - 2.6)}" rx="${r1(hw * 0.5)}" ry="2.4" fill="#F43F5E" opacity="0.7"/>` : '';
        return `<path d="${d}" fill="${C.night}"/>${tongue}<path d="${d}" fill="none" stroke="${C.night}" stroke-width="2.4" stroke-linejoin="round"/><path d="${top}" fill="none" stroke="${C.night}" stroke-width="2.4" stroke-linecap="round"/>`;
    }
    if (mood === 'happy' || mood === 'cheer') return `<path d="M91 107 Q100 120 109 107Z" fill="${C.coral}" stroke="${C.night}" stroke-width="2.4" stroke-linejoin="round"/>`;
    if (mood === 'wow') return `<ellipse cx="100" cy="111" rx="4.5" ry="5.5" fill="${C.coral}" stroke="${C.night}" stroke-width="2.4"/>`;
    if (mood === 'think') return `<path d="M94 109 Q100 106 106 109" stroke="${C.night}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
    if (mood === 'sleep') return `<path d="M96 108 Q100 111 104 108" stroke="${C.night}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
    if (mood === 'yawn') return `<ellipse cx="100" cy="112" rx="7" ry="9" fill="${C.night}"/><ellipse cx="100" cy="117" rx="4" ry="2.4" fill="#F43F5E" opacity="0.7"/>`;
    return `<path d="M91 105 Q95.5 111 100 105 Q104.5 111 109 105" stroke="${C.night}" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
}

/** Đầu. ears: độ xoay tai (vẫy tai), áp quanh gốc tai. */
function head(o, F) {
    const mood = o.mood || 'smile';
    const skull = `M100 30C142 30 162 56 162 82C162 94 157 102 150 107L163 118C146 126 124 130 100 130C76 130 54 126 37 118L50 107C43 102 38 94 38 82C38 56 58 30 100 30Z`;
    const mask = `M48 102C58 90 80 88 100 100C120 88 142 90 152 102C149 112 150 115 160 118C144 125 123 129 100 129C77 129 56 125 40 118C50 115 51 112 48 102Z`;
    const eL = o.earL || 0, eR = o.earR || 0;
    const wrapEar = (s, a, cx) => (a ? `<g transform="rotate(${r1(a)} ${cx} 60)">${ear(s, F)}</g>` : ear(s, F));
    return [
        wrapEar(-1, -eL, 66),
        wrapEar(1, eR, 134),
        `<path d="${skull}" fill="${F.fur}"/>`,
        `<path d="${mask}" fill="${F.mask}"/>`,
        `<path d="${skull}" fill="none" ${ol}/>`,
        `<ellipse cx="80" cy="${r1(62 + (o.brow || 0))}" rx="6" ry="3.6" fill="${C.cream}" transform="rotate(-14 80 62)"/>`,
        `<ellipse cx="120" cy="${r1(62 + (o.brow || 0))}" rx="6" ry="3.6" fill="${C.cream}" transform="rotate(14 120 62)"/>`,
        eyes(mood, F, o.blink || 0, o.look || [0, 0]),
        `<ellipse cx="60" cy="100" rx="7.5" ry="4.5" fill="${C.coral}" opacity="${o.blush ? 1 : 0.85}"/>`,
        `<ellipse cx="140" cy="100" rx="7.5" ry="4.5" fill="${C.coral}" opacity="${o.blush ? 1 : 0.85}"/>`,
        `<path d="M93 96Q100 92 107 96Q104 102 100 103Q96 102 93 96Z" fill="${C.night}"/>`,
        mouth(mood, o.talk),
    ].join('');
}

// ---------------------------------------------------------------- scarf, body, limbs
function scarf({ tail = true, flutter = 0 } = {}, F) {
    return [
        tail ? `<g transform="rotate(${r1(flutter)} 119 133)"><path d="M124 130L138 166L124 170L114 136Z" fill="${F.scarf}" ${ol}/></g>` : '',
        `<path d="M58 120Q100 140 142 120L144 133Q100 154 56 133Z" fill="${F.scarf}" ${ol}/>`,
        `<path d="${star(80, 136, 7.5)}" fill="${C.gold}" stroke="${C.night}" stroke-width="1.8" stroke-linejoin="round"/>`,
    ].join('');
}
function limb(a, F) {
    const [x1, y1, x2, y2, cx, cy] = a.map((v) => (v === undefined ? v : +r1(v)));
    const d = cx === undefined ? `M${x1} ${y1}L${x2} ${y2}` : `M${x1} ${y1}Q${cx} ${cy} ${x2} ${y2}`;
    return `<path d="${d}" stroke="${C.night}" stroke-width="${15 + SW * 2}" stroke-linecap="round" fill="none"/><path d="${d}" stroke="${F.fur}" stroke-width="15" stroke-linecap="round" fill="none"/><circle cx="${x2}" cy="${y2}" r="8.6" fill="${C.brown}" ${ol}/>`;
}
function tailShape(angle, F) {
    const body = `M118 172C150 182 186 162 186 124C186 106 176 94 166 96C158 98 158 108 162 118C166 138 150 156 122 158Z`;
    const tip = `M186 124C186 106 176 94 166 96C158 98 158 108 162 118C168 116 176 116 186 124Z`;
    const inner = `<path d="${body}" fill="${F.fur}" ${ol}/><path d="${tip}" fill="${C.cream}" ${ol}/>`;
    return angle ? `<g transform="rotate(${r1(angle)} 122 165)">${inner}</g>` : inner;
}

/** Tay: [x1, y1, x2, y2, cx?, cy?] như ARMS của make.cjs. Trái = phía trái người xem. */
const ARM = {
    down: [74, 144, 66, 172], downR: [126, 144, 134, 172],
    waveR: [128, 140, 166, 104, 152, 134], waveR2: [128, 140, 158, 98, 156, 130],
    pointR: [128, 142, 178, 136, 150, 146],
    cheerL: [72, 140, 34, 102, 48, 132], cheerR: [128, 140, 166, 102, 152, 132],
    thinkR: [126, 144, 136, 116, 146, 150],
    // thêm cho phim: chỉ lên trời, cầm điện thoại trước bụng, dụi mắt, chống nạnh
    upR: [128, 140, 150, 86, 146, 120], upL: [72, 140, 50, 86, 54, 120],
    holdL: [74, 144, 92, 150, 76, 158], holdR: [126, 144, 108, 150, 124, 158],
    rubL: [74, 142, 84, 96, 62, 120],
    pointL: [72, 142, 22, 136, 50, 146],
    waveL: [72, 140, 34, 104, 48, 134], waveL2: [72, 140, 42, 98, 44, 130],
};
/** Nội suy giữa hai tư thế tay (đường thẳng coi như điều khiển ở giữa). */
function armMix(a, b, t) {
    const full = (x) => (x.length === 4 ? [...x, (x[0] + x[2]) / 2, (x[1] + x[3]) / 2] : x);
    if (t <= 0) return a; if (t >= 1) return b;
    const A = full(a), B = full(b);
    return A.map((v, i) => lerp(v, B[i], t));
}

const PRESET = {
    stand: { armL: ARM.down, armR: ARM.downR, mood: 'smile' },
    wave: { armL: ARM.down, armR: ARM.waveR, mood: 'happy', extras: 'wave' },
    point: { armL: ARM.down, armR: ARM.pointR, mood: 'smile', extras: 'point' },
    cheer: { armL: ARM.cheerL, armR: ARM.cheerR, mood: 'cheer', legs: 'cheer', extras: 'cheer' },
    think: { armL: ARM.down, armR: ARM.thinkR, mood: 'think', extras: 'think' },
};

function extras(kind) {
    if (kind === 'wave') return `<g stroke="${C.gold}" stroke-width="4" stroke-linecap="round" fill="none"><path d="M178 86q6 6 6 14"/><path d="M184 76q10 9 10 24"/></g>`;
    if (kind === 'cheer') return `<path d="${star(24, 80, 9)}" fill="${C.gold}"/><path d="${star(178, 78, 8)}" fill="${C.gold}"/><path d="${star(160, 34, 6)}" fill="${C.gold}"/>`;
    if (kind === 'think') return `<circle cx="160" cy="58" r="4" fill="${C.blue}"/><circle cx="172" cy="44" r="6" fill="${C.blue}"/><circle cx="186" cy="26" r="8" fill="${C.blue}"/>`;
    if (kind === 'point') return `<path d="${star(194, 136, 5)}" fill="${C.gold}"/>`;
    return '';
}

const BASE_F = { fur: C.orange, scarf: C.blue, mask: C.cream, eye: 1 };

/**
 * Chip toàn thân trong hộp 200 × 200 (chân chạm y = 198).
 *  o.pose: tên tư thế gốc (stand, wave, point, cheer, think) làm mặc định
 *  o.armL/o.armR: mảng điểm tay; o.feet: [dxL, dyL, dxR, dyR] dời bàn chân
 *  o.mood, o.blink, o.look, o.talk, o.earL/earR, o.brow, o.blush
 *  o.tail (độ), o.flutter (khăn, độ), o.tilt (đầu, độ), o.lean (cả người, độ)
 *  o.sx/o.sy: co giãn quanh chân; o.extras: false để tắt hình trang trí
 *  o.F: màu lông/khăn khác (họ nhà Cún), o.acc: phụ kiện (accessory của make.cjs)
 */
function rig(o = {}) {
    const p = PRESET[o.pose || 'stand'];
    const F = { ...BASE_F, ...(o.F || {}) };
    const armL = o.armL || p.armL, armR = o.armR || p.armR;
    const mood = o.mood || p.mood;
    const [fl0, fl1, fr0, fr1] = o.feet || [0, 0, 0, 0];
    const cheerLegs = (o.legs || p.legs) === 'cheer';
    const legs = cheerLegs
        ? `${limb([88, 170, 78 + fl0, 190 + fl1], F)}${limb([112, 170, 122 + fr0, 190 + fr1], F)}`
        : `${limb([88, 170, 86 + fl0, 190 + fl1], F)}${limb([112, 170, 114 + fr0, 190 + fr1], F)}`;
    const tilt = o.tilt || 0;
    const headSvg = `${head({ ...o, mood }, F)}${o.acc || ''}`;
    const headG = tilt ? `<g transform="rotate(${r1(tilt)} 100 124)">${headSvg}</g>` : headSvg;
    const ex = o.extras === false ? '' : extras(o.extras || p.extras);
    const inner = [
        tailShape(o.tail || 0, F),
        limb(armL, F),
        legs,
        `<ellipse cx="100" cy="156" rx="34" ry="30" fill="${F.fur}" ${ol}/>`,
        `<ellipse cx="100" cy="162" rx="20" ry="21" fill="${C.cream}"/>`,
        scarf({ flutter: o.flutter || 0 }, F),
        headG,
        limb(armR, F),
        ex,
    ].join('');
    const sx = o.sx || 1, sy = o.sy || 1, lean = o.lean || 0;
    if (sx === 1 && sy === 1 && !lean) return inner;
    return `<g transform="translate(100 198)${lean ? ` rotate(${r1(lean)})` : ''} scale(${r1(sx * 1000) / 1000} ${r1(sy * 1000) / 1000}) translate(-100 -198)">${inner}</g>`;
}

/** Chân dung (đầu và khăn) cho cửa sổ tàu và buồng lái: hộp như chip-chan-dung (28 2 144 144). */
function portrait(o = {}) {
    const F = { ...BASE_F, ...(o.F || {}) };
    const inner = `${scarf({ tail: false }, F)}${head({ mood: 'smile', ...o }, F)}${o.acc || ''}`;
    return o.tilt ? `<g transform="rotate(${r1(o.tilt)} 100 124)">${inner}</g>` : inner;
}

/** Chip ngủ cuộn đuôi (như chip-ngu.svg), breathe 0–1 làm bụng phồng nhẹ. */
function sleeping({ breathe = 0, z = true, wake = 0 } = {}) {
    const F = BASE_F;
    const s = 1 + 0.025 * breathe;
    const tilt = lerp(-10, 0, wake);
    return `<g transform="translate(0 10)"><g transform="translate(100 186) scale(${r1(s * 1000) / 1000} ${r1((2 - s) * 1000) / 1000}) translate(-100 -186)">${[
        `<ellipse cx="100" cy="156" rx="34" ry="30" fill="${F.fur}" ${ol}/>`,
        `<ellipse cx="100" cy="162" rx="20" ry="21" fill="${C.cream}"/>`,
    ].join('')}</g>${`<g transform="rotate(${r1(tilt)} 100 130)">${head({ mood: wake > 0.5 ? 'smile' : 'sleep', blink: wake > 0.5 ? 0 : 1 }, F)}${scarf({ tail: false }, F)}</g>`}${[
        `<path d="M40 180C46 158 82 156 112 166C140 174 166 170 176 156C182 170 170 194 132 194C90 196 50 196 40 180Z" fill="${F.fur}" ${ol}/>`,
        `<path d="M40 180C42 170 52 164 64 166C58 174 56 184 60 194C48 192 40 188 40 180Z" fill="${C.cream}" ${ol}/>`,
    ].join('')}</g>`;
}

// ---------------------------------------------------------------- họ nhà Cún (make.cjs, docs/nghiep-vu/42)
function accessory(kind, color) {
    const o = ol;
    switch (kind) {
        case 'glasses': return `<circle cx="78" cy="82" r="14" fill="#fff" fill-opacity="0.18" stroke="${color}" stroke-width="4"/><circle cx="122" cy="82" r="14" fill="#fff" fill-opacity="0.18" stroke="${color}" stroke-width="4"/><path d="M92 80Q100 74 108 80" stroke="${color}" stroke-width="4" fill="none"/>`;
        case 'beret': return `<path d="M56 46Q96 4 148 40Q142 54 100 52Q64 54 56 46Z" fill="${color}" ${o}/><circle cx="104" cy="16" r="5" fill="${color}" ${o}/>`;
        case 'hardhat': return `<path d="M62 48Q62 14 100 12Q138 14 138 48Z" fill="${color}" ${o}/><path d="M100 13V46" stroke="${C.night}" stroke-width="3"/><rect x="50" y="46" width="100" height="9" rx="4.5" fill="${color}" ${o}/>`;
        case 'cap': return `<path d="M62 48Q66 14 100 12Q134 14 138 48Z" fill="${color}" ${o}/><path d="M128 42Q160 36 172 50Q150 54 126 52Z" fill="${color}" ${o}/><circle cx="100" cy="13" r="4" fill="${C.cream}" ${o}/>`;
        case 'hairclip': return `<path d="${star(136, 40, 13)}" fill="${color}" stroke="${C.night}" stroke-width="2.4" stroke-linejoin="round"/>`;
        case 'beanie': case 'pompom': return `<path d="M58 54Q58 10 100 8Q142 10 142 54Z" fill="${color}" ${o}/><rect x="54" y="44" width="92" height="13" rx="6" fill="${color}" ${o}/><path d="M70 46V55M85 46V55M100 46V55M115 46V55M130 46V55" stroke="${C.night}" stroke-width="2" opacity="0.5"/>${kind === 'pompom' ? `<circle cx="100" cy="6" r="11" fill="${C.cream}" ${o}/>` : ''}`;
        case 'chef': return `<path d="M70 48V28Q54 14 72 6Q84 -8 102 2Q120 -8 132 8Q146 18 130 28V48Z" fill="#fff" ${o}/><path d="M70 40H130" stroke="${C.night}" stroke-width="2.4"/>`;
        case 'bow': return `<path d="M132 34L112 20L114 48Z" fill="${color}" ${o}/><path d="M132 34L152 20L150 48Z" fill="${color}" ${o}/><circle cx="132" cy="34" r="6" fill="${color}" ${o}/>`;
        default: return '';
    }
}
/** 10 thành viên họ nhà Cún, đúng màu ở make.cjs (FAMILY). */
const FAMILY = [
    { id: 'ong-soi', name: 'Ông Sồi', elder: true, fur: '#FDBA74', scarf: '#16A34A', acc: 'glasses', accColor: C.night, gen: 1 },
    { id: 'ba-may', name: 'Bà Mây', elder: true, fur: '#FDBA74', scarf: '#0EA5E9', acc: 'beret', accColor: '#0EA5E9', gen: 1 },
    { id: 'bo-oc', name: 'Bố Ốc', fur: C.orange, scarf: '#D97706', acc: 'hardhat', accColor: C.gold, gen: 2 },
    { id: 'me-gio', name: 'Mẹ Gió', fur: C.orange, scarf: '#EF4444', acc: 'cap', accColor: '#EF4444', gen: 2 },
    { id: 'anh-khoai', name: 'Anh Khoai', fur: '#EA580C', scarf: '#92400E', acc: 'chef', accColor: '#fff', gen: 3 },
    { id: 'chi-na', name: 'Chị Na', fur: '#FB923C', scarf: '#8B5CF6', acc: 'hairclip', accColor: '#8B5CF6', gen: 3 },
    { id: 'chip', name: 'Chip', fur: C.orange, scarf: C.blue, acc: null, gen: 3 },
    { id: 'em-dau', name: 'Em Đậu', fur: '#EA580C', scarf: '#14B8A6', acc: 'beanie', accColor: '#14B8A6', gen: 3 },
    { id: 'chau-tieu', name: 'Bé Tiêu', fur: C.orange, scarf: C.coral, acc: 'bow', accColor: C.coral, gen: 4 },
    { id: 'chau-mit', name: 'Bé Mít', fur: '#FB923C', scarf: '#84CC16', acc: 'pompom', accColor: '#84CC16', gen: 4 },
];
/** Thành viên họ nhà Cún toàn thân (thân Chip, màu và phụ kiện của người đó). */
function member(id, o = {}) {
    const m = FAMILY.find((x) => x.id === id);
    const F = { fur: m.fur, scarf: m.scarf, mask: m.elder ? '#FFFFFF' : C.cream, eye: m.gen === 4 ? 1.18 : 1 };
    const tufts = m.elder ? `<path d="M40 118L30 104L48 106L40 92L56 100Z" fill="#fff" ${ol}/><path d="M160 118L170 104L152 106L160 92L144 100Z" fill="#fff" ${ol}/>` : '';
    return rig({ ...o, F, acc: tufts + (m.acc ? accessory(m.acc, m.accColor) : ''), extras: false });
}

// ---------------------------------------------------------------- khẩu hình theo câu thoại
const VOWEL = [
    [/[aăâáàảãạắằẳẵặấầẩẫậ]/, 'A'],
    [/[oôơóòỏõọốồổỗộớờởỡợuưúùủũụứừửữự]/, 'O'],
    [/[eêiyéèẻẽẹếềểễệíìỉĩịýỳỷỹỵ]/, 'E'],
];
/** Tách câu thành âm tiết (tiếng Việt: mỗi chữ là một âm tiết; tiếng Anh: chia theo nguyên âm). */
function syllables(text) {
    const words = text.toLowerCase().replace(/[^\p{L}\s]/gu, ' ').split(/\s+/).filter(Boolean);
    const out = [];
    for (const w of words) {
        const groups = w.match(/[aăâáàảãạắằẳẵặấầẩẫậeêéèẻẽẹếềểễệiíìỉĩịoôơóòỏõọốồổỗộớờởỡợuưúùủũụứừửữựyýỳỷỹỵ]+/g) || ['a'];
        const n = /[ăâđêôơư\u0300-\u036f]|[áàảãạ]/.test(w) || words.length < 3 ? 1 : groups.length;
        for (let i = 0; i < Math.max(1, Math.min(n, groups.length)); i++) {
            const g = groups[i] || 'a';
            const v = (VOWEL.find(([re]) => re.test(g[0])) || [0, 'A'])[1];
            out.push(v);
        }
    }
    return out;
}
/** Khẩu hình lúc t của câu nói bắt đầu t0, dài dur: { v, k }. */
function lipsync(t, t0, dur, text) {
    if (t < t0 || t > t0 + dur) return null;
    const syl = syllables(text);
    const per = dur / syl.length;
    const i = Math.min(syl.length - 1, Math.floor((t - t0) / per));
    const ph = ((t - t0) - i * per) / per;
    return { v: syl[i], k: Math.sin(Math.min(1, ph / 0.85) * Math.PI) * 0.95 };
}

module.exports = { C, star, rig, portrait, sleeping, member, FAMILY, ARM, armMix, lipsync, syllables, accessory };
