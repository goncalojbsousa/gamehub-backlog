/**
 * 9KShip, 9KCar and 9KPlow (Chip's snow plough): three design directions for the ship and two for
 * each vehicle, drawn from scratch in code (docs/research/thiet-ke-9kship.md).
 *
 * Same hand as Chip (tools/brand/chip-fox/make.cjs), in the 7 colours of the ChipFox brand book (PR #193), a dark outline
 * 3.2 units wide in a 200-unit box, flat fills with one flat highlight and one flat shadow
 * strip, round joins, the brand's four-point star. Nothing is traced or copied: real rockets
 * (reusable steel ship, boosters with legs, lifting bodies) only gave proportions.
 *
 * Every vehicle lives in the Garage box "0 0 200 240" (src/app/[lang]/chip/garage/garage-view.tsx),
 * standing on a ground line at y 206, so a chosen direction can replace PendingVehicle as is.
 * Chip in the window, Chip at the build site, the 9K badge and the decals are the existing
 * files (chip-fox portrait, chip-items hat and decals, the live app icon), nested, not redrawn.
 *
 * Paint zones (docs/nghiep-vu/139-to-mau-vat-pham-chip.md): a shape the player may repaint carries
 * class="z-<zone>" (its fill), "s-<zone>" (its stroke) or "i-<zone>" (lettering on top of it). The
 * light strip of `shading` carries class="shine" for the gloss slider. The classes style nothing by themselves; src/lib/chip-items/paint.ts lists the zones of every item.
 *
 * This file only draws (no side effects); tools/brand/9kship/make.cjs writes the files and boards.
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..', '..', '..');

// Chip's palette (tools/brand/chip-fox/make.cjs) and the item extras (tools/brand/chip-items/make.cjs).
const C = { orange: '#F97316', shade: '#EA580C', cream: '#FFF7ED', brown: '#7C2D12', blue: '#2563EB', gold: '#FBBF24', coral: '#FB7185', night: '#1E1B4B' };
// Brand book of ChipFox (PR #193, docs/brand/chipfox-brand/README.md §3): 7 colours, night for the
// outline, plus its scene colours (sky, paper, space) and Game9K's deep blue. No greys: metal is
// Chip blue or night, light surfaces are cream or paper.
const X = { sky: '#DBEAFE', steel: '#2563EB', steelDark: C.night, steelLight: '#F7F5F2', tile: C.night, cell: '#2563EB', blueprint: '#2563EB', snow: '#FFFFFF', red: C.coral, moon: '#F7F5F2', moonDark: '#DBEAFE', orangeInk: '#C2410C', blueDeep: '#1D4ED8', paper: '#F7F5F2' };
const SW = 3.2;
const ol = (w = SW) => `stroke="${C.night}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const GROUND = 206;

/** The four paints of the catalogue (src/lib/chip-items/catalog.ts), hull and trim. */
const PAINTS = {
    'paint-classic': ['#F8FAFC', '#2563EB'],
    'paint-sunset': ['#F97316', '#FBBF24'],
    'paint-night': ['#1E1B4B', '#FBBF24'],
    'paint-snow': ['#E0F2FE', '#0EA5E9'],
};
/**
 * On a vehicle each paint has three roles: hull, accent (nose, fins, flaps, blade) and band (stripe,
 * window ring). "Trắng xanh" is the brand ship of PR #193: cream hull, Chip-orange nose and fins,
 * Chip-blue band. A night hull would be the outline colour, so it is lifted one step.
 */
const ROLES = {
    'paint-classic': { hull: C.cream, trim: C.orange, band: C.blue },
    'paint-sunset': { hull: C.orange, trim: C.gold, band: C.blue },
    'paint-night': { hull: '#312E81', trim: C.gold, band: C.orange },
    'paint-snow': { hull: '#E0F2FE', trim: '#0EA5E9', band: C.blue },
};
const paintOf = (id = 'paint-classic') => ROLES[id];

function star(x, y, r) {
    const k = r * 0.28;
    return `M${x} ${y - r}Q${x + k} ${y - k} ${x + r} ${y}Q${x + k} ${y + k} ${x} ${y + r}Q${x - k} ${y + k} ${x - r} ${y}Q${x - k} ${y - k} ${x} ${y - r}Z`;
}
/** Marks a shape as part of a paint zone. */
const zone = (name, kind = 'z') => (name ? `class="${kind}-${name}" ` : '');
const starPath = (x, y, r, fill = C.gold) => `<path d="${star(x, y, r)}" fill="${fill}" stroke="${C.night}" stroke-width="1.8" stroke-linejoin="round"/>`;
const mirror = (d) => d.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (_, x, y) => `${200 - +x} ${y}`).replace(/([MLCQSTH])(-?\d+(?:\.\d+)?)(?=[A-Z]|$)/g, (m, c, x) => (c === 'H' ? `H${200 - +x}` : m));

let N = 0;
const uid = (s) => `k9${s}${++N}`;

// ─────────────────────────────────────────────────────────────── existing art, nested as is
function art(file) {
    const s = fs.readFileSync(path.join(ROOT, file), 'utf8');
    const vb = s.match(/viewBox="([^"]+)"/)[1];
    const body = s.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
    if (/ id="/.test(body)) throw new Error(`${file} has ids: nesting it twice would clash`);
    return { vb, body };
}
const ART = {
    portrait: art('docs/brand/chip-fox/chip-chan-dung.svg'),
    wave: art('docs/brand/chip-fox/chip-vay-tay.svg'),
    hat: art('public/brand/chip-items/hat-builder.svg'),
    logo: art('docs/brand/live/app-icon.svg'),
};
const DECAL_IDS = ['decal-star', 'decal-earth', 'decal-boot', 'decal-rings', 'decal-blossom'];
for (const id of DECAL_IDS) ART[id] = art(`public/brand/chip-items/${id}-icon.svg`);
const nest = (a, x, y, w, h = w) => `<svg x="${+x.toFixed(2)}" y="${+y.toFixed(2)}" width="${+w.toFixed(2)}" height="${+h.toFixed(2)}" viewBox="${a.vb}">${a.body}</svg>`;

const GLYPHS = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/brand/drafts-02/glyphs.json'), 'utf8')).black;
/** "9K" set in Be Vietnam Pro Black (as on the draft ship of PR #193), centred on cx, baseline y. */
function nineK(size, cx, base, fill = '#fff', on = '') {
    const sc = size / GLYPHS.upm;
    const w = (GLYPHS.g['9'].adv + GLYPHS.g.K.adv) * sc + 1;
    const x0 = cx - w / 2;
    return `<g ${zone(on, 'i')}transform="translate(${x0.toFixed(2)} ${base}) scale(${sc.toFixed(4)} ${(-sc).toFixed(4)})" fill="${fill}" fill-rule="evenodd"><path d="${GLYPHS.g['9'].d}"/><path transform="translate(${GLYPHS.g['9'].adv + 1 / sc} 0)" d="${GLYPHS.g.K.d}"/></g>`;
}

/** The Game9K app-icon badge ("9K" on Chip blue), as a sticker with a thin outline. */
const badge = ({ x, y, s }) => `${nest(ART.logo, x - s / 2, y - s / 2, s)}<rect x="${x - s / 2}" y="${y - s / 2}" width="${s}" height="${s}" rx="${s * 0.22}" fill="none" ${ol(1.6)}/>`;
const decal = (id, { x, y, s }) => (id ? nest(ART[id], x - s / 2, y - s / 2, s) : '');

// ─────────────────────────────────────────────────────────────── shared drawing helpers
const fillOf = (k, p) => ({ hull: p.hull, trim: p.trim, trimDark: p.trim, band: p.band, steel: X.steel, steelDark: X.steelDark, tile: X.tile, cream: C.cream, night: C.night })[k] ?? k;
/** The paint zone of a piece drawn in one of the ship's two paint colours. */
const ZONE_OF = { hull: 'body', trim: 'accent' };
const piece = (d, fill, w) => `<path d="${d}" fill="${fill}" ${ol(w)}/>`;
const ghost = (d) => `<path d="${d}" fill="${X.blueprint}" fill-opacity="0.06" stroke="${X.blueprint}" stroke-width="2.2" stroke-dasharray="5 5" stroke-linejoin="round" opacity="0.8"/>`;

