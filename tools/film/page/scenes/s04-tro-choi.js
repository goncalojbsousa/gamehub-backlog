// Cảnh 4: dựng nhanh bốn cảnh trong khung điện thoại, mỗi cảnh D/4 giây.
// (a) Tính nhẩm 60 giây: quay màn hình trang thật, con số bay lên khi chạm đúng.
// (b) Trái Đất 3D của Game9K (bản build local): gió, mây kéo mưa.
// (c) Hệ Mặt Trời 3D thật (/journey/system, "Xem 3D").
// (d) Gấp chuỗi: hình minh hoạ chuỗi hạt cam và xanh tự gấp gọn, ghi "Sắp ra mắt".
import { C, el, svgLayer, seg, ease, lerp, clamp, ripple, fingerSvg, bigPhone, rnd } from '../lib.js';
import { imgSeq, frameUrl, frameAt, meta } from '../cap.js';

const PH = { cx: 960, cy: 520, h: 700 };
const SHOTS = [
    { bg: ['#1E40AF', '#4F46E5'], label: 'Tính nhẩm 60 giây', note: 'Học toán mà như chơi' },
    { bg: ['#0F766E', '#0EA5E9'], label: 'Trái Đất 3D', note: 'Gió quay cối xay · mây kéo mưa' },
    { bg: ['#0B1026', '#312E81'], label: 'Hệ Mặt Trời 3D', note: 'Vị trí thật hôm nay' },
    { bg: ['#7C2D12', '#F97316'], label: 'Gấp chuỗi', note: 'Chuỗi hạt tự gấp gọn' },
];

// Chuỗi 8 hạt: xanh (B) và cam (O). Cam sợ nước nên gấp vào trong, chạm nhau.
const SEQ = 'BOOBBOOB';
function chainPos(k) {
    // k 0..1: thẳng → gập đuôi 90° quanh hạt 3 → gập tiếp quanh hạt 4.
    const a1 = ease.inOut(seg(k, 0, 0.5)) * Math.PI / 2, a2 = ease.inOut(seg(k, 0.5, 1)) * Math.PI / 2;
    const pts = [];
    for (let i = 0; i < 8; i++) pts.push([i, 0]);
    const rot = (p, c, a) => [c[0] + (p[0] - c[0]) * Math.cos(a) - (p[1] - c[1]) * Math.sin(a), c[1] + (p[0] - c[0]) * Math.sin(a) + (p[1] - c[1]) * Math.cos(a)];
    for (let i = 4; i < 8; i++) pts[i] = rot(pts[i], pts[3], a1);
    for (let i = 5; i < 8; i++) pts[i] = rot(pts[i], pts[4], a2);
    return pts;
}

