import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REVIEW_PROMPT_MEMORY, rememberAsked, reviewPromptDue } from '../../src/lib/player/playSession';

test('the review prompt waits for the third round of the same game', () => {
    assert.equal(reviewPromptDue({ gameRounds: 1, alreadyAsked: false, savePromptShowing: false }), false);
    assert.equal(reviewPromptDue({ gameRounds: 2, alreadyAsked: false, savePromptShowing: false }), false);
    assert.equal(reviewPromptDue({ gameRounds: 3, alreadyAsked: false, savePromptShowing: false }), true);
});

test('it is asked once per game and never beside the save prompt', () => {
    assert.equal(reviewPromptDue({ gameRounds: 5, alreadyAsked: true, savePromptShowing: false }), false);
    // Missed at round 3 because the save prompt showed: asked at the next round.
    assert.equal(reviewPromptDue({ gameRounds: 3, alreadyAsked: false, savePromptShowing: true }), false);
    assert.equal(reviewPromptDue({ gameRounds: 4, alreadyAsked: false, savePromptShowing: false }), true);
});

test('the asked list keeps the most recent games only', () => {
    let asked: string[] = [];
    for (let i = 0; i < REVIEW_PROMPT_MEMORY + 5; i++) asked = rememberAsked(asked, `g${i}`);
    assert.equal(asked.length, REVIEW_PROMPT_MEMORY);
    assert.equal(asked[0], `g${REVIEW_PROMPT_MEMORY + 4}`);
    assert.deepEqual(rememberAsked(['a', 'b'], 'b'), ['b', 'a']);
});
