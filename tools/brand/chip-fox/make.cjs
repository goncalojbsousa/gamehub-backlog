/**
 * Chip the fox: Game9K's own mascot, drawn from scratch in code (docs/nghiep-vu/41).
 * No shape, path or colour is taken from the snow-plow game's "Kon-Chan" or from any other
 * character: a round chibi fox with big eyes that keep the old robot Chip's star glint, a
 * Chip-blue scarf with the brand's gold star pin, one fluffy tail, brown paws.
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
    blue: '#2563EB', // scarf, ship window ring (= "xanh Chip" of the logo)
    gold: '#FBBF24', // star pin, eye glint, ship orbit ring
    coral: '#FB7185', // cheeks, mouth, flame
    night: '#1E1B4B', // outline, eyes, nose
};
/** What changes between members of Chip's family (docs/nghiep-vu/42): fur and scarf colour. */
const F = { fur: C.orange, scarf: C.blue, mask: C.cream, eye: 1 };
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
        `<path d="M${P(A)}Q${P(lerp(A, T, 0.5))} ${P(T)}Q${P(lerp(B, T, 0.45))} ${P(B)}Z" fill="${F.fur}" ${ol}/>`,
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
    const rx = (big ? 10.5 : 9) * F.eye, ry = (big ? 13 : 11.5) * F.eye;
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
        `<path d="${skull}" fill="${F.fur}"/>`,
        `<path d="${mask}" fill="${F.mask}"/>`,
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
        tail ? `<path d="M124 130L138 166L124 170L114 136Z" fill="${F.scarf}" ${ol}/>` : '',
        `<path d="M58 120Q100 140 142 120L144 133Q100 154 56 133Z" fill="${F.scarf}" ${ol}/>`,
        `<path d="${star(80, 136, 7.5)}" fill="${C.gold}" stroke="${C.night}" stroke-width="1.8" stroke-linejoin="round"/>`,
    ].join('');
}

function limb(x1, y1, x2, y2, cx, cy) {
    const d = cx === undefined ? `M${x1} ${y1}L${x2} ${y2}` : `M${x1} ${y1}Q${cx} ${cy} ${x2} ${y2}`;
    return `<path d="${d}" stroke="${C.night}" stroke-width="${15 + SW * 2}" stroke-linecap="round" fill="none"/><path d="${d}" stroke="${F.fur}" stroke-width="15" stroke-linecap="round" fill="none"/><circle cx="${x2}" cy="${y2}" r="8.6" fill="${C.brown}" ${ol}/>`;
}

