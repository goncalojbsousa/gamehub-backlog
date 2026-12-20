/**
 * S11 · Xe ủi tuyết chơi chung qua WebRTC ngang hàng (transport 'p2p', PeerJS).
 *
 *   node --test --test-concurrency=1 tests/coop/*.test.mjs
 *
 * Chạy P2P thật giữa các trang Chromium trên máy này: một máy chủ PeerJS cục bộ (gói `peer`,
 * devDependency) để bắt tay, ICE chỉ dùng địa chỉ trên máy (không STUN). Đường dự phòng là 'local'
 * (BroadcastChannel) đóng vai Supabase: tin đi đường đó là tin sẽ tính phí trên Supabase.
 *
 * Kiểm tra: 2 trang nối P2P và thấy nhau, tuyết đồng bộ; 4 trang cùng chơi gửi 0 tin qua đường dự
 * phòng (đo); người thứ 5 bị từ chối; trạm rời thì phòng tự chuyển sang trạm mới; một máy không tới
 * được máy chủ PeerJS thì đi đường dự phòng và vẫn chơi cùng phòng qua cầu của trạm.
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
const express = require('express');
const { ExpressPeerServer } = await import('peer');

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../public');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.png': 'image/png', '.webp': 'image/webp' };

let server;
let peerServer;
let base;
let peerPort;
let browser;

before(async () => {
    server = http.createServer(async (req, res) => {
        const url = new URL(req.url, 'http://x');
        if (url.pathname === '/blank') {
            res.writeHead(200, { 'content-type': 'text/html' });
            res.end('<!doctype html><title>blank</title>');
            return;
        }
        if (url.pathname === '/api/friends') {
            res.writeHead(401, { 'content-type': 'application/json' });
            res.end('{}');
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
    // Máy chủ PeerJS cục bộ (chỉ bắt tay), như 0.peerjs.com.
    const app = express();
    peerServer = http.createServer(app);
    app.use('/peer', ExpressPeerServer(peerServer, { path: '/' }));
    await new Promise((resolve) => peerServer.listen(0, '127.0.0.1', resolve));
    peerPort = peerServer.address().port;
    browser = await chromium.launch({
        args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-features=WebRtcHideLocalIpsWithMdns'],
    });
});

after(async () => {
    await browser?.close();
    // Đóng cả kết nối còn treo (keep-alive, WebSocket của PeerJS), không thì test không kết thúc.
    server?.closeAllConnections?.();
    peerServer?.closeAllConnections?.();
    await new Promise((resolve) => server?.close(resolve));
    await new Promise((resolve) => peerServer?.close(resolve));
});

/** realtime-config.js của test: P2P qua máy chủ PeerJS cục bộ, không STUN. `deadPeer`: máy chủ PeerJS không tới được. */
function config({ deadPeer = false } = {}) {
    const port = deadPeer ? 9 : peerPort;
    return `window.G9K_REALTIME = { coopEnabled: true, p2p: true, iceServers: [], turnCredentialsUrl: '', peerServer: { host: '127.0.0.1', port: ${port}, path: '/peer', secure: false }, bridge: true, url: 'x', key: 'y' };`;
}

async function newContext() {
    const context = await browser.newContext();
    await context.route('**/g/realtime-config.js', (route) => route.fulfill({ contentType: 'text/javascript', body: config() }));
    // Online rooms are for signed-in adults (src/lib/coop/online.ts): these players are.
    await context.route('**/api/coop/allowed', (route) => route.fulfill({ contentType: 'application/json', body: '{"allowed":true}' }));
    return context;
}

const state = (page) => page.evaluate(() => window.__snowPlowCoop.state());

async function until(page, check, what, ms = 30000) {
    const end = Date.now() + ms;
    let last;
    while (Date.now() < end) {
        last = await state(page).catch(() => null);
        if (last && check(last)) return last;
        await page.waitForTimeout(250);
    }
    assert.fail(`${what}: ${JSON.stringify(last)}`);
}

async function openGame(context, name, room, { draw = true, deadPeer = false } = {}) {
    const page = await context.newPage();
    await page.setViewportSize(draw ? { width: 640, height: 480 } : { width: 320, height: 240 });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    if (deadPeer) await page.route('**/g/realtime-config.js', (route) => route.fulfill({ contentType: 'text/javascript', body: config({ deadPeer: true }) }));
    await page.goto(`${base}/g/snow-plow.html?room=${room}&net=p2p&fallback=local${draw ? '' : '&draw=0'}&name=${encodeURIComponent(name)}`, {
        timeout: 120000,
        waitUntil: 'domcontentloaded',
    });
    await page.waitForFunction(() => window.__snowPlowCoop && window.__snowPlowCoop.state().connected, null, { timeout: 120000 });
    return { page, errors };
}

