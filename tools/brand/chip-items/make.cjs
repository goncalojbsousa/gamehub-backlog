/**
 * Vật phẩm của Chip: every item picture, drawn from scratch in code (docs/nghiep-vu/44-he-vat-pham-chip.md).
 *
 * Same hand as Chip (tools/brand/chip-fox/make.cjs): the same eight colours, a dark outline
 * 3.2 units wide in a 200-unit box, round joins, the brand's four-point star. Nothing is
 * traced or copied from any other game, brand, character or vehicle.
 *
 * Layers (DiceBear / Open Peeps idea: one picture per part, all in the same box, stacked):
 *   - Chip: every accessory layer uses the box of docs/brand/chip-fox/chip-toan-than.svg
 *     ("6 0 196 206"), so <img> tags stacked in one square line up exactly.
 *     Chip himself (chip-base.svg) is copied unchanged from that file: this tool does not redraw him.
 *   - 9KShip, 9KCar, Xe ủi tuyết: drawn by the session of PR #187 (docs/brand/chip-fox/9kship.svg,
 *     chip-lai-9kcar.svg, chip-lai-xe-ui-tuyet.svg), copied here unchanged like Chip.
 *     Ship parts are drawn round a ship at x 72–128 (ANCHOR) and moved onto 9KShip's wider hull
 *     (x ≈ 58–142 in its box "-12 -14 224 224") by FIT_TO_SHIP: side parts shift out, middle
 *     parts widen. Re-check with --board if 9KShip changes shape.
 *   - Every item also gets <id>-icon.svg, cropped for its grid tile.
 *
 *   node tools/brand/chip-items/make.cjs           → public/brand/chip-items/*.svg
 *   node tools/brand/chip-items/make.cjs --board   → also docs/brand/chip-items/board-{sang,toi}.png (Playwright)
 */
const fs = require('fs');
const path = require('path');