function tailShape() {
    // One big fluffy tail, behind the body on the viewer's right, tip curling up.
    const body = `M118 172C150 182 186 162 186 124C186 106 176 94 166 96C158 98 158 108 162 118C166 138 150 156 122 158Z`;
    const tip = `M186 124C186 106 176 94 166 96C158 98 158 108 162 118C168 116 176 116 186 124Z`;
    return `<path d="${body}" fill="${F.fur}" ${ol}/><path d="${tip}" fill="${C.cream}" ${ol}/>`;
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
        `<ellipse cx="100" cy="156" rx="34" ry="30" fill="${F.fur}" ${ol}/>`,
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
            `<path d="M40 180C46 158 82 156 112 166C140 174 166 170 176 156C182 170 170 194 132 194C90 196 50 196 40 180Z" fill="${F.fur}" ${ol}/>`,
            `<path d="M40 180C42 170 52 164 64 166C58 174 56 184 60 194C48 192 40 188 40 180Z" fill="${C.cream}" ${ol}/>`,
        ].join('')}</g>${extras('sleep')}`;
    }
    const [armBack, armFront] = ARMS[pose];
    return [tailShape(), armBack, body(pose), scarf(), head(face), armFront, extras(pose)].join('');
}

function portrait(mood = 'smile') {
    return `${scarf({ tail: false })}${head(mood)}`;
}

// ---------------------------------------------------------------- Chip's vehicles
const STEEL = '#E2E8F0', STEEL_DARK = '#CBD5E1', SLATE = '#64748B', GLASS = '#DBEAFE', SNOW = '#F8FAFC';
const label9k = (x, y, size, fill) =>
    `<text x="${x}" y="${y}" font-family="Arial Black,Arial,Helvetica,sans-serif" font-weight="900" font-size="${size}" text-anchor="middle" fill="${fill}">9K</text>`;
/** Chip's head and scarf, centred on (cx, cy) at scale k (for windows and driver's seats). */
const pilotHead = (cx, cy, k, mood = 'happy') => `<g transform="translate(${(cx - 100 * k).toFixed(1)} ${(cy - 80 * k).toFixed(1)}) scale(${k})">${portrait(mood)}</g>`;

/**
 * 9KShip: a short, chubby reusable rocket of Game9K's own design (inspiration: modern
 * reusable rockets, nothing copied): brushed-steel body, orange nose and band in Chip's
 * colour, "9K" on the side, one round porthole with Chip inside, three rounded blue fins
 * that double as landing legs, the brand's gold star on the nose.
 */
function ship9k({ pilot = true, flying = true, mood = 'happy' } = {}) {
    const body = `M100 12C126 26 140 64 140 112L140 158C140 170 124 178 100 178C76 178 60 170 60 158L60 112C60 64 74 26 100 12Z`;
    const flame = flying
        ? `<path d="M82 190Q100 238 118 190Q100 198 82 190Z" fill="${C.coral}" ${ol}/><path d="M90 192Q100 220 110 192Q100 196 90 192Z" fill="${C.gold}"/>`
        : `<ellipse cx="34" cy="186" rx="12" ry="4" fill="${C.night}"/><ellipse cx="166" cy="186" rx="12" ry="4" fill="${C.night}"/>`;
    const glass = `<circle cx="100" cy="84" r="24" fill="${GLASS}"/>`;
    const window = pilot
        ? `<clipPath id="port"><circle cx="100" cy="84" r="24"/></clipPath>${glass}<g clip-path="url(#port)">${pilotHead(100, 90, 0.36, mood)}</g>`
        : glass;
    return [
        flame,
        `<path d="M82 176L78 190L122 190L118 176Z" fill="${SLATE}" ${ol}/>`,
        `<path d="M62 126C44 138 34 160 32 184L62 168Z" fill="${C.blue}" ${ol}/>`,
        `<path d="M138 126C156 138 166 160 168 184L138 168Z" fill="${C.blue}" ${ol}/>`,
        `<path d="${body}" fill="${STEEL}"/>`,
        `<path d="M120 30C134 56 140 84 140 112L140 158C140 166 134 172 126 175C130 150 130 80 120 30Z" fill="${STEEL_DARK}"/>`,
        `<path d="M100 12C112 19 121 30 128 44C118 40 110 38 100 38C90 38 82 40 72 44C79 30 88 19 100 12Z" fill="${C.orange}"/>`,
        `<path d="M60 138Q100 146 140 138L140 150Q100 158 60 150Z" fill="${C.orange}"/>`,
        `<path d="M70 60C72 52 76 46 80 42" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity="0.8"/>`,
        `<path d="${body}" fill="none" ${ol}/>`,
        label9k(100, 132, 22, C.night),
        window,
        `<path d="M86 72A18 18 0 0 1 102 66" stroke="#fff" stroke-width="3.5" stroke-linecap="round" fill="none" opacity="0.9"/>`,
        `<circle cx="100" cy="84" r="24" fill="none" stroke="${C.blue}" stroke-width="6"/>`,
        `<circle cx="100" cy="84" r="27.5" fill="none" stroke="${C.night}" stroke-width="${SW}"/>`,
        `<path d="M95 152L105 152L104 188L96 188Z" fill="${C.blue}" ${ol}/>`,
        `<path d="M100 12L100 2" stroke="${C.night}" stroke-width="3.5" stroke-linecap="round"/>`,
        `<path d="${star(100, -2, 6.5)}" fill="${C.gold}" stroke="${C.night}" stroke-width="1.6" stroke-linejoin="round"/>`,
    ].join('');
}

/** 9KCar: Chip's little six-wheeled rover for the ground (Earth, then every landing). */
function car9k({ mood = 'happy' } = {}) {
    const wheel = (x, y, r, far) =>
        far ? `<circle cx="${x}" cy="${y}" r="${r}" fill="${SLATE}" ${ol}/>` : `<circle cx="${x}" cy="${y}" r="${r}" fill="${C.night}"/><circle cx="${x}" cy="${y}" r="${r * 0.42}" fill="${STEEL_DARK}"/>`;
    return [
        // far side: three wheels peeking out, so there are six in all
        wheel(88, 122, 15, true), wheel(144, 122, 15, true), wheel(196, 118, 13, true),
        // solar panel and antenna behind the seat
        `<path d="M150 70L152 50" stroke="${C.night}" stroke-width="4"/><path d="M128 50L182 42L184 52L130 60Z" fill="#1E3A8A" ${ol}/><path d="M146 48L148 58M164 45L166 55" stroke="${GLASS}" stroke-width="2"/>`,
        `<path d="M196 72L198 34" stroke="${C.night}" stroke-width="3.5" stroke-linecap="round"/><path d="${star(198, 30, 7)}" fill="${C.gold}" stroke="${C.night}" stroke-width="1.6" stroke-linejoin="round"/>`,
        // roll bar behind Chip
        `<path d="M50 74L56 34Q58 28 64 28L104 28Q110 28 112 34L116 74" stroke="${C.night}" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M50 74L56 34Q58 28 64 28L104 28Q110 28 112 34L116 74" stroke="${C.orange}" stroke-width="4" fill="none" stroke-linecap="round"/>`,
        pilotHead(84, 48, 0.42, mood),
        `<path d="M28 86Q28 72 42 72L178 72Q200 72 202 92L204 112Q204 124 192 124L40 124Q28 124 28 112Z" fill="${C.blue}"/>`,
        `<path d="M28 98H203V107H28Z" fill="${C.orange}"/>`,
        `<path d="M28 86Q28 72 42 72L178 72Q200 72 202 92L204 112Q204 124 192 124L40 124Q28 124 28 112Z" fill="none" ${ol}/>`,
        `<circle cx="196" cy="90" r="5" fill="${C.gold}" ${ol}/>`,
        label9k(160, 94, 17, '#fff'),
        // near side: three wheels
        wheel(58, 126, 19), wheel(114, 126, 19), wheel(170, 126, 19),
    ].join('');
}

