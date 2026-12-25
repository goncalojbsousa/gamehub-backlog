/**
 * Phim 90 giây "Chip giới thiệu Game9K" (kịch bản docs/video/11-chip-phim-gioi-thieu-90s.md,
 * đã duyệt 19/12/2026). 13 cảnh. Màn hình điện thoại là hình minh hoạ (props90.homeScreen), sẽ thay
 * bằng quay màn hình thật khi có. Bản đồ cảnh 11 đặt hành tinh theo kinh độ hoàng đạo thật ngày
 * 19/12/2026 (phần tử quỹ đạo NASA JPL), khoảng cách kiểu "Dễ nhìn".
 */
const K = require('./kit.cjs');
const Wd = require('./world.cjs');
const P = require('./props90.cjs');
const F30 = require('./film-30s.cjs');
const { intro } = require('./film-intro.cjs');
const { filmCar9k } = require('./ship.cjs');
const CFG = require('./film-config.cjs');
const { chip, chipSleep, person, ship, cam, para, waveArm, waveArmL, ARM, armMix, hop, wave, blink, E, prog, clamp, lerp, keys, r1, r2 } = K;
const { star } = require('./rig.cjs');
const N = '#1E1B4B';
const soon = (t0, t1, vi = '9KShip · Sắp ra mắt', en = '9KShip · Coming soon', row = 0) => ({ t0, t1, vi, en, kind: 'soon', row });
const info = (t0, t1, vi, en, o = {}) => ({ t0, t1, vi, en, kind: 'info', ...o });
const isPort = (ctx) => ctx.mode === 'port';

/** Gia đình hoạt hình (bà, bố, mẹ, hai con), tự vẽ, không có thật. */
const FAM = {
    ba: { kind: 'elder', shirt: '#A78BFA' },
    bo: { shirt: '#2563EB', hair: '#3F2A1D' },
    me: { shirt: '#FB7185', hair: '#1F2937' },
    gai: { kind: 'child', shirt: '#FBBF24', hair: '#3F2A1D' },
    trai: { kind: 'child', shirt: '#22C55E', hair: '#5B3A29' },
};

