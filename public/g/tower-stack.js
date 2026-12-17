/*
 * Xây tháp (Tower Stack) cho Game9K.
 * Chuyển thể từ github.com/iamkun/tower_game (commit c6fa84a), MIT
 *
 * Giấy phép gốc, giữ nguyên văn:
 *
 * MIT License
 *
 * Copyright (c) 2018 BMQB, Inc
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 *
 * Những gì đã thay đổi so với bản gốc:
 * - Bỏ thư viện cooljs, viết lại bằng canvas 2D thuần trong một vòng
 *   requestAnimationFrame; chuyển động tính theo thời gian thật (giây) thay cho
 *   "pixel mỗi khung hình".
 * - Bỏ toàn bộ ảnh PNG và âm thanh MP3 gốc: khối nhà, dây, móc cẩu, mây, phố
 *   và bầu trời đều tự vẽ bằng canvas; âm thanh là vài tiếng bíp WebAudio.
 * - Giữ logic cốt lõi: móc đung đưa với biên độ 30°/60°/80° và tốc độ theo số
 *   tầng, thả khối rơi theo trọng lực 5·H/s², xét rơi trượt / lệch quá nửa
 *   khối thì nghiêng quanh mép rồi rơi / đặt được / hoàn hảo (lệch dưới 10%),
 *   tháp đung đưa từ tầng 5, camera đi lên sau mỗi tầng, chế độ khó khi đặt
 *   sát mép màn hình, 3 mạng (3 lần rơi hỏng là hết lượt).
 * - Điểm là số tầng đặt được (bản gốc tính 25 + 25 × chuỗi hoàn hảo).
 * - Toạ độ theo một cột chơi rộng 360 đơn vị, co giãn theo khung (dọc lẫn
 *   ngang); tháp đung đưa ít ở chân, nhiều ở ngọn; màn chơi gắn vỏ Game9K.
 */
