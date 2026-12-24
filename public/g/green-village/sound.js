/** Nhạc nền tự sinh bằng WebAudio: vài nốt ngũ cung thưa, làng đông hơn thì thêm bè. Theo nút tiếng chung (cookie g9k_sound). */
(function (root) {
    'use strict';
    var ctx = null, out = null, next = 0, beat = 0, live = false, full = 0, NOTES = [0, 2, 5, 7, 9, 12, 14, 17], WALK = [0, 3, 1, 4, 2, 5, 4, 3, 5, 6, 4, 2, 3, 1, 2, 0];
    function on() { return !/(?:^|;\s*)g9k_sound=0/.test(document.cookie); }
    function wake() { var A = root.AudioContext || root.webkitAudioContext; if (!A) return; try { if (!ctx) { ctx = new A(); out = ctx.createGain(); out.gain.value = 0.45; out.connect(ctx.destination); } if (ctx.state === 'suspended' && !document.hidden) ctx.resume(); } catch (e) { ctx = null; } }
    function note(semi, at, long, vol, type) { var o = ctx.createOscillator(), g = ctx.createGain(); o.type = type || 'sine'; o.frequency.value = 293.66 * Math.pow(2, semi / 12); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol, at + 0.02); g.gain.exponentialRampToValueAtTime(0.0008, at + long); o.connect(g); g.connect(out); o.start(at); o.stop(at + long + 0.05); }
    addEventListener('pointerdown', wake, { passive: true }); addEventListener('keydown', wake);
    document.addEventListener('visibilitychange', function () { if (ctx) { if (document.hidden) ctx.suspend(); else ctx.resume(); } });
    root.VillageSound = {
        /** playing: ngày đang trôi. n: 0 tới 1, làng đông tới đâu. */
        mood: function (playing, n) { live = playing; full = n; },
        /** Gọi mỗi khung hình: xếp trước nốt tiếp theo, không dùng hẹn giờ. */
        tick: function () {
            if (!ctx || ctx.state !== 'running' || !on() || !live) { next = 0; return; }
            if (next < ctx.currentTime) next = ctx.currentTime + 0.05; if (next > ctx.currentTime + 0.3) return;
            var n = NOTES[WALK[beat % 16]]; if (beat % 4 !== 3) note(n, next, 1.1, 0.05, 'triangle'); if (beat % 8 === 0) note(-12, next, 2.6, 0.06); if (beat % 8 === 4) note(-5, next, 2.4, 0.045); if (full > 0.35 && beat % 2) note(n + 12, next, 0.5, 0.016); if (full > 0.7 && beat % 4 === 2) note(n + 7, next, 0.7, 0.02);
            next += 0.34; beat++;
        },
    };
})(this);
