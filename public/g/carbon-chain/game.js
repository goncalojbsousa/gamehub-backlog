/** Chip Nối Mạch Carbon · screens, buttons, saving and rounds (docs/nghiep-vu/83-carbon-chain.md). Game9K's own code. */
(function () {
    'use strict';
    var P = CarbonCore, X = CarbonText, A = CarbonArt, KEY = 'g9k_carbon_chain_v1';
    var still = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    function $(id) { return document.getElementById(id); }
    function tx(pair) { return typeof pair === 'string' ? pair : T(pair[0], pair[1]); }
    function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; }
    function line(cls, tag, text) { var e = el(tag || 'p', cls); e.textContent = text; return e; }
    function button(cls, text, fn) { var b = el('button', cls, text); b.type = 'button'; b.onclick = fn; return b; }
    function set(node, text) { if (node.textContent !== text) node.textContent = text; }
    var SVG = {
        open: '<svg viewBox="0 0 24 24"><path d="M3 8h7M3 13h7M14 10.5h7"/><circle cx="12" cy="10.5" r="2" fill="currentColor"/></svg>',
        water: '<svg viewBox="0 0 24 24"><path d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z" fill="currentColor" fill-opacity=".35"/></svg>',
        life: '<svg viewBox="0 0 24 24"><path d="M4 20C3 9 9 4 21 4c0 11-5 17-14 14z" fill="currentColor" fill-opacity=".35"/><path d="M4 21c2-6 6-9 11-11"/></svg>',
        star: '<svg viewBox="0 0 24 24"><path d="M12 2.6l2.9 6 6.5.8-4.8 4.5 1.3 6.5-5.9-3.2-5.9 3.2 1.3-6.5L2.6 9.4l6.5-.8z" fill="currentColor"/></svg>',
        pause: '<svg viewBox="0 0 24 24" stroke-width="4"><path d="M8 5v14M16 5v14"/></svg>', close: '<svg viewBox="0 0 24 24" stroke-width="3.4"><path d="M6 6l12 12M18 6L6 18"/></svg>',
        book: '<svg viewBox="0 0 24 24"><path d="M5 4h13a1 1 0 0 1 1 1v15H7a2 2 0 0 1-2-2z" fill="currentColor" fill-opacity=".25"/><path d="M9 8.5h6M9 12h4"/></svg>',
        plus: '<svg viewBox="0 0 24 24" stroke-width="3.2"><path d="M12 5v14M5 12h14"/></svg>', minus: '<svg viewBox="0 0 24 24" stroke-width="3.2"><path d="M5 12h14"/></svg>', bond: '<svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="3" fill="currentColor"/><circle cx="19" cy="12" r="3" fill="currentColor"/><path d="M9 9.7h6M9 14.3h6"/></svg>', again: '<svg viewBox="0 0 24 24" stroke-width="3"><path d="M5 12a7 7 0 1 0 2.4-5.3M5 4v4h4.4"/></svg>',
        left: '<svg viewBox="0 0 24 24" stroke-width="3.4"><path d="M15 5l-7 7 7 7"/></svg>', right: '<svg viewBox="0 0 24 24" stroke-width="3.4"><path d="M9 5l7 7-7 7"/></svg>', machine: '<svg viewBox="0 0 48 48" stroke-width="3"><rect x="8" y="12" width="32" height="24" rx="6" fill="#ffd670"/><circle cx="20" cy="24" r="6" fill="#fff"/><path d="M20 20v8M16 24h8M31 20h3M31 28h3"/></svg>',
    };

    // ─── Numbers ─────────────────────────────────────────────────────────────
    var UNITS = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No', 'Dc'];
    function dec(s) { return T(1, 0) ? s.replace('.', ',') : s; }
    function short(n) {
        if (n < 1000) return n < 10 && n % 1 > 0.05 ? dec(n.toFixed(1)) : String(Math.floor(n + 1e-9));
        var i = Math.floor(Math.log(n) / Math.LN10 / 3 + 1e-9), e = Math.floor(Math.log(n) / Math.LN10 + 1e-9); if (i >= UNITS.length) return dec((n / Math.pow(10, e)).toFixed(2)) + 'e' + e;
        var v = n / Math.pow(1000, i); if (v >= 999.5 && i < UNITS.length - 1) { v /= 1000; i++; }
        return dec(v >= 100 ? String(Math.floor(v)) : (Math.floor(v * (v >= 10 ? 10 : 100) + 1e-6) / (v >= 10 ? 10 : 100)).toFixed(v >= 10 ? 1 : 2)) + UNITS[i];
    }
    function x(n) { return '×' + dec(String(n)); }
    function span(sec) { var h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60); return h ? h + T(' giờ', ' h') + (m ? ' ' + m + T(' phút', ' min') : '') : Math.max(1, m) + T(' phút', ' min'); }

    // ─── State, saving, rounds ───────────────────────────────────────────────
    var memory = null; // when the browser refuses storage, the game still plays
    function read() { try { return localStorage.getItem(KEY); } catch (e) { return memory; } }
    function write() { var s = P.save(state, Date.now()); try { localStorage.setItem(KEY, s); } catch (e) { memory = s; } }
    var state = P.load(read()) || P.fresh(), returning = state.at || 0;
    var inRound = false, paused = false, amount = 1, tab = 'chain', last = 0, tick = 0, saveIn = 5, factAt = Math.floor(Math.random() * 40), noteFor = 0, waiting = [];
    var view = CarbonScene($('view'), still); view.set(state, true);
    /** A round is one batch; it starts with the first touch, not with the page. */
    function begin() { if (!inRound) { inRound = true; G9K.roundStart(); } }

    // ─── Pictures ────────────────────────────────────────────────────────────
    function pic(kind, id, ghost, size, tag) {
        var box = el(tag || 'div', 'pic'), c = document.createElement('canvas'); c.width = c.height = Math.round((size || 58) * Math.min(3, Math.max(2, devicePixelRatio || 1)));
        box.appendChild(c); box.kind = kind; paint(box, id, ghost); return box;
    }
    function paint(box, id, ghost) { var k = id + !!ghost; if (box.seen === k) return; box.seen = k; ({ poly: A.polymer, sub: A.substance, thing: A.thingIcon })[box.kind](box.firstChild, id, !!ghost); }

    // ─── Fixed parts ─────────────────────────────────────────────────────────
    var TITLE = T('Chip Nối Mạch Carbon', 'Chip Builds Carbon Chains'); document.title = TITLE;
    $('bPause').innerHTML = SVG.pause; $('bPause').setAttribute('aria-label', T('Tạm dừng', 'Pause')); $('bBook').innerHTML = SVG.book; $('bBook').setAttribute('aria-label', T('Sổ hữu cơ', 'Organic notebook'));
    $('task').querySelector('.star').innerHTML = SVG.star; $('side').setAttribute('aria-label', T('Sổ hữu cơ', 'Organic notebook')); FX.soundButton($('soundSlot'));
    $('ways').setAttribute('aria-label', T('Cách nối mạch', 'Way of joining'));
    var wayButtons = {};
    P.WAYS.forEach(function (w) {
        var b = button(w, SVG[w] + '<b>' + tx(X.WAYS[w].name) + '</b><small></small>', function () { begin(); if (P.setWay(state, w)) { FX.sound('drop'); note(tx(X.WAYS[w].name) + ' ' + x(P.WAY_BOOST) + ': ' + tx(X.WAYS[w].text), 4); refresh(); write(); } });
        b.setAttribute('role', 'radio'); wayButtons[w] = b; $('ways').appendChild(b);
    });
    var bar = {};
    [['plus', T('Thêm C', 'Add C'), function () { return P.addCarbon(state.mol) && view.pick(state.mol.g.length - 1) + 1; }], ['minus', T('Bớt C', 'Remove C'), function () { return P.cutCarbon(state.mol); }], ['bond', T('Đổi liên kết', 'Change bond'), function () { var i = Math.min(view.pick(), state.mol.b.length - 1); return i >= 0 && P.turnBond(state.mol, i); }], ['again', T('Làm lại', 'Start over'), function () { state.mol = P.blank(); return true; }]].forEach(function (d) {
        var b = button('do-' + d[0], SVG[d[0]] + '<b>' + d[1] + '</b>', function () { edit(d[2](), b); }); bar[d[0]] = b; $('benchBar').appendChild(b);
    });

    var pages = {}, tabs = {};
    [['chain', ['Chuỗi', 'Chains']], ['bench', ['Bàn nối', 'Bench']], ['things', ['Đồ dùng', 'Things']], ['next', ['Mẻ mới', 'New batch']]].forEach(function (d) {
        var b = button('t-' + d[0], tx(d[1]), function () { FX.sound('tap'); go(d[0]); }), p = el('div', 'page'); b.setAttribute('role', 'tab'); $('tabs').appendChild(b); $('pages').appendChild(p); tabs[d[0]] = b; pages[d[0]] = p;
    });
    function go(name) { tab = name; showTab(); }
    function showTab() { Object.keys(tabs).forEach(function (k) { tabs[k].setAttribute('aria-selected', String(k === tab)); pages[k].hidden = k !== tab; }); $('app').classList.toggle('atBench', tab === 'bench'); view.view(tab === 'bench'); $('view').setAttribute('aria-label', tab === 'bench' ? T('Bàn nối: chạm carbon để chọn, chạm liên kết để đổi', 'Bench: tap a carbon to pick it, tap a bond to change it') : T('Mạch polymer: chạm để nối thêm mắt xích', 'Polymer chain: tap to join another link')); refresh(); }

    // ─── Chains ──────────────────────────────────────────────────────────────
    var amounts = el('div', 'amount', '<span>' + T('Thêm mỗi lần', 'Add each time') + '</span>'), rows = {};
    [1, 10, 'max'].forEach(function (a) { var b = button('', a === 'max' ? T('Tối đa', 'Max') : '×' + a, function () { amount = a; FX.sound('tap'); refresh(); }); b.dataset.a = a; amounts.appendChild(b); }); pages.chain.appendChild(amounts);
    P.POLYMERS.forEach(function (s) {
        var t = X.POLYMERS[s.id], r = el('div', 'row'), p = pic('poly', s.id, true, 58, 'button'), who = el('div', 'who', '<b><span></span><i></i></b><small></small><small></small><div class="mile"><i></i></div>'), b = button('buy', '<span></span><small></small>', function () { buy(s.id, b); });
        p.type = 'button'; p.setAttribute('aria-label', T('Xem mạch ', 'Watch the chain of ') + tx(t.name)); p.onclick = function () { if (!state.n[s.id]) return; if (tab === 'bench') go('chain'); view.choose(s.id); FX.sound('tap'); refresh(); };
        r.appendChild(p); r.appendChild(who); r.appendChild(b); pages.chain.appendChild(r); r.hidden = true;
        rows[s.id] = { row: r, pic: p, title: who.querySelector('span'), n: who.querySelector('i'), a: who.children[1], b: who.children[2], mile: who.children[3], fill: who.querySelector('.mile i'), buy: b, price: b.firstChild, count: b.lastChild };
    });

    // ─── The bench panel ─────────────────────────────────────────────────────
    var target = '', shown = false, joinPick = [], groupButtons = {};
    var card = el('div', 'target'), groupBox = el('div', 'groups'), joinBox = el('div', 'joinBox'); pages.bench.appendChild(card); pages.bench.appendChild(groupBox); pages.bench.appendChild(joinBox);
    P.GROUP_IDS.forEach(function (k) {
        var b = button('g-' + k, '', function () { edit(P.toggleGroup(state.mol, view.pick(), k), b); }), c = document.createElement('canvas'); c.width = c.height = 90; var g = c.getContext('2d'); g.scale(0.9, 0.9);
        ({ OH: function () { A.ball(g, 'H', 76, 26, 16, 1, true); A.ball(g, 'O', 44, 56, 34, 1); }, O: function () { A.bond(g, 0, 50, 50, 50, 2, 9); A.ball(g, 'O', 58, 50, 36, 1); }, NH2: function () { A.ball(g, 'H', 80, 22, 16, 1, true); A.ball(g, 'H', 80, 82, 16, 1, true); A.ball(g, 'N', 44, 52, 34, 1); }, CH3: function () { [[82, 22], [90, 58], [70, 88]].forEach(function (q) { A.ball(g, 'H', q[0], q[1], 14, 1, true); }); A.ball(g, 'C', 44, 48, 34, 1); }, Cl: function () { A.ball(g, 'Cl', 50, 50, 42, 1); }, Ph: function () { g.beginPath(); for (var i = 0; i < 6; i++) g.lineTo(50 + Math.cos(i * Math.PI / 3) * 42, 50 + Math.sin(i * Math.PI / 3) * 42); g.closePath(); g.fillStyle = '#ffe3a3'; g.fill(); g.lineWidth = 9; g.lineJoin = 'round'; g.strokeStyle = '#4a5474'; g.stroke(); g.beginPath(); g.arc(50, 50, 22, 0, 7); g.lineWidth = 6; g.strokeStyle = '#e0962a'; g.stroke(); } })[k]();
        b.appendChild(c); b.appendChild(el('span', '', X.GROUPS[k][0] + '<small>' + X.GROUPS[k][1] + '</small>')); groupButtons[k] = b; groupBox.appendChild(b);
    });
    function targets() { return P.SUBSTANCES.filter(function (s) { return s.build; }).map(function (s) { return s.id; }); }
    function turnTarget(d) { var l = targets(), open = l.filter(function (id) { return !state.book[id]; }); if (open.length > 1 || (open.length === 1 && open[0] !== target)) l = open; var i = l.indexOf(target); target = l[(i + d + l.length + (i < 0 && d < 0 ? 1 : 0)) % l.length]; shown = false; FX.sound('tap'); refresh(); }
    function showTarget() {
        if (!target) target = P.nextTarget(state);
        var t = X.SUBSTANCES[target], s = P.substance(target), known = !!state.book[target], key = target + known + shown; if (card.seen === key) return; card.seen = key; card.innerHTML = '';
        var a = button('turn', SVG.left, function () { turnTarget(-1); }), b = button('turn', SVG.right, function () { turnTarget(1); }), m = el('div'); a.setAttribute('aria-label', T('Chất trước', 'Previous substance')); b.setAttribute('aria-label', T('Chất sau', 'Next substance'));
        m.appendChild(line('', 'b', tx(t.name) + (known ? ' ✓' : ''))); m.appendChild(line('', 'small', tx(X.TAGS[target]))); card.appendChild(a); card.appendChild(m); card.appendChild(b); card.appendChild(line('clue', 'p', tx(t.clue)));
        if (shown) card.appendChild(line('formula', 'p', P.condensed(s.build))); if (t.safe) card.appendChild(line('safe', 'p', tx(t.safe)));
        var f = el('div', 'foot'); if (!shown) f.appendChild(button('plain hint1', T('Xem công thức', 'Show the formula'), function () { shown = true; FX.sound('tap'); refresh(); })); card.appendChild(f); if (shown) f.remove();
    }
    var joinSaid = '';
    function showJoin() {
        var have = P.JOINERS.filter(function (id) { return state.book[id]; }), key = have.join() + joinPick.join() + joinSaid; if (joinBox.seen === key) return; joinBox.seen = key; joinBox.innerHTML = '';
        joinBox.appendChild(line('', 'h2', T('Ghép hai chất, tách nước', 'Join two, let water go'))); joinBox.appendChild(line('', 'p', have.length ? T('Nhóm chức của hai chất gặp nhau, nối lại và tách ra một phân tử nước. Chọn hai chất đã có trong sổ, chọn một chất hai lần cũng được.', 'The groups of the two meet, join and let go of one water molecule. Pick two substances from the notebook; the same one twice is fine.') : T('Nối được acetic acid, ethanol, glucose hoặc glycine thì ghép được ở đây.', 'Build acetic acid, ethanol, glucose or glycine first, then join them here.'))); if (!have.length) return;
        var chips = el('div', 'chips'); have.forEach(function (id) { var n = joinPick.filter(function (q) { return q === id; }).length, b = button('', tx(X.SUBSTANCES[id].name) + (n > 1 ? ' ×2' : ''), function () { joinSaid = ''; if (joinPick.length > 1) joinPick = []; joinPick.push(id); FX.sound('tap'); refresh(); }); b.setAttribute('aria-pressed', String(n > 0)); chips.appendChild(b); }); joinBox.appendChild(chips);
        joinBox.appendChild(line('sum2', 'p', joinSaid || (joinPick.length ? joinPick.map(function (id) { return tx(X.SUBSTANCES[id].name); }).join(' + ') + (joinPick.length > 1 ? ' → ? + H₂O' : ' + …') : ' ')));
        var b = button('cta', T('Ghép', 'Join'), function () { begin(); var r = P.join(state, joinPick[0], joinPick[1]); if (r) { joinSaid = tx(X.SUBSTANCES[r.id].name) + ' + H₂O'; found(r); } else { joinSaid = T('Sổ này chưa có chất ghép từ hai chất đó', 'This notebook has nothing joined from those two'); FX.sound('bad'); } joinPick = []; refresh(); write(); }); b.disabled = joinPick.length < 2; joinBox.appendChild(b);
    }
    /** After every change on the bench. ok is false when the carbon has no room left. */
    function edit(ok, b) {
        begin(); if (!ok) { deny(b); if (state.mol) note(T('Carbon đã đủ bốn liên kết', 'That carbon already has four bonds'), 1.8); return; }
        view.pick(Math.min(view.pick(), state.mol.g.length - 1)); FX.sound('tap'); var r = P.check(state); if (r && (r.first || r.again)) found(r); else if (r) target = r.id === target ? '' : target; refresh(); write();
    }
    var freshName = 0;
    function found(r) {
        var name = tx(X.SUBSTANCES[r.id].name); if (r.id === target || state.book[target]) { target = ''; shown = false; }
        if (!r.first) { FX.sound('good'); return; }
        freshName = 1; FX.sound('win'); view.cheer(); var s = view.size(); view.word(s.w / 2, s.top + 26, '+' + short(r.points), '#ffe08a', 28);
        later(T('Sổ hữu cơ có thêm ', 'New in the notebook: ') + name + ' (' + tx(X.TAGS[r.id]) + ')'); r.opens.forEach(function (p) { later(T('Mở ', 'Now open: ') + tx(X.POLYMERS[p].name)); });
    }
    function showBench() {
        var m = state.mol, i = Math.min(view.pick(), m.g.length - 1), id = P.name(m), f = P.families(m), n = P.atoms(m), mn = $('molName'), text = id ? tx(X.SUBSTANCES[id].name) : P.formula(n), below = (id ? P.formula(n) + ' · ' : '') + (f.length ? f.slice(0, 3).map(function (k) { return tx(X.FAMILIES[k]).split(':')[0]; }).join(' · ') : id ? '' : T('chưa có trong sổ', 'not in this notebook')), key = text + below;
        if (mn.seen !== key) { mn.seen = key; mn.innerHTML = ''; mn.appendChild(line('', 'b', text)); mn.appendChild(document.createTextNode(below)); } mn.classList.toggle('known', !!id); if (freshName) { freshName = 0; mn.classList.remove('fresh'); void mn.offsetWidth; mn.classList.add('fresh'); setTimeout(function () { mn.classList.remove('fresh'); }, 1800); }
        bar.plus.disabled = m.g.length >= P.MAX_C; bar.minus.disabled = m.g.length < 2; bar.bond.disabled = !m.b.length;
        P.GROUP_IDS.forEach(function (k) { var on = m.g[i].indexOf(k) >= 0; groupButtons[k].setAttribute('aria-pressed', String(on)); groupButtons[k].disabled = !on && P.hydrogens(m, i) < P.GROUPS[k].bonds; });
        showTarget(); showJoin(); var q = P.task(state); bar.plus.classList.toggle('hint', !!q && q.id === 'build' && m.g.length < 3); view.bonds(!!q && q.id === 'build' && m.g.length === 3 && !m.g.some(function (g) { return g.length; }));
    }

    // ─── Things to make and ways to shape ────────────────────────────────────
    var makes = el('div'), shapes = el('div'), said = {}; pages.things.appendChild(makes); pages.things.appendChild(line('', 'h2', T('Gia công', 'Shaping'))); pages.things.appendChild(line('note', 'p', T('Đủ ' + P.SHAPE_AT + ' chuỗi thì học được cách gia công: polymer đó cho điểm nối ' + x(P.SHAPE_MULT) + '.', 'With ' + P.SHAPE_AT + ' chains you can learn to shape it: ' + x(P.SHAPE_MULT) + ' link points from that polymer.'))); pages.things.appendChild(shapes);
    function showMakes() {
        var ids = P.place(state.place).things, able = P.POLYMERS.filter(function (p) { return state.n[p.id] >= P.MAKE_AT; }).map(function (p) { return p.id; }), key = state.place + ids.map(function (t) { return state.made[t] || 0; }).join() + able.join() + JSON.stringify(said); if (makes.seen === key) return; makes.seen = key; makes.innerHTML = '';
        makes.appendChild(line('', 'h2', T('Làm đồ cho ', 'Things for: ') + tx(X.PLACES[state.place].name).toLowerCase())); makes.appendChild(line('note', 'p', T('Chọn vật liệu hợp với món đồ. Mỗi món giúp mọi polymer cho điểm nối ' + x(P.THING_BOOST) + '. Chọn sai không mất gì.', 'Pick the material that suits it. Each thing gives all polymers ' + x(P.THING_BOOST) + ' link points. A wrong pick costs nothing.')));
        ids.forEach(function (t) {
            var done = !!state.made[t], k = el('div', 'make' + (done ? ' done' : '')), d = el('div'); k.dataset.t = t; k.appendChild(pic('thing', t, false, 64)); d.appendChild(line('', 'b', tx(X.THINGS[t].name) + (done ? ' ✓' : ''))); d.appendChild(line('', 'small', tx(X.THINGS[t].ask))); k.appendChild(d); makes.appendChild(k); if (done) return;
            if (said[t]) k.appendChild(line('said', 'p', said[t])); var chips = el('div', 'chips'); if (!able.length) k.appendChild(line('said', 'p', T('Cần một polymer có ' + P.MAKE_AT + ' chuỗi.', 'You need ' + P.MAKE_AT + ' chains of one polymer.')));
            able.forEach(function (p) { chips.appendChild(button('m-' + p, tx(X.POLYMERS[p].short), function () { make(t, p, this); })); }); k.appendChild(chips);
        });
    }
    function make(t, p, b) {
        begin(); var r = P.make(state, t, p); if (!r) return; var name = tx(X.POLYMERS[p].short);
        if (!r.ok) { deny(b); said[t] = name + ': ' + tx(X.POLYMERS[p].feel) + T('. Chưa hợp với món này.', '. Not what this needs.'); return showMakes(); }
        delete said[t]; FX.sound('win'); view.set(state); view.cheer(); var c = view.center(); view.word(c.x, c.y - 50, '+' + short(r.points), '#ffe08a', 28); note(tx(X.THINGS[t].name) + ' · ' + name + ': ' + T('mọi polymer ', 'all polymers ') + x(P.THING_BOOST), 3); refresh(); write();
    }
    var shapeRows = {};
    P.POLYMERS.forEach(function (s) {
        var r = el('div', 'row'), p = pic('poly', s.id, false), who = el('div', 'who', '<b><span></span></b><small class="wrap"></small>'), b = button('buy', '<span></span><small></small>', function () { begin(); if (P.buyShape(state, s.id)) { FX.sound('win'); view.cheer(); note(tx(X.POLYMERS[s.id].shape) + ' · ' + tx(X.POLYMERS[s.id].short) + ' ' + x(P.SHAPE_MULT), 3); refresh(); write(); } else if (!state.shape[s.id]) deny(b); });
        r.appendChild(p); r.appendChild(who); r.appendChild(b); shapes.appendChild(r); shapeRows[s.id] = { row: r, title: who.querySelector('span'), text: who.lastChild, buy: b, price: b.firstChild, note: b.lastChild };
    });
    var machine = (function () {
        var r = el('div', 'row'), p = el('div', 'pic', SVG.machine), who = el('div', 'who', '<b><span></span><i></i></b><small class="wrap"></small>'), b = button('buy', '<span></span><small></small>', function () { begin(); if (P.buyMachine(state)) { FX.sound('good'); refresh(); write(); } else deny(b); }); p.firstChild.style.cssText = 'width:58px;height:58px;padding:7px';
        who.querySelector('span').textContent = T('Máy nối tự động', 'Automatic joiner'); r.appendChild(p); r.appendChild(who); r.appendChild(b); pages.chain.appendChild(r); return { row: r, n: who.querySelector('i'), text: who.lastChild, buy: b, price: b.firstChild, note: b.lastChild };
    })();

    // ─── The laptop's left column ────────────────────────────────────────────
    var side = $('side'); side.appendChild(line('', 'h2', TITLE)); var where = line('where', 'p', ''); side.appendChild(where); var bookHead = line('', 'h3', ''); side.appendChild(bookHead); var grid = el('div', 'grid30'), cells = {}; side.appendChild(grid);
    P.SUBSTANCES.forEach(function (s) { var p = pic('sub', s.id, true, 44); cells[s.id] = p; grid.appendChild(p); });
    var totals = el('div', 'totals'); side.appendChild(totals); side.appendChild(line('more', 'h3', T('Nơi làm đồ', 'Places'))); var homes = el('div', 'homes'); side.appendChild(homes);

    var packBox = el('div', 'pack', '<h2>' + T('Dọn xưởng, tái chế và làm mẻ mới', 'Clear up, recycle, start a new batch') + '</h2><div class="gain"><div><b id="gCyst"></b>' + T('hạt tái sinh', 'recycled pellets') + '</div><div><b id="gScore"></b>' + T('sao mẻ này', 'stars of this batch') + '</div></div><p id="gText"></p><button class="cta" id="gGo" type="button">' + T('Kết mẻ này', 'Finish this batch') + '</button>'); pages.next.appendChild(packBox); $('gGo').onclick = finish;

    // ─── Doing things ────────────────────────────────────────────────────────
    function deny(b) { if (b && !still && b.animate) b.animate([{ transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'none' }], 160); FX.sound('bad'); }
    function want(id) { return amount === 'max' ? Math.max(1, P.maxBuy(state, id)) : amount; }
    function buy(id, b) {
        begin(); if (!P.openPoly(state, id)) return toBench(P.missing(state, id)[0]);
        var k = want(id), before = P.nextMilestone(state.n[id]), first = !state.n[id], name = tx(X.POLYMERS[id].name); if (!P.buy(state, id, k)) return deny(b);
        FX.sound('good'); view.set(state); if (first) view.choose(id); var c = view.center(); view.link(c.x, c.y + 60);
        if (before && state.n[id] >= before) { view.cheer(); FX.sound('win'); note(before + T(' chuỗi ', ' chains of ') + name + ': ' + T('điểm nối ×2', 'link points ×2'), 3); } else if (first) note(name + ': ' + tx(X.POLYMERS[id].unit), 4); refresh(); write();
    }
    function toBench(id) { target = id; shown = false; card.seen = ''; FX.sound('tap'); go('bench'); pages.bench.scrollTop = 0; light(card); }
    $('view').addEventListener('pointerdown', function (e) {
        if (paused) return; var r = this.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top;
        if (tab === 'bench') { var q = view.touch(px, py); if (!q) return; if (q.atom !== undefined) { begin(); view.pick(q.atom); FX.sound('tap'); return refresh(); } view.burst(q.x, q.y, '#ffc542', 6); return edit(P.turnBond(state.mol, q.bond)); }
        var old = view.takeDrift(px, py); begin(); if (old) { var v = P.takeDrift(state); FX.sound('win'); view.word(old.x, old.y - 30, '+' + short(v), '#ffe08a', 28); return refresh(); }
        FX.sound('tap'); view.link(px, py, '+' + short(P.tap(state))); refresh();
    });
    addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && !paused) pause();
        else if (e.key === ' ' && !paused && tab !== 'bench' && !(document.activeElement && document.activeElement.tagName === 'BUTTON')) { e.preventDefault(); if (e.repeat) return; begin(); var c = view.center(); view.link(c.x, c.y + 50, '+' + short(P.tap(state))); refresh(); }
    });
    function events(list) { list.forEach(function (e) { if (tab === 'bench' && e.type === 'machine') return; if (e.type === 'drift') view.drift(); if (e.type === 'machine') { var s = view.size(); view.link(s.w * 0.62, s.top + 4, '+' + short(e.value)); } }); }
    function note(text, sec) { var t = $('toast'); t.hidden = true; t.textContent = text; void t.offsetWidth; t.hidden = false; noteFor = sec; }
    function later(text) { if (waiting.length < 6) waiting.push(text); }

    // ─── The task card: one at a time ────────────────────────────────────────
    var doneCard = null, doneFor = 0, cardKey = '', howFor = 0; $('taskGo').textContent = T('Đi tới', 'Go to');
    /** Leads to what the task needs and lights it up. It never does the task and never has to be pressed for the stars. */
    $('taskGo').onclick = function () {
        var g = P.guide(state); if (!g) return; howFor = 6;
        if (g.at === 'bench') { toBench(g.id); return showTask(); } FX.sound('tap');
        if (g.at === 'chain' || g.at === 'drift' || g.at === 'way') { if (tab === 'bench') go('chain'); if (g.at === 'chain') view.point(); if (g.at === 'way') P.WAYS.forEach(function (w) { if (w !== state.way) light(wayButtons[w]); }); }
        else if (g.at === 'poly') { go('chain'); light(rows[g.id].row); } else if (g.at === 'thing') { go('things'); light(makes.querySelector('[data-t=' + g.id + ']')); } else { go('things'); light(shapeRows[g.id].row); }
        showTask();
    };
    function light(node) {
        if (!node) return; [].forEach.call(document.querySelectorAll('.lit'), function (n) { if (!n.closest('.envs')) n.classList.remove('lit'); });
        setTimeout(function () { node.classList.add('lit'); }, 0); setTimeout(function () { node.classList.remove('lit'); }, 4600); if (node.scrollIntoView) node.scrollIntoView({ block: 'center', behavior: still ? 'auto' : 'smooth' });
    }
    /** The stars go to their place by themselves; there is nothing to claim. */
    function flyStars(n) {
        var from = $('task').querySelector('.star').getBoundingClientRect(), to = $('starBox').getBoundingClientRect(); if (still || !document.body.animate) return;
        for (var i = 0; i < n; i++) (function (i) {
            var s = el('span', 'flyStar', SVG.star), dx = to.left + to.width / 2 - from.left - 10, dy = to.top + to.height / 2 - from.top - 10; s.style.left = from.left + 'px'; s.style.top = from.top + 'px'; document.body.appendChild(s);
            s.animate([{ transform: 'none', opacity: 0 }, { transform: 'translate(' + dx * 0.25 + 'px,' + (dy * 0.45 - 30) + 'px) scale(1.7)', opacity: 1, offset: 0.4 }, { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.8)', opacity: 1 }], { duration: 850, delay: i * 110, easing: 'ease-in-out', fill: 'backwards' }).onfinish = function () { s.remove(); $('starBox').animate([{ transform: 'scale(1.25)' }, { transform: 'none' }], 200); };
        })(i);
    }
    function showTask() {
        var q = doneCard || P.task(state), c = $('task'), key = q ? q.id + (doneCard ? '!' : howFor > 0 ? '?' : '') : 'all';
        if (!doneCard && q && q.done >= q.of && !paused && last) { doneCard = P.finishTask(state); doneFor = 1.7; howFor = 0; FX.sound('win'); flyStars(q.stars); view.cheer(); write(); return showTask(); } // stars are given once, by the rules
        if (key !== cardKey) {
            cardKey = key; c.classList.toggle('done', !!doneCard); c.classList.toggle('all', !q);
            set($('taskText'), q ? (doneCard ? T('Xong: ', 'Done: ') : '') + tx(howFor > 0 && !doneCard ? X.HOW[q.id] : X.TASKS[q.id]) : T('Đã đủ sao của mẻ này. Kết mẻ lúc nào cũng được.', 'All stars of this batch are yours. Finish whenever you like.'));
            set($('taskStars'), q ? '+' + q.stars : P.MAX_STARS + '/' + P.MAX_STARS); $('taskGo').hidden = !q || !!doneCard; c.style.animation = 'none'; void c.offsetWidth; c.style.animation = '';
        }
        set($('taskCount'), q ? q.done + '/' + q.of : ''); $('taskFill').style.transform = 'scaleX(' + (q ? q.done / q.of : 1) + ')'; var id = q && !doneCard ? q.id : '';
        rows.pe.buy.classList.toggle('hint', id === 'chains' && state.pts >= P.cost(state, 'pe', 1)); rows.pp.buy.classList.toggle('hint', id === 'pp' && state.pts >= P.cost(state, 'pp', 1)); P.WAYS.forEach(function (w) { wayButtons[w].classList.toggle('hint', id === 'way' && state.way !== w); }); tabs.bench.classList.toggle('hint', id === 'build' && tab !== 'bench'); tabs.things.classList.toggle('hint', id === 'thing' && tab !== 'things');
    }

    // ─── Showing the state, five times a second ──────────────────────────────
    function change(node, before, after, unit) { var h = before + ' → <em>' + after + '</em>' + unit; if (node.seen !== h) { node.seen = h; node.innerHTML = h; } }
    function plain(node, text) { node.seen = ''; set(node, text); }
    function refresh() {
        set($('pts'), short(Math.floor(state.pts))); set($('rate'), T('điểm nối · +', 'link points · +') + short(P.income(state)) + T('/giây', '/s')); var star = '<span>★</span><b>' + state.stars + '</b>'; if ($('starBox').innerHTML !== star) $('starBox').innerHTML = star;
        P.WAYS.forEach(function (w) { wayButtons[w].setAttribute('aria-checked', String(state.way === w)); set(wayButtons[w].lastChild, state.way === w ? T('Đang ', 'Now ') + x(P.WAY_BOOST) : tx(X.WAYS[w].who)); });
        [].forEach.call(amounts.querySelectorAll('button'), function (b) { b.setAttribute('aria-pressed', String(b.dataset.a === String(amount))); });
        if (tab === 'chain') showChains(); if (tab === 'bench') showBench(); if (tab === 'things') { showMakes(); showShapes(); } if (tab === 'next') showNext();
        isNew('things', P.POLYMERS.filter(function (s) { return P.shapeOpen(state, s.id) && state.pts >= P.shapeCost(s.id); }).map(function (s) { return s.id; })); isNew('next', P.canPack(state) && P.pelletsFor(state) >= Math.max(3, state.pellets * 0.5) ? ['ready'] : []);
        if (side.offsetWidth) showSide(); showTask();
    }
    /** A tab with something new gets a soft edge, no red dot and no number; it goes once the tab is opened. */
    var viewed = { things: {}, next: {} };
    function isNew(name, items) { var v = viewed[name]; if (!items.length && name === 'next') v.ready = 0; if (tab === name) items.forEach(function (i) { v[i] = 1; }); tabs[name].classList.toggle('isNew', items.some(function (i) { return !v[i]; })); }
    function showChains() {
        var ahead = 0;
        P.POLYMERS.forEach(function (s) {
            var r = rows[s.id], t = X.POLYMERS[s.id], n = state.n[s.id], open = P.openPoly(state, s.id), near = n > 0 || state.total >= s.cost * 0.35 || s.i < 2, show = near || ahead === 0; if (!near) ahead++;
            if (r.row.hidden === show) { r.row.hidden = !show; if (show && last) r.row.classList.add('new'); } if (!show) return;
            paint(r.pic, s.id, !n && !open); r.pic.classList.toggle('front', n > 0 && view.front() === s.id); set(r.title, tx(t.name).length > 18 ? t.short : tx(t.name)); r.title.title = tx(t.name); set(r.n, n ? '×' + n : ''); var k = near ? want(s.id) : 1, price = P.cost(state, s.id, k), can = open && near && state.pts >= price, step = P.preview(state, s.id, k);
            r.a.className = open ? '' : 'wrap'; r.b.className = '';
            if (!open) { var m = P.missing(state, s.id)[0]; plain(r.a, T('Cần nối ', 'First build ') + tx(X.SUBSTANCES[m].name)); set(r.b, tx(X.TAGS[m])); r.b.hidden = false; r.b.className = 'todo'; }
            else { if (n) change(r.a, short(step[0]), short(step[1]), T('/giây', '/s')); else change(r.a, '0', short(step[1]), T('/giây', '/s')); set(r.b, tx(X.WAYS[s.way].name) + (state.way === s.way ? ' ' + x(P.WAY_BOOST) : '')); r.b.hidden = false; if (state.way === s.way) r.b.className = 'full'; }
            var next = P.nextMilestone(n); r.mile.hidden = !n || !next; if (n && next) { var from = 0; P.MILESTONES.forEach(function (q) { if (q <= n) from = q; }); r.fill.style.transform = 'scaleX(' + (n - from) / (next - from) + ')'; r.mile.title = T('Tới ' + next + ' chuỗi: ×2', 'At ' + next + ' chains: ×2'); }
            r.buy.classList.toggle('go', !open); r.buy.setAttribute('aria-disabled', String(open && !can)); set(r.price, open ? short(price) : T('Bàn nối', 'Bench')); set(r.count, open ? (n ? T('Thêm ', 'Add ') : T('Nối ', 'Start ')) + k : T('nối nguyên liệu', 'build it')); r.buy.setAttribute('aria-label', tx(t.name) + (open ? ': +' + k + ', ' + short(price) + T(' điểm nối', ' link points') : ': ' + T('lên bàn nối', 'go to the bench')));
        });
        var c = P.machineCost(state); machine.row.hidden = !state.machine && state.total < 120; set(machine.n, state.machine ? T('bậc ', 'level ') + state.machine : ''); set(machine.text, T('Cứ 4 giây tự nối, bằng ' + (P.MACHINE.power[state.machine + (c === null ? 0 : 1)]) + ' lần chạm', 'Joins every 4 seconds, worth ' + (P.MACHINE.power[state.machine + (c === null ? 0 : 1)]) + ' taps')); machine.buy.classList.toggle('done', c === null); machine.buy.setAttribute('aria-disabled', String(c === null || state.pts < c)); set(machine.price, c === null ? '✓' : short(c)); set(machine.note, c === null ? T('Đủ bậc', 'Top level') : state.machine ? T('Nâng bậc', 'Upgrade') : T('Lắp máy', 'Set up'));
    }
    function showShapes() {
        var any = false;
        P.POLYMERS.forEach(function (s) {
            var r = shapeRows[s.id], n = state.n[s.id], done = !!state.shape[s.id], open = P.shapeOpen(state, s.id), price = P.shapeCost(s.id), step = P.preview(state, s.id, 0, true), name = tx(X.POLYMERS[s.id].short); r.row.hidden = !n; if (!n) return; any = true;
            set(r.title, tx(X.POLYMERS[s.id].shape)); if (done) plain(r.text, name + ' ' + x(P.SHAPE_MULT)); else change(r.text, name + (open ? '' : ' ' + n + '/' + P.SHAPE_AT + T(' chuỗi', ' chains')) + ': ' + short(step[0]), short(step[1]), T('/giây', '/s'));
            r.buy.classList.toggle('done', done); r.buy.setAttribute('aria-disabled', String(!done && (!open || state.pts < price))); set(r.price, done ? '✓' : short(price)); set(r.note, done ? T('Đã học', 'Learned') : T('Học', 'Learn'));
        }); return any;
    }
    function showSide() {
        set(where, tx(X.PLACES[state.place].name) + T(' · mẻ số ', ' · batch no. ') + (state.batches + 1)); set(bookHead, T('Sổ hữu cơ ', 'Organic notebook ') + P.count(state.book) + '/' + P.SUBSTANCES.length);
        P.SUBSTANCES.forEach(function (s) { var on = !!state.book[s.id], p = cells[s.id]; paint(p, s.id, !on); p.classList.toggle('un', !on); p.title = tx(X.SUBSTANCES[s.id].name); });
        var html = [[T('loại polymer', 'polymers'), P.kinds(state) + '/' + P.POLYMERS.length], [T('trang sổ', 'pages'), P.pages(state) + '/' + P.PAGES], [T('hạt tái sinh', 'recycled pellets'), num(state.pellets)], [T('sao nhiều nhất', 'most stars'), state.best + '/' + P.MAX_STARS]].map(function (c) { return '<div><b>' + c[1] + '</b>' + c[0] + '</div>'; }).join(''); if (totals.seen !== html) { totals.seen = html; totals.innerHTML = html; }
        html = P.PLACES.map(function (h) { var open = P.placeOpen(state, h.id); return '<div class="' + (open ? h.id === state.place ? 'here' : '' : 'shut') + '"><b>' + tx(X.PLACES[h.id].name) + '</b><span>' + (open ? state.bestBy[h.id] ? state.bestBy[h.id] + '/' + P.MAX_STARS + T(' sao', ' stars') : T('chưa có sao', 'no stars yet') : T('cần ' + h.need + ' hạt', 'needs ' + h.need + ' pellets')) + '</span></div>'; }).join(''); if (homes.seen !== html) { homes.seen = html; homes.innerHTML = html; }
    }
    function showNext() {
        var can = P.canPack(state), k = P.kinds(state); set($('gCyst'), '+' + num(k >= P.MIN_KINDS ? P.pelletsFor(state) : 0)); set($('gScore'), P.score(state) + '/' + P.MAX_STARS); $('gGo').disabled = !can;
        set($('gText'), k < P.MIN_KINDS ? T('Cần ít nhất ' + P.MIN_KINDS + ' loại polymer để kết mẻ, bạn có ' + k + '.', 'You need ' + P.MIN_KINDS + ' kinds of polymer to finish, you have ' + k + '.') : can ? T('Mỗi hạt tái sinh giúp mọi mẻ sau có thêm ' + Math.round(P.PELLET_BONUS * 100) + '% điểm nối, giữ mãi. Hạt không cộng vào sao. Các chuỗi, đồ dùng và cách gia công của mẻ này bắt đầu lại, sổ hữu cơ thì giữ nguyên.', 'Each pellet gives every later batch ' + Math.round(P.PELLET_BONUS * 100) + '% more link points, for good. Pellets add no stars. Chains, things and shaping start over; the notebook stays.') : T('Nối thêm để có hạt tái sinh đầu tiên.', 'Join some more for the first pellet.'));
    }

    // ─── Still screens: pause, notebook, result ──────────────────────────────
    function facts() {
        var list = X.GENERAL.map(function (g) { return { text: tx(g) }; }); P.SUBSTANCES.forEach(function (s) { if (state.book[s.id]) list.push({ kind: 'sub', id: s.id, text: tx(X.SUBSTANCES[s.id].name) + ': ' + tx(X.SUBSTANCES[s.id].use) }); });
        P.POLYMERS.forEach(function (s) { if (state.seen[s.id]) list.push({ kind: 'poly', id: s.id, text: tx(X.POLYMERS[s.id].fact) }); if (state.seenShape[s.id]) list.push({ kind: 'poly', id: s.id, text: tx(X.POLYMERS[s.id].shapeFact) }); }); return list;
    }
    function know() { var list = facts(), f = list[(factAt = factAt + 7) % list.length], k = el('div', 'know' + (f.id ? '' : ' wide')), d = el('div'); if (f.id) k.appendChild(pic(f.kind, f.id, false, 64)); d.appendChild(line('', 'b', T('Bạn có biết', 'Did you know'))); d.appendChild(line('', 'p', f.text)); k.appendChild(d); return k; }
    function open(parts) { var v = $('veil'), s = el('div', 'sheet'); parts.forEach(function (p) { if (p) s.appendChild(p); }); v.innerHTML = ''; v.appendChild(s); v.hidden = false; paused = true; var b = s.querySelector('.cta'); if (b) b.focus({ preventScroll: true }); return s; }
    function close() { $('veil').hidden = true; paused = false; last = performance.now(); refresh(); }
    function starLine(n) { var e = el('div', 'big stars', SVG.star + '<span>' + n + '</span><small>/' + P.MAX_STARS + '</small>'); e.setAttribute('aria-label', n + '/' + P.MAX_STARS + T(' sao', ' stars')); return e; }
    function pause() {
        write(); var b = el('div', 'btns'); b.appendChild(button('plain toBook', T('Sổ hữu cơ ', 'Notebook ') + P.pages(state) + '/' + P.PAGES, book)); b.appendChild(button('plain', T('Chơi lại từ đầu', 'Start all over'), wipe));
        open([line('', 'h1', T('Tạm dừng', 'Paused')), line('sub', 'p', T('Tiến trình đã lưu trên máy này. Khi bạn vắng, xưởng vẫn chạy với nửa tốc độ, tính tối đa 8 giờ.', 'Your progress is saved on this device. While you are away the workshop runs at half speed, for up to 8 hours.')), know(), line('fine', 'p', tx(X.NOTE)), button('cta', T('Chơi tiếp', 'Continue'), close), b]);
    }
    $('bPause').onclick = pause; $('bBook').onclick = function () { write(); book(); };
    function wipe() {
        var b = el('div', 'btns'); b.appendChild(button('plain', T('Xoá và chơi lại', 'Erase and start over'), function () { if (inRound) { inRound = false; G9K.roundEnd(); } state = P.fresh(); reset(); write(); close(); go('chain'); }));
        open([line('', 'h1', T('Chơi lại từ đầu?', 'Start all over?')), line('sub', 'p', T('Mọi mẻ, hạt tái sinh và sổ hữu cơ trên máy này sẽ bị xoá.', 'All batches, pellets and the notebook on this device will be erased.')), button('cta', T('Giữ lại', 'Keep everything'), pause), b]);
    }
    function reset() { doneCard = null; doneFor = 0; target = ''; shown = false; said = {}; joinPick = []; joinSaid = ''; card.seen = joinBox.seen = makes.seen = ''; view.pick(0); view.choose(''); view.set(state, true); }

    var bookPage = 'sub', nPoly = 'pe', nLinks = 1000;
    function book() {
        var head = el('div', 'head', '<h1>' + T('Sổ hữu cơ', 'Organic notebook') + '</h1>'), c = button('round', SVG.close, close), n = el('div', 'tabs bookTabs'), all = P.pages(state), old = $('veil').querySelector('.sheet'); c.setAttribute('aria-label', T('Đóng', 'Close')); head.appendChild(c); n.setAttribute('role', 'tablist');
        [['sub', T('Chất ', 'Substances ') + P.count(state.book) + '/' + P.SUBSTANCES.length], ['poly', 'Polymer ' + P.count(state.seen) + '/' + P.POLYMERS.length], ['history', T('Lịch sử ', 'History ') + P.historyOpen(state).length + '/' + P.HISTORY.length], ['mass', T('Đếm mắt xích', 'Count the links')]].forEach(function (d) { var b = button('k-' + d[0], d[1], function () { bookPage = d[0]; book(); }); b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', String(bookPage === d[0])); n.appendChild(b); });
        var sum = el('div', 'sum', '<b>' + T('Đã ghi ', 'Written ') + all + '/' + P.PAGES + T(' trang', ' pages') + '</b><div class="mile"><i style="transform:scaleX(' + all / P.PAGES + ')"></i></div>');
        open([head, n, bookPage === 'mass' ? null : sum].concat({ sub: subPage, poly: polyPage, history: historyPage, mass: massPage }[bookPage](), [line('fine', 'p', tx(X.NOTE)), button('cta', T('Chơi tiếp', 'Continue'), close)]));
    }
    function entry(picture, title, right) { var k = el('div', 'know'), d = el('div'), h = el('div', 'kHead'); k.appendChild(picture); h.appendChild(line('', 'b', title)); if (right) h.appendChild(line('', 'span', right)); d.appendChild(h); k.appendChild(d); k.body = d; return k; }
    function subPage() {
        var out = [];
        Object.keys(X.KINDS).forEach(function (kind) {
            var here = P.SUBSTANCES.filter(function (s) { return s.kind === kind; }), got = here.filter(function (s) { return state.book[s.id]; }), rest = here.filter(function (s) { return !state.book[s.id]; }), list = el('div', 'book'); out.push(line('sec', 'h2', tx(X.KINDS[kind]) + ' ' + got.length + '/' + here.length));
            got.forEach(function (s) { var t = X.SUBSTANCES[s.id], k = entry(pic('sub', s.id, false, 64), tx(t.name), P.formula(P.atomsOf(s.id))); if (t.iupac) k.body.appendChild(line('iupac', 'span', 'IUPAC: ' + t.iupac)); k.body.appendChild(line('formula', 'span', s.build ? P.condensed(s.build) : s.from.map(function (q) { return tx(X.SUBSTANCES[q].name); }).join(' + ') + ' – H₂O')); k.body.appendChild(line('', 'p', tx(t.use))); if (t.safe) k.body.appendChild(line('safe', 'p', tx(t.safe))); list.appendChild(k); }); if (got.length) out.push(list);
            if (rest.length) { var un = el('div', 'unGrid'); rest.forEach(function (s) { var d = el('div'); d.appendChild(line('', 'b', tx(X.SUBSTANCES[s.id].name))); d.appendChild(document.createTextNode(tx(X.SUBSTANCES[s.id].clue))); un.appendChild(d); }); out.push(un); }
        }); return out;
    }
    function polyPage() {
        var list = el('div', 'book'), un = el('div', 'unGrid'), things = el('div', 'crew');
        P.POLYMERS.forEach(function (s) {
            var t = X.POLYMERS[s.id]; if (!state.seen[s.id]) { var d = el('div'); d.appendChild(line('', 'b', tx(t.name))); d.appendChild(document.createTextNode(tx(X.WAYS[s.way].name))); return un.appendChild(d); }
            var k = entry(pic('poly', s.id, false, 64), tx(t.name), tx(X.WAYS[s.way].name)); k.body.appendChild(line('formula', 'span', t.unit)); k.body.appendChild(line('', 'p', tx(t.fact))); k.body.appendChild(line('', 'p', tx(t.feel) + '.')); var p = el('p', state.seenShape[s.id] ? '' : 'todo'); p.appendChild(line('', 'strong', tx(t.shape) + ': ')); p.appendChild(document.createTextNode(state.seenShape[s.id] ? tx(t.shapeFact) : T('học cách gia công này để đọc', 'learn this way of shaping to read'))); k.body.appendChild(p); list.appendChild(k);
        }); P.THING_IDS.forEach(function (t) { var p = pic('thing', t, !state.seenThing[t], 50); p.title = tx(X.THINGS[t].name); things.appendChild(p); });
        return [list, un.children.length ? line('sec', 'h2', T('Chưa nối', 'Not joined yet')) : null, un.children.length ? un : null, line('sec', 'h2', T('Đồ đã làm ', 'Things made ') + P.count(state.seenThing) + '/' + P.THING_IDS.length), things];
    }
    function historyPage() {
        var list = el('div', 'book'), open = P.historyOpen(state), n = P.pages(state);
        P.HISTORY.forEach(function (h, i) { var m = X.HISTORY[h], ok = open.indexOf(h) >= 0, k = el('div', 'know' + (ok ? '' : ' un')), d = el('div'); k.appendChild(pic(P.polymer(m.id) ? 'poly' : 'sub', m.id, !ok, 64)); d.appendChild(line('year', 'b', m.year)); if (ok) { d.appendChild(line('name', 'b', m.who)); d.appendChild(line('', 'p', tx(m.did))); d.appendChild(line('means', 'p', tx(m.means))); d.appendChild(line('src', 'p', T('Nguồn: ', 'Source: ') + m.src)); } else d.appendChild(line('todo', 'p', T('Ghi ' + P.historyNeed(i) + ' trang để đọc mốc này, bạn có ' + n + '.', 'Write ' + P.historyNeed(i) + ' pages to read this one, you have ' + n + '.'))); k.appendChild(d); list.appendChild(k); }); return [list];
    }
    /** The number n of the school book: mass of a chain = links × mass of one link. */
    function massPage() {
        var box = el('div', 'odds'), picks = el('div', 'pickOne'), sum = line('sumLine', 'div', ''), text = line('', 'p', ''), r = el('input'); if (!state.seen[nPoly]) nPoly = 'pe';
        box.appendChild(line('', 'h2', T('Một mạch nặng bao nhiêu?', 'How heavy is one chain?')));
        P.POLYMERS.forEach(function (s) { if (!s.unit || !state.seen[s.id]) return; var b = button('', tx(X.POLYMERS[s.id].short), function () { nPoly = s.id; book(); }); b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', String(s.id === nPoly)); picks.appendChild(b); }); picks.setAttribute('role', 'radiogroup'); box.appendChild(picks);
        function show() { var u = P.polymer(nPoly).unit, m = P.massOf(u); set(sum, 'M = n × ' + dec(String(m)) + ' = ' + num(nLinks) + ' × ' + dec(String(m)) + ' = ' + num(nLinks * m)); set(text, T('Mỗi mắt xích là ' + P.formula(Object.assign({ H: 0, Cl: 0, N: 0, O: 0 }, u)) + ', nặng ' + dec(String(m)) + '. Mạch có ' + num(nLinks) + ' mắt xích thì có ' + num(nLinks * u.C) + ' nguyên tử carbon.', 'One link is ' + P.formula(Object.assign({ H: 0, Cl: 0, N: 0, O: 0 }, u)) + ' and weighs ' + dec(String(m)) + '. A chain of ' + num(nLinks) + ' links has ' + num(nLinks * u.C) + ' carbon atoms.')); }
        r.type = 'range'; r.min = 100; r.max = 5000; r.step = 100; r.value = nLinks; r.setAttribute('aria-label', T('Số mắt xích n', 'Number of links n')); r.oninput = function () { nLinks = +r.value; show(); }; box.appendChild(line('', 'p', T('Kéo để đổi số mắt xích n:', 'Slide to change the number of links n:'))); box.appendChild(r); box.appendChild(sum); box.appendChild(text);
        box.appendChild(line('', 'p', T('Tính bằng đơn vị amu, với khối lượng đã làm tròn: C 12, H 1, N 14, O 16, Cl 35,5. Bỏ qua hai đầu mạch.', 'In atomic mass units, with rounded masses: C 12, H 1, N 14, O 16, Cl 35.5. The two chain ends are left out.'))); show(); return [box];
    }
    function welcome(got) { open([line('', 'h1', T('Xưởng vẫn chạy', 'The workshop kept going')), line('big', 'div', '+' + short(got.amount)), line('sub', 'p', T('điểm nối trong ', 'link points in ') + span(got.seconds) + T(' bạn vắng', ' away') + (got.capped ? T(' (tính tối đa 8 giờ)', ' (8 hours at most)') : '')), know(), button('cta', T('Chơi tiếp', 'Continue'), close)]); }

    function finish() {
        begin(); var made = P.place(state.place).things.filter(function (t) { return state.made[t]; }), r = P.pack(state); if (!r) return; inRound = false; G9K.roundEnd(r.score); write(); FX.sound('win');
        var crew = el('div', 'crew'); P.POLYMERS.forEach(function (s) { if (r.n[s.id]) { var p = pic('poly', s.id, false, 50); p.appendChild(line('', 'u', '×' + r.n[s.id])); crew.appendChild(p); } }); made.forEach(function (t) { crew.appendChild(pic('thing', t, false, 50)); });
        var stats = el('div', 'stats', [['+' + num(r.pellets), T('hạt tái sinh', 'pellets')], [r.kinds + '/' + P.POLYMERS.length, 'polymer'], [r.things + '/4', T('đồ dùng', 'things')], [clockText(Math.round(r.time)), T('thời gian', 'time')]].map(function (c) { return '<div><b>' + c[0] + '</b>' + c[1] + '</div>'; }).join(''));
        var chosen = r.place, places = el('div', 'places'); places.setAttribute('role', 'radiogroup'); P.PLACES.forEach(function (h) { if (P.placeOpen(state, h.id) && !state.bestBy[h.id]) chosen = h.id; }); // the newest place just reached
        P.PLACES.forEach(function (h) { var ok = P.placeOpen(state, h.id), b = button('', '', function () { chosen = h.id; FX.sound('tap'); mark(); }); b.setAttribute('role', 'radio'); b.disabled = !ok; b.dataset.h = h.id; b.appendChild(line('', 'b', tx(X.PLACES[h.id].name))); b.appendChild(document.createTextNode(ok ? tx(X.PLACES[h.id].text) : T('Cần ' + h.need + ' hạt tái sinh', 'Needs ' + h.need + ' pellets'))); places.appendChild(b); });
        function mark() { [].forEach.call(places.children, function (b) { b.setAttribute('aria-checked', String(b.dataset.h === chosen)); }); } mark();
        open([line('', 'h1', T('Mẻ này xong rồi', 'This batch is done')), r.record ? line('band', 'div', T('Kỷ lục mới', 'New best')) : null, starLine(r.score), crew, stats, know(), line('sub', 'p', T('Mẻ sau làm ở đâu?', 'Where will the next batch be?')), places, button('cta', T('Làm mẻ mới', 'Start the new batch'), function () { P.start(state, chosen); reset(); write(); stepUp(r); })]);
    }
    /** Between two batches: what it brings, what starts over, what stays. Everything here is read from the state. */
    function stepUp(r) {
        var before = state.pellets - r.pellets, name = tx(X.PLACES[state.place].name), top = el('div', 'rise'), i; top.appendChild(el('div', 'rays'));
        for (i = 0; i < 7; i++) { var st = el('i', 'fly', SVG.star); st.style.left = 8 + i * 14 + '%'; st.style.animationDelay = i % 4 * 0.18 + 's'; st.style.fontSize = 14 + i % 3 * 7 + 'px'; top.appendChild(st); }
        var art = el('canvas'); art.width = art.height = 260; A.thingIcon(art, P.place(state.place).things[0], false); top.appendChild(art); top.appendChild(line('', 'h1', T('Mẻ thứ ', 'Batch no. ') + (state.batches + 1))); top.appendChild(line('place', 'div', name)); function boost(c) { return x((1 + P.PELLET_BONUS * c).toFixed(2).replace(/\.?0+$/, '')); }
        var gain = el('div', 'gainLine', '<small>' + T('Điểm nối nhờ hạt tái sinh', 'Link points from pellets') + '</small><b>' + boost(before) + ' → <em>' + boost(state.pellets) + '</em></b>'), two = el('div', 'twoCols');
        function column(cls, title, items) { var c = el('div', cls); c.appendChild(line('', 'b', title)); items.forEach(function (t) { c.appendChild(line('', 'span', t)); }); two.appendChild(c); }
        column('again', T('Làm lại từ đầu', 'Starts over'), [T('Điểm nối', 'Link points'), T('Các chuỗi', 'Chains'), T('Đồ dùng, gia công', 'Things, shaping'), T('Máy nối tự động', 'Automatic joiner'), T('Yêu cầu và sao của mẻ', 'Tasks and stars of a batch')]);
        column('keep', T('Giữ lại', 'Stays'), [num(state.pellets) + T(' hạt tái sinh', ' pellets'), T('Sao nhiều nhất: ', 'Most stars: ') + state.best + '/' + P.MAX_STARS, T('Chất đã nối: ', 'Substances: ') + P.count(state.book) + '/' + P.SUBSTANCES.length, T('Trang sổ: ', 'Pages: ') + P.pages(state) + '/' + P.PAGES]);
        var opened = P.PLACES.filter(function (h) { return h.need > before && h.need <= state.pellets; }), news = null; if (opened.length) { news = el('div', 'news'); news.appendChild(line('', 'b', T('Mở mới', 'Newly open'))); opened.forEach(function (h) { news.appendChild(line('', 'p', tx(X.PLACES[h.id].name) + ': ' + tx(X.PLACES[h.id].text))); }); }
        open([top, gain, two, news, button('cta', T('Bắt đầu nối', 'Start joining'), function () { close(); go('chain'); })]).classList.add('up');
    }
    var noted = P.historyOpen(state).length;
    /** Small notes wait for each other and leave by themselves. */
    function notes(dt) { var n = P.historyOpen(state).length; if (n > noted) later(T('Sổ hữu cơ mở mốc năm ', 'The notebook opened the year ') + X.HISTORY[P.HISTORY[n - 1]].year); noted = n; if (noteFor > 0) { noteFor -= dt; if (noteFor <= 0) $('toast').hidden = true; } else if (waiting.length) note(waiting.shift(), 2.4); }

    // ─── The clock ───────────────────────────────────────────────────────────
    function frame(now) {
        requestAnimationFrame(frame); if (document.hidden) return; var dt = Math.min(0.25, Math.max(0, (now - last) / 1000)); last = now; if (paused) return;
        events(P.step(state, dt)); view.frame(dt); notes(dt); if (howFor > 0) howFor -= dt; if (doneFor > 0) { doneFor -= dt; if (doneFor <= 0) doneCard = null; }
        tick -= dt; if (tick <= 0) { tick = 0.2; refresh(); } saveIn -= dt; if (saveIn <= 0) { saveIn = 5; write(); }
    }
    function back(at) { var sec = (Date.now() - at) / 1000; if (!(sec > 5) || !P.rate(state)) return; var got = P.away(state, sec); write(); if (got.seconds >= 120 && $('veil').hidden) { view.frame(0.016); welcome(got); } }
    var hiddenAt = 0; document.addEventListener('visibilitychange', function () { if (document.hidden) { hiddenAt = Date.now(); write(); } else { last = performance.now(); if (hiddenAt) back(hiddenAt); hiddenAt = 0; } }); addEventListener('pagehide', write);
    var sizing = 0; addEventListener('resize', function () { clearTimeout(sizing); sizing = setTimeout(function () { view.resize(); if (paused) view.frame(0.016); refresh(); }, 120); });

    view.pick(state.mol.g.length - 1); showTab(); view.frame(0.016); if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { A.forget(); refresh(); });
    if (returning) back(returning); last = performance.now(); requestAnimationFrame(frame); G9K.ready();
})();
