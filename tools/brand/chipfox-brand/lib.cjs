/**
 * Shared drawing helpers for the ChipFox brand kit and the Chip intro film (docs/brand/chipfox-brand).
 *
 * The fox itself is never redrawn here: every pose comes from the canonical SVGs that
 * tools/brand/chip-fox/make.cjs writes into docs/brand/chip-fox/ (PR #187), embedded as nested
 * <svg>. Only three things are drawn in this file: the tiny face for 16–32 px, the 9KShip and
 * the flat cartoon people of the film.
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..', '..', '..');
const FOX_DIR = path.join(ROOT, 'docs/brand/chip-fox');
const LIVE_DIR = path.join(ROOT, 'docs/brand/live');

/** Palette: the 7 colours of Chip (docs/nghiep-vu/41) and the Game9K night/blue. */
const C = {
    orange: '#F97316',
    orangeInk: '#C2410C', // orange for text on light backgrounds (WCAG AA)
    cream: '#FFF7ED',
    brown: '#7C2D12',
    blue: '#2563EB',
    blueDeep: '#1D4ED8',
    gold: '#FBBF24',
    coral: '#FB7185',
    night: '#1E1B4B',
    space: '#0B1026',
    sky: '#DBEAFE',
    paper: '#F7F5F2',
    white: '#FFFFFF',
    grass: '#22C55E',
    sea: '#3B82F6',
};

const r1 = (n) => (Math.round(n * 10) / 10).toString();

/** Four-point star, the Game9K "ngôi sao chạm". */
function star(x, y, r) {
    const k = r * 0.28;
    return `M${r1(x)} ${r1(y - r)}Q${r1(x + k)} ${r1(y - k)} ${r1(x + r)} ${r1(y)}Q${r1(x + k)} ${r1(y + k)} ${r1(x)} ${r1(y + r)}Q${r1(x - k)} ${r1(y + k)} ${r1(x - r)} ${r1(y)}Q${r1(x - k)} ${r1(y - k)} ${r1(x)} ${r1(y - r)}Z`;
}

// ------------------------------------------------------------------ canonical drawings
let uid = 0;
function readSvg(file) {
    const raw = fs.readFileSync(file, 'utf8');
    const vb = raw.match(/viewBox="([^"]+)"/)[1].split(/\s+/).map(Number);
    const inner = raw.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
    return { vb, inner };
}
const cache = {};
/**
 * Place one of the canonical Chip drawings (file name without .svg) at x, y with width w.
 * `flip` mirrors it. Ids inside are made unique so a frame can hold several copies.
 */
