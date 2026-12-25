/**
 * 9KShip trong phim, tách riêng để thay hình sau khi PR #195 (nhánh claude/9kship-art) merge.
 *
 * Hướng đã duyệt: B "Tên lửa Chip" (thân kem, mũi cam, dải xanh có chữ 9K, cửa sổ tròn, ba vây,
 * ba chân đáp, thêm đường hàn và 2 cánh nhỏ phía trước).
 *   - Nếu tools/brand/9kship/ships.cjs có hàm filmShip (PR #195) thì dùng bản vẽ chính thức đó.
 *   - Nếu chưa có: hình tạm dưới đây, dựng từ tàu nháp của brand book (tools/brand/chipfox-brand/lib.cjs)
 *     cộng đường hàn và hai cánh nhỏ, có thêm tham số chuyển động (lắp dần, co chân, lửa rung).
 * Hộp 200 × 300, chân chạm y ≈ 288, như ship() của lib.cjs và filmShip() của #195.
 */
const path = require('path');
const fs = require('fs');
const { r1, E, prog, clamp, lerp } = require('./ease.cjs');
const { portrait } = require('./rig.cjs');
const L = require('../chipfox-brand/lib.cjs');
const { C, star } = L;

let official = null;
let officialMod = null;
const OFFICIAL = path.join(L.ROOT, 'tools/brand/9kship/ships.cjs');
try {
    if (fs.existsSync(OFFICIAL) && !process.env.CHIP_FILM_TEMP_SHIP) { officialMod = require(OFFICIAL); official = officialMod.filmShip || null; }
} catch (e) {
    official = null; // ships.cjs cần public/brand/chip-items (PR #195): thiếu thì dùng hình tạm
}

