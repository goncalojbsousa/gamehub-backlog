/** Nhạc nền thưa và tiếng máy, tự sinh bằng WebAudio. Theo nút tiếng chung (cookie g9k_sound). */
(function (root) {
    'use strict';
    var ctx = null, out = null, next = 0, beat = 0, live = false, up = 0, hum = null, humGain = null, SCALE = [0, 3, 5, 7, 10, 12, 15, 17], WALK = [0, 3, 4, 2, 5, 4, 3, 1, 2, 4, 6, 5, 3, 2, 1, 3];
    function on() { return FX.soundOn(); }
    function wake() { var A = root.AudioContext || root.webkitAudioContext; if (!A) return; try { if (!ctx) { ctx = new A(); out = ctx.createGain(); out.gain.value = 0.5; out.connect(ctx.destination); } if (ctx.state === 'suspended' && !document.hidden) ctx.resume(); } catch (e) { ctx = null; } }
    function note(semi, at, long, vol, type) { var o = ctx.createOscillator(), g = ctx.createGain(); o.type = type || 'sine'; o.frequency.value = 220 * Math.pow(2, semi / 12); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol, at + 0.03); g.gain.exponentialRampToValueAtTime(0.0008, at + long); o.connect(g); g.connect(out); o.start(at); o.stop(at + long + 0.05); }
    addEventListener('pointerdown', wake, { passive: true }); addEventListener('keydown', wake);
    document.addEventListener('visibilitychange', function () { if (ctx) document.hidden ? ctx.suspend() : ctx.resume(); });
    root.TowerSound = {
        /** step: chặng đang chơi, nhạc cao dần theo tháp. */
        mood: function (playing, step) { live = playing; up = (step || 0) * 1; },
        /** Gọi mỗi khung hình: xếp trước nốt tiếp theo. machine: 0–1, tiếng máy khoan hay máy bơm. */
        tick: function (machine) {
            if (!ctx || ctx.state !== 'running') return;
            if (!hum && machine > 0) { hum = ctx.createOscillator(); humGain = ctx.createGain(); var low = ctx.createBiquadFilter(); hum.type = 'sawtooth'; hum.frequency.value = 62; low.type = 'lowpass'; low.frequency.value = 240; humGain.gain.value = 0; hum.connect(low); low.connect(humGain); humGain.connect(out); hum.start(); }
            if (hum) { humGain.gain.setTargetAtTime(on() ? machine * 0.16 : 0, ctx.currentTime, 0.05); hum.frequency.setTargetAtTime(55 + machine * 26, ctx.currentTime, 0.1); }
            if (!on() || !live) { next = 0; return; }
            if (next < ctx.currentTime) next = ctx.currentTime + 0.05; if (next > ctx.currentTime + 0.3) return;
            var n = SCALE[WALK[beat % 16]] + up; if (beat % 8 !== 7) note(n + 12, next, 1.3, 0.04, 'triangle'); if (beat % 8 === 0) { note(up - 5, next, 3.2, 0.06); note(up + 2, next, 3, 0.035); }
            next += 0.36; beat++;
        },
        rise: function () { if (!ctx || !on()) return; [0, 7, 12, 19].forEach(function (n, i) { note(n + 12 + up, ctx.currentTime + i * 0.08, 0.6, 0.06, 'triangle'); }); },
    };
})(this);
