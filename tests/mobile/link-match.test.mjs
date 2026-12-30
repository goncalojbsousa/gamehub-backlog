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
        if (p === '/play') return r.setHeader('content-type', 'text/html').end('<html lang="vi"><meta name="viewport" content="width=device-width"><body style="margin:0"><script>got=[];addEventListener("message",e=>got.push(e.data))</script><iframe sandbox="allow-scripts allow-forms allow-popups allow-pointer-lock allow-orientation-lock allow-same-origin allow-downloads" allow="web-share" src="/g/gomoku.html" style="border:0;width:100vw;height:80vh;display:block"></iframe>');
        try {
            const body = await readFile(path.join(ROOT, path.normalize(p)));
            r.setHeader('content-type', TYPES[path.extname(p)] || 'application/octet-stream').end(body);
        } catch { r.writeHead(404).end(); }
    });
    await new Promise((done) => server.listen(0, '127.0.0.1', done));
    base = `http://127.0.0.1:${server.address().port}`;
    for (const e of ENGINES) browsers[e] = await { chromium, webkit }[e].launch(process.env.MOBILE_CHANNEL ? { channel: process.env.MOBILE_CHANNEL } : {}); // MOBILE_CHANNEL=chrome: use the Chrome already on this machine
});
after(async () => { await Promise.all(Object.values(browsers).map((b) => b.close())); server.close(); });

