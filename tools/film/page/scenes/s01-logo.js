// Cảnh 1 (0–5s): intro logo. Thẻ game tươi màu xoay vào giữa, ô logo bật lên với tiếng "pop",
// vòng sáng toả ra, chữ GAME9K hiện dưới. Logo lấy từ brand.js: đổi logo chỉ cần dựng lại cảnh này và cảnh 10.
import { C, el, svgLayer, seg, ease, star4, clamp, lerp } from '../lib.js';
import { LOGO, WORDMARK } from '../brand.js';

const CARDS = [
    { c: C.green, icon: 'M-14 4 L-4 14 L16 -10' },
    { c: C.orange, icon: 'M-14 -14 H14 V14 H-14Z' },
    { c: C.pink, icon: 'M0 14 C-22 -2 -10 -20 0 -8 C10 -20 22 -2 0 14Z' },
    { c: C.cyan, icon: 'M-12 12 L0 -14 L12 12Z' },
];

export default {
    build(layer) {
        layer.style.background = `radial-gradient(circle at 50% 45%, #FFFFFF 0%, ${C.warm} 55%, #EDE7DF 100%)`;
        const svg = svgLayer(layer);
        const img = el('img', { src: LOGO, style: 'position:absolute;width:300px;height:300px;left:810px;top:300px;border-radius:66px;box-shadow:0 30px 70px rgba(79,70,229,.35)' }, layer);
        const word = el('div', { html: `<span style="color:${WORDMARK.light[0]}">${WORDMARK.a}</span><span style="color:${WORDMARK.light[1]}">${WORDMARK.b}</span>`, style: 'position:absolute;left:0;right:0;top:610px;text-align:center;font:800 120px/1 Inter;letter-spacing:0.02em' }, layer);
        const tag = el('div', { text: 'Chơi để hiểu thế giới · Sống để thương nhau', style: 'position:absolute;left:0;right:0;top:770px;text-align:center;font:600 40px/1 Inter;color:#475569' }, layer);
        return { svg, img, word, tag };
    },
    render(st, t, D) {
        const s = D / 5;
        const tp = 1.3 * s; // khoảnh khắc logo bật lên
        let g = '';
        // Thẻ game xoay vào giữa.
        const kIn = seg(t, 0, tp);
        CARDS.forEach((cd, i) => {
            if (kIn >= 1) return;
            const a = i * Math.PI / 2 + kIn * Math.PI * 1.6;
            const r = lerp(620, 0, ease.in(kIn));
            const x = 960 + Math.cos(a) * r, y = 450 + Math.sin(a) * r * 0.55;
            const sc = lerp(1, 0.4, ease.in(kIn));
            g += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(a * 40).toFixed(1)}) scale(${sc.toFixed(3)})" opacity="${(1 - seg(kIn, 0.85, 1)).toFixed(2)}">
              <rect x="-70" y="-70" width="140" height="140" rx="34" fill="${cd.c}"/><rect x="-70" y="-70" width="140" height="70" rx="34" fill="#fff" opacity="0.15"/>
              <path d="${cd.icon}" transform="scale(2)" fill="${i === 1 || i === 3 ? '#fff' : i === 2 ? '#fff' : 'none'}" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></g>`;
        });
        // Vòng sáng toả ra.
        for (const [d, col] of [[0, C.purple], [0.18, C.indigo], [0.36, C.gold]]) {
            const k = seg(t, tp + d * s, tp + (d + 1.1) * s);
            if (k > 0 && k < 1) g += `<circle cx="960" cy="450" r="${(150 + 520 * ease.out(k)).toFixed(1)}" fill="none" stroke="${col}" stroke-width="${(14 * (1 - k)).toFixed(1)}" opacity="${(0.7 * (1 - k)).toFixed(2)}"/>`;
        }
        // Ngôi sao bốn cánh lấp lánh ở góc logo.
        const ks = seg(t, tp + 0.9 * s, tp + 1.5 * s);
        if (ks > 0) {
            const r = 34 * ease.back(clamp(ks)) * (1 + 0.12 * Math.sin(t * 7));
            g += `<path d="${star4(1112, 238, r)}" fill="${C.gold}" stroke="#fff" stroke-width="3"/>`;
        }
        st.svg.innerHTML = g;
        // Logo bật lên rồi lùi lên trên.
        const kp = seg(t, tp, tp + 0.55 * s);
        const up = ease.inOut(seg(t, tp + 0.5 * s, tp + 1.1 * s));
        const sc = kp <= 0 ? 0 : ease.back(kp);
        st.img.style.transform = `translateY(${lerp(0, -70, up)}px) scale(${sc.toFixed(3)})`;
        st.img.style.opacity = kp > 0 ? 1 : 0;
        const kw = ease.out(seg(t, tp + 0.75 * s, tp + 1.3 * s));
        st.word.style.opacity = kw;
        st.word.style.transform = `translateY(${(1 - kw) * 40}px)`;
        const kt = ease.out(seg(t, tp + 1.2 * s, tp + 1.8 * s));
        st.tag.style.opacity = kt;
        st.tag.style.transform = `translateY(${(1 - kt) * 24}px)`;
    },
    sfx(D) {
        const s = D / 5;
        return [{ t: 0.05, type: 'whoosh' }, { t: 1.3 * s, type: 'pop' }, { t: 2.25 * s, type: 'ting' }];
    },
};
