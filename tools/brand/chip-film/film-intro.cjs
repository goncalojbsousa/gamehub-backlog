/**
 * Intro logo 6 giây ChipFox · Game9K (thay bản robot cũ của docs/video/01-intro-logo.md).
 *   0,0–1,2  vũ trụ đêm; ngôi sao chạm vàng bay vào giữa, để lại vệt sáng
 *   1,2–1,6  sao chạm xuống: vòng sáng toả ra
 *   1,5–2,9  Chip bật lên từ vòng sáng (co giãn), vẫy tay; bốn ô game màu xoay quanh như hành tinh
 *   2,9–3,8  ô game xoáy vào giữa; Chip thu nhỏ thành biểu tượng mặt của logo ChipFox
 *   3,8–6,0  lockup ChipFox · Game9K (bản tối), dòng "Một chạm là chơi", vòng sáng cuối
 * Bản 9:16 xếp dọc: logo ChipFox trên, logo Game9K dưới.
 */
const K = require('./kit.cjs');
const Wd = require('./world.cjs');
const { chip, waveArm, hop, E, prog, clamp, lerp, r1, r2 } = K;
const { star } = require('./rig.cjs');
const N = '#1E1B4B';

/** Vị trí biểu tượng mặt trong logo, để Chip thu về đúng chỗ. */
function logoLayout(W, H, mode) {
    if (mode === 'port') {
        const w = W * 0.8, h = (w * 140) / 478.7, cy = H * 0.4;
        const sc = w / 478.7;
        return { kind: 'stack', w, h, cy, face: [W / 2 - w / 2 + 70 * sc, cy - h / 2 + 70 * sc, 65.8 * sc], g9: { cy: cy + h / 2 + 120, w: W * 0.52 } };
    }
    const w = mode === 'sq' ? W * 0.88 : W * 0.62, h = (w * 210) / 925.4, cy = H * 0.44;
    const sc = w / 925.4;
    return { kind: 'lockup', w, h, cy, face: [W / 2 - w / 2 + 105 * sc, cy - h / 2 + 105 * sc, 65.8 * sc] };
}

