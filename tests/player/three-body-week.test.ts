/**
 * Tuần lễ Ba Vật Thể (docs/nghiep-vu/27-tuan-le-ba-vat-the.md): the physics of the lab, light
 * times, the Moon's quarters in the week, the rules of the week, the words Chíp says, and a scan
 * that keeps the names of a story (and of where it is shown) out of everything the week ships.
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import {
    FIGURE_EIGHT_PERIOD,
    PRESETS,
    advance,
    checkBodies,
    energy,
    figureEight,
    makeSim,
    positions,
    presetBodies,
    roundBodies,
    runAll,
    type BodyInit,
    COLD_BLOCK,
    coldBlockBodies,
    track,
} from '../../src/lib/astro/three-body';
import { coldStart } from '../../src/lib/astro/three-body-server';
import { ORBIT_BADGE_ID, ORBIT_BADGE_READY } from '../../src/lib/four-signals/orbit-badge';
import { AU_LIGHT_S, lightRange, lightSeconds } from '../../src/lib/astro/light-time';
import { quartersBetween, QUARTER_ERROR_H } from '../../src/lib/astro/moon-phase';
import { cleanAnswer, FERMI_MAX } from '../../src/lib/astro/fermi';
import { BADGE_STEPS, STEPS, THREE_BODY_WEEK, WEEK_FROM, WEEK_TO, inWeek, weekPhase, weekShown, weekSky } from '../../src/lib/events/three-body-week';
import { computeDataBadges } from '../../src/lib/player/badges';
import { orbitCopy } from '../../src/lib/astro/orbit-copy';

const AU_KM = 149_597_870.7;
const read = (f: string) => readFileSync(f, 'utf8');

// ── Physics ─────────────────────────────────────────────────────────────────

test('figure eight: energy is kept within 1e-5 over three loops, and the bodies come back after one', () => {
    const p = PRESETS['figure-eight'];
    const s = makeSim(p.G, figureEight());
    const e0 = energy(s);
    const start = positions(s);
    let worst = 0;
    for (let k = 1; k <= 300; k++) {
        const res = advance(s, p, (p.duration * k) / 300);
        assert.equal(res.outcome === null || res.outcome === 'stable', true, `run broke at sample ${k}: ${res.outcome}`);
        worst = Math.max(worst, Math.abs((energy(s) - e0) / e0));
    }
    assert.ok(worst < 1e-5, `energy drift ${worst}`);
    // One period later every body is back where it started.
    const t = makeSim(p.G, figureEight());
    advance(t, { ...p, duration: FIGURE_EIGHT_PERIOD }, FIGURE_EIGHT_PERIOD);
    positions(t).forEach((q, i) => assert.ok(Math.hypot(q.x - start[i].x, q.y - start[i].y) < 2e-3, `body ${i} off by ${Math.hypot(q.x - start[i].x, q.y - start[i].y)}`));
    // Total momentum stays zero and the eight is symmetric: body 3 starts at the centre.
    assert.deepEqual(start[2], { x: 0, y: 0, z: 0 });
});

test('figure eight breaks when a mass changes: stable solutions are rare', () => {
    const p = PRESETS['figure-eight'];
    const b = figureEight().map((x, i) => (i === 0 ? { ...x, m: 1.6 } : x));
    const r = runAll({ ...p, duration: p.duration * 4 }, b, 200);
    const spread = Math.max(...r.trail[r.trail.length - 1].map((q) => Math.hypot(q.x, q.y)));
    assert.ok(r.outcome !== 'stable' || spread > 1.5, `still a tidy eight (${r.outcome}, ${spread})`);
});

test('Sun–Earth–Moon from the real positions: the Moon stays with the Earth for a year, energy holds', () => {
    const at = new Date('2027-01-14T00:00:00Z');
    const bodies = presetBodies('sun-earth-moon', at);
    // The Earth is about 1 AU from the Sun, the Moon 356 000–407 000 km from the Earth.
    const d = (a: BodyInit, b: BodyInit) => Math.hypot(a.p.x - b.p.x, a.p.y - b.p.y, a.p.z - b.p.z);
    assert.ok(Math.abs(d(bodies[0], bodies[1]) - 0.983) < 0.01, `Sun–Earth ${d(bodies[0], bodies[1])}`);
    const km = d(bodies[1], bodies[2]) * AU_KM;
    assert.ok(km > 350_000 && km < 410_000, `Earth–Moon ${km}`);
    const p = PRESETS['sun-earth-moon'];
    const s = makeSim(p.G, bodies);
    const e0 = energy(s);
    let min = Infinity, max = 0;
    for (let day = 1; day <= 365; day++) {
        const res = advance(s, p, day);
        assert.ok(res.outcome === null || res.outcome === 'stable', `day ${day}: ${res.outcome}`);
        const q = positions(s);
        const r = Math.hypot(q[2].x - q[1].x, q[2].y - q[1].y, q[2].z - q[1].z) * AU_KM;
        min = Math.min(min, r);
        max = Math.max(max, r);
    }
    assert.ok(min > 340_000 && max < 430_000, `Moon from Earth ${min}–${max} km`);
    assert.ok(Math.abs((energy(s) - e0) / e0) < 1e-8);
    assert.ok(s.steps < 20_000, `steps ${s.steps}`);
});

test('a much lighter Sun lets the Earth go; bodies at rest fall together', () => {
    const at = new Date('2027-01-14T00:00:00Z');
    const light = presetBodies('sun-earth-moon', at).map((b, i) => (i === 0 ? { ...b, m: 0.1 } : b));
    assert.equal(runAll(PRESETS['sun-earth-moon'], light, 100).outcome, 'escape');
    const still = figureEight().map((b) => ({ ...b, v: { x: 0, y: 0, z: 0 } }));
    assert.equal(runAll(PRESETS['figure-eight'], still, 100).outcome, 'collision');
});

test('Alpha Centauri: A and B start 35.4 AU apart (a = 23.3, e = 0.52), Proxima 13 050 AU out; 400 years hold', () => {
    const b = presetBodies('alpha-centauri');
    assert.ok(Math.abs(Math.hypot(b[0].p.x - b[1].p.x, b[0].p.y - b[1].p.y) - 23.3 * 1.5208) < 1e-6);
    // Proxima from the centre of mass of A and B.
    const ab = { x: (b[0].m * b[0].p.x + b[1].m * b[1].p.x) / (b[0].m + b[1].m), y: (b[0].m * b[0].p.y + b[1].m * b[1].p.y) / (b[0].m + b[1].m) };
    assert.ok(Math.abs(Math.hypot(b[2].p.x - ab.x, b[2].p.y - ab.y) - 13_050) < 1);
    const r = runAll(PRESETS['alpha-centauri'], b, 400);
    assert.equal(r.outcome, 'stable');
    assert.ok(r.energyDrift < 1e-4, `drift ${r.energyDrift}`);
    // About five A–B orbits of ~80 years: their separation comes back near its far point at 80 years.
    const p = PRESETS['alpha-centauri'];
    const s = makeSim(p.G, b);
    advance(s, p, 79.91);
    const q = positions(s);
    assert.ok(Math.abs(Math.hypot(q[0].x - q[1].x, q[0].y - q[1].y) - 35.43) < 0.5);
});

test('the integrator is deterministic and uses no random number (the server gets the page’s answer)', () => {
    const b = roundBodies(presetBodies('sun-earth-moon', new Date('2027-01-12T03:00:00Z')));
    const one = runAll(PRESETS['sun-earth-moon'], b, 50);
    const two = runAll(PRESETS['sun-earth-moon'], JSON.parse(JSON.stringify(b)), 50);
    assert.deepEqual(one.trail, two.trail);
    for (const f of ['src/lib/astro/three-body.ts', 'src/lib/astro/light-time.ts', 'src/lib/astro/moon-phase.ts', 'src/lib/events/three-body-week.ts', 'src/components/three-body/lab-view.tsx']) {
        assert.doesNotMatch(read(f), /Math\.random|crypto\.getRandom/, f);
    }
});

// ── Lái Khối Lạnh (Bốn tín hiệu, chương 4) ──────────────────────────────────

const coldRun = (at: string, aim: number, speed: number = COLD_BLOCK.speed.start) => runAll(PRESETS['cold-block'], coldBlockBodies(new Date(at), aim, speed), 80);

test('Khối Lạnh: a careful aim past Jupiter sends it to the Sun, every day of the campaign; the default misses', () => {
    for (const day of ['2026-12-21', '2027-01-11', '2027-01-14', '2027-01-17']) {
        const at = `${day}T05:00:00Z`;
        const hits = [];
        for (let aim = COLD_BLOCK.aim.min; aim <= COLD_BLOCK.aim.max + 1e-9; aim += 0.25) if (coldRun(at, aim).outcome === 'comet') hits.push(aim);
        assert.ok(hits.length >= 3, `${day}: only ${hits.length} winning aims`);
        assert.ok(hits.length <= 20, `${day}: ${hits.length} winning aims, too easy to be an aim`);
        assert.equal(coldRun(at, COLD_BLOCK.aim.start).outcome, 'missed', `${day}: the starting aim already wins`);
    }
});

test('Khối Lạnh: without Jupiter no setting of the sliders gets near the Sun (the pull is what does it)', () => {
    const p = PRESETS['cold-block'];
    let nearest = Infinity;
    for (let aim = COLD_BLOCK.aim.min; aim <= COLD_BLOCK.aim.max; aim += 1) {
        for (let speed = COLD_BLOCK.speed.min; speed <= COLD_BLOCK.speed.max; speed += 1) {
            const b = coldBlockBodies(new Date('2027-01-14T05:00:00Z'), aim, speed).map((x, i) => (i === 1 ? { ...x, m: 0 } : x));
            const s = makeSim(p.G, b);
            while (s.t < p.duration) {
                const res = advance(s, { ...p, goal: undefined }, p.duration, 50_000);
                track(s, p.goal!);
                if (res.outcome) break;
            }
            nearest = Math.min(nearest, s.minTarget);
        }
    }
    assert.ok(nearest > 4, `nearest to the Sun without Jupiter: ${nearest} AU`);
});

test('Khối Lạnh: a win means a pass inside Jupiter’s Hill radius, then inside 1 AU of the Sun; the server builds the same start', () => {
    const p = PRESETS['cold-block'];
    const s = makeSim(p.G, coldBlockBodies(new Date('2027-01-14T05:00:00Z'), 0.5));
    let res = advance(s, p, p.duration);
    while (!res.outcome) res = advance(s, p, p.duration);
    assert.equal(res.outcome, 'comet');
    assert.ok(s.minHelper < 0.35 && s.minTarget < 1 && s.goalAt !== null);
    const now = new Date('2027-01-14T06:00:00Z');
    const at = '2027-01-14T05:00:00.123Z';
    assert.deepEqual(coldStart({ at, angle: 0.5, speed: 8 }, now), coldBlockBodies(new Date(at), 0.5, 8));
    assert.equal(coldStart({ at, angle: 11, speed: 8 }, now), null, 'aim outside the slider');
    assert.equal(coldStart({ at, angle: 0, speed: 20 }, now), null, 'speed outside the slider');
    assert.equal(coldStart({ at: '2027-03-01T00:00:00Z', angle: 0, speed: 8 }, now), null, 'a made-up date');
    // Stored rows are checked when a share card is drawn.
    assert.ok(checkBodies('cold-block', coldBlockBodies(new Date(at), 0.5, 8)));
    assert.equal(checkBodies('cold-block', coldBlockBodies(new Date(at), 0.5, 8).map((x, i) => (i === 1 ? { ...x, m: 0.01 } : x))), null);
});

test('the campaign reads the badge here: Nhà quỹ đạo is plugged in', () => {
    assert.equal(ORBIT_BADGE_ID, 'orbitKeeper');
    assert.equal(ORBIT_BADGE_READY, true);
    const src = read('src/lib/four-signals/orbit-badge.ts');
    assert.match(src, /export async function hasOrbitBadge\(playerId: string\): Promise<boolean \| null>/);
    assert.match(src, /export async function orbitBadgeHolders\(playerIds: readonly string\[\]\): Promise<Set<string> \| null>/);
    assert.match(read('src/lib/astro/three-body-server.ts'), /export async function coldBlockSteered\(playerId: string, since\?: Date\): Promise<boolean>/);
});

test('Khối Lạnh is always called fiction where it is told about', () => {
    const vi = catalogue('vi');
    for (const [k, v] of Object.entries(vi)) {
        if (!/Khối Lạnh/.test(v) || /\.(name|title)$/.test(k) || k.endsWith('.facts')) continue;
        assert.match(v, /hư cấu/, `${k} mentions Khối Lạnh without "hư cấu"`);
    }
    // The page shows the fiction note on the picture whenever Khối Lạnh is on it.
    assert.match(read('src/components/three-body/lab-view.tsx'), /cold \? \(\s*<p[^>]*>\{t\('tb\.lab\.fiction'\)\}/);
    assert.match(vi['tb.preset.cold-block.simple'], /Whipple, 1950/);
});

test('what a page sends is checked against the preset', () => {
    const ok = presetBodies('figure-eight');
    assert.ok(checkBodies('figure-eight', ok));
    assert.equal(checkBodies('figure-eight', ok.slice(0, 2)), null);
    assert.equal(checkBodies('figure-eight', ok.map((b, i) => (i ? b : { ...b, m: 10 }))), null, 'mass outside the slider');
    assert.equal(checkBodies('figure-eight', ok.map((b, i) => (i ? b : { ...b, p: { x: 50, y: 0, z: 0 } }))), null, 'too far');
    assert.equal(checkBodies('figure-eight', ok.map((b, i) => (i ? b : { ...b, v: { x: Number.NaN, y: 0, z: 0 } }))), null, 'NaN');
    assert.equal(checkBodies('figure-eight', ok.map((b, i) => (i ? b : { ...b, v: { x: 30, y: 0, z: 0 } }))), null, 'too fast');
    assert.equal(checkBodies('figure-eight', ok.map((b, i) => (i === 1 ? { ...b, p: ok[0].p } : b))), null, 'two bodies in one place');
    const sem = presetBodies('sun-earth-moon', new Date());
    assert.ok(checkBodies('sun-earth-moon', roundBodies(sem.map((b, i) => (i === 2 ? { ...b, m: b.m * 1000 } : b)))));
});

// ── Light ───────────────────────────────────────────────────────────────────

test('light time: the Sun about 8 minutes, the Moon about 1.3 s, Mars between 3 and 22 minutes', () => {
    const at = new Date('2027-01-14T00:00:00Z');
    assert.ok(Math.abs(AU_LIGHT_S - 499.0) < 0.1);
    const sun = lightSeconds('sun', at) / 60;
    assert.ok(sun > 8.1 && sun < 8.25, `Sun ${sun} min (perihelion month)`);
    const moon = lightSeconds('moon', at);
    assert.ok(moon > 1.15 && moon < 1.4, `Moon ${moon} s`);
    assert.equal(lightSeconds('earth', at), 0);
    // Over a whole Mars cycle (2018 close opposition to 2033): about 3 to 22 minutes.
    const r = lightRange('mars', new Date('2018-01-01T00:00:00Z'), 16 * 365);
    assert.ok(r.min / 60 > 2.9 && r.min / 60 < 3.4, `Mars min ${r.min / 60}`);
    assert.ok(r.max / 60 > 21.5 && r.max / 60 < 22.6, `Mars max ${r.max / 60}`);
    // Neptune: about four hours.
    assert.ok(lightSeconds('neptune', at) / 3600 > 4 && lightSeconds('neptune', at) / 3600 < 4.3);
});

// ── The week ────────────────────────────────────────────────────────────────

test('the week: 11–17/01/2027 Vietnam time, four missions, one badge for everyone who does them', () => {
    assert.equal(WEEK_FROM.toISOString(), '2027-01-10T17:00:00.000Z');
    assert.equal(WEEK_TO.toISOString(), '2027-01-17T17:00:00.000Z');
    assert.equal(inWeek(new Date('2027-01-10T16:59:59Z')), false);
    assert.equal(inWeek(new Date('2027-01-10T17:00:00Z')), true);
    assert.equal(inWeek(new Date('2027-01-17T17:00:00Z')), false);
    assert.equal(weekPhase('2027-01-10'), 'upcoming');
    assert.equal(weekPhase('2027-01-14'), 'live');
    assert.equal(weekPhase('2027-01-18'), 'ended');
    assert.equal(weekShown('2027-01-03'), false);
    assert.equal(weekShown('2027-01-04'), true);
    assert.deepEqual([...STEPS], ['LAB', 'LIGHT', 'FERMI', 'COMET']);
    assert.equal(BADGE_STEPS, 4);
    assert.equal(THREE_BODY_WEEK.slug, 'tuan-le-ba-vat-the');
    // The database checks the same window with its own clock.
    const sql = read('prisma/migrations/20270107100000_three_body_week/migration.sql');
    assert.match(sql, /'2027-01-11 00:00:00\+07'::timestamptz, '2027-01-18 00:00:00\+07'::timestamptz/);
    // Badge: listed once the server sends the number; all three missions reach it.
    const badge = (n?: number) => computeDataBadges({ gamesPlayed: 0, longestStreak: 0, personalBests: 0, qualifiedReferrals: 0, threeBodySteps: n }).find((b) => b.id === 'orbitKeeper');
    assert.equal(badge(undefined), undefined);
    assert.equal(badge(3)?.tier, 0);
    assert.equal(badge(4)?.tier, 1);
});

test('the week’s sky: the Moon’s first quarter, worked out by src/lib/astro within the stated error', () => {
    const sky = weekSky();
    assert.deepEqual(sky.map((q) => q.quarter), ['first']);
    // Published (USNO): new moon 07/01/2027 20:24 UTC, first quarter 15/01/2027 20:34 UTC.
    const h = (a: string | Date, b: string) => Math.abs(new Date(a).getTime() - Date.parse(b)) / 3_600_000;
    assert.ok(h(sky[0].at, '2027-01-15T20:34:00Z') < QUARTER_ERROR_H, `first quarter off by ${h(sky[0].at, '2027-01-15T20:34:00Z')} h`);
    const jan = quartersBetween(new Date('2027-01-01T00:00:00Z'), new Date('2027-02-01T00:00:00Z'));
    const newMoon = jan.find((q) => q.quarter === 'new')!;
    assert.ok(h(newMoon.at, '2027-01-07T20:24:00Z') < QUARTER_ERROR_H);
});

test('Fermi answers: one line, no links, at most 280 characters, never scored', () => {
    assert.equal(cleanAnswer('  Có lẽ   họ ở \n quá xa  '), 'Có lẽ họ ở quá xa');
    assert.equal(cleanAnswer('xem https://example.com nhé'), 'xem nhé');
    assert.equal(cleanAnswer('vào game9k.vn đi'), 'vào đi');
    assert.equal(cleanAnswer(' a '), null);
    assert.equal(cleanAnswer('x'.repeat(400))!.length, FERMI_MAX);
    const server = read('src/lib/astro/three-body-server.ts');
    assert.doesNotMatch(server, /\bscore\b|\bpoints?\b|\bxp\b/i, 'Fermi answers carry no score');
});

test('share card words never name a real person', () => {
    const c = orbitCopy('figure-eight', 'stable', null);
    assert.match(c.headline, /^Bạn của bạn /);
    assert.match(c.description, /Không phí, không giải thưởng/);
});

// ── Words ───────────────────────────────────────────────────────────────────

type Catalogue = Record<string, string>;
const LOCALES = ['vi', 'en', 'zh', 'es', 'hi', 'ar', 'fr', 'pt', 'ru', 'ja', 'ko', 'it'];
function parse(file: string, out: Catalogue): Catalogue {
    const lines = read(file).split('\n');
    for (let i = 0; i < lines.length - 1; i++) {
        const k = lines[i].match(/^ {4}"([^"]+)":$/);
        if (k) out[k[1]] = JSON.parse(lines[i + 1].trim().replace(/,$/, ''));
    }
    return out;
}
/** The site's catalogue plus the week's own (src/components/three-body/copy, loaded only by its pages). */
const catalogue = (code: string): Catalogue => parse(`src/components/three-body/copy/${code}.ts`, parse(`src/constants/i18n/${code}.ts`, {}));
const weekKeys = (c: Catalogue) => Object.keys(c).filter((k) => k.startsWith('tb.') || k.startsWith('badge.orbitKeeper.'));