// Same palette as tools/brand/chip-fox/make.cjs (kept in step by hand; that file is another session's).
const C = {
    orange: '#F97316',
    shade: '#EA580C',
    cream: '#FFF7ED',
    brown: '#7C2D12',
    blue: '#2563EB',
    gold: '#FBBF24',
    coral: '#FB7185',
    night: '#1E1B4B',
};
// A few more, only for items.
const X = {
    red: '#DC2626',
    sky: '#DBEAFE',
    steel: '#94A3B8',
    steelDark: '#64748B',
    teal: '#0D9488',
    cell: '#1D4ED8',
    white: '#FFFFFF',
    green: '#22C55E',
    sea: '#3B82F6',
    rock: '#A8A29E',
};
const SW = 3.2;
const ol = (w = SW) => `stroke="${C.night}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;

/** The brand's four-point star (same formula as chip-fox). */
function star(x, y, r) {
    const k = r * 0.28;
    return `M${x} ${y - r}Q${x + k} ${y - k} ${x + r} ${y}Q${x + k} ${y + k} ${x} ${y + r}Q${x - k} ${y + k} ${x - r} ${y}Q${x - k} ${y - k} ${x} ${y - r}Z`;
}
const starPath = (x, y, r, fill = C.gold) => `<path d="${star(x, y, r)}" fill="${fill}" stroke="${C.night}" stroke-width="1.8" stroke-linejoin="round"/>`;

const CHIP_BOX = '6 0 196 206';
const SHIP_BOX = '-12 -14 224 224'; // = docs/brand/chip-fox/9kship.svg

// ─────────────────────────────────────────────────────────────── Chip's accessories
// Landmarks of Chip standing (chip-fox make.cjs): head 38–162 × 30–130, ear tips (42,10) (158,10),
// eyes (78,82) (122,82), brow spots y 62, scarf band y 120–154, star pin (80,136),
// body ellipse (100,156) 34×30, front arm (126,144)→(134,172), back arm (74,144)→(66,172), tail on the right.

const ACC = {
    /** Mũ bảo hộ thợ đóng tàu (stage 1 at 25%): a yellow hard hat between the ears. */
    'hat-builder': {
        layer: [
            `<path d="M58 50C58 24 80 14 100 14C120 14 142 24 142 50Z" fill="${C.gold}" ${ol()}/>`,
            `<path d="M100 14V50M84 17C80 26 79 38 80 50M116 17C120 26 121 38 120 50" stroke="${C.night}" stroke-width="2.4" fill="none" stroke-linecap="round" opacity="0.55"/>`,
            `<path d="M46 50Q100 40 154 50L152 58Q100 50 48 58Z" fill="${C.gold}" ${ol()}/>`,
            `<path d="M70 26C76 21 84 18 92 18" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity="0.7"/>`,
            starPath(100, 32, 6, C.orange),
        ],
        icon: '36 6 128 60',
    },
    /** Mũ len (7-day streak): a knitted beanie with a pom-pom; the ears stay out. */
    beanie: {
        layer: [
            `<path d="M62 54C60 28 80 18 100 18C120 18 140 28 138 54Z" fill="${X.teal}" ${ol()}/>`,
            `<path d="M76 24V52M88 20V52M100 19V52M112 20V52M124 24V52" stroke="#fff" stroke-width="2.4" opacity="0.35" stroke-linecap="round"/>`,
            `<rect x="56" y="46" width="88" height="14" rx="7" fill="${C.cream}" ${ol()}/>`,
            `<path d="M66 53H134" stroke="${X.teal}" stroke-width="2.4" stroke-dasharray="3 5" stroke-linecap="round"/>`,
            `<circle cx="100" cy="14" r="9" fill="${C.cream}" ${ol()}/>`,
        ],
        icon: '44 0 112 70',
    },
    /** Mũ phi hành gia (Earth stage done): a clear bubble round the whole head, with a collar. */
    helmet: {
        layer: [
            `<ellipse cx="100" cy="72" rx="88" ry="66" fill="${X.sky}" opacity="0.16"/>`,
            `<ellipse cx="100" cy="72" rx="88" ry="66" fill="none" stroke="#93C5FD" stroke-width="5"/>`,
            `<ellipse cx="100" cy="72" rx="90.5" ry="68.5" fill="none" stroke="${C.night}" stroke-width="${SW}"/>`,
            `<path d="M34 56C40 32 62 14 88 10" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none" opacity="0.85"/>`,
            `<path d="M152 104C158 96 162 88 164 80" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity="0.7"/>`,
            `<path d="M36 112Q100 146 164 112L166 124Q100 160 34 124Z" fill="${X.steel}" ${ol()}/>`,
            `<circle cx="58" cy="128" r="3.4" fill="${C.night}"/><circle cx="142" cy="128" r="3.4" fill="${C.night}"/>`,
            starPath(100, 140, 7),
        ],
        icon: '8 0 184 160',
    },
    /** Băng đô kỷ lục (5 personal bests): a red sweatband with a gold star, knot on the right. */
    headband: {
        layer: [
            `<path d="M44 58Q100 32 156 58L154 70Q100 46 46 70Z" fill="${X.red}" ${ol()}/>`,
            `<path d="M52 61Q100 40 148 61" stroke="#fff" stroke-width="2.4" fill="none" opacity="0.55" stroke-linecap="round"/>`,
            `<path d="M154 62L176 54L172 70Z" fill="${X.red}" ${ol()}/><path d="M154 66L174 80L160 82Z" fill="${X.red}" ${ol()}/>`,
            starPath(100, 50, 8),
        ],
        icon: '36 26 148 62',
    },
    /** Kính bảo hộ (level 3): round workshop goggles over the eyes; the eyes show through. */
    goggles: {
        layer: [
            `<path d="M38 80Q48 76 60 80M140 80Q152 76 162 80" stroke="${C.brown}" stroke-width="7" stroke-linecap="round" fill="none"/>`,
            `<path d="M38 80Q48 76 60 80M140 80Q152 76 162 80" stroke="${C.night}" stroke-width="1.6" stroke-linecap="round" fill="none" opacity="0.6"/>`,
            ...[78, 122].map((x) => `<circle cx="${x}" cy="82" r="17" fill="${C.sky ?? X.sky}" opacity="0.35"/><circle cx="${x}" cy="82" r="17" fill="none" stroke="${C.brown}" stroke-width="6"/><circle cx="${x}" cy="82" r="20" fill="none" ${ol()}/><circle cx="${x}" cy="82" r="14" fill="none" stroke="${C.night}" stroke-width="1.6"/><path d="M${x - 9} ${74}A11 11 0 0 1 ${x + 2} ${70}" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.9"/>`),
            `<path d="M95 82Q100 76 105 82" stroke="${C.brown}" stroke-width="5" fill="none" stroke-linecap="round"/>`,
        ],
        icon: '34 58 132 48',
    },
    /** Kính lọc nắng (Sun stage done): dark lenses in a gold frame, like a solar filter. */
    sunglasses: {
        layer: [
            ...[78, 122].map((x) => `<rect x="${x - 17}" y="70" width="34" height="25" rx="11" fill="${C.night}" opacity="0.92"/><rect x="${x - 17}" y="70" width="34" height="25" rx="11" fill="none" stroke="${C.gold}" stroke-width="4"/><path d="M${x - 9} 77L${x - 2} 77" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity="0.85"/>${`<path d="${star(x + 8, 86, 3.6)}" fill="${C.gold}"/>`}`),
            `<path d="M95 79Q100 75 105 79" stroke="${C.gold}" stroke-width="4" fill="none" stroke-linecap="round"/>`,
            `<path d="M61 78L44 74M139 78L156 74" stroke="${C.gold}" stroke-width="4" stroke-linecap="round"/>`,
        ],
        icon: '40 62 120 40',
    },
    /** Khăn len đỏ mùa đông ("Mùa Giáng Sinh 2026"): replaces the blue scarf, same cut, knitted stripes. */
    'scarf-winter': {
        layer: [
            `<path d="M124 130L138 166L124 170L114 136Z" fill="${X.red}" ${ol()}/>`,
            `<path d="M120 146L132 142M124 156L135 152" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`,
            `<path d="M58 120Q100 140 142 120L144 133Q100 154 56 133Z" fill="${X.red}" ${ol()}/>`,
            `<path d="M57 126Q100 146 143 126" stroke="#fff" stroke-width="3" fill="none" stroke-dasharray="6 6" stroke-linecap="round"/>`,
            `<path d="M138 166L140 174M131 168L132 176M124 170L124 178" stroke="${C.cream}" stroke-width="3" stroke-linecap="round"/>`,
            starPath(80, 136, 7.5),
        ],
        icon: '50 112 100 70',
    },
    /** Áo phao (Neptune stage done): a warm padded jacket with a cream collar; sleeves over both arms. */
    parka: {
        layer: [
            `<path d="M74 146L66 168" stroke="${C.night}" stroke-width="${17 + SW * 2}" stroke-linecap="round"/><path d="M74 146L66 168" stroke="${X.teal}" stroke-width="17" stroke-linecap="round"/>`,
            `<ellipse cx="100" cy="158" rx="37" ry="30" fill="${X.teal}" ${ol()}/>`,
            `<path d="M70 150Q100 160 130 150M68 166Q100 176 132 166M76 180Q100 188 124 180" stroke="${C.night}" stroke-width="2" fill="none" opacity="0.4" stroke-linecap="round"/>`,
            `<path d="M100 132V186" stroke="${C.night}" stroke-width="2.4" opacity="0.6"/>`,
            `<path d="M60 128Q100 146 140 128L142 138Q100 158 58 138Z" fill="${C.cream}" ${ol()}/>`,
            `<path d="M126 146L134 168" stroke="${C.night}" stroke-width="${17 + SW * 2}" stroke-linecap="round"/><path d="M126 146L134 168" stroke="${X.teal}" stroke-width="17" stroke-linecap="round"/>`,
            `<circle cx="134" cy="172" r="8.6" fill="${C.brown}" ${ol()}/>`,
            starPath(82, 140, 6.5),
        ],
        icon: '52 118 100 80',
    },
    /** Ba lô dụng cụ (10 different games): a pack behind Chip's back, a wrench in its pocket. */
    backpack: {
        layer: [
            `<rect x="34" y="124" width="46" height="60" rx="13" fill="${C.blue}" ${ol()}/>`,
            `<rect x="38" y="150" width="32" height="26" rx="7" fill="#1D4ED8" ${ol(2.6)}/>`,
            `<path d="M38 136Q56 128 78 134" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none" opacity="0.5"/>`,
            `<path d="M46 126L44 112L58 112L60 124" fill="${X.steel}" ${ol(2.6)}/>`,
            `<circle cx="51" cy="109" r="5" fill="none" stroke="${C.night}" stroke-width="2.6"/>`,
            starPath(54, 163, 5),
        ],
        strap: [
            `<path d="M70 130Q80 150 78 176" stroke="${C.night}" stroke-width="${7 + SW * 2}" fill="none" stroke-linecap="round"/><path d="M70 130Q80 150 78 176" stroke="#1D4ED8" stroke-width="7" fill="none" stroke-linecap="round"/>`,
            `<path d="M130 130Q120 150 122 176" stroke="${C.night}" stroke-width="${7 + SW * 2}" fill="none" stroke-linecap="round"/><path d="M130 130Q120 150 122 176" stroke="#1D4ED8" stroke-width="7" fill="none" stroke-linecap="round"/>`,
            `<rect x="73" y="156" width="10" height="7" rx="2" fill="${C.gold}" ${ol(2)}/><rect x="117" y="156" width="10" height="7" rx="2" fill="${C.gold}" ${ol(2)}/>`,
        ],
        icon: '26 100 64 90',
    },
};

