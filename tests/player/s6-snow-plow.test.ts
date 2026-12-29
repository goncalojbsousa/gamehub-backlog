import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { isOwnGame, OWN_GAME_SKILLS, ownGames, playPath } from '../../src/data/own-games';
import { getPlayComboGame } from '../../src/data/playcombo-games';

// S6: "Xe ủi tuyết", game 3D một người chơi trong kho game nhà làm.
// docs/nghiep-vu/18-game-xe-ui-tuyet.md
const ID = 'g9k-xe-ui-tuyet';
const FILES = ['public/g/snow-plow.html', 'public/g/snow-plow.js', 'public/g/snow-plow.css'];
const read = (f: string) => readFileSync(f, 'utf8');

test('the snow plow files exist, with three.js r128 and its licence kept on the site', () => {
    for (const f of [...FILES, 'public/g/vendor/three-r128.min.js', 'public/g/vendor/three-r128.LICENSE.txt', 'public/g/covers/snow-plow.png']) {
        assert.ok(existsSync(f), f);
    }
    const three = read('public/g/vendor/three-r128.min.js');
    assert.match(three.slice(0, 400), /Three\.js Authors/);
    assert.match(three, /REVISION="128"|REVISION = "128"|"128"/);
    assert.match(read('public/g/vendor/three-r128.LICENSE.txt'), /MIT License/);
    // The app keeps its own three.js for the group planet; r128 is not a dependency.
    const pkg = JSON.parse(read('package.json'));
    assert.notEqual(pkg.dependencies.three, '0.128.0');
    // A cover the size of a card, not a full screenshot.
    assert.ok(statSync('public/g/covers/snow-plow.png').size < 400_000);
});

test('the page loads only files from this site, in order: g9k.js, three.js, the game', () => {
    const html = read('public/g/snow-plow.html');
    const scripts = [...html.matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]);
    // realtime-config.js: a few lines of settings (the co-op switch); it makes no request.
    assert.deepEqual(scripts, ['g9k.js', 'clip.js', 'realtime-config.js', 'vendor/three-r128.min.js', 'snow-plow.js']);
    assert.match(html, /<link rel="preload" href="vendor\/three-r128\.min\.js" as="script"/);
    assert.match(html, /<html lang="vi">/);
    for (const f of FILES) {
        const text = read(f);
        assert.doesNotMatch(text, /cdnjs|unpkg|jsdelivr|googleapis|gstatic/i, `${f} calls a CDN`);
        // Every absolute URL in a game file would be a request to someone else's server.
        assert.doesNotMatch(text.replace(/github\.com\/xuankhanh1612\/3D-Cozy-Snow-Plow-Game/g, ''), /(?:https?:|wss?:)\/\//i, `${f} has an absolute URL`);
    }
});

