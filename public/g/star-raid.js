/*
 * The MIT License (MIT)
 *
 * Copyright (c) 2014 Jack Rugile
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy of
 * this software and associated documentation files (the "Software"), to deal in
 * the Software without restriction, including without limitation the rights to
 * use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of
 * the Software, and to permit persons to whom the Software is furnished to do so,
 * subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS
 * FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR
 * COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER
 * IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN
 * CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
 *
 * ---------------------------------------------------------------------------
 * Chuyển thể từ github.com/jackrugile/radius-raid-js13k (commit 361ab51), MIT.
 * Game9K gộp util, definitions, hero, enemy, bullet, explosion, powerup,
 * particle, particleemitter, textpop, levelpop và phần chơi của game.js vào một
 * file. Thay đổi:
 * - Bỏ menu/stats/credits/pause vẽ bằng font điểm ảnh, bỏ phần lưu số liệu vào bộ nhớ trình duyệt,
 *   bỏ favicon và jsfxr (tệp nén không kèm giấy phép rõ ràng); tiếng làm lại bằng
 *   WebAudio đơn giản, chỉ bật sau lần chạm/phím đầu.
 * - Màn bắt đầu/hết lượt dùng Round() của shell.js; Điểm, Cấp, Máu hiện ở HUD HTML.
 * - Vật phẩm vẽ bằng biểu tượng thay cho chữ tiếng Anh; chữ nổi chỉ còn số.
 * - Một canvas theo kích thước khung (devicePixelRatio <= 2), tầm nhìn co giãn,
 *   camera theo tàu; sân là hình tròn bán kính 800 (diện tích gần bằng sân
 *   1600x1200 gốc) có viền phát sáng; vật bay vào từ mép tròn theo hướng như gốc
 *   (thẳng / chéo / lang thang), lọt ra ngoài vòng thì biến mất.
 * - Giao diện Game9K: tàu và đạn phát sáng, hình minh hoạ điều khiển ở màn bắt
 *   đầu, gợi ý trong lượt đầu, fx.js cho chữ bay, rung và nút tiếng.
 * - Điện thoại: cần điều khiển ảo nửa trái; tự bắn vật gần nhất, hoặc chạm-giữ
 *   nửa phải để ngắm. Laptop như gốc (WASD/mũi tên, chuột, F tự bắn), P/Esc tạm
 *   dừng, M tắt tiếng; tạm dừng khi tab ẩn.
 * - Sửa: sinh địch theo từng tick nguyên (đúng nhịp ở màn 120 Hz), mất máu/hồi
 *   máu nhân dt, đạn không bị xoá hai lần, biến toàn cục lạc trong địch số 8.
 * Điểm giữ như gốc: cộng `value` của mỗi vật bị phá (cộng levelDiffOffset*5 sau cấp 13).
 */