const scenes = [
    // 1 · Intro logo (5 giây, theo file 01)
    {
        id: 'c01', dur: 5, in: 'cut', music: { intro: 1 },
        sfx: [{ t: 0.1, type: 'sparkle' }, { t: 1.0, type: 'pop' }, { t: 1.3, type: 'boing' }, { t: 2.4, type: 'whoosh' }, { t: 2.95, type: 'ting', p: 0 }, { t: 3.05, type: 'ting', p: 2 }, { t: 3.15, type: 'ting', p: 4 }, { t: 3.6, type: 'chime' }],
        draw: (t, ctx) => intro(t * 1.2, ctx),
    },
    // 2 · Bình minh, Chip thức dậy
    {
        id: 'c02', dur: 7, in: 'white', music: { intro: 1 },
        lines: [{ t0: 3.5, t1: 6.9, who: 'chip', vi: 'Chào bạn! Mình là Chip, chú cáo nhỏ ở Trái Đất.', en: "Hi! I'm Chip, a little fox from Earth." }],
        sfx: [{ t: 0.3, type: 'birds' }, { t: 1.6, type: 'birds' }, { t: 2.1, type: 'yawn' }, { t: 3.0, type: 'boing' }],
        draw(t, ctx) {
            const { W, H } = ctx;
            const port = isPort(ctx);
            const gy = H * (port ? 0.6 : 0.8);
            const sunY = lerp(gy + 40, H * 0.18, E.outCubic(prog(t, 0, 5)));
            const tx = port ? W * 0.32 : W * 0.36;
            const cx = port ? W * 0.5 : W * 0.5;
            const h = port ? 520 : 470;
            let fox;
            if (t < 2.9) {
                const wake = prog(t, 1.9, 2.6);
                fox = chipSleep(cx, gy + 10, h * 0.9, t, { wake, z: false }) + (t < 1.9 ? [0, 1, 2].map((i) => { const q = ((t * 0.6 + i / 3) % 1); return `<text x="${r1(cx + 90 + q * 80)}" y="${r1(gy - h * 0.7 - q * 120)}" font-family="Inter" font-weight="900" font-size="${r1(30 + q * 30)}" fill="#2563EB" opacity="${r2(1 - q)}">z</text>`; }).join('') : '');
            } else {
                const j = hop(t, 2.95, 0.5, 60);
                const rub = t < 3.6 ? armMix(ARM.rubL, ARM.down, E.inOut(prog(t, 3.2, 3.6))) : ARM.down;
                fox = `<ellipse cx="${cx}" cy="${gy + 6}" rx="${r1(h * 0.25)}" ry="16" fill="${N}" opacity="0.15"/>` +
                    chip(cx, gy + j.y, h, t, { pose: 'wave', armL: rub, armR: t > 3.4 ? waveArm(t) : ARM.downR, mood: ctx.talk(t) ? 'smile' : t < 3.4 ? 'happy' : 'smile', talk: ctx.talk(t), sx: j.sx, sy: j.sy, extras: t > 3.4 ? undefined : false });
            }
            const dust = t > 2.85 && t < 3.6 ? Wd.smoke(cx, gy, 150, prog(t, 2.85, 3.6) * 0.8) : '';
            const world = P.skyDawn(W, H) + Wd.sun(W * 0.8, sunY, 80, t) + Wd.clouds(W, H, t, { n: 3, seed: 4 }) + Wd.birds(W, H, t, 2) +
                Wd.hill(W, H, gy - 90, '#86EFAC', { amp: 40, seed: 3 }) + Wd.hill(W, H, gy, '#4ADE80', { amp: 14, seed: 6 }) +
                Wd.tree(tx - (port ? 110 : 200), gy + 6, port ? 1.6 : 1.7, t, { seed: 2 }) + Wd.flowers(W, gy + 12, t, 14, 8) + dust + fox;
            const z = keys(t, [[0, 1], [2.8, 1.05], [4.2, 1.25, E.inOut], [7, 1.3]]);
            return cam(world, W, H, { x: lerp(W / 2, cx, prog(t, 2, 4)), y: lerp(H / 2, gy - h * 0.5, E.inOut(prog(t, 2.6, 4.2))), z });
        },
    },
    // 3 · Đây là Game9K
    {
        id: 'c03', dur: 8, in: 'wipe',
        lines: [
            { t0: 2.0, t1: 4.9, who: 'chip', ...CFG.games.line },
            { t0: 5.0, t1: 7.9, who: 'chip', vi: 'chơi ngay trên trình duyệt.', en: 'right in your browser.' },
        ],
        labels: [info(4.6, 8, CFG.games.label.vi, CFG.games.label.en)],
        sfx: [{ t: 0.3, type: 'whoosh' }, { t: 1.6, type: 'pop' }, { t: 3.2, type: 'whoosh' }, { t: 5.2, type: 'whoosh' }],
        draw(t, ctx) {
            const { W, H } = ctx;
            const port = isPort(ctx);
            const gy = H * (port ? 0.62 : 0.84);
            const pw = port ? 340 : 330;
            const drag = E.inOut(prog(t, 0, 1.6));
            const phX = lerp(port ? W * 0.95 : W * 0.85, port ? W * 0.62 : W * 0.6, drag);
            const chipX = phX - (port ? 300 : 420);
            const walk = t < 1.6 ? Math.sin(t * 14) : 0;
            const scroll = Math.max(0, (t - 3.0) * 26), shift = t > 5 ? (t - 5) * 18 : 0;
            const screen = P.capScreen('catalog', Math.max(0, t - 2.4) * 30) || P.homeScreen(scroll % 120, shift % 30, { lang: ctx.lang });
            const tiltPh = t < 1.6 ? wave(t, 0.4, 2) : 0;
            const phone = `<g transform="rotate(${r1(tiltPh)} ${r1(phX)} ${r1(gy)})">${Wd.phoneFrame(phX - pw / 2, gy - pw * 2, pw, screen, { glow: clamp((t - 1.6) * 2) * 0.6 })}</g>`;
            const pose = t < 1.6 ? { pose: 'stand', armR: [126, 144, 156, 140, 146, 150], lean: -8, feet: [walk * 6, -Math.max(0, walk) * 6, -walk * 6, -Math.max(0, -walk) * 6] } : { pose: 'point', armR: armMix(ARM.pointR, ARM.upR, E.inOut(prog(t, 4.8, 5.4))) };
            const fox = chip(chipX, gy, port ? 380 : 420, t, { ...pose, talk: ctx.talk(t), mood: 'smile' });
            const world = F30.morning(W, H, t, gy, { trees: !port }) + phone + fox;
            const z = keys(t, [[0, 1], [2, 1], [7.5, port ? 1.15 : 1.35, E.inOut]]);
            return cam(world, W, H, { x: lerp(W / 2, phX, E.inOut(prog(t, 2, 7.5))), y: lerp(H / 2, gy - pw, E.inOut(prog(t, 2, 7.5))), z });
        },
    },
    // 4 · Một chạm là chơi (2048)
    {
        id: 'c04', dur: 7, in: 'iris',
        lines: [
            { t0: 0.3, t1: 3.6, who: 'chip', vi: 'Không cài đặt, không phải đăng ký trước.', en: 'No install, no sign-up first.' },
            { t0: 3.8, t1: 6.9, who: 'chip', vi: 'Một chạm là chơi!', en: 'One tap to play!' },
        ],
        labels: [info(3.8, 7, 'Một chạm là chơi', 'One tap to play')],
        sfx: [{ t: 1.0, type: 'pop' }, { t: 1.2, type: 'whoosh' }, { t: 2.6, type: 'ting', p: 0 }, { t: 3.7, type: 'boing' }, { t: 4.6, type: 'ting', p: 2 }, { t: 5.6, type: 'ting', p: 4 }],
        draw(t, ctx) {
            const { W, H } = ctx;
            const port = isPort(ctx);
            const pw = port ? 460 : 400;
            const px = port ? W * 0.5 - pw / 2 : W * 0.4 - pw / 2, py = port ? H * 0.13 : H * 0.5 - pw;
            const press = keys(t, [[0, 0], [0.85, 0], [1.0, 1, E.outQuad], [1.25, 0]]);
            const open = E.inOut(prog(t, 1.1, 1.7));
            let screen;
            const real = P.capCount('catalog') && P.capCount('merge');
            // thẻ "Ghép số 2048" thật nằm ở khung cuối của đoạn catalog (toạ độ trong hệ 100 × 200)
            const cardAt = real ? [26.8, 107] : [21, 67];
            if (open < 1) {
                const card = real ? P.capScreen('catalog', 179) + (press > 0 ? `<rect x="9.6" y="92.8" width="34.3" height="37.7" rx="3" fill="#2563EB" opacity="${r2(press * 0.25)}"/>` : '') : P.homeScreen(0, 0, { highlight: press * 2, lang: ctx.lang });
                const inner = real ? P.capScreen('merge', 0) : Wd.game2048(0, t);
                const zoom = `<g transform="translate(${r1(lerp(cardAt[0], 50, open))} ${r1(lerp(cardAt[1], 100, open))}) scale(${r2(lerp(0.26, 1, open))}) translate(-50 -100)" opacity="${r2(open)}">${inner}</g>`;
                screen = card + (open > 0 ? zoom : '');
            } else if (real) {
                screen = P.capScreen('merge', (t - 1.7) * 30);
            } else {
                const m = [prog(t, 2.2, 2.8), prog(t, 4.2, 4.8), prog(t, 5.2, 5.8)];
                screen = Wd.game2048(t < 4 ? m[0] : t < 5 ? m[1] : m[2], t);
            }
            const tapX = px + pw * (cardAt[0] / 100), tapY = py + pw * (cardAt[1] / 100);
            const fingerIn = E.outCubic(prog(t, 0.2, 0.85)) * (1 - E.inCubic(prog(t, 1.3, 1.8)));
            const swipe = t > 2 && t < 6 ? Math.sin((t - 2) * Math.PI) * 30 : 0;
            const hand = fingerIn > 0.01 ? Wd.finger(tapX + 10, tapY + 60 - press * 30 + (1 - fingerIn) * 400, port ? 1.4 : 1.2, press) : '';
            const hand2 = t > 2 && t < 6.2 ? Wd.finger(px + pw * 0.62 + swipe, py + pw * 1.82 + (1 - E.outCubic(prog(t, 2, 2.4))) * 300 + E.inCubic(prog(t, 5.8, 6.2)) * 300, port ? 1.4 : 1.2, 0) : '';
            const j = hop(t, 3.75, 0.55, 90);
            const chipX = port ? W * 0.8 : W * 0.76, chipFeet = port ? H * 0.66 : H * 0.9;
            const fox = chip(chipX, chipFeet + j.y, port ? 380 : 520, t, { pose: t > 3.6 ? 'cheer' : 'think', talk: ctx.talk(t), mood: ctx.talk(t) ? 'smile' : t > 3.6 ? 'cheer' : 'think', sx: j.sx, sy: j.sy }, { flip: true });
            const bg = `<rect x="-200" y="-200" width="${W + 400}" height="${H + 400}" fill="#F7F5F2"/><circle cx="${r1(px + pw / 2)}" cy="${r1(py + pw)}" r="${r1(pw * 1.1)}" fill="#DBEAFE"/>` + Array.from({ length: 24 }, (_, i) => Wd.sparkle(Wd.rnd(i, 13) * W, Wd.rnd(i, 14) * H, 6 + 4 * Math.sin(t * 2 + i), 0.4)).join('');
            const ph = Wd.phoneFrame(px, py, pw, screen);
            return cam(bg + ph + Wd.tapRipple(tapX, tapY, pw * 0.4, prog(t, 0.95, 1.7), '#2563EB') + hand + hand2 + fox + (t > 3.7 ? Wd.confetti(W, H, t, 3.7, 26) : ''), W, H, { z: keys(t, [[0, 1.08], [1.6, 1], [7, 1.04]]) });
        },
    },
    // 5 · Rủ cả nhà: QR, chạm Chip
    {
        id: 'c05', dur: 8, in: 'fade', music: { calm: 0 },
        lines: [
            { t0: 0.3, t1: 3.9, who: 'chip', vi: 'Rủ cả nhà vào nhóm: quét mã,', en: 'Bring the family: scan the code,' },
            { t0: 4.0, t1: 7.8, who: 'chip', vi: 'hay chạm Chip giữa hai điện thoại.', en: 'or tap Chip between two phones.' },
        ],
        labels: [info(0.6, 3.9, 'Nhóm gia đình · QR', 'Family group · QR'), soon(4.0, 8, 'Chạm Chip (NFC) · Sắp ra mắt', 'Tap Chip (NFC) · Coming soon')],
        sfx: [{ t: 2.2, type: 'beep' }, { t: 5.0, type: 'beep' }, { t: 5.4, type: 'boing' }, { t: 6.1, type: 'pop' }],
        draw(t, ctx) {
            const { W, H } = ctx;
            const port = isPort(ctx);
            const WW = W;
            const fy = H * (port ? 0.66 : 0.94);
            const s = port ? 0.85 : 1.25;
            const room = P.homeScreen ? Wd.livingRoom(WW, H, t) : '';
            const sofaW = port ? W * 0.9 : 1100;
            const sx0 = port ? W * 0.05 : W * 0.36;
            const ppl = [
                person(sx0 + sofaW * 0.12, fy - 30, 330 * s, t, FAM.ba, { seed: 1 }),
                person(sx0 + sofaW * 0.36, fy - 10, 380 * s, t, { ...FAM.bo, phone: true }, { seed: 2 }),
                person(sx0 + sofaW * 0.6, fy - 10, 370 * s, t, FAM.me, { seed: 3 }),
                person(sx0 + sofaW * 0.84, fy, 300 * s, t, { ...FAM.gai, phone: true }, { seed: 4 }),
            ].join('') + (port ? '' : person(W * 0.2, fy, 360, t, { ...FAM.trai, phone: true }, { seed: 5 }));
            // nửa đầu: QR trên máy con gái, bố quét
            let fx = '';
            if (t < 4) {
                const qx = port || ctx.mode === 'sq' ? W * 0.3 : W * 0.2, qy = port ? H * 0.26 : H * 0.34;
                const a = E.outBack(prog(t, 0.4, 1.0));
                const fam = P.capScreen('familyqr', (t - 0.4) * 30);
                if (fam) fx += `<g transform="translate(${r1(qx)} ${r1(qy + (port ? 0 : 60))}) scale(${r2(a)})">${Wd.phoneFrame(-170, -260, port ? 260 : 340, fam)}</g>`;
                else fx += `<g transform="translate(${r1(qx)} ${r1(qy)}) scale(${r2(a)})"><rect x="-130" y="-150" width="260" height="300" rx="30" fill="${N}"/><rect x="-116" y="-134" width="232" height="268" rx="20" fill="#fff"/>${Wd.qr(-90, -110, 180)}<text y="112" font-family="Inter" font-weight="800" font-size="22" text-anchor="middle" fill="${N}">${ctx.lang === 'en' ? 'Family group' : 'Nhóm gia đình'}</text></g>`;
                const scan = prog(t, 1.8, 2.6);
                if (scan > 0 && scan < 1) fx += `<path d="M${r1(sx0 + sofaW * 0.36 + 40)} ${r1(fy - 320 * s)}L${r1(qx - 100)} ${r1(qy - 100 + scan * 200)}L${r1(qx - 100)} ${r1(qy - 80 + scan * 200)}Z" fill="#FBBF24" opacity="0.45"/>`;
                if (t > 2.2) fx += `<g transform="translate(${r1(qx + 120)} ${r1(qy - 140)}) scale(${r2(E.outBack(prog(t, 2.2, 2.6), 2.5))})"><circle r="34" fill="#22C55E" stroke="${N}" stroke-width="5"/><path d="M-14 0L-4 10L16 -12" stroke="#fff" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`;
            } else {
                // nửa sau: hai điện thoại chạm, Chip nhảy sang
                const cxp = W / 2, cyp = port ? H * 0.3 : H * 0.42;
                const pw = port ? 220 : 240;
                fx += `<rect x="-50" y="-50" width="${W + 100}" height="${H + 100}" fill="${N}" opacity="${r2(0.75 * E.inOut(prog(t, 4, 4.3)))}"/>`;
                const meet = E.outBack(prog(t, 4.2, 4.9), 1.4);
                const gap = lerp(260, pw * 0.92, meet);
                const glow = clamp(1 - Math.abs(t - 5.0) * 2);
                fx += Wd.phoneFrame(cxp - gap - pw / 2, cyp - pw, pw, `<rect width="100" height="200" fill="#EFF6FF"/>`, { tilt: lerp(-6, 14, meet), glow });
                fx += Wd.phoneFrame(cxp + gap - pw / 2, cyp - pw, pw, `<rect width="100" height="200" fill="#EFF6FF"/>`, { tilt: lerp(6, -14, meet), glow });
                fx += Wd.tapRipple(cxp, cyp, 420, prog(t, 4.9, 6));
                const j = prog(t, 5.4, 6.1);
                const from = [cxp - gap, cyp + pw * 0.6], to = [cxp + gap, cyp + pw * 0.6];
                const x = lerp(from[0], to[0], E.inOut(j)), y = lerp(from[1], to[1], j) - Math.sin(j * Math.PI) * 240;
                const sq = t < 5.4 ? hop(t, 5.4, 0.6, 0) : hop(t, 6.1 - 0.6, 0.6, 0);
                fx += chip(x, y, port ? 240 : 260, t, { pose: j > 0 && j < 1 ? 'cheer' : 'wave', armR: j > 0 && j < 1 ? undefined : waveArm(t), mood: 'happy', sx: sq.sx, sy: sq.sy, extras: false });
            }
            const world = room + Wd.sofa(sx0, fy - 10, sofaW) + ppl + fx;
            return cam(world, W, H, { z: keys(t, [[0, 1.04], [4, 1], [8, 1.03]]) });
        },
    },
    // 6 · Cả nhà chơi, góp XP chung
    {
        id: 'c06', dur: 7, in: 'fade',
        lines: [{ t0: 0.4, t1: 6.8, who: 'vo', vi: 'Mỗi ván ai chơi cũng góp XP cho cả nhóm.', en: 'Every game anyone plays adds XP for the whole group.' }],
        labels: [info(0.8, 7, 'XP chung của cả nhà', "The whole family's XP")],
        sfx: [{ t: 1.6, type: 'ting', p: 0 }, { t: 2.8, type: 'ting', p: 1 }, { t: 4.0, type: 'ting', p: 2 }, { t: 5.2, type: 'ting', p: 4 }, { t: 6.2, type: 'sparkle' }],
        draw(t, ctx) {
            const { W, H } = ctx;
            const port = isPort(ctx);
            const fy = H * (port ? 0.64 : 0.92);
            const WW = port ? W : W * 1.25;
            const s = port ? 0.8 : 1.3;
            const pairs = port
                ? [[W * 0.28, fy - H * 0.16, 'ba', 'gai', 'oan'], [W * 0.72, fy, 'bo', 'trai', 'caro']]
                : [[WW * 0.26, fy, 'ba', 'gai', 'oan'], [WW * 0.7, fy, 'bo', 'trai', 'caro']];
            let o = Wd.livingRoom(WW, H, t);
            pairs.forEach(([x, y, a, b, game], i) => {
                o += person(x - 110 * s, y, 360 * s, t, FAM[a], { seed: i * 2 + 1 }) + person(x + 110 * s, y, 290 * s, t, FAM[b], { seed: i * 2 + 2 });
                const scr = game === 'oan' ? Wd.oAnQuan((t * 0.4) % 1) : Wd.caroGame(1 + Math.floor(t * 1.2) % 7);
                o += Wd.phoneFrame(x - 60 * s, y - 330 * s, 120 * s, scr, { tilt: wave(t, 3, 2, i) });
            });
            const barX = port ? W * 0.15 : W * 0.5 - 300 + (WW - W) / 2, barY = port ? H * 0.1 : H * 0.1, barW = port ? W * 0.62 : 600;
            const pct = lerp(0.2, 0.75, E.inOut(prog(t, 1, 6.4)));
            o += Wd.xpBar(barX, barY + (port ? 70 : 60), barW, pct, { h: 40 });
            [1.0, 2.2, 3.4, 4.6].forEach((t0, i) => {
                const src = pairs[i % 2];
                o += Wd.flyingStar([src[0], src[1] - 330 * s], [barX + barW * pct, barY + (port ? 90 : 80)], prog(t, t0, t0 + 0.65), 22, 120);
            });
            const camX = port ? W / 2 : lerp(W * 0.5, WW - W * 0.5, E.inOut(prog(t, 0, 7)));
            return cam(o, W, H, { x: camX, y: H / 2 });
        },
    },
    // 7 · Chăm Trái Đất và đóng 9KShip
    {
        id: 'c07', dur: 8, in: 'iris', music: { wind: 1 },
        lines: [
            { t0: 0.4, t1: 3.9, who: 'chip', vi: 'XP giúp mình chăm Trái Đất và đóng 9KShip.', en: 'XP helps us care for Earth and build the 9KShip.' },
            { t0: 4.1, t1: 7.8, who: 'chip', ...(P.capCount('earth3d') ? CFG.earthLine : { vi: 'Nhìn kìa, gió làm cối xay quay đó!', en: 'Look, the wind turns the windmill!' }) },
        ],
        labels: [info(0.4, 8, 'Chặng 1 · Trái Đất', 'Stage 1 · Earth'), soon(0.4, 8, '9KShip · Sắp ra mắt', '9KShip · Coming soon', 1)],
        sfx: [{ t: 1.8, type: 'ting', p: 0 }, { t: 3.0, type: 'ting', p: 2 }, { t: 4.2, type: 'boing' }],
        draw(t, ctx) {
            const { W, H } = ctx;
            const port = isPort(ctx);
            const cx = port ? W * 0.42 : W * 0.38, cy = port ? H * 0.44 : H * 0.6, r = port ? 300 : 300;
            const rain = clamp((t - 5.2) * 2);
            const bg = `<defs><radialGradient id="pwbg" cx="0.5" cy="0.5" r="0.7"><stop offset="0" stop-color="#E0F2FE"/><stop offset="1" stop-color="#93C5FD"/></radialGradient></defs><rect x="-300" y="-300" width="${W + 600}" height="${H + 600}" fill="url(#pwbg)"/>`;
            const world = P.capGlobe('earth3d', t * 30, port ? W * 0.34 : cx, port ? H * 0.36 : cy, r * (port ? 0.62 : 0.72)) || P.pocketWorld(cx, cy, r, t, { rot: -30 + t * 6, rain, windmill: lerp(0.3, 1.4, prog(t, 4, 5)) });
            const sx = port ? W * 0.8 : W * 0.78, sfeet = port ? H * 0.56 : H * 0.84;
            const build = lerp(0.35, 0.8, E.inOut(prog(t, 1.2, 4)));
            const sh = port ? 560 : 640;
            const stars = [1.2, 2.4].map((t0) => Wd.flyingStar([cx, cy - r], [sx, sfeet - sh * 0.5], prog(t, t0, t0 + 0.6), 22, 140)).join('');
            const fx = port ? W * 0.62 : W * 0.6, ffeet = port ? H * 0.64 : H * 0.92;
            const fox = chip(fx, ffeet, port ? 300 : 340, t, { pose: 'point', armR: t > 4.1 ? armMix(ARM.pointR, ARM.upR, 0.3) : ARM.pointR, talk: ctx.talk(t), mood: 'smile' }, { flip: true });
            return cam(bg + world + ship(sx, sfeet, sh, { build }) + stars + fox, W, H, { z: keys(t, [[0, 1.05], [4, 1], [8, 1.06]]), x: lerp(W / 2, cx + 100, prog(t, 4, 8)), y: H / 2 });
        },
    },
    // 8 · Phòng chơi bốn người ở sân trường
    {
        id: 'c08', dur: 6, in: 'wipe',
        lines: [
            { t0: 0.3, t1: 3.0, who: 'chip', vi: 'Bạn bè thì vào phòng chơi cùng,', en: 'Friends can share a room,' },
            { t0: 3.1, t1: 5.8, who: 'chip', vi: 'tới bốn người, miễn phí.', en: 'up to four players, free.' },
        ],
        labels: [info(0.6, 6, 'Phòng chơi 4 người · Miễn phí', '4-player room · Free')],
        sfx: [{ t: 0.8, type: 'giggle' }, { t: 2.4, type: 'clap' }, { t: 3.6, type: 'giggle' }, { t: 4.6, type: 'whoosh' }],
        draw(t, ctx) {
            const { W, H } = ctx;
            const port = isPort(ctx);
            const gy = H * (port ? 0.56 : 0.9);
            let o = Wd.schoolyard(W, H, t);
            const kids = [['#F97316', '#3F2A1D'], ['#22C55E', '#5B3A29'], ['#A78BFA', '#1F2937'], ['#FB7185', '#6B4226']];
            const xs = port ? [0.14, 0.34, 0.66, 0.86] : [0.12, 0.27, 0.73, 0.88];
            kids.forEach(([shirt, hair], i) => { o += person(W * xs[i], gy + (i % 2) * 20, port ? 300 : 360, t, { kind: 'child', shirt, hair, phone: true, wave: Math.sin(t * 2 + i) > 0.6 }, { seed: i + 3 }); });
            const pw = port ? 250 : 220;
            const px = W / 2 - pw / 2, py = port ? H * 0.16 : H * 0.14;
            o += Wd.phoneFrame(px, py, pw, P.capScreen('snow', t * 30) || Wd.snowGame(t), { tilt: wave(t, 4, 2) });
            const up = 0.5 + 0.5 * Math.sin(t * 3);
            const fx = W / 2, ff = port ? gy + 30 : gy;
            o += chip(fx, ff, port ? 300 : 330, t, { pose: 'stand', armR: armMix(ARM.waveR, ARM.upR, up), talk: ctx.talk(t), mood: 'smile' }) + P.flag(fx + (port ? 70 : 78), ff - (port ? 250 : 270) - up * 30, port ? 130 : 140, t);
            return cam(o, W, H, { shake: 3, t, z: 1.02 });
        },
    },
    // 9 · Chiều tối, nghỉ ngơi
    {
        id: 'c09', dur: 6, in: 'fade', music: { night: 1 },
        lines: [
            { t0: 0.6, t1: 3.2, who: 'chip', vi: 'Chơi đủ rồi thì nghỉ nhé.', en: 'Had enough? Take a break.' },
            { t0: 3.3, t1: 5.9, who: 'chip', vi: 'Tiến trình vẫn còn, mai mình chơi tiếp.', en: 'Your progress is saved.' },
        ],
        sfx: [{ t: 0.1, type: 'yawn' }, { t: 3.6, type: 'boing' }, { t: 4.3, type: 'boing' }],
        draw(t, ctx) {
            const { W, H } = ctx;
            const port = isPort(ctx);
            const gy = H * (port ? 0.62 : 0.86);
            let o = P.skyDusk(W, H) + Wd.sun(W * 0.8, gy - 60, 70, t) + Wd.hill(W, H, gy - 80, '#16A34A', { amp: 40, seed: 7 }) + Wd.hill(W, H, gy, '#22C55E', { amp: 12, seed: 9 }) +
                Array.from({ length: 6 }, (_, i) => Wd.sparkle(Wd.rnd(i, 81) * W, Wd.rnd(i, 82) * H * 0.3, 6 + 3 * Math.sin(t * 3 + i), 0.8)).join('');
            const bx = port ? W * 0.1 : W * 0.08;
            o += P.bench(bx, gy + 10, port ? 300 : 360);
            // Chip ngáp, chỉ đồng hồ, rồi nằm ngủ trên ghế
            const benchMid = bx + (port ? 150 : 180);
            if (t < 3.4) {
                const yawn = t < 1.2;
                o += chip(benchMid, gy + 10, port ? 300 : 340, t, { pose: 'think', armR: yawn ? ARM.rubL.map((v, i) => (i % 2 ? v : 200 - v)) : ARM.pointR, mood: yawn ? 'yawn' : 'smile', talk: yawn ? null : ctx.talk(t), extras: false });
                const ck = E.outBack(prog(t, 1.2, 1.6));
                if (ck > 0) o += `<g transform="translate(${r1(benchMid + (port ? 200 : 230))} ${r1(gy - (port ? 190 : 210))}) scale(${r2(ck)})"><circle r="56" fill="#fff" stroke="${N}" stroke-width="6"/><path d="M0 0V-36M0 0L24 10" stroke="${N}" stroke-width="7" stroke-linecap="round"/></g>`;
            } else {
                o += chipSleep(benchMid, gy - 34, port ? 260 : 300, t) + [0, 1].map((i) => { const q = ((t * 0.5 + i / 2) % 1); return `<text x="${r1(benchMid + 80 + q * 60)}" y="${r1(gy - 260 - q * 90)}" font-family="Inter" font-weight="900" font-size="${r1(28 + q * 24)}" fill="#fff" opacity="${r2(1 - q)}">z</text>`; }).join('');
            }
            // bạn nhỏ cất máy, ra đá bóng với bố
            const kx = port ? W * 0.62 : W * 0.55, dx = port ? W * 0.9 : W * 0.85;
            const run = E.inOut(prog(t, 1.8, 3.0));
            const kidX = lerp(port ? W * 0.4 : W * 0.38, kx, run);
            o += person(kidX, gy + 20, port ? 260 : 290, t, { ...FAM.trai, phone: t < 1.8 }, { seed: 7, bob: run > 0 && run < 1 ? 3 : 1 });
            o += person(dx, gy + 10, port ? 360 : 400, t, { ...FAM.bo, wave: t < 3 }, { seed: 8 });
            if (t > 3.2) {
                const q = ((t - 3.2) / 1.4) % 1, dir = Math.floor((t - 3.2) / 1.4) % 2;
                const a = dir ? dx - 60 : kx + 50, b = dir ? kx + 50 : dx - 60;
                o += P.ball(lerp(a, b, q), gy - 10 - Math.sin(q * Math.PI) * 140, 28, t);
            }
            return o;
        },
    },
    // 10 · Sáng hôm sau: cất cánh
    {
        id: 'c10', dur: 8, in: 'white', music: { lift: 1 },
        lines: [{ t0: 3.0, t1: 5.9, who: 'all', vi: 'Ba, hai, một… bay nào!', en: 'Three, two, one… lift off!' }],
        labels: [soon(0.2, 8), info(0.2, 2.8, 'XP nhóm 100%', 'Group XP 100%', { row: 1 })],
        sfx: [{ t: 0.5, type: 'tada' }, { t: 3.1, type: 'tick' }, { t: 3.6, type: 'tick' }, { t: 4.1, type: 'tick' }, { t: 4.6, type: 'rumble', dur: 2.4 }, { t: 5.4, type: 'whoosh' }],
        draw(t, ctx) {
            const { W, H } = ctx;
            const port = isPort(ctx);
            const gy = H * (port ? 0.64 : 0.86);
            const sh = port ? 720 : 660;
            const lt = t - 3.0;
            const up = E.inCubic(prog(lt, 1.85, 4.6));
            const shipY = gy + 4 - up * (H + sh) - (lt > 1.6 ? Math.sin(t * 50) * 2 : 0);
            const legs = 1 - E.inOut(prog(lt, 1.7, 2.1));
            const flame = clamp((lt - 1.6) / 0.3) * (1 + up * 0.6);
            const shake = lt > 1.6 && lt < 3.2 ? 5 * (1 - prog(lt, 2.4, 3.2)) : 0;
            const crowd = (side) => {
                const xs = port ? (side ? [0.78, 0.9] : [0.1, 0.22]) : side ? [0.74, 0.82, 0.9] : [0.06, 0.14, 0.22];
                const who = side ? [{ kind: 'child', shirt: '#F97316' }, { kind: 'child', shirt: '#A78BFA' }, { kind: 'child', shirt: '#FB7185' }] : [FAM.ba, FAM.bo, FAM.me];
                return xs.map((x, i) => person(W * x, gy + 10 + (i % 2) * 14, (who[i].kind === 'child' ? 280 : 360) * (port ? 0.8 : 1), t, { ...who[i], wave: true }, { seed: i + side * 3 })).join('');
            };
            const n = lt < 0 ? '' : lt < 0.5 ? '3' : lt < 1.0 ? '2' : lt < 1.5 ? '1' : '';
            const nt = lt < 0.5 ? lt : lt < 1.0 ? lt - 0.5 : lt - 1.0;
            const count = n ? `<g transform="translate(${W / 2} ${H * (port ? 0.22 : 0.3)}) scale(${r2(E.outBack(clamp(nt / 0.25), 2.5))})"><circle r="110" fill="#FBBF24" stroke="${N}" stroke-width="8"/><text y="52" font-family="Inter" font-weight="900" font-size="150" text-anchor="middle" fill="${N}">${n}</text></g>` : '';
            const xpBar = t < 2.8 ? Wd.xpBar(W / 2 - (port ? 280 : 300), H * (port ? 0.2 : 0.22), port ? 560 : 600, lerp(0.8, 1, E.outCubic(prog(t, 0.2, 1.0))), { h: 44, label: '' }) : '';
            const world = F30.morning(W, H, t, gy, { trees: false }) + Wd.smoke(W / 2, gy - 10, port ? 360 : 420, prog(lt, 1.6, 3)) +
                ship(W / 2, shipY, sh, { build: 1, legs, flame, t, face: { mood: lt > 1.6 ? 'happy' : 'smile', blink: blink(t, 5) } }) + crowd(0) + crowd(1) + (t < 1.6 ? Wd.confetti(W, H, t, 0.4, 30) : '');
            return cam(world, W, H, { shake, t, y: lerp(H / 2 + 60, H / 2, E.inOut(prog(t, 0, 2))) }) + xpBar + count;
        },
    },
    // 11 · Mười chặng hệ Mặt Trời, Mặt Trăng, Sao Hỏa
    {
        id: 'c11', dur: 7, in: 'fade', music: { space: 1 },
        lines: [
            { t0: 0.3, t1: 1.8, who: 'chip', vi: 'Mười chặng, đúng thứ tự,', en: 'Ten stages, in order,' },
            { t0: 1.9, t1: 3.5, who: 'chip', vi: 'đúng vị trí thật của các hành tinh.', en: "at the planets' real positions." },
            { t0: 3.7, t1: 6.9, who: 'chip', vi: 'Mặt Trăng nhẹ lắm, chỉ bằng một phần sáu Trái Đất!', en: 'The Moon pulls only a sixth as hard as Earth!' },
        ],
        labels: [info(0.2, 3.5, '10 chặng Hệ Mặt Trời', '10 stages of the Solar System'), info(3.6, 5.3, 'Trọng lực ≈ 1/6 Trái Đất', 'Gravity ≈ 1/6 of Earth'), soon(5.4, 7, '9KCar · Sắp ra mắt', '9KCar · Coming soon')],
        draw(t, ctx) {
            const { W, H } = ctx;
            const port = isPort(ctx);
            if (t < 3.5) {
                const u = port ? 84 : 84;
                const cx = W / 2, cy = port ? H * 0.38 : H * 0.52;
                const map = P.solarMap(cx, cy, u, t, { route: E.inOut(prog(t, 0.3, 3.2)), lang: ctx.lang });
                const e = map.pos.earth, m = map.pos.moon;
                const q = E.inOut(prog(t, 0.4, 1.6));
                const sp = [lerp(e[0], m[0], q), lerp(e[1], m[1], q) - Math.sin(q * Math.PI) * 30];
                const icon = `<g transform="translate(${r1(sp[0])} ${r1(sp[1])}) rotate(40)">${ship(0, 0, 90, { build: 1, legs: 0, flame: q < 1 ? 0.8 : 0, t })}</g>`;
                const z = port ? lerp(1.0, 1.04, t / 3.5) : lerp(1.04, 1.1, t / 3.5);
                return Wd.space(W, H, t) + cam(map.svg + icon, W, H, { x: cx, y: cy, z });
            }
            if (t < 5.3) {
                // Mặt Trăng: đáp bằng chân lò xo, nảy cao và chậm (trọng lực yếu)
                const lt = t - 3.5;
                const gy = H * (port ? 0.62 : 0.84);
                const land = E.outCubic(prog(lt, 0, 0.5));
                const b = lt > 0.5 ? Math.abs(Math.sin((lt - 0.5) * 2.6)) * 90 * Math.exp(-(lt - 0.5) * 1.2) : 0;
                const sh = port ? 560 : 520;
                const y = lerp(gy - 300, gy, land) - b;
                const squash = lt > 0.5 && b < 8 ? 0.94 : 1;
                return Wd.space(W, H, t) + Wd.earth(W * 0.78, H * (port ? 0.2 : 0.22), port ? 110 : 90, 0.4) + Wd.moonGround(W, H, gy) +
                    `<g transform="translate(${W / 2} ${r1(gy)}) scale(1 ${squash}) translate(${-W / 2} ${r1(-gy)})">${ship(W / 2, y, sh, { build: 1, legs: 1, flame: 1 - land, t, face: { mood: 'happy' } })}</g>` + `<rect width="${W}" height="${H}" fill="#fff" opacity="${r2(1 - prog(lt, 0, 0.2))}"/>`;
            }
            // Sao Hỏa: 9KCar lăn ra khỏi khoang
            const lt = t - 5.3;
            const gy = H * (port ? 0.62 : 0.84);
            const sh = port ? 600 : 560;
            const sx = port ? W * 0.3 : W * 0.3;
            const cw = port ? 380 : 420;
            const roll = E.outCubic(prog(lt, 0.15, 1.5));
            const carX = lerp(sx - cw * 0.1, sx + (port ? 300 : 520), roll), bob = Math.abs(Math.sin(lt * 18)) * 4 * (roll < 1 ? 1 : 0);
            const ramp = `<path d="M${r1(sx + 40)} ${r1(gy - 70)}L${r1(sx + 200)} ${r1(gy + 6)}" stroke="${N}" stroke-width="12" stroke-linecap="round"/><path d="M${r1(sx + 40)} ${r1(gy - 70)}L${r1(sx + 200)} ${r1(gy + 6)}" stroke="#CBD5E1" stroke-width="6" stroke-linecap="round"/>`;
            const dust = roll > 0.05 && roll < 1 ? Wd.smoke(carX - cw * 0.1, gy, 90, 0.5) : '';
            return P.mars(W, H, gy) + ship(sx, gy + 4, sh, { build: 1, legs: 1, t, pilot: false }) + ramp + dust +
                `<g transform="translate(${r1(carX - cw / 2)} ${r1(gy - cw * 0.74 - bob)})">${filmCar9k(cw)}</g>` + `<rect width="${W}" height="${H}" fill="#fff" opacity="${r2(1 - prog(lt, 0, 0.2))}"/>`;
        },
    },
    // 12 · Trái Đất mọc, tuyên ngôn
    {
        id: 'c12', dur: 7, in: 'fade', music: { calm: 1 },
        lines: [
            { t0: 0.3, t1: 2.3, who: 'vo', vi: 'Chung tay chăm sóc thế giới được trao tặng,', en: "Let's care for the world we were given," },
            { t0: 2.4, t1: 3.6, who: 'vo', vi: 'và thương yêu nhau.', en: 'and love one another.' },
            { t0: 3.8, t1: 6.9, who: 'vo', vi: 'Chơi để hiểu thế giới, sống để thương nhau.', en: 'Play to understand the world, live to love one another.', noBurn: true },
        ],
        labels: [{ t0: 3.8, t1: 7, vi: 'Chơi để hiểu thế giới, sống để thương nhau', en: 'Play to understand the world, live to love one another', kind: 'title', at: 'top' }],
        sfx: [{ t: 3.9, type: 'chime' }],
        draw(t, ctx) {
            const { W, H } = ctx;
            const port = isPort(ctx);
            const gy = H * (port ? 0.7 : 0.8);
            const earthY = lerp(gy + 60, gy - (port ? 190 : 230), E.outCubic(prog(t, 0, 5)));
            const sx = port ? W * 0.72 : W * 0.68;
            let o = Wd.space(W, H, t) + Wd.earth(port ? W * 0.3 : W * 0.3, earthY, port ? 170 : 160, 0.5 + t * 0.02) + Wd.moonGround(W, H, gy) +
                ship(sx, gy + 4, port ? 480 : 520, { build: 1, legs: 1, t, face: { mood: t > 2 ? 'happy' : 'smile', blink: blink(t, 8), look: [-3, -2] } });
            // ô tròn ghép hình: cả nhà ở Trái Đất ngước lên trời vẫy
            const pip = E.outBack(prog(t, 1.0, 1.6));
            if (pip > 0 && t < 6.6) {
                const pr = port ? 160 : 150, px = port ? W * 0.3 : W * 0.14 + 30, py = port ? H * 0.36 : H * 0.62 - 260;
                const inner = `<rect x="${px - pr}" y="${py - pr}" width="${pr * 2}" height="${pr * 2}" fill="#1E3A8A"/>${Array.from({ length: 10 }, (_, i) => Wd.sparkle(px - pr + Wd.rnd(i, 91) * pr * 2, py - pr + Wd.rnd(i, 92) * pr, 4 + 2 * Math.sin(t * 3 + i), 0.9)).join('')}<circle cx="${px + pr * 0.4}" cy="${py - pr * 0.5}" r="${r1(pr * 0.12)}" fill="#E5E7EB"/><path d="M${px - pr} ${py + pr * 0.4}Q${px} ${py + pr * 0.2} ${px + pr} ${py + pr * 0.4}V${py + pr}H${px - pr}Z" fill="#166534"/>` +
                    [['ba', -0.5], ['bo', -0.15], ['gai', 0.2], ['me', 0.5]].map(([k, dx], i) => person(px + dx * pr, py + pr * 0.75, pr * (FAM[k].kind === 'child' ? 0.75 : 0.95), t, { ...FAM[k], wave: true }, { seed: i + 10 })).join('');
                o += `<g transform="translate(${px} ${py}) scale(${r2(pip)}) translate(${-px} ${-py})"><defs><clipPath id="pip"><circle cx="${px}" cy="${py}" r="${pr}"/></clipPath></defs><g clip-path="url(#pip)">${inner}</g><circle cx="${px}" cy="${py}" r="${pr}" fill="none" stroke="#FBBF24" stroke-width="10"/></g>`;
            }
            return cam(o, W, H, { z: lerp(1.1, 1, E.inOut(prog(t, 0, 7))) });
        },
    },
    // 13 · Thẻ kết
    {
        id: 'c13', dur: 6, in: 'white', music: { end: 1 },
        lines: [{ t0: 0.6, t1: 5.8, who: 'chip', vi: 'Một chạm là chơi. Hẹn bạn ở game9k.com/chip!', en: 'One tap to play. See you at game9k.com/chip!', noBurn: true }],
        sfx: [{ t: 0.2, type: 'pop' }, { t: 0.35, type: 'sparkle' }],
        draw(t, ctx) {
            const { W, H, mode } = ctx;
            const port = isPort(ctx);
            let o = F30.endCard(W, H, mode, t, ctx.lang);
            const a = clamp((t - 1.2) * 2);
            o += `<text x="${W / 2}" y="${r1(port ? H * 0.8 : H * 0.88)}" opacity="${r2(a)}" font-family="Inter" font-weight="600" font-size="${port ? 40 : 34}" text-anchor="middle" fill="#475569">${ctx.lang === 'en' ? 'Game9K only brings what is truly good.' : 'Game9K chỉ đưa ra những gì thật tốt đẹp.'}</text>`;
            const j = hop(t, 0.7, 0.55, 60);
            const peek = E.outBack(prog(t, 0.5, 1.0));
            const sq = mode === 'sq';
            const cx = port ? W * 0.18 : sq ? W * 0.1 : W * 0.1, cf = port ? H * 0.98 : H * 1.0;
            o += `<g transform="translate(0 ${r1((1 - peek) * 300)})">${chip(cx, cf + j.y, port ? 300 : sq ? 200 : 330, t, { pose: 'wave', armR: waveArm(t), talk: ctx.talk(t), mood: ctx.talk(t) ? 'smile' : 'happy', sx: j.sx, sy: j.sy })}</g>`;
            return o;
        },
    },
];

module.exports = { id: '90s', title: 'Chip giới thiệu Game9K', bpm: 108, scenes };
