// Công cụ vẽ dùng chung cho các cảnh phim 08. Mọi thứ là hàm của thời gian t (giây),
// không dùng đồng hồ thật, nên mỗi khung hình dựng lại y hệt.

export const W = 1920, H = 1080;
export const C = {
    blue: '#2563EB', blueDark: '#1D4ED8', night: '#1E1B4B', gold: '#FBBF24', coral: '#FB7185', cream: '#FFF7D6',
    sky: '#0B1026', warm: '#F7F5F2', ink: '#0F172A', green: '#22C55E', orange: '#F97316', pink: '#EC4899', cyan: '#0EA5E9',
    purple: '#A855F7', indigo: '#4F46E5', violet: '#7C3AED',
};

export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, k) => a + (b - a) * k;
/** Tiến độ 0→1 của t trong đoạn [a, b]. */
export const seg = (t, a, b) => clamp((t - a) / (b - a));
export const ease = {
    inOut: (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2),
    out: (k) => 1 - Math.pow(1 - k, 3),
    in: (k) => k * k * k,
    back: (k) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); },
    elastic: (k) => (k === 0 || k === 1 ? k : Math.pow(2, -10 * k) * Math.sin((k * 10 - 0.75) * (2 * Math.PI / 3)) + 1),
};
/** Hiện dần trong [a, a+fi], tắt dần trong [b-fo, b]. */
export const fade = (t, a, b, fi = 0.4, fo = 0.4) => Math.min(seg(t, a, a + fi), 1 - seg(t, b - fo, b));
/** Số ngẫu nhiên cố định theo hạt giống. */
export function rnd(seed) {
    let x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
}

export function el(tag, attrs = {}, parent) {
    const svgTags = ['svg', 'g', 'path', 'circle', 'ellipse', 'rect', 'line', 'polyline', 'polygon', 'text', 'defs', 'linearGradient', 'radialGradient', 'stop', 'filter', 'feGaussianBlur', 'clipPath', 'image', 'tspan', 'mask', 'use'];
    const e = svgTags.includes(tag) ? document.createElementNS('http://www.w3.org/2000/svg', tag) : document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
        if (k === 'style' && typeof v === 'object') Object.assign(e.style, v);
        else if (k === 'html') e.innerHTML = v;
        else if (k === 'text') e.textContent = v;
        else e.setAttribute(k, v);
    }
    if (parent) parent.appendChild(e);
    return e;
}

/** Một lớp SVG phủ kín khung 1920×1080. */
export function svgLayer(parent, extra = '') {
    const s = el('svg', { viewBox: `0 0 ${W} ${H}`, width: W, height: H, style: 'position:absolute;inset:0' }, parent);
    if (extra) s.innerHTML = extra;
    return s;
}

/** Ngôi sao bốn cánh (như mascot.tsx). */
export function star4(x, y, r) {
    const k = r * 0.28;
    return `M${x} ${y - r} Q${x + k} ${y - k} ${x + r} ${y} Q${x + k} ${y + k} ${x} ${y + r} Q${x - k} ${y + k} ${x - r} ${y} Q${x - k} ${y - k} ${x} ${y - r}Z`;
}
/** Ngôi sao năm cánh (ngôi sao giấy). */
export function star5(x, y, r, ri = r * 0.45, rot = -90) {
    let d = '';
    for (let i = 0; i < 10; i++) {
        const a = ((rot + i * 36) * Math.PI) / 180, rr = i % 2 ? ri : r;
        d += (i ? 'L' : 'M') + (x + rr * Math.cos(a)).toFixed(1) + ' ' + (y + rr * Math.sin(a)).toFixed(1);
    }
    return d + 'Z';
}