/** The snow plough: a small tracked tractor with a gold blade. Game9K's own design, not the game's model. */
function plow9k({ mood = 'happy', pilot = true } = {}) {
    const flake = (x, y, r) => `<path d="M${x - r} ${y}H${x + r}M${x} ${y - r}V${y + r}M${x - r * 0.7} ${y - r * 0.7}L${x + r * 0.7} ${y + r * 0.7}M${x - r * 0.7} ${y + r * 0.7}L${x + r * 0.7} ${y - r * 0.7}" stroke="${C.blue}" stroke-width="2.2" stroke-linecap="round"/>`;
    return [
        // exhaust with a puff of steam
        `<path d="M178 82V44" stroke="${C.night}" stroke-width="9" stroke-linecap="round"/><path d="M178 82V44" stroke="${SLATE}" stroke-width="4" stroke-linecap="round"/><circle cx="184" cy="28" r="9" fill="${SNOW}" ${ol}/><circle cx="198" cy="18" r="6" fill="${SNOW}" ${ol}/>`,
        // Chip at the wheel; without him an empty seat back (the plow he has just jumped out of).
        pilot ? pilotHead(130, 50, 0.42, mood) : `<path d="M118 80L122 56Q123 52 128 52L140 52Q145 52 145 56L146 80Z" fill="${C.orange}" ${ol}/>`,
        // windscreen in front of Chip
        `<path d="M92 84L100 40L110 40L106 84Z" fill="${GLASS}" opacity="0.85" ${ol}/>`,
        `<path d="M62 84Q62 78 70 78L180 78Q190 78 190 88L190 124L62 124Z" fill="${C.blue}" ${ol}/>`,
        `<path d="M62 100H190V108H62Z" fill="${C.orange}"/>`,
        `<path d="M62 84Q62 78 70 78L180 78Q190 78 190 88L190 124L62 124Z" fill="none" ${ol}/>`,
        label9k(150, 98, 16, '#fff'),
        // tracks
        `<rect x="54" y="118" width="142" height="38" rx="19" fill="${C.night}"/>`,
        [72, 103, 134, 165].map((x) => `<circle cx="${x}" cy="137" r="10" fill="${STEEL_DARK}"/><circle cx="${x}" cy="137" r="3.5" fill="${C.night}"/>`).join(''),
        // blade arm and curved gold blade
        `<path d="M64 112L36 112" stroke="${C.night}" stroke-width="12" stroke-linecap="round"/><path d="M64 112L36 112" stroke="${SLATE}" stroke-width="6" stroke-linecap="round"/>`,
        `<path d="M44 72Q16 108 32 156L48 156Q34 110 58 76Z" fill="${C.gold}" ${ol}/>`,
        // snow pushed ahead
        `<path d="M-6 158Q-4 136 10 138Q14 124 26 132Q34 126 36 142Q40 150 34 158Z" fill="${SNOW}" ${ol}/>`,
        flake(14, 40, 7), flake(60, 22, 5), flake(212, 70, 6),
    ].join('');
}

