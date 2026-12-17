// Cảnh 6: quay màn hình thật trang chủ Game9K trên điện thoại: kệ game, chip thể loại.
// Ngón tay chạm thẻ "Ghép số 2048", game mở ngay (cảnh quay thật sau cú chạm).
import { C, el, svgLayer, seg, ease, lerp, clamp, ripple, fingerSvg, bigPhone, rnd } from '../lib.js';
import { imgSeq, frameUrl, frameAt, meta } from '../cap.js';

const PH = { cx: 960, cy: 520, h: 700 };

export default {
    build(layer, ctx) {
        layer.style.background = `radial-gradient(circle at 30% 30%, #FFFFFF, ${C.warm} 60%, #EFE7DC)`;
        const deco = svgLayer(layer);
        const ph = bigPhone(layer, PH.cx, PH.cy, PH.h);
        const full = el('img', { src: '/tools/film/.cache/captures/home/full.jpg', style: 'position:absolute;left:0;top:0;width:100%;display:block' }, ph.screen);
        ctx.pending.push(full.decode().catch(() => {}));
        const after = imgSeq(ph.screen, ctx.pending);
        const over = svgLayer(layer);
        const title = el('div', { text: 'Một chạm là chơi', style: `position:absolute;left:0;right:0;top:34px;text-align:center;font:800 64px/1 Inter;color:${C.ink}` }, layer);
        const chips = el('div', { style: 'position:absolute;left:150px;top:380px;display:flex;flex-direction:column;gap:22px;font:700 32px/1 Inter' }, layer);
        const items = [['Miễn phí', C.green], ['Không cần cài', C.blue], ['Chơi ngay trên điện thoại', C.orange]].map(([tx, c]) =>
            el('div', { html: `<span style="display:inline-block;width:18px;height:18px;border-radius:50%;background:${c};margin-right:16px;vertical-align:middle"></span>${tx}`, style: `padding:18px 28px;border-radius:999px;background:#fff;color:${C.ink};box-shadow:0 10px 30px rgba(15,23,42,.08);width:fit-content` }, chips));
        return { deco, ph, full, after, over, title, items };
    },
    render(st, t, D) {
        const m = meta('home');
        const s = D / 8;
        const scale = PH.h / 844;
        const sx = PH.cx - (PH.h * 390 / 844) / 2, sy = PH.cy - PH.h / 2;
        // Cuộn trang chủ xuống xem các kệ game rồi vuốt về đầu trang.
        const down = ease.inOut(seg(t, 0.3 * s, 2.5 * s)), up = ease.inOut(seg(t, 2.6 * s, 3.4 * s));
        const maxScroll = Math.min(1500, (m.fullHeight || 3400) - 844);
        const scroll = maxScroll * down * (1 - up);
        const tapT = 4.0 * s;
        st.full.style.transform = `translateY(${-scroll * scale}px)`;
        let ov = '';
        const tx = sx + m.tap.x * scale, ty = sy + m.tap.y * scale; // ở đầu trang (scrollY = 0)
        // Ngón tay tới, chạm.
        const kf = seg(t, 3.4 * s, tapT);
        if (t > 3.4 * s && t < tapT + 0.5 * s) {
            const press = t > tapT - 0.08 && t < tapT + 0.25 ? 1 : 0;
            const fx = lerp(tx + 260, tx, ease.out(kf)), fy = lerp(ty + 360, ty, ease.out(kf));
            const out = seg(t, tapT + 0.15 * s, tapT + 0.5 * s);
            ov += `<g transform="translate(${fx + out * 260} ${fy + out * 300})" opacity="${(1 - out).toFixed(2)}">${fingerSvg(undefined, press)}</g>`;
        }
        ov += ripple(tx, ty, seg(t, tapT, tapT + 0.6 * s), C.blue, 110);
        // Sau cú chạm: phát lại cảnh quay thật (tua nhanh cho vừa cảnh).
        const after = t >= tapT + 0.12;
        st.after.img.style.display = after ? '' : 'none';
        st.full.style.display = after ? 'none' : '';
        if (after) {
            const span = D - tapT - 0.12;
            const capT = ((t - tapT - 0.12) / span) * ((m.times?.at(-1) ?? 9) - 0.3);
            st.after.set(frameUrl('home', frameAt('home', capT)));
            // Chạm "Bắt đầu" (đã bấm thật lúc quay ở giây 2,6).
            const k2 = (capT - 2.6) / 1.0;
            const bx = sx + 195 * scale, by = sy + 384 * scale * 1.5;
            if (k2 > -0.5 && k2 < 0) ov += `<g transform="translate(${bx + 40 - k2 * 200} ${by + 50 - k2 * 200})">${fingerSvg()}</g>`;
            if (k2 >= 0 && k2 < 1) ov += ripple(bx, by, k2, C.gold, 90) + (k2 < 0.3 ? `<g transform="translate(${bx} ${by})">${fingerSvg(undefined, 1)}</g>` : '');
        }
        st.over.innerHTML = ov;
        // Nền: các ô màu nhỏ trôi nhẹ.
        let dg = '';
        const cols = [C.green, C.orange, C.pink, C.cyan, C.purple, C.gold];
        for (let k = 0; k < 16; k++) {
            const x = rnd(k) * 1920, y = (rnd(k + 7) * 1080 - t * 20 * (0.5 + rnd(k + 3))) % 1080;
            if (Math.abs(x - 960) < 300) continue;
            dg += `<rect x="${x}" y="${(y + 1080) % 1080}" width="${30 + rnd(k + 1) * 40}" height="${30 + rnd(k + 1) * 40}" rx="12" fill="${cols[k % 6]}" opacity="0.18" transform="rotate(${t * 10 + k * 30} ${x} ${y})"/>`;
        }
        st.deco.innerHTML = dg;
        st.items.forEach((it, i) => {
            const k = ease.out(seg(t, (0.6 + i * 0.4) * s, (1.1 + i * 0.4) * s));
            it.style.opacity = k;
            it.style.transform = `translateX(${(1 - k) * -40}px)`;
        });
        st.title.style.opacity = clamp(t / 0.5);
    },
    subs(D) {
        return [{ a: 0.04 * D, b: 0.96 * D, who: 'dan', text: 'Game9K chọn những game thật hay, game để vui và game để học. Miễn phí, không cần cài.' }];
    },
    sfx(D) {
        const s = D / 8, tapT = 4.0 * s;
        const m = meta('home');
        const span = D - tapT - 0.12, total = (m?.times?.at(-1) ?? 9) - 0.3;
        return [{ t: 0.3 * s, type: 'swipe' }, { t: 2.6 * s, type: 'swipe' }, { t: tapT, type: 'pop' }, { t: tapT + 0.12 + (2.6 / total) * span, type: 'pop' }];
    },
};
