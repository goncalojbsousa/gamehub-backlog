// Vẽ 12 bưu thiếp của Chip bằng mã (docs/nghiep-vu/129-buu-thiep-cua-chip.md, mục 5).
// Chạy: node docs/brand/chip-postcards/make.cjs → cards/<slug>.svg, 600 × 400, một tệp gồm nền và Chip.
// Không gọi mạng, không AI tạo ảnh, không ngẫu nhiên: chạy lại ra đúng tệp cũ.
// Không có chữ trong hình (12 ngôn ngữ), không tên hay logo thương hiệu, không bản đồ.
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const CHIP_DIR = path.join(__dirname, '..', 'chip-fox');
const OUT = path.join(__dirname, 'cards');

const f = (n) => String(Math.round(n * 10) / 10);
const rect = (x, y, w, h, c, more = '') => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="${c}"${more}/>`;
const p = (d, c, more = '') => `<path d="${d}" fill="${c}"${more}/>`;
const line = (d, c, w, more = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${more}/>`;
const dot = (x, y, r, c, more = '') => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${c}"${more}/>`;
const oval = (x, y, rx, ry, c, more = '') => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" fill="${c}"${more}/>`;
const op = (n) => ` opacity="${n}"`;
/** Trời: hai màu, chuyển dần. */
const sky = (a, b, h = 400) => `<defs><linearGradient id="s" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>${rect(0, 0, 600, h, 'url(#s)')}`;
const cloud = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" fill="#fff" opacity=".8"><ellipse cx="0" cy="0" rx="34" ry="11"/><ellipse cx="-8" cy="-9" rx="16" ry="12"/><ellipse cx="12" cy="-6" rx="13" ry="9"/></g>`;
const ripples = (list, c) => line(list.map(([x, y, w]) => `M${x} ${y}q${w / 4} -4 ${w / 2} 0t${w / 2} 0`).join(''), c, 2.5, op(0.6));
const birds = (list, c) => line(list.map(([x, y, s]) => `M${x - s} ${y - s / 2}q${s / 2} ${-s / 3} ${s} ${s / 2}q${s / 2} ${-s * 0.8} ${s} ${-s / 2}`).join(''), c, 2);

/** Chip: tư thế có sẵn trong docs/brand/chip-fox/, giữ nguyên nét. */
function chip(pose, x, y, w, flip) {
    const svg = fs.readFileSync(path.join(CHIP_DIR, `chip-${pose}.svg`), 'utf8');
    const [, , vw, vh] = svg.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number);
    const inner = svg.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
    const box = svg.match(/viewBox="([^"]+)"/)[1];
    const h = (w * vh) / vw;
    const g = `<svg x="${flip ? 0 : x}" y="${f(y)}" width="${w}" height="${f(h)}" viewBox="${box}">${inner}</svg>`;
    return flip ? `<g transform="translate(${x + w} 0) scale(-1 1)">${g}</g>` : g;
}
const shadow = (x, y, rx, c = '#1E1B4B') => oval(x, y, rx, rx * 0.16, c, op(0.18));

/** Núi đá vôi mọc từ biển: vách sáng, cây trên đỉnh, ngấn tối ở mực nước. */
function karst(x, base, w, h, cap, rock, notch) {
    const t = base - h;
    const body = `M${f(x)} ${base}C${f(x + w * 0.04)} ${f(t + h * 0.45)} ${f(x + w * 0.12)} ${f(t + h * 0.12)} ${f(x + w * 0.32)} ${f(t + h * 0.04)}S${f(x + w * 0.6)} ${f(t - h * 0.04)} ${f(x + w * 0.74)} ${f(t + h * 0.16)}S${f(x + w * 0.97)} ${f(t + h * 0.6)} ${f(x + w)} ${base}Z`;
    let out = p(body, cap);
    if (rock) {
        out += p(`M${f(x + w * 0.2)} ${f(base - 4)}C${f(x + w * 0.2)} ${f(base - h * 0.4)} ${f(x + w * 0.3)} ${f(base - h * 0.6)} ${f(x + w * 0.38)} ${f(base - h * 0.62)}S${f(x + w * 0.42)} ${f(base - h * 0.2)} ${f(x + w * 0.5)} ${f(base - 4)}Z`, rock);
        out += p(`M${f(x + w * 0.62)} ${f(base - 4)}C${f(x + w * 0.6)} ${f(base - h * 0.3)} ${f(x + w * 0.68)} ${f(base - h * 0.5)} ${f(x + w * 0.74)} ${f(base - h * 0.5)}S${f(x + w * 0.8)} ${f(base - h * 0.2)} ${f(x + w * 0.84)} ${f(base - 4)}Z`, rock);
    }
    if (notch) out += rect(x + w * 0.015, base - 5, w * 0.97, 5, notch);
    return out;
}
/** Thuyền gỗ nhỏ, nhìn ngang. */
const hull = (x, y, w, c, rim) =>
    p(`M${x} ${y}Q${x + w / 2} ${y + 16} ${x + w} ${y}Q${x + w * 0.93} ${y + 44} ${x + w * 0.8} ${y + 46}H${x + w * 0.2}Q${x + w * 0.07} ${y + 44} ${x} ${y}Z`, c) +
    line(`M${x} ${y}Q${x + w / 2} ${y + 16} ${x + w} ${y}`, rim, 5);
