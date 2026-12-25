/** Nhạc nền thưa và tiếng mưa, tự sinh bằng WebAudio. Theo nút tiếng chung (cookie g9k_sound). */
(function (root) {
    'use strict';
    var ctx = null, out = null, next = 0, beat = 0, rain = null, SCALE = [0, 2, 4, 7, 9, 12, 14, 16], WALK = [[0, 2, 4, 3, 5, 4, 2, 1], [2, 4, 5, 7, 5, 4, 3, 2], [4, 3, 2, 0, 1, 2, 3, 1]];
    function wake() { var A = root.AudioContext || root.webkitAudioContext; if (!A) return; try { if (!ctx) { ctx = new A(); out = ctx.createGain(); out.gain.value = .5; out.connect(ctx.destination); } if (ctx.state === 'suspended' && !document.hidden) ctx.resume(); } catch (e) { ctx = null; } }
    function note(semi, at, long, vol) { var o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.value = 262 * Math.pow(2, semi / 12); g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol, at + .02); g.gain.exponentialRampToValueAtTime(.0006, at + long); o.connect(g); g.connect(out); o.start(at); o.stop(at + long + .05); }
    addEventListener('pointerdown', wake, { passive: true }); addEventListener('keydown', wake);
    document.addEventListener('visibilitychange', function () { if (ctx) document.hidden ? ctx.suspend() : ctx.resume(); });
    root.GardenSound = {
        /** Gọi mỗi khung hình. season chọn giai điệu; wet 0–1 là tiếng mưa. */
        tick: function (season, wet, quiet) {
            if (!ctx || ctx.state !== 'running') return; var on = FX.soundOn();
            if (!rain && wet > 0) { var n = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), d = n.getChannelData(0), s = 1; for (var i = 0; i < d.length; i++) { s = s * 16807 % 2147483647; d[i] = s / 1073741823 - 1; } var src = ctx.createBufferSource(), f = ctx.createBiquadFilter(); src.buffer = n; src.loop = true; f.type = 'bandpass'; f.frequency.value = 2600; f.Q.value = .4; rain = ctx.createGain(); rain.gain.value = 0; src.connect(f); f.connect(rain); rain.connect(out); src.start(); }
            if (rain) rain.gain.setTargetAtTime(on ? wet * .07 : 0, ctx.currentTime, .3); if (!on || quiet) { next = 0; return; }
            if (next < ctx.currentTime) next = ctx.currentTime + .05; if (next > ctx.currentTime + .25) return; var bar = Math.floor(beat / 8) % 4, k = WALK[season][beat % 8]; if (bar !== 3 || beat % 2 === 0) note(SCALE[k] + (bar === 1 ? 5 : 0), next, 1.4, .035); if (beat % 8 === 0) note([-12, -7, -12, -5][bar], next, 2.6, .045); next += .42; beat++;
        },
    };
})(this);
