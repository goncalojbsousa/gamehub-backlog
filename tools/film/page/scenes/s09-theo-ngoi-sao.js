// Cảnh 9: ba bạn nhỏ ra sân đêm, cầm ống nhòm và điện thoại mở Phòng thí nghiệm quỹ đạo (cảnh
// quay thật); đường bay của các hành tinh vẽ lên trời. Một ngôi sao sáng dẫn đường.
import { C, el, svgLayer, seg, ease, lerp, clamp, person, shadow, blinkAt, star4, starField, rnd, chip, bob } from '../lib.js';
import { frameUrl, frameAt, meta } from '../cap.js';

const SUN = [720, 300];
const ORBITS = [[110, C.cyan], [190, C.green], [280, C.orange], [380, '#C4B5FD']];

export default {
    build(layer, ctx) {
        const svg = svgLayer(layer, `<defs>
          <linearGradient id="s9sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#050818"/><stop offset="0.6" stop-color="${C.sky}"/><stop offset="1" stop-color="#2A2A64"/></linearGradient>
          <radialGradient id="s9star"><stop offset="0" stop-color="#fff"/><stop offset="0.2" stop-color="#FFF1B8" stop-opacity="0.8"/><stop offset="1" stop-color="#FFF1B8" stop-opacity="0"/></radialGradient>
          <clipPath id="s9scr"><rect x="-46" y="-80" width="92" height="160" rx="10"/></clipPath></defs>`);
        const title = el('div', { html: `Theo ngôi sao <span style="color:${C.gold}">·</span> 03/01`, style: 'position:absolute;left:0;right:0;top:36px;text-align:center;font:800 64px/1 Inter;color:#fff;text-shadow:0 4px 24px rgba(0,0,0,.5)' }, layer);
        return { svg, g: el('g', {}, svg), title };
    },
    render(st, t, D) {
        const u = t / D;
        const tStar = 0.45 * D;
        let g = `<rect width="1920" height="1080" fill="url(#s9sky)"/>` + starField(140, 21, t, { h: 760, max: 1.8 });
        // Ngôi sao dẫn đường.
        const ks = ease.out(seg(t, tStar - 0.3, tStar + 0.5));
        const [gx, gy] = [1390, 190];
        g += `<circle cx="${gx}" cy="${gy}" r="${60 + 160 * ks}" fill="url(#s9star)" opacity="${(0.4 + 0.6 * ks).toFixed(2)}"/>`;
        const rays = 1 + 0.08 * Math.sin(t * 4);
        g += `<path d="${star4(gx, gy, (40 + 70 * ks) * rays)}" fill="#FFF7D6"/><path d="${star4(gx, gy, (18 + 26 * ks) * rays)}" fill="#fff"/>`;
        g += `<path d="M${gx} ${gy + 40} L${gx} ${gy + 40 + 260 * ks}" stroke="#FFF7D6" stroke-width="3" opacity="${(0.25 * ks).toFixed(2)}"/>`;
        // Quỹ đạo vẽ dần lên trời.
        g += `<g transform="rotate(-10 ${SUN[0]} ${SUN[1]})">`;
        g += `<circle cx="${SUN[0]}" cy="${SUN[1]}" r="26" fill="${C.gold}"/><circle cx="${SUN[0]}" cy="${SUN[1]}" r="52" fill="${C.gold}" opacity="0.18"/>`;
        ORBITS.forEach(([r, c], i) => {
            const k = ease.inOut(seg(t, 0.12 * D + i * 0.08 * D, 0.45 * D + i * 0.08 * D));
            if (k <= 0) return;
            const rx = r * 1.25, ry = r * 0.42;
            const len = Math.PI * (3 * (rx + ry) - Math.sqrt((3 * rx + ry) * (rx + 3 * ry)));
            g += `<ellipse cx="${SUN[0]}" cy="${SUN[1]}" rx="${rx}" ry="${ry}" fill="none" stroke="${c}" stroke-width="3" opacity="0.75" stroke-dasharray="${len.toFixed(0)}" stroke-dashoffset="${((1 - k) * len).toFixed(0)}"/>`;
            const a = t * (1.6 / Math.sqrt(r / 100)) + i * 1.7;
            if (k > 0.98) g += `<circle cx="${SUN[0] + Math.cos(a) * rx}" cy="${SUN[1] + Math.sin(a) * ry}" r="${8 + i * 2}" fill="${c}"/>`;
        });
        g += `</g>`;
        // Mặt đất, hàng rào, cây, ngôi nhà.
        g += `<path d="M0 760 Q480 700 960 740 T1920 720 V1080 H0Z" fill="#163A2E"/><path d="M0 860 Q600 820 1920 850 V1080 H0Z" fill="#1E4D3B"/>`;
        for (let i = 0; i < 22; i++) g += `<rect x="${i * 90}" y="${700 + Math.sin(i) * 8}" width="14" height="80" rx="4" fill="#0E2A22"/>`;
        g += `<rect x="0" y="${725}" width="1920" height="10" fill="#0E2A22"/>`;
        g += `<rect x="1580" y="520" width="200" height="220" fill="#0F1E3A"/><path d="M1560 530 L1680 440 L1800 530Z" fill="#0B1630"/><rect x="1620" y="580" width="56" height="60" rx="6" fill="${C.gold}" opacity="0.85"/>`;
        g += `<rect x="190" y="520" width="26" height="240" fill="#0E2A22"/><circle cx="203" cy="490" r="110" fill="#0E2A22"/><circle cx="140" cy="540" r="70" fill="#0E2A22"/><circle cx="270" cy="540" r="70" fill="#0E2A22"/>`;
        // Ba bạn nhỏ.
        const look = t > tStar ? [3, -5] : [0, -4];
        g += shadow(740, 935, 80) + shadow(960, 935, 80) + shadow(1180, 935, 80);
        g += person({ x: 740, y: 935, s: 1.55, kind: 'kid', skin: '#E8B48A', hair: '#1F1410', hairStyle: 'spiky', shirt: '#F97316', pants: '#1E3A8A', scarf: '#FDE68A', armF: [128, 70], armB: [128, 70], tilt: -6, eyes: 'open', mouth: 'smile', look });
        // Ống nhòm trước mặt bạn thứ nhất.
        const hy = 935 - 180 * 1.55 * 0.92;
        g += `<g transform="translate(${740} ${hy + 2}) rotate(-12)"><rect x="-38" y="-16" width="34" height="34" rx="10" fill="#334155"/><rect x="4" y="-16" width="34" height="34" rx="10" fill="#334155"/><rect x="-8" y="-6" width="16" height="12" fill="#1F2937"/><circle cx="-21" cy="-16" r="12" fill="#64748B"/><circle cx="21" cy="-16" r="12" fill="#64748B"/></g>`;
        // Bạn thứ hai giơ điện thoại mở Phòng thí nghiệm quỹ đạo (cảnh quay thật).
        const m = meta('lab');
        const f = m ? frameAt('lab', Math.min(m.times?.at(-1) ?? 0, u * 5)) : 0;
        const phone = `<g transform="translate(14 -70) rotate(6)"><rect x="-56" y="-92" width="112" height="184" rx="18" fill="#111827"/><circle r="170" fill="${C.cyan}" opacity="0.12"/>
            <g clip-path="url(#s9scr)"><rect x="-46" y="-80" width="92" height="160" fill="#05081a"/><svg x="-46" y="-80" width="92" height="160" viewBox="20 240 350 600" preserveAspectRatio="xMidYMid slice"><image href="${frameUrl('lab', f)}" width="390" height="844"/></svg></g></g>`;
        g += person({ x: 960, y: 935, s: 1.6, kind: 'kid', skin: '#F2C9A0', hair: '#2B1D16', hairStyle: 'pony', shirt: C.pink, pants: '#334155', scarf: '#A5F3FC', armF: [150, 10], armB: [20, 20], tilt: -4, eyes: t > tStar ? 'wide' : 'open', mouth: t > tStar ? 'o' : 'smile', look, blink: blinkAt(t, 1.1), holdF: phone });
        g += person({ x: 1180, y: 935, s: 1.5, kind: 'kid', face: -1, skin: '#D9A074', hair: '#1F1410', hairStyle: 'curly', shirt: C.green, pants: '#1E3A8A', scarf: C.coral, armF: [lerp(20, 158, ease.out(seg(t, tStar - 0.2, tStar + 0.4))), 0], armB: [12, 10], tilt: 8, eyes: t > tStar ? 'happy' : 'open', mouth: t > tStar ? 'laugh' : 'smile', look: [5, -5], blink: blinkAt(t, 2.4) });
        // Chip bay theo ánh sao.
        g += chip(lerp(1560, 1250, ease.inOut(seg(t, tStar, D))), lerp(420, 330, ease.inOut(seg(t, tStar, D))) + bob(t, 10), { s: 1.9, blink: blinkAt(t, 0.4), sparkle: t > tStar ? 1 : 0, t, rot: Math.sin(t * 1.3) * 6 });
        st.g.innerHTML = g;
        st.title.style.opacity = clamp(t / 0.6);
    },
    subs(D) {
        if (D < 6) return [{ a: 0.05 * D, b: 0.97 * D, who: 'dan', text: 'Người khôn ngoan ngước nhìn bầu trời, rồi lên đường tìm hiểu.' }];
        return [
            { a: 0.04 * D, b: 0.5 * D, who: 'dan', text: 'Người khôn ngoan ngước nhìn bầu trời, rồi lên đường tìm hiểu.' },
            { a: 0.52 * D, b: 0.97 * D, who: 'dan', text: 'Hiểu rồi thì biết quý, biết giữ gìn.' },
        ];
    },
    sfx(D) {
        return [{ t: 0, type: 'wind', dur: D, level: 0.5 }, { t: 0.45 * D, type: 'ting' }, { t: 0.15 * D, type: 'sparkle' }];
    },
};
