#!/usr/bin/env node
/**
 * Trạm 9KShip (docs/nghiep-vu/75-sua-tram-9kship.md): draws the hangar and its nine pieces.
 *
 *   node tools/brand/chip-station/make.cjs   → public/brand/chip-station/*.svg
 *
 * room.svg, beam.svg, clutter-1.svg, clutter-2.svg and pennants.svg fill the 800 × 600 room.
 * Every piece has <id>.svg (mended) and <id>-broken.svg, drawn in its own box; the boxes are in
 * PIECES (src/lib/chip/station.ts) and the sizes here must match them (tests/player/chip-station.test.ts).
 * All drawn by hand for Game9K: no outside picture, font, script or link. The car is the
 * Garage's own 9KCar (public/brand/chip-items/9kcar.svg).
 */
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '../../..');
const OUT = path.join(ROOT, 'public/brand/chip-station');
const O = '#1E1B4B';
const line = (w = 3.2) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const rect = (x, y, w, h, fill, r = 4, sw = 3.2) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${line(sw)}/>`;
const flat = (x, y, w, h, fill, r = 0, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${extra}/>`;
const p = (d, fill = 'none', sw = 3.2) => `<path d="${d}" fill="${fill}" ${line(sw)}/>`;
const mark = (d, color, sw = 2.4) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`;
const dot = (x, y, r, fill, sw = 3.2) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${sw ? line(sw) : ''}/>`;
const shade = (x, y, rx, ry = 5) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${O}" opacity="0.18"/>`;
const star = (x, y, r, fill = '#FBBF24') => {
    const k = r * 0.28;
    return `<path d="M${x} ${y - r}Q${x + k} ${y - k} ${x + r} ${y}Q${x + k} ${y + k} ${x} ${y + r}Q${x - k} ${y + k} ${x - r} ${y}Q${x - k} ${y - k} ${x} ${y - r}Z" fill="${fill}"/>`;
};
const turn = (deg, x, y, body) => `<g transform="rotate(${deg} ${x} ${y})">${body}</g>`;
const web = (x, y, dx, dy) =>
    mark(`M${x} ${y}L${x + dx * 80} ${y + dy * 14}M${x} ${y}L${x + dx * 58} ${y + dy * 54}M${x} ${y}L${x + dx * 14} ${y + dy * 78}M${x + dx * 40} ${y + dy * 7}Q${x + dx * 32} ${y + dy * 20} ${x + dx * 29} ${y + dy * 27}Q${x + dx * 18} ${y + dy * 32} ${x + dx * 7} ${y + dy * 39}M${x + dx * 66} ${y + dy * 11}Q${x + dx * 54} ${y + dy * 30} ${x + dx * 48} ${y + dy * 45}Q${x + dx * 28} ${y + dy * 54} ${x + dx * 12} ${y + dy * 64}`, '#E2E8F0', 2);
const saturn = (x, y, r) =>
    `<g transform="rotate(-18 ${x} ${y})"><ellipse cx="${x}" cy="${y}" rx="${r * 2.1}" ry="${r * 0.62}" fill="none" stroke="#D6BC8A" stroke-width="${r * 0.32}"/><circle cx="${x}" cy="${y}" r="${r}" fill="#F2D39B"/><path d="M${x - r * 0.96} ${y - r * 0.28}H${x + r * 0.96}M${x - r * 0.9} ${y - r * 0.55 + r * 0.95}H${x + r * 0.9}" stroke="#DDB373" stroke-width="${r * 0.16}"/><path d="M${x - r * 2.1} ${y}A${r * 2.1} ${r * 0.62} 0 0 0 ${x + r * 2.1} ${y}" fill="none" stroke="#D6BC8A" stroke-width="${r * 0.32}"/></g>`;

