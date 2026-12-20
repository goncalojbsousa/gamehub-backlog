/** Fixes from the player test of 19/12/2026 (docs/kiem-thu/2026-12-game-thu.md). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ownGames, RETIRED_OWN_GAMES } from '../../src/data/own-games';
import { CHALLENGE_GAMES, QUICK_GAME, SKILL_START_GAME } from '../../src/data/own-game-picks';
import { canChallengeWith, shownBest } from '../../src/components/play/play-extras';
import { readQuestion } from '../../src/lib/search/finder';
import { translations } from '../../src/constants/translations';

const live = (id: string) => ownGames.some((g) => g.id === id) && !RETIRED_OWN_GAMES.has(id);

test('start-here links only offer own games still on the shelves', () => {
    for (const id of [QUICK_GAME, ...Object.values(SKILL_START_GAME), ...CHALLENGE_GAMES]) assert.ok(live(id as string), `${id} is retired or unknown`);
});

test('pages no longer hard-code a retired own game', () => {
    for (const file of ['src/app/[lang]/me/time/my-time-view.tsx', 'src/app/[lang]/me/skills/my-skills-view.tsx', 'src/app/[lang]/me/challenges/challenge-preview.tsx']) {
        const src = readFileSync(file, 'utf8');
        for (const id of RETIRED_OWN_GAMES) assert.ok(!src.includes(`'${id}'`), `${file} names ${id}`);
    }
});

test('a lost round (score 0) is no record and no challenge', () => {
    assert.equal(canChallengeWith({ score: 0, best: 0 }), false);
    assert.equal(canChallengeWith({ score: 0, best: null }), false);
    assert.equal(canChallengeWith({ score: null, best: null }), false);
    assert.equal(canChallengeWith({ score: 0, best: 120 }), true);
    assert.equal(canChallengeWith({ score: 104, best: 104 }), true);
    // Timed games: fewer seconds is better, any time is a challenge.
    assert.equal(canChallengeWith({ score: 0, best: 0 }, true), true);
    assert.equal(shownBest(0), null);
    assert.equal(shownBest(null), null);
    assert.equal(shownBest(104), 104);
    assert.equal(shownBest(83, true), 83);
});

test('the play page uses the zero rule for "Thách bạn"', () => {
    const src = readFileSync('src/app/[lang]/play/[id]/play-game-frame.tsx', 'utf8');
    assert.match(src, /canChallenge=\{canChallengeWith\(session\.result, lowerIsBetter\)\}/);
});

test('the short-time chip does not promise 5 minutes, and still reads back', () => {
    const table = translations as unknown as Record<string, Record<string, string>>;
    for (const [code, t] of Object.entries(table)) {
        const label = t['finder.say.time.short'];
        assert.ok(label && !/5/.test(label), `${code}: ${label}`);
        assert.ok(readQuestion(label).time === 'short', `${code}: "${label}" is not read as short`);
    }
    assert.ok(readQuestion('game hay 10 phút buổi tối').time === 'short');
});

test('the search line does not say "nothing matches" above the finder picks', () => {
    const src = readFileSync('src/app/[lang]/search/search.tsx', 'utf8');
    assert.match(src, /finder && finder\.picks\.length > 0\s*\? t\('search\.finderLine'\)/);
});

test('the Christmas season blocks show own game titles in the chosen language', () => {
    assert.match(readFileSync('src/components/season/season-rail.tsx', 'utf8'), /\{gameTitle\(lead, t\)\}/);
    assert.match(readFileSync('src/components/season/season-hero.tsx', 'utf8'), /game: gameTitle\(todayGame, t\)/);
});

test('the strip under an own game hides a best of 0 and its challenge button', () => {
    assert.match(readFileSync('src/components/play/own-game-strip.tsx', 'utf8'), /setBest\(shownBest\(stat\?\.bestScore \?\? null, lowerIsBetter\)\)/);
});

test('/play/random is not answered 404 by the soft-404 check', async () => {
    const { playParamKnown, PLAY_STATIC_ROUTES } = await import('../../src/lib/catalog/play-known');
    assert.equal(playParamKnown('random', new Set()), true);
    assert.equal(playParamKnown('no-such-game-xyz', new Set()), false);
    // Every static route beside /play/[id] is listed, so none of them is ever a 404.
    const { readdirSync, existsSync } = await import('node:fs');
    for (const dir of readdirSync('src/app/[lang]/play', { withFileTypes: true })) {
        if (dir.isDirectory() && !dir.name.startsWith('[') && (existsSync(`src/app/[lang]/play/${dir.name}/route.ts`) || existsSync(`src/app/[lang]/play/${dir.name}/page.tsx`))) {
            assert.ok(PLAY_STATIC_ROUTES.has(dir.name), dir.name);
        }
    }
});
