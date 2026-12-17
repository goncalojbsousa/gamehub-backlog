/**
 * S11 · Xe ủi tuyết chơi chung: hai (đến năm) trang cùng một phòng, transport
 * giả BroadcastChannel (?net=local), không cần mạng hay Supabase.
 *
 *   node --test tests/coop/
 *
 * Kiểm tra: thấy nhau di chuyển, tuyết ủi đồng bộ, chủ phòng đổi khi chủ rời,
 * người thứ 5 nhận "phòng đầy", mất mạng thì về chơi một mình mà lượt vẫn chạy.
 * Tự mở một máy chủ tĩnh cho public/ (cổng ngẫu nhiên). Supabase Realtime thật
 * chưa thử ở đây: xem docs/nghiep-vu/18-game-xe-ui-tuyet.md mục 8.
 */
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../public');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.png': 'image/png', '.webp': 'image/webp' };

let server;
let base;
let browser;

before(async () => {
    server = http.createServer(async (req, res) => {
        const url = new URL(req.url, 'http://x');
        if (url.pathname === '/api/friends') {
            res.writeHead(401, { 'content-type': 'application/json' });
            res.end('{}');
            return;
        }
        if (url.pathname === '/blank') {
            res.writeHead(200, { 'content-type': 'text/html' });
            res.end('<!doctype html><title>blank</title>');
            return;
        }
        const file = path.join(ROOT, decodeURIComponent(url.pathname));
        if (!file.startsWith(ROOT)) {
            res.writeHead(403);
            res.end();
            return;
        }
        try {
            const body = await readFile(file);
            res.writeHead(200, { 'content-type': TYPES[path.extname(file)] ?? 'application/octet-stream' });
            res.end(body);
        } catch {
            res.writeHead(404);
            res.end();
        }
    });
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    base = `http://127.0.0.1:${server.address().port}`;
    browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
});

after(async () => {
    await browser?.close();
    await new Promise((resolve) => server?.close(resolve));
});

const ROOM = 'TESTK7QM';
const state = (page) => page.evaluate(() => window.__snowPlowCoop.state());

async function until(page, check, what, ms = 20000) {
    const end = Date.now() + ms;
    let last;
    while (Date.now() < end) {
        last = await state(page).catch(() => null);
        if (last && check(last)) return last;
        await page.waitForTimeout(250);
    }
    assert.fail(`${what}: ${JSON.stringify(last)}`);
}

