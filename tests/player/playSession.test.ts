import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
    MANUAL_ROUND_AFTER_MS,
    PLAY_FLUSH_MS,
    PLAY_SAMPLE_MS,
    PlayClock,
    SAVE_PROMPT_GAP_MS,
    SAVE_PROMPT_LONG_GAP_MS,
    estimateXp,
    gameOrigin,
    parseSdkMessage,
    savePromptDue,
} from '../../src/lib/player/playSession';

test('PlayClock counts only active time and caps gaps', () => {
    const c = new PlayClock();
    c.sample(0, true);
    c.sample(PLAY_SAMPLE_MS, true); // +5 s
    c.sample(2 * PLAY_SAMPLE_MS, false); // hidden: +0
    c.sample(3 * PLAY_SAMPLE_MS, true); // +5 s
    c.sample(3 * PLAY_SAMPLE_MS + 60 * 60_000, true); // device slept: capped at 10 s
    assert.equal(c.take(), 20_000);
    assert.equal(c.take(), 0);
});

test('PlayClock signals a chunk at 5 minutes and splits long time', () => {
    const c = new PlayClock();
    let due = false;
    let now = 0;
    c.sample(now, true);
    while (!due) {
        now += PLAY_SAMPLE_MS;
        due = c.sample(now, true);
    }
    assert.equal(now, PLAY_FLUSH_MS);
    for (let i = 0; i < 12; i++) c.sample((now += PLAY_SAMPLE_MS), true);
    assert.equal(c.take(), PLAY_FLUSH_MS);
    assert.equal(c.take(), 60_000);
});

test('PlayClock pause drops the gap and min chunk drops a glance', () => {
    const c = new PlayClock();
    c.sample(0, true);
    c.pause();
    c.sample(10_000, true); // first sample after pause adds nothing
    c.sample(10_500, true);
    assert.equal(c.take(1_000), 0);
    assert.equal(c.take(), 500);
});

test('PlayClock manual round timer resets on round end', () => {
    const c = new PlayClock();
    let now = 0;
    c.sample(now, true);
    while (c.msSinceRound < MANUAL_ROUND_AFTER_MS) c.sample((now += PLAY_SAMPLE_MS), true);
    c.roundFinished();
    assert.equal(c.msSinceRound, 0);
});

test('SDK bridge accepts only the game origin and known shapes', () => {
    const origin = gameOrigin('https://play.gamepix.com/x/embed?sid=1')!;
    assert.equal(origin, 'https://play.gamepix.com');
    assert.deepEqual(parseSdkMessage({ type: 'g9k:round_start' }, origin, [origin]), { type: 'round_start' });
    assert.deepEqual(parseSdkMessage({ type: 'g9k:round_end', score: 120 }, origin, [origin]), { type: 'round_end', score: 120 });
    assert.deepEqual(parseSdkMessage({ type: 'g9k:round_end', score: 1.5 }, origin, [origin]), { type: 'round_end', score: null });
    assert.deepEqual(parseSdkMessage({ type: 'g9k:round_end', score: 1e15 }, origin, [origin]), { type: 'round_end', score: null });
    // S11 · co-op path, whitelisted values only.
    assert.deepEqual(parseSdkMessage({ type: 'g9k:coop', via: 'p2p', players: 3 }, origin, [origin]), { type: 'coop', via: 'p2p', players: 3 });
    assert.deepEqual(parseSdkMessage({ type: 'g9k:coop', via: 'supabase', players: 99 }, origin, [origin]), { type: 'coop', via: 'supabase', players: 1 });
    assert.equal(parseSdkMessage({ type: 'g9k:coop', via: 'tor' }, origin, [origin]), null);
    assert.equal(parseSdkMessage({ type: 'g9k:coop', via: 'p2p' }, 'https://evil.test', [origin]), null);
    assert.equal(parseSdkMessage({ type: 'g9k:round_end', score: 5 }, 'https://evil.example', [origin]), null);
    assert.equal(parseSdkMessage('g9k:round_end', origin, [origin]), null);
    assert.equal(parseSdkMessage({ type: 'other' }, origin, [origin]), null);
    assert.equal(gameOrigin('not a url'), null);
});