/** Một người trong phòng chỉ có mô-đun mạng (không có cảnh 3D), để thêm người cho rẻ. */
async function openBare(context, name, room) {
    const page = await context.newPage();
    await page.goto(`${base}/blank`);
    await page.addScriptTag({ url: '/g/realtime-config.js' });
    await page.addScriptTag({ url: '/g/vendor/peerjs.min.js' });
    await page.addScriptTag({ url: '/g/snow-plow-net.js' });
    await page.evaluate(
        ([code, n]) => {
            window.events = [];
            const room = new window.SnowPlowNet.Room({
                code,
                name: n,
                pilot: 0,
                net: 'p2p',
                fallback: 'local',
                onEvent: (type, data) => {
                    window.events.push(type);
                    if (type === 'roster') window.roster = data;
                },
            });
            window.room = room;
            room.connect();
        },
        [room, name],
    );
    return page;
}

const dist = (u, v) => Math.hypot(u[0] - v[0], u[1] - v[1], u[2] - v[2]);

test('P2P: hai trang nối thẳng, thấy nhau, tuyết đồng bộ, không tin nào qua đường dự phòng', { timeout: 240000 }, async () => {
    const context = await newContext();
    const a = await openGame(context, 'An', 'PPAK7QMA');
    const b = await openGame(context, 'Bình', 'PPAK7QMA');
    let sa = await until(a.page, (s) => s.players.length === 2, 'An thấy 2 người');
    let sb = await until(b.page, (s) => s.players.length === 2, 'Bình thấy 2 người');
    assert.equal(sa.via, 'p2p-host');
    assert.equal(sb.via, 'p2p');
    assert.equal(sb.hostId, sa.clientId);
    assert.notEqual(sa.activeRacerIdx, sb.activeRacerIdx);

    await a.page.click('#coop-start');
    await b.page.click('#coop-start');
    await until(a.page, (s) => s.matchState === 'PLAYING', 'An đang chơi');
    await until(b.page, (s) => s.matchState === 'PLAYING', 'Bình đang chơi');
    const startA = (await state(a.page)).racers[sa.activeRacerIdx].n;
    await a.page.keyboard.down('w');
    await a.page.waitForTimeout(5000);
    await a.page.keyboard.up('w');
    await b.page.waitForTimeout(4000);
    sa = await state(a.page);
    sb = await state(b.page);
    const mine = sa.racers[sa.activeRacerIdx].n;
    const seen = sb.racers[sa.activeRacerIdx].n;
    assert.ok(dist(startA, mine) > 0.02, 'An phải lái được');
    assert.ok(dist(mine, seen) < 0.15, `vị trí lệch ${dist(mine, seen)}`);
    await until(b.page, (s) => s.carved > 10, 'Bình nhận chỗ tuyết An đã ủi');
    // Không có ai ở đường dự phòng: trạm chỉ báo có mặt ở cầu (presence), không gửi tin nào qua đó.
    for (const p of [a, b]) {
        const s = await state(p.page);
        assert.equal(s.net.fallbackSends, 0, 'tin qua đường dự phòng');
        assert.ok(s.net.fallbackPresence <= 2, `presence qua đường dự phòng: ${s.net.fallbackPresence}`);
    }
    assert.ok((await state(b.page)).net.p2pSends > 10);
    assert.deepEqual(a.errors, []);
    assert.deepEqual(b.errors, []);
    await context.close();
});