function palm(x, y, h, lean, trunk, leaf) {
    const tx = x + lean;
    const ty = y - h;
    let out = line(`M${x} ${y}Q${f(x + lean * 0.2)} ${f(y - h * 0.6)} ${tx} ${ty}`, trunk, 6);
    for (const [dx, dy] of [[-40, 14], [-34, -10], [-10, -26], [18, -24], [38, -6], [40, 18]]) {
        out += p(`M${tx} ${ty}Q${f(tx + dx * 0.6)} ${f(ty + dy - 16)} ${tx + dx} ${ty + dy}Q${f(tx + dx * 0.5)} ${f(ty + dy * 0.4)} ${tx} ${ty}Z`, leaf);
    }
    return out;
}

const S = {};

S['ha-long-bay'] = () =>
    sky('#A9DBEE', '#FDF3DC', 240) + dot(455, 78, 28, '#FFE8A3') + cloud(120, 62, 1) + cloud(330, 44, 0.7) +
    [[10, 90, 92], [92, 70, 60], [205, 86, 104], [300, 60, 70], [372, 96, 118], [475, 70, 82], [540, 90, 100]].map(([x, w, h]) => karst(x, 236, w, h, '#A7CBCB')).join('') +
    rect(0, 234, 600, 166, '#5DB3B0') + rect(0, 234, 600, 26, '#8FCFC8', op(0.8)) +
    karst(-34, 272, 150, 176, '#4E8F63', '#DCD8C6', '#2F5D57') + karst(130, 256, 78, 112, '#66A377', '#E4E0CF', '#3C6F66') +
    karst(420, 262, 92, 134, '#5F9E70', '#E4E0CF', '#3C6F66') + karst(496, 282, 140, 190, '#468559', '#DCD8C6', '#2F5D57') +
    ripples([[150, 296, 60], [30, 330, 70], [440, 318, 60], [380, 288, 40], [70, 372, 60], [500, 362, 70]], '#D5F1EA') +
    chip('vay-tay', 218, 170, 158) + hull(172, 328, 256, '#9A5B34', '#6B3B1F') +
    ripples([[160, 384, 90], [330, 386, 100]], '#D5F1EA');

