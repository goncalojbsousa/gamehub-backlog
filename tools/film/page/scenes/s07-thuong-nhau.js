// Cảnh 7: cháu dạy bà chạm màn hình, cả nhà cười; hai bạn chụm đầu qua một màn khó rồi đập tay;
// trên bản đồ Việt Nam ban đêm, một ngôi sao mời hai, hai mời bốn, sáng dần khắp nơi.
import { C, el, svgLayer, seg, ease, lerp, clamp, chip, person, shadow, blinkAt, bob, talk, ripple, miniPhone, star4, rnd, starField, vnProj } from '../lib.js';
import { mapSvg, invites } from '../map.js';

const PARTS = [0, 0.42, 0.66, 1];

function sparkles(x, y, k, n = 10, col = C.gold, R = 120) {
    if (k <= 0 || k >= 1) return '';
    let g = '';
    for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + rnd(i) * 0.4, r = 20 + R * ease.out(k) * (0.7 + rnd(i + 5) * 0.5);
        g += `<path d="${star4(x + Math.cos(a) * r, y + Math.sin(a) * r, 14 * (1 - k) + 4)}" fill="${i % 2 ? col : '#fff'}" opacity="${(1 - k).toFixed(2)}"/>`;
    }
    return g;
}
function heart(x, y, s, op) {
    return `<path transform="translate(${x} ${y}) scale(${s})" d="M0 14 C-22 -2 -10 -20 0 -8 C10 -20 22 -2 0 14Z" fill="${C.pink}" opacity="${op}"/>`;
}

