// Waiting on a game that moves by itself (a flight, a train over a bridge). CI machines can draw fewer than 7 pictures a second;
// the game then runs slower than the wall clock, and a wait in real seconds ends too early although nothing is wrong.
import assert from 'node:assert/strict';

/** Counts time as our games do (frame() in their game.js: at most 0.05 s a picture), so a machine that draws slowly has a slow clock too. */
export const gameClock = () => { let last = 0; window.__sec = 0; const tick = (ts) => { window.__sec += Math.min(0.05, (ts - last) / 1000 || 0); last = ts; requestAnimationFrame(tick); }; requestAnimationFrame(tick); };

/** Waits for the game to get somewhere within `sec` seconds of its own clock. A game that no longer draws fails after 10 s. */
export async function until(page, what, ready, sec, arg) {
    const from = await page.evaluate(() => window.__sec); let at = from, moved = Date.now();
    for (;;) {
        const [now, ok] = [await page.evaluate(() => window.__sec), await page.evaluate(ready, arg)]; if (ok) return;
        if (now !== at) { at = now; moved = Date.now(); }
        assert.ok(now - from <= sec, `${what}: not within ${sec} s of the game's clock`); assert.ok(Date.now() - moved < 10_000, `${what}: the game stopped drawing`);
        await page.waitForTimeout(60);
    }
}

/** For until(): is something on the screen? */
export const isShown = (q) => !!document.querySelector(q)?.offsetWidth;
