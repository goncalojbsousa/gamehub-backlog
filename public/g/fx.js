/**
 * Độ nảy dùng chung cho game Game9K tự làm (skill game9k-own-game-quality, cổng 2):
 * hạt bung, chữ bay, rung, pháo giấy, tiếng động WebAudio và nút tắt tiếng.
 * Không tải tệp nào; tôn trọng prefers-reduced-motion; tiếng chỉ có sau lần chạm đầu.
 *
 *   FX.burst(x, y, '#fbbf24', 14)  hạt bung tại toạ độ màn hình (clientX/Y)
 *   FX.float(x, y, '+20', '#34d399') chữ bay lên rồi mờ
 *   FX.shake(element)                 rung nhẹ một phần tử (và rung máy nếu có)
 *   FX.confetti()                     pháo giấy khi thắng / kỷ lục
 *   FX.sound('tap'|'good'|'bad'|'win'|'lose'|'drop'|'horn'|'vroom')
 *   FX.soundButton(parent)            nút 🔊/🔇; lựa chọn được nhớ (cookie g9k_sound)
 */
(function () {
    'use strict';
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var canvas = null, ctx = null, parts = [], running = false, dpr = 1;

    function layer() {
        if (canvas) return;
        canvas = document.createElement('canvas');
        canvas.setAttribute('aria-hidden', 'true');
        canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:50';
        document.body.appendChild(canvas);
        ctx = canvas.getContext('2d');
        size();
        addEventListener('resize', size);
    }
    function size() {
        dpr = Math.min(2, window.devicePixelRatio || 1);
        canvas.width = Math.round(innerWidth * dpr);
        canvas.height = Math.round(innerHeight * dpr);
    }
    function loop() {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, innerWidth, innerHeight);
        parts = parts.filter(function (p) { return p.life > 0; });
        parts.forEach(function (p) {
            p.life -= 1 / 60;
            p.vy += p.g; p.x += p.vx; p.y += p.vy; p.vx *= 0.985; p.spin += p.vs;
            ctx.globalAlpha = Math.max(0, Math.min(1, p.life / p.max * 1.6));
            ctx.fillStyle = p.color;
            if (p.text) {
                ctx.font = '800 ' + p.size + 'px system-ui, sans-serif';
                ctx.textAlign = 'center';
                ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(30,27,75,.75)';
                ctx.strokeText(p.text, p.x, p.y); ctx.fillText(p.text, p.x, p.y);
            } else if (p.paper) {
                ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.spin);
                ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2); ctx.restore();
            } else {
                ctx.beginPath(); ctx.arc(p.x, p.y, p.size * (0.4 + 0.6 * p.life / p.max), 0, 7); ctx.fill();
            }
        });
        ctx.globalAlpha = 1;
        if (parts.length) requestAnimationFrame(loop); else { running = false; ctx.clearRect(0, 0, innerWidth, innerHeight); }
    }
    function add(p) {
        layer();
        p.max = p.life;
        parts.push(p);
        if (!running) { running = true; requestAnimationFrame(loop); }
    }

    // ─── Tiếng ───────────────────────────────────────────────────────────────
    var audio = null, on = !/(?:^|;\s*)g9k_sound=0/.test(document.cookie), unlocked = false;
    function unlock() {
        unlocked = true;
        if (!audio && (window.AudioContext || window.webkitAudioContext)) {
            try { audio = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { audio = null; }
        }
        if (audio && audio.state === 'suspended') audio.resume();
    }
    addEventListener('pointerdown', unlock, { once: false, passive: true });
    addEventListener('keydown', unlock);
    document.addEventListener('visibilitychange', function () { if (audio) document.hidden ? audio.suspend() : audio.resume(); });
    var TONES = {
        tap: [[520, 0.05, 'triangle', 0.12]],
        drop: [[300, 0.08, 'sine', 0.2], [180, 0.1, 'sine', 0.15]],
        good: [[660, 0.07, 'triangle', 0.16], [880, 0.1, 'triangle', 0.14]],
        bad: [[200, 0.14, 'sawtooth', 0.08], [150, 0.16, 'sawtooth', 0.06]],
        win: [[523, 0.1, 'triangle', 0.16], [659, 0.1, 'triangle', 0.16], [784, 0.1, 'triangle', 0.16], [1047, 0.22, 'triangle', 0.16]],
        lose: [[392, 0.14, 'triangle', 0.14], [330, 0.14, 'triangle', 0.14], [262, 0.26, 'triangle', 0.14]],
        horn: [[466, 0.09, 'square', 0.05], [0, 0.05, 'sine', 0], [466, 0.13, 'square', 0.05]],
        vroom: [[70, 0.18, 'sawtooth', 0.07], [95, 0.18, 'sawtooth', 0.07], [130, 0.3, 'sawtooth', 0.06]],
    };

    window.FX = {
        burst: function (x, y, color, n) {
            if (reduce) return;
            for (var i = 0; i < (n || 12); i++) {
                var a = Math.random() * Math.PI * 2, s = 2 + Math.random() * 4;
                add({ x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 1.5, g: 0.18, size: 3 + Math.random() * 4, color: color || '#fbbf24', life: 0.5 + Math.random() * 0.4, spin: 0, vs: 0 });
            }
        },
        float: function (x, y, text, color, size) {
            add({ x: x, y: y, vx: 0, vy: reduce ? 0 : -1.4, g: reduce ? 0 : 0.02, size: size || 22, color: color || '#fbbf24', life: 0.8, text: String(text), spin: 0, vs: 0 });
        },
        shake: function (el) {
            if (navigator.vibrate) navigator.vibrate(30);
            if (reduce || !el || !el.animate) return;
            el.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(-3px)' }, { transform: 'translateX(0)' }], 260);
        },
        confetti: function () {
            if (reduce) return;
            var colors = ['#fbbf24', '#34d399', '#fb7185', '#38bdf8', '#a78bfa', '#f5f3ff'];
            for (var i = 0; i < 90; i++) {
                add({ x: innerWidth * Math.random(), y: -20 - Math.random() * innerHeight * 0.3, vx: (Math.random() - 0.5) * 3, vy: 2 + Math.random() * 3, g: 0.05, size: 8 + Math.random() * 6, color: colors[i % colors.length], life: 2.2 + Math.random(), paper: true, spin: Math.random() * 6, vs: (Math.random() - 0.5) * 0.3 });
            }
        },
        sound: function (kind) {
            if (!on || !unlocked || !audio || document.hidden) return;
            var t = audio.currentTime;
            (TONES[kind] || TONES.tap).forEach(function (tone) {
                var o = audio.createOscillator(), g = audio.createGain();
                o.type = tone[2]; o.frequency.value = tone[0];
                g.gain.setValueAtTime(tone[3], t);
                g.gain.exponentialRampToValueAtTime(0.001, t + tone[1]);
                o.connect(g); g.connect(audio.destination);
                o.start(t); o.stop(t + tone[1] + 0.02);
                t += tone[1] * 0.8;
            });
        },
        soundOn: function () { return on; },
        soundButton: function (parent) {
            var b = document.createElement('button');
            b.type = 'button';
            b.className = 'fx-sound';
            function show() {
                b.textContent = on ? '🔊' : '🔇';
                b.setAttribute('aria-label', on ? T('Tắt tiếng', 'Mute') : T('Bật tiếng', 'Sound on'));
                b.setAttribute('aria-pressed', String(!on));
            }
            b.onclick = function () {
                on = !on;
                document.cookie = 'g9k_sound=' + (on ? 1 : 0) + ';path=/g/;max-age=31536000;samesite=lax';
                show();
                if (on) FX.sound('tap');
            };
            show();
            (parent || document.body).appendChild(b);
            return b;
        },
    };
})();