/** Trời đêm: các sao lấp lánh cố định theo hạt giống. */
export function starField(n, seed, t, { x0 = 0, y0 = 0, w = W, h = H, max = 2.4, bright = 1 } = {}) {
    let s = '';
    for (let i = 0; i < n; i++) {
        const x = x0 + rnd(seed + i * 3.1) * w, y = y0 + rnd(seed + i * 7.7) * h;
        const r = 0.6 + rnd(seed + i * 1.3) * max;
        const tw = 0.55 + 0.45 * Math.sin(t * (1 + rnd(i + seed) * 2.5) + i);
        s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(2)}" fill="#fff" opacity="${(tw * bright * (0.4 + rnd(i * 9 + seed) * 0.6)).toFixed(2)}"/>`;
    }
    return s;
}

/**
 * Chíp (theo src/components/chat/mascot.tsx), vẽ trong ô 64×64 rồi đặt tại (x, y) là tâm thân.
 * o: { s: tỉ lệ (1 = 64px), blink 0..1, mouth 0..1 (miệng mở khi nói), wink: nháy một mắt 0..1,
 *      sparkle 0..1 (mắt lấp lánh), rot (độ), ring: dịch hai chấm trên vòng }
 */
export function chip(x, y, o = {}) {
    const s = o.s ?? 3, blink = o.blink ?? 0, mouth = o.mouth ?? 0, wink = o.wink ?? 0, sp = o.sparkle ?? 0, rot = o.rot ?? 0, glow = o.glow ?? 0;
    const eyeY = (k) => Math.max(0.08, 1 - k);
    const eye = (cx, k) => `<g transform="translate(${cx} 35.5) scale(1 ${eyeY(k).toFixed(3)}) translate(${-cx} -35.5)">
        <ellipse cx="${cx}" cy="35.5" rx="3.8" ry="4.8" fill="${C.cream}"/>
        <path d="${star4(cx + 1.2, 33.6, 1.9 * (1 + sp * 0.5))}" fill="${C.gold}"/></g>`;
    const mouthSvg = mouth > 0.05
        ? `<ellipse cx="32" cy="43" rx="${(2.6 + mouth * 0.8).toFixed(2)}" ry="${(0.6 + mouth * 2.1).toFixed(2)}" fill="${C.coral}" stroke="${C.cream}" stroke-width="0.6"/>`
        : `<path d="M28.5 41.5 Q32 45 35.5 41.5" stroke="${C.cream}" stroke-width="1.9" fill="none" stroke-linecap="round"/>`;
    const tw = 1 + 0.18 * Math.sin((o.t ?? 0) * 5);
    return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s}) translate(-32 -36)">
      ${glow ? `<circle cx="32" cy="38" r="${30 + glow * 6}" fill="${C.gold}" opacity="${0.12 * glow}"/>` : ''}
      <g transform="rotate(-10 32 47)"><path d="M4 47 A28 7 0 0 1 60 47" stroke="${C.gold}" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.9"/></g>
      <path d="M32 18 Q31 12 34 9" stroke="${C.blueDark}" stroke-width="2.6" fill="none" stroke-linecap="round"/>
      <g transform="translate(34.5 7) scale(${tw.toFixed(3)}) translate(-34.5 -7)"><path d="${star4(34.5, 7, 5.5)}" fill="${C.gold}" stroke="${C.night}" stroke-width="0.8" stroke-linejoin="round"/></g>
      <circle cx="32" cy="38" r="21" fill="${C.blue}"/>
      <path d="M12.6 46 A21 21 0 0 0 51.4 46 A26 16 0 0 1 12.6 46Z" fill="${C.blueDark}"/>
      <ellipse cx="22" cy="24" rx="5.5" ry="3" transform="rotate(-32 22 24)" fill="#fff" opacity="0.28"/>
      <rect x="15" y="25" width="34" height="23" rx="11.5" fill="${C.night}"/>
      ${eye(25, Math.max(blink, wink))}${eye(39, blink)}
      <ellipse cx="19.5" cy="42" rx="2.6" ry="1.5" fill="${C.coral}" opacity="0.9"/>
      <ellipse cx="44.5" cy="42" rx="2.6" ry="1.5" fill="${C.coral}" opacity="0.9"/>
      ${mouthSvg}
      <g transform="rotate(-10 32 47)">
        <path d="M60 47 A28 7 0 0 1 4 47" stroke="${C.gold}" stroke-width="3" fill="none" stroke-linecap="round"/>
        <circle cx="46" cy="53.1" r="2.6" fill="${C.coral}" stroke="${C.night}" stroke-width="0.8"/>
        <circle cx="18" cy="53.1" r="2.6" fill="${C.cream}" stroke="${C.night}" stroke-width="0.8"/>
      </g></g>`;
}

/** Chớp mắt tự nhiên: 0..1, mỗi ~3,3 giây một lần, kéo 0,16 giây. */
export function blinkAt(t, offset = 0) {
    const p = (t + offset) % 3.3;
    return p < 0.16 ? Math.sin((p / 0.16) * Math.PI) : 0;
}
/** Bay lơ lửng: độ lệch dọc. */
export const bob = (t, amp = 10, f = 1.4) => Math.sin(t * f * Math.PI) * amp;

/** Miệng nói theo phụ đề: subs [{a,b,who}] tính theo giờ cảnh; trả 0..1. */
export function talk(t, subs, who = 'chip') {
    for (const s of subs) {
        if (s.who === who && t >= s.a && t <= s.b - 0.1) {
            const k = t - s.a;
            const v = Math.abs(Math.sin(k * 11)) * (0.55 + 0.45 * Math.abs(Math.sin(k * 3.1)));
            return (k % 1.9) > 1.7 ? 0 : v; // ngắt nhịp ngắn giữa các cụm từ
        }
    }
    return 0;
}

/* ---------------- Người minh hoạ phẳng ---------------- */

const SKIN = ['#F2C9A0', '#E8B48A', '#D9A074', '#F6D3B3'];
export const PAL = { skin: SKIN };

/**
 * Một người, gốc toạ độ ở giữa hai bàn chân (hoặc giữa mông khi ngồi).
 * p: { x, y, s, kind: adult|kid|elder|teen, skin, hair, hairStyle: short|bob|bun|pony|curly|spiky|grey,
 *      shirt, pants, shoes, sit, face: 1|-1 (quay về phải/trái, chỉ đổi phía tay chân),
 *      armF:[vai, khuỷu] armB:[vai, khuỷu] (độ, 0 = thõng, dương = giơ về phía trước),
 *      tilt (độ), eyes: open|closed|happy|wide|half, mouth: smile|open|laugh|yawn|o|flat, look:[dx,dy],
 *      glasses, blink 0..1, holdF: svg đặt ở bàn tay trước, holdB, bodyRot (độ, nghiêng cả người) }
 */
export function person(p) {
    const k = { adult: 1, elder: 0.95, teen: 0.9, kid: 0.92 }[p.kind || 'adult'];
    const kid = p.kind === 'kid';
    const s = p.s ?? 1, f = p.face ?? 1;
    const skin = p.skin || SKIN[0], hair = p.hair || '#2B1D16', shirt = p.shirt || C.blue, pants = p.pants || '#334155', shoes = p.shoes || '#1F2937';
    const legL = (kid ? 70 : 118) * k / k, torsoH = kid ? 74 : 108, torsoW = kid ? 64 : 84, headR = kid ? 40 : 37;
    const hip = p.sit ? 0 : -legL;
    const neck = hip - torsoH;
    const headY = neck - headR + 4;
    const arm = kid ? 46 : 60, fore = kid ? 40 : 54, aw = kid ? 18 : 21;
    let g = '';
    const limb = (x1, y1, a1, a2, len1, len2, col1, col2, w, end) => {
        const r1 = (a1 * Math.PI) / 180, r2 = ((a1 + a2) * Math.PI) / 180;
        const x2 = x1 + Math.sin(r1) * len1 * f, y2 = y1 + Math.cos(r1) * len1;
        const x3 = x2 + Math.sin(r2) * len2 * f, y3 = y2 + Math.cos(r2) * len2;
        let out = `<path d="M${x1} ${y1} L${x2.toFixed(1)} ${y2.toFixed(1)}" stroke="${col1}" stroke-width="${w}" stroke-linecap="round"/>`;
        out += `<path d="M${x2.toFixed(1)} ${y2.toFixed(1)} L${x3.toFixed(1)} ${y3.toFixed(1)}" stroke="${col2}" stroke-width="${w - 3}" stroke-linecap="round"/>`;
        if (end) out += end(x3, y3, r2);
        return out;
    };
    const hands = {};
    const hand = (hold, key) => (x, y) => (hands[key] = [x, y], '') + `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${aw * 0.55}" fill="${skin}"/>` + (hold ? `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})">${hold}</g>` : '');
    const sh = neck + 12;
    const shx = torsoW / 2 - 6;
    // tay sau
    const [ab1, ab2] = p.armB || [8, 10];
    g += limb(-shx * f, sh, ab1, ab2, arm, fore, shirt, skin, aw, hand(p.holdB, 'B'));
    // chân
    if (p.sit) {
        const thigh = kid ? 56 : 84, shin = kid ? 52 : 92;
        for (const dx of [-14, 14]) {
            g += `<path d="M${dx * 0.8} ${-6} L${(thigh * f + dx * 0.3).toFixed(1)} -6 L${(thigh * f + dx * 0.3).toFixed(1)} ${shin - 6}" stroke="${pants}" stroke-width="${kid ? 24 : 28}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
            g += `<ellipse cx="${(thigh * f + dx * 0.3 + 10 * f).toFixed(1)}" cy="${shin + 6}" rx="${kid ? 16 : 19}" ry="9" fill="${shoes}"/>`;
        }
    } else {
        const lw = kid ? 24 : 28;
        const sp = p.legSpread ?? 0;
        g += `<path d="M-13 ${hip + 10} L${-16 - sp} -8" stroke="${pants}" stroke-width="${lw}" stroke-linecap="round"/>`;
        g += `<path d="M13 ${hip + 10} L${16 + sp} -8" stroke="${pants}" stroke-width="${lw}" stroke-linecap="round"/>`;
        g += `<ellipse cx="${-18 - sp + 6 * f}" cy="-3" rx="${kid ? 17 : 20}" ry="9" fill="${shoes}"/><ellipse cx="${18 + sp + 6 * f}" cy="-3" rx="${kid ? 17 : 20}" ry="9" fill="${shoes}"/>`;
    }
    // tóc dài phía sau lưng (vẽ trước thân)
    const tilt = p.tilt ?? 0;
    const hs = p.hairStyle || 'short';
    if (hs === 'bob' || hs === 'long') {
        const L = hs === 'long' ? 50 : 18;
        g += `<g transform="rotate(${tilt} 0 ${neck})"><path d="M${-headR - 6} ${headY - 4} Q${-headR - 10} ${headY + headR + L} ${-headR + 8} ${headY + headR + L - 4} L${headR - 8} ${headY + headR + L - 4} Q${headR + 10} ${headY + headR + L} ${headR + 6} ${headY - 4}Z" fill="${hair}"/></g>`;
    }
    // thân
    const tb = hip + (p.sit ? 4 : 12), tw2 = torsoW / 2;
    g += `<path d="M${-tw2 + 8} ${neck + 2} Q${-tw2} ${neck + 4} ${-tw2 - 2} ${neck + 26} L${-tw2 + 2} ${tb - 10} Q${-tw2 + 2} ${tb} ${-tw2 + 14} ${tb} L${tw2 - 14} ${tb} Q${tw2 - 2} ${tb} ${tw2 - 2} ${tb - 10} L${tw2 + 2} ${neck + 26} Q${tw2} ${neck + 4} ${tw2 - 8} ${neck + 2} Z" fill="${shirt}"/>`;
    if (p.collar !== false) g += `<path d="M-12 ${neck + 2} Q0 ${neck + 14} 12 ${neck + 2}" fill="${p.collar || 'rgba(255,255,255,0.35)'}"/>`;
    if (p.scarf) g += `<path d="M${-tw2 + 10} ${neck + 4} Q0 ${neck + 20} ${tw2 - 10} ${neck + 4} L${tw2 - 14} ${neck + 14} Q0 ${neck + 30} ${-tw2 + 14} ${neck + 14}Z" fill="${p.scarf}"/><rect x="${6 * f}" y="${neck + 14}" width="12" height="34" rx="5" fill="${p.scarf}"/>`;
    // đầu
    g += `<g transform="rotate(${tilt} 0 ${neck})">`;
    g += `<rect x="-9" y="${neck - 10}" width="18" height="16" fill="${skin}"/>`;
    if (hs === 'pony') g += `<path d="M${-headR * f * 0.9} ${headY - 10} Q${-headR * f * 1.7} ${headY + 10} ${-headR * f * 1.2} ${headY + 46} Q${-headR * f * 0.9} ${headY + 20} ${-headR * f * 0.6} ${headY}Z" fill="${hair}"/>`;
    if (hs === 'bun' || hs === 'grey') g += `<circle cx="0" cy="${headY - headR - 6}" r="${headR * 0.42}" fill="${hair}"/>`;
    g += `<ellipse cx="${-headR + 1}" cy="${headY + 4}" rx="7" ry="9" fill="${skin}"/><ellipse cx="${headR - 1}" cy="${headY + 4}" rx="7" ry="9" fill="${skin}"/>`;
    g += `<circle cx="0" cy="${headY}" r="${headR}" fill="${skin}"/>`;
    // tóc trước
    const hr = headR;
    if (hs === 'short') g += `<path d="M${-hr - 2} ${headY + 2} Q${-hr - 4} ${headY - hr - 8} 0 ${headY - hr - 6} Q${hr + 4} ${headY - hr - 8} ${hr + 2} ${headY + 2} Q${hr - 4} ${headY - hr * 0.5} ${hr * 0.2} ${headY - hr * 0.62} Q${-hr * 0.5} ${headY - hr * 0.45} ${-hr - 2} ${headY + 2}Z" fill="${hair}"/>`;
    else if (hs === 'spiky') g += `<path d="M${-hr - 2} ${headY + 2} L${-hr} ${headY - hr * 0.8} L${-hr * 0.55} ${headY - hr * 1.25} L${-hr * 0.15} ${headY - hr * 0.98} L${hr * 0.25} ${headY - hr * 1.3} L${hr * 0.55} ${headY - hr * 0.98} L${hr + 4} ${headY - hr * 0.9} L${hr + 2} ${headY + 2} Q${hr * 0.4} ${headY - hr * 0.62} ${-hr - 2} ${headY + 2}Z" fill="${hair}"/>`;
    else if (hs === 'curly') { for (let i = 0; i < 9; i++) { const a = Math.PI * (1.05 + i * 0.112); g += `<circle cx="${(Math.cos(a) * hr * 0.95).toFixed(1)}" cy="${(headY + Math.sin(a) * hr * 0.95).toFixed(1)}" r="${hr * 0.34}" fill="${hair}"/>`; } }
    else g += `<path d="M${-hr - 3} ${headY + 8} Q${-hr - 6} ${headY - hr - 10} 0 ${headY - hr - 6} Q${hr + 6} ${headY - hr - 10} ${hr + 3} ${headY + 8} Q${hr * 0.6} ${headY - hr * 0.6} ${-hr * 0.1} ${headY - hr * 0.55} Q${-hr * 0.7} ${headY - hr * 0.4} ${-hr - 3} ${headY + 8}Z" fill="${hair}"/>`;
    // mặt
    const [lx, ly] = p.look || [0, 0];
    const ex = hr * 0.36, ey = headY + 2 + ly;
    const eyes = p.eyes || 'open';
    const bl = p.blink ?? 0;
    const eyeOpen = (cx) => `<ellipse cx="${cx + lx}" cy="${ey}" rx="${kid ? 4.6 : 4}" ry="${((kid ? 5.6 : 5) * Math.max(0.1, (eyes === 'half' ? 0.45 : eyes === 'wide' ? 1.25 : 1) * (1 - bl))).toFixed(2)}" fill="#2A1E1A"/>` +
        (eyes === 'wide' || kid ? `<circle cx="${cx + lx + 1.5}" cy="${ey - 2}" r="1.5" fill="#fff"/>` : '');
    const eyeArc = (cx) => `<path d="M${cx - 5} ${ey + 1} Q${cx} ${ey - 6} ${cx + 5} ${ey + 1}" stroke="#2A1E1A" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    const eyeShut = (cx) => `<path d="M${cx - 5} ${ey} Q${cx} ${ey + 4} ${cx + 5} ${ey}" stroke="#2A1E1A" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    for (const cx of [-ex, ex]) g += eyes === 'happy' ? eyeArc(cx) : eyes === 'closed' ? eyeShut(cx) : eyeOpen(cx);
    if (p.glasses) g += `<g fill="none" stroke="#6B4F3A" stroke-width="2.2"><circle cx="${-ex}" cy="${ey}" r="10"/><circle cx="${ex}" cy="${ey}" r="10"/><path d="M${-ex + 10} ${ey} L${ex - 10} ${ey}"/></g>`;
    g += `<ellipse cx="${-hr * 0.6}" cy="${headY + 14}" rx="6.5" ry="4" fill="#F08A7E" opacity="0.45"/><ellipse cx="${hr * 0.6}" cy="${headY + 14}" rx="6.5" ry="4" fill="#F08A7E" opacity="0.45"/>`;
    const my = headY + hr * 0.45;
    const m = p.mouth || 'smile';
    if (m === 'smile') g += `<path d="M-8 ${my - 2} Q0 ${my + 6} 8 ${my - 2}" stroke="#7A3B2E" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    else if (m === 'flat') g += `<path d="M-6 ${my} L6 ${my}" stroke="#7A3B2E" stroke-width="3" stroke-linecap="round"/>`;
    else if (m === 'o') g += `<ellipse cx="0" cy="${my + 1}" rx="4.5" ry="5.5" fill="#7A3B2E"/>`;
    else if (m === 'yawn') g += `<ellipse cx="0" cy="${my + 2}" rx="7.5" ry="${(p.yawn ?? 1) * 9 + 1}" fill="#7A3B2E"/>`;
    else g += `<path d="M-11 ${my - 3} Q0 ${my - 1} 11 ${my - 3} Q9 ${my + 11} 0 ${my + 11} Q-9 ${my + 11} -11 ${my - 3}Z" fill="#7A3B2E"/><path d="M-6 ${my + 7} Q0 ${my + 3} 6 ${my + 7} Q0 ${my + 11} -6 ${my + 7}Z" fill="#F08A7E"/>`;
    g += `</g>`;
    // tay trước
    const [af1, af2] = p.armF || [8, 10];
    g += limb(shx * f, sh, af1, af2, arm, fore, shirt, skin, aw, hand(p.holdF, 'F'));
    const x = p.x ?? 0, y = p.y ?? 0;
    // Vị trí tuyệt đối của hai bàn tay (bỏ qua bodyRot), để cảnh đặt vòng sáng khi chạm.
    person.hands = Object.fromEntries(Object.entries(hands).map(([kk, [hx, hy]]) => [kk, [x + hx * s * k, y + hy * s * k]]));
    return `<g transform="translate(${x} ${y}) rotate(${p.bodyRot ?? 0}) scale(${s * k})">${g}</g>`;
}

/** Bóng mềm dưới chân. */
export const shadow = (x, y, rx, ry = rx * 0.18, op = 0.18) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#000" opacity="${op}"/>`;

