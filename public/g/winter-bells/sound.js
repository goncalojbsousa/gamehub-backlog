/** Winter Bells · every sound is made here from plain waves; no recordings. Follows the shared sound button (fx.js). */
(function () {
    'use strict';
    var ctx = null, out = null, live = 0;
    function wake() {
        if (!ctx && (window.AudioContext || window.webkitAudioContext)) { try { ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' }); var soft = ctx.createDynamicsCompressor(); soft.threshold.value = -14; soft.ratio.value = 5; out = ctx.createGain(); out.gain.value = 1.2; out.connect(soft); soft.connect(ctx.destination); } catch (e) { ctx = null; } }
        if (ctx && ctx.state !== 'running' && !document.hidden && !held) ctx.resume();
    }
    var held = false;
    addEventListener('pointerdown', wake, { passive: true, capture: true }); addEventListener('keydown', wake, true);
    function hz(n) { return 440 * Math.pow(2, (n - 69) / 12); }
    function ready() { return ctx && ctx.state === 'running' && FX.soundOn(); }
    function wave(at, f, sec, type, gain, up) {
        if (live > 90) return; // a phone stays smooth; the oldest sounds are already fading
        var o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0.0001, at); g.gain.linearRampToValueAtTime(gain, at + (up || 0.003)); g.gain.exponentialRampToValueAtTime(0.0002, at + sec);
        o.connect(g); g.connect(out); live++; o.onended = function () { live--; g.disconnect(); }; o.start(at); o.stop(at + sec + 0.02);
    }
    /** A tuned handbell: the note, the twelfth above it (what English handbells are tuned to), a high shimmer, a tiny strike. */
    function bell(midi, wait, loud) {
        if (!ready()) return; var at = ctx.currentTime + Math.max(0, wait || 0) / 1000, f = hz(midi), v = loud === undefined ? 1 : loud;
        wave(at, f, 1.9, 'sine', 0.2 * v); wave(at, f * 1.003, 1.5, 'sine', 0.06 * v); wave(at, f * 3, 0.75, 'sine', 0.05 * v); if (v > 0.5) { wave(at, f * 5.4, 0.22, 'sine', 0.022 * v); wave(at, Math.min(9000, f * 8.2), 0.05, 'triangle', 0.02 * v); }
    }
    window.WinterSound = {
        bell: bell,
        /** One chord: a low pluck, a soft pad and light plucks on the beats. */
        chord: function (c, beat, wait) {
            if (!ready()) return; var at = ctx.currentTime + Math.max(0, wait) / 1000, low = 36 + c.root + (c.root > 7 ? -12 : 0), sec = Math.max(0.4, c.ms / 1000);
            wave(at, hz(low + 12), Math.min(1.4, sec), 'triangle', 0.13); c.tones.forEach(function (n) { wave(at, hz(48 + (c.root + n) % 12), sec * 1.05, 'sine', 0.03, 0.08); });
            for (var b = 1; b < c.beats; b++) wave(at + b * beat / 1000, hz(60 + (c.root + c.tones[1 + b % 2]) % 12), 0.2, 'triangle', 0.035);
        },
        click: function (wait, first) { if (ready()) wave(ctx.currentTime + Math.max(0, wait) / 1000, first ? 1320 : 990, 0.07, 'triangle', 0.09); },
        cheer: function () { [72, 76, 79, 84].forEach(function (n, i) { bell(n, i * 110, 0.7); }); },
        hold: function (yes) { held = yes; if (ctx) { if (yes) ctx.suspend(); else if (!document.hidden) ctx.resume(); } },
        /** How long a sound takes to leave the speaker, in ms, when the browser knows. */
        late: function () { return ctx && FX.soundOn() ? Math.min(250, 1000 * (ctx.outputLatency || 0)) : 0; },
    };
    document.addEventListener('visibilitychange', function () { if (ctx) { if (document.hidden) ctx.suspend(); else if (!held) ctx.resume(); } });
})();
