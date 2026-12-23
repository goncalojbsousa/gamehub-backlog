/** Chip Phóng Tàu · small sounds and a slow, starry tune of Game9K's own, made in the browser. Follows the shared sound button (fx.js). */
(function () {
    'use strict';
    var ctx = null, out = null, timer = null, at = 0, beat = 0, on = false, roar = null;
    function wake() { if (!ctx && (window.AudioContext || window.webkitAudioContext)) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); out = ctx.createGain(); out.gain.value = 0.85; out.connect(ctx.destination); } catch (e) { ctx = null; } } if (ctx && ctx.state === 'suspended' && !document.hidden) ctx.resume(); }
    addEventListener('pointerdown', wake, { passive: true }); addEventListener('keydown', wake);
    document.addEventListener('visibilitychange', function () { if (ctx) { if (document.hidden) ctx.suspend(); else ctx.resume(); } });
    function live() { return ctx && ctx.state === 'running' && FX.soundOn(); }
    function tone(t, from, to, sec, type, gain, soft) { var o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(from, t); if (to !== from) o.frequency.exponentialRampToValueAtTime(to, t + sec); if (soft) { g.gain.setValueAtTime(0.0006, t); g.gain.exponentialRampToValueAtTime(gain, t + sec * 0.25); } else g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0006, t + sec); o.connect(g); g.connect(out); o.start(t); o.stop(t + sec + 0.03); }
    var SET = {
        launch: [[90, 240, 0.7, 'sawtooth', 0.06], [180, 760, 0.6, 'sine', 0.12]], tick: [[700, 700, 0.03, 'triangle', 0.035]], swing: [[260, 980, 0.5, 'sine', 0.13], [390, 1470, 0.5, 'sine', 0.05]], slow: [[760, 240, 0.5, 'sine', 0.11]], turn: [[420, 620, 0.3, 'sine', 0.09]],
        snap: [[1800, 900, 0.05, 'square', 0.04], [1300, 1900, 0.12, 'triangle', 0.1]], bonk: [[210, 70, 0.32, 'triangle', 0.24], [130, 50, 0.4, 'sine', 0.2]], away: [[620, 170, 0.8, 'sine', 0.08]], star: [[880, 1320, 0.16, 'triangle', 0.13]],
    };
    function hz(n) { return 440 * Math.pow(2, (n - 69) / 12); }
    // four slow chords, a high bell figure over them
    var CHORD = [[45, 52, 59, 64], [41, 48, 55, 64], [48, 55, 62, 67], [43, 50, 57, 62]], BELL = [0, 2, 3, 1, 3, 2, 1, 2];
    function tune() {
        if (!on || !live()) { at = 0; return; } if (at < ctx.currentTime) at = ctx.currentTime + 0.06;
        while (at < ctx.currentTime + 0.5) { var c = CHORD[Math.floor(beat / 16) % 4], i = beat % 16; if (i === 0) c.forEach(function (n) { tone(at, hz(n), hz(n), 4.4, 'sine', 0.032, true); }); if (i % 2 === 0) tone(at, hz(c[BELL[(i / 2) % 8]] + 24), hz(c[BELL[(i / 2) % 8]] + 24), 0.9, 'sine', 0.022); at += 0.27; beat++; }
    }
    window.OrbitSound = {
        play: function (k) { if (live() && SET[k]) SET[k].forEach(function (q) { tone(ctx.currentTime, q[0], q[1], q[2], q[3], q[4]); }); },
        /** The engine while the button is held. */
        engine: function (yes) {
            if (yes && !roar && live()) { var o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.value = 74; f.type = 'lowpass'; f.frequency.value = 420; g.gain.setValueAtTime(0.0006, ctx.currentTime); g.gain.exponentialRampToValueAtTime(0.1, ctx.currentTime + 0.08); o.connect(f); f.connect(g); g.connect(out); o.start(); roar = { o: o, g: g }; }
            if (!yes && roar) { roar.g.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.05); roar.o.stop(ctx.currentTime + 0.3); roar = null; }
        },
        music: function (yes) { on = yes; if (yes && !timer) timer = setInterval(tune, 160); if (!yes && timer) { clearInterval(timer); timer = null; at = 0; } },
    };
})();
