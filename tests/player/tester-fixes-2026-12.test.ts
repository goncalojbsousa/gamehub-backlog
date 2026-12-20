import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { RULE_BOOK } from '../../src/lib/gamification/rules';
import { getPlayComboGame } from '../../src/data/playcombo-games';
import vi from '../../src/constants/i18n/vi';

// Fixes from the game tester reports in docs/research/game-tester-2026-12/.
const viText = JSON.stringify(vi);

test('the roadmap does not promise a revenue share Game9K does not pay', () => {
    assert.doesNotMatch(viText, /65% doanh thu/);
    assert.doesNotMatch(readFileSync('src/app/[lang]/roadmap/roadmap.tsx', 'utf8'), /XX'/);
});

test('every XP row without a daily cap says its per-game limit', () => {
    // A streak milestone is reached once per milestone, which the row's name already says.
    for (const row of RULE_BOOK.filter((r) => r.type !== 'STREAK_MILESTONE')) assert.ok(row.dailyCap !== null || row.perGame, row.type);
});

test('the family page asks to sign in for a family group, not a friend group', () => {
    assert.match(readFileSync('src/app/[lang]/friends/friends-shared.tsx', 'utf8'), /family\.signInText/);
    assert.match(viText, /nhóm gia đình/);
});

test('an IGDB page whose game is in the catalogue links to play it', () => {
    assert.ok(getPlayComboGame('cut-the-rope-2'), 'the example from the report is a catalogue game');
    assert.match(readFileSync('src/app/[lang]/game/[slug]/page.tsx', 'utf8'), /playHref=/);
});

test('Game9K games are credited to Game9K, not to a publisher server', () => {
    assert.match(readFileSync('src/app/[lang]/play/[id]/play-game-frame.tsx', 'utf8'), /isOwnGame\(game\.id\) \? 'Game9K'/);
});

test('timed Game9K games keep their device best the right way round, and 0 points is no record', () => {
    const src = readFileSync('src/components/play/use-play-session.ts', 'utf8');
    assert.match(src, /OWN_GAMES_LOWER_IS_BETTER\.has\(gameSlug\) \? 'ASC' : 'DESC'/);
    assert.match(src, /score === 0 && r\.previousBest === null/);
});
