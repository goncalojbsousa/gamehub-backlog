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
const WRAPS = { '/play': 'gomoku.html', '/play-oaq': 'mandarin-square-capturing.html', '/play-chess': 'chess-3d.html?view=2d' };
let server, base;
const browsers = {};

before(async () => {
    server = createServer(async (q, r) => {
        const p = new URL(q.url, 'http://x').pathname;
        // /play wraps gomoku, /play-oaq wraps O An Quan: the same sandbox as the play page (src/lib/player/sandbox.ts).
        if (WRAPS[p]) return r.setHeader('content-type', 'text/html').end('<html lang="vi"><meta name="viewport" content="width=device-width"><body style="margin:0"><script>got=[];addEventListener("message",e=>got.push(e.data))</script><iframe sandbox="allow-scripts allow-forms allow-popups allow-pointer-lock allow-orientation-lock allow-same-origin allow-downloads" allow="web-share" src="/g/' + WRAPS[p] + '" style="border:0;width:100vw;height:80vh;display:block"></iframe>');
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
    await g.locator('#board, #cv, #view canvas').first().waitFor();
    /** Tap square (column, row) of the 11×11 board. */
    const tap = async (c, r) => {
        const box = await g.locator('#board').boundingBox();
        await page.mouse.click(box.x + (c + 0.5) * box.width / 11, box.y + (r + 0.5) * box.height / 11);
    };
    const shared = () => page.evaluate(() => window.shared);
    /** O An Quan: wait until the stones stop moving (skipping the sowing), then tap own squares until one offers its two directions and take one. */
    const still = async () => {
        for (let k = 0; k < 100; k++) {
            if (await g.locator('#fast').isVisible()) await g.locator('#fast').click().catch(() => {});
            else if (!/vừa đi/.test(await g.locator('#msg').textContent())) return;
            await page.waitForTimeout(50);
        }
        throw new Error('the stones never came to rest');
    };
    const sow = async (arrow) => {
        await still();
        const box = await g.locator('#cv').boundingBox();
        // Own row: the right-hand column of a tall board, the bottom row of a wide one (the board picks by the room it has).
        const spots = [0, 1, 2, 3, 4].flatMap((k) => [[0.68, 0.3 + 0.1 * k], [0.3 + 0.1 * k, 0.62]]);
        for (const [x, y] of spots) {
            if (await g.locator('#arrows').isVisible()) break;
            await page.mouse.click(box.x + box.width * x, box.y + box.height * y);
        }
        await g.locator(arrow).click();
        await still();
    };
    /** Chess: tap the squares named, e.g. move('e2', 'e4'), then wait until the piece has landed. */
    const move = async (...squares) => {
        const frame = page.frames().find((f) => f.url().includes('/g/'));
        await frame.waitForFunction(() => !window.__chess3d.busy());
        for (const q of squares) {
            await page.waitForTimeout(150); // buttons coming and going resize the board on the next frame: look where the square is after that, as a person does
            const at = await frame.evaluate((name) => window.__chess3d.view().screenOf(window.Chess.squareOf(name), 0), q);
            const box = await page.locator('iframe').boundingBox();
            await page.mouse.click(box.x + at[0], box.y + at[1]);
        }
        await frame.waitForFunction(() => !window.__chess3d.busy());
    };
    return { page, g, tap, sow, still, move, shared, errors, close: () => context.close() };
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
        await a.page.waitForFunction(() => got.filter((m) => m.type === 'g9k:match').length >= 2);
        assert.deepEqual(await a.page.evaluate(() => got.filter((m) => m.type === 'g9k:match').map((m) => m.step)), ['open', 'finish'], 'this fresh phone opened a game it did not know, then finished it: each counted once');
        const end = await phone(engine, await a.shared());
        assert.match(await end.g.locator('#msg').textContent(), /Bạn ấy thắng/);
        // replay, move by move: the game itself does not change and nothing is sent
        await end.g.locator('#review').click();
        assert.equal(await end.g.locator('#revAt').textContent(), 'Nước 0/9');
        assert.equal(await end.g.locator('#moves').textContent(), '0');
        assert.equal(await end.g.locator('#revPrev').isDisabled(), true);
        assert.equal(await end.g.locator('#send').isVisible(), false, 'no sending from inside the replay');
        await fits(end);
        await end.g.locator('#revNext').click();
        await end.g.locator('#revNext').click();
        assert.equal(await end.g.locator('#revAt').textContent(), 'Nước 2/9');
        await end.tap(9, 9); // tapping the board while replaying places nothing
        assert.equal(await end.g.locator('#moves').textContent(), '2');
        await end.g.locator('#revLast').click();
        assert.equal(await end.g.locator('#revAt').textContent(), 'Nước 9/9');
        assert.equal(await end.g.locator('#revNext').isDisabled(), true);
        await end.g.locator('#revDone').click();
        assert.match(await end.g.locator('#msg').textContent(), /Bạn ấy thắng/);
        assert.equal(await end.g.locator('#reviewBar').isVisible(), false);
        assert.equal(await end.g.locator('#again').isVisible(), true);
        assert.deepEqual(await end.page.evaluate(() => JSON.parse(localStorage.getItem('g9k-match-gomoku'))[0].moves.length), 9);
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

    test(`${engine}: O An Quan plays by link with the same buttons: each phone sees its own row on its own side`, async () => {
        const steps = async (t, n = 0) => { await t.page.waitForFunction((k) => got.filter((m) => m.type === 'g9k:match').length >= k, n); return t.page.evaluate(() => got.filter((m) => m.type === 'g9k:match').map((m) => m.step)); }; // counts arrive a beat after the tap
        const a = await phone(engine, `${base}/play-oaq`, 390);
        await a.g.locator('.by-link-box button').first().click();
        assert.equal(await a.g.locator('#send').isDisabled(), true, 'nothing to send before a move');
        assert.equal(await a.g.locator('#qrBtn').isVisible(), false);
        await a.sow('#goA');
        assert.match(await a.g.locator('#msg').textContent(), /Bấm Gửi nước đi/);
        assert.equal(await a.g.locator('#turn').textContent(), 'Bạn ấy');
        await fits(a);
        await a.g.locator('#send').click();
        const first = await a.shared();
        assert.match(first, /\/play-oaq#match=1\.[a-z0-9]{6}\.[0-9a-n]$/, 'one character for the one move');
        assert.equal(await a.g.locator('#send').textContent(), 'Gửi lại link');
        assert.equal(await a.g.locator('#qrBtn').isVisible(), true);
        assert.equal(await a.g.locator('#review').isVisible(), false, 'one move is nothing to replay');
        assert.deepEqual(await steps(a, 1), ['invite']);

        const b = await phone(engine, first, 390);
        await b.still(); // the friend's move is shown first
        assert.match(await b.g.locator('#msg').textContent(), /Tới lượt bạn/);
        assert.equal(await b.g.locator('#turn').textContent(), 'Bạn');
        assert.equal(await b.g.locator('#ai').textContent(), await a.g.locator('#me').textContent(), "the friend's points sit under Friend");
        assert.deepEqual(await steps(b, 1), ['open']);
        await b.sow('#goB'); // the second player's row is drawn where the first player's was: the same taps find it
        await b.g.locator('#send').click();
        const second = await b.shared();
        assert.match(second, /#match=1\.[a-z0-9]{6}\.[0-9a-n]{2}$/);
        assert.equal(second.slice(0, first.length), first, 'the game only grows');
        await fits(b);

        // the first phone opens the answer on the page it already has, then an old link changes nothing
        await a.page.evaluate((h) => { location.hash = h; }, second.slice(second.indexOf('#')));
        await a.still();
        assert.match(await a.g.locator('#msg').textContent(), /Tới lượt bạn/);
        assert.equal(await a.g.locator('#me').textContent(), await b.g.locator('#ai').textContent());
        assert.equal(await a.g.locator('#ai').textContent(), await b.g.locator('#me').textContent());
        await a.page.evaluate((h) => { location.hash = h; }, first.slice(first.indexOf('#')));
        await a.g.locator('#msg').filter({ hasText: 'cũ hơn' }).waitFor();
        await a.g.locator('#stop').click();
        assert.match(await a.g.locator('.by-link-box.turn button').textContent(), /Tới lượt bạn/);
        // a played-out game shows the result and offers a new one
        const done = 'af7l8n5jbg5naj9g2h'; // 18 moves of a real game, 48 – 22
        const c = await phone(engine, `${base}/play-oaq#match=1.zzzzzz.${done}`, 390);
        await c.still();
        assert.equal(await c.g.locator('#msg').textContent(), 'Bạn thắng! 48 – 22', 'whoever opens it takes the side that did not make the last move: the first player, who won');
        assert.equal(await c.g.locator('#again').isVisible(), true);
        assert.equal(await c.g.locator('#send').textContent(), 'Gửi kết quả');
        await fits(c);
        await c.g.locator('#review').click();
        assert.equal(await c.g.locator('#revAt').textContent(), 'Nước 0/18');
        assert.deepEqual([await c.g.locator('#me').textContent(), await c.g.locator('#ai').textContent()], ['0', '0'], 'the board as it began');
        await c.g.locator('#revNext').click(); // one step forward shows the stones being sown
        await c.still();
        assert.equal(await c.g.locator('#revAt').textContent(), 'Nước 1/18');
        await fits(c);
        await c.g.locator('#revLast').click();
        assert.deepEqual([await c.g.locator('#me').textContent(), await c.g.locator('#ai').textContent()], ['48', '22']);
        await c.g.locator('#revDone').click();
        assert.equal(await c.g.locator('#msg').textContent(), 'Bạn thắng! 48 – 22');
        assert.equal(await c.g.locator('#again').isVisible(), true);
        const d = await phone(engine, `${base}/play-oaq#match=1.zzzzzz.${done}3`, 390);
        assert.match(await d.g.locator('.by-link-box p').textContent(), /không đọc được/, 'a move after the end is a broken link');
        assert.deepEqual([...a.errors, ...b.errors, ...c.errors, ...d.errors], []);
        await Promise.all([a.close(), b.close(), c.close(), d.close()]);
    });

    test(`${engine}: chess plays by link: Black sees the board from Black's side, a move can be taken back before it is sent, checkmate ends it`, async () => {
        const steps = async (t, n = 0) => { await t.page.waitForFunction((k) => got.filter((m) => m.type === 'g9k:match').length >= k, n); return t.page.evaluate(() => got.filter((m) => m.type === 'g9k:match').map((m) => m.step)); }; // counts arrive a beat after the tap
        const low = (t) => t.page.frames().find((f) => f.url().includes('/g/')).evaluate(() => { const v = window.__chess3d.view(), C = window.Chess; return v.screenOf(C.squareOf('a1'))[1] > v.screenOf(C.squareOf('a8'))[1] ? 'white' : 'black'; });
        const a = await phone(engine, `${base}/play-chess`, 390);
        await a.g.locator('.by-link-box button').first().click();
        assert.equal(await a.g.locator('#send').isDisabled(), true);
        assert.equal(await low(a), 'white');
        // a slip, taken back before sending: nothing was counted, nothing was sent
        await a.move('e2', 'e4');
        assert.equal(await a.g.locator('#undo').isVisible(), true);
        await a.g.locator('#undo').click();
        assert.equal(await a.g.locator('#moves').textContent(), '0');
        assert.equal(await a.g.locator('#undo').isVisible(), false);
        assert.deepEqual(await steps(a), []);
        await a.move('f2', 'f3');
        await fits(a);
        await a.g.locator('#send').click();
        const first = await a.shared();
        assert.match(first, /\/play-chess#match=1\.[a-z0-9]{6}\.[0-9a-z]{3}$/, 'three characters for the one move');
        assert.equal(await a.g.locator('#undo').isVisible(), false, 'a sent move stays');
        assert.deepEqual(await steps(a, 1), ['invite']);

        const b = await phone(engine, first, 390);
        await b.g.locator('#msg').filter({ hasText: 'Tới lượt bạn (quân đen)' }).waitFor();
        assert.equal(await low(b), 'black', 'the receiver plays Black and sits behind the black pieces');
        assert.deepEqual(await steps(b, 1), ['open']);
        await b.move('e7', 'e5');
        await b.g.locator('#send').click();
        await a.page.evaluate((h) => { location.hash = h; }, (await b.shared()).replace(/^[^#]*/, ''));
        await a.g.locator('#msg').filter({ hasText: 'Tới lượt bạn (quân trắng)' }).waitFor();
        await a.move('g2', 'g4');
        await a.g.locator('#send').click();
        await b.page.evaluate((h) => { location.hash = h; }, (await a.shared()).replace(/^[^#]*/, ''));
        await b.g.locator('#msg').filter({ hasText: 'Tới lượt bạn' }).waitFor();
        await b.move('d8', 'h4'); // the fool's mate
        assert.equal(await b.g.locator('#msg').textContent(), 'Chiếu hết! Bạn thắng.');
        assert.equal(await b.g.locator('#again').isVisible(), true);
        assert.equal(await b.g.locator('#send').textContent(), 'Gửi kết quả');
        await fits(b);
        const fen = () => b.page.frames().find((f) => f.url().includes('/g/')).evaluate(() => window.Chess.toFen(window.__chess3d.state()).split(' ')[0]);
        const mated = await fen();
        await b.g.locator('#review').click();
        assert.equal(await b.g.locator('#revAt').textContent(), 'Nước 0/4');
        assert.equal(await fen(), 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR');
        await b.g.locator('#revNext').click();
        assert.equal(await fen(), 'rnbqkbnr/pppppppp/8/8/8/5P2/PPPPP1PP/RNBQKBNR');
        await fits(b);
        await b.g.locator('#revDone').click();
        assert.equal(await fen(), mated);
        assert.equal(await b.g.locator('#msg').textContent(), 'Chiếu hết! Bạn thắng.');
        await b.g.locator('#send').click();
        assert.deepEqual(await steps(b, 2), ['open', 'finish']);
        const last = await b.shared();
        assert.equal(last.length - last.indexOf('#'), '#match=1.abc123.'.length + 12, 'four moves, twelve characters');
        await a.page.evaluate((h) => { location.hash = h; }, last.replace(/^[^#]*/, ''));
        await a.g.locator('#msg').filter({ hasText: 'Bạn ấy chiếu hết ván này.' }).waitFor();
        assert.deepEqual(await a.page.evaluate(() => got.filter((m) => /round/.test(m.type || ''))), [], 'no score, no XP');
        const c = await phone(engine, last + '000', 390);
        assert.match(await c.g.locator('.by-link-box p').textContent(), /không đọc được/, 'a move after checkmate is a broken link');
        assert.deepEqual([...a.errors, ...b.errors, ...c.errors], []);
        await Promise.all([a.close(), b.close(), c.close()]);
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
