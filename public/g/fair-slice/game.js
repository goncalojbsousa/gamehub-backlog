/** Chip Chia Phần · screens, swiping, showing the pieces, rounds (docs/nghiep-vu/99-chia-phan-va-doan-con-gi.md). Game9K's own code. */
(function () {
    'use strict';
    var P = SliceCore, X = SliceText, A = SliceArt, S = Sheet, el = S.el, put = S.put, button = S.button, KEY = 'g9k_fair_slice_v1', DUEL = [0, 1, 2, 3, 4, 6, 7];
    var still = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches), BLUE = '#2478c4', GREEN = '#2c8a4d';
    var FACES = ['chip.svg', '../river-detective/sister.svg', '../river-detective/brother.svg', '../river-detective/mother.svg', '../river-detective/father.svg', '../chip-runner/friend.svg'];
    function $(id) { return document.getElementById(id); }
    function tx(p, o) { return T(p[0], p[1]).replace(/\{(\w)\}/g, function (_, k) { return o[k]; }); }
    function one(n) { return n.toLocaleString(document.documentElement.lang === 'vi' ? 'vi-VN' : 'en-US', { maximumFractionDigits: 1 }); }
    function pct(part) { return one(part * 100) + '%'; }

    var kept = S.read(KEY); kept = { best: Math.max(0, kept.best | 0), plays: Math.max(0, kept.plays | 0), day: kept.day && kept.day.n > 0 ? { n: kept.day.n | 0, best: kept.day.best | 0 } : {} };
    function save() { S.keep(KEY, kept); }
    function today() { return P.dayOf(Date.now()); }

    // ─── The round ───
    var g = null, geo = null, aim = null, inRound = false, field = $('field'), board = $('board'), c = board.getContext('2d'), back = document.createElement('canvas'), backKey = '', raf = 0;
    /** mode: 'free', 'day' or 'duel'. who = whose turn (0 or 1) in a duel. */
    function play(mode, seed) {
        leave(); S.close(); var all = P.round(seed); g = { mode: mode, seed: seed, tasks: mode === 'duel' ? DUEL.map(function (i) { return all[i]; }) : all, i: -1, sum: 0, marks: [], wins: [0, 0], phase: 'aim', at: 0 };
        kept.plays++; save(); inRound = true; G9K.together(mode === 'duel'); G9K.roundStart(); $('play').hidden = false; next();
    }
    function next() { g.i++; if (g.i >= g.tasks.length) return finish(); g.t = g.tasks[g.i]; g.first = g.i % 2; g.who = g.mode === 'duel' ? g.first : 0; g.seen = []; serve(); }
    function serve() {
        g.cuts = []; g.phase = 'aim'; g.shown = null; aim = null; g.at = performance.now(); var t = g.t, o = $('order'), ask = $('ask'), bar = $('bar'), q = el('span', t.as === 'percent' ? 'pct' : 'frac');
        if (t.n) ask.textContent = tx(X.SHARE, { f: tx(X.FOODS[t.food]), n: t.n });
        else { ask.textContent = ''; var words = T(X.PART[0], X.PART[1]).replace('{f}', tx(X.FOODS[t.food])).split('{q}'); if (t.as === 'percent') q.textContent = Math.round(t.num / t.den * 100) + '%'; else { put(q, el('i', '', String(t.num)), el('i', '', String(t.den))); q.setAttribute('role', 'img'); q.setAttribute('aria-label', t.num + '/' + t.den); } put(ask, document.createTextNode(words[0]), q, document.createTextNode(words[1])); }
        bar.textContent = ''; bar.hidden = !!t.n; if (!t.n) for (var i = 0; i < t.den; i++) bar.appendChild(el('i', i < t.num ? 'on' : ''));
        o.classList.remove('new'); void o.offsetWidth; o.classList.add('new');
        var p = $('people'); p.hidden = !t.n; p.textContent = ''; for (i = 0; i < (t.n || 0); i++) { var s = el('span'), m = el('img'); m.src = FACES[i]; m.alt = ''; put(p, put(s, m, el('em', '', ''))); }
        $('verdict').hidden = true; toast(); hud(); resize();
        if (g.mode === 'duel') toast(T('Lượt bạn ', 'Player ') + (g.who + 1), true, 1300);
    }
    function hud() {
        var t = g.t, left = t.cuts - g.cuts.length; if (g.mode === 'duel') { $('score').textContent = g.wins[0] + ' : ' + g.wins[1]; $('step').textContent = T('Bạn ', 'Player ') + (g.who + 1) + ' · ' + (g.i + 1) + '/' + g.tasks.length; } else { $('score').textContent = num(g.sum); $('step').textContent = T('Nhát ', 'Task ') + (g.i + 1) + '/' + g.tasks.length; }
        $('tip').textContent = g.phase !== 'aim' ? '' : t.cuts > 1 ? left > 1 ? tx(X.LEFT, { n: left }) : tx(X.LAST) : g.i === 0 && kept.plays < 4 ? tx(X.TIP) : '';
    }
    function toast(text, calm, ms) { var t = $('toast'); clearTimeout(toast.t); t.hidden = true; if (!text) return; void t.offsetWidth; t.textContent = text; t.className = 'toast' + (calm ? ' calm' : ''); t.hidden = false; toast.t = setTimeout(function () { t.hidden = true; }, ms || 2400); }

    // ─── Where things are ───
    function measure() {
        var W = field.clientWidth || 1, H = field.clientHeight || 1, low = H < 460 && W > H; document.body.classList.toggle('low', low);
        if (low) return { W: W, H: H, x: 302 + (W - 302) / 2, y: H / 2, r: Math.min((W - 316) / 2, H / 2 - 8) };
        var o = $('order'), top = $('play').hidden ? 70 : o.offsetTop + o.offsetHeight + 8, foot = g && g.t && g.t.n ? 226 : 150, room = H - top - foot;
        var r = Math.min(W / 2 - 12, room / 2, 330); return { W: W, H: H, x: W / 2, y: top + room / 2, r: Math.max(80, r) };
    }
    function resize() {
        geo = measure(); var d = Math.min(2, devicePixelRatio || 1), key = [geo.W, geo.H, geo.x | 0, geo.y | 0, geo.r | 0, d].join();
        if (key !== backKey) { backKey = key; [board, back].forEach(function (k) { k.width = Math.round(geo.W * d); k.height = Math.round(geo.H * d); }); var b = back.getContext('2d'); b.setTransform(d, 0, 0, d, 0, 0); A.table(b, geo.W, geo.H, geo.x, geo.y, geo.r); }
        geo.d = d; geo.size = geo.r * 0.68; draw();
    }
    addEventListener('resize', resize);

    // ─── Painting ───
    function ease(t) { return t >= 1 ? 1 : 1 - Math.pow(1 - t, 3); }
    function draw() { if (!raf) raf = requestAnimationFrame(frame); }
    function rule(q, col, dash) { // a whole cut line over the food, from the food's own space
        var a = q.a + g.t.turn, m = A.turned([[q.x, q.y]], g.t.turn)[0], s = geo.size, l = 1.5; c.save(); c.translate(geo.x, geo.y); c.lineCap = 'round'; c.setLineDash(dash || []);
        [[7, 'rgba(255,255,255,.95)'], [3.4, col]].forEach(function (w) { c.lineWidth = w[0]; c.strokeStyle = w[1]; c.beginPath(); c.moveTo((m[0] - Math.cos(a) * l) * s, (m[1] - Math.sin(a) * l) * s); c.lineTo((m[0] + Math.cos(a) * l) * s, (m[1] + Math.sin(a) * l) * s); c.stroke(); }); c.restore();
    }
    function tag(text, x, y, col, ink) { c.font = '800 ' + Math.round(Math.max(17, geo.r * 0.115)) + "px 'Baloo 2', Jakarta, sans-serif"; c.textAlign = 'center'; c.textBaseline = 'middle'; var w = c.measureText(text).width + 18, h = Math.max(26, geo.r * 0.16); c.fillStyle = col; c.strokeStyle = A.INK; c.lineWidth = 2.5; c.beginPath(); if (c.roundRect) c.roundRect(x - w / 2, y - h / 2, w, h, h / 2); else c.rect(x - w / 2, y - h / 2, w, h); c.fill(); c.stroke(); c.fillStyle = ink || '#fff'; c.fillText(text, x, y + 1); }
    function middle(p) { var x = 0, y = 0, s = 0; for (var i = 0, j = p.length - 1; i < p.length; j = i++) { var k = p[j][0] * p[i][1] - p[i][0] * p[j][1]; s += k; x += (p[j][0] + p[i][0]) * k; y += (p[j][1] + p[i][1]) * k; } return [x / (3 * s), y / (3 * s)]; }
    function frame(now) {
        raf = 0; c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(back, 0, 0); if (!g || !g.t || $('play').hidden) return; c.setTransform(geo.d, 0, 0, geo.d, 0, 0);
        var t = g.t, whole = P.FOODS[t.food].pts, s = geo.size, age = now - g.at, busy = false;
        if (g.shown && !g.shown.both) {
            var k = still ? 1 : ease(age / 420), r = g.shown; busy = age < 430; c.save(); c.translate(geo.x, geo.y); var spots = [];
            r.list.forEach(function (q, i) { var m = A.turned([middle(q.pts)], t.turn)[0], l = Math.hypot(m[0], m[1]) || 1, far = (t.n ? 0.16 : 0.13) * k, picked = !t.n && i === r.pick; A.piece(c, t.food, whole, q.pts, t.turn, s, m[0] / l * far, m[1] / l * far, picked ? 0.05 * k : 0, picked ? '#ffd84a' : null); spots.push([(m[0] + m[0] / l * far) * s, (m[1] + m[1] / l * far) * s - (picked ? 0.05 * s : 0), q.part, picked]); });
            if (k > 0.6) spots.forEach(function (q) { if (t.n || q[3] || q[2] > 0.08) tag(pct(q[2]), q[0], q[1], t.n ? Math.abs(q[2] - 1 / t.n) < 0.03 ? GREEN : '#a86400' : q[3] ? A.INK : 'rgba(255,255,255,.92)', !t.n && !q[3] ? A.INK : '#fff'); }); c.restore();
        } else {
            var z = still ? 1 : Math.min(1, age / 260); busy = z < 1; z = z < 1 ? 0.7 + 0.3 * (1 + 1.7 * Math.pow(z - 1, 3) + 0.7 * Math.pow(z - 1, 2)) : 1; c.save(); c.translate(geo.x, geo.y); A.piece(c, t.food, whole, whole, t.turn, s * z, 0, 0, 0, null); c.restore();
            if (g.shown) g.seen.forEach(function (q) { q.cuts.forEach(function (u) { rule(u, q.who ? BLUE : GREEN); }); }); else g.cuts.forEach(function (u) { rule(u, A.INK); });
            if (aim) { rule(aim.cut, aim.ok ? '#d9443a' : '#9a8a8f', [12, 11]); if (!aim.keys) knife(aim.px, aim.py, aim.angle); }
        }
        if (busy) draw();
    }
    function knife(x, y, a) { c.save(); c.translate(x, y); c.rotate(a); c.strokeStyle = A.INK; c.lineWidth = 3; c.lineJoin = 'round'; c.fillStyle = '#eef4f8'; c.beginPath(); c.moveTo(-54, 0); c.quadraticCurveTo(-46, -17, -20, -15); c.lineTo(8, -13); c.lineTo(8, 0); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#d9443a'; c.beginPath(); if (c.roundRect) c.roundRect(8, -14, 42, 15, 7); else c.rect(8, -14, 42, 15); c.fill(); c.stroke(); c.restore(); }

    // ─── Swiping: the line runs through the first touch and the finger ───
    var from = null;
    function toCut(x0, y0, x1, y1) { var a = Math.atan2(y1 - y0, x1 - x0) - g.t.turn, m = A.turned([[(x1 - geo.x) / geo.size, (y1 - geo.y) / geo.size]], -g.t.turn)[0]; return { x: m[0], y: m[1], a: a }; }
    function spot(e) { var b = board.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; }
    board.addEventListener('pointerdown', function (e) { if (!g || g.phase !== 'aim' || S.isOpen() || from) return; from = { id: e.pointerId, at: spot(e) }; aim = null; try { board.setPointerCapture(e.pointerId); } catch (x) { /* the finger already left */ } });
    board.addEventListener('pointermove', function (e) { if (!from || e.pointerId !== from.id) return; var q = spot(e), d = Math.hypot(q[0] - from.at[0], q[1] - from.at[1]); if (d < 14) { aim = null; draw(); return; } var cut = toCut(from.at[0], from.at[1], q[0], q[1]); aim = { cut: cut, ok: P.crosses(g.t.food, cut), px: q[0], py: q[1], angle: Math.atan2(q[1] - from.at[1], q[0] - from.at[0]) }; draw(); });
    board.addEventListener('pointerup', function (e) { if (!from || e.pointerId !== from.id) return; from = null; if (aim) chop(aim.cut); });
    board.addEventListener('pointercancel', function () { from = null; aim = null; draw(); });
    /** Arrow keys turn and slide a line, Space cuts. */
    addEventListener('keydown', function (e) {
        if (e.ctrlKey || e.metaKey || e.altKey || !g || S.isOpen()) return; var on = document.activeElement; if (g.phase !== 'aim') { if ((e.key === ' ' || e.key === 'Enter') && on !== $('bNext') && g.phase === 'shown' && !(on && on.tagName === 'BUTTON')) { e.preventDefault(); onward(); } return; }
        var turn = { ArrowLeft: -1, ArrowRight: 1 }[e.key], slide = { ArrowUp: -1, ArrowDown: 1 }[e.key], fine = e.shiftKey ? 0.25 : 1;
        if (turn || slide) { e.preventDefault(); var k = aim && aim.keys || { a: 0, d: 0 }; k.a += (turn || 0) * 0.05 * fine; k.d += (slide || 0) * 0.04 * fine; k.d = Math.max(-1.2, Math.min(1.2, k.d)); var x = geo.x - Math.sin(k.a) * k.d * geo.size, y = geo.y + Math.cos(k.a) * k.d * geo.size, cut = toCut(x - Math.cos(k.a), y - Math.sin(k.a), x, y); aim = { cut: cut, ok: P.crosses(g.t.food, cut), keys: k }; draw(); }
        else if ((e.key === ' ' || e.key === 'Enter') && aim && !(on && on.tagName === 'BUTTON')) { e.preventDefault(); if (!e.repeat) chop(aim.cut); }
    });
    function chop(cut) {
        aim = null; draw(); if (!P.crosses(g.t.food, cut)) { FX.sound('bad'); toast(tx(X.MISS)); return; }
        g.cuts.push(cut); if (g.cuts.length < g.t.cuts) { FX.sound('drop'); crumbs(cut); hud(); return; }
        var r = P.judge(g.t, g.cuts); if (r.wrong) { g.cuts.pop(); FX.sound('bad'); toast(tx(X.COUNT, { c: r.count, n: g.t.n }), false, 3200); hud(); return; }
        crumbs(cut); g.phase = 'wait';
        if (g.mode === 'duel') { g.seen.push({ who: g.who, cuts: g.cuts, off: r.off, r: r }); if (g.seen.length < 2) { FX.sound('drop'); hud(); var mine = g; setTimeout(function () { if (g === mine) { g.who = 1 - g.who; serve(); } }, still ? 100 : 420); return; } }
        show(r);
    }
    function crumbs(cut) { var a = cut.a + g.t.turn, m = A.turned([[cut.x, cut.y]], g.t.turn)[0], b = board.getBoundingClientRect(); for (var i = -2; i < 3; i++) { var x = (m[0] + Math.cos(a) * i * 0.3) * geo.size, y = (m[1] + Math.sin(a) * i * 0.3) * geo.size; if (Math.hypot(x, y) < geo.size * 1.1) FX.burst(b.left + geo.x + x, b.top + geo.y + y, A.FOOD[g.t.food].side, 5); } }
    function show(r) {
        var t = g.t, v = $('verdict'), grade, pts, duel = g.mode === 'duel'; g.shown = r; g.at = performance.now();
        if (duel) {
            r = g.shown = { both: true }; var off = [0, 0]; g.seen.forEach(function (q) { off[q.who] = q.off; }); var gap = off[0] - off[1], tie = Math.abs(gap) < 0.05, win = tie ? -1 : gap < 0 ? 0 : 1; if (win < 0) { g.wins[0]++; g.wins[1]++; } else g.wins[win]++;
            g.marks.push(win); v.className = 'verdict great'; $('grade').textContent = tie ? T('Đúng bằng nhau!', 'Exactly even!') : T('Bạn ' + (win + 1) + ' cắt khéo hơn!', 'Player ' + (win + 1) + ' cut better!'); $('detail').textContent = T('Lệch · bạn 1: ', 'Off by · player 1: ') + one(off[0]) + '%' + T(' · bạn 2: ', ' · player 2: ') + one(off[1]) + '%'; FX.sound('good');
        } else {
            grade = P.grade(r.off); pts = P.points(r.off); g.sum += pts; g.marks.push({ grade: grade, pts: pts }); v.className = 'verdict ' + grade; $('grade').textContent = tx(X.GRADE[grade]) + ' +' + pts;
            $('detail').textContent = t.n ? tx(X.WORST, { w: pct(1 / t.n), d: one(r.off) }) : tx(X.GOT, { p: pct(r.part), w: (t.as === 'percent' ? '' : t.num + '/' + t.den + ' = ') + pct(P.target(t)) });
            FX.sound(grade === 'far' ? 'bad' : grade === 'exact' ? 'win' : 'good'); if (grade === 'exact') FX.confetti();
            if (t.n) $('people').querySelectorAll('span').forEach(function (s, i) { s.className = Math.abs(r.list[i].part - 1 / t.n) < 0.03 ? 'good' : 'bad'; s.lastChild.textContent = pct(r.list[i].part); });
        }
        g.phase = 'shown'; hud(); $('bNext').textContent = g.i + 1 < g.tasks.length ? T('Tiếp', 'Next') : T('Xem kết quả', 'See the result'); draw();
        var mine = g, i = g.i; setTimeout(function () { if (g === mine && g.i === i && g.phase === 'shown') v.hidden = false; }, still ? 0 : 380);
    }
    function onward() { if (g && g.phase === 'shown') { g.phase = 'wait'; next(); } }
    function leave() { if (inRound) { inRound = false; G9K.roundEnd(); } from = aim = null; toast(); }
    function finish() {
        var duel = g.mode === 'duel', best = kept.best, record = !duel && g.sum > best; inRound = false; G9K.roundEnd(duel ? undefined : g.sum); FX.sound('win');
        if (!duel) { kept.best = Math.max(best, g.sum); if (g.mode === 'day' && g.seed === today()) kept.day = { n: g.seed, best: Math.max(kept.day.n === g.seed ? kept.day.best : 0, g.sum) }; save(); } if (record || duel) FX.confetti(); result(record, best);
    }

    // ─── Pages ───
    function home() {
        leave(); g = null; $('play').hidden = true; resize(); var b = S.open('home'), pic = el('div', 'pic'), k = el('canvas'), m = el('img'); m.src = 'chip.svg'; m.alt = ''; put(b, put(pic, k, m), el('h1', '', tx(X.TITLE)), el('p', 'sub', tx(X.HELLO)));
        var go = button('cta', T('Chơi', 'Play'), function () { play('free', 1 + Math.floor(Math.random() * 1e9)); }); if (kept.best) go.appendChild(el('small', '', T('Kỷ lục của bạn: ', 'Your best: ') + num(kept.best))); b.appendChild(go);
        var day = button('plain', T('Mâm của ngày', 'Table of the day'), function () { play('day', today()); }); if (kept.day.n === today()) day.appendChild(el('small', '', T('Hôm nay: ', 'Today: ') + num(kept.day.best)));
        put(b, put(el('div', 'two'), day, button('plain', T('Hai người', 'Two players'), rules)), button('plain wide', tx(X.BOOK), function () { book(home); }));
        var w = pic.clientWidth, h = pic.clientHeight, d = Math.min(2, devicePixelRatio || 1); if (!h) return; k.width = w * d; k.height = h * d; var q = k.getContext('2d'); q.scale(d, d); A.table(q, w, h, w / 2, h * 0.7, h * 0.95);
        [['pizza', 0.17, 0.36, 0.2, [0, 0, 1.2]], ['heart', 0.4, 0.24, -0.2], ['chung', 0.83, 0.38, 0.2, [0, 0, 1.5]], ['melon', 0.62, 0.26, 0.2], ['cheese', 0.12, 0.88, 0.3], ['star', 0.9, 0.88, 0.2]].forEach(function (f) { var o = P.FOODS[f[0]].pts, s = h * 0.2; q.save(); q.translate(f[1] * w, f[2] * h); (f[4] ? P.pieces(f[0], [{ x: f[4][0], y: f[4][1], a: f[4][2] }]) : [{ pts: o }]).forEach(function (p, i, l) { var m = l.length > 1 ? A.turned([middle(p.pts)], f[3])[0] : [0, 0]; A.piece(q, f[0], o, p.pts, f[3], s, m[0] * 0.2, m[1] * 0.2, 0, null); }); q.restore(); });
    }
    function rules() {
        var b = S.open('home'); S.head(b, T('Hai người, một máy', 'Two players, one device'), home); put(b, el('p', 'sub', T('Cả hai cắt cùng một món, lần lượt. Cắt xong chưa hiện kết quả, đưa máy cho bạn kia rồi mới so. Ai lệch ít hơn thì được điểm. Có 7 món.', 'You both cut the same food, in turn. Nothing is shown until both have cut. The one closer to the goal scores. Seven foods.')), button('cta', T('Bắt đầu', 'Start'), function () { play('duel', 1 + Math.floor(Math.random() * 1e9)); }));
    }
    function result(record, best) {
        var b = S.open(), duel = g.mode === 'duel', mode = g.mode, dots = el('div', 'dots' + (duel ? ' seven' : ''));
        if (duel) { var w = g.wins, d = w[0] - w[1]; put(b, el('h1', '', d ? T('Bạn ' + (d > 0 ? 1 : 2) + ' thắng!', 'Player ' + (d > 0 ? 1 : 2) + ' wins!') : T('Hoà nhau!', 'A draw!')), put(el('div', 'score2'), put(el('div', '', T('Bạn 1', 'Player 1')), el('b', '', String(w[0]))), put(el('div', '', T('Bạn 2', 'Player 2')), el('b', '', String(w[1]))))); g.marks.forEach(function (m) { dots.appendChild(el('i', m === 1 ? 'b' : m === 0 ? 'a' : 'near', m < 0 ? '=' : String(m + 1))); }); b.appendChild(dots); }
        else { put(b, el('h1', '', record ? T('Kỷ lục mới!', 'A new best!') : T('Xong mâm này!', 'All served!')), el('b', 'big', num(g.sum)), el('p', 'sub', T('trên 1.000 điểm', 'out of 1,000') + (best && !record ? T(' · Kỷ lục: ', ' · Best: ') + num(best) : ''))); g.marks.forEach(function (m) { dots.appendChild(el('i', m.grade, String(m.pts))); }); b.appendChild(dots); }
        put(b, button('cta', T('Chơi lại', 'Play again'), function () { play(mode === 'duel' ? 'duel' : 'free', 1 + Math.floor(Math.random() * 1e9)); }), put(el('div', 'two'), button('plain', tx(X.BOOK), function () { book(function () { result(record, best); }); }), button('plain', T('Về bếp', 'Back to the kitchen'), home)));
    }
    function book(back) {
        var b = S.open('home'); S.head(b, tx(X.BOOK), back);
        X.PAGES.forEach(function (q) { var f = el('div', 'fact'), k = el('canvas'), w = el('div'), o = P.FOODS[q.food].pts; k.width = k.height = 192; var u = k.getContext('2d'); u.translate(96, 92); P.pieces(q.food, q.cuts.map(function (z) { return { x: z[0], y: z[1], a: z[2] }; })).forEach(function (p) { var m = middle(p.pts); A.piece(u, q.food, o, p.pts, 0, 66, m[0] * 0.2, m[1] * 0.2, 0, null); }); put(b, put(f, k, put(w, el('h2', '', tx(q.head)), el('p', '', tx(q.text))))); });
    }

    $('bHome').innerHTML = S.ICON.home; $('bHome').setAttribute('aria-label', T('Về bếp', 'Back to the kitchen')); $('bHome').onclick = function () { FX.sound('tap'); home(); }; $('bNext').onclick = function () { FX.sound('tap'); onward(); }; FX.soundButton($('soundSlot'));
    board.setAttribute('role', 'application'); board.setAttribute('aria-label', T('Mặt bàn: phím trái phải để xoay, lên xuống để dời, cách để cắt', 'The table: left and right turn the line, up and down move it, Space cuts'));
    document.title = tx(X.TITLE); window.SliceNow = { state: function () { return g; }, geo: function () { return geo; }, play: play };
    home(); G9K.ready(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { resize(); });
})();