/** Điện thoại nhỏ cầm tay (vẽ phẳng). */
export function miniPhone(w = 34, h = 60, screen = C.blue, rot = 0, glow = 0) {
    return `<g transform="rotate(${rot})">${glow ? `<rect x="${-w / 2 - 10}" y="${-h / 2 - 10}" width="${w + 20}" height="${h + 20}" rx="14" fill="${C.cyan}" opacity="${0.25 * glow}"/>` : ''}<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="7" fill="#111827"/><rect x="${-w / 2 + 3}" y="${-h / 2 + 4}" width="${w - 6}" height="${h - 8}" rx="4" fill="${screen}"/></g>`;
}

/* ---------------- Khung điện thoại lớn chứa cảnh quay màn hình ---------------- */

/**
 * Tạo khung điện thoại (DOM) ở giữa (cx, cy), cao h px. Trả { root, screen } để đặt nội dung
 * (img/canvas) vào screen. Màn hình 390×844 điểm.
 */
export function bigPhone(parent, cx, cy, h) {
    const sw = h * (390 / 844);
    const bez = h * 0.035;
    const root = el('div', { style: `position:absolute;left:${cx - sw / 2 - bez}px;top:${cy - h / 2 - bez}px;width:${sw + bez * 2}px;height:${h + bez * 2}px;border-radius:${bez * 3.4}px;background:linear-gradient(145deg,#2b3040,#0d1018);box-shadow:0 40px 90px rgba(15,23,42,.35),0 0 0 3px #3a4152 inset;` }, parent);
    const screen = el('div', { style: `position:absolute;left:${bez}px;top:${bez}px;width:${sw}px;height:${h}px;border-radius:${bez * 2.4}px;overflow:hidden;background:#000` }, root);
    el('div', { style: `position:absolute;left:50%;top:${bez + h * 0.012}px;width:${sw * 0.28}px;height:${h * 0.032}px;transform:translateX(-50%);border-radius:99px;background:#05060a;z-index:5` }, root);
    return { root, screen, sw, sh: h };
}