S['hoi-an'] = () => {
    const house = (x, w, h, wall, roof) => {
        const y = 262 - h;
        let o = rect(x, y, w, h, wall) + p(`M${x - 9} ${y + 4}L${x + 9} ${y - 32}H${x + w - 9}L${x + w + 9} ${y + 4}Z`, roof);
        for (let i = x + 10; i < x + w - 6; i += 11) o += line(`M${i} ${y - 28}V${y}`, '#6E3524', 2, op(0.35));
        const n = Math.round(w / 40);
        for (let i = 0; i < n; i++) {
            const cx = x + (w * (i + 0.5)) / n;
            o += rect(cx - 10, y + 16, 20, 26, '#5B7F6B') + line(`M${f(cx)} ${y + 16}v26`, '#3E5B4B', 2);
            o += rect(cx - 12, 262 - 46, 24, 46, i % 2 ? '#7A4A2B' : '#8C5A36') + line(`M${f(cx)} 216v46`, '#5C351D', 2);
        }
        return o;
    };
    const lantern = (x, y, c, s = 1) => line(`M${x} ${y - 12 * s}v5`, '#5C351D', 2) + oval(x, y, 9 * s, 10 * s, c) + line(`M${x} ${y + 10 * s}v${7 * s}`, c, 2.5) + line(`M${x - 4 * s} ${y - 8 * s}q-3 ${8 * s} 0 ${16 * s}M${x + 4 * s} ${y - 8 * s}q3 ${8 * s} 0 ${16 * s}`, '#fff', 1.2, op(0.45));
    // Cùng đường cong với dây đèn bên dưới (hai đoạn bậc hai, x tăng đều theo t).
    const rope = (x) => {
        const [a, b, c, t] = x <= 300 ? [96, 150, 104, x / 300] : [104, 58, 92, (x - 300) / 300];
        return a * (1 - t) ** 2 + 2 * b * t * (1 - t) + c * t * t;
    };
    return (
        sky('#F7B98B', '#FFF0D2', 262) + cloud(470, 60, 0.9) + cloud(90, 44, 0.7) +
        house(-10, 118, 112, '#F2BE4B', '#A9573A') + house(112, 96, 132, '#F6CD6B', '#9A4C33') + house(212, 128, 104, '#EDB13C', '#B2613F') + house(346, 104, 136, '#F6CD6B', '#A9573A') + house(456, 156, 116, '#F2BE4B', '#9A4C33') +
        line('M0 96Q150 150 300 104T600 92', '#5C351D', 2) +
        [[48, '#D9483B'], [108, '#F0A32F'], [234, '#D9483B'], [294, '#3E8E7E'], [354, '#F0A32F'], [414, '#C24B7A'], [474, '#D9483B'], [534, '#F0A32F']].map(([x, c]) => lantern(x, rope(x) + 12, c)).join('') +
        rect(0, 262, 600, 40, '#CFA97E') + rect(0, 298, 600, 8, '#A37F58') + rect(0, 306, 600, 94, '#5E8F94') +
        [[50, '#F2BE4B'], [160, '#F6CD6B'], [280, '#EDB13C'], [400, '#F6CD6B'], [530, '#F2BE4B']].map(([x, c]) => oval(x, 326, 42, 7, c, op(0.35))).join('') +
        ripples([[40, 350, 70], [250, 366, 60], [180, 332, 40], [500, 376, 70]], '#CDE3DD') +
        hull(396, 322, 170, '#4F7A72', '#2F524C') + shadow(150, 298, 48) + chip('toan-than', 78, 144, 148)
    );
};

S['mu-cang-chai'] = () => {
    let o = sky('#BFE0EA', '#FFF6DF', 260) + dot(96, 66, 24, '#FFE8A3') + cloud(300, 54, 1) + cloud(500, 80, 0.8);
    o += p('M0 190Q80 110 170 160T330 130T480 150T600 110V280H0Z', '#A9C8BD') + p('M0 220Q110 150 220 200T420 180T600 176V300H0Z', '#83B096');
    // Mỗi thửa là một dải theo đường đồng mức: mặt lúa sáng, bờ ruộng sẫm.
    const field = ['#F3D36B', '#EBC24F', '#D9C85A', '#F0CF5E', '#C9C756', '#EFC64C', '#F5DA7C', '#DDBB45', '#EBCB5C', '#F3D36B'];
    field.forEach((c, i) => {
        const y = 214 + i * 19 + i * i * 0.35;
        const a = 26 - i * 1.4;
        const d = `M0 ${f(y + a)}C90 ${f(y - a)} 170 ${f(y - a * 1.2)} 260 ${f(y + a * 0.7)}S430 ${f(y + a * 1.6)} 600 ${f(y - a * 1.5)}`;
        o += p(`${d}V400H0Z`, c) + line(d, '#8A8B3A', 3.2) + line(d, '#FFF3BE', 1.4, ' transform="translate(0 4)" opacity=".7"');
    });
    o += [[452, 222], [520, 214]].map(([x, y]) => rect(x, y, 30, 16, '#8C5A36') + p(`M${x - 7} ${y + 2}L${x + 15} ${y - 17}L${x + 37} ${y + 2}Z`, '#5F4632')).join('');
    return o + shadow(296, 372, 52) + chip('chi-duong', 214, 200, 164);
};