test('the week’s strings stay off the catalogue every page carries (only 14 shared keys)', () => {
    const main = parse('src/constants/i18n/vi.ts', {});
    assert.deepEqual(weekKeys(main).sort(), Object.keys(JSON.parse(read('tools/i18n/batches/three-body-week-main.json'))).sort());
    assert.ok(weekKeys(main).length <= 14);
    // The generated copy matches its source batch.
    const batch = JSON.parse(read('tools/i18n/batches/three-body-week.json')) as Record<string, string[]>;
    LOCALES.forEach((code, i) => {
        const c = catalogue(code);
        for (const [k, v] of Object.entries(batch)) assert.equal(c[k], v[i], `${code} ${k}: run node tools/i18n/three-body-copy.mjs`);
    });
});

test('every string of the week is in all 12 languages, with the same {placeholders}', () => {
    const vi = catalogue('vi');
    const keys = weekKeys(vi);
    assert.ok(keys.length > 120, `only ${keys.length} keys`);
    for (const code of LOCALES) {
        const c = catalogue(code);
        for (const k of keys) {
            assert.ok(c[k], `${code}: ${k} missing`);
            const ph = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(',');
            assert.equal(ph(c[k]), ph(vi[k]), `${code}: ${k} placeholders`);
        }
    }
});