/** Stage 1 on the home card: Chip in 9KCar on Earth, 9KShip waiting on its pad. */
function earthScene() {
    return [
        `<g transform="translate(116 10) scale(0.36)">${ship9k({ pilot: false, flying: false })}</g>`,
        `<path d="M-10 200C10 160 190 160 210 200Z" fill="#22C55E"/>`,
        `<path d="M-10 200C10 168 60 164 92 168C70 180 60 192 58 200Z" fill="#3B82F6"/>`,
        `<path d="M-10 200C10 160 190 160 210 200" fill="none" ${ol}/>`,
        `<g transform="translate(-14 50) scale(0.82)">${car9k()}</g>`,
    ].join('');
}

// ---------------------------------------------------------------- Chip's family (docs/nghiep-vu/42)
function accessory(kind, color) {
    const o = ol;
    switch (kind) {
        case 'glasses':
            return `<circle cx="78" cy="82" r="14" fill="#fff" fill-opacity="0.18" stroke="${color}" stroke-width="4"/><circle cx="122" cy="82" r="14" fill="#fff" fill-opacity="0.18" stroke="${color}" stroke-width="4"/><path d="M92 80Q100 74 108 80" stroke="${color}" stroke-width="4" fill="none"/>`;
        case 'beret':
            return `<path d="M56 46Q96 4 148 40Q142 54 100 52Q64 54 56 46Z" fill="${color}" ${o}/><circle cx="104" cy="16" r="5" fill="${color}" ${o}/>`;
        case 'hardhat':
            return `<path d="M62 48Q62 14 100 12Q138 14 138 48Z" fill="${color}" ${o}/><path d="M100 13V46" stroke="${C.night}" stroke-width="3"/><rect x="50" y="46" width="100" height="9" rx="4.5" fill="${color}" ${o}/>`;
        case 'cap':
            return `<path d="M62 48Q66 14 100 12Q134 14 138 48Z" fill="${color}" ${o}/><path d="M128 42Q160 36 172 50Q150 54 126 52Z" fill="${color}" ${o}/><circle cx="100" cy="13" r="4" fill="${C.cream}" ${o}/>`;
        case 'hairclip':
            return `<path d="${star(136, 40, 13)}" fill="${color}" stroke="${C.night}" stroke-width="2.4" stroke-linejoin="round"/>`;
        case 'beanie':
        case 'pompom':
            return `<path d="M58 54Q58 10 100 8Q142 10 142 54Z" fill="${color}" ${o}/><rect x="54" y="44" width="92" height="13" rx="6" fill="${color}" ${o}/><path d="M70 46V55M85 46V55M100 46V55M115 46V55M130 46V55" stroke="${C.night}" stroke-width="2" opacity="0.5"/>${kind === 'pompom' ? `<circle cx="100" cy="6" r="11" fill="${C.cream}" ${o}/>` : ''}`;
        case 'chef':
            return `<path d="M70 48V28Q54 14 72 6Q84 -8 102 2Q120 -8 132 8Q146 18 130 28V48Z" fill="#fff" ${o}/><path d="M70 40H130" stroke="${C.night}" stroke-width="2.4"/>`;
        case 'bow':
            return `<path d="M132 34L112 20L114 48Z" fill="${color}" ${o}/><path d="M132 34L152 20L150 48Z" fill="${color}" ${o}/><circle cx="132" cy="34" r="6" fill="${color}" ${o}/>`;
        default:
            return '';
    }
}

const FAMILY = [
    { id: 'ong-soi', slug: 'grandpa', name: 'Ông Sồi', elder: true, fur: '#FDBA74', scarf: '#16A34A', acc: 'glasses', accColor: C.night, gen: 1 },
    { id: 'ba-may', slug: 'grandma', name: 'Bà Mây', elder: true, fur: '#FDBA74', scarf: '#0EA5E9', acc: 'beret', accColor: '#0EA5E9', gen: 1 },
    { id: 'bo-oc', slug: 'dad', name: 'Bố Ốc', fur: C.orange, scarf: '#D97706', acc: 'hardhat', accColor: C.gold, gen: 2 },
    { id: 'me-gio', slug: 'mom', name: 'Mẹ Gió', fur: C.orange, scarf: '#EF4444', acc: 'cap', accColor: '#EF4444', gen: 2 },
    { id: 'anh-khoai', slug: 'brother-in-law', name: 'Anh Khoai', fur: '#EA580C', scarf: '#92400E', acc: 'chef', accColor: '#fff', gen: 3 },
    { id: 'chi-na', slug: 'sister', name: 'Chị Na', fur: '#FB923C', scarf: '#8B5CF6', acc: 'hairclip', accColor: '#8B5CF6', gen: 3 },
    { id: 'chip', slug: 'chip', name: 'Chip', fur: C.orange, scarf: C.blue, acc: null, gen: 3 },
    { id: 'em-dau', slug: 'brother', name: 'Em Đậu', fur: '#EA580C', scarf: '#14B8A6', acc: 'beanie', accColor: '#14B8A6', gen: 3 },
    { id: 'chau-tieu', slug: 'niece', name: 'Bé Tiêu', fur: C.orange, scarf: C.coral, acc: 'bow', accColor: C.coral, gen: 4 },
    { id: 'chau-mit', slug: 'nephew', name: 'Bé Mít', fur: '#FB923C', scarf: '#84CC16', acc: 'pompom', accColor: '#84CC16', gen: 4 },
];

