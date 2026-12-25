import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { HEARTS_PER_WEEK, PAGE_SIZE, addWeeks, heartError, parsePage, parseSort, shownMembers, weekOf } from '../../src/lib/universe/rules';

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
    assert.equal(parseSort('stage'), 'stage');
    // J4: no coordinates and no planet level to sort by any more.
    assert.equal(parseSort('near'), null);
    assert.equal(parseSort('level'), null);
    assert.equal(parseSort('"; DROP TABLE'), null);
    assert.equal(parseSort(undefined), null);
    assert.equal(parsePage('3'), 3);
    assert.equal(parsePage('-1'), 1);
    assert.equal(parsePage('abc'), 1);
    assert.equal(parsePage('99999'), 1);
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
    // Family groups never show: every planet query goes through the same filter (no coordinates needed since J4).
    assert.match(server, /const VISIBLE = Prisma\.sql`g\."kind" = 'FRIENDS' AND g\."onMap"`/);
    assert.doesNotMatch(server, /posX|planetTheme/);
});

test('the map page carries no 3D engine and no join button', () => {
    for (const f of ['src/components/universe/stage-road.tsx', 'src/app/[lang]/universe/universe-view.tsx']) {
        const src = code(f);
        assert.doesNotMatch(src, /from 'three'|pocket-world|planet-viewer-3d/);
    }
    const visit = code('src/app/[lang]/universe/[groupId]/visit-view.tsx');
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
