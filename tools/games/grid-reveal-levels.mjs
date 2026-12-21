// Chip Tranh Ô Số: makes the levels (docs/nghiep-vu/65-game-to-hien-hinh.md). Game9K's own code.
//
//   node tools/games/grid-reveal-levels.mjs          rewrite the LEVELS block of public/g/grid-reveal-core.js
//   node tools/games/grid-reveal-levels.mjs --show   also print every picture
//
// Each picture is an animal silhouette from public/g/animal-shapes.js turned into cells: a cell is
// filled when at least half of it (5x5 samples) is inside the animal, and left empty when an eye or
// another hole covers a good part of it. Several sizes, offsets and thresholds are tried; a level is
// kept only when line logic alone solves it (so its solution is unique, no guessing needed), and the
// solver in grid-reveal-core.js agrees. The two warm-up pictures are drawn by hand.
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';

const require = createRequire(import.meta.url);
const Shapes = require('../../public/g/animal-shapes.js');
const Core = require('../../public/g/grid-reveal-core.js');
const CORE = new URL('../../public/g/grid-reveal-core.js', import.meta.url);
const show = process.argv.includes('--show');

const HAND = [
    { a: 'fish', stage: 'warm', g: '..#../#.##./#####/#.##./..#..', c: '..1../1.00./10000/1.00./..1..' },
    { a: 'cat', stage: 'warm', g: '#...#/##.##/#####/#.#.#/.###.', c: '0...0/00.00/00000/0.0.0/.030.' },
    { a: 'cat', stage: 'small', g: '#...#...../#####...../#.#.#...../#####...../.###....#./.####...#./######..#./#######.#./########../#######...', c: '0...0...../00000...../0.0.0...../00300...../.000....0./.0110...0./001100..0./0011100.0./00111000../0000000...' },
];
// [animal, size, stage]: candidates in order; the first that solve by logic are kept.
const PLAN = [
    ['duck', 8, 'warm'], ['fish', 8, 'warm'], ['snail', 8, 'warm'],
    ['fish', 10, 'small'], ['duck', 10, 'small'], ['rabbit', 10, 'small'], ['snail', 10, 'small'], ['butterfly', 10, 'small'],
    ['crab', 10, 'small'], ['octopus', 10, 'small'], ['sheep', 10, 'small'], ['bear', 10, 'small'], ['carp', 10, 'small'], ['seal', 10, 'small'],
    ['swan', 10, 'small'], ['hedgehog', 10, 'small'],
    ['chip', 12, 'mid'], ['squirrel', 12, 'mid'], ['horse', 12, 'mid'], ['rooster', 12, 'mid'], ['wolf', 12, 'mid'], ['goat', 12, 'mid'],
    ['dolphin', 12, 'mid'], ['heron', 12, 'mid'], ['rabbit', 12, 'mid'], ['deer', 12, 'mid'], ['butterfly', 12, 'mid'], ['crab', 12, 'mid'], ['octopus', 12, 'mid'],
    ['chip', 15, 'big'], ['deer', 15, 'big'], ['rooster', 15, 'big'], ['yak', 15, 'big'], ['leopard', 15, 'big'], ['bear', 15, 'big'],
    ['seahorse', 15, 'big'], ['squirrel', 15, 'big'], ['horse', 15, 'big'], ['wolf', 15, 'big'], ['octopus', 15, 'big'], ['swan', 15, 'big'],
];
const WANT = { warm: 4, small: 12, mid: 10, big: 10 }; // 36 levels

function bbox(shape) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const p of shape.solid) for (const [x, y] of p) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
    return [x0, y0, x1, y1];
}
function holeOnly(shape) { return { solid: shape.holes, holes: [] }; }

/** Thin parts (legs, ears, horns, antennae) count from a quarter of a cell, so they do not vanish. */
function thinParts(animal) {
    const solid = [];
    for (const part of animal.parts) {
        if (part[0].charAt(0) === '-') continue;
        const polys = Shapes.polygons({ parts: [part] }).solid;
        let area = 0;
        for (const poly of polys) for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) area += (poly[j][0] - poly[i][0]) * (poly[j][1] + poly[i][1]) / 2;
        if (part[0] === 'w' || Math.abs(area) < 90) solid.push(...polys);
    }
    return { solid, holes: [] };
}