function member(m, mood = 'smile') {
    const keep = { ...F };
    F.fur = m.fur;
    F.scarf = m.scarf;
    F.mask = m.elder ? '#FFFFFF' : C.cream;
    F.eye = m.gen === 4 ? 1.18 : 1;
    const tufts = m.elder
        ? `<path d="M40 118L30 104L48 106L40 92L56 100Z" fill="#fff" ${ol}/><path d="M160 118L170 104L152 106L160 92L144 100Z" fill="#fff" ${ol}/>`
        : '';
    const out = `${scarf({ tail: false })}${head(mood)}${tufts}${m.acc ? accessory(m.acc, m.accColor) : ''}`;
    Object.assign(F, keep);
    return out;
}

/** The family tree: four generations, couples joined by a line, children hanging below. */
function familyTree() {
    const pos = {
        'ong-soi': [340, 110], 'ba-may': [540, 110],
        'bo-oc': [440, 300], 'me-gio': [640, 300],
        'anh-khoai': [140, 490], 'chi-na': [340, 490], chip: [540, 490], 'em-dau': [740, 490],
        'chau-tieu': [180, 670], 'chau-mit': [300, 670],
    };
    const line = (d) => `<path d="${d}" stroke="#94A3B8" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
    const lines = [
        line('M340 110H540'), line('M440 110V300'),
        line('M440 300H640'), line('M540 300V400H340V490M540 400V490M540 400H740V490'),
        line('M140 490H340'), line('M240 490V590H180V670M240 590H300V670'),
    ].join('');
    const nodes = FAMILY.map((m) => {
        const [x, y] = pos[m.id];
        const young = m.gen === 4;
        const r = young ? 46 : 60, k = young ? 0.56 : 0.74;
        const ring = m.id === 'chip' ? C.gold : '#CBD5E1';
        return `<g><circle cx="${x}" cy="${y}" r="${r}" fill="#F1F5F9" stroke="${ring}" stroke-width="5"/><clipPath id="n-${m.id}"><circle cx="${x}" cy="${y}" r="${r - 2.5}"/></clipPath><g clip-path="url(#n-${m.id})"><g transform="translate(${(x - 100 * k).toFixed(1)} ${(y - 76 * k).toFixed(1)}) scale(${k})">${member(m)}</g></g><text x="${x}" y="${y + r + 26}" text-anchor="middle" font-family="system-ui,Arial,sans-serif" font-weight="700" font-size="21" fill="${C.night}" stroke="#fff" stroke-width="5" paint-order="stroke">${m.name}</text></g>`;
    }).join('');
    const gens = [['Đời 1 · Ông bà', 110], ['Đời 2 · Bố mẹ', 300], ['Đời 3 · Chip và anh chị em', 490], ['Đời 4 · Các cháu', 670]]
        .map(([t, y]) => `<text x="1056" y="${y + 6}" font-family="system-ui,Arial,sans-serif" font-size="17" fill="#64748B" text-anchor="end">${t}</text>`)
        .join('');
    return `<rect width="1080" height="770" rx="24" fill="#fff"/>${lines}${nodes}${gens}`;
}

// ---------------------------------------------------------------- Họ nhà Cún at play (/family hero)
/** A whole family member in a 200 × 200 box: Chip's body and pose, the member's fur, scarf, hat. */
function memberFox(m, pose = 'stand', mood) {
    const keep = { ...F };
    F.fur = m.fur;
    F.scarf = m.scarf;
    F.mask = m.elder ? '#FFFFFF' : C.cream;
    F.eye = m.gen === 4 ? 1.18 : 1;
    const face = mood || { stand: 'smile', wave: 'happy', point: 'smile', cheer: 'cheer', think: 'think' }[pose];
    const [armBack, armFront] = ARMS[pose];
    const tufts = m.elder
        ? `<path d="M40 118L30 104L48 106L40 92L56 100Z" fill="#fff" ${ol}/><path d="M160 118L170 104L152 106L160 92L144 100Z" fill="#fff" ${ol}/>`
        : '';
    const out = [tailShape(), armBack, body(pose), scarf(), head(face), tufts, m.acc ? accessory(m.acc, m.accColor) : '', armFront].join('');
    Object.assign(F, keep);
    return out;
}

/**
 * The /family hero (owner 20/12/2026): Họ nhà Cún playing outdoors on Earth, a kite, a ball, a
 * picnic. 1600 × 560, transparent sky (the page paints it), ground at the bottom. The middle
 * 700 units (450-1150) hold the ball game and the parents, so a phone that crops the sides
 * still shows the family together; the picnic and the kite fill a laptop's width.
 */
function familyPlay() {
    const by = Object.fromEntries(FAMILY.map((m) => [m.slug, m]));
    const GROUND = 520;
    /** A member standing with feet on y = ground, centred on x, scale k; flip mirrors them. */
    const put = (slug, x, k, pose, { ground = GROUND, flip = false, mood } = {}) => {
        const sx = flip ? -k : k;
        const tx = x - 100 * sx;
        return `<g transform="translate(${tx.toFixed(1)} ${(ground - 198 * k).toFixed(1)}) scale(${sx} ${k})">${memberFox(by[slug], pose, mood)}</g>`;
    };
    const tree = (x, y, s, tone = '#22C55E') =>
        `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-9 0L-7 -60H7L9 0Z" fill="#92400E" ${ol}/><circle cx="-26" cy="-70" r="30" fill="${tone}" ${ol}/><circle cx="26" cy="-72" r="30" fill="${tone}" ${ol}/><circle cx="0" cy="-104" r="38" fill="${tone}" ${ol}/><circle cx="-12" cy="-116" r="10" fill="#fff" opacity="0.25"/></g>`;
    const flower = (x, y, c) => `<g transform="translate(${x} ${y})"><circle cx="-5" r="4.5" fill="${c}"/><circle cx="5" r="4.5" fill="${c}"/><circle cy="-5" r="4.5" fill="${c}"/><circle cy="5" r="4.5" fill="${c}"/><circle r="3.2" fill="${C.gold}"/></g>`;
    const ball = (x, y, r) =>
        `<g transform="translate(${x} ${y})"><circle r="${r}" fill="#fff" ${ol}/><path d="M0 -${r * 0.42}L${r * 0.4} -${r * 0.13}L${r * 0.25} ${r * 0.34}H-${r * 0.25}L-${r * 0.4} -${r * 0.13}Z" fill="${C.night}"/><path d="M0 -${r * 0.42}V-${r}M${r * 0.4} -${r * 0.13}L${r * 0.95} -${r * 0.3}M${r * 0.25} ${r * 0.34}L${r * 0.6} ${r * 0.8}M-${r * 0.25} ${r * 0.34}L-${r * 0.6} ${r * 0.8}M-${r * 0.4} -${r * 0.13}L-${r * 0.95} -${r * 0.3}" stroke="${C.night}" stroke-width="2.4"/></g>`;
    // Chị Na's raised paw (wave pose, x 1385, scale 0.78, ground 530) in scene units.
    const kiteHand = [1385 - 78 + 166 * 0.78, 530 - 198 * 0.78 + 104 * 0.78];
    const kite = [1500, 110];
    const blanket = 'M150 500L430 486L470 540L120 556Z';
    return [
        // hills: far, near, ground
        `<path d="M-20 420C160 330 360 330 560 400C740 340 940 320 1120 380C1300 320 1480 330 1620 380V560H-20Z" fill="#86EFAC" ${ol}/>`,
        tree(90, 418, 0.9, '#16A34A'), tree(1560, 410, 0.9, '#16A34A'), tree(1150, 392, 0.6, '#16A34A'),
        `<path d="M-20 470C260 430 520 440 800 462C1080 440 1360 430 1620 460V560H-20Z" fill="#4ADE80" ${ol}/>`,
        // a little path across the grass
        `<path d="M700 560C720 520 860 500 980 488C1060 480 1120 470 1150 462" stroke="#FDE68A" stroke-width="26" fill="none" stroke-linecap="round" opacity="0.9"/>`,
        // flowers
        [[60, 520, C.coral], [240, 470, '#fff'], [600, 548, C.coral], [760, 478, '#fff'], [1180, 540, C.coral], [1420, 506, '#fff'], [1560, 540, C.coral], [980, 548, '#fff']]
            .map(([x, y, c]) => flower(x, y, c)).join(''),
        // picnic: blanket, basket, a cake from Anh Khoai the cook
        `<path d="${blanket}" fill="#fff" ${ol}/>`,
        `<clipPath id="blanket"><path d="${blanket}"/></clipPath><g clip-path="url(#blanket)" fill="#EF4444" opacity="0.85">${[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => `<path d="M${130 + i * 40} 470L${150 + i * 40} 470L${135 + i * 40} 570L${115 + i * 40} 570Z"/>`).join('')}<path d="M100 498L500 484V494L100 508ZM100 524L500 512V522L100 534Z"/></g>`,
        `<path d="${blanket}" fill="none" ${ol}/>`,
        `<g transform="translate(300 500)"><path d="M-30 0H30L24 26H-24Z" fill="#D97706" ${ol}/><path d="M-22 0Q0 -30 22 0" stroke="${C.night}" stroke-width="5" fill="none"/><path d="M-26 10H26" stroke="${C.night}" stroke-width="2" opacity="0.4"/></g>`,
        `<g transform="translate(390 504)"><path d="M-24 0H24V18H-24Z" fill="${C.cream}" ${ol}/><path d="M-24 0H24V-12H-24Z" fill="${C.coral}" ${ol}/><path d="M0 -12V-24" stroke="${C.night}" stroke-width="3"/><path d="M0 -32Q4 -26 0 -24Q-4 -26 0 -32Z" fill="${C.gold}"/></g>`,
        // grandparents and the cook by the picnic
        put('grandpa', 215, 0.74, 'stand', { ground: 498 }),
        put('grandma', 445, 0.74, 'wave', { ground: 496, flip: true }),
        put('brother-in-law', 75, 0.78, 'point', { ground: 540 }),
        // parents cheering the ball game
        put('mom', 650, 0.84, 'cheer', { ground: 512 }),
        put('dad', 780, 0.86, 'wave', { ground: 506 }),
        // Chip kicks the ball to Em Đậu
        put('chip', 915, 0.9, 'point', { ground: 548 }),
        ball(1030, 528, 19),
        `<path d="M1061 520q14 -4 26 0M1061 534q14 4 26 0" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none"/>`,
        put('brother', 1150, 0.86, 'cheer', { ground: 540, flip: true }),
        // the little ones run in front
        put('niece', 545, 0.56, 'cheer', { ground: 556 }),
        put('nephew', 1265, 0.56, 'wave', { ground: 556, flip: true }),
        // Chị Na flies the kite
        `<path d="M${kiteHand[0].toFixed(1)} ${kiteHand[1].toFixed(1)}Q1470 320 ${kite[0]} ${kite[1] + 70}" stroke="${C.night}" stroke-width="2" fill="none"/>`,
        put('sister', 1385, 0.78, 'wave', { ground: 530 }),
        `<g transform="translate(${kite[0]} ${kite[1]}) rotate(12)"><path d="M0 -52L38 0L0 70L-38 0Z" fill="${C.gold}" ${ol}/><path d="M0 -52L38 0L0 0Z" fill="${C.coral}"/><path d="M0 0L-38 0L0 70Z" fill="${C.blue}"/><path d="M0 -52L38 0L0 70L-38 0Z" fill="none" ${ol}/><path d="M0 -52V70M-38 0H38" stroke="${C.night}" stroke-width="2.4"/><path d="M0 70Q-14 92 4 108Q20 124 4 146" stroke="${C.night}" stroke-width="2.4" fill="none"/>${[[-4, 96], [10, 120], [0, 140]].map(([x, y]) => `<path d="M${x - 8} ${y - 6}L${x + 8} ${y + 6}M${x - 8} ${y + 6}L${x + 8} ${y - 6}" stroke="${C.coral}" stroke-width="5" stroke-linecap="round"/>`).join('')}</g>`,
    ].join('');
}