/** Flat highlight and shadow strips clipped to a shape: reads as a round hull without gradients. */
function shading(d, [x0, x1], { hi = 0.42, lo = 0.13 } = {}) {
    const id = uid('s');
    const w = x1 - x0;
    return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})"><rect x="${x0 + w * 0.12}" y="0" width="${w * 0.1}" height="240" class="shine" fill="#fff" opacity="${hi}"/><rect x="${x0 + w * 0.76}" y="0" width="${w * 0.3}" height="240" fill="${C.night}" opacity="${lo}"/></g>`;
}
const clipped = (d, inner) => {
    const id = uid('c');
    return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`;
};

/** A filled piece with its shading and outline. */
const solid = (d, fill, span, opt = {}) => `<path ${zone(opt.zone)}d="${d}" fill="${fill}"/>${span ? shading(d, span, opt) : ''}<path d="${d}" fill="none" ${ol()}/>`;

/** Round window. With a pilot, Chip's portrait looks out of it. */
function windowRound({ x, y, r }, ring, pilot) {
    const id = uid('w');
    const face = pilot ? `<clipPath id="${id}"><circle cx="${x}" cy="${y}" r="${r}"/></clipPath><g clip-path="url(#${id})">${nest(ART.portrait, x - r * 1.15, y - r * 1.02, r * 2.3)}</g>` : '';
    const a = (deg, rr) => [x + rr * Math.cos((deg * Math.PI) / 180), y + rr * Math.sin((deg * Math.PI) / 180)].map((v) => v.toFixed(1)).join(' ');
    return [
        `<circle cx="${x}" cy="${y}" r="${r}" fill="${X.sky}"/>`,
        face,
        `<path d="M${a(196, r * 0.72)}A${r * 0.72} ${r * 0.72} 0 0 1 ${a(250, r * 0.72)}" stroke="#fff" stroke-width="${Math.max(2.4, r * 0.16)}" stroke-linecap="round" fill="none" opacity="${pilot ? 0.75 : 0.95}"/>`,
        `<circle cx="${x}" cy="${y}" r="${r + ring / 2}" fill="none" stroke="${C.night}" stroke-width="${ring + SW * 2}"/>`,
        `<circle cx="${x}" cy="${y}" r="${r + ring / 2}" fill="none" class="s-window" stroke="${ringColour}" stroke-width="${ring}"/>`,
    ].join('');
}
let ringColour = C.blue;

/** Wide pill window (cockpit canopy). */
function windowPill({ x, y, w, h }, ring, pilot) {
    const id = uid('w');
    const d = `M${x - w / 2 + h / 2} ${y - h / 2}H${x + w / 2 - h / 2}A${h / 2} ${h / 2} 0 0 1 ${x + w / 2 - h / 2} ${y + h / 2}H${x - w / 2 + h / 2}A${h / 2} ${h / 2} 0 0 1 ${x - w / 2 + h / 2} ${y - h / 2}Z`;
    // Portrait box "28 2 144 144": the eyes sit 55 % down it, the mouth 72 %: show both.
    const W = h * 2.2;
    const face = pilot ? `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${nest(ART.portrait, x - W / 2, y - h * 0.08 - W * 0.555, W)}</g>` : '';
    return [
        `<path d="${d}" fill="${X.sky}"/>`,
        face,
        `<path d="M${x - w / 2 + h * 0.45} ${y - h * 0.18}Q${x - w / 2 + h * 0.5} ${y - h * 0.34} ${x - w / 2 + h * 0.95} ${y - h * 0.34}" stroke="#fff" stroke-width="2.6" stroke-linecap="round" fill="none" opacity="0.9"/>`,
        `<path d="${d}" fill="none" stroke="${C.night}" stroke-width="${ring + SW * 2}" stroke-linejoin="round"/>`,
        `<path d="${d}" fill="none" class="s-window" stroke="${ringColour}" stroke-width="${ring}" stroke-linejoin="round"/>`,
    ].join('');
}

/** Visor (Sun stage "kính lọc sáng") over the upper half of a window. */
function visor(win) {
    const tint = `class="z-glass" fill="${C.gold}" fill-opacity="0.38"`;
    const brim = (d) => `<path d="${d}" ${tint}/><path d="${d}" fill="none" ${ol(2.4)}/>`;
    if (win.r) {
        const { x, y, r } = win;
        const yy = y - r * 0.3, half = Math.sqrt(r * r - (r * 0.3) ** 2);
        return brim(`M${x - half} ${yy}A${r} ${r} 0 0 1 ${x + half} ${yy}Z`) + `<path d="M${x - half} ${yy}H${x + half}" class="s-edge" stroke="#7C2D12" stroke-width="3"/>`;
    }
    const { x, y, w, h } = win;
    const yy = y - h * 0.12;
    return brim(`M${x - w / 2} ${yy}V${y - h / 2 + h / 2}A${h / 2} ${h / 2} 0 0 1 ${x - w / 2 + h / 2} ${y - h / 2}H${x + w / 2 - h / 2}A${h / 2} ${h / 2} 0 0 1 ${x + w / 2} ${y}V${yy}Z`) + `<path d="M${x - w / 2} ${yy}H${x + w / 2}" class="s-edge" stroke="#7C2D12" stroke-width="3"/>`;
}

/** A strut drawn as an outlined bar. */
const bar = (x1, y1, x2, y2, w = 5, fill = X.steel, on = '') => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${C.night}" stroke-width="${w + SW * 2}" stroke-linecap="round"/><path ${zone(on, 's')}d="M${x1} ${y1}L${x2} ${y2}" stroke="${fill}" stroke-width="${w}" stroke-linecap="round"/>`;

// ─────────────────────────────────────────────────────────────── the nine fitted parts (doc 44 §3.2)
const PARTS = ['part-legs', 'part-chute', 'part-heat-shield', 'part-sunshade', 'part-solar', 'part-dish', 'part-lamp', 'part-foil', 'part-filter'];
const BUILD = ['part-frame', 'part-hull', 'part-engines', 'part-nose'];

/** Spring landing legs from two roots to two feet on the ground (Moon). */
function legs({ roots, feet, centre }, folded, which = 'all') {
    const mid = centre && which !== 'sides' ? (folded ? '' : bar(centre[0], centre[1], centre[0], GROUND - 4, 7, X.steel, 'legs') + `<path class="z-legs" d="M${centre[0] - 13} ${GROUND}Q${centre[0]} ${GROUND - 8} ${centre[0] + 13} ${GROUND}Z" fill="${X.steel}" ${ol()}/>`) : '';
    return mid + (which === 'centre' ? [] : [0, 1])
        .map((i) => {
            const [x1, y1] = roots[i];
            const [x2, y2] = folded ? [roots[i][0] + (i ? 4 : -4), roots[i][1] + 30] : feet[i];
            const mx = x1 + (x2 - x1) * 0.45, my = y1 + (y2 - y1) * 0.45;
            const s = x2 > x1 ? 1 : -1;
            return (
                bar(x1, y1, x2, y2, 7, X.steel, 'legs') +
                `<path d="M${mx - 4 * s} ${my - 7}l${8 * s} 3l${-9 * s} 4l${8 * s} 3l${-9 * s} 4" class="s-spring" stroke="${C.gold}" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` +
                (folded ? '' : `<path class="z-legs" d="M${x2 - 13} ${y2}Q${x2} ${y2 - 8} ${x2 + 13} ${y2}Z" fill="${X.steel}" ${ol()}/>`)
            );
        })
        .join('');
}
/** Mars: the parachute compartment on the very tip, two red bands (thin air: chute, then engines). */
const chute = ([x, y]) => `<rect x="${x - 8}" y="${y - 14}" width="16" height="17" rx="6" class="z-body" fill="${C.cream}" ${ol()}/><path d="M${x - 8} ${y - 8}H${x + 8}M${x - 8} ${y - 2}H${x + 8}" class="s-stripes" stroke="${X.red}" stroke-width="3"/><path d="M${x - 5} ${y - 14}Q${x} ${y - 21} ${x + 5} ${y - 14}" class="z-stripes" fill="${X.red}" ${ol(2.2)}/>`;
/** Mercury: a white sunshade on a strut. side -1 = left. */
function sunshade({ root, side, y0, y1 }) {
    const [rx, ry] = root;
    const sx = rx + side * 20;
    const bulge = sx + side * 14;
    return `${bar(rx, ry, sx, ry, 5, X.steel, 'arm')}<path class="z-shield" d="M${sx} ${y0}Q${bulge} ${(y0 + y1) / 2} ${sx} ${y1}L${sx + side * 9} ${y1 + 2}Q${bulge + side * 10} ${(y0 + y1) / 2} ${sx + side * 9} ${y0 - 2}Z" fill="#FFF7ED" ${ol()}/><path d="M${sx + side * 5} ${y0 + 6}Q${bulge + side * 4} ${(y0 + y1) / 2} ${sx + side * 5} ${y1 - 6}" class="s-edge" stroke="${C.gold}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
}
/** Jupiter: two solar wings at height y from the hull edges l, r out to the tips. */
function solar({ y, l, r, tl, tr, h = 22 }) {
    const wing = (a, b) => {
        const lo = Math.min(a, b), hi = Math.max(a, b), w = hi - lo;
        return `<rect x="${lo}" y="${y - h / 2}" width="${w}" height="${h}" rx="3" class="z-cells" fill="${X.cell}" ${ol()}/><path d="M${lo + w / 3} ${y - h / 2}V${y + h / 2}M${lo + (2 * w) / 3} ${y - h / 2}V${y + h / 2}M${lo} ${y}H${hi}" class="s-lines" stroke="#DBEAFE" stroke-width="1.6"/><path d="M${lo + 4} ${y - h / 2 + 4}H${lo + 12}" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity="0.85"/>`;
    };
    return `${bar(l, y, tl + 34, y, 4, X.steel, 'arm')}${bar(r, y, tr - 34, y, 4, X.steel, 'arm')}${wing(tl, tl + 34 + 4)}${wing(tr - 38, tr)}`;
}
/** Saturn: a high-gain dish on a strut. */
function dish({ root, head, flip }) {
    if (flip) return `<g transform="translate(200 0) scale(-1 1)">${dish({ root, head })}</g>`;
    const [x, y] = head;
    return `${bar(root[0], root[1], x - 4, y + 6, 4, X.steel, 'arm')}<path class="z-body" d="M${x - 16} ${y - 6}Q${x + 10} ${y - 18} ${x + 22} ${y + 6}Q${x - 2} ${y + 18} ${x - 16} ${y - 6}Z" fill="#FFF7ED" ${ol()}/><path d="M${x + 3} ${y}L${x + 16} ${y - 14}" stroke="${C.night}" stroke-width="2.6" stroke-linecap="round"/><circle cx="${x + 17}" cy="${y - 15}" r="3.6" class="z-tip" fill="${C.gold}" ${ol(2)}/>`;
}
/** Uranus: a headlamp with a soft beam. side -1 = beam to the left. */
function lamp({ at, side }) {
    const [x, y] = at;
    if (!side) return `<circle cx="${x}" cy="${y}" r="15" class="z-glow" fill="${C.gold}" opacity="0.3"/><circle cx="${x}" cy="${y}" r="7.5" class="z-lamp" fill="${C.gold}" ${ol(2.6)}/><circle cx="${x - 2.4}" cy="${y - 2.4}" r="2.2" fill="#fff"/>`;
    const t = x + side * 10;
    return `<path d="M${t} ${y}L${t + side * 52} ${y - 22}V${y + 22}Z" fill="${C.gold}" opacity="0.32"/><path d="M${x} ${y - 8}H${x + side * 6}V${y + 8}H${x}" fill="${X.steel}" ${ol()}/><path d="M${x + side * 6} ${y - 10}Q${t + side * 4} ${y} ${x + side * 6} ${y + 10}Z" fill="${C.gold}" ${ol()}/>`;
}
/** Neptune: a gold insulation blanket wrapped round the hull between y0 and y1. */
function foil(hullD, [y0, y1]) {
    const creases = Array.from({ length: 9 }, (_, i) => 40 + i * 15).map((x, i) => `M${x} ${y0 + 2}L${x + (i % 2 ? -5 : 5)} ${y1 - 2}`).join('');
    return clipped(hullD, `<rect x="0" y="${y0}" width="200" height="${y1 - y0}" class="z-body" fill="${C.gold}"/><path d="${creases}" class="s-lines" stroke="#7C2D12" stroke-width="1.8" opacity="0.7"/><rect x="0" y="${y0 + 2}" width="200" height="3" fill="#fff" opacity="0.5"/>`) + clipped(hullD, `<path d="M0 ${y0}H200M0 ${y1}H200" ${ol()}/>`);
}

// ─────────────────────────────────────────────────────────────── the three ship directions
/**
 * Each direction: its pieces as paths (so a missing piece can be drawn as a blueprint ghost),
 * where Chip, the badge and the decal sit, and an anchor for each fitted part.
 */
const SHIPS = {
    a: {
        name: 'A · Tàu thép Cánh Lái',
        short: 'Thân trụ thép thon, 4 cánh lái gập, 3 động cơ. Gần dáng tàu tái sử dụng nhất.',
        hull: 'M74 64Q100 70 126 64V186Q100 194 74 186Z',
        span: [74, 126],
        nose: 'M74 66C74 42 88 24 100 16C112 24 126 42 126 66Q100 72 74 66Z',
        noseFill: 'hull',
        noseSpan: [74, 126],
        seams: [88, 112, 136, 160],
        band: [164, 174],
        fins3: [
            ['M74 146C60 152 50 164 48 182C48 190 54 194 60 192L74 184Z', 'trim'],
            [mirror('M74 146C60 152 50 164 48 182C48 190 54 194 60 192L74 184Z'), 'trim'],
        ],
        fins4: [
            ['M76 48C64 52 56 60 54 72C54 78 58 80 64 78L76 72Z', 'trim'],
            [mirror('M76 48C64 52 56 60 54 72C54 78 58 80 64 78L76 72Z'), 'trim'],
        ],
        engines: [84, 100, 116].map((x) => ({ x, top: 184, bot: 202, wt: 5, wb: 8 })),
        win: { x: 100, y: 90, r: 15 },
        ring: 6,
        badge: { x: 100, y: 124, s: 20 },
        decal: { x: 100, y: 150, s: 17 },
        mount: [
            [72, 84],
            [116, 128],
        ],
        tip: [100, 16],
        legs: { roots: [[78, 174], [122, 174]], feet: [[50, GROUND], [150, GROUND]] },
        sunshade: { root: [126, 134], side: 1, y0: 112, y1: 156 },
        solar: { y: 106, l: 74, r: 126, tl: 8, tr: 192 },
        dish: { root: [118, 46], head: [150, 26] },
        lamp: { at: [74, 134], side: -1 },
        foil: [176, 188],
        heatshield: (s) => clipped(`${s.hull}${s.nose}`, `<rect x="66" y="0" width="25" height="240" fill="${X.tile}"/><path d="M66 30H91M66 44H91M66 58H91M66 80H91M66 102H91M66 124H91M66 146H91M66 168H91M78 20V200" stroke="#1D4ED8" stroke-width="1.4"/>`) + clipped(`${s.hull}${s.nose}`, `<path d="M91 0V240" ${ol(2.4)}/>`),
    },
    b: {
        name: 'B · Tên lửa Chip',
        short: 'Bản nâng cấp tàu nháp của brand book (PR #193): thân kem dáng viên đạn, mũi cam, dải xanh chữ 9K, ô kính tròn có đinh tán, 3 vây cam, 3 chân đáp; thêm vạch hàn và 2 cánh nhỏ phía trước lấy từ hướng A.',
        hull: 'M64 62Q100 72 136 62C139 74 140 86 140 100V160C140 176 124 186 100 186C76 186 60 176 60 160V100C60 86 61 74 64 62Z',
        span: [60, 140],
        nose: 'M100 12C116 24 130 42 137 64Q100 74 63 64C70 42 84 24 100 12Z',
        noseFill: 'trim',
        noseSpan: [63, 137],
        seams: [80, 118, 162],
        band: null,
        band9k: [132, 156],
        tipStar: true,
        fins3: [
            ['M62 136C42 146 30 168 32 194L62 180Z', 'trim'],
            [mirror('M62 136C42 146 30 168 32 194L62 180Z'), 'trim'],
        ],
        finStripes: ['M54 148C44 156 40 168 40 182', mirror('M54 148C44 156 40 168 40 182')],
        fins3front: [['M100 170L92 202H108Z', 'trimDark']],
        // Two small canards just under the nose (from direction A, approved 19/12/2026).
        fins4: [
            ['M63 70C53 72 46 78 44 88C43 94 48 96 54 93L62 86Z', 'trim'],
            [mirror('M63 70C53 72 46 78 44 88C43 94 48 96 54 93L62 86Z'), 'trim'],
        ],
        engines: [{ x: 100, top: 180, bot: 196, wt: 12, wb: 16 }],
        win: { x: 100, y: 98, r: 24 },
        ring: 7,
        bolts: 8,
        badge: null,
        decal: { x: 44, y: 176, s: 15 },
        mount: [
            [66, 80],
            [120, 134],
        ],
        tip: [100, 12],
        legs: { roots: [[68, 172], [132, 172]], feet: [[32, GROUND], [168, GROUND]], centre: [100, 186] },
        legsFront: true,
        sunshade: { root: [126, 40], side: 1, y0: 20, y1: 62 },
        solar: { y: 116, l: 60, r: 140, tl: 6, tr: 194 },
        dish: { root: [130, 50], head: [156, 32], flip: true },
        lamp: { at: [100, 48], side: 0 },
        foil: [158, 169],
        heatshieldBack: true,
        heatshield: () => `<path d="M62 168Q100 196 138 168L136 180Q100 206 64 180Z" class="z-shield" fill="${C.cream}" ${ol()}/><path d="M78 180L80 192M90 184L91 198M110 184L109 198M122 180L120 192" class="s-lines" stroke="${C.brown}" stroke-width="2" opacity="0.6"/>`,
        /** Panel seams and rivets: the "much more detail" over the draft. */
        details: (p) => clipped('M64 62Q100 72 136 62C139 74 140 86 140 100V160C140 176 124 186 100 186C76 186 60 176 60 160V100C60 86 61 74 64 62Z', `<path d="M70 66V180M130 66V180" stroke="${C.night}" stroke-width="1.6" fill="none" opacity="0.2"/>${[76, 88, 112, 124].map((x) => `<circle cx="${x}" cy="${172 + (x === 88 || x === 112 ? 4 : 0)}" r="1.6" fill="${C.night}" opacity="0.35"/>`).join('')}`),
    },
    c: {
        name: 'C · Tàu cánh Én Bạc',
        short: 'Thân nâng có cánh tam giác như tàu con thoi, mũi chịu nhiệt, buồng lái kính rộng.',
        hull: 'M80 52Q100 58 120 52C123 60 124 66 124 74V184Q100 192 76 184V74C76 66 77 60 80 52Z',
        span: [76, 124],
        nose: 'M100 18C108 22 116 34 120 52Q100 58 80 52C84 34 92 22 100 18Z',
        noseFill: 'trim',
        noseSpan: [80, 120],
        seams: [],
        band: null,
        fins3: [
            ['M78 92C70 124 52 152 30 172Q20 182 26 188Q30 192 40 190L78 184Z', 'hull'],
            [mirror('M78 92C70 124 52 152 30 172Q20 182 26 188Q30 192 40 190L78 184Z'), 'hull'],
            ['M30 182C22 170 20 156 22 146C24 140 30 140 32 146L42 184Z', 'trim'],
            [mirror('M30 182C22 170 20 156 22 146C24 140 30 140 32 146L42 184Z'), 'trim'],
        ],
        wingEdges: ['M74 108C66 134 52 156 34 174', mirror('M74 108C66 134 52 156 34 174')],
        fins4: [],
        engines: [
            { x: 100, top: 182, bot: 196, wt: 5, wb: 8 },
            { x: 88, top: 184, bot: 202, wt: 6, wb: 10 },
            { x: 112, top: 184, bot: 202, wt: 6, wb: 10 },
        ],
        winPill: { x: 100, y: 70, w: 38, h: 22 },
        ring: 5,
        badge: { x: 100, y: 116, s: 20 },
        decal: { x: 56, y: 168, s: 17 },
        mount: [
            [74, 84],
            [116, 126],
        ],
        tip: [100, 18],
        legs: { roots: [[80, 178], [120, 178]], feet: [[66, GROUND], [134, GROUND]] },
        sunshade: { root: [76, 92], side: -1, y0: 70, y1: 116 },
        solarOnWings: true,
        dish: { root: [116, 40], head: [148, 24] },
        lamp: { at: [124, 90], side: 1 },
        foil: [136, 152],
        heatshield: (s) => clipped(s.hull, `<rect x="0" y="158" width="200" height="40" fill="${X.tile}"/><path d="M0 166H200M0 176H200M84 158V196M100 158V196M116 158V196" stroke="#1D4ED8" stroke-width="1.4"/>`) + clipped(s.hull, `<path d="M0 158H200" ${ol(2.4)}/>`) + s.wingEdges.map((d) => `<path d="${d}" stroke="${C.night}" stroke-width="${5 + SW * 2}" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${X.tile}" stroke-width="5" fill="none" stroke-linecap="round"/>`).join(''),
    },
};