// ─────────────────────────────────────────────────────────────── 9KShip parts
/** Where the parts below were drawn round (a ship at x 72–128, y 18–190). */
const ANCHOR = { left: 72, right: 128, top: 18, shoulder: 44, base: 190, mid: 100 };
/** How each part is moved onto 9KShip (hull x ≈ 58–142, window centre ≈ (100, 79), base ≈ y 186). */
const FIT_TO_SHIP = {
    'part-legs': 'translate(100 0) scale(1.5 1) translate(-100 0) translate(0 -8)',
    'part-chute': 'translate(14 -6)',
    'part-heat-shield': 'translate(100 0) scale(1.5 1) translate(-100 0) translate(0 -4)',
    // Left side, between the solar wing and the fin.
    'part-sunshade': 'translate(-20 80) scale(1 0.65)',
    // At window height, pushed clear of the hull.
    'part-solar': 'translate(100 0) scale(1.15 1) translate(-100 0) translate(0 -36)',
    'part-dish': 'translate(10 -10)',
    // Mirrored to the right side, above the parachute pod.
    'part-lamp': 'translate(14 -40) translate(200 0) scale(-1 1)',
    // Under the "9K", above the orange band.
    'part-foil': 'translate(100 0) scale(1.5 1) translate(-100 0) translate(0 22)',
    'part-filter': 'translate(100 0) scale(1.5 1) translate(-100 0) translate(0 34)',
};