// ---------------------------------------------------------------- files
const svgDoc = (inner, { box = '0 0 200 200', size = 400, title } = {}) =>
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" width="${size}" height="${size}"${title ? ` role="img" aria-label="${title}"` : ''}>${inner}</svg>\n`;

const FOX_BOX = '6 0 196 206';
const files = {
    'chip-chan-dung.svg': svgDoc(portrait('smile'), { box: '28 2 144 144', title: 'ChipFox' }),
    'chip-toan-than.svg': svgDoc(fox('stand'), { box: FOX_BOX, title: 'ChipFox' }),
    'chip-vay-tay.svg': svgDoc(fox('wave'), { box: FOX_BOX, title: 'ChipFox vẫy tay' }),
    'chip-chi-duong.svg': svgDoc(fox('point'), { box: FOX_BOX, title: 'ChipFox chỉ đường' }),
    'chip-vui-mung.svg': svgDoc(fox('cheer'), { box: FOX_BOX, title: 'ChipFox vui mừng' }),
    'chip-suy-nghi.svg': svgDoc(fox('think'), { box: FOX_BOX, title: 'ChipFox suy nghĩ' }),
    'chip-ngu.svg': svgDoc(fox('sleep'), { box: FOX_BOX, title: 'ChipFox ngủ' }),
    '9kship.svg': svgDoc(ship9k({ pilot: false, flying: false }), { box: '-12 -14 224 224', title: '9KShip' }),
    'chip-trong-9kship.svg': svgDoc(ship9k({ pilot: true }), { box: '-12 -14 224 256', title: 'ChipFox trong 9KShip' }),
    'chip-lai-9kcar.svg': svgDoc(car9k(), { box: '14 -4 200 156', title: 'ChipFox lái 9KCar' }),
    'chip-lai-xe-ui-tuyet.svg': svgDoc(plow9k(), { box: '-10 -4 232 166', title: 'ChipFox lái xe ủi tuyết' }),
    'xe-ui-tuyet-trong.svg': svgDoc(plow9k({ pilot: false }), { box: '-10 -4 232 166', title: 'Xe ủi tuyết (Chip đã nhảy ra)' }),
    'chip-chang-1-trai-dat.svg': svgDoc(earthScene(), { box: '0 0 200 200', title: 'ChipFox lái 9KCar trên Trái Đất, 9KShip chờ ở bệ' }),
};
const familyFiles = Object.fromEntries(FAMILY.map((m) => [`gia-pha/${m.id}.svg`, svgDoc(member(m), { box: '28 -10 144 156', title: m.name })]));
familyFiles['gia-pha/so-do.svg'] = svgDoc(familyTree(), { box: '0 0 1080 770', size: 1080, title: 'Họ nhà Cún: gia phả của ChipFox' }).replace('height="1080"', 'height="770"');

