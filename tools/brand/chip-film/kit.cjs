/**
 * Bộ công cụ dàn cảnh: đặt Chip, người, tàu; máy quay (đẩy, lia, rung); Chip "sống" (thở, chớp
 * mắt, đuôi và khăn đung đưa) để không khung nào đứng im như slideshow.
 */
const { r1, r2, wave, blink, hop, E, prog, clamp, lerp, keys } = require('./ease.cjs');
const { rig, portrait, member, ARM, armMix, sleeping } = require('./rig.cjs');
const { filmShip9k } = require('./ship.cjs');
const L = require('../chipfox-brand/lib.cjs');

/** Chip đứng, chân ở (cx, feetY), cao h px. o: tham số rig; tự thêm thở, chớp mắt, đuôi, khăn. */
function chip(cx, feetY, h, t, o = {}, { flip = false, seed = 1, idle = true } = {}) {
    const s = h / 200;
    const life = idle ? {
        blink: o.mood === 'happy' || o.mood === 'cheer' ? 0 : blink(t, seed),
        tail: wave(t, 1.7, 9, seed) + (o.tail || 0),
        flutter: wave(t, 0.9, 7, seed) + (o.flutter || 0),
        sy: (o.sy || 1) * (1 + wave(t, 2.4, 0.012, seed)),
        sx: (o.sx || 1) * (1 - wave(t, 2.4, 0.008, seed)),
        earL: (o.earL || 0) + Math.max(0, wave(t, 3.1, 6, seed * 2) - 4) * 2,
        earR: (o.earR || 0) + Math.max(0, wave(t, 2.7, 6, seed * 3) - 4) * 2,
    } : {};
    const inner = rig({ ...o, ...life });
    const flipT = flip ? ' translate(200 0) scale(-1 1)' : '';
    return `<g transform="translate(${r1(cx - 100 * s)} ${r1(feetY - 198 * s)}) scale(${r2(s * 1000) / 1000})${flipT}">${inner}</g>`;
}
/** Thành viên họ nhà Cún (khách mời), cùng cách đặt như chip(). */
function cousin(id, cx, feetY, h, t, o = {}, { flip = false, seed = 2 } = {}) {
    const s = h / 200;
    const inner = member(id, { blink: blink(t, seed), tail: wave(t, 1.9, 8, seed), flutter: wave(t, 1, 6, seed), ...o });
    return `<g transform="translate(${r1(cx - 100 * s)} ${r1(feetY - 198 * s)}) scale(${r2(s * 1000) / 1000})${flip ? ' translate(200 0) scale(-1 1)' : ''}">${inner}</g>`;
}
/** Chip ngủ cuộn đuôi, chân ở (cx, feetY). */
function chipSleep(cx, feetY, h, t, o = {}) {
    const s = h / 200;
    return `<g transform="translate(${r1(cx - 100 * s)} ${r1(feetY - 198 * s)}) scale(${r2(s * 1000) / 1000})">${sleeping({ breathe: 0.5 + 0.5 * Math.sin(t * 2.2), ...o })}</g>`;
}
/** Vẫy tay: tay phải lắc giữa hai tư thế vẫy. */
const waveArm = (t, speed = 3.2) => armMix(ARM.waveR, ARM.waveR2, 0.5 + 0.5 * Math.sin(t * speed * Math.PI));
const waveArmL = (t, speed = 3.2) => armMix(ARM.waveL, ARM.waveL2, 0.5 + 0.5 * Math.sin(t * speed * Math.PI + 1));

/** Người hoạt hình tự vẽ (lib.cjs), chân ở (cx, feetY), cao h; nhún và lắc nhẹ. */
function person(cx, feetY, h, t, opts = {}, { bob = 1, seed = 0 } = {}) {
    const y = feetY - h - Math.abs(wave(t, 0.9, 5 * bob, seed));
    const rot = wave(t, 1.8, opts.wave ? 4 : 1.5, seed);
    return `<g transform="rotate(${r1(rot)} ${r1(cx)} ${r1(feetY)})">${L.placePerson(cx - h / 4, y, h, opts)}</g>`;
}

/** 9KShip, chân ở (cx, feetY), cao h (hộp 300). */
function ship(cx, feetY, h, o = {}, { rot = 0 } = {}) {
    const s = h / 300;
    return `<g transform="translate(${r1(cx)} ${r1(feetY)})${rot ? ` rotate(${r1(rot)})` : ''} scale(${r2(s * 1000) / 1000}) translate(-100 -288)">${filmShip9k(o)}</g>`;
}

/** Máy quay: nhìn vào (x, y) với độ phóng z, rung shake px. */
function cam(inner, W, H, { x = W / 2, y = H / 2, z = 1, r = 0, shake = 0, t = 0 } = {}) {
    const sx = shake ? Math.sin(t * 61) * shake + Math.sin(t * 37) * shake * 0.6 : 0;
    const sy = shake ? Math.cos(t * 53) * shake : 0;
    return `<g transform="translate(${r1(W / 2 + sx)} ${r1(H / 2 + sy)})${r ? ` rotate(${r1(r)})` : ''} scale(${r2(z * 1000) / 1000}) translate(${r1(-x)} ${r1(-y)})">${inner}</g>`;
}
/** Lớp parallax: dời theo máy quay với hệ số k (0 = đứng yên như bầu trời, 1 = như mặt đất). */
const para = (inner, dx, dy, k) => `<g transform="translate(${r1(dx * (1 - k))} ${r1(dy * (1 - k))})">${inner}</g>`;

module.exports = { chip, cousin, chipSleep, waveArm, waveArmL, person, ship, cam, para, ARM, armMix, hop, wave, blink, E, prog, clamp, lerp, keys, r1, r2, portrait };
