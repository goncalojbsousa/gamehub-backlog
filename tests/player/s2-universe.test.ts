import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import {
    HEARTS_PER_WEEK,
    PAGE_SIZE,
    addWeeks,
    distance2,
    heartError,
    parsePage,
    parseSort,
    planetColour,
    planetTheme,
    project,
    shownMembers,
    weekOf,
} from '../../src/lib/universe/rules';
import { GROUP_THEMES, PLANET_THEMES } from '../../src/lib/planet/themes';

/** Source without comments, so a word in a comment does not count as code. */
const code = (file: string) => readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');

test('the heart week starts on Monday 00:00 Vietnam time', () => {
    // Sunday 23:30 in Vietnam is still last week; Monday 00:10 is the new one.
    assert.equal(weekOf(new Date('2027-01-17T16:30:00Z')), '2027-01-11');
    assert.equal(weekOf(new Date('2027-01-17T17:10:00Z')), '2027-01-18');
    assert.equal(weekOf(new Date('2027-01-13T05:00:00Z')), '2027-01-11');
    assert.equal(addWeeks('2027-01-11', -1), '2027-01-04');
    assert.equal(addWeeks('2026-12-28', 1), '2027-01-04');
});

test('3 hearts a week, 60 planets a load', () => {
    assert.equal(HEARTS_PER_WEEK, 3);
    assert.equal(PAGE_SIZE, 60);
});

test('a tiny group shows no exact size', () => {
    assert.equal(shownMembers(1), null);
    assert.equal(shownMembers(4), null);
    assert.equal(shownMembers(5), 5);
    assert.equal(shownMembers(23), 23);
});

test('sort and page come only from the allowed values', () => {
    assert.equal(parseSort('hearts'), 'hearts');
    assert.equal(parseSort('"; DROP TABLE'), null);
    assert.equal(parseSort(undefined), null);
    assert.equal(parsePage('3'), 3);
    assert.equal(parsePage('-1'), 1);
    assert.equal(parsePage('abc'), 1);
    assert.equal(parsePage('99999'), 1);
});

test('the map: X across, Y up, Z as size and how solid the dot is', () => {
    const near = project({ x: 40, y: 15, z: 99 });
    const far = project({ x: 40, y: 15, z: -99 });
    assert.equal(near.cx, 40);
    assert.equal(near.cy, -15);
    assert.ok(near.r > far.r);
    assert.ok(near.opacity > far.opacity);
    assert.ok(far.opacity >= 0.5);
    assert.equal(distance2({ x: 0, y: 0, z: 0 }, { x: 3, y: 4, z: 0 }), 25);
});

test('a group shows its chosen theme, else the one from its id, and always has a colour', () => {
    assert.equal(planetTheme('g1', 'thuy').id, 'thuy');
    assert.ok(GROUP_THEMES.includes(planetTheme('g1', null)));
    assert.ok(GROUP_THEMES.includes(planetTheme('g1', 'not_a_theme')));
    for (const t of PLANET_THEMES) assert.match(planetColour(t), /^#[0-9a-f]{6}$/);
});

test('database refusals become the API codes the page knows', () => {
    assert.deepEqual(heartError('ERROR: planet_heart.limit'), { code: 'universe.heart_limit', status: 409 });
    assert.deepEqual(heartError('raise: planet_heart.own'), { code: 'universe.heart_own', status: 403 });
    assert.deepEqual(heartError('planet_heart.hidden'), { code: 'universe.not_found', status: 404 });
    assert.deepEqual(heartError('Unique constraint failed on the fields: (`playerId`,`weekStart`,`groupId`)'), { code: 'universe.heart_twice', status: 409 });
    assert.equal(heartError('connection lost'), null);
});

test('the universe never sends member names, emails or player ids to the browser', () => {
    const server = code('src/lib/universe/server.ts');
    assert.doesNotMatch(server, /nickname|email|"userId"/);
    // Only the planet columns are read; nothing in S2 writes them.
    assert.doesNotMatch(server, /friendGroup\.(update|create|upsert|delete)/);
    assert.doesNotMatch(server, /UPDATE\s+"FriendGroup"/i);
    // Family groups never show: every planet query goes through the same filter.
    assert.match(server, /g\."kind" = 'FRIENDS' AND g\."onMap" AND g\."posX" IS NOT NULL/);
});

test('the map page carries no 3D engine and no join button', () => {
    for (const f of ['src/components/universe/universe-map.tsx', 'src/app/universe/universe-view.tsx']) {
        const src = code(f);
        assert.doesNotMatch(src, /from 'three'|pocket-world|planet-viewer-3d/);
    }
    const visit = code('src/app/universe/[groupId]/visit-view.tsx');
    assert.doesNotMatch(visit, /\/api\/friends|join|invite/i);
});

test('every language has the universe strings', () => {
    const vi = readFileSync('src/constants/i18n/vi.ts', 'utf8');
    const keys = [...vi.matchAll(/"(universe\.[^"]+)":/g)].map((m) => m[1]);
    assert.ok(keys.length >= 50);
    for (const l of ['en', 'es', 'fr', 'it', 'pt', 'ru', 'ar', 'hi', 'ja', 'ko', 'zh']) {
        const src = readFileSync(`src/constants/i18n/${l}.ts`, 'utf8');
        for (const k of keys) assert.ok(src.includes(`"${k}":`), `${l}: ${k}`);
    }
});
