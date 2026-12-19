/**
 * Phim 30 giây "Cùng Chip đóng 9KShip" (kịch bản docs/video/10-chip-quang-cao-30s.md, đã duyệt
 * 19/12/2026). Mười cảnh, mỗi cảnh 3 giây. Bản 9:16 dàn lại cảnh 3, 5, 8 theo chiều dọc như ghi
 * chú của kịch bản (cả nhà dưới, giàn tàu trên; bạn bè vòng nhỏ hơn; Trái Đất dưới, Mặt Trăng trên).
 */
const K = require('./kit.cjs');
const Wd = require('./world.cjs');
const { chip, person, ship, cam, para, waveArm, waveArmL, ARM, armMix, hop, wave, blink, E, prog, clamp, lerp, keys, r1, r2 } = K;
const { star } = require('./rig.cjs');
const N = '#1E1B4B';
const SOON = { t0: 0, t1: 3, vi: '9KShip · Sắp ra mắt', en: '9KShip · Coming soon', kind: 'soon' };

/** Đồi cỏ buổi sáng dùng chung cho cảnh 1, 3, 6, 7 (có parallax theo máy). */
function morning(W, H, t, gy, { camX = 0, trees = true } = {}) {
    return Wd.skyDay(W, H) +
        para(Wd.sun(W * 0.84, H * 0.15, Math.min(W, H) * 0.07, t), camX, 0, 0.1) +
        para(Wd.clouds(W, H, t, { n: 4 }), camX, 0, 0.2) +
        Wd.birds(W, H, t, 3) +
        para(Wd.hill(W, H, gy - 90, '#86EFAC', { amp: 50, seed: 2 }), camX, 0, 0.5) +
        para(trees ? Wd.tree(W * 0.1, gy - 60, 0.9, t, { seed: 1 }) + Wd.tree(W * 0.9, gy - 70, 0.7, t, { col: '#15803D', seed: 3 }) : '', camX, 0, 0.5) +
        Wd.hill(W, H, gy, '#4ADE80', { amp: 18, seed: 5 }) +
        Wd.flowers(W, gy + 10, t, 16);
}

