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
 *   - 9KShip, 9KCar, 9KPlow and the nine 9KShip parts come from tools/brand/9kship/ships.cjs
 *     (PR #195): one picture per vehicle and paint in the box "0 0 200 240" (ground y 206),
 *     9kship-build-25/50/75 while the hull is not done, and each part as <id>.svg (in front of
 *     the ship) and/or <id>-back.svg (behind it). The page stacks them (garage-view.tsx, VEHICLE).
 *   - Shapes a player may repaint carry a class: z-<zone> (fill), s-<zone> (stroke), i-<zone>
 *     (lettering on it). They style nothing by themselves (docs/nghiep-vu/139, src/lib/chip-items/paint.ts).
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
/** `on`, `edge`: the paint zones of its fill and its outline (doc 139). */
const starPath = (x, y, r, fill = C.gold, on = '', edge = '') => `<path ${on ? `class="z-${on}${edge ? ` s-${edge}` : ''}" ` : ''}d="${star(x, y, r)}" fill="${fill}" stroke="${C.night}" stroke-width="1.8" stroke-linejoin="round"/>`;

const CHIP_BOX = '6 0 196 206';

// ─────────────────────────────────────────────────────────────── Chip's accessories
// Landmarks of Chip standing (chip-fox make.cjs): head 38–162 × 30–130, ear tips (42,10) (158,10),
// eyes (78,82) (122,82), brow spots y 62, scarf band y 120–154, star pin (80,136),
// body ellipse (100,156) 34×30, front arm (126,144)→(134,172), back arm (74,144)→(66,172), tail on the right.

const ACC = {
    /** Mũ bảo hộ thợ đóng tàu (stage 1 at 25%): a yellow hard hat between the ears. */
    'hat-builder': {
        layer: [
            `<path d="M58 50C58 24 80 14 100 14C120 14 142 24 142 50Z" class="z-cap" fill="${C.gold}" ${ol()}/>`,
            `<path d="M100 14V50M84 17C80 26 79 38 80 50M116 17C120 26 121 38 120 50" stroke="${C.night}" stroke-width="2.4" fill="none" stroke-linecap="round" opacity="0.55"/>`,
            `<path d="M46 50Q100 40 154 50L152 58Q100 50 48 58Z" class="z-brim" fill="${C.gold}" ${ol()}/>`,
            `<path d="M70 26C76 21 84 18 92 18" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity="0.7"/>`,
            starPath(100, 32, 6, C.orange, 'star'),
        ],
        icon: '36 6 128 60',
    },
    /** Mũ len (7-day streak): a knitted beanie with a pom-pom; the ears stay out. */
    beanie: {
        layer: [
            `<path d="M62 54C60 28 80 18 100 18C120 18 140 28 138 54Z" class="z-cap" fill="${X.teal}" ${ol()}/>`,
            `<path d="M76 24V52M88 20V52M100 19V52M112 20V52M124 24V52" stroke="#fff" stroke-width="2.4" opacity="0.35" stroke-linecap="round"/>`,
            `<rect x="56" y="46" width="88" height="14" rx="7" class="z-brim" fill="${C.cream}" ${ol()}/>`,
            `<path d="M66 53H134" class="s-cap" stroke="${X.teal}" stroke-width="2.4" stroke-dasharray="3 5" stroke-linecap="round"/>`,
            `<circle cx="100" cy="14" r="9" class="z-pompom" fill="${C.cream}" ${ol()}/>`,
        ],
        icon: '44 0 112 70',
    },
    /** Mũ phi hành gia (Earth stage done): a clear bubble round the whole head, with a collar. */
    helmet: {
        layer: [
            `<ellipse cx="100" cy="72" rx="88" ry="66" fill="${X.sky}" opacity="0.16"/>`,
            `<ellipse cx="100" cy="72" rx="88" ry="66" fill="none" class="s-edge" stroke="#93C5FD" stroke-width="5"/>`,
            `<ellipse cx="100" cy="72" rx="90.5" ry="68.5" fill="none" stroke="${C.night}" stroke-width="${SW}"/>`,
            `<path d="M34 56C40 32 62 14 88 10" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none" opacity="0.85"/>`,
            `<path d="M152 104C158 96 162 88 164 80" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity="0.7"/>`,
            `<path d="M36 112Q100 146 164 112L166 124Q100 160 34 124Z" class="z-collar" fill="${X.steel}" ${ol()}/>`,
            `<circle cx="58" cy="128" r="3.4" fill="${C.night}"/><circle cx="142" cy="128" r="3.4" fill="${C.night}"/>`,
            starPath(100, 140, 7, C.gold, 'star'),
        ],
        icon: '8 0 184 160',
    },
    /** Băng đô kỷ lục (5 personal bests): a red sweatband with a gold star, knot on the right. */
    headband: {
        layer: [
            `<path d="M44 58Q100 32 156 58L154 70Q100 46 46 70Z" class="z-band" fill="${X.red}" ${ol()}/>`,
            `<path d="M52 61Q100 40 148 61" stroke="#fff" stroke-width="2.4" fill="none" opacity="0.55" stroke-linecap="round"/>`,
            `<path d="M154 62L176 54L172 70Z" class="z-band" fill="${X.red}" ${ol()}/><path d="M154 66L174 80L160 82Z" class="z-band" fill="${X.red}" ${ol()}/>`,
            starPath(100, 50, 8, C.gold, 'star'),
        ],
        icon: '36 26 148 62',
    },
    /** Kính bảo hộ (level 3): round workshop goggles over the eyes; the eyes show through. */
    goggles: {
        layer: [
            `<path d="M38 80Q48 76 60 80M140 80Q152 76 162 80" class="s-strap" stroke="${C.brown}" stroke-width="7" stroke-linecap="round" fill="none"/>`,
            `<path d="M38 80Q48 76 60 80M140 80Q152 76 162 80" stroke="${C.night}" stroke-width="1.6" stroke-linecap="round" fill="none" opacity="0.6"/>`,
            ...[78, 122].map((x) => `<circle cx="${x}" cy="82" r="17" class="z-glass" fill="${C.sky ?? X.sky}" opacity="0.35"/><circle cx="${x}" cy="82" r="17" fill="none" class="s-frame" stroke="${C.brown}" stroke-width="6"/><circle cx="${x}" cy="82" r="20" fill="none" ${ol()}/><circle cx="${x}" cy="82" r="14" fill="none" stroke="${C.night}" stroke-width="1.6"/><path d="M${x - 9} ${74}A11 11 0 0 1 ${x + 2} ${70}" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.9"/>`),
            `<path d="M95 82Q100 76 105 82" class="s-frame" stroke="${C.brown}" stroke-width="5" fill="none" stroke-linecap="round"/>`,
        ],
        icon: '34 58 132 48',
    },
    /** Kính lọc nắng (Sun stage done): dark lenses in a gold frame, like a solar filter. */
    sunglasses: {
        layer: [
            ...[78, 122].map((x) => `<rect x="${x - 17}" y="70" width="34" height="25" rx="11" class="z-glass" fill="${C.night}" opacity="0.92"/><rect x="${x - 17}" y="70" width="34" height="25" rx="11" fill="none" class="s-frame" stroke="${C.gold}" stroke-width="4"/><path d="M${x - 9} 77L${x - 2} 77" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity="0.85"/>${`<path d="${star(x + 8, 86, 3.6)}" class="z-frame" fill="${C.gold}"/>`}`),
            `<path d="M95 79Q100 75 105 79" class="s-frame" stroke="${C.gold}" stroke-width="4" fill="none" stroke-linecap="round"/>`,
            `<path d="M61 78L44 74M139 78L156 74" class="s-frame" stroke="${C.gold}" stroke-width="4" stroke-linecap="round"/>`,
        ],
        icon: '40 62 120 40',
    },
    /** Khăn len đỏ mùa đông ("Mùa Giáng Sinh 2026"): replaces the blue scarf, same cut, knitted stripes. */
    /** Khăn hành trình (starter kit, doc 75): night blue, a gold hem and the brand star. */
    'scarf-voyage': {
        layer: [
            `<path d="M124 130L138 166L124 170L114 136Z" class="z-tail" fill="${C.night}" ${ol()}/>`,
            `<path d="M124 160L136 157" class="s-edge" stroke="${C.gold}" stroke-width="4" stroke-linecap="round"/>`,
            `<path d="M58 120Q100 140 142 120L144 133Q100 154 56 133Z" class="z-scarf" fill="#4338CA" ${ol()}/>`,
            `<path d="M58 130Q100 150 142 130" class="s-edge" stroke="${C.gold}" stroke-width="3" fill="none" stroke-linecap="round"/>`,
            starPath(80, 136, 7.5, C.gold, 'star'),
        ],
        icon: '50 112 100 70',
    },
    'scarf-winter': {
        layer: [
            `<path d="M124 130L138 166L124 170L114 136Z" class="z-scarf" fill="${X.red}" ${ol()}/>`,
            `<path d="M120 146L132 142M124 156L135 152" class="s-stripes" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`,
            `<path d="M58 120Q100 140 142 120L144 133Q100 154 56 133Z" class="z-scarf" fill="${X.red}" ${ol()}/>`,
            `<path d="M57 126Q100 146 143 126" class="s-stripes" stroke="#fff" stroke-width="3" fill="none" stroke-dasharray="6 6" stroke-linecap="round"/>`,
            `<path d="M138 166L140 174M131 168L132 176M124 170L124 178" class="s-fringe" stroke="${C.cream}" stroke-width="3" stroke-linecap="round"/>`,
            starPath(80, 136, 7.5, C.gold, 'star'),
        ],
        icon: '50 112 100 70',
    },
    /** Áo phao (Neptune stage done): a warm padded jacket with a cream collar; sleeves over both arms. */
    parka: {
        layer: [
            `<path d="M74 146L66 168" stroke="${C.night}" stroke-width="${17 + SW * 2}" stroke-linecap="round"/><path d="M74 146L66 168" class="s-coat" stroke="${X.teal}" stroke-width="17" stroke-linecap="round"/>`,
            `<ellipse cx="100" cy="158" rx="37" ry="30" class="z-coat" fill="${X.teal}" ${ol()}/>`,
            `<path d="M70 150Q100 160 130 150M68 166Q100 176 132 166M76 180Q100 188 124 180" stroke="${C.night}" stroke-width="2" fill="none" opacity="0.4" stroke-linecap="round"/>`,
            `<path d="M100 132V186" stroke="${C.night}" stroke-width="2.4" opacity="0.6"/>`,
            `<path d="M60 128Q100 146 140 128L142 138Q100 158 58 138Z" class="z-collar" fill="${C.cream}" ${ol()}/>`,
            `<path d="M126 146L134 168" stroke="${C.night}" stroke-width="${17 + SW * 2}" stroke-linecap="round"/><path d="M126 146L134 168" class="s-coat" stroke="${X.teal}" stroke-width="17" stroke-linecap="round"/>`,
            `<circle cx="134" cy="172" r="8.6" fill="${C.brown}" ${ol()}/>`,
            starPath(82, 140, 6.5, C.gold, 'star'),
        ],
        icon: '52 118 100 80',
    },
    /** Ba lô dụng cụ (10 different games): a pack behind Chip's back, a wrench in its pocket. */
    backpack: {
        layer: [
            `<rect x="34" y="124" width="46" height="60" rx="13" class="z-body" fill="${C.blue}" ${ol()}/>`,
            `<rect x="38" y="150" width="32" height="26" rx="7" class="z-pocket" fill="#1D4ED8" ${ol(2.6)}/>`,
            `<path d="M38 136Q56 128 78 134" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none" opacity="0.5"/>`,
            `<path d="M46 126L44 112L58 112L60 124" fill="${X.steel}" ${ol(2.6)}/>`,
            `<circle cx="51" cy="109" r="5" fill="none" stroke="${C.night}" stroke-width="2.6"/>`,
            starPath(54, 163, 5, C.gold, 'star'),
        ],
        strap: [
            `<path d="M70 130Q80 150 78 176" stroke="${C.night}" stroke-width="${7 + SW * 2}" fill="none" stroke-linecap="round"/><path d="M70 130Q80 150 78 176" class="s-pocket" stroke="#1D4ED8" stroke-width="7" fill="none" stroke-linecap="round"/>`,
            `<path d="M130 130Q120 150 122 176" stroke="${C.night}" stroke-width="${7 + SW * 2}" fill="none" stroke-linecap="round"/><path d="M130 130Q120 150 122 176" class="s-pocket" stroke="#1D4ED8" stroke-width="7" fill="none" stroke-linecap="round"/>`,
            `<rect x="73" y="156" width="10" height="7" rx="2" class="z-buckle" fill="${C.gold}" ${ol(2)}/><rect x="117" y="156" width="10" height="7" rx="2" class="z-buckle" fill="${C.gold}" ${ol(2)}/>`,
        ],
        icon: '26 100 64 90',
    },
};

// ─────────────────────────────────────────────────────────────── vehicles and 9KShip parts
// Drawn by tools/brand/9kship/ships.cjs (PR #195, directions approved 19/12/2026): 9KShip B,
// 9KCar A, 9KPlow A, one file per paint, and the nine fitted parts as layers placed on 9KShip.
const VEHICLES = require('../9kship/ships.cjs');

// ─────────────────────────────────────────────────────────────── decals and paints (tile icons)
const DECAL = {
    'decal-star': [starPath(50, 50, 34, C.gold, 'star', 'edge')],
    'decal-ship': [
        `<circle cx="50" cy="50" r="38" class="z-background" fill="#4338CA" ${ol()}/>`,
        `<path d="M36 60L26 74L38 70ZM64 60L74 74L62 70Z" class="z-accent" fill="${C.orange}" ${ol(2.6)}/>`,
        `<path d="M50 18Q68 34 64 68H36Q32 34 50 18Z" class="z-body" fill="${C.cream}" ${ol(2.8)}/>`,
        `<path d="M50 18Q59 26 62 38H38Q41 26 50 18Z" class="z-accent" fill="${C.orange}" ${ol(2.6)}/>`,
        `<circle cx="50" cy="50" r="7.5" fill="${X.sea}" ${ol(2.6)}/>`,
        `<path d="M44 70L50 82L56 70Z" class="z-flame" fill="${C.gold}" ${ol(2.4)}/>`,
    ],
    'decal-earth': [
        `<circle cx="50" cy="50" r="34" class="z-sea" fill="${X.sea}" ${ol()}/>`,
        `<path d="M30 30Q40 26 48 34Q44 44 52 48Q60 58 50 70Q40 66 38 56Q28 50 30 30ZM60 22Q74 28 80 42Q70 44 64 36Q58 32 60 22ZM66 58Q76 56 80 62Q74 74 64 76Q60 68 66 58Z" class="z-land" fill="${X.green}"/>`,
        `<circle cx="50" cy="50" r="34" fill="none" ${ol()}/>`,
    ],
    'decal-boot': [
        `<path d="M34 16H66V60Q66 84 50 84Q34 84 34 60Z" class="z-sole" fill="${X.steelDark}" ${ol()}/>`,
        ...[24, 34, 44, 54, 64, 74].map((y) => `<path d="M38 ${y}H62" class="s-lines" stroke="${C.night}" stroke-width="3" stroke-linecap="round" opacity="0.5"/>`),
    ],
    'decal-rings': [
        `<ellipse cx="50" cy="52" rx="42" ry="12" transform="rotate(-14 50 52)" fill="none" class="s-rings" stroke="${C.gold}" stroke-width="7"/>`,
        `<circle cx="50" cy="50" r="22" class="z-planet" fill="#FCD34D" ${ol()}/>`,
        `<path d="M8 62A42 12 -14 0 0 92 42" transform="rotate(0 50 52)" fill="none" class="s-rings" stroke="${C.gold}" stroke-width="7" stroke-linecap="round"/>`,
        `<path d="M8 62A42 12 -14 0 0 92 42" fill="none" stroke="${C.night}" stroke-width="1.6" opacity="0.5"/>`,
    ],
    /** Hoa mai (Tết): five yellow petals. */
    'decal-blossom': [
        ...[0, 72, 144, 216, 288].map((a) => `<ellipse cx="50" cy="30" rx="13" ry="18" class="z-petals" fill="#FDE047" ${ol(2.6)} transform="rotate(${a} 50 50)"/>`),
        `<circle cx="50" cy="50" r="10" class="z-heart" fill="${C.orange}" ${ol(2.6)}/>`,
        ...[0, 72, 144, 216, 288].map((a) => `<path d="M50 50L50 40" stroke="${C.brown}" stroke-width="2" transform="rotate(${a + 36} 50 50)"/>`),
    ],
};

const DISPLAY = {
    'shelf-globe': [
        `<path d="M50 86L50 96M34 98H66" class="s-base" stroke="${C.brown}" stroke-width="6" stroke-linecap="round"/>`,
        `<path d="M24 28A34 34 0 0 0 76 80" class="s-arm" stroke="${C.gold}" stroke-width="4" fill="none" stroke-linecap="round"/>`,
        `<circle cx="50" cy="52" r="28" class="z-sea" fill="${X.sea}" ${ol()}/>`,
        `<path d="M34 38Q42 34 48 42Q44 50 52 54Q58 62 50 72Q42 68 40 60Q32 54 34 38ZM58 30Q70 36 74 48Q66 48 62 42Q56 38 58 30Z" class="z-land" fill="${X.green}"/>`,
        `<circle cx="50" cy="52" r="28" fill="none" ${ol()}/>`,
    ],
    'shelf-logbook': [
        `<path d="M22 16H74Q80 16 80 22V80Q80 86 74 86H22Z" class="z-cover" fill="#4338CA" ${ol()}/>`,
        `<path d="M30 78H80V84Q80 86 74 86H30Z" class="z-pages" fill="${C.cream}" ${ol(2.4)}/>`,
        `<path d="M32 16V78" class="s-lines" stroke="${C.gold}" stroke-width="4"/>`,
        `<path d="M42 62Q50 40 60 48T72 30" stroke="${C.cream}" stroke-width="3" fill="none" stroke-dasharray="5 5" stroke-linecap="round"/>`,
        `<circle cx="42" cy="62" r="4.5" fill="${X.sea}" ${ol(2)}/>`,
        starPath(71, 30, 8, C.gold, 'lines'),
        `<path d="M62 86V96L66 92L70 96V86Z" class="z-ribbon" fill="${C.orange}" ${ol(2)}/>`,
    ],
    'shelf-trophy': [
        `<path d="M30 22H70V40Q70 62 50 64Q30 62 30 40Z" class="z-cup" fill="${C.gold}" ${ol()}/>`,
        `<path d="M30 28Q16 28 18 40Q20 50 32 50M70 28Q84 28 82 40Q80 50 68 50" stroke="${C.night}" stroke-width="${4 + SW}" fill="none"/><path d="M30 28Q16 28 18 40Q20 50 32 50M70 28Q84 28 82 40Q80 50 68 50" class="s-cup" stroke="${C.gold}" stroke-width="4" fill="none"/>`,
        `<path d="M44 64H56V76H44Z" class="z-cup" fill="${C.gold}" ${ol()}/><rect x="32" y="76" width="36" height="14" rx="3" class="z-base" fill="${C.brown}" ${ol()}/>`,
        `<path d="M38 28Q38 44 46 52" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none" opacity="0.7"/>`,
        `<path d="${star(50, 40, 8)}" class="z-star" fill="#fff" opacity="0.9"/>`,
    ],
    /** Mẫu đá Mặt Trăng (a cast copy on a plinth, like the ones in museums). */
    'shelf-moon-rock': [
        `<rect x="24" y="74" width="52" height="18" rx="3" class="z-base" fill="${C.brown}" ${ol()}/>`,
        `<path d="M30 74Q26 52 40 44Q50 34 62 42Q76 46 72 62Q72 72 68 74Z" class="z-rock" fill="${X.rock}" ${ol()}/>`,
        `<circle cx="44" cy="56" r="4" fill="${X.steelDark}" opacity="0.6"/><circle cx="58" cy="50" r="3" fill="${X.steelDark}" opacity="0.6"/><circle cx="60" cy="64" r="2.4" fill="${X.steelDark}" opacity="0.6"/>`,
        `<path d="M36 83H64" class="s-lines" stroke="${C.gold}" stroke-width="3" stroke-linecap="round"/>`,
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
    // His blue scarf is an item too: its two pieces and its pin are paint zones (doc 139). Same picture.
    const zoned = base
        .replace(/<path (?=d="M(?:124 130L138 166|58 120Q100 140)[^"]*" fill="#2563EB")/g, '<path class="z-scarf" ')
        .replace(/<path (?=d="M80 128\.5[^"]*" fill="#FBBF24")/, '<path class="z-star" ');
    if (zoned.split('class="z-').length !== 4) throw new Error('chip-toan-than.svg: the scarf and its pin were not found, check the paint zones');
    files['chip-base.svg'] = zoned;

    for (const [id, a] of Object.entries(ACC)) {
        files[`${id}.svg`] = svg(CHIP_BOX, a.layer);
        if (a.strap) files[`${id}-strap.svg`] = svg(CHIP_BOX, a.strap);
        files[`${id}-icon.svg`] = svg(a.icon, [...a.layer, ...(a.strap ?? [])]);
    }
    for (const [id, d] of Object.entries(DECAL)) files[`${id}-icon.svg`] = svg('0 0 100 100', d);
    for (const [id, d] of Object.entries(DISPLAY)) files[`${id}-icon.svg`] = svg('0 0 100 100', d);
    const paints = { 'paint-classic': ['#FFF7ED', '#F97316'], 'paint-sunset': ['#F97316', '#FBBF24'], 'paint-night': ['#1E1B4B', '#FBBF24'], 'paint-snow': ['#E0F2FE', '#0EA5E9'] };
    for (const [id, [h, t]] of Object.entries(paints)) files[`${id}-icon.svg`] = svg('0 0 100 100', swatch(h, t));
    // 9KShip, 9KCar, 9KPlow (per paint), the ship's build steps and the nine part layers.
    Object.assign(files, VEHICLES.garageFiles());
    // The blue scarf is part of Chip's own drawing: its tile is the scarf cut out of it.
    files['scarf-blue-icon.svg'] = svg('50 112 100 70', [
        `<path d="M124 130L138 166L124 170L114 136Z" class="z-scarf" fill="${C.blue}" ${ol()}/>`,
        `<path d="M58 120Q100 140 142 120L144 133Q100 154 56 133Z" class="z-scarf" fill="${C.blue}" ${ol()}/>`,
        starPath(80, 136, 7.5, C.gold, 'star'),
    ]);
    return files;
}

const files = build();
fs.mkdirSync(OUT, { recursive: true });
for (const f of fs.readdirSync(OUT)) if (f.endsWith('.svg') && !(f in files)) fs.unlinkSync(path.join(OUT, f));
for (const [n, c] of Object.entries(files)) fs.writeFileSync(path.join(OUT, n), c);
const bytes = Object.values(files).reduce((s, c) => s + c.length, 0);
console.log(`wrote ${Object.keys(files).length} files (${(bytes / 1024).toFixed(1)} kB) to ${path.relative(ROOT, OUT)}`);

module.exports = { files, C, X, ACC, DECAL, DISPLAY, CHIP_BOX };

if (process.argv.includes('--board')) require('./board.cjs')(files);
