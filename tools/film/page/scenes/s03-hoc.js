// Cảnh 3: bạn nhỏ ngáp bên chồng sách dày dưới đèn bàn; trang sách bay lên, hoá thành ô game
// sáng màu xoay quanh. Bạn nhỏ mở to mắt, mỉm cười. Chip nói câu đầu, giọng dẫn câu sau.
import { C, el, svgLayer, seg, ease, star4, chip, person, blinkAt, bob, lerp, clamp, rnd, talk } from '../lib.js';

const TILES = [
    { c: C.green, ic: 'leaf' }, { c: C.orange, ic: '2048' }, { c: C.pink, ic: 'heart' }, { c: C.cyan, ic: 'planet' },
    { c: C.purple, ic: '7×8' }, { c: C.gold, ic: 'star' }, { c: C.blue, ic: 'cloud' }, { c: '#14B8A6', ic: 'abc' },
    { c: C.coral, ic: 'puzzle' }, { c: '#8B5CF6', ic: 'globe' },
];
function icon(ic) {
    const w = '#fff';
    switch (ic) {
        case 'leaf': return `<path d="M-18 16 Q-20 -18 18 -18 Q18 16 -18 16Z M-18 16 L6 -6" fill="${w}" stroke="${w}" stroke-width="3"/>`;
        case 'heart': return `<path d="M0 16 C-26 -2 -12 -24 0 -9 C12 -24 26 -2 0 16Z" fill="${w}"/>`;
        case 'planet': return `<circle r="13" fill="${w}"/><ellipse rx="24" ry="7" fill="none" stroke="${w}" stroke-width="3.5" transform="rotate(-18)"/>`;
        case 'star': return `<path d="${star4(0, 0, 20)}" fill="${w}"/>`;
        case 'cloud': return `<path d="M-18 10 Q-26 10 -24 0 Q-22 -10 -12 -8 Q-8 -20 4 -18 Q16 -16 16 -6 Q26 -6 24 4 Q22 10 14 10Z" fill="${w}"/>`;
        case 'puzzle': return `<path d="M-16 -16 H-4 Q-4 -24 2 -24 Q8 -24 8 -16 H16 V-4 Q24 -4 24 2 Q24 8 16 8 V16 H-16Z" fill="${w}"/>`;
        case 'globe': return `<circle r="17" fill="none" stroke="${w}" stroke-width="3.5"/><ellipse rx="7" ry="17" fill="none" stroke="${w}" stroke-width="3"/><path d="M-17 0 H17" stroke="${w}" stroke-width="3"/>`;
        default: return `<text y="9" text-anchor="middle" font-family="Inter" font-weight="800" font-size="${ic.length > 3 ? 19 : 24}" fill="${w}">${ic}</text>`;
    }
}