const PART = {
    // Stage 1: the four steps of building the ship. Icons only: on the ship they ARE the ship (PR #187).
    'part-frame': {
        icon: [
            `<path d="M70 196V58L100 22L130 58V196" fill="none" ${ol()}/>`,
            `<path d="M70 196L130 150L70 104L130 58M130 196L70 150L130 104L70 58" stroke="${X.steelDark}" stroke-width="4" fill="none" stroke-linecap="round"/>`,
            `<path d="M66 150H134M66 104H134M66 58H134" stroke="${C.night}" stroke-width="4" stroke-linecap="round"/>`,
            `<path d="M54 200H146" stroke="${C.night}" stroke-width="6" stroke-linecap="round"/>`,
        ],
        box: '40 10 120 200',
    },
    'part-hull': {
        icon: [
            `<path d="M62 40Q100 26 138 40V180Q100 194 62 180Z" fill="${C.cream}" ${ol()}/>`,
            `<path d="M62 86Q100 100 138 86M62 134Q100 148 138 134" stroke="${C.night}" stroke-width="2.6" fill="none"/>`,
            ...[52, 98, 146].flatMap((y) => [76, 100, 124].map((x) => `<circle cx="${x}" cy="${y + (x === 100 ? 6 : 0)}" r="3" fill="${X.steelDark}"/>`)),
            `<path d="M74 50Q86 44 98 44" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none"/>`,
        ],
        box: '44 20 112 180',
    },
    'part-engines': {
        icon: [
            `<rect x="56" y="40" width="88" height="40" rx="10" fill="${X.steel}" ${ol()}/>`,
            ...[78, 122].map((x) => `<path d="M${x - 12} 80L${x - 22} 140H${x + 22}L${x + 12} 80Z" fill="${X.steelDark}" ${ol()}/><ellipse cx="${x}" cy="140" rx="22" ry="6" fill="${C.night}"/>`),
            `<path d="M66 50H134" stroke="#fff" stroke-width="4" opacity="0.6" stroke-linecap="round"/>`,
            starPath(100, 60, 8),
        ],
        box: '40 30 120 124',
    },
    'part-nose': {
        icon: [
            `<path d="M62 160C62 100 80 50 100 26C120 50 138 100 138 160Z" fill="${C.cream}" ${ol()}/>`,
            `<path d="M70 120Q100 130 130 120" stroke="${C.blue}" stroke-width="8" fill="none"/>`,
            `<circle cx="100" cy="88" r="16" fill="${X.sky}" stroke="${C.blue}" stroke-width="6"/><circle cx="100" cy="88" r="19" fill="none" ${ol()}/>`,
            `<path d="M100 26V12" stroke="${C.night}" stroke-width="4" stroke-linecap="round"/>`,
            starPath(100, 9, 8),
        ],
        box: '44 0 112 170',
    },
    // Stage 2..10: one part each, fitted on the ship; the science is in doc 44 §3.
    /** Mặt Trăng: spring landing legs with wide pads (1/6 gravity, soft dust). */
    'part-legs': {
        layer: [
            ...[
                [80, 172, 48, 224],
                [120, 172, 152, 224],
            ].map(
                ([x1, y1, x2, y2]) =>
                    `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${C.night}" stroke-width="${7 + SW * 2}" stroke-linecap="round"/><path d="M${x1} ${y1}L${x2} ${y2}" stroke="${X.steel}" stroke-width="7" stroke-linecap="round"/>` +
                    `<path d="M${x1 + (x2 - x1) * 0.35} ${y1 + (y2 - y1) * 0.35}l${x2 > x1 ? 8 : -8} 2l${x2 > x1 ? -10 : 10} 5l${x2 > x1 ? 8 : -8} 3l${x2 > x1 ? -10 : 10} 5" stroke="${C.gold}" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` +
                    `<ellipse cx="${x2}" cy="${y2 + 4}" rx="16" ry="5.5" fill="${X.steelDark}" ${ol()}/>`
            ),
        ],
        box: '26 160 148 76',
    },
    /** Sao Hỏa: a parachute pod (thin air: landers slow down with a chute, then rockets). */
    'part-chute': {
        layer: [
            `<rect x="126" y="140" width="20" height="34" rx="6" fill="${C.cream}" ${ol()}/>`,
            `<path d="M126 150H146M126 162H146" stroke="${X.red}" stroke-width="4"/>`,
            `<path d="M128 140Q136 130 144 140" fill="${X.red}" ${ol(2.4)}/>`,
        ],
        icon: [
            `<path d="M30 92C30 46 170 46 170 92Q152 84 135 92Q118 84 100 92Q82 84 65 92Q48 84 30 92Z" fill="${X.red}" ${ol()}/>`,
            `<path d="M65 92C66 70 80 56 100 52C120 56 134 70 135 92Q118 84 100 92Q82 84 65 92Z" fill="#fff"/>`,
            `<path d="M65 92C66 70 80 56 100 52C120 56 134 70 135 92" fill="none" stroke="${C.night}" stroke-width="2"/>`,
            `<path d="M30 92L94 168M65 92L97 168M135 92L103 168M170 92L106 168" stroke="${C.night}" stroke-width="2" opacity="0.7"/>`,
            `<rect x="88" y="164" width="24" height="22" rx="5" fill="${C.cream}" ${ol()}/>`,
        ],
        box: '20 40 160 152',
    },
    /** Sao Kim: a white heat shield under the ship (about 465 °C at the ground). */
    'part-heat-shield': {
        layer: [
            `<path d="M60 188Q100 176 140 188L136 200Q100 212 64 200Z" fill="#F1F5F9" ${ol()}/>`,
            `<path d="M76 186L78 204M92 183L93 206M108 183L107 206M124 186L122 204" stroke="${X.steel}" stroke-width="2"/>`,
            `<path d="M62 194Q100 182 138 194" stroke="${X.steel}" stroke-width="2" fill="none"/>`,
        ],
        box: '52 168 96 48',
    },
    /** Sao Thủy: a sunshade on a strut (closest to the Sun). */
    'part-sunshade': {
        layer: [
            `<path d="M72 70H58" stroke="${C.night}" stroke-width="${5 + SW * 2}" stroke-linecap="round"/><path d="M72 70H58" stroke="${X.steel}" stroke-width="5" stroke-linecap="round"/>`,
            `<path d="M58 34Q40 70 58 106L48 108Q28 70 48 32Z" fill="#F8FAFC" ${ol()}/>`,
            `<path d="M52 44Q42 70 52 96" stroke="${C.gold}" stroke-width="3" fill="none" stroke-linecap="round"/>`,
        ],
        box: '24 24 56 92',
    },
    /** Sao Mộc: two big solar wings (sunlight there is about 1/25 of Earth's). */
    'part-solar': {
        layer: [
            `<path d="M72 112H66M128 112H134" stroke="${C.night}" stroke-width="${5 + SW * 2}" stroke-linecap="round"/><path d="M72 112H66M128 112H134" stroke="${X.steel}" stroke-width="5"/>`,
            ...[
                [6, 66],
                [134, 194],
            ].map(
                ([a, b]) =>
                    `<rect x="${a}" y="100" width="${b - a}" height="24" rx="3" fill="${X.cell}" ${ol()}/>` +
                    `<path d="M${a + (b - a) / 4} 100V124M${a + (b - a) / 2} 100V124M${a + (3 * (b - a)) / 4} 100V124M${a} 112H${b}" stroke="#93C5FD" stroke-width="1.6"/>` +
                    `<path d="M${a + 4} 104L${a + 14} 104" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity="0.8"/>`
            ),
        ],
        box: '0 92 200 40',
    },
    /** Sao Thổ: a high-gain dish antenna (very far from Earth: messages take over an hour). */
    'part-dish': {
        layer: [
            `<path d="M122 62L150 40" stroke="${C.night}" stroke-width="${4 + SW * 2}" stroke-linecap="round"/><path d="M122 62L150 40" stroke="${X.steel}" stroke-width="4" stroke-linecap="round"/>`,
            `<path d="M134 22Q164 18 176 46Q150 58 134 22Z" fill="#F8FAFC" ${ol()}/>`,
            `<path d="M155 34L172 18" stroke="${C.night}" stroke-width="2.6" stroke-linecap="round"/><circle cx="173" cy="17" r="3.6" fill="${C.gold}" ${ol(2)}/>`,
        ],
        box: '116 8 70 62',
    },
    /** Sao Thiên Vương: a headlamp (it spins tipped over, each pole has decades of night). */
    'part-lamp': {
        layer: [
            `<path d="M58 150L6 176L6 132Z" fill="${C.gold}" opacity="0.35"/>`,
            `<path d="M72 142H62V158H72" fill="${X.steel}" ${ol()}/>`,
            `<path d="M62 140Q52 150 62 160Z" fill="${C.gold}" ${ol()}/>`,
        ],
        box: '0 124 80 60',
    },
    /** Sao Hải Vương: gold insulation blanket round the middle (very cold, far from the Sun). */
    'part-foil': {
        layer: [
            `<path d="M70 128H130V150H70Z" fill="${C.gold}" ${ol()}/>`,
            `<path d="M76 132L82 146M90 130L86 148M100 132L104 146M112 130L110 148M122 132L126 146" stroke="#B45309" stroke-width="1.8" stroke-linecap="round" opacity="0.7"/>`,
            `<path d="M74 132H96" stroke="#fff" stroke-width="2.4" opacity="0.7" stroke-linecap="round"/>`,
        ],
        box: '60 118 80 42',
    },
    /** Mặt Trời: a light filter over the windows (never look at the Sun directly). */
    'part-filter': {
        layer: [
            `<path d="M80 36Q100 28 120 36L124 50Q100 42 76 50Z" fill="#78350F" opacity="0.9" ${ol(2.6)}/>`,
            `<path d="M84 39Q92 36 100 35" stroke="${C.gold}" stroke-width="2.4" stroke-linecap="round" fill="none"/>`,
        ],
        box: '66 22 68 36',
    },
};

