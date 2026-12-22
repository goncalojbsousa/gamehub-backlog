/** Chip Du Lịch Trong Bụng · screens, buttons, saving and rounds (docs/nghiep-vu/86-meal-journey.md). Game9K's own code. */
(function () {
    'use strict';
    var P = MealCore, X = MealText, A = MealArt, KEY = 'g9k_meal_journey_v1';
    var still = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    function $(id) { return document.getElementById(id); }
    function tx(p) { return T(p[0], p[1]); }
    function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; }
    function button(cls, text, go) { var b = el('button', cls, text); b.type = 'button'; b.onclick = go; return b; }
    function set(node, text) { if (node.textContent !== text) node.textContent = text; }
    var SVG = {
        star: '<svg viewBox="0 0 24 24"><path d="M12 2.6l2.9 6 6.5.8-4.8 4.5 1.3 6.5-5.9-3.2-5.9 3.2 1.3-6.5L2.6 9.4l6.5-.8z" fill="currentColor"/></svg>',
        pause: '<svg viewBox="0 0 24 24" stroke-width="4"><path d="M8 5v14M16 5v14"/></svg>',
        ruler: '<svg viewBox="0 0 24 24"><path d="M2 8h20v8H2z" fill="currentColor" fill-opacity=".25"/><path d="M6 8v4M10 8v3M14 8v4M18 8v3"/></svg>',
        close: '<svg viewBox="0 0 24 24" stroke-width="3.4"><path d="M6 6l12 12M18 6L6 18"/></svg>',
        sticks: '<svg viewBox="0 0 48 48" stroke-width="4"><path d="M6 40L40 6M14 44L44 14" stroke="#a5602c"/><ellipse cx="30" cy="22" rx="9" ry="7" fill="#fffef7" stroke="#4a2545" stroke-width="2.4"/></svg>',
        lock: '<svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="9" rx="2" fill="currentColor" fill-opacity=".3"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
    };

    // ─── Numbers ─────────────────────────────────────────────────────────────
    var UNITS = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp'], comma = T(1, 0);
    function dec(s) { return comma ? s.replace('.', ',') : s; }
    function short(n) {
        if (n < 1000) return n < 10 && n % 1 > 0.05 ? dec(n.toFixed(1)) : String(Math.floor(n + 1e-9));
        var i = Math.min(UNITS.length - 1, Math.floor(Math.log(n) / Math.LN10 / 3 + 1e-9)), v = n / Math.pow(1000, i);
        return dec(v >= 100 ? String(Math.floor(v)) : v >= 10 ? (Math.floor(v * 10) / 10).toFixed(1) : (Math.floor(v * 100) / 100).toFixed(2)) + UNITS[i];
    }
    function times(n) { return '×' + dec(String(Math.round(n * 100) / 100)); }
    function span(sec) { var h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60); return h ? h + T(' giờ', ' h') + (m ? ' ' + m + T(' phút', ' min') : '') : Math.max(1, m) + T(' phút', ' min'); }

    // ─── State, saving, rounds ───────────────────────────────────────────────
    var memory = null; // when the browser refuses storage, the game still plays
    function read() { try { return localStorage.getItem(KEY); } catch (e) { return memory; } }
    function write() { var s = P.save(state, Date.now()); try { localStorage.setItem(KEY, s); } catch (e) { memory = s; } }
    var state = P.load(read()) || P.fresh(), returning = state.at || 0;
    var inRound = false, paused = false, amount = 1, tab = 'help', last = 0, tick = 0, saveIn = 5, factAt = Math.floor(Math.random() * 5), income = P.rate(state), earned = 0, earnFor = 0;
    var names = {}; Object.keys(X.LABELS).forEach(function (k) { names[k] = tx(X.LABELS[k]); });
    var scene = MealScene($('body'), still, names); scene.set(state);
    /** A round is one meal; it starts with the first touch, not with the page. */
    function begin() { if (!inRound) { inRound = true; G9K.roundStart(); } }
    function pic(size, draw) { var c = el('canvas'); c.width = c.height = size * 2; c.style.width = c.style.height = size + 'px'; A.icon(c, draw); return c; }

    // ─── Fixed parts ─────────────────────────────────────────────────────────
    document.title = tx(X.NAME);
    $('bPause').innerHTML = SVG.pause; $('bPause').setAttribute('aria-label', T('Tạm dừng', 'Pause')); $('bPause').onclick = function () { FX.sound('tap'); pause(); };
    $('bRuler').innerHTML = SVG.ruler; $('bRuler').setAttribute('aria-label', T('Ống tiêu hoá duỗi thẳng', 'The way stretched out')); $('bRuler').onclick = function () { begin(); FX.sound('tap'); state.did.stretch = 1; stretchPage(); };
    $('body').setAttribute('aria-label', T('Đường đi của thức ăn trong cơ thể', 'The way of food through the body'));
    $('task').querySelector('.star').innerHTML = SVG.star; FX.soundButton($('soundSlot'));
    $('petals').setAttribute('aria-label', T('Đủ năm nhóm chất', 'Five kinds of nutrients'));
    $('petals').onclick = function () { say(T('Gần đây có ', 'Lately: ') + P.variety(state) + T('/5 nhóm chất. Trong game, đủ 5 nhóm được ', '/5 kinds. In this game all five give ') + times(P.BALANCE[5]), 4); };

    // One line over the picture; the newest wins.
    var storyFor = 0;
    function say(text, sec) { var s = $('story'); if (s.textContent !== text || s.hidden) { s.textContent = text; s.hidden = false; if (!still && s.animate) s.animate([{ transform: 'translateY(8px)', opacity: 0 }, { transform: 'none', opacity: 1 }], 200); } storyFor = sec || 3; }

    // Droppers: five juices, each lights up when it has something to cut.
    var doses = {};
    P.DOSES.forEach(function (id) {
        var b = button('dose', '', function () { drop(id); }), c = el('canvas'); c.width = 84; c.height = 100; b.appendChild(c); b.appendChild(el('small', '', tx(X.HELPERS[id].short))); b.style.setProperty('--juice', A.DOSE[id]); $('doses').appendChild(b); doses[id] = { b: b, c: c, was: -1 };
        b.setAttribute('aria-label', T('Nhỏ ', 'Drop ') + tx(X.HELPERS[id].short));
    });
    function drop(id) {
        begin(); var r = P.dose(state, id), d = doses[id];
        if (r.ok) { FX.sound('drop'); scene.dose(id, r.pieces); scene.word(id === 'pepsin' ? 'stomach' : id === 'bile' ? 'bile' : id === 'amylase' ? 'mouth' : 'pancreas', T('Đúng chỗ ', 'Right place ') + times(P.DOSE_BONUS), '#4a2545'); if (d.b.animate && !still) d.b.animate([{ transform: 'scale(.88)' }, { transform: 'scale(1.06)' }, { transform: 'none' }], 240); refresh(); return; }
        if (r.why === 'refill') return FX.sound('tap');
        FX.sound('tap');
        var kind = { amylase: 'starch', pepsin: 'protein', trypsin: 'protein', bile: 'fat', lipase: 'fat' }[id], where = { amylase: T('miệng hoặc đầu ruột non', 'the mouth or the start of the small intestine'), pepsin: T('dạ dày', 'the stomach'), trypsin: T('đầu ruột non', 'the start of the small intestine'), bile: T('đầu ruột non', 'the start of the small intestine'), lipase: T('ruột non', 'the small intestine') }[id];
        say(r.why === 'asleep' ? T('Đánh thức ', 'Wake ') + tx(X.HELPERS[id].name) + T(' ở thẻ bên dưới trước', ' first, on its card') : r.why === 'bilefirst' ? T('Giọt mỡ còn to quá: nhỏ mật trước đã', 'The fat drops are still too big: bile first') : T('Chưa có ', 'No ') + tx(X.KINDS[kind].name).toLowerCase() + T(' ở ', ' in ') + where, 3.4);
    }
    function showDoses() {
        P.DOSES.forEach(function (id) {
            var d = doses[id], level = state.n[id] ? Math.round((1 - state.wait[id] / P.DOSE_WAIT) * 20) / 20 : 0;
            if (d.was !== level) { d.was = level; var q = d.c.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, 84, 100); q.translate(-8, 0); A.dropper(q, id, level); }
            d.b.classList.toggle('asleep', !state.n[id]); d.b.classList.toggle('lit', !!state.n[id] && !state.wait[id] && P.targets(state, id).length > 0);
        });
    }

    // The plate: four dishes; a tap is a bite.
    var plate = {}, heroId = 0;
    function layPlate() {
        $('plate').innerHTML = ''; plate = {};
        P.meal(state.meal).dishes.forEach(function (d) {
            var b = button('dish', '', function () { eat(d[0]); }), c = pic(54, function (q) { A.dish(q, d[0]); }), k = el('span', 'made'), seen = {};
            d[1].forEach(function (x) { if (seen[x]) return; seen[x] = 1; var n = d[1].filter(function (y) { return y === x; }).length, v = pic(n > 1 ? 19 : 14, function (q) { q.translate(50, 50); A.piece(q, x, 0, 36, 0); }); k.appendChild(v); });
            b.appendChild(c); b.appendChild(k); b.appendChild(el('b', '', tx(X.DISHES[d[0]]))); $('plate').appendChild(b); plate[d[0]] = b;
            b.setAttribute('aria-label', tx(X.DISHES[d[0]]) + ': ' + Object.keys(seen).map(function (x) { return tx(X.KINDS[x].name); }).join(', '));
        });
    }
    function eat(id) {
        begin(); var why = P.blocked(state), made = P.bite(state, id);
        if (!made) { FX.sound('tap'); return say(why === 'mouth' ? T('Đang nhai, chờ một chút nhé', 'Still chewing, one moment') : T('Đang đầy, đợi thức ăn đi xuống đã', 'Full for now: let the food move down'), 2); }
        FX.sound('tap'); var b = plate[id]; if (b.animate && !still) b.animate([{ transform: 'scale(.92)' }, { transform: 'scale(1.05)' }, { transform: 'none' }], 200);
        if (!heroId) { heroId = made[0].id; scene.follow(heroId); if (state.did.bites > 1) say(tx(X.KINDS[made[0].k].name) + T(' có viền tím: theo chân nó nhé', ' with the violet ring: follow it'), 2.6); else say(T('Cơm vào miệng: răng nhai, amylase bắt đầu cắt', 'Into the mouth: teeth chew, amylase starts to cut'), 2.6); }
        refresh();
    }
    /** Follows one piece at a time, and tells its story in one line. */
    function story(e) {
        var p = e.piece; if (!p || p.id !== heroId) return;
        var now = tx(X.KINDS[p.k].steps[p.step]), fill = function (key, who) { return tx(X.STORY[key]).replace('{0}', now).replace('{1}', who || ''); };
        if (e.type === 'zone' && e.zone !== 'mouth') say(fill(e.zone), 3.4);
        else if (e.type === 'cut') say(fill('cut', tx(X.HELPERS[e.helper].short)), 3.4);
        else if (e.type === 'absorb') { say(fill(e.zone === 'large' ? 'colon' : p.k === 'fat' ? 'lymph' : 'blood'), 3.4); heroId = 0; scene.follow(0); }
        else if (e.type === 'out') { say(fill('out'), 3); heroId = 0; scene.follow(0); }
    }
    function events(list) {
        list.forEach(function (e) {
            if (e.type === 'cut') scene.cut(e.piece, e.helper);
            else if (e.type === 'absorb') { scene.absorb(e.piece, '+' + short(e.value)); earned += e.value; if (state.did.absorbed < 30) FX.sound('tap'); }
            story(e);
        });
    }
    $('body').addEventListener('pointerdown', function (e) { if (paused) return; var r = this.getBoundingClientRect(), id = scene.at(e.clientX - r.left, e.clientY - r.top); if (!id) return; begin(); FX.sound('tap'); scene.point(id); say(tx(X.ORGANS[id]), 4); });
    addEventListener('keydown', function (e) {
        if (paused) { if (e.key === 'Escape') close(); return; }
        if (e.key === 'Escape') return pause();
        var d = P.meal(state.meal).dishes['1234'.indexOf(e.key)], q = P.DOSES['qwert'.indexOf(e.key.toLowerCase())];
        if (e.repeat || e.ctrlKey || e.metaKey) return;
        if (d && e.key.length === 1) eat(d[0]); else if (q && e.key.length === 1) drop(q);
    });

    // ─── The panel: helpers, experiments, next meal ──────────────────────────
    var pages = {}, tabs = {};
    [['help', ['Trợ thủ', 'Helpers']], ['lab', ['Thí nghiệm', 'Try it']], ['next', ['Bữa mới', 'Next meal']]].forEach(function (d) {
        var b = button('t-' + d[0], tx(d[1]), function () { tab = d[0]; FX.sound('tap'); showTab(); }), p = el('div', 'page'); b.setAttribute('role', 'tab'); $('tabs').appendChild(b); $('pages').appendChild(p); tabs[d[0]] = b; pages[d[0]] = p;
    });
    function showTab() { Object.keys(tabs).forEach(function (k) { tabs[k].setAttribute('aria-selected', String(k === tab)); pages[k].hidden = k !== tab; }); refresh(); }
    var bar = el('div', 'amount', '<span>' + T('Nâng mỗi lần', 'Levels each time') + '</span>'), amounts = [];
    [1, 10, 'max'].forEach(function (a) { var b = button('', a === 'max' ? T('Tối đa', 'Max') : '×' + a, function () { amount = a; FX.sound('tap'); refresh(); }); b.a = a; amounts.push(b); bar.appendChild(b); }); pages.help.appendChild(bar);
    function row(picture) { var r = el('div', 'row'), p = el('div', 'pic'), w = el('div', 'who', '<b><span></span><i></i></b><small></small><small class="gain"></small><div class="mile"><i></i></div>'), b = el('button', 'buy', '<span></span><small></small>'); b.type = 'button'; p.appendChild(picture); [p, w, b].forEach(function (n) { r.appendChild(n); }); return { row: r, pic: p, name: w.querySelector('span'), n: w.querySelector('i'), job: w.children[1], gain: w.children[2], mile: w.children[3], fill: w.children[3].firstChild, buy: b, price: b.firstChild, note: b.lastChild }; }
    var sticks = row(el('div', '', SVG.sticks)); sticks.pic.classList.add('sticks'); set(sticks.name, T('Đũa tự gắp', 'Auto chopsticks')); sticks.mile.hidden = true; pages.help.appendChild(sticks.row);
    sticks.buy.onclick = function () { begin(); if (!P.buySticks(state)) return deny(sticks.buy); FX.sound('good'); say(T('Đũa tự gắp, chọn món đang thiếu', 'The chopsticks pick what is missing'), 3); refresh(); write(); };
    var rows = {};
    P.IDS.forEach(function (id) { var c = pic(56, function (q) { A.helper(q, id, 0, !state.n[id]); }), r = row(c); r.canvas = c; r.awake = !!state.n[id]; set(r.name, tx(X.HELPERS[id].name)); set(r.job, tx(X.HELPERS[id].job)); r.buy.onclick = function () { raise(id, r); }; pages.help.appendChild(r.row); rows[id] = r; });
    function deny(b) { if (!still && b.animate) b.animate([{ transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'none' }], 160); FX.sound('bad'); }
    function want(id) { return !state.n[id] ? 1 : amount === 'max' ? Math.max(1, P.maxBuy(state, id)) : amount; }
    function raise(id, r) {
        var k = want(id), first = !state.n[id], mile = P.nextMile(state.n[id]); begin();
        if (!P.buy(state, id, k)) return deny(r.buy);
        if (first) { FX.sound('win'); scene.party(); say(tx(X.HELPERS[id].name) + T(' đã thức dậy!', ' woke up!'), 4); }
        else if (mile && state.n[id] >= mile) { FX.sound('win'); scene.party(); say(tx(X.HELPERS[id].name) + T(' đạt bậc ', ' reached level ') + mile + T(': mạnh gấp đôi', ': twice as strong'), 3.4); }
        else FX.sound('good');
        refresh(); write();
    }
    function showHelp() {
        bar.hidden = !P.IDS.some(function (k) { return state.n[k] >= 5; }) && amount === 1; sticks.row.hidden = !state.sticks && state.task < 2;
        amounts.forEach(function (b) { b.setAttribute('aria-pressed', String(b.a === amount)); });
        var c = P.sticksCost(state), e = P.STICKS.every, i = state.sticks; set(sticks.n, i ? T('bậc ', 'level ') + i : '');
        set(sticks.job, i ? T('Chọn món đang thiếu chất', 'Picks what is missing') : T('Tự gắp thức ăn cho bạn', 'Takes bites for you'));
        set(sticks.gain, c === null ? T('Mỗi ', 'A bite every ') + dec(String(e[i])) + T(' giây một miếng', ' s') : T('Một miếng mỗi ', 'A bite every ') + (i ? dec(String(e[i])) + ' → ' : '') + dec(String(e[i + 1])) + T(' giây', ' s'));
        sticks.buy.hidden = c === null; if (c !== null) { set(sticks.price, short(c)); set(sticks.note, i ? T('nâng', 'upgrade') : T('lắp', 'get')); sticks.buy.setAttribute('aria-disabled', String(state.food < c)); }
        var shut = 0;
        P.IDS.forEach(function (id) {
            var r = rows[id], n = state.n[id], k = want(id), price = P.cost(state, id, k), awake = n > 0;
            r.row.hidden = !awake && ++shut > 2; // two sleepers in sight, the rest later
            if (r.awake !== awake) { r.awake = awake; A.icon(r.canvas, function (q) { A.helper(q, id, 0, !awake); }); }
            r.row.classList.toggle('shut', !awake); set(r.n, awake ? T('bậc ', 'level ') + n : T('đang ngủ', 'asleep'));
            set(r.gain, T('Mỗi phần: ', 'Each piece: ') + (awake ? '+' + short(P.value(id, n)) + ' → ' : '') + '+' + short(P.value(id, n + k)));
            var m = P.nextMile(n), from = 0; P.MILES.forEach(function (x) { if (x <= n) from = x; }); r.mile.hidden = !awake; r.fill.style.transform = 'scaleX(' + (m ? (n - from) / (m - from) : 1) + ')';
            set(r.price, short(price)); set(r.note, awake ? '+' + k + T(' bậc', k > 1 ? ' levels' : ' level') : T('đánh thức', 'wake up')); r.buy.setAttribute('aria-disabled', String(state.food < price));
        });
    }
    var lab = MealLab({ P: P, X: X, A: A, T: T, tx: tx, el: el, dec: dec, FX: FX, done: function (id) { begin(); if (!state.labs[id]) { state.labs[id] = 1; write(); } FX.sound('good'); } }); pages.lab.appendChild(lab.node);
    var pack = el('div', 'pack'), packGo = button('cta', T('Dọn bữa này', 'Finish this meal'), finish), packText = el('p'), packGain = el('div', 'gainRow'); packGo.id = 'gGo';
    pack.appendChild(el('h2', '', T('Xong bữa, nấu bữa mới', 'Finish and cook the next one'))); pack.appendChild(packGain); pack.appendChild(packText); pack.appendChild(packGo); pages.next.appendChild(pack); var homes = el('div', 'homes'); pages.next.appendChild(homes);
    function mealList() { return P.MEALS.map(function (m) { var open = P.mealOpen(state, m.id); return '<div class="' + (m.id === state.meal ? 'here' : open ? '' : 'shut') + '"><b>' + tx(X.MEALS[m.id].name) + '</b><span>' + (open ? state.bestBy[m.id] ? state.bestBy[m.id] + '/' + P.MAX_STARS + T(' sao', ' stars') : m.id === state.meal ? T('đang ăn', 'now') : T('đã mở', 'open') : T('cần ', 'needs ') + m.need + T(' công thức', ' recipes')) + '</span></div>'; }).join(''); }
    function html(node, h) { if (node.was !== h) { node.was = h; node.innerHTML = h; } }
    function showNext() {
        var ok = P.canEnd(state), r = P.recipesFor(state); packGo.setAttribute('aria-disabled', String(!ok));
        html(packGain, '<div><b>+' + r + '</b>' + T('công thức nấu ăn', 'recipes') + '</div><div><b>' + state.stars + '/' + P.MAX_STARS + '</b>' + T('sao bữa này', 'stars of this meal') + '</div>');
        set(packText, ok ? T('Mỗi công thức giúp mọi bữa sau thêm ' + P.RECIPE_BONUS * 100 + '% dưỡng chất, giữ mãi. Trợ thủ bắt đầu lại từ bậc 1.', 'Each recipe adds ' + P.RECIPE_BONUS * 100 + '% nutrients to every later meal, for good. Helpers start again from level 1.') : T('Đánh thức 6 trợ thủ và tích thêm dưỡng chất để dọn bữa. Hiện có ', 'Wake 6 helpers and gather more nutrients to finish. Now: ') + P.awake(state) + '/6.'); html(homes, mealList());
    }

    // On a laptop: the left column.
    var side = $('side'); side.appendChild(el('h1', '', tx(X.NAME))); var where = el('p', 'where'); side.appendChild(where); side.appendChild(el('h2', '', T('Gần đây cơ thể nhận được', 'The body lately took in'))); var kinds = el('div', 'kinds'), kindRows = {}; side.appendChild(kinds);
    P.KIND_IDS.forEach(function (k) { var d = el('div', ''), v = pic(34, function (q) { q.translate(50, 50); A.piece(q, k, 0, 36, 0); }), w = el('div', '', '<b>' + tx(X.KINDS[k].name) + '</b><div class="mile"><i></i></div>'); d.appendChild(v); d.appendChild(w); kinds.appendChild(d); kindRows[k] = { box: d, fill: w.querySelector('i') }; kindRows[k].fill.style.background = A.COLOR[k][1]; });
    var totals = el('div', 'totals'); side.appendChild(totals); side.appendChild(el('h2', '', T('Các bữa ăn', 'Meals'))); var homes2 = el('div', 'homes'); side.appendChild(homes2); side.appendChild(el('p', 'note', tx(X.SIMPLE)));

    // ─── The task card: one at a time ────────────────────────────────────────
    var doneCard = null, doneFor = 0, cardKey = '', howFor = 0; $('taskGo').textContent = T('Đi tới', 'Go to');
    /** Leads to what the task needs and lights it up. It never does the task and never has to be pressed for the stars. */
    $('taskGo').onclick = function () {
        var g = P.guide(state); if (!g) return; FX.sound('tap'); howFor = 6;
        if (g.at === 'plate') light($('plate')); else if (g.at === 'doses') light($('doses')); else if (g.at === 'stretch') light($('bRuler'));
        else { tab = 'help'; showTab(); var r = g.at === 'sticks' ? sticks.row : rows[g.id].row; r.hidden = false; light(r); r.scrollIntoView({ block: 'center', behavior: still ? 'auto' : 'smooth' }); }
        showTask();
    };
    function light(node) { [].forEach.call(document.querySelectorAll('.glow'), function (n) { n.classList.remove('glow'); }); void node.offsetWidth; node.classList.add('glow'); setTimeout(function () { node.classList.remove('glow'); }, 4600); }
    /** The stars go to their place by themselves; there is nothing to claim. */
    function flyStars(n) {
        if (still || !document.body.animate) return; var a = $('task').querySelector('.star').getBoundingClientRect(), b = $('starBox').getBoundingClientRect(), dx = b.left + b.width / 2 - a.left - 10, dy = b.top + b.height / 2 - a.top - 10;
        for (var i = 0; i < n; i++) (function (i) { var s = el('span', 'flyStar', SVG.star); s.style.left = a.left + 'px'; s.style.top = a.top + 'px'; document.body.appendChild(s); s.animate([{ transform: 'none', opacity: 0 }, { transform: 'translate(' + dx * 0.3 + 'px,' + (dy * 0.45 - 30) + 'px) scale(1.7)', opacity: 1, offset: 0.4 }, { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.8)', opacity: 1 }], { duration: 850, delay: i * 110, easing: 'ease-in-out', fill: 'backwards' }).onfinish = function () { s.remove(); }; })(i);
    }
    function taskText(id) { return tx(id === 'meal' ? X.MEALS[state.meal].task : X.TASKS[id]); }
    function showTask() {
        var q = doneCard || P.task(state), c = $('task'), key = q ? q.id + (doneCard ? '!' : howFor > 0 ? '?' : '') : 'all';
        if (!doneCard && q && q.done >= q.of && !paused && last) { doneCard = P.finishTask(state); doneFor = 1.6; howFor = 0; FX.sound('win'); flyStars(q.stars); scene.party(); write(); return showTask(); }
        if (key !== cardKey) {
            cardKey = key; c.classList.toggle('done', !!doneCard); c.classList.toggle('all', !q);
            set($('taskText'), q ? (doneCard ? T('Xong: ', 'Done: ') : '') + (howFor > 0 && !doneCard ? tx(X.HOW[q.id]) : taskText(q.id)) : T('Đủ sao của bữa này. Dọn bữa lúc nào cũng được', 'All stars of this meal. Finish whenever you like'));
            set($('taskStars'), q ? '+' + q.stars : P.MAX_STARS + ''); $('taskGo').hidden = !q || !!doneCard;
        }
        set($('taskCount'), q ? q.done + '/' + q.of : ''); $('taskFill').style.transform = 'scaleX(' + (q ? q.done / q.of : 1) + ')';
        var first = q && !doneCard && q.id === 'bites' && !state.did.bites; $('plate').classList.toggle('hint', !!first);
        rows.amylase.buy.classList.toggle('hint', !!q && !doneCard && q.id === 'amylase' && state.food >= P.cost(state, 'amylase', 1)); sticks.buy.classList.toggle('hint', !!q && !doneCard && q.id === 'sticks' && state.food >= P.sticksCost(state));
    }

    // ─── Showing the state ───────────────────────────────────────────────────
    var petalKey = '';
    function showPetals() {
        var c = P.counts(state), key = P.KIND_IDS.map(function (k) { return Math.min(2, c[k]); }).join(''); set($('petals').lastChild, times(P.balance(state)));
        if (key !== petalKey) { petalKey = key; A.icon($('petals').firstChild, function (q) { P.KIND_IDS.forEach(function (k, i) { q.save(); q.translate(50, 50); q.rotate(i * Math.PI * 0.4); A.blob(q, 0, -27, 14.5, 20, c[k] >= 2 ? A.COLOR[k][1] : c[k] ? A.COLOR[k][0] : '#efe6dc', '#4a2545', 3); q.restore(); }); A.blob(q, 50, 50, 21, 21, '#fff', '#4a2545', 3); }); }
        P.KIND_IDS.forEach(function (k) { kindRows[k].fill.style.transform = 'scaleX(' + Math.min(1, c[k] / 8) + ')'; kindRows[k].box.classList.toggle('low', c[k] < 2); });
    }
    function refresh() {
        set($('food'), short(Math.floor(state.food))); html($('rate'), '<i>' + T('dưỡng chất', 'nutrients') + '</i> <i>+' + short(income) + T('/giây', '/s') + '</i>');
        html($('starBox'), SVG.star + '<b>' + state.stars + '</b>'); $('starBox').setAttribute('aria-label', state.stars + '/' + P.MAX_STARS + T(' sao', ' stars'));
        if (tab === 'help') showHelp(); if (tab === 'next') showNext(); showDoses(); showPetals();
        var full = P.blocked(state); $('plate').classList.toggle('wait', !!full);
        tabs.next.classList.toggle('isNew', tab !== 'next' && P.canEnd(state) && !P.task(state));
        if (side.offsetWidth) { set(where, tx(X.MEALS[state.meal].name) + T(' · bữa thứ ', ' · meal ') + (state.meals + 1)); html(totals, [[T('điều đã thấy', 'things seen'), P.seenAll(state) + '/' + P.SEEN_TOTAL], [T('công thức', 'recipes'), state.recipes], [T('sao nhiều nhất', 'most stars'), state.best + '/' + P.MAX_STARS]].map(function (c) { return '<div><b>' + c[1] + '</b>' + c[0] + '</div>'; }).join('')); html(homes2, mealList()); }
        showTask();
    }

    // ─── Still screens ───────────────────────────────────────────────────────
    function open(parts) { paused = true; var v = $('veil'), s = el('div', 'sheet'); v.innerHTML = ''; parts.forEach(function (p) { if (p) s.appendChild(p); }); v.appendChild(s); v.hidden = false; var f = s.querySelector('.cta') || s.querySelector('button'); if (f) f.focus({ preventScroll: true }); return s; }
    function close() { if ($('veil').dataset.stay) return; $('veil').hidden = true; paused = false; last = performance.now(); refresh(); }
    function on() { return button('cta', T('Chơi tiếp', 'Continue'), function () { FX.sound('tap'); close(); }); }
    function know() { var f = X.FACTS[factAt++ % X.FACTS.length]; return el('div', 'know', '<b>' + T('Bạn có biết?', 'Did you know?') + '</b><p>' + tx(f) + '</p>'); }
    function head(text) { var h = el('div', 'head', '<h1>' + text + '</h1>'), b = button('round', SVG.close, function () { FX.sound('tap'); close(); }); b.setAttribute('aria-label', T('Đóng', 'Close')); h.appendChild(b); return h; }
    function chipSays(text) { var t = el('div', 'chipTalk'), a = el('div', 'chipArt'); t.appendChild(a); t.appendChild(el('p', '', text)); setTimeout(function () { Chip(function () { return a.isConnected; }, 'loading', a); }, 0); return t; }
    function pause() { write(); open([el('h1', '', T('Tạm dừng', 'Paused')), know(), button('plain', T('Sổ quan sát ', 'Notebook ') + P.seenAll(state) + '/' + P.SEEN_TOTAL, function () { FX.sound('tap'); book('help'); }), on(), el('p', 'note', tx(X.SIMPLE) + ' ' + T('Khi bạn vắng, bữa ăn vẫn được tiêu hoá với nửa tốc độ, tối đa 8 giờ.', 'While you are away digestion goes on at half speed, for up to 8 hours.'))]); }
    function book(which) {
        var n = el('div', 'tabs'); n.setAttribute('role', 'tablist'); [['help', ['Mười trợ thủ', 'Ten helpers']], ['past', ['Lịch sử', 'History']]].forEach(function (d) { var b = button('k-' + d[0], tx(d[1]), function () { FX.sound('tap'); book(d[0]); }); b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', String(d[0] === which)); n.appendChild(b); });
        var parts = [head(T('Sổ quan sát', 'Notebook')), n];
        if (which === 'help') P.IDS.forEach(function (id) {
            var h = X.HELPERS[id], f = P.features(state, id), d = el('div', 'know page3'), t = el('div', 'kHead'); t.appendChild(pic(48, function (q) { A.helper(q, id, 0, !f[0]); })); t.appendChild(el('b', '', tx(h.name))); t.appendChild(el('span', '', f.filter(Boolean).length + '/3')); d.appendChild(t);
            [[h.fact, T('Đánh thức trợ thủ này', 'Wake this helper')], [h.how, T('Để trợ thủ làm việc ' + P.SEE.work + ' lần', 'Let it work ' + P.SEE.work + ' times')], [h.size, T('Đưa lên bậc ' + P.SEE.grow, 'Bring it to level ' + P.SEE.grow)]].forEach(function (l, i) { d.appendChild(f[i] ? el('p', '', tx(l[0])) : el('p', 'todo', SVG.lock + '<span>' + l[1] + '</span>')); }); parts.push(d);
        });
        if (which === 'help') parts.push(el('div', 'know', '<b>' + T('Game đã đơn giản hoá', 'What the game leaves out') + '</b><p>' + X.LEFT_OUT.map(tx).join('</p><p>') + '</p>'));
        else { var opened = P.historyOpen(state); P.HISTORY.forEach(function (h, i) { var x = X.HISTORY[h.year]; parts.push(i < opened ? el('div', 'know', '<b><em>' + h.year + '</em> ' + x.who + '</b><p>' + tx(x.what) + '</p>') : el('div', 'know', '<p class="todo">' + SVG.lock + '<span>' + T('Thấy ' + h.need + ' điều trong sổ để mở mốc này', 'See ' + h.need + ' things to open this one') + '</span></p>')); }); }
        parts.push(el('p', 'note', tx(X.SIMPLE)), on()); open(parts);
    }
    function stretchPage() {
        var rows3 = [[X.ZONES.gullet, ['khoảng 10 giây', 'about 10 seconds']], [X.ZONES.stomach, ['khoảng 2–5 giờ', 'about 2–5 hours']], [X.ZONES.small, ['khoảng 2–6 giờ', 'about 2–6 hours']], [X.ZONES.large, ['khoảng 10–59 giờ', 'about 10–59 hours']]].map(function (r) { return '<div><span>' + tx(r[0]) + '</span><b>' + tx(r[1]) + '</b></div>'; }).join('');
        open([head(T('Nếu duỗi thẳng ra', 'If it were stretched out')), lab.stretch(), el('p', '', T('Chiều dài vẽ đúng tỉ lệ với nhau, số đo của người lớn. Dạ dày là một cái túi nên không vẽ ở đây.', 'Lengths are to scale with each other, for an adult. The stomach is a bag, so it is not drawn here.')), el('div', 'timesBox', '<b>' + T('Thức ăn thường ở lại bao lâu', 'How long food usually stays') + '</b>' + rows3), el('p', 'note', T('Mỗi người mỗi khác. Trong game cả đường chỉ mất khoảng nửa phút.', 'Everyone is different. In this game the whole way takes about half a minute.')), on()]);
    }
    function finish() {
        begin(); if (!P.canEnd(state)) return deny(packGo);
        var r = P.end(state); inRound = false; G9K.roundEnd(r.score);
        heroId = 0; scene.follow(0); scene.set(state); income = 0; FX.sound('win'); if (r.score === P.MAX_STARS) FX.confetti(); write();
        var pick = el('div', 'pickMeal');
        P.MEALS.forEach(function (m) { var ok = P.mealOpen(state, m.id), b = button('mealGo' + (r.opened.indexOf(m.id) >= 0 ? ' fresh' : ''), '', function () { if (!P.start(state, m.id)) return deny(b); FX.sound('good'); layPlate(); write(); delete $('veil').dataset.stay; tab = 'help'; close(); showTab(); }); b.appendChild(pic(58, function (q) { A.dish(q, m.dishes[0][0]); })); b.appendChild(el('b', '', tx(X.MEALS[m.id].name))); b.appendChild(el('small', '', ok ? state.bestBy[m.id] ? state.bestBy[m.id] + '/' + P.MAX_STARS + T(' sao', ' stars') : T('bữa mới', 'new') : T('cần ', 'needs ') + m.need)); b.setAttribute('aria-disabled', String(!ok)); pick.appendChild(b); });
        var got = el('div', 'gotRow'); P.KIND_IDS.forEach(function (k) { var d = el('div'); d.appendChild(pic(36, function (q) { q.translate(50, 50); A.piece(q, k, P.KINDS[k].steps, 34, 0); })); d.appendChild(el('b', '', String(r.got[k]))); d.setAttribute('aria-label', tx(X.KINDS[k].name) + ': ' + r.got[k]); got.appendChild(d); });
        var s = open([el('h1', '', T('Bữa ăn đã tiêu hoá xong', 'The meal is digested')), el('div', 'big', SVG.star + '<span>' + r.score + '</span><small>/' + P.MAX_STARS + '</small>'), got, chipSays(T('Cơ thể đã nhận ' + r.absorbed + ' phần. Thêm ' + r.recipes + ' công thức: dưỡng chất ' + times(r.before) + ' → ' + times(r.after) + '.', 'The body took in ' + r.absorbed + ' pieces. ' + r.recipes + ' more recipes: nutrients ' + times(r.before) + ' → ' + times(r.after) + '.')), el('h2', '', T('Nấu bữa nào tiếp?', 'Which meal next?')), pick, el('p', 'note', T('Giữ lại: công thức, sao nhiều nhất, sổ quan sát. Bắt đầu lại: dưỡng chất, trợ thủ, đũa, sao của bữa.', 'Kept: recipes, most stars, notebook. Starts again: nutrients, helpers, chopsticks, stars of the meal.')), know()]);
        $('veil').dataset.stay = '1'; s.classList.add('end');
    }
    function welcome(got) { open([el('h1', '', T('Chào bạn quay lại', 'Welcome back')), el('div', 'big', '<span>+' + short(got.food) + '</span>'), el('p', '', T('Trong ' + span(got.seconds) + ' bạn vắng, bữa ăn vẫn được tiêu hoá với nửa tốc độ.', 'While you were away for ' + span(got.seconds) + ', digestion went on at half speed.')), know(), on()]); }

    // ─── The clock ───────────────────────────────────────────────────────────
    function frame(now) {
        requestAnimationFrame(frame);
        if (document.hidden) return;
        var dt = Math.min(0.25, Math.max(0, (now - last) / 1000)); last = now;
        if (paused) return;
        events(P.step(state, dt)); scene.frame(dt);
        earnFor += dt; if (earnFor >= 2) { income = income ? income * 0.7 + earned / earnFor * 0.3 : earned / earnFor; if (income < 0.05) income = 0; earned = 0; earnFor = 0; }
        if (storyFor > 0) { storyFor -= dt; if (storyFor <= 0) $('story').hidden = true; }
        if (howFor > 0) howFor -= dt; if (doneFor > 0) { doneFor -= dt; if (doneFor <= 0) doneCard = null; }
        tick -= dt; if (tick <= 0) { tick = 0.15; refresh(); }
        saveIn -= dt; if (saveIn <= 0) { saveIn = 5; write(); }
    }
    function back(at) { var sec = (Date.now() - at) / 1000; if (!(sec > 5) || !P.rate(state)) return; var got = P.away(state, sec); write(); if (got.seconds >= 120 && $('veil').hidden) { scene.frame(0.016); refresh(); welcome(got); } }
    var hiddenAt = 0;
    document.addEventListener('visibilitychange', function () { if (document.hidden) { hiddenAt = Date.now(); write(); } else { last = performance.now(); if (hiddenAt) back(hiddenAt); hiddenAt = 0; } });
    addEventListener('pagehide', write);
    var sizing = 0; addEventListener('resize', function () { clearTimeout(sizing); sizing = setTimeout(function () { scene.resize(); scene.frame(0.016); }, 100); });

    layPlate(); showTab(); scene.resize(); scene.frame(0.016);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { scene.repaint(); refresh(); });
    if (returning) back(returning);
    last = performance.now(); requestAnimationFrame(frame); G9K.ready();
})();