const engineD = ({ x, top, bot, wt, wb }) => `M${x - wt} ${top}L${x - wb} ${bot}H${x + wb}L${x + wt} ${top}Z`;
const engine = (e) => `<path d="${engineD(e)}" fill="${X.steelDark}" ${ol()}/><path d="M${e.x - e.wt + 2} ${e.top + 4}L${e.x - e.wb + 3} ${e.bot - 3}" stroke="#fff" stroke-width="2" opacity="0.4" stroke-linecap="round"/><ellipse cx="${e.x}" cy="${e.bot}" rx="${e.wb}" ry="${Math.max(2.2, e.wb * 0.3)}" fill="${C.night}"/>`;
function flame(e, long = 1) {
    const L = (e.bot + 30 * long + e.wb * 1.6).toFixed(1);
    return `<path d="M${e.x - e.wb + 1} ${e.bot}Q${e.x - e.wb * 0.6} ${(e.bot + +L) / 2} ${e.x} ${L}Q${e.x + e.wb * 0.6} ${(e.bot + +L) / 2} ${e.x + e.wb - 1} ${e.bot}Z" fill="${C.coral}" ${ol(2.6)}/><path d="M${e.x - e.wb * 0.5} ${e.bot}Q${e.x} ${(+L + e.bot * 2) / 3 + 6} ${e.x + e.wb * 0.5} ${e.bot}Z" fill="${C.gold}"/>`;
}