S['mekong-delta'] = () =>
    sky('#BDE3EE', '#FFF1D0', 210) + dot(300, 92, 26, '#FFDF8E') + cloud(120, 58, 1) + cloud(480, 70, 0.9) +
    p('M0 206Q60 186 140 198T300 200T460 196T600 188V230H0Z', '#7FAE74') + rect(0, 216, 600, 184, '#C7A673') + rect(0, 216, 600, 20, '#DCC392') +
    palm(66, 224, 104, 14, '#8C6A43', '#4F8C50') + palm(128, 216, 78, -10, '#8C6A43', '#5E9C58') + palm(520, 220, 112, -16, '#8C6A43', '#4F8C50') + palm(566, 226, 82, 12, '#8C6A43', '#5E9C58') +
    [[18, 236], [42, 240], [90, 236], [470, 234], [500, 238], [552, 240], [584, 236]].map(([x, y]) => p(`M${x} ${y}q-16 -26 -20 -46q16 14 20 40q2 -34 8 -52q6 26 0 52q10 -26 24 -36q-6 24 -24 42Z`, '#3F7A48')).join('') +
    `<g transform="translate(396 232) scale(.52)">${hull(0, 20, 180, '#7C5131', '#55341D')}${p('M40 26Q88 -30 138 26Z', '#B78B53')}</g>` +
    ripples([[60, 270, 70], [250, 260, 60], [470, 300, 70], [40, 330, 80], [500, 350, 70]], '#F0DDB4') +
    chip('chan-dung', 232, 192, 136) + p('M96 300Q300 330 504 300Q486 352 446 360H154Q114 352 96 300Z', '#7C5131') + line('M96 300Q300 330 504 300', '#55341D', 6) +
    [[138, 300, 13, '#7FB04A'], [162, 304, 14, '#94C356'], [186, 306, 12, '#7FB04A'], [398, 306, 12, '#F2B33C'], [420, 304, 13, '#E8923A'], [444, 302, 13, '#F2B33C'], [466, 300, 11, '#E8923A'], [150, 284, 12, '#94C356'], [174, 288, 12, '#7FB04A'], [410, 288, 12, '#F2B33C'], [434, 286, 12, '#E8923A']].map(([x, y, r, c]) => dot(x, y, r, c)).join('') +
    line('M96 300Q300 330 504 300', '#55341D', 6) + ripples([[120, 374, 90], [300, 380, 110], [440, 372, 80]], '#F0DDB4');

S['great-barrier-reef'] = () => {
    const fan = (x, y, s, c) => line(`M${x} ${y}V${y - 30 * s}M${x} ${y - 12 * s}q${-14 * s} ${-6 * s} ${-18 * s} ${-26 * s}M${x} ${y - 12 * s}q${14 * s} ${-6 * s} ${18 * s} ${-26 * s}M${x} ${y - 22 * s}q${-8 * s} ${-6 * s} ${-9 * s} ${-20 * s}M${x} ${y - 22 * s}q${8 * s} ${-6 * s} ${9 * s} ${-20 * s}`, c, 7 * s);
    const fish = (x, y, s, c, d = 1) => `<g transform="translate(${x} ${y}) scale(${s * d} ${s})"><path d="M-14 0Q0 -12 14 0Q0 12 -14 0ZM-12 0l-10 -8v16Z" fill="${c}"/><circle cx="7" cy="-2" r="1.8" fill="#1E1B4B"/></g>`;
    return (
        sky('#BFE8F5', '#F6FBF2', 176) + dot(500, 58, 24, '#FFE8A3') + cloud(110, 60, 1) + cloud(360, 42, 0.7) +
        rect(0, 172, 600, 228, '#3BA7BF') + rect(0, 250, 600, 150, '#2A8CAC') + rect(0, 172, 600, 10, '#CFF3F1') +
        p('M110 182l-50 218h90l10 -218ZM420 182l40 218h80l-70 -218Z', '#fff', op(0.1)) +
        p('M0 356Q70 320 150 350T310 346T460 340T600 332V400H0Z', '#E7CFA0') +
        [[56, 352, 26, 20, '#E58C9A'], [96, 360, 20, 15, '#C76E92'], [470, 344, 34, 26, '#F0A35E'], [522, 352, 24, 18, '#E07F6B'], [252, 356, 28, 18, '#B58ACB']].map(([x, y, rx, ry, c]) => oval(x, y, rx, ry, c)).join('') +
        [[36, 344, 8], [64, 342, 6], [456, 332, 9], [482, 336, 7], [244, 350, 6], [264, 352, 5]].map(([x, y, r]) => dot(x, y, r, '#fff', op(0.28))).join('') +
        fan(156, 362, 1.5, '#F2C14E') + fan(560, 350, 1.7, '#E36F8A') + fan(330, 362, 1.2, '#F28E6B') + fan(408, 356, 1.4, '#7FC8A9') + fan(16, 362, 1.4, '#9C7BC9') +
        fish(196, 272, 1.1, '#FFD166') + fish(224, 288, 0.9, '#FFD166') + fish(172, 292, 0.9, '#FFD166') + fish(438, 266, 1.2, '#F9F3E3', -1) + fish(408, 284, 1, '#F9F3E3', -1) + fish(90, 250, 1, '#FF9F6E') + fish(520, 292, 1, '#FF9F6E', -1) +
        chip('toan-than', 238, 28, 134) + hull(204, 158, 202, '#F4F1E8', '#D97B4A') + rect(0, 196, 600, 4, '#CFF3F1', op(0.35))
    );
};