export default {
    build(layer, ctx) {
        const svg = svgLayer(layer, `<defs><radialGradient id="s7warm" cx="0.5" cy="0.4" r="0.8"><stop offset="0" stop-color="#FFF4E3"/><stop offset="1" stop-color="#F6D6B0"/></radialGradient></defs>`);
        const title = el('div', { text: 'Thương nhau bằng việc làm', style: `position:absolute;left:50%;top:30px;transform:translateX(-50%);padding:16px 36px;border-radius:999px;background:rgba(255,255,255,.92);color:${C.ink};font:800 56px/1 Inter;white-space:nowrap;box-shadow:0 10px 30px rgba(15,23,42,.15)` }, layer);
        return { svg, g: el('g', {}, svg), title, subs: this.subs(ctx.D, ctx.ver) };
    },
    render(st, t, D) {
        const u = t / D;
        const [a0, a1, a2] = [PARTS[1] * D, PARTS[2] * D, D];
        const fadeIn = (start) => clamp((t - start) / 0.25);
        let g = '';
        // ---------- A: cháu dạy bà ----------
        if (t < a0 + 0.3) {
            const lt = t / a0; // 0..1
            const tap = 0.42 * a0;
            const laugh = t > tap + 0.25;
            let p = `<rect width="1920" height="1080" fill="url(#s7warm)"/>`;
            p += `<rect x="300" y="170" width="200" height="150" rx="12" fill="#F59E0B" opacity="0.35"/><rect x="1420" y="190" width="170" height="210" rx="12" fill="${C.cyan}" opacity="0.3"/>`;
            p += `<path d="M1500 250 Q1540 210 1560 260 Q1530 300 1500 250Z" fill="${C.green}" opacity="0.5"/>`;
            p += `<rect y="900" width="1920" height="180" fill="#E9B98B"/>`;
            // Bố mẹ đứng sau ghế.
            p += person({ x: 470, y: 905, s: 1.5, skin: '#E8B48A', hair: '#1F1410', hairStyle: 'short', shirt: C.blue, pants: '#334155', armF: [20, 10], armB: [10, 10], eyes: laugh ? 'happy' : 'open', mouth: laugh ? 'laugh' : 'smile', tilt: laugh ? Math.sin(t * 8) * 3 : 2, blink: blinkAt(t, 1.2) });
            p += person({ x: 1450, y: 905, s: 1.45, skin: '#F2C9A0', hair: '#2B1D16', hairStyle: 'bob', shirt: C.pink, pants: '#5B21B6', face: -1, armF: [laugh ? 70 : 20, laugh ? 90 : 10], armB: [10, 10], eyes: laugh ? 'happy' : 'open', mouth: laugh ? 'laugh' : 'smile', tilt: laugh ? -Math.sin(t * 8) * 3 : -2, blink: blinkAt(t, 2.0) });
            // Ghế sofa.
            p += `<rect x="600" y="560" width="720" height="220" rx="60" fill="#5E9C8D"/><rect x="560" y="700" width="800" height="150" rx="40" fill="#6FB2A1"/>`;
            p += shadow(960, 905, 420, 20, 0.15) + shadow(470, 905, 100) + shadow(1450, 905, 100);
            // Bà ngồi bên trái, cầm điện thoại; cháu ngồi bên phải, chỉ.
            const screenCol = t > tap ? [C.green, C.orange, C.pink, C.cyan][Math.floor(t * 4) % 4] : C.blue;
            p += person({ x: 1070, y: 740, s: 1.45, kind: 'kid', sit: true, face: -1, skin: '#F2C9A0', hair: '#2B1D16', hairStyle: 'spiky', shirt: C.orange, pants: '#1E3A8A',
                armF: [lerp(20, 85, ease.out(seg(t, 0.05 * a0, 0.25 * a0))), 10], armB: [10, 20], look: [-4, 3], tilt: -8 + (laugh ? Math.sin(t * 8) * 4 : 0),
                eyes: laugh ? 'happy' : 'open', mouth: laugh ? 'laugh' : 'smile', blink: blinkAt(t, 1.7) });
            p += person({ x: 860, y: 740, s: 1.45, kind: 'elder', sit: true, skin: '#E8C2A0', hair: '#D9D9D9', hairStyle: 'grey', shirt: '#A78BFA', pants: '#475569', glasses: true,
                armF: [60, 45], armB: [lerp(20, 55, ease.inOut(seg(t, tap - 0.5, tap - 0.1))) * (t > tap + 0.4 ? 0.6 : 1), lerp(20, 80, ease.inOut(seg(t, tap - 0.5, tap - 0.1)))],
                holdF: miniPhone(56, 96, screenCol, -12, t > tap ? 1 : 0), look: laugh ? [0, 0] : [4, 4], tilt: laugh ? Math.sin(t * 7) * 3 : 6,
                eyes: laugh ? 'happy' : 'open', mouth: laugh ? 'laugh' : 'smile', blink: laugh ? 0 : blinkAt(t, 0.3) });
            const ph = person.hands.F;
            p += `<rect x="540" y="640" width="90" height="220" rx="40" fill="#4E8A7C"/><rect x="1290" y="640" width="90" height="220" rx="40" fill="#4E8A7C"/>`;
            if (ph) p += ripple(ph[0], ph[1] - 10, seg(t, tap, tap + 0.6), '#fff', 80) + sparkles(ph[0], ph[1] - 10, seg(t, tap + 0.05, tap + 0.9), 8);
            for (let i = 0; i < 6; i++) {
                const k = seg(t, tap + 0.3 + i * 0.18, tap + 1.6 + i * 0.18);
                if (k > 0 && k < 1) p += heart(700 + i * 110 + Math.sin(t * 3 + i) * 15, 520 - k * 260, 1.2 + rnd(i) * 0.8, (1 - k).toFixed(2));
            }
            g += `<g opacity="${(1 - clamp((t - a0 + 0.05) / 0.3)).toFixed(2)}">${p}</g>`;
        }
        // ---------- B: hai bạn chụm đầu rồi đập tay ----------
        if (t > a0 - 0.2 && t < a1 + 0.3) {
            const lt = t - a0, dB = a1 - a0;
            const five = 0.55 * dB;
            const up = ease.out(seg(lt, five - 0.35, five));
            const done = lt > five;
            let p = `<rect width="1920" height="1080" fill="#FDF2C4"/><circle cx="960" cy="520" r="520" fill="#FDE68A" opacity="0.6"/>`;
            p += `<rect y="880" width="1920" height="200" fill="#F1C27D"/>`;
            p += shadow(830, 885, 110) + shadow(1090, 885, 110);
            const lean = (1 - up) * 10;
            p += person({ x: 830, y: 885, s: 1.75, kind: 'kid', skin: '#E8B48A', hair: '#1F1410', hairStyle: 'curly', shirt: C.cyan, pants: '#334155', bodyRot: lean,
                armF: [lerp(70, 152, up), lerp(60, 8, up)], armB: [20, 30], tilt: lean * 0.6, look: done ? [2, -2] : [4, 5],
                eyes: done ? 'happy' : 'open', mouth: done ? 'laugh' : 'o', blink: blinkAt(t, 0.6) });
            p += person({ x: 1090, y: 885, s: 1.75, kind: 'kid', face: -1, skin: '#F2C9A0', hair: '#2B1D16', hairStyle: 'pony', shirt: C.green, pants: '#1E3A8A', bodyRot: -lean,
                armF: [lerp(70, 152, up), lerp(60, 8, up)], armB: [20, 30], tilt: -lean * 0.6, look: done ? [-2, -2] : [-4, 5],
                eyes: done ? 'happy' : 'open', mouth: done ? 'laugh' : 'flat', blink: blinkAt(t, 1.9) });
            if (up < 0.3) p += `<g transform="translate(960 ${750})" opacity="${(1 - up / 0.3).toFixed(2)}"><rect x="-80" y="-56" width="160" height="112" rx="14" fill="#111827"/><rect x="-70" y="-46" width="140" height="92" rx="8" fill="${C.purple}"/>
               ${[0, 1, 2, 3, 4, 5].map((k) => `<circle cx="${-45 + (k % 3) * 45}" cy="${-18 + Math.floor(k / 3) * 36}" r="13" fill="${[C.gold, C.cyan, C.pink, C.green, C.orange, '#fff'][k]}"/>`).join('')}</g>`;
            p += ripple(960, 395, seg(lt, five, five + 0.5), '#fff', 150) + sparkles(960, 395, seg(lt, five, five + 0.9), 14, C.orange, 200);
            g += `<g opacity="${(fadeIn(a0 - 0.2) * (1 - clamp((t - a1 + 0.05) / 0.3))).toFixed(2)}">${p}</g>`;
        }
        // ---------- C: bản đồ sao ----------
        if (t > a1 - 0.2) {
            const lt = t - a1, dC = D - a1;
            const P = vnProj(980, 575, 50);
            let p = `<rect width="1920" height="1080" fill="${C.sky}"/>` + starField(90, 7, t, { max: 1.5, bright: 0.6 });
            p += mapSvg(P);
            const inv = invites(P, t, a1 + 0.2, Math.max(0.35, (dC - 0.6) / 5), { r: 10 });
            p += inv.svg;
            g += `<g opacity="${fadeIn(a1 - 0.2).toFixed(2)}">${p}</g>`;
        }
        // Chip nói suốt cảnh.
        const cx = t < a1 ? 1600 : lerp(1600, 1450, ease.inOut(seg(t, a1, a1 + 0.8)));
        g += chip(cx, 330 + bob(t, 12), { s: 2.3, blink: blinkAt(t, 0.9), mouth: talk(t, st.subs), t, rot: Math.sin(t * 1.4) * 6 });
        st.g.innerHTML = g;
        st.title.style.opacity = clamp(t / 0.5);
    },
    subs(D) {
        if (D < 7) return [{ a: 0.05 * D, b: 0.97 * D, who: 'chip', text: 'Thương nhau đâu chỉ bằng lời. Rủ ông bà chơi cùng, vậy là thương rồi!' }];
        return [
            { a: 0.04 * D, b: 0.4 * D, who: 'chip', text: 'Thương nhau đâu chỉ bằng lời.' },
            { a: 0.42 * D, b: 0.97 * D, who: 'chip', text: 'Rủ ông bà chơi cùng, giúp bạn qua màn, vậy là thương rồi!' },
        ];
    },
    sfx(D) {
        const a0 = PARTS[1] * D, a1 = PARTS[2] * D;
        const out = [{ t: 0.42 * a0, type: 'pop' }, { t: 0.42 * a0 + 0.3, type: 'giggle' }, { t: a0 + 0.55 * (a1 - a0), type: 'clap' }];
        const step = Math.max(0.35, (D - a1 - 0.6) / 5);
        for (let g = 0; g < 5; g++) out.push({ t: a1 + 0.2 + g * step, type: 'ting', pitch: g });
        return out;
    },
};