/** Lattice of a hull still being framed (25 %): the shape, its ribs and its stringers. */
function frame(d, [x0, x1], [y0, y1]) {
    const v = [0.15, 0.38, 0.62, 0.85].map((t) => x0 + (x1 - x0) * t);
    const h = [];
    for (let y = y0 + 14; y < y1; y += 22) h.push(y);
    const lines = `${v.map((x) => `M${x} 0V240`).join('')}${h.map((y) => `M0 ${y}Q100 ${y + 6} 200 ${y}`).join('')}`;
    const diag = h.slice(0, -1).map((y, i) => `M${v[i % 2 ? 1 : 2]} ${y}L${v[i % 2 ? 2 : 1]} ${y + 22}`).join('');
    return `<path d="${d}" fill="${X.blueprint}" fill-opacity="0.08"/>${clipped(d, `<path d="${lines}${diag}" stroke="${C.night}" stroke-width="7" fill="none"/><path d="${lines}${diag}" stroke="${X.steel}" stroke-width="3.6" fill="none"/>`)}<path d="${d}" fill="none" stroke="${C.night}" stroke-width="9" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${X.steel}" stroke-width="4.6" stroke-linejoin="round"/>`;
}

// ─────────────────────────────────────────────────────────────── scenery
function pad() {
    const stripes = Array.from({ length: 14 }, (_, i) => 22 + i * 12).map((x) => `M${x} ${GROUND}l6 0l-4 5l-6 0Z`).join('');
    return `<ellipse cx="100" cy="${GROUND + 12}" rx="92" ry="7" fill="${C.night}" opacity="0.12"/><rect x="16" y="${GROUND}" width="168" height="11" rx="4" fill="${X.steelLight}" ${ol()}/><path d="${stripes}" fill="${C.gold}"/><path d="M16 ${GROUND + 5}H184" stroke="${C.night}" stroke-width="1.4" opacity="0.4"/>`;
}
function moonGround() {
    return `<path d="M-4 ${GROUND + 2}Q60 ${GROUND - 6} 120 ${GROUND}Q170 ${GROUND + 4} 204 ${GROUND - 2}V240H-4Z" fill="${X.moon}" ${ol()}/><ellipse cx="40" cy="222" rx="12" ry="4" fill="${X.moonDark}"/><ellipse cx="150" cy="226" rx="16" ry="5" fill="${X.moonDark}"/><ellipse cx="96" cy="232" rx="8" ry="3" fill="${X.moonDark}"/>`;
}
const puff = (x, y, s = 1) => `<g opacity="0.9"><circle cx="${x - 9 * s}" cy="${y - 3 * s}" r="${6 * s}" fill="#FFFFFF" ${ol(2)}/><circle cx="${x + 9 * s}" cy="${y - 3 * s}" r="${6 * s}" fill="#FFFFFF" ${ol(2)}/><circle cx="${x}" cy="${y - 7 * s}" r="${8 * s}" fill="#F7F5F2" ${ol(2)}/></g>`;
/** Build-site gantry on the left, its arm reaching over the ship with a hook at hookY. */
function gantry(hookY) {
    const xs = [16, 34];
    const lat = [];
    for (let y = 40; y < GROUND; y += 20) lat.push(`M${xs[0]} ${y}L${xs[1]} ${y + 20}M${xs[1]} ${y}L${xs[0]} ${y + 20}`);
    return [
        `<path d="M${xs[0]} 34V${GROUND}M${xs[1]} 34V${GROUND}" stroke="${C.night}" stroke-width="${5 + SW * 2}" stroke-linecap="round"/><path d="M${xs[0]} 34V${GROUND}M${xs[1]} 34V${GROUND}" stroke="${C.blue}" stroke-width="5" stroke-linecap="round"/>`,
        `<path d="${lat.join('')}" stroke="${C.night}" stroke-width="2.4" opacity="0.75"/>`,
        bar(12, 34, 104, 34, 6, C.blue),
        `<path d="M24 34L60 20L96 34" stroke="${C.night}" stroke-width="2.4" fill="none" stroke-linejoin="round"/>`,
        `<path d="M98 37V${hookY}" stroke="${C.night}" stroke-width="2"/><path d="M98 ${hookY}q0 7 5 7t5 -5" stroke="${C.night}" stroke-width="3" fill="none" stroke-linecap="round"/>`,
        starPath(25, 26, 6),
    ].join('');
}
/** Chip at the build site in the builder's hard hat (the chip-items layer), standing on the pad. */
const chipBuilder = () => {
    const w = 54, h = (w * 206) / 196;
    return `${nest(ART.wave, 146, GROUND + 4 - h, w, h)}${nest(ART.hat, 146, GROUND + 4 - h, w, h)}`;
};
const sparkles = (pts) => pts.map(([x, y, r]) => `<path d="${star(x, y, r)}" fill="${C.gold}"/>`).join('');

