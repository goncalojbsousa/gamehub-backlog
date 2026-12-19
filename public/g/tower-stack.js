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
 *   và bầu trời đều tự vẽ bằng canvas; tiếng động và hạt/chữ bay dùng fx.js chung của Game9K.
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
    var COLORS = ['#fb7185', '#38bdf8', '#a78bfa', '#34d399', '#fb923c', '#facc15', '#f472b6', '#2dd4bf'];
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
        skyline = [[], []];
        for (var L = 0; L < 2; L++) {
            x = -20 - L * 17;
            while (x < W + 20) { var w = 26 + sr() * 50; skyline[L].push({ x: x, w: w, h: (L ? 50 : 90) + sr() * (L ? 110 : 120), c: sr(), ant: sr() < 0.3 }); x += w + (L ? 6 : 2); }
        }
        if (!clouds.length) for (var i = 0; i < 5; i++) clouds.push({ x: rnd(0, 1), y: rnd(-0.1, 0.7), s: rnd(0.7, 1.3), v: rnd(-0.012, 0.012) || 0.006 });
        if (!stars.length) for (var j = 0; j < 60; j++) stars.push({ x: Math.random(), y: Math.random(), r: rnd(0.6, 1.8) });
    }
    if (window.ResizeObserver) new ResizeObserver(resize).observe(play);
    addEventListener('resize', resize);
    resize();

    // Trạng thái lượt.
    var active = false, over = false, t = 0, cam = 0, tower = [], cur = null, lives, combo, best;
    var hook = { k: -1.5, from: -1.5, to: -1.5, anim: -1 }, initAngle = 0, ropeF = 0.4, hardMode = false;
    var swayX = 0, waitT = 0, endT = -1, flash = 0, pops = [], dropped = 0, parts = [], rings = [];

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
        rings.push({ x: wx, y: wy + cam, w: 18, h: 18, life: 0.3, max: 0.3, color: '255,255,255' });
        beep('tap');
    }

    function hud(hit) {
        $('floors').textContent = num(tower.length);
        var l = $('lives'), s = '';
        for (var i = 0; i < MAX_LIVES; i++) s += i < lives ? '♥' : '<i>♥</i>';
        l.innerHTML = s;
        if (hit) bump(l);
        $('combo').textContent = combo ? '×' + combo : '0';
    }
    function bump(el) { el.classList.remove('hit'); void el.offsetWidth; el.classList.add('hit'); }
    // Toạ độ thế giới → toạ độ màn hình (cho FX.float / FX.burst của fx.js).
    function screenAt(x, y) { var r = play.getBoundingClientRect(); return [r.left + (colX + x) * S, r.top + (y - cam) * S]; }
    function dust(x, y, n, color, up) {
        if (calm) return;
        for (var i = 0; i < n; i++) {
            var side = i % 2 ? 1 : -1;
            parts.push({ x: x + rnd(-BW / 2, BW / 2), y: y - rnd(0, 4), vx: side * rnd(20, 110), vy: -rnd(10, up || 60), g: 140, size: rnd(3, 7), life: rnd(0.35, 0.7), max: 0.7, color: color });
        }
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
        tower[n].sq = 0.28;
        dust(cur.x + BW / 2, cur.y + BH, 16, 'rgba(226,232,240,', 50);
        var at = screenAt(cur.x + BW / 2, cur.y);
        if (perfect) {
            pop(T('Hoàn hảo!', 'Perfect!'), cur.x + BW / 2, cur.y - 14, '#fde047');
            rings.push({ x: cur.x + BW / 2, y: cur.y + BH / 2, w: BW, h: BH, life: 0.55, max: 0.55, color: '253,224,71' });
            if (!calm) for (var i = 0; i < 18; i++) {
                var a = Math.PI * 2 * i / 18;
                parts.push({ x: cur.x + BW / 2 + Math.cos(a) * BW * 0.5, y: cur.y + BH / 2 + Math.sin(a) * BH * 0.5, vx: Math.cos(a) * 160, vy: Math.sin(a) * 120 - 40, g: 120, size: rnd(3, 6), life: rnd(0.5, 0.8), max: 0.8, color: 'rgba(253,224,71,', star: true });
            }
            if (window.FX) { FX.burst(at[0], at[1], '#fde047', 16); if (combo > 1) FX.float(at[0], at[1] - 34, '×' + combo, '#fbbf24', 34); }
            beep('good');
        } else {
            if (window.FX) FX.float(at[0], at[1] - 10, '+1', '#34d399', 24);
            beep('drop');
        }
        hud();
        bump($('floors'));
    }
    function fail() {
        cur.status = 'out';
        lives--; combo = 0;
        hud(true);
        beep('bad');
        if (window.FX) FX.shake(play);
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
                    dust(b.pX - b.dir * 10, ty, 8, 'rgba(226,232,240,', 40);
                    beep('tap');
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
        tower.forEach(function (tb) { if (tb.sq > 0) tb.sq -= dt; });
        parts = parts.filter(function (q) { q.life -= dt; q.vy += q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= 0.97; return q.life > 0; });
        rings = rings.filter(function (q) { q.life -= dt; return q.life > 0; });
        for (var i = pops.length - 1; i >= 0; i--) { pops[i].life -= dt; pops[i].y -= 40 * dt; if (pops[i].life <= 0) pops.splice(i, 1); }
        if (endT >= 0) {
            endT -= dt;
            if (endT < 0) {
                active = false;
                var f = tower.length;
                if (f >= 10 && window.FX) { FX.confetti(); beep('win'); } else beep('lose');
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
        ctx.fillStyle = 'rgba(15,23,42,.2)'; rrect(x + 4, y + 5, BW, BH, 7); ctx.fill();
        rrect(x, y, BW, BH, 7); ctx.fillStyle = col; ctx.fill();
        var g = ctx.createLinearGradient(x, 0, x + BW, 0);
        g.addColorStop(0, 'rgba(255,255,255,.28)'); g.addColorStop(0.45, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(15,23,42,.22)');
        ctx.fillStyle = g; ctx.fill();
        ctx.fillStyle = 'rgba(15,23,42,.3)'; rrect(x - 3, y, BW + 6, 9, 3); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.fillRect(x - 1, y + 1.5, BW + 2, 2);
        ctx.fillStyle = 'rgba(255,255,255,.22)'; ctx.fillRect(x + 4, y + BH - 7, BW - 8, 3);
        for (var k = 0; k < 3; k++) {
            var wx = x + 10 + k * 26, wy = y + 17;
            if (b.i === 0 && k === 1) {
                ctx.fillStyle = '#1e1b4b'; rrect(wx + 1, wy + 2, 20, BH - 21, 5); ctx.fill();
                ctx.fillStyle = '#fbbf24'; ctx.fillRect(wx + 15, wy + 22, 3, 3);
                ctx.fillStyle = '#f5f3ff'; rrect(wx - 3, wy - 4, 28, 6, 3); ctx.fill();
                continue;
            }
            var lit = (b.i * 3 + k) % 4 !== 1;
            ctx.fillStyle = '#1e1b4b'; rrect(wx, wy, 22, 29, 4); ctx.fill();
            var wg = ctx.createLinearGradient(0, wy, 0, wy + 29);
            wg.addColorStop(0, lit ? '#fef9c3' : '#e0f2fe'); wg.addColorStop(1, lit ? '#fbbf24' : '#7dd3fc');
            ctx.fillStyle = wg; rrect(wx + 2, wy + 2, 18, 25, 3); ctx.fill();
            ctx.fillStyle = 'rgba(255,255,255,.45)';
            ctx.beginPath(); ctx.moveTo(wx + 3, wy + 14); ctx.lineTo(wx + 12, wy + 3); ctx.lineTo(wx + 16, wy + 3); ctx.lineTo(wx + 3, wy + 19); ctx.fill();
            ctx.fillStyle = '#1e1b4b'; ctx.fillRect(wx + 10, wy + 2, 2, 25);
            ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillRect(wx - 2, wy + 29, 26, 3);
        }
        if (b.perfect) {
            rrect(x, y, BW, BH, 7);
            ctx.save(); ctx.shadowColor = '#fde047'; ctx.shadowBlur = 10;
            ctx.lineWidth = 3; ctx.strokeStyle = '#fde047'; ctx.stroke(); ctx.restore();
            ctx.fillStyle = '#fde047'; star(x + BW / 2, y + 5, 6);
        }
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
        ctx.fillStyle = 'rgba(15,23,42,.2)'; rrect(-10, -17, 24, 15, 4); ctx.fill();
        ctx.fillStyle = '#fbbf24'; rrect(-12, -20, 24, 15, 4); ctx.fill();
        ctx.fillStyle = '#1e1b4b';
        for (var q = -10; q < 12; q += 6) { ctx.beginPath(); ctx.moveTo(q, -20); ctx.lineTo(q + 3, -20); ctx.lineTo(q, -5); ctx.lineTo(q - 3, -5); ctx.fill(); }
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
        var sunA = Math.max(0, 1 - p / 2.5);
        if (sunA > 0) {
            var sx0 = W * 0.78, sy0 = H * 0.16 + climbed * 0.08, sg = ctx.createRadialGradient(sx0, sy0, 0, sx0, sy0, 120);
            sg.addColorStop(0, 'rgba(255,251,235,' + sunA + ')'); sg.addColorStop(0.22, 'rgba(254,240,138,' + sunA * 0.9 + ')');
            sg.addColorStop(0.3, 'rgba(254,240,138,' + sunA * 0.25 + ')'); sg.addColorStop(1, 'rgba(254,240,138,0)');
            ctx.fillStyle = sg; ctx.fillRect(sx0 - 120, sy0 - 120, 240, 240);
        }
        ctx.fillStyle = 'rgba(255,255,255,' + (0.9 * Math.max(0.15, Math.min(1, 4 - p))).toFixed(2) + ')';
        clouds.forEach(function (c) { cloud(c.x * (W + 120) - 60, (c.y * H + climbed * 0.35) % (H * 1.4) - 0.2 * H, c.s); });
        var gs = -cam;
        // Phố xa hai lớp (thị sai chậm hơn), sương mờ ở chân trời.
        [0.3, 0.5].forEach(function (par, L) {
            var sb = 0.84 * H + (gs - 0.84 * H) * par + (L ? 0 : -6);
            if (sb - 230 > H) return;
            skyline[L].forEach(function (b) {
                ctx.fillStyle = L ? (b.c > 0.5 ? '#6b8cc7' : '#5a78b5') : (b.c > 0.5 ? '#a9c6ec' : '#9bb8e2');
                rrect(b.x, sb - b.h, b.w, b.h + 60, 3); ctx.fill();
                if (b.ant) ctx.fillRect(b.x + b.w / 2 - 1, sb - b.h - 14, 2, 14);
                if (!L) return;
                ctx.fillStyle = 'rgba(254,243,199,.6)';
                for (var yy = sb - b.h + 9; yy < sb - 8; yy += 14) for (var xx = b.x + 5; xx < b.x + b.w - 8; xx += 10) if ((xx * 7 + yy) % 3 < 1.6) ctx.fillRect(xx, yy, 4, 6);
            });
            if (!L) {
                var hz = ctx.createLinearGradient(0, sb - 70, 0, sb);
                hz.addColorStop(0, 'rgba(255,255,255,0)'); hz.addColorStop(1, 'rgba(255,255,255,.35)');
                ctx.fillStyle = hz; ctx.fillRect(0, sb - 70, W, 70);
            }
        });
        // Đất, hàng cây và móng công trình.
        if (gs < H) {
            var gg = ctx.createLinearGradient(0, gs, 0, gs + 120);
            gg.addColorStop(0, '#4ade80'); gg.addColorStop(1, '#15803d');
            ctx.fillStyle = gg; ctx.fillRect(0, gs, W, H - gs + 2);
            for (var tx = 8; tx < W; tx += 46) {
                if (tx > colX - 24 && tx < colX + COLW + 24) continue;
                ctx.fillStyle = '#7c4a2a'; ctx.fillRect(tx - 2, gs - 12, 4, 12);
                ctx.fillStyle = Math.round(tx) % 92 < 46 ? '#22c55e' : '#16a34a';
                ctx.beginPath(); ctx.arc(tx, gs - 18, 11, 0, 7); ctx.arc(tx - 7, gs - 11, 8, 0, 7); ctx.arc(tx + 7, gs - 11, 8, 0, 7); ctx.fill();
            }
            ctx.fillStyle = 'rgba(15,23,42,.18)'; ctx.fillRect(colX - 6, gs + 8, COLW + 12, 6);
            ctx.fillStyle = '#cbd5e1'; rrect(colX - 8, gs - 3, COLW + 16, 13, 4); ctx.fill();
            ctx.fillStyle = '#94a3b8'; ctx.fillRect(colX - 8, gs + 6, COLW + 16, 4);
            ctx.save(); rrect(colX - 8, gs - 3, COLW + 16, 13, 4); ctx.clip();
            ctx.fillStyle = '#fbbf24';
            for (var sx = colX - 8; sx < colX + COLW + 8; sx += 22) { ctx.beginPath(); ctx.moveTo(sx, gs + 6); ctx.lineTo(sx + 8, gs - 3); ctx.lineTo(sx + 16, gs - 3); ctx.lineTo(sx + 8, gs + 6); ctx.fill(); }
            ctx.restore();
        }
        ctx.save(); ctx.translate(colX, -cam);
        tower.forEach(function (b) {
            var y = -(b.i + 1) * BH;
            if (y - cam > H || y + BH - cam < -BH) return;
            var bx = blockLeft(b);
            if (b.sq > 0 && !calm) {
                var k = Math.sin(Math.PI * b.sq / 0.28) * 0.1;
                ctx.save(); ctx.translate(bx + BW / 2, y + BH); ctx.scale(1 + k * 0.6, 1 - k);
                drawBlock(-BW / 2, -BH, b); ctx.restore();
            } else drawBlock(bx, y, b);
        });
        rings.forEach(function (q) {
            var k = 1 - q.life / q.max, ww = q.w * (1 + k * 0.7) + 10, hh = q.h * (1 + k * 0.7) + 10;
            ctx.save(); ctx.shadowColor = 'rgba(' + q.color + ',1)'; ctx.shadowBlur = 14;
            ctx.strokeStyle = 'rgba(' + q.color + ',' + (1 - k) + ')'; ctx.lineWidth = 2 + 6 * (1 - k);
            rrect(q.x - ww / 2, q.y - hh / 2, ww, hh, q.w === q.h ? ww / 2 : 12); ctx.stroke(); ctx.restore();
        });
        parts.forEach(function (q) {
            ctx.fillStyle = q.color + Math.max(0, q.life / q.max).toFixed(2) + ')';
            if (q.star) star(q.x, q.y, q.size); else { ctx.beginPath(); ctx.arc(q.x, q.y, q.size * (0.5 + 0.5 * q.life / q.max), 0, 7); ctx.fill(); }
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
        ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.font = '800 24px system-ui, sans-serif';
        pops.forEach(function (q) {
            ctx.globalAlpha = Math.max(0, q.life);
            ctx.lineWidth = 4; ctx.strokeStyle = '#1e1b4b'; ctx.strokeText(q.text, colX + q.x, q.y - cam);
            ctx.fillStyle = q.color; ctx.fillText(q.text, colX + q.x, q.y - cam);
        });
        ctx.globalAlpha = 1;
        if (active && c && c.status === 'swing' && hook.anim < 0 && dropped < 2 && lives === MAX_LIVES) {
            var pulse = 0.5 + 0.5 * Math.sin(performance.now() / 220), hy = hook.k * r + Math.cos(a) * r + 1.3 * BH;
            ctx.save();
            if (!dropped) {
                ctx.strokeStyle = 'rgba(255,255,255,' + (0.5 + 0.5 * pulse) + ')'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
                for (var ar = 0; ar < 2; ar++) { var ay = hy + 16 + ar * 16 + pulse * 6; ctx.beginPath(); ctx.moveTo(W / 2 - 12, ay); ctx.lineTo(W / 2, ay + 10); ctx.lineTo(W / 2 + 12, ay); ctx.stroke(); }
            } else {
                var gx = colX + blockLeft(tower[tower.length - 1]) + BW / 2;
                ctx.setLineDash([6, 8]); ctx.strokeStyle = 'rgba(255,255,255,' + (0.35 + 0.4 * pulse) + ')'; ctx.lineWidth = 3;
                ctx.beginPath(); ctx.moveTo(gx, hy + 8); ctx.lineTo(gx, topY() - cam - 4); ctx.stroke(); ctx.setLineDash([]);
            }
            var msg = dropped ? T('Thả khi khối ở ngay trên tháp', 'Drop when it is right above the tower') : T('Chạm để thả', 'Tap to drop');
            ctx.font = '800 18px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            var mw = ctx.measureText(msg).width + 32, my = Math.min(H - 30, Math.max(hy + 78, (topY() - cam + hy) / 2 + 20));
            ctx.fillStyle = 'rgba(30,27,75,.82)'; rrect(W / 2 - mw / 2, my - 19, mw, 38, 19); ctx.fill();
            ctx.fillStyle = '#fff'; ctx.fillText(msg, W / 2, my + 1);
            ctx.restore();
        }
        var vg = ctx.createRadialGradient(W / 2, H * 0.45, Math.min(W, H) * 0.45, W / 2, H * 0.45, Math.max(W, H) * 0.8);
        vg.addColorStop(0, 'rgba(15,23,42,0)'); vg.addColorStop(1, 'rgba(15,23,42,.22)');
        ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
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

    // Tiếng: dùng FX.sound của fx.js (WebAudio, chỉ sau lần chạm đầu, có nút tắt).
    function beep(kind) { if (window.FX) FX.sound(kind); }
    if (window.FX) FX.soundButton(document.body);

    play.addEventListener('pointerdown', function (e) { e.preventDefault(); drop(); });
    addEventListener('keydown', function (e) {
        if (!active || (e.key !== ' ' && e.key !== 'Enter')) return;
        e.preventDefault();
        if (!e.repeat) drop();
    });

    var round = Round({
        title: T('Xây tháp', 'Tower Stack'),
        help: T('Chạm để thả khối nhà, chồng tháp thật cao. Rơi hỏng 3 khối là hết lượt.',
            'Tap to drop each block and stack the tallest tower. Drop 3 and the round is over.'),
        chip: {}, // chạm đâu cũng là thả khối, và game đã có dòng "Chạm để thả": không thêm bong bóng
        start: function () {
            tower = []; cur = null; lives = MAX_LIVES; combo = 0; best = 0; t = 0; swayX = 0;
            hardMode = false; ropeF = 0.4; waitT = 0.2; endT = -1; flash = 0; pops = []; parts = []; rings = []; dropped = 0; over = false;
            hook = { k: -1.5, from: -1.5, to: -1.5, anim: -1 };
            cam = camHome(); active = true;
            hud();
        },
    });
    cam = camHome(); lives = MAX_LIVES; combo = 0; hud();
    // Hình minh hoạ nhỏ trên màn bắt đầu: cần cẩu thả khối xuống tháp.
    var cover = document.querySelector('.cover'), art = document.createElement('div');
    art.className = 'art';
    art.innerHTML = '<svg viewBox="0 0 120 112" width="120" height="112" aria-hidden="true">' +
        '<line x1="70" y1="0" x2="70" y2="14" stroke="#c4b5fd" stroke-width="2"/><rect x="63" y="12" width="14" height="7" rx="2" fill="#fbbf24"/>' +
        '<g class="swing"><rect x="52" y="22" width="36" height="24" rx="4" fill="#38bdf8"/><rect x="57" y="29" width="8" height="10" rx="2" fill="#fef3c7"/><rect x="75" y="29" width="8" height="10" rx="2" fill="#fef3c7"/></g>' +
        '<path d="M64 51l6 6 6-6" stroke="#f5f3ff" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round" class="blink"/>' +
        '<rect x="40" y="62" width="40" height="22" rx="4" fill="#fb7185"/><rect x="45" y="68" width="8" height="10" rx="2" fill="#fef3c7"/><rect x="67" y="68" width="8" height="10" rx="2" fill="#fef3c7"/>' +
        '<rect x="38" y="84" width="40" height="22" rx="4" fill="#34d399"/><rect x="43" y="90" width="8" height="10" rx="2" fill="#fef3c7"/><rect x="65" y="90" width="8" height="10" rx="2" fill="#fef3c7"/>' +
        '<rect x="20" y="106" width="80" height="5" rx="2.5" fill="#94a3b8"/></svg>';
    if (cover) cover.insertBefore(art, cover.querySelector('p'));
})();