test('Chíp speaks in short sentences: at most 20 words each (Vietnamese)', () => {
    const vi = catalogue('vi');
    const chip = Object.keys(vi).filter((k) => /^tb\.(chip\.|why\.(one|two|three)$|preset\.[a-z-]+\.chip$|fermi\.(question|lead)$)/.test(k));
    assert.ok(chip.length >= 12, `${chip.length} lines`);
    for (const k of chip) {
        for (const sentence of vi[k].split(/(?<=[.!?])\s+/)) {
            const words = sentence.split(/\s+/).filter(Boolean).length;
            assert.ok(words <= 20, `${k}: "${sentence}" has ${words} words`);
        }
    }
});

/**
 * Names that belong to a story and to where it is shown, never to Game9K's week. "Bài toán ba
 * vật thể" / "three-body problem" is the physics term from Newton and Poincaré, and stays allowed;
 * in Chinese, Japanese and Korean only as the full term (三体问题, 三体問題, 삼체 문제), never alone.
 */
const STORY_NAMES = [
    /tam\s*thể/i,
    /\b3[\s-]*body\b/i,
    /netflix/i,
    /dark\s*forest/i,
    /rừng\s*(đen\s*)?tối/i,
    /sophon/i,
    /trí\s*tử/i,
    /giọt\s*nước/i,
    /trisolar/i,
    /\bsan-ti\b/i,
    /wall\s*facer/i,
    /diện\s*bích/i,
    /bức\s*tường/i,
    /liu\s*cixin/i,
    /lưu\s*từ\s*hân/i,
    /ye\s*wenjie/i,
    /la\s*tập/i,
    /luo\s*ji\b/i,
    /tận\s*thế/i,
    /droplet/i,
    /khối\s*lặng/i,
    /diệp\s*văn\s*khiết/i,
    /三体(?![问問運运])/,
    /삼체(?! 문제)/,
    /《/,
];
/** The strict subset that may appear nowhere in the code at all (comments elsewhere mention a video service as a design reference). */
const NOWHERE = STORY_NAMES.filter((r) => !/netflix|giọt|bức|《|三体|삼체|tận|droplet|khối|la\\s|luo/.test(r.source));

