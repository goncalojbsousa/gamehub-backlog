/* The nerve path game: screens, touch, the travelling signal, saving and rounds. Rules are in core.js. */
(function () {
    'use strict';
    var N = window.Nerve, X = window.NerveText, A = window.NerveArt, LAB = window.NerveLab, C = A.C;
    var KEY = 'g9k_nerve_path_v1', still = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    var $ = function (id) { return document.getElementById(id); };
    function L(p) { return T(p[0], p[1]); }
    function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
    function button(cls, text, fn) { var b = el('button', cls, text); b.type = 'button'; b.onclick = function () { FX.sound('tap'); fn(); }; return b; }
    function icon(d) { return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg>'; }
    var I = { home: 'M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z', undo: 'M9 6 4 11l5 5M4 11h10a6 6 0 0 1 0 12', clear: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13', hint: 'M9 18h6M10 21h4M8 14a6 6 0 1 1 8 0c-1 1-1 2-1 2H9s0-1-1-2z', close: 'M6 6l12 12M18 6 6 18', back: 'M14 5l-7 7 7 7', book: 'M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11', lab: 'M10 4a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM15 15l5 5' };
    function star(on) { return '<svg class="star' + (on ? ' on' : '') + '" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.2l2.9 6.2 6.8.8-5 4.6 1.3 6.7-6-3.3-6 3.3 1.3-6.7-5-4.6 6.8-.8z"/></svg>'; }
    function today() { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }

    var state; try { state = N.load(localStorage.getItem(KEY)); } catch (e) { state = null; } state = state || N.fresh();
    function write() { try { localStorage.setItem(KEY, N.save(state)); } catch (e) { /* private mode: the game still runs */ } }

    // ─── Rounds: one day is one round, its score is the stars of the day ─────
    var inRound = false;
    function begin() { if (!inRound) { inRound = true; G9K.roundStart(); } }
    function closeDay() { var r = N.endDay(state); if (!r) return; begin(); inRound = false; G9K.roundEnd(r.score); write(); FX.sound('win'); FX.confetti(); dayCard(r); }

    // ─── Screens ─────────────────────────────────────────────────────────────
    var view = 'home', b = null, index = 0, tool = 'line', past = [], run = null, clock = 0, sceneAt = 0, labels = 0, demo = 0, flash = null, tipUntil = 0;
    function dpr() { return Math.min(2, window.devicePixelRatio || 1); }
    function fit(cv, w, h) { var d = dpr(); cv.style.width = w + 'px'; cv.style.height = h + 'px'; cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
    function pen(cv) { var c = cv.getContext('2d'), d = dpr(); c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, cv.width / d, cv.height / d); return c; }
    var pics = {};
    function pic(id) { if (!pics[id]) { var cv = document.createElement('canvas'); cv.width = cv.height = 104; var c = cv.getContext('2d'); A.token(c, id, 52, 50, 46, { t: 0 }); pics[id] = cv.toDataURL(); } var i = el('img'); i.src = pics[id]; i.alt = L(X.NODES[id]); i.title = i.alt; return i; }
    function starBox() { $('starBox').innerHTML = star(true) + '<b>' + N.score(state) + '</b><small>/' + N.MAX_STARS + '</small>'; $('starBox').setAttribute('aria-label', N.score(state) + '/' + N.MAX_STARS + T(' sao', ' stars')); }

    function home() {
        view = 'home'; b = null; run = null; $('play').hidden = true; $('home').hidden = false; $('bHome').hidden = true; $('heading').textContent = L(X.TITLE); $('heading').className = ''; starBox();
        var days = $('days'); days.innerHTML = ''; days.setAttribute('aria-label', T('Chọn ngày', 'Choose a day'));
        N.DAYS.forEach(function (d, i) {
            var o = N.open(state, i), q = button('day', '', function () { if (i !== state.day) switchDay(i); }); q.setAttribute('role', 'radio'); q.setAttribute('aria-checked', String(i === state.day)); q.disabled = !o;
            q.appendChild(el('span', '', L(X.SHORT[d.id]))); var s = el('small'); var got = N.dayStars(state, i); s.innerHTML = o ? star(got > 0) + got + '/' + N.MAX_STARS : ''; if (o) q.setAttribute('aria-label', L(X.DAYS[d.id]) + ', ' + (i === state.day ? T('đang có ', 'now ') : T('nhiều nhất ', 'best ')) + got + '/' + N.MAX_STARS + T(' sao', ' stars')); if (!o) s.textContent = T('Mở sau', 'Later'); q.appendChild(s); days.appendChild(q);
        });
        var stops = $('stops'), n = N.next(state); stops.innerHTML = '';
        state.got.forEach(function (g, i) { var q = button('stop' + (i === n ? ' next' : ''), '', function () { play(i); }); q.disabled = n >= 0 && i > n; q.setAttribute('aria-label', (i + 1) + '. ' + title(i) + (g ? ', ' + g + T(' sao', ' stars') : '')); q.innerHTML = '<b>' + (i + 1) + '</b><span>' + star(g > 0) + star(g > 1) + star(g > 2) + '</span>'; stops.appendChild(q); });
        var done = n < 0, all = N.score(state) === N.MAX_STARS;
        $('homeSay').textContent = done ? (all ? T('Đủ 30 sao! Khép lại ngày để ghi điểm.', 'All 30 stars! Finish the day to record them.') : T('Khép lại ngày để ghi điểm, hoặc chọn lại một số để thêm sao.', 'Finish the day to record your stars, or pick a number to earn more.')) : title(n);
        $('bMain').textContent = done ? T('Khép lại ngày', 'Finish the day') : n === 0 && !N.known(state) ? T('Bắt đầu', 'Start') : T('Nối đường số ', 'Wire path ') + (n + 1);
        $('bBook').innerHTML = icon(I.book) + T('Sổ tay', 'Notebook'); $('bLab').innerHTML = icon(I.lab) + T('Phòng soi', 'Looking lab'); $('bLab').hidden = $('bBook').hidden = !N.known(state);
        layout();
    }
    function title(i) { return N.DAYS[state.day].list[i].map(function (id) { return L(X.CASES[id].title); }).join(' + '); }
    function switchDay(i) {
        if (!N.score(state)) { N.start(state, i); write(); home(); return; }
        var s = sheet(T('Đổi sang ngày khác?', 'Change to another day?'), home); s.appendChild(el('p', 'card', T('Ngày đang chơi sẽ bắt đầu lại và số sao của ngày này chưa được ghi. Sổ tay, phòng soi và kỷ lục vẫn còn.', 'The day you are playing starts over and its stars are not recorded yet. The notebook, the lab and your best stay.')));
        var a = el('div', 'acts'); a.appendChild(button('plain', T('Đổi ngày', 'Change'), function () { if (inRound) { inRound = false; G9K.roundEnd(); } N.start(state, i); write(); shut(); home(); })); a.appendChild(button('main', T('Chơi tiếp ngày này', 'Keep this day'), function () { shut(); home(); })); s.appendChild(a);
    }

    function play(i) {
        index = i; b = N.board(state.day, i, state.turn % 2 === 1); view = 'play'; run = null; past = []; tool = 'line'; sceneAt = clock; labels = 3.2; flash = null;
        demo = N.known(state) ? 0 : 1; $('home').hidden = true; $('play').hidden = false; $('result').hidden = true; $('tools').inert = false; $('bHome').hidden = false; $('heading').textContent = (i + 1) + '. ' + title(i); $('heading').className = b.cases.length > 1 ? 'two' : ''; starBox();
        ask(b.cases.map(function (id) { return L(X.CASES[id].ask); }).join(' ')); if (demo) tip(T('Kéo ngón tay từ võng mạc tới thân não.', 'Drag your finger from the retina to the brainstem.'), 60);
        $('scene').setAttribute('aria-label', title(i)); $('board').setAttribute('aria-label', T('Bàn nối dây', 'Wiring board')); refresh(); layout();
    }
    var asked = '';
    function ask(t) { asked = t; tipUntil = 0; $('ask').className = 'ask'; $('ask').textContent = t; }
    function tip(t, sec) { tipUntil = clock + (sec || 4); $('ask').className = 'ask tip'; $('ask').textContent = t; }

    function refresh() {
        var box = $('routes'), t = N.times(b); box.innerHTML = '';
        b.routes.forEach(function (r, i) {
            var row = el('div', 'route' + (r.via.length > 3 || b.routes.length > 1 ? ' long' : '') + (r.via.length > 3 ? ' far' : '')); r.via.forEach(function (id, k) { if (k) row.appendChild(el('i', b.lines[r.legs[k - 1]] ? 'on' : '')); row.appendChild(pic(id)); row.appendChild(el('em', '', L(X.NODES[id]))); });
            var q = el('span', 'beat' + (t[i] === null ? '' : t[i] <= b.limit[i] ? ' ok' : ' late'), (t[i] === null ? '–' : t[i]) + ' / ' + b.limit[i]); q.insertBefore(el('u', '', '⏱'), q.firstChild); q.title = T('Số nhịp để tín hiệu chạy hết đường', 'Beats the signal needs for this route'); row.appendChild(q); box.appendChild(row);
        });
        var bar = $('tools'); bar.innerHTML = ''; bar.className = 'tools' + (N.joined(b) ? ' ready' : ''); var u = N.used(b), all = N.joined(b);
        var line = toolButton(T('Nối dây', 'Wire'), u + ' / ' + b.par + T(' ô', ' cells'), 'line'); if (u > b.par) line.querySelector('small').className = 'over'; bar.appendChild(line);
        var w = toolButton(T('Bao myelin', 'Myelin'), T('còn ', 'left ') + N.wrapsLeft(b), 'wrap'); w.disabled = !b.sheaths; if (all && tool === 'line' && b.sheaths && N.wrapsLeft(b) && !N.inTime(b)) w.classList.add('hint'); bar.appendChild(w);
        [['undo', T('Hoàn tác', 'Undo'), undo, !past.length], ['clear', T('Xoá hết', 'Clear all'), function () { keep(); N.clear(b); tool = 'line'; refresh(); }, !u], ['hint', T('Gợi ý một đoạn', 'Show one part'), function () { begin(); keep(); demo = 0; if (N.hint(b) === '') tip(T('Đường này đã đủ ba sao rồi.', 'This path already earns three stars.')); refresh(); }, false]].forEach(function (d) { var q = button('tool' + (d[0] === 'undo' ? '' : ' extra'), '', d[2]); q.innerHTML = icon(I[d[0]]); q.setAttribute('aria-label', d[1]); q.title = d[1]; q.disabled = d[3]; bar.appendChild(q); });
        var go = button('main', T('Truyền tín hiệu', 'Send the signal'), send); go.id = 'bSend'; go.disabled = !all; if (all && (N.inTime(b) || !N.wrapsLeft(b))) go.classList.add('hint'); bar.appendChild(go);
    }
    function toolButton(name, small, id) { var q = button('tool', '', function () { tool = id; refresh(); }); q.appendChild(el('span', '', name)); q.appendChild(el('small', '', small)); q.setAttribute('aria-pressed', String(tool === id)); return q; }
    function keep() { past.push(N.snap(b)); if (past.length > 40) past.shift(); }
    function undo() { if (!past.length) return; N.restore(b, past.pop()); refresh(); }

    // ─── Touch on the board ──────────────────────────────────────────────────
    var size = 50, last = -1, active = null, mode = true, wrapped = 0, before = null;
    function cellAt(e) { var r = $('board').getBoundingClientRect(), x = Math.floor((e.clientX - r.left - 6) / size), y = Math.floor((e.clientY - r.top - 6) / size); return x < 0 || y < 0 || x >= N.W || y >= N.H ? -1 : y * N.W + x; }
    function centre(cell) { var p = N.xy(cell); return [6 + (p[0] + .5) * size, 6 + (p[1] + .5) * size]; }
    function onScreen(cell) { var r = $('board').getBoundingClientRect(), p = centre(cell); return [r.left + p[0], r.top + p[1]]; }
    function down(e) {
        if (!b || run || active !== null || e.button > 0) return; var c = cellAt(e); if (c < 0) return; active = e.pointerId; try { $('board').setPointerCapture(active); } catch (x) { /* synthetic */ } last = c; before = N.snap(b); wrapped = 0; begin();
        var id = b.nodeAt[c]; if (id) flash = { id: id, t: 1.6 };
        if (tool === 'wrap' && !id) { mode = !b.wrap[c]; paint(c); return; }
        if (id && tool === 'wrap') { tool = 'line'; }
        var w = N.begin(b, c); if (w === 'end' && !id) return; if (w === 'end') tip(T('Đây là điểm đến. Hãy bắt đầu từ điểm màu xanh.', 'This is where signals arrive. Start from a blue stop.')); else if (w === 'start') FX.sound('tap');
    }
    function paint(c) { var w = N.wrap(b, c, mode); if (w === 'on' || w === 'off') { FX.sound('tap'); wrapped++; refresh(); if (N.inTime(b)) ask(T('Đã kịp nhịp. Bấm Truyền tín hiệu!', 'In time. Press Send the signal!')); } else if (w === 'none' && !wrapped) { tip(T('Hết bao rồi. Chạm vào đoạn đã bọc để gỡ ra.', 'No sheaths left. Tap a wrapped piece to take one off.')); FX.sound('bad'); } else if (!wrapped && N.lineAt(b, c) < 0) tip(T('Bao chỉ bọc lên dây đã nối xong.', 'Sheaths go on finished lines only.')); }
    function drag(e) {
        if (e.pointerId !== active || !b) return; var goal = cellAt(e); if (goal < 0 || goal === last) return;
        for (var guard = 0; last !== goal && guard < 16; guard++) { // a quick finger skips cells: walk there one by one
            var p = N.xy(last), q = N.xy(goal), dx = q[0] - p[0], dy = q[1] - p[1], side = Math.abs(dx) >= Math.abs(dy), n = last + (side ? Math.sign(dx) : Math.sign(dy) * N.W);
            if (tool === 'wrap') { last = n; if (!b.nodeAt[n]) paint(n); continue; }
            if (b.loose && N.tip(b) !== last && !b.pick) { if (goal !== N.tip(b) && !N.near(N.tip(b), goal)) return; last = N.tip(b); if (last === goal) return; n = goal; }
            var w = N.move(b, n), xyz = onScreen(n);
            if (w === 'joined') { FX.sound('good'); FX.burst(xyz[0], xyz[1], C.spark, 12); flash = { id: b.nodeAt[n], t: 1.2 }; if (demo) { demo = 0; tip(T('Tốt lắm! Giờ kéo tiếp tới cơ mống mắt.', 'Great! Now drag on to the iris muscle.'), 30); } last = n; if (N.joined(b)) { linked(); return; } refresh(); if (!b.loose) return; continue; }
            if (w === 'step' || w === 'back' || w === 'cut') { if (w === 'cut') FX.sound('drop'); last = n; refresh(); continue; }
            if (w === 'oneway') tip(T('Qua synapse, tin chính đi một chiều. Hãy kéo theo chiều đường ở trên.', 'The main message crosses a synapse one way. Follow the route above.')); else if (w === 'wrong') tip(T('Hai chỗ này không nối thẳng với nhau. Xem đường ở trên.', 'These two do not join directly. Look at the route above.'));
            return;
        }
    }
    function linked() {
        N.lift(b); active = null; commit(); refresh();
        if (N.inTime(b)) ask(T('Đã nối xong. Bấm Truyền tín hiệu!', 'All joined. Press Send the signal!')); else if (b.sheaths) { tool = 'wrap'; refresh(); tip(T('Bao myelin giúp tín hiệu nhanh hơn. Vuốt lên dây để bọc.', 'Myelin makes the signal faster. Swipe along a line to wrap it.'), 9); }
        else tip(T('Đường hơi dài. Vẫn truyền được, hoặc kéo lại cho ngắn hơn.', 'A little long. You can send it, or redraw it shorter.'), 9);
    }
    function commit() { if (before && before !== N.snap(b)) { past.push(before); if (past.length > 40) past.shift(); } before = null; }
    function up(e) { if (e.pointerId !== active) return; active = null; if (!b) return; N.lift(b); commit(); refresh(); }
    var cv = $('board'); cv.addEventListener('pointerdown', down); cv.addEventListener('pointermove', drag); cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);

    // ─── The signal travels ──────────────────────────────────────────────────
    function send() {
        if (!N.joined(b) || run) return; tool = 'line'; var t = N.times(b), longest = Math.max.apply(null, t), rate = Math.max(8, longest / 3.4);
        run = { at: -.7, rate: rate, ends: t, came: t.map(function () { return 0; }), done: 0, plans: b.routes.map(plan) }; $('tools').inert = true; ask(asked); FX.sound('drop');
    }
    /** Where the spark is at each beat: [beat, x, y, hop] steps; synapses hold it for a moment. */
    function plan(r) {
        var out = [[0, b.at[r.via[0]], 0]], t = 0, wait = r.syn / Math.max(1, r.via.length - 2);
        r.legs.forEach(function (i, k) { b.lines[i].forEach(function (c) { t += b.wrap[c] ? N.WRAPPED : N.BARE; out.push([t, c, b.wrap[c] ? 1 : 0]); }); out.push([t, b.at[r.via[k + 1]], 0]); if (k < r.legs.length - 1) { t += wait; out.push([t, b.at[r.via[k + 1]], 0]); } }); return out;
    }
    function where(p, t) { for (var i = 1; i < p.length; i++) if (t < p[i][0]) { var a = centre(p[i - 1][1]), z = centre(p[i][1]), k = (t - p[i - 1][0]) / (p[i][0] - p[i - 1][0]); return [A.mix(a[0], z[0], k), A.mix(a[1], z[1], k) - (p[i][2] ? Math.sin(k * Math.PI) * size * .28 : 0), a[0] === z[0] && a[1] === z[1] ? k : -1]; } return null; }
    function runStep(dt) {
        run.at += dt; var beat = run.at * run.rate, all = true;
        run.ends.forEach(function (end, i) { if (beat >= end) { if (!run.came[i]) { run.came[i] = 1e-6; var p = onScreen(b.at[b.routes[i].via[b.routes[i].via.length - 1]]); FX.burst(p[0], p[1], C.spark, 16); FX.sound('good'); } run.came[i] = Math.min(1, run.came[i] + dt / .7); if (run.came[i] < 1) all = false; } else all = false; });
        if (all) { run.done += dt; if (run.done > .55 && !run.shown) { run.shown = true; won(); } }
    }
    function won() {
        var n = N.stars(b), u = N.used(b), quick = N.inTime(b), r = N.finish(state, index, n, b.cases, today()), box = $('result'); write(); starBox(); FX.sound(n === 3 ? 'win' : 'good'); if (n === 3) FX.confetti();
        box.innerHTML = ''; box.appendChild(el('h2', '', n === 3 ? T('Tín hiệu tới nơi thật đẹp!', 'A beautiful signal!') : T('Tín hiệu tới nơi rồi!', 'The signal arrived!')));
        var m = el('div', 'marks'); [[true, T('Nối đúng đường', 'Right route')], [u <= b.par, T('Gọn: ', 'Short: ') + u + ' / ' + b.par + T(' ô', ' cells')], [quick, quick ? T('Kịp nhịp', 'In time') : T('Hơi chậm', 'A bit slow')]].forEach(function (k) { var d = el('div', 'mark' + (k[0] ? ' on' : '')); d.innerHTML = star(k[0]); d.appendChild(el('span', '', k[1])); m.appendChild(d); }); box.appendChild(m);
        var id = r.first[0] || b.cases[index % b.cases.length], f = el('p', 'fact'); f.appendChild(el('b', '', kind(id))); f.appendChild(document.createTextNode(L(X.CASES[id].fact))); box.appendChild(f);
        var opened = r.first.length ? N.LAB.filter(function (l) { return l[1] <= N.known(state) && l[1] > N.known(state) - r.first.length; }) : []; if (opened.length) box.appendChild(el('p', 'say', T('Phòng soi có thêm: ', 'New in the looking lab: ') + opened.map(function (l) { return L(X.LAB[l[0]].title); }).join(', ')));
        var a = el('div', 'acts'), more = N.next(state); if (n < 3) a.appendChild(button('plain', T('Sửa đường này', 'Improve it'), function () { run = null; $('tools').inert = false; box.hidden = true; sceneAt = clock; ask(u > b.par ? T('Có đường ngắn hơn: ', 'There is a shorter way: ') + b.par + T(' ô.', ' cells.') : T('Dời bao myelin sang đường đang chậm.', 'Move the sheaths to the slow route.')); refresh(); }));
        a.appendChild(button('main', more < 0 ? T('Xem cả ngày', 'See the whole day') : T('Tiếp', 'Next'), function () { more < 0 ? home() : play(more); })); box.appendChild(a); box.hidden = false; $('tools').inert = true;
    }
    function kind(id) { var c = N.CASES[id]; return L(c.learned ? X.LEARNED : N.NODES[c.routes[0].via[c.routes[0].via.length - 1]] === 'act' ? X.INBORN : X.SENSE); }

    // ─── Drawing ─────────────────────────────────────────────────────────────
    function layout() {
        var app = $('app');
        if (view === 'home') { var f = $('figure').parentNode.getBoundingClientRect(); fit($('figure'), Math.max(40, f.width), Math.max(40, f.height)); return; }
        var pl = $('play').getBoundingClientRect(), side = getComputedStyle($('play')).flexDirection === 'row', bench = getComputedStyle($('bench')).flexDirection === 'row', tools = $('tools').getBoundingClientRect().height, w, h;
        if (side) { h = pl.height - (bench ? 0 : tools + 10); w = pl.width * .52 - (bench ? 126 : 0); } else { var text = $('ask').offsetHeight + $('routes').offsetHeight + ($('bench').offsetTop - $('routes').offsetTop - $('routes').offsetHeight) * 4; w = pl.width; h = pl.height - tools - text - Math.max(64, pl.height < 640 ? 0 : pl.height * .16); }
        size = Math.max(30, Math.floor(Math.min((w - 12) / N.W, (h - 12) / N.H, 92))); fit($('board'), size * N.W + 12, size * N.H + 12);
        fitScene();
    }
    function fitScene() { var s = $('scene').parentNode.getBoundingClientRect(); if (s.width) fit($('scene'), s.width, Math.max(40, s.height)); }
    function lineColour(l) { return N.NODES[l.from] === 'sense' ? C.sky : N.NODES[l.to] === 'act' ? C.coral : C.violet; }
    function pathOf(cells, from, to) { var p = [centre(b.at[from])].concat(cells.map(centre)); if (to) p.push(centre(b.at[to])); return p; }
    function drawBoard(dt) {
        var c = pen(cv), w = size * N.W + 12, h = size * N.H + 12, t = still ? 0 : clock; A.rr(c, 0, 0, w, h, 26, '#f5f1ff');
        c.save(); c.beginPath(); c.roundRect(0, 0, w, h, 26); c.clip(); c.fillStyle = '#e7dffb'; A.oval(c, w / 2, size * 1.75, size * 2.95, size * 2.15, '#e7dffb'); A.rr(c, w / 2 - size * .8, size * 3, size * 1.6, size * 2, 20, '#e7dffb'); A.rr(c, w / 2 - size * 2.7, size * 4.1, size * 5.4, size * 6, size * 1.5, '#e7dffb'); c.restore();
        for (var i = 0; i < N.W * N.H; i++) { var p = centre(i); if (b.block[i]) bone(c, p[0], p[1], i); else if (!b.nodeAt[i]) A.dot(c, p[0], p[1], 2.6, '#c5b9ea'); }
        b.legs.forEach(function (l, k) {
            if (!b.lines[k]) return; var col = lineColour(l), pts = pathOf(b.lines[k], l.from, l.to); A.line(c, pts, size * .34, '#fff'); A.line(c, pts, size * .2, col);
            b.lines[k].forEach(function (q, j) { if (b.wrap[q]) sheath(c, pts[j], pts[j + 1], pts[j + 2]); });
            if (!run) { var u = (t * 2.2 + k * .7) % (pts.length - 1), a = Math.floor(u), g = u - a; if (!still) A.dot(c, A.mix(pts[a][0], pts[a + 1][0], g), A.mix(pts[a][1], pts[a + 1][1], g), size * .08, 'rgba(255,255,255,.95)'); }
        });
        if (b.loose && b.loose.cells.length) { var q = pathOf(b.loose.cells, b.loose.from), col = N.NODES[b.loose.from] === 'sense' ? C.sky : C.violet; A.line(c, q, size * .34, '#fff'); A.line(c, q, size * .2, col); var e = q[q.length - 1]; A.dot(c, e[0], e[1], size * .22, C.spark); }
        var goals = {}; if (b.loose) b.legs.forEach(function (l, k) { if (l.from === b.loose.from && !b.lines[k]) goals[l.to] = 1; }); else if (!run) b.legs.forEach(function (l, k) { if (!b.lines[k] && N.NODES[l.from] === 'sense') goals[l.from] = 1; });
        if (!b.loose && !run && !Object.keys(goals).length) b.legs.forEach(function (l, k) { if (!b.lines[k]) goals[l.from] = 1; });
        Object.keys(b.at).forEach(function (id) {
            var p = centre(b.at[id]), act = 0, pop = 0; if (run) b.routes.forEach(function (r, i) { if (r.via[r.via.length - 1] === id) { act = Math.max(act, run.came[i]); pop = Math.max(pop, Math.sin(run.came[i] * Math.PI)); } });
            A.token(c, id, p[0], p[1], size * .47, { t: t, act: act, pop: pop, glow: goals[id] ? .75 + Math.sin(t * 4) * .25 : act ? .8 : 0 });
        });
        labels = Math.max(0, labels - dt); if (labels > 0) Object.keys(b.at).forEach(function (id) { label(c, id, Math.min(1, labels * 1.6), w); }); if (flash) { flash.t -= dt; if (flash.t > 0 && labels <= 0) label(c, flash.id, Math.min(1, flash.t * 3), w); }
        if (demo && active === null && labels < 2.6) { var d = pathOf(b.answer[0], b.legs[0].from, b.legs[0].to), v = still ? d.length - 1.01 : Math.min(d.length - 1.01, (clock * 2.4) % (d.length + 1.5)), m = Math.floor(v), f = v - m; finger(c, A.mix(d[m][0], d[m + 1][0], f), A.mix(d[m][1], d[m + 1][1], f)); }
        if (run) b.routes.forEach(function (r, i) { var beat = run.at * run.rate; if (beat < 0) { var o = centre(b.at[r.via[0]]); A.spark(c, o[0], o[1] - size * .1, size * .2 * Math.max(0, 1 + run.at / .7), t); return; } var z = where(run.plans[i], beat); if (!z) return; if (z[2] >= 0) { for (var k = 0; k < 6; k++) A.dot(c, z[0] + Math.cos(k * 1.05 + z[2] * 2) * size * .5 * (.4 + z[2] * .6), z[1] + Math.sin(k * 1.05 + z[2] * 2) * size * .5 * (.4 + z[2] * .6), size * .07, C.spark); } else A.spark(c, z[0], z[1], size * .23, t); });
    }
    function bone(c, x, y, i) { c.save(); c.translate(x, y); c.rotate((i * 1.7) % 3 - 1.2); var r = size * .13, l = size * .2; [['#d9cfe9', 2], ['#fffdf7', 0]].forEach(function (k) { [-1, 1].forEach(function (d) { A.dot(c, d * l, -r * .7 + k[1], r, k[0]); A.dot(c, d * l, r * .7 + k[1], r, k[0]); }); A.rr(c, -l, -r * .75 + k[1], l * 2, r * 1.5, 3, k[0]); }); c.restore(); }
    function sheath(c, a, m, z) { var k = .4, p = [m[0] + (a[0] - m[0]) * k, m[1] + (a[1] - m[1]) * k], q = [m[0] + (z[0] - m[0]) * k, m[1] + (z[1] - m[1]) * k]; c.lineCap = 'round'; [[size * .47, '#cbb98c'], [size * .41, '#fff1cf'], [size * .12, '#fff']].forEach(function (s) { c.beginPath(); c.moveTo(p[0], p[1]); c.quadraticCurveTo(m[0], m[1], q[0], q[1]); c.lineWidth = s[0]; c.strokeStyle = s[1]; c.lineCap = 'butt'; c.stroke(); }); }
    function label(c, id, k, w) { var s = L(X.NODES[id]), p = centre(b.at[id]); c.save(); c.globalAlpha = k; c.font = '800 14px Jakarta, system-ui, sans-serif'; var m = c.measureText(s).width + 14, x = Math.max(m / 2 + 4, Math.min(w - m / 2 - 4, p[0])), y = p[1] + (N.xy(b.at[id])[1] === N.H - 1 ? -size * .62 : size * .6); A.rr(c, x - m / 2, y - 11, m, 22, 11, C.ink); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y + 1); c.restore(); }
    function finger(c, x, y) { A.dot(c, x, y, size * .34, 'rgba(255,197,49,.4)'); c.save(); c.translate(x + 2, y + 2); c.rotate(-.35); A.rr(c, -7, -2, 14, 34, 7, C.ink); A.rr(c, -5, 0, 10, 32, 5, C.skin); A.rr(c, -14, 22, 30, 24, 11, C.ink); A.rr(c, -12, 23, 26, 21, 9, C.skin); c.restore(); }

    function drawScene() {
        var s = $('scene'), c = pen(s), w = s.width / dpr(), h = s.height / dpr(), n = b.cases.length, gap = n > 1 ? 5 : 0, tall = n > 1 && h > w * .8, pw = tall ? w : (w - gap * (n - 1)) / n, ph = tall ? (h - gap * (n - 1)) / n : h;
        b.cases.forEach(function (id, i) {
            var on = run ? Math.max(0, Math.min(1, (run.at + .7) / .7)) : Math.min(1, (clock - sceneAt) / .9), act = 0, felt = 0;
            if (run) b.routes.forEach(function (r, k) { if (r.of !== id) return; if (N.NODES[r.via[r.via.length - 1]] === 'act') act = Math.max(act, run.came[k]); else felt = run.came[k]; });
            A.scene(c, id, tall ? 0 : i * (pw + gap), tall ? i * (ph + gap) : 0, pw, ph, { t: still ? .6 : clock, on: on, act: act, felt: felt });
        });
    }
    function drawHome() { var f = $('figure'), c = pen(f), w = f.width / dpr(), h = f.height / dpr(), s = Math.min(h / 322, w / 210); A.body(c, w / 2, h / 2 + 24 * s, s, still ? .4 : clock, N.CASE_IDS.filter(function (id) { return id in state.learned; })); }

    var prev = 0, room = null;
    function frame(now) {
        requestAnimationFrame(frame); if (document.hidden) { prev = now; return; } var dt = Math.min(.05, (now - prev) / 1000 || 0); prev = now; clock += dt;
        if (room) { drawRoom(room, dt); return; } if (!$('veil').hidden) return;
        if (view === 'home') { drawHome(); return; } if (tipUntil && clock > tipUntil && !run) ask(asked); if (run) runStep(dt); if (b) { drawScene(); drawBoard(dt); }
    }

    // ─── Notebook, lab, end of the day ───────────────────────────────────────
    var onShut = null;
    function sheet(name, back) { var v = $('veil'), s = el('div', 'sheet'), h = el('header'); v.innerHTML = ''; room = null; h.appendChild(el('h2', '', name)); var x = button('round', '', function () { shut(); }); x.innerHTML = icon(I.close); x.setAttribute('aria-label', T('Đóng', 'Close')); h.appendChild(x); s.appendChild(h); v.appendChild(s); v.hidden = false; onShut = back || null; x.focus({ preventScroll: true }); return s; }
    function shut() { $('veil').hidden = true; $('veil').innerHTML = ''; room = null; var f = onShut; onShut = null; if (f) f(); layout(); }
    $('veil').addEventListener('click', function (e) { if (e.target === $('veil')) shut(); }); addEventListener('keydown', function (e) { if (e.key === 'Escape' && !$('veil').hidden) shut(); });

    function book() {
        var s = sheet(T('Sổ tay', 'Notebook')); s.appendChild(el('p', 'card', T('Đã nối ', 'Wired ') + N.known(state) + ' / ' + N.CASE_IDS.length + T(' đường tín hiệu có thật.', ' real signal routes.')));
        N.CASE_IDS.forEach(function (id) {
            var t = X.CASES[id]; if (!(id in state.learned)) return; var d = el('div', 'card'); d.appendChild(el('b', '', L(t.title))); d.appendChild(el('small', '', kind(id)));
            N.CASES[id].routes.forEach(function (r) { var v = el('div', 'via'); r.via.forEach(function (k) { v.appendChild(pic(k)); v.appendChild(el('span', '', L(X.NODES[k]))); }); d.appendChild(v); }); d.appendChild(el('p', '', L(t.fact))); s.appendChild(d);
        });
        if (N.known(state) < N.CASE_IDS.length) s.appendChild(el('p', 'card unseen', T('Các đường khác hiện ra khi bạn nối chúng.', 'Other routes appear here once you wire them.')));
        s.appendChild(el('h3', '', T('Giữ mắt và tai', 'Caring for eyes and ears'))); X.CARE.forEach(function (c) { var d = el('div', 'card'); d.appendChild(el('p', '', L(c[0]))); d.appendChild(el('small', '', T('Nguồn: ', 'Source: ') + c[1])); s.appendChild(d); }); s.appendChild(el('p', 'say', L(X.CARE_NOTE)));
        s.appendChild(el('h3', '', T('Game đã đơn giản hoá điều gì', 'What the game simplifies'))); var m = el('div', 'card'); X.MODEL.forEach(function (c) { m.appendChild(el('p', '', '• ' + L(c))); }); m.appendChild(el('small', '', L(X.SIMPLE) + '.')); s.appendChild(m);
    }
    function lab() {
        var s = sheet(T('Phòng soi', 'Looking lab')), g = el('div', 'rooms'), have = N.labOpen(state);
        N.LAB.forEach(function (l) {
            var ok = have.indexOf(l[0]) >= 0, q = button('room', '', function () { look(l[0]); }); q.disabled = !ok;
            if (ok) { var c = el('canvas'); c.width = 360; c.height = 230; LAB[l[0]].draw(c.getContext('2d'), { at: LAB[l[0]].at }, 0, 0); q.appendChild(c); } q.appendChild(el('span', '', L(X.LAB[l[0]].title))); if (!ok) q.appendChild(el('small', '', T('Nối ' + l[1] + ' đường khác nhau', 'Wire ' + l[1] + ' different routes'))); g.appendChild(q);
        }); s.appendChild(g);
    }
    function look(id) {
        var d = LAB[id], t = X.LAB[id], s = sheet(L(t.title), lab), c = el('canvas', 'look'); state.lab[id] = true; write(); c.setAttribute('role', 'img'); c.setAttribute('aria-label', L(t.title)); s.appendChild(c); room = { d: d, c: c, s: { at: d.at } };
        if (d.slider) { var w = el('label', 'slide'), r = el('input'); r.type = 'range'; r.min = 0; r.max = 100; r.value = d.at * 100; r.setAttribute('aria-label', L(t.title)); r.oninput = function () { room.s.at = r.value / 100; room.s.quiet = ''; }; w.appendChild(el('span', '', L(d.slider[0]))); w.appendChild(r); w.appendChild(el('span', '', L(d.slider[1]))); s.appendChild(w); }
        if (d.button) { var q = el('button', 'main', L(d.button)); q.type = 'button'; q.onclick = function () { d.press(room.s); }; s.appendChild(q); }
        var say = el('p', 'card'); say.appendChild(el('b', '', L(t.say))); if (d.tap) { c.style.cursor = 'pointer'; say.firstChild.textContent = L(X.AREAS.move); say.setAttribute('aria-live', 'polite'); c.onclick = function (e) { var b2 = c.getBoundingClientRect(), a = d.hit((e.clientX - b2.left) / b2.width * 360, (e.clientY - b2.top) / b2.height * 230); if (a) { room.s.area = a; FX.sound('tap'); say.firstChild.textContent = L(X.AREAS[a]); } }; var hint = el('p', 'say', L(t.say)); s.appendChild(hint); }
        s.appendChild(say); var f = el('div', 'card'); f.appendChild(el('p', '', L(t.fact))); f.appendChild(el('small', '', L(t.scale) + ' ' + L(X.SIMPLE) + '.')); s.appendChild(f); s.appendChild(button('plain', T('Về phòng soi', 'Back to the lab'), lab));
    }
    function drawRoom(r, dt) { var box = r.c.getBoundingClientRect(), w = Math.round(box.width * dpr()); if (w && r.c.width !== w) { r.c.width = w; r.c.height = Math.round(w * 230 / 360); } var c = r.c.getContext('2d'), k = r.c.width / 360; c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, 360, 230); r.d.draw(c, r.s, dt, still ? 0 : clock); }
    function dayCard(r) {
        var s = sheet(T('Hết một ngày!', 'The day is done!'), home), n = el('div', 'bigStars'); n.innerHTML = star(true) + '<span>' + r.score + '</span><small>/ ' + N.MAX_STARS + '</small>'; s.appendChild(n); s.appendChild(el('p', 'big', r.record ? T('Kỷ lục mới của bạn', 'Your new best') : L(X.DAYS[N.DAYS[r.day].id])));
        if (r.opens >= 0) s.appendChild(el('p', 'card', T('Mở thêm: ', 'Now open: ') + L(X.DAYS[N.DAYS[r.opens].id])));
        s.appendChild(el('p', 'card', T('Ngày mới bắt đầu với 0 sao. Sổ tay, phòng soi và kỷ lục từng ngày vẫn giữ nguyên.', 'A new day starts with 0 stars. The notebook, the lab and your best for each day stay.'))); s.appendChild(button('main', T('Sang ngày mới', 'Start the new day'), shut));
    }

    // ─── Start ───────────────────────────────────────────────────────────────
    $('bHome').innerHTML = icon(I.home); $('bHome').setAttribute('aria-label', T('Về trang chính', 'Home')); $('bHome').onclick = function () { FX.sound('tap'); home(); };
    $('bMain').onclick = function () { FX.sound('tap'); var n = N.next(state); n < 0 ? closeDay() : play(n); }; $('bBook').onclick = function () { FX.sound('tap'); book(); }; $('bLab').onclick = function () { FX.sound('tap'); lab(); };
    FX.soundButton($('soundSlot')); document.title = L(X.TITLE); $('figure').setAttribute('aria-label', T('Các đường thần kinh đã nối', 'The nerve routes wired so far'));
    addEventListener('resize', layout); if (window.ResizeObserver) new ResizeObserver(fitScene).observe($('scene').parentNode); // the text below it changes height
    document.addEventListener('visibilitychange', function () { if (document.hidden) write(); });
    N.known(state) ? home() : play(0); // a newcomer starts straight on the first board
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout); requestAnimationFrame(frame); G9K.ready();
})();