// ─────────────────────────────────────────────────────────────── decals and paints (tile icons)
const DECAL = {
    'decal-star': [starPath(50, 50, 34)],
    'decal-earth': [
        `<circle cx="50" cy="50" r="34" fill="${X.sea}" ${ol()}/>`,
        `<path d="M30 30Q40 26 48 34Q44 44 52 48Q60 58 50 70Q40 66 38 56Q28 50 30 30ZM60 22Q74 28 80 42Q70 44 64 36Q58 32 60 22ZM66 58Q76 56 80 62Q74 74 64 76Q60 68 66 58Z" fill="${X.green}"/>`,
        `<circle cx="50" cy="50" r="34" fill="none" ${ol()}/>`,
    ],
    'decal-boot': [
        `<path d="M34 16H66V60Q66 84 50 84Q34 84 34 60Z" fill="${X.steelDark}" ${ol()}/>`,
        ...[24, 34, 44, 54, 64, 74].map((y) => `<path d="M38 ${y}H62" stroke="${C.night}" stroke-width="3" stroke-linecap="round" opacity="0.5"/>`),
    ],
    'decal-rings': [
        `<ellipse cx="50" cy="52" rx="42" ry="12" transform="rotate(-14 50 52)" fill="none" stroke="${C.gold}" stroke-width="7"/>`,
        `<circle cx="50" cy="50" r="22" fill="#FCD34D" ${ol()}/>`,
        `<path d="M8 62A42 12 -14 0 0 92 42" transform="rotate(0 50 52)" fill="none" stroke="${C.gold}" stroke-width="7" stroke-linecap="round"/>`,
        `<path d="M8 62A42 12 -14 0 0 92 42" fill="none" stroke="${C.night}" stroke-width="1.6" opacity="0.5"/>`,
    ],
    /** Hoa mai (Tết): five yellow petals. */
    'decal-blossom': [
        ...[0, 72, 144, 216, 288].map((a) => `<ellipse cx="50" cy="30" rx="13" ry="18" fill="#FDE047" ${ol(2.6)} transform="rotate(${a} 50 50)"/>`),
        `<circle cx="50" cy="50" r="10" fill="${C.orange}" ${ol(2.6)}/>`,
        ...[0, 72, 144, 216, 288].map((a) => `<path d="M50 50L50 40" stroke="${C.brown}" stroke-width="2" transform="rotate(${a + 36} 50 50)"/>`),
    ],
};