const scenes = [
    // 1 · Chào bạn
    {
        id: 's01', dur: 3, in: 'cut',
        lines: [{ t0: 0.3, t1: 2.85, who: 'chip', vi: 'Chào bạn! Mình là Chip.', en: "Hi! I'm Chip." }],
        sfx: [{ t: 0.15, type: 'birds' }, { t: 0.45, type: 'boing' }],
        music: { intro: 1 },
        draw(t, ctx) {
            const { W, H, mode } = ctx;
            const port = mode === 'port';
            const gy = H * (port ? 0.6 : 0.8);
            const h = port ? 560 : mode === 'sq' ? 440 : 520;
            const cx = port ? W * 0.42 : W * 0.38;
            const j = hop(t, 0.45, 0.55, 70);
            const world = morning(W, H, t, gy) +
                ship(port ? W * 0.78 : W * 0.74, gy + 6, port ? 640 : 720, { build: 0 }) +
                `<ellipse cx="${cx}" cy="${gy + 4}" rx="${r1(h * 0.28 * (1 - j.y / 400))}" ry="18" fill="${N}" opacity="0.15"/>` +
                chip(cx, gy + j.y, h, t, { pose: 'wave', armR: waveArm(t), talk: ctx.talk(t), mood: ctx.talk(t) ? 'smile' : 'happy', sx: j.sx, sy: j.sy });
            const z = lerp(1, 1.12, E.inOut(prog(t, 0, 3)));
            return cam(world, W, H, { x: lerp(W / 2, cx + 40, E.inOut(prog(t, 0, 3))), y: lerp(H / 2, gy - h * 0.55, E.inOut(prog(t, 0, 3))), z });
        },
    },
    // 2 · Mỗi ván game nhỏ
    {
        id: 's02', dur: 3, in: 'iris',
        lines: [{ t0: 0.15, t1: 2.9, who: 'vo', vi: 'Mỗi ván game nhỏ bạn chơi…', en: 'Every little game you play…' }],
        sfx: [{ t: 0.62, type: 'pop' }, { t: 1.0, type: 'whoosh' }, { t: 1.9, type: 'ting' }],
        draw(t, ctx) {
            const { W, H, mode } = ctx;
            const port = mode === 'port';
            const pw = port ? 440 : 430;
            const px = port ? W * 0.36 - pw / 2 : W * 0.36 - pw / 2, py = port ? H * 0.12 : H * 0.5 - pw;
            const press = keys(t, [[0, 0], [0.5, 0], [0.62, 1, E.outQuad], [0.85, 0]]);
            const tapX = px + pw * 0.5, tapY = py + pw * 0.95;
            const fly = E.inOut(prog(t, 0.75, 1.9));
            const chipX = port ? W * 0.74 : W * 0.76, chipFeet = port ? H * 0.62 : H * 0.9;
            const target = [chipX - (port ? 150 : 170), chipFeet - (port ? 420 : 470)];
            const piece = t < 0.75 ? '' : Wd.shipPiece(lerp(tapX, target[0], fly), lerp(tapY, target[1], fly) - Math.sin(fly * Math.PI) * 220, lerp(0.3, 1.1, fly), lerp(-30, 8, fly) + (t > 1.9 ? Math.sin((t - 1.9) * 6) * 4 * Math.exp(-(t - 1.9) * 2) : 0));
            const bg = `<rect width="${W}" height="${H}" fill="#F7F5F2"/>` + Array.from({ length: 30 }, (_, i) => Wd.sparkle(Wd.rnd(i, 3) * W, Wd.rnd(i, 4) * H, 6 + 4 * Math.sin(t * 2 + i), 0.35)).join('') +
                `<circle cx="${r1(px + pw / 2)}" cy="${r1(py + pw)}" r="${r1(pw * 1.05)}" fill="#DBEAFE"/>`;
            const phone = Wd.phoneFrame(px, py, pw, Wd.tilesGame(t, t > 0.6 && t < 1.2 ? 4 : -1), { tilt: wave(t, 3, 1.5) });
            const hand = Wd.finger(tapX + 10, tapY + 60 - press * 30 + (1 - E.outCubic(prog(t, 0, 0.5))) * 300, port ? 1.5 : 1.2, press);
            const ch = chip(chipX, chipFeet, port ? 400 : 560, t, { pose: 'point', armR: armMix(ARM.pointR, ARM.upR, E.inOut(prog(t, 0.8, 1.4))), flip: false, mood: t > 1.9 ? 'happy' : 'wow' }, { flip: true });
            return cam(bg + phone + Wd.tapRipple(tapX, tapY, pw * 0.5, prog(t, 0.6, 1.4), '#2563EB') + hand + ch + piece, W, H, { z: lerp(1.06, 1, E.outCubic(prog(t, 0, 1))), r: wave(t, 6, 0.6) });
        },
    },
    // 3 · Cả nhà góp mảnh đóng 9KShip
    {
        id: 's03', dur: 3, in: 'wipe',
        lines: [{ t0: 0.1, t1: 2.9, who: 'vo', vi: '…góp một mảnh để đóng 9KShip.', en: '…adds a piece to build the 9KShip.' }],
        labels: [SOON],
        sfx: [{ t: 1.0, type: 'ting', p: 0 }, { t: 1.55, type: 'ting', p: 2 }, { t: 2.1, type: 'ting', p: 4 }],
        draw(t, ctx) {
            const { W, H, mode } = ctx;
            const port = mode === 'port';
            const gy = H * (port ? 0.96 : 0.82);
            const build = lerp(0.25, 0.62, E.inOut(prog(t, 0.6, 2.4)));
            if (port) {
                const fam = Wd.sofa(W * 0.1, gy - 20, W * 0.8) +
                    person(W * 0.24, gy - 40, 330, t, { kind: 'elder', shirt: '#A78BFA', phone: true }, { seed: 1 }) +
                    person(W * 0.5, gy - 40, 360, t, { shirt: '#2563EB', phone: true }, { seed: 2 }) +
                    person(W * 0.76, gy - 20, 330, t, { kind: 'child', shirt: '#22C55E', hair: '#5B3A29', phone: true }, { seed: 3 });
                const shipY = H * 0.46;
                const stars = [0, 1, 2].map((i) => Wd.flyingStar([W * (0.3 + i * 0.26), gy - 260], [W * 0.5, shipY - 220], prog(t, 0.5 + i * 0.55, 1.05 + i * 0.55), 26, 120)).join('');
                const world = Wd.skyDay(W, H) + Wd.sun(W * 0.85, H * 0.08, 70, t) + Wd.clouds(W, H, t, { n: 3, y0: 0.05, y1: 0.2 }) + Wd.hill(W, H, gy - 300, '#86EFAC', { amp: 30 }) +
                    ship(W * 0.5, shipY + 40, 680, { build }) + Wd.hill(W, H, gy - 60, '#4ADE80', { amp: 12, seed: 4 }) + fam + stars +
                    Wd.xpBar(W * 0.14, H * 0.52, W * 0.62, lerp(0.3, 0.62, E.inOut(prog(t, 0.6, 2.6))), { h: 44 });
                return cam(world, W, H, { y: lerp(H * 0.56, H * 0.5, E.inOut(prog(t, 0, 3))), z: 1.02 });
            }
            const WW = W * 1.45;
            const fam = Wd.sofa(80, gy - 10, 640) +
                person(150, gy - 20, 360, t, { kind: 'elder', shirt: '#A78BFA', phone: true }, { seed: 1 }) +
                person(350, gy - 20, 380, t, { shirt: '#2563EB', phone: true }, { seed: 2 }) +
                person(560, gy, 380, t, { kind: 'child', shirt: '#22C55E', hair: '#5B3A29', phone: true }, { seed: 3 });
            const sx = WW * 0.74;
            const stars = [0, 1, 2].map((i) => Wd.flyingStar([180 + i * 200, gy - 220], [sx, gy - 420], prog(t, 0.45 + i * 0.55, 1.05 + i * 0.55), 24, 200)).join('');
            const camX = lerp(W * 0.5, WW - W * 0.5, E.inOut(prog(t, 0.7, 2.7)));
            const world = Wd.skyDay(WW, H) + para(Wd.sun(WW * 0.9, H * 0.14, 70, t), camX - W / 2, 0, 0.1) + para(Wd.clouds(WW, H, t, { n: 6 }), camX - W / 2, 0, 0.2) +
                Wd.hill(WW, H, gy - 90, '#86EFAC', { amp: 50, seed: 2 }) + Wd.tree(WW * 0.5, gy - 40, 1, t) + Wd.hill(WW, H, gy, '#4ADE80', { amp: 14, seed: 5 }) + Wd.flowers(WW, gy + 10, t, 20) +
                ship(sx, gy + 4, 700, { build }) + fam + stars +
                Wd.xpBar(sx - 260, H * 0.1, 520, lerp(0.3, 0.62, E.inOut(prog(t, 0.6, 2.6))), { h: 40 });
            return cam(world, W, H, { x: camX, y: H / 2 });
        },
    },
    // 4 · Chạm Chip để rủ người thân
    {
        id: 's04', dur: 3, in: 'fade',
        lines: [{ t0: 0.15, t1: 2.9, who: 'chip', vi: 'Chạm mình để rủ người thân nhé!', en: 'Tap me to invite your family!' }],
        labels: [SOON, { t0: 0.9, t1: 3, vi: 'Chạm NFC hoặc quét QR', en: 'Tap NFC or scan the QR', kind: 'info', at: 'bottom' }],
        sfx: [{ t: 0.8, type: 'beep' }, { t: 1.15, type: 'boing' }, { t: 1.75, type: 'pop' }],
        draw(t, ctx) {
            const { W, H, mode } = ctx;
            const port = mode === 'port';
            const pw = port ? 250 : mode === 'sq' ? 260 : 300;
            const meet = E.outBack(prog(t, 0.2, 0.8), 1.4);
            const cy = port ? H * 0.42 : H * 0.48;
            const gap = lerp(port ? 230 : mode === 'sq' ? 300 : 520, pw * 0.92, meet);
            const ax = W / 2 - gap - pw / 2 + pw / 2, bx = W / 2 + gap - pw / 2 + pw / 2;
            const tiltA = lerp(-6, 14, meet), tiltB = lerp(6, -14, meet);
            const glow = clamp(1 - Math.abs(t - 0.9) * 2);
            const screen = (who) => who
                ? `<rect width="100" height="200" fill="#EFF6FF"/><rect x="6" y="10" width="88" height="22" fill="#2563EB"/><text x="50" y="25" font-family="Inter" font-weight="800" font-size="8" text-anchor="middle" fill="#fff">${ctx.lang === 'en' ? 'Family group' : 'Nhóm gia đình'}</text>${[0, 1, 2].map((i) => `<circle cx="${30 + i * 20}" cy="60" r="8" fill="${['#A78BFA', '#22C55E', '#F97316'][i]}" stroke="${N}" stroke-width="1.2"/>`).join('')}<rect x="18" y="150" width="64" height="18" rx="9" fill="#FBBF24" stroke="${N}" stroke-width="1.2"/><text x="50" y="162" font-family="Inter" font-weight="800" font-size="7" text-anchor="middle" fill="${N}">${ctx.lang === 'en' ? 'Join' : 'Vào nhóm'}</text>`
                : `<rect width="100" height="200" fill="#EFF6FF"/>${Wd.qr(25, 60, 50)}<text x="50" y="140" font-family="Inter" font-weight="800" font-size="7" text-anchor="middle" fill="${N}">${ctx.lang === 'en' ? 'Scan to join' : 'Quét để vào nhóm'}</text>`;
            const phA = Wd.phoneFrame(ax - pw / 2 - pw * 0.5, cy - pw, pw, screen(0), { tilt: tiltA, glow });
            const phB = Wd.phoneFrame(bx - pw / 2 + pw * 0.5, cy - pw, pw, screen(1), { tilt: tiltB, glow });
            // Chip nhảy từ máy A sang máy B theo đường vòng
            const j = prog(t, 1.15, 1.75);
            const ah = port ? 260 : 300;
            const from = [ax - pw * 0.5 + 4, cy + pw * 0.5], to = [bx + pw * 0.5 - 4, cy + pw * 0.5];
            let chipX = lerp(from[0], to[0], E.inOut(j)), chipY = lerp(from[1], to[1], j) - Math.sin(j * Math.PI) * (port ? 220 : 260);
            const sq = t < 1.15 ? hop(t, 1.15, 0.6, 0) : hop(t, 1.75 - 0.6, 0.6, 0);
            const spin = j > 0 && j < 1 ? Math.sin(j * Math.PI) * -18 : 0;
            const ch = `<g transform="rotate(${r1(spin)} ${r1(chipX)} ${r1(chipY - ah / 2)})">${chip(chipX, chipY, ah, t, { pose: j > 0 && j < 1 ? 'cheer' : 'wave', armR: j > 0 && j < 1 ? undefined : waveArm(t), talk: ctx.talk(t), mood: 'happy', sx: sq.sx, sy: sq.sy, extras: false })}</g>`;
            const bg = `<rect width="${W}" height="${H}" fill="#1E1B4B"/>` + Wd.space(W, H, t, { n: 60 }) + `<circle cx="${W / 2}" cy="${cy}" r="${r1(Math.min(W, H) * 0.42)}" fill="#2563EB" opacity="0.25"/>`;
            const arc = j > 0 && j < 1 ? Array.from({ length: 14 }, (_, i) => { const q = i / 13; if (q > j) return ''; return `<circle cx="${r1(lerp(from[0], to[0], E.inOut(q)))}" cy="${r1(lerp(from[1], to[1], q) - Math.sin(q * Math.PI) * (port ? 220 : 260) - ah * 0.4)}" r="5" fill="#FBBF24" opacity="0.7"/>`; }).join('') : '';
            return bg + phA + phB + Wd.tapRipple(W / 2, cy, Math.min(W, H) * 0.45, prog(t, 0.75, 1.8)) + arc + ch;
        },
    },
    // 5 · Bạn bè cùng một tàu
    {
        id: 's05', dur: 3, in: 'fade',
        lines: [{ t0: 0.15, t1: 2.9, who: 'vo', vi: 'Bạn bè cũng lên cùng một tàu.', en: 'Friends join the same ship.' }],
        labels: [SOON],
        sfx: [{ t: 0.5, type: 'giggle' }, { t: 1.2, type: 'sparkle' }, { t: 1.9, type: 'boing' }],
        draw(t, ctx) {
            const { W, H, mode } = ctx;
            const port = mode === 'port';
            const cx = W / 2, cy = port ? H * 0.4 : H * 0.6;
            const rx = port ? 340 : 480, ry = port ? 150 : 150;
            const kids = [
                { shirt: '#F97316', hair: '#3F2A1D' }, { shirt: '#22C55E', hair: '#5B3A29' }, { shirt: '#A78BFA', hair: '#1F2937' }, { shirt: '#FB7185', hair: '#6B4226' },
            ];
            const rot = t * 0.35;
            const items = kids.map((k, i) => {
                const a = rot + (i / 4) * Math.PI * 2;
                const x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
                const sc = 0.8 + 0.2 * (Math.sin(a) + 1) / 2;
                return { y, svg: person(x, y + 120, 440 * sc, t, { kind: 'child', ...k, phone: true, wave: i % 2 === 0 }, { seed: i }) };
            });
            const j = hop(t, 1.3, 0.6, 90);
            const j2 = hop(t, 2.1, 0.5, 60);
            const jj = t < 2 ? j : j2;
            items.push({ y: cy, svg: chip(cx, cy + 120 + jj.y, port ? 300 : 320, t, { pose: 'cheer', sx: jj.sx, sy: jj.sy }) });
            items.sort((a, b) => a.y - b.y);
            const ground = `<rect x="-300" y="-300" width="${W + 600}" height="${H + 600}" fill="#7DD3FC"/>${Wd.hill(W, H, cy - ry - 160, '#4ADE80', { amp: 20, seed: 8 })}<ellipse cx="${cx}" cy="${cy + 120}" rx="${rx + 140}" ry="${ry + 70}" fill="#86EFAC" stroke="${N}" stroke-width="5"/>${Wd.flowers(W, cy - ry - 120, t, 18, 9)}`;
            const ring = Wd.tapRipple(cx, cy + 40, rx * 1.3, (t * 0.7) % 1, '#FBBF24');
            return cam(ground + ring + items.map((i) => i.svg).join(''), W, H, { x: cx, y: cy, z: lerp(1.08, 1, E.inOut(prog(t, 0, 3))), r: lerp(-2, 2, t / 3) });
        },
    },
    // 6 · 9KShip hoàn thiện
    {
        id: 's06', dur: 3, in: 'white',
        lines: [{ t0: 0.4, t1: 2.9, who: 'chip', vi: 'Xong rồi! 9KShip sẵn sàng.', en: 'Done! The 9KShip is ready.' }],
        labels: [SOON, { t0: 0.3, t1: 3, vi: 'XP nhóm 100%', en: 'Group XP 100%', kind: 'info', row: 1 }],
        sfx: [{ t: 0.3, type: 'tada' }, { t: 1.2, type: 'boing' }],
        draw(t, ctx) {
            const { W, H, mode } = ctx;
            const port = mode === 'port';
            const gy = H * (port ? 0.6 : 0.86);
            const sh = port ? 800 : 820;
            const sx = port ? W * 0.5 : W * 0.4;
            const j = hop(t, 1.2, 0.55, 110);
            const chipX = port ? W * 0.78 : W * 0.72;
            const world = morning(W, H, t, gy, { trees: false }) +
                `<ellipse cx="${sx}" cy="${gy}" rx="200" ry="24" fill="${N}" opacity="0.15"/>` +
                ship(sx, gy + 4, sh, { build: 1, pilot: false }) +
                Wd.sparkle(sx + 120, gy - sh * 0.7, 26 * (0.6 + 0.4 * Math.sin(t * 5)), 1) + Wd.sparkle(sx - 140, gy - sh * 0.45, 18 * (0.6 + 0.4 * Math.sin(t * 4 + 1)), 1) +
                chip(chipX, gy + j.y, port ? 380 : 420, t, { pose: 'cheer', talk: ctx.talk(t), mood: ctx.talk(t) ? 'smile' : 'cheer', sx: j.sx, sy: j.sy }) +
                Wd.confetti(W, H, t, 0.2, 50);
            return cam(world, W, H, { y: lerp(gy - 100, H / 2, E.inOut(prog(t, 0, 2.2))), z: lerp(1.15, 1, E.inOut(prog(t, 0, 2.2))) });
        },
    },
    // 7 · Ba, hai, một… bay nào!
    {
        id: 's07', dur: 3, in: 'cut',
        lines: [{ t0: 0.05, t1: 2.9, who: 'all', vi: 'Ba, hai, một… bay nào!', en: 'Three, two, one… lift off!' }],
        labels: [SOON],
        sfx: [{ t: 0.1, type: 'tick' }, { t: 0.5, type: 'tick' }, { t: 0.9, type: 'tick' }, { t: 1.3, type: 'rumble' }, { t: 1.9, type: 'whoosh' }],
        music: { lift: 1 },
        draw(t, ctx) {
            const { W, H, mode } = ctx;
            const port = mode === 'port';
            const gy = H * (port ? 0.64 : 0.86);
            const sh = port ? 700 : 640;
            const up = E.inCubic(prog(t, 1.55, 2.9));
            const shipY = gy + 4 - up * (H + sh) - (t > 1.4 ? Math.sin(t * 50) * 2 : 0);
            const legs = 1 - E.inOut(prog(t, 1.4, 1.8));
            const flame = clamp((t - 1.3) / 0.3) * (1 + up * 0.6);
            const shake = t > 1.3 && t < 2.4 ? 5 * (1 - prog(t, 1.9, 2.4)) : 0;
            const peopleL = port
                ? person(W * 0.12, gy + 20, 280, t, { kind: 'elder', shirt: '#A78BFA', wave: true }, { seed: 1 }) + person(W * 0.24, gy + 50, 220, t, { kind: 'child', shirt: '#22C55E', wave: true }, { seed: 2 })
                : person(W * 0.08, gy + 10, 340, t, { kind: 'elder', shirt: '#A78BFA', wave: true }, { seed: 1 }) + person(W * 0.17, gy + 10, 360, t, { shirt: '#2563EB', wave: true }, { seed: 2 }) + person(W * 0.25, gy + 20, 270, t, { kind: 'child', shirt: '#22C55E', wave: true }, { seed: 3 });
            const peopleR = port
                ? person(W * 0.88, gy + 20, 260, t, { kind: 'child', shirt: '#FB7185', wave: true }, { seed: 4 }) + person(W * 0.76, gy + 50, 240, t, { kind: 'child', shirt: '#F97316', wave: true }, { seed: 5 })
                : person(W * 0.76, gy + 20, 270, t, { kind: 'child', shirt: '#FB7185', wave: true }, { seed: 4 }) + person(W * 0.84, gy + 20, 270, t, { kind: 'child', shirt: '#F97316', wave: true }, { seed: 5 }) + person(W * 0.93, gy + 10, 350, t, { shirt: '#14B8A6', wave: true }, { seed: 6 });
            const n = t < 0.45 ? '3' : t < 0.85 ? '2' : t < 1.25 ? '1' : '';
            const nt = t < 0.45 ? t : t < 0.85 ? t - 0.45 : t - 0.85;
            const count = n ? `<g transform="translate(${W / 2} ${H * (port ? 0.22 : 0.22)}) scale(${r2(E.outBack(clamp(nt / 0.25), 2.5))})"><circle r="110" fill="#FBBF24" stroke="${N}" stroke-width="8"/><text y="52" font-family="Inter" font-weight="900" font-size="150" text-anchor="middle" fill="${N}">${n}</text></g>` : '';
            const world = morning(W, H, t, gy, { trees: false }) +
                Wd.smoke(W / 2, gy - 10, port ? 360 : 420, prog(t, 1.35, 2.6)) +
                ship(W / 2, shipY, sh, { build: 1, legs, flame, t, face: { mood: t > 1.4 ? 'happy' : 'wow', blink: blink(t, 4) } }) +
                peopleL + peopleR;
            return cam(world, W, H, { shake, t }) + count;
        },
    },
    // 8 · Tới Mặt Trăng
    {
        id: 's08', dur: 3, in: 'fade',
        lines: [{ t0: 0.1, t1: 2.9, who: 'vo', vi: 'Tới Mặt Trăng, cách khoảng 384.000 km.', en: 'Off to the Moon, about 384,000 km away.' }],
        labels: [SOON],
        music: { space: 1 },
        draw(t, ctx) {
            const { W, H, mode } = ctx;
            const port = mode === 'port';
            const p = E.inOut(prog(t, 0, 3));
            const er = lerp(port ? 230 : 220, port ? 150 : 140, p), mr = lerp(port ? 80 : 80, port ? 160 : 150, p);
            const E0 = port ? [W * 0.32, H * 0.56] : [W * 0.16, H * 0.74], M0 = port ? [W * 0.72, H * 0.2] : [W * 0.84, H * 0.26];
            const ctrl = port ? [W * 1.0, H * 0.42] : [W * 0.45, H * -0.05];
            const bez = (q) => [(1 - q) ** 2 * E0[0] + 2 * (1 - q) * q * ctrl[0] + q * q * M0[0], (1 - q) ** 2 * E0[1] + 2 * (1 - q) * q * ctrl[1] + q * q * M0[1]];
            const dots = Array.from({ length: 32 }, (_, i) => { const q = 0.12 + (i / 31) * 0.76; const [x, y] = bez(q); return `<circle cx="${r1(x)}" cy="${r1(y)}" r="5" fill="#FBBF24" opacity="${q < lerp(0.12, 0.86, p) ? 0.25 : 0.8}"/>`; }).join('');
            const q = lerp(0.14, 0.84, p);
            const [x, y] = bez(q), [x2, y2] = bez(q + 0.01);
            const ang = (Math.atan2(y2 - y, x2 - x) * 180) / Math.PI + 90;
            const sh = port ? 220 : 190;
            const s = ship(0, 0, sh, { build: 1, legs: 0, flame: 0.9, t, face: { mood: 'happy' } });
            const km = `<text x="${r1((E0[0] + M0[0]) / 2 + (port ? -150 : 0))}" y="${r1((E0[1] + M0[1]) / 2 + (port ? 0 : 110))}" font-family="Inter" font-weight="800" font-size="${port ? 46 : 40}" text-anchor="middle" fill="#FBBF24" opacity="${r2(clamp((t - 0.6) * 3))}">≈ 384.000 km</text>`;
            return Wd.space(W, H, t) + Wd.earth(E0[0], E0[1], er, t * 0.05) + Wd.moon(M0[0], M0[1], mr) + dots + km +
                `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(ang)}) translate(0 ${r1(sh * 0.45)})">${s}</g>`;
        },
    },
    // 9 · Trên Mặt Trăng, Trái Đất mọc
    {
        id: 's09', dur: 3, in: 'fade',
        lines: [{ t0: 0.2, t1: 2.95, who: 'vo', vi: 'Chơi để hiểu thế giới, sống để thương nhau.', en: 'Play to understand the world, live to love one another.', noBurn: true }],
        labels: [{ ...SOON, at: 'foot' }, { t0: 0.4, t1: 3, vi: 'Chơi để hiểu thế giới, sống để thương nhau', en: 'Play to understand the world, live to love one another', kind: 'title', at: 'top' }],
        sfx: [{ t: 1.0, type: 'chime' }],
        music: { calm: 1 },
        draw(t, ctx) {
            const { W, H, mode } = ctx;
            const port = mode === 'port';
            const gy = H * (port ? 0.76 : 0.8);
            const land = E.outCubic(prog(t, 0, 0.9));
            const bounce = t > 0.9 ? Math.abs(Math.sin((t - 0.9) * 9)) * 14 * Math.exp(-(t - 0.9) * 4) : 0;
            const sh = port ? 620 : 560;
            const sy = lerp(gy - 260, gy, land) - bounce;
            const earthY = lerp(gy - 40, gy - (port ? 260 : 200), E.outCubic(prog(t, 0, 3)));
            const world = Wd.space(W, H, t) + Wd.earth(port ? W * 0.3 : W * 0.24, earthY, port ? 160 : 140, 0.3 + t * 0.03) + Wd.moonGround(W, H, gy) +
                (t < 0.95 ? Wd.smoke(W * 0.62, gy, 200, prog(t, 0.6, 1.6) * 0.6) : Wd.smoke(W * 0.62, gy, 200, 0.4 + prog(t, 0.95, 2) * 0.6)) +
                ship(port ? W * 0.62 : W * 0.64, sy, sh, { build: 1, legs: 1, flame: 1 - land, t, face: { mood: t > 1.2 ? 'happy' : 'wow', blink: blink(t, 6) } });
            return cam(world, W, H, { y: H / 2, z: lerp(1.12, 1, E.inOut(prog(t, 0, 3))) });
        },
    },
    // 10 · Thẻ kết
    {
        id: 's10', dur: 3, in: 'white',
        lines: [{ t0: 0.3, t1: 2.95, who: 'vo', vi: 'Một chạm là chơi. game9k.com/chip', en: 'One tap to play. game9k.com/chip', noBurn: true }],
        sfx: [{ t: 0.2, type: 'pop' }, { t: 0.35, type: 'sparkle' }],
        music: { end: 1 },
        draw(t, ctx) {
            const { W, H, mode } = ctx;
            return endCard(W, H, mode, t, ctx.lang);
        },
    },
];