/** Bàn tay chỉ (ngón trỏ) phẳng, đầu ngón ở (0,0). */
export function fingerSvg(skin = '#F2C9A0', press = 0) {
    const sc = 1 - press * 0.08;
    return `<g transform="scale(${sc})"><path d="M-14 6 Q-16 -2 -8 -4 L-8 -2 Q-8 -18 0 -18 Q8 -18 8 -2 L8 40 Q24 30 34 40 Q40 46 40 60 L40 110 Q40 140 10 140 L-28 140 Q-52 140 -52 112 L-52 70 Q-52 56 -40 56 Q-30 56 -28 66 L-28 40 Q-28 30 -20 30 Q-14 30 -14 38Z" fill="${skin}" stroke="#C98F66" stroke-width="3" stroke-linejoin="round" transform="translate(0 18) scale(1)"/>
    <ellipse cx="0" cy="4" rx="6" ry="4" fill="#fff" opacity="0.35"/></g>`;
}

/** Vòng sáng toả ra khi chạm, k 0..1. */
export function ripple(x, y, k, col = '#fff', r = 70) {
    if (k <= 0 || k >= 1) return '';
    return `<circle cx="${x}" cy="${y}" r="${(12 + r * ease.out(k)).toFixed(1)}" fill="none" stroke="${col}" stroke-width="${(8 * (1 - k)).toFixed(1)}" opacity="${(1 - k).toFixed(2)}"/>
    <circle cx="${x}" cy="${y}" r="${(8 + r * 0.55 * ease.out(k)).toFixed(1)}" fill="${col}" opacity="${(0.35 * (1 - k)).toFixed(2)}"/>`;
}