/** Cells of the animal, and how far they are from its true shape (sum of |cell - coverage|). */
function raster(animal, n, fit, dx, dy, th) {
    const shape = Shapes.polygons(animal), holes = holeOnly(shape), thin = thinParts(animal);
    const [x0, y0, x1, y1] = bbox(shape), side = Math.max(x1 - x0, y1 - y0) / fit;
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, cell = side / n;
    const rows = [], crows = [];
    let error = 0;
    for (let y = 0; y < n; y++) {
        let row = '', crow = '';
        for (let x = 0; x < n; x++) {
            let inn = 0, hole = 0, slim = 0;
            for (let sy = 0; sy < 5; sy++) for (let sx = 0; sx < 5; sx++) {
                const px = cx - side / 2 + (x + dx + (sx + 0.5) / 5) * cell, py = cy - side / 2 + (y + dy + (sy + 0.5) / 5) * cell;
                if (Shapes.contains(shape, px, py)) { inn++; if (Shapes.contains(thin, px, py)) slim++; }
                else if (Shapes.contains(holes, px, py)) hole++;
            }
            const on = (inn >= th * 25 || slim >= 6) && hole < 7;
            row += on ? '#' : '.';
            // The colour of a filled cell: the colour most of its samples inside the animal have.
            if (on) {
                const votes = {};
                for (let sy = 0; sy < 5; sy++) for (let sx = 0; sx < 5; sx++) {
                    const px = cx - side / 2 + (x + dx + (sx + 0.5) / 5) * cell, py = cy - side / 2 + (y + dy + (sy + 0.5) / 5) * cell;
                    const k = Shapes.colourAt(shape, px, py);
                    if (k >= 0) votes[k] = (votes[k] || 0) + 1;
                }
                const best = Object.keys(votes).sort((a, b) => votes[b] - votes[a] || a - b)[0];
                crow += best === undefined ? '0' : best;
            } else crow += '.';
            error += Math.abs((on ? 1 : 0) - inn / 25);
        }
        rows.push(row);
        crows.push(crow);
    }
    return { g: rows.join('/'), c: crows.join('/'), error };
}

function check(g) {
    const p = Core.parse({ g }), cl = Core.clues(p), r = Core.solve(p.n, cl);
    if (r.solutions !== 1 || !r.logic) return false;
    for (let i = 0; i < p.n * p.n; i++) if (r.grid[i] !== p.cells[i]) return false;
    const fill = p.cells.reduce((a, b) => a + b, 0) / (p.n * p.n);
    return fill > 0.22 && fill < 0.72;
}

const levels = [];
for (const h of HAND) {
    if (!check(h.g)) throw new Error('hand-made ' + h.a + ' does not solve by logic');
    levels.push(h);
}
const count = { warm: 0, small: 0, mid: 0, big: 0 };
for (const h of HAND) count[h.stage]++;
const used = new Set(levels.map((l) => l.g));
for (const [id, n, stage] of PLAN) {
    if (count[stage] >= WANT[stage]) continue;
    const animal = Shapes.ANIMALS.find((a) => a.id === id);
    let got = null, best = 1e9;
    for (const fit of [1, 0.94, 0.88]) {
        for (const th of [0.5, 0.42, 0.58]) {
            for (const [dx, dy] of [[0, 0], [0.25, 0], [0, 0.25], [-0.25, 0], [0, -0.25], [0.25, 0.25], [-0.25, -0.25], [0.5, 0], [0, 0.5], [0.5, 0.5]]) {
                const r = raster(animal, n, fit, dx, dy, th);
                // A smaller picture in the frame is a little worse: it wastes cells.
                const cost = r.error + (1 - fit) * n * 4;
                if (cost < best && !used.has(r.g) && check(r.g)) { got = r; best = cost; }
            }
        }
    }
    if (!got) { console.log('skip', id, n); continue; }
    used.add(got.g);
    levels.push({ a: id, stage, g: got.g, c: got.c });
    count[stage]++;
}
const order = ['warm', 'small', 'mid', 'big'];
levels.sort((a, b) => order.indexOf(a.stage) - order.indexOf(b.stage) || a.g.length - b.g.length);
for (const s of order) if (count[s] < WANT[s]) console.log(`only ${count[s]} of ${WANT[s]} levels for ${s}`);

if (show) for (const l of levels) console.log(`\n${l.a} ${l.stage}\n` + l.g.split('/').map((r) => r.replace(/#/g, '██').replace(/\./g, '··')).join('\n'));
const block = 'var LEVELS = [\n' + levels.map((l) => `        { a: '${l.a}', stage: '${l.stage}', g: '${l.g}', c: '${l.c}' },`).join('\n') + '\n    ];';
const src = readFileSync(CORE, 'utf8');
const out = src.replace(/(\/\* LEVELS:BEGIN[^\n]*\n)[\s\S]*?(\n\s*\/\* LEVELS:END \*\/)/, `$1    ${block}$2`);
writeFileSync(CORE, out);
console.log(`${levels.length} levels: ` + order.map((s) => `${s} ${count[s]}`).join(', '));