async function phone(engine, url, width = 360, bare = false) {
    const context = await browsers[engine].newContext({ viewport: { width, height: 740 }, hasTouch: true, isMobile: true });
    // No share sheet or clipboard in a test browser: keep what the game shares.
    // `bare`: a browser with neither (desktop Firefox, some in-app browsers); the link must still reach the player.
    if (bare) await context.addInitScript(() => { try { delete Navigator.prototype.share; } catch { /* not there */ } Object.defineProperty(Navigator.prototype, 'clipboard', { get: () => undefined }); });
    else await context.addInitScript(() => { navigator.share = (d) => { window.top.shared = d.url; return Promise.resolve(); }; });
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
        assert.equal(await a.g.locator('#again').isVisible(), true, 'a finished game offers a new one');
        assert.deepEqual(await a.page.evaluate(() => got.filter((m) => m.type === 'g9k:match').map((m) => m.step)), ['open', 'finish'], 'this fresh phone opened a game it did not know, then finished it: each counted once');
        const end = await phone(engine, await a.shared());
        assert.match(await end.g.locator('#msg').textContent(), /Bạn ấy thắng/);
        assert.deepEqual(await a.page.evaluate(() => got.filter((m) => /round/.test(m.type || ''))), [], 'no score, no XP');
        assert.deepEqual([...a.errors, ...end.errors], []);
        await end.close();
        await a.close();
    });

    test(`${engine}: with no share sheet and no clipboard the link shows on the page, never in a prompt`, async () => {
        // The play page's frame is sandboxed without allow-modals (src/lib/player/sandbox.ts): prompt() is ignored there.
        const a = await phone(engine, `${base}/play`, 390, true);
        const dialogs = [];
        a.page.on('dialog', (d) => { dialogs.push(d.type()); void d.dismiss(); });
        await a.g.locator('.by-link-box button').first().click();
        await a.tap(5, 5);
        await a.g.locator('#send').click();
        await a.g.locator('#linkBox').waitFor();
        assert.match(await a.g.locator('#linkBox').inputValue(), /\/play#match=1\.[a-z0-9]{6}\.1o$/);
        assert.deepEqual(dialogs, []);
        await fits(a);
        await a.page.waitForFunction(() => got.some((m) => m.type === 'g9k:match'));
        assert.deepEqual(await a.page.evaluate(() => got.filter((m) => m.type === 'g9k:match').map((m) => m.step)), ['invite'], 'one count, the step only');
        assert.deepEqual(a.errors, []);
        await a.close();
    });

    test(`${engine}: a game waiting for me comes first on the start screen, with Start still in view; a finished game offers a new one`, async () => {
        const a = await phone(engine, `${base}/play`, 390);
        await a.g.locator('.by-link-box button').first().click();
        await a.tap(5, 5);
        await a.g.locator('#send').click();
        const b = await phone(engine, await a.shared(), 390);
        await b.g.locator('#send').waitFor();
        assert.deepEqual(await b.page.evaluate(() => got.filter((m) => m.type === 'g9k:match').map((m) => m.step)), ['open']);
        await b.g.locator('#stop').click(); // leave without moving: it is still my turn
        const mine = b.g.locator('.by-link-box.turn button');
        await mine.waitFor();
        assert.match(await mine.textContent(), /Tới lượt bạn/);
        const frame = b.page.frames().find((f) => f.url().includes('/g/'));
        const seen = await frame.evaluate(() => {
            const foot = document.getElementById('foot').getBoundingClientRect().top;
            return ['.by-link-box.turn button', '.cover .go'].map((q) => { const r = document.querySelector(q).getBoundingClientRect(); return r.top >= 0 && r.bottom <= foot + 1; });
        });
        assert.deepEqual(seen, [true, true], 'the waiting game and Start are both in view without scrolling');
        assert.equal(await b.g.locator('#again').isVisible(), false);
        // a broken link says so
        const c = await phone(engine, `${base}/play#match=1.zzzzzz.1o1o`, 390);
        assert.match(await c.g.locator('.by-link-box p').textContent(), /không đọc được/);
        assert.deepEqual([...a.errors, ...b.errors, ...c.errors], []);
        await Promise.all([a.close(), b.close(), c.close()]);
    });

    test(`${engine}: the QR code button draws the same link on the device, fits the phone and closes`, async () => {
        const a = await phone(engine, `${base}/play`, 360);
        const asked = [];
        a.page.on('request', (q) => asked.push(q.url()));
        assert.equal(await a.g.locator('#qrBtn').isVisible(), false, 'nothing to scan before the first move is sent');
        await a.g.locator('.by-link-box button').first().click();
        await a.tap(5, 5);
        await a.g.locator('#send').click();
        const link = await a.shared();
        await a.g.locator('#qrBtn').click();
        await a.g.locator('#qrPic svg').waitFor();
        const frame = a.page.frames().find((f) => f.url().includes('/g/'));
        const seen = await frame.evaluate(async (want) => {
            const pic = document.getElementById('qrPic'), r = pic.getBoundingClientRect(), x = document.getElementById('qrX').getBoundingClientRect();
            const q = window.qrcode(0, 'M'); q.addData(want); q.make();
            const out = { fits: r.left >= 0 && r.right <= innerWidth && r.top >= 0 && x.bottom <= innerHeight, side: Math.round(r.width), close: Math.round(x.height), same: pic.querySelector('path').getAttribute('d') === new DOMParser().parseFromString(q.createSvgTag({ cellSize: 4, margin: 0, scalable: true }), 'image/svg+xml').querySelector('path').getAttribute('d'), read: null };
            if ('BarcodeDetector' in window) try { // a real reader, where the browser has one
                const img = new Image(); img.src = 'data:image/svg+xml,' + encodeURIComponent(pic.innerHTML.replace('<svg ', '<svg width="600" height="600" '));
                await img.decode();
                const c = document.createElement('canvas'); c.width = c.height = 680;
                const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 680, 680); g.drawImage(img, 40, 40, 600, 600);
                const found = await Promise.race([new BarcodeDetector({ formats: ['qr_code'] }).detect(c), new Promise((done) => setTimeout(done, 4000))]);
                if (found) out.read = found[0]?.rawValue ?? '';
            } catch { /* no reader here */ }
            return out;
        }, link);
        assert.equal(seen.same, true, 'the code holds exactly the link that Send shares');
        if (seen.read !== null) assert.equal(seen.read, link, 'a QR reader gets the link back');
        assert.equal(seen.fits, true);
        assert.ok(seen.side >= 220 && seen.close >= 44, JSON.stringify(seen));
        assert.deepEqual(asked.filter((u) => !u.startsWith(base)), [], 'the link goes to no outside service');
        await a.g.locator('#qrX').click();
        assert.equal(await a.g.locator('#qr').isVisible(), false);
        await fits(a);
        assert.deepEqual(a.errors, []);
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
