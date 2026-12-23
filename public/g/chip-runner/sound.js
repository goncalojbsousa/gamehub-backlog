/** Chip run-and-gun · small sounds and a light tune of Game9K's own, made in the browser. Follows the shared sound button (fx.js). */
(function () {
    'use strict';
    var ctx = null, out = null, on = false, timer = null, at = 0, beat = 0, mood = 0;
    function wake() { if (!ctx && (window.AudioContext || window.webkitAudioContext)) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); out = ctx.createGain(); out.gain.value = 0.9; out.connect(ctx.destination); } catch (e) { ctx = null; } } if (ctx && ctx.state === 'suspended' && !document.hidden) ctx.resume(); }
    addEventListener('pointerdown', wake, { passive: true }); addEventListener('keydown', wake);
    document.addEventListener('visibilitychange', function () { if (ctx) { if (document.hidden) ctx.suspend(); else ctx.resume(); } });
    function tone(t, from, to, sec, type, gain) { var o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(from, t); if (to !== from) o.frequency.exponentialRampToValueAtTime(to, t + sec); g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0006, t + sec); o.connect(g); g.connect(out); o.start(t); o.stop(t + sec + 0.02); }
    var SOUND = { igg: [880, 420, 0.07, 'triangle', 0.045], iga: [980, 520, 0.08, 'triangle', 0.05], igm: [620, 260, 0.11, 'triangle', 0.06], jump: [300, 620, 0.12, 'sine', 0.09], jump2: [430, 880, 0.12, 'sine', 0.08], spring: [200, 1000, 0.25, 'sine', 0.12], pop: [520, 1150, 0.09, 'sine', 0.1], spark: [1250, 1700, 0.06, 'sine', 0.045], block: [1500, 700, 0.1, 'triangle', 0.08], ping: [1900, 1600, 0.05, 'sine', 0.05], thud: [150, 45, 0.28, 'sine', 0.3], spit: [360, 190, 0.14, 'sine', 0.07], net: [700, 1500, 0.2, 'triangle', 0.07], land: [130, 80, 0.06, 'sine', 0.09] };
    // four bars, two chords each: a walking bass and a plucked figure
    var BASS = [[45, 52, 57, 52], [41, 48, 53, 48], [48, 55, 60, 55], [43, 50, 55, 50]], PLUCK = [0, 7, 12, 7, 15, 12, 7, 3];
    function hz(n) { return 440 * Math.pow(2, (n - 69) / 12); }
    function tune() {
        if (!on || !ctx || ctx.state !== 'running' || !FX.soundOn()) { at = 0; return; } if (at < ctx.currentTime) at = ctx.currentTime + 0.05; var step = mood ? 0.135 : 0.16;
        while (at < ctx.currentTime + 0.4) { var bar = BASS[Math.floor(beat / 16) % 4], i = beat % 16; if (i % 4 === 0) tone(at, hz(bar[i / 4] - (mood ? 2 : 0)), hz(bar[i / 4] - (mood ? 2 : 0)), 0.24, 'triangle', 0.1); if (i % 2 === 0) tone(at, hz(bar[0] + 24 + PLUCK[(i / 2) % 8] - (mood ? 2 : 0)), hz(bar[0] + 24 + PLUCK[(i / 2) % 8] - (mood ? 2 : 0)), 0.16, 'sine', 0.032); if (i % 8 === 4) tone(at, 190, 90, 0.07, 'triangle', 0.05); at += step; beat++; }
    }
    window.RunnerSound = {
        play: function (k) { var q = SOUND[k]; if (q && ctx && ctx.state === 'running' && FX.soundOn()) tone(ctx.currentTime, q[0], q[1], q[2], q[3], q[4]); },
        music: function (yes, boss) { on = yes; mood = boss ? 1 : 0; if (yes && !timer) timer = setInterval(tune, 120); if (!yes && timer) { clearInterval(timer); timer = null; at = 0; } },
    };
})();
