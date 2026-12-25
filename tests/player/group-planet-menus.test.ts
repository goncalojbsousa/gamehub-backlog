import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { MENUS, stageStateOf, stagesOwned } from '../../src/lib/planet/menus';
import { UNLOCKS, unlockOf } from '../../src/lib/planet/unlocks';
import { STAGES } from '../../src/lib/journey/stages';
import { AXIS_MARKS_AU, axisMarks } from '../../src/components/journey/solar/bodies';
import vi from '../../src/constants/i18n/vi';

test('the group planet shows every menu of the source terrarium, each padlock from the one rule table', () => {
    assert.deepEqual(
        MENUS.map((m) => m.id),
        ['tools', 'view', 'world', 'stages', 'space', 'coop', 'road'],
    );
    for (const m of MENUS) {
        assert.ok(m.label in vi, m.label);
        if (m.lock) assert.ok(unlockOf(m.lock), `${m.id} → ${m.lock}`);
    }
    // No second rule: the menus only point at entries of unlocks.ts.
    assert.ok(MENUS.every((m) => !m.lock || UNLOCKS.some((u) => u.id === m.lock)));
    // The snow plow room is still "soon" (group XP), never paid for.
    assert.equal(unlockOf('soon:multiplayer')?.kind, 'soon');
});

test('the theme menu is the ten stages in their fixed order: the Earth first, the rest open one after another', () => {
    const fresh = { current: 1, waiting: false, stamps: [] };
    assert.equal(stageStateOf(1, fresh), 'home');
    for (const s of STAGES.slice(1)) assert.equal(stageStateOf(s.n, fresh), 'locked', s.id);
    assert.equal(stagesOwned(fresh), 1);

    const onMars = { current: 3, waiting: false, stamps: [{ stage: 1 }, { stage: 2 }] };
    assert.equal(stageStateOf(1, onMars), 'done');
    assert.equal(stageStateOf(2, onMars), 'done');
    assert.equal(stageStateOf(3, onMars), 'current');
    assert.equal(stageStateOf(4, onMars), 'locked');
    assert.equal(stagesOwned(onMars), 2);
    assert.equal(stageStateOf(3, { ...onMars, waiting: true }), 'waiting');
    assert.equal(stagesOwned(null), 1);
});

test('XYZ axes: AU marks evenly spaced in "Thật", squeezed but in order in "Dễ nhìn", never a number on the Sun', () => {
    const edge = 380;
    const real = axisMarks('true', edge, 0);
    assert.deepEqual(real.map((m) => m.au), [...AXIS_MARKS_AU]);
    for (const m of real) assert.ok(Math.abs(m.r - (m.au / 31) * edge) < 1e-9);
    const easy = axisMarks('easy', edge, 0);
    for (let i = 1; i < easy.length; i++) assert.ok(easy[i].r > easy[i - 1].r);
    // Squeezed: the step 20 → 30 AU is shorter than in "Thật" while 1 AU sits further out.
    assert.ok(easy[4].r - easy[3].r < real[4].r - real[3].r);
    assert.ok(easy[0].r > real[0].r);
    assert.ok(easy.every((m) => m.r <= edge));
    // "Thật": 1 AU is 12 px from the Sun, too close for a number.
    const labelled = axisMarks('true', edge, 26);
    assert.equal(labelled[0].labelled, false);
    assert.equal(labelled[labelled.length - 1].labelled, true);
});

test('the Pocket World is open space: no succulent, table, cloth, stand, glass orb or mini Sun; true-scale Sun and Moon', () => {
    const room = readFileSync('src/features/pocket-world/three/RoomEnvironment.ts', 'utf8');
    for (const gone of ['succulentGroup', 'linenGroup', 'standGroup', 'walnutMesh', 'brassMesh', 'const mainSill', 'const bullnose', 'const backRail', 'leftJamb', 'collarMask', 'orbGlassMaterial']) {
        assert.doesNotMatch(room, new RegExp(gone), gone);
    }
    const scene = readFileSync('src/features/pocket-world/three/PocketWorldScene.ts', 'utf8');
    assert.doesNotMatch(scene, /sunRayCrown|sunAstrolabeRing/); // the old Little Sun inside the orb
    assert.match(scene, /this\.solarSunGroup\.position\.set\(0, 0, 0\)/);
    assert.match(scene, /SUN_EARTH_DISTANCE = EARTH_RADIUS \* \(149597870 \/ 6371\)/);
    assert.match(scene, /EARTH_MOON_DISTANCE = EARTH_RADIUS \* \(384400 \/ 6371\)/);
    assert.match(scene, /MOON_RADIUS = EARTH_RADIUS \* \(1737\.4 \/ 6371\)/);
    assert.match(scene, /SIDEREAL_MONTH_DAYS = 27\.32/);
    assert.match(scene, /private alignToRealSky/); // Game9K: the real sky still drives the Earth and the Moon
});

test('the 3D views of the Solar System have the labelled X·Y·Z axes with the Sun at 0, 0, 0 and a switch', () => {
    const map = readFileSync('src/components/journey/solar/solar-map-2d.tsx', 'utf8');
    const scene = readFileSync('src/components/journey/solar/solar-3d.tsx', 'utf8');
    const view = readFileSync('src/components/journey/solar/solar-system-view.tsx', 'utf8');
    assert.match(map, /0, 0, 0/);
    assert.match(scene, /0, 0, 0/);
    assert.match(view, /useState\(true\)/); // "Trục XYZ" on by default
    assert.match(view, /j2\.axes\.toggle/);
});