// ─────────────────────────────────────────────────────────────── a ship, in any state
/**
 * stage: 1..4 (25/50/75/100 % of the Earth stage), parts: fitted part ids,
 * pose: 'build' | 'idle' | 'fly' | 'land', paint id, decal id.
 */
function ship(key, { stage = 4, parts = [], pose = 'idle', paint = 'paint-classic', decal: dec = 'decal-star', site = true, scenery = true, pilot = stage >= 4 } = {}) {
    const s = SHIPS[key];
    const p = paintOf(paint);
    ringColour = p.band;
    const has = (id) => parts.includes(id) || (pose === 'land' && id === 'part-legs');
    const out = [];
    const flying = pose === 'fly';
    const fins = (list) => (list ?? []).map(([d, f]) => (f === 'trimDark' ? `<path class="z-accent" d="${d}" fill="${p.trim}"/><path d="${d}" fill="${C.night}" opacity="0.22"/><path d="${d}" fill="none" ${ol()}/>` : solid(d, fillOf(f, p), null, { zone: ZONE_OF[f] }))).join('');
    const ghosts = (list) => (list ?? []).map(([d]) => ghost(d)).join('');

    if (scenery && pose === 'land') out.push(moonGround());
    else if (scenery && !flying) out.push(pad());
    if (pose === 'build') out.push(gantry([0, 60, 50, 40, 30][stage]));

    // behind the hull
    if (has('part-solar') && !s.solarOnWings) out.push(solar(s.solar));
    if (has('part-dish')) out.push(dish(s.dish));
    if (has('part-sunshade')) out.push(sunshade(s.sunshade));
    if (has('part-legs') && !s.legsFront) out.push(legs(s.legs, flying));
    else if (!flying && stage >= 2) out.push(s.mount.map(([a, b]) => `<path d="M${a} 184V${GROUND}H${b}V184" fill="${X.blueDeep}" ${ol()}/>`).join(''));
    else if (!flying && stage === 1) out.push(`<path d="M74 ${GROUND}L82 186H118L126 ${GROUND}" fill="none" stroke="${C.night}" stroke-width="5"/>`);
    if (flying) out.push(s.engines.map((e) => flame(e)).join(''));
    if (stage >= 3) out.push(s.engines.map(engine).join(''));
    else out.push(s.engines.map((e) => ghost(engineD(e))).join(''));

    // fins of the 75 % step sit behind the hull in B and C, in front in A
    const finsBack = key !== 'a';
    if (finsBack) out.push(stage >= 3 ? fins(s.fins3) : ghosts(s.fins3));

    // hull
    if (stage === 1) out.push(frame(s.hull, s.span, [56, 190]));
    else {
        out.push(`<path class="z-body" d="${s.hull}" fill="${p.hull}"/>`);
        if (s.seams.length) out.push(clipped(s.hull, `<path d="${s.seams.map((y) => `M0 ${y}Q100 ${y + 6} 200 ${y}`).join('')}" stroke="${C.night}" stroke-width="1.6" fill="none" opacity="0.22"/>`));
        if (s.band) out.push(clipped(s.hull, `<path d="M0 ${s.band[0]}Q100 ${s.band[0] + 7} 200 ${s.band[0]}V${s.band[1]}Q100 ${s.band[1] + 7} 0 ${s.band[1]}Z" fill="${p.trim}"/><path d="M0 ${s.band[0]}Q100 ${s.band[0] + 7} 200 ${s.band[0]}M0 ${s.band[1]}Q100 ${s.band[1] + 7} 200 ${s.band[1]}" stroke="${C.night}" stroke-width="2"/>`));
        if (has('part-foil')) out.push(foil(s.hull, s.foil));
        if (has('part-heat-shield')) out.push(s.heatshield(s));
        if (s.band9k) {
            const [b0, b1] = s.band9k;
            out.push(clipped(s.hull, `<rect x="0" y="${b0}" width="200" height="${b1 - b0}" class="z-stripe" fill="${p.band}"/><path d="M0 ${b0}H200M0 ${b1}H200" ${ol(2.4)}/>`));
            out.push(nineK(19, 98, b1 - 5, '#fff', 'stripe') + `<path d="${star(124, b0 + 7, 4.5)}" fill="${C.gold}"/>`);
        }
        if (s.details) out.push(s.details(p));
        out.push(shading(s.hull, s.span));
        out.push(`<path d="${s.hull}" fill="none" ${ol()}/>`);
        if (has('part-solar') && s.solarOnWings && stage >= 3) out.push(''); // drawn on the wings below
    }
    // C: a trim stripe across each wing, clipped to it
    if (s.wingEdges && stage >= 3) out.push(s.fins3.slice(0, 2).map(([d], i) => clipped(d, `<path d="${i ? 'M200 196L114 146' : 'M0 196L86 146'}" stroke="${p.trim}" stroke-width="9"/>`) + `<path d="${d}" fill="none" ${ol()}/>`).join(''));
    if (s.solarOnWings && has('part-solar') && stage >= 3) {
        const cells = (side) => {
            const d = side < 0 ? 'M72 116L48 154L52 172L74 172Z' : mirror('M72 116L48 154L52 172L74 172Z');
            return `<path d="${d}" fill="${X.cell}" ${ol(2.4)}/>${clipped(d, `<path d="M0 134H200M0 148H200M0 160H200M60 100V200M140 100V200" stroke="#DBEAFE" stroke-width="1.6"/>`)}`;
        };
        out.push(cells(-1) + cells(1));
    }
    if (s.finStripes && stage >= 3) out.push(s.finStripes.map((d) => `<path d="${d}" stroke="${C.cream}" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.85"/>`).join(''));
    if (!finsBack) out.push(stage >= 3 ? fins(s.fins3) : ghosts(s.fins3));
    if (has('part-legs') && s.legsFront) out.push(legs(s.legs, flying));
    if (s.fins3front) out.push(stage >= 3 ? fins(s.fins3front) : ghosts(s.fins3front));

    // window: empty glass once the hull is on, Chip inside when the ship is finished
    if (stage >= 2) {
        if (s.win) out.push(windowRound(s.win, s.ring, pilot && stage >= 4));
        else out.push(windowPill(s.winPill, s.ring, pilot && stage >= 4));
        if (s.bolts) out.push(Array.from({ length: s.bolts }, (_, i) => (i * 2 * Math.PI) / s.bolts + Math.PI / s.bolts).map((a) => `<circle cx="${(s.win.x + Math.cos(a) * (s.win.r + s.ring / 2)).toFixed(1)}" cy="${(s.win.y + Math.sin(a) * (s.win.r + s.ring / 2)).toFixed(1)}" r="1.7" fill="${C.gold}"/>`).join(''));
    }
    if (stage >= 4) {
        if (s.badge) out.push(badge(s.badge));
        out.push(decal(dec, s.decal));
    }

    // nose and the forward flaps arrive at 100 %
    if (stage >= 4) {
        out.push(solid(s.nose, fillOf(s.noseFill, p), s.noseSpan, { zone: ZONE_OF[s.noseFill] }));
        if (has('part-heat-shield') && key === 'a') out.push(s.heatshield(s));
        out.push(fins(s.fins4));
        if (s.tipStar && !has('part-chute')) out.push(`<path d="M${s.tip[0]} ${s.tip[1]}V${s.tip[1] - 6}" stroke="${C.night}" stroke-width="3.4" stroke-linecap="round"/>${starPath(s.tip[0], s.tip[1] - 9, 7)}`);
    } else {
        out.push(ghost(s.nose));
        out.push(ghosts(s.fins4));
    }

    // in front
    if (has('part-lamp')) out.push(lamp(s.lamp));
    if (has('part-chute')) out.push(chute(s.tip));
    if (has('part-filter')) out.push(visor(s.win ?? s.winPill));
    if (pose === 'land' && scenery) out.push(puff(s.legs.feet[0][0] + 4, GROUND + 2, 0.9) + puff(s.legs.feet[1][0] - 4, GROUND + 2, 0.9));
    if (pose === 'build' && site) out.push(chipBuilder());
    if (stage === 4 && pose === 'idle' && site && scenery) out.push(sparkles([[24, 40, 5], [178, 58, 4]]));

    let body = out.join('');
    if (flying) {
        body = `<g transform="rotate(6 100 120) translate(0 -14)">${body}</g>`;
        if (scenery) body += `<path d="M40 70V100M30 120V160M166 90V130M176 150V176" stroke="${X.blueprint}" stroke-width="3" stroke-linecap="round" opacity="0.45"/>` + sparkles([[20, 30, 5], [182, 36, 6], [170, 200, 4]]);
    }
    return body;
}