export default {
    build(layer, ctx) {
        const bg = el('div', { style: 'position:absolute;inset:0' }, layer);
        const deco = svgLayer(layer);
        const ph = bigPhone(layer, PH.cx, PH.cy, PH.h);
        const scr = ph.screen;
        const mm = imgSeq(scr, ctx.pending);
        const earth = imgSeq(scr, ctx.pending, 'height:100%;object-fit:cover');
        const sys = imgSeq(scr, ctx.pending);
        const gap = el('div', { style: 'position:absolute;inset:0;background:radial-gradient(circle at 50% 40%,#1E3A6E,#0B1A3A)' }, scr);
        const gapSvg = el('svg', { viewBox: '0 0 390 844', width: '100%', height: '100%', style: 'position:absolute;inset:0' }, gap);
        const over = svgLayer(layer);
        const label = el('div', { style: 'position:absolute;left:150px;top:420px;width:520px;color:#fff;font-family:Inter' }, layer);
        const title = el('div', { html: 'Một thế giới <span style="color:#FDE68A">trong tim</span> hay <span style="color:#A5F3FC">trong đầu</span>', style: 'position:absolute;left:0;right:0;top:34px;text-align:center;font:800 60px/1 Inter;color:#fff;text-shadow:0 4px 24px rgba(0,0,0,.35)' }, layer);
        const soon = el('div', { text: 'Sắp ra mắt', style: `position:absolute;left:${PH.cx + 150}px;top:${PH.cy - PH.h / 2 + 20}px;padding:14px 26px;border-radius:999px;background:${C.gold};color:${C.night};font:800 38px/1 Inter;box-shadow:0 10px 30px rgba(0,0,0,.3);transform:rotate(8deg)` }, layer);
        return { bg, deco, ph, mm, earth, sys, gap, gapSvg, over, label, title, soon };
    },
    render(st, t, D) {
        const d = D / 4;
        const i = Math.min(3, Math.floor(t / d));
        const lt = t - i * d; // giờ trong cảnh con
        const sh = SHOTS[i];
        st.bg.style.background = `linear-gradient(135deg, ${sh.bg[0]}, ${sh.bg[1]})`;
        // Lướt vào: điện thoại trượt nhẹ khi đổi cảnh con.
        const kin = ease.out(seg(lt, 0, 0.35));
        st.ph.root.style.transform = `translateX(${(1 - kin) * 120}px) rotate(${(1 - kin) * 3}deg)`;
        st.ph.root.style.opacity = 0.3 + 0.7 * kin;
        // Nhãn bên trái.
        st.label.innerHTML = `<div style="font:800 58px/1.1 Inter;margin-bottom:18px">${sh.label}</div><div style="font:500 34px/1.3 Inter;opacity:.9">${sh.note}</div>`;
        st.label.style.opacity = kin;
        st.label.style.transform = `translateX(${(1 - kin) * -40}px)`;
        // Hoạ tiết nền: chấm sáng trôi.
        let dg = '';
        for (let k = 0; k < 26; k++) {
            const x = (rnd(k + i * 50) * 1920 + t * 30 * (0.5 + rnd(k))) % 1920, y = rnd(k * 3 + i) * 1080;
            dg += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${3 + rnd(k + 9) * 8}" fill="#fff" opacity="${0.06 + rnd(k + 2) * 0.1}"/>`;
        }
        st.deco.innerHTML = dg;
        for (const [k, o] of [[0, st.mm.img], [1, st.earth.img], [2, st.sys.img], [3, st.gap]]) o.style.display = k === i ? '' : 'none';
        st.soon.style.display = i === 3 ? '' : 'none';
        let ov = '';
        const scale = PH.h / 844; // điểm CSS của trang → px trên phim
        const sx = PH.cx - (PH.h * 390 / 844) / 2, sy = PH.cy - PH.h / 2;
        if (i === 0) {
            // Phát từ khung 18: mỗi cảnh con 3 giây ở bản 90s; bản ngắn tua nhanh.
            const m = meta('mm');
            const speed = 3 / d;
            const f = Math.min(m.frames - 1, 18 + Math.floor(lt * speed * 30));
            st.mm.set(frameUrl('mm', f));
            for (const tp of m.taps) {
                const ft = (tp.frame - 18) / 30 / speed; // giờ chạm trong cảnh con
                const k = (lt - ft) / 0.5;
                const px = sx + tp.x * scale, py = sy + tp.y * scale;
                if (k > -0.4 && k < 0) ov += `<g transform="translate(${px + 20} ${py + 30 - k * 80})" opacity="${(1 + k / 0.4).toFixed(2)}">${fingerSvg()}</g>`;
                if (k >= 0 && k < 1) {
                    ov += ripple(px, py, k, '#fff', 90);
                    // con số đúng bay lên
                    const kk = ease.out(k);
                    ov += `<text x="${px}" y="${py - 30 - kk * 190}" text-anchor="middle" font-family="Inter" font-weight="800" font-size="${70 + kk * 30}" fill="${C.gold}" stroke="${C.night}" stroke-width="6" paint-order="stroke" opacity="${(1 - seg(k, 0.6, 1)).toFixed(2)}">${tp.value ?? '✓'}</text>`;
                    if (k < 0.35) ov += `<g transform="translate(${px + 20} ${py + 30})">${fingerSvg(undefined, 1)}</g>`;
                }
            }
        } else if (i === 1) {
            const m = meta('earth');
            st.earth.set(frameUrl('earth', m ? Math.min(m.frames - 1, Math.floor(lt * (m.fps || 30) * (3 / d))) : 0));
        } else if (i === 2) {
            const m = meta('sys');
            const f = frameAt('sys', lt * (m.times ? m.times[m.times.length - 1] / d : 1));
            st.sys.set(frameUrl('sys', f));
            // Phóng nhẹ vào khung 3D.
            const z = 1.25 + 0.6 * ease.inOut(seg(lt, 0, d));
            st.sys.img.style.transformOrigin = '50% 50%';
            st.sys.img.style.transform = `scale(${z})`;
        } else {
            // Gấp chuỗi (minh hoạ).
            const k = seg(lt, 0.35, d - 0.5);
            const pts = chainPos(k);
            const cell = 58, ox = 195 - 3.5 * cell + 1.6 * cell * ease.inOut(k), oy = 380 - cell * 0.5 * ease.inOut(k);
            let gs = '';
            for (let gx = 0; gx < 7; gx++) for (let gy = 0; gy < 11; gy++) gs += `<circle cx="${(195 + (gx - 3) * cell).toFixed(0)}" cy="${(380 + (gy - 5) * cell).toFixed(0)}" r="2.5" fill="#fff" opacity="0.18"/>`;
            const P = pts.map(([x, y]) => [ox + x * cell, oy + y * cell]);
            gs += `<polyline points="${P.map((p) => p.join(',')).join(' ')}" fill="none" stroke="#CBD5E1" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`;
            const touch = seg(k, 0.85, 1);
            if (touch > 0) gs += `<rect x="${ox + 1 * cell - 30}" y="${oy - 30}" width="${cell + 60}" height="${cell + 60}" rx="30" fill="${C.gold}" opacity="${(0.35 * touch * (0.8 + 0.2 * Math.sin(t * 8))).toFixed(2)}"/>`;
            P.forEach(([x, y], n) => {
                const o = SEQ[n] === 'O';
                gs += `<circle cx="${x}" cy="${y}" r="25" fill="${o ? '#FB923C' : '#38BDF8'}" stroke="#fff" stroke-width="${o ? 0 : 3}"/>`;
                gs += `<circle cx="${x - 6}" cy="${y - 3}" r="2.6" fill="#1E293B"/><circle cx="${x + 6}" cy="${y - 3}" r="2.6" fill="#1E293B"/>`;
                gs += o && touch < 0.5 ? `<ellipse cx="${x}" cy="${y + 7}" rx="3" ry="3.6" fill="#1E293B"/>` : `<path d="M${x - 6} ${y + 5} Q${x} ${y + 11} ${x + 6} ${y + 5}" stroke="#1E293B" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
            });
            gs += `<text x="195" y="90" text-anchor="middle" font-family="Inter" font-weight="800" font-size="30" fill="#fff">Gấp chuỗi</text>`;
            gs += `<text x="195" y="128" text-anchor="middle" font-family="Inter" font-weight="500" font-size="18" fill="#CBD5E1">Giấu hạt cam vào trong</text>`;
            gs += `<rect x="95" y="700" width="200" height="56" rx="28" fill="${C.gold}"/><text x="195" y="736" text-anchor="middle" font-family="Inter" font-weight="800" font-size="22" fill="${C.night}">Sắp ra mắt</text>`;
            st.gapSvg.innerHTML = gs;
        }
        st.over.innerHTML = ov;
        const kt = clamp(t / 0.5);
        st.title.style.opacity = kt;
    },
    subs(D) {
        return [{ a: 0.08 * D, b: 0.92 * D, who: 'dan', text: 'Trong tim là trò chơi. Trong đầu là cả thế giới thật.' }];
    },
    sfx(D) {
        const d = D / 4, out = [];
        for (let i = 1; i < 4; i++) out.push({ t: i * d, type: 'whoosh' });
        const m = meta('mm');
        if (m) for (const tp of m.taps) { const ft = (tp.frame - 18) / 30 / (3 / d); if (ft > 0 && ft < d) out.push({ t: ft, type: 'pop' }); }
        out.push({ t: 3 * d + d * 0.85, type: 'ting' });
        return out;
    },
};