const DISPLAY = {
    'shelf-globe': [
        `<path d="M50 86L50 96M34 98H66" stroke="${C.brown}" stroke-width="6" stroke-linecap="round"/>`,
        `<path d="M24 28A34 34 0 0 0 76 80" stroke="${C.gold}" stroke-width="4" fill="none" stroke-linecap="round"/>`,
        `<circle cx="50" cy="52" r="28" fill="${X.sea}" ${ol()}/>`,
        `<path d="M34 38Q42 34 48 42Q44 50 52 54Q58 62 50 72Q42 68 40 60Q32 54 34 38ZM58 30Q70 36 74 48Q66 48 62 42Q56 38 58 30Z" fill="${X.green}"/>`,
        `<circle cx="50" cy="52" r="28" fill="none" ${ol()}/>`,
    ],
    'shelf-trophy': [
        `<path d="M30 22H70V40Q70 62 50 64Q30 62 30 40Z" fill="${C.gold}" ${ol()}/>`,
        `<path d="M30 28Q16 28 18 40Q20 50 32 50M70 28Q84 28 82 40Q80 50 68 50" stroke="${C.night}" stroke-width="${4 + SW}" fill="none"/><path d="M30 28Q16 28 18 40Q20 50 32 50M70 28Q84 28 82 40Q80 50 68 50" stroke="${C.gold}" stroke-width="4" fill="none"/>`,
        `<path d="M44 64H56V76H44Z" fill="${C.gold}" ${ol()}/><rect x="32" y="76" width="36" height="14" rx="3" fill="${C.brown}" ${ol()}/>`,
        `<path d="M38 28Q38 44 46 52" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none" opacity="0.7"/>`,
        `<path d="${star(50, 40, 8)}" fill="#fff" opacity="0.9"/>`,
    ],
    /** Mẫu đá Mặt Trăng (a cast copy on a plinth, like the ones in museums). */
    'shelf-moon-rock': [
        `<rect x="24" y="74" width="52" height="18" rx="3" fill="${C.brown}" ${ol()}/>`,
        `<path d="M30 74Q26 52 40 44Q50 34 62 42Q76 46 72 62Q72 72 68 74Z" fill="${X.rock}" ${ol()}/>`,
        `<circle cx="44" cy="56" r="4" fill="${X.steelDark}" opacity="0.6"/><circle cx="58" cy="50" r="3" fill="${X.steelDark}" opacity="0.6"/><circle cx="60" cy="64" r="2.4" fill="${X.steelDark}" opacity="0.6"/>`,
        `<path d="M36 83H64" stroke="${C.gold}" stroke-width="3" stroke-linecap="round"/>`,
    ],
};

