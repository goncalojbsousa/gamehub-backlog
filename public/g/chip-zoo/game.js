/** Tìm Chip trong vườn thú · màn hình, lượt chơi, thẻ loài, sổ, mã thách bạn. Luật ở core.js, hình ở art.js, khung nhìn ở view.js, chữ ở text.js. */
(function () {
    'use strict';
    var C = window.ZooCore, X = window.ZooText, U = X.ui, kept = null, coach = null, view = null;
    var $ = function (id) { return document.getElementById(id); }, field = $('field'), veil = $('veil'), card = $('card');
    var ICON = { pause: 'M8 5v14M16 5v14', close: 'M6 6l12 12M18 6L6 18', check: 'M5 12.5l5 5L19 7' }, STAR = 'M12 2.6l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.2 1.2-6.5L2.5 9.5l6.6-.9z';

    function tx(p) { return T(p[0], p[1]); }
    function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; if (tag === 'button') e.type = 'button'; return e; }
    function put(box) { for (var i = 1; i < arguments.length; i++) if (arguments[i]) box.appendChild(arguments[i]); return box; }
    function icon(d, cls) { var n = 'http://www.w3.org/2000/svg', s = document.createElementNS(n, 'svg'), p = document.createElementNS(n, 'path'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); if (cls) s.setAttribute('class', cls); p.setAttribute('d', d); s.appendChild(p); return s; }
    function button(cls, text, fn, small) { var b = el('button', cls, text); if (small) b.appendChild(el('small', '', small)); b.onclick = function () { FX.sound('tap'); fn(); }; return b; }
    function fill(p, a, b) { return tx(p).replace('{0}', a).replace('{1}', b); }
    function secs(n) { return num(n) + ' ' + tx(U.sec); }
    function roomy() { return innerWidth >= 860 && innerHeight >= 560; }
    function sideways() { return roomy() || (innerWidth >= 560 && innerHeight <= 500); }

    // ─── Trạng thái ──────────────────────────────────────────────────────────
    var s = null, inRound = false, paused = false, calm = 0, sayAt = 0, here = 0, hops = 0, shown = '', savedAt = 0;
    function save() { kept.now = s && !C.over(s) ? s : null; G9K.save(kept, { progress: C.reached(kept) }); savedAt = Date.now(); }
    function live() { return inRound && !paused && veil.hidden && card.hidden && !!s && !s.found; }
    function tell(text, sec, no) { var p = $('say'); p.textContent = text; p.className = 'say' + (no ? ' no' : ''); sayAt = text ? sec || 3 : 0; }
    function quiet() { if (coach) { coach.still(); coach.hide(); coach.good(); } }
    function shut() { card.hidden = true; card.textContent = ''; }
    function insets(play) { view.inset(play ? { top: 74, bottom: 62 } : { top: 6, bottom: 6 }); }

    function frame(ts) {
        var dt = Math.min(0.25, (ts - (frame.at || ts)) / 1000 || 0); frame.at = ts; requestAnimationFrame(frame); if (document.hidden) return;
        calm = Math.max(0, calm - dt); if (sayAt > 0 && (sayAt -= dt) <= 0) tell('');
        if (live()) {
            C.tick(s, dt * 1000); here += dt; var t = clockText(Math.floor(C.total(s))); if (t !== shown) { shown = t; $('clock').textContent = t; if (Date.now() - savedAt > 5000) save(); }
            // Tìm lâu quá thì Chip nhún nhẹ, để không ai bị kẹt.
            if (here > 45 && here - hops > 6) { hops = here; view.hop(); }
        }
        view.frame(dt);
    }

    // ─── Một lượt ────────────────────────────────────────────────────────────
    function fresh() { return Math.floor(Math.random() * C.TOURS); }
    function begin(mode, seed, beat) { leave(); if (mode === 'daily') seed = C.daySeed(C.dayOf(Date.now())); else if (seed === undefined) seed = fresh(); s = C.create(mode, seed, C.known(kept, seed)); s.beat = beat || 0; C.mark(kept, seed); kept.plays++; save(); enter(); }
    function resume() { leave(); s = kept.now; enter(); }
    function enter() { inRound = true; G9K.roundStart(); paused = false; closeVeil(); field.classList.remove('home'); $('top').hidden = $('foot').hidden = false; insets(true); if (s.found) { if (!C.next(s)) { finish(); return; } save(); } area(); }
    function leave() { if (inRound) { inRound = false; G9K.roundEnd(); } shut(); quiet(); }
    function scene(seed, i) { return C.make(seed, i, C.shapeFor.apply(null, view.size())); }
    function area() { shut(); here = hops = 0; shown = ''; view.show(scene(s.seed, s.i)); hud(); tell(tx(U.how), s.i ? 4 : 8); wait(); $('scene').focus({ preventScroll: true }); }
    function wait() { if (coach) coach.wait('wait', 22, { note: 'tip-rows', say: function (n) { return tx(X.tips[n % 2 ? 'tip-ears' : 'tip-rows'].text); } }); }
    function hud() {
        $('place').textContent = tx(X.area[view.scene().area]); $('clock').textContent = clockText(Math.floor(C.total(s))); $('goal').textContent = s.beat ? fill(U.target, num(s.beat)) : '';
        var d = $('dots'); d.textContent = ''; for (var i = 0; i < C.SCENES; i++) d.appendChild(el('i', i < s.times.length ? 'g2' : i === s.i ? 'now' : '')); $('bHint').disabled = !!s.found;
    }
    function nameOf(q) { var cold = C.COLD[view.scene().area]; return tx(X.names[q.k] || X.thing[q.k === 'bush' && cold ? 'mound' : q.k] || X.thing.adult); }
    function lower(t) { return T(t.charAt(0).toLowerCase() + t.slice(1), t); }
    function tapped(x, y, near) {
        if (!live() || calm > 0) return; calm = 0.18; var m = view.scene(), q = C.pick(m, x, y, near), at = view.screen(x, y), b = field.getBoundingClientRect(), sx = at.x + b.left, sy = at.y + b.top;
        if (!q || q.k !== 'chip') {
            C.slip(s); FX.sound('bad'); FX.float(sx, sy - 14, tx(U.slip), '#ffb4a6', 20); tell(q ? fill(U.isA, C.SPECIES[q.k] ? T(lower(tx(X.names[q.k])), 'a ' + tx(X.names[q.k]).toLowerCase()).replace(/^a (?=[aeiou])/, 'an ') : nameOf(q)) : tx(U.notChip), 2.6, true); hud(); save();
            if (coach) { var orange = q && (q.k === 'hood' || q.o || q.k === 'redpanda' || q.k === 'balloons'), id = orange ? 'tip-orange' : 'tip-ears'; coach.miss(orange ? 'orange' : 'miss', { note: id, say: function () { return tx(X.tips[id].text); } }); } return;
        }
        var id2 = C.find(s, kept.met), z; if (!id2) return; kept.met[id2] = 1; G9K.learn(id2); quiet(); tell(''); hud(); save(); FX.sound(C.over(s) ? 'win' : 'good'); FX.burst(sx, sy, '#ffc94d', 22); FX.burst(sx, sy, '#f97316', 12);
        z = sideways(); view.found(z ? (roomy() ? 430 : innerWidth * 0.46) : 0, z ? 0 : Math.min(330, innerHeight * 0.42)); var mine = s, i = s.i; setTimeout(function () { if (s === mine && s.i === i && inRound) told(id2); }, 950);
    }
    function pet(id, px) { var c = document.createElement('canvas'); c.setAttribute('aria-hidden', 'true'); return view.portrait(c, id, px); }
    function source(id) { var q = C.SPECIES[id].src, a = el('a', 'src', tx(U.source) + ': ' + q[0]); a.href = q[1]; a.target = '_blank'; a.rel = 'noopener noreferrer'; return a; }
    function latin(id) { var i = el('i', '', C.SPECIES[id].sci); i.lang = 'la'; return i; }
    function told(id) {
        if (paused) return; shut(); var c = X.cards[id], t = put(el('div', 'tag'), icon(ICON.check), el('span', '', tx(U.seen)), el('em', '', secs(s.times[s.times.length - 1]))), p = pet(id, 104), who = el('div', 'who'); p.className = 'pet'; put(who, el('b', '', tx(X.names[id])), el('span', '', ' · '), latin(id));
        put(card, p, t, who, el('h2', '', tx(c[0])), el('p', '', tx(c[1])), source(id)); var last = C.over(s), go = button('cta', tx(last ? U.end : U.next), function () { if (card.hidden) return; if (last) finish(); else { C.next(s); save(); area(); } }); go.id = 'bNext'; card.appendChild(go); card.hidden = false; go.focus({ preventScroll: true });
    }
    function hint() { if (!live() || !C.hint(s)) return; FX.sound('tap'); quiet(); var m = view.scene(), r = C.random(s.seed + s.hints * 13 + s.i), wide = s.hints > 1 && here - hint.at < 60 && hint.i === s.i ? 120 : 210; hint.at = here; hint.i = s.i; view.ring(m.chip.x + (r() - 0.5) * wide * 0.9, m.chip.y - 45 + (r() - 0.5) * wide * 0.9, wide, 6); tell(tx(U.hinted), 6); hud(); save(); }

    function finish() {
        var g = s, sec = C.score(g), n = C.stars(sec), prev = g.mode === 'daily' ? 0 : kept.best, counts = !g.replay, record = counts && (!kept.best || sec < kept.best);
        s = null; inRound = false; quiet(); shut(); if (record) kept.best = sec; if (g.mode === 'daily' && counts) { kept.day = g.seed; kept.daySec = sec; } save();
        // Chơi lại đề đã biết chỗ nấp: báo xong lượt nhưng không gửi giờ, nên không thành kỷ lục giả.
        if (counts) G9K.roundEnd(sec); else G9K.roundEnd();
        FX.sound(n > 1 ? 'win' : 'good'); if (n === 3 || record) FX.confetti(); $('top').hidden = $('foot').hidden = true; result(g, sec, n, prev, record);
    }
    function result(g, sec, n, prev, record) {
        var again = function () { result(g, sec, n, prev, record); };
        sheet(function (b) {
            b.classList.add('center'); var st = el('span', 'stars'); st.setAttribute('role', 'img'); st.setAttribute('aria-label', n + ' / 3'); for (var i = 0; i < 3; i++) st.appendChild(icon(STAR, i < n ? 'on' : '')); put(b, st, el('h1', '', tx(U['e' + n])), put(el('div', 'total', num(sec) + ' '), el('small', '', tx(U.sec))));
            if (g.replay) b.appendChild(el('p', 'note', tx(U.replay))); if (g.beat) b.appendChild(el('p', 'note', sec === g.beat ? tx(U.same) : fill(sec < g.beat ? U.beat : U.lost, num(Math.abs(sec - g.beat)))));
            var t = el('div', 'stats'); [[num(g.slips), U.slips], [num(g.hints), U.hints], [kept.best ? secs(kept.best) : '–', U.best]].forEach(function (r) { put(t, put(el('div'), el('b', '', r[0]), el('span', '', tx(r[1])))); }); b.appendChild(t);
            b.appendChild(button('cta b-again', tx(U.again), function () { begin('tour'); })); var row = el('div', g.mode === 'daily' ? 'two' : 'two three'); if (g.mode !== 'daily') row.appendChild(button('plain b-dare', tx(U.dare), function () { dare(g, sec, again); })); b.appendChild(put(row, button('plain b-book', tx(U.book), function () { book(again); }), button('plain b-home', tx(U.home), home)));
            Chip(function () { return b.isConnected; }, 'result', { el: b, score: sec, best: prev || null, isRecord: record, won: n > 1, lower: true, key: g.mode, say: function (k) { return tx(k.rest ? U.cRest : record && prev ? U.cBest : U.cKeep); } });
        }, 'see');
    }
    function dare(g, sec, back) {
        var code = C.encode(g.seed, sec), line = fill(U.line, num(sec), code);
        sheet(function (b) {
            head(b, tx(U.dare), back); put(b, el('p', 'sub', tx(U.dareSub)), el('b', 'codebox', code)); var c = button('cta b-copy', tx(U.copy), function () { function ok() { c.textContent = tx(U.copied); } function by() { var a = el('textarea'); a.value = line; a.style.cssText = 'position:fixed;opacity:0;font-size:16px'; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); ok(); } catch (e) { /* người chơi tự chép mã đang hiện */ } a.remove(); } if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(line).then(ok, by); else by(); }); b.appendChild(c);
        });
    }
    function enterCode() {
        sheet(function (b) {
            head(b, tx(U.code), home); b.appendChild(el('p', 'sub', tx(U.codeSub))); var i = el('input', 'codebox'), m = el('p', 'note bad'); i.maxLength = 9; i.autocomplete = 'off'; i.spellcheck = false; i.setAttribute('autocapitalize', 'characters'); i.setAttribute('aria-label', tx(U.code)); m.setAttribute('role', 'alert');
            function ok() { var d = C.decode(i.value); if (d) begin('code', d.seed, d.sec); else { m.textContent = tx(U.codeBad); FX.shake(i); FX.sound('bad'); } }
            i.onkeydown = function (e) { e.stopPropagation(); if (e.key === 'Enter') ok(); if (e.key === 'Escape') home(); }; put(b, i, m, button('cta b-codego', tx(U.codeGo), ok)); if (window.matchMedia && matchMedia('(pointer: fine)').matches) setTimeout(function () { i.focus(); }, 60);
        });
    }

    // ─── Trang ───────────────────────────────────────────────────────────────
    function closeVeil() { veil.hidden = true; veil.textContent = ''; veil.className = 'veil'; }
    function sheet(make, cls, big) { closeVeil(); veil.className = 'veil' + (cls ? ' ' + cls : ''); var b = el('div', 'sheet' + (big ? ' big' : '')); b.tabIndex = -1; veil.appendChild(b); veil.hidden = false; make(b); b.focus({ preventScroll: true }); return b; }
    function head(b, text, back) { var h = el('div', 'head'), x = button('round', '', back); x.appendChild(icon(ICON.close)); x.setAttribute('aria-label', tx(U.close)); b.appendChild(put(h, el('h1', '', text), x)); }
    function count() { return Object.keys(kept.met).length; }
    function home() {
        leave(); if (s) save(); s = null; paused = false; field.classList.add('home'); $('top').hidden = $('foot').hidden = true; insets(false); var today = C.daySeed(C.dayOf(Date.now())); if (kept.now && kept.now.mode === 'daily' && kept.now.seed !== today) kept.now = null; view.show(scene(4200 + kept.plays, 1 + kept.plays % 4));
        sheet(function (b) {
            var h = el('div', 'hello'), p = el('span', 'pic'); put(h, p, put(el('div'), el('h1', '', tx(U.title)), el('p', 'sub', tx(U.sub)))); b.appendChild(h); Chip('draw', p, 'wave'); var best = kept.best ? tx(U.best) + ': ' + secs(kept.best) : '';
            if (kept.now) b.appendChild(button('cta start', tx(U.resume), resume, tx(X.area[C.route(kept.now.seed)[kept.now.i]]) + ' · ' + (kept.now.i + 1) + '/' + C.SCENES)); else b.appendChild(button('cta start', tx(U.start), function () { begin('tour'); }, best));
            b.appendChild(put(el('div', 'two'), button('plain b-daily', tx(U.daily), function () { begin('daily'); }, kept.day === today && kept.daySec ? secs(kept.daySec) : ''), button('plain b-code', tx(U.code), enterCode)));
            b.appendChild(put(el('div', kept.now ? 'two' : ''), kept.now ? button('plain b-new', tx(U.again), function () { begin('tour'); }) : null, button('plain b-book', tx(U.book), function () { book(home); }, fill(U.met, count(), C.IDS.length))));
        }, 'see');
    }
    function book(back) {
        sheet(function (b) { head(b, tx(U.book), back); b.appendChild(el('p', 'sub', fill(U.met, count(), C.IDS.length))); C.AREAS.forEach(function (a) { var l = put(el('div', 'kinds'), el('h2', '', tx(X.area[a]))); C.REGIONS[a].forEach(function (id) { var met = kept.met[id], k = button('kind', '', function () { page(id, back); }); k.dataset.id = id; k.disabled = !met; put(l, put(k, pet(id, 84), el('b', '', tx(met ? X.names[id] : U.locked)))); }); b.appendChild(l); }); }, '', true);
    }
    function page(id, back) { sheet(function (b) { var c = X.cards[id], p = pet(id, 168), w = el('p', 'sub'); p.className = 'portrait'; head(b, tx(X.names[id]), function () { book(back); }); put(w, latin(id), document.createTextNode(' · ' + tx(X.area[C.AREA_OF[id]]))); var e = put(el('div', 'entry'), el('b', '', tx(c[0])), el('p', '', tx(c[1])), source(id)); e.dataset.note = id; put(b, p, w, e); }); }
    function pause() { if (!inRound || paused || !veil.hidden || !card.hidden || (s && s.found)) return; paused = true; save(); pausePage(); }
    function unpause() { paused = false; closeVeil(); $('scene').focus({ preventScroll: true }); }
    function pausePage() {
        sheet(function (b) {
            put(b, el('h1', '', tx(U.pause)), button('cta b-resume', tx(U.go), unpause), put(el('div', 'two'), button('plain b-book', tx(U.book), function () { book(pausePage); }), button('plain b-home', tx(U.home), home)));
            if (coach) { var h = coach.toggle('plain b-help'), flip = h.onclick, paint = function () { h.textContent = tx(coach.on() ? U.helpOn : U.helpOff); }; h.onclick = function () { flip(); paint(); }; paint(); b.appendChild(h); }
            b.appendChild(button('plain b-restart', tx(U.restart), sure)); if (G9K.canRestore()) b.appendChild(button('plain b-restore', tx(U.back), function () { G9K.restore().then(function (o) { if (o) { s = null; kept = C.read(o); home(); } }); }));
        });
    }
    function sure() { sheet(function (b) { put(b, el('h1', '', tx(U.restart)), el('p', 'sub', tx(U.sure)), button('cta b-no', tx(U.no), pausePage), button('plain b-yes', tx(U.yes), function () { leave(); s = null; kept = C.read({ best: kept.best, seen: kept.seen, day: kept.day, daySec: kept.daySec }); G9K.save(kept, { restart: true }); home(); })); }); }

    // ─── Khởi động ───────────────────────────────────────────────────────────
    document.title = tx(U.title); var bp = $('bPause'); bp.appendChild(icon(ICON.pause)); bp.setAttribute('aria-label', tx(U.pause)); bp.onclick = pause; $('bHint').textContent = tx(U.hint); $('bHint').onclick = hint; FX.soundButton($('soundSlot')); $('scene').tabIndex = 0; $('scene').setAttribute('role', 'application'); $('scene').setAttribute('aria-label', tx(U.title));
    view = window.ZooView($('view'), { live: live, tap: tapped }); view.resize();
    coach = window.ChipCoach ? ChipCoach({ game: 'chip-zoo', notes: X.tips, slot: $('slot'), quiet: function () { return !live(); } }) : null;
    G9K.load({ progress: C.reached, show: C.label, round: ['now'] }).then(function (o) { kept = C.read(o); home(); requestAnimationFrame(frame); G9K.ready(); window.ZooNow = { kept: function () { return kept; }, state: function () { return s; }, view: view, live: live, begin: begin, book: book, page: page, home: home }; });
    function size() { view.resize(); if (!kept || !view.scene()) return; var m = view.scene(), k = C.shapeFor.apply(null, view.size()); if (k !== m.shape && !(s && s.found)) view.show(C.make(m.seed, m.i, k)); }
    addEventListener('resize', size); if (window.ResizeObserver) new ResizeObserver(size).observe(field);
    document.addEventListener('visibilitychange', function () { if (document.hidden && inRound) save(); });
    addEventListener('keydown', function (e) {
        if (e.ctrlKey || e.metaKey || e.altKey) return; if (e.key === 'Escape') { if (paused) unpause(); else pause(); return; } if (!live()) return; var k = { ArrowLeft: [-28, 0], ArrowRight: [28, 0], ArrowUp: [0, -28], ArrowDown: [0, 28] }[e.key];
        if (k) { e.preventDefault(); view.aim(k[0], k[1]); } else if ((e.key === ' ' || e.key === 'Enter') && view.aimed() && e.target.tagName !== 'BUTTON') { e.preventDefault(); var a = view.aimed(); tapped(a.x, a.y, 30); }
    });
})();
