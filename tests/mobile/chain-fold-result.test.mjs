// Gấp chuỗi (public/g/chain-fold.js): once a level is won, nothing the finger still does may change the fold.
// The winning drag used to leave the press behind, so letting go swung the chain and the result showed the wrong energy and moves.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BASE, ENGINES, launch, settle } from './helpers.mjs';

/** "Zích zắc": one drag of bead 4, one cell right and down, takes this fold from −1 to its goal, −3. */
const LEVEL = 1, FOLD = 'RRDRRUL', BEAD = 4, WON = 'Năng lượng −3 / −3 · 2 nước';

async function open(browser) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'vi-VN' });
    const page = await ctx.newPage(), errors = [], rounds = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.exposeFunction('__round', (x) => rounds.push(x));
    await page.addInitScript(() => addEventListener('load', () => {
        const a = G9K.roundStart, b = G9K.roundEnd;
        G9K.roundStart = function () { __round('start'); return a.apply(this, arguments); };
        G9K.roundEnd = function (v) { __round('end:' + v); return b.apply(this, arguments); };
    }));
    await page.goto(BASE + '/g/chain-fold.html?test', { waitUntil: 'load' });
    await page.evaluate(([k, fold]) => { GapChuoi.loadLevel(k); GapChuoi.setFold(fold); }, [LEVEL, FOLD]);
    await atRest(page);
    return { page, errors, rounds };
}
const state = (page) => page.evaluate(() => ({ E: GapChuoi.E, pos: JSON.stringify(GapChuoi.pos) }));

/**
 * Waits until the board has slid in and every bead is drawn on its cell, with the camera still. The game moves
 * beads and camera a step each animation frame, so a fixed wait is not enough: a busy WebKit can draw a single
 * frame in 1.8 s, and the finger then lands where bead 4 was still flying in from the straight chain, so the
 * drag folds nothing and the energy stays −1 (CI, PR 393, 24/12/2026). Each reading spans two frames.
 */
async function atRest(page) {
    const r = await settle(page, async () => {
        const frame = () => new Promise((done) => requestAnimationFrame(() => done()));
        const read = () => GapChuoi.pos.map((_, i) => GapChuoi.screenOf(i));
        const a = read();
        await frame();
        await frame();
        const b = read(), p = GapChuoi.pos, cell = GapChuoi.cell;
        return {
            still: Math.max(...a.map((q, i) => Math.hypot(q[0] - b[i][0], q[1] - b[i][1]))),
            offGrid: Math.max(...b.map((q, i) => Math.hypot(q[0] - b[0][0] - (p[i][0] - p[0][0]) * cell, q[1] - b[0][1] - (p[i][1] - p[0][1]) * cell))),
            sliding: document.getElementById('board').getAnimations().some((x) => x.playState !== 'finished'),
        };
    }, (x) => x.still < 0.1 && x.offGrid < 0.5 && !x.sliding, { timeout: 10_000 });
    assert.ok(r.still < 0.1 && r.offGrid < 0.5 && !r.sliding, 'the board comes to rest: ' + JSON.stringify(r));
}

/** Drags the bead to the winning cell and stops there, still pressed. */
async function dragToWin(page) {
    const at = await page.evaluate((i) => ({ p: GapChuoi.screenOf(i), cell: GapChuoi.cell }), BEAD);
    const to = [at.p[0] + at.cell, at.p[1] + at.cell];
    await page.mouse.move(at.p[0], at.p[1]);
    await page.mouse.down();
    await page.mouse.move(to[0], to[1]);
    // The fold lands in the move handler or, with the finger held, on the next frames.
    const won = await settle(page, () => ({ E: GapChuoi.E, pos: JSON.stringify(GapChuoi.pos) }), (x) => x.E === -3);
    assert.equal(won.E, -3, 'the drag wins the level');
    return { won, to, cell: at.cell };
}

const AFTER = {
    'lets go': async (page) => { await page.mouse.up(); },
    'keeps dragging, then lets go': async (page, { to, cell }) => {
        await page.mouse.move(to[0] - 3 * cell, to[1], { steps: 6 });
        await page.waitForTimeout(100);
        await page.mouse.up();
    },
    'lets go, then taps and drags another bead and presses undo': async (page) => {
        await page.mouse.up();
        await page.waitForTimeout(400);
        const [x, y] = await page.evaluate(() => GapChuoi.screenOf(0));
        await page.mouse.click(x, y);
        await page.mouse.down();
        await page.mouse.move(x - 120, y - 90, { steps: 4 });
        await page.mouse.up();
        await page.keyboard.press('z');
        await page.keyboard.press('r');
    },
};

for (const engine of ENGINES) {
    for (const [what, act] of Object.entries(AFTER)) test(`${engine}: Gấp chuỗi, a player who wins by dragging and ${what} sees the winning numbers`, async () => {
        const browser = await launch(engine);
        try {
            const { page, errors, rounds } = await open(browser), win = await dragToWin(page);
            await act(page, win);
            await page.waitForSelector('.cover .stat');
            assert.equal(await page.textContent('.cover .stat'), WON);
            assert.deepEqual(await state(page), win.won, 'the fold is the winning one');
            assert.equal(await page.locator('.cover .stars .on').count(), 3);
            assert.equal(rounds.length, 2, rounds.join());
            assert.equal(rounds[0], 'start');
            assert.match(rounds[1], /^end:\d+$/);
            // The next round is a normal one: a tap folds the chain again.
            await page.click('.cover .link');
            await atRest(page);
            const before = await state(page), [x, y] = await page.evaluate(() => GapChuoi.screenOf(3));
            await page.mouse.click(x, y);
            assert.notEqual((await state(page)).pos, before.pos);
            await page.waitForTimeout(50);
            assert.deepEqual(rounds.slice(2), ['start']);
            assert.deepEqual(errors, []);
        } finally { await browser.close(); }
    });

    test(`${engine}: Gấp chuỗi, leaving a won level before its result shows does not put that result on the next level`, async () => {
        const browser = await launch(engine);
        try {
            const { page, rounds } = await open(browser);
            await dragToWin(page);
            await page.mouse.up();
            await page.evaluate((k) => GapChuoi.loadLevel(k), LEVEL + 1);
            await page.waitForTimeout(2000);
            assert.equal(await page.locator('.cover').count(), 0);
            assert.equal(rounds.length, 2, rounds.join());
        } finally { await browser.close(); }
    });
}
