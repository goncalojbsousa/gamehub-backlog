/**
 * Two players on one device (doc 98), played for real on a phone and a laptop: the first screen
 * starts against the computer, both sides move in turn, the page hears no round end, and playing
 * the computer still sends one with a score.
 * Serves public/ itself: no build and no network needed.
 */
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { chromium, webkit } from 'playwright';

const ENGINES = (process.env.MOBILE_ENGINES || 'chromium').split(',').map((e) => e.trim()).filter(Boolean);
const ROOT = path.join(import.meta.dirname, '..', '..', 'public');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' };
const SIZES = [
    { name: 'phone', viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true },
    { name: 'laptop', viewport: { width: 1440, height: 900 } },
];
let server, base;
const browsers = {};

before(async () => {
    server = createServer(async (q, r) => {
        const p = new URL(q.url, 'http://x').pathname;
        // A page around the game, as on Game9K: it only listens.
        if (p === '/frame') return r.setHeader('content-type', 'text/html').end('<html lang="vi"><meta name="viewport" content="width=device-width"><body style="margin:0"><script>got=[];addEventListener("message",e=>got.push(e.data))</script><iframe style="border:0;width:100vw;height:100vh;display:block"></iframe>');
        try {
            const body = await readFile(path.join(ROOT, path.normalize(p)));
            r.setHeader('content-type', TYPES[path.extname(p)] || 'application/octet-stream').end(body);
        } catch { r.writeHead(404).end(); }
    });
    await new Promise((done) => server.listen(0, '127.0.0.1', done));
    base = `http://127.0.0.1:${server.address().port}`;
    for (const e of ENGINES) browsers[e] = await { chromium, webkit }[e].launch();
});
after(async () => { await Promise.all(Object.values(browsers).map((b) => b.close())); server.close(); });

async function open(engine, size, game) {
    const { name: _, ...opts } = size;
    const context = await browsers[engine].newContext(opts), page = await context.newPage();
    page.setDefaultTimeout(8000);
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(base + '/frame');
    await page.evaluate((src) => { document.querySelector('iframe').src = src; }, `/g/${game}`);
    const g = page.frameLocator('iframe');
    await g.locator('.duo-mode').waitFor();
    const frame = page.frames().find((f) => f.url().includes('/g/'));
    return { page, g, frame, errors, close: () => context.close(), rounds: () => page.evaluate(() => got.filter((m) => /round/.test(m.type))) };
}
async function startTwo(t, face) {
    assert.equal(await t.g.locator('.duo-mode button').first().getAttribute('aria-pressed'), 'true', 'the computer is the default');
    await t.g.locator('.duo-mode button').nth(1).click();
    await t.g.locator('.duo-seat button').nth(face ? 1 : 0).click();
    const small = await t.frame.evaluate(() => [...document.querySelectorAll('.cover button')].filter((b) => b.offsetParent && b.getBoundingClientRect().height < 44).map((b) => b.textContent));
    assert.deepEqual(small, []);
    await t.g.locator('.cover .go').click();
}
const active = (t) => t.g.locator('.duo-card.on b').textContent();
async function fits(t) {
    const r = await t.frame.evaluate(() => {
        const box = (n) => n.getBoundingClientRect(), stage = box(document.querySelector('.stage'));
        return { wide: document.documentElement.scrollWidth > innerWidth, cut: [...document.querySelectorAll('.duo-card,.foot button')].filter((n) => n.offsetParent).filter((n) => { const b = box(n); return b.left < 0 || b.right > innerWidth + 1 || b.top < 0 || b.bottom > innerHeight + 1; }).length, over: [...document.querySelectorAll('.duo-card')].filter((n) => { const b = box(n); return b.bottom > stage.top + 1 && b.top < stage.bottom - 1; }).length };
    });
    assert.deepEqual(r, { wide: false, cut: 0, over: 0 });
}
/** No round_end: a two-player game gives no XP and no record (shell.js, silent). */
const TWO = [{ type: 'g9k:round_start' }];

