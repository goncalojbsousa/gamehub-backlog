// /search answers stay on screen from their first paint (24/12/2026). The answer (Chip's study line, the plan
// `#game-plan`, the list of games) is drawn on the server and streams in under the route's loading.tsx. A part
// that suspends on its first render in the browser (next/dynamic with SSR and no `loading` is a bare React.lazy)
// kept that boundary from hydrating; the first context update after mount (theme, session, player) then made
// React throw the server HTML away and show the loading skeleton again, for 0.3-0.4 s with the CPU 6x slower.
// Each frame is sampled from the first paint; a part once seen must never be missing again.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BASE, ENGINES, launch } from './helpers.mjs';

/** The parts of the answer, as the page draws them. Which ones a term gets depends on the games of the day. */
const PARTS = ['[data-testid="study-line"]', '#game-plan', '#search-arcade-title', 'main [role="status"]'];
const TERMS = ['học hoá học', 'học lịch sử', 'game 2 người'];
/** Loads per term: the gap came in 3 out of 3 loads of "học hoá học" before the fix. */
const LOADS = 2;
/** How long to watch after both the load event and the first part painted. */
const WATCH_MS = 1500;

function sampler(parts) {
    const t0 = performance.now();
    const state = (window.__steady = { first: 0, load: 0, seen: {}, gaps: [], frames: 0 });
    addEventListener('load', () => (state.load = performance.now() - t0));
    // Only one page counts: while it streams in, a hidden copy sits in the document.
    const shown = (el) => el.isConnected && !el.closest('[hidden]') && el.getClientRects().length > 0;
    const frame = () => {
        const now = Math.round(performance.now() - t0);
        state.frames++;
        for (const part of parts) {
            const on = [...document.querySelectorAll(part)].some(shown);
            if (on && !state.seen[part]) state.seen[part] = now;
            if (on && !state.first) state.first = now;
            const gap = state.gaps.findLast((g) => g.part === part);
            if (!on && state.seen[part] && !(gap && gap.to === null)) state.gaps.push({ part, from: now, to: null });
            if (on && gap && gap.to === null) gap.to = now;
        }
        requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
}

for (const engine of ENGINES) {
    test(`${engine}: /search keeps its answer on screen from the first paint, CPU 6x slower`, { timeout: 120_000 }, async () => {
        const browser = await launch(engine);
        try {
            for (const term of TERMS) for (let load = 0; load < LOADS; load++) {
                const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, locale: 'vi-VN', serviceWorkers: 'block' });
                try {
                    const page = await context.newPage();
                    page.setDefaultTimeout(30_000);
                    // Offline, signed out: what a first visit has.
                    await page.route(/^https?:\/\/(?!localhost|127\.0\.0\.1)/, (r) => r.abort());
                    await page.route('**/api/auth/session', (r) => r.fulfill({ contentType: 'application/json', body: 'null' }));
                    // A mid-range Android phone. WebKit has no CPU throttling: there the page runs at full speed.
                    if (engine === 'chromium') await (await context.newCDPSession(page)).send('Emulation.setCPUThrottlingRate', { rate: 6 });
                    await page.addInitScript(sampler, PARTS);
                    await page.goto(`${BASE}/search?term=${encodeURIComponent(term)}`, { waitUntil: 'load' });
                    await page.waitForFunction(() => window.__steady.first > 0);
                    await page.waitForFunction(
                        (ms) => {
                            const s = window.__steady;
                            return s.load > 0 && performance.now() >= Math.max(s.load, s.first) + ms;
                        },
                        WATCH_MS,
                        { polling: 100 },
                    );
                    const { gaps, seen, frames } = await page.evaluate(() => window.__steady);
                    assert.ok(frames > 20, `the page was sampled (${frames} frames)`);
                    assert.ok(seen['[data-testid="study-line"]'] || seen['#search-arcade-title'], `"${term}" shows an answer`);
                    assert.deepEqual(gaps, [], `"${term}" (load ${load + 1}): parts of the answer went missing after they were shown`);
                } finally {
                    await context.close();
                }
            }
        } finally {
            await browser.close();
        }
    });
}
