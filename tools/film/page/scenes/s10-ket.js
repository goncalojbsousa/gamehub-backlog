// Cảnh 10 (kết): ngôi sao của các nhóm sáng khắp bản đồ. Chíp bay vào giữa khung, nháy mắt.
// Logo Game9K, câu chốt, Mùa Giáng Sinh (Sắp ra mắt), đường dẫn. Logo lấy từ brand.js.
import { C, el, svgLayer, seg, ease, lerp, clamp, chip, blinkAt, bob, talk, starField, vnProj } from '../lib.js';
import { mapSvg, invites, manyDots } from '../map.js';
import { LOGO, WORDMARK, SITE } from '../brand.js';

export default {
    build(layer, ctx) {
        layer.style.background = C.sky;
        const svg = svgLayer(layer);
        const card = el('div', { style: 'position:absolute;left:0;right:0;top:150px;display:flex;flex-direction:column;align-items:center;font-family:Inter' }, layer);
        const logo = el('img', { src: LOGO, style: 'width:200px;height:200px;border-radius:44px;box-shadow:0 20px 60px rgba(124,58,237,.55)' }, card);
        ctx.pending.push(logo.decode().catch(() => {}));
        const word = el('div', { html: `<span style="color:${WORDMARK.dark[0]}">${WORDMARK.a}</span><span style="color:${WORDMARK.dark[1]}">${WORDMARK.b}</span>`, style: 'margin-top:26px;font:800 104px/1 Inter;letter-spacing:0.02em' }, card);
        const slogan = el('div', { text: 'Chơi để hiểu thế giới · Sống để thương nhau', style: 'margin-top:22px;font:600 44px/1.2 Inter;color:#FFF7D6' }, card);
        const season = el('div', { html: `<span style="padding:14px 28px;border-radius:999px;background:rgba(255,255,255,.12);border:2px solid rgba(255,255,255,.25);color:#fff;font:700 36px/1 Inter">Mùa Giáng Sinh 21/12 → 10/01</span><span style="margin-left:16px;padding:14px 24px;border-radius:999px;background:${C.gold};color:${C.night};font:800 34px/1 Inter">Sắp ra mắt</span>`, style: 'margin-top:36px;display:flex;align-items:center' }, card);
        const url = el('div', { text: SITE, style: 'margin-top:30px;font:700 40px/1 Inter;color:#A5F3FC;letter-spacing:0.01em' }, card);
        return { svg, g: el('g', {}, svg), card, logo, word, slogan, season, url, subs: this.subs(ctx.D, ctx.ver) };
    },
    render(st, t, D) {
        const u = t / D;
        const short = D < 5;
        const P = vnProj(960, 560, 48);
        const endIn = (short ? 0.4 : 0.5) * D; // lúc thẻ logo hiện
        const mapFade = 1 - 0.75 * ease.inOut(seg(t, endIn - 0.4, endIn + 0.3));
        let g = starField(120, 5, t, { max: 1.6, bright: 0.7 });
        g += `<g opacity="${mapFade.toFixed(2)}">${mapSvg(P, { labels: !short })}`;
        g += invites(P, Math.max(t + 3, 3), 0, 0.01, { r: 9 }).svg; // mọi sao đã sáng
        g += manyDots(P, t, 0, 0.5 * D, 220, 17) + '</g>';
        // Chíp bay vào giữa, nháy mắt, nói; rồi lên góc trên để nhường chỗ cho logo.
        const fly = ease.out(seg(t, 0, 0.22 * D));
        const toCorner = ease.inOut(seg(t, endIn - 0.3, endIn + 0.4));
        const cx = lerp(lerp(1900, 960, fly), 1560, toCorner), cy = lerp(lerp(700, 520, fly), 250, toCorner) + bob(t, 10);
        const wink = Math.sin(clamp((t - 0.3 * D) / 0.35) * Math.PI);
        g += chip(cx, cy, { s: lerp(4.2, 2.4, toCorner), blink: wink > 0 ? 0 : blinkAt(t, 0.2), wink, mouth: talk(t, st.subs), t, rot: Math.sin(t * 1.4) * 5 + (1 - fly) * -20, glow: 1 });
        st.g.innerHTML = g;
        // Thẻ logo.
        const k = (a) => ease.out(seg(t, endIn + a, endIn + a + 0.5));
        st.card.style.display = t > endIn - 0.1 ? 'flex' : 'none';
        const lp = ease.back(seg(t, endIn, endIn + 0.5));
        st.logo.style.transform = `scale(${lp.toFixed(3)})`;
        for (const [e, a] of [[st.word, 0.15], [st.slogan, 0.3], [st.season, 0.45], [st.url, 0.6]]) {
            const kk = k(short ? a * 0.6 : a);
            e.style.opacity = kk;
            e.style.transform = `translateY(${(1 - kk) * 24}px)`;
        }
    },
    subs(D) {
        return [{ a: 0.08 * D, b: (D < 5 ? 0.55 : 0.62) * D, who: 'chip', text: 'Chơi để hiểu thế giới. Sống để thương nhau!' }];
    },
    sfx(D) {
        const endIn = (D < 5 ? 0.4 : 0.5) * D;
        return [{ t: 0.02, type: 'whoosh' }, { t: 0.3 * D, type: 'ting' }, { t: endIn, type: 'pop' }, { t: endIn + 0.1, type: 'chime' }];
    },
};