for (const engine of ENGINES) for (const size of SIZES) for (const face of [true, false]) {
    const seat = face ? 'face to face' : 'side by side';
    test(`${engine}: gomoku for two, ${seat}, on the ${size.name}`, async () => {
        const t = await open(engine, size, 'gomoku.html');
        await startTwo(t, face); await fits(t);
        assert.equal(await active(t), 'Người 1');
        // The keyboard cursor starts in the middle: X fills the middle row, O the row below.
        const f = t.frame, key = (k) => t.page.keyboard.press(k);
        await f.evaluate(() => document.getElementById('board').focus());
        for (let i = 0; i < 4; i++) {
            await key('Enter'); assert.equal(await active(t), 'Người 2');
            await key('ArrowDown'); await key('Enter'); assert.equal(await active(t), 'Người 1');
            await key('ArrowUp'); await key('ArrowRight');
        }
        await key('Enter');
        await t.g.locator('.cover h1').waitFor();
        assert.equal(await t.g.locator('.cover h1').textContent(), 'Người 1 thắng!');
        assert.match(await t.g.locator('.cover p').first().textContent(), /Người 1 1 – 0 Người 2.*không tính điểm kỷ lục.*Người 2 đi trước/);
        assert.equal(await t.g.locator('.cover .score').count(), 0);
        assert.deepEqual(await t.rounds(), TWO);
        await t.g.locator('.cover .go').click();
        assert.equal(await active(t), 'Người 2', 'the other player opens the next game');
        assert.deepEqual(t.errors, []);
        await t.close();
    });
    test(`${engine}: ô ăn quan for two, ${seat}, on the ${size.name}`, async () => {
        const t = await open(engine, size, 'mandarin-square-capturing.html');
        await startTwo(t, face); await fits(t);
        const start = Date.now();
        // Both sides pick their own squares until the game is over.
        for (let k = 0; k < 400 && !(await t.g.locator('.cover').isVisible()) && Date.now() - start < 40_000; k++) {
            if (await t.g.locator('#fast').isVisible()) { await t.frame.evaluate(() => document.getElementById('fast').click()); continue; }
            await t.page.keyboard.press(String((k % 5) + 1));
            if (await t.g.locator('#arrows').isVisible()) await t.frame.evaluate((n) => document.getElementById(n).click(), k % 3 ? 'goA' : 'goB');
        }
        await t.g.locator('.cover').waitFor();
        assert.match(await t.g.locator('.cover h1').textContent(), /^Người [12] thắng!$|^Hoà!/);
        assert.deepEqual(await t.rounds(), TWO);
        assert.deepEqual(t.errors, []);
        await t.close();
    });
    test(`${engine}: chess for two, ${seat}, on the ${size.name}`, async () => {
        const t = await open(engine, size, 'chess-3d.html?view=2d');
        await startTwo(t, face); await fits(t);
        const tap = async (n) => {
            // The board is sized again a frame or two after the first screen closes: wait until the
            // canvas has the size of its place and the square stands still.
            const [x, y] = await t.frame.evaluate((q) => new Promise((done) => {
                let last = '', same = 0;
                (function look() {
                    const v = window.__chess3d.view(), p = v.screenOf(window.Chess.squareOf(q), 0), at = p.map(Math.round).join();
                    const fitted = Math.abs(v.canvas.width / Math.min(2, devicePixelRatio) - v.canvas.parentElement.clientWidth) < 1 && Math.abs(v.canvas.height / Math.min(2, devicePixelRatio) - v.canvas.parentElement.clientHeight) < 1;
                    same = fitted && at === last ? same + 1 : 0; last = at;
                    if (same >= 3) done(p); else requestAnimationFrame(look);
                })();
            }), n);
            await t.page.mouse.click(x, y);
        };
        // Fool's mate: Black, the second player, wins.
        const line = [['f2', 'f3'], ['e7', 'e5'], ['g2', 'g4'], ['d8', 'h4']];
        for (const [i, [a, b]] of line.entries()) {
            // The board takes no tap until the piece has landed and the board has turned.
            await t.frame.waitForFunction(() => !window.__chess3d.busy());
            assert.equal(await active(t), i % 2 ? 'Người 2' : 'Người 1');
            const low = await t.frame.evaluate(() => { const v = window.__chess3d.view(), C = window.Chess; return v.screenOf(C.squareOf('a1'))[1] > v.screenOf(C.squareOf('a8'))[1] ? 'white' : 'black'; });
            assert.equal(low, face || i % 2 === 0 ? 'white' : 'black', 'side by side, the player to move is near; face to face, the board stays');
            await tap(a); await tap(b);
        }
        await t.g.locator('.cover h1').waitFor();
        assert.equal(await t.g.locator('.cover h1').textContent(), 'Chiếu hết! Người 2 thắng!');
        assert.deepEqual(await t.rounds(), TWO);
        assert.deepEqual(t.errors, []);
        await t.close();
    });
}

for (const engine of ENGINES) test(`${engine}: stopping takes two taps, and the computer still gives a score`, async () => {
    const t = await open(engine, SIZES[0], 'gomoku.html');
    await startTwo(t, true);
    await t.g.locator('#stop').click();
    assert.equal(await t.g.locator('.cover').isVisible(), false, 'one tap is not enough');
    await t.g.locator('#stop').click();
    // The end cover comes one timer later; until then .cover still holds the hidden first screen.
    await t.g.locator('.cover').waitFor();
    assert.equal(await t.g.locator('.cover h1').textContent(), 'Đã dừng ván');
    await t.g.locator('.duo-mode button').first().click();
    await t.g.locator('.cover .go').click();
    assert.equal(await t.g.locator('.duo-card:visible').count(), 0, 'no trace of the second player');
    await t.g.locator('#stop').click();
    await t.g.locator('.cover .score').waitFor();
    assert.deepEqual(await t.rounds(), [{ type: 'g9k:round_start' }, { type: 'g9k:round_end', score: 0 }]);
    assert.deepEqual(t.errors, []);
    await t.close();
});
