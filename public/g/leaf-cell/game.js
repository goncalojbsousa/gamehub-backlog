/** Chip Thăm Tế Bào Lá · screens, buttons, saving and rounds (docs/nghiep-vu/82-leaf-cell.md). Game9K's own code. */
(function () {
    'use strict';
    var P = CellCore, X = CellText, KEY = 'g9k_leaf_cell_v1';
    var still = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    function $(id) { return document.getElementById(id); }
    function tx(p) { return Array.isArray(p) ? T(p[0], p[1]) : p; }
    function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; }
    function line(cls, tag, text) { var e = el(tag, cls); e.textContent = text; return e; }
    function button(cls, html, fn) { var b = el('button', cls, html); b.type = 'button'; b.onclick = fn; return b; }
    function set(node, text) { if (node.textContent !== text) node.textContent = text; }
    function put(node, html) { if (node.seen !== html) { node.seen = html; node.innerHTML = html; } }
    var SVG = {
        star: '<svg viewBox="0 0 24 24"><path d="M12 2.6l2.9 6 6.5.8-4.8 4.5 1.3 6.5-5.9-3.2-5.9 3.2 1.3-6.5L2.6 9.4l6.5-.8z" fill="currentColor"/></svg>',
        pause: '<svg viewBox="0 0 24 24" stroke-width="4"><path d="M8 5v14M16 5v14"/></svg>',
        ruler: '<svg viewBox="0 0 24 24"><circle cx="10" cy="10" r="6.5" fill="currentColor" fill-opacity=".18"/><path d="M15 15l6 6M7 10h6M7 8.6v2.8M13 8.6v2.8"/></svg>',
        close: '<svg viewBox="0 0 24 24" stroke-width="3.4"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    };

    // ─── Numbers ─────────────────────────────────────────────────────────────
    var UNITS = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No', 'Dc'], comma = T(1, 0);
    function dec(s) { return comma ? String(s).replace('.', ',') : String(s); }
    function short(n) {
        if (n < 1000) return n < 10 && n % 1 > 0.05 ? dec(n.toFixed(1)) : String(Math.floor(n + 1e-9));
        var i = Math.floor(Math.log(n) / Math.LN10 / 3 + 1e-9); if (i >= UNITS.length) return dec(n.toExponential(2)).replace('+', '');
        var v = n / Math.pow(1000, i); if (v >= 999.5 && i < UNITS.length - 1) { v /= 1000; i++; }
        return dec(v >= 100 ? String(Math.floor(v)) : (Math.floor(v * (v >= 10 ? 10 : 100) + 1e-6) / (v >= 10 ? 10 : 100)).toFixed(v >= 10 ? 1 : 2)) + UNITS[i];
    }
    function times(n) { return '×' + dec(Math.round(n * 100) / 100); }
    var SEC = T('/giây', '/s');
    /** What a step of the chain makes, in its own unit: glucose, ATP, protein. */
    function own(id, v) { return id === 'chloroplast' ? v / P.LINKS : id === 'mitochondrion' ? v * P.ATP_PER_LINK : v; }
    var OUT = { chloroplast: ['đường', 'sugar'], mitochondrion: ['ATP', 'ATP'], ribosome: ['protein', 'protein'], golgi: ['gửi đi', 'shipped'] };
    function span(sec) { var h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60); return h ? h + T(' giờ', ' h') + (m ? ' ' + m + T(' phút', ' min') : '') : Math.max(1, m) + T(' phút', ' min'); }

    // ─── State, saving, rounds ───────────────────────────────────────────────
    var memory = null; // when the browser refuses storage, the game still plays
    function read() { try { return localStorage.getItem(KEY); } catch (e) { return memory; } }
    function write() { var s = P.save(state, Date.now()); try { localStorage.setItem(KEY, s); } catch (e) { memory = s; } }
    var state = P.load(read()) || P.fresh(), returning = state.at || 0;
    var inRound = false, paused = false, amount = 1, tab = 'parts', last = 0, tick = 0, saveIn = 5, factAt = Math.floor(Math.random() * 40);
    var scene = CellScene($('cell'), still); scene.set(state, true);
    /** A round is one cell; it starts with the first touch, not with the page. */
    function begin() { if (!inRound) { inRound = true; G9K.roundStart(); } }

    // ─── Fixed parts ─────────────────────────────────────────────────────────
    var TITLE = T('Chip Thăm Tế Bào Lá', 'Chip Visits a Leaf Cell'); document.title = TITLE;
    $('bPause').innerHTML = SVG.pause; $('bPause').setAttribute('aria-label', T('Tạm dừng', 'Pause'));
    $('bScale').innerHTML = SVG.ruler; $('bScale').setAttribute('aria-label', T('Xem đúng tỉ lệ', 'True-to-scale view'));
    $('cell').setAttribute('aria-label', T('Tế bào lá: chạm để đưa chất vào', 'Leaf cell: tap to bring things in'));
    $('task').querySelector('.star').innerHTML = SVG.star; $('taskGo').textContent = T('Đi tới', 'Go to'); FX.soundButton($('soundSlot'));
    function pic(id, ghost, size) { var box = el('div', 'pic'), k = document.createElement('canvas'); k.width = k.height = Math.round((size || 60) * Math.min(3, Math.max(2, devicePixelRatio || 1))); CellArt.icon(k, id, ghost); box.appendChild(k); box.ghost = !!ghost; return box; }
    function repaint(box, id, ghost) { if (box.ghost !== ghost) { box.ghost = ghost; CellArt.icon(box.firstChild, id, ghost); } }

    var links = {};
    P.CHAIN.forEach(function (id) { var b = button('link', '<b></b><small></small><span class="w"><i></i></span>', function () { FX.sound('tap'); tab = 'parts'; showTab(); light(rows[id].row); }); b.firstChild.textContent = { chloroplast: T('Đường', 'Sugar'), mitochondrion: 'ATP', ribosome: 'Protein', golgi: T('Gửi đi', 'Ship') }[id]; b.title = tx(X.PARTS[id].name); links[id] = b; $('chain').appendChild(b); });

    var pages = {}, tabs = {};
    [['parts', ['Bộ phận', 'Parts']], ['enzyme', ['Enzyme', 'Enzymes']], ['energy', ['Năng lượng', 'Energy']], ['divide', ['Phân chia', 'Divide']]].forEach(function (d) {
        var b = button('t-' + d[0], tx(d[1]), function () { tab = d[0]; FX.sound('tap'); showTab(); }), p = el('div', 'page'); b.setAttribute('role', 'tab'); $('tabs').appendChild(b); $('pages').appendChild(p); tabs[d[0]] = b; pages[d[0]] = p;
    });
    function showTab() { Object.keys(tabs).forEach(function (k) { tabs[k].setAttribute('aria-selected', String(k === tab)); pages[k].hidden = k !== tab; }); refresh(); }

    // Parts
    var bar = el('div', 'amount', '<span>' + T('Dựng thêm mỗi lần', 'Build each time') + '</span>'), amountButtons = [];
    [1, 10, 'max'].forEach(function (a) { var b = button('', a === 'max' ? T('Tối đa', 'Max') : '×' + a, function () { amount = a; FX.sound('tap'); refresh(); }); b.dataset.a = a; amountButtons.push(b); bar.appendChild(b); }); pages.parts.appendChild(bar);
    var rows = {}, enzymeRows = {};
    P.PARTS.forEach(function (p) {
        var r = el('div', 'row'), q = pic(p.id, false), who = el('div', 'who', '<b><span></span><i></i></b><small></small><small></small><div class="mile"><i></i></div>'), b = button('buy', '<span></span><small></small>', function () { buy(p.id, b); });
        who.querySelector('span').textContent = tx(X.PARTS[p.id].name); r.appendChild(q); r.appendChild(who); r.appendChild(b); pages.parts.appendChild(r); r.hidden = true;
        rows[p.id] = { row: r, pic: q, n: who.querySelector('b i'), a: who.children[1], b: who.children[2], mile: who.children[3], fill: who.querySelector('.mile i'), buy: b };
    });
    var roomNote = line('note', 'p', ''); pages.parts.appendChild(roomNote);
    // Enzymes
    pages.enzyme.appendChild(line('note', 'p', T('Mỗi bộ phận có một phân tử giúp nó làm việc nhanh hơn. Dựng đủ số lượng thì nâng cấp được.', 'Each part has a molecule that lets it work faster. Build enough of the part to upgrade it.')));
    P.PARTS.forEach(function (p) {
        var r = el('div', 'row'), q = pic(p.id, false), who = el('div', 'who', '<b><span></span></b><small class="wrap"></small>'), b = button('buy', '<span></span><small></small>', function () {
            begin(); if (P.buyEnzyme(state, p.id)) { FX.sound('win'); scene.party(); toast('<em>' + tx(X.PARTS[p.id].enzyme) + ':</em> ' + effect(p.id), 3.4); refresh(); write(); } else if (!state.enz[p.id]) deny(b);
        });
        who.querySelector('span').textContent = tx(X.PARTS[p.id].enzyme); r.appendChild(q); r.appendChild(who); r.appendChild(b); pages.enzyme.appendChild(r); enzymeRows[p.id] = { row: r, pic: q, text: who.lastChild, buy: b };
    });
    function effect(id) { return tx(X.PARTS[id].name) + (P.isHelp(id) ? T(' giúp nhiều hơn ', ' helps ') + times(P.ENZYME_STEP) : T(' làm nhanh ', ' works ') + times(P.ENZYME_MULT)); }
    // Energy: the same chain, with real reactions and what each step makes now
    function energy(parent) {
        var box = el('div', 'steps'), list = {};
        P.CHAIN.forEach(function (id) { var r = el('div', 'stepRow'), d = el('div', '', '<b></b><small></small>'), o = el('div', 'out', '<span></span><small></small>'); r.appendChild(pic(id, false, 46)); d.firstChild.textContent = tx(X.PARTS[id].name); d.lastChild.textContent = tx(X.PARTS[id].role); r.appendChild(d); r.appendChild(o); box.appendChild(r); list[id] = { row: r, out: o }; });
        parent.appendChild(box); return list;
    }
    var flows = [energy(pages.energy)];
    [['light', ''], ['breathe', 'ask'], ['atp', ''], ['link', ''], ['night', 'night'], ['simple', 'fineEq']].forEach(function (e) { pages.energy.appendChild(line('eq ' + e[1], 'p', tx(X.ENERGY[e[0]]))); });
    // Dividing
    var cycle = el('div', 'cycle'), phases = {}; ['g1', 's', 'g2', 'ready'].forEach(function (id) { var d = el('div', id === 'ready' ? 'last' : '', '<i></i><b>' + tx(X.PHASES[id].name) + '</b>'); phases[id] = d; cycle.appendChild(d); });
    var divideBox = el('div', 'divide', '<h2></h2><p></p><canvas class="leafPic" width="600" height="300" aria-hidden="true"></canvas><div class="gain"><div><b></b><span></span></div><div><b></b><span></span></div></div>'), go = button('cta', T('Chia tế bào', 'Divide the cell'), mitosis); divideBox.appendChild(go); pages.divide.appendChild(cycle); pages.divide.appendChild(divideBox);
    pages.divide.appendChild(line('note', 'p', T('Chia xong, bạn chăm tiếp một tế bào con. Tế bào mới trong lá giúp mọi việc nhanh hơn, giữ mãi.', 'After dividing you look after one daughter cell. New cells in the leaf make everything faster, for good.')));

    // Laptop: left column
    var side = $('side'), where = line('where', 'p', ''), homes = el('div', 'homes'); side.appendChild(line('', 'h2', TITLE)); side.appendChild(where); side.appendChild(line('', 'h3', T('Dây chuyền', 'The chain'))); flows.push(energy(side));
    side.appendChild(line('', 'h3', T('Chiếc lá của bạn', 'Your leaf'))); var sideLeaf = el('canvas', 'leafPic'); sideLeaf.width = 600; sideLeaf.height = 300; side.appendChild(sideLeaf); var sideCells = line('note', 'p', ''); side.appendChild(sideCells); side.appendChild(line('', 'h3', T('Nơi sống', 'Homes'))); side.appendChild(homes);

    /** The leaf fills with cells as rounds go by. Drawn on a log scale: 0, 5, 20, 100, 1000 cells all look different. */
    function drawLeaf(k, cells) {
        var c = k.getContext('2d'), w = 600, h = 300, part = Math.min(1, Math.log(1 + cells) / Math.log(4000)), size = 8 + 0, i, seed = 3; if (k.cells === cells) return; k.cells = cells; c.clearRect(0, 0, w, h);
        function outline() { c.beginPath(); c.moveTo(60, 160); c.bezierCurveTo(130, 20, 400, -10, 570, 142); c.bezierCurveTo(420, 300, 140, 310, 60, 160); c.closePath(); }
        c.lineCap = 'round'; c.lineWidth = 15; c.strokeStyle = '#4f9a3a'; c.beginPath(); c.moveTo(8, 190); c.quadraticCurveTo(34, 172, 66, 160); c.stroke();
        outline(); c.fillStyle = '#e4efc6'; c.fill(); c.save(); outline(); c.clip();
        for (var y = 14; y < h; y += 25) for (var x = 40 + (y % 50 ? 13 : 0); x < w; x += 29) { seed = (seed * 1103515245 + 12345) % 2147483648; var far = Math.hypot((x - 70) / 520, (y - 155) / 330) + (seed / 2147483648 - 0.5) * 0.12, on = far < part * 1.12 + 0.05; c.beginPath(); c.roundRect(x - 12.5, y - 10.5, 25, 21, 7); c.fillStyle = on ? ['#7ec850', '#6cba45', '#92d463'][seed % 3] : '#d6e6b0'; c.fill(); if (on) { c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.roundRect(x - 8, y - 7, 9, 5, 2.5); c.fill(); } }
        c.restore(); outline(); c.lineWidth = 7; c.strokeStyle = '#3f7f31'; c.stroke(); c.lineWidth = 6; c.strokeStyle = 'rgba(63,127,49,.65)'; c.beginPath(); c.moveTo(66, 160); c.quadraticCurveTo(300, 140, 520, 142); [[180, 60, 230], [290, 40, 262], [400, 62, 238]].forEach(function (v) { c.moveTo(v[0] - 40, 150); c.lineTo(v[0] + 26, v[1]); c.moveTo(v[0] - 40, 150); c.lineTo(v[0] + 26, v[2]); }); c.stroke();
    }

    // ─── Doing things ────────────────────────────────────────────────────────
    function deny(b) { if (!still && b.animate) b.animate([{ transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'none' }], 160); FX.sound('bad'); }
    function want(id) { return amount === 'max' ? Math.max(1, P.maxBuy(state, id)) : amount; }
    function buy(id, b) {
        var k = want(id), next = P.isHelp(id) ? null : P.nextMilestone(state.n[id]), first = !state.n[id]; begin();
        if (!P.buy(state, id, k)) return deny(b);
        FX.sound('good'); scene.set(state);
        if (next && state.n[id] >= next) { scene.party(); FX.sound('win'); toast('<em>' + tx(X.PARTS[id].name) + ' ' + next + '!</em> ' + T('Tất cả làm nhanh ×2', 'All of them work ×2'), 2.6); }
        else if (first) toast('<em>' + tx(X.PARTS[id].name) + ':</em> ' + tx(X.PARTS[id].role).toLowerCase(), 3);
        refresh(); write();
    }
    function tapCell(x, y) { begin(); var v = P.tap(state); FX.sound('tap'); scene.feed(x, y, '+' + short(v)); refresh(); }
    function takeIon() { begin(); var s = scene.takeIon(), got = P.takeIon(state); FX.sound('win'); scene.word(s.x - 30, s.y - 30, '+' + short(got.value), '#ffe08a', 27); toast('<em>' + tx(X.IONS[got.id].name) + ':</em> ' + tx(X.IONS[got.id].how), 4); refresh(); }
    $('cell').addEventListener('pointerdown', function (e) { if (paused) return; var r = this.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, hit = scene.hit(x, y); if (hit === 'ion') takeIon(); else if (hit) tapCell(x, y); });
    addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && !paused) pause();
        else if (e.key === ' ' && !(document.activeElement && document.activeElement.tagName === 'BUTTON')) { e.preventDefault(); if (e.repeat) return; if (mito) mitoTap(); else if (!paused) { if (scene.hasIon()) takeIon(); else { var c = scene.center(); tapCell(c.x, c.y); } } }
    });

    // ─── Notes: one short line over the cell, never in the way ───────────────
    var toastFor = 0, waiting = [];
    function toast(html, sec) { var t = $('toast'); t.hidden = true; t.innerHTML = html; void t.offsetWidth; t.hidden = false; toastFor = sec; }
    function later(html, sec) { if (waiting.length < 4) waiting.push([html, sec || 3]); }
    var toldNight = false, noted = P.historyOpen(state).length;
    function events(list) {
        list.forEach(function (e) {
            if (e.type === 'ion') scene.ion(e.id);
            else if (e.type === 'dusk' && !toldNight) { toldNight = true; later(T('<em>Trời tối.</em> Lục lạp nghỉ, tế bào dùng tinh bột đã cất', '<em>Night.</em> Chloroplasts rest and the cell uses its starch'), 4); }
            else if (e.type === 'phase') { if (e.id === 'ready') { FX.sound('win'); scene.party(); } later('<em>' + (e.id === 'ready' ? '' : T('Pha ', 'Phase ') + tx(X.PHASES[e.id].name) + ': ') + '</em>' + tx(X.PHASES[e.id].text), 3.6); }
        });
    }

    // ─── The task card ───────────────────────────────────────────────────────
    var doneCard = null, doneFor = 0, cardKey = '', howFor = 0;
    /** Leads to what the task needs and lights it up. It never does the task and is never needed for the stars. */
    $('taskGo').onclick = function () {
        var g = P.guide(state); if (!g) return; FX.sound('tap'); howFor = 5;
        if (g.at === 'cell' || g.at === 'ion') scene.point(g.at);
        else if (g.at === 'divide') { tab = 'divide'; showTab(); light(cycle); }
        else { tab = g.at === 'enzyme' ? 'enzyme' : 'parts'; showTab(); light((g.at === 'enzyme' ? enzymeRows : rows)[g.id].row); }
        showTask();
    };
    function light(node) { [].forEach.call(document.querySelectorAll('.lit'), function (n) { n.classList.remove('lit'); }); setTimeout(function () { node.classList.add('lit'); }, 0); setTimeout(function () { node.classList.remove('lit'); }, 4200); if (node.scrollIntoView) node.scrollIntoView({ block: 'center', behavior: still ? 'auto' : 'smooth' }); }
    /** The stars go to their place by themselves; there is nothing to claim. */
    function flyStars(n) {
        var from = $('task').querySelector('.star').getBoundingClientRect(), to = $('starBox').getBoundingClientRect(); if (still || !document.body.animate) return;
        for (var i = 0; i < n; i++) (function (i) { var s = el('span', 'flyStar', SVG.star), dx = to.left + to.width / 2 - from.left - 10, dy = to.top + to.height / 2 - from.top - 10; s.style.left = from.left + 'px'; s.style.top = from.top + 'px'; document.body.appendChild(s); s.animate([{ transform: 'none', opacity: 0 }, { transform: 'translate(' + dx * 0.25 + 'px,' + (dy * 0.45 - 30) + 'px) scale(1.7)', opacity: 1, offset: 0.4 }, { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.8)', opacity: 1 }], { duration: 850, delay: i * 110, easing: 'ease-in-out', fill: 'backwards' }).onfinish = function () { s.remove(); $('starBox').animate([{ transform: 'scale(1.25)' }, { transform: 'none' }], 200); }; })(i);
    }
    function showTask() {
        var q = doneCard || P.task(state), box = $('task'), key = q ? q.id + (doneCard ? '!' : howFor > 0 ? '?' : '') : 'all';
        if (!doneCard && q && q.done >= q.of && !paused && last) { doneCard = P.finishTask(state); doneFor = 1.5; howFor = 0; FX.sound('win'); flyStars(q.stars); scene.party(); write(); return showTask(); }
        if (key !== cardKey) {
            cardKey = key; box.classList.toggle('done', !!doneCard || !q);
            set($('taskText'), q ? (doneCard ? T('Xong: ', 'Done: ') : '') + tx(howFor > 0 && !doneCard ? X.HOW[q.id] : q.id === 'place' ? X.PLACE_TASKS[state.place] : X.TASKS[q.id]) : T('Đã đủ sao. Chia tế bào lúc nào cũng được.', 'All stars are yours. Divide whenever you like.'));
            set($('taskStars'), q ? '+' + q.stars : P.MAX_STARS + '/' + P.MAX_STARS); $('taskGo').hidden = !q || !!doneCard; box.style.animation = 'none'; void box.offsetWidth; box.style.animation = '';
        }
        set($('taskCount'), q ? q.done + '/' + q.of : ''); $('taskFill').style.transform = 'scaleX(' + (q ? q.done / q.of : 1) + ')';
        var first = q && !doneCard && { ribosome: 'ribosome', power: 'mitochondrion', sugar: 'chloroplast' }[q.id];
        P.IDS.forEach(function (id) { rows[id].buy.classList.toggle('hint', id === first && state.bio >= P.cost(state, id, 1)); });
    }

    // ─── Showing the state, five times a second ──────────────────────────────
    var seenTab = {}, leafAt = 0;
    function fresh(name, on) { if (tab === name) seenTab[name] = on; tabs[name].classList.toggle('isNew', !!on && seenTab[name] !== on); }
    function refresh() {
        var w = P.widths(state), wide = Math.max.apply(null, P.CHAIN.map(function (id) { return w[id]; })), stuck = P.narrow(state), rate = P.rate(state), night = P.isNight(state);
        set($('bio'), short(Math.floor(state.bio))); set($('rate'), 'protein · +' + short(rate) + SEC);
        var h = (P.hour(state) + 6) % 24, stock = state.starch / Math.max(1e-9, P.starchRoom(state)); $('sky').classList.toggle('night', night);
        set($('skyText'), String(Math.floor(h)).padStart(2, '0') + ':00 · ' + T('tinh bột', 'starch')); $('starchFill').style.transform = 'scaleX(' + Math.min(1, stock) + ')';
        P.CHAIN.forEach(function (id) { var b = links[id]; b.classList.toggle('stuck', id === stuck); set(b.children[1], id === stuck ? T('Nghẽn', 'Stuck') : short(own(id, w[id])) + '/s'); b.querySelector('i').style.transform = 'scaleX(' + Math.max(0.06, w[id] / wide) + ')'; b.setAttribute('aria-label', tx(X.PARTS[id].name) + ': ' + short(own(id, w[id])) + SEC + (id === stuck ? T(', đang nghẽn', ', stuck here') : '')); });
        amountButtons.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.a === String(amount))); });
        if (tab === 'parts') showParts(stuck); if (tab === 'enzyme') showEnzymes(); if (tab === 'divide') showDivide();
        flows.forEach(function (f, i) { if (i ? side.offsetWidth : tab === 'energy') P.CHAIN.forEach(function (id) { f[id].row.classList.toggle('stuck', id === stuck); set(f[id].out.firstChild, short(own(id, w[id]))); set(f[id].out.lastChild, tx(OUT[id]) + SEC); }); });
        fresh('enzyme', P.IDS.filter(function (id) { return P.enzymeOpen(state, id) && state.bio >= P.enzymeCost(id); }).join()); fresh('divide', P.canDivide(state) ? 'ready' : '');
        put($('starBox'), '<span>' + SVG.star + '</span><b>' + state.stars + '</b>');
        if (side.offsetWidth) {
            set(where, tx(X.PLACES[state.place].name) + T(' · tế bào thứ ', ' · cell no. ') + (state.rounds + 1)); drawLeaf(sideLeaf, state.cells); set(sideCells, cellsText(state.cells));
            put(homes, P.PLACES.map(function (p) { var open = P.placeOpen(state, p.id); return '<div class="' + (open ? p.id === state.place ? 'here' : '' : 'shut') + '"><b>' + tx(X.PLACES[p.id].name) + '</b><span>' + (open ? (state.bestBy[p.id] || 0) + '/' + P.MAX_STARS + T(' sao', ' stars') : T('cần ' + p.need + ' tế bào', 'needs ' + p.need + ' cells')) + '</span></div>'; }).join(''));
        }
        showTask();
    }
    function cellsText(n) { return n ? num(n) + T(' tế bào mới, mọi việc ', ' new cells, everything ') + times(1 + P.CELL_BONUS * n) : T('Chia tế bào để lá lớn lên.', 'Divide the cell and the leaf grows.'); }
    function showParts(stuck) {
        P.PARTS.forEach(function (p) {
            var id = p.id, r = rows[id], open = P.open(state, id); if (r.row.hidden === open) { r.row.hidden = !open; if (open && last) r.row.classList.add('new'); } if (!open) return;
            var k = want(id), price = P.cost(state, id, k), can = state.bio >= price, n = state.n[id];
            set(r.n, n ? '×' + n : ''); r.row.classList.toggle('stuck', id === stuck); r.buy.setAttribute('aria-disabled', String(!can)); set(r.buy.firstChild, short(price)); set(r.buy.lastChild, T('Dựng +', 'Build +') + k);
            if (p.chain !== undefined) {
                var now = P.capacity(state, id), copy = Object.assign({}, state, { n: Object.assign({}, state.n) }); copy.n[id] += k;
                put(r.a, short(own(id, now)) + ' → <em>' + short(own(id, P.capacity(copy, id))) + '</em> ' + tx(OUT[id]) + SEC);
                put(r.b, id === stuck ? '<span class="no">' + T('Nghẽn, nới chỗ này', 'Stuck: widen this') + '</span>' : id === 'chloroplast' ? T('Chỉ làm đường ban ngày', 'Makes sugar by day only') : T('Đang đủ rộng', 'Wide enough now'));
                var to = P.nextMilestone(n), from = to ? [0].concat(milestones).filter(function (m) { return m <= n; }).pop() : 0; r.mile.hidden = !to; if (to) r.fill.style.transform = 'scaleX(' + (n - from) / (to - from) + ')';
            } else {
                r.mile.hidden = true; var step = Math.round(p.step * (state.enz[id] ? P.ENZYME_STEP : 1) * 100) * k;
                put(r.a, tx(X.PARTS[id].role)); put(r.b, id === 'vacuole' ? '<em>' + T('Thêm chỗ, dựng rẻ hơn', 'More room, cheaper to build') + '</em>' : '<em>+' + step + '%</em> ' + { membrane: T('cả dây chuyền', 'the whole chain'), er: 'ribosome, Golgi', nucleus: T('đường, ATP, protein', 'sugar, ATP, protein') }[id]);
            }
        });
        set(roomNote, T('Chật chỗ trong tế bào: dựng thêm tốn ', 'Room in the cell: building costs ') + times(P.crowdCost(state)) + T('. Không bào lớn thì rẻ hơn.', '. A larger vacuole makes it cheaper.'));
    }
    var milestones = (function () { var l = [], n = 0; while ((n = P.nextMilestone(n)) !== null) l.push(n); return l; })();
    function showEnzymes() {
        P.IDS.forEach(function (id) {
            var r = enzymeRows[id], met = !!state.seen[id], has = !!state.enz[id], open = P.enzymeOpen(state, id), price = P.enzymeCost(id); repaint(r.pic, id, !met);
            r.buy.classList.toggle('done', has); r.buy.setAttribute('aria-disabled', String(!has && !(open && state.bio >= price)));
            set(r.text, has || open ? effect(id) : T('Cần ', 'Needs ') + P.enzymeAt(id) + ' ' + tx(X.PARTS[id].name).toLowerCase().replace('golgi', 'Golgi') + ' (' + state.n[id] + '/' + P.enzymeAt(id) + ')');
            set(r.buy.firstChild, has ? '✓' : short(price)); set(r.buy.lastChild, has ? T('Đã nâng', 'Upgraded') : T('Nâng cấp', 'Upgrade'));
        });
    }
    function showDivide() {
        var ph = P.phase(state), order = ['g1', 's', 'g2', 'ready']; order.forEach(function (id, i) { phases[id].classList.toggle('now', i === ph.i); phases[id].firstChild.style.transform = 'scaleX(' + (i < ph.i ? 1 : i === ph.i ? ph.part : 0) + ')'; });
        var ready = P.canDivide(state), g = divideBox.querySelectorAll('.gain b'), s = divideBox.querySelectorAll('.gain span'); set(divideBox.children[0], ready ? tx(X.PHASES.ready.text) : T('Pha ', 'Phase ') + tx(X.PHASES[ph.id].name)); set(divideBox.children[1], ready ? T('Bạn sẽ tự tay chia tế bào, không cần vội.', 'You will divide the cell by hand. No hurry.') : tx(X.PHASES[ph.id].text) + (ph.id === 's' ? '' : ' (' + Math.floor(ph.part * 100) + '%)'));
        drawLeaf(divideBox.children[2], state.cells); set(g[0], '+' + num(P.cellsFor(state))); set(s[0], T('tế bào mới trong lá', 'new cells in the leaf')); set(g[1], state.stars + '/' + P.MAX_STARS); set(s[1], T('sao lần này', 'stars this time')); go.disabled = !ready;
    }

    // ─── Pages over the game ─────────────────────────────────────────────────
    var veil = $('veil'), focusBack = null, scaleAt = 0, bookAt = 'parts';
    function open(parts, cls) { if (!paused) focusBack = document.activeElement; paused = true; var s = el('div', 'sheet ' + (cls || '')); parts.forEach(function (p) { if (p) s.appendChild(p); }); veil.innerHTML = ''; veil.appendChild(s); veil.hidden = false; s.tabIndex = -1; s.focus({ preventScroll: true }); return s; }
    function close() { veil.hidden = true; veil.innerHTML = ''; paused = false; mito = null; if (focusBack && focusBack.focus) focusBack.focus({ preventScroll: true }); refresh(); }
    function head(title, back) { var h = el('div', 'head'), b = button('round', SVG.close, back || close); b.setAttribute('aria-label', T('Đóng', 'Close')); h.appendChild(line('', 'h1', title)); h.appendChild(b); return h; }
    /** Facts live only on still pages. The next one each time, never by chance. */
    function know() { var pool = X.GENERAL.concat(P.IDS.filter(function (id) { return state.seen[id]; }).map(function (id) { return X.PARTS[id].fact; })), d = el('div', 'fact', '<b>' + T('Bạn có biết', 'Did you know') + '</b>'); d.appendChild(document.createTextNode(tx(pool[factAt++ % pool.length]))); return d; }
    function starLine(n) { return el('div', 'starLine', '<span>' + SVG.star + '</span>' + n + '<small>/' + P.MAX_STARS + '</small>'); }
    function pause() { FX.sound('tap'); write(); open([line('', 'h1', T('Tạm dừng', 'Paused')), line('sub', 'p', T('Tế bào đợi bạn. Khi bạn đóng game, nó vẫn sống với nửa tốc độ, tính tối đa 8 giờ.', 'The cell waits for you. When you close the game it lives on at half speed, for up to 8 hours.')), know(), button('cta', T('Chơi tiếp', 'Continue'), close), button('plain toBook', T('Sổ quan sát', 'Notebook'), function () { book(); }), button('plain toScale', T('Xem đúng tỉ lệ', 'True-to-scale view'), function () { scaleView(0); })]); }
    $('bPause').onclick = pause; $('bScale').onclick = function () { FX.sound('tap'); scaleView(scaleAt); };
    function tabsOf(list, at, fn, cls) { var n = el('div', 'tabs ' + cls); n.setAttribute('role', 'tablist'); list.forEach(function (d) { var b = button('k-' + d[0], d[1], function () { FX.sound('tap'); fn(d[0]); }); b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', String(d[0] === at)); n.appendChild(b); }); return n; }
    function scaleView(k) {
        k = Number(k); scaleAt = k; var f = X.SCALES[k], c = el('canvas', 'scalePic'); c.width = c.height = 880; c.setAttribute('role', 'img'); c.setAttribute('aria-label', tx(f.name) + '. ' + tx(f.note));
        open([head(T('Đúng tỉ lệ', 'True to scale')), tabsOf(X.SCALES.map(function (s, i) { return [i, tx(s.name)]; }), k, scaleView, 'scaleTabs'), c, line('sub', 'p', tx(f.note)), line('fine', 'p', T('Tế bào thật rất đông, ở đây chỉ vẽ một phần cho dễ nhìn. Hình có mặt cười là cách điệu.', 'A real cell is very crowded; only a part is drawn here. The smiling faces are our own touch.')), button('cta', T('Chơi tiếp', 'Continue'), close)]); CellScale(c, k);
    }
    function book(at) {
        if (at) bookAt = at; var all = P.seenAll(state), parts = [head(T('Sổ quan sát', 'Notebook'), pause), tabsOf([['parts', T('Bộ phận', 'Parts')], ['energy', T('Năng lượng', 'Energy')], ['history', T('Lịch sử', 'History')]], bookAt, book, 'bookTabs')];
        if (bookAt === 'parts') {
            parts.push(line('sub', 'p', T('Đã thấy ', 'Seen ') + all + '/' + P.SEEN_TOTAL + T(' điều', ' things')));
            P.IDS.forEach(function (id) {
                var t = X.PARTS[id], n = P.seenOf(state, id), k = el('div', 'know'), d = el('div'), h = el('div', 'kHead'), four = el('div', 'four'), help = P.isHelp(id); k.appendChild(pic(id, !state.seen[id], 62)); h.appendChild(line('', 'b', tx(t.name))); h.appendChild(line('', 'span', n + '/4')); d.appendChild(h); for (var i = 0; i < 4; i++) four.appendChild(el('i', i < n ? 'on' : '')); d.appendChild(four);
                [[state.seen[id], t.fact, T('Dựng bộ phận này để đọc.', 'Build this part to read.')], [state.seenWork[id], t.work, T('Có ' + (help ? 3 : 8) + ' để xem nó làm việc.', 'Have ' + (help ? 3 : 8) + ' to see it work.')], [state.seenMany[id], t.many, T('Có ' + (help ? P.MANY_HELP : P.MANY) + ' để biết nó nhiều lên thế nào.', 'Have ' + (help ? P.MANY_HELP : P.MANY) + ' to learn how it grows.')], [state.seenEnz[id], t.enzymeFact, T('Nâng cấp enzyme của nó để đọc.', 'Upgrade its enzyme to read.')]].forEach(function (r) { d.appendChild(line(r[0] ? '' : 'todo', 'p', r[0] ? tx(r[1]) : r[2])); });
                k.appendChild(d); parts.push(k);
            });
            parts.push(line('fine', 'p', tx(X.FINE)));
        } else if (bookAt === 'energy') ['light', 'breathe', 'atp', 'link', 'night', 'simple'].forEach(function (e) { parts.push(line('eq', 'p', tx(X.ENERGY[e]))); });
        else P.HISTORY.forEach(function (id, i) { var m = X.HISTORY[id], open = all >= P.historyNeed(i), d = el('div', 'moment' + (open ? '' : ' shut')); d.appendChild(line('year', 'span', open ? m.year : '?')); if (open) { d.appendChild(line('', 'b', tx(m.who))); d.appendChild(line('', 'p', tx(m.did) + '.')); d.appendChild(line('', 'p', tx(m.means))); } else d.appendChild(line('', 'span', T('Mở khi sổ có ', 'Opens at ') + P.historyNeed(i) + T(' điều', ' things seen'))); parts.push(d); });
        parts.push(button('cta', T('Chơi tiếp', 'Continue'), close)); open(parts).scrollTop = 0;
    }
    function welcome(got) { open([line('', 'h1', T('Tế bào vẫn sống khoẻ', 'The cell is well')), line('big', 'div', '+' + short(got.amount)), line('sub', 'p', T('protein trong ', 'protein in ') + span(got.seconds) + T(' bạn vắng', ' away') + (got.capped ? T(' (tính tối đa 8 giờ)', ' (8 hours at most)') : '')), know(), button('cta', T('Chơi tiếp', 'Continue'), close)]); }

    // ─── Dividing by hand ────────────────────────────────────────────────────
    var mito = null, mitoTap = function () {};
    function mitosis() {
        if (!P.canDivide(state)) return; begin(); FX.sound('good');
        var top = el('div', 'mitoHead', '<div class="dots"><i></i><i></i><i></i><i></i></div><h1></h1><p></p>'), box = el('div', 'mitoBox'), c = document.createElement('canvas'), foot = el('div'), fact = line('mitoFact', 'p', ''), auto = button('plain', T('Để tế bào tự chia', 'Let the cell do it'), function () { mito.auto(); auto.hidden = true; }), done = button('cta', T('Xem hai tế bào con', 'See the daughter cells'), finish); done.hidden = true;
        c.setAttribute('aria-label', T('Tế bào đang chia', 'The dividing cell')); box.appendChild(c); foot.appendChild(fact); foot.appendChild(auto); foot.appendChild(done); open([top, box, foot], 'mito');
        function show(id) { var m = X.MITOSIS[id]; set(top.querySelector('h1'), tx(m.name)); set(top.querySelector('p'), tx(m.ask)); set(fact, tx(m.fact)); [].forEach.call(top.querySelectorAll('.dots i'), function (d, i) { d.classList.toggle('on', i < ['pro', 'meta', 'ana', 'telo', 'done'].indexOf(id) + (id === 'done' ? 0 : 1)); }); if (id === 'done') { auto.hidden = true; done.hidden = false; FX.sound('win'); } else FX.sound('good'); }
        mito = CellMitosis(c, still, show); show('pro');
        mitoTap = function (x, y) { if (mito && mito.tap(x, y)) FX.sound('drop'); };
        c.addEventListener('pointerdown', function (e) { var r = c.getBoundingClientRect(); mitoTap(e.clientX - r.left, e.clientY - r.top); });
        window.CellMitosisNow = mito;
    }
    function finish() {
        mito = null; var before = state.cells, r = P.divide(state); if (!r) return; inRound = false; G9K.roundEnd(r.score); write(); FX.sound('win'); FX.confetti();
        var stats = el('div', 'stats', [['+' + num(r.cells), T('tế bào mới', 'new cells')], [short(r.total), 'protein'], [r.enzymes + '/8', 'enzyme'], [clockText(Math.round(r.time)), T('thời gian', 'time')]].map(function (s) { return '<div><b>' + s[0] + '</b>' + s[1] + '</div>'; }).join(''));
        var leaf = el('canvas', 'leafPic'); leaf.width = 600; leaf.height = 300; drawLeaf(leaf, state.cells);
        var chosen = P.placeOpen(state, r.place) ? r.place : 'window', list = el('div', 'places'); list.setAttribute('role', 'radiogroup'); P.PLACES.forEach(function (p) { if (P.placeOpen(state, p.id) && !state.bestBy[p.id]) chosen = p.id; });
        P.PLACES.forEach(function (p) { var ok = P.placeOpen(state, p.id), b = button('', '', function () { chosen = p.id; FX.sound('tap'); mark(); }); b.setAttribute('role', 'radio'); b.disabled = !ok; b.dataset.p = p.id; b.appendChild(line('', 'b', tx(X.PLACES[p.id].name))); b.appendChild(document.createTextNode(ok ? tx(X.PLACES[p.id].text) : T('Cần ' + p.need + ' tế bào mới', 'Needs ' + p.need + ' new cells'))); list.appendChild(b); });
        function mark() { [].forEach.call(list.children, function (b) { b.setAttribute('aria-checked', String(b.dataset.p === chosen)); }); } mark();
        open([line('', 'h1', T('Lá đã lớn thêm', 'The leaf has grown')), r.record ? line('band', 'div', T('Kỷ lục mới', 'New best')) : null, starLine(r.score), leaf, stats, know(), line('sub', 'p', T('Tế bào con sống ở đâu?', 'Where will the daughter cell live?')), list, button('cta', T('Chăm tế bào con', 'Look after it'), function () { P.start(state, chosen); doneCard = null; doneFor = 0; cardKey = ''; scene.set(state, true); toldNight = false; waiting = []; write(); rise(before, r); })]);
    }
    /** The step up between two cells: what it brings, what starts over, what stays. All read from the state. */
    function rise(before, r) {
        function column(cls, title, items) { var c = el('div', cls); c.appendChild(line('', 'b', title)); items.forEach(function (t) { c.appendChild(line('', 'span', t)); }); return c; }
        var gain = el('div', 'gainLine', '<small>' + T('Mọi việc nhanh hơn nhờ tế bào mới', 'Everything is faster with new cells') + '</small><b>' + times(1 + P.CELL_BONUS * before) + ' → <em>' + times(1 + P.CELL_BONUS * state.cells) + '</em></b>'), two = el('div', 'twoCols'), news = null, opened = P.PLACES.filter(function (p) { return p.need > before && p.need <= state.cells; });
        two.appendChild(column('', T('Làm lại từ đầu', 'Starts over'), ['Protein', T('Các bộ phận', 'The parts'), 'Enzyme', T('Yêu cầu và sao', 'Tasks and stars')])); two.appendChild(column('keep', T('Giữ lại', 'Stays'), [num(state.cells) + T(' tế bào mới', ' new cells'), T('Sao nhiều nhất: ', 'Most stars: ') + state.best, T('Sổ quan sát: ', 'Notebook: ') + P.seenAll(state) + '/' + P.SEEN_TOTAL, T('Nơi sống đã mở', 'Homes opened')]));
        if (opened.length) { news = el('div', 'news'); news.appendChild(line('', 'b', T('Nơi sống mới', 'New homes'))); opened.forEach(function (p) { news.appendChild(line('', 'p', tx(X.PLACES[p.id].name) + ': ' + tx(X.PLACES[p.id].text))); }); }
        var art = pic('nucleus', false, 110); art.style.cssText = 'width:110px;height:110px;margin:0 auto 6px;border-radius:50%';
        open([art, line('', 'h1', T('Tế bào thứ ' + (state.rounds + 1), 'Cell no. ' + (state.rounds + 1))), line('sub', 'p', tx(X.PLACES[state.place].name)), gain, two, news, line('fine', 'p', T('Tế bào con thật vẫn có đủ bào quan của tế bào mẹ, mỗi bên khoảng một nửa. Game bắt đầu lại cho dễ chơi.', 'A real daughter cell keeps about half of the mother’s organelles. The game starts over to keep it simple.')), button('cta', T('Bắt đầu', 'Start'), function () { tab = 'parts'; close(); showTab(); toast('<em>' + tx(X.PLACES[state.place].name) + ':</em> ' + tx(X.PLACES[state.place].text), 4); })]);
    }

    // ─── The clock ───────────────────────────────────────────────────────────
    function frame(now) {
        requestAnimationFrame(frame); if (document.hidden) return;
        var real = Math.max(0, (now - last) / 1000), dt = Math.min(0.25, last ? real : 0); last = now;
        if (mito) mito.frame(dt); if (paused) return;
        events(P.step(state, dt)); scene.frame(dt);
        if (howFor > 0) howFor -= dt; if (doneFor > 0) { doneFor -= dt; if (doneFor <= 0) doneCard = null; }
        if (toastFor > 0) { toastFor -= dt; if (toastFor <= 0) $('toast').hidden = true; } else if (waiting.length) { var w = waiting.shift(); toast(w[0], w[1]); }
        tick -= dt; if (tick <= 0) { tick = 0.2; var n = P.historyOpen(state).length; if (n > noted) later(T('<em>Sổ quan sát</em> mở mốc năm ', '<em>Notebook:</em> opened the year ') + X.HISTORY[P.HISTORY[n - 1]].year, 2.6); noted = n; refresh(); }
        saveIn -= dt; if (saveIn <= 0) { saveIn = 5; write(); }
    }
    function back(at) { var sec = (Date.now() - at) / 1000; if (!(sec > 5)) return; var got = P.away(state, sec); write(); refresh(); if (sec >= 120 && !paused) welcome(got); }
    var hiddenAt = 0;
    document.addEventListener('visibilitychange', function () { if (document.hidden) { hiddenAt = Date.now(); write(); } else { last = performance.now(); if (hiddenAt && !paused) back(hiddenAt); hiddenAt = 0; } });
    addEventListener('pagehide', write);
    function fit() { var chain = $('chain').getBoundingClientRect(), lens = document.querySelector('.lens').getBoundingClientRect(), mid = document.querySelector('.mid').getBoundingClientRect(); if (lens.height) scene.inset({ top: Math.round(mid.bottom - lens.top + 14), bottom: Math.round(lens.bottom - chain.top + 15), side: lens.width > 600 ? 74 : 15 }); }
    addEventListener('resize', fit); fit(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
    showTab(); if (returning) back(returning); requestAnimationFrame(frame); G9K.ready();
})();
