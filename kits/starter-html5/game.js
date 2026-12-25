/*
 * Game9K Starter Kit · "Hứng Quả" (Fruit Catch)
 * Copyright (c) 2026 Game9K · MIT License (see LICENSE)
 *
 * Một game nhỏ để bắt đầu: kéo giỏ hứng quả rơi trong 60 giây, điểm cao hơn là tốt hơn.
 * A small game to start from: drag the basket to catch falling fruit for 60 seconds, higher score is better.
 *
 * Các dòng gọi Game9K SDK được đánh dấu "G9K". Giữ chúng khi bạn đổi thành game của mình.
 * Lines that call the Game9K SDK are marked "G9K". Keep them when you turn this into your own game.
 */
(function () {
    'use strict';

    // G9K: g9k.js nạp trước file này. Nếu thiếu (mở ở nơi khác), dùng bản rỗng để game vẫn chạy.
    // G9K: g9k.js loads before this file. If it is missing (opened elsewhere), a no-op keeps the game running.
    var noop = function () {};
    var SDK = window.G9K || { loading: noop, ready: noop, roundStart: noop, roundEnd: noop, load: function () { return Promise.resolve(null); }, save: noop };

    var ROUND_SECONDS = 60;
    var best = 0;
    var MUTE_KEY = 'starter-kit-muted';

    // ─── Chữ trên màn hình / On-screen text ──────────────────────────────────
    var TEXT = {
        vi: { title: 'Hứng Quả', how: 'Kéo giỏ để hứng quả rơi. Tránh hòn đá. Bạn có 60 giây.', play: 'Chơi', over: 'Hết giờ!', again: 'Chơi lại', best: 'Kỷ lục: {n}', newBest: 'Kỷ lục mới!', sound: 'Âm thanh' },
        en: { title: 'Fruit Catch', how: 'Drag the basket to catch falling fruit. Dodge the rocks. You have 60 seconds.', play: 'Play', over: 'Time’s up!', again: 'Play again', best: 'Best: {n}', newBest: 'New best!', sound: 'Sound' },
    };
    var lang = /^vi\b/i.test(new URLSearchParams(location.search).get('lang') || navigator.language || 'vi') ? 'vi' : 'en';
    var T = TEXT[lang];
    document.documentElement.lang = lang;

    var $ = function (id) { return document.getElementById(id); };
    $('t-title').textContent = T.title;
    $('t-how').textContent = T.how;
    $('play').textContent = T.play;
    $('t-over').textContent = T.over;
    $('again').textContent = T.again;
    $('mute').setAttribute('aria-label', T.sound);

    // G9K: báo phần trăm đang tải (0–100). Game này không có ảnh hay tiếng phải tải nên đi nhanh tới 100.
    // G9K: report loading progress (0–100). This game has no pictures or sounds to fetch, so it goes straight to 100.
    SDK.loading(50);

    // ─── Màn hình theo devicePixelRatio / Screen at devicePixelRatio ─────────
    var canvas = $('stage');
    var ctx = canvas.getContext('2d');
    var W = 0, H = 0, DPR = 1;
    function resize() {
        DPR = Math.min(window.devicePixelRatio || 1, 3);
        W = window.innerWidth;
        H = window.innerHeight;
        canvas.width = Math.round(W * DPR);
        canvas.height = Math.round(H * DPR);
        ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
        basket.y = H - Math.max(70, H * 0.12);
        basket.x = Math.min(Math.max(basket.x || W / 2, basket.w / 2), W - basket.w / 2);
    }

    // ─── Trạng thái / State ──────────────────────────────────────────────────
    var basket = { x: 0, y: 0, w: 96, h: 44, target: 0, squash: 0 };
    var items = [], sparks = [], floats = [];
    var state = 'menu'; // menu | playing | over
    var score = 0, timeLeft = ROUND_SECONDS, spawnIn = 0, shake = 0, paused = false;
    var KINDS = [
        { kind: 'apple', color: '#ef4444', points: 1, weight: 5 },
        { kind: 'orange', color: '#f97316', points: 1, weight: 4 },
        { kind: 'lime', color: '#84cc16', points: 2, weight: 2 },
        { kind: 'star', color: '#facc15', points: 5, weight: 0.6 },
        { kind: 'rock', color: '#64748b', points: -3, weight: 2 },
    ];
    var totalWeight = KINDS.reduce(function (s, k) { return s + k.weight; }, 0);
    function pickKind() {
        var r = Math.random() * totalWeight;
        for (var i = 0; i < KINDS.length; i++) { r -= KINDS[i].weight; if (r <= 0) return KINDS[i]; }
        return KINDS[0];
    }

    // ─── Âm thanh tự tạo, không tải file / Generated sound, no files ─────────
    var audio = null;
    var muted = false;
    try { muted = localStorage.getItem(MUTE_KEY) === '1'; } catch (e) { /* storage blocked */ }
    function beep(freq, ms, type) {
        if (muted || paused || document.hidden) return;
        try {
            audio = audio || new (window.AudioContext || window.webkitAudioContext)();
            var osc = audio.createOscillator(), gain = audio.createGain();
            osc.type = type || 'sine';
            osc.frequency.value = freq;
            gain.gain.setValueAtTime(0.12, audio.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + ms / 1000);
            osc.connect(gain).connect(audio.destination);
            osc.start();
            osc.stop(audio.currentTime + ms / 1000);
        } catch (e) { /* no Web Audio: play silently */ }
    }
    function showMute() { $('mute').textContent = muted ? '🔇' : '🔊'; }
    $('mute').addEventListener('click', function () {
        muted = !muted;
        try { localStorage.setItem(MUTE_KEY, muted ? '1' : '0'); } catch (e) { /* storage blocked */ }
        showMute();
    });
    showMute();

    // ─── Điều khiển: chạm, chuột, phím / Controls: touch, mouse, keys ────────
    // Chỉ khi đang chơi: ở màn hình chờ, giỏ đứng yên giữa màn. / Only while playing: on the menu the basket waits in the middle.
    function aim(clientX) { if (state === 'playing') basket.target = clientX; }
    canvas.addEventListener('pointerdown', function (e) { aim(e.clientX); });
    canvas.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse' || e.buttons) aim(e.clientX); });
    var keys = {};
    window.addEventListener('keydown', function (e) {
        keys[e.key] = true;
        if ((e.key === 'Enter' || e.key === ' ') && state !== 'playing') { e.preventDefault(); startRound(); }
    });
    window.addEventListener('keyup', function (e) { keys[e.key] = false; });

    // ─── Lượt chơi / Rounds ──────────────────────────────────────────────────
    function startRound() {
        if (state === 'playing') return;
        state = 'playing';
        score = 0;
        timeLeft = ROUND_SECONDS;
        items = []; sparks = []; floats = [];
        spawnIn = 0.4;
        basket.target = basket.x;
        $('start').classList.add('hidden');
        $('end').classList.add('hidden');
        updateHud();
        // G9K: một lượt bắt đầu. Gọi đúng một lần mỗi lượt. / A round starts. Call once per round.
        SDK.roundStart();
        beep(660, 120, 'triangle');
    }

    function endRound() {
        state = 'over';
        var final = Math.max(0, Math.round(score)); // điểm là số nguyên / the score is a whole number
        // G9K: hết lượt, kèm điểm là số. Gọi đúng một lần mỗi lượt. / The round is over, with a numeric score. Once per round.
        SDK.roundEnd(final);
        var isBest = final > best;
        // G9K: giữ lại điều người chơi cần khi quay lại, trên máy nào cũng được. Game có màn thì lưu số màn, đồ đã có…
        // G9K: keep what the player needs when they come back, on any machine. A game with levels saves the level, items...
        if (isBest && SDK.save) SDK.save({ best: final }, { progress: final });
        $('final').textContent = String(final);
        $('best').textContent = isBest && final > 0 ? T.newBest : T.best.replace('{n}', String(best = Math.max(best, final)));
        $('end').classList.remove('hidden');
        $('again').focus({ preventScroll: true });
        beep(isBest ? 880 : 330, 300, 'triangle');
    }

    $('play').addEventListener('click', startRound);
    $('again').addEventListener('click', startRound);

    // Tạm dừng khi chuyển tab hay ứng dụng (G9K-7) / Pause when the tab or app changes (G9K-7).
    document.addEventListener('visibilitychange', function () {
        paused = document.hidden;
        if (audio) { if (paused) audio.suspend(); else audio.resume(); }
        last = performance.now();
    });

    function updateHud() {
        $('score').textContent = String(Math.max(0, score));
        $('time').textContent = String(Math.ceil(timeLeft));
        $('time').classList.toggle('low', timeLeft <= 10);
    }

    // ─── Cập nhật / Update ───────────────────────────────────────────────────
    function update(dt) {
        var speed = 900;
        if (keys.ArrowLeft || keys.a || keys.A) basket.target = basket.x - speed * dt;
        if (keys.ArrowRight || keys.d || keys.D) basket.target = basket.x + speed * dt;
        basket.target = Math.min(Math.max(basket.target, basket.w / 2), W - basket.w / 2);
        basket.x += (basket.target - basket.x) * Math.min(1, dt * 18);
        basket.squash *= Math.pow(0.001, dt);
        shake *= Math.pow(0.002, dt);

        if (state === 'playing') {
            timeLeft -= dt;
            // Càng về cuối, quả rơi càng nhanh và dày / Faster and denser towards the end.
            var heat = 1 - Math.max(0, timeLeft) / ROUND_SECONDS;
            spawnIn -= dt;
            if (spawnIn <= 0) {
                var k = pickKind();
                var r = k.kind === 'star' ? 18 : 20;
                items.push({ k: k, r: r, x: r + Math.random() * (W - 2 * r), y: -r, vy: H * (0.28 + 0.32 * heat) * (0.85 + Math.random() * 0.3), spin: Math.random() * 6 });
                spawnIn = 0.75 - 0.4 * heat;
            }
            if (timeLeft <= 0) { timeLeft = 0; endRound(); }
            updateHud();
        }

        for (var i = items.length - 1; i >= 0; i--) {
            var it = items[i];
            it.y += it.vy * dt;
            it.spin += dt * 2;
            var caught = state === 'playing' && it.y + it.r > basket.y - basket.h / 2 && it.y < basket.y + basket.h / 2 && Math.abs(it.x - basket.x) < basket.w / 2 + it.r * 0.4;
            if (caught) {
                score = Math.max(0, score + it.k.points);
                burst(it.x, it.y, it.k.color, it.k.points > 0 ? 14 : 8);
                floats.push({ x: it.x, y: basket.y - 30, text: (it.k.points > 0 ? '+' : '') + it.k.points, color: it.k.points > 0 ? '#16a34a' : '#dc2626', life: 1 });
                // G9K: người chơi vừa gặp mục "vitamin-c" trong g9k-notes.json; gọi lại nhiều lần cũng không sao. Game không dạy gì thì bỏ dòng này và tệp đó.
                // G9K: the player has just met the note "vitamin-c" of g9k-notes.json; repeats are harmless. Delete this line and that file if your game teaches nothing.
                if ((it.k.kind === 'orange' || it.k.kind === 'lime') && SDK.learn) SDK.learn('vitamin-c');
                if (it.k.points > 0) { basket.squash = 1; beep(it.k.kind === 'star' ? 1046 : 520 + 60 * it.k.points, 90); }
                else { shake = 1; beep(140, 200, 'square'); if (navigator.vibrate) navigator.vibrate(40); }
                items.splice(i, 1);
            } else if (it.y - it.r > H) {
                items.splice(i, 1);
            }
        }
        for (var s = sparks.length - 1; s >= 0; s--) {
            var p = sparks[s];
            p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 900 * dt; p.life -= dt * 1.8;
            if (p.life <= 0) sparks.splice(s, 1);
        }
        for (var f = floats.length - 1; f >= 0; f--) {
            floats[f].y -= 60 * dt; floats[f].life -= dt * 1.4;
            if (floats[f].life <= 0) floats.splice(f, 1);
        }
    }

    function burst(x, y, color, n) {
        for (var i = 0; i < n; i++) {
            var a = Math.random() * Math.PI * 2, v = 120 + Math.random() * 220;
            sparks.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 200, color: color, life: 1 });
        }
    }

    // ─── Vẽ / Draw ───────────────────────────────────────────────────────────
    function drawBackground() {
        var g = ctx.createLinearGradient(0, 0, 0, H);
        g.addColorStop(0, '#7dd3fc');
        g.addColorStop(1, '#fef3c7');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);
        // Đồi cỏ / grassy hills
        ctx.fillStyle = '#86efac';
        ctx.beginPath();
        ctx.moveTo(0, H);
        ctx.quadraticCurveTo(W * 0.25, H - 90, W * 0.5, H - 40);
        ctx.quadraticCurveTo(W * 0.75, H - 10, W, H - 70);
        ctx.lineTo(W, H);
        ctx.fill();
        ctx.fillStyle = '#4ade80';
        ctx.fillRect(0, H - 24, W, 24);
    }

    function drawItem(it) {
        ctx.save();
        ctx.translate(it.x, it.y);
        if (it.k.kind === 'star') {
            ctx.rotate(it.spin);
            ctx.fillStyle = it.k.color;
            ctx.strokeStyle = '#ca8a04';
            ctx.lineWidth = 2;
            ctx.beginPath();
            for (var i = 0; i < 10; i++) {
                var rad = i % 2 ? it.r * 0.45 : it.r;
                var a = (i / 10) * Math.PI * 2 - Math.PI / 2;
                ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
            }
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
        } else if (it.k.kind === 'rock') {
            ctx.rotate(it.spin * 0.3);
            ctx.fillStyle = it.k.color;
            ctx.beginPath();
            ctx.moveTo(-it.r, 2); ctx.lineTo(-it.r * 0.5, -it.r * 0.8); ctx.lineTo(it.r * 0.6, -it.r * 0.7);
            ctx.lineTo(it.r, it.r * 0.2); ctx.lineTo(it.r * 0.3, it.r * 0.85); ctx.lineTo(-it.r * 0.7, it.r * 0.7);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = 'rgba(255,255,255,0.25)';
            ctx.beginPath(); ctx.arc(-it.r * 0.3, -it.r * 0.3, it.r * 0.25, 0, Math.PI * 2); ctx.fill();
        } else {
            ctx.fillStyle = it.k.color;
            ctx.beginPath(); ctx.arc(0, 0, it.r, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = 'rgba(255,255,255,0.35)';
            ctx.beginPath(); ctx.arc(-it.r * 0.35, -it.r * 0.35, it.r * 0.3, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#15803d';
            ctx.beginPath(); ctx.ellipse(it.r * 0.3, -it.r * 1.05, it.r * 0.35, it.r * 0.18, -0.6, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
    }

    function drawBasket() {
        var sx = 1 + basket.squash * 0.12, sy = 1 - basket.squash * 0.12;
        ctx.save();
        ctx.translate(basket.x, basket.y);
        ctx.scale(sx, sy);
        var w = basket.w, h = basket.h;
        ctx.fillStyle = 'rgba(15,23,42,0.15)';
        ctx.beginPath(); ctx.ellipse(0, h / 2 + 8, w * 0.5, 7, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#b45309';
        ctx.beginPath();
        ctx.moveTo(-w / 2, -h / 2); ctx.lineTo(w / 2, -h / 2); ctx.lineTo(w * 0.38, h / 2); ctx.lineTo(-w * 0.38, h / 2);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#92400e'; ctx.lineWidth = 2;
        for (var i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(i * w * 0.18, -h / 2); ctx.lineTo(i * w * 0.14, h / 2); ctx.stroke(); }
        ctx.fillStyle = '#d97706';
        ctx.beginPath(); ctx.roundRect ? ctx.roundRect(-w / 2 - 4, -h / 2 - 6, w + 8, 10, 5) : ctx.rect(-w / 2 - 4, -h / 2 - 6, w + 8, 10); ctx.fill();
        ctx.restore();
    }

    function draw() {
        ctx.save();
        if (shake > 0.01) ctx.translate((Math.random() - 0.5) * 12 * shake, (Math.random() - 0.5) * 12 * shake);
        drawBackground();
        items.forEach(drawItem);
        drawBasket();
        sparks.forEach(function (p) {
            ctx.globalAlpha = Math.max(0, p.life);
            ctx.fillStyle = p.color;
            ctx.beginPath(); ctx.arc(p.x, p.y, 3.5, 0, Math.PI * 2); ctx.fill();
        });
        ctx.font = '800 22px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
        ctx.textAlign = 'center';
        floats.forEach(function (f) {
            ctx.globalAlpha = Math.max(0, f.life);
            ctx.fillStyle = f.color;
            ctx.fillText(f.text, f.x, f.y);
        });
        ctx.globalAlpha = 1;
        ctx.restore();
    }

    // ─── Vòng lặp / Loop ─────────────────────────────────────────────────────
    var last = performance.now();
    function frame(now) {
        var dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        if (!paused) { update(dt); draw(); }
        requestAnimationFrame(frame);
    }

    window.addEventListener('resize', resize);
    resize();
    basket.x = basket.target = W / 2;
    draw();
    // G9K: lấy bản lưu của người chơi, gọi một lần trước khi bắt đầu. Luôn kiểm tra dữ liệu nhận về. Game có màn thì vào đúng màn ở đây.
    // G9K: get the player's save, once, before the start. Always check what comes back. A game with levels opens the right one here.
    if (SDK.load) SDK.load().then(function (saved) { if (saved && saved.best > best) best = Math.floor(saved.best); });
    // G9K: màn đầu đã chơi được. / The first screen can be played now.
    SDK.loading(100);
    SDK.ready();
    requestAnimationFrame(frame);
})();
