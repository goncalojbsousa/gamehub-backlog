/** Chip Thả Ghim Trái Đất · screens, pins, rounds and saving (docs/nghiep-vu/106-chip-tha-ghim-trai-dat.md). Game9K's own code. */
// The player's save comes first (docs/nghiep-vu/100-ban-luu-toan-cuc.md): opened again, the game is at the very place it was.
G9K.load({ old: 'g9k_earth_pin_v1', progress: EarthCore.reached, round: ['now'], show: EarthCore.label }).then(function (saved) {
    'use strict';
    var C = EarthCore, D = EarthPlaces, A = EarthArt, N = GameNotes, still = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    var TITLE = ['Chip Thả Ghim Trái Đất', 'Chip Pins the Planet'];
    function $(id) { return document.getElementById(id); }
    function tx(p) { return T(p[0], p[1]); }
    function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
    function put(box) { for (var i = 1; i < arguments.length; i++) if (arguments[i]) box.appendChild(arguments[i]); return box; }
    function button(cls, text, fn) { var b = el('button', cls, text); b.type = 'button'; b.onclick = function () { FX.sound('tap'); fn(b); }; return b; }
    function pic(id, full) { var d = el('div', 'pic'); d.innerHTML = A.card(id, full); return d; }
    function ico(d) { return '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg>'; }
    var HOME = ico('M4 11L12 4L20 11V20H14V14H10V20H4Z'), CLOSE = ico('M6 6L18 18M18 6L6 18');
    function star(on) { return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6l2.9 5.9 6.5.9-4.7 4.6 1.1 6.500L12 17.4 6.2 20.500l1.1-6.500L2.6 9.400l6.5-.9Z" fill="' + (on ? '#ffc52e' : '#e6e0d0') + '" stroke="' + (on ? '#b97e00' : '#cfc8b4') + '" stroke-width="1.3" stroke-linejoin="round"/></svg>'; }
    function far(n) { return num(n < 100 ? Math.round(n) : Math.round(n / 10) * 10) + ' km'; }
    var FOX = [T('Cáo Cam', 'Orange Fox'), T('Cáo Xanh', 'Blue Fox')], WORDS = [['Trúng luôn!', 'Spot on!'], ['Gần lắm rồi!', 'So close!'], ['Đúng vùng rồi!', 'Right part of the world!'], ['Giờ thì biết rồi nhé!', 'Now you know!']];

    // ─── Saving: everything is in this one object, read and written here only ───
    var kept = C.clean(saved);
    /** Two players on one device are not kept half way: the round belongs to nobody's account. */
    function save(restart) { if (s && s.kind !== 'two' && (s.phase === 'look' || s.phase === 'seen')) kept.now = C.pack(s); kept.at = Date.now(); G9K.save(kept, { restart: restart === true }); }
    function half() { return C.resume(kept.now, C.dayOf(Date.now())); }

    // ─── Pins ───
    var pins = [], veil = $('veil');
    function pinArt(kind) { var c = kind === 'true' ? ['#ffc52e', '#a86f00'] : kind === 1 ? ['#2f8fd0', '#174f7c'] : ['#e8553a', '#8c2a16']; return '<svg viewBox="0 0 52 68" aria-hidden="true"><path d="M26 66Q4 40 4 25A22 22 0 0 1 48 25Q48 40 26 66Z" fill="' + c[0] + '" stroke="' + c[1] + '" stroke-width="2.5"/><circle cx="26" cy="24" r="' + (kind === 'true' ? 15 : 19) + '" fill="#fffaf0"/>' + (kind === 'true' ? '<path d="M26 12l3.6 7.4 8.1 1.1-5.9 5.7 1.4 8.100L26 30.500l-7.2 3.8 1.4-8.1-5.9-5.7 8.1-1.100Z" fill="#ffc52e" stroke="#a86f00" stroke-width="1.5"/>' : '') + '</svg>' + (kind === 'true' ? '' : '<img src="' + (kind === 1 ? 'friend' : 'chip') + '.svg" alt="">'); }
    function setPin(kind, at) { var p = pins.filter(function (q) { return q.kind === kind; })[0]; if (!p) { p = { kind: kind, node: el('div', 'pin' + (kind === 'true' ? ' true' : '')) }; p.node.innerHTML = '<div>' + pinArt(kind) + '</div>'; $('pins').appendChild(p.node); pins.push(p); } p.at = at; p.node.classList.remove('drop'); void p.node.offsetWidth; p.node.classList.add('drop'); follow(); map.draw(); return p; }
    function clearPins() { pins.forEach(function (p) { p.node.remove(); }); pins = []; }
    function follow() { pins.forEach(function (p) { var q = map.place(p.at); p.node.style.transform = 'translate(' + q.x.toFixed(1) + 'px,' + q.y.toFixed(1) + 'px)'; }); if (!$('aim').hidden) aim(); }
    var map = EarthMap2({ canvas: $('map'), over: $('over'), still: still, onTap: function (at) { drop(at); }, onTouch: function () { $('aim').hidden = true; }, onFrame: function () { if (map) follow(); }, drift: function () { return !s && !still && !veil.hidden && veil.classList.contains('home'); } });
    function room() { // which part of the map the panel leaves free
        var b = $('panel').getBoundingClientRect(), w = innerWidth, h = innerHeight; if (!s) return map.pad({ l: 0, t: 0, r: 0, b: 0 });
        map.pad(b.width < w * 0.6 && (w >= 860 || h < 480) ? { l: b.right, t: 0, r: 0, b: 0 } : { l: 0, t: 58, r: 0, b: h - b.top });
    }

    // ─── A round: five places ───
    var s = null, inRound = false, waiting = false, misses = 0, coach = null;
    /** A round opened again counts from the first thing the player does, not from the page. */
    function begin() { if (waiting) { waiting = false; inRound = true; G9K.together(s.kind === 'two'); G9K.roundStart(); } }
    function leave() { waiting = false; if (inRound) { inRound = false; G9K.roundEnd(); } if (coach) { coach.still(); coach.hide(); } if (window.G9KChip) G9KChip.hide(); }
    function play(kind, id, from) {
        leave(); shut(); var seed = Math.floor(Math.random() * 4294967296); if (from) return back(from); var j = kind === 'journey' ? C.journey(id) : null, day = C.dayOf(Date.now());
        s = { kind: kind, id: id, j: j, day: day, deck: j ? j.list.slice() : kind === 'day' ? C.daily(day) : C.free(seed), seed: seed, far: (j && j.far) || C.FAR, i: 0, total: 0, totals: [0, 0], marks: [], log: [] };
        misses = 0; $('play').hidden = false; waiting = true; begin(); if (s.kind === 'journey' && s.j.far) map.fine(); ask();
    }
    function back(r) {
        s = r; s.j = r.kind === 'journey' ? C.journey(r.id) : null; s.totals = [r.total, 0]; misses = 0; waiting = true; $('play').hidden = false; if (s.far < C.FAR) map.fine();
        if (r.seen) { s.turn = 0; show(id(), D.PLACES[id()], s.log[s.i].res, true); } else ask(r.clues);
    }
    function bank() {
        var b = $('score'); b.textContent = ''; if (s.kind === 'two') put(b, el('span', 'p1', num(s.totals[0])), document.createTextNode(' : '), el('span', 'p2', num(s.totals[1]))); else b.textContent = num(s.total);
        var t = $('trail'); t.textContent = ''; for (var i = 0; i < C.ROUND; i++) t.appendChild(el('i', s.marks[i] !== undefined ? 'm' + s.marks[i] : i === s.i ? 'now' : '')); t.setAttribute('role', 'img'); t.setAttribute('aria-label', T('Nơi thứ ' + (s.i + 1) + ' trong ' + C.ROUND, 'Place ' + (s.i + 1) + ' of ' + C.ROUND));
    }
    function ask(clues) {
        s.clues = clues || 1; s.show = s.clues; s.phase = 'look'; s.pin = null; s.got = []; s.turn = s.kind === 'two' ? s.i % 2 : 0; clearPins(); map.wipe(); bank(); panel(); room();
        var w = s.j && s.j.view; if (w) map.go(w[0], w[1], Math.min(innerWidth, innerHeight * 0.8) / 30, s.i ? 700 : 0); else map.go(s.i ? map.view().x : 95, 12, 0.1, s.i ? 700 : 0);
        if (s.kind === 'two') toast(T('Lượt của ', 'Your turn, ') + FOX[s.turn], 2.6, s.turn); else if (!s.i && kept.plays < 2) toast(T('Đọc manh mối rồi chạm vào bản đồ để thả ghim', 'Read the clue, then tap the map to drop the pin'), 6);
        stuck(); save();
    }
    function id() { return s.deck[s.i]; }
    function stuck() { if (!coach || !s || s.phase !== 'look') return; var tip = N.tipFor(id()); coach.wait(tip, misses >= 2 ? 7 : 30, { note: tip, say: function (n) { return n < 2 ? tx(N.SAY[tip]) : ''; } }); }
    function panel() {
        var p = $('panel'), d = D.PLACES[id()], a = el('div', 'ask'), t = el('div'), all = [tx(d.land), tx(d.life), tx(d.name)]; p.textContent = '';
        a.appendChild(pic(id(), s.clues > 1));
        if (s.clues > 1) { var tabs = el('div', 'tabs'); all.slice(0, s.clues).forEach(function (_, i) { var b = button('', '', function () { s.show = i + 1; panel(); }); b.appendChild(el('i', '', String(i + 1))); b.setAttribute('aria-pressed', String(s.show === i + 1)); b.setAttribute('aria-label', T('Manh mối ', 'Clue ') + (i + 1)); tabs.appendChild(b); }); t.appendChild(tabs); }
        all.slice(0, s.clues).forEach(function (c, i) { var q = el('p', 'clue' + (s.show === i + 1 ? '' : ' old')); if (i === 2) put(q, el('b', '', c), document.createTextNode(tx(d.where))); else q.textContent = c; t.appendChild(q); });
        var slot = el('div'); slot.id = 'coach'; put(p, put(a, t), slot);
        var more = button('plain', s.clues === 1 ? T('Thêm manh mối', 'Another clue') : s.clues === 2 ? T('Cho biết tên', 'Tell me the name') : T('Đã đủ manh mối', 'All clues shown'), clue), go = button('cta', s.pin ? T('Chốt ghim', 'Pin it here') : T('Chạm bản đồ', 'Tap the map'), settle); go.id = 'bGo'; more.id = 'bClue';
        if (s.clues < 3) more.appendChild(el('small', '', T('tối đa ', 'up to ') + num(C.FULL * C.CLUES[s.clues]) + T(' điểm', ' points'))); more.disabled = s.clues > 2; go.disabled = !s.pin; p.appendChild(put(el('div', 'acts'), more, go));
    }
    function clue() { if (!s || s.phase !== 'look' || s.clues > 2) return; begin(); s.clues++; s.show = s.clues; panel(); room(); stuck(); save(); }
    function drop(at) {
        if (!s || s.phase !== 'look' || !veil.hidden) return; begin(); s.pin = at; setPin(s.turn, at); FX.sound('drop'); $('toast').hidden = true; if (coach) coach.still();
        var g = $('bGo'); g.disabled = false; g.textContent = T('Chốt ghim', 'Pin it here');
    }
    function settle() {
        if (!s || !s.pin || s.phase !== 'look') return; s.got[s.turn] = s.pin;
        if (s.kind === 'two' && s.got.filter(Boolean).length < 2) { s.turn = 1 - s.turn; s.pin = null; clearPins(); panel(); room(); return toast(T('Đưa máy cho ', 'Hand it to ') + FOX[s.turn], 3.2, s.turn); }
        reveal();
    }
    function reveal() {
        var me = id(), d = D.PLACES[me], res = s.got.map(function (g) { return C.judge(me, g, s.clues, s.far); }), top = res.reduce(function (a, b) { return b.pts > a.pts ? b : a; });
        res.forEach(function (r, i) { s.totals[i] += r.pts; }); s.total += res[0].pts; s.marks.push(top.grade); s.log.push({ id: me, clues: s.clues, res: res }); s.phase = 'seen'; misses = top.grade === 3 ? misses + 1 : 0;
        C.saw(kept, me, top.pts); save(); if (G9K.learn) G9K.learn(N.idOf('found', me));
        show(me, d, res);
    }
    function show(me, d, res, again) {
        var top = res.reduce(function (a, b) { return b.pts > a.pts ? b : a; }), quick = still || again; s.phase = 'seen'; $('toast').hidden = true; $('aim').hidden = true; if (coach) { coach.still(); coach.hide(); } if (again) { clearPins(); map.wipe(); }
        res.forEach(function (r, i) { setPin(i, r.pin); map.line(C.way(r.pin, d.at, 48), i ? '#bfe4ff' : '#fff'); }); setPin('true', d.at); map.mark(d.at, d.r);
        told(me, d, res); bank(); room(); var pts = res.reduce(function (l, r) { return l.concat(C.way(d.at, r.pin, 8)); }, []); map.fit(pts, quick ? 0 : 1000, s.far < C.FAR ? 26 : 11);
        if (again) return; var mine = s, at = s.i; setTimeout(function () { if (s !== mine || s.i !== at) return; FX.sound(top.grade < 2 ? 'win' : top.grade < 3 ? 'good' : 'drop'); if (top.grade > 2) return; var q = map.place(d.at); FX.burst(q.x, q.y - 40, '#ffd54f', top.grade ? 14 : 30); FX.float(q.x, q.y - 76, '+' + num(top.pts), '#fff3b0', 30); }, still ? 0 : 1000);
    }
    function told(me, d, res) {
        var p = $('panel'), a = el('div', 'told'), t = el('div'), gain = el('div', 'gain'); p.textContent = '';
        put(t, el('h2', '', tx(d.name)), el('p', 'where', tx(d.where)), gain);
        res.forEach(function (r, i) { var two = res.length > 1; if (!two) gain.appendChild(el('span', 'chip g' + r.grade, r.away ? T('Lệch ', 'Off by ') + far(r.km) : tx(WORDS[0]))); var c = el('span', 'chip ' + (two ? 'p' + (i + 1) : 'pts'), (two ? far(r.km) + ' · ' : '') + '+' + num(r.pts)); gain.appendChild(c); });
        put(p, put(a, pic(me, true), t), el('p', 'fact', tx(d.fact)));
        var last = s.i + 1 >= C.ROUND, n = button('cta', last ? T('Xem kết quả', 'See the result') : T('Nơi tiếp theo', 'Next place'), next); n.id = 'bNext'; p.appendChild(n); n.focus({ preventScroll: true });
    }
    function next() { if (!s || s.phase !== 'seen') return; begin(); if (s.i + 1 < C.ROUND) { s.i++; ask(); } else finish(); }
    function finish() {
        s.phase = 'done'; inRound = false; kept.now = null; var first = s.kind === 'day' && kept.day.n !== s.day;
        if (s.kind === 'two') { G9K.roundEnd(); kept.plays++; } else { G9K.roundEnd(s.total); C.keep(kept, s.kind, s.id, s.total, s.marks, s.day); } save(); result(first);
    }

    // ─── Pages ───
    function shut() { veil.hidden = true; veil.textContent = ''; }
    function sheet(cls) { veil.textContent = ''; veil.className = 'veil ' + (cls || ''); veil.hidden = false; var b = el('div', 'sheet'); b.tabIndex = -1; veil.appendChild(b); b.focus({ preventScroll: true }); return b; }
    function dayText(n) { var d = new Date(n * 86400000); return vi2(d.getUTCDate()) + '/' + vi2(d.getUTCMonth() + 1); } function vi2(n) { return (n < 10 ? '0' : '') + n; }
    function starLine(n) { var e = el('span', 'st'); e.innerHTML = '<i>' + '★★★'.slice(0, n) + '</i>' + '★★★'.slice(n); e.setAttribute('role', 'img'); e.setAttribute('aria-label', n + T(' sao', ' stars')); return e; }
    function home() {
        leave(); if (s) save(); s = null; clearPins(); map.wipe(); $('play').hidden = true; $('toast').hidden = true; room(); map.go(100, 10, 0.1, 0);
        var b = sheet('home'), n = C.nextJourney(kept), h = half(), today = C.dayOf(Date.now()), done = kept.day.n === today, hero = el('div', 'hero');
        hero.innerHTML = A.card('truong-sa', false) + '<span class="deco" style="left:12%;top:26%;transform:rotate(-14deg)">' + pinArt('true') + '</span><span class="deco" style="right:12%;top:20%;transform:rotate(12deg)">' + pinArt('true') + '</span><img src="chip.svg" alt="">';
        put(b, hero, el('h1', '', tx(TITLE)), el('p', 'sub', T('Đọc manh mối, tìm đúng nơi trên Trái Đất.', 'Read the clues and find the place on Earth.')), h ? put(button('cta', T('Chơi tiếp', 'Play on'), function () { play('', '', half() || h); }), el('small', '', nameOf(h) + ', ' + T('nơi ', 'place ') + (h.i + 1) + '/' + C.ROUND)) : put(button('cta', T('Chơi', 'Play'), function () { play('journey', n.id); }), el('small', '', tx(n.name))));
        put(b, put(el('div', 'trio'), put(button('plain', T('Đề hôm nay', 'Today’s five'), daily), el('small', '', done ? num(kept.day.first) + T(' điểm', ' points') : dayText(today))), put(button('plain', T('Hai người', 'Two players'), function () { play('two'); }), el('small', '', T('một máy', 'one device'))), put(button('plain', T('Sổ tay', 'Notebook'), function () { book(home); }), el('small', '', Object.keys(kept.seen).length + '/' + D.IDS.length + T(' nơi', ' places')))));
        var g = el('div', 'trips'); D.JOURNEYS.forEach(function (j) { var q = button('trip', '', function () { play('journey', j.id); }), k = kept.stars[j.id] || 0; put(q, pic(j.list[0], true), el('b', '', tx(j.name)), starLine(k)); g.appendChild(q); }); b.appendChild(g);
        var foot = el('div', 'two'); if (Object.keys(kept.stars).length) foot.appendChild(button('plain b-restart', T('Chơi lại từ đầu', 'Start over'), restart)); if (G9K.canRestore()) foot.appendChild(button('plain b-restore', T('Mở lại bản trước đó', 'Go back to the earlier save'), goBack)); if (foot.children.length) { if (foot.children.length < 2) foot.firstChild.style.gridColumn = '1 / -1'; b.appendChild(foot); }
        b.appendChild(el('p', 'fine', T('Bản đồ tự nhiên, không vẽ biên giới. Dữ liệu: Natural Earth.', 'A natural map without borders. Data: Natural Earth.')));
    }
    function nameOf(r) { return r.kind === 'day' ? T('Đề hôm nay', 'Today’s five') : r.kind === 'journey' ? tx(C.journey(r.id).name) : T('Năm nơi', 'Five places'); }
    function restart() {
        var b = sheet('home'); head(b, T('Chơi lại từ đầu?', 'Start over?'), home); put(b, el('p', 'sub', T('Sao của các chuyến đi về 0. Điểm cao nhất và sổ tay vẫn còn. Đổi ý thì mở lại được bản này.', 'The stars of your journeys go back to 0. Your best scores and your notebook stay. If you change your mind, you can open this save again.')),
            button('cta', T('Giữ như cũ', 'Keep it as it is'), home), button('plain x-restart', T('Chơi lại từ đầu', 'Start over'), function () { kept = C.again(kept); s = null; save(true); home(); }));
    }
    function goBack() { G9K.restore().then(function (old) { if (old) kept = C.clean(old); home(); }); }
    function daily() {
        var today = C.dayOf(Date.now()), h = half(); if (h && h.kind === 'day') return play('', '', h); if (kept.day.n !== today) return play('day');
        var b = sheet('home'); head(b, T('Đề hôm nay ', 'Today’s five ') + dayText(today), home); dayCard(b); b.appendChild(button('cta', T('Chơi lại cùng đề', 'Play the same five again'), function () { play('day'); }));
    }
    function dayCard(b) {
        var q = el('div', 'squares'), names = [T('trúng', 'spot on'), T('rất gần', 'very close'), T('đúng vùng', 'right region'), T('xa', 'far')]; kept.day.marks.forEach(function (m) { q.appendChild(el('i', 'm' + m)); }); q.setAttribute('role', 'img'); q.setAttribute('aria-label', kept.day.marks.map(function (m) { return names[m]; }).join(', '));
        put(b, put(el('b', 'big', num(kept.day.first)), el('small', '', ' / ' + num(C.ROUND * C.FULL))), q, el('p', 'sub', T('Điểm lần đầu của bạn. Hôm nay ai cũng gặp đúng năm nơi này, nên có thể so điểm với bạn bè và cả nhà.', 'Your first score. Everybody gets these same five places today, so you can compare with friends and family.') + (kept.day.best > kept.day.first ? T(' Cao nhất khi chơi lại: ', ' Best when played again: ') + num(kept.day.best) + '.' : '')));
    }
    function head(b, text, fn) { var h = el('div', 'head'), c = button('round', '', fn); c.innerHTML = CLOSE; c.setAttribute('aria-label', T('Đóng', 'Close')); put(b, put(h, el('h1', '', text), c)); }
    function result(first) {
        var b = sheet(), two = s.kind === 'two', st = C.stars(s.total), g = s, a = g.totals[0], c = g.totals[1];
        if (two) put(b, el('h1', '', a === c ? T('Hoà nhau!', 'A draw!') : FOX[a > c ? 0 : 1] + T(' tìm giỏi hơn!', ' found more!')), put(el('b', 'big'), el('span', '', num(a) + ' : ' + num(c))));
        else {
            b.appendChild(el('h1', '', g.kind === 'day' ? T('Đề hôm nay ', 'Today’s five ') + dayText(g.day) : tx(g.j.name))); var t = el('div', 'stars'); t.innerHTML = star(st > 0) + star(st > 1) + star(st > 2); t.setAttribute('role', 'img'); t.setAttribute('aria-label', st + T(' sao', ' stars')); b.appendChild(t);
            put(b, put(el('b', 'big', num(g.total)), el('small', '', ' / ' + num(C.ROUND * C.FULL)))); if (g.kind === 'day') b.appendChild(el('p', 'sub', first ? T('Hôm nay ai cũng gặp đúng năm nơi này. So điểm với bạn bè và cả nhà nhé!', 'Everybody gets these same five places today. Compare with friends and family!') : T('Điểm lần đầu hôm nay: ', 'Your first score today: ') + num(kept.day.first)));
        }
        var rows = el('div', 'rows'); g.log.forEach(function (l) { var p = D.PLACES[l.id], n = el('span', 'n'); l.res.forEach(function (r) { n.appendChild(el('span', '', num(r.pts))); }); rows.appendChild(put(el('div', 'row'), pic(l.id, true), put(el('span'), el('b', '', tx(p.name)), document.createTextNode(two ? tx(p.where) : l.res[0].away ? T('Lệch ', 'Off by ') + far(l.res[0].km) : tx(WORDS[0]))), n)); });
        var n = C.nextJourney(kept), go = two ? button('cta go', T('Chơi ván nữa', 'Play again'), function () { play('two'); }) : put(button('cta go', st < 1 && g.kind === 'journey' ? T('Đi lại chuyến này', 'Try this journey again') : T('Chuyến tiếp theo', 'Next journey'), function () { play('journey', st < 1 && g.kind === 'journey' ? g.id : n.id); }), st < 1 && g.kind === 'journey' ? null : el('small', '', tx(n.name)));
        b.appendChild(go); if (!two) { var again = button('plain', T('Chơi lại', 'Play again'), function () { play(g.kind, g.id); }), notes = button('plain', T('Sổ tay', 'Notebook'), function () { book(function () { result(first); }); }); b.appendChild(put(el('div', 'two'), again, notes)); }
        b.insertBefore(rows, go); b.appendChild(put(el('div', 'two'), button('plain', T('Về nhà', 'Home'), home))); b.lastChild.lastChild.style.gridColumn = '1 / -1';
        if (st === 3 || two) FX.confetti(); FX.sound('win'); var mine = b; Chip(function () { return mine.isConnected; }, 'result', { el: b, score: two ? undefined : g.total, won: two || undefined, key: g.kind });
    }
    function book(back, tab) {
        var b = sheet('home'), seen = D.IDS.filter(function (i) { return kept.seen[i] !== undefined; }), box = el('div', 'pages'); head(b, T('Sổ tay của Chip', 'Chip’s notebook'), back);
        if (coach) { var seg = el('div', 'seg'); [['', T('Nơi đã tới', 'Places')], ['chip', T('Chip mách', 'Chip’s tips')]].forEach(function (q) { var k = button('plain', q[1], function () { book(back, q[0]); }); k.setAttribute('aria-pressed', String((tab || '') === q[0])); seg.appendChild(k); }); b.appendChild(seg); }
        if (tab === 'chip') { coach.list(box); if (!box.children.length) b.appendChild(el('p', 'sub', T('Khi bạn bí, Chip sẽ mách một điều và ghi lại ở đây.', 'When you are stuck, Chip tells you something and writes it down here.'))); b.appendChild(box); b.appendChild(put(el('p', 'fine'), coach.toggle('plain'))); return; }
        b.appendChild(el('p', 'sub', seen.length ? seen.length + '/' + D.IDS.length + T(' nơi. Tìm tới đâu, sổ ghi thêm tới đó.', ' places. Each place you look for is added here.') : T('Sổ còn trống. Mỗi nơi bạn tìm sẽ được ghi vào đây.', 'Still empty. Each place you look for will be written here.')));
        seen.forEach(function (i) { var d = D.PLACES[i]; box.appendChild(put(el('div', 'page'), pic(i, true), put(el('div'), el('b', '', tx(d.name)), el('p', 'where', tx(d.where)), el('p', '', tx(d.fact)), el('p', '', tx(d.life))))); }); box.style.marginTop = '10px'; b.appendChild(box); if (!seen.length) b.appendChild(button('cta', T('Đi tìm nơi đầu tiên', 'Find the first place'), function () { play('journey', C.nextJourney(kept).id); }));
    }
    var toastTimer = 0; function toast(text, sec, who) { var t = $('toast'); t.textContent = text; t.className = 'toast' + (who === undefined ? '' : ' p' + (who + 1)); t.hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.hidden = true; }, sec * 1000); }
    function aim() { var b = $('panel').getBoundingClientRect(), side = b.width < innerWidth * 0.6 && (innerWidth >= 860 || innerHeight < 480), a = $('aim'); a.style.left = (side ? (b.right + innerWidth) / 2 : innerWidth / 2) + 'px'; a.style.top = (side ? innerHeight / 2 : (58 + b.top) / 2) + 'px'; }

    // ─── Start ───
    if (window.ChipCoach) coach = ChipCoach({ game: 'earth-pin', notes: N.tips, get slot() { return $('coach') || document.body; }, quiet: function () { return !s || s.phase !== 'look' || !veil.hidden; }, onShow: room, onHide: function () { if (s) room(); }, onBook: function () { var g = s; book(function () { shut(); s = g; }, 'chip'); } });
    $('bHome').innerHTML = HOME; $('bHome').setAttribute('aria-label', T('Về nhà', 'Home')); $('bHome').onclick = function () { FX.sound('tap'); home(); }; FX.soundButton($('soundSlot'));
    [['bIn', 1.6, T('Phóng to', 'Zoom in')], ['bOut', 1 / 1.6, T('Thu nhỏ', 'Zoom out')]].forEach(function (q) { $(q[0]).setAttribute('aria-label', q[2]); $(q[0]).onclick = function () { map.zoom(q[1]); }; });
    $('over').setAttribute('aria-label', T('Bản đồ thế giới. Phím mũi tên để dời, + và − để phóng, Enter để thả ghim ở giữa.', 'World map. Arrow keys move, + and − zoom, Enter drops the pin in the middle.')); $('over').setAttribute('role', 'application');
    addEventListener('keydown', function (e) {
        if (e.ctrlKey || e.metaKey || e.altKey) return; if (!veil.hidden) { if (e.key === 'Escape') { var c = veil.querySelector('.head .round'); if (c) c.click(); } return; } if (!s) return;
        var step = { ArrowLeft: [-60, 0], ArrowRight: [60, 0], ArrowUp: [0, -60], ArrowDown: [0, 60] }[e.key]; if (step) { e.preventDefault(); $('aim').hidden = s.phase !== 'look'; map.pan(step[0], step[1]); return aim(); }
        if (e.key === '+' || e.key === '=') map.zoom(1.4); else if (e.key === '-') map.zoom(1 / 1.4); else if (e.key === 'c' || e.key === 'C') clue();
        else if ((e.key === 'Enter' || e.key === ' ') && !(document.activeElement && document.activeElement.tagName === 'BUTTON')) { e.preventDefault(); if (e.repeat) return; if (s.phase === 'seen') next(); else if (s.pin && $('aim').hidden) settle(); else { drop(map.middle()); $('aim').hidden = true; } }
    });
    addEventListener('resize', function () { room(); if (!$('aim').hidden) aim(); });
    document.title = tx(TITLE); var first = half(); window.EarthNow = { state: function () { return s; }, play: play, map: map, drop: drop, kept: function () { return kept; }, coach: coach };
    if (first) play('', '', first); else home(); G9K.ready();
});
