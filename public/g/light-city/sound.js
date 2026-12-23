/** Nhạc nền tự sinh bằng WebAudio: vài nốt ngũ cung thưa, trầm hơn khi trời tối. Theo nút tiếng chung (cookie g9k_sound). */
(function (root) {
    'use strict';
    var ctx = null, out = null, next = 0, beat = 0, dark = 0, live = false, NOTES = [0, 2, 4, 7, 9, 12, 14, 16], WALK = [0, 4, 2, 5, 3, 6, 4, 2, 1, 4, 3, 5, 2, 0, 3, 1];
    function on() { return !/(?:^|;\s*)g9k_sound=0/.test(document.cookie); }
    function wake() { var A = root.AudioContext || root.webkitAudioContext; if (!A) return; try { if (!ctx) { ctx = new A(); out = ctx.createGain(); out.gain.value = 0.5; out.connect(ctx.destination); } if (ctx.state === 'suspended' && !document.hidden) ctx.resume(); } catch (e) { ctx = null; } }
    function note(semi, at, long, vol, type) { var o = ctx.createOscillator(), g = ctx.createGain(); o.type = type || 'sine'; o.frequency.value = 261.63 * Math.pow(2, semi / 12); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol, at + 0.03); g.gain.exponentialRampToValueAtTime(0.0008, at + long); o.connect(g); g.connect(out); o.start(at); o.stop(at + long + 0.05); }
    addEventListener('pointerdown', wake, { passive: true }); addEventListener('keydown', wake);
    document.addEventListener('visibilitychange', function () { if (ctx) document.hidden ? ctx.suspend() : ctx.resume(); });
    root.LightSound = {
        mood: function (d, playing) { dark = d; live = playing; },
        /** Gọi mỗi khung hình: xếp trước nốt tiếp theo, không dùng hẹn giờ. */
        tick: function () {
            if (!ctx || ctx.state !== 'running' || !on() || !live) { next = 0; return; }
            if (next < ctx.currentTime) next = ctx.currentTime + 0.05; if (next > ctx.currentTime + 0.3) return;
            var low = dark > 0.5 ? -5 : 0, n = NOTES[WALK[beat % 16]]; if (beat % 8 !== 7) note(n + low, next, 1.5, 0.05, 'triangle'); if (beat % 8 === 0) { note(low - 12, next, 3.4, 0.07); note(low - 5, next, 3.2, 0.045); } if (beat % 4 === 2 && dark < 0.5) note(n + 12 + low, next, 0.8, 0.018);
            next += dark > 0.5 ? 0.46 : 0.38; beat++;
        },
        /** Đèn bật: một chuỗi nốt ngắn đi lên. */
        lights: function () { if (!ctx || !on()) return; [4, 7, 12, 16].forEach(function (n, i) { note(n + 12, ctx.currentTime + i * 0.07, 0.5, 0.05); }); },
    };
})(this);
