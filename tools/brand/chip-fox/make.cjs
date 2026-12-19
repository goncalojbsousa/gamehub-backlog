/**
 * Chíp the fox: Game9K's own mascot, drawn from scratch in code (docs/nghiep-vu/41).
 * No shape, path or colour is taken from the snow-plow game's "Kon-Chan" or from any other
 * character: a round chibi fox with big eyes that keep the old robot Chíp's star glint, a
 * Chíp-blue scarf with the brand's gold star pin, one fluffy tail, brown paws.
 *
 *   node tools/brand/chip-fox/make.cjs            → docs/brand/chip-fox/*.svg + public/brand/chip-fox/*.svg
 *   node tools/brand/chip-fox/make.cjs --board    → also docs/brand/chip-fox/board*.png (needs Playwright)
 */
const fs = require('fs');
const path = require('path');

const C = {
    orange: '#F97316', // fur
    shade: '#EA580C', // fur in shadow (ear backs, far side of the tail)
    cream: '#FFF7ED', // muzzle, belly, tail tip, ear insides
    brown: '#7C2D12', // ear tips, paws, chestnut ship cap
    blue: '#2563EB', // scarf, ship window ring (= "xanh Chíp" of the logo)
    gold: '#FBBF24', // star pin, eye glint, ship orbit ring
    coral: '#FB7185', // cheeks, mouth, flame
    night: '#1E1B4B', // outline, eyes, nose
};
const SW = 3.2; // outline width in a 200-unit box
const ol = `stroke="${C.night}" stroke-width="${SW}" stroke-linejoin="round" stroke-linecap="round"`;

/** Four-point star, the brand's "ngôi sao chạm". */
function star(x, y, r) {
    const k = r * 0.28;
    return `M${x} ${y - r}Q${x + k} ${y - k} ${x + r} ${y}Q${x + k} ${y + k} ${x} ${y + r}Q${x - k} ${y + k} ${x - r} ${y}Q${x - k} ${y - k} ${x} ${y - r}Z`;
}

