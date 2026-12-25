/** Chip Hoà Cùng Nhịp Đập · soft music, made by code: a short tune of Game9K's own, no file to load. */
(function (root) {
    'use strict';
    // Steps of half a beat; numbers are half-tones above C4, null is a rest. Always the same tune.
    var TUNE = [7, null, 4, null, 9, null, 7, null, 4, null, 2, null, 0, null, null, null, 2, null, 4, null, 7, null, 4, null, 2, null, 0, null, -3, null, null, null, 0, null, 4, null, 7, null, 12, null, 9, null, 7, null, 4, null, null, null, 2, null, 4, null, 2, null, -3, null, 0, null, null, null, null, null, null, null];
    var CHORDS = [[-12, 4, 7], [-15, 0, 4], [-7, 0, 9], [-5, 2, 7]], KEY = 'g9k_heart_beat_music';
    var ctx = null, out = null, step = 0, next = 0, on = true, tempo = 72;
    try { on = localStorage.getItem(KEY) !== '0'; } catch (e) { /* storage is off */ }
    function note(half, at, len, vol, type) {
        var o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.value = 261.63 * Math.pow(2, half / 12);
        g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol, at + Math.min(0.12, len * 0.2)); g.gain.exponentialRampToValueAtTime(0.0008, at + len);
        o.connect(g); g.connect(out); o.start(at); o.stop(at + len + 0.05);
    }
    root.BeatMusic = {
        isOn: function () { return on; },
        set: function (v) { on = v; try { localStorage.setItem(KEY, v ? '1' : '0'); } catch (e) { /* storage is off */ } },
        /** After the first touch only: browsers keep sound off until then. */
        begin: function () {
            var C = root.AudioContext || root.webkitAudioContext; if (ctx || !C) return;
            try { ctx = new C(); } catch (e) { return; }
            out = ctx.createGain(); out.gain.value = 0; var soft = ctx.createBiquadFilter(); soft.type = 'lowpass'; soft.frequency.value = 1500; out.connect(soft); soft.connect(ctx.destination); next = ctx.currentTime + 0.3;
        },
        /** Called often: play says whether the tune should be heard now, bpm its pace. */
        tick: function (play, bpm) {
            if (!ctx) return; play = play && on && !document.hidden;
            if (play && ctx.state === 'suspended') ctx.resume();
            out.gain.setTargetAtTime(play ? 0.5 : 0, ctx.currentTime, 0.25);
            tempo += (bpm - tempo) * 0.1; if (!play) return;
            if (next < ctx.currentTime) next = ctx.currentTime + 0.05;
            while (next < ctx.currentTime + 0.7) {
                var len = 30 / tempo, n = TUNE[step % TUNE.length]; if (n !== null) note(n, next, len * 3.4, 0.085, 'triangle');
                if (step % 8 === 0) CHORDS[step / 8 % 4].forEach(function (c) { note(c, next, len * 8, 0.035, 'sine'); });
                next += len; step++;
            }
        },
        rest: function () { if (ctx && ctx.state === 'running') ctx.suspend(); },
    };
})(window);