async function openGame(context, name, room = ROOM, small = false) {
    const page = await context.newPage();
    // Bốn cảnh 3D bằng WebGL phần mềm dùng chung một tiến trình GPU: khi đo lưu lượng thì bỏ bước vẽ (draw=0, chỉ với net=local); logic game vẫn chạy.
    await page.setViewportSize(small ? { width: 320, height: 240 } : { width: 640, height: 480 });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(`${base}/g/snow-plow.html?room=${room}&net=local${small ? '&draw=0' : ''}&name=${encodeURIComponent(name)}`, { timeout: 120000, waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => window.__snowPlowCoop && window.__snowPlowCoop.state().connected, null, { timeout: 120000 });
    return { page, errors };
}

/** A room member without the 3D game: only the network module, to fill the room cheaply. */
async function openBare(context, name) {
    const page = await context.newPage();
    await page.goto(`${base}/blank`);
    await page.addScriptTag({ url: '/g/snow-plow-net.js' });
    await page.evaluate(
        ([code, n]) =>
            new Promise((resolve) => {
                window.events = [];
                const room = new window.SnowPlowNet.Room({
                    code,
                    name: n,
                    pilot: 0,
                    net: 'local',
                    onEvent: (type, data) => {
                        window.events.push(type);
                        if (type === 'roster') window.roster = data;
                        if (type === 'roster' || type === 'full') resolve();
                    },
                });
                window.room = room;
                room.connect();
            }),
        [ROOM, name],
    );
    return page;
}

test('mã phòng khó đoán và biệt danh được lọc', async () => {
    const context = await browser.newContext();
    const page = await context.newPage();
    await page.goto(`${base}/blank`);
    await page.addScriptTag({ url: '/g/snow-plow-net.js' });
    const r = await page.evaluate(() => {
        const N = window.SnowPlowNet;
        const codes = Array.from({ length: 200 }, () => N.newRoomCode());
        return {
            codes,
            clean: [N.cleanCode('k7qm-4xpa'), N.cleanCode('ABC'), N.cleanCode('<script>'), N.cleanCode('K7QM4XPA')],
            names: [N.cleanName('<b>Lan</b>😀 Anh'), N.cleanName('Nguyễn Thị Minh Khai Hà Nội'), N.cleanName('   '), N.cleanName('a\u0000b')],
        };
    });
    assert.equal(new Set(r.codes).size, 200);
    for (const c of r.codes) assert.match(c, /^[A-HJ-NP-Z2-9]{8}$/);
    // Dấu gạch, chữ thường được bỏ qua; mã quá ngắn hay có ký tự lạ thì không nhận.
    assert.deepEqual(r.clean, ['K7QM4XPA', '', '', 'K7QM4XPA']);
    assert.equal(r.names[0], 'bLanb Anh');
    assert.ok(Array.from(r.names[1]).length <= 16 && r.names[1].startsWith('Nguyễn Thị Minh'));
    assert.equal(r.names[2], '');
    assert.equal(r.names[3], 'ab');
    await context.close();
});

test('hai trang cùng phòng: thấy nhau, tuyết đồng bộ, đổi chủ phòng, phòng đầy, mất mạng', { timeout: 240000 }, async () => {
    const context = await browser.newContext();
    const a = await openGame(context, 'An');
    const b = await openGame(context, 'Bình');

    // Cả hai thấy nhau; An vào trước là chủ phòng; Bình được xếp phi công khác.
    let sa = await until(a.page, (s) => s.players.length === 2, 'An thấy 2 người');
    let sb = await until(b.page, (s) => s.players.length === 2, 'Bình thấy 2 người');
    assert.equal(sa.hostId, sa.clientId);
    assert.equal(sb.hostId, sa.clientId);
    assert.equal(sb.isHost, false);
    assert.notEqual(sa.activeRacerIdx, sb.activeRacerIdx);
    assert.deepEqual(sb.players.map((p) => p.name).sort(), ['An', 'Bình']);
    assert.equal(sa.racers[sb.activeRacerIdx].remote, true);
    assert.equal(sa.racers[sb.activeRacerIdx].name, 'Bình');

    // Cả hai bắt đầu lượt từ bảng phòng.
    await a.page.click('#coop-start');
    await b.page.click('#coop-start');
    await until(a.page, (s) => s.matchState === 'PLAYING', 'An đang chơi');
    await until(b.page, (s) => s.matchState === 'PLAYING', 'Bình đang chơi');

    // An lái xe: Bình thấy xe của An đi tới, gần đúng chỗ An thấy.
    const startB = (await state(b.page)).racers[sa.activeRacerIdx].n;
    const startA = (await state(a.page)).racers[sa.activeRacerIdx].n;
    await a.page.bringToFront();
    await a.page.keyboard.down('w');
    await a.page.waitForTimeout(5000);
    await a.page.keyboard.up('w');
    // Máy chạy thử vẽ hai cảnh 3D bằng CPU: chờ máy Bình kịp vẽ vài khung (trên máy thật trễ ~0,25 giây).
    await b.page.waitForTimeout(4000);
    sa = await state(a.page);
    sb = await state(b.page);
    const mine = sa.racers[sa.activeRacerIdx].n;
    const seen = sb.racers[sa.activeRacerIdx].n;
    const dist = (u, v) => Math.hypot(u[0] - v[0], u[1] - v[1], u[2] - v[2]);
    const moved = dist(startA, mine);
    assert.ok(moved > 0.02, `An phải lái được (${moved})`);
    // Trên máy Bình, xe An đã rời chỗ xuất phát gần bằng quãng An thấy (Bình nội suy giữa các tin 4 lần/giây).
    assert.ok(dist(startA, seen) > moved * 0.6, `xe của An phải di chuyển trên máy Bình (${dist(startA, seen)} / ${moved})`);
    assert.ok(dist(startB, seen) > 0.005, 'máy Bình phải thấy xe An đổi chỗ');
    assert.ok(dist(mine, seen) < 0.15, `vị trí lệch ${dist(mine, seen)}`);

    // Tuyết An ủi xuất hiện trên hành tinh của Bình.
    sb = await until(b.page, (s) => s.carved > 10, 'Bình nhận chỗ tuyết An đã ủi');

    // Mất mạng: Bình về chơi một mình, lượt vẫn chạy; rồi tự nối lại.
    await b.page.evaluate(() => window.__coopNetKill());
    sb = await state(b.page);
    assert.equal(sb.connected, false);
    assert.equal(sb.matchState, 'PLAYING');
    assert.ok(sb.racers.every((r) => !r.remote), 'không còn xe người khác khi mất mạng');
    sb = await until(b.page, (s) => s.connected && s.players.length === 2, 'Bình nối lại phòng');
    assert.equal(sb.matchState, 'PLAYING');

    // Người vào thêm (chỉ mô-đun mạng): phòng 4 người, người thứ 5 bị từ chối.
    const c = await openBare(context, 'Chi');
    const d = await openBare(context, 'Dũng');
    await until(a.page, (s) => s.players.length === 4, 'phòng đủ 4');
    const e = await openBare(context, 'Em');
    await e.waitForFunction(() => window.events.includes('full'), null, { timeout: 8000 });
    assert.ok(!(await e.evaluate(() => window.events)).includes('roster'), 'người thứ 5 không được vào');
    await a.page.waitForTimeout(1500);
    assert.equal((await state(a.page)).players.length, 4);
    // Bốn người lái bốn phi công khác nhau.
    const pilots = (await state(a.page)).players.map((p) => p.pilotIdx);
    assert.equal(new Set(pilots).size, 4);

    // Realtime từ chối vì hạn mức trên máy của Dũng: Dũng rời phòng, không nối lại liên tục.
    await d.evaluate(() => window.__coopNetBusy());
    assert.equal(await d.evaluate(() => window.events.at(-1)), 'busy');
    await until(a.page, (s) => s.players.length === 3, 'phòng còn 3 sau khi Dũng bị từ chối');
    await d.waitForTimeout(4000);
    assert.equal(await d.evaluate(() => window.events.filter((e) => e === 'live').length), 1, 'không thử nối lại');

    // Chủ phòng (An) rời: Bình, người vào sớm nhất còn lại, thành chủ phòng.
    await a.page.close();
    sb = await until(b.page, (s) => s.isHost && s.players.length === 2, 'Bình thành chủ phòng');
    assert.equal(sb.hostId, sb.clientId);
    assert.equal(await c.evaluate(() => window.roster.hostId), sb.clientId);
    assert.ok(!sb.players.some((p) => p.name === 'An'));
    assert.equal(sb.matchState, 'PLAYING');

    await d.close();
    await c.close();
    assert.deepEqual(b.errors, []);
    assert.deepEqual(a.errors, []);
    await context.close();
});

test('trong game: hết hạn mức thì báo nhẹ nhàng và chơi một mình; công tắc tắt thì không có nút', { timeout: 120000 }, async () => {
    const context = await browser.newContext();
    const a = await openGame(context, 'An', 'BUSYK7QM');
    await a.page.click('#coop-start');
    await until(a.page, (s) => s.matchState === 'PLAYING', 'An đang chơi');
    await a.page.evaluate(() => window.__coopNetBusy());
    const s = await state(a.page);
    assert.equal(s.connected, false);
    assert.equal(s.roomCode, '');
    assert.equal(s.matchState, 'PLAYING');
    assert.match(await a.page.textContent('#coop-toast'), /Phòng chơi chung đang đông, bạn chơi tiếp một mình nhé/);
    // Bấm lại ngay: không mở phòng (chờ 2 phút).
    await a.page.evaluate(() => document.getElementById('coop-pill').click());
    assert.equal((await state(a.page)).roomCode, '');
    assert.deepEqual(a.errors, []);
    await a.page.close();

    // coopEnabled: false trong realtime-config.js
    const off = await context.newPage();
    await off.route('**/g/realtime-config.js', (route) =>
        route.fulfill({ contentType: 'text/javascript', body: "window.G9K_REALTIME = { coopEnabled: false, url: 'x', key: 'y' };" }),
    );
    await off.goto(`${base}/g/snow-plow.html?room=OFFK7QMA&net=local`, { timeout: 120000, waitUntil: 'domcontentloaded' });
    await off.waitForFunction(() => window.__snowPlowCoop, null, { timeout: 120000 });
    await off.waitForTimeout(1500);
    assert.equal(await off.isVisible('#coop-open-btn'), false);
    assert.equal(await off.isVisible('#coop-panel'), false);
    const st = await state(off);
    assert.equal(st.enabled, false);
    assert.equal(st.roomCode, '');
    await context.close();
});

test('4 máy cùng chơi: đo số tin gửi mỗi giây (hạn mức Supabase Realtime)', { timeout: 300000 }, async () => {
    const context = await browser.newContext();
    const names = ['An', 'Bình', 'Chi', 'Dũng'];
    const pages = [];
    for (const n of names) pages.push(await openGame(context, n, 'RATEK7QM', true));
    for (const p of pages) await until(p.page, (s) => s.players.length === 4, `${p === pages[0] ? 'An' : 'máy'} thấy 4 người`, 60000);
    for (const p of pages) await p.page.click('#coop-start');
    for (const p of pages) await until(p.page, (s) => s.matchState === 'PLAYING', 'đang chơi', 60000);
    // Ai cũng lái, quẹo và ném bóng tuyết.
    for (const p of pages) await p.page.keyboard.down('w');
    await pages[0].page.waitForTimeout(3000);
    const before = await Promise.all(pages.map((p) => state(p.page)));
    const t0 = Date.now();
    for (let i = 0; i < 10; i++) {
        for (const p of pages) await p.page.keyboard.press(i % 2 ? 'a' : 'Space');
        await pages[0].page.waitForTimeout(800);
    }
    const after = await Promise.all(pages.map((p) => state(p.page)));
    const secs = (Date.now() - t0) / 1000;
    for (const p of pages) await p.page.keyboard.up('w');
    const rows = after.map((s, i) => {
        const byEvent = {};
        for (const [k, v] of Object.entries(s.sent.byEvent)) byEvent[k] = +((v - (before[i].sent.byEvent[k] || 0)) / secs).toFixed(2);
        return { name: names[i], host: s.isHost, perSec: +((s.sent.total - before[i].sent.total) / secs).toFixed(2), byEvent, presence: s.sent.presence };
    });
    const total = rows.reduce((a, r) => a + r.perSec, 0);
    // Mỗi broadcast tính 1 tin gửi + 1 tin cho mỗi người nhận (3).
    console.log(`# RATE ${JSON.stringify({ seconds: +secs.toFixed(1), rows, sentPerSec: +total.toFixed(2), billedPerSec: +(total * 4).toFixed(1) })}`);
    assert.ok(total <= 18, `phòng 4 người gửi ${total.toFixed(1)} tin/giây (tối đa 18)`);
    for (const r of rows) assert.ok(r.presence <= 3, `${r.name}: presence ${r.presence} lần`);
    for (const p of pages) assert.deepEqual(p.errors, []);
    await context.close();
});
