// Chip hoa tiêu (doc 49) on a 390×844 phone: after a round the light result card
// leaves the game visible and Chip offers one line and one big button; nothing
// starts by itself; thumb-sized buttons, text ≥ 14px, no sideways scroll, also
// at 150% text size; Chip reads aloud only when asked and never opens the microphone.
import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { BASE, ENGINES, launch, shotOnFailure } from './helpers.mjs';
import { uncaught } from './lib/nav-cut.mjs';

const GAME = '/play/g9k-2048';
const DAILY = {
    challenge: { day: '2026-12-19', gameSlug: 'g9k-tinh-nham', goal: 'PLAY_MINUTES', target: 3, skill: null },
    game: { id: 'g9k-tinh-nham', title: 'Tính nhẩm 60 giây', image: '', category: 'math' },
    progress: { rounds: 0, playMs: 0, bestScore: null, done: false },
    week: null,
    streak: null,
};

/** A 390×844 phone page on the game, offline, signed out; `daily` answers /api/daily. */
async function gamePage(browser, { daily = false, bigText = false } = {}) {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, deviceScaleFactor: 1, locale: 'vi-VN' });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    // Counts any attempt to listen; replaces speaking with a recorder.
    await page.addInitScript((big) => {
        window.__listen = 0;
        window.__spoken = [];
        const md = navigator.mediaDevices;
        if (md && md.getUserMedia) md.getUserMedia = () => ((window.__listen += 1), Promise.reject(new Error('blocked by test')));
        for (const name of ['SpeechRecognition', 'webkitSpeechRecognition']) {
            Object.defineProperty(window, name, {
                configurable: true,
                get: () =>
                    function Listen() {
                        window.__listen += 1;
                    },
            });
        }
        // A whole stand-in: WebKit ignores a method replaced on its own speechSynthesis object.
        if ('speechSynthesis' in window) {
            const fake = { speak: (u) => window.__spoken.push(u.text), cancel: () => undefined, getVoices: () => [] };
            Object.defineProperty(window, 'speechSynthesis', { configurable: true, get: () => fake });
        }
        if (big) document.addEventListener('DOMContentLoaded', () => (document.documentElement.style.fontSize = '150%'));
    }, bigText);
    await page.route(/^https?:\/\/(?!localhost|127\.0\.0\.1)/, (r) => r.abort());
    await page.route('**/api/auth/session', (r) => r.fulfill({ contentType: 'application/json', body: 'null' }));
    await page.route('**/api/daily', (r) => (daily ? r.fulfill({ contentType: 'application/json', body: JSON.stringify(DAILY) }) : r.fulfill({ status: 503, body: '' })));
    await page.goto(BASE + GAME, { waitUntil: 'load', timeout: 60_000 });
    await page.locator('iframe[src*="/g/"]').waitFor({ timeout: 30_000 });
    await page.waitForTimeout(1500);
    return { context, page, errors };
}

async function endRound(page, score) {
    const frame = page.frames().find((f) => f.url().includes('/g/'));
    assert.ok(frame, 'game frame');
    await frame.evaluate((s) => parent.postMessage({ type: 'g9k:round_end', score: s }, '*'), score);
    await page.getByTestId('chip-navigator-line').waitFor({ timeout: 15_000 });
}

