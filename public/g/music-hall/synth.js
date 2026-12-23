/**
 * Chip Hoà Nhạc · the instruments, worked out sample by sample (docs/nghiep-vu/107-chip-hoa-nhac.md). No recordings, no files.
 * Plucked strings: the string model of Karplus and Strong (1983), a burst of noise going round a loop that dulls it.
 * Bamboo, drum, flute, đàn bầu: sums of sines with their own way of starting and fading.
 * The first half makes sound as numbers and is tested in node; the second half plays it.
 */
(function (root) {
    'use strict';
    var FILE = typeof document !== 'undefined' && document.currentScript ? document.currentScript.src : '';
    var RATE = 32000, TAU = Math.PI * 2;
    function hz(m) { return 440 * Math.pow(2, (m - 69) / 12); }
    function noise(seed) { var s = seed >>> 0 || 1; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 2147483648 - 1; }; }
    function level(buf, peak) { var top = 0, i; for (i = 0; i < buf.length; i++) top = Math.max(top, Math.abs(buf[i])); if (top > 0) for (i = 0; i < buf.length; i++) buf[i] *= peak / top; return buf; }
    /** The last few milliseconds go down to nothing, so no note ends in a click. */
    function close(buf, ms) { var n = Math.min(buf.length, Math.round(RATE * ms / 1000)); for (var i = 0; i < n; i++) buf[buf.length - 1 - i] *= i / n; return buf; }

    /** ring: seconds to fade; soft: 0 bright … 1 dull; at: where the string is plucked. */
    function pluck(midi, sec, o) {
        var f = hz(midi), n = Math.round(sec * RATE), out = new Float32Array(n), loop = RATE / f - o.soft * 0.5, N = Math.floor(loop - 0.1), frac = loop - N, ap = (1 - frac) / (1 + frac), line = new Float32Array(N), rnd = noise(midi * 7919 + 17), i, k, low = 0;
        for (i = 0; i < N; i++) { low += (rnd() - low) * o.pick; line[i] = low; }
        var comb = Math.max(1, Math.round(N * o.at)), src = line.slice(); for (i = 0; i < N; i++) line[i] = src[i] - src[(i - comb + N) % N] * 0.9;
        var mean = 0; for (i = 0; i < N; i++) mean += line[i] / N; for (i = 0; i < N; i++) line[i] -= mean;
        var keep = Math.pow(0.001, 1 / (f * o.ring)), last = 0, ax = 0, ay = 0, soft = o.soft; k = 0;
        for (i = 0; i < n; i++) { var x = line[k]; out[i] = x; var y = keep * ((1 - soft * 0.5) * x + soft * 0.5 * last); last = x; var z = ap * y + ax - ap * ay; ax = y; ay = z; line[k] = z; k = (k + 1) % N; }
        // the box: a gentle lift where the wood answers
        var w = TAU * o.box / RATE, r = 0.985, a = 2 * r * Math.cos(w), b1 = 0, b2 = 0; for (i = 0; i < n; i++) { var q = out[i] + a * b1 - r * r * b2; b2 = b1; b1 = q; out[i] += q * 0.045; }
        return out;
    }
    /** Plays `src` with its pitch moved by cents(t). */
    function bend(src, cents) { var n = src.length, out = new Float32Array(n), p = 0; for (var i = 0; i < n; i++) { var j = Math.floor(p), f = p - j; if (j + 1 >= n) break; out[i] = src[j] * (1 - f) + src[j + 1] * f; p += Math.pow(2, cents(i / RATE) / 1200); } return out; }
    /** The pitch line of a slurred note: from one pitch to the next over `glide` seconds. */
    function line(seg, glide) { var t = 0, pts = seg.map(function (s) { var p = [t, s[0]]; t += s[1]; return p; }); return function (x) { var i = pts.length - 1; while (i > 0 && x < pts[i][0]) i--; if (!i) return pts[0][1]; var u = Math.min(1, (x - pts[i][0]) / glide); u = u * u * (3 - 2 * u); return pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * u; }; }
    function length(seg) { return seg.reduce(function (s, x) { return s + x[1]; }, 0); }

    var MAKE = {
        zither: function (seg) { return strung(seg, { pick: 0.75, ring: 2.6, soft: 0.34, at: 0.12, box: 420 }, 2.1, 9, 5.6); },
        moon: function (seg) { return strung(seg, { pick: 0.36, ring: 1.5, soft: 0.62, at: 0.2, box: 260 }, 1.3, 5, 5); },
        bass: function (seg) { return level(pluck(seg[0][0], 1.6, { pick: 0.2, ring: 1.8, soft: 0.8, at: 0.25, box: 130 }), 0.8); },
        gourd: function (seg) {
            var sec = length(seg), n = Math.round((sec + 0.55) * RATE), out = new Float32Array(n), at = line(seg, 0.13), ph = 0, amp = [1, 0.42, 0.13, 0.07, 0.03], fall = [0.5, 0.95, 1.6, 2.4, 3.4], rnd = noise(5);
            for (var i = 0; i < n; i++) {
                var t = i / RATE, scoop = -1.1 * Math.exp(-t * 26), shake = Math.min(1, Math.max(0, t - 0.16) * 3) * 0.26 * Math.sin(TAU * 5.4 * t), v = 0; ph += TAU * hz(at(t) + scoop + shake) / RATE;
                for (var h = 0; h < 5; h++) v += amp[h] * Math.exp(-t * fall[h]) * Math.sin(ph * (h + 1)); if (t < 0.012) v += rnd() * 0.3 * (1 - t / 0.012); out[i] = v * Math.min(1, t / 0.006);
            }
            return close(level(out, 0.8), 420);
        },
        flute: function (seg) {
            var sec = length(seg), n = Math.round((sec + 0.09) * RATE), out = new Float32Array(n), at = line(seg, 0.045), ph = 0, rnd = noise(11), air = 0, air2 = 0;
            for (var i = 0; i < n; i++) {
                var t = i / RATE, f = hz(at(t) + 12 - 0.35 * Math.exp(-t * 45) + Math.min(1, Math.max(0, t - 0.22) * 4) * 0.17 * Math.sin(TAU * 5.1 * t)), up = Math.min(1, t / 0.03), swell = 0.86 + 0.14 * Math.min(1, t * 3); ph += TAU * f / RATE;
                var w = rnd(); air += (w - air) * 0.5; air2 += (air - air2) * 0.12; var breath = (air - air2) * (0.05 + 0.3 * Math.exp(-t * 38));
                out[i] = up * swell * (Math.sin(ph) + 0.3 * Math.sin(2 * ph + 0.4) + 0.1 * Math.sin(3 * ph) + 0.035 * Math.sin(4 * ph) + breath);
            }
            return close(level(out, 0.62), 80);
        },
        trung: function (seg) {
            var sec = length(seg), one = 0.75, n = Math.round((sec + one) * RATE), out = new Float32Array(n), at = 0;
            seg.forEach(function (s, k) {
                var f = hz(s[0]), from = Math.round(at * RATE), rnd = noise(s[0]), low = 0, gain = k ? 0.72 : 1;
                for (var i = 0; i < one * RATE && from + i < n; i++) { var t = i / RATE, knock = 0; low += (rnd() - low) * 0.3; if (t < 0.02) knock = low * 0.9 * (1 - t / 0.02); out[from + i] += gain * Math.min(1, t / 0.0015) * (Math.exp(-t * 9) * Math.sin(TAU * f * t) + 0.36 * Math.exp(-t * 26) * Math.sin(TAU * f * 2.76 * t) + 0.16 * Math.exp(-t * 60) * Math.sin(TAU * f * 5.4 * t) + 0.12 * Math.exp(-t * 14) * Math.sin(TAU * f * 1.004 * t) + knock); }
                at += s[1];
            });
            return close(level(out, 0.85), 30);
        },
        /** Trống cơm: head 0 is the low one, head 1 a fifth above it. */
        drum: function (seg) { return skin(seg[0][0] ? 196 : 130.8, 0.5, seg[0][0] ? 11 : 8, 0.5); },
        big: function () { return skin(68, 0.8, 5.5, 0.25); },
        rim: function () { var n = Math.round(0.07 * RATE), out = new Float32Array(n), rnd = noise(3); for (var i = 0; i < n; i++) { var t = i / RATE; out[i] = Math.exp(-t * 90) * (Math.sin(TAU * 1650 * t) + 0.6 * Math.sin(TAU * 2730 * t)) + rnd() * 0.5 * Math.exp(-t * 300); } return level(out, 0.6); },
        coins: function () { var n = Math.round(0.16 * RATE), out = new Float32Array(n), rnd = noise(8), last = 0; for (var i = 0; i < n; i++) { var t = i / RATE, w = rnd(), v = w - last; last = w; out[i] = v * Math.exp(-t * 32) * (0.55 + 0.45 * Math.sin(TAU * 38 * t)) + 0.35 * Math.exp(-t * 26) * Math.sin(TAU * 5200 * t); } return level(out, 0.4); },
    };
    function skin(f, sec, fall, slap) { var n = Math.round(sec * RATE), out = new Float32Array(n), rnd = noise(f | 0), ph = 0, low = 0; for (var i = 0; i < n; i++) { var t = i / RATE; ph += TAU * f * (1 + 0.32 * Math.exp(-t * 34)) / RATE; low += (rnd() - low) * 0.4; out[i] = Math.min(1, t / 0.0012) * (Math.exp(-t * fall) * Math.sin(ph) + 0.42 * Math.exp(-t * fall * 2.1) * Math.sin(ph * 1.594) + 0.22 * Math.exp(-t * fall * 3.2) * Math.sin(ph * 2.136) + slap * low * Math.exp(-t * 70)); } return close(level(out, 0.95), 30); }
    /** One or more plucks; a slur bends the ringing string up or down to the next pitch, the way a left hand presses it. */
    function strung(seg, o, tail, wide, fast) {
        var sec = length(seg), src = pluck(seg[0][0], sec + tail, o), at = line(seg, 0.07), base = seg[0][0], from = seg.length > 1 ? sec : 0.18;
        return close(level(bend(src, function (t) { return (at(t) - base) * 100 + (t > from ? Math.min(1, (t - from) * 3) * wide * Math.sin(TAU * fast * t) : 0); }), 0.85), 200);
    }
    function make(who, seg) { return MAKE[who](seg); }

    // ─── Playing it ───
    function Player() {
        var ctx = null, bus = null, wet = null, kept = {}, order = [], live = [], me = this, ahead = null;
        me.wake = function () {
            if (!ctx) { var A = window.AudioContext || window.webkitAudioContext; if (!A) return; try { ctx = new A({ latencyHint: 'interactive' }); } catch (e) { ctx = null; return; } build(); }
            if (ctx.state !== 'running' && !document.hidden) ctx.resume();
        };
        function build() {
            bus = ctx.createGain(); bus.gain.value = 0.85; var press = ctx.createDynamicsCompressor(); press.threshold.value = -14; press.ratio.value = 3.5; press.attack.value = 0.004; press.release.value = 0.16; bus.connect(press); press.connect(ctx.destination);
            var n = Math.round(ctx.sampleRate * 1.3), hall = ctx.createBuffer(2, n, ctx.sampleRate); for (var c = 0; c < 2; c++) { var d = hall.getChannelData(c), r = noise(91 + c), low = 0; for (var i = 0; i < n; i++) { low += (r() - low) * 0.45; d[i] = low * Math.pow(1 - i / n, 3.2); } }
            var room = ctx.createConvolver(); room.buffer = hall; wet = ctx.createGain(); wet.gain.value = 0.2; wet.connect(room); room.connect(bus);
        }
        // A second thread works the sounds out (this same file), so the picture never waits for them. Without it they are made here.
        var helper = null, asked = {}, waiting = 0; try { helper = new Worker(FILE); helper.onmessage = function (e) { var d = e.data; if (asked[d.key]) { delete asked[d.key]; waiting--; } if (ctx && !kept[d.key]) keep(d.key, d.data); }; helper.onerror = function () { helper = null; asked = {}; waiting = 0; }; } catch (e) { helper = null; }
        function plain(who, seg) { return seg.length === 1 && who !== 'flute' && who !== 'gourd' ? [[seg[0][0], 0.4]] : seg; } // one struck or plucked pitch rings the same however long it is written
        function name(who, seg) { return who + seg.map(function (s) { return s[0] + '.' + Math.round(s[1] * 50); }).join(); }
        function keep(key, data) { var b = ctx.createBuffer(1, data.length, RATE); b.getChannelData(0).set(data); kept[key] = b; order.push(key); if (order.length > 220) delete kept[order.shift()]; return b; }
        function buffer(who, seg) { seg = plain(who, seg); var key = name(who, seg); return kept[key] || keep(key, make(who, seg)); }
        /** How many sounds the second thread still owes. */
        me.waiting = function () { return waiting; };
        /** Works a sound out before it is needed. */
        me.prepare = function (who, seg) { if (!ctx) return; seg = plain(who, seg); var key = name(who, seg); if (kept[key] || asked[key]) return; if (!helper) { buffer(who, seg); return; } asked[key] = 1; waiting++; helper.postMessage({ key: key, who: who, seg: seg }); };
        me.on = function () { return !!ctx && ctx.state === 'running'; };
        me.now = function () { return ctx ? ctx.currentTime : 0; };
        /** Plays now, or at `when` on the sound clock. → a handle for stop(). */
        me.play = function (who, seg, gain, when, pan) {
            if (!me.on()) return null; var s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = buffer(who, seg); g.gain.value = gain; s.connect(g); var end = g; if (pan && ctx.createStereoPanner) { end = ctx.createStereoPanner(); end.pan.value = pan; g.connect(end); } end.connect(bus); if (who !== 'bass' && who !== 'big') end.connect(wet);
            s.start(Math.max(ctx.currentTime, when || 0)); var h = { s: s, g: g }; live.push(h); s.onended = function () { live = live.filter(function (x) { return x !== h; }); }; return h;
        };
        me.stop = function (h, sec) { if (!h || !ctx) return; var t = ctx.currentTime, k = sec || 0.08; try { h.g.gain.cancelScheduledValues(t); h.g.gain.setTargetAtTime(0, t, k / 3); h.s.stop(t + k * 2); } catch (e) { /* it had ended */ } };
        me.hush = function () { live.slice().forEach(function (h) { me.stop(h, 0.06); }); };
        me.sleep = function () { if (ctx && ctx.state === 'running') ctx.suspend(); };
        /** What the device itself says about how late its sound is. */
        me.lag = function () { return ctx ? Math.min(0.3, ctx.outputLatency || ctx.baseLatency || 0) : 0; };
        /** Page clock minus sound clock, steadied: the sound clock moves in steps, so the smallest gap is the true one. */
        me.gap = function () { var g = performance.now() / 1000 - ctx.currentTime; ahead = ahead === null || g < ahead || g > ahead + 0.12 ? g : ahead + 0.00002; return ahead; };
        me.regap = function () { ahead = null; };
    }
    // As a second thread: a request comes in, the finished sound goes back.
    if (typeof document === 'undefined' && typeof postMessage === 'function' && typeof module === 'undefined') root.onmessage = function (e) { var d = make(e.data.who, e.data.seg); root.postMessage({ key: e.data.key, data: d }, [d.buffer]); };
    var api = { RATE: RATE, hz: hz, make: make, WHO: Object.keys(MAKE), Player: Player };
    if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.HallSynth = api;
})(typeof self !== 'undefined' ? self : this);
