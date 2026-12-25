/** Chip Và Con Nước · small sounds and a slow marimba tune of Game9K's own, made in the browser. Follows the shared sound button (fx.js). */
(function () {
    'use strict';
    var ctx = null, out = null, timer = null, at = 0, beat = 0, on = false;
    function wake() { if (!ctx && (window.AudioContext || window.webkitAudioContext)) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); out = ctx.createGain(); out.gain.value = 0.8; out.connect(ctx.destination); } catch (e) { ctx = null; } } if (ctx && ctx.state === 'suspended' && !document.hidden) ctx.resume(); }
    addEventListener('pointerdown', wake, { passive: true }); addEventListener('keydown', wake);
    document.addEventListener('visibilitychange', function () { if (ctx) { if (document.hidden) ctx.suspend(); else ctx.resume(); } });
    function live() { return ctx && ctx.state === 'running' && FX.soundOn(); }
    function tone(t, from, to, sec, type, gain) { var o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(from, t); if (to !== from) o.frequency.exponentialRampToValueAtTime(to, t + sec); g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0006, t + sec); o.connect(g); g.connect(out); o.start(t); o.stop(t + sec + 0.03); }
    // [start, from Hz, to Hz, seconds, wave, loudness]
    var SET = {
        pick: [[0, 620, 930, 0.09, 'triangle', 0.13]], seed: [[0, 520, 780, 0.1, 'sine', 0.15], [0.07, 780, 1040, 0.12, 'sine', 0.1]], step: [[0, 190, 120, 0.05, 'sine', 0.05]],
        drop: [[0, 523, 523, 0.12, 'triangle', 0.15], [0.09, 659, 659, 0.12, 'triangle', 0.15], [0.18, 784, 784, 0.24, 'triangle', 0.15]], plant: [[0, 392, 588, 0.16, 'sine', 0.16], [0.12, 784, 988, 0.24, 'sine', 0.12]],
        splash: [[0, 420, 90, 0.35, 'sine', 0.22], [0.05, 900, 200, 0.3, 'triangle', 0.07]], safe: [[0, 659, 659, 0.14, 'sine', 0.13], [0.12, 988, 988, 0.3, 'sine', 0.12]], tide: [[0, 196, 294, 0.6, 'sine', 0.12]], look: [[0, 700, 1000, 0.14, 'sine', 0.07]],
        end: [[0, 523, 523, 0.14, 'triangle', 0.15], [0.13, 659, 659, 0.14, 'triangle', 0.15], [0.26, 784, 784, 0.14, 'triangle', 0.15], [0.39, 1047, 1047, 0.4, 'triangle', 0.15]],
    };
    function hz(n) { return 440 * Math.pow(2, (n - 69) / 12); }
    var LINE = [60, 0, 64, 67, 0, 69, 67, 0, 62, 0, 65, 69, 0, 67, 64, 0, 57, 0, 60, 64, 0, 67, 64, 0, 55, 0, 59, 62, 0, 64, 62, 0], BASS = [48, 50, 45, 43];
    function tune() {
        if (!on || !live()) { at = 0; return; } if (at < ctx.currentTime) at = ctx.currentTime + 0.06;
        while (at < ctx.currentTime + 0.5) { var i = beat % 32; if (i % 8 === 0) tone(at, hz(BASS[i / 8]), hz(BASS[i / 8]), 1.5, 'sine', 0.045); if (LINE[i]) tone(at, hz(LINE[i] + 12), hz(LINE[i] + 12), 0.5, 'sine', 0.026); at += 0.23; beat++; }
    }
    window.TideSound = {
        play: function (k) { if (live() && SET[k]) SET[k].forEach(function (q) { tone(ctx.currentTime + q[0], q[1], q[2], q[3], q[4], q[5]); }); },
        music: function (yes) { on = yes; if (yes && !timer) timer = setInterval(tune, 160); if (!yes && timer) { clearInterval(timer); timer = null; at = 0; } },
    };
})();