const ROOT = path.join(__dirname, '..', '..', '..');
const DOCS = path.join(ROOT, 'docs/brand/chip-fox');
const PUB = path.join(ROOT, 'public/brand/chip-fox');
fs.mkdirSync(path.join(DOCS, 'gia-pha'), { recursive: true });
fs.mkdirSync(PUB, { recursive: true });
for (const [n, c] of Object.entries({ ...files, ...familyFiles })) fs.writeFileSync(path.join(DOCS, n), c);
// Only the two pictures the home-card prototype shows are served (no title: the card has its own text).
// Họ nhà Cún on /chip and /chip/family (docs/nghiep-vu/42): one portrait per member, English file names.
fs.mkdirSync(path.join(PUB, 'family'), { recursive: true });
for (const m of FAMILY) fs.writeFileSync(path.join(PUB, 'family', `${m.slug}.svg`), svgDoc(member(m), { box: '28 -10 144 156', size: 96 }));
// The /family hero (owner 20/12/2026): no title, the page names it.
fs.writeFileSync(path.join(PUB, 'family-play.svg'), svgDoc(familyPlay(), { box: '0 0 1600 560', size: 1600 }).replace('height="1600"', 'height="560"'));
// "Chip ủi tuyết trên Game9K" (docs/nghiep-vu/49): the plow Chip jumps out of at the end of the show.
fs.writeFileSync(path.join(PUB, 'snow-plow-empty.svg'), svgDoc(plow9k({ pilot: false }), { box: '-10 -4 232 166' }));
// The journey card on the home page shows the official vehicles (PR #195, approved 19/12/2026):
// 9KShip B and 9KCar A from tools/brand/9kship/ships.cjs. Required here, after the files above
// are written, because it reads Chip's portrait from docs/brand/chip-fox.
for (const [name, svg] of Object.entries(require('../9kship/ships.cjs').journeyCards())) {
    fs.writeFileSync(path.join(PUB, name), svg.replace('<svg ', '<svg width="56" height="56" '));
}
console.log(`wrote ${Object.keys(files).length + Object.keys(familyFiles).length} files to ${path.relative(ROOT, DOCS)} and 2 to ${path.relative(ROOT, PUB)}`);

module.exports = { files, familyFiles, FAMILY, C, portrait };

if (process.argv.includes('--board')) require('./board.cjs')(files, familyFiles, FAMILY, C, DOCS);
