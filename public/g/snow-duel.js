/*
 * Đấu pháo tuyết (Game9K): đấu bóng tuyết theo lượt giữa hai người tuyết.
 *
 * Nguồn: chuyển từ github.com/syntblockchain/TopoTanks (commit 9212220).
 * README gốc ghi đây là bản remix một demo dựng bằng Google AI Studio
 * (Google Maps Platform). Repo gốc không có file LICENSE.
 * Ngày 17/12/2026 chủ dự án Game9K xác nhận repo syntblockchain/TopoTanks là của
 * họ và đồng ý dùng mã cho Game9K. Xem docs/nghiep-vu/24-game-ban-tuyet-noel.md.
 *
 * Giữ gần nguyên văn (chuyển từ TypeScript sang JS thuần):
 * - tạo địa hình bằng toán (generateProceduralTerrain, src/services/elevationService.ts),
 *   dựng cột độ cao, hố, đắp đất, sạt lở theo góc nghỉ (src/game/terrain.ts);
 * - đường đạn, gió, tách 5, đào, nảy-lăn, nổ, sát thương theo khoảng cách,
 *   rơi xuống hố (src/game/physics.ts, vòng lặp trong src/App.tsx);
 * - máy ngắm bằng cách thử bắn nhiều góc/lực rồi lệch theo mức (src/game/ai.ts);
 * - âm thanh tổng hợp WebAudio (src/services/audioService.ts), làm vui hơn.
 *
 * Bỏ hoặc thay:
 * - bỏ hẳn Google Maps, Elevation API, ảnh vệ tinh, khoá API: không gọi mạng;
 *   bản đồ là 4 đồi tuyết tự đặt tên;
 * - bỏ React, Vite, Tailwind, lucide: giao diện viết lại bằng HTML/JS thuần theo shell.js;
 * - xe tăng thành người tuyết, máu thành "độ ấm", nổ thành tuyết bắn tung;
 *   6 loại đạn chiến tranh thành 6 kiểu ném tuyết (chỉ giữ cơ chế);
 * - thêm chơi 2 người chung máy, camera cho màn hình dọc, chạm kéo để ngắm,
 *   hướng dẫn lồng trong lượt đầu, tạm dừng khi ẩn thẻ, báo lượt qua G9K.
 */
