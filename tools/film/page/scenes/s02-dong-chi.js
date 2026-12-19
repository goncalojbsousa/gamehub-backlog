// Cảnh 2: đêm Đông chí. Trong nhà, cả nhà treo ngôi sao giấy bên cửa sổ; ngoài trời ngôi sao
// đầu tiên sáng lên (tiếng "ting"); Chip bay cạnh cửa sổ, mắt lấp lánh.
import { C, el, svgLayer, seg, ease, star4, star5, starField, chip, person, shadow, blinkAt, bob, lerp, clamp, fade } from '../lib.js';

const WIN = { x: 600, y: 200, w: 720, h: 440 };

export default {
    build(layer) {
        layer.style.background = '#E7C79C';
        const wrap = el('div', { style: 'position:absolute;inset:0;transform-origin:50% 45%' }, layer);
        const svg = svgLayer(wrap, `<defs>
          <linearGradient id="s2sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#070B1F"/><stop offset="0.7" stop-color="${C.sky}"/><stop offset="1" stop-color="#1E1B4B"/></linearGradient>
          <radialGradient id="s2room" cx="0.5" cy="0.55" r="0.75"><stop offset="0" stop-color="#F6DDB5"/><stop offset="0.6" stop-color="#D9AE7C"/><stop offset="1" stop-color="#9C6E4B"/></radialGradient>
          <radialGradient id="s2glow"><stop offset="0" stop-color="${C.gold}" stop-opacity="0.75"/><stop offset="1" stop-color="${C.gold}" stop-opacity="0"/></radialGradient>
          <radialGradient id="s2sglow"><stop offset="0" stop-color="#fff" stop-opacity="1"/><stop offset="0.25" stop-color="#FFE9A8" stop-opacity="0.6"/><stop offset="1" stop-color="#FFE9A8" stop-opacity="0"/></radialGradient>
          <clipPath id="s2clip"><rect x="${WIN.x}" y="${WIN.y}" width="${WIN.w}" height="${WIN.h}" rx="16"/></clipPath>
        </defs>`);
        const title = el('div', { html: `Đông chí 22/12 <span style="color:${C.gold}">·</span> Giáng Sinh`, style: `position:absolute;left:0;right:0;top:36px;text-align:center;font:800 62px/1 Inter;color:#fff;text-shadow:0 4px 24px rgba(11,16,38,.55)` }, layer);
        return { wrap, svg, g: el('g', {}, svg), title };
    },
    render(st, t, D) {
        const u = t / D;
        const tStar = 0.5 * D; // ngôi sao đầu tiên sáng
        const lit = ease.out(seg(t, 0.3 * D, 0.3 * D + 0.6)); // ngôi sao giấy được thắp
        let g = '';
        // Tường phòng, sàn.
        g += `<rect width="1920" height="1080" fill="url(#s2room)"/>`;
        g += `<rect y="870" width="1920" height="210" fill="#A8714A"/><rect y="870" width="1920" height="10" fill="#8A5A3A"/>`;
        for (let i = 0; i < 9; i++) g += `<rect x="${i * 240 - 40}" y="880" width="4" height="200" fill="#8A5A3A" opacity="0.5"/>`;
        // Cửa sổ: trời đêm.
        g += `<g clip-path="url(#s2clip)"><rect x="${WIN.x}" y="${WIN.y}" width="${WIN.w}" height="${WIN.h}" fill="url(#s2sky)"/>`;
        g += starField(70, 11, t, { x0: WIN.x, y0: WIN.y, w: WIN.w, h: WIN.h * 0.8, max: 1.6, bright: 0.7 });
        // Mái nhà hàng xóm xa xa.
        g += `<path d="M${WIN.x} ${WIN.y + WIN.h - 60} L${WIN.x + 120} ${WIN.y + WIN.h - 110} L${WIN.x + 260} ${WIN.y + WIN.h - 70} L${WIN.x + 420} ${WIN.y + WIN.h - 120} L${WIN.x + 560} ${WIN.y + WIN.h - 80} L${WIN.x + WIN.w} ${WIN.y + WIN.h - 100} V${WIN.y + WIN.h} H${WIN.x}Z" fill="#0A0F24"/>`;
        for (const [wx, wy] of [[WIN.x + 150, WIN.y + WIN.h - 70], [WIN.x + 470, WIN.y + WIN.h - 80], [WIN.x + 640, WIN.y + WIN.h - 60]]) g += `<rect x="${wx}" y="${wy}" width="14" height="18" rx="2" fill="${C.gold}" opacity="0.7"/>`;
        // Ngôi sao đầu tiên.
        const ks = seg(t, tStar - 0.2, tStar + 0.6);
        if (ks > 0) {
            const sx = 1180, sy = 250, r = 22 * ease.back(clamp(ks * 1.3)) * (1 + 0.1 * Math.sin(t * 6));
            g += `<circle cx="${sx}" cy="${sy}" r="${90 * ease.out(ks)}" fill="url(#s2sglow)" opacity="0.9"/>`;
            g += `<path d="${star4(sx, sy, r * 1.9)}" fill="#FFF7D6"/><path d="${star4(sx, sy, r * 0.8)}" fill="#fff"/>`;
        }
        g += `</g>`;
        // Khung cửa sổ.
        g += `<rect x="${WIN.x - 14}" y="${WIN.y - 14}" width="${WIN.w + 28}" height="${WIN.h + 28}" rx="24" fill="none" stroke="#FFF1D6" stroke-width="22"/>`;
        g += `<rect x="${WIN.x + WIN.w / 2 - 6}" y="${WIN.y}" width="12" height="${WIN.h}" fill="#FFF1D6"/><rect x="${WIN.x}" y="${WIN.y + WIN.h * 0.48}" width="${WIN.w}" height="12" fill="#FFF1D6"/>`;
        g += `<rect x="${WIN.x - 40}" y="${WIN.y + WIN.h + 8}" width="${WIN.w + 80}" height="22" rx="8" fill="#FFF1D6"/>`;
        // Rèm.
        const sway = Math.sin(t * 1.2) * 6;
        for (const side of [-1, 1]) {
            const x0 = side < 0 ? WIN.x - 120 : WIN.x + WIN.w + 120;
            g += `<path d="M${x0} 140 Q${x0 - side * 60 + sway} 400 ${x0 - side * 10 + sway} ${WIN.y + WIN.h + 90} L${x0 + side * 90 + sway} ${WIN.y + WIN.h + 90} Q${x0 + side * 120} 400 ${x0 + side * 110} 140Z" fill="#2E8F86"/>`;
        }
        g += `<rect x="${WIN.x - 200}" y="128" width="${WIN.w + 400}" height="16" rx="8" fill="#7A4E32"/>`;
        // Ánh vàng của ngôi sao giấy.
        g += `<circle cx="960" cy="330" r="${420}" fill="url(#s2glow)" opacity="${(0.15 + 0.55 * lit).toFixed(2)}"/>`;

        // Gia đình.
        const raise = ease.inOut(seg(t, 0.03 * D, 0.28 * D));
        const look = t > tStar ? [3, -3] : [0, -2];
        const happy = t > tStar + 0.3;
        // Bố nâng ngôi sao giấy.
        const starX = lerp(812, 960, raise), starY = lerp(560, 330, raise);
        g += shadow(760, 900, 110);
        g += person({ x: 760, y: 900, s: 1.5, skin: '#E8B48A', hair: '#1F1410', hairStyle: 'short', shirt: '#2563EB', pants: '#334155', armF: [lerp(20, 150, raise), lerp(30, 10, raise)], armB: [10, 12], tilt: -4, look, eyes: happy ? 'happy' : 'open', mouth: happy ? 'laugh' : 'smile', blink: blinkAt(t, 0.4) });
        // Mẹ cầm nến.
        g += shadow(1170, 900, 110);
        g += person({ x: 1170, y: 900, s: 1.45, skin: '#F2C9A0', hair: '#2B1D16', hairStyle: 'long', shirt: C.pink, pants: '#5B21B6', face: -1, armF: [30, 95], armB: [8, 10], tilt: 3, look, eyes: happy ? 'happy' : 'open', mouth: 'smile', blink: blinkAt(t, 1.6),
            holdF: `<rect x="-7" y="-36" width="14" height="30" rx="4" fill="#FFF7D6"/><path d="M0 -52 Q8 -42 0 -36 Q-8 -42 0 -52Z" fill="${C.gold}"/><circle cx="0" cy="-44" r="${16 + Math.sin(t * 9) * 2}" fill="${C.gold}" opacity="0.25"/>` });
        // Hai bạn nhỏ.
        g += shadow(915, 900, 70);
        g += person({ x: 915, y: 900, s: 1.45, kind: 'kid', skin: '#F2C9A0', hair: '#2B1D16', hairStyle: 'pony', shirt: C.green, pants: '#1E3A8A', armF: [lerp(10, 160, ease.out(seg(t, tStar - 0.1, tStar + 0.5))), 0], armB: [10, 10], tilt: -6, look: t > tStar ? [4, -4] : [-2, -3], eyes: happy ? 'wide' : 'open', mouth: happy ? 'o' : 'smile', blink: blinkAt(t, 2.2) });
        g += shadow(1040, 900, 60);
        g += person({ x: 1040, y: 900, s: 1.3, kind: 'kid', skin: '#E8B48A', hair: '#1F1410', hairStyle: 'spiky', shirt: C.orange, pants: '#334155', face: -1, armF: [30, 20], armB: [12, 8], tilt: 5, look, eyes: happy ? 'happy' : 'open', mouth: happy ? 'laugh' : 'smile', blink: blinkAt(t, 0.9) });
        // Dây treo và ngôi sao giấy.
        if (raise > 0.95) g += `<path d="M960 144 L${starX} ${starY - 70}" stroke="#7A4E32" stroke-width="3"/>`;
        const sw = Math.sin(t * 1.6) * 4 * raise;
        g += `<g transform="translate(${starX} ${starY}) rotate(${sw})">
          <circle r="${110 + 25 * lit}" fill="url(#s2glow)" opacity="${(0.2 + 0.8 * lit).toFixed(2)}"/>
          <path d="${star5(0, 0, 74)}" fill="${lit > 0.1 ? '#FFD45C' : '#F3C14A'}" stroke="#E29A12" stroke-width="5" stroke-linejoin="round"/>
          <path d="${star5(0, 0, 40, 18)}" fill="#FFF3C4" opacity="${(0.4 + 0.6 * lit).toFixed(2)}"/>
          <path d="M-10 70 Q-14 110 -6 140 M10 70 Q16 110 8 135" stroke="${C.coral}" stroke-width="5" fill="none" stroke-linecap="round"/></g>`;
        // Chip bay cạnh cửa sổ (ngoài kính).
        const cIn = ease.out(seg(t, 0.12 * D, 0.4 * D));
        const cx = lerp(1560, 1420, cIn), cy = 330 + bob(t, 12);
        g += chip(cx, cy, { s: 2.6, blink: blinkAt(t, 1.1), sparkle: t > tStar ? 1 : 0, t, rot: Math.sin(t * 1.3) * 5, glow: t > tStar ? 1 : 0 });
        st.g.innerHTML = g;
        st.wrap.style.transform = `scale(${1 + 0.05 * ease.inOut(u)})`;
        const kt = fade(t, 0.12 * D, D + 1, 0.5, 0.1);
        st.title.style.opacity = kt;
        st.title.style.transform = `translateY(${(1 - kt) * 20}px)`;
    },
    subs(D) {
        return [{ a: 0.22 * D, b: 0.97 * D, who: 'dan', text: 'Đêm dài nhất năm rồi cũng qua. Ánh sáng đến cho mọi người.' }];
    },
    sfx(D) {
        return [{ t: 0, type: 'wind', dur: D }, { t: 0.3 * D, type: 'chime' }, { t: 0.5 * D, type: 'ting' }];
    },
};