(function () {
    'use strict';
    var $ = {};
    var pi = Math.PI, twopi = pi * 2;
    var byId = function (id) { return document.getElementById(id); };
    var cv = byId('view'), ctx = cv.getContext('2d');
    var reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* -- util */
    function rand(min, max) { return Math.random() * (max - min) + min; }
    function distance(ax, ay, bx, by) { var dx = ax - bx, dy = ay - by; return Math.sqrt(dx * dx + dy * dy); }
    function arcInRect(ax, ay, ar, rx, ry, rw, rh) { return !(ax + ar <= rx || ax - ar >= rx + rw || ay + ar <= ry || ay - ar >= ry + rh); }
    function arcIntersectingRect(ax, ay, ar, rx, ry, rw, rh) { return !(ax <= rx - ar || ax >= rx + rw + ar || ay <= ry - ar || ay >= ry + rh + ar); }
    function pointInRect(px, py, rx, ry, rw, rh) { return px >= rx && px <= rx + rw && py >= ry && py <= ry + rh; }
    function circle(x, y, r) { ctx.beginPath(); ctx.arc(x, y, r <= 0 ? 1 : r, 0, twopi, false); }
    function fillCircle(x, y, r, s) { circle(x, y, r); ctx.fillStyle = s; ctx.fill(); }
    function strokeCircle(x, y, r, s, w) { circle(x, y, r); ctx.lineWidth = w; ctx.strokeStyle = s; ctx.stroke(); }
    function hsla(h, s, l, a) { return 'hsla(' + h + ',' + s + '%,' + l + '%,' + a + ')'; }
    /** The field is a circle of radius R centred at (R, R). */
    var R = 800;
    function fromCentre(x, y) { return distance(x, y, R, R); }
    function inField(x, y, margin) { return fromCentre(x, y) <= R + (margin || 0); }

    /* -- sound (WebAudio, made on the spot) */
    var sfx = (function () {
        var ac = null, last = {}, noiseBuf = null;
        var gap = { shoot: 70, hit: 45, explosion: 60, damage: 140 };
        function unlock() {
            if (!ac) {
                var C = window.AudioContext || window.webkitAudioContext;
                if (!C) return;
                try { ac = new C(); } catch (e) { return; }
                noiseBuf = ac.createBuffer(1, ac.sampleRate * 0.5, ac.sampleRate);
                var d = noiseBuf.getChannelData(0);
                for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
            }
            if (ac.state === 'suspended') ac.resume();
        }
        function env(g, t, vol, dur) { g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); g.connect(ac.destination); }
        function tone(f1, f2, dur, type, vol, delay) {
            var t = ac.currentTime + (delay || 0), o = ac.createOscillator(), g = ac.createGain();
            o.type = type; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + dur);
            o.connect(g); env(g, t, vol, dur); o.start(t); o.stop(t + dur + 0.05);
        }
        function noise(dur, vol, freq) {
            var t = ac.currentTime, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
            s.buffer = noiseBuf; f.type = 'lowpass'; f.frequency.setValueAtTime(freq, t); f.frequency.exponentialRampToValueAtTime(80, t + dur);
            s.connect(f); f.connect(g); env(g, t, vol, dur); s.start(t); s.stop(t + dur + 0.05);
        }
        function play(name) {
            if (!ac || !FX.soundOn() || ac.state !== 'running') return;
            var now = performance.now();
            if (gap[name] && last[name] && now - last[name] < gap[name]) return;
            last[name] = now;
            if (name === 'shoot') tone(900, 220, 0.08, 'square', 0.025);
            else if (name === 'hit') tone(rand(300, 500), 90, 0.07, 'triangle', 0.06);
            else if (name === 'explosion') noise(0.35, 0.18, 1800);
            else if (name === 'damage') noise(0.12, 0.1, 600);
            else if (name === 'powerup') { tone(500, 1000, 0.12, 'sine', 0.12); tone(750, 1500, 0.15, 'sine', 0.1, 0.08); }
            else if (name === 'levelup') { tone(440, 440, 0.12, 'triangle', 0.1); tone(660, 660, 0.12, 'triangle', 0.1, 0.1); tone(880, 880, 0.2, 'triangle', 0.1, 0.2); }
            else if (name === 'death') { noise(1.2, 0.3, 2500); tone(300, 40, 1, 'sawtooth', 0.08); }
        }
        return { unlock: unlock, play: play };
    })();

    /* -- definitions */
    function spd(e, v) { return $.slow ? (v === undefined ? e.speed : v) / $.slowEnemyDivider : (v === undefined ? e.speed : v); }
    // `start`: angle on the rim where it came in. Straight = a chord, diagonal = 45° off centre.
    function edgeDir(start) { return start + pi + rand(-0.7, 0.7); }
    function diagDir(start) { return start + pi + (Math.random() < 0.5 ? -1 : 1) * pi / 4; }
    function straight() { var s = spd(this); this.vx = Math.cos(this.direction) * s; this.vy = Math.sin(this.direction) * s; }
    function homing() {
        var s = spd(this), d = Math.atan2($.hero.y - this.y, $.hero.x - this.x);
        this.vx = Math.cos(d) * s; this.vy = Math.sin(d) * s;
    }
    function weaving() {
        var s = spd(this), d = Math.atan2($.hero.y - this.y, $.hero.x - this.x) + Math.cos($.tick / 50);
        this.vx = Math.cos(d) * s; this.vy = Math.sin(d) * s;
    }
    function fromEdge() { this.direction = edgeDir(this.start); }

    var ENEMIES = [
        { value: 5, speed: 1.5, life: 1, radius: 15, hue: 180, lockBounds: 1, setup: fromEdge, behavior: straight }, // 0 horizontal / vertical
        { value: 10, speed: 1.5, life: 2, radius: 15, hue: 120, lockBounds: 1, setup: function () { this.direction = diagDir(this.start); }, behavior: straight }, // 1 diagonal
        { value: 15, speed: 1.5, life: 2, radius: 20, hue: 330, behavior: homing }, // 2 homing
        { value: 20, speed: 0.5, life: 3, radius: 50, hue: 210, canSpawn: 1, behavior: homing, // 3 splitter
            death: function () {
                if (!this.canSpawn) return;
                for (var i = 0; i < 4; i++) {
                    var e = spawnEnemy(this.type);
                    e.radius = 20; e.canSpawn = 0; e.speed = 1; e.life = 1; e.value = 5;
                    e.x = this.x + (i === 0 ? -45 : i === 1 ? 45 : 0);
                    e.y = this.y + (i === 2 ? -45 : i === 3 ? 45 : 0);
                    $.enemies.push(e);
                }
            } },
        { value: 25, speed: 2, life: 4, radius: 20, hue: 30, lockBounds: 1, setup: fromEdge, // 4 wanderer
            behavior: function () {
                var s = $.slow ? this.speed / $.slowEnemyDivider : this.speed * rand(1, 2);
                this.direction += rand(-0.15, 0.15);
                this.vx = Math.cos(this.direction) * s; this.vy = Math.sin(this.direction) * s;
            } },
        { value: 30, speed: 1, life: 3, radius: 20, hue: 0, saturation: 0, lightness: 30, behavior: homing }, // 5 stealth
        { value: 35, speed: 0.25, life: 8, radius: 80, hue: 150, behavior: homing }, // 6 big slow
        { value: 40, speed: 2.5, life: 1, radius: 15, hue: 300, behavior: weaving }, // 7 small speedy
        { value: 45, speed: 1.5, growth: 0.1, life: 6, radius: 20, hue: 0, saturation: 0, lightness: 100, // 8 grower
            behavior: function () {
                var s = spd(this), growth = spd(this, this.growth);
                var dx = $.hero.x - this.x, dy = $.hero.y - this.y, d = Math.atan2(dy, dx);
                if (Math.sqrt(dx * dx + dy * dy) > 200) {
                    this.vx = Math.cos(d) * s; this.vy = Math.sin(d) * s;
                    this.fillStyle = hsla(this.hue, this.saturation, this.lightness, 0.1);
                    this.strokeStyle = hsla(this.hue, this.saturation, this.lightness, 1);
                } else {
                    this.vx += rand(-0.25, 0.25); this.vy += rand(-0.25, 0.25);
                    this.radius += growth * $.dt;
                    var hue = rand(0, 360), lightness = rand(50, 80);
                    this.fillStyle = hsla(hue, 100, lightness, 0.2);
                    this.strokeStyle = hsla(hue, 100, lightness, 1);
                }
            } },
        { value: 50, speed: 0.5, angleSpeed: 0.015, life: 2, radius: 20, hue: 60, // 9 circles the ship
            setup: function () {
                var dx = this.x - $.hero.x, dy = this.y - $.hero.y;
                this.angle = Math.atan2(dy, dx);
                this.distance = Math.sqrt(dx * dx + dy * dy);
                if (Math.random() > 0.5) this.angleSpeed = -this.angleSpeed;
            },
            behavior: function () {
                this.distance -= spd(this) * $.dt;
                this.angle += spd(this, this.angleSpeed) * $.dt;
                this.vx = (($.hero.x + Math.cos(this.angle) * this.distance) - this.x) / 50;
                this.vy = (($.hero.y + Math.sin(this.angle) * this.distance) - this.y) / 50;
            } },
        { value: 55, speed: 1, life: 3, radius: 45, hue: 0, canSpawn: 1, spawnTick: 0, spawnMax: 250, // 10 spawner
            behavior: function () {
                weaving.call(this);
                if (!this.canSpawn) return;
                if (this.spawnTick < this.spawnMax) { this.spawnTick += $.dt; return; }
                this.spawnTick = 0;
                var e = spawnEnemy(this.type);
                e.radius = 20; e.canSpawn = 0; e.speed = 3; e.life = 1; e.value = 30; e.x = this.x; e.y = this.y;
                $.enemies.push(e);
            } },
        { value: 60, speed: 1.5, life: 10, radius: 30, hue: 90, // 11 tower at a random spot
            setup: function () { var a = rand(0, twopi), r = Math.sqrt(Math.random()) * (R - 80); this.xTarget = R + Math.cos(a) * r; this.yTarget = R + Math.sin(a) * r; },
            behavior: function () {
                var s = spd(this), dx = this.xTarget - this.x, dy = this.yTarget - this.y, d = Math.atan2(dy, dx);
                if (Math.sqrt(dx * dx + dy * dy) > this.speed) { this.vx = Math.cos(d) * s; this.vy = Math.sin(d) * s; } else { this.vx = this.vy = 0; }
            } },
        { value: 65, speed: 6, life: 1, radius: 5, hue: 0, lockBounds: 1, // 12 fast, random direction
            setup: function () {
                this.radius = rand(15, 35); this.speed = rand(3, 8);
                this.direction = Math.random() > 0.5 ? edgeDir(this.start) : diagDir(this.start);
            },
            behavior: function () {
                straight.call(this);
                this.hue += 10; this.lightness = 50;
                this.fillStyle = hsla(this.hue, 100, this.lightness, 0.2);
                this.strokeStyle = hsla(this.hue, 100, this.lightness, 1);
            } },
    ];

    var LEVELS = [], base = 25;
    for (var li = 0; li < ENEMIES.length; li++) {
        var dist = [];
        for (var di = 0; di < li + 1; di++) {
            var v = di === li ? Math.floor(((li + 1) * base) * 0.75) : (li + 1) * base;
            dist.push(li === 0 ? base : v);
        }
        LEVELS.push({ killsToLevel: 10 + (li + 1) * 7, distribution: dist });
    }

    // Health, slow enemies, fast shot, triple shot, pierce shot.
    var POWERUPS = [
        { hue: 0, saturation: 0, lightness: 100 },
        { hue: 200, saturation: 80, lightness: 75 },
        { hue: 100, saturation: 100, lightness: 60 },
        { hue: 200, saturation: 100, lightness: 60 },
        { hue: 0, saturation: 100, lightness: 60 },
    ];
    var POWER_NAMES = [T('Hồi máu', 'Heal'), T('Làm chậm', 'Slow'), T('Bắn nhanh', 'Rapid fire'), T('Ba tia', 'Triple shot'), T('Đạn xuyên', 'Pierce')];
    function powerColor(i, a) { var p = POWERUPS[i]; return hsla(p.hue, p.saturation, p.lightness, a === undefined ? 1 : a); }
    function powerIcon(type, x, y, s, color) {
        ctx.strokeStyle = color; ctx.lineWidth = Math.max(1.5, s * 0.22); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.beginPath();
        if (type === 0) { ctx.moveTo(x - s * .6, y); ctx.lineTo(x + s * .6, y); ctx.moveTo(x, y - s * .6); ctx.lineTo(x, y + s * .6); }
        else if (type === 1) { ctx.moveTo(x - s * .5, y - s * .6); ctx.lineTo(x + s * .5, y - s * .6); ctx.lineTo(x - s * .5, y + s * .6); ctx.lineTo(x + s * .5, y + s * .6); ctx.closePath(); }
        else if (type === 2) { ctx.moveTo(x - s * .6, y - s * .5); ctx.lineTo(x - s * .1, y); ctx.lineTo(x - s * .6, y + s * .5); ctx.moveTo(x, y - s * .5); ctx.lineTo(x + s * .5, y); ctx.lineTo(x, y + s * .5); }
        else if (type === 3) { for (var k = -1; k <= 1; k++) { ctx.moveTo(x - s * .55, y); ctx.lineTo(x + s * .6, y + k * s * .55); } }
        else { ctx.moveTo(x - s * .65, y); ctx.lineTo(x + s * .6, y); ctx.moveTo(x + s * .25, y - s * .35); ctx.lineTo(x + s * .6, y); ctx.lineTo(x + s * .25, y + s * .35); ctx.moveTo(x - s * .1, y - s * .6); ctx.lineTo(x - s * .1, y + s * .6); }
        ctx.stroke();
    }

    /* -- hero */
    function Hero() {
        this.x = $.ww / 2; this.y = $.wh / 2; this.vx = 0; this.vy = 0;
        this.vmax = 6; this.direction = 0; this.accel = 0.5; this.radius = 10; this.life = 1;
        this.takingDamage = 0; this.fillStyle = '#fff';
        this.weapon = { fireRate: 5, fireRateTick: 5, spread: 0.3, count: 1, fireFlag: 0,
            bullet: { size: 15, lineWidth: 2, damage: 1, speed: 10, piercing: 0, strokeStyle: '#fff' } };
    }
    /** Nearest object on screen, for touch play. */
    function nearestTarget(h) {
        var best = null, bd = Infinity;
        for (var i = 0; i < $.enemies.length; i++) {
            var e = $.enemies[i];
            if (!e.inView) continue;
            var d = distance(h.x, h.y, e.x, e.y) - e.radius;
            if (d < bd) { bd = d; best = e; }
        }
        return best;
    }
    Hero.prototype.update = function () {
        if (this.life <= 0) return;
        var k = $.keys, st = $.stick;
        var ix = (k.right ? 1 : 0) - (k.left ? 1 : 0), iy = (k.down ? 1 : 0) - (k.up ? 1 : 0), lim = this.vmax;
        if (st.id !== null) {
            ix += st.x; iy += st.y;
            if (!k.right && !k.left && !k.up && !k.down) lim = this.vmax * Math.min(1, Math.max(Math.abs(st.x), Math.abs(st.y), Math.sqrt(st.x * st.x + st.y * st.y)));
        }
        ix = Math.max(-1, Math.min(1, ix)); iy = Math.max(-1, Math.min(1, iy));
        if (ix) this.vx = Math.max(-lim, Math.min(lim, this.vx + this.accel * ix * $.dt));
        if (iy) this.vy = Math.max(-lim, Math.min(lim, this.vy + this.accel * iy * $.dt));
        var f = Math.pow(0.9, $.dt);
        this.vx *= f; this.vy *= f;
        this.x += this.vx * $.dt; this.y += this.vy * $.dt;
        // Stay inside the circle.
        var dc = fromCentre(this.x, this.y), lim2 = R - this.radius;
        if (dc > lim2) {
            var nx = (this.x - R) / dc, ny = (this.y - R) / dc, out = this.vx * nx + this.vy * ny;
            this.x = R + nx * lim2; this.y = R + ny * lim2;
            if (out > 0) { this.vx -= out * nx; this.vy -= out * ny; }
        }

        // Aim: mouse; on a phone the right-half finger, else the nearest object.
        var fire = false;
        if ($.mode === 'mouse') {
            this.direction = Math.atan2($.mouse.y - this.y, $.mouse.x - this.x);
            fire = $.autofire || $.mouse.down;
        } else if ($.aim.id !== null) {
            this.direction = Math.atan2($.aim.sy / $.scale - $.screen.y - this.y, $.aim.sx / $.scale - $.screen.x - this.x);
            fire = true;
        } else {
            var t = nearestTarget(this);
            if (t) { this.direction = Math.atan2(t.y - this.y, t.x - this.x); fire = true; }
            else if (Math.abs(this.vx) + Math.abs(this.vy) > 0.5) this.direction = Math.atan2(this.vy, this.vx);
        }

        var w = this.weapon;
        if (w.fireRateTick < w.fireRate) {
            w.fireRateTick += $.dt;
        } else if (fire) {
            sfx.play('shoot');
            w.fireRateTick = Math.min(w.fireRate, w.fireRateTick - w.fireRate);
            w.fireFlag = 6;
            var spreadStart = w.count > 1 ? -w.spread / 2 : 0, spreadStep = w.count > 1 ? w.spread / (w.count - 1) : 0;
            var gunX = this.x + Math.cos(this.direction) * (this.radius + w.bullet.size);
            var gunY = this.y + Math.sin(this.direction) * (this.radius + w.bullet.size);
            var colors = [];
            for (var p = 2; p <= 4; p++) if ($.powerupTimers[p] > 0) colors.push(powerColor(p));
            for (var i = 0; i < w.count; i++) {
                $.bullets.push(new Bullet({
                    x: gunX, y: gunY, speed: w.bullet.speed, direction: this.direction + spreadStart + i * spreadStep,
                    damage: w.bullet.damage, size: w.bullet.size, lineWidth: w.bullet.lineWidth,
                    strokeStyle: colors.length ? colors[Math.floor(rand(0, colors.length))] : w.bullet.strokeStyle,
                    piercing: w.bullet.piercing,
                }));
            }
        }

        this.takingDamage = 0;
        for (var ei = $.enemies.length - 1; ei >= 0; ei--) {
            var e = $.enemies[ei];
            if (e.inView && distance(this.x, this.y, e.x, e.y) <= this.radius + e.radius) {
                emit(this.x, this.y, 2, 0, 0.85, 2, 15, 0, 0);
                this.takingDamage = 1;
                this.life -= 0.0075 * $.dt;
                $.rumble.level = 3;
                sfx.play('damage');
            }
        }
    };
    Hero.prototype.render = function () {
        if (this.life <= 0) return;
        var fill = this.fillStyle, glow = 'rgba(125,211,252,.9)';
        if (this.takingDamage) {
            fill = '#fb7185'; glow = 'rgba(251,113,133,.95)';
            if (!reduced) { ctx.fillStyle = 'rgba(251,113,133,' + rand(0.02, 0.1) + ')'; ctx.fillRect(-$.screen.x, -$.screen.y, $.cw, $.ch); }
        } else if (this.weapon.fireFlag > 0) {
            this.weapon.fireFlag -= $.dt;
            fill = hsla(Math.floor(rand(180, 220)), 100, rand(75, 95), 1);
        }
        // Drawn >= 13 CSS px in radius; the hit circle stays 10.
        var r = Math.max(this.radius, 13 / $.scale);
        var g = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, r * 2.6);
        g.addColorStop(0, glow.replace(/[\d.]+\)$/, '.35)')); g.addColorStop(1, 'rgba(125,211,252,0)');
        ctx.fillStyle = g; ctx.fillRect(this.x - r * 2.6, this.y - r * 2.6, r * 5.2, r * 5.2);
        ctx.save();
        ctx.shadowColor = glow; ctx.shadowBlur = 14;
        ctx.fillStyle = fill;
        for (var k = -1; k <= 1; k++) {
            ctx.save();
            ctx.translate(this.x, this.y);
            ctx.rotate(this.direction - pi / 4 + k * twopi / 3);
            ctx.fillRect(0, 0, r, r);
            ctx.restore();
        }
        fillCircle(this.x, this.y, r - 3 * r / 10, fill);
        ctx.restore();
        fillCircle(this.x, this.y, r * 0.3, '#1e1b4b');
    };

    /* -- enemy */
    function Enemy(opt) {
        for (var k in opt) this[k] = opt[k];
        if (this.lightness === undefined) this.lightness = 50;
        if (this.saturation === undefined) this.saturation = 100;
        this.setup = this.setup || function () {};
        this.death = this.death || function () {};
        this.index = $.indexGlobal++;
        this.inView = this.hitFlag = this.vx = this.vy = 0;
        this.lifeMax = opt.life;
        this.fillStyle = hsla(this.hue, this.saturation, this.lightness, 0.1);
        this.strokeStyle = hsla(this.hue, this.saturation, this.lightness, 1);
        this.setup();
        if ($.levelDiffOffset > 0) {
            this.life += $.levelDiffOffset * 0.25;
            this.lifeMax = this.life;
            this.speed += Math.min($.hero.vmax, $.levelDiffOffset * 0.25);
            this.value += $.levelDiffOffset * 5;
        }
    }
    Enemy.prototype.update = function (i) {
        this.behavior();
        this.x += this.vx * $.dt;
        this.y += this.vy * $.dt;
        if (this.lockBounds && !inField(this.x, this.y, this.radius + 10)) { $.enemies.splice(i, 1); return; }
        this.inView = arcInRect(this.x, this.y, this.radius, -$.screen.x, -$.screen.y, $.cw, $.ch) ? 1 : 0;
    };
    Enemy.prototype.receiveDamage = function (i, val) {
        if (this.inView) sfx.play('hit');
        this.life -= val;
        this.hitFlag = 10;
        if (this.life > 0) return;
        if (this.inView) {
            var big = this.radius >= 40 || this.lifeMax >= 6;
            $.explosions.push(new Explosion({ x: this.x, y: this.y, radius: this.radius * (big ? 1.7 : 1), hue: this.hue, saturation: this.saturation, big: big }));
            if (big) $.freeze = 40; // a short hit-stop on big kills
            emit(this.x, this.y, 10, this.radius, 0.85, 5, 20, this.hue, this.saturation);
            $.textPops.push(new TextPop({ x: this.x, y: this.y, value: this.value, hue: this.hue, saturation: this.saturation, lightness: 60 }));
            $.rumble.level = 6;
        }
        this.death();
        spawnPowerup(this.x, this.y);
        $.score += this.value;
        $.level.kills++;
        $.kills++;
        $.enemies.splice(i, 1);
    };
    // One shape per type: [points, inner radius ratio]; ratio 1 is a plain polygon.
    var SHAPES = [[4, .45], [4, 1], [5, .45], [6, 1], [6, .5], [5, .5], [8, 1], [3, 1], [8, .55], [3, .45], [7, .5], [4, 1], [5, .35]];
    function shape(x, y, r, sh, rot) {
        var n = sh[0], k = sh[1] < 1 ? 2 : 1;
        ctx.beginPath();
        for (var i = 0; i < n * k; i++) {
            var a = rot + i * pi / (n * k / 2) - pi / 2, rr = k === 2 && i % 2 ? r * sh[1] : r;
            ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
        }
        ctx.closePath();
    }
    Enemy.prototype.render = function () {
        if (!this.inView) return;
        var mod = $.enemyOffsetMod / 6, sh = SHAPES[this.type] || SHAPES[0], rot = (this.index % 2 ? 1 : -1) * mod / 4;
        shape(this.x, this.y, this.radius, sh, rot);
        ctx.fillStyle = this.fillStyle; ctx.fill();
        ctx.lineJoin = 'round';
        ctx.strokeStyle = this.strokeStyle;
        ctx.globalAlpha = 0.25; ctx.lineWidth = 7; ctx.stroke(); // neon halo
        ctx.globalAlpha = 1; ctx.lineWidth = 2; ctx.stroke();
        shape(this.x, this.y, this.radius * (0.3 + 0.08 * Math.cos(mod)), sh, -rot);
        ctx.lineWidth = 1.5; ctx.stroke();
        if ($.slow) { shape(this.x, this.y, this.radius, sh, rot); ctx.fillStyle = hsla(Math.floor(rand(160, 220)), 100, 50, 0.25); ctx.fill(); }
        if (this.hitFlag > 0) {
            this.hitFlag -= $.dt;
            shape(this.x, this.y, this.radius, sh, rot);
            ctx.fillStyle = hsla(this.hue, this.saturation, 80, Math.max(0, this.hitFlag / 12)); ctx.fill();
        }
        if (this.life > 0 && this.life < this.lifeMax) {
            ctx.fillStyle = 'rgba(0,0,0,.75)';
            ctx.fillRect(this.x - this.radius, this.y - this.radius - 6, this.radius * 2, 3);
            ctx.fillStyle = hsla(Math.floor((this.life / this.lifeMax) * 120), 100, 50, 0.75);
            ctx.fillRect(this.x - this.radius, this.y - this.radius - 6, this.radius * 2 * (this.life / this.lifeMax), 3);
        }
    };

    /* -- bullet */
    function Bullet(opt) {
        for (var k in opt) this[k] = opt[k];
        this.enemiesHit = [];
        this.inView = 0;
        emit(this.x, this.y, 1, 1, 0.75, 2, 10, 0, 0);
    }
    Bullet.prototype.update = function (i) {
        this.x += Math.cos(this.direction) * this.speed * $.dt;
        this.y += Math.sin(this.direction) * this.speed * $.dt;
        this.ex = this.x - Math.cos(this.direction) * this.size;
        this.ey = this.y - Math.sin(this.direction) * this.size;
        var dead = false;
        for (var ei = $.enemies.length - 1; ei >= 0 && !dead; ei--) {
            var e = $.enemies[ei];
            if (distance(this.x, this.y, e.x, e.y) > e.radius) continue;
            if (this.enemiesHit.indexOf(e.index) === -1) {
                emit(this.x, this.y, Math.floor(rand(1, 4)), 0, 0.85, 5, 12, e.hue, e.saturation, (this.direction - pi) - pi / 5, (this.direction - pi) + pi / 5);
                this.enemiesHit.push(e.index);
                e.receiveDamage(ei, this.damage);
                if (this.enemiesHit.length > 3) dead = true;
            }
            if (!this.piercing) dead = true;
        }
        if (dead || !inField(this.ex, this.ey)) { $.bullets.splice(i, 1); return; }
        this.inView = pointInRect(this.ex, this.ey, -$.screen.x, -$.screen.y, $.cw, $.ch) ? 1 : 0;
    };
    Bullet.prototype.render = function () {
        if (!this.inView) return;
        ctx.beginPath(); ctx.moveTo(this.x, this.y); ctx.lineTo(this.ex, this.ey);
        ctx.lineWidth = this.lineWidth; ctx.strokeStyle = this.strokeStyle; ctx.stroke();
    };

    /* -- explosion */
    function Explosion(opt) {
        for (var k in opt) this[k] = opt[k];
        this.tick = 0; this.tickMax = 20;
        sfx.play('explosion');
    }
    Explosion.prototype.update = function (i) {
        if (this.tick >= this.tickMax) $.explosions.splice(i, 1); else this.tick += $.dt;
    };
    Explosion.prototype.render = function () {
        if (!arcInRect(this.x, this.y, this.radius, -$.screen.x, -$.screen.y, $.cw, $.ch)) return;
        var radius = 1 + (this.tick / (this.tickMax / 2)) * this.radius, fade = Math.min(1, Math.max(0, 1 - this.tick / this.tickMax));
        strokeCircle(this.x, this.y, radius, hsla(this.hue, this.saturation, rand(40, 80), fade), rand(1, this.radius / 2));
        if (this.big) strokeCircle(this.x, this.y, radius * 1.4, 'rgba(251,191,36,' + fade * 0.8 + ')', 4 * fade + 1);
        ctx.beginPath();
        var size = rand(1, 1.5);
        for (var i = 0; i < 20; i++) {
            var a = rand(0, twopi);
            ctx.rect(this.x + Math.cos(a) * radius - size / 2, this.y + Math.sin(a) * radius - size / 2, size, size);
        }
        ctx.fillStyle = hsla(this.hue, this.saturation, rand(50, 100), 1);
        ctx.fill();
        ctx.fillStyle = hsla(this.hue, this.saturation, 50, fade * 0.03);
        ctx.fillRect(-$.screen.x, -$.screen.y, $.cw, $.ch);
    };

    /* -- powerup */
    var PSIZE = 28;
    function Powerup(opt) {
        for (var k in opt) this[k] = opt[k];
        this.width = this.height = PSIZE;
        this.x -= PSIZE / 2; this.y -= PSIZE / 2;
        this.direction = rand(0, twopi);
        this.speed = rand(0.5, 2);
    }
    Powerup.prototype.update = function (i) {
        this.x += Math.cos(this.direction) * this.speed * $.dt;
        this.y += Math.sin(this.direction) * this.speed * $.dt;
        if (!inField(this.x + this.width / 2, this.y + this.height / 2)) { $.powerups.splice(i, 1); return; }
        if ($.hero.life > 0 && arcIntersectingRect($.hero.x, $.hero.y, $.hero.radius + 2, this.x, this.y, this.width, this.height)) {
            sfx.play('powerup');
            $.powerupTimers[this.type] = 300;
            toast(POWER_NAMES[this.type], powerColor(this.type), 0, 20, ($.hero.x + $.screen.x) * $.scale, ($.hero.y + $.screen.y) * $.scale - 30);
            emit(this.x + this.width / 2, this.y + this.height / 2, 15, 0, 0.85, 2, 15, 0, 0);
            $.powerups.splice(i, 1);
        }
    };
    Powerup.prototype.render = function () {
        var cx = this.x + this.width / 2, cy = this.y + this.height / 2, pulse = reduced ? 1 : 1 + 0.08 * Math.sin($.tick / 6);
        ctx.save();
        ctx.translate(cx, cy); ctx.scale(pulse, pulse);
        ctx.shadowColor = powerColor(this.type); ctx.shadowBlur = 16;
        circle(0, 0, this.width / 2); ctx.fillStyle = 'rgba(20,17,58,.92)'; ctx.fill();
        ctx.lineWidth = 2.5; ctx.strokeStyle = powerColor(this.type); ctx.stroke();
        ctx.shadowBlur = 0;
        powerIcon(this.type, 0, 0, this.width * 0.34, powerColor(this.type));
        ctx.restore();
    };
    function spawnPowerup(x, y) {
        if (Math.random() >= 0.1) return;
        var min = $.hero.life < 0.9 ? 0 : 1, type = Math.floor(rand(min, POWERUPS.length));
        $.powerups.push(new Powerup({ type: type, x: x, y: y }));
    }

    /* -- particles */
    function Particle(opt) { for (var k in opt) this[k] = opt[k]; }
    Particle.prototype.update = function (i) {
        this.x += Math.cos(this.direction) * this.speed * $.dt;
        this.y += Math.sin(this.direction) * this.speed * $.dt;
        this.ex = this.x - Math.cos(this.direction) * this.speed;
        this.ey = this.y - Math.sin(this.direction) * this.speed;
        this.speed *= Math.pow(this.friction, $.dt);
        if (!inField(this.ex, this.ey) || this.speed <= 0.05) { this.parent.splice(i, 1); return; }
        this.inView = pointInRect(this.ex, this.ey, -$.screen.x, -$.screen.y, $.cw, $.ch) ? 1 : 0;
    };
    Particle.prototype.render = function () {
        if (!this.inView) return;
        ctx.beginPath(); ctx.moveTo(this.x, this.y); ctx.lineTo(this.ex, this.ey);
        ctx.lineWidth = this.lineWidth;
        ctx.strokeStyle = hsla(this.hue, this.saturation === undefined ? 100 : this.saturation, rand(50, 100), 1);
        ctx.stroke();
    };
    function emit(x, y, count, spawnRange, friction, minSpeed, maxSpeed, hue, saturation, minDirection, maxDirection) {
        $.particleEmitters.push(new ParticleEmitter({ x: x, y: y, count: count, spawnRange: spawnRange, friction: friction, minSpeed: minSpeed, maxSpeed: maxSpeed,
            hue: hue, saturation: saturation, minDirection: minDirection || 0, maxDirection: maxDirection === undefined ? twopi : maxDirection }));
    }
    function ParticleEmitter(opt) {
        for (var k in opt) this[k] = opt[k];
        this.particles = [];
        for (var i = 0; i < this.count; i++) {
            var r = Math.sqrt(Math.random()) * this.spawnRange, a = Math.random() * twopi;
            this.particles.push(new Particle({ parent: this.particles, x: this.x + Math.cos(a) * r, y: this.y + Math.sin(a) * r,
                speed: rand(this.minSpeed, this.maxSpeed), friction: this.friction, direction: rand(this.minDirection, this.maxDirection),
                lineWidth: rand(0.5, 1.5), hue: this.hue, saturation: this.saturation }));
        }
    }
    ParticleEmitter.prototype.update = function (i) {
        for (var j = this.particles.length - 1; j >= 0; j--) this.particles[j].update(j);
        if (!this.particles.length) $.particleEmitters.splice(i, 1);
    };
    ParticleEmitter.prototype.render = function () {
        for (var j = this.particles.length - 1; j >= 0; j--) this.particles[j].render();
    };

    /* -- floating numbers */
    function TextPop(opt) { for (var k in opt) this[k] = opt[k]; this.alpha = 2; this.vy = 0; }
    TextPop.prototype.update = function (i) {
        this.vy -= 0.05 * $.dt; this.y += this.vy * $.dt; this.alpha -= 0.03 * $.dt;
        if (this.alpha <= 0) $.textPops.splice(i, 1);
    };
    TextPop.prototype.render = function () {
        ctx.font = 'bold 15px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillStyle = hsla(this.hue, this.saturation, this.lightness, Math.min(1, this.alpha));
        ctx.fillText('+' + this.value, this.x, this.y);
    };
    function LevelPop(level) {
        this.level = level; this.tick = 0; this.tickMax = 240; this.baseAlpha = 0.2;
        if ($.tick !== 0) sfx.play('levelup');
    }
    LevelPop.prototype.update = function (i) {
        if (this.tick >= this.tickMax) $.levelPops.splice(i, 1); else this.tick += $.dt;
    };
    LevelPop.prototype.render = function () { // drawn in CSS pixels, bottom right
        var q = this.tickMax * 0.25, a = this.tick < q ? this.tick / q : this.tick > this.tickMax - q ? (this.tickMax - this.tick) / q : 1;
        var size = Math.round(Math.min($.cssH * 0.2, 130));
        ctx.font = '800 ' + size + 'px system-ui, sans-serif'; ctx.textAlign = 'right'; ctx.textBaseline = 'bottom';
        ctx.fillStyle = 'rgba(255,255,255,' + Math.min(1, Math.max(0, a * this.baseAlpha)) + ')';
        ctx.fillText(this.level < 10 ? '0' + this.level : String(this.level), $.cssW - 14, $.cssH - 6);
    };

    /* -- world, camera, spawning */
    function resize() {
        var r = cv.getBoundingClientRect();
        $.cssW = Math.max(1, r.width); $.cssH = Math.max(1, r.height);
        $.dpr = Math.min(2, window.devicePixelRatio || 1);
        cv.width = Math.round($.cssW * $.dpr); cv.height = Math.round($.cssH * $.dpr);
        // CSS pixels per world unit: a phone sees about 420 units across its short side.
        $.scale = Math.max(0.75, Math.min(1.3, Math.min($.cssW, $.cssH) / 420));
        $.cw = $.cssW / $.scale; $.ch = $.cssH / $.scale;
        if ($.hero && $.state !== 'play') render();
    }
    function camAxis(h, c, w) {
        if (c >= w) return (c - w) / 2;
        var m = h < c / 2 ? h / c : h > w - c / 2 ? 1 - (w - h) / c : 0.5;
        return c * m - h;
    }
    function getSpawnCoordinates(radius) {
        var a = rand(0, twopi);
        return { x: R + Math.cos(a) * (R + radius), y: R + Math.sin(a) * (R + radius), start: a };
    }
    function spawnEnemy(type) {
        var params = ENEMIES[type], c = getSpawnCoordinates(params.radius);
        params.x = c.x; params.y = c.y; params.start = c.start; params.type = type;
        return new Enemy(params);
    }
    function spawnEnemies() {
        var floorTick = Math.floor($.tick);
        for (var t = $.lastSpawnTick + 1; t <= floorTick; t++) {
            for (var i = 0; i < $.level.distribution.length; i++) {
                var timeCheck = $.level.distribution[i];
                if ($.levelDiffOffset > 0) timeCheck = Math.max(1, timeCheck - $.levelDiffOffset * 2);
                if (t % timeCheck === 0) $.enemies.push(spawnEnemy(i));
            }
        }
        $.lastSpawnTick = floorTick;
    }
    function updateScreen() {
        var tx = camAxis($.hero.x, $.cw, $.ww), ty = camAxis($.hero.y, $.ch, $.wh);
        $.screen.x += (tx - $.screen.x) / 30 * Math.min($.dt, 10);
        $.screen.y += (ty - $.screen.y) / 30 * Math.min($.dt, 10);
        if ($.rumble.level > 0 && !reduced) {
            $.rumble.level = Math.max(0, $.rumble.level - $.rumble.decay * $.dt);
            $.rumble.x = rand(-$.rumble.level, $.rumble.level);
            $.rumble.y = rand(-$.rumble.level, $.rumble.level);
        } else { $.rumble.level = $.rumble.x = $.rumble.y = 0; }
        $.mouse.x = $.mouse.sx / $.scale - $.screen.x;
        $.mouse.y = $.mouse.sy / $.scale - $.screen.y;
    }
    function updateLevel() {
        if ($.level.kills < $.level.killsToLevel) return;
        $.level.current++;
        $.level.kills = 0;
        if ($.level.current < LEVELS.length) {
            $.level.killsToLevel = LEVELS[$.level.current].killsToLevel;
            $.level.distribution = LEVELS[$.level.current].distribution;
        }
        $.levelDiffOffset = $.level.current + 1 - LEVELS.length;
        $.levelPops.push(new LevelPop($.level.current + 1));
        toast(T('Cấp ', 'Level ') + ($.level.current + 1), '#fbbf24', 0.38, 34);
    }
    /** A word that floats up over the field (fx.js), at a point given in canvas CSS pixels. */
    function toast(text, color, yFrac, size, x, y) {
        var r = cv.getBoundingClientRect();
        FX.float(r.left + (x === undefined ? $.cssW / 2 : x), r.top + (y === undefined ? $.cssH * yFrac : y), text, color, size || 22);
    }
    function updateHints() {
        var h = $.tut;
        if (!h) return;
        h.t += $.dt;
        var moving = $.stick.id !== null || $.keys.up || $.keys.down || $.keys.left || $.keys.right;
        if (moving) h.moved += $.dt;
        if ($.mouse.down || $.aim.id !== null || $.autofire) h.fired += $.dt;
        if (h.moved > 40 || h.t > 900) h.move = Math.max(0, h.move - 0.05 * $.dt);
        if (h.fired > 30 || h.t > ($.mode === 'touch' ? 420 : 900)) h.fire = Math.max(0, h.fire - 0.05 * $.dt);
        if (!h.move && !h.fire) $.tut = null;
    }
    function updatePowerupTimers() {
        var t = $.powerupTimers, h = $.hero, w = h.weapon;
        if (t[0] > 0) { if (h.life > 0) h.life = Math.min(1, h.life + 0.001 * $.dt); t[0] -= $.dt; }
        if (t[1] > 0) { $.slow = 1; t[1] -= $.dt; } else $.slow = 0;
        if (t[2] > 0) { w.fireRate = 2; w.bullet.speed = 14; t[2] -= $.dt; } else { w.fireRate = 5; w.bullet.speed = 10; }
        if (t[3] > 0) { w.count = 3; t[3] -= $.dt; } else w.count = 1;
        if (t[4] > 0) { w.bullet.piercing = 1; t[4] -= $.dt; } else w.bullet.piercing = 0;
    }

    function reset() {
        $.indexGlobal = 0; $.dt = 1; $.tick = 0; $.lastSpawnTick = -1;
        $.gameoverTick = 0; $.gameoverTickMax = 200; $.gameoverExplosion = 0;
        $.levelDiffOffset = 0; $.enemyOffsetMod = 0; $.slow = 0; $.slowEnemyDivider = 3;
        $.ww = $.wh = 2 * R;
        $.rumble = { x: 0, y: 0, level: 0, decay: 0.4 };
        $.level = { current: 0, kills: 0, killsToLevel: LEVELS[0].killsToLevel, distribution: LEVELS[0].distribution };
        $.enemies = []; $.bullets = []; $.explosions = []; $.powerups = []; $.particleEmitters = []; $.textPops = []; $.levelPops = [];
        $.powerupTimers = POWERUPS.map(function () { return 0; });
        $.kills = 0; $.score = 0;
        $.hero = new Hero();
        $.screen = { x: camAxis($.hero.x, $.cw, $.ww), y: camAxis($.hero.y, $.ch, $.wh) };
        $.mouse.sx = $.cssW / 2 + 60; $.mouse.sy = $.cssH / 2; $.mouse.down = 0;
        $.mouse.x = $.mouse.sx / $.scale - $.screen.x; $.mouse.y = $.mouse.sy / $.scale - $.screen.y;
        $.levelPops.push(new LevelPop(1));
        $.hud = {};
    }

    /* -- background */
    var TILE = 800, stars = [];
    (function () {
        var layers = [[260, 0.4, 0.6, 0.2], [70, 0.55, 1.4, 0.18], [36, 0.7, 2, 0.12]]; // count, parallax, size, alpha
        layers.forEach(function (l) {
            var pts = [];
            for (var i = 0; i < l[0]; i++) pts.push([Math.random() * TILE, Math.random() * TILE, rand(l[2] * 0.5, l[2])]);
            stars.push({ f: l[1], a: l[3], pts: pts });
        });
    })();
    function renderBackground() {
        stars.forEach(function (layer) {
            var ox = (($.screen.x * layer.f * $.scale) % TILE + TILE) % TILE, oy = (($.screen.y * layer.f * $.scale) % TILE + TILE) % TILE;
            ctx.fillStyle = 'rgba(255,255,255,' + layer.a + ')';
            for (var tx = ox - TILE; tx < $.cssW; tx += TILE) {
                for (var ty = oy - TILE; ty < $.cssH; ty += TILE) {
                    for (var i = 0; i < layer.pts.length; i++) {
                        var p = layer.pts[i], x = tx + p[0], y = ty + p[1];
                        if (x > -3 && y > -3 && x < $.cssW && y < $.cssH) ctx.fillRect(x, y, p[2], p[2]);
                    }
                }
            }
        });
    }
    function renderField() {
        // In world units: the lit disc, a faint grid inside it and a glowing rim.
        var g = ctx.createRadialGradient(R, R, 0, R, R, R);
        g.addColorStop(0, '#2a2470'); g.addColorStop(0.75, '#1c1852'); g.addColorStop(1, '#251d63');
        circle(R, R, R); ctx.fillStyle = g; ctx.fill();
    }
    function renderRim() {
        var x0 = Math.floor(-$.screen.x / 50) * 50, x1 = -$.screen.x + $.cw, y0 = Math.floor(-$.screen.y / 50) * 50, y1 = -$.screen.y + $.ch;
        ctx.save(); circle(R, R, R); ctx.clip();
        ctx.fillStyle = 'rgba(196,181,253,.07)';
        for (var x = x0; x <= x1; x += 50) ctx.fillRect(x, y0, 1, y1 - y0);
        for (var y = y0; y <= y1; y += 50) ctx.fillRect(x0, y, x1 - x0, 1);
        ctx.restore();
        strokeCircle(R, R, R + 6, 'rgba(167,139,250,.14)', 18);
        ctx.save();
        ctx.shadowColor = '#a78bfa'; ctx.shadowBlur = 18;
        strokeCircle(R, R, R, '#c4b5fd', 3);
        ctx.restore();
        ctx.setLineDash([26, 40]); ctx.lineDashOffset = reduced ? 0 : -$.tick * 0.6;
        strokeCircle(R, R, R + 14, 'rgba(251,191,36,.55)', 3);
        ctx.setLineDash([]);
    }
    /** A rounded label in CSS pixels, for the first-round hints. */
    function pill(text, x, y, alpha) {
        if (alpha <= 0) return;
        ctx.font = '700 15px system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        var w = ctx.measureText(text).width + 24, h = 32, l = x - w / 2, t = y - h / 2;
        ctx.globalAlpha = Math.min(1, alpha);
        ctx.beginPath(); ctx.moveTo(l + 16, t); ctx.arcTo(l + w, t, l + w, t + h, 16); ctx.arcTo(l + w, t + h, l, t + h, 16); ctx.arcTo(l, t + h, l, t, 16); ctx.arcTo(l, t, l + w, t, 16); ctx.closePath();
        ctx.fillStyle = 'rgba(49,46,129,.92)'; ctx.fill();
        ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.fillStyle = '#f5f3ff'; ctx.fillText(text, x, y + 1);
        ctx.globalAlpha = 1;
    }
    function renderHints() {
        var h = $.tut;
        if (!h) return;
        var pulse = reduced ? 1 : 0.75 + 0.25 * Math.sin($.tick / 8), hx = ($.hero.x + $.screen.x) * $.scale, hy = ($.hero.y + $.screen.y) * $.scale;
        if ($.mode === 'touch') {
            pill(T('Kéo ở đây để bay', 'Drag here to fly'), Math.min($.cssW / 2 - 8, 110), $.cssH - 150, h.move * pulse);
            pill(T('Tàu tự bắn · giữ bên phải để ngắm', 'Auto-fire · hold right side to aim'), $.cssW * 0.5, $.cssH * 0.3, h.fire * pulse);
        } else {
            pill(T('WASD / mũi tên để bay', 'WASD / arrows to fly'), hx, hy + 52, h.move * pulse);
            pill(T('Giữ chuột để bắn', 'Hold the mouse to fire'), hx, hy - 52, h.fire * pulse);
        }
    }

    /* -- overlay (CSS pixels) */
    function renderInterface() {
        var row = 0;
        for (var i = 0; i < POWERUPS.length; i++) {
            if ($.powerupTimers[i] <= 0) continue;
            var y = 16 + row * 20;
            powerIcon(i, 16, y, 6, powerColor(i));
            ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.fillRect(28, y - 3, 70, 6);
            ctx.fillStyle = powerColor(i); ctx.fillRect(28, y - 3, 70 * $.powerupTimers[i] / 300, 6);
            row++;
        }
        if ($.powerupTimers[1] > 0) { ctx.fillStyle = 'rgba(0,51,102,.08)'; ctx.fillRect(0, 0, $.cssW, $.cssH); }
        // Round minimap, top right.
        var mw = Math.round(Math.max(56, Math.min(104, Math.min($.cssW, $.cssH) * 0.24))), s = mw / $.ww, cx = $.cssW - mw / 2 - 10, cy = mw / 2 + 10;
        fillCircle(cx, cy, mw / 2, 'rgba(12,10,40,.82)');
        strokeCircle(cx, cy, mw / 2, 'rgba(196,181,253,.6)', 1.5);
        for (var e = 0; e < $.enemies.length; e++) {
            var en = $.enemies[e];
            if (inField(en.x, en.y)) { ctx.fillStyle = hsla(en.hue, en.saturation, 60, 1); ctx.fillRect(cx - mw / 2 + en.x * s - 1, cy - mw / 2 + en.y * s - 1, 2.5, 2.5); }
        }
        fillCircle(cx - mw / 2 + $.hero.x * s, cy - mw / 2 + $.hero.y * s, 2.5, '#7dd3fc');
        // Touch stick.
        if ($.mode === 'touch' && $.hero.life > 0 && $.state === 'play') {
            var st = $.stick, ox = st.id !== null ? st.ox : 74, oy = st.id !== null ? st.oy : $.cssH - 78;
            strokeCircle(ox, oy, 48, st.id !== null ? 'rgba(255,255,255,.3)' : 'rgba(255,255,255,.12)', 2);
            fillCircle(st.id !== null ? st.kx : ox, st.id !== null ? st.ky : oy, 20, st.id !== null ? 'rgba(255,255,255,.3)' : 'rgba(255,255,255,.1)');
            if ($.aim.id !== null) strokeCircle($.aim.sx, $.aim.sy, 22, 'rgba(251,191,36,.6)', 2);
        }
    }

    function render() {
        ctx.setTransform($.dpr, 0, 0, $.dpr, 0, 0);
        ctx.fillStyle = '#0d0b26'; ctx.fillRect(0, 0, $.cssW, $.cssH);
        var world = function () { ctx.setTransform($.dpr * $.scale, 0, 0, $.dpr * $.scale, 0, 0); ctx.translate($.screen.x - $.rumble.x, $.screen.y - $.rumble.y); };
        world(); renderField();
        ctx.setTransform($.dpr, 0, 0, $.dpr, 0, 0); renderBackground();
        world(); renderRim();
        var lists = [$.enemies, $.powerups, $.textPops];
        for (var l = 0; l < lists.length; l++) for (var i = lists[l].length - 1; i >= 0; i--) lists[l][i].render();
        // Light adds up for sparks, shots and blasts: a neon look.
        ctx.globalCompositeOperation = 'lighter';
        lists = [$.explosions, $.particleEmitters, $.bullets];
        for (l = 0; l < lists.length; l++) for (i = lists[l].length - 1; i >= 0; i--) lists[l][i].render();
        ctx.globalCompositeOperation = 'source-over';
        $.hero.render();
        ctx.setTransform($.dpr, 0, 0, $.dpr, 0, 0);
        for (var p = $.levelPops.length - 1; p >= 0; p--) $.levelPops[p].render();
        // Soft vignette, as the original foreground layer.
        var g = ctx.createRadialGradient($.cssW / 2, $.cssH / 2, Math.min($.cssW, $.cssH) / 3, $.cssW / 2, $.cssH / 2, Math.max($.cssW, $.cssH) * 0.75);
        g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.45)');
        ctx.fillStyle = g; ctx.fillRect(0, 0, $.cssW, $.cssH);
        renderInterface();
        renderHints();
        if ($.hero.life <= 0) {
            ctx.fillStyle = 'rgba(0,0,0,' + Math.min(0.8, ($.gameoverTick / $.gameoverTickMax) * 0.8) + ')';
            ctx.fillRect(0, 0, $.cssW, $.cssH);
        }
    }

    function update() {
        updateScreen();
        updateLevel();
        updatePowerupTimers();
        spawnEnemies();
        $.enemyOffsetMod += $.slow ? $.dt / 3 : $.dt;
        var lists = [$.enemies, $.explosions, $.powerups, $.particleEmitters, $.textPops, $.levelPops, $.bullets];
        for (var l = 0; l < lists.length; l++) for (var i = lists[l].length - 1; i >= 0; i--) if (lists[l][i]) lists[l][i].update(i);
        $.hero.update();
        updateHints();
        if ($.hero.takingDamage && performance.now() - $.lastShake > 700) { $.lastShake = performance.now(); FX.shake(cv.parentNode); }
        if ($.hero.life <= 0) {
            if (!$.gameoverExplosion) {
                $.gameoverExplosion = 1;
                sfx.play('death');
                $.rumble.level = 25;
                $.explosions.push(new Explosion({ x: $.hero.x + rand(-10, 10), y: $.hero.y + rand(-10, 10), radius: 50, hue: 0, saturation: 0 }));
                emit($.hero.x, $.hero.y, 45, 10, 0.95, 2, 20, 0, 0);
                for (var t = 0; t < $.powerupTimers.length; t++) $.powerupTimers[t] = 0;
            }
            if ($.gameoverTick < $.gameoverTickMax) $.gameoverTick += $.dt; else finish();
        }
        $.tick += $.dt;
    }

    /* -- HUD */
    byId('l1').textContent = T('Điểm', 'Score');
    byId('l2').textContent = T('Cấp', 'Level');
    byId('l3').textContent = T('Máu', 'Health');
    byId('stop').textContent = T('Kết thúc lượt', 'End round');
    var soundBtn = FX.soundButton(document.querySelector('.foot'));
    byId('resume').textContent = T('Tiếp tục', 'Resume');
    byId('pauseTitle').textContent = T('Tạm dừng', 'Paused');
    function setHud(key, id, value, fn) {
        if ($.hud[key] === value) return;
        $.hud[key] = value;
        fn ? fn(byId(id), value) : (byId(id).textContent = value);
    }
    function updateHud() {
        setHud('s', 'score', $.score, function (el, v) { el.textContent = num(v); });
        setHud('l', 'level', $.level.current + 1);
        setHud('p', 'prog', Math.round(Math.min(1, $.level.kills / $.level.killsToLevel) * 100), function (el, v) { el.style.width = v + '%'; });
        setHud('h', 'life', Math.max(0, Math.ceil($.hero.life * 100)), function (el, v) {
            el.textContent = v + '%';
            el.parentNode.classList.toggle('low', v <= 30);
            byId('lifebar').style.width = v + '%';
        });
    }

    /* -- input */
    $.keys = { up: 0, down: 0, left: 0, right: 0 };
    $.mouse = { x: 0, y: 0, sx: 0, sy: 0, down: 0 };
    $.stick = { id: null, ox: 0, oy: 0, kx: 0, ky: 0, x: 0, y: 0 };
    $.aim = { id: null, sx: 0, sy: 0 };
    $.mode = window.matchMedia && matchMedia('(pointer: coarse)').matches ? 'touch' : 'mouse';
    $.autofire = 0;
    var KEYMAP = { KeyW: 'up', ArrowUp: 'up', KeyS: 'down', ArrowDown: 'down', KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right' };
    function releaseInput() {
        $.keys.up = $.keys.down = $.keys.left = $.keys.right = 0;
        $.mouse.down = 0; $.stick.id = null; $.stick.x = $.stick.y = 0; $.aim.id = null;
    }
    addEventListener('keydown', function (e) {
        sfx.unlock();
        if (!round.playing()) return;
        var dir = KEYMAP[e.code] || KEYMAP[e.key];
        if (dir) { $.keys[dir] = 1; e.preventDefault(); if ($.mode === 'touch' && $.stick.id === null) $.mode = 'mouse'; return; }
        if (e.repeat) return;
        if (e.code === 'KeyP' || e.key === 'Escape') { $.paused ? resume() : pause(); e.preventDefault(); }
        else if (e.code === 'KeyF') $.autofire = $.autofire ? 0 : 1;
        else if (e.code === 'KeyM') soundBtn.click();
        else if (e.key === ' ') e.preventDefault();
    });
    addEventListener('keyup', function (e) { var dir = KEYMAP[e.code] || KEYMAP[e.key]; if (dir) $.keys[dir] = 0; });
    addEventListener('blur', releaseInput);
    function local(e) { var r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
    cv.addEventListener('pointerdown', function (e) {
        sfx.unlock();
        e.preventDefault();
        if ($.state !== 'play' || $.paused) return;
        var p = local(e);
        if (e.pointerType === 'mouse') {
            $.mode = 'mouse'; $.mouse.sx = p.x; $.mouse.sy = p.y;
            if (e.button === 0) $.mouse.down = 1;
        } else {
            $.mode = 'touch';
            if (p.x < $.cssW / 2 && $.stick.id === null) { $.stick.id = e.pointerId; $.stick.ox = $.stick.kx = p.x; $.stick.oy = $.stick.ky = p.y; $.stick.x = $.stick.y = 0; }
            else if ($.aim.id === null) { $.aim.id = e.pointerId; $.aim.sx = p.x; $.aim.sy = p.y; }
        }
        try { cv.setPointerCapture(e.pointerId); } catch (err) { /* already gone */ }
    });
    cv.addEventListener('pointermove', function (e) {
        var p = local(e), st = $.stick;
        if (e.pointerType === 'mouse') { $.mouse.sx = p.x; $.mouse.sy = p.y; if ($.state === 'play') $.mode = 'mouse'; return; }
        if (e.pointerId === st.id) {
            st.kx = p.x; st.ky = p.y;
            var dx = p.x - st.ox, dy = p.y - st.oy, len = Math.sqrt(dx * dx + dy * dy), SR = 48;
            if (len > SR) { st.ox += dx * (1 - SR / len); st.oy += dy * (1 - SR / len); dx = p.x - st.ox; dy = p.y - st.oy; len = SR; }
            st.x = len < 6 ? 0 : dx / SR; st.y = len < 6 ? 0 : dy / SR;
        } else if (e.pointerId === $.aim.id) { $.aim.sx = p.x; $.aim.sy = p.y; }
    });
    function up(e) {
        if (e.pointerType === 'mouse') $.mouse.down = 0;
        if (e.pointerId === $.stick.id) { $.stick.id = null; $.stick.x = $.stick.y = 0; }
        if (e.pointerId === $.aim.id) $.aim.id = null;
    }
    cv.addEventListener('pointerup', up);
    cv.addEventListener('pointercancel', up);
    cv.addEventListener('contextmenu', function (e) { e.preventDefault(); });

    /* -- round, pause, loop */
    function pause(text) {
        if ($.state !== 'play' || $.paused) return;
        $.paused = true;
        releaseInput();
        byId('pauseText').textContent = text || T('Nhấn P hoặc Esc, hay chạm nút dưới để chơi tiếp.', 'Press P or Esc, or tap the button to go on.');
        byId('pause').hidden = false;
    }
    function resume() {
        if (!$.paused) return;
        $.paused = false;
        byId('pause').hidden = true;
        $.lt = performance.now();
    }
    byId('resume').onclick = function () { sfx.unlock(); resume(); };
    document.addEventListener('visibilitychange', function () {
        if (document.hidden) pause(T('Trò chơi dừng khi bạn rời thẻ.', 'The game pauses while the tab is hidden.'));
        else $.lt = performance.now();
    });
    function finish() {
        if ($.state !== 'play') return;
        $.state = 'over';
        $.paused = false;
        byId('pause').hidden = true;
        releaseInput();
        updateHud();
        var lv = $.level.current + 1, record = $.score > best && $.score > 0;
        if (record) { best = $.score; FX.confetti(); FX.sound('win'); } else FX.sound('lose');
        round.end($.score, {
            heading: record ? T('Điểm cao nhất lần này!', 'Best this session!') : undefined,
            text: T('Tới cấp ' + lv + ' · phá ' + $.kills + ' vật', 'Reached level ' + lv + ' · ' + $.kills + ' destroyed'),
        });
    }
    byId('stop').onclick = function () { if (round.playing()) finish(); };

    var best = 0, rounds = 0;
    function frame(now) {
        requestAnimationFrame(frame);
        var dt = Math.min(4, Math.max(0.001, (now - $.lt) / (1000 / 60) || 1));
        $.lt = now;
        if (document.hidden || $.paused) return;
        if ($.state !== 'play') {
            // Behind the start cover the field idles: shapes turn, the rim dashes run.
            if ($.state === 'idle' && !reduced) { $.dt = dt; $.tick += dt; $.enemyOffsetMod += dt; render(); }
            return;
        }
        if ($.freeze > 0) { $.freeze -= dt * 1000 / 60; return; }
        $.dt = dt;
        update();
        if ($.state === 'play') { render(); updateHud(); }
    }
    /** A few shapes of every kind around the ship, for the start cover. */
    function demo() {
        for (var i = 0; i < 13; i++) {
            var a = i / 13 * twopi + rand(-0.2, 0.2), d = rand(0.3, 0.46), e = spawnEnemy(i);
            e.x = R + Math.cos(a) * d * $.cw; e.y = R + Math.sin(a) * d * $.ch; e.inView = 1;
            if (e.radius > 40) e.radius = 40;
            $.enemies.push(e);
        }
        $.levelPops.length = 0;
    }

    $.state = 'idle';
    resize();
    reset();
    demo();
    render();
    updateHud();
    addEventListener('resize', resize);
    if (window.ResizeObserver) new ResizeObserver(resize).observe(byId('view').parentNode);
    requestAnimationFrame(frame);

    var round = Round({
        title: T('Bắn sao trong vòng tròn', 'Star Raid'),
        help: T('Bay trong vòng tròn, bắn tan các vật lao tới và trụ càng lâu càng tốt.', 'Fly inside the ring, blast the incoming shapes and last as long as you can.'),
        chip: {}, // game hành động kín màn hình: không có bong bóng lúc chơi
        start: function () {
            sfx.unlock();
            releaseInput();
            resize();
            reset();
            $.freeze = 0;
            $.tut = rounds++ === 0 ? { move: 1, fire: 1, moved: 0, fired: 0, t: 0 } : null;
            $.lastShake = 0;
            $.state = 'play';
            $.paused = false;
            byId('pause').hidden = true;
            $.lt = performance.now();
            updateHud();
        },
    });

    // Start cover: a small picture of the controls, for a phone (two thumbs) or a laptop.
    (function () {
        var touch = $.mode === 'touch', pic = document.createElement('div');
        pic.className = 'ctl';
        var stick = '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="26" fill="none" stroke="#c4b5fd" stroke-width="3" opacity=".6"/><circle cx="40" cy="26" r="12" fill="#c4b5fd"/><path d="M32 4l-5 7h10zM32 60l-5-7h10zM4 32l7-5v10zM60 32l-7-5v10z" fill="#fbbf24"/></svg>';
        var aim = '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="22" fill="rgba(56,189,248,.15)" stroke="#38bdf8" stroke-width="3"/><circle cx="32" cy="32" r="8" fill="none" stroke="#38bdf8" stroke-width="3"/><path d="M32 2v14M32 48v14M2 32h14M48 32h14" stroke="#fbbf24" stroke-width="3" stroke-linecap="round"/></svg>';
        var keys = '<span class="keys"><i></i><kbd>W</kbd><i></i><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd></span>';
        var mouse = '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="16" y="6" width="32" height="52" rx="16" fill="#312e81" stroke="#c4b5fd" stroke-width="3"/><path d="M32 6v20H16v-4A16 16 0 0 1 32 6z" fill="#fbbf24"/><path d="M16 26h32M32 6v20" stroke="#c4b5fd" stroke-width="3"/></svg>';
        pic.innerHTML = touch
            ? '<div>' + stick + '<span>' + T('Ngón trái: kéo để bay', 'Left thumb: drag to fly') + '</span></div><div>' + aim + '<span>' + T('Tàu tự bắn · ngón phải giữ để ngắm', 'Auto-fire · hold right to aim') + '</span></div>'
            : '<div>' + keys + '<span>' + T('WASD / mũi tên: bay', 'WASD / arrows: fly') + '</span></div><div>' + mouse + '<span>' + T('Chuột: ngắm, giữ để bắn', 'Mouse: aim, hold to fire') + '</span></div>';
        var cover = document.querySelector('.cover'), go = cover.querySelector('.go');
        cover.insertBefore(pic, go);
    })();
})();