test('no server, AI or tracking code came along; the only storage is the nickname and the picture quality step', () => {
    for (const f of FILES) {
        const text = read(f);
        for (const banned of [/WebSocket/, /XMLHttpRequest/, /sendBeacon/, /EventSource/, /sessionStorage/, /gemini|genai/i, /\/src\/qr\.ts/, /mp-modal/i]) {
            assert.doesNotMatch(text, banned, `${f} still has ${banned}`);
        }
    }
    const js = read('public/g/snow-plow.js');
    // S11: same-origin reads only: may this player use online rooms (adults, owner 20/12/2026)
    // and is the player in a friend group? Two stored values: their nickname, and how far the picture quality was lowered on this device.
    assert.deepEqual([...js.matchAll(/\bfetch\s*\(\s*'([^']+)'/g)].map((m) => m[1]), ['/api/coop/allowed', '/api/friends']);
    assert.equal(js.match(/\bfetch\s*\(/g)?.length, 2);
    assert.deepEqual([...new Set([...js.matchAll(/localStorage\.(?:get|set)Item\((\w+)/g)].map((m) => m[1]))], ['COOP_NAME_KEY', 'STEP_KEY']);
});

test('S11 · playing together loads on demand and talks only to the Supabase project in realtime-config.js', () => {
    const js = read('public/g/snow-plow.js');
    // Not in the page's first load: loaded when the player opens a room.
    assert.doesNotMatch(read('public/g/snow-plow.html'), /snow-plow-net|qrcode|peerjs/);
    for (const f of ['snow-plow-net.js', 'vendor/qrcode-generator.min.js', 'vendor/peerjs.min.js']) {
        assert.match(js, new RegExp(`loadScript\\('${f.replace(/[.]/g, '\\.')}'\\)`), f);
        assert.ok(existsSync(`public/g/${f}`), f);
    }
    assert.match(read('public/g/vendor/qrcode-generator.LICENSE.txt'), /MIT License[\s\S]*Kazuhiko Arase/);
    const net = read('public/g/snow-plow-net.js');
    assert.match(net, /new WebSocket\(/);
    assert.doesNotMatch(net, /(?:https?:|wss?:)\/\//i, 'the address comes from realtime-config.js');
    // The only request: temporary TURN credentials from Game9K's own API, when one is configured.
    assert.deepEqual([...net.matchAll(/\bfetch\s*\(([^,)]+)/g)].map((m) => m[1].trim()), ['cfg.turnCredentialsUrl']);
    assert.doesNotMatch(net, /XMLHttpRequest|localStorage/);
    // S11 · P2P: own peer-id prefix, PeerJS only from the site, licence kept.
    assert.match(net, /var P2P_PREFIX = 'g9k-snowplow-v1-';/);
    assert.match(read('public/g/vendor/peerjs.LICENSE.txt'), /Michelle Bu[\s\S]*MIT License/);
    assert.match(read('public/g/vendor/peerjs.min.js').slice(0, 200), /^\(\(\)=>\{/);
    const cfg = read('public/g/realtime-config.js');
    assert.match(cfg, /coopEnabled: (true|false),/);
    assert.match(cfg, /url: 'https:\/\/[a-z0-9]+\.supabase\.co'/);
    assert.match(cfg, /key: 'sb_publishable_[A-Za-z0-9_-]+'/);
    assert.doesNotMatch(cfg, /service_role|sb_secret|eyJ/);
    assert.match(cfg, /p2p: true,/);
    assert.match(cfg, /iceServers: \[\{ urls: 'stun:stun\.cloudflare\.com:3478' \}, \{ urls: 'stun:stun\.l\.google\.com:19302' \}\],/);
    assert.match(cfg, /turnCredentialsUrl: '',/);
    // No fixed TURN credentials in a public file (TankMates' Metered key must never be copied here).
    assert.doesNotMatch(cfg, /turns?:|metered|openrelay|username|credential\s*:/i);
    // The original's message types, as broadcast events; snow:carve, player:action and
    // boss:damage ride inside player:update (fields c, x, h) to stay within the Realtime quota.
    for (const t of ['room:join', 'room:init', 'player:update', 'world:sync', 'stage:change']) {
        assert.ok(js.includes(`'${t}'`), t);
    }
    assert.match(js, /const COOP_TICK_MS = 250;/);
    assert.match(js, /const COOP_WORLD_MS = 1000;/);
    assert.doesNotMatch(js, /coopSend\('(?:snow:carve|player:action|boss:damage)'/);
    // No free chat: the only text a player types is a nickname (≤ 16) and a room code.
    const html = read('public/g/snow-plow.html');
    assert.doesNotMatch(html, /<textarea/);
    assert.deepEqual([...html.matchAll(/<input[^>]*id="([^"]+)"/g)].map((m) => m[1]), ['coop-name', 'coop-join']);
    assert.match(html, /id="coop-name"[^>]*maxlength="16"/);
});

test('the game reports each round and its score to Game9K', () => {
    const js = read('public/g/snow-plow.js');
    assert.match(js, /window\.G9K/);
    assert.match(js, /g9k\.roundStart\(\)/);
    assert.match(js, /g9k\.roundEnd\(score\)/);
    assert.match(js, /g9k\.score\(/);
    // Three minutes a round; stopping early still divides by the full round.
    assert.match(js, /const ROUND_SEC = 180;/);
    assert.match(js, /Math\.round\(\(snow \* ROUND_SEC\) \/ Math\.max\(sec, ROUND_SEC\)\)/);
    // Lower quality on slow phones.
    assert.match(js, /const QUALITY = /);
    assert.match(js, /function degradeOnce\(\)/);
    assert.match(js, /webglcontextlost/);
});

test('phones get their own light tier, no frosted glass, and at most 60 frames a second', () => {
    const js = read('public/g/snow-plow.js');
    assert.match(js, /phone: \{ tufts: 45000, tuftSeg: \[6, 4\], flakes: \d+, maxDpr: 1\.25, antialias: false \}/);
    // The snow texture stays off on phones; the first step down swaps every tuft for one with fewer faces.
    assert.match(js, /const SNOW_TEX_TIER = QUALITY\.tier === 'high' \|\| QUALITY\.tier === 'mid';/);
    assert.match(js, /else if \(!snowTuftsReduced\) \{\s*reduceTuftGeometry\(\);/);
    // Measured from the countdown, remembered for the next visit, never raised again on a phone.
    assert.match(js, /matchState !== 'PLAYING' && matchState !== 'COUNTDOWN'/);
    assert.match(js, /fps < \(perf\.step < 2 \? 50 : 40\)/);
    assert.match(js, /localStorage\.setItem\(STEP_KEY/);
    assert.match(js, /fps > 57 && !QUALITY\.phone/);
    // Only the changed part of the snow goes to the graphics card.
    assert.match(js, /range\.count = snowDirtyHi - snowDirtyLo \+ 1;/);
    assert.equal([...js.matchAll(/snowHeightAttr\.needsUpdate = true/g)].length, 1, 'only flushSnowHeights uploads');
    assert.match(js, /if \(orderKey !== leaderboardOrderKey\)/);
    const css = read('public/g/snow-plow.css');
    const touch = css.slice(css.indexOf('Máy cảm ứng: bỏ kính mờ'));
    assert.match(touch, /@media \(pointer: coarse\) \{[\s\S]*\* \{\s*backdrop-filter: none !important;/);
});

test('the frame cap keeps every frame at 60 Hz and lands near 60 on 90 and 120 Hz screens', () => {
    const js = read('public/g/snow-plow.js');
    const m = js.match(/const FRAME_STEP_MS = (1000 \/ \d+);/);
    const skip = js.match(/if \((now < nextFrameAt - \d+)\) \{\s*scheduleNextFrame\(\);/);
    const next = js.match(/nextFrameAt = (Math\.max\(nextFrameAt, now - FRAME_STEP_MS\) \+ FRAME_STEP_MS);/);
    assert.ok(m && skip && next);
    const run = new Function('hz', `const FRAME_STEP_MS = ${m[1]}; let nextFrameAt = 0, drawn = 0;
        for (let k = 0; k < hz * 10; k++) { const now = (k * 1000) / hz; if (${skip[1]}) continue; nextFrameAt = ${next[1]}; drawn++; }
        return drawn / 10;`) as (hz: number) => number;
    assert.equal(run(60), 60);
    for (const hz of [90, 120]) assert.ok(run(hz) >= 58 && run(hz) <= 62, `${hz} Hz: ${run(hz)}`);
});

test('the own-games entry is valid and has skills', () => {
    const g = ownGames.find((x) => x.id === ID);
    assert.ok(g, 'missing own game');
    assert.equal(g.url, '/g/snow-plow.html');
    assert.equal(g.image, '/g/covers/snow-plow.png');
    assert.equal(g.category, 'arcade');
    assert.ok(isOwnGame(ID));
    assert.equal(getPlayComboGame(ID)?.url, g.url);
    assert.deepEqual(OWN_GAME_SKILLS[ID], ['REFLEX', 'LOGIC']);
    assert.equal(playPath(ID), '/play/g9k-snow-plow'); // English address, stored id kept (doc 46)
    assert.ok(g.description.length > 40 && g.description.length < 300);
    // The migration that puts it on the shelf.
    const sql = read('prisma/migrations/20261224090000_own_game_snow_plow/migration.sql');
    assert.match(sql, /'g9k-xe-ui-tuyet', 'SHELF', 'ALL', 'REFLEX', 'LOGIC', 'DESC', true/);
    assert.match(sql, /ON CONFLICT \("gameSlug"\) DO NOTHING/);
});

test('two thumbs on a phone: the stick sits on the left, Ném and Chiêu on the right (owner 20/12/2026)', () => {
    const css = read('public/g/snow-plow.css');
    const js = read('public/g/snow-plow.js');
    // The combat buttons leave the bottom bar (it has a transform, so fixed would follow the bar).
    assert.match(js, /matchMedia\('\(pointer: coarse\)'\)\.matches\) \{\s*combatBarEl\.classList\.add\('touch-thumb-actions', 'gameplay-hud-zone'\);\s*document\.body\.appendChild\(combatBarEl\);/);
    const touch = css.slice(css.lastIndexOf('Cầm điện thoại bằng hai tay'));
    assert.match(touch, /\.joystick-zone \{\s*left: calc\(env\(safe-area-inset-left\) \+ 16px\) !important;\s*right: auto !important;/);
    assert.match(touch, /\.touch-thumb-actions \{\s*position: fixed;[^}]*right: calc\(env\(safe-area-inset-right\) \+ 16px\);/);
    // Same height as the stick in every phone layout, so both thumbs rest at the same place.
    assert.match(touch, /max-width: 768px\), \(pointer: coarse\) and \(max-height: 500px\) \{\s*\.touch-thumb-actions \{ bottom: 64px; \}/);
    assert.match(touch, /max-width: 480px\) \{\s*\.touch-thumb-actions \{ bottom: 104px; \}/);
    assert.match(touch, /width: 72px;\s*height: 72px !important;/, 'Ném is a big round thumb button');
});