test('XP estimate follows the daily caps', () => {
    const base = { roundsToday: 1, newGame: false, newGamesToday: 0, beatPreviousBest: false, bestsToday: 0 };
    assert.equal(estimateXp(base), 2);
    assert.equal(estimateXp({ ...base, roundsToday: 21 }), 0);
    assert.equal(estimateXp({ ...base, newGame: true, newGamesToday: 1 }), 7);
    assert.equal(estimateXp({ ...base, newGame: true, newGamesToday: 6 }), 2);
    assert.equal(estimateXp({ ...base, beatPreviousBest: true, bestsToday: 5 }), 7);
    assert.equal(estimateXp({ ...base, beatPreviousBest: true, bestsToday: 6 }), 2);
});

test('save prompt: 3 rounds or a beaten best, 24 h apart, 7 days after 3 dismissals', () => {
    const now = 10 * SAVE_PROMPT_LONG_GAP_MS;
    const fresh = { shownAt: null, dismissals: 0 };
    assert.equal(savePromptDue({ isGuest: false, totalRounds: 9, beatPreviousBest: true, now }, fresh), false);
    assert.equal(savePromptDue({ isGuest: true, totalRounds: 2, beatPreviousBest: false, now }, fresh), false);
    assert.equal(savePromptDue({ isGuest: true, totalRounds: 3, beatPreviousBest: false, now }, fresh), true);
    assert.equal(savePromptDue({ isGuest: true, totalRounds: 1, beatPreviousBest: true, now }, fresh), true);
    const recent = { shownAt: now - SAVE_PROMPT_GAP_MS + 1, dismissals: 1 };
    assert.equal(savePromptDue({ isGuest: true, totalRounds: 5, beatPreviousBest: false, now }, recent), false);
    const dayOld = { shownAt: now - SAVE_PROMPT_GAP_MS, dismissals: 2 };
    assert.equal(savePromptDue({ isGuest: true, totalRounds: 5, beatPreviousBest: false, now }, dayOld), true);
    const tired = { shownAt: now - 2 * SAVE_PROMPT_GAP_MS, dismissals: 3 };
    assert.equal(savePromptDue({ isGuest: true, totalRounds: 5, beatPreviousBest: false, now }, tired), false);
    const weekOld = { shownAt: now - SAVE_PROMPT_LONG_GAP_MS, dismissals: 3 };
    assert.equal(savePromptDue({ isGuest: true, totalRounds: 5, beatPreviousBest: false, now }, weekOld), true);
});

test('PlayClock: totalMs keeps counting after take(), a long pause restarts the continuous stretch', async () => {
    const { PlayClock, PLAY_SAMPLE_MS } = await import('../../src/lib/player/playSession');
    const { CONTINUOUS_RESET_MS } = await import('../../src/lib/player/age');
    const c = new PlayClock();
    let now = 1_000_000;
    c.sample(now, true);
    for (let i = 0; i < 12; i++) {
        now += PLAY_SAMPLE_MS;
        c.sample(now, true);
    }
    assert.equal(c.totalMs, 12 * PLAY_SAMPLE_MS);
    c.take();
    assert.equal(c.totalMs, 12 * PLAY_SAMPLE_MS, 'taking a chunk does not lower the total');
    assert.equal(c.continuousMs, 12 * PLAY_SAMPLE_MS);
    // Page hidden for longer than the reset window.
    c.pause();
    now += CONTINUOUS_RESET_MS + 1;
    c.sample(now, true);
    now += PLAY_SAMPLE_MS;
    c.sample(now, true);
    assert.equal(c.continuousMs, PLAY_SAMPLE_MS);
    assert.equal(c.totalMs, 13 * PLAY_SAMPLE_MS);
    c.resetContinuous();
    assert.equal(c.continuousMs, 0);
});