(function () {
    'use strict';
    var $ = function (id) { return document.getElementById(id); };
    var COLW = 360, BW = 90, BH = 64, MAX_LIVES = 3;
    var COLORS = ['#f97316', '#0ea5e9', '#a855f7', '#10b981', '#ef4444', '#eab308', '#ec4899', '#14b8a6'];
    var SKY = [[200, 255, 150], [105, 230, 240], [90, 190, 240], [85, 100, 190], [55, 20, 35], [75, 25, 35], [25, 0, 10]];
    var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var play = $('play'), cv = $('cv'), ctx = cv.getContext('2d');

    $('l1').textContent = T('Tầng', 'Floors');
    $('l2').textContent = T('Mạng', 'Lives');
    $('l3').textContent = T('Hoàn hảo', 'Perfect');

    // Khung: S = px CSS mỗi đơn vị; W, H = kích thước khung tính bằng đơn vị.
    var S = 1, DPR = 1, W = COLW, H = 640, colX = 0, skyline = [], clouds = [], stars = [];
    function rnd(a, b) { return a + Math.random() * (b - a); }
    function resize() {
        var cw = play.clientWidth || 1, ch = play.clientHeight || 1;
        DPR = Math.min(2, window.devicePixelRatio || 1);
        S = Math.min(cw / COLW, ch / 480);
        W = cw / S; H = ch / S; colX = (W - COLW) / 2;
        cv.width = Math.round(cw * DPR); cv.height = Math.round(ch * DPR);
        var seed = 7, x = -20;
        function sr() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
        skyline = [];
        while (x < W + 20) { var w = 30 + sr() * 50; skyline.push({ x: x, w: w, h: 50 + sr() * 120, c: sr() }); x += w + 4; }
        if (!clouds.length) for (var i = 0; i < 5; i++) clouds.push({ x: rnd(0, 1), y: rnd(-0.1, 0.7), s: rnd(0.7, 1.3), v: rnd(-0.012, 0.012) || 0.006 });
        if (!stars.length) for (var j = 0; j < 60; j++) stars.push({ x: Math.random(), y: Math.random(), r: rnd(0.6, 1.8) });
    }
    if (window.ResizeObserver) new ResizeObserver(resize).observe(play);
    addEventListener('resize', resize);
    resize();

    // Trạng thái lượt.
    var active = false, over = false, t = 0, cam = 0, tower = [], cur = null, lives, combo, best;
    var hook = { k: -1.5, from: -1.5, to: -1.5, anim: -1 }, initAngle = 0, ropeF = 0.4, hardMode = false;
    var swayX = 0, waitT = 0, endT = -1, flash = 0, pops = [], dropped = 0;

    function camHome() { return -0.84 * H; }
    function rope() { return ropeF * H; }
    function topY() { return -tower.length * BH; }
    function swayF(i) { return Math.min(1, (i + 1) / 6); }
    function blockLeft(b) { return b.base + swayX * swayF(b.i); }
    function support() {
        if (!tower.length) return { l: 0, r: COLW, ground: true };
        var l = blockLeft(tower[tower.length - 1]);
        return { l: l, r: l + BW };
    }
    // Độ khó như bản gốc (utils.js): góc lắc, tốc độ lắc, tốc độ đung đưa tháp.
    function angleBase(n) { return hardMode ? 90 : n < 10 ? 30 : n < 20 ? 60 : 80; }
    function swingHard(n) { return hardMode ? 1.1 : n < 1 ? 0 : n < 10 ? 1 : n < 20 ? 0.8 : n < 30 ? 0.7 : 0.74; }
    function swayHard(n) { return n < 5 ? 0 : n < 13 ? 0.001 : n < 23 ? 0.002 : 0.003; }
    function hookAngle() { var h = swingHard(tower.length); return h ? initAngle * Math.sin(t / (200 / h)) : 0; }

    function hookMove(to) { hook.from = hook.k; hook.to = to; hook.anim = 0; }
    function spawn() {
        var a = angleBase(tower.length);
        initAngle = Math.PI * rnd(a, a + 5) * (Math.random() < 0.5 ? -1 : 1) / 180;
        hook.k = -1.5; hookMove(-0.5);
        cur = { status: 'swing' };
    }
    function drop() {
        if (!active || over || !cur || cur.status !== 'swing' || hook.anim >= 0) return;
        var r = rope(), a = hookAngle();
        var wx = COLW / 2 + Math.sin(a) * r, wy = hook.k * r + Math.cos(a) * r;
        cur = { status: 'drop', x: wx - BW / 2, y: wy + 0.3 * BH + cam, vy: 0 };
        hookMove(-1.5);
        dropped++;
        beep(320, 0.05);
    }

    function hud(hit) {
        $('floors').textContent = num(tower.length);
        var l = $('lives'), s = '';
        for (var i = 0; i < MAX_LIVES; i++) s += i < lives ? '♥' : '<i>♥</i>';
        l.innerHTML = s;
        if (hit) { l.classList.remove('hit'); void l.offsetWidth; l.classList.add('hit'); }
        $('combo').textContent = combo ? '×' + combo : '0';
    }
    function pop(text, x, y, color) { pops.push({ text: text, x: x, y: y, life: 1, color: color }); }

    function land(perfect) {
        var n = tower.length;
        tower.push({ base: cur.x - swayX * swayF(n), i: n, perfect: perfect, c: (n * 3) % COLORS.length });
        cur.status = 'land';
        // Chống ăn gian như bản gốc: đặt sát mép thì chuyển sang chế độ khó.
        if (cur.x > COLW - BW * 0.6 || cur.x < -BW * 0.3) hardMode = true;
        if (hardMode) ropeF = rnd(0.35, 0.55);
        if ((n === 10 || n === 15) && !calm) flash = 0.15;
        combo = perfect ? combo + 1 : 0;
        best = Math.max(best, combo);
        waitT = 0.5;
        if (perfect) { pop(T('Hoàn hảo!', 'Perfect!') + (combo > 1 ? ' ×' + combo : ''), cur.x + BW / 2, cur.y - 10, '#fbbf24'); beep(880, 0.12); }
        else beep(520, 0.08);
        hud();
    }
    function fail() {
        cur.status = 'out';
        lives--; combo = 0;
        hud(true);
        beep(150, 0.25);
        if (lives <= 0) { over = true; endT = 0.7; }
    }

    function update(dt) {
        t += dt * 1000;
        var n = tower.length;
        swayX += Math.cos(t / 200) * swayHard(n) * COLW * dt * 60;
        var target = Math.min(camHome(), topY() - 0.62 * H);
        cam += (target - cam) * Math.min(1, dt * 7);
        if (hook.anim >= 0) {
            hook.anim = Math.min(1, hook.anim + dt / 0.5);
            var e = 1 - Math.pow(1 - hook.anim, 2);
            hook.k = hook.from + (hook.to - hook.from) * e;
            if (hook.anim >= 1) hook.anim = -1;
        }
        if (waitT > 0) waitT -= dt;
        if (flash > 0) flash -= dt;
        var b = cur;
        if (b && b.status === 'drop') {
            b.vy += 5 * H * dt; b.y += b.vy * dt;
            var ty = topY();
            if (b.y + BH >= ty) {
                var s = support(), left = b.x, right = b.x + BW, c = left + BW / 2;
                if (right < s.l || left > s.r) b.status = 'miss';
                else if (c < s.l || c > s.r) {
                    var dir = c < s.l ? -1 : 1, px = (dir < 0 ? s.l : s.r) - left;
                    var on = dir > 0 ? px : BW - px;
                    b.status = 'tilt'; b.dir = dir; b.px = px; b.th = 0;
                    b.pX = dir < 0 ? s.l : s.r; b.pY = ty;
                    b.spd = 4 * Math.PI * Math.max(0.5, (BW / 2 - on) / (BW / 2));
                    beep(240, 0.1);
                } else {
                    b.y = ty - BH;
                    land(!s.ground && Math.abs(left - s.l) < BW * 0.1);
                }
            }
        } else if (b && b.status === 'miss') {
            b.vy += 5 * H * dt; b.y += b.vy * dt;
            if (b.y - cam > H) fail();
        } else if (b && b.status === 'tilt') {
            b.th += b.dir * b.spd * dt;
            if (Math.abs(b.th) > 1.3) { b.status = 'fall'; b.vx = b.dir * 0.3 * COLW; b.vy = 0.7 * H; }
        } else if (b && b.status === 'fall') {
            b.th += b.dir * Math.PI / 2 * dt;
            b.pX += b.vx * dt; b.pY += b.vy * dt;
            if (b.pY - cam - BW * 1.2 > H) fail();
        }
        if (!over && (!cur || cur.status === 'land' || cur.status === 'out') && hook.anim < 0 && waitT <= 0) spawn();
        for (var i = pops.length - 1; i >= 0; i--) { pops[i].life -= dt; pops[i].y -= 40 * dt; if (pops[i].life <= 0) pops.splice(i, 1); }
        if (endT >= 0) {
            endT -= dt;
            if (endT < 0) {
                active = false;
                var f = tower.length;
                round.end(f, {
                    heading: T('Tháp đã xong!', 'Tower done!'),
                    text: T('tầng', 'floors') + (best > 1 ? ' · ' + T('hoàn hảo liên tiếp nhiều nhất ×', 'best perfect streak ×') + best : ''),
                });
            }
        }
    }

    // ----- Vẽ -----
    function mix(a, b, p) { return 'rgb(' + [0, 1, 2].map(function (i) { return Math.round(a[i] + (b[i] - a[i]) * p); }).join(',') + ')'; }
    function skyAt(p) {
        var i = Math.min(SKY.length - 1, Math.floor(p)), j = Math.min(SKY.length - 1, i + 1);
        return mix(SKY[i], SKY[j], i === j ? 0 : p - Math.floor(p));
    }
    function rrect(x, y, w, h, r) {
        ctx.beginPath();
        ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
        ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
    }
    function drawBlock(x, y, b) {
        var col = COLORS[b.c];
        rrect(x, y, BW, BH, 5); ctx.fillStyle = col; ctx.fill();
        ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.fillRect(x + 2, y, BW - 4, 9);
        ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fillRect(x + 2, y + BH - 7, BW - 4, 4);
        ctx.fillStyle = 'rgba(0,0,0,.12)'; ctx.fillRect(x + BW - 12, y + 9, 10, BH - 16);
        for (var k = 0; k < 3; k++) {
            var wx = x + 10 + k * 26, wy = y + 17;
            if (b.i === 0 && k === 1) { ctx.fillStyle = '#7c2d12'; ctx.fillRect(wx + 2, wy + 4, 18, BH - 24); continue; }
            ctx.fillStyle = '#1e293b'; ctx.fillRect(wx, wy, 22, 30);
            ctx.fillStyle = (b.i * 3 + k) % 4 === 1 ? '#bae6fd' : '#fde68a'; ctx.fillRect(wx + 2, wy + 2, 18, 26);
            ctx.fillStyle = '#1e293b'; ctx.fillRect(wx + 10, wy + 2, 2, 26); ctx.fillRect(wx + 2, wy + 13, 18, 2);
        }
        rrect(x, y, BW, BH, 5);
        ctx.lineWidth = b.perfect ? 3 : 1.5;
        ctx.strokeStyle = b.perfect ? '#fbbf24' : 'rgba(0,0,0,.3)'; ctx.stroke();
        if (b.perfect) { ctx.fillStyle = '#fbbf24'; star(x + BW / 2, y + 4, 5); }
    }
    function star(x, y, r) {
        ctx.beginPath();
        for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.45 : r; ctx.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
        ctx.fill();
    }
    function cloud(x, y, s) {
        ctx.beginPath();
        ctx.arc(x, y, 18 * s, 0, 7); ctx.arc(x + 22 * s, y - 10 * s, 22 * s, 0, 7);
        ctx.arc(x + 46 * s, y, 17 * s, 0, 7); ctx.rect(x, y, 46 * s, 17 * s); ctx.fill();
    }
    function drawHook(px, py, a, r, withBlock) {
        var wx = px + Math.sin(a) * r, wy = py + Math.cos(a) * r;
        ctx.strokeStyle = '#334155'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(wx, wy - 10); ctx.stroke();
        ctx.save(); ctx.translate(wx, wy); ctx.rotate(-a);
        ctx.fillStyle = '#f59e0b'; rrect(-11, -20, 22, 14, 3); ctx.fill();
        ctx.fillStyle = '#1f2937'; ctx.fillRect(-11, -14, 22, 3);
        ctx.strokeStyle = '#64748b'; ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(0, 2); ctx.arc(-4, 2, 4, 0, Math.PI * 0.9); ctx.stroke();
        ctx.restore();
        if (withBlock) {
            var bx = wx - BW / 2, by = wy + 0.3 * BH;
            ctx.strokeStyle = '#475569'; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(bx + 10, by); ctx.lineTo(wx, wy); ctx.lineTo(bx + BW - 10, by); ctx.stroke();
            drawBlock(bx, by, { c: (tower.length * 3) % COLORS.length, i: tower.length });
        }
    }

    function draw() {
        ctx.setTransform(S * DPR, 0, 0, S * DPR, 0, 0);
        var climbed = camHome() - cam, p = Math.max(0, climbed * 1.5 / 900);
        var g = ctx.createLinearGradient(0, 0, 0, H);
        g.addColorStop(0, skyAt(p + 1)); g.addColorStop(1, skyAt(p));
        ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        if (p > 2.5) {
            ctx.fillStyle = 'rgba(255,255,255,' + Math.min(0.9, (p - 2.5) * 0.6) + ')';
            stars.forEach(function (s) { ctx.fillRect(s.x * W, s.y * H, s.r, s.r); });
        }
        ctx.fillStyle = 'rgba(255,255,255,' + (0.85 * Math.max(0.15, Math.min(1, 4 - p))).toFixed(2) + ')';
        clouds.forEach(function (c) { cloud(c.x * (W + 120) - 60, (c.y * H + climbed * 0.35) % (H * 1.4) - 0.2 * H, c.s); });
        var gs = -cam;
        // Phố xa (thị sai chậm hơn).
        var sb = 0.84 * H + (gs - 0.84 * H) * 0.5;
        if (sb - 180 < H) skyline.forEach(function (b) {
            ctx.fillStyle = b.c > 0.5 ? '#6d8fb8' : '#5b7aa3'; ctx.fillRect(b.x, sb - b.h, b.w, b.h + 40);
            ctx.fillStyle = 'rgba(254,243,199,.55)';
            for (var yy = sb - b.h + 8; yy < sb - 8; yy += 14) for (var xx = b.x + 5; xx < b.x + b.w - 8; xx += 10) if ((xx * 7 + yy) % 3 < 1.6) ctx.fillRect(xx, yy, 4, 6);
        });
        // Đất và móng.
        if (gs < H) {
            ctx.fillStyle = '#4ade80'; ctx.fillRect(0, gs, W, H - gs + 2);
            ctx.fillStyle = '#16a34a'; ctx.fillRect(0, gs + 10, W, H);
            ctx.fillStyle = '#94a3b8'; ctx.fillRect(colX, gs - 2, COLW, 12);
            ctx.fillStyle = '#facc15';
            for (var sx = colX; sx < colX + COLW; sx += 24) ctx.fillRect(sx, gs + 3, 12, 4);
        }
        ctx.save(); ctx.translate(colX, -cam);
        tower.forEach(function (b) {
            var y = -(b.i + 1) * BH;
            if (y - cam < H && y + BH - cam > -BH) drawBlock(blockLeft(b), y, b);
        });
        var c = cur;
        if (c && (c.status === 'drop' || c.status === 'miss')) drawBlock(c.x, c.y, { c: (tower.length * 3) % COLORS.length, i: tower.length });
        if (c && (c.status === 'tilt' || c.status === 'fall')) {
            ctx.save(); ctx.translate(c.pX, c.pY); ctx.rotate(c.th);
            drawBlock(-c.px, -BH, { c: (tower.length * 3) % COLORS.length, i: tower.length });
            ctx.restore();
        }
        ctx.restore();
        var r = rope(), a = hookAngle();
        if (active || !over) drawHook(colX + COLW / 2, (active ? hook.k : -0.5) * r, active ? a : 0, r, c && c.status === 'swing');
        ctx.textAlign = 'center'; ctx.font = 'bold 22px system-ui, sans-serif';
        pops.forEach(function (q) {
            ctx.globalAlpha = Math.max(0, q.life);
            ctx.lineWidth = 4; ctx.strokeStyle = '#1e1b4b'; ctx.strokeText(q.text, colX + q.x, q.y - cam);
            ctx.fillStyle = q.color; ctx.fillText(q.text, colX + q.x, q.y - cam);
        });
        ctx.globalAlpha = 1;
        if (active && !dropped && c && c.status === 'swing') {
            ctx.font = 'bold 18px system-ui, sans-serif';
            var msg = T('Chạm để thả khối', 'Tap to drop'), y = -cam + 32;
            ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(30,27,75,.8)'; ctx.strokeText(msg, W / 2, Math.min(H - 14, y));
            ctx.fillStyle = '#fff'; ctx.fillText(msg, W / 2, Math.min(H - 14, y));
        }
        if (flash > 0) { ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.fillRect(0, 0, W, H); }
    }

    var last = performance.now();
    function frame(now) {
        var dt = Math.min(0.05, (now - last) / 1000); last = now;
        if (active) update(dt);
        clouds.forEach(function (c) { c.x += c.v * dt * (calm ? 0.3 : 1); if (c.x > 1.1) c.x = -0.1; if (c.x < -0.1) c.x = 1.1; });
        draw();
        requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);

    // Âm thanh nhỏ, chỉ tạo sau lần chạm đầu.
    var ac = null;
    function beep(f, d) {
        if (!ac) return;
        try {
            var o = ac.createOscillator(), v = ac.createGain();
            o.frequency.value = f; o.type = 'triangle';
            v.gain.setValueAtTime(0.08, ac.currentTime); v.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + d);
            o.connect(v); v.connect(ac.destination); o.start(); o.stop(ac.currentTime + d);
        } catch (e) { /* không có âm thanh */ }
    }
    function wake() {
        if (ac) return;
        var A = window.AudioContext || window.webkitAudioContext;
        if (A) try { ac = new A(); } catch (e) { ac = null; }
    }

    play.addEventListener('pointerdown', function (e) { e.preventDefault(); wake(); drop(); });
    addEventListener('keydown', function (e) {
        if (!active || (e.key !== ' ' && e.key !== 'Enter')) return;
        e.preventDefault();
        if (!e.repeat) { wake(); drop(); }
    });

    var round = Round({
        title: T('Xây tháp', 'Tower Stack'),
        help: T('Cần cẩu đung đưa khối nhà. Chạm, bấm chuột hoặc nhấn Space/Enter để thả cho khối chồng lên tháp. Lệch quá nửa khối là khối đổ; rơi hỏng 3 lần là hết lượt. Mỗi tầng đặt được là 1 điểm.',
            'The crane swings a block. Tap, click or press Space/Enter to drop it onto the tower. Miss by more than half a block and it tips off; 3 misses end the round. Each floor scores 1 point.'),
        start: function () {
            tower = []; cur = null; lives = MAX_LIVES; combo = 0; best = 0; t = 0; swayX = 0;
            hardMode = false; ropeF = 0.4; waitT = 0.2; endT = -1; flash = 0; pops = []; dropped = 0; over = false;
            hook = { k: -1.5, from: -1.5, to: -1.5, anim: -1 };
            cam = camHome(); active = true;
            hud();
        },
    });
    cam = camHome(); lives = MAX_LIVES; combo = 0; hud();
})();