(function () {
    'use strict';
    var $ = function (id) { return document.getElementById(id); };
    var W = 1000, H = 650;              // toạ độ ảo của sân, như bản gốc
    var GRAVITY = 380, WIND_FACTOR = 3.6;
    var K = 1.25;                       // cỡ người tuyết so với nhân vật gốc
    var PIVOT = 35, BARREL = 26;        // ống phóng gắn ở thân người tuyết
    var BODY_Y = 30, BODY_R = 24;       // tâm và bán kính thân để tính trúng
    var LEAN = 0.35;                    // người tuyết nghiêng ít hơn độ dốc
    var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

    // ─── Đạn: 6 kiểu ném tuyết, cơ chế như 6 loại đạn gốc ─────────────────────
    var WEAPONS = [
        { id: 'ball', kind: 'plain', ammo: -1, blast: 36, dmg: 40, name: T('Bóng tuyết', 'Snowball'), note: T('vô hạn', 'unlimited') },
        { id: 'flurry', kind: 'split', ammo: 3, blast: 22, dmg: 22, name: T('Chùm bông', 'Flurry'), note: T('tách 5 trên đỉnh', 'splits in 5') },
        { id: 'roll', kind: 'bounce', ammo: 3, blast: 34, dmg: 42, name: T('Tuyết lăn', 'Roller'), note: T('nảy và lăn dốc', 'bounces and rolls') },
        { id: 'wall', kind: 'build', ammo: 3, blast: 46, dmg: 5, name: T('Đắp tường', 'Snow wall'), note: T('đắp thêm tuyết', 'adds snow') },
        { id: 'drill', kind: 'dig', ammo: 2, blast: 40, dmg: 48, name: T('Nhũ băng', 'Icicle'), note: T('đào sâu rồi bung', 'digs, then bursts') },
        { id: 'giant', kind: 'huge', ammo: 1, blast: 82, dmg: 80, name: T('Khổng lồ', 'Giant ball'), note: T('một viên, bung cực to', 'one huge burst') },
    ];
    var WBY = {};
    WEAPONS.forEach(function (w) { WBY[w.id] = w; });
    function inventory() { var o = {}; WEAPONS.forEach(function (w) { o[w.id] = w.ammo; }); return o; }

    // ─── Đồi tuyết (thay cho bản đồ thật) ────────────────────────────────────
    var HILLS = [
        { id: 'doi-thong', seed: 'doi-thong-6', type: 'hills', name: T('Đồi Thông', 'Pine Hills'), sky: ['#0b1a45', '#1d3f86', '#5b7fc9'], aurora: '#5eead4', far: ['#2a4a8f', '#1d3570'] },
        { id: 'khe-tuan-loc', type: 'canyon', name: T('Khe Tuần Lộc', 'Reindeer Gap'), sky: ['#1c1446', '#5b2a86', '#f0a3c4'], aurora: '#f9a8d4', far: ['#4b2f7a', '#362263'] },
        { id: 'ho-bang', seed: 'ho-bang-1', type: 'caldera', name: T('Hồ Băng', 'Ice Lake'), sky: ['#062a3e', '#0e5a76', '#6cc5d8'], aurora: '#a7f3d0', far: ['#145a72', '#0d465c'] },
        { id: 'dinh-gio-bac', type: 'alpine', name: T('Đỉnh Gió Bấc', 'North Wind Peak'), sky: ['#0a0f2e', '#26306e', '#8090d8'], aurora: '#c4b5fd', far: ['#323d80', '#252e66'] },
    ];

    /** generateProceduralTerrain của bản gốc: đường cong 0..1 theo kiểu đồi, hạt giống từ id. */
    function terrainProfile(hill, resolution) {
        // Hạt giống chọn sao cho với mọi hướng gió, cả hai bên đều còn đường ném tới nhau.
        var key = hill.seed || hill.id, seed = 0, i;
        for (i = 0; i < key.length; i++) seed = (seed * 31 + key.charCodeAt(i)) >>> 0;
        var out = new Array(resolution);
        for (i = 0; i < resolution; i++) {
            var t = i / (resolution - 1), curve;
            if (hill.type === 'canyon') {
                var centerDist = Math.abs(t - 0.5) * 2;
                var gorge = Math.pow(centerDist, 0.45);
                var detail = 0.08 * Math.sin(t * Math.PI * 14 + seed) + 0.04 * Math.cos(t * Math.PI * 28 + seed * 2);
                curve = gorge * 0.85 + detail + 0.1;
            } else if (hill.type === 'caldera') {
                var rim = Math.sin(t * Math.PI) * 0.7;
                var caldera = Math.abs(t - 0.5) < 0.25 ? -0.35 * Math.cos(((t - 0.5) / 0.25) * (Math.PI / 2)) : 0;
                curve = Math.max(0.1, rim + caldera + 0.05 * Math.sin(t * Math.PI * 20 + seed) + 0.2);
            } else if (hill.type === 'alpine') {
                var slope = Math.pow(t, 1.4);
                var jagged = 0.18 * Math.sin(t * Math.PI * 7 + seed) + 0.1 * Math.sin(t * Math.PI * 17 + seed * 3) + 0.05 * Math.cos(t * Math.PI * 33);
                curve = slope * 0.75 + jagged + 0.2;
            } else {
                curve = 0.5 + 0.35 * Math.sin(t * Math.PI * 2 + (seed % 10)) + 0.2 * Math.cos(t * Math.PI * 5 + ((seed >> 2) % 10)) + 0.08 * Math.sin(t * Math.PI * 11 + ((seed >> 4) % 10));
            }
            out[i] = Math.max(0.05, Math.min(0.95, curve));
        }
        return out;
    }

    /** initHeightfieldFromProfile: một cột độ cao (y màn hình) cho mỗi x trong 0..W-1. */
    function heightfield(profile) {
        var top = 120, bottom = 80, range = H - top - bottom, n = profile.length, h = new Array(W);
        for (var x = 0; x < W; x++) {
            var idx = (x / (W - 1)) * (n - 1), lo = Math.floor(idx), hi = Math.min(n - 1, lo + 1), f = idx - lo;
            h[x] = Math.round(H - bottom - ((1 - f) * profile[lo] + f * profile[hi]) * range);
        }
        return h;
    }
    function groundAt(x, h) {
        var cx = Math.max(0, Math.min(h.length - 1, x)), lo = Math.floor(cx), hi = Math.min(h.length - 1, lo + 1), f = cx - lo;
        return (1 - f) * h[lo] + f * h[hi];
    }
    function slopeAt(x, h) { return Math.atan2(groundAt(x + 10, h) - groundAt(x - 10, h), 20); }
    function crater(cx, cy, r, h) {
        for (var x = Math.max(0, Math.floor(cx - r)); x <= Math.min(h.length - 1, Math.ceil(cx + r)); x++) {
            var dx = x - cx;
            if (dx * dx < r * r) {
                var bottomY = cy + Math.sqrt(r * r - dx * dx);
                if (h[x] < bottomY) h[x] = Math.min(H - 20, Math.max(h[x], bottomY));
            }
        }
    }
    function mound(cx, r, h) {
        for (var x = Math.max(0, Math.floor(cx - r)); x <= Math.min(h.length - 1, Math.ceil(cx + r)); x++) {
            var dx = x - cx;
            if (dx * dx < r * r) h[x] = Math.max(80, h[x] - Math.sqrt(r * r - dx * dx) * 0.8);
        }
    }
    /** stabilizeTerrainSlopes: tuyết dốc quá góc nghỉ thì sạt sang cột thấp hơn. */
    function settle(h, maxSlope, passes) {
        for (var pass = 0; pass < passes; pass++) {
            var fwd = pass % 2 === 0, start = fwd ? 0 : h.length - 2, end = fwd ? h.length - 1 : -1, step = fwd ? 1 : -1;
            for (var i = start; i !== end; i += step) {
                var diff = h[i + 1] - h[i];
                if (Math.abs(diff) > maxSlope) {
                    var ex = (Math.abs(diff) - maxSlope) * 0.38;
                    if (diff > 0) { h[i] += ex; h[i + 1] -= ex; } else { h[i] -= ex; h[i + 1] += ex; }
                }
            }
        }
    }
    function gentleSpot(frac, h, range) {
        var c = Math.round(frac * h.length), best = c, min = Infinity;
        for (var x = Math.max(20, c - range); x <= Math.min(h.length - 21, c + range); x++) {
            var s = Math.abs(h[x + 5] - h[x - 5]);
            if (s < min) { min = s; best = x; }
        }
        return best;
    }

    // ─── Đường bay ───────────────────────────────────────────────────────────
    function launchVelocity(angle, power) {
        var rad = angle * Math.PI / 180, speed = 120 + power / 100 * 580;
        return { vx: speed * Math.cos(rad), vy: -speed * Math.sin(rad) };
    }
    function pivotOf(p) { return { x: p.x + PIVOT * Math.sin(p.tilt), y: p.y - PIVOT * Math.cos(p.tilt) }; }
    function muzzleOf(p) {
        var pv = pivotOf(p), rad = -p.angle * Math.PI / 180;
        return { x: pv.x + Math.cos(rad) * BARREL, y: pv.y + Math.sin(rad) * BARREL };
    }

    // ─── Máy ngắm (ai.ts) ────────────────────────────────────────────────────
    var LEVELS = [
        { id: 'easy', name: T('Dễ', 'Easy'), steps: [9, 7], fine: 0, jitter: [14, 18], base: 500 },
        { id: 'medium', name: T('Vừa', 'Medium'), steps: [9, 7], fine: 2, jitter: [5, 7], base: 1000 },
        { id: 'hard', name: T('Khó', 'Hard'), steps: [15, 12], fine: 1, jitter: [1.5, 2.5], base: 1500 },
    ];
    /** Khoảng cách từ chỗ quả tuyết chạm đất (hay chạm người) tới chân đối thủ. */
    function landing(angle, power, sx, sy, wind, h, foe) {
        // Game9K: bước 1/60 giây như vòng lặp thật (gốc 0,04 giây lệch nhiều với cú ném cao).
        var v = launchVelocity(angle, power), vx = v.vx, vy = v.vy, x = sx, y = sy, dt = 1 / 60;
        for (var i = 0; i < 720; i++) {
            vx += wind * WIND_FACTOR * dt; vy += GRAVITY * dt; x += vx * dt; y += vy * dt;
            if (Math.hypot(x - foe.x, y - (foe.y - BODY_Y)) <= BODY_R) return 0;
            if (x < -100 || x > W + 100) return 9999;
            if (x >= 0 && x < h.length && y >= groundAt(x, h)) return Math.hypot(x - foe.x, y - foe.y);
        }
        return 9999;
    }
    function aiShot(me, foe, wind, h, level) {
        var left = foe.x < me.x, minA = left ? 100 : 20, maxA = left ? 165 : 80;
        var bestA = left ? 135 : 45, bestP = 55, bestD = Infinity, L = LEVELS[level];
        function tryShot(ta, tp) {
            var m = muzzleOf({ x: me.x, y: me.y, tilt: me.tilt, angle: ta });
            // Game9K: đo theo hai chiều, để cú chạm vách đồi trước mặt không bị coi là gần.
            var d = landing(ta, tp, m.x, m.y, wind, h, foe);
            if (d < bestD) { bestD = d; bestA = ta; bestP = tp; }
        }
        for (var a = 0; a < L.steps[0]; a++) {
            for (var q = 0; q < L.steps[1]; q++) tryShot(minA + a / (L.steps[0] - 1) * (maxA - minA), 35 + q / (L.steps[1] - 1) * 60);
        }
        // Game9K thêm: mức Vừa/Khó dò tinh quanh cú tốt nhất, lực tới 100 (đồi cao giữa hai bên làm lưới gốc hụt).
        if (L.fine) {
            var a0 = bestA, p0 = bestP;
            for (var da = -6; da <= 6; da += L.fine) for (var dp = -12; dp <= 12; dp += 1.5 * L.fine) tryShot(a0 + da, Math.min(100, Math.max(15, p0 + dp)));
            if (bestD > 40) for (a = 0; a <= 20; a++) for (q = 0; q <= 6; q++) tryShot(minA + a / 20 * (maxA - minA), 88 + q * 2);
        }
        var angle = Math.max(5, Math.min(175, Math.round(bestA + (Math.random() - 0.5) * L.jitter[0])));
        var power = Math.max(15, Math.min(100, Math.round(bestP + (Math.random() - 0.5) * L.jitter[1])));
        var inv = me.inv, dist = Math.abs(foe.x - me.x), weapon = 'ball';
        if (inv.giant > 0 && foe.health > 45 && Math.random() < 0.35) weapon = 'giant';
        else if (inv.flurry > 0 && dist > 400 && Math.random() < 0.4) weapon = 'flurry';
        else if (inv.drill > 0 && Math.random() < 0.3) weapon = 'drill';
        else if (inv.roll > 0 && Math.random() < 0.3) weapon = 'roll';
        return { angle: angle, power: power, weapon: weapon };
    }

    // ─── Âm thanh (audioService.ts, vui hơn) ─────────────────────────────────
    var ac = null;
    function audio() {
        if (!FX.soundOn() || document.hidden) return null;
        if (!ac && (window.AudioContext || window.webkitAudioContext)) {
            try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ac = null; }
        }
        if (ac && ac.state === 'suspended') ac.resume();
        return ac;
    }
    document.addEventListener('visibilitychange', function () { if (ac) { if (document.hidden) ac.suspend(); else ac.resume(); } });
    function tone(freq, to, dur, type, vol, delay) {
        var c = audio(); if (!c) return;
        var t = c.currentTime + (delay || 0), o = c.createOscillator(), g = c.createGain();
        o.type = type; o.frequency.setValueAtTime(freq, t);
        if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + dur + 0.02);
    }
    var noiseBuf = null;
    function noise(dur, freq, vol, kind, delay) {
        var c = audio(); if (!c) return;
        if (!noiseBuf) {
            noiseBuf = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
            var d = noiseBuf.getChannelData(0);
            for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        }
        var t = c.currentTime + (delay || 0), s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
        s.buffer = noiseBuf; f.type = kind || 'lowpass'; f.frequency.setValueAtTime(freq, t);
        f.frequency.exponentialRampToValueAtTime(Math.max(80, freq * 0.25), t + dur);
        g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        s.connect(f); f.connect(g); g.connect(c.destination); s.start(t); s.stop(t + dur + 0.02);
    }
    var SFX = {
        fire: function (kind) { noise(0.22, 2400, 0.35, 'bandpass'); tone(kind === 'huge' ? 260 : 420, 140, 0.2, 'triangle', 0.25); },
        puff: function (r, kind) {
            var big = kind === 'huge' || r > 60;
            noise(big ? 0.9 : 0.4, big ? 1400 : 2600, big ? 0.6 : 0.4, 'lowpass');
            tone(big ? 160 : 240, 60, big ? 0.5 : 0.22, 'sine', 0.3);
            if (big) [784, 988, 1175].forEach(function (f, i) { tone(f, 0, 0.25, 'triangle', 0.08, 0.15 + i * 0.07); });
        },
        split: function () { [1319, 1568, 1760, 2093].forEach(function (f, i) { tone(f, 0, 0.18, 'sine', 0.12, i * 0.04); }); },
        bounce: function () { tone(280, 620, 0.14, 'sine', 0.22); },
        dig: function () { noise(0.3, 900, 0.3, 'bandpass'); tone(900, 300, 0.25, 'triangle', 0.08); },
        wall: function () { noise(0.5, 700, 0.35, 'lowpass'); tone(200, 120, 0.3, 'sine', 0.2); },
        hit: function () { for (var i = 0; i < 4; i++) tone(180 + (i % 2) * 40, 0, 0.07, 'square', 0.06, i * 0.06); },
        slide: function () { noise(0.35, 1800, 0.25, 'highpass'); },
        tick: function () { tone(880, 0, 0.04, 'triangle', 0.08); },
        win: function () { [523, 659, 784, 1047, 784, 1047].forEach(function (f, i) { tone(f, 0, 0.18, 'triangle', 0.16, i * 0.11); tone(f * 2, 0, 0.12, 'sine', 0.05, i * 0.11); }); },
        lose: function () { [494, 440, 392, 330].forEach(function (f, i) { tone(f, 0, 0.22, 'triangle', 0.14, i * 0.16); }); },
    };

    // ─── Trạng thái ──────────────────────────────────────────────────────────
    var field = $('field'), cv = $('cv'), ctx = cv.getContext('2d');
    var mode = 1;          // 0,1,2: chơi với máy theo mức; 3: hai người chung máy
    var hillIdx = 0;
    var G = null;          // ván đang chơi
    var firstMatch = true; // hướng dẫn lồng trong ván đầu của trang
    var flakes = [];

    function makePlayer(i, name, isAi) {
        return {
            i: i, name: name, isAi: isAi, color: i === 0 ? '#ef4444' : '#22c55e', dark: i === 0 ? '#b91c1c' : '#15803d',
            health: 100, angle: i === 0 ? 45 : 135, power: 60, x: 0, y: 0, tilt: 0, weapon: 'ball', inv: inventory(),
            assists: 3, shots: 0, dealt: 0, shiver: 0, blink: Math.random() * 3,
        };
    }
    function newMatch(preview) {
        var hill = HILLS[hillIdx], h = heightfield(terrainProfile(hill, 200));
        settle(h, 2.2, 5);
        var vsAi = mode < 3;
        var p1 = makePlayer(0, vsAi ? T('Bạn', 'You') : T('Đỏ', 'Red'), false);
        var p2 = makePlayer(1, vsAi ? T('Máy', 'CPU') + ' · ' + LEVELS[mode].name : T('Xanh', 'Green'), vsAi);
        // Như bản gốc: hai bên đứng ở 12% và 88% chiều ngang, chỗ ít dốc nhất gần đó.
        [[p1, 0.16 / 1.32], [p2, 1.16 / 1.32]].forEach(function (pair) {
            var p = pair[0];
            p.x = gentleSpot(pair[1], h, 15); p.y = groundAt(p.x, h); p.tilt = slopeAt(p.x, h) * LEAN;
        });
        G = {
            hill: hill, h: h, players: [p1, p2], active: 0, turn: 1, wind: Math.round(Math.random() * 70 - 35),
            status: preview ? 'preview' : 'aiming', proj: [], booms: [], parts: [], texts: [], shake: 0,
            aiT: 0, aiPlan: null, overT: 0, assist: false, camX: W / 2, trees: treesFor(h, p1.x, p2.x), t: 0, humanTurns: 0, tutorial: !preview && firstMatch,
        };
        if (G.tutorial) G.wind = Math.round(Math.random() * 10 - 5); // lượt đầu gió nhẹ
        drawBackground();
        syncHud(); syncControls();
    }
    function treesFor(h, a, b) {
        var xs = [40, 230, 330, 470, 610, 700, 800, 975], out = [];
        xs.forEach(function (x, k) { if (Math.abs(x - a) > 60 && Math.abs(x - b) > 60) out.push({ x: x, s: 0.75 + (k % 3) * 0.2, lit: k % 2 === 0 }); });
        return out;
    }
    function me() { return G.players[G.active]; }
    function foe() { return G.players[1 - G.active]; }
    function humanTurn() { return G && G.status === 'aiming' && !me().isAi; }

    // ─── Ném ─────────────────────────────────────────────────────────────────
    function fire() {
        if (!humanTurn() && !(G && G.status === 'aiming' && me().isAi)) return;
        var p = me(), w = WBY[p.weapon];
        if (p.inv[w.id] === 0) return;
        if (p.inv[w.id] > 0) p.inv[w.id]--;
        p.shots++;
        if (G.assist) { p.assists = Math.max(0, p.assists - 1); G.assist = false; }
        var m = muzzleOf(p), v = launchVelocity(p.angle, p.power);
        G.proj = [{ x: m.x, y: m.y, vx: v.vx, vy: v.vy, w: w, owner: p.i, trail: [], age: 0, bounces: w.kind === 'bounce' ? 3 : 0, spin: 0 }];
        G.status = 'firing';
        SFX.fire(w.kind);
        puffAt(m.x, m.y, 6, 60, 0.3);
        hideTip();
        syncControls();
    }

    function detonate(x, y, w, owner) {
        var isWall = w.kind === 'build', big = w.kind === 'huge';
        SFX.puff(w.blast, w.kind);
        G.booms.push({ x: x, y: y, r: w.blast, t: 0, dur: big ? 1.3 : 0.6, kind: isWall ? 'wall' : big ? 'giant' : 'puff' });
        // Tuyết bắn tung: cục tuyết rơi theo trọng lực, lấp lánh, khói tuyết.
        var n = calm ? 8 : big ? 90 : w.blast > 40 ? 45 : 28;
        for (var i = 0; i < n; i++) {
            var a = Math.random() * Math.PI * 2, sp = 40 + Math.random() * w.blast * 3.5, life = 0.5 + Math.random() * 0.8;
            var r = Math.random();
            G.parts.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60, life: life, max: life, size: 2 + Math.random() * 4.5,
                type: r < 0.25 ? 'spark' : r < 0.75 ? 'chunk' : 'mist', color: r < 0.25 ? (big ? '#fde68a' : '#e0f2fe') : r < 0.5 ? '#ffffff' : '#cfe6ff' });
        }
        if (isWall) { mound(x, w.blast, G.h); SFX.wall(); } else crater(x, y, w.blast, G.h);
        G.shake = Math.max(G.shake, w.blast > 60 ? 1 : w.blast > 35 ? 0.5 : 0.25);
        G.players.forEach(function (p) {
            var dist = Math.hypot(p.x - x, p.y - BODY_Y - y), reach = w.blast + BODY_R;
            if (dist <= reach) {
                var dmg = Math.max(5, Math.round(w.dmg * (1 - dist / reach)));
                hurt(p, dmg, owner === p.i ? T('Tự trúng', 'Oops') + ' −' + dmg : '−' + dmg, owner === p.i ? '#fca5a5' : '#fde68a');
                if (owner !== p.i) G.players[owner].dealt += dmg;
            }
        });
    }
    function hurt(p, dmg, text, color) {
        var before = p.health;
        p.health = Math.max(0, p.health - dmg);
        p.shiver = 0.7;
        G.texts.push({ x: p.x, y: p.y - 112, text: (before > 0 && p.health === 0 ? T('Lạnh cóng! ', 'Frozen! ') : 'Brrr ') + text, color: color, life: 1.4, vy: -40 });
        SFX.hit();
        var card = $('pl' + (p.i + 1));
        card.classList.remove('hit'); void card.offsetWidth; card.classList.add('hit');
        syncHud();
    }
    function puffAt(x, y, n, speed, life) {
        for (var i = 0; i < (calm ? 2 : n); i++) {
            var a = Math.random() * Math.PI * 2;
            G.parts.push({ x: x, y: y, vx: Math.cos(a) * speed * Math.random(), vy: Math.sin(a) * speed * Math.random() - 20, life: life, max: life, size: 2 + Math.random() * 3, type: 'mist', color: '#ffffff' });
        }
    }

    /** stepPhysics của bản gốc: tách, đào, nảy-lăn, trúng giữa không, chạm đất. */
    function stepProjectiles(dt) {
        var keep = [];
        G.proj.forEach(function (p) {
            p.age += dt; p.spin += dt * 8;
            if (p.digging) {
                p.x += p.vx * dt * 0.4; p.y += p.vy * dt * 0.4; p.dig--;
                if (Math.random() < 0.5) G.parts.push({ x: p.x, y: p.y, vx: (Math.random() - 0.5) * 40, vy: -20 - Math.random() * 60, life: 0.35, max: 0.35, color: '#a5f3fc', size: 3, type: 'chunk' });
                if (p.dig <= 0) detonate(p.x, p.y, p.w, p.owner); else keep.push(p);
                return;
            }
            if (p.w.kind === 'split' && !p.child && !p.split && p.vy >= -30 && p.age > 0.3) {
                p.split = true; SFX.split();
                for (var i = 0; i < 5; i++) {
                    var s = (-25 + i * 12.5) * Math.PI / 180;
                    keep.push({ x: p.x, y: p.y, vx: p.vx * 0.85 + Math.sin(s) * 60, vy: p.vy * 0.85 + Math.cos(s) * 40, w: p.w, owner: p.owner, child: true, trail: [], age: 0, bounces: 0, spin: i });
                }
                for (var j = 0; j < (calm ? 4 : 18); j++) G.parts.push({ x: p.x, y: p.y, vx: (Math.random() - 0.5) * 120, vy: (Math.random() - 0.5) * 120, life: 0.5, max: 0.5, color: '#e0f2fe', size: 3, type: 'spark' });
                return;
            }
            p.vx += G.wind * WIND_FACTOR * dt; p.vy += GRAVITY * dt;
            p.x += p.vx * dt; p.y += p.vy * dt;
            p.trail.push({ x: p.x, y: p.y }); if (p.trail.length > 22) p.trail.shift();
            var w = p.child ? { kind: 'split', blast: 22, dmg: 22 } : p.w;
            for (var k = 0; k < 2; k++) {
                var pl = G.players[k];
                if (pl.i === p.owner && p.age < 0.18) continue;
                if (Math.hypot(p.x - pl.x, p.y - (pl.y - BODY_Y)) <= BODY_R) { detonate(p.x, p.y, w, p.owner); return; }
            }
            if (p.x < -100 || p.x > W + 100 || p.y > H + 150) return; // bay khỏi sân
            if (p.x >= 0 && p.x < G.h.length) {
                var gy = groundAt(p.x, G.h);
                if (p.y >= gy) {
                    if (w.kind === 'dig') {
                        p.digging = true; p.dig = 14; p.vx *= 0.4; p.vy = Math.max(80, Math.abs(p.vy) * 0.5);
                        SFX.dig(); keep.push(p); return;
                    }
                    if (w.kind === 'bounce' && p.bounces > 0) {
                        p.bounces--;
                        var a = slopeAt(p.x, G.h), nx = Math.sin(a), ny = -Math.cos(a), vn = p.vx * nx + p.vy * ny;
                        var tx = p.vx - vn * nx, ty = p.vy - vn * ny, f = vn < 0 ? -0.65 : 0.65;
                        p.vx = tx * 0.82 + vn * nx * f + nx * 20; p.vy = ty * 0.82 + vn * ny * f + ny * 40;
                        p.x += nx * 4; p.y = gy - 4;
                        SFX.bounce(); puffAt(p.x, p.y, 8, 80, 0.3);
                        keep.push(p); return;
                    }
                    detonate(p.x, gy, w, p.owner);
                    return;
                }
            }
            keep.push(p);
        });
        G.proj = keep;
    }

    /** Người tuyết trượt xuống hố hay được đắp lên (vòng lặp trong App.tsx). */
    function settlePlayers() {
        var still = true;
        G.players.forEach(function (p) {
            var gy = groundAt(p.x, G.h), drop = gy - p.y, tilt = slopeAt(p.x, G.h) * LEAN;
            if (drop > 1) {
                still = false;
                var next = p.y + Math.min(drop, Math.max(4, drop * 0.35 + 2));
                if (drop > 38 && next >= gy - 2) {
                    var fall = Math.round((drop - 38) * 0.75);
                    SFX.slide();
                    if (fall > 0) hurt(p, fall, T('Trượt', 'Slide') + ' −' + fall, '#fca5a5');
                }
                p.y = next;
            } else if (drop < -1) {
                still = false;
                p.y = Math.max(gy, p.y + drop * 0.4);
            }
            p.tilt += (tilt - p.tilt) * 0.3;
        });
        return still;
    }

    function endOfShot() {
        var a = G.players[0].health <= 0, b = G.players[1].health <= 0;
        if (a || b) {
            G.status = 'over'; G.overT = 0; G.result = a && b ? 'draw' : a ? 1 : 0;
            finishSoon();
            if (mode < 3 && G.result !== 0) SFX.lose(); else SFX.win();
            if (G.result !== 'draw' && (mode === 3 || G.result === 0)) FX.confetti();
            syncControls();
            return;
        }
        G.active = 1 - G.active;
        if (G.active === 0) G.turn++;
        G.assist = false;
        G.players.forEach(function (p) { if (p.inv[p.weapon] === 0) p.weapon = 'ball'; });
        G.wind = Math.max(-50, Math.min(50, G.wind + Math.round(Math.random() * 24 - 12)));
        G.status = 'aiming'; G.aiT = 0; G.aiPlan = null;
        if (!me().isAi) G.humanTurns++;
        syncHud(); syncControls(); tutorialStep();
    }

    function finish() {
        var p1 = G.players[0], p2 = G.players[1], L = LEVELS[mode] || LEVELS[0];
        var heading, text, score;
        if (mode === 3) {
            heading = G.result === 'draw' ? T('Hoà! Cả hai lạnh cóng', 'Draw! Both frozen') : T('Người tuyết ', 'Snowman ') + G.players[G.result].name + T(' thắng!', ' wins!');
            text = T('Chơi 2 người không tính điểm kỷ lục.', 'Two-player games are not scored.');
            round.end(undefined, { heading: heading, text: text, chip: false, silent: true }); // 2 người: không XP, không kỷ lục; Chip không chọn phe
        } else {
            if (G.result === 0) {
                // Thắng: nền theo mức + 5 × độ ấm còn lại + 30 × số lượt ném dưới 15.
                score = L.base + 5 * p1.health + 30 * Math.max(0, 15 - p1.shots);
                heading = T('Bạn thắng! 🎉', 'You win! 🎉');
                text = T('Máy ', 'CPU ') + L.name + T(' · còn ấm ', ' · warmth ') + p1.health + T(' · ', ' · ') + p1.shots + T(' lần ném', ' throws');
            } else if (G.result === 'draw') {
                score = 250;
                heading = T('Hoà! Cả hai lạnh cóng', 'Draw! Both frozen');
                text = T('Hoà được 250 điểm.', 'A draw scores 250.');
            } else {
                // Thua: điểm là độ lạnh bạn đã gây cho máy (0–99), luôn dưới điểm thắng.
                score = Math.min(99, p1.dealt);
                heading = T('Bạn bị lạnh cóng 🥶', 'You got frozen 🥶');
                text = T('Điểm là độ lạnh bạn gây cho máy. Thử lại nhé!', 'Score is the chill you dealt. Try again!');
            }
            round.end(score, { heading: heading, text: text, won: G.result === 0, chipKey: 'm' + mode });
        }
        firstMatch = false;
        dressCover(false);
    }

    // ─── Máy chơi ────────────────────────────────────────────────────────────
    function aiThink(dt) {
        var p = me();
        G.aiT += dt;
        if (!G.aiPlan && G.aiT > 0.45) {
            G.aiPlan = aiShot(p, foe(), G.wind, G.h, mode);
            G.aiFrom = { angle: p.angle, power: p.power };
            p.weapon = G.aiPlan.weapon;
            syncControls();
        }
        if (G.aiPlan) {
            var k = Math.min(1, (G.aiT - 0.45) / 0.6), e = 1 - Math.pow(1 - k, 3);
            p.angle = Math.round(G.aiFrom.angle + (G.aiPlan.angle - G.aiFrom.angle) * e);
            p.power = Math.round(G.aiFrom.power + (G.aiPlan.power - G.aiFrom.power) * e);
            syncAim();
            if (G.aiT > 1.3) fire();
        }
    }

    // ─── Vòng lặp: chỉ chạy khi thẻ đang hiện ────────────────────────────────
    var last = 0, raf = 0;
    function frame(now) {
        raf = 0;
        if (document.hidden) return;
        var dt = Math.min(0.05, (now - last) / 1000 || 0.016);
        last = now;
        // Một lỗi trong một khung hình không được làm đứng cả trận: vòng lặp luôn chạy tiếp,
        // lỗi vẫn được báo (g9k.js bắt lỗi qua window 'error').
        try {
            if (G) update(dt);
            render(dt);
        } catch (e) {
            setTimeout(function () { throw e; });
        }
        raf = requestAnimationFrame(frame);
    }
    function wake() { if (!raf && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } }
    document.addEventListener('visibilitychange', wake);

    function update(dt) {
        G.t += dt;
        if (G.status === 'preview') return;
        if (G.status === 'aiming' && me().isAi) aiThink(dt);
        if (G.proj.length) stepProjectiles(dt);
        if (G.booms.length || G.proj.length) settle(G.h, 1.6, 2);
        var still = settlePlayers();
        G.booms = G.booms.filter(function (b) { b.t += dt / b.dur; return b.t < 1; });
        G.parts = G.parts.filter(function (p) {
            p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt;
            if (p.type === 'chunk') p.vy += GRAVITY * 0.8 * dt; else { p.vx *= 0.96; p.vy *= 0.96; }
            if (p.type === 'chunk' && p.y > groundAt(p.x, G.h) && p.life > 0.12) p.life = 0.12;
            return p.life > 0;
        });
        if (G.parts.length > 260) G.parts.splice(0, G.parts.length - 260);
        G.texts = G.texts.filter(function (t) { t.life -= dt; t.y += t.vy * dt; return t.life > 0; });
        G.shake = Math.max(0, G.shake - dt * 2.8);
        G.players.forEach(function (p) { p.shiver = Math.max(0, p.shiver - dt); });
        if (G.status === 'firing') G.firingT = (G.firingT || 0) + dt; else G.firingT = 0;
        if (G.status === 'firing' && !G.proj.length && !G.booms.length && still) {
            settle(G.h, 1.6, 6);
            endOfShot();
        } else if (G.status === 'firing' && G.firingT > 12) {
            // Lưới an toàn: một lượt ném không bao giờ kéo dài quá 12 giây.
            G.proj = []; G.booms = [];
            settle(G.h, 1.6, 6);
            endOfShot();
        } else if (G.status === 'aiming' && still && (G.players[0].health <= 0 || G.players[1].health <= 0)) {
            // Người tuyết lạnh cóng giữa lượt ngắm (trượt dốc sau khi tuyết sạt): trận kết thúc ngay.
            endOfShot();
        }
        if (G.status === 'over') {
            G.overT += dt;
            if (G.overT > 1.6 && round.playing()) finish();
        }
    }
    // Màn kết thúc hiện cả khi khung hình bị trình duyệt dừng (thẻ ẩn, toàn màn hình, máy yếu).
    function finishSoon() {
        var match = G;
        setTimeout(function () { if (G === match && G.status === 'over' && round.playing()) finish(); }, 2400);
    }

    // ─── Vẽ ──────────────────────────────────────────────────────────────────
    var DPR = 1, CW = 1, CH = 1, S = 1, offY = 0, bg = document.createElement('canvas'), bgx = bg.getContext('2d');
    function resize() {
        var r = field.getBoundingClientRect();
        CW = Math.max(1, r.width); CH = Math.max(1, r.height);
        DPR = Math.min(2, window.devicePixelRatio || 1);
        cv.width = Math.round(CW * DPR); cv.height = Math.round(CH * DPR);
        // Thấy trọn chiều cao sân; trên màn dọc thấy ít nhất 880/1000 chiều ngang, camera đi theo quả tuyết.
        S = Math.min(CH / H, CW / 880);
        offY = CH - H * S;
        flakes = [];
        var n = calm ? 0 : Math.round(Math.min(110, CW * CH / 9000));
        for (var i = 0; i < n; i++) flakes.push({ x: Math.random() * CW, y: Math.random() * CH, r: 0.8 + Math.random() * 2.2, v: 18 + Math.random() * 30, ph: Math.random() * 6 });
        if (G) drawBackground();
        render(0);
    }
    function viewW() { return CW / S; }
    function toScreen(x, y) { return { x: CW / 2 + (x - G.camX) * S, y: offY + y * S }; }
    function toWorld(cx, cy) { return { x: G.camX + (cx - CW / 2) / S, y: (cy - offY) / S }; }

    /** Trời, trăng, cực quang, núi xa và rừng thông: vẽ sẵn mỗi lần đổi cỡ. */
    function drawBackground() {
        if (!G) return;
        bg.width = cv.width; bg.height = cv.height;
        var c = bgx, hill = G.hill, gy = offY + H * 0.62 * S;
        c.setTransform(DPR, 0, 0, DPR, 0, 0);
        var g = c.createLinearGradient(0, 0, 0, CH);
        g.addColorStop(0, hill.sky[0]); g.addColorStop(0.55, hill.sky[1]); g.addColorStop(1, hill.sky[2]);
        c.fillStyle = g; c.fillRect(0, 0, CW, CH);
        // Sao
        for (var s = 0; s < 70; s++) {
            var sx = (s * 137.5) % CW, sy = (s * 73.1) % Math.max(40, gy * 0.8);
            c.globalAlpha = 0.35 + (s % 5) * 0.12; c.fillStyle = '#fff';
            c.beginPath(); c.arc(sx, sy, s % 7 === 0 ? 1.6 : 0.9, 0, 7); c.fill();
        }
        c.globalAlpha = 1;
        // Cực quang mềm
        c.save();
        c.globalAlpha = 0.22;
        for (var a = 0; a < 3; a++) {
            var ag = c.createLinearGradient(0, gy * 0.15, 0, gy * 0.6);
            ag.addColorStop(0, 'rgba(0,0,0,0)'); ag.addColorStop(0.5, hill.aurora); ag.addColorStop(1, 'rgba(0,0,0,0)');
            c.fillStyle = ag; c.beginPath();
            c.moveTo(0, gy * (0.3 + a * 0.08));
            for (var x = 0; x <= CW; x += 20) c.lineTo(x, gy * (0.28 + a * 0.08) + Math.sin(x / CW * 6 + a * 1.7) * gy * 0.08);
            for (x = CW; x >= 0; x -= 20) c.lineTo(x, gy * (0.42 + a * 0.08) + Math.sin(x / CW * 5 + a) * gy * 0.06);
            c.fill();
        }
        c.restore();
        // Trăng
        var mr = Math.max(16, 30 * Math.min(1.4, S * 1.2)), mx = CW * 0.72, my = Math.max(mr + 10, offY + 120 * S - mr * 1.8);
        var mg = c.createRadialGradient(mx, my, mr * 0.4, mx, my, mr * 3);
        mg.addColorStop(0, 'rgba(255,250,230,.35)'); mg.addColorStop(1, 'rgba(255,250,230,0)');
        c.fillStyle = mg; c.fillRect(mx - mr * 3, my - mr * 3, mr * 6, mr * 6);
        c.fillStyle = '#fff8e1'; c.beginPath(); c.arc(mx, my, mr, 0, 7); c.fill();
        c.fillStyle = 'rgba(230,220,190,.5)'; c.beginPath(); c.arc(mx - mr * 0.3, my - mr * 0.2, mr * 0.22, 0, 7); c.arc(mx + mr * 0.35, my + mr * 0.25, mr * 0.15, 0, 7); c.fill();
        // Hai lớp đồi xa có rừng thông
        [[0, 0.5, 70, 3, 0.9], [1, 0.58, 50, 5, 0.75]].forEach(function (L) {
            var base = offY + H * L[1] * S, amp = L[2] * S;
            c.fillStyle = hill.far[L[0]];
            c.beginPath(); c.moveTo(0, CH);
            for (var x = 0; x <= CW + 20; x += 16) c.lineTo(x, base + Math.sin(x / CW * Math.PI * L[3] + L[0]) * amp + Math.cos(x / CW * 9) * amp * 0.3);
            c.lineTo(CW, CH); c.closePath(); c.fill();
            for (var t = 0; t < CW; t += 26 * Math.max(0.6, S) + (t % 3) * 4) {
                var ty = base + Math.sin(t / CW * Math.PI * L[3] + L[0]) * amp + Math.cos(t / CW * 9) * amp * 0.3, th = (16 + (t * 7) % 14) * S * L[4];
                c.beginPath(); c.moveTo(t, ty - th); c.lineTo(t - th * 0.32, ty + 2); c.lineTo(t + th * 0.32, ty + 2); c.closePath(); c.fill();
                c.fillStyle = 'rgba(255,255,255,.35)';
                c.beginPath(); c.moveTo(t, ty - th); c.lineTo(t - th * 0.12, ty - th * 0.62); c.lineTo(t + th * 0.12, ty - th * 0.62); c.closePath(); c.fill();
                c.fillStyle = hill.far[L[0]];
            }
        });
    }

    function render(dt) {
        if (!G) return;
        var c = ctx;
        // Camera: giữa hai người tuyết khi ngắm, theo quả tuyết khi bay.
        var vw = viewW(), target = W / 2;
        if (vw < W) {
            if (G.proj.length) target = G.proj[0].x;
            else if (G.booms.length) target = G.booms[0].x;
            else target = (G.players[0].x + G.players[1].x) / 2;
            target = Math.max(vw / 2 - 30, Math.min(W - vw / 2 + 30, target));
        }
        G.camX += (target - G.camX) * Math.min(1, dt * 4 || 1);
        c.setTransform(1, 0, 0, 1, 0, 0);
        c.drawImage(bg, 0, 0);
        var sx = 0, sy = 0;
        if (G.shake > 0 && !calm) { sx = (Math.random() - 0.5) * G.shake * 12 * S; sy = (Math.random() - 0.5) * G.shake * 12 * S; }
        c.setTransform(DPR * S, 0, 0, DPR * S, DPR * (CW / 2 - G.camX * S + sx), DPR * (offY + sy));
        drawTerrain(c);
        G.trees.forEach(function (t) { drawTree(c, t); });
        if (humanTurn()) drawAim(c, me());
        G.players.forEach(function (p) { drawSnowman(c, p, p.i === G.active && G.status !== 'over' && G.status !== 'preview'); });
        G.proj.forEach(function (p) { drawBall(c, p); });
        G.parts.forEach(function (p) { drawPart(c, p); });
        G.booms.forEach(function (b) { drawBoom(c, b); });
        G.texts.forEach(function (t) { drawText(c, t); });
        // Tuyết rơi theo gió (toạ độ màn hình)
        c.setTransform(DPR, 0, 0, DPR, 0, 0);
        c.fillStyle = '#fff';
        flakes.forEach(function (f) {
            f.y += f.v * dt; f.x += (G.wind * 0.8 + Math.sin(G.t * 1.5 + f.ph) * 10) * dt;
            if (f.y > CH) { f.y = -4; f.x = Math.random() * CW; }
            if (f.x > CW + 4) f.x = -4; else if (f.x < -4) f.x = CW + 4;
            c.globalAlpha = 0.45 + f.r * 0.2; c.beginPath(); c.arc(f.x, f.y, f.r, 0, 7); c.fill();
        });
        c.globalAlpha = 1;
        placeTip();
    }

    var terrainGrad = null;
    function drawTerrain(c) {
        var h = G.h, vw = viewW(), x0 = Math.floor(G.camX - vw / 2 - 20), x1 = Math.ceil(G.camX + vw / 2 + 20);
        if (!terrainGrad) {
            terrainGrad = c.createLinearGradient(0, 150, 0, H);
            terrainGrad.addColorStop(0, '#9ec5ec'); terrainGrad.addColorStop(0.25, '#6d93cf'); terrainGrad.addColorStop(0.6, '#3e5a9c'); terrainGrad.addColorStop(1, '#22305e');
        }
        var hAt = function (x) { return h[Math.max(0, Math.min(W - 1, x))]; };
        c.beginPath(); c.moveTo(x0, H + 200);
        for (var x = x0; x <= x1; x += 2) c.lineTo(x, hAt(x));
        c.lineTo(x1, H + 200); c.closePath();
        c.fillStyle = terrainGrad; c.fill();
        // Vân tuyết nén bên trong (đường đồng mức của bản gốc)
        c.strokeStyle = 'rgba(255,255,255,.1)'; c.lineWidth = 1.5;
        for (var off = 40; off < 350; off += 38) {
            c.beginPath();
            for (x = x0; x <= x1; x += 6) { var y = Math.min(H + 150, hAt(x) + off + Math.sin(x * 0.05 + off) * 3); x === x0 ? c.moveTo(x, y) : c.lineTo(x, y); }
            c.stroke();
        }
        // Lớp tuyết mặt dày 13 đơn vị
        c.beginPath();
        for (x = x0; x <= x1; x += 2) x === x0 ? c.moveTo(x, hAt(x) - 1) : c.lineTo(x, hAt(x) - 1);
        for (x = x1; x >= x0; x -= 2) c.lineTo(x, hAt(x) + 13 + Math.sin(x * 0.13) * 2.5);
        c.closePath(); c.fillStyle = '#f4f9ff'; c.fill();
        c.beginPath();
        for (x = x0; x <= x1; x += 2) { var yy = hAt(x) + 13 + Math.sin(x * 0.13) * 2.5; x === x0 ? c.moveTo(x, yy) : c.lineTo(x, yy); }
        c.strokeStyle = '#b9d6f5'; c.lineWidth = 3; c.stroke();
        // Lấp lánh trên mặt tuyết
        c.fillStyle = '#ffffff';
        for (x = Math.max(0, x0 - x0 % 37); x <= x1; x += 37) {
            var tw = 0.5 + 0.5 * Math.sin(G.t * 3 + x);
            c.globalAlpha = tw; c.fillRect(x, hAt(x) + 4, 1.6, 1.6);
        }
        c.globalAlpha = 1;
    }

    function drawTree(c, t) {
        var y = groundAt(t.x, G.h) + 3, s = t.s;
        c.save(); c.translate(t.x, y); c.scale(s, s);
        c.fillStyle = '#6b4226'; c.fillRect(-3, -10, 6, 10);
        var tiers = [[-58, 14], [-44, 19], [-28, 24]];
        tiers.forEach(function (k) {
            c.fillStyle = '#166534'; c.beginPath(); c.moveTo(0, k[0]); c.lineTo(-k[1], k[0] + 26); c.lineTo(k[1], k[0] + 26); c.closePath(); c.fill();
            c.fillStyle = '#f8fbff'; c.beginPath(); c.moveTo(0, k[0]); c.lineTo(-k[1] * 0.45, k[0] + 12); c.quadraticCurveTo(0, k[0] + 15, k[1] * 0.45, k[0] + 12); c.closePath(); c.fill();
        });
        if (t.lit) {
            var colors = ['#fbbf24', '#ef4444', '#38bdf8', '#f472b6'];
            for (var i = 0; i < 7; i++) {
                var on = Math.sin(G.t * 3 + i * 1.7) > -0.2;
                c.fillStyle = colors[i % 4]; c.globalAlpha = on ? 1 : 0.35;
                c.beginPath(); c.arc(((i * 13) % 30) - 15 + (i % 2) * 4, -50 + i * 6.5, 2.2, 0, 7); c.fill();
            }
            c.globalAlpha = 1; star(c, 0, -60, 6, '#fde047');
        }
        c.restore();
    }
    function star(c, x, y, r, color) {
        c.fillStyle = color; c.beginPath();
        for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
        c.closePath(); c.fill();
    }

    function ball(c, x, y, r, frozen) {
        var g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
        g.addColorStop(0, '#ffffff'); g.addColorStop(0.7, frozen ? '#bfe3ff' : '#eef5ff'); g.addColorStop(1, frozen ? '#7cc4f5' : '#b8cde8');
        c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
    }
    function drawSnowman(c, p, active) {
        var frozen = p.health <= 0, dir = p.angle <= 90 ? 1 : -1, wob = p.shiver > 0 && !calm ? Math.sin(G.t * 60) * 1.5 * (p.shiver / 0.7) : 0;
        c.save(); c.translate(p.x + wob, p.y); c.rotate(p.tilt); c.scale(K, K);
        if (active) {
            c.globalAlpha = 0.5 + 0.3 * Math.sin(G.t * 5);
            c.fillStyle = p.color; c.beginPath(); c.ellipse(0, 1, 22, 5, 0, 0, 7); c.fill();
            c.globalAlpha = 1;
        }
        c.fillStyle = 'rgba(20,30,60,.25)'; c.beginPath(); c.ellipse(0, 1, 16, 3.5, 0, 0, 7); c.fill();
        ball(c, 0, -13, 14, frozen);
        // Tay que
        c.strokeStyle = '#6b4226'; c.lineWidth = 2.2; c.lineCap = 'round';
        c.beginPath(); c.moveTo(-dir * 8, -31); c.lineTo(-dir * 20, -40); c.moveTo(-dir * 16, -37); c.lineTo(-dir * 19, -44); c.stroke();
        ball(c, 0, -31, 10.5, frozen);
        c.fillStyle = '#1e293b';
        [-35, -30, -25].forEach(function (y) { c.beginPath(); c.arc(dir * 2, y + 4, 1.4, 0, 7); c.fill(); });
        ball(c, 0, -47, 8.5, frozen);
        // Khăn quàng
        c.fillStyle = p.color;
        c.beginPath(); c.ellipse(0, -40, 9.5, 3.4, 0, 0, 7); c.fill();
        c.fillStyle = p.dark; c.fillRect(-dir * 6 - 2.5, -40, 5, 11);
        c.fillStyle = '#fff'; c.fillRect(-dir * 6 - 2.5, -34, 5, 1.5);
        // Mặt
        var blink = ((G.t + p.blink) % 3.2) < 0.12;
        c.fillStyle = '#1e293b';
        if (frozen) {
            c.strokeStyle = '#1e293b'; c.lineWidth = 1.3;
            [-3, 3].forEach(function (ex) { c.beginPath(); c.moveTo(dir * 1.5 + ex - 1.6, -50); c.lineTo(dir * 1.5 + ex + 1.6, -50); c.stroke(); });
        } else if (blink) {
            c.fillRect(dir * 1.5 - 4.5, -50.5, 3, 1); c.fillRect(dir * 1.5 + 1.5, -50.5, 3, 1);
        } else {
            c.beginPath(); c.arc(dir * 1.5 - 3, -50, 1.4, 0, 7); c.arc(dir * 1.5 + 3, -50, 1.4, 0, 7); c.fill();
        }
        c.fillStyle = '#f97316'; c.beginPath(); c.moveTo(dir * 2, -47.5); c.lineTo(dir * 12, -46); c.lineTo(dir * 2, -45); c.closePath(); c.fill();
        c.strokeStyle = '#1e293b'; c.lineWidth = 1; c.beginPath();
        if (frozen) { c.moveTo(-2 + dir, -42.5); c.lineTo(3 + dir, -42.5); } else c.arc(dir * 1.5, -44.5, 3, 0.2 * Math.PI, 0.8 * Math.PI);
        c.stroke();
        // Mũ len có quả bông
        c.fillStyle = p.color;
        c.beginPath(); c.moveTo(-8.5, -52); c.quadraticCurveTo(-7, -64, dir * 4, -66); c.quadraticCurveTo(9, -62, 8.5, -52); c.closePath(); c.fill();
        c.fillStyle = '#fff'; c.fillRect(-9, -54, 18, 3.5);
        c.beginPath(); c.arc(dir * 5, -66, 3, 0, 7); c.fill();
        if (frozen) {
            c.fillStyle = 'rgba(186,230,253,.9)';
            for (var k = -6; k <= 6; k += 4) { c.beginPath(); c.moveTo(k - 1.5, -50.5 + 0); c.lineTo(k, -50.5 + 6 + Math.abs(k) * 0.2); c.lineTo(k + 1.5, -50.5); c.fill(); }
        }
        c.restore();
        // Ống phóng tuyết (bằng gỗ, quấn sọc màu đội), hướng theo góc thật
        var pv = pivotOf(p), rad = -p.angle * Math.PI / 180;
        c.save(); c.translate(pv.x + wob, pv.y); c.rotate(rad);
        c.fillStyle = '#8b5a2b'; roundRect(c, -5, -5.5, BARREL + 3, 11, 5); c.fill();
        c.fillStyle = p.color;
        for (var b = 2; b < BARREL - 2; b += 7) c.fillRect(b, -5.5, 3, 11);
        c.fillStyle = '#f4f9ff'; c.beginPath(); c.arc(BARREL - 1, 0, 5, 0, 7); c.fill();
        c.restore();
        // Thanh độ ấm nhỏ trên đầu
        var bx = p.x - 19, by = p.y - 98;
        c.fillStyle = 'rgba(8,20,50,.7)'; roundRect(c, bx - 1.5, by - 1.5, 41, 8, 4); c.fill();
        c.fillStyle = '#7dd3fc'; roundRect(c, bx, by, 38, 5, 2.5); c.fill();
        if (p.health > 0) { c.fillStyle = p.health > 50 ? '#fb923c' : p.health > 25 ? '#fbbf24' : '#fde68a'; roundRect(c, bx, by, 38 * p.health / 100, 5, 2.5); c.fill(); }
        if (active && !p.isAi && G.status === 'aiming') {
            var bob = Math.sin(G.t * 6) * 3;
            c.fillStyle = p.color; c.beginPath(); c.moveTo(p.x, by - 6 + bob); c.lineTo(p.x - 6, by - 15 + bob); c.lineTo(p.x + 6, by - 15 + bob); c.closePath(); c.fill();
        }
    }
    function roundRect(c, x, y, w, h, r) {
        c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
    }

    function drawAim(c, p) {
        var full = G.assist || (G.tutorial && G.humanTurns === 0), m = muzzleOf(p), v = launchVelocity(p.angle, p.power);
        var vx = v.vx, vy = v.vy, x = m.x, y = m.y, dt = full ? 0.02 : 0.04, steps = full ? 500 : 22, dist = 0, lx = x, ly = y, hit = null;
        for (var i = 0; i < steps; i++) {
            vx += G.wind * WIND_FACTOR * dt; vy += GRAVITY * dt; x += vx * dt; y += vy * dt;
            if (x >= 0 && x < W && y >= groundAt(x, G.h)) { hit = { x: x, y: groundAt(x, G.h) }; break; }
            if (x < -100 || x > W + 100 || y > H + 60) break;
            if (full) {
                dist += Math.hypot(x - lx, y - ly); lx = x; ly = y;
                if (dist >= 14) { dist = 0; c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.arc(x, y, 2.6, 0, 7); c.fill(); }
            } else if (i % 2 === 0) {
                c.fillStyle = 'rgba(255,255,255,' + (0.85 * (1 - i / 24)) + ')'; c.beginPath(); c.arc(x, y, 2.4, 0, 7); c.fill();
            }
        }
        if (full && hit) {
            c.strokeStyle = '#fbbf24'; c.lineWidth = 2;
            c.beginPath(); c.arc(hit.x, hit.y, 7 + Math.sin(G.t * 6) * 1.5, 0, 7); c.stroke();
            star(c, hit.x, hit.y, 4, '#fbbf24');
        }
    }

    function drawBall(c, p) {
        for (var i = 1; i < p.trail.length; i++) {
            c.globalAlpha = i / p.trail.length * 0.5; c.fillStyle = '#e0f2fe';
            c.beginPath(); c.arc(p.trail[i].x, p.trail[i].y, (p.child ? 1.4 : 2.4) * i / p.trail.length + 0.6, 0, 7); c.fill();
        }
        c.globalAlpha = 1;
        var k = p.child ? 'flake' : p.w.kind;
        c.save(); c.translate(p.x, p.y);
        if (k === 'dig') {
            c.rotate(Math.atan2(p.vy, p.vx));
            c.fillStyle = '#a5f3fc'; c.beginPath(); c.moveTo(11, 0); c.lineTo(-7, -4.5); c.lineTo(-7, 4.5); c.closePath(); c.fill();
            c.fillStyle = '#fff'; c.fillRect(-6, -1, 12, 1.6);
        } else if (k === 'flake' || k === 'split') {
            c.rotate(p.spin); c.strokeStyle = '#fff'; c.lineWidth = k === 'flake' ? 1.6 : 2.2;
            var r = k === 'flake' ? 5 : 7;
            for (var a = 0; a < 6; a++) { c.rotate(Math.PI / 3); c.beginPath(); c.moveTo(0, 0); c.lineTo(r, 0); c.moveTo(r * 0.6, 0); c.lineTo(r * 0.8, r * 0.25); c.stroke(); }
        } else {
            var r2 = k === 'huge' ? 11 : k === 'build' ? 7 : 6;
            ball(c, 0, 0, r2, false);
            if (k === 'bounce') { c.rotate(p.spin); c.strokeStyle = '#7dd3fc'; c.lineWidth = 1.5; c.beginPath(); c.arc(0, 0, r2 * 0.55, 0, 4.2); c.stroke(); }
            if (k === 'build') { c.strokeStyle = '#93c5fd'; c.lineWidth = 1.2; c.strokeRect(-4, -3, 8, 6); }
            if (k === 'huge') star(c, -3, -3, 3.5, '#fde68a');
        }
        c.restore();
    }
    function drawPart(c, p) {
        var a = Math.max(0, p.life / p.max);
        c.globalAlpha = p.type === 'mist' ? a * 0.6 : a;
        c.fillStyle = p.color;
        if (p.type === 'spark') star(c, p.x, p.y, p.size * 0.9, p.color);
        else { c.beginPath(); c.arc(p.x, p.y, p.size * (p.type === 'mist' ? 2 - a : 1), 0, 7); c.fill(); }
        c.globalAlpha = 1;
    }
    function drawBoom(c, b) {
        var r = b.r * Math.sin(b.t * Math.PI / 2), a = 1 - b.t;
        if (b.kind === 'wall') {
            c.fillStyle = 'rgba(255,255,255,' + a * 0.7 + ')'; c.beginPath(); c.arc(b.x, b.y, r * 0.8, 0, 7); c.fill();
            return;
        }
        // Mây tuyết: một nắm cục tròn phồng ra rồi tan.
        c.fillStyle = 'rgba(214,234,255,' + a * 0.9 + ')';
        c.beginPath();
        for (var i = 0; i < 8; i++) { var an = i * Math.PI / 4 + b.x; c.moveTo(b.x + Math.cos(an) * r * 0.55 + r * 0.42, b.y + Math.sin(an) * r * 0.5); c.arc(b.x + Math.cos(an) * r * 0.55, b.y + Math.sin(an) * r * 0.5, r * 0.42, 0, 7); }
        c.fill();
        c.fillStyle = 'rgba(255,255,255,' + a + ')';
        c.beginPath(); c.arc(b.x, b.y, r * 0.62, 0, 7); c.fill();
        c.strokeStyle = b.kind === 'giant' ? 'rgba(253,230,138,' + a + ')' : 'rgba(255,255,255,' + a * 0.8 + ')';
        c.lineWidth = b.kind === 'giant' ? 4 : 2; c.beginPath(); c.arc(b.x, b.y, r * 1.15, 0, 7); c.stroke();
        if (b.kind === 'giant') { c.beginPath(); c.arc(b.x, b.y, r * 1.4, 0, 7); c.stroke(); }
    }
    function drawText(c, t) {
        c.globalAlpha = Math.min(1, t.life);
        c.font = '900 17px system-ui, -apple-system, sans-serif'; c.textAlign = 'center';
        c.lineWidth = 4; c.strokeStyle = 'rgba(8,20,50,.85)'; c.strokeText(t.text, t.x, t.y);
        c.fillStyle = t.color; c.fillText(t.text, t.x, t.y);
        c.globalAlpha = 1;
    }

    // ─── Giao diện ───────────────────────────────────────────────────────────
    var ICONS = {
        ball: '<circle cx="16" cy="16" r="10" fill="#f4f9ff"/><circle cx="12" cy="12" r="3" fill="#fff"/><path d="M8 20a10 10 0 0 0 16 0" fill="none" stroke="#b8cde8" stroke-width="2"/>',
        flurry: '<g stroke="#e0f2fe" stroke-width="2.2" stroke-linecap="round"><path d="M16 4v24M5.6 10l20.8 12M5.6 22l20.8-12"/><path d="M13 6l3 3 3-3M13 26l3-3 3 3"/></g>',
        roll: '<circle cx="16" cy="16" r="10" fill="#f4f9ff"/><path d="M16 9a7 7 0 1 1-6.5 4.5" fill="none" stroke="#38bdf8" stroke-width="2.2" stroke-linecap="round"/><path d="M3 29h26" stroke="#7dd3fc" stroke-width="2" stroke-linecap="round"/>',
        wall: '<path d="M3 27c2-9 7-13 13-13s11 4 13 13z" fill="#f4f9ff"/><path d="M9 21h14M12 17v4M19 17v4M15 21v5" stroke="#93c5fd" stroke-width="1.8"/>',
        drill: '<path d="M10 4h12l-6 25z" fill="#a5f3fc"/><path d="M14 6l2 16" stroke="#fff" stroke-width="2" stroke-linecap="round"/>',
        giant: '<circle cx="16" cy="17" r="13" fill="#f4f9ff"/><path d="M24 4l1.4 3.6L29 9l-3.6 1.4L24 14l-1.4-3.6L19 9l3.6-1.4z" fill="#fbbf24"/>',
    };
    var ammo = $('ammo'), ctrl = $('ctrl'), tip = $('tip'), chip = $('chip');
    WEAPONS.forEach(function (w, k) {
        var b = document.createElement('button');
        b.type = 'button'; b.dataset.w = w.id; b.setAttribute('role', 'radio');
        b.innerHTML = '<svg viewBox="0 0 32 32" aria-hidden="true">' + ICONS[w.id] + '</svg><span>' + w.name + '</span><em></em>';
        b.title = w.name + ' (' + (k + 1) + ')';
        b.setAttribute('aria-label', w.name + ', ' + w.note);
        b.onclick = function () { pick(w.id); };
        ammo.appendChild(b);
    });
    $('la').textContent = T('Góc', 'Angle');
    $('lp').textContent = T('Lực', 'Power');
    $('la2').textContent = '🎯 ' + T('Ngắm xa', 'Aim line');
    $('fire').textContent = T('Ném!', 'Throw!');
    cv.setAttribute('aria-label', T('Sân đấu tuyết: hai người tuyết hai bên đồi', 'Snow field: two snowmen on either side of the hills'));

    function pick(id) {
        if (!humanTurn()) return;
        var p = me();
        if (p.inv[id] === 0) return;
        p.weapon = id; SFX.tick(); syncControls();
        if (G.tutorialWeapons) { G.tutorialWeapons = false; hideTip(); ammo.classList.remove('pulse'); }
    }
    function syncHud() {
        if (!G) return;
        G.players.forEach(function (p, k) {
            $('n' + (k + 1)).textContent = p.name;
            $('w' + (k + 1)).style.width = p.health + '%';
            $('v' + (k + 1)).textContent = p.health;
            $('pl' + (k + 1)).classList.toggle('on', G.active === k && G.status !== 'over' && G.status !== 'preview');
        });
        $('windv').textContent = Math.abs(G.wind);
        $('wind').querySelector('svg').style.transform = 'scaleX(' + (G.wind < 0 ? -1 : 1) + ')';
        $('wind').setAttribute('aria-label', T('Gió ', 'Wind ') + Math.abs(G.wind) + (G.wind < 0 ? T(' sang trái', ' to the left') : T(' sang phải', ' to the right')));
        $('turn').textContent = T('Lượt ', 'Turn ') + G.turn;
    }
    function syncAim() {
        if (!G) return;
        var p = me();
        $('ang').textContent = Math.round(p.angle) + '°';
        $('pow').textContent = Math.round(p.power);
    }
    function syncControls() {
        if (!G) return;
        var p = me(), human = humanTurn();
        ctrl.classList.toggle('wait', !human);
        [].forEach.call(ammo.children, function (b) {
            var n = p.inv[b.dataset.w];
            b.classList.toggle('sel', b.dataset.w === p.weapon);
            b.setAttribute('aria-checked', String(b.dataset.w === p.weapon));
            b.querySelector('em').textContent = n < 0 ? '∞' : n;
            b.disabled = n === 0;
        });
        $('assistn').textContent = p.assists;
        $('assist').classList.toggle('on', !!G.assist);
        $('assist').disabled = p.assists === 0;
        var w = WBY[p.weapon];
        chip.innerHTML = '';
        var strong = document.createElement('b'); strong.textContent = (p.isAi ? p.name + ': ' : '') + w.name;
        var em = document.createElement('em'); em.textContent = ' · ' + w.note;
        chip.appendChild(strong); chip.appendChild(em);
        chip.hidden = G.status === 'preview';
        syncAim(); syncHud();
    }

    // Ngắm: chạm/kéo trên sân, nút ±, phím mũi tên.
    function setAim(angle, power) {
        var p = me();
        p.angle = Math.max(0, Math.min(180, angle));
        p.power = Math.max(10, Math.min(100, power));
        syncAim();
        if (G.tutorial && G.humanTurns === 0 && !G.tutorialAimed) { G.tutorialAimed = true; tutorialStep(); }
    }
    var dragging = false;
    function aimAt(e) {
        var r = field.getBoundingClientRect(), wpt = toWorld(e.clientX - r.left, e.clientY - r.top), pv = pivotOf(me());
        var dx = wpt.x - pv.x, dy = pv.y - wpt.y;
        var ang = Math.atan2(Math.max(0, dy), dx) * 180 / Math.PI;
        if (dy <= 0) ang = dx >= 0 ? 0 : 180;
        setAim(Math.round(ang), Math.round(Math.min(100, Math.hypot(dx, dy) / 3.4)));
    }
    field.addEventListener('pointerdown', function (e) {
        if (!humanTurn()) return;
        dragging = true; field.setPointerCapture(e.pointerId); aimAt(e);
    });
    field.addEventListener('pointermove', function (e) { if (dragging && humanTurn()) aimAt(e); });
    field.addEventListener('pointerup', function () { dragging = false; });
    field.addEventListener('pointercancel', function () { dragging = false; });
    function nudge(k) {
        if (!humanTurn()) return;
        var p = me(), side = p.x < foe().x ? 1 : -1;
        if (k === 'a+') setAim(p.angle + side, p.power);
        if (k === 'a-') setAim(p.angle - side, p.power);
        if (k === 'p+') setAim(p.angle, p.power + 1);
        if (k === 'p-') setAim(p.angle, p.power - 1);
    }
    [].forEach.call(document.querySelectorAll('.knob button'), function (b) {
        var timer = null, delay = null;
        function stop() { clearTimeout(delay); clearInterval(timer); timer = delay = null; }
        b.addEventListener('pointerdown', function (e) {
            e.preventDefault(); nudge(b.dataset.k); SFX.tick();
            delay = setTimeout(function () { timer = setInterval(function () { nudge(b.dataset.k); }, 55); }, 320);
        });
        ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (ev) { b.addEventListener(ev, stop); });
        b.addEventListener('click', function (e) { if (e.detail === 0) nudge(b.dataset.k); }); // bàn phím
    });
    $('fire').onclick = function () { fire(); };
    $('assist').onclick = function () {
        if (!humanTurn() || me().assists === 0) return;
        G.assist = !G.assist; SFX.tick(); syncControls();
    };
    addEventListener('keydown', function (e) {
        if (!humanTurn() || !round.playing()) return;
        var k = e.key, p = me(), fine = e.shiftKey ? 5 : 1;
        if (k === 'ArrowLeft') setAim(p.angle + fine, p.power);
        else if (k === 'ArrowRight') setAim(p.angle - fine, p.power);
        else if (k === 'ArrowUp') setAim(p.angle, p.power + fine);
        else if (k === 'ArrowDown') setAim(p.angle, p.power - fine);
        else if (k === ' ' || k === 'Enter') fire();
        else if (k >= '1' && k <= '6') pick(WEAPONS[+k - 1].id);
        else if (k === 'a' || k === 'A') $('assist').click();
        else return;
        e.preventDefault();
    });

    // Hướng dẫn lồng trong ván đầu: kéo để ngắm → bấm Ném → xem gió → thử đạn khác.
    function tutorialStep() {
        if (!G || !G.tutorial || !humanTurn()) return;
        ['wind'].forEach(function (id) { $(id).classList.remove('pulse'); });
        $('fire').classList.remove('pulse'); ammo.classList.remove('pulse');
        if (G.humanTurns === 0 && !G.tutorialAimed) showTip(T('👆 Kéo trên sân để ngắm', '👆 Drag on the field to aim'), 'player');
        else if (G.humanTurns === 0) { showTip(T('Đường chấm là đường bay. Bấm Ném!', 'Dots show the path. Tap Throw!'), 'player'); $('fire').classList.add('pulse'); }
        else if (G.humanTurns === 1) { showTip(T('💨 Gió đẩy bóng tuyết lệch theo mũi tên', '💨 Wind pushes your snowball'), 'player'); $('wind').classList.add('pulse'); setTimeout(function () { $('wind').classList.remove('pulse'); }, 4000); }
        else if (G.humanTurns === 2) { showTip(T('Thử kiểu ném khác ở hàng dưới', 'Try another throw below'), 'player'); ammo.classList.add('pulse'); G.tutorialWeapons = true; }
        else hideTip();
    }
    var tipAnchor = null;
    function showTip(text, anchor) { tip.textContent = text; tip.hidden = false; tipAnchor = anchor; placeTip(); }
    function hideTip() { tip.hidden = true; tipAnchor = null; $('fire').classList.remove('pulse'); }
    function placeTip() {
        if (tip.hidden || !G) return;
        var p = me(), s = toScreen(p.x, p.y - 112), half = tip.offsetWidth / 2 + 8;
        tip.style.left = Math.max(half, Math.min(CW - half, s.x)) + 'px';
        tip.style.top = Math.max(tip.offsetHeight + 8, s.y) + 'px';
    }

    // ─── Màn bắt đầu/kết thúc: chọn chế độ và đồi tuyết ───────────────────────
    var round = Round({
        title: T('Đấu pháo tuyết', 'Snowball Duel'),
        help: T('Ném bóng tuyết qua đồi cho người tuyết bên kia lạnh cóng. Nhớ xem gió!', 'Throw snowballs over the hills until the other snowman freezes. Mind the wind!'),
        chip: {}, // đã có hướng dẫn riêng từng bước: không thêm bong bóng gợi ý
        start: function () {
            newMatch(false);
            hideTip();
            tutorialStep();
            wake();
        },
    });
    function radio(group, label, items, current, onPick) {
        var wrap = document.createElement('div');
        wrap.className = group; wrap.setAttribute('role', 'radiogroup'); wrap.setAttribute('aria-label', label);
        items.forEach(function (it, k) {
            var b = document.createElement('button');
            b.type = 'button'; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', String(k === current));
            if (it.node) b.appendChild(it.node);
            var t = document.createElement('span'); t.textContent = it.text; b.appendChild(t);
            if (it.small) { var sm = document.createElement('small'); sm.textContent = it.small; b.appendChild(sm); }
            b.onclick = function () {
                [].forEach.call(wrap.children, function (x) { x.setAttribute('aria-checked', 'false'); });
                b.setAttribute('aria-checked', 'true'); onPick(k); SFX.tick();
            };
            wrap.appendChild(b);
        });
        return wrap;
    }
    function thumb(hill) {
        var c = document.createElement('canvas'), w = 120, h = 44, d = Math.min(2, window.devicePixelRatio || 1);
        c.width = w * d; c.height = h * d;
        var x = c.getContext('2d'), prof = terrainProfile(hill, 60);
        x.scale(d, d);
        var g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, hill.sky[0]); g.addColorStop(1, hill.sky[2]);
        x.fillStyle = g; x.fillRect(0, 0, w, h);
        x.beginPath(); x.moveTo(0, h);
        prof.forEach(function (v, i) { x.lineTo(i / (prof.length - 1) * w, h - 4 - v * (h - 12)); });
        x.lineTo(w, h); x.closePath(); x.fillStyle = '#f4f9ff'; x.fill();
        x.fillStyle = '#ef4444'; x.beginPath(); x.arc(w * 0.12, h - 6 - prof[7] * (h - 12), 3, 0, 7); x.fill();
        x.fillStyle = '#22c55e'; x.beginPath(); x.arc(w * 0.88, h - 6 - prof[52] * (h - 12), 3, 0, 7); x.fill();
        return c;
    }
    var ART = '<svg viewBox="0 0 150 110" aria-hidden="true"><ellipse cx="75" cy="102" rx="70" ry="8" fill="#f4f9ff"/>' +
        '<g transform="translate(36 0)"><circle cx="0" cy="80" r="18" fill="#f4f9ff"/><circle cx="0" cy="54" r="13" fill="#f4f9ff"/><circle cx="0" cy="34" r="10" fill="#f4f9ff"/><path d="M-10 26q2-14 13-15q8 3 7 15z" fill="#ef4444"/><rect x="-11" y="24" width="22" height="4" fill="#fff"/><path d="M-9 44h18v4h-18z" fill="#ef4444"/><circle cx="1" cy="32" r="1.6" fill="#1e293b"/><circle cx="6" cy="32" r="1.6" fill="#1e293b"/><path d="M4 36l11 2-11 2z" fill="#f97316"/></g>' +
        '<g transform="translate(114 0) scale(-1 1)"><circle cx="0" cy="80" r="18" fill="#f4f9ff"/><circle cx="0" cy="54" r="13" fill="#f4f9ff"/><circle cx="0" cy="34" r="10" fill="#f4f9ff"/><path d="M-10 26q2-14 13-15q8 3 7 15z" fill="#22c55e"/><rect x="-11" y="24" width="22" height="4" fill="#fff"/><path d="M-9 44h18v4h-18z" fill="#22c55e"/><circle cx="1" cy="32" r="1.6" fill="#1e293b"/><circle cx="6" cy="32" r="1.6" fill="#1e293b"/><path d="M4 36l11 2-11 2z" fill="#f97316"/></g>' +
        '<g class="fly"><circle cx="75" cy="22" r="6" fill="#fff"/><path d="M55 34q10-14 20-12" stroke="#e0f2fe" stroke-width="2" fill="none" stroke-dasharray="3 4"/></g></svg>';
    function dressCover(first) {
        var cover = document.querySelector('.cover');
        if (!cover) return;
        var go = cover.querySelector('.go');
        var art = document.createElement('div'); art.className = 'art'; art.innerHTML = ART;
        if (first) cover.insertBefore(art, cover.firstChild);
        var setup = document.createElement('div'); setup.className = 'setup';
        var l1 = document.createElement('div'); l1.className = 'label'; l1.textContent = T('Đấu với', 'Play against');
        setup.appendChild(l1);
        setup.appendChild(radio('seg', T('Chế độ', 'Mode'), [
            { text: '🤖 ' + LEVELS[0].name, small: T('máy', 'CPU') }, { text: '🤖 ' + LEVELS[1].name, small: T('máy', 'CPU') },
            { text: '🤖 ' + LEVELS[2].name, small: T('máy', 'CPU') }, { text: '👥 ' + T('2 người', '2 players'), small: T('chung máy', 'same device') },
        ], mode, function (k) { mode = k; }));
        var l2 = document.createElement('div'); l2.className = 'label'; l2.textContent = T('Đồi tuyết', 'Snow hill');
        setup.appendChild(l2);
        setup.appendChild(radio('hills', T('Đồi tuyết', 'Snow hill'), HILLS.map(function (hl) { return { text: hl.name, node: thumb(hl) }; }), hillIdx, function (k) {
            hillIdx = k;
            if (!round.playing()) { newMatch(true); }
        }));
        cover.insertBefore(setup, go);
    }

    // Khởi động: cảnh xem trước sau màn bắt đầu.
    FX.soundButton(field);
    newMatch(true);
    dressCover(true);
    addEventListener('resize', resize);
    if (window.ResizeObserver) new ResizeObserver(resize).observe(field);
    resize();
    wake();
})();