const files = {};
const put = (name, w, h, body) => (files[`${name}.svg`] = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">${body}</svg>\n`);

// ── The room ────────────────────────────────────────────────────────────────────────────
{
    let b = flat(0, 0, 800, 440, '#B7C6E0');
    for (const x of [0, 200, 400, 600]) b += flat(x + 6, 10, 188, 418, '#C4D1E8', 10);
    for (const x of [200, 400, 600]) b += flat(x - 6, 0, 12, 440, '#8FA2C6');
    for (const x of [200, 400, 600]) for (const y of [24, 414]) b += `<circle cx="${x}" cy="${y}" r="3" fill="#6B7DA6"/>`;
    b += flat(0, 0, 800, 12, '#6B7DA6') + flat(0, 420, 800, 20, '#6B7DA6') + flat(0, 420, 800, 4, '#F97316');
    // Floor in perspective.
    b += flat(0, 440, 800, 160, '#8796B8');
    b += mark('M400 440V600M250 440L150 600M100 440L-90 600M550 440L650 600M700 440L890 600M0 486H800M0 540H800', '#76869F', 2);
    // The ship's pad.
    b += `<ellipse cx="400" cy="444" rx="150" ry="22" fill="#5A6A92" ${line(3)}/><ellipse cx="400" cy="440" rx="132" ry="17" fill="#FDE68A" stroke="#F59E0B" stroke-width="3" stroke-dasharray="16 12"/>`;
    put('room', 800, 600, b);
}
put('beam', 800, 600, `<defs><radialGradient id="g" cx="0.5" cy="0" r="1"><stop offset="0" stop-color="#FEF3C7" stop-opacity="0.55"/><stop offset="1" stop-color="#FEF3C7" stop-opacity="0"/></radialGradient></defs><path d="M96 92H154L420 600H-120Z" fill="url(#g)"/>`);
{
    const crate = (x, y, s, c) => rect(x, y, s, s, c, 3) + mark(`M${x + 6} ${y + 6}L${x + s - 6} ${y + s - 6}M${x + s - 6} ${y + 6}L${x + 6} ${y + s - 6}`, O, 2.4);
    put('clutter-1', 800, 600, web(0, 12, 1, 1) + web(800, 12, -1, 1) + crate(742, 392, 46, '#B08968') + crate(748, 352, 38, '#C9A27E'));
    // Rags, bolts and a puddle on the floor.
    put(
        'clutter-2',
        800,
        600,
        `<ellipse cx="300" cy="566" rx="52" ry="9" fill="#475577" opacity="0.7"/>` +
            p('M206 470Q222 452 240 466Q262 458 268 476Q244 490 206 470Z', '#A3B18A', 2.6) +
            [[352, 498], [366, 574], [570, 574], [226, 586], [566, 470]].map(([x, y]) => dot(x, y, 5, '#94A3B8', 2.2)).join('') +
            shade(272, 448, 30) +
            rect(250, 404, 44, 40, '#94A3B8', 4) +
            mark('M250 416H294M250 432H294', O, 2.2)
    );
}
{
    const colors = ['#F97316', '#FBBF24', '#2563EB', '#10B981'];
    let b = mark('M0 18Q200 74 400 18Q600 74 800 18', O, 3);
    for (let i = 0; i < 20; i++) {
        const x = 20 + i * 40;
        const t = (x % 400) / 400;
        const y = 18 + 2 * t * (1 - t) * 56;
        b += `<path d="M${x - 11} ${y.toFixed(1)}L${x + 11} ${y.toFixed(1)}L${x} ${(y + 24).toFixed(1)}Z" fill="${colors[i % 4]}" ${line(2.2)}/>`;
    }
    put('pennants', 800, 600, b);
}

// ── 1 · Lights ──────────────────────────────────────────────────────────────────────────
put('lights', 130, 130, p('M65 0V44', 'none', 5) + `<circle cx="65" cy="92" r="34" fill="#FEF3C7" opacity="0.55"/>` + dot(65, 88, 15, '#FDE047') + p('M22 88Q28 44 65 42Q102 44 108 88Z', '#F97316') + mark('M38 76Q44 58 60 54', '#FDBA74', 4) + rect(56, 34, 18, 12, '#64748B', 3, 2.6));
put('lights-broken', 130, 130, p('M65 0V26L58 34', 'none', 5) + turn(24, 65, 60, dot(65, 88, 13, '#64748B') + p('M58 78L66 88L60 96', 'none', 2.2) + p('M22 88Q28 44 65 42Q102 44 108 88Z', '#94A3B8') + p('M44 88L52 74L46 64', 'none', 2.2) + rect(56, 34, 18, 12, '#64748B', 3, 2.6)));

// ── 2 · Radio ───────────────────────────────────────────────────────────────────────────
const shelf = (deg) => turn(deg, 70, 104, rect(4, 100, 132, 11, '#B08968', 3));
put('radio', 140, 120, shelf(0) + p('M98 42L118 10', 'none', 4) + dot(118, 10, 5, '#F97316', 2.6) + mark('M127 2Q134 10 129 19', '#FBBF24', 3) + rect(22, 40, 96, 60, '#2563EB', 9) + dot(48, 70, 18, '#DBEAFE') + mark('M38 64H58M36 70H60M38 76H58', O, 2.2) + rect(74, 50, 34, 16, '#FDE68A', 3, 2.4) + mark('M92 52V64', '#EF4444', 2.6) + dot(80, 82, 6, '#F97316', 2.4) + dot(101, 82, 6, '#10B981', 2.4));
put('radio-broken', 140, 120, shelf(5) + p('M98 44L112 28L128 40', 'none', 4) + turn(-4, 70, 80, rect(22, 40, 96, 60, '#94A3B8', 9) + dot(48, 70, 18, '#64748B') + rect(72, 48, 38, 42, '#334155', 3, 2.4)) + mark('M84 62Q96 84 82 100', '#EF4444', 2.8) + mark('M96 60Q92 78 106 96', '#FBBF24', 2.8));

// ── 3 · Telescope ───────────────────────────────────────────────────────────────────────
const tripod = p('M96 112L58 208M96 112L136 208M96 112V204', 'none', 10) + `<path d="M96 112L58 208M96 112L136 208M96 112V204" fill="none" stroke="#B08968" stroke-width="5" stroke-linecap="round"/>`;
put('telescope', 170, 220, shade(96, 210, 60) + tripod + turn(32, 96, 96, rect(14, 76, 112, 38, '#F8FAFC', 6) + rect(4, 70, 22, 50, '#F97316', 6) + rect(126, 84, 26, 22, '#2563EB', 4) + rect(150, 88, 12, 14, '#64748B', 3, 2.6) + flat(54, 78, 10, 34, '#2563EB') + mark('M34 86H48', '#CBD5E1', 4)) + dot(96, 108, 9, '#FBBF24'));
put('telescope-broken', 170, 220, shade(92, 210, 66) + p('M100 130L70 206M100 130L138 206', 'none', 10) + `<path d="M100 130L70 206M100 130L138 206" fill="none" stroke="#8D7B68" stroke-width="5" stroke-linecap="round"/>` + turn(-30, 90, 146, rect(20, 142, 104, 36, '#CBD5E1', 6) + rect(10, 136, 22, 48, '#94A3B8', 6) + p('M16 142L26 158L18 172', 'none', 2.2) + rect(124, 150, 24, 20, '#64748B', 4)) + mark('M22 208L52 204', '#8D7B68', 7));

// ── Microscope, on its little stand ─────────────────────────────────────────────────────
{
    const stand = shade(52, 124, 44) + rect(18, 92, 9, 32, '#8D6E4F', 2) + rect(77, 92, 9, 32, '#8D6E4F', 2) + rect(8, 84, 88, 11, '#C08552', 3);
    const scope = (a, b, glass) =>
        rect(26, 72, 52, 11, a, 4) + `<path d="M66 74Q86 50 62 28" fill="none" ${line(13)}/><path d="M66 74Q86 50 62 28" fill="none" stroke="${b}" stroke-width="7" stroke-linecap="round"/>` +
        rect(28, 57, 36, 6, a, 2, 2.6) + turn(-18, 50, 34, rect(41, 10, 18, 34, b, 4) + rect(43, 2, 14, 11, a, 3, 2.6) + rect(45, 43, 10, 10, a, 2, 2.6)) + `<ellipse cx="45" cy="56" rx="8" ry="3.4" fill="${glass}" ${line(2)}/>` + dot(72, 50, 6, '#FBBF24', 2.4);
    put('microscope', 104, 128, stand + scope('#2563EB', '#F8FAFC', '#7DD3FC'));
    put('microscope-broken', 104, 128, turn(-4, 52, 90, stand) + turn(62, 50, 62, scope('#64748B', '#CBD5E1', '#64748B')) + mark('M14 66L24 58M12 54L20 52', '#94A3B8', 2.4));
}

// ── 4 · Workbench ───────────────────────────────────────────────────────────────────────
const hammer = (x, y) => p(`M${x} ${y}V${y + 34}`, 'none', 7) + mark(`M${x} ${y}V${y + 34}`, '#B08968', 3.4) + rect(x - 11, y - 7, 22, 11, '#94A3B8', 3, 2.6);
put(
    'workbench',
    230,
    150,
    shade(115, 146, 104) +
        rect(20, 4, 190, 62, '#FDE68A', 5) + hammer(48, 20) +
        p('M84 16V48', 'none', 7) + mark('M84 16V48', '#CBD5E1', 3.4) + `<path d="M76 10Q76 22 84 22Q92 22 92 10" fill="none" ${line(5)}/>` +
        dot(122, 34, 15, '#CBD5E1') + dot(122, 34, 5, '#FDE68A', 2.6) +
        rect(150, 16, 48, 34, '#DBEAFE', 3, 2.6) + mark('M174 20V46M166 34L174 20L182 34M168 46H180', '#2563EB', 2.4) +
        rect(24, 94, 13, 50, '#8D6E4F', 2) + rect(193, 94, 13, 50, '#8D6E4F', 2) + rect(10, 80, 210, 16, '#C08552', 4) +
        rect(140, 56, 58, 25, '#EF4444', 4) + p('M156 56Q169 42 182 56', 'none', 4) + rect(163, 64, 12, 8, '#FBBF24', 2, 2) +
        rect(46, 108, 60, 32, '#2563EB', 4) + mark('M50 124H102', '#DBEAFE', 2.4) + rect(70, 113, 12, 6, '#FBBF24', 2, 1.8)
);
put(
    'workbench-broken',
    230,
    150,
    shade(115, 146, 104) +
        turn(-4, 115, 40, rect(20, 14, 190, 54, '#CBBF9A', 5) + p('M150 14L142 30L154 44', 'none', 2.4)) +
        turn(9, 30, 90, rect(24, 94, 13, 46, '#7A6652', 2) + rect(10, 80, 208, 16, '#A08468', 4) + p('M120 80L126 96', 'none', 2.4)) +
        turn(64, 180, 134, rect(160, 128, 44, 12, '#7A6652', 2)) + turn(80, 90, 126, hammer(90, 112)) + rect(118, 122, 34, 22, '#94A3B8', 3) + dot(60, 140, 5, '#94A3B8', 2.2)
);

// ── 5 · Window ──────────────────────────────────────────────────────────────────────────
const frame = rect(4, 4, 332, 182, '#5A6A92', 22, 4);
{
    const sky = [[40, 40], [58, 104], [98, 62], [128, 148], [150, 34], [186, 92], [214, 150], [236, 44], [296, 60], [306, 132], [270, 104], [112, 104], [196, 40]];
    put(
        'window',
        340,
        190,
        frame + flat(18, 18, 304, 154, '#131A3F', 14) +
            `<path d="M18 128Q120 60 322 44V84Q150 96 30 170Q18 168 18 158Z" fill="#6D7BC8" opacity="0.28"/>` +
            sky.map(([x, y], i) => (i % 4 === 0 ? star(x, y, 6, '#FDE68A') : `<circle cx="${x}" cy="${y}" r="${1.4 + (i % 3) * 0.5}" fill="#E0E7FF"/>`)).join('') +
            // Saturn with its rings, and the cratered Moon, half lit.
            saturn(252, 76, 19) +
            `<circle cx="84" cy="134" r="22" fill="#475069"/><path d="M84 112A22 22 0 0 1 84 156A9 22 0 0 0 84 112Z" fill="#E5E7EB"/><circle cx="97" cy="128" r="3" fill="#B6BCC9"/><circle cx="99" cy="141" r="2.2" fill="#B6BCC9"/>` +
            p('M170 18V172', 'none', 6) + mark('M170 20V170', '#8FA2C6', 2.4) + mark('M290 164L308 156M298 168L310 163', '#C7D2FE', 2.4)
    );
    const plank = (x, y, w, deg) => turn(deg, x + w / 2, y + 12, rect(x, y, w, 24, '#A08468', 3) + dot(x + 12, y + 12, 2.6, '#475569', 0) + dot(x + w - 12, y + 12, 2.6, '#475569', 0));
    put('window-broken', 340, 190, frame + flat(18, 18, 304, 154, '#2B3350', 14) + mark('M250 20L236 60L262 92L244 128M236 60L200 72M262 92L304 100', '#7C89AE', 2.4) + p('M170 18V172', 'none', 6) + plank(2, 42, 300, -9) + plank(34, 92, 304, 7) + plank(10, 134, 250, -4));
}

// ── 6 · Orrery: the Sun in the middle, planets in their true order outwards ─────────────
{
    const base = shade(90, 128, 62) + p('M90 78V112', 'none', 9) + mark('M90 78V112', '#FBBF24', 4) + p('M50 126Q54 108 90 108Q126 108 130 126Z', '#B08968');
    const rings = [16, 26, 37, 48, 63, 80].map((r) => `<ellipse cx="90" cy="58" rx="${r}" ry="${(r * 0.44).toFixed(1)}" fill="none" stroke="#D9A441" stroke-width="2.4"/>`).join('');
    const at = (r, deg) => [90 + r * Math.cos((deg * Math.PI) / 180), 58 + r * 0.44 * Math.sin((deg * Math.PI) / 180)].map((n) => +n.toFixed(1));
    const ball = (r, deg, size, fill) => dot(...at(r, deg), size, fill, 2);
    const [sx, sy] = at(80, 168);
    const [ex, ey] = at(37, 60);
    put(
        'orrery',
        180,
        134,
        base + rings + ball(63, 300, 10, '#E0B68A') + dot(90, 58, 11, '#FDBA21', 2.6) +
            ball(16, 20, 3, '#B9A590') + ball(26, 200, 4.4, '#F3D9A0') + `<circle cx="${ex}" cy="${ey}" r="5" fill="#3B82F6" ${line(2)}/><path d="M${ex - 3} ${ey - 1}Q${ex} ${ey - 4} ${ex + 2} ${ey - 1}Q${ex} ${ey + 2} ${ex - 3} ${ey - 1}Z" fill="#34D399"/>` +
            ball(48, 120, 4, '#E4572E') + saturn(sx + 6, sy, 7)
    );
    put('orrery-broken', 180, 134, base + `<ellipse cx="90" cy="62" rx="48" ry="21" fill="none" stroke="#9A8F78" stroke-width="2.4" stroke-dasharray="40 14"/>` + turn(28, 90, 60, `<ellipse cx="90" cy="60" rx="78" ry="30" fill="none" stroke="#9A8F78" stroke-width="2.4" stroke-dasharray="90 40"/>`) + dot(90, 62, 11, '#94A3B8', 2.6) + dot(26, 124, 7, '#94A3B8', 2.2) + dot(150, 122, 9, '#A8A29E', 2.2) + dot(166, 126, 4.4, '#94A3B8', 2));
}

// ── 7 · Record board ────────────────────────────────────────────────────────────────────
{
    const board = (fill) => rect(8, 18, 144, 112, '#8D6E4F', 7) + flat(18, 28, 124, 92, fill, 3);
    put('records', 160, 140, p('M80 4L40 20M80 4L120 20', 'none', 2.6) + dot(80, 5, 4, '#64748B', 2) + board('#1F4D46') + [[30, 24, '#93C5FD'], [54, 36, '#FBBF24'], [78, 48, '#FB923C'], [102, 62, '#34D399']].map(([x, h, c]) => rect(x, 112 - h, 17, h, c, 2, 2.2)).join('') + mark('M26 113H134', '#E2E8F0', 2.4) + star(46, 46, 9) + mark('M66 54L88 42L108 38', '#FDE68A', 2.6));
    put('records-broken', 160, 140, dot(120, 5, 4, '#64748B', 2) + turn(-12, 80, 74, '<g transform="translate(14 14) scale(0.83)">' + board('#3F4F4C') + mark('M34 98L58 92M40 44L70 40', '#94A3B8', 2.4) + p('M96 28L88 56L104 74L92 100', 'none', 2.4) + '</g>'));
}

// ── 8 · Star map table: the Big Dipper and the way from Earth to the Moon ──────────────
{
    const legs = shade(100, 140, 84) + rect(34, 84, 14, 54, '#5A6A92', 3) + rect(152, 84, 14, 54, '#5A6A92', 3);
    // Dubhe, Merak, Phecda, Megrez, Alioth, Mizar, Alkaid.
    const dipper = [[136, 30], [134, 48], [113, 50], [108, 36], [92, 32], [78, 27], [60, 33]];
    put(
        'star-map',
        200,
        144,
        legs + p('M34 14H166L192 84H8Z', '#2563EB') + `<path d="M42 21H158L179 77H21Z" fill="#131A3F"/>` +
            mark(`M${dipper[6]}L${dipper[5]}L${dipper[4]}L${dipper[3]}L${dipper[2]}L${dipper[1]}L${dipper[0]}L${dipper[3]}`, '#93C5FD', 1.8) + dipper.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.8" fill="#FDE68A"/>`).join('') +
            `<circle cx="54" cy="64" r="8" fill="#3B82F6"/><path d="M49 62Q54 56 58 61Q55 68 49 62Z" fill="#34D399"/><path d="M66 62Q100 48 136 64" fill="none" stroke="#F97316" stroke-width="2.6" stroke-dasharray="6 5" stroke-linecap="round"/><circle cx="146" cy="66" r="5" fill="#E5E7EB"/>` +
            rect(8, 84, 184, 13, '#8FA2C6', 4) + dot(174, 90, 3.4, '#10B981', 0) + dot(162, 90, 3.4, '#FBBF24', 0)
    );
    put('star-map-broken', 200, 144, legs + p('M34 14H166L192 84H8Z', '#94A3B8') + `<path d="M42 21H158L179 77H21Z" fill="#3B445F"/>` + p('M118 21L104 44L124 58L108 77', 'none', 2.6) + turn(-8, 70, 56, p('M36 44H86L82 52L88 60L80 68H36Z', '#E7DCC0', 2.4) + mark('M44 54H66M44 61H58', '#A89F86', 2)) + rect(8, 84, 184, 13, '#64748B', 4));
}

// ── 9 · Car bay: a parking pad, with the Garage's own 9KCar once it is earned ───────────
{
    const pad = `<ellipse cx="90" cy="128" rx="84" ry="15" fill="#5A6A92" ${line(3)}/>`;
    const car = fs.readFileSync(path.join(ROOT, 'public/brand/chip-items/9kcar.svg'), 'utf8').replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
    put('car-bay', 180, 146, `${pad}<ellipse cx="90" cy="126" rx="72" ry="10" fill="none" stroke="#FBBF24" stroke-width="3" stroke-dasharray="12 9"/><svg x="16" y="0" width="148" height="138.3" viewBox="8 54 184 172">${car}</svg>`);
    put('car-bay-broken', 180, 146, pad + [46, 90, 134].map((x) => dot(x, 122, 13, '#475569')).join('') + p('M22 122Q20 74 52 66Q62 34 96 44Q134 38 142 72Q164 84 160 122Q146 114 132 124Q114 114 98 124Q80 114 62 125Q42 114 22 122Z', '#94A3B8') + mark('M54 70Q58 92 50 112M98 48Q92 84 100 114M140 76Q132 94 140 112', '#64748B', 3) + rect(66, 78, 22, 18, '#B7C6E0', 2, 2.2));
}

// ── The starter kit: Chip's tool case, lid apart so it can swing open (doc 75 §8) ───────
{
    const badge = dot(100, 40, 15, '#FFF7ED', 2.8) + star(100, 40, 11, '#F97316');
    put('kit-lid', 200, 84, `<path d="M82 14V10Q82 4 88 4H112Q118 4 118 10V14" fill="none" ${line(6)}/>` + rect(10, 14, 180, 68, '#2563EB', 14) + rect(40, 14, 12, 68, '#F97316', 0, 2.4) + rect(148, 14, 12, 68, '#F97316', 0, 2.4) + mark('M66 24H92', '#93C5FD', 4) + badge.replace(/cy="40"/, 'cy="46"').replace(star(100, 40, 11, '#F97316'), star(100, 46, 11, '#F97316')));
    // The lid standing open, seen from inside: lining, a strap with tools, and the dark mouth of the case.
    put('kit-inside', 200, 84, rect(14, 4, 172, 76, '#2563EB', 14) + rect(24, 13, 152, 58, '#FDE68A', 8, 2.6) + star(100, 32, 9, '#F97316') + rect(24, 48, 152, 9, '#F97316', 0, 2.4) + hammer(54, 32) + p('M146 34V64', 'none', 6) + mark('M146 34V64', '#CBD5E1', 3) + rect(14, 70, 172, 14, '#0F1433', 4));
    put('kit-base', 200, 76, shade(100, 70, 88) + rect(10, 2, 180, 66, '#1D4ED8', 12) + rect(40, 2, 12, 66, '#EA580C', 0, 2.4) + rect(148, 2, 12, 66, '#EA580C', 0, 2.4) + rect(88, 0, 24, 18, '#FBBF24', 4, 2.6) + dot(100, 9, 2.6, O, 0));
}

fs.mkdirSync(OUT, { recursive: true });
let total = 0;
for (const [name, svg] of Object.entries(files)) {
    fs.writeFileSync(path.join(OUT, name), svg);
    total += svg.length;
}
console.log(`${Object.keys(files).length} files, ${(total / 1024).toFixed(1)} kB → ${path.relative(ROOT, OUT)}`);