// ─────────────────────────────────────────────────────────────── 9KCar (6-wheel explorer)
/** Wheel with cleats (grousers), as on real six-wheel rovers. */
function wheel(x, y, r, spokes = true) {
    const cleats = Array.from({ length: 12 }, (_, i) => (i * Math.PI) / 6)
        .map((a) => `M${(x + Math.cos(a) * (r - 1)).toFixed(1)} ${(y + Math.sin(a) * (r - 1)).toFixed(1)}L${(x + Math.cos(a) * (r + 2.6)).toFixed(1)} ${(y + Math.sin(a) * (r + 2.6)).toFixed(1)}`)
        .join('');
    return `<path d="${cleats}" stroke="${C.night}" stroke-width="5" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="${r}" fill="${X.tile}" ${ol()}/><circle cx="${x}" cy="${y}" r="${r * 0.55}" class="z-wheels" fill="${X.steelLight}" ${ol(2.4)}/>${spokes ? `<path d="M${x - r * 0.3} ${y}H${x + r * 0.3}M${x} ${y - r * 0.3}V${y + r * 0.3}" stroke="${C.night}" stroke-width="2" stroke-linecap="round"/>` : ''}<path d="M${x - r * 0.55} ${y - r * 0.55}A${r * 0.8} ${r * 0.8} 0 0 1 ${x + r * 0.1} ${y - r * 0.8}" stroke="#fff" stroke-width="2" fill="none" opacity="0.35" stroke-linecap="round"/>`;
}
const shadowUnder = (x0, x1) => `<ellipse cx="${(x0 + x1) / 2}" cy="${GROUND + 4}" rx="${(x1 - x0) / 2}" ry="6" fill="${C.night}" opacity="0.14"/>`;