S['phong-nha'] = () => {
    const tite = (x, y, w, h, c) => p(`M${x - w / 2} ${y}Q${x - w * 0.12} ${f(y + h * 0.4)} ${x} ${y + h}Q${x + w * 0.12} ${f(y + h * 0.4)} ${x + w / 2} ${y}Z`, c);
    const mite = (x, y, w, h, c) => p(`M${x - w / 2} ${y}Q${x - w * 0.2} ${f(y - h * 0.8)} ${x} ${y - h}Q${x + w * 0.2} ${f(y - h * 0.8)} ${x + w / 2} ${y}Z`, c);
    return (
        rect(0, 0, 600, 400, '#4A3A44') + p('M0 60Q160 20 300 40T600 50V330H0Z', '#6B5257') +
        p('M330 268Q322 150 400 104T528 150Q556 200 548 268Z', '#CFEAE3') + p('M330 268Q360 196 400 210T470 190T548 230V268Z', '#8DBE8E') + p('M340 268Q400 232 440 246T548 250V268Z', '#5F9E70') +
        p('M330 268L190 400H600V268Z', '#FFF3CF', op(0.1)) +
        rect(0, 264, 600, 136, '#3E7C80') + p('M330 266H548L600 400H240Z', '#8FD0C6', op(0.55)) +
        p('M0 0H600V52Q520 92 450 62T300 70T140 64T0 92Z', '#36293A') +
        tite(60, 72, 44, 120, '#8A6B62') + tite(112, 62, 30, 78, '#A5836F') + tite(172, 62, 38, 128, '#8A6B62') + tite(226, 66, 26, 70, '#A5836F') + tite(284, 66, 40, 104, '#8A6B62') + tite(338, 62, 24, 58, '#A5836F') + tite(566, 60, 46, 140, '#8A6B62') + tite(516, 70, 28, 66, '#A5836F') +
        line('M60 90v60M172 84v72M284 86v56M566 82v80', '#D9B796', 2, op(0.5)) +
        p('M0 320Q90 282 200 300T330 356Q280 400 220 400H0Z', '#B08C6A') + p('M0 336Q90 300 190 314T304 356', 'none', ' stroke="#D9B796" stroke-width="3" opacity=".6"') +
        mite(34, 330, 52, 120, '#8A6B62') + mite(78, 326, 36, 66, '#A5836F') + mite(560, 400, 70, 116, '#5B4650') + mite(504, 400, 44, 62, '#6B5257') +
        ripples([[350, 300, 60], [440, 326, 70], [330, 372, 70]], '#E3F6EF') + shadow(196, 366, 52) + chip('suy-nghi', 116, 190, 166)
    );
};

