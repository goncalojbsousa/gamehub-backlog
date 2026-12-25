/** "Phòng phụ huynh": a parent sees each child first, picks the day limit with five buttons, and sees what is always on (locked, never a switch). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DAILY_MINUTES } from '../../src/lib/friends/rules';
import { DAY_LIMIT_MS, GAME_LIMIT_MS } from '../../src/lib/player/age';

const code = (file: string) => readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
const ROOM = 'src/app/[lang]/family/parent-room.tsx';
const VIEW = 'src/app/[lang]/friends/[id]/group-view.tsx';
const LANGS = ['ar', 'es', 'fr', 'hi', 'it', 'ja', 'ko', 'pt', 'ru', 'zh'];

test('parents room: on a family group page it comes before the planet', () => {
    const src = code(VIEW);
    const room = src.indexOf('<ParentRoom');
    assert.ok(room > 0, 'the room is on the page');
    assert.ok(room < src.indexOf('<PlanetStage'), 'above the planet');
    assert.match(src, /board\.kind === 'FAMILY' \? <ParentRoom/);
    // One load for the room and the panel.
    assert.match(src, /<FamilyPanel family=\{family\} \/>/);
    assert.doesNotMatch(code('src/app/[lang]/family/family-panel.tsx'), /api\(/, 'the panel does not load on its own');
});

test('parents room: only parents see it, children keep their own switch in the panel', () => {
    assert.match(code(ROOM), /if \(!view\?\.guardian\) return null/);
    assert.match(code('src/app/[lang]/family/family-panel.tsx'), /me\?\.child \?/);
});

test('parents room: the day limit is five buttons with the same minutes as the server', () => {
    const src = code(ROOM);
    const LIMITS = JSON.parse(src.match(/export const LIMITS = (\[[^\]]+\])/)![1]) as number[];
    assert.deepEqual(LIMITS, [...DAILY_MINUTES]);
    assert.doesNotMatch(src, /<select/, 'no drop-down');
    assert.match(src, /aria-pressed=\{chosen\}/);
    assert.match(src, /min-h-11/, 'thumb-sized');
    assert.equal(Math.max(...LIMITS) * 60_000, DAY_LIMIT_MS, 'nothing above the legal day limit');
});

test('parents room: what is always on is locked, never a switch', () => {
    const src = code(ROOM);
    const always = src.slice(src.indexOf('function AlwaysOn'));
    assert.doesNotMatch(always, /<input|onChange|role="switch"/);
    assert.match(always, /href="\/parents"/);
});

test('parents room: the always-on claims match the rules', () => {
    const src = readFileSync('src/app/[lang]/family/copy.ts', 'utf8');
    // The legal limits written in the claims are the ones the play screen counts.
    assert.ok(src.includes(`tối đa ${GAME_LIMIT_MS / 60_000} phút mỗi game, ${DAY_LIMIT_MS / 60_000} phút mỗi ngày`));
    assert.ok(src.includes(`at most ${GAME_LIMIT_MS / 60_000} minutes per game and ${DAY_LIMIT_MS / 60_000} minutes a day`));
});

test('parents room: every language has the wording, with its numbers', () => {
    const keys = ['title', 'today', 'left', 'limitLabel', 'step1', 'step2', 'whyChild', 'noChild1', 'alwaysTitle', 'always', 'more'];
    for (const l of LANGS) {
        const file = readFileSync(`src/app/[lang]/family/copy-locales/${l}.ts`, 'utf8');
        const room = file.slice(file.indexOf('room: {'));
        assert.ok(file.includes('room: {'), `${l} has room`);
        for (const k of keys) assert.match(room, new RegExp(`\\b${k}: `), `${l} has room.${k}`);
        assert.match(room, /today: '[^']*\{n\}[^']*\{m\}[^']*'|today: '[^']*\{m\}[^']*\{n\}[^']*'/, `${l} today has {n} and {m}`);
        assert.match(room, /left: '[^']*\{n\}[^']*'/, `${l} left has {n}`);
        assert.equal((room.slice(room.indexOf('always: ['), room.indexOf('],')).match(/^\s+'/gm) ?? []).length, 6, `${l} has six always-on lines`);
    }
});