/** Buttons and links of the card under 44px, text under 14px, and sideways scroll. */
function measure() {
    const root = document.querySelector('[data-testid="result-card"] [role="dialog"]');
    const small = [];
    for (const el of root.querySelectorAll('button, a')) {
        const r = el.getBoundingClientRect();
        if (r.width && (r.height < 44 || r.width < 44)) small.push(`${el.tagName} "${(el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 30)}" ${Math.round(r.width)}×${Math.round(r.height)}`);
    }
    const tiny = [];
    for (const el of root.querySelectorAll('p, span, button, a, h2')) {
        if (![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
        const px = parseFloat(getComputedStyle(el).fontSize);
        if (px < 14) tiny.push(`${el.tagName} "${el.textContent.trim().slice(0, 30)}" ${px}px`);
    }
    const line = document.querySelector('[data-testid="chip-navigator-line"]');
    const box = root.getBoundingClientRect();
    return {
        small,
        tiny,
        wide: document.documentElement.scrollWidth > window.innerWidth + 1,
        lineCut: line.scrollWidth > line.clientWidth + 1,
        inside: box.left >= 0 && box.right <= window.innerWidth + 0.5,
    };
}

for (const engine of ENGINES) {
    describe(`${engine}: Chip hoa tiêu on the result card, 390×844`, () => {
        let browser;
        before(async () => {
            browser = await launch(engine);
        });
        after(async () => {
            await browser?.close();
        });

        test('near record: light card, one line, "Chơi lại" is the big button, sizes hold', async () => {
            const { context, page, errors } = await gamePage(browser);
            try {
                await endRound(page, 1000);
                await page.getByTestId('result-play-again').click();
                await page.waitForTimeout(600);
                await endRound(page, 900);
                const card = page.getByTestId('result-card');
                assert.equal(await card.getAttribute('data-size'), 'light');
                assert.equal(await page.getByTestId('chip-navigator').getAttribute('data-step'), 'record');
                assert.match(await page.getByTestId('chip-navigator-line').textContent(), /100/);
                // The line says it; the card does not say it twice, and Chip adds no second button.
                assert.equal(await page.getByTestId('result-line').count(), 0);
                assert.equal(await page.getByTestId('chip-navigator-go').count(), 0);
                assert.equal(await page.getByTestId('result-play-again').getAttribute('aria-describedby'), 'chip-navigator-line');
                // The game stays visible: nothing dims the page above the card.
                const dimmed = await card.evaluate((el) => getComputedStyle(el).backgroundColor);
                assert.ok(dimmed === 'rgba(0, 0, 0, 0)' || dimmed === 'transparent', dimmed);
                const m = await page.evaluate(measure);
                assert.deepEqual(m.small, [], 'thumb-sized');
                assert.deepEqual(m.tiny, [], 'text ≥ 14px');
                assert.equal(m.wide, false, 'no sideways scroll');
                assert.equal(m.inside, true);
                assert.deepEqual(uncaught(errors), []);
            } catch (e) {
                await shotOnFailure(page, `${engine}-chip-navigator-record`);
                throw e;
            } finally {
                await context.close();
            }
        });

        test('today\'s challenge: one big button, nothing starts by itself', async () => {
            const { context, page, errors } = await gamePage(browser, { daily: true });
            try {
                await endRound(page, 640);
                assert.equal(await page.getByTestId('chip-navigator').getAttribute('data-step'), 'daily');
                const go = page.getByTestId('chip-navigator-go');
                assert.equal(await go.count(), 1);
                const href = await go.getAttribute('href');
                assert.match(href, /^\/play\/./);
                assert.ok(!href.startsWith(GAME), href);
                const before = page.url();
                await page.waitForTimeout(3000);
                assert.equal(page.url(), before, 'no auto-start, no countdown');
                assert.equal(await page.getByTestId('chip-navigator').count(), 1);
                assert.deepEqual(uncaught(errors), []);
            } catch (e) {
                await shotOnFailure(page, `${engine}-chip-navigator-daily`);
                throw e;
            } finally {
                await context.close();
            }
        });

        test('150% text: still no sideways scroll, the line is not cut, every button reachable', async () => {
            const { context, page } = await gamePage(browser, { bigText: true });
            try {
                await endRound(page, 500);
                const m = await page.evaluate(measure);
                assert.equal(m.wide, false, 'no sideways scroll');
                assert.equal(m.lineCut, false, 'the Chip line wraps, never cut');
                assert.equal(m.inside, true);
                assert.deepEqual(m.small, []);
                const again = page.getByTestId('result-play-again');
                await again.scrollIntoViewIfNeeded();
                assert.ok(await again.isVisible());
            } catch (e) {
                await shotOnFailure(page, `${engine}-chip-navigator-150`);
                throw e;
            } finally {
                await context.close();
            }
        });

        test('voice: off by default, reads the line when turned on, never listens', async () => {
            const { context, page } = await gamePage(browser);
            try {
                await endRound(page, 500);
                const voice = page.getByTestId('chip-navigator-voice');
                if ((await voice.count()) === 0) return; // no speechSynthesis in this engine: no switch shown
                assert.equal(await voice.getAttribute('aria-pressed'), 'false');
                assert.deepEqual(await page.evaluate(() => window.__spoken), []);
                await voice.click();
                assert.equal(await voice.getAttribute('aria-pressed'), 'true');
                const spoken = await page.evaluate(() => window.__spoken);
                assert.equal(spoken.length, 1);
                assert.equal(spoken[0], (await page.getByTestId('chip-navigator-line').textContent()).replace(/^→\s*/, ''));
                assert.equal(await page.evaluate(() => localStorage.getItem('g9k:chip-navi-voice')), '1');
                assert.equal(await page.evaluate(() => window.__listen), 0, 'no microphone, no speech recognition');
            } catch (e) {
                await shotOnFailure(page, `${engine}-chip-navigator-voice`);
                throw e;
            } finally {
                await context.close();
            }
        });
    });
}