S['serengeti'] = () => {
    const gnu = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-24 -20Q-22 -30 -6 -28Q8 -36 18 -30L30 -34Q38 -30 36 -20L32 -12L26 -20L18 -12L18 0H14L12 -12H-12L-14 0H-18L-20 -12Q-26 -6 -28 0Z" fill="${c}"/><path d="M28 -34q-4 -8 3 -10M34 -33q7 -4 3 -10" fill="none" stroke="${c}" stroke-width="2.4" stroke-linecap="round"/></g>`;
    const acacia = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0Q-4 -50 -40 -84M-2 -30Q6 -60 38 -86M-4 -40Q0 -70 0 -90" fill="none" stroke="#6B4A2E" stroke-width="9" stroke-linecap="round"/><path d="M-104 -84Q-96 -112 -50 -110Q-20 -128 20 -116Q80 -120 104 -88Q60 -76 0 -80T-104 -84Z" fill="#6E8B3D"/><path d="M-60 -100Q-10 -114 60 -102" fill="none" stroke="#8FAA55" stroke-width="6" stroke-linecap="round"/></g>`;
    return (
        sky('#F9C58D', '#FFF2CF', 230) + dot(470, 128, 34, '#FFE08A') + p('M0 214Q120 190 230 206T440 200T600 206V240H0Z', '#C9A877') + rect(0, 222, 600, 178, '#E3BE62') + p('M0 292Q160 262 320 284T600 272V400H0Z', '#D6A94A') +
        acacia(560, 236, 0.36) + acacia(330, 230, 0.26) +
        [[596, 256, 0.62], [552, 262, 0.7], [504, 256, 0.64], [458, 264, 0.72], [410, 256, 0.62], [366, 264, 0.7], [322, 258, 0.6], [580, 290, 0.9], [520, 296, 0.95], [456, 292, 0.9]].map(([x, y, s], i) => gnu(x, y, s, i > 6 ? '#54433F' : '#7A6257')).join('') +
        acacia(176, 352, 1.75) + oval(200, 374, 190, 20, '#8F7A33', op(0.35)) + chip('ngu', 200, 222, 150) +
        line([[30, 384], [96, 392], [388, 384], [452, 394], [520, 374], [572, 390], [414, 340], [556, 336]].map(([x, y]) => `M${x} ${y}l-6 -16M${x} ${y}v-20M${x} ${y}l7 -15`).join(''), '#A87F2C', 3)
    );
};

S['dong-van'] = () => {
    const spike = (x, y, w, h, c, l) => p(`M${x} ${y}L${f(x + w * 0.16)} ${f(y - h * 0.55)}L${f(x + w * 0.3)} ${f(y - h * 0.48)}L${f(x + w * 0.46)} ${y - h}L${f(x + w * 0.62)} ${f(y - h * 0.6)}L${f(x + w * 0.78)} ${f(y - h * 0.7)}L${x + w} ${y}Z`, c) + p(`M${f(x + w * 0.46)} ${y - h}L${f(x + w * 0.62)} ${f(y - h * 0.6)}L${f(x + w * 0.56)} ${y}H${f(x + w * 0.4)}Z`, l);
    return (
        sky('#C3DDE8', '#FBF4E2', 260) + cloud(150, 60, 1.1) + cloud(430, 44, 0.8) +
        p('M0 190L70 104L120 150L190 74L260 160L330 96L400 150L470 82L540 140L600 100V300H0Z', '#A9BAC1') +
        rect(0, 250, 600, 150, '#7E9189') + p('M240 240H380V400H240Z', '#5F746C') + p('M0 250L60 150L130 190L200 130L268 260L300 400H0Z', '#7E9189') + p('M600 230L540 138L470 176L410 126L346 262L316 400H600Z', '#6F837C') +
        p('M200 130L268 260L300 400H250L190 240ZM410 126L346 262L316 400H366L430 240Z', '#94A59C') +
        p('M300 400Q286 356 304 330T300 286T308 262Q318 288 312 310T326 352T340 400Z', '#3FB5A6') +
        line('M610 236Q520 226 440 246Q404 256 440 268L540 282Q580 290 540 300L430 318Q396 326 430 336L520 350', '#54645E', 12) + line('M610 236Q520 226 440 246Q404 256 440 268L540 282Q580 290 540 300L430 318Q396 326 430 336L520 350', '#E9DFC8', 8) +
        p('M0 330Q110 296 230 326T330 400H0Z', '#8C9A72') + spike(-20, 352, 110, 96, '#5F6E72', '#8B999B') + spike(236, 400, 84, 66, '#5F6E72', '#8B999B') + spike(500, 404, 120, 86, '#536166', '#7D8B8E') +
        [[96, 372], [116, 382], [60, 386], [210, 372], [226, 386], [40, 372]].map(([x, y]) => line(`M${x} ${y}v12`, '#5E7A45', 2) + dot(x, y, 4.5, '#D98BB4')).join('') +
        shadow(160, 372, 48) + chip('vui-mung', 82, 186, 162)
    );
};