/** Paint swatch: a rounded tile split along the diagonal, hull colour and trim colour. */
function swatch(hull, trim) {
    return [
        `<rect x="12" y="12" width="76" height="76" rx="18" fill="${hull}"/>`,
        `<path d="M88 40V70Q88 88 70 88H40Z" fill="${trim}"/>`,
        `<path d="M24 30Q30 22 40 20" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity="0.6"/>`,
        `<rect x="12" y="12" width="76" height="76" rx="18" fill="none" ${ol()}/>`,
    ];
}

// ─────────────────────────────────────────────────────────────── files
const svg = (box, inner, size) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}"${size ? ` width="${size}" height="${size}"` : ''}>${inner.join('')}</svg>\n`;

const ROOT = path.join(__dirname, '..', '..', '..');
const OUT = path.join(ROOT, 'public/brand/chip-items');

function build() {
    const files = {};
    // Chip himself: copied unchanged from the chip-fox drawing (another session's work, PR #187).
    const basePath = path.join(ROOT, 'docs/brand/chip-fox/chip-toan-than.svg');
    if (!fs.existsSync(basePath)) throw new Error('docs/brand/chip-fox/chip-toan-than.svg is missing: merge claude/linh-vat-cao-chip first');
    const base = fs.readFileSync(basePath, 'utf8').replace(/ width="\d+" height="\d+"/, '').replace(/ role="img" aria-label="[^"]*"/, '');
    if (!base.includes(`viewBox="${CHIP_BOX}"`)) throw new Error(`chip-toan-than.svg no longer uses viewBox ${CHIP_BOX}: re-check the accessory positions`);
    files['chip-base.svg'] = base;

    for (const [id, a] of Object.entries(ACC)) {
        files[`${id}.svg`] = svg(CHIP_BOX, a.layer);
        if (a.strap) files[`${id}-strap.svg`] = svg(CHIP_BOX, a.strap);
        files[`${id}-icon.svg`] = svg(a.icon, [...a.layer, ...(a.strap ?? [])]);
    }
    for (const [id, p] of Object.entries(PART)) {
        if (p.layer) files[`${id}.svg`] = svg(SHIP_BOX, [`<g transform="${FIT_TO_SHIP[id] ?? ''}">`, ...p.layer, '</g>']);
        files[`${id}-icon.svg`] = svg(p.icon ? (p.box ?? '0 0 200 240') : p.box, p.icon ?? p.layer);
    }
    for (const [id, d] of Object.entries(DECAL)) files[`${id}-icon.svg`] = svg('0 0 100 100', d);
    for (const [id, d] of Object.entries(DISPLAY)) files[`${id}-icon.svg`] = svg('0 0 100 100', d);
    const paints = { 'paint-classic': ['#F8FAFC', '#F97316'], 'paint-sunset': ['#F97316', '#FBBF24'], 'paint-night': ['#1E1B4B', '#FBBF24'], 'paint-snow': ['#E0F2FE', '#0EA5E9'] };
    for (const [id, [h, t]] of Object.entries(paints)) files[`${id}-icon.svg`] = svg('0 0 100 100', swatch(h, t));
    // The three vehicles: PR #187's drawings, copied unchanged (layer and tile alike).
    const vehicles = { '9kship': '9kship.svg', '9kcar': 'chip-lai-9kcar.svg', plow: 'chip-lai-xe-ui-tuyet.svg' };
    for (const [id, file] of Object.entries(vehicles)) {
        const src = path.join(ROOT, 'docs/brand/chip-fox', file);
        if (!fs.existsSync(src)) throw new Error(`docs/brand/chip-fox/${file} is missing: merge claude/linh-vat-cao-chip first`);
        const art = fs.readFileSync(src, 'utf8').replace(/ width="\d+" height="\d+"/, '').replace(/ role="img" aria-label="[^"]*"/, '');
        files[`${id}.svg`] = art;
        files[`${id}-icon.svg`] = art;
    }
    // The blue scarf is part of Chip's own drawing: its tile is the scarf cut out of it.
    files['scarf-blue-icon.svg'] = svg('50 112 100 70', [
        `<path d="M124 130L138 166L124 170L114 136Z" fill="${C.blue}" ${ol()}/>`,
        `<path d="M58 120Q100 140 142 120L144 133Q100 154 56 133Z" fill="${C.blue}" ${ol()}/>`,
        starPath(80, 136, 7.5),
    ]);
    return files;
}

const files = build();
fs.mkdirSync(OUT, { recursive: true });
for (const f of fs.readdirSync(OUT)) if (f.endsWith('.svg') && !(f in files)) fs.unlinkSync(path.join(OUT, f));
for (const [n, c] of Object.entries(files)) fs.writeFileSync(path.join(OUT, n), c);
const bytes = Object.values(files).reduce((s, c) => s + c.length, 0);
console.log(`wrote ${Object.keys(files).length} files (${(bytes / 1024).toFixed(1)} kB) to ${path.relative(ROOT, OUT)}`);

module.exports = { files, C, X, ACC, PART, DECAL, DISPLAY, ANCHOR, CHIP_BOX, SHIP_BOX };

if (process.argv.includes('--board')) require('./board.cjs')(files);
