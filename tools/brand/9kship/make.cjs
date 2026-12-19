/**
 * Writes the 9KShip / 9KCar / ChipFox drawings of ships.cjs (docs/research/thiet-ke-9kship.md).
 *
 *   node tools/brand/9kship/make.cjs           → docs/brand/9kship/*.svg
 *   node tools/brand/9kship/make.cjs --board   → also board-sang.png, board-toi.png, before-after.png (Playwright)
 */
const fs = require('fs');
const path = require('path');
const K = require('./ships.cjs');

const { ROOT, SHIPS, CARS, PLOWS, PARTS, ship, filmShip, vehicle, doc } = K;

function build() {
    const files = {};
    for (const k of Object.keys(SHIPS)) {
        for (const st of [1, 2, 3]) files[`ship-${k}-build-${st * 25}.svg`] = doc(ship(k, { stage: st, pose: 'build' }), { title: `9KShip ${k.toUpperCase()}, đóng tàu ${st * 25}%` });
        files[`ship-${k}-ready.svg`] = doc(ship(k), { title: `9KShip ${k.toUpperCase()}` });
        files[`ship-${k}-full.svg`] = doc(ship(k, { parts: PARTS }), { title: `9KShip ${k.toUpperCase()} đủ 13 bộ phận` });
        files[`ship-${k}-flying.svg`] = doc(ship(k, { pose: 'fly', parts: ['part-legs'] }), { title: `9KShip ${k.toUpperCase()} đang bay` });
        files[`ship-${k}-landed.svg`] = doc(ship(k, { pose: 'land' }), { title: `9KShip ${k.toUpperCase()} đã đáp` });
    }
    for (const k of Object.keys(CARS)) files[`car-${k}.svg`] = doc(vehicle(CARS[k]), { title: CARS[k].name });
    for (const k of Object.keys(PLOWS)) files[`plow-${k}.svg`] = doc(vehicle(PLOWS[k]), { title: PLOWS[k].name });
    files['ship-b-film-ready.svg'] = doc(filmShip(), { box: '0 0 200 300', title: '9KShip B, khung phim 200 × 300' });
    files['ship-b-film-flying.svg'] = doc(filmShip({ stage: 'flying' }), { box: '0 0 200 300', title: '9KShip B đang bay, khung phim' });
    return files;
}

const OUT = path.join(ROOT, 'docs/brand/9kship');
const files = build();
fs.mkdirSync(OUT, { recursive: true });
for (const f of fs.readdirSync(OUT)) if (f.endsWith('.svg') && !(f in files)) fs.unlinkSync(path.join(OUT, f));
for (const [n, c] of Object.entries(files)) fs.writeFileSync(path.join(OUT, n), c);
const bytes = Object.values(files).reduce((s, c) => s + c.length, 0);
console.log(`wrote ${Object.keys(files).length} files (${(bytes / 1024).toFixed(1)} kB) to ${path.relative(ROOT, OUT)}`);

if (process.argv.includes('--board')) require('./board.cjs')(K, OUT);
