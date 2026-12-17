/**
 * J2 · H4 Xem lại hành tinh, H5 Hệ Mặt Trời đúng toạ độ (docs/nghiep-vu/23-hanh-trinh-he-mat-troi.md, mục 9a).
 * The pictures must be true: spin axes against the NASA tilts, the Earth lit at the real hour,
 * land where land is, and only collected bodies open.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { FACTS, PLANETS, planetPosition, distance, moonFromEarth } from '../../src/lib/journey/ephemeris';
import {
    angleDeg, bodyState, canReview, cross, dot, earthSubsolarLongitude, isBodyId, orbitPath, orbitNormal, scaled, spinAxis, unit,
} from '../../src/components/journey/solar/bodies';
import { earthLand, isLand, paintTexture } from '../../src/components/journey/solar/textures';
import { bodyFrame, defaultView, renderBody, ringAlpha } from '../../src/components/journey/solar/render';
import { overlaps, placeLabels } from '../../src/components/journey/solar/labels';

const AT = new Date('2026-12-17T12:00:00Z');
const Z = { x: 0, y: 0, z: 1 };

test('every spin axis makes the NASA axial tilt with its orbit (Venus and Uranus turn backwards)', () => {
    for (const p of PLANETS) {
        const tilt = angleDeg(spinAxis(p, AT), orbitNormal(p, AT));
        assert.ok(Math.abs(tilt - FACTS[p].tiltDeg) < 0.6, `${p}: ${tilt.toFixed(2)}° vs ${FACTS[p].tiltDeg}°`);
    }
    assert.ok(angleDeg(spinAxis('venus', AT), Z) > 170);
    assert.ok(Math.abs(angleDeg(spinAxis('uranus', AT), Z) - 97.8) < 1.5);
    assert.ok(Math.abs(angleDeg(spinAxis('sun', AT), Z) - FACTS.sun.tiltDeg) < 0.1);
    const moon = angleDeg(spinAxis('moon', AT), Z); // 1.54° to the ecliptic pole
    assert.ok(moon > 1.3 && moon < 1.7, String(moon));
});

test("the Earth's north pole leans towards +Y, so the June Sun is overhead in the north", () => {
    const s = spinAxis('earth', AT);
    assert.ok(Math.abs(s.x) < 1e-9 && s.y > 0.39 && s.y < 0.4);
});

test('the Earth is lit at the real hour and season', () => {
    assert.equal(earthSubsolarLongitude(new Date('2026-12-17T12:00:00Z')), 0);
    assert.equal(earthSubsolarLongitude(new Date('2026-12-17T05:00:00Z')), 105); // noon in Việt Nam
    const solstice = new Date('2026-12-21T20:50:00Z');
    const f = bodyFrame('earth', solstice);
    const lat = (Math.asin(dot(f.light!, f.s)) * 180) / Math.PI;
    assert.ok(Math.abs(lat + 23.44) < 0.1, `Sun overhead at ${lat}° (Tropic of Capricorn)`);
    const lon = (Math.atan2(dot(f.light!, f.b), dot(f.light!, f.a)) * 180) / Math.PI;
    assert.ok(Math.abs(lon - earthSubsolarLongitude(solstice)) < 1e-6);
});

test('the Moon turns its near side to the Earth', () => {
    for (const at of [AT, new Date('2027-01-01T00:00:00Z'), new Date('2027-01-08T00:00:00Z')]) {
        const f = bodyFrame('moon', at);
        const m = moonFromEarth(at);
        const toEarth = unit({ x: -m.x, y: -m.y, z: -m.z });
        assert.ok(Math.abs(dot(f.a, f.s)) < 1e-9 && Math.abs(dot(f.b, cross(f.s, f.a)) - 1) < 1e-9);
        assert.ok(dot(f.a, toEarth) > 0.99, 'longitude 0 points at the Earth');
    }
});

test('the land mask is the Earth (Natural Earth 1:50m)', () => {
    assert.equal(earthLand().length, 360 * 180);
    assert.ok(isLand(21.03, 105.85), 'Hà Nội');
    assert.ok(isLand(10.78, 106.7), 'TP. Hồ Chí Minh');
    assert.ok(isLand(23, 10), 'Sahara');
    assert.ok(isLand(-89.5, 0), 'South Pole');
    assert.ok(!isLand(89.5, 0), 'Arctic Ocean');
    assert.ok(!isLand(0, -150), 'Pacific');
    assert.ok(!isLand(30, -40), 'Atlantic');
    assert.ok(!isLand(15, 113), 'Biển Đông');
});

test('drawing compresses distances only: directions and orbit tilts stay true', () => {
    for (const mode of ['true', 'easy'] as const) {
        const p = planetPosition('jupiter', AT);
        const q = scaled(p, mode, 100);
        assert.ok(angleDeg(p, q) < 1e-9);
        const pts = orbitPath('mercury', AT, 40).map((x) => scaled(x, mode, 100));
        const n = unit(cross(pts[0], pts[10]));
        assert.ok(Math.abs(angleDeg(n, Z) - 7.0) < 0.1, `Mercury's orbit tilts 7° (${mode})`);
    }
    assert.ok(distance(scaled(planetPosition('neptune', AT), 'true', 100)) < 100);
});

test('what a ship has: Earth is home, collected stages open, the rest stays shut', () => {
    const ship = { current: 3, stamps: [{ stage: 1 }, { stage: 2 }] };
    assert.equal(bodyState('earth', ship), 'collected');
    assert.equal(bodyState('earth', null), 'home');
    assert.equal(bodyState('moon', ship), 'collected');
    assert.equal(bodyState('mars', ship), 'current');
    assert.equal(bodyState('sun', ship), 'locked');
    assert.ok(canReview(bodyState('earth', null)));
    assert.ok(canReview(bodyState('moon', ship)));
    assert.ok(!canReview(bodyState('mars', ship)));
    assert.ok(isBodyId('saturn') && !isBodyId('pluto'));
});

test("the 2D picture: a lit disc on transparent space; Saturn's rings with the Cassini Division", () => {
    const size = 40;
    const out = new Uint8ClampedArray(size * size * 4);
    renderBody(out, size, 'mars', paintTexture('mars', 64), bodyFrame('mars', AT), defaultView('mars', AT));
    assert.equal(out[3], 0); // corner
    assert.equal(out[(20 * size + 20) * 4 + 3], 255); // centre
    assert.equal(ringAlpha(1.0), 0);
    assert.ok(ringAlpha(1.8) > ringAlpha(1.98));
    assert.ok(ringAlpha(2.1) > 0 && ringAlpha(2.3) === 0);
    const sat = new Uint8ClampedArray(size * size * 4);
    renderBody(sat, size, 'saturn', paintTexture('saturn', 64), bodyFrame('saturn', AT), defaultView('saturn', AT));
    let ringPixels = 0;
    for (let i = 3; i < sat.length; i += 4) if (sat[i] > 0) ringPixels++;
    const disc = Math.PI * (size / 2 / 2.36) ** 2;
    assert.ok(ringPixels > disc * 1.2, 'rings show around Saturn');
});

const ROOT = path.resolve(__dirname, '../..');
const LANGS = ['vi', 'en', 'zh', 'es', 'hi', 'ar', 'fr', 'pt', 'ru', 'ja', 'ko', 'it'];

test('every J2 key is in all 12 languages; Chíp says at most 20 words', () => {
    const keysOf = (l: string) => {
        const src = readFileSync(path.join(ROOT, `src/constants/i18n/${l}.ts`), 'utf8');
        return new Map([...src.matchAll(/^\s*"(j2\.[^"]+)":\s*\n\s*"((?:[^"\\]|\\.)*)"/gm)].map((m) => [m[1], m[2]]));
    };
    const vi = keysOf('vi');
    assert.ok(vi.size >= 70);
    for (const l of LANGS) assert.deepEqual([...keysOf(l).keys()].sort(), [...vi.keys()].sort(), l);
    for (const [k, v] of vi) if (k.startsWith('j2.chip.')) assert.ok(v.split(/\s+/).length <= 20, `${k}: ${v}`);
    void PLANETS.map((p) => assert.ok(vi.has(`j2.chip.${p}`)));
});

test('a stage that is not released yet shows as waiting, not as the current challenge', () => {
    assert.equal(bodyState('mars', { current: 3, waiting: true, stamps: [{ stage: 1 }, { stage: 2 }] }), 'waiting');
    assert.equal(bodyState('mars', { current: 3, waiting: false, stamps: [{ stage: 1 }, { stage: 2 }] }), 'current');
    assert.ok(!canReview('waiting'));
});

test('map labels never overlap each other, a dot or the buttons; a tapped planet always gets its name', () => {
    const bounds = { x: -420, y: -420, w: 840, h: 840 };
    const button = { x: 260, y: -420, w: 160, h: 140 };
    // Earth and Venus close together, Uranus right under the 3D button (the phone screenshot).
    const dots = [
        { id: 'uranus', x: 330, y: -360, r: 5, name: 'Sao Thiên Vương' },
        { id: 'earth', x: 10, y: -60, r: 4, name: 'Trái Đất' },
        { id: 'venus', x: -40, y: -40, r: 4, name: 'Sao Kim' },
        { id: 'saturn', x: 300, y: -40, r: 8, name: 'Sao Thổ' },
        { id: 'neptune', x: 380, y: -10, r: 5, name: 'Sao Hải Vương' },
    ];
    const font = 35; // 13 px on a 310 px wide map
    const out = placeLabels(dots, font, [button], bounds);
    for (const a of out) {
        assert.ok(!overlaps(a.box, button), `${a.id} under the button`);
        for (const b of out) if (a !== b) assert.ok(!overlaps(a.box, b.box), `${a.id} on ${b.id}`);
        for (const d of dots) if (d.id !== a.id) assert.ok(!overlaps(a.box, { x: d.x - d.r, y: d.y - d.r, w: 2 * d.r, h: 2 * d.r }), `${a.id} on dot ${d.id}`);
        assert.ok(a.box.x >= -420 && a.box.x + a.box.w <= 420);
    }
    const hidden = dots.filter((d) => !out.some((o) => o.id === d.id));
    for (const d of hidden) assert.ok(placeLabels(dots, font, [button], bounds, d.id).some((o) => o.id === d.id));
});