export default {
    build(layer, ctx) {
        layer.style.background = '#22264A';
        const svg = svgLayer(layer, `<defs>
          <radialGradient id="s3lamp" cx="0.5" cy="0.4" r="0.6"><stop offset="0" stop-color="#FFE7A8" stop-opacity="0.95"/><stop offset="0.5" stop-color="#F6C56B" stop-opacity="0.35"/><stop offset="1" stop-color="#F6C56B" stop-opacity="0"/></radialGradient>
          <linearGradient id="s3wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2A2F5C"/><stop offset="1" stop-color="#3B3368"/></linearGradient>
        </defs>`);
        return { svg, g: el('g', {}, svg), subs: this.subs(ctx.D, ctx.ver) };
    },
    render(st, t, D, ctx) {
        const u = t / D;
        const short = D < 7;
        const yawnEnd = (short ? 0.22 : 0.3) * D;
        const fly = seg(t, yawnEnd, yawnEnd + 0.28 * D); // trang sách bay lên
        const morph = seg(t, yawnEnd + 0.18 * D, yawnEnd + 0.36 * D); // hoá ô game
        const wow = t > yawnEnd + 0.2 * D;
        let g = `<rect width="1920" height="1080" fill="url(#s3wall)"/>`;
        // Cửa sổ nhỏ trời đêm, kệ sách mờ phía sau.
        g += `<rect x="260" y="150" width="300" height="230" rx="18" fill="${C.sky}" stroke="#4B4580" stroke-width="12"/>`;
        for (let i = 0; i < 14; i++) g += `<circle cx="${280 + rnd(i) * 260}" cy="${170 + rnd(i + 30) * 190}" r="${1 + rnd(i + 9) * 1.6}" fill="#fff" opacity="${0.4 + 0.5 * Math.abs(Math.sin(t * 2 + i))}"/>`;
        g += `<rect x="1380" y="200" width="320" height="16" rx="6" fill="#4B4580"/>`;
        for (let i = 0; i < 9; i++) g += `<rect x="${1395 + i * 33}" y="${120 + (i % 3) * 8}" width="26" height="${80 - (i % 3) * 8}" rx="4" fill="${[C.pink, C.cyan, C.gold, C.green, C.violet][i % 5]}" opacity="0.55"/>`;
        // Ánh đèn bàn.
        g += `<circle cx="1180" cy="560" r="760" fill="url(#s3lamp)" opacity="${0.55 + 0.1 * Math.sin(t * 0.7)}"/>`;
        // Bạn nhỏ ngồi sau bàn.
        const yawn = Math.sin(clamp(t / yawnEnd) * Math.PI);
        const stretch = t < yawnEnd ? yawn : 0;
        const look = wow ? [Math.sin(t * 1.5) * 3, -3] : [0, 2];
        g += person({ x: 960, y: 850, s: 2.1, kind: 'kid', sit: true, skin: '#F2C9A0', hair: '#2B1D16', hairStyle: 'bob', shirt: '#F59E0B', pants: '#1E3A8A',
            armF: wow ? [lerp(40, 120, ease.out(seg(t, yawnEnd + 0.2 * D, yawnEnd + 0.3 * D))), wow ? 40 : 60] : [lerp(60, 170, stretch), lerp(70, 10, stretch)],
            armB: wow ? [lerp(40, 130, ease.out(seg(t, yawnEnd + 0.22 * D, yawnEnd + 0.32 * D))), 30] : [lerp(60, 170, stretch), lerp(70, 10, stretch)],
            tilt: t < yawnEnd ? -6 * yawn : Math.sin(t * 1.4) * 4,
            eyes: t < yawnEnd ? (yawn > 0.3 ? 'closed' : 'half') : wow ? 'wide' : 'open', mouth: t < yawnEnd ? (yawn > 0.15 ? 'yawn' : 'flat') : wow ? 'laugh' : 'o', yawn,
            look, blink: wow ? blinkAt(t, 0.5) : 0 });
        // Bàn.
        g += `<rect x="330" y="840" width="1260" height="40" rx="14" fill="#B7794C"/><rect x="330" y="870" width="1260" height="220" fill="#8F5A36"/>`;
        // Chồng sách dày.
        const books = [['#2563EB', 82], ['#DC8B3A', 70], ['#16A34A', 78], ['#7C3AED', 66], ['#0EA5E9', 74], ['#B45309', 62], ['#4F46E5', 70]];
        let by = 840;
        books.forEach(([c, h], i) => {
            by -= h * 0.55;
            const bx = 560 + Math.sin(i * 1.7) * 14;
            g += `<rect x="${bx - 150}" y="${by}" width="300" height="${h * 0.55}" rx="6" fill="${c}"/><rect x="${bx - 140}" y="${by + 6}" width="280" height="${h * 0.55 - 12}" rx="3" fill="#FFF8E7" opacity="0.9"/><rect x="${bx - 150}" y="${by}" width="26" height="${h * 0.55}" rx="5" fill="${c}"/>`;
        });
        // Đèn bàn.
        g += `<rect x="1300" y="820" width="120" height="22" rx="10" fill="#334155"/><path d="M1360 825 L1330 640 L1390 550" stroke="#334155" stroke-width="14" fill="none" stroke-linecap="round"/>
              <path d="M1340 500 L1460 550 L1420 620 L1290 560Z" fill="${C.gold}"/><ellipse cx="1355" cy="590" rx="40" ry="14" fill="#FFF7D6" transform="rotate(25 1355 590)"/>`;
        // Trang sách bay lên, hoá ô game, rồi xoay quanh bạn nhỏ.
        const topY = by;
        TILES.forEach((tl, i) => {
            const d = i * 0.035;
            const kf = clamp((fly - d) / (1 - 0.35));
            if (kf <= 0) return;
            const km = ease.inOut(clamp((morph - d) / 0.75));
            // vị trí trên vòng quỹ đạo
            const ang = (i / TILES.length) * Math.PI * 2 + (t - yawnEnd) * 0.55;
            const ox = 960 + Math.cos(ang) * 600, oy = 500 + Math.sin(ang) * 250;
            const depth = Math.sin(ang); // >0 phía trước
            // vị trí bay (đường cong từ chồng sách)
            const fx = lerp(560, ox, ease.out(kf)), fy = lerp(topY, oy, ease.out(kf)) - Math.sin(kf * Math.PI) * 200;
            const x = lerp(fx, ox, km), y = lerp(fy, oy, km);
            const flip = Math.cos((kf * 3 + i) * Math.PI) * (1 - km);
            const sc = lerp(1, 0.8 + 0.25 * (depth + 1) / 2, km);
            const size = lerp(110, 120, km);
            const rot = lerp((rnd(i) - 0.5) * 80, Math.sin(t * 2 + i) * 8, km);
            g += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${(sc * (km > 0.5 ? 1 : Math.abs(flip) * 0.8 + 0.2)).toFixed(3)} ${sc.toFixed(3)})">
               <rect x="${-size / 2}" y="${-size * 0.62}" width="${size}" height="${size * 1.24 - km * size * 0.24}" rx="${lerp(4, 30, km)}" fill="${km > 0.5 ? tl.c : '#FFF8E7'}" stroke="${km > 0.5 ? 'rgba(255,255,255,.55)' : '#E2D7BF'}" stroke-width="4"/>
               ${km < 0.5 ? [0, 1, 2, 3, 4].map((l) => `<rect x="${-size / 2 + 14}" y="${-size * 0.45 + l * 18}" width="${size - 28 - (l % 2) * 20}" height="5" rx="2" fill="#B9AE98"/>`).join('') : `<g transform="translate(0 ${-size * 0.12}) scale(1.2)">${icon(tl.ic)}</g>`}
               ${km > 0.5 ? `<circle r="${size * 0.75}" fill="${tl.c}" opacity="${(0.18 * km).toFixed(2)}"/>` : ''}</g>`;
        });
        // Chip.
        const cIn = ease.out(seg(t, 0.02 * D, 0.2 * D));
        g += chip(lerp(1980, 1560, cIn), 330 + bob(t, 12), { s: 2.4, blink: blinkAt(t, 0.7), mouth: talk(t, st.subs), t, rot: Math.sin(t * 1.2) * 6, sparkle: wow ? 1 : 0 });
        st.g.innerHTML = g;
    },
    subs(D, ver) {
        if (D < 7) return [{ a: 0.35 * D, b: 0.97 * D, who: 'dan', text: 'Mà học vui nhất là khi được chơi.' }];
        return [
            { a: 0.05 * D, b: 0.5 * D, who: 'chip', text: 'Thế giới đẹp và rộng lắm. Muốn hiểu nó, mình học.' },
            { a: 0.55 * D, b: 0.96 * D, who: 'dan', text: 'Mà học vui nhất là khi được chơi.' },
        ];
    },
    sfx(D) {
        const y = (D < 7 ? 0.22 : 0.3) * D;
        return [{ t: y, type: 'whoosh' }, { t: y + 0.3 * D, type: 'sparkle' }];
    },
};
