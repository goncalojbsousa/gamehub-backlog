// Docs/nghiep-vu/134 on a 390×844 phone. A: the extra numbers of a round stand under the score, three at most, words from the
// page; they are not in what the device keeps; a game that sends none shows the card as before. B: Chip on the card wears
// what the player chose in the Garage, and nothing of it reaches the game.
import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { BASE, ENGINES, launch, shotOnFailure } from './helpers.mjs';
import { uncaught } from './lib/nav-cut.mjs';

/** A phone on one play page, signed out, no other site reachable. */
async function open(browser, path, before) {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, deviceScaleFactor: 1, locale: 'vi-VN' });
    const page = await context.newPage(), errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.route(/^https?:\/\/(?!localhost|127\.0\.0\.1)/, (r) => r.abort());
    await page.route('**/api/auth/session', (r) => r.fulfill({ contentType: 'application/json', body: 'null' }));
    await page.route('**/api/daily', (r) => r.fulfill({ status: 503, body: '' }));
    if (before) await before(page);
    await page.goto(BASE + path, { waitUntil: 'load', timeout: 60_000 });
    await page.locator('iframe[src*="/g/"]').waitFor({ timeout: 30_000 });
    await page.waitForFunction(() => document.querySelector('iframe[src*="/g/"]').contentWindow?.G9K, undefined, { timeout: 15_000 });
    return { context, page, errors, frame: () => page.frames().find((f) => f.url().includes('/g/')) };
}
const store = (page, name) => page.evaluate((n) => new Promise((done, no) => { const o = indexedDB.open('game9k'); o.onerror = no; o.onsuccess = () => { const g = o.result.transaction(n).objectStore(n).getAll(); g.onsuccess = () => { o.result.close(); done(g.result); }; }; }), name);

/** Plays the first maze to the tree with the arrow keys: the letters in order, then the goal. */
async function solveMaze(frame) {
    await frame.evaluate(() => {
        const M = MazeCore, build = M.buildLevel;
        M.LEVELS = 1; // one maze is a round here
        M.buildLevel = function () { return (window.__maze = build.apply(M, arguments)); };
    });
    await frame.locator('.cover .go').click();
    await frame.evaluate(async () => {
        const M = MazeCore, L = window.__maze, slide = M.slide;
        let at = L.start, cells = 0;
        M.slide = function () { const out = slide.apply(M, arguments); if (out.length) { at = out.at(-1); cells += out.length; window.__cells = cells; } return out; };
        const letters = Object.entries(L.items).filter(([, it]) => it.kind === 'letter').sort((a, b) => a[1].index - b[1].index).map(([cell]) => Number(cell));
        for (const target of [...letters, L.goal]) {
            for (let guard = 0; at !== target && guard < 400; guard++) {
                const way = M.pathBetween(L.maze, at, target), d = M.dirBetween(L.maze, way[0], way[1]), from = cells;
                const key = { [M.N]: 'ArrowUp', [M.E]: 'ArrowRight', [M.S]: 'ArrowDown', [M.W]: 'ArrowLeft' }[M.DIRS[d].bit];
                document.dispatchEvent(new KeyboardEvent('keydown', { key, code: key, bubbles: true }));
                await new Promise((go) => setTimeout(go, ((cells - from) / 9) * 1000 + 90));
            }
        }
    });
    await frame.locator('#done .go').click({ timeout: 10_000 });
}

