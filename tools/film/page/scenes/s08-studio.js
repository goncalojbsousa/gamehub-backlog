// Cảnh 8: bạn trẻ bên laptop trong phòng nhỏ bấm "Nộp game". Trên bản đồ, chấm người chơi
// đầu tiên sáng lên, rồi nhiều chấm nữa. Bạn ấy ôm đầu vui sướng.
import { C, el, svgLayer, seg, ease, lerp, clamp, person, shadow, blinkAt, ripple, vnProj } from '../lib.js';
import { mapSvg, glowStar, manyDots } from '../map.js';

export default {
    build(layer) {
        const svg = svgLayer(layer);
        const title = el('div', { text: 'Cổ vũ studio Việt', style: `position:absolute;left:50%;top:30px;transform:translateX(-50%);padding:16px 36px;border-radius:999px;background:rgba(255,255,255,.92);color:${C.ink};font:800 56px/1 Inter;white-space:nowrap;box-shadow:0 10px 30px rgba(15,23,42,.15)` }, layer);
        return { svg, g: el('g', {}, svg), title };
    },
    render(st, t, D) {
        const s = D / 7;
        const click = 1.4 * s, first = 2.6 * s;
        const joy = t > first + 0.5;
        let g = `<rect width="1920" height="1080" fill="#E0E7FF"/><rect y="860" width="1920" height="220" fill="#C7B299"/>`;
        // Phòng nhỏ: kệ, poster, cửa sổ tối.
        g += `<rect x="150" y="190" width="260" height="200" rx="14" fill="${C.sky}" stroke="#A5B4FC" stroke-width="10"/>`;
        g += `<rect x="460" y="230" width="150" height="190" rx="10" fill="${C.orange}" opacity="0.7"/><path d="M500 360 L535 280 L570 360Z" fill="#fff" opacity="0.8"/>`;
        g += `<rect x="150" y="470" width="420" height="14" rx="6" fill="#94A3B8"/>`;
        for (let i = 0; i < 6; i++) g += `<rect x="${170 + i * 40}" y="${400 + (i % 2) * 10}" width="30" height="${70 - (i % 2) * 10}" rx="4" fill="${[C.pink, C.cyan, C.green, C.gold, C.violet, C.orange][i]}" opacity="0.7"/>`;
        // Bàn, ghế, người.
        g += shadow(800, 905, 200, 20, 0.12);
        g += `<rect x="640" y="640" width="120" height="250" rx="30" fill="#475569"/>`;
        const hold = ease.out(seg(t, first + 0.4, first + 0.8));
        g += person({ x: 760, y: 760, s: 1.6, kind: 'teen', sit: true, skin: '#E8B48A', hair: '#1F1410', hairStyle: 'short', shirt: '#14B8A6', pants: '#334155', glasses: true,
            armF: joy ? [lerp(75, 165, hold), lerp(40, 140, hold)] : [80, 15], armB: joy ? [lerp(60, 165, hold), lerp(40, 140, hold)] : [70, 20],
            tilt: joy ? Math.sin(t * 9) * 4 : 4, look: joy ? [0, -2] : [4, 2], eyes: joy ? 'happy' : 'open', mouth: joy ? 'laugh' : t > first ? 'o' : 'smile', blink: blinkAt(t, 0.8) });
        g += `<rect x="620" y="760" width="760" height="30" rx="12" fill="#8B5E3C"/><rect x="660" y="790" width="24" height="110" fill="#6B4528"/><rect x="1316" y="790" width="24" height="110" fill="#6B4528"/>`;
        // Laptop: màn hình hướng ra người xem.
        const lx = 1090, ly = 500, lw = 520, lh = 330;
        g += `<path d="M${lx - lw / 2 - 30} 760 L${lx + lw / 2 + 30} 760 L${lx + lw / 2} 735 L${lx - lw / 2} 735Z" fill="#94A3B8"/>`;
        g += `<rect x="${lx - lw / 2}" y="${ly - lh / 2 + 60}" width="${lw}" height="${lh}" rx="18" fill="#1F2937"/>`;
        const sx = lx - lw / 2 + 14, sy = ly - lh / 2 + 74, sw = lw - 28, shh = lh - 28;
        g += `<rect x="${sx}" y="${sy}" width="${sw}" height="${shh}" rx="8" fill="${t < first - 0.2 ? '#F8FAFC' : C.sky}"/>`;
        if (t < first - 0.2) {
            g += `<text x="${sx + 30}" y="${sy + 50}" font-family="Inter" font-weight="800" font-size="28" fill="${C.ink}">Game của bạn</text>`;
            g += `<rect x="${sx + 30}" y="${sy + 76}" width="150" height="110" rx="14" fill="${C.green}"/><path d="M${sx + 80} ${sy + 106} L${sx + 130} ${sy + 131} L${sx + 80} ${sy + 156}Z" fill="#fff"/>`;
            g += `<rect x="${sx + 200}" y="${sy + 86}" width="240" height="16" rx="8" fill="#CBD5E1"/><rect x="${sx + 200}" y="${sy + 116}" width="180" height="16" rx="8" fill="#E2E8F0"/>`;
            const done = t > click + 0.15;
            const pressed = t > click - 0.05 && t < click + 0.15;
            g += `<rect x="${sx + 200}" y="${sy + 200}" width="230" height="64" rx="32" fill="${done ? C.green : C.blue}" transform="translate(${pressed ? 3 : 0} ${pressed ? 3 : 0})"/>`;
            g += `<text x="${sx + 315}" y="${sy + 242}" text-anchor="middle" font-family="Inter" font-weight="800" font-size="28" fill="#fff">${done ? 'Đã nộp ✓' : 'Nộp game'}</text>`;
            // Con trỏ chuột.
            const cx = lerp(sx + 470, sx + 330, ease.out(seg(t, 0.4 * s, click))), cy = lerp(sy + 300, sy + 238, ease.out(seg(t, 0.4 * s, click)));
            g += `<path d="M${cx} ${cy} l0 34 l9 -8 l7 15 l6 -3 l-7 -15 l12 0Z" fill="#fff" stroke="${C.ink}" stroke-width="2.5" stroke-linejoin="round"/>`;
            g += ripple(sx + 315, sy + 232, seg(t, click, click + 0.5), C.blue, 70);
        } else {
            // Bản đồ trên màn hình: chấm người chơi đầu tiên, rồi nhiều chấm.
            const P = vnProj(sx + sw * 0.42, sy + shh * 0.5, 17.5);
            g += `<g>${mapSvg(P, { labels: false, stroke: '#4F5FA8' })}</g>`;
            const [fx, fy] = P(106.7, 10.78);
            g += glowStar(fx, fy, 9, seg(t, first, first + 0.4), t);
            g += manyDots(P, t, first + 0.6, D - first - 1.2, 120, 11);
            const k1 = seg(t, first + 0.1, first + 0.5);
            g += `<g opacity="${k1.toFixed(2)}"><rect x="${sx + sw - 290}" y="${sy + 24}" width="270" height="56" rx="28" fill="${C.gold}"/><text x="${sx + sw - 155}" y="${sy + 60}" text-anchor="middle" font-family="Inter" font-weight="800" font-size="22" fill="${C.night}">Người chơi đầu tiên!</text></g>`;
        }
        st.g.innerHTML = g;
        st.title.style.opacity = clamp(t / 0.5);
    },
    subs(D) {
        return [{ a: 0.05 * D, b: 0.95 * D, who: 'dan', text: 'Studio Việt làm game hay. Game9K mang người chơi tới.' }];
    },
    sfx(D) {
        const s = D / 7;
        return [{ t: 1.4 * s, type: 'pop' }, { t: 2.6 * s, type: 'ting' }, { t: 3.2 * s, type: 'sparkle' }, { t: 3.4 * s, type: 'giggle' }];
    },
};
