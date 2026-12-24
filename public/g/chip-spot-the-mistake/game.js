/** Chip soi chỗ sai: màn hình, thao tác, lượt chơi. Luật ở core.js, mô hình ở models.js, khung nhìn ở view.js, chữ ở locales/. */
(function () {
    'use strict';
    var C = window.SpotCore, M = window.SpotModels, LANG = window.G9K_LANG || 'en', X = null, kept = null, coach = null, view = null;
    var $ = function (id) { return document.getElementById(id); }, field = $('field'), veil = $('veil'), card = $('card');
    var ICON = { pause: 'M8 5v14M16 5v14', close: 'M6 6l12 12M18 6L6 18', plus: 'M12 5v14M5 12h14', minus: 'M5 12h14', check: 'M5 12.5l5 5L19 7' }, STAR = 'M12 2.6l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.2 1.2-6.5L2.5 9.5l6.6-.9z';

    function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; if (tag === 'button') e.type = 'button'; return e; }
    function icon(d, cls) { var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); if (cls) s.setAttribute('class', cls); p.setAttribute('d', d); s.appendChild(p); return s; }
    function button(cls, text, fn) { var b = el('button', cls, text); b.onclick = function () { FX.sound('tap'); fn(); }; return b; }
    function num(n) { try { return Math.round(n).toLocaleString(LANG); } catch (e) { return String(Math.round(n)); } }
    function fill(text, v) { return text.replace('{0}', v); }
    function roomy() { return innerWidth >= 860 && innerHeight >= 560; }
    function sideways() { return roomy() || (innerWidth >= 560 && innerHeight <= 500); }

    // ─── Trạng thái ──────────────────────────────────────────────────────────
    var s = null, inRound = false, paused = false, last = null, calm = 0, sayAt = 0;
    function save() { kept.now = s && C.now(s) ? s : null; G9K.save(kept, { progress: C.reached(kept) }); }
    function show(id, wrong, pop) { var m = M.build(id, wrong); ['land', 'sea', 'plant'].forEach(function (t) { field.classList.toggle(t, t === m.theme); }); view.show(m, pop); }
    /** Dời mô hình ra khỏi chỗ thẻ hay trang đang che. */
    function room(box) { if (!box) { view.shift(0, 0); return; } var r = box.getBoundingClientRect(), rtl = document.documentElement.dir === 'rtl' ? -1 : 1; if (sideways()) view.shift(-r.width / 2 * rtl, 0); else view.shift(0, -r.height / 2 + 22); }

    function frame(ts) { var dt = Math.min(0.05, (ts - (frame.at || ts)) / 1000 || 0); frame.at = ts; requestAnimationFrame(frame); if (document.hidden) return; calm = Math.max(0, calm - dt); if (sayAt > 0 && (sayAt -= dt) <= 0) tell(''); view.frame(dt); }

    // ─── Một lượt ────────────────────────────────────────────────────────────
    function begin(mode) { leave(); var seed = mode === 'daily' ? C.dayOf(Date.now()) : Math.floor(Math.random() * 2147483647); s = C.create(mode, seed, kept.met); kept.plays++; save(); enter(); }
    function resume() { leave(); s = kept.now; enter(); }
    function enter() { inRound = true; G9K.roundStart(); closeVeil(); field.classList.remove('home'); $('top').hidden = $('tools').hidden = $('foot').hidden = false; view.drift(false); room(null); species(); }
    function leave() { if (inRound) { inRound = false; G9K.roundEnd(); } shut(); quiet(); }
    function shut() { card.hidden = true; field.classList.remove('reading'); }
    function quiet() { if (coach) { coach.still(); coach.hide(); coach.good(); } }
    function species() {
        var n = C.now(s); if (!C.left(s).length) { C.next(s); n = C.now(s); if (!n) { finish(); return; } save(); }
        shut(); room(null); show(n[0], C.left(s)); view.home(); $('name').textContent = X.names[n[0]]; $('sci').textContent = C.SPECIES[n[0]].sci; hud(); tell(X.ui.how, s.i ? 4 : 9); if (s.hint) view.glow(C.left(s)[0]);
        if (coach) coach.wait('wait', 35, { note: 'tip-turn', say: function () { return X.tips[0][1]; } });
    }
    function hud() {
        var d = $('dots'); d.textContent = ''; s.list.forEach(function (q, i) { d.appendChild(el('i', i < s.log.length ? 'g' + s.log[i] : i === s.i ? 'now' : '')); });
        var n = C.left(s).length; $('left').textContent = n ? fill(X.ui.left, num(n)) : X.ui.done; $('bHint').disabled = !n;
    }
    function tell(text, sec, no) { var p = $('say'); p.textContent = text; p.className = 'say' + (no ? ' no' : ''); sayAt = text ? sec || 3 : 0; }
    function live() { return !paused && (veil.hidden || veil.classList.contains('see')); }
    function tapped(x, y) {
        if (!inRound || paused || !veil.hidden || !card.hidden || calm > 0) return; var part = view.pick(x, y, C.left(s)), r = C.tap(s, part); if (r.kind === 'none') return; calm = 0.3; var b = field.getBoundingClientRect(); x += b.left; y += b.top;
        if (r.kind === 'miss') { FX.sound('bad'); FX.shake($('scene')); tell(X.ui.ok, 3, true); hud(); save(); if (coach) { var t = r.row % 2 ? 1 : 2; coach.miss('miss', { note: ['tip-turn', 'tip-count', 'tip-kin'][t], say: function () { return X.tips[t][1]; } }); } return; }
        view.glow(''); FX.sound('good'); FX.burst(x, y, '#ffc94d', 18); FX.float(x, y - 14, '+' + num(r.pts + r.clean), '#1c7a55'); quiet(); tell(''); last = r; kept.met[r.card] = 1; G9K.learn(r.card); show(C.now(s)[0], C.left(s), true); hud(); if (r.done) FX.sound('win'); save(); told(r);
    }
    function source(id) { var q = C.SOURCE[id], a = el('a', 'src', X.ui.source + ': ' + q[0]); a.href = q[1]; a.target = '_blank'; a.rel = 'noopener noreferrer'; return a; }
    function told(r) {
        var w = X.cards[r.card], over = r.done && s.i === s.list.length - 1; card.textContent = ''; var t = el('div', 'tag'); t.appendChild(icon(ICON.check)); t.appendChild(el('span', '', r.done ? X.ui.done : X.ui.right)); t.appendChild(el('em', '', '+' + num(r.pts + r.clean))); card.appendChild(t);
        card.appendChild(el('h2', '', w[0])); card.appendChild(el('p', '', w[1])); if (r.card.indexOf('mushroom') === 0 && r.done) card.appendChild(el('p', 'care', X.ui.care)); card.appendChild(source(r.card));
        var go = button('cta', over ? X.ui.end : r.done ? X.ui.next : X.ui.more, function () { if (card.hidden) return; shut(); if (r.done) species(); else { room(null); tell(''); if (coach) coach.wait('wait', 35, { note: 'tip-turn', say: function () { return X.tips[0][1]; } }); } }); go.id = 'bNext'; card.appendChild(go); card.hidden = false; field.classList.add('reading'); go.focus({ preventScroll: true }); room(card);
    }
    function hint() { if (!inRound || paused || !card.hidden || !veil.hidden) return; var w = C.ask(s); if (!w) return; FX.sound('tap'); quiet(); view.look(w); view.glow(w); tell(X.ui.hinted, 6); save(); }

    function finish() {
        var g = s, mode = g.mode, prev = kept.best[mode], n = C.stars(g.score, mode), total = g.list.reduce(function (a, q) { return a + q[1].length; }, 0); s = null; inRound = false; quiet(); shut(); kept.best[mode] = Math.max(prev, g.score); if (mode === 'daily') kept.day = g.seed; save(); G9K.roundEnd(g.score); FX.sound(n > 1 ? 'win' : 'good'); if (n === 3) FX.confetti();
        $('top').hidden = $('tools').hidden = $('foot').hidden = true; view.drift(true);
        var page = function () { room(sheet(function (b) {
            b.classList.add('center'); var st = el('span', 'stars'); st.setAttribute('role', 'img'); st.setAttribute('aria-label', n + ' / 3'); for (var i = 0; i < 3; i++) st.appendChild(icon(STAR, i < n ? 'on' : '')); b.appendChild(st); b.appendChild(el('h1', '', X.ui['e' + n]));
            var q = el('div', 'total', num(g.score) + ' '); q.appendChild(el('small', '', X.ui.pts)); b.appendChild(q);
            var t = el('div', 'stats'); [[num(total), X.ui.found], [num(g.slips), g.slips ? X.ui.slips : X.ui.clean], [num(kept.best[mode]), X.ui.best]].forEach(function (r) { var d = el('div'); d.appendChild(el('b', '', r[0])); d.appendChild(el('span', '', r[1])); t.appendChild(d); }); b.appendChild(t);
            b.appendChild(button('cta b-again', X.ui.again, function () { begin(mode === 'daily' ? 'five' : mode); })); var two = el('div', 'two'); two.appendChild(button('plain b-book', X.ui.book, function () { book(page); })); two.appendChild(button('plain b-home', X.ui.home, home)); b.appendChild(two);
            Chip(function () { return b.isConnected; }, 'result', { el: b, score: g.score, best: prev || null, isRecord: g.score > prev, won: n > 1, key: mode, say: function (k) { return k.rest ? X.ui.cRest : g.score > prev && prev ? X.ui.cBest : X.ui.cKeep; } });
        }, 'see')); };
        page();
    }

    // ─── Trang ───────────────────────────────────────────────────────────────
    function closeVeil() { veil.hidden = true; veil.textContent = ''; veil.className = 'veil'; }
    function sheet(make, cls, big) { closeVeil(); veil.className = 'veil' + (cls ? ' ' + cls : ''); var b = el('div', 'sheet' + (big ? ' big' : '')); b.tabIndex = -1; veil.appendChild(b); veil.hidden = false; make(b); b.focus({ preventScroll: true }); return b; }
    function head(b, text, back, sub) { var h = el('div', 'head'), t = el('h1', '', text), x = button('round', '', back); if (sub) { var i = el('i', '', sub); i.lang = 'la'; t.appendChild(i); } x.appendChild(icon(ICON.close)); x.setAttribute('aria-label', X.ui.close); h.appendChild(t); h.appendChild(x); b.appendChild(h); }
    var HERO = ['frog', 'junglefowl', 'clownfish', 'saola', 'whale'];
    function home() {
        leave(); if (s) save(); s = null; paused = false; field.classList.add('home'); $('top').hidden = $('tools').hidden = $('foot').hidden = true; var id = HERO[kept.plays % HERO.length]; show(id, C.SPECIES[id].wrong); view.home(); view.drift(true); if (kept.now && kept.now.mode === 'daily' && kept.now.seed !== C.dayOf(Date.now())) kept.now = null;
        var all = C.species(kept) === C.IDS.length;
        room(sheet(function (b) {
            var h = el('div', 'hello'), p = el('span', 'pic'), w = el('div'); w.appendChild(el('h1', '', X.ui.title)); w.appendChild(el('p', 'sub', X.ui.sub)); h.appendChild(p); h.appendChild(w); b.appendChild(h); Chip('draw', p, 'think');
            var go; if (kept.now) { go = button('cta start', X.ui.resume, resume); go.appendChild(el('small', '', X.names[C.now(kept.now)[0]] + ' · ' + num(kept.now.i + 1) + '/' + num(kept.now.list.length))); } else { go = button('cta start', X.ui.start, function () { begin('five'); }); if (kept.best.five) go.appendChild(el('small', '', X.ui.best + ': ' + num(kept.best.five))); } b.appendChild(go);
            var t = el('div', 'two'), d = button('plain b-daily', X.ui.daily, function () { begin('daily'); }), a = button('plain b-all', X.ui.all, function () { begin('all'); }); if (kept.best.daily) d.appendChild(el('small', '', X.ui.best + ': ' + num(kept.best.daily))); a.disabled = !all; if (!all) a.appendChild(el('small', '', X.ui.lock)); else if (kept.best.all) a.appendChild(el('small', '', X.ui.best + ': ' + num(kept.best.all))); t.appendChild(d); t.appendChild(a); b.appendChild(t);
            t = el('div', kept.now ? 'two' : ''); if (kept.now) t.appendChild(button('plain b-new', X.ui.again, function () { begin('five'); })); t.appendChild(button('plain b-book', X.ui.book, function () { book(home); })); b.appendChild(t);
        }, 'see'));
    }
    function pips(id) { var d = el('span', 'dots'); C.SPECIES[id].wrong.forEach(function (w) { d.appendChild(el('i', kept.met[id + '-' + w] ? 'g2' : '')); }); return d; }
    /** Sổ loài. Trong lúc chơi chỉ đọc chữ; ngoài lượt thì xem được mô hình đúng. */
    function book(back) {
        sheet(function (b) { head(b, X.ui.book, back); var l = el('div', 'kinds'); C.IDS.forEach(function (id) { var met = C.SPECIES[id].wrong.some(function (w) { return kept.met[id + '-' + w]; }), k = button('kind', '', function () { page(id, back); }); k.dataset.id = id; k.appendChild(el('b', '', met ? X.names[id] : X.ui.locked)); if (met) { var i = el('i', '', C.SPECIES[id].sci); i.lang = 'la'; k.appendChild(i); } k.appendChild(pips(id)); k.disabled = !met; l.appendChild(k); }); b.appendChild(l); }, '', true);
    }
    function page(id, back) {
        var free = !inRound; if (free) { show(id, []); view.home(); view.drift(true); }
        var b = sheet(function (b) { head(b, X.names[id], function () { book(back); }, C.SPECIES[id].sci); if (free) b.appendChild(el('p', 'sub', X.ui.real + '. ' + X.ui.how)); C.SPECIES[id].wrong.forEach(function (w) { var c = id + '-' + w, ok = kept.met[c], e = el('div', 'entry' + (ok ? '' : ' off')); e.dataset.note = c; e.appendChild(el('b', '', ok ? X.cards[c][0] : X.ui.locked)); if (ok) { e.appendChild(el('p', '', X.cards[c][1])); e.appendChild(source(c)); } b.appendChild(e); }); if (id === 'mushroom') b.appendChild(el('p', 'care', X.ui.care)); }, free ? 'see' : ''); if (free) room(b);
    }
    function pause() { if (!inRound || paused || !veil.hidden) return; paused = true; pausePage(); }
    function unpause() { paused = false; closeVeil(); }
    function pausePage() {
        sheet(function (b) {
            b.appendChild(el('h1', '', X.ui.pause)); b.appendChild(button('cta b-resume', X.ui.go, unpause)); var t = el('div', 'two'); t.appendChild(button('plain b-book', X.ui.book, function () { book(pausePage); })); t.appendChild(button('plain b-home', X.ui.home, home)); b.appendChild(t);
            if (coach) { var h = coach.toggle('plain b-help'), flip = h.onclick, paint = function () { h.textContent = coach.on() ? X.ui.helpOn : X.ui.helpOff; }; h.onclick = function () { flip(); paint(); }; paint(); b.appendChild(h); }
            b.appendChild(button('plain b-restart', X.ui.restart, sure)); if (G9K.canRestore()) b.appendChild(button('plain b-restore', X.ui.back, function () { G9K.restore().then(function (o) { if (o) { s = null; kept = C.read(o); home(); } }); }));
        });
    }
    function sure() { sheet(function (b) { b.appendChild(el('h1', '', X.ui.restart)); b.appendChild(el('p', 'sub', X.ui.sure)); b.appendChild(button('cta b-no', X.ui.no, pausePage)); b.appendChild(button('plain b-yes', X.ui.yes, function () { leave(); s = null; var best = kept.best; kept = C.read({ best: best }); G9K.save(kept, { restart: true }); home(); })); }); }

    // ─── Khởi động ───────────────────────────────────────────────────────────
    window.SpotText = function (t) { X = t; };
    function words(code, then) { var e = document.createElement('script'); e.src = 'locales/' + code + '.js'; e.onload = then; e.onerror = function () { if (code !== 'en') { LANG = 'en'; words('en', then); } }; document.head.appendChild(e); }
    words(LANG, function () {
        document.documentElement.lang = LANG; document.documentElement.dir = LANG === 'ar' ? 'rtl' : 'ltr'; document.title = X.ui.title;
        [['bPause', ICON.pause, X.ui.pause, pause], ['bIn', ICON.plus, X.ui.zoomIn, function () { view.zoom(1.35); }], ['bOut', ICON.minus, X.ui.zoomOut, function () { view.zoom(1 / 1.35); }]].forEach(function (r) { var b = $(r[0]); b.appendChild(icon(r[1])); b.setAttribute('aria-label', r[2]); b.onclick = r[3]; });
        $('bHint').textContent = X.ui.hint; $('bHint').onclick = hint; FX.soundButton($('soundSlot')); view = window.SpotView($('scene'), { live: live, tap: tapped }); view.resize();
        var tips = {}; ['tip-turn', 'tip-count', 'tip-kin'].forEach(function (id, i) { tips[id] = { title: [X.tips[i][0], X.tips[i][0]], text: [X.tips[i][1], X.tips[i][1]] }; });
        coach = window.ChipCoach ? ChipCoach({ game: 'chip-spot-the-mistake', notes: tips, slot: $('slot'), quiet: function () { return paused || !inRound || !veil.hidden || !card.hidden; }, onShow: function () { var x = document.querySelector('.g9kh-x'); if (x) x.setAttribute('aria-label', X.ui.close); } }) : null;
        G9K.load({ progress: C.reached, show: C.label, round: ['now'] }).then(function (o) { kept = C.read(o); home(); requestAnimationFrame(function (t) { frame(t); view.upgrade(); }); G9K.ready(); window.SpotNow = { kept: function () { return kept; }, state: function () { return s; }, view: view, begin: begin, book: book, page: page, home: home }; });
        var size = function () { view.resize(); var b = !card.hidden ? card : veil.classList.contains('see') ? veil.firstChild : null; room(b); }; addEventListener('resize', size); if (window.ResizeObserver) new ResizeObserver(size).observe(field);
        document.addEventListener('visibilitychange', function () { if (document.hidden && inRound) save(); });
        addEventListener('keydown', function (e) {
            if (e.ctrlKey || e.metaKey || e.altKey) return; if (e.key === 'Escape') { if (paused) unpause(); else pause(); return; } if (!live()) return; var k = { ArrowLeft: [-0.3, 0], ArrowRight: [0.3, 0], ArrowUp: [0, -0.2], ArrowDown: [0, 0.2] }[e.key];
            if (k) { e.preventDefault(); view.turn(k[0], k[1]); } else if (e.key === '+' || e.key === '=') view.zoom(1.25); else if (e.key === '-') view.zoom(0.8);
        });
    });
})();
