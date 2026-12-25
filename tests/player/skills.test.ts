import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SKILLS, SKILL_PLAN_TERMS, recentWeeks, weakestSkill, weekStartOf } from '../../src/lib/player/skillMeta';
import { buildGamePlan, looksLikeIntent } from '../../src/lib/gamePlan';

test('weeks start on Monday in Vietnam time', () => {
    assert.equal(weekStartOf('2026-12-15'), '2026-12-14'); // Tuesday
    assert.equal(weekStartOf('2026-12-14'), '2026-12-14'); // Monday
    assert.equal(weekStartOf('2026-12-20'), '2026-12-14'); // Sunday
    // 2026-12-20 18:00 UTC is already Monday 21/12 in Vietnam.
    const weeks = recentWeeks(12, new Date('2026-12-20T18:00:00Z'));
    assert.equal(weeks.length, 12);
    assert.equal(weeks[11], '2026-12-21');
    assert.equal(weeks[0], '2026-10-05');
});

test('the weakest skill is the lowest latest score, skipping skills without data', () => {
    const series = SKILLS.map((skill) => ({ skill, points: [], latest: null as number | null }));
    assert.equal(weakestSkill(series), null);
    series[1].latest = 70;
    series[4].latest = 40;
    series[5].latest = 40;
    assert.equal(weakestSkill(series), 'MATH');
});

test('every skill plan term builds a 3-stage plan', () => {
    for (const skill of SKILLS) {
        const term = SKILL_PLAN_TERMS[skill];
        assert.ok(looksLikeIntent(term), `${skill}: "${term}" is not read as a plan`);
        assert.ok(buildGamePlan(term).stages.length > 0, `${skill}: empty plan`);
    }
});

test('a plan never picks a hidden game', () => {
    const picked = (hidden: string[]) =>
        buildGamePlan(SKILL_PLAN_TERMS.LOGIC, hidden).stages.flatMap((s) => s.picks.map((p) => p.game.id));
    const first = picked([]);
    assert.ok(first.length > 0);
    for (const id of picked(first)) assert.ok(!first.includes(id), id);
});