const ol = `stroke="${C.night}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
const hull = 'M100 22C128 46 140 92 140 140L140 214C140 230 128 240 100 240C72 240 60 230 60 214L60 140C60 92 72 46 100 22Z';
const lowerHull = 'M60 150L140 150L140 214C140 230 128 240 100 240C72 240 60 230 60 214Z';
const nose = 'M100 22C116 36 126 56 132 76L68 76C74 56 84 36 100 22Z';
const band = 'M60 170H140V196H60Z';

let n = 0;
/** Chữ 9K trắng trên dải xanh, lấy nguyên từ tàu nháp của lib.cjs. */
const LABEL = (() => {
    const s = L.ship({ stage: 'ready', pilot: false });
    const m = s.match(/<path d="[^"]+" fill="#fff"\/>/);
    return m ? m[0] : '';
})();

/** Đường hàn: hai mối ngang và chấm đinh tán, nét mảnh xanh đêm (hướng B). */
const welds = () => {
    const seam = (y, x0, x1) => `<path d="M${x0} ${y}H${x1}" stroke="${C.night}" stroke-width="2" opacity="0.55"/>` +
        Array.from({ length: 6 }, (_, i) => `<circle cx="${r1(x0 + 6 + ((x1 - x0 - 12) * i) / 5)}" cy="${y + 4.5}" r="1.5" fill="${C.night}" opacity="0.45"/>`).join('');
    return seam(112, 69, 131) + seam(150, 61, 139) + `<path d="M118 112V150M82 150V170M118 196V226" stroke="${C.night}" stroke-width="2" opacity="0.4"/>`;
};
/** Hai cánh nhỏ phía trước (canard), gắn ở thân ngay dưới mũi. */
const canards = () =>
    `<path d="M66 96L42 112L44 122L64 116Z" fill="${C.orange}" ${ol}/><path d="M134 96L158 112L156 122L136 116Z" fill="${C.orange}" ${ol}/>`;
const finL = `<path d="M62 188C44 198 36 218 38 236L62 226Z" fill="${C.orange}" ${ol}/>`;
const finR = `<path d="M138 188C156 198 164 218 162 236L138 226Z" fill="${C.orange}" ${ol}/>`;
const finC = `<path d="M100 214L94 246L106 246Z" fill="${C.orangeInk}" ${ol}/>`;

/** Chân đáp: k = 1 duỗi chạm đất, 0 thu gọn. */
function legs(k) {
    const fx = (a, b) => r1(lerp(a, b, k));
    const L1 = `M70 228L${fx(60, 46)} ${fx(248, 282)}`, R1 = `M130 228L${fx(140, 154)} ${fx(248, 282)}`, M1 = `M100 238L100 ${fx(248, 284)}`;
    const pads = k > 0.15 ? `<g fill="${C.blue}" ${ol} opacity="${r1(clamp((k - 0.15) / 0.3))}"><rect x="${fx(47, 34)}" y="${fx(244, 280)}" width="26" height="8" rx="4"/><rect x="${fx(127, 140)}" y="${fx(244, 280)}" width="26" height="8" rx="4"/><rect x="88" y="${fx(244, 282)}" width="24" height="8" rx="4"/></g>` : '';
    return `<g ${ol} fill="none"><path d="${L1}"/><path d="${R1}"/>${k > 0.3 ? `<path d="${M1}"/>` : ''}</g>${pads}`;
}
/** Lửa: f 0–1 độ dài, t để rung. */
function flame(f, t) {
    if (f <= 0.02) return '';
    const j = 1 + 0.08 * Math.sin(t * 47) + 0.05 * Math.sin(t * 83);
    const L1 = 240 + 72 * f * j, L2 = 244 + 42 * f * j;
    return `<path d="M80 240Q100 ${r1(L1)} 120 240Q110 252 100 248Q90 252 80 240Z" fill="${C.coral}" ${ol}/><path d="M88 244Q100 ${r1(L2)} 112 244Q100 252 88 244Z" fill="${C.gold}"/>`;
}
function porthole(pilot, face) {
    const id = `cfph${++n}`;
    const inside = pilot ? `<clipPath id="${id}"><circle cx="100" cy="118" r="24"/></clipPath><g clip-path="url(#${id})"><g transform="translate(70 94) scale(${r1((60 / 144) * 1000) / 1000}) translate(-28 -2)">${portrait(face || {})}</g></g>` : '';
    return `<circle cx="100" cy="118" r="24" fill="${C.sky}"/>${inside}<path d="M86 104A18 18 0 0 1 104 98" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity="0.8"/><circle cx="100" cy="118" r="24" fill="none" stroke="${C.blue}" stroke-width="7"/><circle cx="100" cy="118" r="28" fill="none" stroke="${C.night}" stroke-width="3.2"/>`;
}
const tip = `<path d="M100 22L100 8" stroke="${C.night}" stroke-width="4" stroke-linecap="round"/><path d="${star(100, 7, 9)}" fill="${C.gold}" stroke="${C.night}" stroke-width="2" stroke-linejoin="round"/>`;
const shine = `<path d="M74 110C74 90 80 70 90 52" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity="0.7"/>`;
const scaffold = (a = 1) => `<g opacity="${r1(a)}"><g stroke="${C.blue}" stroke-width="5" stroke-linecap="round" fill="none"><path d="M30 288V60M170 288V60M30 100H170M30 160H170M30 220H170M30 100L170 160M170 100L30 160M30 220L170 160"/></g><g fill="${C.blue}"><rect x="20" y="284" width="160" height="8" rx="4"/></g></g>`;

/** Phóng một mảnh lên quanh tâm (cx, cy) theo tiến độ k (0 ẩn → 1 đủ, có nảy). */
const pop = (svg, k, cx, cy) => {
    if (k <= 0) return '';
    if (k >= 1) return svg;
    const s = E.outBack(k, 2.2);
    return `<g transform="translate(${cx} ${cy}) scale(${r1(s * 100) / 100}) translate(${-cx} ${-cy})" opacity="${r1(Math.min(1, k * 3))}">${svg}</g>`;
};

/**
 * 9KShip có chuyển động.
 *  build: 0–1 lắp dần (giàn giáo + nét đứt khi < 1); legs: 0–1; flame: 0–1; t: giây (lửa rung);
 *  pilot: Chip trong cửa sổ; face: tham số mặt Chip (blink, mood…).
 */
function filmShip9k({ build = 1, legs: lg = 1, flame: fl = 0, t = 0, pilot = true, face } = {}) {
    if (official) {
        if (build < 1 && officialMod) {
            // bản chính thức có 4 nấc lắp (1–4): đổi nấc kèm một cú nảy nhỏ cho mượt
            const k = Math.min(3.999, build * 4);
            const st = 1 + Math.floor(k), frac = k - Math.floor(k);
            const b = frac < 0.25 ? 1 + 0.06 * Math.sin((frac / 0.25) * Math.PI) : 1;
            const sc = 1.3;
            return `<g transform="translate(100 288) scale(${r1(b * 100) / 100}) translate(-100 -288)"><g transform="translate(${100 - 100 * sc} ${288 - officialMod.GROUND * sc}) scale(${sc})">${officialMod.ship('b', { stage: st, pose: 'build', site: false, scenery: false })}</g></g>`;
        }
        const stage = build < 1 ? 'half' : fl > 0.1 || lg < 0.5 ? 'flying' : 'ready';
        const jit = stage === 'flying' ? 1 + 0.015 * Math.sin(t * 47) : 1;
        return `<g transform="translate(100 240) scale(1 ${r1(jit * 1000) / 1000}) translate(-100 -240)">${official({ stage, pilot })}</g>`;
    }
    if (build >= 1) {
        return [
            flame(fl, t), legs(lg), finL, finR,
            `<path d="${hull}" fill="${C.cream}"/>`, `<path d="${nose}" fill="${C.orange}"/>`, `<path d="${band}" fill="${C.blue}"/>`,
            welds(), shine, `<path d="${hull}" fill="none" ${ol}/>`, `<path d="M68 76H132" ${ol}/>`, `<path d="${band}" fill="none" ${ol}/>`,
            LABEL, canards(), finC, tip, porthole(pilot, face),
        ].join('');
    }
    const k = (a) => prog(build, a, a + 0.12);
    const ghost = `<path d="${hull}" fill="none" stroke="${C.night}" stroke-width="3" stroke-dasharray="8 8" opacity="0.6"/>`;
    return [
        pop(legs(1), k(0.02), 100, 270),
        pop(finL + finR + finC, k(0.14), 100, 220),
        pop(`<path d="${lowerHull}" fill="${C.cream}" ${ol}/><path d="${band}" fill="${C.blue}" ${ol}/>${LABEL}`, k(0.28), 100, 195),
        pop(`<path d="M60 150L60 140C60 92 72 76 68 76L132 76C128 76 140 92 140 140L140 150Z" fill="${C.cream}" ${ol}/>${welds()}`, k(0.46), 100, 115),
        pop(canards(), k(0.6), 100, 108),
        pop(`<path d="${nose}" fill="${C.orange}" ${ol}/>`, k(0.72), 100, 50),
        pop(porthole(false) + tip, k(0.84), 100, 118),
        ghost,
        scaffold(1 - prog(build, 0.9, 1)),
    ].join('');
}

module.exports = { filmShip9k, usingOfficial: () => !!official };

/**
 * 9KCar trong phim. Hướng đã duyệt: A "Xe Bọ Dò Đường" (PR #195). Chưa merge thì dùng hình Chip lái
 * 9KCar đã duyệt ở PR #187 (docs/brand/chip-fox/chip-lai-9kcar.svg), nhúng nguyên. Hộp 200 × 156.
 */
let officialCar = null;
try {
    if (fs.existsSync(OFFICIAL) && !process.env.CHIP_FILM_TEMP_SHIP) {
        const m = require(OFFICIAL);
        if (m.vehicle && m.CARS) officialCar = () => m.vehicle(m.CARS.a || Object.values(m.CARS)[0]);
    }
} catch (e) {
    officialCar = null;
}
function filmCar9k(w) {
    if (officialCar) return `<svg width="${r1(w)}" height="${r1(w * 0.78)}" viewBox="0 50 200 156" overflow="visible">${officialCar()}</svg>`;
    return L.fox('chip-lai-9kcar', 0, 0, w);
}
module.exports.filmCar9k = filmCar9k;
