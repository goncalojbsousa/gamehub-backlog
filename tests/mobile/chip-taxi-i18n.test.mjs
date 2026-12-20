// Chip Taxi Xếp Xe in the 12 Game9K languages (docs/nghiep-vu/60-chip-taxi-xep-xe.md, "Đa ngôn ngữ"),
// at 390×844 and 1440×900: <html lang/dir> from the "language" cookie, no word spills out of a button,
// no sideways scroll, no Vietnamese left on the screen of another language, Arabic flips the text but
// never the board. Level 1 is played with the keyboard: one round_start, one scored round_end, and the
// end cover (with Chip's line) in the player's language.
// TAXI_SHOTS=<dir> saves the shots named in SHOTS (PNG, deviceScaleFactor 2).
import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { BASE, ENGINES, launch } from './helpers.mjs';

const LANGS = ['vi', 'en', 'zh', 'es', 'hi', 'ar', 'fr', 'pt', 'ru', 'ja', 'ko', 'it'];
const PHONE = { width: 390, height: 844 };
const LAPTOP = { width: 1440, height: 900 };
const VIETNAMESE = /[ăđơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i;
const SHOT_DIR = process.env.TAXI_SHOTS || '';
const SHOTS = new Set(['390-en', '390-ja', '390-ar', '390-hi', '1440-en', '1440-zh']);

async function open(browser, lang, viewport, scale = 1) {
    const context = await browser.newContext({ viewport, deviceScaleFactor: scale, hasTouch: viewport.width < 900, locale: 'en-US', serviceWorkers: 'block' });
    await context.addCookies([{ name: 'language', value: lang, url: BASE }]);
    // Counts the rounds the game reports (g9k.js is replaced by the spy as soon as it is set).
    await context.addInitScript(() => {
        window.__rounds = [];
        let real;
        Object.defineProperty(window, 'G9K', {
            configurable: true,
            get: () => real,
            set: (v) => {
                const start = v.roundStart.bind(v), end = v.roundEnd.bind(v);
                v.roundStart = () => (window.__rounds.push('start'), start());
                v.roundEnd = (s) => (window.__rounds.push(s === undefined ? 'end' : 'end:' + s), end(s));
                real = v;
            },
        });
    });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.route(/^https?:\/\/(?!localhost|127\.0\.0\.1)/, (r) => r.abort());
    await page.goto(`${BASE}/g/chip-taxi-puzzle.html?view=2d`, { waitUntil: 'load', timeout: 45_000 });
    await page.waitForFunction(() => !!window.__taxi);
    return { context, page, errors };
}

/** Solves the level with the keyboard, as a player on a laptop would: Space picks, arrows push. */
async function solveWithKeys(page) {
    const plan = await page.evaluate(() => {
        const C = window.TaxiCore, s = window.__taxi.state(), lv = C.parse(C.LEVELS[s.level].b);
        return { path: C.solve(lv.cars, s.pos, lv.walls), cars: lv.cars, pos: s.pos, n: lv.cars.length };
    });
    await page.locator('#board').focus();
    let sel = 0;
    const pos = plan.pos.slice();
    for (const [i, to] of plan.path) {
        while (sel !== i) { await page.keyboard.press('Space'); sel = (sel + 1) % plan.n; }
        const car = plan.cars[i], step = to > pos[i] ? 1 : -1;
        const key = car.h ? (step > 0 ? 'ArrowRight' : 'ArrowLeft') : (step > 0 ? 'ArrowDown' : 'ArrowUp');
        for (let p = pos[i]; p !== to; p += step) await page.keyboard.press(key);
        pos[i] = to;
    }
}

/** Buttons whose words are wider than the button, and the page's sideways overflow. */
function spills(page) {
    return page.evaluate(() => {
        const out = [];
        for (const b of document.querySelectorAll('.bar button:not([hidden]), .cover button, .sheet .x')) {
            const inner = b.querySelector('span') || b;
            if (inner.scrollWidth > b.clientWidth + 1) out.push(`${b.id || b.className}: "${inner.textContent}" ${inner.scrollWidth}>${b.clientWidth}`);
        }
        if (document.documentElement.scrollWidth > innerWidth + 1) out.push(`page scrolls sideways: ${document.documentElement.scrollWidth}>${innerWidth}`);
        return out;
    });
}

for (const engine of ENGINES) {
    describe(`Chip Taxi in 12 languages (${engine})`, () => {
        let browser;
        before(async () => { browser = await launch(engine); });
        after(async () => { await browser?.close(); });

        for (const [name, viewport] of [['390', PHONE], ['1440', LAPTOP]]) {
            test(`${name}: every language fits, speaks its own words, keeps the board as it is`, async () => {
                for (const lang of LANGS) {
                    const shot = SHOT_DIR && SHOTS.has(`${name}-${lang}`);
                    const { context, page, errors } = await open(browser, lang, viewport, shot ? 2 : 1);
                    const info = await page.evaluate(() => ({
                        lang: document.documentElement.lang, dir: document.documentElement.dir,
                        board: getComputedStyle(document.getElementById('board')).direction,
                        text: document.body.innerText, title: document.title,
                        undo: document.getElementById('tUndo').textContent,
                    }));
                    assert.equal(info.lang, lang);
                    assert.equal(info.dir, lang === 'ar' ? 'rtl' : 'ltr', lang);
                    assert.equal(info.board, 'ltr', `${lang}: the board never flips`);
                    if (lang !== 'vi') {
                        assert.doesNotMatch(info.text + info.title, VIETNAMESE, `${lang}: Vietnamese on screen`);
                        assert.notEqual(info.undo, 'Đi lùi', lang);
                    }
                    assert.deepEqual(await spills(page), [], `${lang} at ${name}`);
                    if (shot) {
                        mkdirSync(SHOT_DIR, { recursive: true });
                        await page.waitForTimeout(400);
                        await page.screenshot({ path: path.join(SHOT_DIR, `60-chip-taxi-i18n-${name}-${lang}.png`) });
                    }
                    assert.deepEqual(errors, [], lang);
                    await context.close();
                }
            });
        }

        for (const lang of ['en', 'ar', 'ja']) {
            test(`${lang}: level 1 played with keys reports one round and ends in ${lang}`, async () => {
                const { context, page, errors } = await open(browser, lang, PHONE);
                await solveWithKeys(page);
                await page.locator('.cover .go').waitFor({ timeout: 10_000 });
                await page.locator('.g9kc-say').waitFor({ timeout: 10_000 });
                const r = await page.evaluate(() => ({
                    rounds: window.__rounds, state: window.__taxi.state(),
                    cover: document.querySelector('.cover').innerText, say: document.querySelector('.g9kc-say').textContent,
                }));
                assert.equal(r.state.won, true);
                assert.deepEqual(r.rounds, ['start', 'end:100'], 'one start, one scored end (level 1, best line: 100)');
                assert.doesNotMatch(r.cover, VIETNAMESE);
                const want = await page.evaluate(() => window.TaxiText.make(document.documentElement.lang).t('coverPerfect'));
                assert.ok(r.cover.includes(want), `${lang}: ${r.cover}`);
                // Chip's line comes from the game's table, in this language.
                const lines = await page.evaluate(() => {
                    const T = window.TaxiText.make(document.documentElement.lang);
                    return ['chipFirst', 'chipRecord0', 'chipRecord1', 'chipWon0', 'chipWon1'].map((k) => T.t(k, { best: '' }).split('{')[0].slice(0, 6));
                });
                assert.ok(lines.some((l) => r.say.startsWith(l)), `${lang}: Chip said "${r.say}"`);
                assert.match(r.say, lang === 'en' ? /[a-z]/i : lang === 'ar' ? /[\u0600-\u06FF]/ : /[\u3040-\u30FF\u4E00-\u9FFF]/);
                await context.close();
                assert.deepEqual(errors, []);
            });
        }
    });
}