/** Khung intro lúc t (0–6 giây). */
function intro(t, ctx) {
    const { W, H, mode, lang } = ctx;
    const port = mode === 'port';
    const cx = W / 2, cy = H * (port ? 0.42 : 0.46);
    const lay = logoLayout(W, H, mode);
    let out = Wd.space(W, H, t, { n: port ? 200 : 180 });
    // 1 · ngôi sao chạm bay vào
    const p1 = E.inOut(prog(t, 0, 1.2));
    if (t < 1.5) {
        const a = [-W * 0.06, H * 0.3], b = [cx, cy];
        const x = lerp(a[0], b[0], p1), y = lerp(a[1], b[1], p1) + Math.sin(p1 * Math.PI) * -H * 0.2;
        const trail = Array.from({ length: 10 }, (_, i) => { const q = Math.max(0, p1 - i * 0.03); const xx = lerp(a[0], b[0], q), yy = lerp(a[1], b[1], q) + Math.sin(q * Math.PI) * -H * 0.2; return `<circle cx="${r1(xx)}" cy="${r1(yy)}" r="${r1(16 - i * 1.4)}" fill="#FBBF24" opacity="${r2(0.5 - i * 0.045)}"/>`; }).join('');
        const sz = 46 * (t > 1.2 ? 1 - prog(t, 1.2, 1.5) : 1) * (1 + 0.15 * Math.sin(t * 12));
        out += trail + `<g transform="rotate(${r1(t * 220)} ${r1(x)} ${r1(y)})"><path d="${star(x, y, sz)}" fill="#FBBF24" stroke="#fff" stroke-width="3"/></g>`;
    }
    // 2 · vòng sáng
    out += Wd.tapRipple(cx, cy, Math.min(W, H) * 0.55, prog(t, 1.2, 2.4));
    out += Wd.tapRipple(cx, lay.cy, Math.max(W, H) * 0.7, prog(t, 3.7, 5.0), '#2563EB');
    // 3 · ô game quay quanh
    const tilesOn = prog(t, 1.6, 2.1), merge = E.inCubic(prog(t, 2.9, 3.6));
    const cols = ['#22C55E', '#F97316', '#FB7185', '#38BDF8'];
    if (t > 1.6 && t < 3.7) {
        const items = cols.map((c, i) => {
            const a = t * 2.2 + (i / 4) * Math.PI * 2;
            const R = lerp(port ? 360 : 420, 0, merge) * E.outBack(tilesOn);
            const tx = lay.kind === 'stack' ? W / 2 : W / 2 - lay.w / 2 + lay.w * 0.84, ty = lay.kind === 'stack' ? lay.g9.cy : lay.cy;
            const x = lerp(cx, tx, merge) + Math.cos(a) * R, y = lerp(cy - 40, ty, merge) + Math.sin(a) * R * 0.38;
            const s = (0.75 + 0.25 * (Math.sin(a) + 1) / 2) * (1 - merge * 0.7);
            const sq = 90 * s;
            return { z: Math.sin(a), svg: `<g transform="rotate(${r1(a * 30)} ${r1(x)} ${r1(y)})"><rect x="${r1(x - sq / 2)}" y="${r1(y - sq / 2)}" width="${r1(sq)}" height="${r1(sq)}" rx="${r1(sq * 0.24)}" fill="${c}" stroke="${N}" stroke-width="5"/><path d="${star(x, y, sq * 0.22)}" fill="#fff" opacity="0.9"/></g>` };
        });
        // Chip ở giữa, ô game phía sau (z < 0) vẽ trước
        out += items.filter((i) => i.z < 0).map((i) => i.svg).join('');
        // Chip bật lên rồi thu vào biểu tượng mặt
        const pop = E.outBack(prog(t, 1.5, 2.0), 2.4);
        const shrink = E.inOut(prog(t, 2.95, 3.75));
        const j = hop(t, 2.25, 0.5, 50);
        const h = lerp(port ? 520 : 480, lay.face[2] * 2.6, shrink) * pop;
        const fx = lerp(cx, lay.face[0], shrink), fy = lerp(cy + 200, lay.face[1] + lay.face[2] * 1.15, shrink);
        if (pop > 0.01) out += `<g opacity="${r2(1 - prog(t, 3.5, 3.75))}">${chip(fx, fy + j.y * (1 - shrink), h, t, { pose: 'wave', armR: waveArm(t), mood: 'happy', sx: j.sx * lerp(0.7, 1, pop), sy: j.sy * lerp(1.3, 1, pop) })}</g>`;
        out += items.filter((i) => i.z >= 0).map((i) => i.svg).join('');
    }
    // 4 · logo
    if (t > 3.45) {
        const k = E.outBack(prog(t, 3.45, 4.1), 1.6);
        const s = lerp(0.6, 1, k) * (1 + 0.006 * Math.sin(t * 4));
        let logos;
        if (lay.kind === 'stack') {
            logos = Wd.brandLogo('logo-chipfox-toi', W / 2, lay.cy, lay.w).svg +
                `<path d="M${W * 0.3} ${r1(lay.cy + lay.h / 2 + 40)}H${W * 0.7}" stroke="#475569" stroke-width="5" stroke-linecap="round"/>` +
                Wd.brandLogo('../../brand/live/logo-dark', W / 2, lay.g9.cy, lay.g9.w).svg;
        } else logos = Wd.brandLogo('lockup-game9k-toi', W / 2, lay.cy, lay.w).svg;
        out += `<g opacity="${r2(clamp((t - 3.45) * 5))}" transform="translate(${W / 2} ${r1(lay.cy)}) scale(${r2(s * 1000) / 1000}) translate(${-W / 2} ${r1(-lay.cy)})">${logos}</g>`;
        const ta = clamp((t - 4.3) * 3);
        const size = port ? 76 : 62;
        const ty = port ? lay.g9.cy + 260 : lay.cy + lay.h / 2 + 120;
        out += `<text x="${W / 2}" y="${r1(ty + (1 - E.outCubic(ta)) * 30)}" opacity="${r2(ta)}" font-family="Inter" font-weight="800" font-size="${size}" text-anchor="middle" fill="#fff" letter-spacing="1">${lang === 'en' ? 'One tap to play' : 'Một chạm là chơi'}</text>`;
        out += [0, 1, 2, 3, 4, 5, 6].map((i) => Wd.sparkle(W / 2 + Math.cos(i * 0.9 + t * 0.8) * lay.w * 0.62, lay.cy + Math.sin(i * 1.7 + t) * (port ? 520 : 240), 10 + 7 * Math.sin(t * 5 + i), clamp((t - 4) * 2))).join('');
    }
    return out;
}

const film = {
    id: 'intro', title: 'Intro ChipFox · Game9K', bpm: 112,
    scenes: [{
        id: 'i01', dur: 6, in: 'cut',
        lines: [{ t0: 4.3, t1: 5.9, who: 'vo', vi: 'Một chạm là chơi!', en: 'One tap to play!', noBurn: true }],
        sfx: [{ t: 0.1, type: 'sparkle' }, { t: 1.2, type: 'pop' }, { t: 1.55, type: 'boing' }, { t: 2.9, type: 'whoosh' }, { t: 3.5, type: 'ting', p: 0 }, { t: 3.62, type: 'ting', p: 2 }, { t: 3.74, type: 'ting', p: 4 }, { t: 4.3, type: 'chime' }],
        music: { intro: 1 },
        draw: intro,
    }],
};
module.exports = { ...film, intro, logoLayout };
