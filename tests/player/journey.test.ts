import test from 'node:test';
import assert from 'node:assert/strict';
import { STAGES, SEASON_ONE_PER_PERSON, countedMembers, stageTarget, plan, viewJourney, RELEASED_UP_TO, type StageRow } from '../../src/lib/journey/stages';
import { planetPosition, moonFromEarth, distance, longitude, screenRadius, PLANETS } from '../../src/lib/journey/ephemeris';

test('ten stages in the fixed order, 12 200 XP a person for season one', () => {
    assert.deepEqual(STAGES.map((s) => s.vi), ['Trái Đất', 'Mặt Trăng', 'Sao Hỏa', 'Sao Kim', 'Sao Thủy', 'Sao Mộc', 'Sao Thổ', 'Sao Thiên Vương', 'Sao Hải Vương', 'Mặt Trời']);
    assert.equal(SEASON_ONE_PER_PERSON, 12200);
    assert.equal(RELEASED_UP_TO, 2);
});

test('targets: a group counts 2..6, a player alone 1', () => {
    assert.equal(countedMembers('GROUP', 1), 2);
    assert.equal(countedMembers('GROUP', 4), 4);
    assert.equal(countedMembers('GROUP', 9), 6);
    assert.equal(countedMembers('PLAYER', 5), 1);
    assert.equal(stageTarget(1, 'GROUP', 4), 6000);
    assert.equal(stageTarget(2, 'PLAYER', 1), 600);
});

const row = (stage: number, xpAtStart: number, done?: { target: number; memberCount: number }): StageRow => ({
    stage, xpAtStart, startedAt: new Date('2026-12-01'), completedAt: done ? new Date('2026-12-10') : null,
    target: done?.target ?? null, memberCount: done?.memberCount ?? null,
});

test('a new ship opens stage 1 at XP 0', () => {
    assert.deepEqual(plan('GROUP', 0, 3, []), [{ kind: 'open', stage: 1, xpAtStart: 0 }]);
});

test('reaching the target completes the stage and opens the next', () => {
    const steps = plan('GROUP', 6100, 4, [row(1, 0)]);
    assert.deepEqual(steps, [
        { kind: 'complete', stage: 1, target: 6000, memberCount: 4 },
        { kind: 'open', stage: 2, xpAtStart: 6000 },
    ]);
});

test('enough XP finishes Earth and the Moon at once, then waits at Mars (unreleased)', () => {
    const steps = plan('PLAYER', 2200, 1, []);
    assert.deepEqual(steps, [
        { kind: 'open', stage: 1, xpAtStart: 0 },
        { kind: 'complete', stage: 1, target: 1500, memberCount: 1 },
        { kind: 'open', stage: 2, xpAtStart: 1500 },
        { kind: 'complete', stage: 2, target: 600, memberCount: 1 },
    ]);
    const v = viewJourney('PLAYER', 2200, 1, [row(1, 0, { target: 1500, memberCount: 1 }), row(2, 1500, { target: 600, memberCount: 1 })]);
    assert.equal(v.done, 2);
    assert.equal(v.current, 3);
    assert.equal(v.waiting, true);
    assert.equal(v.have, 100); // XP keeps adding up while the ship waits
});

test('below target: nothing to write, percent floored and never 100 before completion', () => {
    assert.deepEqual(plan('GROUP', 5999, 4, [row(1, 0)]), []);
    const v = viewJourney('GROUP', 5999, 4, [row(1, 0)]);
    assert.equal(v.percent, 99);
    assert.equal(v.have, 5999);
});

test('a completed stage keeps its numbers when the group grows', () => {
    const rows = [row(1, 0, { target: 3000, memberCount: 2 }), row(2, 3000)];
    const v = viewJourney('GROUP', 3100, 6, rows);
    assert.equal(v.stamps[0].target, 3000);
    assert.equal(v.target, 3600); // the open stage uses the live member count
});

test('JPL positions for 2026-12-17 12:00 UTC', () => {
    const at = new Date('2026-12-17T12:00:00Z');
    const earth = planetPosition('earth', at);
    assert.ok(Math.abs(earth.x - 0.083) < 0.002 && Math.abs(earth.y - 0.981) < 0.002, JSON.stringify(earth));
    // The Sun seen from the Earth sits near ecliptic longitude 265° four days before the December solstice.
    assert.ok(Math.abs(((longitude(earth) + 180) % 360) - 265.4) < 0.5);
    const jupiter = planetPosition('jupiter', at);
    assert.ok(Math.abs(jupiter.x + 3.917) < 0.01 && Math.abs(jupiter.y - 3.613) < 0.01);
    for (const p of PLANETS) assert.ok(distance(planetPosition(p, at)) > 0.3);
    const moon = distance(moonFromEarth(at));
    assert.ok(moon > 0.0023 && moon < 0.0028);
});

test('screen radius: true is linear, easy keeps the order', () => {
    assert.equal(screenRadius(31, 'true', 330), 330);
    const r = PLANETS.map((p) => screenRadius(distance(planetPosition(p, new Date('2026-12-17T12:00:00Z'))), 'easy', 330));
    for (let i = 1; i < r.length; i++) assert.ok(r[i] > r[i - 1]);
});