/** Bản đồ Việt Nam giản lược (kinh độ, vĩ độ), kèm Hoàng Sa, Trường Sa. */
export const VN = [
    [105.35, 23.35], [106.0, 22.95], [106.7, 22.85], [106.7, 22.35], [107.35, 21.95], [108.05, 21.55], [107.4, 21.25], [106.75, 20.85], [106.5, 20.35],
    [106.0, 19.95], [105.85, 19.4], [105.75, 18.75], [106.25, 18.1], [106.6, 17.5], [107.15, 16.9], [107.65, 16.45], [108.2, 16.05], [108.55, 15.5],
    [108.85, 15.1], [109.05, 14.45], [109.25, 13.8], [109.3, 13.1], [109.2, 12.25], [109.15, 11.85], [108.95, 11.5], [108.55, 11.15], [108.1, 10.9],
    [107.55, 10.6], [107.1, 10.35], [106.75, 10.2], [106.6, 9.85], [106.3, 9.55], [105.9, 9.25], [105.4, 8.75], [104.75, 8.6], [104.85, 9.4],
    [105.05, 10.0], [104.5, 10.4], [104.95, 10.75], [105.15, 10.95], [105.85, 11.0], [106.15, 11.4], [106.45, 11.95], [107.15, 12.25], [107.55, 12.4],
    [107.5, 13.15], [107.45, 14.0], [107.55, 14.7], [107.45, 15.35], [107.25, 15.95], [106.75, 16.45], [106.45, 16.85], [106.15, 17.3], [105.65, 17.9],
    [105.2, 18.4], [104.6, 18.95], [104.1, 19.5], [104.6, 19.75], [104.45, 20.45], [103.75, 20.75], [103.2, 20.85], [102.75, 21.45], [102.4, 21.75],
    [102.15, 22.4], [102.55, 22.7], [103.3, 22.8], [103.95, 22.5], [104.4, 22.8], [104.85, 23.15],
];
export const ISLANDS = { hoangSa: [111.9, 16.5], truongSa: [114.0, 9.8] };
/** Chiếu kinh-vĩ độ vào khung: trả hàm (lon, lat) → [x, y]. */
export function vnProj(cx, cy, scale) {
    return (lon, lat) => [cx + (lon - 106.5) * scale, cy - (lat - 16) * scale * 1.04];
}
/** Kiểm tra điểm nằm trong đa giác. */
export function inPoly(x, y, poly) {
    let c = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
        const [xi, yi] = poly[i], [xj, yj] = poly[j];
        if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
    }
    return c;
}
/** Các thành phố để thắp sao (kinh độ, vĩ độ). */
export const CITIES = [
    [105.85, 21.03], [106.68, 20.86], [105.78, 19.8], [105.69, 18.68], [106.6, 17.47], [107.59, 16.46], [108.22, 16.05], [108.8, 15.12],
    [109.22, 13.78], [108.0, 12.67], [109.19, 12.24], [108.44, 11.94], [106.7, 10.78], [105.78, 10.03], [105.15, 9.18], [107.08, 10.35],
    [104.0, 21.4], [106.25, 22.66], [105.0, 22.0], [107.5, 21.0], [105.9, 20.4], [106.9, 11.6], [105.4, 10.4], [107.95, 14.35], [104.7, 10.4],
];

/** Tiêu đề lớn trên màn hình (chữ gõ bằng code). */
export function titleBox(parent, html, style = '') {
    return el('div', { html, style: `position:absolute;left:0;right:0;text-align:center;font-family:Inter;font-weight:800;color:#fff;letter-spacing:-0.01em;${style}` }, parent);
}