const CARS = {
    a: {
        name: '9KCar A · Xe Bọ Dò Đường',
        short: 'Kiểu xe tự hành thật: khung bánh "rocker-bogie", sàn pin, cột camera, Chip trong buồng kính tròn.',
        draw(p) {
            const W = [[36, 190], [96, 190], [160, 190]];
            const chassis = 'M28 140Q28 128 40 128H150Q170 128 172 146L174 156Q174 166 162 166H40Q28 166 28 156Z';
            return [
                shadowUnder(18, 182),
                // mast behind
                bar(54, 128, 54, 86, 6),
                `<rect x="36" y="64" width="38" height="24" rx="9" class="z-body" fill="${p.hull}" ${ol()}/><circle cx="48" cy="76" r="6" fill="${C.night}"/><circle cx="64" cy="76" r="6" fill="${C.night}"/><circle cx="50" cy="74" r="2" fill="#fff"/><circle cx="66" cy="74" r="2" fill="#fff"/><path d="M40 67H70" class="s-accent" stroke="${p.trim}" stroke-width="3" stroke-linecap="round"/>`,
                // antenna with the brand star
                bar(92, 128, 92, 100, 3),
                starPath(92, 96, 7),
                // solar deck
                `<path d="M26 124L106 124L102 116L30 116Z" fill="${X.cell}" ${ol()}/><path d="M46 116L44 124M66 116V124M86 116L88 124" stroke="#DBEAFE" stroke-width="1.6"/>`,
                // suspension (rocker-bogie)
                `<path d="M36 190L66 168L96 190M66 168L118 160L160 190" stroke="${C.night}" stroke-width="${6 + SW * 2}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M36 190L66 168L96 190M66 168L118 160L160 190" stroke="${X.steel}" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
                `<circle cx="66" cy="168" r="5" class="z-accent" fill="${p.trim}" ${ol(2.4)}/><circle cx="118" cy="160" r="5" class="z-accent" fill="${p.trim}" ${ol(2.4)}/>`,
                // chassis
                `<path class="z-body" d="${chassis}" fill="${p.hull}"/>`,
                clipped(chassis, `<rect x="0" y="150" width="200" height="8" class="z-accent" fill="${p.trim}"/>`),
                shading(chassis, [28, 174], { hi: 0.3, lo: 0.1 }),
                `<path d="${chassis}" fill="none" ${ol()}/>`,
                // bubble cabin with Chip
                `<path d="M112 130C112 98 128 84 146 84C164 84 176 100 176 130Z" class="z-body" fill="${p.hull}" ${ol()}/>`,
                (ringColour = p.band, windowRound({ x: 145, y: 110, r: 19 }, 5, true)),
                ...W.map(([x, y]) => wheel(x, y, 15)),
            ].join('');
        },
        badge: { x: 76, y: 144, s: 18 },
        decal: { x: 134, y: 146, s: 16 },
    },
    b: {
        name: '9KCar B · Xe Nhà Lưu Động',
        short: 'Buồng áp suất bo tròn, kính trước lớn, đèn nóc, 6 bánh to có lò xo: chắc nịch, dễ thương.',
        draw(p) {
            const body = 'M22 132C22 108 40 96 64 96H130C156 96 168 108 176 128L180 146C182 160 172 172 158 172H38C28 172 22 164 22 154Z';
            return [
                shadowUnder(14, 186),
                // springs
                ...[44, 100, 156].map((x) => `<path d="M${x - 5} 168l10 4l-10 4l10 4l-10 4" stroke="${C.night}" stroke-width="5" fill="none" stroke-linejoin="round"/><path d="M${x - 5} 168l10 4l-10 4l10 4l-10 4" stroke="${C.gold}" stroke-width="2.6" fill="none" stroke-linejoin="round"/>`),
                `<path d="${body}" fill="${p.hull}"/>`,
                clipped(body, `<rect x="0" y="154" width="200" height="20" fill="${p.trim}"/><path d="M0 154H200" stroke="${C.night}" stroke-width="2"/>`),
                shading(body, [22, 182], { hi: 0.3, lo: 0.1 }),
                `<path d="${body}" fill="none" ${ol()}/>`,
                // roof light bar and rack
                `<rect x="52" y="84" width="76" height="12" rx="5" fill="${X.steel}" ${ol()}/>`,
                ...[66, 90, 114].map((x) => `<circle cx="${x}" cy="90" r="4.4" fill="${C.gold}" ${ol(2)}/>`),
                // door with porthole
                `<path d="M40 112H74V152H40Z" fill="none" stroke="${C.night}" stroke-width="2" opacity="0.45" stroke-linejoin="round"/>`,
                (ringColour = p.band, windowRound({ x: 57, y: 126, r: 9 }, 4, false)),
                // big front window with Chip
                windowPill({ x: 142, y: 124, w: 44, h: 34 }, 5, true),
                // back box and ladder
                `<rect x="10" y="128" width="14" height="30" rx="4" fill="${X.steel}" ${ol()}/><path d="M12 138H22M12 148H22" stroke="${C.night}" stroke-width="2"/>`,
                ...[44, 100, 156].map((x) => wheel(x, 190, 17)),
            ].join('');
        },
        badge: { x: 100, y: 128, s: 20 },
        decal: { x: 98, y: 157, s: 14 },
    },
};

// ─────────────────────────────────────────────────────────────── 9KPlow (snow plough)
/** The cab of 9KPlow: two fox ears on the roof, so Chip's plough is known at a glance. */
function foxCab(x0, x1, y0, y1, p) {
    const cab = `M${x0} ${y1}V${y0 + 14}Q${x0} ${y0} ${x0 + 14} ${y0}H${x1 - 10}Q${x1} ${y0} ${x1} ${y0 + 12}V${y1}Z`;
    const ear = (x, s) => `<path d="M${x - 9 * s} ${y0 + 2}L${x - 2 * s} ${y0 - 18}L${x + 8 * s} ${y0 + 2}Z" fill="${C.orange}" ${ol()}/><path d="M${x - 4 * s} ${y0}L${x - 1.5 * s} ${y0 - 10}L${x + 3 * s} ${y0}Z" fill="${C.cream}"/><path d="M${x - 4.4 * s} ${y0 - 9}L${x - 2 * s} ${y0 - 18}L${x + 1.6 * s} ${y0 - 9}Z" fill="${C.brown}" ${ol(2)}/>`;
    ringColour = p.band;
    return [ear(x0 + 16, 1), ear(x1 - 14, -1), `<path class="z-body" d="${cab}" fill="${p.hull}"/>`, shading(cab, [x0, x1], { hi: 0.3, lo: 0.1 }), `<path d="${cab}" fill="none" ${ol()}/>`, windowPill({ x: (x0 + x1) / 2 + 2, y: y0 + 26, w: x1 - x0 - 16, h: 28 }, 4, true)].join('');
}
/** Fox-tail flag on a whip antenna, at the back. */
const tailFlag = (x, y) => `${bar(x, y, x - 6, y - 46, 2.6)}<path d="M${x - 6} ${y - 46}C${x - 30} ${y - 52} ${x - 40} ${y - 36} ${x - 32} ${y - 26}C${x - 24} ${y - 32} ${x - 14} ${y - 34} ${x - 6} ${y - 34}Z" fill="${C.orange}" ${ol(2.6)}/><path d="M${x - 32} ${y - 26}C${x - 38} ${y - 34} ${x - 34} ${y - 44} ${x - 26} ${y - 47}C${x - 28} ${y - 40} ${x - 28} ${y - 34} ${x - 32} ${y - 26}Z" fill="${C.cream}" ${ol(2)}/>`;
const snowPile = (pts) => pts.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${X.snow}" ${ol(2.4)}/>`).join('');
const flakes = (pts) => pts.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="${X.blueprint}" stroke-width="1.4"/>`).join('');

const PLOWS = {
    a: {
        name: '9KPlow A · Xe Ủi Lưỡi Cong',
        short: 'Xe xích, lưỡi ủi cong phía trước đẩy tuyết thành đống, cabin có tai cáo, cờ đuôi cáo.',
        draw(p) {
            const hood = 'M100 140H160Q170 140 170 150V178H100Z';
            const blade = 'M162 116Q200 124 198 170Q196 198 180 206H166Q184 172 166 124Z';
            return [
                shadowUnder(20, 196),
                tailFlag(40, 112),
                // track
                `<rect x="22" y="176" width="150" height="30" rx="15" fill="${X.tile}" ${ol()}/>`,
                `<path d="M30 180H164M30 202H164" stroke="#1D4ED8" stroke-width="3" stroke-dasharray="4 6"/>`,
                ...[40, 72, 104, 136].map((x) => `<circle cx="${x}" cy="191" r="8" class="z-wheels" fill="${X.steelLight}" ${ol(2.4)}/>`),
                `<circle cx="158" cy="191" r="11" fill="${X.steel}" ${ol(2.4)}/>`,
                // hood
                `<path class="z-body" d="${hood}" fill="${p.hull}"/>`,
                shading(hood, [100, 170], { hi: 0.3, lo: 0.1 }),
                `<path d="${hood}" fill="none" ${ol()}/>`,
                `<path d="M108 150H160M108 158H160M108 166H160" stroke="${C.night}" stroke-width="2.4" opacity="0.4" stroke-linecap="round"/>`,
                bar(126, 140, 126, 118, 5, X.steelDark),
                `<path d="M122 118h8" stroke="${C.night}" stroke-width="4" stroke-linecap="round"/>`,
                // cab with fox ears
                foxCab(30, 104, 96, 178, p),
                // arm and curved blade
                bar(168, 172, 182, 160, 6, X.steelDark),
                `<path class="z-blade" d="${blade}" fill="${p.trim}" ${ol()}/>`,
                `<path d="M176 126Q192 146 188 190" stroke="#fff" stroke-width="3" fill="none" opacity="0.5" stroke-linecap="round"/>`,
                `<path d="M170 204H180" stroke="${X.steel}" stroke-width="5" stroke-linecap="round"/>`,
                snowPile([[192, 200, 9], [186, 192, 7], [198, 186, 6]]),
                flakes([[184, 118, 3], [196, 112, 2.4], [176, 106, 2]]),
            ].join('');
        },
        badge: { x: 135, y: 160, s: 17 },
        decal: { x: 66, y: 162, s: 15 },
    },
    b: {
        name: '9KPlow B · Máy Thổi Tuyết',
        short: 'Xe 4 bánh lớn có xích chống trượt, trống guồng xoắn phía trước, ống thổi phun tuyết thành vòng cung.',
        draw(p) {
            const body = 'M24 172V140Q24 128 36 128H150Q160 128 160 140V172Z';
            const housing = 'M154 150H178Q194 150 194 166V196Q194 206 184 206H158Z';
            return [
                shadowUnder(18, 196),
                tailFlag(34, 128),
                `<path d="${body}" fill="${p.hull}"/>`,
                clipped(body, `<rect x="0" y="160" width="200" height="14" fill="${p.trim}"/><path d="M0 160H200" stroke="${C.night}" stroke-width="2"/>`),
                shading(body, [24, 160], { hi: 0.3, lo: 0.1 }),
                `<path d="${body}" fill="none" ${ol()}/>`,
                foxCab(60, 126, 84, 130, p),
                // chute and spray
                `<path d="M168 152V108Q168 96 156 94L146 92" stroke="${C.night}" stroke-width="${12 + SW * 2}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M168 152V108Q168 96 156 94L146 92" stroke="${p.trim}" stroke-width="12" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
                `<path d="M140 88Q120 70 108 56" stroke="#fff" stroke-width="9" fill="none" stroke-linecap="round" opacity="0.95"/><path d="M140 88Q120 70 108 56" stroke="${X.blueprint}" stroke-width="1.6" fill="none" stroke-dasharray="2 8" stroke-linecap="round"/>`,
                flakes([[104, 50, 4], [96, 58, 3], [112, 44, 3], [92, 46, 2.4], [120, 60, 2.4]]),
                // auger housing with the spiral drum
                `<path d="${housing}" fill="${X.steel}" ${ol()}/>`,
                `<rect x="162" y="160" width="26" height="40" rx="9" fill="${C.night}"/>`,
                `<path d="M164 166l22 8M164 176l22 8M164 186l22 8" stroke="${C.gold}" stroke-width="4" stroke-linecap="round"/>`,
                snowPile([[194, 202, 6], [186, 204, 5]]),
                ...[60, 128].map((x) => wheel(x, 186, 21, false) + `<path d="M${x - 15} ${186 - 15}L${x + 15} ${186 + 15}M${x + 15} ${186 - 15}L${x - 15} ${186 + 15}" stroke="${X.steelLight}" stroke-width="2" stroke-dasharray="3 3"/>`),
            ].join('');
        },
        badge: { x: 42, y: 148, s: 18 },
        decal: { x: 142, y: 146, s: 15 },
    },
};

function vehicle(def, { paint = 'paint-classic', decal: dec = 'decal-star' } = {}) {
    const p = paintOf(paint);
    return def.draw(p) + badge(def.badge) + decal(dec, def.decal);
}

