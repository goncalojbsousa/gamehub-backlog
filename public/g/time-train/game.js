/** Đoàn Tàu Thời Gian · screens, dragging, the moving train, rounds (docs/nghiep-vu/110-doan-tau-thoi-gian.md). Game9K's own code. */
// The player's save comes first (docs/nghiep-vu/100-ban-luu-toan-cuc.md): opened again, the train stands where they left it.
G9K.load({ old: 'g9k_time_train_v1', progress: TrainCore.reached, round: ['now'], show: TrainCore.label }).then(function (saved) {
    'use strict';
    var C = TrainCore, D = TrainFacts, F = D.FACTS, X = TrainText, A = TrainArt, N = GameNotes;
    var still = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    function $(id) { return document.getElementById(id); }
    function tx(p) { return T(p[0], p[1]); }
    function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
    function html(tag, cls, s) { var e = el(tag, cls); e.innerHTML = s; return e; }
    function button(cls, text, fn) { var b = el('button', cls, text); b.type = 'button'; b.onclick = function () { FX.sound('tap'); fn(); }; return b; }
    function put(parent) { for (var i = 1; i < arguments.length; i++) if (arguments[i]) parent.appendChild(arguments[i]); return parent; }
    function ico(path) { return '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">' + path + '</svg>'; }
    var HOME = ico('<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>'), CLOSE = ico('<path d="M6 6l12 12M18 6L6 18"/>'), BULB = ico('<path d="M9 18h6M10 21h4M8 14a6 6 0 1 1 8 0l-1 2H9z"/>'), NEXT = ico('<path d="M5 12h13M12 5l7 7-7 7"/>'), MORE = ico('<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>'), PLUS = ico('<path d="M12 5v14M5 12h14"/>'), LAMP = '<svg viewBox="0 0 24 30" aria-hidden="true"><path d="M8 7q0-5 4-5t4 5" fill="none" stroke="#ffe6a6" stroke-width="2.4"/><path d="M4 7h16l-2 5H6z" fill="#e5533d"/><rect class="glow" x="6" y="12" width="12" height="13" rx="1"/><path d="M4 25h16v5H4z" fill="#e5533d"/></svg>';
    function star(on) { return '<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M30 5l7.6 16 17.4 2.3-12.7 12.1 3.2 17.3L30 44.2 14.5 52.7l3.2-17.3L5 23.3 22.4 21z" fill="' + (on ? '#f6b73c' : '#e6dcc8') + '" stroke="' + (on ? '#2b2350' : '#c9bda3') + '" stroke-width="3.5" stroke-linejoin="round"/></svg>'; }
    function yearText(f) { var y = f.y < 0 ? -f.y + T(' TCN', ' BC') : String(f.y); return (f.about ? '~' : '') + y; }

    // ─── What is kept: with the player, by Game9K's page; TrainCore.clean says what is in it ───
    var kept = C.clean(saved), seen = false;
    /** Two players on one device are not kept half way: the trip belongs to nobody's account. A trip only looked at does not push out one half done. */
    function save(restart) { if (g && !over && g.ref.mode !== 'two' && (g.log.length || g.hinted || !(kept.now && (kept.now.log.length || kept.now.hint) && half()))) kept.now = C.pack(g, seen); G9K.save(kept, { restart: restart === true }); }
    function half() { return C.resume(kept.now, today()); }
    function learn(id) { if (kept.met.indexOf(id) < 0) kept.met.push(id); if (G9K.learn) G9K.learn(id); }
    function got(r, i) { return kept.stars[r][i] || 0; }
    function sum(r) { return C.LEVELS[r].reduce(function (n, _, i) { return n + got(r, i); }, 0); }
    function firstOpen(r) { for (var i = 0; i < C.LEVELS[r].length; i++) if (!got(r, i)) return i; return -1; }
    /** Two stations past the last one reached are open, so nobody is stuck. */
    function open(r, i) { var f = firstOpen(r); return f < 0 || i <= f + 1 || got(r, i) > 0; }
    function nextUp(after) { var list = after ? [after].concat(D.ROUTES) : D.ROUTES; for (var j = 0; j < list.length; j++) { var f = firstOpen(list[j]); if (f >= 0) return { mode: 'level', route: list[j], n: f }; } return { mode: 'long' }; }
    function today() { return C.dayOf(Date.now()); }
    function title(ref) { return ref.mode === 'level' ? tx(X.STATIONS[ref.route][ref.n]) : tx(X[ref.mode.toUpperCase()]); }

    // ─── The table: rows of rail read like lines of text, joined by tunnels ───
    var g = null, geo = null, cars = {}, engine = null, card = null, busy = false, told = null, inRound = false, waiting = false, over = false, drag = null, view = 0, shown = false;
    var field = $('field'), rails = $('rails'), dock = $('dock');
    function measure() {
        var W = field.clientWidth || 1, H = field.clientHeight || 1, low = H < 470 && W > H, top = low ? 50 : 56, side = low ? Math.min(270, W * 0.33) : 0, foot = low ? 0 : Math.round(Math.max(142, Math.min(200, H * 0.215))), aw = W - side, ah = H - top - foot, m = Math.max(16, Math.min(46, aw * 0.05)), best = null;
        [[3, 3], [5, 2], [9, 1]].forEach(function (o) { var pad = Math.max(10, ah / o[1] * 0.075), w = Math.min((aw - m * 2) / o[0] - 7, (ah / o[1] - pad - 13) / 1.14, 250); if (!best || w > best.w) best = { cols: o[0], rows: o[1], w: w, pad: pad }; });
        var w = best.w, gap = Math.min(w * 0.16, (aw - m * 2 - w * best.cols) / best.cols); gap = Math.max(7, gap);
        return { W: W, H: H, low: low, top: top, side: side, foot: foot, aw: aw, cols: best.cols, rows: best.rows, w: w, h: w * 1.14, gap: gap, pitch: w + gap, left: (aw - best.cols * (w + gap) + gap) / 2, rowH: ah / best.rows, pad: best.pad };
    }
    function track(row) { return geo.top + geo.rowH * (row + 1) - geo.pad; }
    function spot(i) { var row = Math.floor(i / geo.cols), col = i % geo.cols; return { row: row, x: geo.left + col * geo.pitch, y: track(row) - geo.h }; }
    var painted = '';
    function eras(rows) { return rows === 3 ? [0, 1, 2] : rows === 2 ? [0, 2] : [1]; }
    function paint() {
        var dpr = Math.min(2, devicePixelRatio || 1), W = field.clientWidth, H = field.clientHeight, land = $('land'), key = [W, H, dpr, g ? [geo.rows, geo.w | 0].join() : 'home'].join(); if (key === painted) return; painted = key;
        land.width = Math.round(W * dpr); land.height = Math.round(H * dpr); var c = land.getContext('2d', { alpha: false }); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.fillStyle = '#3a2f5c'; c.fillRect(0, 0, W, H);
        if (!g) return homeLand(c, W, H, dpr);
        var k = Math.max(0.8, geo.w / 130), e = eras(geo.rows);
        for (var i = 0; i < geo.rows; i++) { var y = i ? track(i - 1) + geo.pad - 1 : 0, t = track(i); A.scene(c, e[i], 0, y, geo.aw, t - y + 2, k); A.track(c, 0, t, geo.aw, geo.pad - 9 * Math.min(k, geo.pad / 14) + 2, Math.min(k, geo.pad / 14)); }
        var mouths = $('mouths'); mouths.textContent = ''; for (i = 0; i < geo.rows - 1; i++) [1, 0].forEach(function (right) { var d = html('div', 'mouth', A.tunnel(right)), w = Math.max(13, Math.min(geo.left - 5, 40)), row = right ? i : i + 1; d.style.cssText = 'width:' + w + 'px;height:' + (geo.h * 0.98) + 'px;top:' + (track(row) - geo.h * 0.98) + 'px;left:' + (right ? geo.aw - w : 0) + 'px'; mouths.appendChild(d); });
    }

    // ─── Wagons ───
    function wagon(id, size) { var f = F[id], n = el('div', 'car r-' + f.route); n.innerHTML = '<div class="in">' + A.wagon(f.route) + '<div class="win">' + A.pic(id) + '</div><b class="name"><span></span></b><span class="year"></span></div>'; n.querySelector('.name span').textContent = tx(f.name); n.querySelector('.year').textContent = yearText(f); if (yearText(f).length > 6) n.querySelector('.year').classList.add('long'); if (size) sizeOf(n, size); return n; }
    function sizeOf(n, w) { n.style.width = w + 'px'; n.style.height = w * 1.14 + 'px'; n.style.fontSize = w / 10 + 'px'; }
    function at(p, s) { return 'translate(' + p.x.toFixed(1) + 'px,' + p.y.toFixed(1) + 'px)' + (s ? ' scale(' + s + ')' : ''); }
    /** Moves a wagon to a place; from one row to the next it goes through the tunnel. */
    function send(car, to, ms) {
        var from = car.at; car.at = to; car.node.style.transform = at(to); if (!from || still || !ms || !car.node.animate || (from.x === to.x && from.y === to.y)) return;
        var frames = [{ transform: at(from) }], off = geo.pitch; if (from.row !== undefined && from.row !== to.row) { var fwd = to.row > from.row, a = { x: fwd ? geo.aw + 8 : -off, y: from.y }, b = { x: fwd ? -off : geo.aw + 8, y: to.y }; frames.push({ transform: at(a), offset: 0.5, easing: 'step-end' }, { transform: at(b), offset: 0.501 }); }
        frames.push({ transform: at(to) }); car.node.classList.add('roll'); var run = car.node.animate(frames, { duration: ms, easing: 'cubic-bezier(.4,.1,.3,1)' }); run.onfinish = run.oncancel = function () { car.node.classList.remove('roll'); };
    }
    function carOf(id) { if (!cars[id]) { var n = wagon(id, geo.w); rails.appendChild(n); cars[id] = { node: n, at: null }; } return cars[id]; }
    function lay(ms) {
        g.train.forEach(function (id, i) { var c = carOf(id); c.node.setAttribute('aria-label', yearText(F[id]) + ': ' + tx(F[id].name)); c.node.setAttribute('role', 'img'); send(c, spot(i), ms); }); Object.keys(cars).forEach(function (id) { if (g.train.indexOf(id) < 0) { cars[id].node.remove(); delete cars[id]; } });
        if (!engine) { engine = { node: html('div', 'car loco', '<div class="in">' + A.engine() + '<i class="puff"></i><i class="puff"></i><i class="puff"></i></div>'), at: null }; rails.appendChild(engine.node); } sizeOf(engine.node, geo.w); send(engine, spot(g.train.length), ms);
    }
    function resize() { geo = measure(); document.body.classList.toggle('low', geo.low); paint(); if (!g) return; endDrag(); Object.keys(cars).forEach(function (id) { sizeOf(cars[id].node, geo.w); }); lay(0); placeDock(); showGaps(); }
    addEventListener('resize', resize);

    // ─── Places between the wagons ───
    var gapNodes = [], crossed = [];
    function gapAt(i) { var s = spot(i); return { x: s.x - geo.gap / 2, y: s.y, row: s.row }; }
    function showGaps() {
        var box = $('gaps'); box.textContent = ''; gapNodes = []; if (!g || told || busy || !g.cur) return;
        for (var i = 0; i <= g.train.length; i++) (function (i) {
            var p = gapAt(i), b = button('gap', '', function () { choose(i); }), L = g.train[i - 1], R = g.train[i]; b.innerHTML = '<span>' + PLUS + '</span>'; b.style.cssText = 'left:' + (p.x - 22) + 'px;top:' + (p.y - 13) + 'px;height:' + (geo.h + 8) + 'px;animation-delay:' + i * 30 + 'ms';
            b.setAttribute('aria-label', (L ? T('Sau ', 'After ') + tx(F[L].name) + ', ' + yearText(F[L]) : T('Đầu tiên', 'First')) + (R ? T(', trước ', ', before ') + tx(F[R].name) + ', ' + yearText(F[R]) : '')); if (crossed.indexOf(i) >= 0) { b.classList.add('off'); b.disabled = true; }
            b.onpointerenter = function (e) { if (e.pointerType === 'mouse' && !drag) part(i); }; b.onpointerleave = function () { if (!drag) part(-1); }; b.onfocus = function () { if (b.matches(':focus-visible')) part(i); }; b.onblur = function () { if (!drag) part(-1); };
            box.appendChild(b); gapNodes.push(b);
        })(i);
    }
    /** The two wagons beside a place make room for the new one. */
    function part(i) { gapNodes.forEach(function (b, j) { b.classList.toggle('near', j === i); }); g.train.forEach(function (id, j) { if (cars[id]) cars[id].node.style.setProperty('--shift', i < 0 ? '0px' : j === i - 1 ? '-7px' : j === i ? '7px' : '0px'); }); if (engine) engine.node.style.setProperty('--shift', i === g.train.length ? '7px' : '0px'); }

    // ─── The platform: the waiting wagon, then what it was ───
    function placeDock() { dock.style.cssText = geo.low ? 'top:' + geo.top + 'px;bottom:0;right:0;width:' + geo.side + 'px' : 'left:0;right:0;bottom:0;height:' + geo.foot + 'px'; if (card) sizeOf(card, cardW()); var room = $('coach'); room.style.cssText = geo.low ? 'right:' + (geo.side + 8) + 'px;bottom:8px;left:8px' : 'left:8px;right:8px;bottom:' + (geo.foot + 6) + 'px'; }
    function cardW() { return geo.low ? Math.min(150, (geo.H - geo.top - 120) / 1.14) : (geo.foot - 34) / 1.14; }
    function ask(out) {
        told = null; busy = false; crossed = out || []; seen = false; save(); dock.textContent = ''; dock.className = 'dock ask'; card = wagon(g.cur, cardW()); card.classList.add('fresh', 'wait'); card.id = 'fresh';
        var side = el('div', 'side'), first = kept.plays <= 2 && !g.marks.length && g.ref.mode !== 'two', line = el('p', 'clue', tx(F[g.cur].clue)), how = el('p', 'how', tx(first ? X.HOW : X.WAYS)), h = button('hint', '', hint); h.id = 'bHint'; h.innerHTML = BULB + '<span>' + T('Gợi ý', 'Hint') + '</span>';
        if (g.ref.mode === 'two') { how.textContent = tx(X.TURN[g.turn]); how.className = 'how turn t' + g.turn; } put(side, line, how, h); put(dock, card, side); h.disabled = g.hinted; card.addEventListener('pointerdown', lift); showGaps(); hud(); if (first) finger(); waitHint();
    }
    /** The very first time a hand shows the drag once; no words to read. */
    function finger() { if (still || shown) return; shown = true; var h = html('div', 'finger', '<svg viewBox="0 0 40 48" aria-hidden="true"><path d="M14 26V8q0-5 4-5t4 5v12l10 3q5 2 4 8l-2 14H16L6 32q-2-5 3-6z" fill="#fff" stroke="#2b2350" stroke-width="3" stroke-linejoin="round"/></svg>'), a = card.getBoundingClientRect(), o = field.getBoundingClientRect(), p = gapAt(1), mine = view; field.appendChild(h); var run = h.animate([{ transform: at({ x: a.left - o.left + a.width * 0.5, y: a.top - o.top + a.height * 0.5 }), opacity: 0 }, { opacity: 1, offset: 0.2 }, { transform: at({ x: p.x - 10, y: p.y + geo.h * 0.4 }), opacity: 1, offset: 0.8 }, { transform: at({ x: p.x - 10, y: p.y + geo.h * 0.4 }), opacity: 0 }], { duration: 1900, iterations: 2, delay: 500, easing: 'ease-in-out' }); finger.stop = function () { run.cancel(); h.remove(); finger.stop = null; }; run.onfinish = function () { if (mine === view && finger.stop) finger.stop(); }; h.style.opacity = 0; }
    function tell(r) {
        told = r; var f = F[r.id]; dock.textContent = ''; dock.className = 'dock tell ' + (r.ok ? 'ok' : 'miss'); card = null; var box = el('div', 'fact'), head = el('div', 'headline'), go = button('go-on', '', onward); go.innerHTML = NEXT; go.setAttribute('aria-label', T('Tiếp tục', 'Continue')); go.id = 'bNext';
        put(head, el('b', 'when', yearText(f)), el('span', 'verdict', r.ok ? tx(X.GOOD[g.marks.length % X.GOOD.length]) : tx(r.early ? X.EARLY : X.LATE))); put(box, head, el('p', '', tx(f.text))); box.setAttribute('role', 'status'); put(dock, box, go); go.focus({ preventScroll: true }); hud();
    }
    function hud() {
        $('where').textContent = title(g.ref); var d = $('dots'); d.textContent = ''; $('top').hidden = false;
        if (g.ref.mode === 'long') { for (var i = 0; i < C.LIVES; i++) d.appendChild(html('i', 'lamp' + (i < g.lives ? ' lit' : ''), LAMP)); d.setAttribute('aria-label', g.lives + T(' đèn', ' lamps')); }
        else if (g.ref.mode === 'two') { d.innerHTML = '<em class="t0">' + g.right[0] + '</em><em class="t1">' + g.right[1] + '</em>'; d.setAttribute('aria-label', g.right.join(' – ')); }
        else { for (i = 0; i < g.total; i++) d.appendChild(el('i', 'dot' + (i < g.marks.length ? g.marks[i] ? ' ok' : ' miss' : i === g.marks.length && !g.done ? ' now' : ''))); d.setAttribute('aria-label', g.marks.length + '/' + g.total); }
        $('score').innerHTML = '<b>' + num(g.score) + '</b>' + (g.row > 1 ? '<small>×' + g.row + '</small>' : ''); $('score').hidden = g.ref.mode === 'two';
    }

    // ─── Dragging ───
    function lift(e) { if (busy || told || drag || (e.button && e.button !== 0)) return; var a = card.getBoundingClientRect(); drag = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false, to: -1, a: a }; try { card.setPointerCapture(e.pointerId); } catch (x) { /* gone already */ } card.onpointermove = move; card.onpointerup = drop; card.onpointercancel = function () { endDrag(); }; e.preventDefault(); }
    function move(e) {
        if (!drag || e.pointerId !== drag.id) return; var dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (!drag.moved && Math.hypot(dx, dy) < 6) return; if (!drag.moved) { drag.moved = true; card.classList.add('held'); if (finger.stop) finger.stop(); FX.sound('tap'); }
        var up = e.pointerType === 'mouse' ? 0 : -26, o = field.getBoundingClientRect(), k = Math.min(1, geo.w / card.offsetWidth), cx = drag.a.left - o.left + drag.a.width / 2 + dx, cy = drag.a.top - o.top + drag.a.height / 2 + dy + up; card.style.transform = 'translate(' + dx + 'px,' + (dy + up) + 'px) rotate(-3deg) scale(' + k + ')';
        var near = -1, far = 1e9; for (var i = 0; i <= g.train.length; i++) { if (crossed.indexOf(i) >= 0) continue; var p = gapAt(i), q = Math.hypot(p.x - cx, (p.y + geo.h / 2 - cy) * 1.3); if (q < far) { far = q; near = i; } } if (far > geo.w * 0.95) near = -1; if (near !== drag.to) { drag.to = near; part(near); }
    }
    function drop() { if (!drag) return; var d = drag; if (d.moved && d.to >= 0) { drag = null; choose(d.to, true); } else endDrag(d.moved); }
    function endDrag(back) { if (!drag) return; drag = null; part(-1); if (!card) return; card.classList.remove('held'); var was = card.style.transform; card.style.transform = ''; if (back && !still && card.animate) card.animate([{ transform: was }, { transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.2,1.3,.4,1)' }); }

    // ─── Playing ───
    function choose(i, dragged) {
        if (!g || busy || told || !g.cur || crossed.indexOf(i) >= 0) return; begin(); busy = true; if (finger.stop) finger.stop(); stopHint(); var id = g.cur, o = field.getBoundingClientRect(), a = card.getBoundingClientRect(), before = g.train.slice(), r = C.place(g, i); $('gaps').textContent = ''; gapNodes = []; part(-1); learn(id); seen = true; save();
        // the wagon on the platform becomes a wagon of the train, from where it is now
        var n = wagon(id, geo.w); n.classList.add('fresh'); rails.appendChild(n); cars[id] = { node: n, at: { x: a.left - o.left + (a.width - geo.w) / 2, y: a.top - o.top + (a.height - geo.h) / 2 } }; card.remove(); card = null; dock.className = 'dock'; dock.textContent = '';
        var mine = view, final = g.train; before.splice(i, 0, id); g.train = before; lay(dragged ? 260 : 420); g.train = final;
        later(dragged ? 270 : 430, mine, function () {
            var b = n.getBoundingClientRect(), mx = b.left + b.width / 2, my = b.top + b.height / 2; n.classList.remove('fresh'); if (r.ok) { n.classList.add('yes'); FX.sound('good'); FX.burst(mx, my, '#f6b73c', 14); if (g.ref.mode !== 'two') FX.float(mx, b.top, '+' + r.points, '#fff'); if (engine) engine.node.classList.add('toot'); setTimeout(function () { if (engine) engine.node.classList.remove('toot'); }, 700); goodHint(); tell(r); busy = false; return; }
            n.classList.add('no'); FX.sound('bad'); if (navigator.vibrate) navigator.vibrate(30); later(still ? 60 : 420, mine, function () { lay(620); later(still ? 60 : 640, mine, function () { busy = false; tell(r); missHint(r); }); });
        });
    }
    function later(ms, mine, fn) { setTimeout(function () { if (mine === view) fn(); }, ms); }
    function onward() {
        if (!told || busy) return; begin(); told = null; if (coach) coach.hide(); if (g.done) return finish(); if (!C.full(g)) return ask();
        busy = true; dock.textContent = ''; dock.className = 'dock'; toast(tx(X.STAYS)); FX.sound('horn'); var mine = view; leaveAll(); later(still ? 200 : 1000, mine, function () { C.depart(g); Object.keys(cars).forEach(function (id) { cars[id].node.remove(); }); cars = {}; if (engine) { engine.node.remove(); engine = null; } lay(0); arrive(); later(still ? 60 : 800, mine, function () { ask(); }); });
    }
    /** The whole train rolls out to the right, row after row; a new one rolls in from the left. */
    function roll(sign, ms) { if (still) return; var all = Object.keys(cars).map(function (id) { return cars[id]; }).concat(engine ? [engine] : []); all.forEach(function (c) { if (!c.node.animate) return; var a = at(c.at), b = at({ x: c.at.x + sign * geo.aw * 1.05, y: c.at.y }); c.node.classList.add('roll'); c.node.animate(sign > 0 ? [{ transform: a }, { transform: b }] : [{ transform: b }, { transform: a }], { duration: ms, easing: sign > 0 ? 'cubic-bezier(.6,0,.9,.6)' : 'cubic-bezier(.1,.5,.3,1)', fill: sign > 0 ? 'forwards' : 'none' }).onfinish = function () { c.node.classList.remove('roll'); }; }); }
    function leaveAll() { roll(1, 950); } function arrive() { roll(-1, 850); }
    function hint() { if (busy || told || !g || g.hinted) return; begin(); crossed = C.hint(g); save(); showGaps(); var b = $('bHint'); if (b) b.disabled = true; FX.sound('drop'); }

    // ─── Chip helps after slips (../chip-coach.js, when it is there) ───
    var coach = window.ChipCoach ? ChipCoach({ game: 'time-train', notes: N.tips, slot: $('coach'), quiet: function () { return !g || !$('veil').hidden || document.hidden; }, onBook: function () { book('chip', shut); } }) : null;
    /** Which way of thinking would have helped with this wagon. */
    function kindOf(r) { var f = F[r.id], i = g.train.indexOf(r.id), beside = [g.train[i - 1], g.train[i + 1]].filter(Boolean); if (f.y < 0 || (F[g.train[0]].y < 0 && r.tried <= 2)) return 'before-christ'; if (beside.some(function (b) { return F[b].y === f.y; })) return 'same-year'; if (f.route === 'sci' && f.y >= 1600) return 'needs-first'; if (/pyramid|colosseum|city|tower|citadel|bridge|temple|railway/.test(f.id)) return 'materials'; return f.y > 1000 && f.y < 1900 ? 'century' : 'sure-first'; }
    function missHint(r) { if (!coach) return; var k = kindOf(r); if (!X.HINTS[k]) k = 'sure-first'; coach.miss(k, { note: k, say: function () { return tx(X.HINTS[k]); } }); }
    function goodHint() { if (coach) coach.good(); } function stopHint() { if (coach) coach.still(); }
    /** Only while the last row is empty: that is where Chip stands. */
    function waitHint() { if (coach && g.train.length < geo.cols * (geo.rows - 1)) coach.wait('sure-first', 30, { note: 'sure-first', say: function () { return tx(X.HINTS['sure-first']); } }); }

    /** One trip opened = one round. Leaving on the way closes it without a score. Two players on one device: nothing is reported, so no XP (docs 98). */
    /** A trip opened again from the save becomes a round with the first thing the player does in it, not with the page. */
    function begin() { if (!waiting) return; waiting = false; if (g.ref.mode !== 'two') { inRound = true; G9K.roundStart(); } }
    function leave() { view++; waiting = false; if (finger.stop) finger.stop(); drag = null; busy = false; told = null; crossed = []; if (coach) coach.hide(); if (inRound) { inRound = false; G9K.roundEnd(); } Object.keys(cars).forEach(function (id) { cars[id].node.remove(); }); cars = {}; if (engine) { engine.node.remove(); engine = null; } card = null; dock.textContent = ''; $('gaps').textContent = ''; $('mouths').textContent = ''; painted = ''; $('toast') && $('toast').remove(); }
    function board() { g.replay = g.ref.mode === 'day' && kept.day.n === g.ref.n; over = false; geo = measure(); document.body.classList.toggle('low', geo.low); paint(); lay(0); placeDock(); dock.hidden = false; dock.className = 'dock'; waiting = true; }
    function play(ref, seed) {
        leave(); shut(); $('home').hidden = true; g = C.create(ref, seed === undefined ? Math.floor(Math.random() * 1e9) : seed); seen = false; kept.plays++; g.train.forEach(learn); board(); save(); begin(); hud(); FX.sound('horn'); arrive(); var mine = view; busy = true; later(still ? 30 : 700, mine, function () { ask(); });
    }
    /** The same trip, the same wagon waiting or the same answer on the screen. */
    function back(r) { leave(); shut(); $('home').hidden = true; g = r.g; board(); if (!r.last) return ask(r.crossed); seen = true; tell(r.last); }
    function finish() {
        var m = g.ref.mode, st = C.stars(g), record = m === 'long' && g.score > kept.long; inRound = false; busy = true; over = true; if (m !== 'two') kept.now = null;
        if (m === 'level') kept.stars[g.ref.route][g.ref.n] = Math.max(got(g.ref.route, g.ref.n), st); if (record) kept.long = g.score; if (m === 'day' && !g.replay) kept.day = { n: g.ref.n, score: g.score, marks: g.marks.map(Number).join('') };
        if (g.replay) G9K.roundEnd(); else if (m !== 'two') G9K.roundEnd(g.score); save();
        dock.textContent = ''; dock.className = 'dock'; FX.sound('horn'); if (m === 'level' ? st === 3 : m !== 'long' || record) FX.confetti(); leaveAll(); var mine = view; later(still ? 150 : 950, mine, function () { FX.sound('win'); result(st, record); });
    }
    function toast(text) { var old = $('toast'); if (old) old.remove(); var t = el('div', 'toast', text); t.id = 'toast'; t.setAttribute('role', 'status'); field.appendChild(t); setTimeout(function () { t.remove(); }, 2300); }

    // ─── Pages ───
    var veil = $('veil'), closing = null;
    function shut() { veil.hidden = true; veil.textContent = ''; closing = null; }
    function sheet(cls, back) { veil.textContent = ''; veil.hidden = false; closing = back || null; var b = el('div', 'sheet ' + (cls || '')); b.tabIndex = -1; veil.appendChild(b); b.focus({ preventScroll: true }); return b; }
    function head(b, text, fn) { var h = el('div', 'head'), c = button('round', '', fn); c.innerHTML = CLOSE; c.setAttribute('aria-label', T('Đóng', 'Close')); put(h, el('h1', '', text), c); b.appendChild(h); }
    function strip(ids, marks, first) { var s = el('div', 'strip'); s.tabIndex = 0; s.setAttribute('role', 'group'); s.setAttribute('aria-label', T('Các toa của chuyến này', 'The wagons of this trip')); C.sorted(ids).forEach(function (id) { var n = wagon(id, 92); if (marks && marks[id] === false) n.classList.add('slip'); s.appendChild(n); }); return s; }
    function result(st, record) {
        var m = g.ref.mode, ref = g.ref, b = sheet('end', home), order = g.train, hits = C.hits(g), face = el('div', 'chipBox'); $('top').hidden = true;
        b.appendChild(el('h1', '', m === 'two' ? g.right[0] === g.right[1] ? T('Hai bạn bằng nhau!', 'A draw!') : tx(X.TURN[g.right[0] > g.right[1] ? 0 : 1]).replace(/^Lượt b/, 'B').replace(/’s turn$/, '') + T(' xếp đúng nhiều hơn', ' placed more') : m === 'long' ? T('Tàu nghỉ ở ga thứ ', 'Resting at station ') + g.leg : T('Tàu đã tới ga!', 'The train is in!')));
        if (m === 'level') b.appendChild(html('div', 'stars', star(st > 0) + star(st > 1) + star(st > 2)));
        if (m === 'two') b.appendChild(html('div', 'duel', '<em class="t0">' + g.right[0] + '</em><em class="t1">' + g.right[1] + '</em>')); else b.appendChild(el('b', 'big', num(g.score)));
        var line = hits + '/' + g.marks.length + T(' toa đúng chỗ', ' wagons in place'); if (m === 'long') line += ' · ' + T('xa nhất ', 'best ') + num(kept.long); if (g.replay) line += ' · ' + T('chạy lại cho vui, không tính', 'a replay, not counted'); b.appendChild(el('p', 'sub', line));
        if (m === 'day') { var d = el('div', 'marks'); (g.replay ? kept.day.marks : g.marks.map(Number).join('')).split('').forEach(function (x) { d.appendChild(el('i', x === '1' ? 'ok' : 'miss')); }); b.appendChild(d); }
        b.appendChild(face); b.appendChild(strip(order)); var say = m === 'long' ? record ? 'record' : 'long' : m === 'two' ? 'two' : hits === g.marks.length ? 'perfect' : 'good', mine = view;
        Chip(function () { return mine === view && face.isConnected; }, 'result', { el: face, score: m === 'two' ? undefined : g.score, won: say === 'perfect' || say === 'record' || say === 'two' || undefined, best: null, isRecord: say === 'record', say: function () { return tx(X.SAY[say]); } });
        var cta, two = el('div', 'two'); if (m === 'level') { var nx = nextUp(ref.route); cta = button('cta', T('Đi tiếp', 'Next stop'), function () { play(nx); }); cta.appendChild(el('small', '', title(nx))); put(two, button('plain', T('Chạy lại', 'Again'), function () { play(ref); })); }
        else if (m === 'day') { cta = button('cta', T('Chép kết quả gửi bạn', 'Copy the result'), function () { copy(cta); }); put(two, button('plain', T('Chạy lại', 'Again'), function () { play(ref); })); }
        else { cta = button('cta', T('Chuyến nữa', 'Another trip'), function () { play(ref); }); put(two, button('plain', tx(X.BOOK), function () { book('sci', function () { result(st, record); }); })); }
        put(two, button('plain', T('Về sân ga', 'Home'), home)); put(b, cta, two); cta.focus({ preventScroll: true });
    }
    /** Only the date, the score and the marks: nothing about the player. */
    function dayLine() { var d = new Date(kept.day.n * 86400000), day = d.getUTCDate() + '/' + (d.getUTCMonth() + 1); return tx(X.TITLE) + ' · ' + day + ' · ' + num(kept.day.score) + T(' điểm', ' points') + '\n' + kept.day.marks.replace(/1/g, '🟩').replace(/0/g, '🟧'); }
    function copy(b) { var text = dayLine(); function done() { b.textContent = T('Đã chép, dán cho bạn xem nhé', 'Copied. Paste it to a friend'); } function byHand() { var t = el('textarea'); t.value = text; t.readOnly = true; t.className = 'copied'; b.parentNode.insertBefore(t, b); t.focus(); t.select(); try { if (document.execCommand('copy')) done(); } catch (e) { /* the text stays selected */ } } if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, byHand); else byHand(); }

    function stations(r) {
        var b = sheet('wide', home); head(b, tx(X.ROUTES[r]), home); var list = el('div', 'stations'), nx = firstOpen(r);
        C.LEVELS[r].forEach(function (ids, i) { var on = open(r, i), s = button('station r-' + r + (i === nx ? ' next' : ''), '', function () { play({ mode: 'level', route: r, n: i }); }), st = got(r, i); s.disabled = !on; s.innerHTML = '<span class="win">' + A.pic(X.SIGNS[r][i]) + '</span><b></b><span class="row"></span>'; s.querySelector('b').textContent = tx(X.STATIONS[r][i]); s.querySelector('.row').innerHTML = on ? star(st > 0) + star(st > 1) + star(st > 2) : '<small>' + T('Qua ga trước đã', 'Reach the one before') + '</small>'; s.setAttribute('aria-label', tx(X.STATIONS[r][i]) + ', ' + (on ? st + T(' sao', ' stars') : T('chưa mở', 'not open yet'))); list.appendChild(s); });
        b.appendChild(list);
    }
    function book(tab, back) {
        back = back || home; var b = sheet('wide book', back); head(b, tx(X.BOOK) + ' · ' + kept.met.length + '/' + D.IDS.length, back); var seg = el('div', 'seg'), box = el('div', 'entries');
        D.ROUTES.concat(coach ? ['chip'] : []).forEach(function (r) { var t = button('k-' + r, r === 'chip' ? T('Chip mách', 'From Chip') : tx(X.ROUTES[r]), function () { book(r, back); }); t.setAttribute('aria-pressed', String(r === tab)); seg.appendChild(t); }); put(b, seg, box);
        if (tab === 'chip') { coach.noted().forEach(coach.learn); coach.list(box); if (!box.children.length) box.appendChild(el('p', 'none', T('Khi bạn lệch vài toa, Chip sẽ mách một cách nghĩ và ghi lại ở đây.', 'When a few wagons slip, Chip shares a way to think and keeps it here.'))); box.appendChild(coach.toggle('plain')); return; }
        var mine = C.sorted(D.IDS.filter(function (id) { return F[id].route === tab; })); mine.forEach(function (id) {
            var f = F[id], known = kept.met.indexOf(id) >= 0, e = el('div', 'entry r-' + tab + (known ? '' : ' dark')); if (known) { if (G9K.learn) G9K.learn(id); e.setAttribute('data-note', id); e.innerHTML = '<span class="win">' + A.pic(id) + '</span>'; var t = el('div'); put(t, el('b', '', yearText(f) + ' · ' + tx(f.name)), el('p', '', tx(f.text))); e.appendChild(t); } else { e.innerHTML = '<span class="win"></span>'; e.appendChild(el('p', '', T('Toa này chưa ghé tàu của bạn', 'This wagon has not joined your train yet'))); } box.appendChild(e);
        });
    }

    // ─── The first screen: one landscape from long ago to tonight, the train on its way ───
    var homeGeo = null;
    function homeLand(c, W, H, dpr) {
        var q = homeGeo; if (!q) return; for (var e = 0; e < 3; e++) { var w = q.w * 0.42, x = q.x + q.w * 0.29 * e, t = document.createElement('canvas'); t.width = Math.round(w * dpr); t.height = Math.round(q.h * dpr); var k = t.getContext('2d'); k.setTransform(dpr, 0, 0, dpr, 0, 0); A.scene(k, e, 0, 0, w, q.h, Math.max(0.8, q.h / 170)); if (e) { var f = k.createLinearGradient(0, 0, w * 0.31, 0); f.addColorStop(0, 'rgba(0,0,0,0)'); f.addColorStop(1, '#000'); k.globalCompositeOperation = 'destination-in'; k.fillStyle = f; k.fillRect(0, 0, w, q.h); } c.drawImage(t, x, 0, w, q.h); }
        A.track(c, q.x, q.h, q.w, 26, 1.1);
    }
    function home() {
        leave(); shut(); g = null; dock.hidden = true; $('top').hidden = true; var h = $('home'); h.hidden = false; h.textContent = ''; var nx = nextUp(), sky = el('div', 'sky'), panel = el('div', 'panel'), t = el('div', 'title'), done = kept.day.n === today();
        put(t, el('h1', '', tx(X.TITLE)), el('p', '', tx(X.SUB))); var run = el('div', 'run'); put(sky, t, run); var h2 = half(), to = h2 ? h2.g.ref : nx, cta = button('cta', h2 ? T('Chạy tiếp', 'Keep going') : T('Khởi hành', 'All aboard'), function () { var r = half(); if (r) back(r); else play(nx); }); cta.appendChild(el('small', '', (to.route ? tx(X.ROUTES[to.route]) + ' · ' : '') + title(to) + (h2 ? ' · ' + T('toa ', 'wagon ') + (h2.g.marks.length + (h2.last ? 0 : 1)) + (h2.g.total ? '/' + h2.g.total : '') : '')));
        var opt = button('round', '', options); opt.id = 'bOptions'; opt.innerHTML = MORE; opt.setAttribute('aria-label', T('Tuỳ chọn', 'Options'));
        var routes = el('div', 'routes'); D.ROUTES.forEach(function (r) { var b = button('route r-' + r, '', function () { stations(r); }); b.innerHTML = '<span class="win">' + A.pic({ sci: 'balloon', world: 'great-pyramid', vn: 'thang-long' }[r]) + '</span><b></b><span class="got">' + star(true) + '<i>' + sum(r) + '/' + C.LEVELS[r].length * 3 + '</i></span>'; b.querySelector('b').textContent = tx(X.ROUTES[r]); routes.appendChild(b); });
        var more = el('div', 'more'); [['day', X.DAY, done ? [num(kept.day.score) + ' điểm hôm nay', num(kept.day.score) + ' points today'] : X.DAY_SUB, function () { play({ mode: 'day', n: today() }); }], ['long', X.LONG, kept.long ? ['Xa nhất ' + num(kept.long), 'Best ' + num(kept.long)] : X.LONG_SUB, function () { play({ mode: 'long' }); }], ['two', X.TWO, X.TWO_SUB, function () { play({ mode: 'two' }); }], ['book', X.BOOK, [kept.met.length + '/' + D.IDS.length + ' toa đã gặp', kept.met.length + '/' + D.IDS.length + ' wagons met'], function () { book('sci'); }]].forEach(function (d) { var b = button('plain m-' + d[0], '', d[3]); put(b, el('b', '', tx(d[1])), el('small', '', tx(d[2]))); more.appendChild(b); });
        put(panel, put(el('div', 'start'), cta, opt), routes, more); put(h, sky, panel); homeSize(); if (watch) { watch.disconnect(); watch.observe(sky); } if (kept.plays) cta.focus({ preventScroll: true });
    }
    /** The game has no clock to stop, so what other games keep on the pause page is here. */
    function options() {
        var b = sheet('opts', shut), n = C.starsOf(kept); head(b, T('Tuỳ chọn', 'Options'), shut); b.appendChild(el('p', 'sub', T('Bạn đang có ', 'You have ') + n + T(' sao', ' stars') + (kept.long ? ' · ' + T('tàu xa nhất ', 'longest haul ') + num(kept.long) : '')));
        if (coach) b.appendChild(coach.toggle('plain')); if (n || kept.now) b.appendChild(button('plain b-restart', T('Chơi lại từ đầu', 'Start over'), sure)); if (G9K.canRestore()) b.appendChild(button('plain b-restore', T('Mở lại bản trước đó', 'Go back to the earlier save'), goBack));
    }
    function sure() {
        var b = sheet('opts', options); head(b, T('Chơi lại từ đầu?', 'Start over?'), options); put(b, el('p', 'sub', T('Sao của các ga về 0. Kỷ lục và sổ thời gian vẫn còn. Đổi ý thì mở lại được bản này.', 'The stars of your stations go back to 0. Your record and your notebook stay. If you change your mind, you can open this save again.')),
            button('cta', T('Giữ như cũ', 'Keep it as it is'), shut), button('plain x-restart', T('Chơi lại từ đầu', 'Start over'), function () { kept = C.again(kept); save(true); home(); }));
    }
    function goBack() { G9K.restore().then(function (old) { if (old) kept = C.clean(old); home(); }); }
    function homeSize() {
        var h = $('home'); if (h.hidden || !h.firstChild) return; var sky = h.firstChild, W = field.clientWidth, sh = skyH = sky.clientHeight, run = sky.querySelector('.run'), n = sky.clientWidth > 1000 ? 5 : sky.clientWidth > 640 ? 4 : sky.clientWidth > 350 ? 2 : 1; homeGeo = { x: 0, w: sky.clientWidth, h: sh - 26 }; painted = ''; geo = measure(); document.body.classList.toggle('low', geo.low); paint();
        var w = Math.max(56, Math.min((sh - 26) * (W > 640 ? 0.42 : n > 1 ? 0.4 : 0.47), sky.clientWidth / (n + 1.6), 190)); run.textContent = ''; run.style.bottom = '26px'; run.style.gap = w * 0.06 + 'px'; ['great-pyramid', 'thang-long', 'balloon', 'eiffel-tower', 'moon-landing'].slice(-n).forEach(function (id) { var c = wagon(id, w); c.classList.add('roll'); run.appendChild(c); }); var e = html('div', 'car loco roll', '<div class="in">' + A.engine() + '<i class="puff"></i><i class="puff"></i><i class="puff"></i></div>'); sizeOf(e, w); run.appendChild(e); setTimeout(function () { [].forEach.call(run.children, function (c) { c.classList.remove('roll'); }); }, 1700);
    }
    addEventListener('resize', homeSize);
    // The letters may arrive after the first measure and change the height of the panel below: the landscape is watched, not measured once.
    var skyH = 0, watch = window.ResizeObserver ? new ResizeObserver(function (l) { var h = l[l.length - 1].target.clientHeight; if (h && h !== skyH) homeSize(); }) : null;

    // ─── Keys: arrows walk along the train, H asks for a hint, Escape goes back ───
    addEventListener('keydown', function (e) {
        if (e.key === 'Escape') { if (!veil.hidden && closing) closing(); else if (g) home(); return; } if (!g || !veil.hidden) return;
        if ((e.key === 'h' || e.key === 'H') && !told) { hint(); return; } var step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -geo.cols, ArrowDown: geo.cols }[e.key]; if (!step || !gapNodes.length) return; e.preventDefault();
        var at = gapNodes.indexOf(document.activeElement), i = at < 0 ? Math.floor(gapNodes.length / 2) : at + step; while (gapNodes[i] && gapNodes[i].disabled) i += step > 0 ? 1 : -1; if (gapNodes[i]) gapNodes[i].focus({ preventScroll: true });
    });
    document.addEventListener('visibilitychange', function () { document.body.classList.toggle('asleep', document.hidden); if (document.hidden) endDrag(); });

    document.title = tx(X.TITLE); $('bHome').innerHTML = HOME; $('bHome').setAttribute('aria-label', T('Về sân ga', 'Home')); $('bHome').onclick = function () { FX.sound('tap'); home(); }; FX.soundButton($('soundSlot'));
    window.TrainNow = { play: play, home: home, book: book, stations: stations, state: function () { return g; }, busy: function () { return busy; }, told: function () { return !!told; }, kept: function () { return kept; }, coach: coach, geo: function () { return geo; } };
    var first = half(); if (first) back(first); else home(); G9K.ready();
});