function walk(dir: string, out: string[] = []): string[] {
    for (const name of readdirSync(dir)) {
        const f = path.join(dir, name);
        if (name === 'node_modules' || name.startsWith('.')) continue;
        if (statSync(f).isDirectory()) walk(f, out);
        else if (/\.(ts|tsx|mjs|js|json|sql|md|css)$/.test(name)) out.push(f);
    }
    return out;
}

const FEATURE_FILES = [
    'src/lib/astro/three-body.ts',
    'src/lib/astro/three-body-server.ts',
    'src/lib/astro/light-time.ts',
    'src/lib/astro/moon-phase.ts',
    'src/lib/astro/fermi.ts',
    'src/lib/astro/orbit-copy.ts',
    'src/lib/events/three-body-week.ts',
    'src/app/events/tuan-le-ba-vat-the/page.tsx',
    'src/app/journey/system/lab/page.tsx',
    'src/app/friends/[id]/journey/system/lab/page.tsx',
    'src/app/s/[code]/orbit-image.tsx',
    'src/app/api/three-body/run/route.ts',
    'src/app/api/three-body/light/route.ts',
    'src/app/api/three-body/week/route.ts',
    'src/app/api/three-body/fermi/route.ts',
    'src/app/api/three-body/http.ts',
    ...walk('src/components/three-body'),
    'tools/i18n/batches/three-body-week.json',
    'tools/i18n/batches/three-body-week-main.json',
    'tools/i18n/three-body-copy.mjs',
    'prisma/migrations/20270107100000_three_body_week/migration.sql',
    'src/lib/four-signals/orbit-badge.ts',
    'tools/db-test/three_body_week.test.sql',
    'docs/nghiep-vu/27-tuan-le-ba-vat-the.md',
];