// ─────────────────────────────────────────────────────────────── the old ship (for "before")
/** The Garage today: PendingVehicle's dashed outline plus the nine part layers of chip-items. */
function oldShip() {
    // PR #192 as it was: grey dashed outline and its own part layers, read from git history.
    const dash = `fill="none" stroke="#64748B" stroke-width="3" stroke-dasharray="7 7" stroke-linejoin="round"`;
    const { execFileSync } = require('child_process');
    const layers = PARTS.map((id) => {
        try {
            const raw = execFileSync('git', ['show', `${OLD_PARTS}:public/brand/chip-items/${id}.svg`], { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
            return raw.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
        } catch {
            return '';
        }
    }).join('');
    return `<path d="M72 190V60Q72 30 100 18Q128 30 128 60V190Z" fill="#F8FAFC" opacity="0.75"/><path d="M72 150H128V164H72Z" fill="#2563EB" opacity="0.8"/><path d="M72 190V60Q72 30 100 18Q128 30 128 60V190Z" ${dash}/>${layers}`;
}
/** The PR #192 commit whose part layers the "before" picture shows. */
const OLD_PARTS = 'a595e29';

// ─────────────────────────────────────────────────────────────── files
const BOX = '0 0 200 240';
const svg = (inner, { box = BOX, title } = {}) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}"${title ? ` role="img" aria-label="${title}"` : ''}>${inner}</svg>\n`;
/** One standalone SVG document: clip ids restart for each. */
const doc = (inner, o = {}) => {
    const s = svg(inner, o);
    N = 0;
    return s;
};

// ─────────────────────────────────────────────────────────────── Garage of Chip (approved directions)
/**
 * Chosen 19/12/2026: 9KShip B (with A's welds and canards), 9KCar A, 9KPlow A. The Garage page
 * (src/app/[lang]/chip/garage/garage-view.tsx, VEHICLE) stacks <img> layers, all cropped to the vehicle's `box`:
 *   back parts → <vehicle>[-<paint>].svg (or 9kship-build-NN while the hull is not done) → front parts,
 * then the decal icon at `decal` (x, y, size in box units). `box` is the crop the page shows.
 */
const GARAGE = {
    '9kship': { box: [-6, -8, 212, 236], decal: SHIPS.b.decal },
    '9kcar': { box: [8, 54, 184, 172], decal: CARS.a.decal },
    plow: { box: [2, 54, 200, 172], decal: PLOWS.a.decal },
};
const SHIP_KEY = 'b';
/** One fitted part on its own, `back` (behind the hull) or `front`. */
function partLayer(id, layer, key = SHIP_KEY) {
    const s = SHIPS[key];
    const back = layer === 'back';
    switch (id) {
        case 'part-legs':
            if (s.legsFront) return back ? legs(s.legs, false, 'centre') : legs(s.legs, false, 'sides');
            return back ? legs(s.legs, false) : '';
        case 'part-solar':
            return back && !s.solarOnWings ? solar(s.solar) : '';
        case 'part-dish':
            return back ? dish(s.dish) : '';
        case 'part-sunshade':
            return back ? sunshade(s.sunshade) : '';
        case 'part-heat-shield':
            return back === !!s.heatshieldBack ? s.heatshield(s) : '';
        case 'part-foil':
            return back ? '' : foil(s.hull, s.foil);
        case 'part-lamp':
            return back ? '' : lamp(s.lamp);
        case 'part-chute':
            return back ? '' : chute(s.tip);
        case 'part-filter':
            return back ? '' : visor(s.win ?? s.winPill);
        default:
            return '';
    }
}
/** Tile crops of each part of ship B (box units). */
const PART_ICON_BOX = {
    'part-legs': '18 160 164 54',
    'part-chute': '84 -8 32 28',
    'part-heat-shield': '56 160 88 50',
    'part-sunshade': '118 12 58 58',
    'part-solar': '0 98 200 38',
    'part-dish': '14 8 62 56',
    'part-lamp': '80 28 40 40',
    'part-foil': '56 150 88 26',
    'part-filter': '70 66 60 36',
};
const BUILD_STEPS = ['part-frame', 'part-hull', 'part-engines', 'part-nose'];
const paintSuffix = (id) => (id === 'paint-classic' ? '' : `-${id.replace('paint-', '')}`);

/** Every file the Garage serves from public/brand/chip-items/ for the vehicles. */
function garageFiles() {
    const files = {};
    const crop = (b) => b.join(' ');
    const SHIP = { box: crop(GARAGE['9kship'].box) };
    for (const paint of Object.keys(PAINTS)) {
        const sx = paintSuffix(paint);
        files[`9kship${sx}.svg`] = doc(ship(SHIP_KEY, { paint, decal: null, site: false }), SHIP);
        for (const st of [1, 2, 3]) files[`9kship-build-${st * 25}${sx}.svg`] = doc(ship(SHIP_KEY, { stage: st, pose: 'build', paint, decal: null, site: false }), SHIP);
        files[`9kcar${sx}.svg`] = doc(vehicle(CARS.a, { paint, decal: null }), { box: crop(GARAGE['9kcar'].box) });
        files[`plow${sx}.svg`] = doc(vehicle(PLOWS.a, { paint, decal: null }), { box: crop(GARAGE.plow.box) });
    }
    files['9kship-icon.svg'] = doc(ship(SHIP_KEY, { decal: null, site: false, scenery: false }), { box: '20 -6 160 214' });
    files['9kcar-icon.svg'] = doc(vehicle(CARS.a, { decal: null }), { box: crop(GARAGE['9kcar'].box) });
    files['plow-icon.svg'] = doc(vehicle(PLOWS.a, { decal: null }), { box: crop(GARAGE.plow.box) });
    for (const id of PARTS) {
        const back = partLayer(id, 'back');
        const front = partLayer(id, 'front');
        if (back) files[`${id}-back.svg`] = doc(back, SHIP);
        if (front) files[`${id}.svg`] = doc(front, SHIP);
        files[`${id}-icon.svg`] = doc(back + front, { box: PART_ICON_BOX[id] });
    }
    BUILD_STEPS.forEach((id, i) => {
        files[`${id}-icon.svg`] = doc(ship(SHIP_KEY, { stage: i + 1, decal: null, site: false, scenery: false, pilot: false }), { box: '20 -6 160 214' });
    });
    return files;
}

// ─────────────────────────────────────────────────────────────── home-page journey card (56 px)
/**
 * The two pictures of the journey card on the home page (public/brand/chip-fox/card-*.svg, written
 * by tools/brand/chip-fox/make.cjs): square, read at 48–56 px.
 *   stage1: Chip drives 9KCar on Earth while 9KShip waits on its pad (stage 1 of the journey);
 *   flying: Chip in 9KShip, flames on (stage 2 onwards).
 */
function journeyCards() {
    const car = vehicle(CARS.a, { decal: null });
    const waiting = ship(SHIP_KEY, { decal: null, site: false, scenery: false, pilot: false });
    const stage1 = [
        `<g transform="translate(112 80) scale(0.42)">${waiting}</g>`,
        `<path d="M-10 200C10 160 190 160 210 200Z" fill="#22C55E"/>`,
        `<path d="M-10 200C10 168 60 164 92 168C70 180 60 192 58 200Z" fill="#3B82F6"/>`,
        `<path d="M-10 200C10 160 190 160 210 200" fill="none" ${ol()}/>`,
        `<g transform="translate(-14 20) scale(0.8)">${car}</g>`,
    ].join('');
    const flying = ship(SHIP_KEY, { pose: 'fly', parts: ['part-legs'], decal: null, site: false, scenery: false });
    return {
        'card-stage-1.svg': doc(stage1, { box: '0 0 200 200' }),
        'card-flying.svg': doc(flying, { box: '-30 -16 260 260' }),
    };
}

/**
 * Drop-in for ship() of tools/brand/chipfox-brand/lib.cjs (PR #193, the film): same stage names,
 * same 200 × 300 box with the feet at y ≈ 288. Draws direction B. Clip ids get a "k9" prefix and
 * keep counting, so many ships can share one frame.
 *   stage: 'frame' | 'half' | 'ready' | 'flying'; pilot: Chip in the porthole
 */
function filmShip({ stage = 'ready', pilot = true } = {}) {
    const o = {
        frame: { stage: 1, pose: 'build', site: false },
        half: { stage: 3, pose: 'build', site: false },
        ready: { stage: 4, parts: ['part-legs'], pilot },
        flying: { stage: 4, pose: 'fly', parts: ['part-legs'], pilot, scenery: false },
    }[stage];
    const s = 1.3;
    const lift = stage === 'flying' ? 16 : 0;
    return `<g transform="translate(${100 - 100 * s} ${288 - GROUND * s + lift * s}) scale(${s})">${ship('b', { ...o, scenery: false })}</g>`;
}

module.exports = { GARAGE, garageFiles, journeyCards, partLayer, paintSuffix, ROOT, C, X, PAINTS, PARTS, BUILD, SHIPS, CARS, PLOWS, DECAL_IDS, GROUND, ship, filmShip, vehicle, oldShip, doc, svg, BOX };
