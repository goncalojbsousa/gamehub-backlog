/**
 * Bầu trời hành tinh xa (docs/nghiep-vu/41-bau-troi-hanh-tinh-xa.md): the NASA Exoplanet Archive
 * snapshot is valid and small, the year, the count and the bars always agree, the page never calls
 * another site, the challenges are fixed and each completes once, and the words keep to checked
 * science (docs/quy-tac/02, A2, A6, A8).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import path from 'node:path';
import {
    CHALLENGES,
    EXO_DATA_URL,
    EXO_KINDS,
    KIND_LIMITS,
    advance,
    busiestYear,
    cleanChallenges,
    decode,
    emptyChallenges,
    kindOf,
    shownAt,
    skyRadius,
    toEcliptic,
    equatorial,
    yearCounts,
    type ExoFile,
} from '../../src/lib/exo/sky';
import { EXO_SKY_EN, EXO_SKY_VI } from '../../src/components/exo-sky/copy';

const root = process.cwd();
const raw = readFileSync(path.join(root, 'public', EXO_DATA_URL), 'utf8');
const file = JSON.parse(raw) as ExoFile;
const planets = decode(file);
const counts = yearCounts(planets);

test('the snapshot says where it comes from, when it was read and how many rows it has', () => {
    assert.equal(file.v, 1);
    assert.match(file.source, /NASA Exoplanet Archive/);
    assert.match(file.fetched, /^\d{4}-\d{2}-\d{2}$/);
    assert.equal(file.rows, file.planets.length);
    assert.ok(file.rows > 5000, `${file.rows} confirmed planets`);
});

test('the snapshot is small: under 150 kB gzip', () => {
    const gz = gzipSync(raw).length / 1024;
    assert.ok(gz < 150, `${gz.toFixed(1)} kB gzip`);
});

test('every row is a valid planet: real year, a place in the sky, numbers positive or missing (never made up)', () => {
    const thisYear = Number(file.fetched.slice(0, 4));
    for (const p of planets) {
        assert.ok(p.name && p.host, 'named');
        assert.ok(Number.isInteger(p.year) && p.year >= 1989 && p.year <= thisYear, `${p.name} ${p.year}`);
        assert.ok(p.ra >= 0 && p.ra <= 360 && p.dec >= -90 && p.dec <= 90, `${p.name} position`);
        for (const v of [p.radius, p.mass, p.temp, p.distLy]) assert.ok(v === null || (Number.isFinite(v) && v > 0), `${p.name} ${v}`);
        assert.ok(p.sysPlanets >= 1);
        assert.ok(file.methods.includes(p.method));
        assert.ok(EXO_KINDS.includes(p.kind));
    }
    // A few planets every list must carry, with their year.
    const by = new Map(planets.map((p) => [p.name, p]));
    assert.equal(by.get('51 Peg b')?.year, 1995);
    assert.equal(by.get('PSR B1257+12 c')?.year, 1992);
    assert.ok((by.get('Proxima Cen b')?.distLy ?? 99) < 5, 'Proxima Cen b about 4.2 light years');
    // Sorted by year: the timeline and the 3D buffer rely on it.
    for (let i = 1; i < planets.length; i++) assert.ok(planets[i - 1].year <= planets[i].year);
});

test('year, count and bars always agree (the sample page said 1 396 planets in 1996)', () => {
    assert.equal(counts.total.at(-1), planets.length);
    assert.equal(counts.found.reduce((a, b) => a + b, 0), planets.length);
    for (const y of counts.years) {
        const direct = planets.filter((p) => p.year <= y).length;
        assert.equal(shownAt(counts, y), direct, `${y}`);
        assert.equal(counts.found[y - counts.first], planets.filter((p) => p.year === y).length, `${y}`);
    }
    assert.equal(shownAt(counts, counts.first - 1), 0);
    assert.equal(shownAt(counts, counts.last + 5), planets.length);
    // 1996: a handful, not thousands.
    assert.ok(shownAt(counts, 1996) < 20, `1996 → ${shownAt(counts, 1996)}`);
    const busiest = busiestYear(counts);
    assert.ok(counts.found.every((n) => n <= counts.found[busiest - counts.first]));
});

test('the kind follows the measured numbers', () => {
    assert.equal(kindOf(11.2, 318, 110), 'giant'); // Jupiter-like
    assert.equal(kindOf(null, 300, null), 'giant');
    assert.equal(kindOf(1.5, null, 1800), 'hot');
    assert.equal(kindOf(3.9, 17, 50), 'ice'); // Neptune-like
    assert.equal(kindOf(1, 1, 255), 'temperate'); // Earth's equilibrium temperature
    assert.equal(kindOf(1, 1, 700), 'rocky');
    assert.equal(kindOf(1, 1, null), 'rocky');
    assert.equal(kindOf(null, null, 300), 'unknown');
    for (const p of planets.filter((x) => x.kind === 'temperate')) {
        assert.ok(p.temp! >= KIND_LIMITS.temperateMin && p.temp! <= KIND_LIMITS.temperateMax);
    }
    assert.ok(planets.filter((p) => p.kind === 'temperate').length >= 3, 'the temperate challenge can be done');
});

test('the sky places a planet at its star: the north celestial pole tilts 23.44° from the ecliptic pole', () => {
    const [, y, z] = toEcliptic(equatorial(0, 90));
    assert.ok(Math.abs(Math.acos(z) * (180 / Math.PI) - 23.44) < 0.01);
    assert.ok(y > 0);
    assert.ok(skyRadius(4.2) < skyRadius(100) && skyRadius(100) < skyRadius(10000));
    assert.equal(skyRadius(null), skyRadius(Number.NaN));
});

test('challenges: fixed for everyone, each completes once and stays done', () => {
    const ctx = { firstYear: counts.first, busiest: busiestYear(counts), pickedYear: 2010 };
    let s = emptyChallenges();
    const first = planets.find((p) => p.year === counts.first)!;
    let r = advance(s, { kind: 'open', planet: first }, ctx);
    assert.deepEqual(r.completed, ['first']);
    s = r.state;
    r = advance(s, { kind: 'open', planet: first }, ctx);
    assert.deepEqual(r.completed, [], 'never twice');

    const temperate = planets.filter((p) => p.kind === 'temperate');
    s = advance(s, { kind: 'open', planet: temperate[0] }, ctx).state;
    s = advance(s, { kind: 'open', planet: temperate[0] }, ctx).state; // the same one again does not count
    assert.equal(s.temperate.length, 1);
    s = advance(s, { kind: 'open', planet: temperate[1] }, ctx).state;
    r = advance(s, { kind: 'open', planet: temperate[2] }, ctx);
    assert.ok(r.completed.includes('temperate3'));
    s = r.state;

    assert.deepEqual(advance(s, { kind: 'year', year: ctx.busiest - 1 }, ctx).completed, []);
    r = advance(s, { kind: 'year', year: ctx.busiest }, ctx);
    assert.deepEqual(r.completed, ['busiest']);
    s = r.state;

    r = advance(s, { kind: 'open', planet: planets.find((p) => p.year === 2010)! }, ctx);
    assert.ok(r.completed.includes('birthYear'));
    assert.deepEqual(r.state.done, [...CHALLENGES]);

    // Without a picked year, the birth-year challenge waits.
    assert.ok(!advance(emptyChallenges(), { kind: 'open', planet: planets[0] }, { ...ctx, pickedYear: null }).completed.includes('birthYear'));
    // A saved state read back from the device keeps only what is valid.
    assert.deepEqual(cleanChallenges({ done: ['first', 'win', 3], temperate: ['a', 1] }), { done: ['first'], temperate: ['a'] });
    assert.deepEqual(cleanChallenges(null), emptyChallenges());
});

const exoFiles = () => {
    const dir = path.join(root, 'src/components/exo-sky');
    const out: string[] = [];
    const walk = (d: string) => {
        for (const f of readdirSync(d)) {
            const p = path.join(d, f);
            if (statSync(p).isDirectory()) walk(p);
            else if (/\.tsx?$/.test(f)) out.push(p);
        }
    };
    walk(dir);
    out.push(path.join(root, 'src/lib/exo/sky.ts'), path.join(root, 'src/app/[lang]/journey/sky/page.tsx'));
    return out;
};

test('the page never calls another site: the data and the sky come from the site itself', () => {
    assert.ok(EXO_DATA_URL.startsWith('/'));
    for (const f of exoFiles()) {
        const src = readFileSync(f, 'utf8');
        for (const m of src.matchAll(/fetch\(\s*([^)]+)\)/g)) assert.doesNotMatch(m[1], /https?:/, `${f}: ${m[1]}`);
        assert.doesNotMatch(src, /exoplanetarchive[^"'`]*TAP/i, `${f} must not query NASA at run time`);
    }
});

test('NASA Exoplanet Archive is thanked on the page, in its own words', () => {
    for (const c of [EXO_SKY_VI, EXO_SKY_EN]) {
        assert.match(c.ack, /^This research has made use of the NASA Exoplanet Archive, which is operated by the California Institute of Technology/);
        assert.match(c.credit, /NASA Exoplanet Archive/);
        assert.match(c.credit, /\{date\}/);
        assert.match(c.credit, /\{n\}/);
    }
});

test('no forbidden words: no aliens or life, no mysteries, no religion, no gambling', () => {
    const FORBIDDEN =
        /ngoài hành tinh|người ngoài|UFO|đĩa bay|sự sống|sinh vật|có người|kỳ bí|bí ẩn|huyền bí|siêu nhiên|thần|thánh|chúa|phật|quay thưởng|may rủi|xổ số|cược|alien|extraterrestrial|\blife\b|living|habitable|inhabit|mystery|mysterious|supernatural|god|divine|heaven|gambl|lottery|jackpot|\bbet\b|lucky draw/i;
    const words = (o: unknown): string[] => (typeof o === 'string' ? [o] : o && typeof o === 'object' ? Object.values(o).flatMap(words) : []);
    for (const [lang, c] of [['vi', EXO_SKY_VI], ['en', EXO_SKY_EN]] as const) {
        for (const w of words(c)) assert.doesNotMatch(w, FORBIDDEN, `${lang}: ${w}`);
    }
    // The temperate kind says only what the temperature allows.
    assert.match(EXO_SKY_VI.kinds.note.temperate, /nhiệt độ có thể cho nước ở thể lỏng/);
    for (const f of readdirSync(path.join(root, 'src/components/exo-sky/copy-locales'))) {
        const src = readFileSync(path.join(root, 'src/components/exo-sky/copy-locales', f), 'utf8');
        assert.doesNotMatch(src, /\balien|extraterrestr|habitab|\bUFO\b/i, f);
    }
});