// ---------------------------------------------------------------- head (centre ≈ 100, 80)
function ear(side) {
    // Base A (outer), B (inner), tip T. Mirrored for the right ear.
    const m = (x) => (side < 0 ? x : 200 - x);
    const A = [m(50), 70], B = [m(88), 42], T = [m(42), 10];
    const lerp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
    const a = lerp(T, A, 0.36), b = lerp(T, B, 0.36);
    const cx = (A[0] + B[0] + T[0]) / 3, cy = (A[1] + B[1] + T[1]) / 3;
    const shrink = (p, k) => [cx + (p[0] - cx) * k, cy + (p[1] - cy) * k + 4];
    const iA = shrink(A, 0.55), iB = shrink(B, 0.55), iT = shrink(T, 0.5);
    const P = (p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
    return [
        `<path d="M${P(A)}Q${P(lerp(A, T, 0.5))} ${P(T)}Q${P(lerp(B, T, 0.45))} ${P(B)}Z" fill="${C.orange}" ${ol}/>`,
        `<path d="M${P(iA)}Q${P(lerp(iA, iT, 0.5))} ${P(iT)}Q${P(lerp(iB, iT, 0.5))} ${P(iB)}Z" fill="${C.cream}"/>`,
        `<path d="M${P(a)}Q${P(lerp(a, T, 0.5))} ${P(T)}Q${P(lerp(b, T, 0.5))} ${P(b)}Q${P(lerp(a, b, 0.5).map((v, i) => v + (i ? 2 : 0)))} ${P(a)}Z" fill="${C.brown}" ${ol}/>`,
    ].join('');
}

function eyes(mood) {
    const L = 78, R = 122, Y = 82;
    if (mood === 'sleep') {
        return [L, R].map((x) => `<path d="M${x - 9} ${Y} Q${x} ${Y + 8} ${x + 9} ${Y}" stroke="${C.night}" stroke-width="4" fill="none" stroke-linecap="round"/>`).join('');
    }
    if (mood === 'happy') {
        return [L, R].map((x) => `<path d="M${x - 9} ${Y + 4} Q${x} ${Y - 9} ${x + 9} ${Y + 4}" stroke="${C.night}" stroke-width="4.6" fill="none" stroke-linecap="round"/>`).join('');
    }
    const up = mood === 'think';
    const big = mood === 'wow';
    const rx = big ? 10.5 : 9, ry = big ? 13 : 11.5;
    return [L, R]
        .map((x) => {
            const gx = x + (up ? 3.2 : 2.4), gy = Y - (up ? 5.5 : 4);
            return `<ellipse cx="${x}" cy="${Y}" rx="${rx}" ry="${ry}" fill="${C.night}"/><path d="${star(gx, gy, 4.2)}" fill="${C.gold}"/><circle cx="${x - 3.5}" cy="${Y + 5}" r="1.8" fill="#fff"/>`;
        })
        .join('');
}

function mouth(mood) {
    if (mood === 'happy' || mood === 'cheer') return `<path d="M91 107 Q100 120 109 107Z" fill="${C.coral}" stroke="${C.night}" stroke-width="2.4" stroke-linejoin="round"/>`;
    if (mood === 'wow') return `<ellipse cx="100" cy="111" rx="4.5" ry="5.5" fill="${C.coral}" stroke="${C.night}" stroke-width="2.4"/>`;
    if (mood === 'think') return `<path d="M94 109 Q100 106 106 109" stroke="${C.night}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
    if (mood === 'sleep') return `<path d="M96 108 Q100 111 104 108" stroke="${C.night}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
    return `<path d="M91 105 Q95.5 111 100 105 Q104.5 111 109 105" stroke="${C.night}" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
}

function head(mood = 'smile') {
    // Rounded head that widens into two soft cheek tufts; cream mask from the cheeks to the chin.
    const skull = `M100 30C142 30 162 56 162 82C162 94 157 102 150 107L163 118C146 126 124 130 100 130C76 130 54 126 37 118L50 107C43 102 38 94 38 82C38 56 58 30 100 30Z`;
    const mask = `M48 102C58 90 80 88 100 100C120 88 142 90 152 102C149 112 150 115 160 118C144 125 123 129 100 129C77 129 56 125 40 118C50 115 51 112 48 102Z`;
    return [
        ear(-1),
        ear(1),
        `<path d="${skull}" fill="${C.orange}"/>`,
        `<path d="${mask}" fill="${C.cream}"/>`,
        `<path d="${skull}" fill="none" ${ol}/>`,
        // cream brow spots: a little Game9K mark of their own, no other fox has them
        `<ellipse cx="80" cy="62" rx="6" ry="3.6" fill="${C.cream}" transform="rotate(-14 80 62)"/>`,
        `<ellipse cx="120" cy="62" rx="6" ry="3.6" fill="${C.cream}" transform="rotate(14 120 62)"/>`,
        eyes(mood),
        `<ellipse cx="60" cy="100" rx="7.5" ry="4.5" fill="${C.coral}" opacity="0.85"/>`,
        `<ellipse cx="140" cy="100" rx="7.5" ry="4.5" fill="${C.coral}" opacity="0.85"/>`,
        `<path d="M93 96Q100 92 107 96Q104 102 100 103Q96 102 93 96Z" fill="${C.night}"/>`,
        mood === 'cheer' ? mouth('cheer') : mouth(mood),
    ].join('');
}

// ---------------------------------------------------------------- scarf, body, limbs
function scarf({ tail = true } = {}) {
    return [
        tail ? `<path d="M124 130L138 166L124 170L114 136Z" fill="${C.blue}" ${ol}/>` : '',
        `<path d="M58 120Q100 140 142 120L144 133Q100 154 56 133Z" fill="${C.blue}" ${ol}/>`,
        `<path d="${star(80, 136, 7.5)}" fill="${C.gold}" stroke="${C.night}" stroke-width="1.8" stroke-linejoin="round"/>`,
    ].join('');
}

function limb(x1, y1, x2, y2, cx, cy) {
    const d = cx === undefined ? `M${x1} ${y1}L${x2} ${y2}` : `M${x1} ${y1}Q${cx} ${cy} ${x2} ${y2}`;
    return `<path d="${d}" stroke="${C.night}" stroke-width="${15 + SW * 2}" stroke-linecap="round" fill="none"/><path d="${d}" stroke="${C.orange}" stroke-width="15" stroke-linecap="round" fill="none"/><circle cx="${x2}" cy="${y2}" r="8.6" fill="${C.brown}" ${ol}/>`;
}

function tailShape() {
    // One big fluffy tail, behind the body on the viewer's right, tip curling up.
    const body = `M118 172C150 182 186 162 186 124C186 106 176 94 166 96C158 98 158 108 162 118C166 138 150 156 122 158Z`;
    const tip = `M186 124C186 106 176 94 166 96C158 98 158 108 162 118C168 116 176 116 186 124Z`;
    return `<path d="${body}" fill="${C.orange}" ${ol}/><path d="${tip}" fill="${C.cream}" ${ol}/>`;
}

const ARMS = {
    stand: [limb(74, 144, 66, 172), limb(126, 144, 134, 172)],
    wave: [limb(74, 144, 66, 172), limb(128, 140, 166, 104, 152, 134)],
    point: [limb(74, 144, 66, 172), limb(128, 142, 178, 136, 150, 146)],
    cheer: [limb(72, 140, 34, 102, 48, 132), limb(128, 140, 166, 102, 152, 132)],
    think: [limb(74, 144, 66, 172), limb(126, 144, 136, 116, 146, 150)],
};

function body(pose) {
    const legs =
        pose === 'sleep'
            ? ''
            : pose === 'cheer'
              ? `${limb(88, 170, 78, 190)}${limb(112, 170, 122, 190)}`
              : `${limb(88, 170, 86, 190)}${limb(112, 170, 114, 190)}`;
    return [
        legs,
        `<ellipse cx="100" cy="156" rx="34" ry="30" fill="${C.orange}" ${ol}/>`,
        `<ellipse cx="100" cy="162" rx="20" ry="21" fill="${C.cream}"/>`,
    ].join('');
}

function extras(pose) {
    if (pose === 'wave') return `<g stroke="${C.gold}" stroke-width="4" stroke-linecap="round" fill="none"><path d="M178 86q6 6 6 14"/><path d="M184 76q10 9 10 24"/></g>`;
    if (pose === 'cheer') return `<path d="${star(24, 80, 9)}" fill="${C.gold}"/><path d="${star(178, 78, 8)}" fill="${C.gold}"/><path d="${star(160, 34, 6)}" fill="${C.gold}"/>`;
    if (pose === 'think') return `<circle cx="160" cy="58" r="4" fill="${C.blue}"/><circle cx="172" cy="44" r="6" fill="${C.blue}"/><circle cx="186" cy="26" r="8" fill="${C.blue}"/>`;
    if (pose === 'sleep') return `<g fill="${C.blue}" font-family="Arial Rounded MT Bold,Arial,sans-serif" font-weight="800"><text x="150" y="46" font-size="22">z</text><text x="166" y="28" font-size="16">z</text></g>`;
    if (pose === 'point') return `<path d="${star(194, 136, 5)}" fill="${C.gold}"/>`;
    return '';
}

/** The whole fox in a 200 × 200 box. */
function fox(pose = 'stand', mood) {
    const face = mood || { stand: 'smile', wave: 'happy', point: 'smile', cheer: 'cheer', think: 'think', sleep: 'sleep' }[pose];
    if (pose === 'sleep') {
        // Sitting, head tipped, tail wrapped round the front like a blanket.
        return `<g transform="translate(0 10)">${[
            body('sleep'),
            `<g transform="rotate(-10 100 130)">${head('sleep')}${scarf({ tail: false })}</g>`,
            `<path d="M40 180C46 158 82 156 112 166C140 174 166 170 176 156C182 170 170 194 132 194C90 196 50 196 40 180Z" fill="${C.orange}" ${ol}/>`,
            `<path d="M40 180C42 170 52 164 64 166C58 174 56 184 60 194C48 192 40 188 40 180Z" fill="${C.cream}" ${ol}/>`,
        ].join('')}</g>${extras('sleep')}`;
    }
    const [armBack, armFront] = ARMS[pose];
    return [tailShape(), armBack, body(pose), scarf(), head(face), armFront, extras(pose)].join('');
}

function portrait(mood = 'smile') {
    return `${scarf({ tail: false })}${head(mood)}`;
}

// ---------------------------------------------------------------- the ship "Hạt Dẻ"
/**
 * A chestnut-shaped capsule: glossy brown cap, pale base (as a real chestnut), Chíp-blue
 * window ring, the old robot Chíp's gold orbit ring round its middle and gold star on the
 * antenna. `stage` 1 = still being built on Earth (no ring, scaffold), ≥2 = flying.
 */
function ship({ pilot = true, flying = true, built = true, mood = 'happy' } = {}) {
    const hull = `M100 26C112 26 116 36 120 44C158 56 176 92 170 126C164 162 136 182 100 182C64 182 36 162 30 126C24 92 42 56 80 44C84 36 88 26 100 26Z`;
    const base = `M34 140C48 150 74 156 100 156C126 156 152 150 166 140C158 166 132 182 100 182C68 182 42 166 34 140Z`;
    const ringBack = `<path d="M10 136A92 22 0 0 1 190 136" transform="rotate(-8 100 136)" stroke="${C.gold}" stroke-width="7" fill="none" stroke-linecap="round"/>`;
    const ringFront = `<g transform="rotate(-8 100 136)"><path d="M190 136A92 22 0 0 1 10 136" stroke="${C.night}" stroke-width="${7 + SW * 2}" fill="none" stroke-linecap="round"/><path d="M190 136A92 22 0 0 1 10 136" stroke="${C.gold}" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="52" cy="155" r="5" fill="${C.cream}" ${ol}/><circle cx="148" cy="156" r="5" fill="${C.cream}" ${ol}/></g>`;
    const flame = flying
        ? `<path d="M84 178Q100 214 116 178Q108 186 100 184Q92 186 84 178Z" fill="${C.coral}" ${ol}/><path d="M92 182Q100 202 108 182Q100 186 92 182Z" fill="${C.gold}"/>`
        : `<path d="M60 168L48 194M140 168L152 194M100 182L100 196" stroke="${C.blue}" stroke-width="5" stroke-linecap="round"/><path d="M40 194H60M140 194H160M92 196H108" stroke="${C.blue}" stroke-width="5" stroke-linecap="round"/>`;
    const window = pilot
        ? `<clipPath id="win"><circle cx="100" cy="104" r="36"/></clipPath><circle cx="100" cy="104" r="36" fill="#DBEAFE"/><g clip-path="url(#win)"><g transform="translate(46 74) scale(0.54)">${portrait(mood)}</g></g><path d="M78 84A30 30 0 0 1 104 74" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity="0.8"/>`
        : `<circle cx="100" cy="104" r="36" fill="#DBEAFE"/><path d="M78 84A30 30 0 0 1 104 74" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity="0.9"/>`;
    return [
        built ? ringBack : '',
        flame,
        `<path d="${hull}" fill="${C.brown}"/>`,
        `<path d="${base}" fill="${C.cream}"/>`,
        `<path d="M56 64C64 56 76 52 84 52" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity="0.35"/>`,
        `<path d="${hull}" fill="none" ${ol}/>`,
        `<path d="M100 26L100 12" stroke="${C.night}" stroke-width="4" stroke-linecap="round"/>`,
        `<path d="${star(100, 9, 8)}" fill="${C.gold}" stroke="${C.night}" stroke-width="1.8" stroke-linejoin="round"/>`,
        window,
        `<circle cx="100" cy="104" r="36" fill="none" stroke="${C.blue}" stroke-width="8"/>`,
        `<circle cx="100" cy="104" r="40.5" fill="none" stroke="${C.night}" stroke-width="${SW}"/>`,
        built
            ? ringFront
            : `<g transform="rotate(-8 100 136)"><path d="M190 136A92 22 0 0 1 10 136" stroke="${C.gold}" stroke-width="4" fill="none" stroke-dasharray="6 9" stroke-linecap="round"/></g>`,
    ].join('');
}

/** Chíp beside the half-built ship on a slice of Earth (stage 1). */
function earthScene() {
    return [
        `<path d="M-10 200C10 168 190 168 210 200Z" fill="#22C55E"/>`,
        `<path d="M-10 200C10 176 60 172 90 176C70 186 60 194 58 200Z" fill="#3B82F6"/>`,
        `<path d="M-10 200C10 168 190 168 210 200" fill="none" ${ol}/>`,
        `<g transform="translate(86 30) scale(0.66)">${ship({ pilot: false, flying: false, built: false })}</g>`,
        `<g transform="translate(-6 42) scale(0.7)">${fox('wave')}</g>`,
    ].join('');
}

// ---------------------------------------------------------------- files
const svgDoc = (inner, { box = '0 0 200 200', size = 400, title } = {}) =>
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" width="${size}" height="${size}"${title ? ` role="img" aria-label="${title}"` : ''}>${inner}</svg>\n`;

const files = {
    'chip-chan-dung.svg': svgDoc(portrait('smile'), { box: '28 2 144 144', title: 'Chíp' }),
    'chip-toan-than.svg': svgDoc(fox('stand'), { box: '6 0 196 206', title: 'Chíp' }),
    'chip-vay-tay.svg': svgDoc(fox('wave'), { box: '6 0 196 206', title: 'Chíp vẫy tay' }),
    'chip-chi-duong.svg': svgDoc(fox('point'), { box: '6 0 196 206', title: 'Chíp chỉ đường' }),
    'chip-vui-mung.svg': svgDoc(fox('cheer'), { box: '6 0 196 206', title: 'Chíp vui mừng' }),
    'chip-suy-nghi.svg': svgDoc(fox('think'), { box: '6 0 196 206', title: 'Chíp suy nghĩ' }),
    'chip-ngu.svg': svgDoc(fox('sleep'), { box: '6 0 196 206', title: 'Chíp ngủ' }),
    'tau-hat-de.svg': svgDoc(ship({ pilot: false }), { box: '0 0 200 216', title: 'Tàu Hạt Dẻ' }),
    'chip-trong-tau.svg': svgDoc(ship({ pilot: true }), { box: '0 0 200 216', title: 'Chíp trong tàu Hạt Dẻ' }),
    'chip-dong-tau.svg': svgDoc(earthScene(), { box: '0 0 200 200', title: 'Chíp đang đóng tàu trên Trái Đất' }),
};

const ROOT = path.join(__dirname, '..', '..', '..');
const DOCS = path.join(ROOT, 'docs/brand/chip-fox');
const PUB = path.join(ROOT, 'public/brand/chip-fox');
fs.mkdirSync(DOCS, { recursive: true });
fs.mkdirSync(PUB, { recursive: true });
for (const [n, c] of Object.entries(files)) fs.writeFileSync(path.join(DOCS, n), c);
// Only the two pictures the home-card prototype shows are served (no title: the card has its own text).
fs.writeFileSync(path.join(PUB, 'the-tram-1.svg'), svgDoc(earthScene(), { size: 56 }));
fs.writeFileSync(path.join(PUB, 'the-dang-bay.svg'), svgDoc(ship({ pilot: true }), { box: '0 0 200 216', size: 56 }));
console.log(`wrote ${Object.keys(files).length} files to ${path.relative(ROOT, DOCS)} and 2 to ${path.relative(ROOT, PUB)}`);

module.exports = { files, C };

if (process.argv.includes('--board')) require('./board.cjs')(files, C, DOCS);