function fox(name, x, y, w, { flip = false, id } = {}) {
    const s = (cache[name] ||= readSvg(path.join(FOX_DIR, `${name}.svg`)));
    const h = (w * s.vb[3]) / s.vb[2];
    const n = ++uid;
    const inner = s.inner.replace(/id="(\w+)"/g, `id="$1${n}"`).replace(/url\(#(\w+)\)/g, `url(#$1${n})`);
    const body = `<svg x="0" y="0" width="${r1(w)}" height="${r1(h)}" viewBox="${s.vb.join(' ')}" overflow="visible">${inner}</svg>`;
    const t = flip ? `translate(${r1(x + w)} ${r1(y)}) scale(-1 1)` : `translate(${r1(x)} ${r1(y)})`;
    return `<g${id ? ` id="${id}"` : ''}><g transform="${t}">${body}</g></g>`;
}
fox.height = (name, w) => {
    const s = (cache[name] ||= readSvg(path.join(FOX_DIR, `${name}.svg`)));
    return (w * s.vb[3]) / s.vb[2];
};

/** The approved Game9K logo A "Huy hiệu" (docs/brand/live), height h. */
function game9k(x, y, h, { dark = false } = {}) {
    const s = readSvg(path.join(LIVE_DIR, dark ? 'logo-dark.svg' : 'logo-light.svg'));
    const w = (h * s.vb[2]) / s.vb[3];
    return { w, svg: `<svg x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" viewBox="${s.vb.join(' ')}">${s.inner}</svg>` };
}

// ------------------------------------------------------------------ type (Baloo 2 ExtraBold, OFL)
const G = JSON.parse(fs.readFileSync(path.join(__dirname, 'glyphs.json'), 'utf8'));

/** Font outline → contours in SVG space. Each contour keeps its font-space y range. */
function contours(d, tx, base, s) {
    const tokens = d.match(/[MLHVQCZ]|-?\d*\.?\d+(?:e-?\d+)?/g);
    const P = (x, y) => `${r1(tx + x * s)} ${r1(base - y * s)}`;
    const list = [];
    let cur = null, i = 0, cmd = '', cx = 0, cy = 0;
    const touch = (y) => { cur.lo = Math.min(cur.lo, y); cur.hi = Math.max(cur.hi, y); };
    while (i < tokens.length) {
        if (/[MLHVQCZ]/.test(tokens[i])) {
            cmd = tokens[i++];
            if (cmd === 'Z') { cur.d += 'Z'; continue; }
        }
        if (cmd === 'M') { cur = { d: '', lo: Infinity, hi: -Infinity, xs: [] }; list.push(cur); }
        if (cmd === 'H') { cx = parseFloat(tokens[i++]); cur.d += `L${P(cx, cy)}`; cur.xs.push(cx); touch(cy); continue; }
        if (cmd === 'V') { cy = parseFloat(tokens[i++]); cur.d += `L${P(cx, cy)}`; touch(cy); continue; }
        const n = cmd === 'Q' ? 2 : cmd === 'C' ? 3 : 1;
        const pts = [];
        for (let k = 0; k < n; k++) {
            const x = parseFloat(tokens[i++]), y = parseFloat(tokens[i++]);
            pts.push(P(x, y)); cx = x; cy = y; touch(y); cur.xs.push(x);
        }
        cur.d += cmd + pts.join(' ');
        if (cmd === 'M') cmd = 'L';
    }
    return list;
}

/**
 * Set a word in Baloo 2 ExtraBold as paths. `colors` gives a fill per letter index.
 * The dot of a plain "i" becomes a gold four-point star; accents keep their letter's colour.
 * Returns { svg, w, cap } with the baseline at `base`.
 */
function word(text, size, x0, base, { colors = [], ink = C.night, starOutline = C.night, track = 0 } = {}) {
    const s = size / G.upm;
    let x = x0, out = '';
    [...text].forEach((ch, idx) => {
        const g = G.g[ch];
        const fill = colors[idx] || ink;
        const cs = contours(g.d, x, base, s);
        if (ch === 'i') {
            const dot = cs.find((c) => c.lo > G.xh);
            const rest = cs.filter((c) => c !== dot);
            out += `<path d="${rest.map((c) => c.d).join('')}" fill="${fill}"/>`;
            const cxDot = x + ((Math.min(...dot.xs) + Math.max(...dot.xs)) / 2) * s;
            const cyDot = base - ((dot.lo + dot.hi) / 2) * s;
            const r = ((dot.hi - dot.lo) / 2) * s * 1.55;
            out += `<path d="${star(cxDot, cyDot - r * 0.12, r)}" fill="${C.gold}" stroke="${starOutline}" stroke-width="${r1(size * 0.022)}" stroke-linejoin="round"/>`;
        } else {
            out += `<path d="${cs.map((c) => c.d).join('')}" fill="${fill}"/>`;
        }
        x += g.adv * s + track;
    });
    return { svg: out, w: x - track - x0, cap: G.cap * s };
}

/** Outline a block of paths for the sticker look: wide night stroke, then white, then the art. */
function stickerize(inner, { white = 10, night = 4 } = {}) {
    const strip = inner.replace(/fill="[^"]+"/g, '').replace(/stroke="[^"]+"/g, '').replace(/stroke-width="[^"]+"/g, '');
    return `<g fill="${C.night}" stroke="${C.night}" stroke-width="${white + night * 2}" stroke-linejoin="round">${strip}</g><g fill="#fff" stroke="#fff" stroke-width="${white}" stroke-linejoin="round">${strip}</g>${inner}`;
}

// ------------------------------------------------------------------ face icon
/** Full face (canonical portrait) inside a round badge, 200 box. */
function faceBadge({ ring = C.night, bg = C.sky } = {}) {
    return `<defs><clipPath id="fb${++uid}c"><circle cx="100" cy="100" r="94"/></clipPath></defs><circle cx="100" cy="100" r="94" fill="${bg}"/><g clip-path="url(#fb${uid}c)">${fox('chip-chan-dung', 14, 22, 172)}</g><circle cx="100" cy="100" r="94" fill="none" stroke="${ring}" stroke-width="9"/>`;
}

/**
 * Tiny face for 16–32 px: same outline as the canonical head (make.cjs `head`) but with the
 * small details dropped (inner ears, brow spots, eye glints, cheeks) and thicker strokes.
 */
function faceTiny() {
    const skull = `M100 30C142 30 162 56 162 82C162 94 157 102 150 107L163 118C146 126 124 130 100 130C76 130 54 126 37 118L50 107C43 102 38 94 38 82C38 56 58 30 100 30Z`;
    const mask = `M48 102C58 90 80 88 100 100C120 88 142 90 152 102C149 112 150 115 160 118C144 125 123 129 100 129C77 129 56 125 40 118C50 115 51 112 48 102Z`;
    const ol = `stroke="${C.night}" stroke-width="7" stroke-linejoin="round"`;
    const ear = (m) => `<path d="M${m(50)} 74Q${m(42)} 40 ${m(40)} 6Q${m(68)} 22 ${m(90)} 44Z" fill="${C.orange}" ${ol}/><path d="M${m(41)} 24 ${m(40)} 6Q${m(52)} 13 ${m(60)} 20Z" fill="${C.night}"/>`;
    return [
        ear((x) => x), ear((x) => 200 - x),
        `<path d="${skull}" fill="${C.orange}"/>`,
        `<path d="${mask}" fill="${C.cream}"/>`,
        `<path d="${skull}" fill="none" ${ol}/>`,
        `<ellipse cx="77" cy="84" rx="11" ry="14" fill="${C.night}"/><ellipse cx="123" cy="84" rx="11" ry="14" fill="${C.night}"/>`,
        `<path d="M90 100Q100 94 110 100Q105 109 100 110Q95 109 90 100Z" fill="${C.night}"/>`,
    ].join('');
}

/** Rounded-square app tile with the tiny face (100 box) — for 16–48 px. */
function tileTiny() {
    return `<rect width="100" height="100" rx="22" fill="${C.blue}"/><g transform="translate(6 10) scale(0.44)">${faceTiny()}</g>`;
}

// ------------------------------------------------------------------ 9KShip
const BV = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/brand/drafts-02/glyphs.json'), 'utf8')).black;
function nineK(size, x0, base) {
    const s = size / BV.upm; let x = x0, d = '';
    for (const ch of '9K') { d += contours(BV.g[ch].d, x, base, s).map((c) => c.d).join(''); x += BV.g[ch].adv * s + 1; }
    return { d, w: x - x0 };
}

/**
 * 9KShip in a 200 × 300 box (nose at y≈18, feet at y≈288): a chubby, rounded reusable rocket
 * of Game9K's own design: cream hull, Chip-blue band with "9K", porthole, orange fins, three
 * landing legs it stands on after every flight, gold star on the nose.
 *   stage: 'frame'  = scaffold and dashed outline (chặng 1, đang đóng)
 *          'half'   = lower hull built, nose still missing
 *          'ready'  = finished, standing on its legs
 *          'flying' = legs folded, flame on
 *   pilot: show Chip's face in the porthole
 */
/**
 * 9KShip for the brand kit and film: the approved direction B "Tên lửa Chip" (PR #195), drawn by
 * filmShip in tools/brand/9kship/ships.cjs. Same name and options as before, so callers (and the
 * film session's tools/brand/chip-film) need no change.
 */
function ship(opts = {}) {
    return require('../9kship/ships.cjs').filmShip(opts);
}

/** The first draft from this kit (before PR #195), kept for comparison only. */
function shipDraft({ stage = 'ready', pilot = true } = {}) {
    const ol = `stroke="${C.night}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
    const hull = 'M100 22C128 46 140 92 140 140L140 214C140 230 128 240 100 240C72 240 60 230 60 214L60 140C60 92 72 46 100 22Z';
    const lower = 'M60 150L140 150L140 214C140 230 128 240 100 240C72 240 60 230 60 214Z';
    const nose = 'M100 22C116 36 126 56 132 76L68 76C74 56 84 36 100 22Z';
    const band = 'M60 170H140V196H60Z';
    const nk = nineK(24, 0, 0);
    const label = `<path d="${nineK(24, 100 - nk.w / 2, 192).d}" fill="#fff"/>`;
    const finL = `<path d="M62 188C44 198 36 218 38 236L62 226Z" fill="${C.orange}" ${ol}/>`;
    const finR = `<path d="M138 188C156 198 164 218 162 236L138 226Z" fill="${C.orange}" ${ol}/>`;
    const finC = `<path d="M100 214L94 246L106 246Z" fill="${C.orangeInk}" ${ol}/>`;
    const legsDown = `<g ${ol} fill="none"><path d="M70 228L46 282"/><path d="M130 228L154 282"/><path d="M100 238L100 284"/></g><g fill="${C.blue}" ${ol}><rect x="34" y="280" width="26" height="8" rx="4"/><rect x="140" y="280" width="26" height="8" rx="4"/><rect x="88" y="282" width="24" height="8" rx="4"/></g>`;
    const legsUp = `<g ${ol} fill="none"><path d="M70 226L60 248"/><path d="M130 226L140 248"/></g>`;
    const flame = `<path d="M80 240Q100 312 120 240Q110 252 100 248Q90 252 80 240Z" fill="${C.coral}" ${ol}/><path d="M88 244Q100 286 112 244Q100 252 88 244Z" fill="${C.gold}"/>`;
    const porthole = (face) => `<circle cx="100" cy="118" r="24" fill="${C.sky}"/>${face ? `<clipPath id="ph${++uid}"><circle cx="100" cy="118" r="24"/></clipPath><g clip-path="url(#ph${uid})">${fox('chip-chan-dung', 70, 94, 60)}</g>` : ''}<path d="M86 104A18 18 0 0 1 104 98" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity="0.8"/><circle cx="100" cy="118" r="24" fill="none" stroke="${C.blue}" stroke-width="7"/><circle cx="100" cy="118" r="28" fill="none" stroke="${C.night}" stroke-width="3.2"/>`;
    const tip = `<path d="M100 22L100 8" stroke="${C.night}" stroke-width="4" stroke-linecap="round"/><path d="${star(100, 7, 9)}" fill="${C.gold}" stroke="${C.night}" stroke-width="2" stroke-linejoin="round"/>`;
    const shine = `<path d="M74 110C74 90 80 70 90 52" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity="0.7"/>`;

    if (stage === 'frame' || stage === 'half') {
        const scaffold = `<g stroke="${C.blue}" stroke-width="5" stroke-linecap="round" fill="none"><path d="M30 288V60M170 288V60M30 100H170M30 160H170M30 220H170M30 100L170 160M170 100L30 160M30 220L170 160"/></g><g fill="${C.blue}"><rect x="20" y="284" width="160" height="8" rx="4"/></g>`;
        const ghost = `<path d="${hull}" fill="none" stroke="${C.night}" stroke-width="3" stroke-dasharray="8 8" opacity="0.6"/>`;
        const built = stage === 'half' ? `${finL}${finR}${finC}<path d="${lower}" fill="${C.cream}" ${ol}/><path d="${band}" fill="${C.blue}" ${ol}/>${label}` : '';
        return `${legsDown}${built}${ghost}${scaffold}`;
    }
    return [
        stage === 'flying' ? flame : '',
        stage === 'flying' ? legsUp : legsDown,
        finL, finR,
        `<path d="${hull}" fill="${C.cream}"/>`,
        `<path d="${nose}" fill="${C.orange}"/>`,
        `<path d="${band}" fill="${C.blue}"/>`,
        shine,
        `<path d="${hull}" fill="none" ${ol}/>`,
        `<path d="M68 76H132" ${ol}/>`,
        `<path d="${band}" fill="none" ${ol}/>`,
        label, finC, tip, porthole(pilot),
    ].join('');
}

// ------------------------------------------------------------------ cartoon people
/**
 * Flat, faceless-simple cartoon person standing, 100 × 200 box (feet at 200). Purely invented
 * figures: no real person, no real place. `phone` puts a phone in the right hand.
 */
function person({ skin = '#F2C9A0', hair = '#3F2A1D', shirt = C.blue, pants = C.night, kind = 'adult', phone = false, wave = false } = {}) {
    const k = kind === 'child' ? 0.72 : 1;
    const ol = `stroke="${C.night}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
    const hairShape = kind === 'elder'
        ? `<path d="M30 52C30 30 70 30 70 52C66 40 34 40 30 52Z" fill="#E5E7EB" ${ol}/><circle cx="50" cy="26" r="9" fill="#E5E7EB" ${ol}/>`
        : kind === 'child'
          ? `<path d="M28 56C26 30 74 30 72 56C64 44 40 42 28 56Z" fill="${hair}" ${ol}/><circle cx="26" cy="60" r="7" fill="${hair}" ${ol}/><circle cx="74" cy="60" r="7" fill="${hair}" ${ol}/>`
          : `<path d="M28 58C24 28 76 28 72 58C66 44 40 40 28 58Z" fill="${hair}" ${ol}/>`;
    const arm = wave
        ? `<path d="M68 100Q86 84 84 60" stroke="${skin}" stroke-width="12" fill="none" stroke-linecap="round"/>`
        : `<path d="M68 100Q80 120 70 136" stroke="${skin}" stroke-width="12" fill="none" stroke-linecap="round"/>`;
    const phoneShape = phone ? `<rect x="58" y="122" width="22" height="34" rx="5" fill="${C.night}"/><rect x="61" y="126" width="16" height="25" rx="3" fill="${C.sky}"/>` : '';
    const inner = [
        `<path d="M38 196V156M62 196V156" stroke="${pants}" stroke-width="14" stroke-linecap="round"/>`,
        `<path d="M30 100C30 86 70 86 70 100L72 160H28Z" fill="${shirt}" ${ol}/>`,
        `<path d="M32 100Q20 120 30 140" stroke="${skin}" stroke-width="12" fill="none" stroke-linecap="round"/>`,
        arm, phoneShape,
        `<circle cx="50" cy="60" r="22" fill="${skin}" ${ol}/>`,
        hairShape,
        `<circle cx="43" cy="62" r="2.6" fill="${C.night}"/><circle cx="57" cy="62" r="2.6" fill="${C.night}"/>`,
        `<path d="M44 70Q50 75 56 70" stroke="${C.night}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`,
        `<circle cx="38" cy="69" r="3.4" fill="${C.coral}" opacity="0.6"/><circle cx="62" cy="69" r="3.4" fill="${C.coral}" opacity="0.6"/>`,
    ].join('');
    return { inner: `<g transform="translate(${r1(50 - 50 * k)} ${r1(200 - 200 * k)}) scale(${k})">${inner}</g>`, k };
}
function placePerson(x, y, h, opts) {
    const p = person(opts);
    const s = h / 200;
    return `<g transform="translate(${r1(x)} ${r1(y)}) scale(${r1(s * 1000) / 1000})${opts && opts.flip ? ' translate(100 0) scale(-1 1)' : ''}">${p.inner}</g>`;
}

/** A phone front with Chip's face on screen (w × 2w). */
function phone(x, y, w, { face = true, glow = false } = {}) {
    const h = w * 2;
    return `<g transform="translate(${r1(x)} ${r1(y)})"><rect width="${r1(w)}" height="${r1(h)}" rx="${r1(w * 0.18)}" fill="${C.night}"/><rect x="${r1(w * 0.07)}" y="${r1(w * 0.12)}" width="${r1(w * 0.86)}" height="${r1(h - w * 0.24)}" rx="${r1(w * 0.1)}" fill="${glow ? C.sky : '#EFF6FF'}"/>${face ? fox('chip-chan-dung', w * 0.12, h * 0.3, w * 0.76) : ''}</g>`;
}

/** Concentric "chạm" ripples centred at x, y. */
function ripples(x, y, r, color = C.gold, n = 3) {
    return Array.from({ length: n }, (_, i) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r * (i + 1) / n)}" fill="none" stroke="${color}" stroke-width="${r1(6 - i * 1.5)}" opacity="${r1(1 - i * 0.28)}"/>`).join('');
}

/** WCAG 2.x contrast ratio. */
function contrast(a, b) {
    const L = (hex) => {
        const v = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
        return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
    };
    const [x, y] = [L(a), L(b)].sort((p, q) => q - p);
    return (x + 0.05) / (y + 0.05);
}

const svgDoc = (inner, w, h, { title, box } = {}) =>
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box || `0 0 ${r1(w)} ${r1(h)}`}" width="${r1(w)}" height="${r1(h)}"${title ? ` role="img" aria-label="${title}"` : ''}>${inner}</svg>\n`;

module.exports = { ROOT, C, r1, star, fox, game9k, word, stickerize, faceBadge, faceTiny, tileTiny, ship, shipDraft, placePerson, phone, ripples, contrast, svgDoc, G };