S['grand-canyon'] = () => {
    const mesa = (x, w, top, cols, base) => {
        let o = '';
        const n = cols.length;
        const h = (base - top) / n;
        cols.forEach((c, i) => {
            const a = i * 11;
            const y = top + h * i;
            o += p(`M${f(x - a)} ${f(y)}H${f(x + w + a)}L${f(x + w + a + 9)} ${f(y + h + 0.6)}H${f(x - a - 9)}Z`, c);
        });
        return o;
    };
    return (
        sky('#A9D8EC', '#FFF0DA', 220) + dot(80, 70, 24, '#FFE8A3') + cloud(260, 58, 1) + cloud(470, 40, 0.7) +
        rect(0, 150, 600, 26, '#D9A58C') + rect(0, 170, 600, 30, '#CF9079') + rect(0, 196, 600, 204, '#C27C62') +
        mesa(60, 90, 134, ['#EAD0B0', '#D98F6B', '#E7B184', '#C96F50', '#B25C45'], 330) + mesa(480, 160, 120, ['#EAD0B0', '#DB946E', '#E9B88C', '#CB7252', '#AF5943'], 340) + mesa(284, 60, 158, ['#EED9BC', '#E0A07A', '#ECC097', '#D07E5C', '#B9654B'], 340) +
        rect(0, 326, 600, 74, '#8E4A3C') + p('M210 400Q250 372 220 352T270 326H292Q258 350 272 366T262 400Z', '#4FA39A') +
        p('M600 400V318L548 322L520 342L470 346L446 372L420 400Z', '#D98F6B') + p('M600 318L548 322L520 342L470 346L446 372L482 366L530 362L600 346Z', '#F0C9A0') +
        birds([[210, 96, 13], [246, 82, 10]], '#54433F') + shadow(530, 368, 44) + chip('vay-tay', 446, 196, 158, true)
    );
};

S['amazon'] = () => {
    const tree = (x, w, c) => p(`M${x} 0H${x + w}Q${x + w - 2} 200 ${x + w + 8} 262H${x - 8}Q${x + 2} 200 ${x} 0Z`, c);
    const mirror = (x, w, c) => rect(x - 4, 262, w + 8, 96, c, op(0.35));
    return (
        sky('#DDF0C8', '#F8F6D6', 262) + p('M0 90Q60 60 130 84T280 70T430 86T600 64V262H0Z', '#A5CB8B') + p('M0 160Q90 130 190 154T400 140T600 150V262H0Z', '#7DB072') +
        rect(0, 258, 600, 142, '#4C5F4A') + rect(0, 258, 600, 22, '#7E9A6C') +
        [[40, 22], [120, 14], [214, 18], [408, 16], [486, 24], [566, 18]].map(([x, w]) => tree(x, w, '#6B5138') + mirror(x, w, '#2E3A2C')).join('') +
        p('M0 0H600V40Q560 78 500 56T400 62T300 46T196 66T90 54T0 78Z', '#3F7A48') + p('M0 0H600V20Q540 48 470 34T330 34T200 40T70 32T0 46Z', '#2F6540') +
        [[84, 58], [250, 50], [352, 52], [530, 60]].map(([x, y]) => line(`M${x} ${y}q8 40 -4 86`, '#3F7A48', 3)).join('') +
        p('M26 340Q34 308 70 304Q78 288 90 304Q120 310 132 332L138 340Z', '#E8A0A8') + p('M10 340Q-2 326 6 314Q20 318 30 340Z', '#E8A0A8') + ripples([[6, 344, 70], [80, 344, 70]], '#B7CBA0') +
        chip('chan-dung', 264, 186, 138) + p('M150 294Q330 324 520 290Q506 346 470 352H206Q164 346 150 294Z', '#A2683A') + line('M150 294Q330 324 520 290', '#6E4120', 6) + line('M424 262L530 372', '#D9B27A', 6) + oval(533, 376, 8, 17, '#D9B27A', ' transform="rotate(-44 533 376)"') +
        ripples([[190, 370, 90], [350, 376, 100], [30, 386, 80], [480, 300, 60]], '#B7CBA0')
    );
};

