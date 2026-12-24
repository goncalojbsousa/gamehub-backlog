/** Chip Thám Tử Qua Sông · screens, taps and keys, moving things about, rounds (docs/nghiep-vu/92-river-detective.md). Game9K's own code. */
// The player's save comes first (G9K.load, docs/nghiep-vu/100-ban-luu-toan-cuc.md): back in the very case they were on.
G9K.load({ old: 'g9k_river_detective_v1', progress: RiverCore.reached, round: ['now'], show: RiverCore.label }).then(function (saved) {
    'use strict';
    var P = RiverCore, X = RiverText, A = RiverArt, KINDS = ['kg', 'guard', 'lamp'];
    var still = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches), SAIL = still ? 60 : 980;
    function $(id) { return document.getElementById(id); }
    function tx(p) { return T(p[0], p[1]); }
    function name(a) { return tx(X.NAMES[a]); }
    function fill(p, o) { var t = tx(p).replace(/\{(\w)\}/g, function (_, k) { return o[k]; }); return t.charAt(0).toUpperCase() + t.slice(1); }
    function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
    function button(cls, text, fn) { var b = el('button', cls, text); b.type = 'button'; b.onclick = function () { FX.sound('tap'); fn(); }; return b; }
    function put(parent) { for (var i = 1; i < arguments.length; i++) parent.appendChild(arguments[i]); return parent; }
    function ico(path) { return '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">' + path + '</svg>'; }
    var HOME = ico('<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>'), CLOSE = ico('<path d="M6 6l12 12M18 6L6 18"/>'), UP = ico('<path d="M12 20V5M5 12l7-7 7 7"/>'), UNDO = ico('<path d="M9 14L4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3"/>'), AGAIN = ico('<path d="M20 11a8 8 0 1 0-2 6M20 4v7h-7"/>'), BULB = ico('<path d="M9 18h6M10 21h4M8 14a6 6 0 1 1 8 0l-1 2H9z"/>');
    function star(on) { return '<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M30 5l7.6 16 17.4 2.3-12.7 12.1 3.2 17.3L30 44.2 14.5 52.7l3.2-17.3L5 23.3 22.4 21z" fill="' + (on ? '#ffc52e' : '#e3e6f0') + '" stroke="' + (on ? '#b87900' : '#c3c9da') + '" stroke-width="3.5" stroke-linejoin="round"/></svg>'; }

    // ─── What is kept ───
    var kept;
    /** record: most stars ever held, also after a restart. now: the case on the table, its crossings and hints. */
    function read(old) {
        kept = { stars: { kg: [], guard: [], lamp: [] }, plays: 0, day: {}, record: 0, now: null };
        if (old) { KINDS.forEach(function (k) { P.LEVELS[k].forEach(function (_, i) { kept.stars[k][i] = Math.max(0, Math.min(3, (old.stars && old.stars[k] && old.stars[k][i]) | 0)); }); }); kept.plays = Math.max(0, old.plays | 0); if (old.day && old.day.n > 0) kept.day = { n: old.day.n | 0, best: old.day.best | 0 }; kept.record = Math.max(P.reached(kept), Math.min(P.MOST, old.record | 0)); kept.now = P.resume(old.now) ? old.now : null; }
    }
    read(saved);
    function save(restart) { kept.record = Math.max(kept.record, P.reached(kept)); if (s && !s.done) kept.now = { type: ref.type, n: ref.n, log: s.log.map(function (q) { return q[3]; }), hints: s.hints, rival: rival }; else kept.now = null; G9K.save(kept, { restart: restart === true }); }
    function got(k, i) { return kept.stars[k][i] || 0; }
    function sum(k) { return P.LEVELS[k].reduce(function (n, _, i) { return n + got(k, i); }, 0); }
    function firstOpen(k) { for (var i = 0; i < P.LEVELS[k].length; i++) if (!got(k, i)) return i; return -1; }
    /** The next two after the last one solved are open, so nobody is stuck behind one puzzle. */
    function open(k, i) { var f = firstOpen(k); return f < 0 || i <= f + 2 || got(k, i) > 0; }
    function nextUp() { for (var j = 0; j < KINDS.length; j++) { var f = firstOpen(KINDS[j]); if (f >= 0) return { type: KINDS[j], n: f }; } return { type: 'free', n: Math.floor(Math.random() * P.FREE) }; }
    function today() { return P.dayOf(Date.now()); }
    function title(ref) { return KINDS.indexOf(ref.type) >= 0 ? tx(X.CASE) + ' ' + (ref.n + 1) + ': ' + tx(X.CASES[ref.type][ref.n]) : ref.type === 'day' && ref.n === today() ? tx(X.DAY) : ref.type === 'day' ? T('Đò của một ngày khác', 'Ferry of another day') : tx(X.FREE); }
    function unit(p, n) { return p.kind === 'lamp' ? T(n + ' phút', n + ' min') : T(n + ' lượt', n + (n === 1 ? ' trip' : ' trips')); }

    // ─── The table ───
    var s = null, ref = null, rival = 0, inRound = false, busy = false, carry = 0, timer = 0, cast = [], geo = null, scene = 'morning', told = {};
    var field = $('field'), land = $('land');
    function sceneOf(r) { if (!r) return 'morning'; if (s && s.p.kind === 'lamp') return 'night'; if (r.type === 'day' || r.type === 'free') return ['morning', 'noon', 'dusk'][r.n % 3]; return r.type === 'guard' ? (r.n < 4 ? 'noon' : 'dusk') : r.n < 4 ? 'morning' : r.n < 8 ? 'noon' : 'dusk'; }
    /** Where everything stands on this screen: far bank above, river, near bank below. */
    function measure() {
        var W = field.clientWidth || 1, H = field.clientHeight || 1, low = H < 460, n = s ? s.p.who.length : 4, side = low ? 62 : 0, room = W - side;
        document.body.classList.toggle('low', low);
        var slot = Math.min(low ? 84 : 128, (room - 10) / n), zig = H > 700 && n > 4 && slot < 90, tight = !low && !zig && n > 4 && slot < 72, h = Math.min(tight ? 90 : slot * (zig ? 1.95 : 1.34), H * (low ? 0.23 : 0.158)), w = h / 1.3625, step = zig ? h * 0.5 : tight ? 15 : 0, top = low ? 6 : 62, foot = low ? 20 : 78; if (zig || tight) slot = Math.min(slot, (room - w - 8) / (n - 1));
        var pairs = !low && s && s.p.kind === 'guard' ? 34 : 0, slack = Math.max(0, H - 640), farFeet = top + pairs + h * 0.9 + step + slack * 0.24 + (low ? 0 : 4), nearFeet = H - foot, farEdge = farFeet + 15, nearEdge = nearFeet - h - step - 2, river = nearEdge - farEdge;
        var sign = s && s.p.kind === 'lamp', bw = Math.min(room * 0.74, 400, river * (low ? 1.9 : 1.25)); bw = Math.max(bw, Math.min(room * 0.7, 226)); var bh = sign ? 58 : bw * 0.375; if (sign) bw = Math.min(bw, Math.max(250, w * 2.5));
        var seatW = Math.min(w * 0.94, bw * (sign ? 0.36 : s && s.p.kind === 'kg' ? 0.215 : 0.27)), nearBoat = nearEdge + (sign ? -bh * 0.3 : 5) - bh, farBoat = Math.min(nearBoat - 20, farEdge + h * (sign ? 0.86 : 0.55) - (sign ? 0 : bh * 0.2));
        return { W: W, H: H, k: Math.max(0.75, Math.min(1.5, H / 700)), room: room, slot: slot, w: w, h: h, farFeet: farFeet, nearFeet: nearFeet, step: step, farTop: farFeet - step - h * 0.36, farEdge: farEdge, nearEdge: nearEdge, bw: bw, bh: bh, seatW: seatW, x: (room - bw) / 2, y: [nearBoat, farBoat], sign: sign };
    }
    var painted = '';
    function paint() {
        var g = geo, dpr = Math.min(2, devicePixelRatio || 1), key = [scene, g.W, g.H, dpr, g.farTop | 0, g.nearEdge | 0].join(); if (key === painted) return; painted = key;
        land.width = Math.round(g.W * dpr); land.height = Math.round(g.H * dpr); var c = land.getContext('2d', { alpha: false }); c.setTransform(dpr, 0, 0, dpr, 0, 0); A.land(c, scene, g.W, g.H, g, g.k); if (g.sign) A.bridge(c, g.room / 2, g.bw + 14, g.farEdge - 4, g.nearEdge + 12, g.k);
        var waves = $('waves'); waves.textContent = ''; for (var i = 0; i < 9; i++) { var w = el('i', 'wave'); w.style.cssText = 'left:' + (i * 37 % 92) + '%;top:' + Math.round(g.farEdge + 24 + (i * 0.618 % 1) * (g.nearEdge - g.farEdge - 40)) + 'px;width:' + (20 + i * 7 % 30) + 'px;animation-delay:' + -i * 1.3 + 's' + (scene === 'night' ? ';opacity:.3;background:rgba(170,185,255,.4)' : ''); waves.appendChild(w); }
    }
    function at(node, x, y) { node.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)'; }
    function on(i) { return ((s.aboard | carry) >> i & 1) === 1; }
    /** Puts everybody where the rules say they are; CSS moves them there. */
    function place() {
        var g = geo, p = s.p, n = p.who.length, seats = [], chipUp = p.kind === 'guard', i; for (i = 0; i < n; i++) if (on(i)) seats.push(i);
        var count = seats.length + (chipUp ? 1 : 0), seat = g.sign ? g.seatW : Math.min(g.w * 0.96, g.bw * 0.84 / Math.max(3, count)), gap = seat * (g.sign ? 1.3 : 1.02), mid = g.room / 2 - (count > 2 ? g.bw * 0.05 : 0), by = g.y[s.side];
        function seatAt(node, k) { var size = Math.min(1, seat / g.w); node.style.transform = 'translate(' + (mid + (k - (count - 1) / 2) * gap - g.w / 2).toFixed(1) + 'px,' + (by + (g.sign ? -2 : g.bh * 0.5) - g.h * (1 + size) / 2).toFixed(1) + 'px) scale(' + size.toFixed(3) + ')'; }
        cast.forEach(function (node, i) {
            node.style.width = g.w + 'px'; node.style.height = g.h + 'px';
            if (i === n) { seatAt(node, 0); return; }
            var far = s.far >> i & 1, up = on(i); node.classList.toggle('on', up); node.classList.toggle('far', !up && !!far);
            if (up) seatAt(node, seats.indexOf(i) + (chipUp ? 1 : 0)); else at(node, g.room / 2 + (i - (n - 1) / 2) * g.slot - g.w / 2, (far ? g.farFeet : g.nearFeet) - g.h - (i % 2 ? 0 : g.step));
            node.setAttribute('aria-pressed', String(up)); node.setAttribute('aria-label', name(p.who[i].a) + (p.kind === 'guard' ? '' : ', ' + p.who[i].v + (p.kind === 'kg' ? ' kg' : T(' phút', ' min'))) + (up ? T(', đã lên', ', aboard') : far ? T(', đã sang bờ', ', across') : ''));
        });
        // whoever would be left alone with somebody they fear shows it before the boat goes
        var here = (s.side ? s.far : ~s.far) & ~(s.aboard | carry), left = s.done ? 0 : here; cast.forEach(function (node, i) { node.classList.toggle('scared', i < n && !A.THINGS[p.who[i].a] && !!(p.clash || []).some(function (q) { return q[1] === i && left >> i & 1 && left >> q[0] & 1; })); });
        [$('back'), $('front')].forEach(function (b) { b.style.width = g.bw + 'px'; b.style.height = g.bh + 'px'; at(b, g.x, by); });
        if (g.sign) { var r = Math.hypot(g.W, g.H) * 2.1, lh = g.h * 0.42; $('light').style.width = $('light').style.height = r + 'px'; at($('light'), g.room / 2 - r / 2, by - g.h * 0.5 - r / 2); $('lampPic').style.height = lh + 'px'; $('lampPic').style.width = lh * 0.72 + 'px'; at($('lampPic'), g.room / 2 - lh * 0.36, by - lh); }
        paintHud();
    }
    function paintHud() {
        var p = s.p, no = P.refuse(p, s.far, s.side, s.aboard), front = $('front'), g = front.querySelector('.gauge'), sum = P.load(p, s.aboard), heavy = no && no.why === 'heavy';
        $('count').textContent = unit(p, s.cost); $('goal').textContent = T('Ít nhất: ', 'Best: ') + s.best + (rival ? T(' · Bạn: ', ' · Friend: ') + rival : '');
        if (p.kind === 'kg') { g.querySelector('b').textContent = sum; g.querySelector('.bar i').style.transform = 'scaleX(' + Math.min(1, sum / p.cap) + ')'; }
        else if (p.kind === 'guard') g.querySelectorAll('.seat').forEach(function (q, i) { q.classList.toggle('on', i < sum); });
        else { var slow = 0; p.who.forEach(function (w, i) { if (s.aboard >> i & 1) slow = Math.max(slow, w.v); }); g.querySelector('b').textContent = '+' + slow; }
        front.classList.toggle('heavy', !!heavy); $('back').classList.toggle('heavy', !!heavy); front.classList.toggle('ready', !no && !busy); front.classList.toggle('back', s.side === 1);
        $('hull').setAttribute('aria-label', (p.kind === 'lamp' ? T('Qua cầu', 'Cross the bridge') : T('Chèo đò', 'Row the boat')) + (p.kind === 'kg' ? ', ' + sum + '/' + p.cap + ' kg' : ''));
        $('bUndo').disabled = busy || (!s.log.length && !s.aboard); $('bAgain').disabled = busy || (!s.log.length && !s.aboard); $('bHint').disabled = busy;
    }
    function build() {
        var p = s.p, box = $('cast'), front = $('front').querySelector('.rock'); box.textContent = ''; cast = [];
        p.who.forEach(function (w, i) { var b = el('button', 'who'); b.type = 'button'; var inn = el('div', 'in idle'), size = p.kind === 'kg' ? 0.84 + 0.16 * w.v / p.who[0].v : A.THINGS[w.a] ? 0.84 : 1; inn.innerHTML = A.svg(w.a); inn.firstChild.style.cssText = 'transform:scale(' + size.toFixed(2) + ');transform-origin:50% 100%'; inn.firstChild.querySelectorAll('.eye').forEach(function (e) { e.style.animationDelay = -i * 1.7 + 's'; }); b.appendChild(inn); if (p.kind !== 'guard') { var t = el('span', 'tag'); t.innerHTML = p.kind === 'kg' ? w.v + '<small> kg</small>' : w.v + '<small>' + T(' phút', ' min') + '</small>'; b.appendChild(t); } b.dataset.n = i + 1; b.onclick = function () { tap(i); }; cast.push(b); }); // the back row first, so the front row stands before it
        cast.forEach(function (b, i) { if (i % 2 === 0) box.appendChild(b); }); cast.forEach(function (b, i) { if (i % 2) box.appendChild(b); });
        if (p.kind === 'guard') { var c = el('div', 'who on sail'), q = el('div', 'in idle'); q.innerHTML = A.svg('chip'); c.appendChild(q); box.insertBefore(c, box.firstChild); cast.push(c); }
        $('back').querySelector('.rock').innerHTML = geo.sign ? '' : A.boatBack(); $('front').classList.toggle('sign', geo.sign); $('light').hidden = $('lampPic').hidden = !geo.sign; if (geo.sign) $('lampPic').innerHTML = A.lamp();
        var seat = ''; for (var i = 0; i < p.cap; i++) seat += '<i class="seat"></i>';
        front.innerHTML = (geo.sign ? '<div class="plate"></div>' : A.boatFront()) + '<div class="gauge">' + (p.kind === 'kg' ? '<div><b>0</b><small> / ' + p.cap + ' kg</small></div><div class="bar"><i></i></div>' : p.kind === 'guard' ? '<div>' + seat + '</div>' : '<div><b>+0</b><small>' + T(' phút', ' min') + '</small></div>') + '</div><span class="go">' + UP + '</span>';
        var pairs = $('pairs'); pairs.textContent = ''; pairs.classList.toggle('many', (p.clash || []).length > 4); (p.clash || []).forEach(function (q) { var a = p.who[q[0]].a, b = p.who[q[1]].a, m = el('span'); m.innerHTML = A.svg(a) + '<i>✕</i>' + A.svg(b); m.setAttribute('role', 'img'); m.setAttribute('aria-label', T('Không để riêng: ', 'Never alone together: ') + name(a) + ', ' + name(b)); pairs.appendChild(m); });
    }
    function resize() { geo = measure(); if (!s) { geo.farTop = geo.H * 0.24; geo.farEdge = geo.H * 0.36; geo.nearEdge = geo.H * 0.74; geo.sign = false; } paint(); if (s) snap(); }
    /** A new puzzle or a turned phone: everything is simply there, nothing slides in. */
    function snap() { field.classList.add('snap'); place(); void field.offsetWidth; requestAnimationFrame(function () { field.classList.remove('snap'); }); }
    addEventListener('resize', resize);

    // ─── Saying things ───
    function toast(text, bad) { var t = $('toast'); t.hidden = true; void t.offsetWidth; t.textContent = text; t.className = 'toast' + (bad ? ' bad' : ''); t.hidden = false; $('chipSays').hidden = true; clearTimeout(toast.t); toast.t = setTimeout(function () { t.hidden = true; }, 2300); }
    /** Chip's hints: only in the first three rounds and the first time a chapter is met, one line at a time. */
    function chip(id, line) { if (told[id] || (kept.plays > 3 && id.indexOf('kind') !== 0)) return; told[id] = 1; $('toast').hidden = true; $('chipFace').innerHTML = '<svg viewBox="28 -10 144 156"><image href="chip.svg" x="28" y="-10" width="144" height="156"/><g transform="translate(-6 -20)">' + A.glass(134, 124, 22) + '</g></svg>'; $('chipText').textContent = tx(line); $('chipSays').hidden = false; clearTimeout(chip.t); chip.t = setTimeout(hush, 9000); }
    function hush() { $('chipSays').hidden = true; }
    function wiggle(node, cls, ms) { node.classList.remove(cls); void node.offsetWidth; node.classList.add(cls); setTimeout(function () { node.classList.remove(cls); }, ms || 450); }
    /** Chip moves with the boat when the boat moves, and quickly aside when somebody steps in. */
    function withBoat(yes) { if (s.p.kind === 'guard') cast[s.p.who.length].classList.toggle('sail', yes); }
    function unglow() { cast.forEach(function (n) { n.classList.remove('glow'); }); }

    // ─── Playing ───
    function tap(i) {
        if (!s || busy || s.done) return; var node = cast[i], lamp = s.p.kind === 'lamp';
        if (!P.toggle(s, i)) { wiggle(node, 'no'); FX.sound('bad'); toast(tx((s.far >> i & 1) !== s.side ? X.NO.away : X.NO.full), true); return; }
        begin(); node.classList.remove('glow', 'sail'); wiggle(node, 'hop'); withBoat(false); FX.sound('tap'); hush(); place();
        var no = P.refuse(s.p, s.far, s.side, s.aboard); if (no && no.why === 'heavy') { [$('front'), $('back')].forEach(function (b) { wiggle(b, 'rocky', 650); }); FX.sound('bad'); if (navigator.vibrate) navigator.vibrate(25); toast(tx(X.NO.heavy), true); }
        else if (!s.trips && s.aboard) chip('row', lamp ? X.TIPS.rowLamp : X.TIPS.row);
    }
    function go() {
        if (!s || busy || s.done) return; var group = s.aboard, no = P.row(s), p = s.p;
        if (no) {
            [$('front'), $('back')].forEach(function (b) { wiggle(b, 'rocky', 650); }); FX.sound('bad');
            if (no.why === 'clash') { var a = p.who[no.pair[0]].a, b = p.who[no.pair[1]].a; no.pair.forEach(function (i) { wiggle(cast[i], 'no'); }); toast(fill(A.THINGS[b] ? X.NO.eat : X.NO.scare, { a: T(name(a).toLowerCase(), 'the ' + name(a).toLowerCase()), b: T(name(b).toLowerCase(), (A.THINGS[b] ? '' : 'the ') + name(b).toLowerCase()) }), true); }
            else toast(tx(no.why === 'heavy' ? X.NO.heavy : p.kind === 'lamp' ? X.NO.emptyLamp : X.NO.empty), true); return;
        }
        begin(); if (!s.done) save(); busy = true; carry = group; unglow(); hush(); $('toast').hidden = true; FX.sound('drop'); cast.forEach(function (n, i) { n.classList.toggle('sail', i === p.who.length || !!(group >> i & 1)); }); place();
        var mine = s; timer = setTimeout(function () {
            if (s !== mine) return; carry = 0; busy = false; cast.forEach(function (n, i) { if (i < p.who.length) n.classList.remove('sail'); if (group >> i & 1) wiggle(n, 'hop'); }); place(); FX.sound('tap');
            if (s.done) finish(); else if (s.trips === 1 && p.kind !== 'guard') chip('back', p.kind === 'lamp' ? X.TIPS.backLamp : X.TIPS.back); else if (s.trips === 1) chip('alone', X.TIPS.alone);
        }, SAIL);
    }
    function undo() { if (!s || busy || s.done) return; unglow(); withBoat(true); if (P.undo(s)) { save(); FX.sound('drop'); place(); } }
    function again() { if (!s || busy) return; unglow(); withBoat(true); P.restart(s); save(); FX.sound('drop'); place(); }
    function hint() { if (!s || busy || s.done) return; begin(); var m = P.hint(s); save(); s.aboard = 0; unglow(); cast.forEach(function (n, i) { if (m >> i & 1) n.classList.add('glow'); }); place(); toast(m ? T('Thử những bạn đang sáng xem', 'Try the ones that glow') : T('Lượt này Chip chèo một mình', 'Chip rows alone this time')); }
    /** Back in an unfinished case, the round starts with the first thing done, not with the page. */
    function begin() { if (!inRound) { inRound = true; G9K.roundStart(); } }
    /** One puzzle opened = one round. Leaving before the end closes it without a score. */
    function leave() { clearTimeout(timer); clearTimeout(chip.t); clearTimeout(toast.t); busy = false; carry = 0; if (inRound) { inRound = false; G9K.roundEnd(); } hush(); $('toast').hidden = true; }
    function play(r, friend, back) {
        var p = P.puzzle(r); if (!p) return home(); leave(); ref = r; rival = friend || 0; s = back || P.create(p); scene = sceneOf(r); if (!back) kept.plays++; save(); shut(); $('play').hidden = false; geo = measure(); build(); paint(); snap();
        if (!back) begin(); var id = 'kind-' + p.kind, first = P.LEVELS[p.kind].every(function (_, i) { return !got(p.kind, i); });
        if (first && p.kind !== 'kg' && !told[id]) chip(id, X.CHAPTERS[p.kind].say); else if (kept.plays <= 3 && !told.on) chip('on', p.kind === 'lamp' ? X.TIPS.onLamp : X.TIPS.on); else toast(title(r));
        $('hull').focus({ preventScroll: true });
    }
    function finish() {
        var st = P.stars(s), pts = P.points(s), level = KINDS.indexOf(ref.type) >= 0; inRound = false; busy = true; G9K.roundEnd(pts); FX.sound('win'); if (st === 3) FX.confetti(); cast.forEach(function (n) { n.classList.add('cheer'); });
        if (level) kept.stars[ref.type][ref.n] = Math.max(got(ref.type, ref.n), st); else if (ref.type === 'day' && ref.n === today() && (kept.day.n !== ref.n || !kept.day.best || s.cost < kept.day.best)) kept.day = { n: ref.n, best: s.cost }; save();
        var mine = s; timer = setTimeout(function () { if (s === mine) result(st, pts); }, still ? 200 : 1100);
    }

    // ─── Pages ───
    var veil = $('veil');
    function shut() { veil.hidden = true; veil.textContent = ''; }
    function sheet(cls) { veil.textContent = ''; veil.className = 'veil ' + (cls || ''); veil.hidden = false; var b = el('div', 'sheet'); b.tabIndex = -1; veil.appendChild(b); b.focus({ preventScroll: true }); return b; }
    function head(b, text, fn) { var h = el('div', 'head'), c = button('round', '', fn); c.innerHTML = CLOSE; c.setAttribute('aria-label', T('Đóng', 'Close')); put(b, put(h, el('h1', '', text), c)); }
    function show(list, wrap) { var d = el(wrap || 'div'); d.innerHTML = list.map(A.svg).join(''); return d; }
    function home() {
        leave(); s = null; ref = null; if (kept.now) save(); $('play').hidden = true; scene = 'morning'; resize(); var b = sheet('home'), n = nextUp();
        var pic = el('div', 'pic'), k = document.createElement('canvas'); pic.appendChild(k); b.appendChild(pic);
        put(b, el('h1', '', tx(X.TITLE)), el('p', 'sub', tx(X.HELLO)));
        var c = button('cta', T('Chơi', 'Play'), function () { play(n); }); if (kept.plays) put(c, el('small', '', title(n))); b.appendChild(c);
        var ch = el('div', 'chaps'), who = { kg: ['mother', 'brother'], guard: ['wolf', 'goat'], lamp: ['rabbit', 'tortoise'] };
        KINDS.forEach(function (kind) { var q = button('chap', '', function () { levels(kind); }), f = el('span'); f.innerHTML = '<span class="star">★</span> ' + sum(kind) + '/' + P.LEVELS[kind].length * 3; ch.appendChild(put(q, show(who[kind]), el('b', '', tx(X.CHAPTERS[kind].name)), f)); }); b.appendChild(ch);
        var done = kept.day.n === today() && kept.day.best; put(b, put(el('div', 'two'), button('plain', tx(X.DAY) + (done ? ' ✓' : ''), function () { play({ type: 'day', n: today() }); }), button('plain', tx(X.FREE), function () { play({ type: 'free', n: Math.floor(Math.random() * P.FREE) }); }), button('plain', tx(X.CODE), enter), button('plain', tx(X.BOOK), book)));
        if (kept.record > P.reached(kept)) b.appendChild(el('p', 'fine', T('Kỷ lục của bạn: ' + kept.record + ' sao.', 'Your record: ' + kept.record + ' stars.')));
        if (P.reached(kept)) b.appendChild(button('plain wide b-restart', T('Chơi lại từ đầu', 'Start over'), restart)); if (G9K.canRestore()) b.appendChild(button('plain wide b-restore', T('Mở lại bản trước đó', 'Go back to the earlier save'), goBack));
        var w = pic.clientWidth, h = pic.clientHeight, dpr = Math.min(2, devicePixelRatio || 1); if (!h) return; k.width = w * dpr; k.height = h * dpr; var g = k.getContext('2d'); g.scale(dpr, dpr); A.land(g, 'morning', w, h, { farTop: h * 0.3, farEdge: h * 0.42, nearEdge: h * 0.97 }, h / 200);
        var bw = Math.min(w * 0.76, h * 1.75), bh = bw * 0.375, x = (w - bw) / 2, y = h * 0.93 - bh, ch2 = bh * 1.02; function box(html, l, t, ww, hh) { var d = el('div'); d.innerHTML = html; d.style.cssText = 'left:' + l + 'px;top:' + t + 'px;width:' + ww + 'px;height:' + hh + 'px'; pic.appendChild(d); }
        box(A.boatBack(), x, y, bw, bh); ['chip', 'goat', 'capybara', 'panda'].forEach(function (a, i) { box(A.svg(a), x + bw * (0.13 + i * 0.185), y + bh * 0.52 - ch2, ch2 / 1.3625, ch2); }); box(A.boatFront(), x, y, bw, bh);
    }
    function restart() {
        var b = sheet(); put(b, el('h1', '', T('Chơi lại từ đầu?', 'Start over?')), el('p', 'sub', T('Mọi chương trở về vụ 1. Kỷ lục và bảng xếp hạng vẫn giữ nguyên. Đổi ý thì mở lại được ở bến.', 'Every chapter goes back to case 1. Your record and the leaderboard stay. If you change your mind, you can go back from the pier.')), button('cta', T('Giữ nguyên', 'Keep my cases'), home),
            button('plain wide x-restart', T('Chơi lại từ đầu', 'Start over'), function () { KINDS.forEach(function (k) { kept.stars[k] = []; }); save(true); home(); }));
    }
    function goBack() { G9K.restore().then(function (old) { if (old) read(old); arrive(); }); }
    /** Where the player was: in the middle of a case, or at the pier. */
    function arrive() { var n = kept.now, back = P.resume(n); if (back) play({ type: n.type, n: n.n }, n.rival | 0, back); else home(); }
    function levels(kind) {
        var b = sheet('home'); head(b, tx(X.CHAPTERS[kind].name), home); b.appendChild(el('p', 'sub', tx(X.CHAPTERS[kind].say))); var g = el('div', 'levels'), f = firstOpen(kind);
        P.LEVELS[kind].forEach(function (_, i) { var n = got(kind, i), q = button(i === f ? 'next' : '', String(i + 1), function () { play({ type: kind, n: i }); }), m = el('small'); m.innerHTML = '<i>' + '★★★'.slice(0, n) + '</i>' + '★★★'.slice(n); q.appendChild(m); q.disabled = !open(kind, i); q.setAttribute('aria-label', tx(X.CASE) + ' ' + (i + 1) + ', ' + tx(X.CASES[kind][i]) + ', ' + n + T(' sao', ' stars')); g.appendChild(q); }); b.appendChild(g);
    }
    function result(st, pts) {
        var b = sheet(), p = s.p, r = ref, mine = s, over = s.cost - s.best, level = KINDS.indexOf(r.type) >= 0, more = level && r.n + 1 < P.LEVELS[r.type].length;
        b.appendChild(el('h1', '', T('Giải xong vụ này!', 'Case solved!'))); b.appendChild(el('p', 'sub', title(r)));
        var t = el('div', 'stars'); t.innerHTML = star(st > 0) + star(st > 1) + star(st > 2); t.setAttribute('role', 'img'); t.setAttribute('aria-label', st + T(' sao', ' stars')); put(b, t, el('b', 'big' + (over ? '' : ' perfect'), unit(p, s.cost)));
        put(b, el('p', 'sub', (over ? T('Cách gọn nhất là ', 'The shortest way takes ') + unit(p, s.best) + '.' : T('Không ai đi gọn hơn được nữa!', 'Nobody can do better!')) + (rival ? ' ' + T('Bạn của bạn: ', 'Your friend: ') + unit(p, rival) + '.' : '') + ' ' + T('Điểm: ', 'Score: ') + num(pts) + (s.hints ? T(' (có dùng gợi ý)', ' (with hints)') : '')));
        if (over || s.hints) b.appendChild(button('cta', T('Đi lại cho gọn hơn', 'Try a shorter way'), function () { play(r, rival); }));
        var next = button(over || s.hints ? 'plain' : 'cta', more ? T('Vụ tiếp theo', 'Next case') : level ? T('Sang chương khác', 'Another chapter') : tx(X.FREE), function () { play(more ? { type: r.type, n: r.n + 1 } : level ? nextUp() : { type: 'free', n: Math.floor(Math.random() * P.FREE) }); });
        var two = el('div', 'two'); if (over || s.hints) two.appendChild(next); else b.appendChild(next);
        put(two, button('plain', T('Thách bạn', 'Challenge a friend'), function () { share(mine, r, st, pts); }), button('plain', T('Máy tìm thế nào?', 'How a computer does it'), function () { book(function () { result(st, pts); }); })); if (two.children.length < 3) b.appendChild(two); else { b.appendChild(two); two.lastChild.style.gridColumn = '1 / -1'; }
        b.appendChild(button('plain wide', T('Về bến', 'Back to the pier'), home));
    }
    function share(g, r, st, pts) {
        var b = sheet(), code = P.encode(r, g.cost), line = T('Thám tử Chip có một vụ cho bạn! Mình hết ' + unit(g.p, g.cost) + '. Mở game9k.com/play/g9k-river-detective, bấm "Nhập mã": ' + code, 'Detective Chip has a case for you! I took ' + unit(g.p, g.cost) + '. Open game9k.com/play/g9k-river-detective and enter this code: ' + code);
        head(b, T('Thách bạn', 'Challenge a friend'), function () { result(st, pts); }); put(b, el('p', 'sub', T('Gửi mã này. Bạn của bạn sẽ gặp đúng câu đố bạn vừa giải.', 'Send this code. Your friend gets the very puzzle you just solved.')), el('b', 'code', code));
        var c = button('cta', T('Chép lời thách', 'Copy the challenge'), function () { function ok() { c.textContent = T('Đã chép!', 'Copied!'); } function by() { var a = el('textarea'); a.value = line; a.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(a); a.select(); try { if (document.execCommand('copy')) ok(); } catch (e) { /* the code is on the screen to copy by hand */ } a.remove(); } if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(line).then(ok, by); else by(); }); b.appendChild(c);
    }
    function enter() {
        var b = sheet('home'); head(b, tx(X.CODE), home); b.appendChild(el('p', 'sub', T('Mã có 7 chữ và số, bạn của bạn gửi cho.', 'Seven letters and digits, sent by a friend.'))); var i = el('input', 'code'); i.maxLength = 9; i.autocomplete = 'off'; i.spellcheck = false; i.setAttribute('autocapitalize', 'characters'); i.setAttribute('aria-label', T('Mã câu đố', 'Puzzle code')); var m = el('p', 'sub bad', ''); m.setAttribute('role', 'alert');
        function ok() { var d = P.decode(i.value); if (d) play(d.ref, d.result); else { m.textContent = T('Mã chưa đúng, bạn xem lại từng chữ nhé.', 'That code does not match. Check each letter.'); FX.shake(i); FX.sound('bad'); } } i.onkeydown = function (e) { e.stopPropagation(); if (e.key === 'Enter') ok(); }; put(b, i, m, button('cta', T('Mở câu đố', 'Open the puzzle'), ok)); if (window.matchMedia && matchMedia('(pointer: fine)').matches) i.focus();
    }
    function book(back) {
        var b = sheet(back ? '' : 'home'), p = s ? s.p : P.LEVELS.kg[3], a, r = ref; if (p.kind === 'lamp') { p = P.LEVELS.kg[3]; r = null; } a = P.solve(p); head(b, tx(X.BOOK), typeof back === 'function' ? back : home);
        function machine() { var f = el('div', 'fact'), c = el('div', 'chart'), most = Math.max.apply(null, a.layers); put(f, el('h2', '', tx(X.MACHINE.head)), el('p', '', tx(X.MACHINE.text)), el('p', 'fine', fill(X.MACHINE.chart, { p: s && r ? title(r) : title({ type: 'kg', n: 3 }) }))); a.layers.forEach(function (n) { var i = el('i'); i.style.height = Math.max(6, n / most * 72) + 'px'; i.appendChild(el('span', '', String(n))); c.appendChild(i); }); put(f, c, el('p', '', tx(X.MACHINE.name))); b.appendChild(f); }
        if (back) machine(); X.BOOK_PAGES.forEach(function (q) { var f = el('div', 'fact'), w = show(q.pic); w.className = 'row'; put(b, put(f, w, el('h2', '', tx(q.head)), el('p', '', tx(q.text)))); }); if (!back) machine(); b.appendChild(el('p', 'fine', tx(X.FINE)));
    }

    // ─── Start ───
    [['bUndo', UNDO, T('Lùi', 'Undo'), undo], ['bAgain', AGAIN, T('Lại', 'Restart'), again], ['bHint', BULB, T('Gợi ý', 'Hint'), hint]].forEach(function (q) { var b = $(q[0]); b.innerHTML = q[1] + '<span></span>'; b.lastChild.textContent = q[2]; b.setAttribute('aria-label', q[2]); b.onclick = q[3]; });
    $('bHome').innerHTML = HOME; $('bHome').setAttribute('aria-label', T('Về bến', 'Back to the pier')); $('bHome').onclick = function () { FX.sound('tap'); home(); }; $('hull').onclick = go; FX.soundButton($('soundSlot'));
    addEventListener('keydown', function (e) {
        if (e.ctrlKey || e.metaKey || e.altKey) return; if (e.key === 'Escape' && !veil.hidden) { var c = veil.querySelector('.head .round'); if (c) c.click(); return; } if (!s || !veil.hidden) return;
        var n = '123456789'.indexOf(e.key); if (n >= 0 && n < s.p.who.length) tap(n); else if ((e.key === ' ' || e.key === 'Enter') && !(document.activeElement && document.activeElement.tagName === 'BUTTON' && document.activeElement !== $('hull'))) { e.preventDefault(); if (!e.repeat) go(); } else if (e.key === 'z' || e.key === 'Backspace') undo(); else if (e.key === 'r') again(); else if (e.key === 'h') hint();
    });
    document.title = tx(X.TITLE); window.RiverNow = { state: function () { return s; }, busy: function () { return busy; }, play: play };
    arrive(); G9K.ready();
});
