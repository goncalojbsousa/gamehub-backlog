/**
 * The station's window follows the Journey (docs/nghiep-vu/78-cua-so-tram-theo-chang.md): one scene a
 * stage, an open scene never closes, earlier ones can be chosen again, and the drawings are worked
 * out from real numbers.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { cleanMemo, followShip, NO_MEMO, openScenes, sceneArt, sceneShown, stageReached } from '../../src/lib/chip/window';
import { RELEASED_UP_TO, STAGE_IDS } from '../../src/lib/journey/stages';
import { WINDOW_COPY_EN, WINDOW_COPY_VI } from '../../src/components/chip-window/copy';
import { SCENE_SOURCES } from '../../src/components/chip-window/sources';

const ROOT = path.join(__dirname, '..', '..');
const read = (f: string) => readFileSync(path.join(ROOT, f), 'utf8');
const { SCENES, DISC, STARS, altAz, width } = createRequire(__filename)('../../tools/brand/chip-station/windows.cjs');
const near = (a: number, b: number, by: number, what: string) => assert.ok(Math.abs(a - b) <= by, `${what}: ${a}, expected ${b} ± ${by}`);

test('one scene a stage, in the Journey’s order, each with a drawing, words and a NASA or ESA source', () => {
    assert.deepEqual(Object.keys(SCENES), [...STAGE_IDS]);
    for (const c of [WINDOW_COPY_VI, WINDOW_COPY_EN]) assert.deepEqual(Object.keys(c.scenes), [...STAGE_IDS]);
    for (const id of STAGE_IDS) {
        const file = `public/brand/chip-station/${sceneArt(id)}.svg`;
        assert.ok(existsSync(path.join(ROOT, file)), file);
        const svg = read(file);
        assert.ok(svg.includes('viewBox="0 0 340 190"'), `${file}: the window's size`);
        assert.ok(svg.length < 15_000, `${file}: ${svg.length} bytes`);
        assert.doesNotMatch(svg, /NaN|undefined|<script|<image|href=|url\(http/, file);
        assert.ok(SCENE_SOURCES[id].length);
        for (const s of SCENE_SOURCES[id]) assert.match(new URL(s.url).hostname, /(^|\.)(nasa\.gov|esa\.int)$/, id);
    }
});

test('the ship opens a scene when it reaches the stage, and waits where the next is not out yet', () => {
    assert.equal(stageReached(0), 1);
    assert.equal(stageReached(1), 2);
    assert.equal(stageReached(RELEASED_UP_TO), RELEASED_UP_TO, 'waiting for the next stage to be released');
    assert.deepEqual(openScenes(followShip(NO_MEMO, 0)), ['earth']);
    const moon = followShip(NO_MEMO, 1);
    assert.deepEqual(openScenes(moon), ['earth', 'moon']);
    assert.equal(sceneShown(moon), 'moon', 'a new stage is shown at once');
});

test('an open scene never closes, and the player’s choice holds until the next stage', () => {
    let memo = NO_MEMO;
    for (const done of [0, 1, 0, 1, 2, 0]) {
        const next = followShip(memo, done);
        for (const id of openScenes(memo)) assert.ok(openScenes(next).includes(id), `${id} lost`);
        memo = next;
    }
    assert.equal(sceneShown({ reached: 2, pick: 'earth' }), 'earth');
    assert.equal(sceneShown(followShip({ reached: 2, pick: 'earth' }, 1)), 'earth');
    assert.equal(sceneShown(followShip({ reached: 1, pick: 'earth' }, 1)), 'moon');
});

test('what the device remembers is cleaned on every read', () => {
    for (const bad of [null, 'x', 7, [], { reached: 'a' }, { reached: 2.5 }, { reached: -3, pick: 'moon' }]) assert.deepEqual(cleanMemo(bad), NO_MEMO);
    assert.deepEqual(cleanMemo({ reached: 99, pick: 'sun' }), { reached: 10, pick: 'sun' });
    assert.deepEqual(cleanMemo({ reached: 2, pick: 'saturn' }), { reached: 2, pick: null }, 'not open yet');
});

test('places without ground say where they are seen from', () => {
    const from = (id: (typeof STAGE_IDS)[number]) => [WINDOW_COPY_VI.scenes[id].from, WINDOW_COPY_EN.scenes[id].from].join(' ');
    assert.match(from('jupiter'), /vệ tinh Europa.*moon Europa/);
    assert.match(from('uranus'), /vệ tinh Miranda.*moon Miranda/);
    assert.match(from('neptune'), /vệ tinh Triton.*moon Triton/);
    assert.match(from('saturn'), /từ tàu.*the ship/);
    assert.match(from('sun'), /từ tàu, qua kính lọc.*the ship, through a filter/);
    assert.match(WINDOW_COPY_VI.scenes.sun.life, /Đừng bao giờ nhìn thẳng/);
    assert.match(WINDOW_COPY_EN.scenes.sun.life, /Never look straight at the Sun/);
});

test('sizes in the sky are the real ones', () => {
    // Known apparent widths: the Moon from Earth is about 0.52°, the Sun from Earth 0.53°.
    near(width(1737.4, 384400), 0.52, 0.01, 'the Moon from Earth');
    near(width(695700, 149597870.7), 0.53, 0.01, 'the Sun from Earth');
    near(DISC.moon / DISC.mars, 1.9 / 0.35, 0.15, 'Earth from the Moon against the Sun from Mars');
    assert.ok(DISC.mercury / 14 / width(695700, 149597870.7) > 3, 'more than three times as wide as from Earth');
    near(DISC.jupiter / 4, 12.2, 0.2, 'Jupiter from Europa, degrees');
    near(DISC.uranus / 4, 22.7, 0.2, 'Uranus from Miranda, degrees');
    near(DISC.neptune / 4, 8, 0.1, 'Neptune from Triton, degrees');
});

test('the December sky over Vietnam: Orion is up in the east, with his stars in their true places', () => {
    const [alt, az] = altAz(STARS.Alnilam);
    assert.ok(alt > 30 && alt < 45, `the belt is ${alt}° up`);
    assert.ok(az > 80 && az < 110, `the belt is at azimuth ${az}°`);
    // Rising on his side: Betelgeuse to the north (left), Rigel to the south (right) and higher.
    assert.ok(altAz(STARS.Betelgeuse)[1] < az && altAz(STARS.Rigel)[1] > az);
    assert.ok(altAz(STARS.Rigel)[0] > altAz(STARS.Betelgeuse)[0]);
});

test('no hurry, no claim, no sky tales, nothing sent and no picture from outside', () => {
    const dir = 'src/components/chip-window';
    assert.equal(readdirSync(path.join(ROOT, dir, 'copy-locales')).length, 10);
    const text = JSON.stringify([WINDOW_COPY_VI, WINDOW_COPY_EN]);
    assert.doesNotMatch(text, /sắp hết|đừng bỏ lỡ|nhanh lên|mở khoá|bị khoá|nhận thưởng|đĩa bay|ngoài hành tinh|bí ẩn|claim|hurry|don't miss|unlock|locked|alien|ufo|myster/iu);
    const code = read(`${dir}/window-scenes.tsx`) + read('src/lib/chip/window.ts').replace(/\/\*[\s\S]*?\*\//g, '');
    assert.doesNotMatch(code, /fetch\(|Math\.random|<Countdown|src="http/);
});