S['vatnajokull'] = () =>
    sky('#A8CFE6', '#F6F4EC', 240) + cloud(120, 54, 1) + cloud(500, 62, 0.8) +
    oval(424, 62, 20, 15, '#fff', op(0.85)) + oval(442, 44, 26, 18, '#fff', op(0.7)) + oval(412, 82, 11, 10, '#fff', op(0.9)) +
    p('M330 190L392 96H428L500 190Z', '#5B5560') + p('M392 96H428L446 120L424 114L410 128L396 112L380 116Z', '#F4F8FA') +
    p('M0 176Q120 132 250 146T470 158T600 140V260H0Z', '#EFF6FA') + p('M0 206Q120 176 260 184T600 176V262H0Z', '#D6E8F2') +
    p('M170 186Q236 196 250 262H90Q110 206 170 186ZM420 184Q470 200 500 262H352Q366 206 420 184Z', '#B9D9EA') +
    line('M150 204q-20 26 -24 56M184 200q8 28 4 60M214 208q14 24 16 52M404 200q-16 28 -20 60M436 202q14 28 18 58', '#8FC0DA', 3) +
    rect(0, 260, 600, 80, '#5FA3B8') +
    [[60, 278, 70, 34], [250, 272, 48, 24], [420, 284, 84, 42], [540, 270, 44, 22]].map(([x, y, w, h]) => p(`M${x} ${y + 12}L${x + w * 0.14} ${y - h * 0.5}L${x + w * 0.42} ${y - h}L${x + w * 0.7} ${y - h * 0.4}L${x + w} ${y + 12}Z`, '#E4F3FA') + p(`M${x + w * 0.42} ${y - h}L${x + w * 0.7} ${y - h * 0.4}L${x + w} ${y + 12}H${x + w * 0.5}Z`, '#A9D4E8')).join('') +
    ripples([[160, 292, 60], [330, 300, 60], [20, 308, 60], [520, 302, 60]], '#D7EEF4') +
    p('M0 330Q130 306 300 318T600 312V400H0Z', '#4B4852') + p('M0 356Q180 336 330 350T600 340V400H0Z', '#3C3A44') +
    [[60, 364, 9], [430, 352, 11], [520, 368, 8], [120, 382, 6], [476, 384, 7]].map(([x, y, r]) => oval(x, y, r * 1.4, r, '#DDF0F8')).join('') +
    shadow(290, 376, 50, '#000') + chip('vui-mung', 210, 192, 162);

S['wadden-sea'] = () =>
    sky('#6E8FBF', '#FBD9B4', 226) + dot(452, 84, 38, '#FFF8E4') + [[440, 74, 8], [464, 92, 6], [452, 104, 4], [468, 70, 4]].map(([x, y, r]) => dot(x, y, r, '#E9DFC4')).join('') +
    p('M0 216Q80 204 170 212T420 210T600 206V236H0Z', '#7E8F86') + rect(0, 222, 600, 178, '#B89B7C') + rect(0, 222, 600, 14, '#8FB3C4') +
    p('M600 246Q470 238 430 262T330 288T250 330T120 352T0 392V400H120Q200 372 290 356T390 306T500 276T600 280Z', '#8FB3C4') + p('M470 262Q500 262 520 266Q500 274 462 274Q450 268 470 262Z', '#FFF3D6', op(0.8)) +
    line([[30, 262, 120], [40, 284, 150], [20, 308, 130], [40, 334, 90], [470, 312, 110], [440, 336, 140], [420, 362, 160], [360, 386, 200], [180, 262, 110]].map(([x, y, w]) => `M${x} ${y}q${w / 8} -5 ${w / 4} 0t${w / 4} 0t${w / 4} 0t${w / 4} 0`).join(''), '#9A7E62', 3, op(0.7)) +
    birds([[90, 70, 11], [118, 58, 9], [142, 76, 10], [170, 62, 9], [196, 82, 11], [222, 66, 9], [150, 96, 9], [116, 90, 8], [250, 86, 9], [276, 70, 8]], '#33405C') +
    [[506, 326], [542, 340], [472, 350]].map(([x, y]) => oval(x, y, 9, 6, '#54433F') + line(`M${x - 2} ${y + 5}v11M${x + 3} ${y + 5}v11M${x + 8} ${y - 3}l5 -5l12 5`, '#54433F', 2)).join('') +
    shadow(210, 376, 50) + chip('chi-duong', 128, 202, 166);

fs.mkdirSync(OUT, { recursive: true });
let total = 0;
for (const [slug, draw] of Object.entries(S)) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 400" width="600" height="400">${draw()}</svg>\n`;
    fs.writeFileSync(path.join(OUT, `${slug}.svg`), svg);
    const gz = zlib.gzipSync(svg).length;
    total += gz;
    console.log(slug.padEnd(20), (svg.length / 1024).toFixed(1).padStart(5) + ' kB', (gz / 1024).toFixed(1).padStart(5) + ' kB gzip');
}
console.log('tổng gzip', (total / 1024).toFixed(1), 'kB');
