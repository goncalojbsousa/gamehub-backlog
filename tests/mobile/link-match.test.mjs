/**
 * Play by message link (doc 153) on two phones: one invites, moves and sends; the other opens the
 * link on the page around the game, answers and sends back. No XP, no score, no network.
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
let server, base;
const browsers = {};

before(async () => {
    server = createServer(async (q, r) => {
        const p = new URL(q.url, 'http://x').pathname;
        if (p === '/play') return r.setHeader('content-type', 'text/html').end('<html lang="vi"><meta name="viewport" content="width=device-width"><body style="margin:0"><script>got=[];addEventListener("message",e=>got.push(e.data))</script><iframe src="/g/gomoku.html" style="border:0;width:100vw;height:80vh;display:block"></iframe>');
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

async function phone(engine, url, width = 360) {
    const context = await browsers[engine].newContext({ viewport: { width, height: 740 }, hasTouch: true, isMobile: true });
    // No share sheet or clipboard in a test browser: keep what the game shares.
    await context.addInitScript(() => { navigator.share = (d) => { window.top.shared = d.url; return Promise.resolve(); }; });
    const page = await context.newPage();
    page.setDefaultTimeout(8000);
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(url);
    const g = page.frameLocator('iframe');
    await g.locator('#board').waitFor();
    /** Tap square (column, row) of the 11×11 board. */
    const tap = async (c, r) => {
        const box = await g.locator('#board').boundingBox();
        await page.mouse.click(box.x + (c + 0.5) * box.width / 11, box.y + (r + 0.5) * box.height / 11);
    };
    const shared = () => page.evaluate(() => window.shared);
    return { page, g, tap, shared, errors, close: () => context.close() };
}
/** Buttons at least 44px high, nothing wider than the screen. */
async function fits(t) {
    const frame = t.page.frames().find((f) => f.url().includes('/g/'));
    const bad = await frame.evaluate(() => [...document.querySelectorAll('button')].filter((b) => b.offsetParent && !b.classList.contains('fx-sound'))
        .map((b) => [b.textContent, b.getBoundingClientRect(), !!b.closest('.cover')]).filter(([, r, scrolls]) => r.height < 44 || r.right > innerWidth + 1 || r.left < -1 || (!scrolls && r.bottom > innerHeight + 1)).map(([n]) => n));
    assert.deepEqual(bad, []);
}

for (const engine of ENGINES) {
    test(`${engine}: two phones finish a game by sending links`, async () => {
        const players = [await phone(engine, `${base}/play`)];
        await players[0].g.locator('.by-link-box button').first().click();
        assert.equal(await players[0].g.locator('#send').isDisabled(), true);
        // X five in a row on row 5; O answers on row 7. Each link opens on a fresh phone.
        for (let turn = 0; turn < 9; turn++) {
            const k = turn % 2, me = players[k];
            await me.tap(Math.floor(turn / 2), k ? 7 : 5);
            await fits(me);
            await me.g.locator('#send').click();
            const link = await me.shared();
            assert.match(link, /\/play#match=1\.[a-z0-9]{6}\./);
            if (turn === 8) break;
            await players[1 - k]?.close();
            players[1 - k] = await phone(engine, link);
            await players[1 - k].g.locator('#send').waitFor();
        }
        const [a, b] = players;
        await b.close();
        assert.match(await a.g.locator('#msg').textContent(), /Bạn thắng/);
        const end = await phone(engine, await a.shared());
        assert.match(await end.g.locator('#msg').textContent(), /Bạn ấy thắng/);
        assert.deepEqual(await a.page.evaluate(() => got.filter((m) => /round/.test(m.type || ''))), [], 'no score, no XP');
        assert.deepEqual([...a.errors, ...end.errors], []);
        await end.close();
        await a.close();
    });

    test(`${engine}: the device remembers the game and lists whose turn it is`, async () => {
        const a = await phone(engine, `${base}/play`, 390);
        await a.g.locator('.by-link-box button').first().click();
        await a.tap(5, 5);
        await a.g.locator('#send').click();
        const link = await a.shared();
        await a.page.reload();
        await a.g.locator('.by-link-box button').nth(1).waitFor();
        assert.match(await a.g.locator('.by-link-box button').nth(1).textContent(), /Đợi bạn ấy/);
        await a.page.goto(link); // the sender opening their own link stays X and waits
        await a.g.locator('#send').waitFor();
        assert.match(await a.g.locator('#send').textContent(), /Gửi lại link/);
        await fits(a);
        await a.g.locator('#stop').click();
        await a.g.locator('.go').waitFor();
        await fits(a);
        assert.deepEqual(a.errors, []);
        await a.close();
    });
}