/** Thẻ kết: lockup ChipFox · Game9K (bản 9:16 xếp dọc), dòng "Một chạm là chơi · game9k.com/chip". */
function endCard(W, H, mode, t, lang, { tagline = true } = {}) {
    const port = mode === 'port';
    const k = E.outBack(prog(t, 0.1, 0.7), 1.8);
    const s = lerp(0.85, 1, k) + 0.01 * Math.sin(t * 3);
    let logos;
    if (port) {
        const a = Wd.brandLogo('logo-chipfox-sang', W / 2, H * 0.36, W * 0.78);
        const b = Wd.brandLogo('../../brand/live/logo-light', W / 2, H * 0.36 + a.h / 2 + 140, W * 0.5);
        logos = a.svg + `<path d="M${W * 0.3} ${r1(H * 0.36 + a.h / 2 + 40)}H${W * 0.7}" stroke="#CBD5E1" stroke-width="5" stroke-linecap="round"/>` + b.svg;
    } else {
        logos = Wd.brandLogo('lockup-game9k-sang', W / 2, H * (mode === 'sq' ? 0.4 : 0.4), mode === 'sq' ? W * 0.86 : W * 0.6).svg;
    }
    const tag = lang === 'en' ? 'One tap to play' : 'Một chạm là chơi';
    const ta = clamp((t - 0.6) * 3);
    const size = port ? 74 : 64;
    const ty = port ? H * 0.68 : H * 0.7;
    const text = tagline ? `<g opacity="${r2(ta)}" font-family="Inter" text-anchor="middle"><text x="${W / 2}" y="${r1(ty + (1 - ta) * 20)}" font-weight="800" font-size="${size}" fill="${N}">${tag}</text><text x="${W / 2}" y="${r1(ty + size * 1.3 + (1 - ta) * 20)}" font-weight="700" font-size="${size * 0.72}" fill="#2563EB">game9k.com/chip</text></g>` : '';
    const ring = Wd.tapRipple(W / 2, H * 0.4, Math.max(W, H) * 0.6, prog(t, 0.15, 1.3), '#FBBF24');
    const sparkles = [0, 1, 2, 3, 4, 5].map((i) => Wd.sparkle(W / 2 + Math.cos(i + t) * W * 0.4, H * 0.4 + Math.sin(i * 2 + t) * H * 0.25, 12 + 6 * Math.sin(t * 4 + i), clamp((t - 0.4) * 2) * 0.9)).join('');
    return `<rect width="${W}" height="${H}" fill="#FFFFFF"/>${ring}${sparkles}<g transform="translate(${W / 2} ${H * 0.4}) scale(${r2(s * 1000) / 1000}) translate(${-W / 2} ${-H * 0.4})" opacity="${r2(clamp(t * 6))}">${logos}</g>${text}`;
}

module.exports = { id: '30s', title: 'Cùng Chip đóng 9KShip', bpm: 112, scenes, endCard, morning };