test('the week never names the story, its author, its characters or where it is shown', () => {
    for (const f of FEATURE_FILES) {
        const text = read(f);
        for (const r of STORY_NAMES) assert.doesNotMatch(text, r, `${f} matches ${r}`);
    }
    for (const code of LOCALES) {
        const c = catalogue(code);
        for (const k of weekKeys(c)) for (const r of STORY_NAMES) assert.doesNotMatch(c[k], r, `${code} ${k} matches ${r}`);
    }
    // Nowhere in the code, the data, the migrations or the business docs either.
    for (const f of [...walk('src'), ...walk('prisma'), ...walk('docs/nghiep-vu'), ...walk('docs/quy-tac'), ...walk('tools/i18n')]) {
        const text = read(f);
        for (const r of NOWHERE) assert.doesNotMatch(text, r, `${f} matches ${r}`);
    }
    // The physics term is used, and the page is ours: Newton and Poincaré.
    assert.match(catalogue('vi')['tb.week.title'], /Ba Vật Thể/);
    assert.match(catalogue('vi')['tb.week.what2'], /Poincaré/);
});

test('the week is family-friendly and free: no conflict words, no prize, no stake', () => {
    const vi = catalogue('vi');
    const en = catalogue('en');
    for (const k of weekKeys(vi)) {
        assert.doesNotMatch(vi[k], /tiêu diệt|xâm lược|tấn công|chiến tranh|sống sót|giải thưởng tiền|đặt cược|quay thưởng/i, `vi ${k}`);
        assert.doesNotMatch(en[k], /destroy|invade|invasion|attack|war\b|survive|cash prize|wager/i, `en ${k}`);
    }
    assert.match(vi['tb.week.rules'], /Không phí, không giải thưởng vật chất, không may rủi, không cá cược/);
});