for (const engine of ENGINES) describe(`${engine}: doc 134 on a phone`, () => {
    let browser;
    before(async () => { browser = await launch(engine); });
    after(async () => { await browser?.close(); });

    test('Mê cung Giáng Sinh: a real round shows its time, squares and snowflakes under the score', { timeout: 120_000 }, async () => {
        const { context, page, errors, frame } = await open(browser, '/play/g9k-snow-maze');
        try {
            await solveMaze(frame());
            const row = page.getByTestId('result-stats');
            await row.waitFor({ timeout: 15_000 });
            assert.deepEqual(await row.locator('dt').allTextContents(), ['Thời gian', 'Số ô đã đi', 'Đã nhặt']);
            const [time, cells, flakes] = await row.locator('dd').allTextContents();
            assert.match(time, /^\d+:\d\d$/); assert.match(flakes, /^\d+$/);
            assert.equal(Number(cells.replace(/\D/g, '')), await frame().evaluate(() => window.__cells));
            const kept = JSON.stringify([await store(page, 'outbox'), await store(page, 'gameStats')]);
            assert.match(kept, /ROUND_END/); assert.doesNotMatch(kept, /stats|collected|cells/, 'the numbers are kept nowhere');
            assert.deepEqual(uncaught(errors), []);
        } catch (e) { await shotOnFailure(page, `${engine}-stats-maze`); throw e; } finally { await context.close(); }
    });

    test('the longest words fit; a stranger’s words and a fourth number never show; without numbers the card is as before', async () => {
        const { context, page, frame } = await open(browser, '/play/g9k-2048');
        const end = (data) => frame().evaluate((d) => parent.postMessage({ type: 'g9k:round_end', ...d }, '*'), data);
        try {
            await end({ score: 900 });
            await page.getByTestId('result-card').waitFor({ timeout: 15_000 });
            assert.equal(await page.getByTestId('result-stats').count(), 0);
            await page.getByTestId('result-play-again').click();
            await page.getByTestId('result-card').waitFor({ state: 'detached' });
            await end({ score: 800, stats: [{ key: 'Hạng S', value: 1 }, { key: 'combo', value: 9999999, label: 'Hạng S' }, { key: 'collected', value: '5' }, { key: 'distance', value: 1200 }, { key: 'time', value: 36125 }, { key: 'level', value: 3 }] });
            const row = page.getByTestId('result-stats');
            await row.waitFor({ timeout: 15_000 });
            assert.deepEqual(await row.locator('dd').allTextContents(), ['9.999.999', '1.200 m', '10:02:05']);
            const m = await page.getByTestId('result-card').locator('[role=dialog]').evaluate((card) => {
                const row = card.querySelector('[data-testid=result-stats]'), box = card.getBoundingClientRect();
                return {
                    text: /Hạng S/.test(card.textContent), wide: document.documentElement.scrollWidth > innerWidth + 1 || card.scrollWidth > card.clientWidth + 1,
                    cut: [...row.querySelectorAll('dt, dd')].filter((n) => n.scrollWidth > n.clientWidth + 1).map((n) => n.textContent), tiny: [...row.querySelectorAll('dt, dd')].filter((n) => parseFloat(getComputedStyle(n).fontSize) < 14).length,
                    inside: box.left >= 0 && box.right <= innerWidth + 0.5 && box.top >= 0,
                };
            });
            assert.deepEqual(m, { text: false, wide: false, cut: [], tiny: 0, inside: true });
        } catch (e) { await shotOnFailure(page, `${engine}-stats-2048`); throw e; } finally { await context.close(); }
    });

    test('Chip on the card wears what the player chose; the game hears nothing of it', async () => {
        const said = [];
        const { context, page, errors, frame } = await open(browser, '/play/g9k-2048', async (p) => {
            await p.exposeFunction('__said', (x) => said.push(x));
            await p.addInitScript(() => { if (window !== top) addEventListener('message', (e) => window.__said(JSON.stringify(e.data) ?? '')); });
        });
        const end = async (score) => { await frame().evaluate((s) => parent.postMessage({ type: 'g9k:round_end', score: s }, '*'), score); await page.getByTestId('chip-navigator').waitFor({ timeout: 15_000 }); };
        try {
            await end(500);
            await page.waitForTimeout(300);
            assert.equal(await page.getByTestId('my-chip').count(), 0, 'nothing chosen: Chip as before');
            await page.getByTestId('result-play-again').click();
            const id = (await store(page, 'identity')).find((x) => x.playerId).playerId;
            await page.evaluate((id) => new Promise((done, no) => { const o = indexedDB.open('game9k'); o.onsuccess = () => { const tx = o.result.transaction('meta', 'readwrite'); tx.objectStore('meta').put({ key: `chipLoadout:${id}`, value: { head: 'beanie', back: 'backpack' } }); tx.oncomplete = () => { o.result.close(); done(); }; tx.onerror = no; }; }), id);
            await end(100);
            const mine = page.getByTestId('my-chip').locator('img');
            await mine.first().waitFor();
            assert.deepEqual(await mine.evaluateAll((l) => l.map((i) => i.getAttribute('src').split('/').pop())), ['backpack.svg', 'chip-base.svg', 'backpack-strap.svg', 'beanie.svg']);
            await page.waitForFunction(() => [...document.querySelectorAll('[data-testid=my-chip] img')].every((i) => i.complete && i.naturalWidth > 0));
            assert.doesNotMatch(said.join(), /beanie|backpack|chip_look/);
            assert.deepEqual(uncaught(errors), []);
        } catch (e) { await shotOnFailure(page, `${engine}-my-chip`); throw e; } finally { await context.close(); }
    });
});
