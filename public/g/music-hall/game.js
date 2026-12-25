/** Chip Hoà Nhạc · the stage, the clock, the band and the pages (docs/nghiep-vu/107-chip-hoa-nhac.md). Rules are in core.js, sound in synth.js, pictures in art.js. */
// The player's save comes first (G9K.load, docs/nghiep-vu/100-ban-luu-toan-cuc.md): their stars and songs, on any machine.
G9K.load({ old: 'g9k_music_hall_v1', progress: HallCore.reached, show: function (k) { return HallCore.label(k, HallSongs.STAGES.map(function (s) { return s.id; })); } }).then(function (saved) {
    'use strict';
    var C = HallCore, S = HallSongs.STAGES, X = HallText, N = GameNotes, A = HallArt, IDS = S.map(function (s) { return s.id; }), LAG = 'g9k_music_hall_lag', snd = new HallSynth.Player();
    var still = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches), fine = !!(window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches), vi = document.documentElement.lang === 'vi';
    function $(id) { return document.getElementById(id); }
    function tx(p, o) { return T(p[0], p[1]).replace(/\{(\w)\}/g, function (_, k) { return o[k]; }); }
    function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; if (tag === 'button') e.type = 'button'; return e; }
    function put(p) { for (var i = 1; i < arguments.length; i++) if (arguments[i]) p.appendChild(arguments[i]); return p; }
    function button(cls, text, go, label) { var b = el('button', cls, text); b.onclick = go; if (label) b.setAttribute('aria-label', label); return b; }
    var ICON = { pause: 'M8 5v14M16 5v14', play: 'M7 4l13 8-13 8z', home: 'M4 11l8-7 8 7M6 10v10h12V10', close: 'M6 6l12 12M18 6L6 18' };
    function icon(k) { var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'ico'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', ICON[k]); s.appendChild(p); return s; }
    function picture(src) { var i = new Image(); i.src = src; return i; }
    var CHIP = picture('chip.svg'), FAMILY = [[picture('../river-detective/sister.svg'), '#8b5cf6'], [picture('../river-detective/brother.svg'), '#14b8a6'], [picture('../river-detective/mother.svg'), '#ef4444'], [picture('../river-detective/father.svg'), '#d97706']];

    // ─── What this device remembers: one small object ───
    var kept = C.load(saved, IDS), lagSet = readLag();
    function save() { G9K.save(kept); }
    /** Measured on this device; a delay kept inside an older save of this same device still counts. */
    function readLag() { try { var own = localStorage.getItem(LAG); return own !== null ? C.lagFrom(JSON.parse(own)) : C.lagFrom((JSON.parse(localStorage.getItem('g9k_music_hall_v1')) || {}).lag); } catch (e) { return null; } }
    function keepLag(x) { lagSet = x; try { localStorage.setItem(LAG, JSON.stringify(x)); } catch (e) { /* private mode: until the page closes */ } }
    function learn(id) { if (kept.met.indexOf(id) < 0) { kept.met.push(id); save(); } if (window.G9K && G9K.learn) G9K.learn(id); }
    // Pages opened before Game9K had a shared notebook go there too; it keeps each one once.
    if (window.G9K && G9K.learn) kept.met.forEach(function (id) { if (N.tips[id] || N.found[id]) G9K.learn(id); });
    var perch = { game: 'music-hall', notes: N.tips, slot: null, onBook: function (id) { book(2, id); } }, coach = window.ChipCoach ? ChipCoach(perch) : null;
    /** Seconds the sound comes late. Without sound there is nothing to make up for. */
    function lag() { return FX.soundOn() && snd.on() ? lagSet === null ? snd.lag() : lagSet : 0; }

    // ─── Where things are ───
    var field = $('field'), back = $('back'), deck = $('stage'), view = $('view'), c = view.getContext('2d'), G = null, backKey = '', discs = {}, g = null, raf = 0, last = 0, bits = [], scene = -1, pick = 'play', sharp = 1, slow = 0, count = 0, turn = 0;
    function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
    function measure() {
        var W = field.clientWidth || 1, H = field.clientHeight || 1, tall = W / H < 1.02, low = H < 470, m = { W: W, H: H, tall: tall, x: W / 2, dpr: Math.min(2, window.devicePixelRatio || 1) };
        if (tall) { m.w = Math.min(W - 26, 600); m.hy = H * 0.295; m.top = H * 0.335; m.hit = H - clamp(H * 0.15, 78, 150); m.k = 0.4; m.chip = [W / 2, m.hy + 22, clamp((m.hy + 14 - 66) / 212, 0.34, 1.35)]; m.pals = [[W * 0.15, m.hy + 12, m.chip[2] * 0.74], [W * 0.85, m.hy + 12, m.chip[2] * 0.74]]; }
        else { m.w = low ? Math.min(W * 0.48, 460) : clamp(W * 0.42, 420, 660); m.hy = H * 0.52; m.top = low ? 74 : H * 0.19; m.hit = H - clamp(H * 0.17, 60, 156); m.k = 0.42; var side = (W - m.w) / 2 - 14; m.chip = [side / 2 + 4, H * (low ? 0.95 : 0.88), Math.min(side / 214, H * 0.62 / 206)]; m.pals = [[W - side * 0.7, H * 0.8, Math.min(side / 260, 1.3)], [W - side * 0.27, H * 0.92, Math.min(side / 260, 1.3)]]; if (low) m.pals = [[W - side * 0.5, H * 0.93, side / 190]]; }
        m.far = (m.top - m.hit * m.k) / (1 - m.k); return m;
    }
    function resize() {
        G = measure(); var key = [G.W, G.H, G.dpr, sharp, g ? g.stage.id + g.ch.lanes : 'home' + (scene < 0 ? next() : scene)].join(); if (key === backKey) return; backKey = key; discs = {}; A.fresh(G.dpr * sharp);
        // The moving layers are only as tall as what moves on them: fewer pixels to put together in every frame.
        G.cut = Math.max(0, Math.round(G.top - 44)); G.low = G.tall ? Math.round(G.top + 30) : G.H;
        [[back, 0, G.H, 1], [view, G.cut, G.H - G.cut, sharp], [deck, 0, G.low, sharp]].forEach(function (q) { var k = q[0], d = G.dpr * q[3]; k.style.top = q[1] + 'px'; k.style.height = q[2] + 'px'; k.width = Math.round(G.W * d); k.height = Math.round(q[2] * d); }); var b = back.getContext('2d'); b.setTransform(G.dpr, 0, 0, G.dpr, 0, 0);
        if (g) { A.backdrop(b, G.W, G.H, G.hy, g.stage.place); A.board(b, { x: G.x, w: G.w, top: G.top, hit: G.hit, bottom: G.H, k: G.k }, g.stage, g.ch.lanes, g.stage.place); for (var i = 0; i < g.ch.lanes; i++) { A.seat(b, laneX(i), G.hit, radius(), i, g.stage.inst); if (g.stage.inst === 'drum') label(tx(X.HEADS[i]), laneX(i), G.hit + 1, Math.min(22, radius() * 0.4), 'rgba(92,32,14,.85)', false, b); } } else A.backdrop(b, G.W, G.H, G.H * (G.tall ? 0.3 : 0.44), S[scene < 0 ? next() : scene].place);
        if (!$('cue').hidden) placeCue();
    }
    addEventListener('resize', resize);
    function laneX(i, s) { return G.x + G.w * ((i + 0.5) / g.ch.lanes - 0.5) * (s === undefined ? 1 : s); }
    function radius() { return Math.min(G.w / g.ch.lanes * 0.41, G.H * 0.085, 62); }
    function depth(u) { return 1 / (1 + Math.max(-0.3, u) * (1 / G.k - 1)); }
    function disc(lane, who, midi) { var kind = who === 'drum' || who === 'trung' || who === 'flute' ? who : 'string', word = who === 'drum' ? '' : (vi ? X.SOLFA : X.SOLFA_EN)[midi % 12], k = lane + kind + word; return discs[k] || (discs[k] = A.disc(radius(), lane, kind, G.dpr * sharp, word)); }

    // ─── A song ───
    var GAIN = { flute: 0.36, gourd: 0.42, zither: 0.8, moon: 0.85, trung: 0.8, drum: 0.95, bass: 0.55, big: 0.62, rim: 0.34, coins: 0.26 };
    /** mode: 'play' for points, 'duo' for two players, 'demo' when the band shows how. */
    function begin(i, mode) {
        leave(); close(); snd.wake(); var level = mode === 'duo' ? Math.max(1, kept.level) : kept.level, ch = C.chart(S[i], level, mode === 'duo' ? 4 : 0);
        g = { i: i, stage: S[i], level: level, mode: mode, ch: ch, r: C.create(ch, level), hit: [0, 0, 0, 0], lamp: [0, 0, 0, 0, 0, 0, 0, 0], phase: 'tune', since: now(), fresh: true, next: 0, finger: {}, key: {}, sound: {}, glad: 0, list: null, open: mode !== 'demo' };
        if (g.open) { kept.plays++; save(); G9K.together(mode === 'duo'); G9K.roundStart(); } $('top').hidden = false; backKey = ''; resize(); hud(); cue(); view.focus({ preventScroll: true }); wind();
    }
    function now() { return performance.now() / 1000; }
    /** Seconds since the first beat, as the band plays, and as it is heard. */
    function played() { return g.phase === 'run' ? now() - g.t0 : g.stop; }
    function heard() { return played() - g.lag; }
    function score() { var list = [], ch = g.ch, spb = ch.spb, st = g.stage, me = st.inst, i, soft = me === 'flute' || me === 'gourd';
        function add(t, who, seg, gain, pan) { list.push({ t: t, who: who, seg: seg, gain: gain * GAIN[who], pan: pan || 0 }); }
        // Tune notes nobody is asked to play; and all of them when the band plays by itself, or the sound comes too late for a tap to sound right.
        ch.band.forEach(function (n) { add(n.t, n.who, n.seg, me === 'drum' ? 0.95 : 0.72, me === 'drum' ? 0 : 0.15); });
        g.auto = g.mode === 'demo' || g.lag > 0.12; ch.notes.forEach(function (n) { if (g.auto) add(n.t, n.who, n.who === 'drum' ? [[n.midi, 0.4]] : n.seg, 1); else if (g.r.L.any && n.who !== 'drum') add(n.t, n.who, n.seg, 0.26); });
        for (i = -2; i < 2; i++) add(i * spb * 1 - 2 * spb, 'rim', [[0, 0.1]], i % 2 ? 1 : 1.5);
        ch.roots.forEach(function (root, b) {
            var t = b * 2 * spb, low = 36 + root, mid = 48 + root, arp = me === 'zither' ? 'moon' : 'zither', k; if (low > 43) low -= 12; if (mid > 55) mid -= 12; if (b >= ch.beats / 2) return;
            add(t, 'bass', [[low + 12, 0.4]], 1); add(t + spb, 'bass', [[low + 19, 0.4]], 0.6);
            if (me !== 'drum') { add(t, 'big', [[0, 0.4]], soft ? 0.4 : 0.8); if (!soft) add(t + spb * 1.5, 'big', [[0, 0.4]], 0.3); }
            add(t + spb, 'rim', [[0, 0.1]], soft ? 0.4 : 0.75, -0.3); if (!soft) for (k = 1; k < 4; k += 2) add(t + spb * k / 2, 'coins', [[0, 0.1]], 0.6, 0.35);
            var fig = b % 2 ? [12, 7, 12, 19] : [0, 7, 12, 7]; for (k = me === 'moon' || arp === 'moon' ? 1 : 0; k < 4; k += arp === 'moon' ? 2 : 1) add(t + spb * k / 2, arp, [[mid + fig[k], 0.4]], soft ? 0.24 : 0.17, -0.25);
        });
        var home = 48 + ch.roots[ch.roots.length - 1]; [0, 7, 12, 19, 24].forEach(function (k, j) { add(ch.beats * spb + 0.05 + j * 0.06, 'zither', [[home + k, 0.4]], 0.4); }); add(ch.beats * spb, 'big', [[0, 0.4]], 1);
        return list.sort(function (a, b) { return a.t - b.t; });
    }
    /** Works the sounds out a few at a time, so nothing stops while playing. */
    function tune() {
        if (!g.list) { g.lag = lag(); g.list = score(); var seen = {}; g.todo = []; g.list.concat(g.auto ? [] : g.ch.notes.map(function (n) { return { who: n.who, seg: tapSeg(n) }; })).forEach(function (e) { var k = e.who + JSON.stringify(e.seg); if (!seen[k]) { seen[k] = 1; g.todo.push(e); } }); if (!FX.soundOn()) g.todo = []; }
        var until = performance.now() + 11; while (g.todo.length && performance.now() < until) { var e = g.todo.pop(); snd.prepare(e.who, e.seg); }
        if (g.todo.length || snd.waiting() && now() - g.since < 8 || now() - g.since < 0.5 || document.hidden) return; g.lag = lag(); g.phase = 'run'; g.t0 = now() + g.ch.spb * 4 + 0.3; snd.regap();
    }
    function tapSeg(n) { return n.who === 'drum' ? [[n.midi, 0.4]] : n.seg; }
    function band(t) {
        if (!snd.on() || !FX.soundOn()) { while (g.next < g.list.length && g.list[g.next].t < t) g.next++; return; }
        var gap = snd.gap(); while (g.next < g.list.length && g.list[g.next].t < t + 0.22) { var e = g.list[g.next++]; if (e.t > t - 0.06) snd.play(e.who, e.seg, e.gain, g.t0 + e.t - gap, e.pan); }
    }

    // ─── Tapping ───
    function press(lane, at, id) {
        if (!g || g.phase !== 'run' || g.mode === 'demo') return; var t = at - g.t0 - g.lag, r = C.press(g.r, lane, t, id); if (g.r.L.any && r && r.note) lane = r.note.lane; g.hit[lane] = 1; if (typeof id === 'number') g.finger[id] = lane;
        if (!r) return; var x = laneX(lane), y = G.hit; if (r.wrong) { say(x, y - 54, tx(g.stage.inst === 'drum' ? X.HEAD : X.WRONG), '#ffd9c9', 15); return; }
        strike(r, lane);
    }
    function strike(r, lane) {
        var n = r.note, x = laneX(lane), y = G.hit, full = r.grade === 'full'; g.hit[lane] = 1; g.glad = 1;
        if (!g.auto && FX.soundOn()) { var h = snd.play(n.who, tapSeg(n), GAIN[n.who] * (full ? 1 : 0.8), 0); if (n.hold) g.sound[lane] = h; }
        spark(x, y, A.LANE[lane][0], full ? 13 : 6, full); if (g.mode !== 'demo') { say(x, y - 58, tx(full ? X.FULL : g.level && Math.abs(r.off) > 0.02 ? r.off < 0 ? X.EARLY : X.LATE : X.NEAR), full ? '#ffe58a' : '#fff6e3', full ? 19 : 16); if (navigator.vibrate && !FX.soundOn()) try { navigator.vibrate(12); } catch (e) { /* not allowed */ } }
        hud();
    }
    function lift(lane, at, id) { if (!g || !g.r.held[lane] || g.phase !== 'run') return; var r = C.release(g.r, lane, at - g.t0 - g.lag, id); if (r && r.early) { snd.stop(g.sound[lane], 0.12); say(laneX(lane), G.hit - 58, tx(['Giữ lâu hơn nhé', 'Hold a bit longer']), '#ffd9c9', 15); } hud(); }
    function laneAt(x, y) { var half = G.w / 2; if (y > G.top && y < G.hit) half *= (y - G.far) / (G.hit - G.far); return clamp(Math.floor((x - G.x + half) / (half * 2) * g.ch.lanes), 0, g.ch.lanes - 1); }
    function when(e) { var t = e.timeStamp / 1000, n = now(); return t > n - 0.25 && t <= n ? t : n; }
    field.addEventListener('pointerdown', function (e) { snd.wake(); if (!g || e.button > 0 || e.target.closest('button')) return; e.preventDefault(); var b = field.getBoundingClientRect(); try { field.setPointerCapture(e.pointerId); } catch (x) { /* gone already */ } press(laneAt(e.clientX - b.left, e.clientY - b.top), when(e), e.pointerId); });
    function up(e) { if (!g || g.finger[e.pointerId] === undefined) return; var l = g.finger[e.pointerId]; delete g.finger[e.pointerId]; lift(l, when(e), e.pointerId); }
    field.addEventListener('pointerup', up); field.addEventListener('pointercancel', up); field.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    var KEYS = { 2: [['KeyF', 'KeyD', 'Digit1', 'ArrowLeft'], ['KeyJ', 'KeyK', 'Digit2', 'ArrowRight']], 3: [['KeyF', 'KeyD', 'Digit1', 'ArrowLeft'], ['KeyJ', 'Space', 'Digit2', 'ArrowDown'], ['KeyK', 'Digit3', 'ArrowRight']], 4: [['KeyD', 'Digit1', 'ArrowLeft'], ['KeyF', 'Digit2', 'ArrowDown'], ['KeyJ', 'Digit3', 'ArrowUp'], ['KeyK', 'Digit4', 'ArrowRight']] }, CAP = { 2: 'FJ', 3: 'FJK', 4: 'DFJK' };
    function laneOf(code) { var list = KEYS[g.ch.lanes]; for (var i = 0; i < list.length; i++) if (list[i].indexOf(code) >= 0) return i; return g.r.L.any && (code === 'Space' || code === 'Enter') ? 0 : -1; }
    addEventListener('keydown', function (e) {
        if (e.code === 'Escape' || e.code === 'KeyP') { if (g && $('veil').hidden) pause(); else if (g && g.phase === 'wait') carryOn(); else if (!g && !$('veil').classList.contains('home')) home(); return; }
        if (!g || !$('veil').hidden || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return; if (e.target && e.target.tagName === 'BUTTON' && (e.code === 'Space' || e.code === 'Enter')) return; var l = laneOf(e.code); if (l < 0) return; e.preventDefault(); snd.wake(); g.key[e.code] = l; press(l, when(e), e.code);
    });
    addEventListener('keyup', function (e) { if (g && g.key[e.code] !== undefined) { var l = g.key[e.code]; delete g.key[e.code]; lift(l, when(e), e.code); } });

    // ─── Sparks and small words ───
    function spark(x, y, col, n, big) { if (still) return; for (var i = 0; i < n; i++) { var a = -Math.PI * Math.random(), v = 90 + Math.random() * (big ? 260 : 130); bits.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 1.1, life: 0.4 + Math.random() * 0.35, max: 0.75, col: i % 3 ? col : '#fff0b8', r: 2 + Math.random() * 3.4, star: i % 4 === 0 }); } if (bits.length > 160) bits.splice(0, bits.length - 160); }
    function say(x, y, text, col, size) { bits = bits.filter(function (b) { return !(b.text && Math.abs(b.x - x) < 8); }); bits.push({ x: x, y: y, vx: 0, vy: still ? 0 : -46, life: 0.62, max: 0.62, col: col, text: text, size: size }); }

    // ─── One picture ───
    function wind() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }
    function frame(ts) {
        raf = 0; var dt = clamp((ts - last) / 1000, 0, 0.05); last = ts; if (document.hidden) return; if (!g) { hello(ts / 1000); wind(); return; }
        pace(ts); if (g.phase === 'tune') tune(); var t = g.phase === 'run' ? played() : g.stop === undefined ? -9 : g.stop, h = t - (g.lag || 0);
        if (g.phase === 'run') {
            band(t); if (g.mode === 'demo') g.ch.notes.forEach(function (n) { if (!g.r.st[n.i] && n.t <= h) strike(C.press(g.r, n.lane, n.t), n.lane); });
            var o = C.tick(g.r, h); if (o.missed.length || o.done.length) { o.done.forEach(function (n) { spark(laneX(n.lane), G.hit, '#ffe58a', 9, true); delete g.sound[n.lane]; }); hud(); }
            if (g.fresh && h > -g.ch.spb * 1.1) { g.fresh = false; $('cue').classList.add('out'); setTimeout(function () { $('cue').hidden = true; }, 360); }
            $('way').style.transform = 'scaleX(' + clamp(h / g.ch.end, 0, 1) + ')'; if (h > g.ch.end + 0.9) { finish(); return; }
        }
        for (var i = 0; i < 4; i++) g.hit[i] = g.r.held[i] ? Math.max(0.55, g.hit[i] - dt * 4) : Math.max(0, g.hit[i] - dt * 5.5); g.glad = Math.max(0, g.glad - dt); draw(h, dt, ts / 1000); wind();
    }
    /** A phone that cannot keep up gets a slightly softer moving layer; the picture behind stays sharp. */
    function pace(ts) { if (g.phase !== 'run' || sharp <= 0.5) { count = slow = 0; pace.at = ts; return; } var d = ts - pace.at; pace.at = ts; count++; if (d > 22) slow++; if (count < 24) return; if (slow > 12) { sharp = sharp > 0.8 ? 0.72 : 0.5; resize(); } count = slow = 0; }
    /** Clears a layer and sets it so that everything is placed from the top left of the game. */
    function wipe(k, top) { var x = k.getContext('2d'), d = G.dpr * sharp; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, k.width, k.height); x.setTransform(d, 0, 0, d, 0, -top * d); return x; }
    function draw(h, dt, clock) {
        var ch = g.ch, spb = ch.spb, beat = ((h / spb) % 1 + 1) % 1, strong = Math.floor(h / spb) % 2 === 0, idle = g.phase !== 'run'; if (idle) beat = clock % 1; wipe(view, G.cut);
        var lead = 'trung'; if (g.stage.id === 'band') ch.breaks.forEach(function (b) { if (h >= b.t - spb) lead = b.who; }); else lead = g.stage.inst;
        // Chip, the family and the lanterns are on their own layer, drawn every other frame: only the notes need every one.
        if ((turn = (turn + 1) % (sharp < 0.8 ? 3 : 2)) === 0) { var notesLayer = c; c = wipe(deck, 0);
        lamps(dt * (sharp < 0.8 ? 3 : 2), clock); if (sharp > 0.6) { c.globalAlpha = 0.3 + (1 - beat) * (strong ? 0.4 : 0.18) + g.glad * 0.2; c.save(); c.translate(G.chip[0], G.chip[1] - 90 * G.chip[2]); var gr = 150 * G.chip[2]; A.copy(c, 'shine', [-gr, -gr, gr * 2, gr * 2], 0.5, function (k) { A.glow(k, 0, 0, gr, '#ffb347', 0.5); }); c.restore(); c.globalAlpha = 1; }
        var pals = g.stage.id === 'drum' ? ['flute', 'zither'] : g.stage.inst === 'zither' ? ['drum', 'moon'] : ['drum', 'zither']; G.pals.forEach(function (p, k) { var q = (h / spb * 2 + k) % 2; A.friend(c, FAMILY[(g.i + k) % 4][0], pals[k], p[0], p[1], p[2], { beat: beat, hit: idle ? [] : [q < 0.4 ? 1 - q * 2 : 0, q > 1 && q < 1.4 ? 0.8 : 0], coat: FAMILY[(g.i + k) % 4][1] }); });
        A.player(c, CHIP, lead, G.chip[0], G.chip[1], G.chip[2], { t: clock, beat: beat, hit: spread(g.hit, ch.lanes), calm: idle || still }); c = notesLayer; }
        var r = radius();
        for (var i = 0; i < ch.lanes; i++) {
            var x = laneX(i); A.pad(c, x, G.hit, r, i, g.hit[i], beat, !!g.r.held[i], strong); if (fine && g.mode !== 'demo') { var ky = Math.min(G.H - 15, G.hit + r * 0.6 + (G.H - G.hit - r * 0.6) * 0.58); c.fillStyle = 'rgba(20,4,12,.78)'; c.beginPath(); if (c.roundRect) c.roundRect(x - 14, ky - 13, 28, 26, 7); else c.rect(x - 14, ky - 13, 28, 26); c.fill(); label(CAP[ch.lanes][i], x, ky + 1, 15, '#ffe6ad'); }
        }
        if (g.phase !== 'tune') notes(h, spb); if (g.mode === 'duo') { c.fillStyle = 'rgba(255,240,200,.75)'; c.fillRect(G.x - 1.5, G.top, 3, G.hit - G.top); }
        // the next note on each string, closing in on its ring: enough to play by eye alone
        if (g.phase === 'run') { var done = 0; for (i = g.r.at; i < ch.notes.length && done < 3; i++) { var n = ch.notes[i], left = n.t - h; if (left > 0.55) break; if (g.r.st[i] || left < 0) continue; done++; c.globalAlpha = 0.85 * (1 - left / 0.55); A.ring(c, laneX(n.lane), G.hit, r * (1 + left * 1.7), r * 0.6 * (1 + left * 1.7)); c.lineWidth = 3; c.strokeStyle = '#fff0b8'; c.stroke(); c.globalAlpha = 1; }
            if (h < 0 && h > -4 * spb) { var k = Math.floor(h / spb) + 4, y = G.hit - (G.hit - G.top) * 0.24, s = 1 + (1 - beat) * 0.3; label(String(k % 2 + 1), G.x, y, 58 * s, '#ffe58a', true); } }
        if (g.phase === 'tune') label(tx(X.TUNING), G.x, G.hit - r - 34, 18, '#ffe6ad', true);
        for (i = 0; i < bits.length; i++) { var b = bits[i]; b.life -= dt; b.x += b.vx * dt; b.y += b.vy * dt; if (!b.text) b.vy += 620 * dt; if (b.life <= 0) continue; c.globalAlpha = Math.min(1, b.life / b.max * 1.7); if (b.text) label(b.text, clamp(b.x, 56, G.W - 56), b.y, b.size, b.col, true); else if (b.star) A.star(c, b.x, b.y, b.r * 1.9, b.col); else { c.fillStyle = b.col; c.beginPath(); c.arc(b.x, b.y, b.r * b.life / b.max, 0, 7); c.fill(); } } c.globalAlpha = 1; bits = bits.filter(function (q) { return q.life > 0; });
    }
    function spread(hit, n) { return n === 3 ? [hit[0], hit[1] * 0.6, hit[1] * 0.6, hit[2]] : hit; }
    function label(text, x, y, size, col, edge, on) { var c = on || view.getContext('2d'); c.font = '800 ' + size + "px 'Baloo 2', Jakarta, sans-serif"; c.textAlign = 'center'; c.textBaseline = 'middle'; if (edge) { c.lineJoin = 'round'; c.lineWidth = Math.max(4, size * 0.2); c.strokeStyle = 'rgba(36,4,14,.88)'; c.strokeText(text, x, y); } c.fillStyle = col; c.fillText(text, x, y); }
    /** Eight lanterns over the stage, one for each part of the song, as bright as that part was well played. */
    function lamps(dt, clock) {
        var n = g.ch.notes.length, all = [0, 0, 0, 0, 0, 0, 0, 0], got = [0, 0, 0, 0, 0, 0, 0, 0], i, y0 = G.tall ? 66 : 52, x0 = G.tall ? 4 : G.W * 0.02, x1 = G.W - x0, r = clamp(G.W * 0.022, 8, 17); for (i = 0; i < n; i++) { var k = Math.min(7, i * 8 / n | 0); all[k]++; if (g.r.st[i] === 1 || g.r.st[i] === 2) got[k]++; }
        c.beginPath(); c.moveTo(x0, y0 - 8); c.quadraticCurveTo(G.W / 2, y0 + 26, x1, y0 - 8); c.lineWidth = 1.6; c.strokeStyle = 'rgba(246,196,83,.7)'; c.stroke();
        for (i = 0; i < 8; i++) { var want = all[i] ? got[i] / all[i] : 0; g.lamp[i] += (want - g.lamp[i]) * Math.min(1, dt * 4); var u = (i + 0.5) / 8, x = x0 + (x1 - x0) * u, y = y0 - 8 + 4 * u * (1 - u) * 17; A.lantern(c, x, y, r, g.lamp[i], still ? 0 : Math.sin(clock * 1.3 + i) * 0.07); }
    }
    function notes(h, spb) {
        var ch = g.ch, r = radius(), ahead = ch.ahead, first = Math.ceil(h / spb), i;
        for (i = Math.max(-4, first); i * spb < h + ahead; i++) { var s0 = depth((i * spb - h) / ahead), y0 = G.far + (G.hit - G.far) * s0; c.globalAlpha = i % 2 ? 0.16 : 0.4; c.fillStyle = '#f6c453'; c.fillRect(G.x - G.w * s0 / 2, y0, G.w * s0, i % 2 ? 1.2 : 2.2 * s0 + 0.6); } c.globalAlpha = 1;
        for (i = ch.notes.length - 1; i >= g.r.at; i--) {
            var n = ch.notes[i], st = g.r.st[i], u = (n.t - h) / ahead; if (u > 1.02 || st === 1) continue; if (st !== 2 && u < -0.13) continue; var held = st === 2, s = depth(held ? 0 : Math.max(u, -0.09)), x = laneX(n.lane, s), y = G.far + (G.hit - G.far) * s, col = A.LANE[n.lane], fade = u > 0.86 ? (1.02 - u) / 0.16 : u < -0.02 ? 1 + (u + 0.02) / 0.11 : 1;
            c.globalAlpha = clamp(fade, 0, 1);
            if (n.hold) { var e = depth(Math.min(1, Math.max(0, (n.t + n.d - h) / ahead))), xe = laneX(n.lane, e), ye = G.far + (G.hit - G.far) * e, w = r * 0.36; c.beginPath(); c.moveTo(x - w * s, y); c.lineTo(xe - w * e, ye); c.quadraticCurveTo(xe, ye - w * e * 1.3, xe + w * e, ye); c.lineTo(x + w * s, y); c.closePath(); c.fillStyle = held ? '#fff0b8' : col[1]; c.fill(); c.lineWidth = 2.4 * s; c.strokeStyle = held ? col[0] : '#f6c453'; c.stroke(); }
            if (held) continue; var d = disc(n.lane, n.who, n.midi); c.drawImage(d.k, x - d.x * s, y - d.y * s, d.w * s, d.h * s);
        }
        c.globalAlpha = 1;
    }
    function hud() { if (g.mode === 'play') $('score').textContent = num(C.score(g.r)); else $('score').textContent = tx(g.mode === 'duo' ? X.DUO : g.stage.song); $('run').textContent = g.mode === 'demo' ? tx(X.DEMO) : g.r.run >= 5 ? tx(X.RUN, { n: g.r.run }) : g.mode === 'play' ? tx(X.LEVEL[g.level]) : ''; }
    function cue() { var q = $('cue'); q.textContent = ''; q.className = 'cue'; put(q, el('small', '', tx(X.NAME[g.stage.id]) + ' · ' + tx(g.stage.from)), el('b', '', tx(g.stage.song)), g.mode === 'demo' ? null : el('p', '', tx(g.mode === 'duo' ? X.DUO_HOW : g.level ? X.HOW[g.stage.id] : X.LEVELS[0]))); q.hidden = false; placeCue(); }
    function placeCue() { $('cue').style.top = Math.round(G.tall ? G.top + (G.hit - G.top) * 0.2 : G.top + (G.hit - G.top) * 0.12) + 'px'; }

    // ─── Stopping, going on, ending ───
    /** Closes a round that was not played to its end: no points are sent. */
    function leave() { if (!g) return; snd.hush(); if (g.open) { g.open = false; G9K.roundEnd(); } g = null; bits = []; $('cue').hidden = true; $('top').hidden = true; }
    function pause() { if (!g || g.phase === 'end' || g.phase === 'wait') return; if (g.phase === 'tune') { home(); return; } g.stop = played(); g.phase = 'wait'; snd.hush(); Object.keys(g.r.held).forEach(function (l) { C.tick(g.r, g.r.held[l].n.t + g.r.held[l].n.d); }); g.finger = {}; paused(); }
    function carryOn() { if (!g || g.phase !== 'wait') return; close(); snd.wake(); g.lag = g.auto ? g.lag : Math.min(0.12, lag()); g.phase = 'run'; g.t0 = now() - g.stop + 1.3; snd.regap(); var from = g.stop; g.next = 0; while (g.next < g.list.length && g.list[g.next].t < from + 0.2) g.next++; view.focus({ preventScroll: true }); wind(); }
    function finish() {
        var r = g.r, mode = g.mode, i = g.i, id = IDS[i]; g.phase = 'end'; snd.hush(); if (mode === 'demo') { g.open = false; leave(); scene = i; demoDone(i); return; }
        var pts = C.score(r), st = C.stars(r), key = id + g.level, before = kept.best[key] || 0, record = mode === 'play' && pts > before, res = { i: i, level: g.level, mode: mode, pts: pts, stars: st, before: before, record: record && before > 0, r: r };
        g.open = false; if (mode === 'play') { if (record) kept.best[key] = pts; kept.stars[key] = Math.max(st, kept.stars[key] || 0); } else if (kept.stars[key] === undefined) kept.stars[key] = 0;
        N.OF[id].forEach(learn); save(); G9K.roundEnd(mode === 'play' ? pts : undefined); g = null; bits = []; $('top').hidden = true; backKey = ''; scene = i; result(res);
    }
    document.addEventListener('visibilitychange', function () { if (document.hidden) { if (g && g.phase === 'run') pause(); snd.sleep(); } else wind(); });

    // ─── Pages ───
    function close() { if (coach) coach.hide(); var v = $('veil'); v.hidden = true; v.textContent = ''; v.className = 'veil'; v.removeAttribute('role'); if (lagTimer) { clearInterval(lagTimer); lagTimer = 0; } }
    function sheet(title, cls) { close(); var v = $('veil'), s = el('div', 'sheet' + (cls ? ' ' + cls : '')); s.tabIndex = -1; v.setAttribute('role', 'dialog'); v.setAttribute('aria-modal', 'true'); if (title) { v.setAttribute('aria-label', title); } put(v, s); v.hidden = false; setTimeout(function () { if (s.isConnected) s.focus({ preventScroll: true }); }, 30); return s; }
    function head(s, title, back) { var b = button('round', undefined, back, tx(X.CLOSE)); b.appendChild(icon('close')); put(s, put(el('div', 'head'), el('h1', '', title), b)); }
    function canvas(w, h, paint, cls) { var k = el('canvas', cls), d = Math.min(2, window.devicePixelRatio || 1); k.width = w * d; k.height = h * d; k.setAttribute('aria-hidden', 'true'); var x = k.getContext('2d'); x.scale(d, d); paint(x, w, h); return k; }
    /** The first stage not played yet that is open, or the one with the fewest stars. */
    function next() { for (var i = 0; i < S.length; i++) if (!C.played(kept, IDS[i])) return i; var low = 0; IDS.forEach(function (id, k) { if (C.starsOf(kept, id) < C.starsOf(kept, IDS[low])) low = k; }); return low; }
    /** "Đàn bầu · Cò lả"; the drum and its song share one name. */
    function name(i) { var a = tx(X.NAME[IDS[i]]), b = tx(S[i].song); return a === b ? a : a + ' · ' + b; }
    var SHAPE = 'M12 2.4l2.9 6.1 6.7.8-5 4.6 1.4 6.6-6-3.4-6 3.4 1.4-6.6-5-4.6 6.7-.8z', sign = null;
    function home() {
        leave(); close(); scene = -1; backKey = ''; resize(); var v = $('veil'), hall = el('div', 'hall'), top = el('div', 'sign'), n = next(); hall.tabIndex = -1; v.className = 'veil home';
        sign = canvas(200, 212, function () {}, ''); put(hall, put(top, put(el('div'), el('h1', '', tx(X.TITLE)), el('p', '', tx(X.LINE))), sign));
        var go = button('cta', undefined, function () { begin(n, pick); }), what = el('span', '', ''), word = document.createTextNode(''); put(go, icon('play'), put(what, word, el('small', '', name(n))));
        var seg = el('div', 'seg'), note = el('p', 'say'); seg.setAttribute('role', 'group'); seg.setAttribute('aria-label', T('Độ khó', 'Level')); X.LEVEL.forEach(function (w, l) { var b = button('', tx(w), function () { kept.level = l; save(); [].forEach.call(seg.children, function (q, k) { q.setAttribute('aria-pressed', String(k === l)); }); choose(pick); }); b.setAttribute('aria-pressed', String(kept.level === l)); put(seg, b); });
        put(hall, put(el('div', 'bar'), go, put(el('div'), seg, note))); var list = el('div', 'songs');
        S.forEach(function (st, i) {
            var b = button('song' + (i === S.length - 1 ? ' last' : ''), undefined, function () { begin(i, pick); }), wide = G.tall ? i === S.length - 1 ? 366 : 180 : i === S.length - 1 ? 540 : 264;
            var tag = el('i'), got = C.starsOf(kept, st.id); [0, 1, 2].forEach(function (k) { put(tag, k < got ? el('em', '', '★') : document.createTextNode('★')); }); tag.setAttribute('role', 'img'); tag.setAttribute('aria-label', got + T(' trên 3 sao', ' of 3 stars'));
            put(b, canvas(wide, G.tall ? 110 : 186, function (x, w, h) { A.backdrop(x, w, h, h * 0.6, st.place); if (st.id === 'band') ['moon', 'trung', 'drum', 'zither', 'gourd'].forEach(function (k, j) { A.instrument(x, k, w * (0.13 + j * 0.185), h * 0.4 + (k === 'moon' ? 4 : 0), Math.min(0.42, h * 0.0026) * (G.tall ? 1.35 : 1), []); }); else A.instrument(x, st.inst, w / 2 + (st.inst === 'moon' ? 14 : 0), h * (st.inst === 'moon' ? 0.42 : 0.38), h * (st.inst === 'moon' ? 0.0052 : 0.0061), []); }), put(el('span'), el('b', '', tx(X.NAME[st.id])), el('small', '', tx(st.song) === tx(X.NAME[st.id]) ? tx(X.SAME) : tx(st.song))), tag); put(list, b);
        });
        // Two players and "listen first" change what every card and the big button do; a second tap goes back.
        var duo = button('plain', tx(X.DUO), function () { choose(pick === 'duo' ? 'play' : 'duo'); }), ear = button('plain', tx(X.LISTEN), function () { choose(pick === 'demo' ? 'play' : 'demo'); });
        function choose(m) { pick = m; duo.setAttribute('aria-pressed', String(m === 'duo')); ear.setAttribute('aria-pressed', String(m === 'demo')); word.nodeValue = tx(m === 'duo' ? X.DUO : m === 'demo' ? X.LISTEN : X.PLAY); note.textContent = tx(m === 'duo' ? X.DUO_HOW : m === 'demo' ? X.EAR_HOW : X.LEVELS[kept.level]); }
        put(hall, list, put(el('div', 'foot'), button('plain', tx(X.BOOK), function () { book(0); }), ear, duo, button('plain', tx(X.SET), sound))); choose(pick); put(v, hall); v.hidden = false; wind();
    }
    function hello(t) { if (turn !== -1) { turn = -1; wipe(deck, 0); wipe(view, 0); } if (!sign || !sign.isConnected) return; var x = sign.getContext('2d'), b = t * 1.5 % 1, st = S[next()], k = Math.floor(t * 1.5) % 2; x.clearRect(0, 0, 200, 212); A.player(x, CHIP, st.id === 'band' ? 'zither' : st.inst, 98, 204, 0.94, { t: t, beat: still ? 0 : b, hit: still ? [] : k ? [0, Math.max(0, 1 - b * 3), 0, 0] : [Math.max(0, 1 - b * 3), 0, 0, Math.max(0, 1 - b * 4)], calm: still }); }
    function paused() {
        var s = sheet(tx(X.PAUSE)), i = g.i, mode = g.mode; put(s, el('h1', '', tx(X.PAUSE)), el('p', 'sub', name(i)), button('cta', tx(X.ON), carryOn), put(el('div', 'row'), button('plain', tx(X.AGAIN), function () { begin(i, mode); }), button('plain', tx(X.LISTEN), function () { begin(i, 'demo'); })), put(el('div', 'row'), button('plain', tx(X.HOME), home), coach ? coach.toggle('plain') : null));
    }
    function demoDone(i) { var s = sheet(tx(S[i].song)); $('top').hidden = true; put(s, el('h1', '', tx(S[i].song)), el('p', 'sub', tx(S[i].from)), button('cta', tx(X.PLAY), function () { begin(i, 'play'); }), put(el('div', 'row'), button('plain', tx(X.LISTEN), function () { begin(i, 'demo'); }), button('plain', tx(X.HOME), home))); resize(); wind(); }
    function result(q) {
        var s = sheet(tx(X.DONE[q.stars])), r = q.r, st = S[q.i], after = q.i + 1 < S.length ? q.i + 1 : -1; resize(); wind();
        if (q.mode === 'play') {
            var row = el('div', 'stars'); row.setAttribute('role', 'img'); row.setAttribute('aria-label', q.stars + T(' trên 3 sao', ' of 3 stars')); [0, 1, 2].forEach(function (k) { var v = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); v.setAttribute('viewBox', '0 0 24 24'); if (k < q.stars) v.setAttribute('class', 'on'); p.setAttribute('d', SHAPE); v.appendChild(p); row.appendChild(v); });
            put(s, row, el('h1', '', tx(X.DONE[q.stars])), put(el('b', 'big', num(q.pts)), el('small', '', ' ' + tx(X.SCORE))), el('span', 'tag' + (q.record ? '' : ' dim'), q.record ? tx(X.RECORD) : q.before ? tx(X.BEST, { n: num(Math.max(q.before, q.pts)) }) : tx(X.NAME[st.id]) + ' · ' + tx(X.LEVEL[q.level])));
            var nums = el('div', 'nums'); [['full', r.full], ['near', r.near], ['miss', r.miss], ['best', r.best]].forEach(function (p) { put(nums, put(el('div'), el('b', '', String(p[1])), document.createTextNode(tx(X.COUNT[p[0]])))); }); put(s, nums);
        } else { put(s, el('h1', '', tx(X.DUO_DONE, { n: Math.round((r.side[0][0] + r.side[1][0]) / r.ch.notes.length * 100) }))); var two = el('div', 'nums'); two.style.gridTemplateColumns = '1fr 1fr'; [X.DUO1, X.DUO2].forEach(function (w, k) { put(two, put(el('div'), el('b', '', r.side[k][0] + '/' + r.side[k][1]), document.createTextNode(tx(w)))); }); put(s, two); }
        var kind = q.mode === 'play' ? C.advice(r) : '', box = el('div'); put(s, box);
        var spoke = false; if (kind) {
            // Chip speaks once, after the song, never while playing. Closed by hand or switched off, Chip stays quiet about it.
            learn(N.TIP[kind]); if (coach) { perch.slot = box; var hint = { note: N.TIP[kind], say: function () { return tx(X.SAY[kind]); } }; spoke = coach.miss(kind, hint) || coach.miss(kind, hint); }
        } else if (coach) coach.good();
        if (!spoke && q.mode === 'play') Chip(function () { return box.isConnected; }, 'result', { el: box, score: q.pts, best: q.before || null, isRecord: q.record, won: q.stars > 0, say: function () { return tx(X.CHEER[q.stars]); } });
        var go = after >= 0 ? button('cta', undefined, function () { begin(after, q.mode); }) : button('cta', tx(X.AGAIN), function () { begin(q.i, q.mode); }); if (after >= 0) put(go, put(el('span', '', tx(X.NEXT)), el('small', '', name(after))));
        put(s, go, put(el('div', 'row'), after >= 0 ? button('plain', tx(X.AGAIN), function () { begin(q.i, q.mode); }) : null, button('plain', tx(X.BOOK), function () { book(0, N.OF[st.id][0]); }), button('plain', tx(X.HOME), home)));
        if (FX.soundOn()) for (var k = 0; k < 26; k++) snd.play('coins', [[0, 0.1]], 0.05 + Math.random() * 0.08, snd.now() + 0.1 + Math.random() * 1.5 * (0.5 + k / 40), Math.random() * 1.6 - 0.8); if (q.stars === 3 || q.record) FX.confetti();
    }
    // Sound: with or without, and the test for late sound
    var lagTimer = 0;
    function sound() {
        snd.wake(); var s = sheet(tx(X.SET)), row = el('div', 'row'), q = el('div', 'box'), said = el('b'); head(s, tx(X.SET), home);
        [[X.VOICE, true], [X.QUIET, false]].forEach(function (p) { var b = button('plain', tx(p[0]), function () { if (FX.soundOn() !== p[1]) speaker.click(); sound(); }); b.setAttribute('aria-pressed', String(FX.soundOn() === p[1])); put(row, b); });
        said.textContent = lagSet === null ? tx(X.LAG_AUTO, { n: Math.round(snd.lag() * 1000) }) : tx(X.LAG_SET, { n: Math.round(lagSet * 1000) });
        put(q, el('b', '', tx(X.LAG)), el('p', '', tx(X.LAG_HOW)), said, FX.soundOn() ? put(el('div', 'row'), button('plain', tx(X.MEASURE), measureLag), lagSet === null ? null : button('plain', tx(X.AUTO), function () { keepLag(null); sound(); })) : el('p', 'sub', tx(X.NEEDSOUND)));
        put(s, row, FX.soundOn() ? null : el('p', 'sub', tx(X.QUIET_HOW)), q, FX.soundOn() ? el('p', 'sub', tx(X.QUIET_HOW)) : null);
    }
    function measureLag() {
        snd.wake(); var s = sheet(tx(X.MEASURE)), info = el('p', 'sub', tx(X.TAPNOW)), dots = el('div', 'dots'), taps = [], clicks = [], step = 0.6, start = now() + 0.9, sent = 0, q = 0, face = canvas(168, 168, paint), tap = button('tap', undefined, null, T('Trống', 'Drum')), hits = 10, over = false;
        function paint(x) { x.clearRect(0, 0, 168, 168); A.seat(x, 84, 84, 66, 0, 'drum'); A.pad(x, 84, 84, 66, 0, q, 1, false, false); } put(tap, face); head(s, tx(X.MEASURE), sound); put(s, info, tap, dots); for (var i = 0; i < hits; i++) put(dots, el('i'));
        lagTimer = setInterval(function () { if (!snd.on()) { start = now() + 0.4; return; } var gap = snd.gap(); while (start + sent * step < now() + 0.25 && sent < 40) { var t = start + sent * step; snd.play('rim', [[0, 0.1]], 0.6, t - gap); clicks.push(t); sent++; } if (q > 0) { q = Math.max(0, q - 0.2); paint(face.getContext('2d')); } }, 50);
        function hit(e) { e.preventDefault(); if (over || !clicks.length) return; q = 1; paint(face.getContext('2d')); var t = when(e), best = null; clicks.forEach(function (k) { var d = t - k; if (d > -0.15 && d < step - 0.15) best = d; }); if (best === null) return; taps.push(best); if (dots.children[taps.length - 1]) dots.children[taps.length - 1].className = 'on'; if (taps.length < hits) return; over = true; clearInterval(lagTimer); lagTimer = 0; var l = C.lagOf(taps.slice(2)); if (l !== null) { keepLag(l); } info.textContent = l === null ? tx(X.LAG_BAD) : tx(X.LAG_OK, { n: Math.round(l * 1000) }); tap.hidden = true; dots.hidden = true; put(s, button('cta', l === null ? tx(X.MEASURE) : tx(X.CLOSE), l === null ? measureLag : home)); }
        tap.addEventListener('pointerdown', hit); tap.addEventListener('keydown', function (e) { if (e.code === 'Space' || e.code === 'Enter') { if (!e.repeat) hit(e); else e.preventDefault(); } });
    }
    /** tab: 0 instruments, 1 songs, 2 tips. at: the page to show first. */
    function book(tab, at) {
        var s = sheet(tx(X.BOOK), 'wide'), tabs = el('div', 'tabs'), pages = el('div', 'pages'); head(s, tx(X.BOOK), home); tabs.setAttribute('role', 'tablist'); X.TABS.forEach(function (w, k) { var b = button('', tx(w), function () { book(k); }); b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', String(k === tab)); put(tabs, b); }); put(s, tabs, pages);
        if (tab < 2) S.forEach(function (st) {
            var id = N.OF[st.id][tab], n = N.found[id], met = kept.met.indexOf(id) >= 0, e = el('div', 'entry' + (met ? '' : ' shut')), say = el('div'); e.setAttribute('data-note', id);
            put(e, canvas(96, 76, function (x, w, h) { A.backdrop(x, w, h, h * 0.62, st.place); if (tab) A.instrument(x, st.inst, w / 2, h / 2, 0.36, []); else if (st.id === 'band') ['drum', 'zither', 'moon'].forEach(function (k, j) { A.instrument(x, k, w * (0.24 + j * 0.27), h * (0.7 - (j % 2) * 0.36), 0.3, []); }); else A.instrument(x, st.inst, w / 2 + (st.inst === 'moon' ? 8 : 0), h * 0.5, 0.5, []); }), say);
            put(say, tab ? el('small', '', tx(st.from)) : null, el('b', '', tx(n.title)), el('p', '', met ? tx(n.text) : tx(X.LATER))); if (met && FX.soundOn()) put(say, button('plain', tx(X.HEAR), function () { hear(st, tab); })); put(pages, e);
        }); else { var ids = Object.keys(N.tips).filter(function (id) { return kept.met.indexOf(id) >= 0; }); ids.forEach(function (id) { var e = el('div', 'entry text'); e.setAttribute('data-note', id); put(pages, put(e, el('b', '', tx(N.tips[id].title)), el('p', '', tx(N.tips[id].text)))); }); if (!ids.length) put(s, el('p', 'none', tx(X.EMPTY))); }
        if (at) { var to = pages.querySelector('[data-note="' + at + '"]'); if (to) requestAnimationFrame(function () { s.scrollTop = Math.max(0, to.offsetTop - s.offsetTop - 130); }); }
    }
    /** A few notes of an instrument, or the opening of a song. */
    function hear(st, tab) {
        snd.wake(); snd.hush(); setTimeout(function () { var t = snd.now() + 0.06; if (tab) { var p = C.parse(st.parts[0][1]), spb = 60 / st.bpm, who = st.parts[0][0]; p.notes.filter(function (n) { return n.b < 12; }).forEach(function (n) { snd.play(who, n.seg.map(function (q) { return [q[0] + (st.key || 0), q[1] * spb]; }), GAIN[who], t + (n.b - p.notes[0].b) * spb); }); return; }
            if (st.inst === 'drum') { [0, 1, 1, 0, 0, 1].forEach(function (h, i) { snd.play('drum', [[h, 0.4]], 0.95, t + [0, 0.5, 0.75, 1, 1.25, 1.5][i]); }); return; } var list = st.id === 'band' ? ['trung', 'flute', 'zither', 'moon', 'gourd'] : [st.inst, st.inst, st.inst, st.inst, st.inst]; list.forEach(function (who, i) { var m = [60, 62, 65, 67, 72][i]; snd.play(who, i === 4 && C.SUSTAIN[who] ? [[m - 3, 0.2], [m, 0.9]] : [[m, 0.42]], GAIN[who], t + i * 0.42); }); }, 60);
    }

    // ─── Start ───
    $('bPause').appendChild(icon('pause')); $('bPause').setAttribute('aria-label', tx(X.PAUSE)); $('bPause').onclick = pause; var speaker = FX.soundButton($('soundSlot')); speaker.addEventListener('click', function () { if (!FX.soundOn()) snd.hush(); if (g) g.lag = FX.soundOn() ? g.lag || lag() : 0; });
    addEventListener('pointerdown', snd.wake, { passive: true }); document.title = tx(X.TITLE); home(); if (document.fonts && document.fonts.ready) document.fonts.load("800 20px 'Baloo 2'", 'Đô').catch(function () {});
    G9K.ready();
    window.HallNow = { state: function () { return g; }, kept: function () { return kept; }, geo: function () { return G; }, begin: begin, home: home, book: book, sound: sound, finish: function () { finish(); }, laneX: laneX, heard: heard };
});
