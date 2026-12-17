// Bản đồ Việt Nam ban đêm (giản lược, có Hoàng Sa và Trường Sa) và các ngôi sao "mời nhau".
import { C, VN, ISLANDS, CITIES, vnProj, star4, seg, ease, rnd, inPoly } from './lib.js';

export function mapSvg(P, { fill = '#18204A', stroke = '#3B4A8C', labels = true } = {}) {
    let g = `<path d="${VN.map(([lo, la], i) => (i ? 'L' : 'M') + P(lo, la).map((v) => v.toFixed(1)).join(' ')).join('')}Z" fill="${fill}" stroke="${stroke}" stroke-width="3" stroke-linejoin="round"/>`;
    for (const [name, [lo, la]] of [['Hoàng Sa', ISLANDS.hoangSa], ['Trường Sa', ISLANDS.truongSa]]) {
        const [x, y] = P(lo, la);
        for (let k = 0; k < 6; k++) g += `<circle cx="${(x + (rnd(k + lo) - 0.5) * 40).toFixed(1)}" cy="${(y + (rnd(k * 3 + la) - 0.5) * 30).toFixed(1)}" r="3" fill="${stroke}"/>`;
        if (labels) g += `<text x="${x}" y="${y + 36}" text-anchor="middle" font-family="Inter" font-weight="600" font-size="18" fill="#8B93C9">${name}</text>`;
    }
    return g;
}

/** Ngôi sao vàng nhỏ có quầng sáng, k 0..1 là mức sáng. */
export function glowStar(x, y, r, k, t = 0) {
    if (k <= 0) return '';
    const s = ease.back(Math.min(1, k * 1.2)) * (1 + 0.1 * Math.sin(t * 5 + x));
    return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(r * 3.2 * s).toFixed(1)}" fill="${C.gold}" opacity="${(0.22 * k).toFixed(2)}"/>
      <path d="${star4(x, y, r * 1.6 * s)}" fill="#FFF7D6"/><path d="${star4(x, y, r * s)}" fill="${C.gold}"/>`;
}

/**
 * Một ngôi sao mời hai, hai mời bốn: thành phố i mời 2i+1 và 2i+2.
 * Trả { svg, lit: [giờ sáng của từng sao] } theo giờ t, bắt đầu t0, mỗi đời cách nhau step giây.
 */
/** Thứ tự mời: bắt đầu ở Đà Nẵng, mỗi sao mời hai thành phố gần nó nhất chưa sáng. */
const ORDER = (() => {
    const left = CITIES.map((c, i) => i);
    const ord = [6];
    left.splice(left.indexOf(6), 1);
    for (let i = 0; left.length; i++) {
        for (let c = 0; c < 2 && left.length; c++) {
            const [x, y] = CITIES[ord[i]];
            left.sort((a, b) => Math.hypot(CITIES[a][0] - x, CITIES[a][1] - y) - Math.hypot(CITIES[b][0] - x, CITIES[b][1] - y));
            ord.push(left.shift());
        }
    }
    return ord.map((i) => CITIES[i]);
})();

export function invites(P, t, t0, step, { r = 12, max = CITIES.length } = {}) {
    let lines = '', stars = '';
    const times = [];
    const CITIES = ORDER;
    for (let i = 0; i < max; i++) {
        const gen = Math.floor(Math.log2(i + 1));
        const at = t0 + gen * step + (i - (2 ** gen - 1)) * step * 0.08;
        times.push(at);
        const [x, y] = P(...CITIES[i]);
        if (i > 0) {
            const p = Math.floor((i - 1) / 2);
            const [px, py] = P(...CITIES[p]);
            const k = seg(t, at - step * 0.6, at);
            if (k > 0) {
                const mx = (px + x) / 2 + (py - y) * 0.2, my = (py + y) / 2 - (px - x) * 0.2;
                const len = Math.hypot(x - px, y - py) * 1.3;
                lines += `<path d="M${px.toFixed(1)} ${py.toFixed(1)} Q${mx.toFixed(1)} ${my.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}" fill="none" stroke="${C.gold}" stroke-width="2.5" stroke-dasharray="${len.toFixed(0)}" stroke-dashoffset="${((1 - ease.inOut(k)) * len).toFixed(0)}" opacity="0.6" stroke-linecap="round"/>`;
            }
        }
        stars += glowStar(x, y, r, seg(t, at, at + 0.35), t);
    }
    return { svg: lines + stars, times };
}

/** Nhiều chấm sáng nhỏ rải trong lãnh thổ (sao của các nhóm). */
export function manyDots(P, t, t0, dur, n = 160, seed = 3) {
    const poly = VN.map(([lo, la]) => P(lo, la));
    let xs = [], k = 0, out = '';
    const [x0, y0] = P(102, 23.5), [x1, y1] = P(109.6, 8.4);
    while (xs.length < n && k < n * 40) {
        k++;
        const x = x0 + rnd(seed + k * 1.31) * (x1 - x0), y = y0 + rnd(seed + k * 2.17) * (y1 - y0);
        if (inPoly(x, y, poly)) xs.push([x, y]);
    }
    xs.forEach(([x, y], i) => {
        const at = t0 + rnd(i * 4.1 + seed) * dur;
        const kk = seg(t, at, at + 0.3);
        if (kk > 0) out += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(2.2 + 1.5 * Math.abs(Math.sin(t * 3 + i))) * kk}" fill="${i % 3 ? C.gold : '#FFF7D6'}" opacity="${(0.85 * kk).toFixed(2)}"/>`;
    });
    return out;
}
export { vnProj };