test('P2P: 4 máy cùng chơi, đo tin (0 tin qua đường dự phòng), người thứ 5 bị từ chối, trạm rời thì chuyển trạm', { timeout: 400000 }, async () => {
    const context = await newContext();
    const ROOM = 'PPBK7QMA';
    const names = ['An', 'Bình', 'Chi', 'Dũng'];
    const pages = [];
    for (const n of names) pages.push(await openGame(context, n, ROOM, { draw: false }));
    for (const p of pages) await until(p.page, (s) => s.players.length === 4, 'thấy 4 người', 60000);
    assert.equal((await state(pages[0].page)).via, 'p2p-host');
    for (const p of pages.slice(1)) assert.equal((await state(p.page)).via, 'p2p');

    const fifth = await openBare(context, 'Em', ROOM);
    await fifth.waitForFunction(() => window.events.includes('full'), null, { timeout: 30000 });
    assert.ok(!(await fifth.evaluate(() => window.events)).includes('roster'), 'người thứ 5 không được vào');
    await fifth.close();

    for (const p of pages) await p.page.click('#coop-start');
    for (const p of pages) await until(p.page, (s) => s.matchState === 'PLAYING', 'đang chơi', 60000);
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
    const rows = after.map((s, i) => ({
        name: names[i],
        via: s.via,
        gameMsgsPerSec: +((s.sent.total - before[i].sent.total) / secs).toFixed(2),
        p2pFramesPerSec: +((s.net.p2pSends - before[i].net.p2pSends) / secs).toFixed(2),
        fallbackSends: s.net.fallbackSends - before[i].net.fallbackSends,
        fallbackPresenceTotal: s.net.fallbackPresence,
    }));
    const game = rows.reduce((a, r) => a + r.gameMsgsPerSec, 0);
    console.log(`# P2P-RATE ${JSON.stringify({ seconds: +secs.toFixed(1), rows, roomGameMsgsPerSec: +game.toFixed(2), supabaseMsgs: rows.reduce((a, r) => a + r.fallbackSends, 0) })}`);
    assert.equal(rows.reduce((a, r) => a + r.fallbackSends, 0), 0, 'không tin nào qua đường dự phòng (Supabase)');
    assert.ok(game <= 18, `phòng gửi ${game.toFixed(1)} tin game/giây`);

    // Trạm (An) rời: ba người còn lại tự vào lại, người vào sớm nhất (Bình) giữ trạm mới.
    await pages[0].page.close();
    const rest = pages.slice(1);
    for (const p of rest) await until(p.page, (s) => s.connected && s.players.length === 3, 'phòng còn 3 sau khi trạm rời', 60000);
    const vias = await Promise.all(rest.map(async (p) => (await state(p.page)).via));
    assert.equal(vias.filter((v) => v === 'p2p-host').length, 1, `một trạm mới: ${vias}`);
    assert.equal(vias[0], 'p2p-host', 'Bình (vào sớm nhất) giữ trạm');
    const sb = await state(rest[0].page);
    assert.equal(sb.isHost, true);
    assert.equal(sb.matchState, 'PLAYING', 'lượt vẫn chạy khi chuyển trạm');
    for (const p of pages) assert.deepEqual(p.errors, []);
    await context.close();
});

test('P2P hỏng: máy không tới được máy chủ PeerJS đi đường dự phòng và vẫn chơi cùng phòng qua cầu của trạm', { timeout: 240000 }, async () => {
    const context = await newContext();
    const ROOM = 'PPCK7QMA';
    const a = await openGame(context, 'An', ROOM);
    await until(a.page, (s) => s.via === 'p2p-host', 'An giữ trạm');
    const c = await openGame(context, 'Chi', ROOM, { deadPeer: true });
    let sc = await until(c.page, (s) => s.players.length === 2, 'Chi (đường dự phòng) thấy An', 60000);
    assert.equal(sc.via, 'local', 'Chi đi đường dự phòng');
    const sa = await until(a.page, (s) => s.players.length === 2, 'An thấy Chi');
    assert.equal(sa.hostId, sa.clientId);
    assert.deepEqual(sc.players.map((p) => p.name).sort(), ['An', 'Chi']);

    // Chi lái: An thấy xe của Chi đi (tin đi đường dự phòng rồi qua cầu của trạm).
    await a.page.click('#coop-start');
    await c.page.click('#coop-start');
    await until(c.page, (s) => s.matchState === 'PLAYING', 'Chi đang chơi');
    const ic = sc.activeRacerIdx;
    const start = (await state(a.page)).racers[ic].n;
    await c.page.keyboard.down('w');
    await c.page.waitForTimeout(5000);
    await c.page.keyboard.up('w');
    await a.page.waitForTimeout(4000);
    const moved = dist(start, (await state(a.page)).racers[ic].n);
    assert.ok(moved > 0.01, `An thấy xe Chi di chuyển (${moved})`);
    sc = await state(c.page);
    assert.ok(sc.net.fallbackSends > 5, 'Chi gửi qua đường dự phòng');
    assert.deepEqual(a.errors, []);
    assert.deepEqual(c.errors, []);
    await context.close();
});
