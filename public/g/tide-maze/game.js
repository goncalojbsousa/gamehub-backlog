/** Chip Và Con Nước · the screen: map, hands, pages, one round = one trip of three tides (docs/nghiep-vu/130-g-chip-me-cung.md). */
(function () {
    'use strict';
    var C = Tide, X = TideText, N = GameNotes, A = TideArt, S = TideSound, $ = function (id) { return document.getElementById(id); };
    var reduce = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches), view = $('view'), c = view.getContext('2d'), under = $('land'), low = under.getContext('2d', { alpha: false }), veil = $('veil'), wave = $('wave'), bagEl = $('bag');
    function tx(p) { return T(p[0], p[1]); } function ui(k) { return tx(X.UI[k]); }
    function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; if (tag === 'button') e.type = 'button'; return e; }
    function button(cls, text, fn) { var b = el('button', cls, text); b.onclick = function () { FX.sound('tap'); fn(); }; return b; }
    function put(box) { for (var i = 1; i < arguments.length; i++) if (arguments[i]) box.appendChild(arguments[i]); return box; }
    var ICON = { pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14"/></svg>', close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>' };

    // ── The map on the screen: upright on a phone, turned on a wide screen. The same steps either way. ──
    var W = 0, H = 0, dpr = 1, sharp = 2, s = 40, ox = 0, oy = 0, wide = false, sheets = null, landKey = '', face = new Image(), map = null;
    function px(cell, next, p) { var x = cell % C.W, y = Math.floor(cell / C.W); if (next >= 0) { x += (next % C.W - x) * p; y += (Math.floor(next / C.W) - y) * p; } return wide ? { x: ox + (y + 0.5) * s, y: oy + (x + 0.5) * s } : { x: ox + (x + 0.5) * s, y: oy + (y + 0.5) * s }; }
    /** A way on the screen (0 up, 1 right, 2 down, 3 left) and the same way on the map. Turning swaps x and y, so it is its own inverse. */
    function turned(d) { return wide ? 3 - d : d; }
    function layout() {
        W = innerWidth; H = innerHeight; dpr = Math.min(sharp, window.devicePixelRatio || 1); view.width = Math.round(W * dpr); view.height = Math.round(H * dpr); under.width = view.width; under.height = view.height; wide = W > H * 1.05;
        var side = H <= 460 && W >= 560, top = side ? 60 : 64, a = { x: 4, y: top, w: W - 8 - (side ? 140 : 0), h: H - top - (side ? 6 : 72) }, cw = wide ? C.H : C.W, ch = wide ? C.W : C.H;
        s = Math.min(a.w / cw, a.h / ch, 92); ox = a.x + (a.w - s * cw) / 2; oy = a.y + (a.h - s * ch) / 2; sheets = null; landKey = '';
        [wave, bagEl].forEach(function (v) { v.width = Math.round(v.clientWidth * dpr); v.height = Math.round(v.clientHeight * dpr); }); shown = {};
    }
    function sheet(paint) { var v = document.createElement('canvas'); v.width = view.width; v.height = view.height; var q = v.getContext('2d'); q.setTransform(dpr, 0, 0, dpr, 0, 0); paint(q); return v; }
    /** Water, four bands of ground, trees: painted once for a map and a screen. */
    function paintSheets() {
        var land = [null]; for (var k = 1; k <= 4; k++) land.push(sheet(function (q) {
            var links = [], spots = []; for (var i = 0; i < C.N; i++) if (map.h[i] >= k) { var p = px(i, -1, 0); spots.push([p.x, p.y, i % C.W % 2 === 0 && Math.floor(i / C.W) % 2 === 0]); C.around(map, i).forEach(function (n) { if (n > i && map.h[n] >= k) { var o = px(n, -1, 0); links.push([p.x, p.y, o.x, o.y]); } }); } A.ground(q, k, links, spots, s);
        }));
        sheets = { sea: sheet(function (q) { A.sea(q, W, H, s); }), land: land, top: sheet(function (q) {
            var list = [], cols = wide ? C.H : C.W, rows = wide ? C.W : C.H; for (var i = 0; i < C.N; i++) if (map.kind[i] === 'tree') { var p = px(i, -1, 0); list.push([p.x, p.y, i]); }
            // the forest goes on past the edge of the map
            for (var y = -Math.ceil(oy / s) - 1; y < H / s + 1; y++) for (var x = -Math.ceil(ox / s) - 1; x < W / s + 1; x++) if ((x < -0.5 || x >= cols || y < 0 || y >= rows) && A.noise(x * 31 + y * 17) < 0.72) { var g = 0.25; list.push([ox + (x + 0.5) * s + (x < 0 ? -g : x >= cols ? g : 0) * s, oy + (y + 0.5) * s + (y < 0 ? -g : y >= rows ? g : 0) * s, 200 + x * 31 + y * 17]); }
            list.sort(function (a, b) { return a[1] - b[1]; }).forEach(function (t) { A.tree(q, t[0], t[1], s, t[2]); }); map.huts.forEach(function (m) { var p = px(m, -1, 0); A.hut(q, p.x, p.y, s * 1.12); });
        }) };
    }

    // ── The trip being played ──
    var g = null, ref = null, running = false, inRound = false, last = 0, acc = 0, clock = 0, lookAt = 0, told = 0, toastAt = 0, shown = {}, facing = 2, stepAt = 0, slow = 0, coach = null, lastRef = null;
    var skip = [];
    function open(r) {
        leave(); ref = lastRef = r; map = C.map(r.seed); g = C.play(map); sheets = null; landKey = ''; shown = {}; acc = 0; lookAt = 0; told = r.kind === 'code' ? 3 : told; facing = 2; keys = []; finger = null; closePage(); $('play').hidden = false; layout(); hush();
        skip = []; for (var i = 0; i < C.N && skip.length < 3; i++) { var q = (i * 37 + 11) % C.N; if (map.h[q] === 1 && q % C.W % 2 === 0 && Math.floor(q / C.W) % 2 === 0) skip.push(q); }
        running = true; inRound = true; G9K.roundStart(); S.music(true); if (told < 1) { toast(tx(X.FIRST[0]), 9); told = 1; } else toast(tx(X.TIDES[0]), 2.5);
    }
    function leave() { if (inRound) { inRound = false; G9K.roundEnd(); } running = false; S.music(false); hush(); }
    function hush() { if (coach) coach.hide(); $('toast').hidden = true; toastAt = 0; }
    function toast(text, sec) { var t = $('toast'); t.textContent = text; t.hidden = true; void t.offsetWidth; t.hidden = false; toastAt = clock + (sec || 2.4); }

    function news(e) {
        var p = e.cell === undefined ? { x: W / 2, y: H / 2 } : px(e.cell, -1, 0);
        if (e.k === 'pick') { S.play(e.kind === 'seed' ? 'seed' : 'pick'); FX.burst(p.x, p.y, e.kind === 'seed' ? '#8bd450' : '#ffffff', 7); if (told === 1) { told = 2; toast(tx(X.FIRST[1]), 6); } else if (e.kind === 'seed' && !shown.seedTold) { shown.seedTold = true; toast(tx(X.SAY.seed), 3.5); } }
        else if (e.k === 'full') toast(tx(X.SAY.full));
        else if (e.k === 'drop') { S.play('drop'); FX.float(p.x, p.y - s * 0.5, '+' + num(e.n), '#ffd166', 26); FX.burst(p.x, p.y, '#ffd166', 8 + e.count * 3); coach.learn('stilt-roots'); }
        else if (e.k === 'plant') { S.play('plant'); FX.float(p.x, p.y - s * 0.4, '+' + e.n, '#b6f09c', 24); FX.burst(p.x, p.y, '#6bb35b', 14); coach.learn('seed-on-tree'); }
        else if (e.k === 'safe') { S.play('safe'); FX.float(p.x, p.y - s * 0.7, '+' + e.n, '#bff3f7', 24); coach.good('caught'); }
        else if (e.k === 'tide') { S.play('tide'); toast(tx(X.TIDES[e.n]), 3); }
        else if (e.k === 'caught') { S.play('splash'); FX.burst(p.x, p.y, '#dff8f8', 18); FX.shake($('field')); if (!coach.miss('caught', { note: 'two-tides', say: function (n) { return tx(n % 2 ? X.ASK.caught2 : X.ASK.caught); } })) toast(tx(X.SAY.caught), 3); }
        else if (e.k === 'over') finish();
    }

    // ── Hands: tap a place, drag or flick to steer, or the arrow keys ──
    var keys = [], finger = null;
    var KEY = { ArrowUp: 0, KeyW: 0, ArrowRight: 1, KeyD: 1, ArrowDown: 2, KeyS: 2, ArrowLeft: 3, KeyA: 3 };
    function steer(d) { if (!g || g.raft) return; g.path = []; g.want = d < 0 ? -1 : turned(d); }
    function cellAt(x, y) { var u = (x - ox) / s - 0.5, v = (y - oy) / s - 0.5, best = -1, near = 1.3; for (var i = 0; i < C.N; i++) if (map.h[i] > 0) { var a = wide ? Math.floor(i / C.W) : i % C.W, b = wide ? i % C.W : Math.floor(i / C.W), q = Math.sqrt((a - u) * (a - u) + (b - v) * (b - v)); if (q < near) { near = q; best = i; } } return best; }
    function walkTo(cell) { if (cell < 0 || !g || g.raft) return; if (!C.go(g, cell)) { toast(tx(X.SAY.wet), 1.6); FX.sound('bad'); } }
    view.addEventListener('pointerdown', function (e) { if (!running || !veil.hidden) return; e.preventDefault(); finger = { id: e.pointerId, x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, at: performance.now(), d: -1 }; try { view.setPointerCapture(e.pointerId); } catch (x) { /* a finger made by a test */ } });
    view.addEventListener('pointermove', function (e) {
        if (!finger || finger.id !== e.pointerId || !running) return; var dx = e.clientX - finger.x, dy = e.clientY - finger.y, far = Math.max(Math.abs(dx), Math.abs(dy)); if (far < 16) return;
        var d = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : (dy > 0 ? 2 : 0); if (d !== finger.d) { finger.d = d; steer(d); } finger.x = e.clientX; finger.y = e.clientY;
    });
    function off(e) {
        if (!finger || finger.id !== e.pointerId) return; var f = finger; finger = null; if (!running) return;
        if (f.d < 0) { if (e.type === 'pointerup') walkTo(cellAt(f.sx, f.sy)); return; }
        steer(-1); if (performance.now() - f.at < 260 && !g.raft) { var from = g.next >= 0 ? g.next : g.cell, d = turned(f.d), way = []; for (var i = 0; i < 2; i++) { var n = C.beside({ map: g.map, t: g.t, cell: from }, d); if (n < 0) break; way.push(n); from = n; } g.path = way; } // a flick goes to the next clearing
    }
    view.addEventListener('pointerup', off); view.addEventListener('pointercancel', off); view.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    addEventListener('keydown', function (e) {
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        if (e.key === 'Escape') { if (!veil.hidden) { var x = veil.querySelector('[data-close]'); if (x) x.click(); } else if (running) pause(); return; }
        if (!running || !veil.hidden) return; if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) look(); return; } if (KEY[e.code] === undefined) return; e.preventDefault(); var d = KEY[e.code]; if (keys.indexOf(d) < 0) keys.push(d); steer(keys[keys.length - 1]);
    });
    addEventListener('keyup', function (e) { var d = KEY[e.code], i = keys.indexOf(d); if (d === undefined || i < 0) return; keys.splice(i, 1); if (running) steer(keys.length ? keys[keys.length - 1] : -1); });
    addEventListener('blur', function () { keys = []; finger = null; if (g) g.want = -1; });
    function look() { if (!running) return; lookAt = lookAt > clock ? 0 : clock + 4; S.play('look'); }
    $('bLook').textContent = ui('look'); $('bLook').onclick = look; $('bPause').innerHTML = ICON.pause; $('bPause').setAttribute('aria-label', ui('home')); $('bPause').onclick = pause;
    document.addEventListener('visibilitychange', function () { if (document.hidden && running) pause(); });

    // ── Painting ──
    function sunk(k, t) { var q = (C.level(t) - k + 0.22) / 0.27; return k === 4 ? 0 : Math.max(0, Math.min(1, q)); }
    /** Water, ground, trees and what lies still: a sheet of its own, painted again only when one of them changes. */
    function ground(t) {
        var i, p, wetness = [0], key = map.seed + '|'; for (i = 1; i <= 4; i++) { wetness.push(Math.round(sunk(i, t) * 10) / 10); key += wetness[i] + ','; }
        if (g) { key += g.spots.join() + '|'; g.items.forEach(function (it, k) { if (it.state === 'lie') key += k + '.' + it.cell + ','; }); } if (key === landKey) return; landKey = key; if (!sheets) paintSheets();
        low.setTransform(1, 0, 0, 1, 0, 0); low.drawImage(sheets.sea, 0, 0); for (i = 1; i <= 4; i++) { low.globalAlpha = 1 - 0.8 * wetness[i]; low.drawImage(sheets.land[i], 0, 0); } low.globalAlpha = 1; low.drawImage(sheets.top, 0, 0); low.setTransform(dpr, 0, 0, dpr, 0, 0);
        map.spots.forEach(function (m, k) { p = px(m, -1, 0); if (g && g.spots[k]) { A.young(low, p.x, p.y, s, false); return; } low.globalAlpha = wetness[map.h[m]] > 0.5 ? 0.35 : 1; A.young(low, p.x, p.y, s, true); low.globalAlpha = 1; });
        if (g) g.items.forEach(function (it) { if (it.state === 'lie') { p = px(it.cell, -1, 0); low.fillStyle = 'rgba(8,40,48,.22)'; A.oval(low, p.x, p.y + s * 0.2, s * 0.2, s * 0.07); low.fill(); A.item(low, it.kind, it.look, p.x, p.y, s * 0.82); } });
    }
    function paint() {
        if (!map) return; var t = g ? g.t : 0, i, p, bob = reduce ? 0 : Math.sin(clock * 2.2); ground(t); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
        if (!reduce) { c.strokeStyle = 'rgba(228,248,244,.3)'; c.lineWidth = s * 0.05; c.lineCap = 'round'; for (i = 0; i < 8; i++) { var gx = A.noise(i + 40) * W, gy = (A.noise(i + 80) * H + clock * 7) % H, a = Math.sin(clock * 0.8 + i * 2); if (a <= 0) continue; c.globalAlpha = a; c.beginPath(); c.moveTo(gx - s * 0.25, gy); c.quadraticCurveTo(gx, gy - s * 0.1, gx + s * 0.25, gy); c.stroke(); } c.globalAlpha = 1; }
        for (i = 0; i < C.N; i++) { // foam where the water comes next, and the answer to "Where will it flood?"
            var h = map.h[i]; if (!h || h === 4) continue; p = px(i, -1, 0); var dry = !C.wet(h, t);
            if (dry && g && lookAt > clock && soon(h, t, 10)) { c.fillStyle = 'rgba(31,122,140,.42)'; A.dot(c, p.x, p.y, s * 0.4); c.fill(); c.strokeStyle = '#e4f8f4'; c.lineWidth = s * 0.055; c.beginPath(); for (var w = -1; w <= 1; w += 2) { c.moveTo(p.x - s * 0.2, p.y + w * s * 0.09); c.quadraticCurveTo(p.x - s * 0.1, p.y + w * s * 0.09 - s * 0.09, p.x, p.y + w * s * 0.09); c.quadraticCurveTo(p.x + s * 0.1, p.y + w * s * 0.09 + s * 0.09, p.x + s * 0.2, p.y + w * s * 0.09); } c.stroke(); }
            if (dry && soon(h, t, 3)) for (var j = 0; j < 4; j++) { var u = (clock * 0.9 + A.noise(i * 4 + j)) % 1; c.globalAlpha = (1 - u) * 0.95; c.strokeStyle = '#fff'; c.lineWidth = s * 0.035; A.dot(c, p.x + (A.noise(i + j * 13) - 0.5) * s * 0.7, p.y + (A.noise(i * 3 + j) - 0.5) * s * 0.7, s * (0.04 + u * 0.09)); c.stroke(); } c.globalAlpha = 1;
        }
        skip.forEach(function (m, k) { if (!C.wet(map.h[m], t)) { p = px(m, -1, 0); A.skipper(c, p.x + s * 0.3, p.y + s * 0.3, s * 0.85, reduce ? 0 : clock + k * 2, k % 2); } });
        if (g && g.path.length) { var o = px(g.cell, g.next, g.p), pts = [o.x, o.y]; if (g.next >= 0) { p = px(g.next, -1, 0); pts.push(p.x, p.y); } g.path.forEach(function (m) { p = px(m, -1, 0); pts.push(p.x, p.y); }); A.line(c, pts, s * 0.13, 'rgba(18,51,59,.35)'); A.line(c, pts, s * 0.075, '#fffbe8'); A.dot(c, p.x, p.y, s * 0.16); c.strokeStyle = '#fffbe8'; c.lineWidth = s * 0.06; c.stroke(); }
        if (g) g.items.forEach(function (it, k) {
            if (it.state === 'float') { var a = px(it.from, -1, 0), b = px(it.to, -1, 0), q = it.p * it.p * (3 - 2 * it.p), x = a.x + (b.x - a.x) * q, y = a.y + (b.y - a.y) * q; c.strokeStyle = 'rgba(228,248,244,.7)'; c.lineWidth = s * 0.04; A.oval(c, x, y + s * 0.12, s * (0.27 + bob * 0.02), s * 0.11); c.stroke(); A.item(c, it.kind, it.look, x, y + (reduce ? 0 : Math.sin(clock * 3 + k) * s * 0.04), s * 0.7); }
        });
        if (g && told === 1 && g.trash === 0 && !g.bag.length) { var d = C.far(map, g.cell), best = null; g.items.forEach(function (it) { if (it.state === 'lie' && it.kind === 'trash' && (!best || d[it.cell] < d[best.cell])) best = it; }); if (best) { p = px(best.cell, -1, 0); var lift = s * (0.62 + bob * 0.07); c.fillStyle = '#ffd166'; c.strokeStyle = A.INK; c.lineWidth = s * 0.05; c.beginPath(); c.moveTo(p.x, p.y - lift + s * 0.3); c.lineTo(p.x - s * 0.22, p.y - lift); c.lineTo(p.x - s * 0.08, p.y - lift); c.lineTo(p.x - s * 0.08, p.y - lift - s * 0.25); c.lineTo(p.x + s * 0.08, p.y - lift - s * 0.25); c.lineTo(p.x + s * 0.08, p.y - lift); c.lineTo(p.x + s * 0.22, p.y - lift); c.closePath(); c.fill(); c.stroke(); } }
        if (g) { if (g.raft) { var f = px(g.from, g.fromNext === undefined ? -1 : g.fromNext, g.fromP || 0), z = px(g.home, -1, 0), r = 1 - g.raft / C.AWAY; r = r * r * (3 - 2 * r); A.raft(c, face, f.x + (z.x - f.x) * r, f.y + (z.y - f.y) * r, s * 1.15, reduce ? 0 : clock); } else { p = px(g.cell, g.next, g.p); if (g.next >= 0) facing = turned(g.dir); A.chip(c, face, p.x, p.y - s * 0.06, s * 1.12, facing, g.next >= 0 && !reduce ? clock * 2.6 : 0, g.bag.length); } }
    }
    function soon(h, t, sec) { if (C.wet(h, t)) return false; for (var q = 0.5; q <= sec; q += 0.5) if (C.wet(h, t + q)) return true; return false; }
    /** The tide of the whole trip: a curve, the three heights that go under, and where we are now. */
    function gauge() {
        var q = wave.getContext('2d'), w = wave.width / dpr, h = wave.height / dpr, all = C.TIDE * C.TIDES, i, Y = function (l) { return h - 5 - (l / 4) * (h - 11); }; if (w < 10) return; q.setTransform(dpr, 0, 0, dpr, 0, 0); q.clearRect(0, 0, w, h);
        for (i = 1; i < 4; i++) { q.strokeStyle = A.LAND[i][1]; q.lineWidth = 2; q.globalAlpha = 0.75; q.beginPath(); q.moveTo(0, Y(i)); q.lineTo(w, Y(i)); q.stroke(); } q.globalAlpha = 1;
        function curve(to) { q.beginPath(); q.moveTo(0, h); for (var x = 0; x <= to; x += 2) q.lineTo(x, Y(C.level(x / w * all))); q.lineTo(to, h); q.closePath(); } q.fillStyle = 'rgba(31,122,140,.28)'; curve(w); q.fill(); var now = g.t / all * w; q.fillStyle = '#1f7a8c'; curve(now); q.fill();
        q.fillStyle = '#f97316'; q.strokeStyle = A.INK; q.lineWidth = 2.5; q.beginPath(); q.arc(Math.max(7, Math.min(w - 7, now)), Math.max(8, Y(C.level(g.t))), 6, 0, 6.2832); q.fill(); q.stroke();
    }
    function basket() {
        var q = bagEl.getContext('2d'), w = bagEl.width / dpr, h = bagEl.height / dpr, rows = h > 70 ? 2 : 1, per = C.BASKET / rows, z = Math.min((w - 12) / per, (h - 6) / rows); q.setTransform(dpr, 0, 0, dpr, 0, 0); q.clearRect(0, 0, w, h);
        for (var i = 0; i < C.BASKET; i++) { var x = (w - z * per) / 2 + (i % per + 0.5) * z, y = (h - z * rows) / 2 + (Math.floor(i / per) + 0.5) * z, it = g.items[g.bag[i]]; q.fillStyle = it ? '#fff7ed' : 'rgba(255,255,255,.1)'; A.dot(q, x, y, z * 0.42); q.fill(); if (it) A.item(q, it.kind, it.look, x, y, z * 0.95); }
        bagEl.setAttribute('aria-label', T('Giỏ có ' + g.bag.length + ' trên ' + C.BASKET + ' món', 'Basket: ' + g.bag.length + ' of ' + C.BASKET));
    }
    function hud() {
        if (shown.score !== g.score) { shown.score = g.score; $('score').textContent = num(g.score); } var n = Math.min(C.TIDES, Math.floor(g.t / C.TIDE) + 1); if (shown.n !== n) { shown.n = n; $('which').textContent = ui('tide') + ' ' + n + '/' + C.TIDES; }
        var bag = g.bag.join(); if (shown.bag !== bag) { shown.bag = bag; basket(); } var tick = Math.floor(g.t * 5); if (shown.tick !== tick) { shown.tick = tick; gauge(); } var on = lookAt > clock; if (shown.look !== on) { shown.look = on; $('bLook').setAttribute('aria-pressed', String(on)); }
        if (toastAt && clock > toastAt) { toastAt = 0; $('toast').hidden = true; } if (told === 2 && C.level(g.t) > 0.85) { told = 3; toast(tx(X.FIRST[2]), 5); }
    }
    function frame(now) {
        requestAnimationFrame(frame); var ms = now - last; last = now; if (document.hidden) return; var dt = Math.min(0.1, ms / 1000); if (!running && veil.hidden === false && !veil.classList.contains('clear')) return; clock += dt;
        if (running) { acc += dt; while (acc >= C.STEP && running) { acc -= C.STEP; C.step(g); g.news.forEach(news); } if (g.next >= 0 && clock > stepAt) { stepAt = clock + 0.19; S.play('step'); } hud(); }
        paint(); if (running && ms < 200) { slow = Math.max(0, slow + (ms > 27 ? 1 : -0.6)); if (slow > 50 && sharp > 1) { slow = 0; sharp = sharp > 1.5 ? 1.5 : 1; layout(); } } // a slow machine gets a softer picture first
    }

    // ── Pages ──
    function page(box, clear) { veil.textContent = ''; veil.className = 'veil' + (clear ? ' clear' : ''); veil.appendChild(box); veil.hidden = false; box.tabIndex = -1; box.focus({ preventScroll: true }); }
    function closePage() { veil.hidden = true; veil.textContent = ''; }
    function head(title, shut) { var x = button('round', '', shut); x.innerHTML = ICON.close; x.setAttribute('aria-label', ui('close')); x.setAttribute('data-close', ''); return put(el('div', 'head'), el('h1', '', title), x); }
    function today() { return C.daySeed(C.dayOf(Date.now())); }
    function shared() { open({ kind: 'shared', seed: C.COMMON }); } function daily() { open({ kind: 'day', seed: today() }); }
    function home() {
        leave(); g = null; map = C.map(C.COMMON); $('play').hidden = true; layout(); var b = el('div', 'start'), cta = button('cta', ui('shared'), shared); cta.appendChild(el('small', '', ui('sharedSub')));
        page(put(b, el('h1', '', tx(X.TITLE)), el('p', 'sub', tx(X.SUB)), cta, put(el('div', 'tiles'), button('tile day', ui('day'), daily), button('tile', ui('code'), typeCode), button('tile', ui('book'), function () { book(home); })), el('p', 'keys', ui('keys'))), true);
    }
    function pause() { if (!running) return; running = false; keys = []; finger = null; g.want = -1; S.music(false); var on = function () { closePage(); running = true; last = performance.now(); S.music(true); }; page(put(el('div', 'sheet'), head(ui('pause'), on), el('p', 'sub', ui('pauseSub')), button('cta', ui('go'), on), put(el('div', 'two'), button('plain', ui('book'), function () { book(function () { closePage(); running = true; pause(); }); }), button('plain', ui('leave'), home)))); }
    function finish() {
        running = false; S.music(false); var counts = ref.kind !== 'code', pts = g.score; inRound = false; if (counts) G9K.roundEnd(pts); else G9K.roundEnd(); hush(); coach.learn('can-gio'); if (g.safe.filter(Boolean).length === C.TIDES) coach.learn('fish-on-land'); S.play('end'); FX.confetti();
        var box = el('div', 'sheet result'), big = el('p', 'big', num(pts)), stat = function (n, k) { return put(el('div'), el('b', '', n), document.createTextNode(ui(k))); }, code = C.code(ref.seed), copy = button('', ui('copy'), function () { var ok = function () { copy.textContent = ui('copied'); }; if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(code).then(ok, function () { pickText(tag); }); else pickText(tag); }), tag = el('b', '', code), says = el('div', 'says');
        put(box, el('h1', '', ui('done')), big, counts ? null : el('p', 'sub', ui('noRecord')), put(el('div', 'stats'), stat(g.trash + '/' + trashOf(), 'trash'), stat(g.plants + '/' + map.spots.length, 'trees'), stat(g.safe.filter(Boolean).length + '/' + C.TIDES, 'safe')), says, button('cta', ui('again'), function () { open(lastRef); }), put(el('div', 'code'), document.createTextNode(ui('mapCode')), tag, copy), put(el('div', 'two'), button('plain', ui('book'), function () { book(function () { page(box); }); }), button('plain', ui('menu'), home)), el('p', 'sub', ui('care'))); page(box);
        Chip(function () { return box.isConnected; }, 'result', { el: says, score: pts, key: 'tide-maze-' + ref.kind, won: true, say: counts ? undefined : function () { return tx(X.MOTTO[pts % X.MOTTO.length]); } });
    }
    function trashOf() { return map.items.filter(function (i) { return i.kind === 'trash'; }).length; }
    function pickText(node) { var r = document.createRange(); r.selectNodeContents(node); var q = getSelection(); q.removeAllRanges(); q.addRange(r); }
    function typeCode() {
        var box = el('div', 'sheet'), inp = el('input', 'type'), bad = el('p', 'bad', ''), start = function () { var n = C.decode(inp.value); if (n < 0) { bad.textContent = ui('codeBad'); FX.shake(inp); return; } open({ kind: 'code', seed: n }); };
        inp.maxLength = 9; inp.autocomplete = 'off'; inp.spellcheck = false; inp.setAttribute('autocapitalize', 'characters'); inp.setAttribute('aria-label', ui('mapCode')); inp.oninput = function () { bad.textContent = ''; }; inp.onkeydown = function (e) { if (e.key === 'Enter') start(); }; bad.setAttribute('role', 'alert');
        page(put(box, head(ui('code'), home), el('p', 'sub', ui('codeSub')), inp, bad, button('cta', ui('codeGo'), start), button('plain', ui('fresh'), function () { open({ kind: 'code', seed: Math.floor(Math.random() * C.MAX) }); })));
    }
    function book(back) {
        var seen = coach.noted(), pages = el('div', 'pages'), tips = el('div', 'pages'); Object.keys(N.found).forEach(function (id) { var n = N.found[id], got = seen.indexOf(id) >= 0, p = el('div', 'page' + (got ? '' : ' shut')); p.setAttribute('data-note', id); put(pages, put(p, el('b', '', tx(n.title)), document.createTextNode(got ? tx(n.text) : ui('locked')))); });
        Object.keys(N.tips).forEach(function (id) { if (seen.indexOf(id) >= 0) { var n = N.tips[id], p = el('div', 'page'); p.setAttribute('data-note', id); put(tips, put(p, el('b', '', tx(n.title)), document.createTextNode(tx(n.text)))); } });
        page(put(el('div', 'sheet book'), head(ui('book'), back), pages, el('h2', '', ui('tips')), tips.children.length ? tips : el('p', 'sub', ui('noTips')), el('p', 'sub', ui('care'))));
    }

    coach = ChipCoach({ game: 'tide-maze', notes: { 'two-tides': N.tips['two-tides'], 'can-gio': N.found['can-gio'], 'seed-on-tree': N.found['seed-on-tree'], 'stilt-roots': N.found['stilt-roots'], 'fish-on-land': N.found['fish-on-land'] }, slot: $('coach'), quiet: function () { return !running; } });
    FX.soundButton($('soundSlot')); document.title = tx(X.TITLE); face.src = 'chip.svg'; addEventListener('resize', layout);
    home(); requestAnimationFrame(function (t) { last = t; frame(t); G9K.ready(); });
    window.TideGame = { state: function () { return { t: g ? g.t : 0, score: g ? g.score : 0, cell: g ? g.cell : -1, bag: g ? g.bag.length : 0, raft: g ? g.raft : 0, running: running, wide: wide, kind: ref && ref.kind }; }, point: function (cell) { var p = px(cell, -1, 0); return [p.x, p.y]; }, trip: function () { return g; } };
})();
