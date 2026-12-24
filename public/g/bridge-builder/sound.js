/** Chip Bắc Cầu · tiếng động tự tạo bằng WebAudio, theo nút tiếng chung (fx.js). */
(function () {
    'use strict';
    var ctx = null, out = null, noise = null, engine = null;
    function wake() { if (!ctx && (window.AudioContext || window.webkitAudioContext)) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); out = ctx.createGain(); out.gain.value = 0.9; out.connect(ctx.destination); noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); var d = noise.getChannelData(0), s = 7; for (var i = 0; i < d.length; i++) { s = (s * 16807) % 2147483647; d[i] = s / 1073741823.5 - 1; } } catch (e) { ctx = null; } } if (ctx && ctx.state === 'suspended' && !document.hidden) ctx.resume(); }
    addEventListener('pointerdown', wake, { passive: true }); addEventListener('keydown', wake);
    document.addEventListener('visibilitychange', function () { if (ctx) { if (document.hidden) ctx.suspend(); else ctx.resume(); } });
    function ready() { return ctx && ctx.state === 'running' && FX.soundOn(); }
    function tone(at, from, to, sec, type, gain) { var t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(from, t); if (to !== from) o.frequency.exponentialRampToValueAtTime(to, t + sec); g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0006, t + sec); o.connect(g); g.connect(out); o.start(t); o.stop(t + sec + 0.02); }
    function hiss(at, freq, to, sec, gain, q) { var t = ctx.currentTime + at, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noise; f.type = 'bandpass'; f.Q.value = q || 1; f.frequency.setValueAtTime(freq, t); f.frequency.exponentialRampToValueAtTime(to, t + sec); g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0006, t + sec); s.connect(f); f.connect(g); g.connect(out); s.start(t); s.stop(t + sec); }
    var S = {
        road: function () { tone(0, 150, 90, 0.12, 'sine', 0.3); hiss(0, 700, 300, 0.09, 0.12); },
        wood: function () { tone(0, 340, 250, 0.07, 'triangle', 0.22); tone(0.09, 420, 330, 0.06, 'triangle', 0.16); hiss(0, 1400, 700, 0.04, 0.1); },
        steel: function () { tone(0, 1240, 1220, 0.22, 'sine', 0.07); tone(0, 1870, 1850, 0.16, 'sine', 0.05); hiss(0, 3000, 2000, 0.03, 0.08); },
        cable: function () { tone(0, 220, 330, 0.18, 'triangle', 0.14); },
        erase: function () { tone(0, 420, 190, 0.12, 'triangle', 0.13); },
        no: function () { tone(0, 210, 160, 0.12, 'triangle', 0.13); },
        snap: function () { hiss(0, 2400, 500, 0.12, 0.4, 0.8); tone(0, 210, 60, 0.18, 'square', 0.07); },
        splash: function () { hiss(0, 900, 260, 0.5, 0.36, 0.6); tone(0.05, 300, 90, 0.25, 'sine', 0.13); },
        creak: function () { tone(0, 105, 82, 0.2, 'sawtooth', 0.022); tone(0.06, 158, 120, 0.15, 'sawtooth', 0.014); },
        star: function (i) { var n = [659, 784, 1047][i || 0]; tone(0, n, n, 0.3, 'triangle', 0.17); tone(0.03, n * 2, n * 2, 0.25, 'sine', 0.06); },
        win: function () { [523, 659, 784, 1047].forEach(function (n, i) { tone(i * 0.1, n, n, 0.3, 'triangle', 0.15); }); tone(0.42, 262, 262, 0.5, 'sine', 0.12); },
        horn: function () { tone(0, 466, 466, 0.1, 'triangle', 0.13); tone(0.14, 466, 466, 0.18, 'triangle', 0.13); },
    };
    window.BridgeSound = {
        play: function (k, i) { if (S[k] && ready()) S[k](i); },
        /** Tiếng máy xe nhẹ khi xe đang chạy; heavy: xe càng nặng tiếng càng trầm. */
        engine: function (on, heavy) {
            if (!on || !ready()) { if (engine) { engine.g.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.1); engine.o.stop(ctx.currentTime + 0.5); engine.l.stop(ctx.currentTime + 0.5); engine = null; } return; }
            if (engine) return;
            var o = ctx.createOscillator(), l = ctx.createOscillator(), lg = ctx.createGain(), f = ctx.createBiquadFilter(), g = ctx.createGain();
            o.type = 'sawtooth'; o.frequency.value = heavy ? 52 : 78; l.frequency.value = heavy ? 9 : 14; lg.gain.value = 5; f.type = 'lowpass'; f.frequency.value = 240; g.gain.value = 0.0001; g.gain.setTargetAtTime(0.07, ctx.currentTime, 0.2);
            l.connect(lg); lg.connect(o.frequency); o.connect(f); f.connect(g); g.connect(out); o.start(); l.start(); engine = { o: o, l: l, g: g };
        },
    };
})();
