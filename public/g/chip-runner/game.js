/** Chip Khám Phá Cơ Thể · screens, hands and keys, drawing, rounds (docs/nghiep-vu/93-chip-runner.md). Game9K's own code. */
(function () {
    'use strict';
    var P = RunnerCore, X = RunnerText, A = RunnerArt, S = RunnerSound, KEY = 'g9k_chip_runner_v1', TAU = Math.PI * 2, LAST = P.ORGANS.length - 1, CH = 6;
    function media(q) { return !!(window.matchMedia && matchMedia(q).matches); }
    var still = media('(prefers-reduced-motion: reduce)'), touch = media('(pointer: coarse)');
    function $(id) { return document.getElementById(id); }
    function tx(p) { return T(p[0], p[1]); }
    function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
    function button(cls, text, fn) { var b = el('button', cls, text); b.type = 'button'; b.onclick = function () { FX.sound('tap'); fn(); }; return b; }
    function set(n, t) { if (n.textContent !== t) n.textContent = t; }
    function pic(id, size, o) { var k = document.createElement('canvas'); k.width = k.height = Math.round(size * Math.min(3, Math.max(2, devicePixelRatio || 1))); k.setAttribute('aria-hidden', 'true'); A.icon(k, id, o); return k; }
    var PAUSE = '<svg viewBox="0 0 24 24" stroke-width="4"><path d="M8 5v14M16 5v14"/></svg>', CLOSE = '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>', LEFT = '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>', RIGHT = '<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>';

    // ─── Kept on this device ───
    var kept = { far: 0, best: 0, met: {}, team: {}, plays: 0, auto: 1 };
    try { var old = JSON.parse(localStorage.getItem(KEY) || 'null'); if (old) { kept.far = Math.min(LAST, Math.max(0, old.far | 0)); kept.best = Math.max(0, old.best | 0); kept.plays = Math.max(0, old.plays | 0); kept.auto = old.auto === 0 ? 0 : 1; Object.keys(X.GERMS).forEach(function (g) { if (old.met && old.met[g]) kept.met[g] = 1; }); } } catch (e) { /* refused or unreadable: the game still plays */ }
    function save() { try { localStorage.setItem(KEY, JSON.stringify(kept)); } catch (e) { /* not kept */ } }

    // ─── The view ───
    var view = $('view'), c = view.getContext('2d', { alpha: false }), field = $('field'), W = 1, H = 1, playH = 1, dpr = 1, quality = 1, u = 40, zoom = 1, seen = 11, base = 0, cam = { x: 3, y: 0 }, tall = false, upright = false;
    var s = P.create('solo', 0), demo = true, mind = [{}, {}], running = false, paused = false, inRound = false, choice = 0, slowmo = 0;
    function place(id, x, y, w, h) { var e = $(id).style; e.setProperty('--x', Math.round(x) + 'px'); e.setProperty('--y', Math.round(y) + 'px'); e.setProperty('--w', Math.round(w) + 'px'); e.setProperty('--h', Math.round(h) + 'px'); }
    /** Two sets of buttons fit on a phone only when it lies on its side; `upright`: it stands (doc 93). */
    function layout() {
        var r = field.getBoundingClientRect(), oldU = u; W = Math.max(1, r.width); H = Math.max(1, r.height); dpr = Math.min(2, devicePixelRatio || 1) * quality; tall = H > W * 1.02; upright = touch && tall && Math.min(innerWidth, innerHeight) < 600; var hands = running && touch, panel = hands && tall ? Math.min(210, Math.max(150, H * 0.23)) : 0;
        view.width = Math.round(W * dpr); view.height = Math.round(H * dpr); playH = H - panel; u = tall ? Math.min(W / 9.8, playH / 11) : Math.min(playH / 9.4, W / 11.5); u = Math.round(u); seen = W / u; base = playH * (tall ? 0.78 : 0.735); field.classList.toggle('pair', s.runners.length > 1);
        if (oldU !== u || scenery.w !== view.width || scenery.h !== playH) { scenery = {}; chunks = {}; }
        var pair = s.runners.length > 1, big = tall ? Math.min(88, W * 0.215) : pair ? 74 : Math.min(84, H * 0.215), pad = tall ? Math.min(W * 0.42, 176) : pair ? 128 : Math.min(180, W * 0.22); if (pair && tall) { big = Math.min(70, W * 0.1); pad = Math.min(150, W * 0.19); } else if (pair) { var half = W / 2 - 24; big = Math.min(74, half * 0.19); pad = Math.min(128, half * 0.36); }
        field.style.setProperty('--big', Math.round(big) + 'px'); field.style.setProperty('--pad', Math.round(pad) + 'px');  ['hands0', 'hands1'].forEach(function (i) { $(i).classList.toggle('panel', tall); });
        var hh = tall ? panel : big * 1.62 + 18; if (pair) { place('hands0', 0, H - hh, W / 2, hh); place('hands1', W / 2, H - hh, W / 2, hh); } else place('hands0', 0, H - hh, W, hh); var hintY = tall ? 112 : H < 460 ? 58 : 118; $('chipSays').style.setProperty('--y', hintY + 'px'); field.style.setProperty('--toast', hintY + 68 + 'px'); // two lines of Chip fit above the toast
    }
    addEventListener('resize', function () { layout(); if (running) dress(); if (onTurn) onTurn(); });

    // ─── Scenery, painted once for each organ and size ───
    var scenery = {}, chunks = {};
    function prepare() {
        var id = P.ORGANS[s.organ].id; if (scenery.id === id) return; chunks = {}; var q = dpr, w = view.width, h = Math.ceil(playH * dpr), sky = document.createElement('canvas'), g, L = A.LAND[id], i; sky.width = w; sky.height = h; var k = sky.getContext('2d', { alpha: false }); g = k.createLinearGradient(0, 0, 0, h); L.sky.forEach(function (x, j) { g.addColorStop([0, 0.5, 0.95][j], x); }); k.fillStyle = g; k.fillRect(0, 0, w, h);
        g = k.createRadialGradient(w * 0.68, h * 0.4, 0, w * 0.68, h * 0.4, Math.max(w, h) * 0.55); g.addColorStop(0, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); k.fillStyle = g; k.fillRect(0, 0, w, h); for (i = 0; i < 4; i++) { k.save(); k.translate(w * 0.68, -h * 0.25); k.rotate(-0.75 + i * 0.42); k.beginPath(); k.moveTo(-w * 0.012, 0); k.lineTo(w * 0.012, 0); k.lineTo(w * 0.1, h * 1.8); k.lineTo(-w * 0.08, h * 1.8); k.closePath(); k.fillStyle = 'rgba(255,255,255,.07)'; k.fill(); k.restore(); }
        var span = Math.max(16, seen * 1.1) * u * q, high = Math.ceil((base + u * 1.9) * q); scenery = { id: id, w: view.width, h: playH, sky: sky, span: span, far: A.backdrop(id, span, high, u * q, false), mid: A.backdrop(id, span * 1.15, high, u * q, true) };
    }
    function chunk(n) { var k = chunks[n]; if (!k) k = chunks[n] = A.ground(P.ORGANS[s.organ].id, s.w.cols, n * CH, CH, u * dpr, 6); return k; }

    // ─── Small things that fly about (in tiles, y up) ───
    var bits = [], lastGain = null, shake = 0, clock = 0, flash = 0, squash = {}, ghosts = [{}, {}], COL = { pneumo: '#ff8fa8', flu: '#4fe0cd', hpylori: '#a6e64f', ecoli: '#82bbff', hbv: '#c69bff', staph: '#ffc04a', salmonella: '#ff7cc4', proteus: '#4fe0a0', klebsiella: '#b39bf5', dengue: '#ffa565', meningo: '#f0b578', jev: '#7ad4ff' };
    /** What pops turns into bits of light. */
    function light(x, y, col, n, v) { if (still) return; for (var i = 0; i < n && bits.length < 170; i++) { var a = Math.random() * TAU, q = (v || 3) * (0.35 + Math.random()); bits.push({ x: x, y: y, vx: Math.cos(a) * q, vy: Math.sin(a) * q + 0.8, r: 0.05 + Math.random() * 0.13, left: 0.4 + Math.random() * 0.45, of: 0.85, col: i % 3 ? col : '#fff', kind: i % 4 === 0 ? 'star' : '' }); } }
    function dust(x, y, n) { if (still) return; for (var i = 0; i < n; i++) bits.push({ x: x + (Math.random() - 0.5) * 0.6, y: y + 0.08, vx: (Math.random() - 0.5) * 2.4, vy: Math.random() * 1.2, r: 0.08 + Math.random() * 0.09, left: 0.35, of: 0.35, col: 'rgba(255,255,255,.75)', kind: '' }); }
    function word(x, y, text, col, size) { bits.push({ x: x, y: y, vx: 0, vy: still ? 0 : 1.5, text: text, col: col, size: size || 0.5, left: 0.9, of: 0.9 }); return bits[bits.length - 1]; }
    function gain(x, y, n, many) { if (!n) return; var b = lastGain; if (b && b.left > 0.35 && Math.hypot(b.x - x, b.y - y) < 2.4) { b.sum += n; b.text = '+' + b.sum; b.left = b.of; b.size = Math.min(0.85, b.size + 0.05); return; } lastGain = word(x, y + 0.6, '+' + n, many ? '#ffd84a' : '#fff'); lastGain.sum = n; }

    // ─── Drawing ───
    function X2(x) { return (x - cam.x) * u; } function Y2(y) { return -(y - cam.y) * u; }
    function at(x, y, f) { c.save(); c.translate(X2(x), Y2(y)); f(); c.restore(); }
    function put(id, x, y, len, a, mood, flip) { A.put(c, id, x, y, len, a, dpr, mood, flip); }
    function follow(dt) {
        var r = s.runners, x = 0, y = 0; r.forEach(function (p) { x += p.x + p.dir * (r.length > 1 ? 0 : seen * 0.1); y += p.y; }); x /= r.length; y /= r.length; if (r.length === 1 && !s.locked) x += seen * 0.07; var want = r.length > 1 && !s.locked ? Math.min(1, seen / (Math.abs(r[0].x - r[1].x) + 5)) : 1;
        if (s.locked) { want = Math.min(1, Math.max(0.68, seen / P.ARENA)); var half = seen / want / 2, mid = s.w.arena + P.ARENA / 2; x = half * 2 >= P.ARENA ? mid : Math.max(s.w.arena + half - 0.3, Math.min(s.w.end - half + 0.3, x + (s.boss ? (s.boss.x - x) * 0.4 : 0))); }
        zoom += (want - zoom) * Math.min(1, dt * 3); var wy = Math.max(0, y - 1.4) * (tall ? 0.45 : 0.75); cam.x += (x - cam.x) * Math.min(1, dt * 5.5); cam.y += (wy - cam.y) * Math.min(1, dt * 5); cam.x = Math.max(seen / zoom / 2, cam.x);
    }
    function jumpCam() { cam.x = s.runners[0].x + seen * 0.15; cam.y = 0; zoom = 1; follow(1); }
    function layer(img, k, y) { var w = img.width, off = -((cam.x * u * dpr * k) % w + w) % w; for (var x = off; x < view.width; x += w) c.drawImage(img, Math.round(x), y); }
    function draw(dt) {
        prepare(); clock += dt; var q = dpr, sh = shake > 0 && !still ? Math.sin(clock * 75) * shake * 16 : 0; shake = Math.max(0, shake - dt); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(scenery.sky, 0, 0); var lift = cam.y * u * q; c.globalAlpha = 0.26; layer(scenery.far, 0.16, Math.round(lift * 0.12)); c.globalAlpha = 1; layer(scenery.mid, 0.4, Math.round(lift * 0.3));
        c.save(); c.beginPath(); c.rect(0, 0, view.width, Math.ceil(playH * q)); c.clip(); c.setTransform(q * zoom, 0, 0, q * zoom, (W / 2 + sh) * q, (base + sh * 0.4) * q); var lo = cam.x - seen / zoom / 2 - 1.5, hi = cam.x + seen / zoom / 2 + 1.5, id = P.ORGANS[s.organ].id, L = A.LAND[id], i, n, low = (playH - base) / zoom + u;
        s.w.pits.forEach(function (p) { if (p.x + p.w < lo || p.x > hi) return; pit(p, L, low, id); });
        s.plats.forEach(function (p) { if (p.x + p.w < lo || p.x > hi) return; at(p.x, p.y, function () { if (p.blink) { var f = P.fading(p, s); c.globalAlpha = f >= 1 ? 0.18 : f > 0 ? 0.55 + 0.45 * Math.cos(clock * 30) : 1; A.plat(c, id, p.w, u, { nerve: f < 1 }); } else A.plat(c, id, p.w, u); }); });
        for (n = Math.floor(lo / CH); n <= Math.floor(hi / CH); n++) { if (n < 0) continue; var k = chunk(n); c.drawImage(k, X2(n * CH) - k.off / q, Y2(0) - A.UP * u, k.width / q, k.height / q); }
        if (low > 6 * u - cam.y * u) { c.fillStyle = L.deep; c.fillRect(X2(lo), Y2(-5.95), (hi - lo) * u, low); }
        s.w.belts.forEach(function (b) { if (b.x + b.w > lo && b.x < hi) belt(b, id, L); }); s.w.springs.forEach(function (b, j) { if (b.x > lo && b.x < hi) at(b.x, b.y, function () { var z = squash[j] = Math.max(0, (squash[j] || 0) - dt * 4); A.spring(c, u, still ? 0 : Math.sin(z * 9) * z * 0.6 + Math.sin(clock * 3 + j) * 0.03); }); });
        s.sparks.forEach(function (b) { if (b.x > lo && b.x < hi) { var y = b.y + (still ? 0 : Math.sin(clock * 4 + b.x) * 0.06); c.drawImage(sparkPic(), X2(b.x) - u * 0.36, Y2(y) - u * 0.36, u * 0.72, u * 0.72); } });
        s.gifts.forEach(function (g) { if (g.x > lo && g.x < hi) gift(g); }); s.warn.forEach(function (w) { at(w.x, 0, function () { var a = 0.35 + 0.35 * Math.sin(clock * 18); c.fillStyle = 'rgba(255,70,110,' + a * 0.45 + ')'; c.fillRect(-u * 0.28, -7 * u, u * 0.56, 7 * u); c.beginPath(); c.ellipse(0, -u * 0.05, u * 0.5, u * 0.15, 0, 0, TAU); c.fillStyle = 'rgba(255,70,110,' + (a + 0.3) + ')'; c.fill(); }); });
        s.germs.forEach(function (g) { if (g.x > lo && g.x < hi) germ(g); }); if (s.boss && (s.phase === 'play' || slowmo > 0)) boss(s.boss);
        s.waves.forEach(function (w) { at(w.x, 0, function () { var h = u * (0.62 + 0.1 * Math.sin(clock * 30)); c.scale(w.dir, 1); c.beginPath(); c.moveTo(-u * 0.6, 0); c.quadraticCurveTo(u * 0.05, -h * 0.2, u * 0.12, -h); c.quadraticCurveTo(u * 0.55, -h * 0.7, u * 0.5, 0); c.closePath(); c.fillStyle = '#ff6f9c'; c.fill(); c.lineWidth = u * 0.08; c.strokeStyle = '#7f1233'; c.stroke(); }); });
        s.nets.forEach(function (w) { at(w.x, w.y, function () { var k2 = Math.min(1, w.age * 5), a = Math.min(1, (3 - w.age) * 3); c.globalAlpha = 0.9 * a; c.strokeStyle = 'rgba(110,70,190,.55)'; A.web(c, u * 2.1 * k2, u * 0.12); c.strokeStyle = '#fff'; A.web(c, u * 2.1 * k2, u * 0.055); }); });
        s.shots.forEach(shot); s.spit.forEach(function (b) { at(b.x, b.y, function () { if (b.stone) put('stone', 0, 0, u * 0.72, b.y * 2, ''); else put('bubble', 0, 0, u * (0.62 + 0.05 * Math.sin(clock * 14 + b.x)), 0, ''); }); });
        s.runners.forEach(function (p, j) { ally(p, j, dt); }); s.runners.forEach(runner); sparks(dt); c.restore();
        if (flash > 0) { flash -= dt; c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = 'rgba(255,255,255,' + Math.max(0, flash) * 1.4 + ')'; c.fillRect(0, 0, view.width, view.height); }
        if (playH < H) { c.setTransform(q, 0, 0, q, 0, 0); c.fillStyle = '#241a4d'; c.fillRect(0, playH, W, H - playH); }
    }
    var sparkKept = {};
    /** One spark of energy with its glow. */
    function sparkPic() { var w = Math.ceil(u * 0.72 * dpr), k = sparkKept[w]; if (k) return k; k = sparkKept[w] = document.createElement('canvas'); k.width = k.height = w; var d = k.getContext('2d'), r = w / 2, g = d.createRadialGradient(r, r, 0, r, r, r); g.addColorStop(0, 'rgba(255,240,150,.95)'); g.addColorStop(1, 'rgba(255,210,60,0)'); d.fillStyle = g; d.fillRect(0, 0, w, w); d.translate(r, r); d.beginPath(); for (var i = 0; i < 8; i++) { var a = i * TAU / 8 - Math.PI / 2, q = i % 2 ? r * 0.26 : r * 0.66; d.lineTo(Math.cos(a) * q, Math.sin(a) * q); } d.closePath(); d.fillStyle = '#ffd23f'; d.lineJoin = 'round'; d.lineWidth = r * 0.17; d.strokeStyle = '#8a5200'; d.stroke(); d.fill(); d.beginPath(); d.arc(-r * 0.1, -r * 0.12, r * 0.13, 0, TAU); d.fillStyle = '#fffbe0'; d.fill(); return k; }
    function pit(p, L, low, id) {
        var x = X2(p.x) - u * 0.3, w = (p.w + 0.6) * u, y = Y2(-0.95), i, g = c.createLinearGradient(0, y, 0, y + 4 * u); g.addColorStop(0, L.pit[0]); g.addColorStop(0.2, L.pit[1]); g.addColorStop(1, L.deep); c.beginPath(); c.moveTo(x, y + low + 6 * u); for (i = 0; i <= 12; i++) c.lineTo(x + w * i / 12, y + (still ? 0 : Math.sin(clock * 2.6 + i * 1.1 + p.x) * u * 0.08)); c.lineTo(x + w, y + low + 6 * u); c.closePath(); c.fillStyle = g; c.fill(); c.lineWidth = u * 0.07; c.strokeStyle = 'rgba(255,255,255,.75)'; c.beginPath(); for (i = 0; i <= 12; i++) c.lineTo(x + w * i / 12, y + (still ? 0 : Math.sin(clock * 2.6 + i * 1.1 + p.x) * u * 0.08)); c.stroke();
        for (i = 0; i < p.w; i++) { var t = (clock * 0.5 + i * 0.37) % 1; c.beginPath(); c.arc(x + (i * 0.61 % 1 * 0.8 + 0.1) * w, y + (1 - t) * 1.5 * u, u * (0.06 + i % 3 * 0.04), 0, TAU); c.fillStyle = 'rgba(255,255,255,' + 0.5 * Math.sin(t * Math.PI) + ')'; c.fill(); }
        if (id === 'brain') for (i = 0; i < 2; i++) { t = (clock * 0.6 + i * 0.5) % 1; c.beginPath(); c.arc(x + t * w, y - u * 0.1 - Math.sin(t * Math.PI) * u * 0.7, u * 0.09, 0, TAU); c.fillStyle = 'rgba(255,240,150,.9)'; c.fill(); }
    }
    function belt(b, id, L) {
        var i, x, y = Y2(b.y), n = b.w * 5; if (id === 'kidneys') { c.save(); c.beginPath(); c.roundRect(X2(b.x), y - u * 0.12, b.w * u, u * 0.3, u * 0.14); c.fillStyle = '#ffe27a'; c.fill(); c.lineWidth = u * 0.06; c.strokeStyle = '#a56a10'; c.stroke(); c.clip(); c.lineCap = 'round'; c.setLineDash([u * 0.5, u * 0.42]); c.lineDashOffset = still ? 0 : -clock * u * 2.6; c.beginPath(); c.moveTo(X2(b.x), y + u * 0.02); c.lineTo(X2(b.x + b.w), y + u * 0.02); c.lineWidth = u * 0.09; c.strokeStyle = 'rgba(255,255,255,.9)'; c.stroke(); c.restore(); return; }
        c.lineCap = 'round'; [[L.line, 0.13], ['#fff', 0.065]].forEach(function (z) { c.beginPath(); for (i = 0; i < n; i++) { x = X2(b.x + (i + 0.5) / 5); var a = still ? 0.4 : Math.sin(clock * 9 - i * 0.55) * 0.75 + 0.25; c.moveTo(x, y + u * 0.04); c.quadraticCurveTo(x, y - u * 0.2, x + a * u * 0.26, y - u * (0.42 - Math.abs(a) * 0.08)); } c.lineWidth = u * z[1]; c.strokeStyle = z[0]; c.stroke(); });
    }
    function gift(g) {
        at(g.x, g.y, function () {
            var hop = still ? 0 : Math.abs(Math.sin(clock * 3.4 + g.x)) * 0.12 * u; if (g.kind === 'glu') { glow('rgba(255,120,150,.55)', u * 0.85, -u * 0.5); put('glu', 0, -u * 0.5 - hop, u * 0.86, 0, ''); return; }
            c.beginPath(); c.ellipse(0, 0, u * 0.45, u * 0.12, 0, 0, TAU); c.fillStyle = 'rgba(40,20,70,.25)'; c.fill(); glow('rgba(255,240,170,.6)', u * 1.15, -u * 0.6); if (g.kind === 'neu') put('neutrophil', 0, -u * 0.52 - hop, u * 1.1, 0, 'happy'); else if (g.kind === 'mac') { c.save(); c.translate(0, -u * 0.6 - hop); A.macrophage(c, u * 0.6, { t: clock }); c.restore(); } else { put('plasma', 0, -u * 0.5 - hop, u * 1.12, 0, 'happy'); put(g.kind, 0, -u * 1.5 - hop * 0.6, u * 0.86, still ? 0 : clock * 0.8, ''); }
        });
    }
    function glow(col, r, y) { var g = c.createRadialGradient(0, y, 0, 0, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(-r, y - r, 2 * r, 2 * r); }
    var LEN = { pneumo: 1.15, flu: 1.15, hpylori: 1.3, salmonella: 1.3, ecoli: 1.3, proteus: 1.2, hbv: 1.15, klebsiella: 1.4, staph: 1.4, dengue: 1.1, meningo: 1.3, jev: 1.05 };
    function germ(g) {
        at(g.x, g.y, function () {
            var q = P.GERMS[g.type], mood = g.held > 0 ? 'worry' : g.hurt > 0 ? 'oops' : 'sly', k = g.hurt > 0 ? 1.16 : 1, a = 0, sq = 0; if (g.type === 'film') { A.film(c, g.look, u * 0.78, { t: clock + g.seed, mood: mood, put: put }); if (g.hp < g.of) bar(g.hp / g.of, u, -u * 1.05); return; }
            if (q.move === 'walk') a = Math.sin(clock * 9 + g.seed) * 0.11; else if (q.move === 'hop') sq = g.ground ? Math.max(0, g.t - 0.7) * 0.5 : -0.12; else if (q.move === 'tumble') a = g.spin ? g.spin * 24 : Math.sin(clock * 5) * 0.1; else if (q.move === 'dash') { a = g.t < 1.5 ? (g.t > 1.1 ? Math.sin(clock * 60) * 0.12 : 0) : clock * 0.1; k *= g.t > 1.1 && g.t < 1.5 ? 1.12 : 1; } else a = Math.sin(clock * 3 + g.seed) * 0.12; if (still) a = sq = 0;
            if (q.move === 'walk' || q.move === 'hop') { c.beginPath(); c.ellipse(0, q.r * u, q.r * u * 0.9, u * 0.1, 0, 0, TAU); c.fillStyle = 'rgba(40,20,70,.22)'; c.fill(); if (q.move === 'walk') c.translate(0, -Math.abs(Math.sin(clock * 9 + g.seed)) * u * 0.07); } if (g.down > 0 && g.down < 0.4) c.translate(Math.sin(clock * 55) * u * 0.05, 0);
            c.scale(k * (1 + sq * 0.5), k * (1 - sq)); var len = (LEN[g.look] || 1.2) * u * (g.small || g.type === 'coccus' ? 0.62 : 1), flip = g.face > 0; if (g.type === 'klebsiella' && g.hp <= 2) { c.save(); c.beginPath(); c.roundRect(-len * 0.4, -len * 0.27, len * 0.8, len * 0.54, len * 0.26); c.clip(); put(g.look, 0, 0, len, a, mood, flip); c.restore(); } else put(g.look, 0, 0, len, a, mood, flip); if (g.held > 0) { c.strokeStyle = '#fff'; A.web(c, len * 0.52, u * 0.04); } else if (g.of > 2 && g.hp < g.of) bar(g.hp / g.of, u * 0.9, -u * 0.95);
        });
    }
    function boss(b) { at(b.x, b.y, function () { var k = u * b.r * 0.98, sq = b.act === 'slam' && b.t > 1.25 && b.t < 1.5 ? 0.22 : 0; c.beginPath(); c.ellipse(0, b.y * u, k, u * 0.2, 0, 0, TAU); c.fillStyle = 'rgba(40,20,70,.22)'; c.fill(); if (sq) c.scale(1 + sq, 1 - sq); if (!b.live && s.phase === 'clear') c.scale(1 + (1 - slowmo) * 0.5, 1 + (1 - slowmo) * 0.5), c.globalAlpha = Math.max(0, slowmo); A.crowd(c, b.id, k, { t: clock, tell: b.tell, shell: b.shell, hurt: b.hurt, put: put }); }); }
    function shot(b) { var a = Math.atan2(-b.vy, b.vx), back = b.kind === 'back'; at(b.x, b.y, function () { c.rotate(a); var g = c.createLinearGradient(-u * 0.85, 0, 0, 0); g.addColorStop(0, 'rgba(255,220,90,0)'); g.addColorStop(1, back ? 'rgba(130,230,255,.95)' : b.by ? 'rgba(120,255,225,.9)' : 'rgba(255,225,110,.95)'); c.fillStyle = g; c.beginPath(); c.moveTo(-u * 0.85, 0); c.lineTo(0, -u * 0.13); c.lineTo(0, u * 0.13); c.closePath(); c.fill(); if (back) put('bubble', 0, 0, u * 0.5, 0, ''); else put('antibody', 0, 0, u * 0.52, Math.PI / 2, ''); }); }
    function runner(p) {
        var faint = p.safe > 0 && p.hurt <= 0 && running && Math.floor(clock * 12) % 2, spin = p.jumps === 2 && p.vy > -4 && !p.ground && !p.boing && !still; at(p.x, p.y, function () {
            if (faint) c.globalAlpha = 0.5; var h = P.height(s, p.x), y = p.on ? p.y : h; if (y !== null && p.y - y < 5) { c.beginPath(); c.ellipse(0, (p.y - y) * u, u * 0.5 * (1 - (p.y - y) * 0.12), u * 0.12, 0, 0, TAU); c.fillStyle = 'rgba(40,20,70,.28)'; c.fill(); } if (spin) { c.translate(0, -u * 0.8); c.rotate(p.dir * (13.4 - p.vy) / 17.4 * TAU); c.translate(0, u * 0.8); }
            A.runner(c, u, { id: p.id, dir: p.dir, run: p.run, vx: p.vx, vy: p.vy, ground: p.ground, aim: p.wait > -0.25 ? p.aim : 0, kick: p.kick / 0.09, t: clock, dpr: dpr, mood: s.phase === 'clear' ? 'glad' : p.hurt > 0 ? 'ouch' : clock % 3.4 < 0.12 ? 'blink' : '' });
            if (p.kick > 0) { c.save(); c.translate(p.dir * u * 0.85, -u * 0.5 - Math.sin(p.aim) * u * 0.5); glow('rgba(255,245,170,.95)', u * 0.42, 0); c.restore(); }
            if (p.up) { put('shield', 0, -u * 0.8, u * 2.5, 0, ''); } if (p.shield < 1 && running) { c.beginPath(); c.arc(0, -u * 2.3, u * 0.17, 0, TAU); c.lineWidth = u * 0.1; c.strokeStyle = 'rgba(36,26,77,.6)'; c.stroke(); c.beginPath(); c.arc(0, -u * 2.3, u * 0.17, -Math.PI / 2, -Math.PI / 2 + p.shield * TAU); c.strokeStyle = p.tired ? '#ff6f8f' : '#6fe0ff'; c.stroke(); }
        });
    }
    function ally(p, j, dt) { var g = ghosts[j]; if (!p.ally) { g.on = false; return; } if (!g.on) { g.on = true; g.x = p.x - p.dir; g.y = p.y; } g.x += (p.x - p.dir * 1.15 - g.x) * Math.min(1, dt * 7); g.y += (p.y - g.y) * Math.min(1, dt * 8); at(g.x, g.y, function () { var hop = still ? 0 : Math.abs(Math.sin(clock * 9)) * u * 0.18; if (p.allyFor < 2 && Math.floor(clock * 8) % 2) c.globalAlpha = 0.45; if (p.ally === 'neu') put('neutrophil', 0, -u * 0.46 - hop, u * 0.95, 0, 'happy'); else { c.translate(0, -u * 0.54 - hop); A.macrophage(c, u * 0.54, { t: clock, chew: Math.max(0, p.allyWait - 0.5) }); } }); }
    function sparks(dt) {
        c.textAlign = 'center'; for (var i = bits.length - 1; i >= 0; i--) { var b = bits[i]; b.left -= dt; if (b.left <= 0) { bits.splice(i, 1); continue; } b.x += b.vx * dt; b.y += b.vy * dt; c.globalAlpha = Math.min(1, b.left / b.of * 1.8); var x = X2(b.x), y = Y2(b.y); if (b.text) { c.font = '800 ' + Math.max(15 / zoom, b.size * u) + 'px "Baloo 2", Jakarta, sans-serif'; c.lineWidth = 5; c.lineJoin = 'round'; c.strokeStyle = 'rgba(36,26,77,.9)'; c.strokeText(b.text, x, y); c.fillStyle = b.col; c.fillText(b.text, x, y); } else { var r = b.r * u * (0.5 + b.left / b.of * 0.7); c.fillStyle = b.col; c.beginPath(); if (b.kind === 'star') { c.moveTo(x, y - r * 1.8); c.quadraticCurveTo(x, y, x + r * 1.8, y); c.quadraticCurveTo(x, y, x, y + r * 1.8); c.quadraticCurveTo(x, y, x - r * 1.8, y); c.quadraticCurveTo(x, y, x, y - r * 1.8); } else c.arc(x, y, r, 0, TAU); c.fill(); } } c.globalAlpha = 1; c.textAlign = 'start';
    }
    function bar(part, w, y) { c.beginPath(); c.roundRect(-w / 2, y, w, u * 0.13, u * 0.07); c.fillStyle = 'rgba(36,26,77,.6)'; c.fill(); c.beginPath(); c.roundRect(-w / 2, y, w * Math.max(0, part), u * 0.13, u * 0.07); c.fillStyle = '#ffd23f'; c.fill(); }

    // ─── Hands and keys ───
    var keys = {}, held = [{}, {}], parts = [], SETS = [{ left: ['KeyA'], right: ['KeyD'], jump: ['KeyW', 'Space'], down: ['KeyS'], fire: ['KeyJ', 'KeyK', 'KeyF'], shield: ['KeyE'] }, { left: ['ArrowLeft'], right: ['ArrowRight'], jump: ['ArrowUp'], down: ['ArrowDown'], fire: ['Enter', 'NumpadEnter', 'Slash'], shield: ['ShiftRight', 'Period'] }];
    function hands(i) {
        var h = $('hands' + i), me = held[i] = {}; h.innerHTML = ''; var pad = el('div', 'pad'), a = el('span'), b = el('span'); a.innerHTML = LEFT; b.innerHTML = RIGHT; pad.appendChild(a); pad.appendChild(b); pad.setAttribute('role', 'img'); pad.setAttribute('aria-label', T('Chạy trái, phải', 'Run left, right'));
        function aim(e) { var r = pad.getBoundingClientRect(), x = e === null ? 0 : e.clientX < r.left + r.width / 2 ? -1 : 1; me.left = x < 0; me.right = x > 0; a.className = me.left ? 'down' : ''; b.className = me.right ? 'down' : ''; }
        function press(n, on, off, move) { var id = null; n.addEventListener('pointerdown', function (e) { e.preventDefault(); id = e.pointerId; try { n.setPointerCapture(id); } catch (x) { /* gone already */ } on(e); }); if (move) n.addEventListener('pointermove', function (e) { if (e.pointerId === id) on(e); }); ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (k) { n.addEventListener(k, function (e) { if (e.pointerId !== id) return; id = null; off(); }); }); }
        press(pad, aim, function () { aim(null); }, true); var push = el('div', 'push');
        function act(cls, art, label, key) { var n = el('button', 'act ' + cls); n.type = 'button'; n.setAttribute('aria-label', label); n.appendChild(pic(art, 64)); press(n, function () { me[key] = true; n.classList.add('down'); }, function () { me[key] = false; n.classList.remove('down'); }); push.appendChild(n); return n; }
        var fire = act('fire', 'antibody', T('Bắn. Chạm nhanh để bật tắt tự bắn', 'Shoot. Quick tap: automatic on or off'), 'fire'), tag = el('small', '', T('Tự bắn', 'Auto')), since = 0; fire.appendChild(tag); tag.hidden = !kept.auto; fire.addEventListener('pointerdown', function () { since = performance.now(); }); fire.addEventListener('pointerup', function () { if (performance.now() - since < 260) { kept.auto = kept.auto ? 0 : 1; save(); parts.forEach(function (q) { q.tag.hidden = !kept.auto; }); } });
        act('jump', 'jump', T('Nhảy, bấm thêm lần nữa để nhảy đôi', 'Jump, press again in the air to jump higher'), 'jump'); var guard = act('guard', 'shield', T('Giữ khiên', 'Hold the shield'), 'shield'), ring = el('span', 'ring'); guard.appendChild(ring);
        if (i) { h.appendChild(push); h.appendChild(pad); } else { h.appendChild(pad); h.appendChild(push); } return { guard: guard, ring: ring, tag: tag };
    }
    function dress() { layout(); parts = []; var pair = s.runners.length > 1; $('hands0').hidden = !touch; $('hands1').hidden = !touch || !pair; if (touch) { parts.push(hands(0)); if (pair) parts.push(hands(1)); } $('top').hidden = false; set($('where'), tx(X.ORGANS[P.ORGANS[s.organ].id].name)); lifeKey = gunKey = ''; hud = 0; tick(0); }
    function any(list) { return list.some(function (k) { return keys[k]; }); }
    function near(p) { return s.germs.some(function (g) { return (g.x - p.x) * p.dir > -0.3 && Math.abs(g.x - p.x) < 10 && Math.abs(g.y - p.y - 0.7) < Math.max(0.9, Math.abs(g.x - p.x)) * 1.5; }) || !!(s.boss && s.boss.live && (s.boss.x - p.x) * p.dir > 0); }
    function inputs() { var one = s.runners.length === 1; return s.runners.map(function (p, i) { var o = {}; Object.keys(SETS[0]).forEach(function (k) { o[k] = !!held[i][k] || any(SETS[i][k]) || (one && any(SETS[1][k])); }); if (touch && kept.auto && near(p)) o.fire = true; return o; }); }
    addEventListener('keydown', function (e) { if (e.code === 'Escape' || e.code === 'KeyP') { if (running && !paused) pause(); else if (onClose) onClose(); return; } if (!running || paused) return; if (/^(Arrow|Space|Enter|Slash|Period)/.test(e.code)) e.preventDefault(); keys[e.code] = true; });
    addEventListener('keyup', function (e) { delete keys[e.code]; }); addEventListener('blur', function () { keys = {}; });

    // ─── What happens, seen and heard ───
    var toastFor = 0, chipFor = 0, told = {}, hud = 0, lifeKey = '', gunKey = '';
    function toast(text, sec) { var t = $('toast'); t.hidden = true; t.textContent = text; void t.offsetWidth; t.hidden = false; toastFor = sec || 1.6; }
    /** Chip is the runner all the time; it gives hints only in the first rounds (docs/nghiep-vu/43, rule P15). */
    function tip(id, sec) { if (told[id] || kept.plays > 3 || demo) return; told[id] = true; var b = $('chipSays'); b.hidden = true; set($('chipText'), tx(X.TIPS[id])); void b.offsetWidth; b.hidden = false; chipFor = sec || 3.6; }
    function events(list) {
        list.forEach(function (e) {
            if (e.type === 'pop') { light(e.x, e.y, COL[e.germ] || '#fff', e.big ? 26 : 13, e.big ? 4.5 : 3.2); gain(e.x, e.y, e.points, e.mult > 1); if (!demo) S.play('pop'); }
            else if (e.type === 'dent') light(e.x, e.y, '#fff3b0', e.shell ? 12 : 2, 2.2); else if (e.type === 'ping') { light(e.x, e.y, '#d9ccff', 2, 2); if (!demo) S.play('ping'); } else if (e.type === 'puff') light(e.x, e.y, '#fff', 2, 1.4); else if (e.type === 'splash') light(e.x, e.y + 0.1, '#e58cf5', 5, 2); else if (e.type === 'spark') { light(e.x, e.y, '#ffd84a', 4, 2); if (!demo) S.play('spark'); }
            else if (e.type === 'land') dust(e.x, e.y, 5); else if (e.type === 'spring') { squash[s.w.springs.findIndex(function (q) { return q.x === e.x; })] = 1; dust(e.x, e.y, 6); if (!demo) S.play('spring'); }
            else if (e.type === 'jump' || e.type === 'jump2') { dust(e.x, e.y, 4); if (!demo) S.play(e.type); } else if (e.type === 'thud') { shake = e.big ? 0.35 : 0.22; dust(e.x, e.y, 12); if (!demo) S.play('thud'); }
            else if (e.type === 'net' || e.type === 'eat') { light(e.x, e.y, '#fff', 8, 2.6); if (!demo) S.play('net'); } else if (e.type === 'bye') light(e.x, e.y, '#ffd3df', 12, 2);
            else if (demo) return;
            else if (e.type === 'shot') S.play(e.gun); else if (e.type === 'block') { light(e.x, e.y, '#8fe3ff', 7, 3); S.play('block'); } else if (e.type === 'spit') { S.play('spit'); tip('shield'); }
            else if (e.type === 'hurt') { shake = 0.3; light(e.x, e.y, '#ffb3c1', 12); FX.sound('bad'); if (navigator.vibrate) navigator.vibrate(35); if (e.why === 'fall') tip('fall'); }
            else if (e.type === 'gift') { light(e.x, e.y + 0.7, '#ffe27a', 16, 3.4); FX.sound('good'); toast(tx(X.GIFT[e.kind]), 1.7); hud = 0; if (e.kind === 'igm' || e.kind === 'iga') { $('gun').classList.remove('new'); void $('gun').offsetWidth; $('gun').classList.add('new'); } }
            else if (e.type === 'boss') { FX.sound('horn'); S.music(true, true); toast(tx(X.GERMS[e.boss].name) + T(' kéo cả đàn tới!', ': the whole crowd is here!'), 2.2); set($('boss').firstChild, tx(X.GERMS[e.boss].name)); tip('boss', 4.4); hud = 0; }
            else if (e.type === 'phase') { shake = 0.3; light(e.x, e.y, '#fff', 26, 5); FX.sound('good'); } else if (e.type === 'clear') organClear(e); else if (e.type === 'over') finish(false);
        });
    }
    function tick(dt) {
        if (toastFor > 0 && (toastFor -= dt) <= 0) $('toast').hidden = true; if (chipFor > 0 && (chipFor -= dt) <= 0) $('chipSays').hidden = true; hud -= dt; if (hud > 0 && dt) return; hud = 0.08; var p = s.runners[0], m = P.mult(s), i;
        set($('score'), num(s.score)); set($('chain'), s.chain > 1 ? T('Chuỗi ', 'Chain ') + s.chain + (m > 1 ? ' ×' + m : '') : ''); if (lifeKey !== s.of + ':' + s.hearts) { lifeKey = s.of + ':' + s.hearts; $('lives').innerHTML = ''; for (i = 0; i < s.of; i++) { var k = pic('life', 34); if (i >= s.hearts) k.className = 'off'; $('lives').appendChild(k); } $('lives').setAttribute('role', 'img'); $('lives').setAttribute('aria-label', T('Tim còn ', 'Hearts ') + s.hearts); }
        if (gunKey !== p.gun) { gunKey = p.gun; A.icon($('gun').firstChild, p.gun); $('gun').setAttribute('role', 'img'); $('gun').setAttribute('aria-label', tx(X.TEAM[p.gun].name)); } set($('gun').lastChild, p.gun === 'igg' ? '' : String(p.shots)); parts.forEach(function (q, i) { var r = s.runners[i]; q.guard.classList.toggle('none', r.tired); q.ring.style.background = 'conic-gradient(' + (r.tired ? '#ff6f8f' : '#3fc6f5') + ' ' + r.shield * 360 + 'deg, rgba(255,255,255,.25) 0)'; });
        var b = s.boss; $('way').hidden = !!b; $('boss').hidden = !b; if (b) $('boss').lastChild.firstChild.style.transform = 'scaleX(' + Math.max(0, b.hp / b.of) + ')'; else $('here').style.left = Math.min(100, Math.max(0, p.x / s.w.arena * 100)) + '%'; if (s.organ === 0) { if (p.x > 10) tip('jump'); if (s.gifts.some(function (g) { return g.kind === 'igm' && g.x - p.x < 7 && g.x > p.x; })) tip('gift'); }
    }

    // ─── Rounds ───
    function start(mode, organ) { s = P.create(mode, organ); demo = false; running = true; paused = false; told = {}; bits = []; keys = {}; held = [{}, {}]; squash = {}; slowmo = shake = flash = 0; closeVeil(); kept.plays++; save(); inRound = true; G9K.together(mode !== 'solo'); G9K.roundStart(); if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); dress(); jumpCam(); S.music(true); toast(tx(X.ORGANS[P.ORGANS[organ].id].name), 1.4); tip(touch ? 'touch' : 'keys', 4.6); }
    function meet() { Object.keys(s.met).forEach(function (g) { if (X.GERMS[g]) kept.met[g] = 1; }); }
    function organClear(e) { slowmo = 1; shake = 0.4; flash = 0.35; light(e.x, e.y, COL[e.boss], 60, 7); light(e.x, e.y, '#ffd84a', 24, 5); word(e.x, e.y + 1.4, '+' + num(e.points), '#ffd84a', 0.9); FX.sound('win'); FX.confetti(); S.music(false); meet(); if (s.mode === 'solo') kept.far = Math.max(kept.far, Math.min(LAST, s.organ + 1)); save(); if (s.organ === LAST) { P.next(s); setTimeout(function () { finish(true); }, 1500); } else setTimeout(function () { if (inRound && s.phase === 'clear') { paused = true; organCard(e); } }, 1500); }
    function organCard(e) {
        var id = P.ORGANS[s.organ].id, to = P.ORGANS[s.organ + 1].id; sheet(function (b) {
            b.appendChild(scene(id)); b.appendChild(el('h1', '', tx(X.ORGANS[id].name) + T(' sạch bóng rồi!', id === 'lungs' || id === 'kidneys' ? ' are clear!' : id === 'heart' ? ': all clear!' : ' is clear!'))); b.appendChild(el('p', 'sub', T('Còn ', '') + e.hearts + '/' + s.of + T(' tim, thưởng +', ' hearts left, bonus +') + num(e.bonus))); b.appendChild(card(id, X.ORGANS[id].sys, X.ORGANS[id].fact));
            b.appendChild(button('cta', T('Chạy tới ', 'Run to: ') + tx(X.ORGANS[to].name).toLowerCase(), function () { P.next(s); closeVeil(); paused = false; keys = {}; held = [{}, {}]; bits = []; squash = {}; slowmo = 0; dress(); jumpCam(); S.music(true); toast(tx(X.ORGANS[to].name) + T(': thêm 2 tim', ': 2 more hearts'), 1.6); }));
        });
    }
    function finish(good) {
        if (!inRound) return; running = false; paused = true; inRound = false; S.music(false); meet(); var solo = s.mode === 'solo', record = solo && s.score > kept.best && s.score > 0; if (solo) { kept.best = Math.max(kept.best, s.score); if (s.phase === 'over') kept.far = Math.max(kept.far, s.organ); } save(); G9K.roundEnd(solo ? s.score : undefined); FX.sound(good ? 'win' : 'lose'); if (record || good) FX.confetti(); setTimeout(function () { result(good, record); }, good ? 300 : 800);
    }
    function result(good, record) {
        $('hands0').hidden = $('hands1').hidden = true; sheet(function (b) {
            b.appendChild(el('h1', '', good ? T('Chip vượt qua cả sáu cơ quan!', 'Chip made it through all six organs!') : s.cleared ? T('Đã vượt ' + s.cleared + ' cơ quan', s.cleared + (s.cleared > 1 ? ' organs' : ' organ') + ' done') : T('Chip nghỉ một chút nhé', 'Chip takes a little rest'))); b.appendChild(el('span', 'big', num(s.score))); b.appendChild(el('p', 'from', s.mode === 'coop' ? T('Điểm chung của hai người', 'Your score together') : record ? T('Kỷ lục mới của bạn!', 'Your new record!') : T('Kỷ lục của bạn: ', 'Your record: ') + num(kept.best)));
            var row = el('div', 'saved'); P.ORGANS.forEach(function (o, i) { if (i >= s.from) row.appendChild(pic(o.id, 40, { ghost: i >= s.from + s.cleared })); }); b.appendChild(row); var st = el('div', 'stats'); [[num(s.pops), T('con tan thành ánh sáng', 'turned into light')], [String(s.best), T('chuỗi dài nhất', 'longest chain')], [clockText(Math.round(s.t)), T('thời gian', 'time')]].forEach(function (q) { var d = el('div'); d.appendChild(el('b', '', q[0])); d.appendChild(document.createTextNode(q[1])); st.appendChild(d); }); b.appendChild(st);
            var mets = Object.keys(s.met).filter(function (g) { return X.GERMS[g]; }), g = mets[kept.plays % Math.max(1, mets.length)] || 'pneumo'; b.appendChild(card(g, X.GERMS[g].name, X.GERMS[g].text, tx(X.GERMS[g].kind)));
            b.appendChild(button('cta go', T('Chơi lại', 'Play again'), function () { start(s.mode, s.from); })); b.appendChild(button('plain wide', T('Về màn đầu', 'Back to start'), home)); if (s.mode === 'solo') Chip(function () { return b.isConnected; }, 'result', { el: b, score: s.score, best: record ? undefined : kept.best, isRecord: record, won: s.cleared > 0 || undefined });
        });
    }

    // ─── Pages ───
    var onClose = null, onTurn = null;
    function closeVeil() { $('veil').hidden = true; $('veil').innerHTML = ''; onClose = onTurn = null; }
    function sheet(fill) { var v = $('veil'), b = el('div', 'sheet'); v.innerHTML = ''; onClose = onTurn = null; b.tabIndex = -1; v.appendChild(b); fill(b); v.hidden = false; $('toast').hidden = $('chipSays').hidden = true; b.focus({ preventScroll: true }); }
    /** A small picture: Chip at a run in one organ, its germs ahead. */
    function scene(id) {
        var k = document.createElement('canvas'), L = A.LAND[id], w = 540, h = 168, q = 2, z = 56, o = P.ORGANS.filter(function (n) { return n.id === id; })[0], germs = { lungs: ['flu', 'pneumo'], stomach: ['hpylori', 'salmonella'], kidneys: ['ecoli', 'proteus'], liver: ['hbv', 'klebsiella'], heart: ['dengue', 'staph'], brain: ['jev', 'meningo'] }[id]; void o; k.className = 'scene'; k.width = w * q; k.height = h * q; k.setAttribute('aria-hidden', 'true'); var d = k.getContext('2d'), g = d.createLinearGradient(0, 0, 0, h * q); L.sky.forEach(function (x, i) { g.addColorStop(i / 2, x); }); d.fillStyle = g; d.fillRect(0, 0, w * q, h * q);
        d.globalAlpha = 0.26; d.drawImage(A.backdrop(id, w * q, h * q * 0.95, z * q * 0.7, false), 0, 0); d.globalAlpha = 1; d.drawImage(A.backdrop(id, w * q * 1.1, h * q, z * q * 0.6, true), 0, 0); var land = A.ground(id, new Array(14).fill(0), 1, 11, z * q, 2); d.drawImage(land, -land.off, (h - 34) * q - A.UP * z * q); d.setTransform(q, 0, 0, q, 0, 0);
        function on(x, y, f) { d.save(); d.translate(x, y); f(); d.restore(); } on(150, h - 34, function () { A.runner(d, z * 0.98, { dir: 1, run: 3.35, vx: 6, vy: 0, ground: true, aim: 0.06, t: 0.4, dpr: q }); }); [0, 1, 2].forEach(function (i) { on(236 + i * 44, h - 76 - i * 3, function () { d.rotate(Math.PI / 2); A.draw(d, 'antibody', 30); }); }); on(396, 56, function () { A.draw(d, germs[0], 64, 'oops'); }); on(462, h - 64, function () { A.draw(d, germs[1], 74, 'sly'); }); on(62, h - 66, function () { A.draw(d, 'neutrophil', 58, 'happy'); }); return k;
    }
    function card(id, name, text, small, ghost) { var f = el('div', 'fact'), d = el('div'); f.appendChild(pic(id, 62, { ghost: ghost })); d.appendChild(el('b', '', tx(name))); if (small) d.appendChild(el('small', '', small)); d.appendChild(el('p', '', tx(text))); f.appendChild(d); return f; }
    function home() {
        running = false; paused = false; demo = true; s = P.create('solo', choice); mind = [{}, {}]; bits = []; slowmo = 0; S.music(false); $('top').hidden = $('hands0').hidden = $('hands1').hidden = true; layout(); jumpCam(); sheet(function (b) {
            var top = scene(P.ORGANS[choice].id); b.appendChild(top); b.appendChild(el('h1', '', tx(X.TITLE))); b.appendChild(el('p', 'sub', tx(X.HELLO))); var row = el('div', 'body'), from = el('p', 'from'); row.setAttribute('role', 'radiogroup'); row.setAttribute('aria-label', T('Chọn cơ quan', 'Choose an organ'));
            function show() { set(from, T('Bắt đầu từ: ', 'Start from: ') + tx(X.ORGANS[P.ORGANS[choice].id].name)); [].forEach.call(row.children, function (q, i) { q.setAttribute('aria-checked', String(i === choice)); }); }
            P.ORGANS.forEach(function (o, i) { var open = i <= kept.far, q = button('', undefined, function () { choice = i; s = P.create('solo', i); jumpCam(); var n = scene(o.id); top.replaceWith(n); top = n; show(); }); q.appendChild(pic(o.id, 44, { ghost: !open })); q.disabled = !open; q.setAttribute('role', 'radio'); q.setAttribute('aria-label', tx(X.ORGANS[o.id].name) + (open ? '' : T(', chưa tới', ', not reached yet'))); row.appendChild(q); }); show(); b.appendChild(row); b.appendChild(from);
            b.appendChild(button('cta', T('Chơi', 'Play'), function () { start('solo', choice); })); var two = el('div', 'two'); two.appendChild(button('plain pairB', T('2 người', '2 players'), pairPage)); two.appendChild(button('plain bookB', T('Sổ tay khoa học', 'Science notebook'), function () { book(home); })); b.appendChild(two); b.appendChild(el('p', 'fine', tx(X.SHORT)));
        });
    }
    function head(title, back) { var h = el('div', 'head'), b = button('round', '', back); b.innerHTML = CLOSE; b.setAttribute('aria-label', T('Đóng', 'Close')); h.appendChild(el('h1', '', title)); h.appendChild(b); onClose = back; return h; }
    function pairPage() {
        sheet(function (b) {
            b.appendChild(head(T('2 người cùng đội', '2 players, one team'), home)); b.appendChild(el('p', 'sub', T('Chung một máy, chung ' + (P.HEARTS + 2) + ' tim, chung điểm. Chip và Em Đậu chạy cạnh nhau.', 'One device, ' + (P.HEARTS + 2) + ' hearts to share, one score. Chip and little Đậu run side by side.'))); var k = el('div', 'keys');
            [['chip.svg', 'Chip', T('A D chạy, W nhảy, F bắn, E khiên', 'A D run, W jump, F shoot, E shield'), T('Nút ở nửa bên trái', 'Buttons on the left half')], ['friend.svg', T('Em Đậu', 'Đậu'), T('← → chạy, ↑ nhảy, Enter bắn, Shift phải khiên', '← → run, ↑ jump, Enter shoot, right Shift shield'), T('Nút ở nửa bên phải', 'Buttons on the right half')]].forEach(function (r) { var d = el('div'), q = el('span'), i = el('img'); i.src = r[0]; i.alt = ''; d.appendChild(i); q.appendChild(el('b', '', r[1])); q.appendChild(document.createTextNode(touch ? r[3] : r[2])); d.appendChild(q); k.appendChild(d); });
            b.appendChild(k); turnable(b, T('Bắt đầu', 'Start'), function () { start('coop', choice); }); b.appendChild(el('p', 'fine', T('Chơi hai người cho vui, không tính vào kỷ lục.', 'Two-player rounds are for fun and do not count for records.')));
        });
    }
    /** The main button of a two-player sheet: on a phone that stands it waits, with a line saying to turn the phone. */
    function turnable(b, label, go) {
        var note = el('p', 'turn', T('Xoay ngang điện thoại để đủ chỗ cho hai bộ nút.', 'Turn the phone on its side to make room for two sets of buttons.')), n = button('cta', label, go); note.setAttribute('role', 'status');
        onTurn = function () { note.hidden = !upright; n.disabled = upright; }; onTurn(); b.appendChild(note); b.appendChild(n);
    }
    function pause() { if (!running || paused || !inRound || s.phase !== 'play') return; paused = true; S.music(false); sheet(function (b) { b.appendChild(head(T('Tạm dừng', 'Paused'), resume)); if (!touch && s.mode === 'solo') b.appendChild(el('p', 'sub', T('A D hoặc ← → chạy · W, ↑ hoặc Space nhảy (bấm thêm để nhảy đôi) · J hoặc K bắn · E khiên · S nhảy xuống khỏi bệ', 'A D or ← → run · W, ↑ or Space jump (again for a double jump) · J or K shoot · E shield · S drop from a platform'))); if (s.mode === 'solo') b.appendChild(button('cta', T('Chơi tiếp', 'Keep playing'), resume)); else turnable(b, T('Chơi tiếp', 'Keep playing'), resume); b.appendChild(button('plain wide bookB', T('Sổ tay khoa học', 'Science notebook'), function () { book(function () { paused = false; pause(); }); })); b.appendChild(button('plain wide stopB', s.mode === 'solo' ? T('Dừng ở đây và ghi điểm', 'Stop here and keep the score') : T('Dừng ván này', 'Stop this round'), function () { closeVeil(); finish(false); })); }); }
    function resume() { closeVeil(); keys = {}; held.forEach(function (h) { Object.keys(h).forEach(function (k) { h[k] = false; }); }); last = 0; paused = false; S.music(true, !!s.boss); }
    function book(back) {
        meet(); sheet(function (b) {
            b.appendChild(head(T('Sổ tay khoa học', 'Science notebook'), back)); b.appendChild(el('p', 'fine', tx(X.FINE))); b.appendChild(el('h2', '', T('Sáu hệ cơ quan', 'Six organ systems'))); P.ORGANS.forEach(function (o) { var t = X.ORGANS[o.id]; b.appendChild(card(o.id, t.name, [t.fact[0] + ' ' + t.game[0], t.fact[1] + ' ' + t.game[1]], tx(t.sys))); });
            b.appendChild(el('h2', '', T('Kháng thể và bạch cầu', 'Antibodies and white cells'))); Object.keys(X.TEAM).forEach(function (id) { b.appendChild(card(id, X.TEAM[id].name, X.TEAM[id].text)); });
            b.appendChild(el('h2', '', T('Vi khuẩn và virus có thật', 'Real bacteria and viruses'))); Object.keys(X.GERMS).forEach(function (id) { b.appendChild(kept.met[id] ? card(id, X.GERMS[id].name, X.GERMS[id].text, tx(X.GERMS[id].kind)) : card(id, ['Chưa gặp', 'Not met yet'], ['Gặp trong game thì trang này mở ra.', 'Meet it in the game to open this page.'], null, true)); });
            b.appendChild(el('h2', '', T('Các nhà khoa học đã thấy', 'What scientists saw'))); var y = el('div', 'years'); X.HISTORY.forEach(function (h) { y.appendChild(el('b', '', h[0])); y.appendChild(el('span', '', tx(h[1]))); }); b.appendChild(y);
        });
    }

    // ─── The clock ───
    var last = 0, left = 0, slow = 0, STEP = 1 / 60;
    function frame(now) {
        requestAnimationFrame(frame); if (document.hidden) { last = 0; return; } var dt = last ? Math.min(0.05, (now - last) / 1000) : 0, gap = last ? now - last : 0; last = now; if (gap > 30 && quality > 0.55) { if (++slow > 50) { slow = 0; quality -= 0.2; layout(); } } else if (slow > 0) slow -= 0.5; if (slowmo > 0) { slowmo = Math.max(0.001, slowmo - dt * 0.9); dt *= 0.45; }
        if (upright && running && !paused && s.mode !== 'solo') pause();
        if (demo || (running && !paused)) { left += dt; while (left >= STEP) { left -= STEP; events(P.step(s, STEP, demo ? s.runners.map(function (p, i) { return P.bot(s, i, 0.7, mind[i]); }) : inputs())); if (s.phase !== 'play') { left = 0; break; } } if (demo && s.phase !== 'play') { s = P.create('solo', choice); jumpCam(); } follow(dt); }
        draw(dt); if (running) tick(dt);
    }
    document.addEventListener('visibilitychange', function () { if (document.hidden) { keys = {}; pause(); } });
    $('bPause').innerHTML = PAUSE; $('bPause').setAttribute('aria-label', T('Tạm dừng', 'Pause')); $('bPause').onclick = function () { FX.sound('tap'); pause(); }; FX.soundButton($('soundSlot')); document.title = tx(X.TITLE); view.setAttribute('role', 'img'); view.setAttribute('aria-label', T('Chip chạy và nhảy trong cơ thể', 'Chip runs and jumps inside the body'));
    window.ChipRunnerNow = { state: function () { return s; }, dress: function () { dress(); jumpCam(); }, go: function (n) { while (s.organ < n) { s.phase = 'clear'; P.next(s); s.cleared++; } dress(); jumpCam(); }, view: function () { return { u: u, playH: playH, zoom: zoom }; } }; // read by the tests and the picture tool only
    home(); requestAnimationFrame(frame); G9K.ready();
})();
