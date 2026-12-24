/** Chip Ghép Phân Tử · screens, buttons, saving and rounds (docs/nghiep-vu/81-molecule-lab.md). Game9K's own code. */
// The player's save comes first (G9K.load, docs/nghiep-vu/100-ban-luu-toan-cuc.md): the bench opens where they left it.
G9K.load({ old: 'g9k_molecule_lab_v1', progress: LabCore.reached, round: LabCore.SESSION, show: LabCore.label }).then(function (saved) {
    'use strict';
    var L = LabCore, X = LabText, N = GameNotes, still = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    function $(id) { return document.getElementById(id); }
    function tx(p) { return T(p[0], p[1]); }
    function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; }
    function button(cls, html, go) { var b = el('button', cls, html); b.type = 'button'; b.onclick = go; return b; }
    function set(n, s) { if (n.seen !== s) { n.seen = s; n.innerHTML = s; } }
    var SVG = {
        star: '<svg viewBox="0 0 24 24"><path d="M12 2.6l2.9 6 6.5.8-4.8 4.5 1.3 6.5-5.9-3.2-5.9 3.2 1.3-6.5L2.6 9.4l6.5-.8z" fill="currentColor"/></svg>', pause: '<svg viewBox="0 0 24 24" stroke-width="4"><path d="M8 5v14M16 5v14"/></svg>',
        back: '<svg viewBox="0 0 24 24" stroke-width="3.2"><path d="M15 5l-7 7 7 7"/></svg>', close: '<svg viewBox="0 0 24 24" stroke-width="3.4"><path d="M6 6l12 12M18 6L6 18"/></svg>', again: '<svg viewBox="0 0 24 24"><path d="M5 12a7 7 0 1 1 2.2 5.1M5 18v-4.5h4.5"/></svg>',
    };
    function sub(f) { return f.replace(/\d+/g, function (n) { return '<sub>' + n + '</sub>'; }); }
    function dec(s) { return T(1, 0) ? String(s).replace('.', ',') : String(s); }
    var VI = !!T(1, 0);
    function short(n) { return L.short(n, VI); }
    function equation(id, coefs) {
        var r = L.reaction(id), all = r.l.concat(r.r);
        function part(list, from) { return list.map(function (t, i) { var k = coefs ? coefs[from + i] : all[from + i][1]; return (k > 1 || k === 0 ? '<i>' + (k || '?') + '</i>' : '') + sub(t[0]); }).join(' + '); }
        return [part(r.l, 0), part(r.r, r.l.length)];
    }

    // ─── State, saving, rounds ───────────────────────────────────────────────
    function write(restart) { state.at = Date.now(); G9K.save(state, { restart: restart === true }); }
    var state = L.load(JSON.stringify(saved)) || L.fresh(), returning = state.at || 0, inRound = false, paused = false, tab = state.solved.fes ? 'react' : 'build', amount = 1, last = 0, tick = 0, saveIn = 5, factAt = Math.floor(Math.random() * X.FACTS.length);
    var shown = L.IDS.filter(function (i) { return state.n[i]; }).pop() || 'fes', solving = '', coefs = [], locked = false, exp = 'ph', nextHome = '';
    var stage = LabStage($('stage'), still);
    /** A round is one session on the bench; it starts with the first thing done, not with the page. */
    function begin() { if (!inRound) { inRound = true; G9K.roundStart(); } }

    document.title = T('Chip Ghép Phân Tử', 'Chip Builds Molecules');
    $('bPause').innerHTML = SVG.pause; $('bPause').setAttribute('aria-label', T('Tạm dừng', 'Pause')); $('task').querySelector('.star').innerHTML = SVG.star; $('taskGo').textContent = T('Đi tới', 'Go to');
    $('stage').setAttribute('aria-label', T('Bàn thí nghiệm', 'Lab bench')); FX.soundButton($('soundSlot'));
    function pic(formula, ghost, tint) { var p = el('div', 'pic'), c = document.createElement('canvas'); c.width = c.height = 132; p.appendChild(c); LabArt.icon(c, formula, ghost); if (tint) { var u = el('u'); u.style.background = tint; p.appendChild(u); } return p; }
    function iconOf(formula, ghost) { var c = document.createElement('canvas'); c.width = c.height = 132; LabArt.icon(c, formula, ghost); return c; }
    var toastFor = 0; function note(s, sec) { $('toast').innerHTML = s; $('toast').hidden = false; toastFor = sec || 3; }
    function deny(n) { if (!still && n && n.animate) n.animate([{ transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'none' }], 160); FX.sound('bad'); }

    // ─── Chip helps when stuck (../chip-coach.js): in the place of the task card, never on the atoms ─
    var coach = ChipCoach({
        game: 'molecule-lab', notes: N.tips, slot: $('coach'), quiet: function () { return paused; },
        onShow: function () { toastFor = 0; $('toast').hidden = true; $('low').classList.add('coached'); }, onHide: function () { $('low').classList.remove('coached'); }, onBook: function () { book('chip'); },
    }), sceneWas = '';
    function hint(id, say) { return { note: id, say: say }; }
    /** Atoms lie on the table and nothing happens. */
    function idle(i) {
        var t = stage.table(), near = i === undefined ? null : L.nearly(t, i);
        if (near) return coach.wait('double', 9, hint('double-bond', function () { return T('Hai bạn vẫn còn tay rảnh. Nắm thêm một tay nữa với nhau được không nhỉ?', 'Both still have a free hand. Could they hold one more between them?'); }));
        if (t.atoms.length) coach.wait('free', 25, hint('free-hands', function () { return t.atoms.length > 1 && !t.bonds.length ? T('Kéo một nguyên tử chạm vào bạn bên cạnh xem, tay rảnh sẽ nắm lấy nhau.', 'Drag one atom onto another: free hands will hold each other.') : T('Còn tay nào đang rảnh nhỉ? Tìm cho tay đó một người bạn nhé.', 'Which hand is still free? Find it a partner.'); }));
    }

    // ─── Tabs ────────────────────────────────────────────────────────────────
    var pages = {}, tabs = {};
    [['react', ['Phản ứng', 'Reactions']], ['build', ['Ghép chất', 'Build']], ['lab', ['Thí nghiệm', 'Experiments']], ['next', ['Buổi mới', 'New day']]].forEach(function (d) {
        var b = button('t-' + d[0], tx(d[1]), function () { tab = d[0]; solving = ''; FX.sound('tap'); show(); }), p = el('div', 'page p-' + d[0]); b.setAttribute('role', 'tab'); $('tabs').appendChild(b); $('pages').appendChild(p); tabs[d[0]] = b; pages[d[0]] = p;
    });
    function show() {
        Object.keys(tabs).forEach(function (k) { tabs[k].setAttribute('aria-selected', String(k === tab)); pages[k].hidden = k !== tab; });
        listBox.hidden = !!solving; solveBox.hidden = !solving;
        stage.scene(tab === 'build' ? 'build' : tab === 'lab' ? exp : solving ? 'scale' : 'react'); stage.reaction(solving || shown, coefs);
        var here = stage.sceneNow() + solving; if (here !== sceneWas) { sceneWas = here; if (coach.showing() !== 'balance' || !solving) coach.hide(); if (!solving) coach.still(); }
        $('eq').hidden = stage.sceneNow() !== 'react'; paintEq(); refresh(); fit();
    }
    /** The canvas leaves room for the cards that lie on it. */
    function fit() { var b = $('stage').getBoundingClientRect(), low = $('low').getBoundingClientRect(); stage.pad(60, Math.round(b.bottom - low.top + 6)); }
    addEventListener('resize', fit); if (window.ResizeObserver) new ResizeObserver(fit).observe($('low'));

    // ─── Reactions ───────────────────────────────────────────────────────────
    var listBox = el('div'), solveBox = el('div'), rows = {}, bar = el('div', 'amount', '<span>' + T('Đặt thêm mỗi lần', 'Add each time') + '</span>'); pages.react.appendChild(listBox); pages.react.appendChild(solveBox); listBox.appendChild(bar);
    [1, 10, 'max'].forEach(function (a) { bar.appendChild(button('', a === 'max' ? T('Tối đa', 'Max') : '×' + a, function () { amount = a; FX.sound('tap'); refresh(); })).a = a; });
    function mainOf(id) { return { electro: 'H2O', photo: 'C6H12O6', zinc: 'ZnCl2' }[id] || L.reaction(id).r[0][0]; }
    L.REACTIONS.forEach(function (r) {
        var row = el('div', 'row r-' + r.id), who = el('div', 'who', '<b><span>' + tx(X.REACTIONS[r.id].name) + '</span><i></i></b><small class="form"></small><small></small><div class="mile"><i></i></div>'), b = button('buy', '<span></span><small></small>', function (e) { e.stopPropagation(); act(r.id, b); }), f = button('fast', '<span></span><b></b>', function (e) { e.stopPropagation(); faster(r.id, f); });
        row.appendChild(pic(mainOf(r.id), false, LabArt.TINT[r.id])); row.appendChild(who); row.appendChild(b); row.appendChild(f); listBox.appendChild(row);
        row.onclick = function () { if (state.solved[r.id]) { shown = r.id; FX.sound('tap'); show(); } };
        rows[r.id] = { row: row, n: who.querySelector('b i'), form: who.children[1], info: who.children[2], mile: who.children[3], fill: who.querySelector('.mile i'), buy: b, price: b.firstChild, sub: b.lastChild, fast: f };
    });
    function want(id) { return amount === 'max' ? Math.max(1, L.maxBuy(state, id)) : amount; }
    function act(id, b) {
        if (!state.solved[id]) { var m = L.needs(state, id); FX.sound('tap'); if (m) { tab = 'build'; show(); note(T('Ghép ', 'Build ') + '<b>' + sub(m) + '</b> (' + tx(X.MOLECULES[m].name).toLowerCase() + ') ' + T('trước, rồi quay lại phản ứng này', 'first, then come back to this reaction'), 4); return; } return openSolve(id); }
        var k = want(id), first = !state.n[id], mile = L.nextMile(state.n[id]); begin(); if (!L.buy(state, id, k)) return deny(b);
        FX.sound('good'); shown = id; if (mile && state.n[id] >= mile) { FX.sound('win'); stage.party(); note('<b>' + mile + T(' bình!</b> Phản ứng này cho gấp đôi mẫu', ' flasks!</b> This reaction gives twice the samples')); }
        else if (first && L.uses(id).length) { var u = L.uses(id)[0]; note(T('Mỗi lượt cần ', 'Each run needs ') + u[1] + ' <b>' + sub(u[0]) + '</b> ' + T('từ bình ', 'from ') + '“' + tx(X.REACTIONS[L.sourceOf(u[0])].name) + '”', 5); }
        show(); write();
    }
    function faster(id, b) { begin(); if (!L.buyBoost(state, id)) return deny(b); FX.sound('win'); shown = id; stage.party(); note('<b>' + tx(X.REACTIONS[id].boost) + ' ×' + L.BOOST_MULT + '</b>. ' + tx(X.REACTIONS[id].why), 5); show(); write(); }
    function showList() {
        var waiting = 0, f = L.flow(state); [].forEach.call(bar.querySelectorAll('button'), function (b) { b.setAttribute('aria-pressed', String(b.a === amount)); }); bar.hidden = !state.solved.electro;
        L.IDS.forEach(function (id) {
            var r = rows[id], ok = state.solved[id], can = !ok && L.opened(state, id); if (!ok && !can) waiting++; r.row.hidden = waiting > 1; if (r.row.hidden) return;
            r.row.classList.toggle('now', !!ok && id === shown); r.row.classList.toggle('wait', !ok && !can); r.mile.hidden = !ok || !state.n[id];
            var q = equation(id, ok ? null : L.reaction(id).l.concat(L.reaction(id).r).map(function () { return 0; }));
            set(r.form, q[0] + ' → ' + q[1]); set(r.n, state.n[id] ? '×' + state.n[id] : ''); r.fast.hidden = !L.boostOpen(state, id);
            if (!ok) { r.buy.hidden = !can; r.buy.className = 'buy ask'; var m = L.needs(state, id); set(r.price, m ? T('Ghép ', 'Build ') + sub(m) : T('Cân bằng', 'Balance')); set(r.sub, m ? T('trước đã', 'first') : ''); r.info.className = ''; set(r.info, can ? (m ? T('Cần biết phân tử này trước', 'You need this molecule first') : T('Tìm hệ số cho phương trình', 'Find the numbers')) : T('Mở sau phản ứng phía trên', 'Opens after the one above')); return; }
            var k = want(id), price = L.cost(state, id, k), lack = L.shortOf(state, id); r.buy.hidden = false; r.buy.className = 'buy' + (price > state.samples ? ' cant' : ''); set(r.price, short(price)); set(r.sub, '+' + k + T(' bình', k > 1 ? ' flasks' : ' flask'));
            var was = L.rate(state, id), will = L.rate(state, id, k); r.info.className = lack ? 'short' : '';
            set(r.info, lack ? T('Thiếu ', 'Short of ') + sub(lack) + ': ' + Math.round(f.ratio[id] * 100) + T('% tốc độ', '% speed') : will <= was * 1.0001 ? T('Thêm bình cần thêm nguyên liệu', 'More flasks need more supply') : L.span(was, will, VI).join(' → <em>') + '</em>' + T('/giây', '/s'));
            var nx = L.nextMile(state.n[id]), pv = L.MILES.filter(function (z) { return z <= state.n[id]; }).pop() || 0; r.fill.style.transform = 'scaleX(' + (nx ? (state.n[id] - pv) / (nx - pv) : 1) + ')';
            if (!r.fast.hidden) { r.fast.classList.toggle('cant', L.boostCost(id) > state.samples); set(r.fast.firstChild, tx(X.REACTIONS[id].boost) + ' <b>×' + L.BOOST_MULT + '</b>'); set(r.fast.lastChild, short(L.boostCost(id))); }
        });
    }
    var phaseNow = 'before';
    function paintEq() { var q = equation(shown); set($('eq'), '<span>' + q[0] + '</span>→<span>' + q[1] + '</span>'); var s = $('eq').children; s[0].classList.toggle('on', phaseNow === 'before'); s[1].classList.toggle('on', phaseNow === 'after'); }
    stage.onPhase = function (p) { phaseNow = p; paintEq(); };
    $('stage').addEventListener('pointerdown', function (e) {
        if (paused || stage.sceneNow() !== 'react') return; if (!state.solved[shown]) return openSolve(shown);
        begin(); var b = this.getBoundingClientRect(), v = L.tap(state); FX.sound('tap'); stage.kick('+' + short(v), e.clientX - b.left, e.clientY - b.top); refresh();
    });

    // ─── Balancing ───────────────────────────────────────────────────────────
    function openSolve(id) { solving = id; locked = false; coefs = L.reaction(id).l.concat(L.reaction(id).r).map(function () { return 0; }); tab = 'react'; drawSolve(); show(); pages.react.scrollTop = 0; stuckOn(40); }
    /** Balancing takes a while: Chip speaks after a long time on the same equation, and once more much later. */
    function stuckOn(sec) {
        coach.wait('balance', sec, hint('balance', function (n) {
            var off = L.weigh(solving, coefs).rows.filter(function (x) { return x.l !== x.r; })[0]; setTimeout(function () { if (solving) stuckOn(70); }, 0);
            return n % 2 || !off ? T('Nguyên tố nào chỉ có mặt trong một chất ở mỗi bên? Cân nguyên tố đó trước thử xem.', 'Which element is in only one substance on each side? Try that one first.') : T('Thử lo riêng ' + off.el + ' trước, xong rồi mới sang nguyên tố khác.', 'Try looking after ' + off.el + ' alone first, then move to the next element.');
        }));
    }
    var termNodes = [], tally, hintLine;
    function drawSolve() {
        solveBox.innerHTML = ''; termNodes = []; var r = L.reaction(solving), h = el('div', 'head'), back = button('back', SVG.back, function () { solving = ''; show(); }); back.setAttribute('aria-label', T('Quay lại', 'Back'));
        h.appendChild(back); h.appendChild(el('h2', '', tx(X.REACTIONS[solving].name))); solveBox.appendChild(h);
        var row = el('div', 'terms'), all = r.l.concat(r.r), many = all.length > 3;
        all.forEach(function (t, i) {
            if (i) row.appendChild(el('i', '', i === r.l.length ? '→' : '+'));
            var n = el('div', 'term' + (t[0].length > (many ? 4 : 6) ? ' long' : '')), up = button('', '+', function () { change(i, 1); }), v = el('div'), down = button('', '−', function () { change(i, -1); });
            up.setAttribute('aria-label', T('Thêm ', 'More ') + tx(X.FORMULA_NAMES[t[0]])); down.setAttribute('aria-label', T('Bớt ', 'Less ') + tx(X.FORMULA_NAMES[t[0]])); n.title = tx(X.FORMULA_NAMES[t[0]]); n.appendChild(up); n.appendChild(v); n.appendChild(down); row.appendChild(n); termNodes.push({ v: v, up: up, down: down, f: t[0] });
        });
        solveBox.appendChild(row); tally = el('div', 'tally'); solveBox.appendChild(tally); hintLine = el('p', 'hint'); solveBox.appendChild(hintLine); if (ionic(solving)) solveBox.appendChild(el('p', 'note', tx(X.IONS))); showSolve();
    }
    function showSolve() {
        var w = L.weigh(solving, coefs), none = coefs.every(function (k) { return !k; }), blank = coefs.some(function (k) { return !k; });
        termNodes.forEach(function (n, i) { set(n.v, '<i>' + (coefs[i] || '?') + '</i>' + sub(n.f)); n.down.disabled = !coefs[i]; n.up.disabled = coefs[i] >= 12; });
        set(tally, w.rows.map(function (x) { return '<span class="' + (x.l === x.r && x.l ? 'ok' : '') + '">' + x.el + ' ' + x.l + ' : ' + x.r + '</span>'; }).join(''));
        var off = w.rows.filter(function (x) { return x.l !== x.r; })[0];
        set(hintLine, none ? T('Đặt các chất lên hai đĩa cân. Hai bên phải có đúng số nguyên tử mỗi loại.', 'Put the substances on the two pans. Both sides need the same number of each atom.') : w.even && !w.smallest ? T('Hai bên bằng nhau rồi! Các số cùng chia được cho ', 'Both sides match! All the numbers can be divided by ') + w.times + T(', hãy dùng số nhỏ nhất.', '; use the smallest ones.') : blank && !off ? T('Còn chất chưa có trên cân.', 'One substance is not on the scale yet.') : off ? '<b>' + off.el + '</b>: ' + T('bên trái ' + off.l + ', bên phải ' + off.r + '.', off.l + ' on the left, ' + off.r + ' on the right.') + ' ' + T('Chỉ đổi số đứng trước, không đổi số nhỏ trong công thức.', 'Change only the number in front, never the small numbers in the formula.') : '<b>' + T('Cân bằng!', 'Balanced!') + '</b>');
        stage.reaction(solving, coefs);
    }
    function ionic(id) { return id !== 'photo' && id !== 'electro'; }
    function change(i, d) {
        if (locked) return; begin(); coefs[i] = Math.max(0, Math.min(12, coefs[i] + d)); FX.sound('tap'); showSolve();
        var id = solving, known = state.known[id]; if (!L.weigh(id, coefs).smallest) return;
        locked = true; coach.good('balance'); var gift = L.solve(state, id, coefs); if (!known) G9K.learn(N.idOf('rea', id)); shown = id; FX.sound('win'); stage.party(); stage.word(T('Cân bằng!', 'Balanced!'), 34); write();
        setTimeout(function () { solving = ''; show(); if (known) return note(T('Hai bên bằng nhau. ', 'Both sides match. ') + '+' + short(gift) + T(' mẫu', ' samples')); if (!paused) card(id, gift); }, 1300);
    }
    /** A still card the first time a reaction is balanced: what is seen, and why. */
    function card(id, gift) {
        var q = equation(id), r = X.REACTIONS[id], w = L.weigh(id, L.reaction(id).l.concat(L.reaction(id).r).map(function (t) { return t[1]; })), s = sheet();
        s.appendChild(el('h2', '', tx(r.name))); s.appendChild(el('div', 'eqBig', q[0] + ' → ' + q[1])); s.appendChild(el('p', '', tx(r.see))); s.appendChild(el('p', 'fact', tx(r.fact)));
        s.appendChild(el('p', '', T('Khối lượng hai bên: ', 'Mass on both sides: ') + '<b>' + dec(w.left) + ' = ' + dec(w.right) + '</b>. ' + T('Không nguyên tử nào mất đi hay thêm vào.', 'No atom is lost or added.'))); if (ionic(id)) s.appendChild(el('p', 'note', tx(X.IONS))); if (!r.safe) s.appendChild(el('span', 'safe', tx(X.RISK[id]) + ' ' + tx(X.ADULT)));
        s.appendChild(button('cta', T('Vào bàn', 'To the bench') + ' · +' + short(gift) + T(' mẫu', ' samples'), resume));
    }

    // ─── Building ────────────────────────────────────────────────────────────
    var tray = el('div', 'tray'), trayButtons = {}, goals = el('div', 'goals'), goalNodes = {};
    L.TRAY.forEach(function (a) { var b = button('a-' + a.el, '', function () { begin(); if (!stage.addAtom(a.el)) { deny(b); return coach.miss('crowded', hint('free-hands', function () { return T('Bàn chật rồi. Phân tử nhỏ nhất ở đây chỉ cần hai nguyên tử thôi đấy.', 'The table is crowded. The smallest molecule here needs only two atoms.'); })) || note(T('Bàn đầy rồi. Ghép cho xong hoặc dọn bàn', 'The table is full. Finish a molecule or clear it')); } FX.sound('drop'); idle(); refresh(); }), c = document.createElement('canvas'); c.width = c.height = 100; b.appendChild(c); b.appendChild(el('span')); LabArt.ball(c.getContext('2d'), a.el, 50, 50, 30 + LabArt.ATOM[a.el][3] * 14, 1); tray.appendChild(b); trayButtons[a.el] = b; b.setAttribute('aria-label', tx(X.ELEMENTS[a.el])); });
    var wipe = button('wipe', SVG.again + '<small>' + T('Dọn', 'Clear') + '</small>', function () { stage.clear(); coach.still(); FX.sound('drop'); refresh(); }); tray.appendChild(wipe); pages.build.appendChild(tray); pages.build.appendChild(goals);
    L.MOLECULES.forEach(function (m) { var c = L.count(m.id), g = el('div', 'goal'), i = iconOf(m.id, true); g.appendChild(i); g.appendChild(el('div', '', '<b>' + tx(X.MOLECULES[m.id].name) + '</b><small>' + Object.keys(c).map(function (e) { return c[e] + ' ' + e; }).join(' + ') + '</small>')); goals.appendChild(g); goalNodes[m.id] = { node: g, icon: i, got: false }; });
    pages.build.appendChild(el('p', 'note', T('Số tay là hoá trị của nguyên tử trong các phân tử ở đây: H 1, O 2, N 3, C 4, Cl 1. Chạm dấu + trên thanh nối để nối thêm một tay.', 'The number of hands is the valence of each atom in these molecules: H 1, O 2, N 3, C 4, Cl 1. Tap the + on a link to join one more hand.')));
    stage.guide(T('Chạm O và H ở khay để lấy nguyên tử,\nrồi kéo chúng chạm vào nhau', 'Tap O and H on the tray to take atoms,\nthen drag them together'));
    stage.onFull = function (e) {
        FX.sound('bad'); idle(); var other = L.spare(stage.table(), e);
        if (coach.miss('hands', hint('hands-' + e.toLowerCase(), function () { return e + T(' chỉ có ' + L.HANDS[e] + ' tay thôi. ', ' has only ' + L.HANDS[e] + (L.HANDS[e] > 1 ? ' hands. ' : ' hand. ')) + (other ? T('Thử đếm tay của ' + other + ' xem còn mấy?', 'Count the hands of ' + other + ': how many are free?') : T('Bạn nào trên khay có tay để nắm thêm nhỉ?', 'Who on the tray could lend one more hand?')); }))) return;
        note('<b>' + e + '</b> ' + T('hết tay rồi. Mỗi nguyên tử ' + tx(X.ELEMENTS[e]).toLowerCase() + ' có ' + L.HANDS[e] + ' tay', 'has no free hand. Each ' + tx(X.ELEMENTS[e]).toLowerCase() + ' atom has ' + L.HANDS[e]));
    };
    stage.onJoin = function (i) {
        begin(); FX.sound('good'); var f = L.finished(stage.table(), i); if (!f) { idle(i); return refresh(); } coach.still();
        if (!f.id) { FX.sound('bad'); return coach.miss('unknown', hint('not-in-book', function () { return T('Cụm này nắm đủ tay rồi, chỉ là sổ chưa có. Xem các thẻ chất: chất bạn muốn cần mấy nguyên tử mỗi loại?', 'Every hand is held; this notebook just does not list it. Look at the cards: how many atoms of each kind does yours need?'); })) || note(T('Đủ tay nối, nhưng sổ này không có chất đó. Dọn bàn rồi thử cách khác nhé', 'Every hand is held, but this notebook does not have that one. Clear the table and try another way'), 5); }
        coach.good(); G9K.learn(N.idOf('mol', f.id)); var r = L.build(state, f.id), m = X.MOLECULES[f.id]; stage.fly(f.atoms, f.id); FX.sound('win'); stage.word(tx(m.name) + '!', 32);
        note(r.first ? '<b>' + sub(f.id) + '</b> ' + T('vào sổ. ', 'is in your notebook. ') + '+' + short(r.gift) + T(' mẫu', ' samples') : T('Đúng rồi, lại là ', 'Right, another ') + sub(f.id), 3.5); refresh(); write();
    };
    function showBuild() {
        var n = L.made(state); L.TRAY.forEach(function (a) { var b = trayButtons[a.el], ok = L.atomOpen(state, a.el); b.disabled = !ok; set(b.lastChild, ok ? tx(X.ELEMENTS[a.el]).slice(0, 0) + L.HANDS[a.el] + T(' tay', L.HANDS[a.el] > 1 ? ' hands' : ' hand') : T('còn ', '') + (a.at - n) + T(' chất', ' to go')); });
        L.MOLECULES.forEach(function (m) { var g = goalNodes[m.id], got = !!state.built[m.id]; if (g.got !== got) { g.got = got; LabArt.icon(g.icon, m.id, !got); g.node.classList.toggle('got', got); } g.node.classList.toggle('far', !m.atoms.every(function (a) { return L.atomOpen(state, a); })); });
    }

    // ─── Experiments ─────────────────────────────────────────────────────────
    var acid = 0, base = 0, liquid = '', dye = 'uni', cupAt = Math.floor(Math.random() * L.CUPS.length), won = false, picked = [];
    var seg = el('div', 'seg'), phBox = el('div'), metalBox = el('div'); pages.lab.appendChild(seg); pages.lab.appendChild(phBox); pages.lab.appendChild(metalBox);
    [['ph', ['Trung hoà, pH', 'Neutralise, pH']], ['metals', ['Kim loại nào mạnh hơn', 'Which metal is stronger']]].forEach(function (d) { seg.appendChild(button('x-' + d[0], tx(d[1]), function () { exp = d[0]; FX.sound('tap'); show(); })).k = d[0]; });
    var pour = el('div', 'pour'), pours = [[20, ['1 mL base', '1 mL base']], [4, ['0,2 mL base', '0.2 mL base']], [1, ['1 giọt base', '1 drop base']], [-1, ['1 giọt acid', '1 drop acid']]].map(function (d) { var b = button('', tx(d[1]), function () { drip(d[0]); }); pour.appendChild(b); return b; });
    var phSaid = el('p', 'said'), liquids = el('div', 'liquids'), dyes = el('div', 'seg dye'); phBox.appendChild(pour); phBox.appendChild(phSaid);
    [['uni', ['Chỉ thị vạn năng', 'Universal']], ['litmus', ['Quỳ tím', 'Litmus']], ['phenol', ['Phenol­phthalein', 'Phenol­phthalein']]].forEach(function (d) { dyes.appendChild(button('', tx(d[1]), function () { dye = d[0]; FX.sound('tap'); showLab(); })).k = d[0]; }); phBox.appendChild(dyes);
    phBox.appendChild(el('p', 'note', T('Đo thử vài thứ quen thuộc. Số đo gần đúng, màu có thể khác tuỳ hãng:', 'Measure some everyday things. Values are approximate, and colours differ by brand:')));
    liquids.appendChild(button('', T('Cốc acid mới', 'New cup of acid'), newCup)).k = ''; L.LIQUIDS.forEach(function (q) { liquids.appendChild(button('', tx(X.LIQUIDS[q.id]), function () { liquid = q.id; FX.sound('drop'); showLab(); })).k = q.id; }); phBox.appendChild(liquids); phBox.appendChild(el('span', 'safe', T('Acid và base có thể gây bỏng. ', 'Acids and bases can burn. ') + tx(X.ADULT)));
    function newCup() { cupAt++; acid = L.CUPS[cupAt % L.CUPS.length]; base = 0; liquid = ''; won = false; stage.cup({ shown: 2 }); FX.sound('drop'); showLab(); }
    acid = L.CUPS[cupAt];
    function drip(n) {
        if (liquid || won) return; begin(); var under = L.phOf(acid, base) <= 8; if (n > 0) base += n; else acid -= n; FX.sound('drop'); stage.cup({ flow: 0.5 });
        if (under && L.phOf(acid, base) > 8) coach.miss('ph', hint('ph-jump', function () { return T('Lúc gần trung hoà, mỗi giọt mạnh lắm. Chuyển sang nhỏ từng giọt sớm hơn một chút thử nhé?', 'Near neutral, every drop counts. How about going drop by drop a little sooner?'); }));
        if (L.neutral(state, acid, base)) { coach.good('ph'); won = true; FX.sound('win'); stage.party(); stage.word('pH 7!', 38); write(); } refresh();
    }
    function showLab() {
        [].forEach.call(seg.children, function (b) { b.setAttribute('aria-pressed', String(b.k === exp)); }); phBox.hidden = exp !== 'ph'; metalBox.hidden = exp !== 'metals';
        if (exp === 'metals') return showMetals();
        var p = liquid ? L.LIQUIDS.filter(function (q) { return q.id === liquid; })[0].ph : L.phOf(acid, base); stage.cup({ ph: p, kind: dye, burette: !liquid, level: liquid ? 0.6 : 0.34 + Math.min(0.42, (acid + base) / 1100) });
        pours.forEach(function (b, i) { b.disabled = !!liquid || won || (i === 3 && !base); }); [].forEach.call(dyes.children, function (b) { b.setAttribute('aria-pressed', String(b.k === dye)); }); [].forEach.call(liquids.children, function (b) { b.setAttribute('aria-pressed', String(!!b.k && b.k === liquid)); });
        set(phSaid, liquid ? '<b>' + tx(X.LIQUIDS[liquid]) + '</b>: ' + (p < 6.9 ? T('có tính acid, pH dưới 7.', 'acidic, pH below 7.') : p > 7.1 ? T('có tính base, pH trên 7.', 'basic, pH above 7.') : T('trung tính, pH bằng 7.', 'neutral, pH 7.'))
            : won ? '<b>HCl + NaOH → NaCl + H<sub>2</sub>O</b><br>' + T('Trung hoà rồi: lượng acid và base vừa hết nhau, còn nước muối loãng.', 'Neutral: the acid and the base have used each other up, leaving weak salt water.')
            : !base ? T('Cốc có hydrochloric acid rất loãng. Thêm dung dịch sodium hydroxide tới khi pH bằng 7.', 'The cup holds very dilute hydrochloric acid. Add sodium hydroxide solution until the pH is 7.')
            : p > 8 ? T('Quá tay rồi, cốc thành base. Nhỏ vài giọt acid để quay lại.', 'Too far, the cup is basic now. Add drops of acid to come back.') : p > 3.2 ? T('Gần tới rồi! Lúc này chỉ một giọt cũng làm pH đổi nhiều.', 'Nearly there! Now a single drop changes the pH a lot.') : T('Đã thêm ', 'Added ') + dec((base * L.DROP).toFixed(2)) + T(' mL base. pH tăng rất chậm lúc đầu.', ' mL of base. The pH rises very slowly at first.'));
    }
    var metalSaid = el('p', 'said'), order = shuffle(L.METALS.slice()), metalWon = false; metalBox.appendChild(metalSaid); metalBox.appendChild(button('plain', T('Xếp lại', 'Start over'), function () { picked = []; metalWon = false; order = shuffle(L.METALS.slice()); FX.sound('tap'); showLab(); })); metalBox.appendChild(el('span', 'safe', T('Acid có thể gây bỏng. ', 'Acid can burn. ') + tx(X.ADULT)));
    stage.onPick = function (i) {
        var m = order[i]; if (paused || metalWon || picked.indexOf(m) >= 0) return; begin(); picked.push(m); FX.sound('tap');
        if (picked.length === 4) { if (L.rankMetals(state, picked)) { coach.good('metals'); metalWon = true; FX.sound('win'); stage.party(); stage.word('Mg > Zn > Fe > Cu', 28); write(); } else { FX.sound('bad'); coach.miss('metals', hint('reactivity', function () { return T('Tìm ống im lặng nhất trước, ống đó đứng cuối. Rồi so ba ống còn lại.', 'Find the quietest tube first: it comes last. Then compare the other three.'); })) || note(T('Chưa đúng. Nhìn kỹ ống nào nhiều bọt hơn', 'Not yet. Look again at which tube fizzes more')); picked = []; } } refresh();
    };
    function showMetals() { stage.tubes(order, picked); set(metalSaid, metalWon ? '<b>Mg, Zn, Fe, (H), Cu</b><br>' + T('Đó là một đoạn của dãy hoạt động hoá học. Đồng đứng sau hydrogen nên không đẩy được hydrogen ra khỏi acid này.', 'That is a piece of the reactivity series. Copper stands after hydrogen, so it cannot push hydrogen out of this acid.') : T('Bốn kim loại trong cùng một loại acid loãng. Chạm các ống, từ sủi bọt mạnh nhất tới không sủi bọt.', 'Four metals in the same dilute acid. Tap the tubes from the most bubbles to none.')); }

    // ─── A new session ───────────────────────────────────────────────────────
    var pack = el('div', 'pack', '<h2>' + T('Ghi sổ rồi dọn bàn', 'Write it down, clear the bench') + '</h2><div class="gain"><div><b id="gPages"></b>' + T('trang sổ mới', 'new pages') + '</div><div><b id="gStars"></b>' + T('sao buổi này', 'stars today') + '</div></div>'), packNote = el('p', 'note'), packGo = button('cta', T('Kết thúc buổi này', 'Finish this session'), finish), homes = el('div', 'homes');
    packGo.id = 'gGo'; pack.appendChild(packNote); pack.appendChild(packGo); pack.appendChild(el('h2', '', T('Các góc phòng', 'Places in the lab'))); pack.appendChild(homes); pages.next.appendChild(pack);
    function homeList(box, pick) { box.innerHTML = ''; L.HOMES.forEach(function (h) { var ok = L.homeOpen(state, h.id), body = '<b>' + tx(X.HOMES[h.id].name) + (ok && state.bestBy[h.id] ? ' · ' + state.bestBy[h.id] + '/' + L.MAX_STARS : '') + '</b>' + (ok ? tx(X.HOMES[h.id].who) + ' ×' + dec(L.HOME_BOOST) : T('Mở khi có ', 'Opens at ') + h.at + T(' trang sổ', ' pages')); if (ok && pick) { var b = button('', body, function () { nextHome = h.id; FX.sound('tap'); homeList(box, pick); }); b.setAttribute('aria-pressed', String(nextHome === h.id)); box.appendChild(b); } else box.appendChild(el('div', ok ? '' : 'shut', body)); }); }
    function showNext() { set($('gPages'), '+' + L.pagesFor(state)); set($('gStars'), state.stars + '/' + L.MAX_STARS); packGo.disabled = !L.canClose(state); set(packNote, !L.canClose(state) ? T('Cân bằng 4 phản ứng và có ít nhất một trang sổ mới thì kết thúc được.', 'Balance 4 reactions and fill at least one page to finish.') : T('Mỗi trang sổ giúp mọi buổi sau thêm ' + Math.round(L.PAGE_BONUS * 100) + '% mẫu. Bạn có ' + state.pages + ' trang.', 'Each page gives ' + Math.round(L.PAGE_BONUS * 100) + '% more samples in every later session. You have ' + state.pages + '.')); var key = state.pages + '|' + JSON.stringify(state.bestBy); if (homes.key !== key) { homes.key = key; homeList(homes, false); } }
    function finish() {
        if (!L.canClose(state)) return; begin(); var place = state.home, out = L.close(state); inRound = false; G9K.roundEnd(out.score); write(); FX.sound('win'); if (out.record) FX.confetti();
        var s = sheet(); s.appendChild(el('h2', '', out.record ? T('Kỷ lục mới của bạn!', 'Your new best!') : T('Xong buổi thí nghiệm', 'Session finished'))); s.appendChild(el('div', 'big', out.score + '<small>/' + L.MAX_STARS + T(' sao', ' stars') + '</small>')); s.appendChild(el('p', 'fact', '<b>' + T('Bạn có biết? ', 'Did you know? ') + '</b>' + nextFact())); s.appendChild(button('cta', T('Buổi tiếp theo', 'Next session'), function () { newDay(out, place); }));
    }
    function newDay(out, place) {
        nextHome = out.opens || place; var s = sheet('new'); s.appendChild(el('h2', '', T('Buổi thí nghiệm thứ ', 'Session ') + (state.sessions + 1))); s.appendChild(el('p', '', T('Mẫu nhờ trang sổ: ', 'Samples from your pages: ') + '<b>×' + dec(out.before.toFixed(2)) + ' → ×' + dec(out.after.toFixed(2)) + '</b>'));
        s.appendChild(el('div', 'cols', '<div><b>' + T('Giữ lại', 'You keep') + '</b>' + T('trang sổ, sổ chất và phản ứng, sao nhiều nhất', 'pages, the notebook, your best stars') + '</div><div><b>' + T('Làm lại', 'Starts over') + '</b>' + T('mẫu, bình, chất trên bàn, hệ số, yêu cầu', 'samples, flasks, molecules, numbers, tasks') + '</div>'));
        if (out.opens) s.appendChild(el('p', 'fact', T('Mở góc mới: ', 'A new place: ') + '<b>' + tx(X.HOMES[out.opens].name) + '</b>')); var box = el('div', 'homes'); homeList(box, true); s.appendChild(box);
        s.appendChild(button('cta', T('Bắt đầu', 'Start'), function () { L.start(state, nextHome); clean(); write(); resume(); }));
    }

    // ─── The task card: one at a time ────────────────────────────────────────
    var doneCard = null, doneFor = 0, cardKey = '', howFor = 0;
    function flyStars(n) { var a = $('task').querySelector('.star').getBoundingClientRect(), b = $('starBox').getBoundingClientRect(); if (still || !document.body.animate) return; for (var i = 0; i < n; i++) (function (i) { var s = el('span', 'flyStar', SVG.star); s.style.left = a.left + 'px'; s.style.top = a.top + 'px'; document.body.appendChild(s); var x = b.left + 12 - a.left, y = b.top + 12 - a.top; s.animate([{ transform: 'none', opacity: 0 }, { transform: 'translate(' + x * 0.25 + 'px,' + (y * 0.45 - 30) + 'px) scale(1.7)', opacity: 1, offset: 0.4 }, { transform: 'translate(' + x + 'px,' + y + 'px) scale(.8)', opacity: 1 }], { duration: 850, delay: i * 110, easing: 'ease-in-out', fill: 'backwards' }).onfinish = function () { s.remove(); }; })(i); }
    function showTask() {
        var q = doneCard || L.task(state), box = $('task'); if (!doneCard && q && q.done >= q.of && !paused && last) { coach.hide(); doneCard = L.finishTask(state); doneFor = 1.7; howFor = 0; FX.sound('win'); flyStars(q.stars); write(); return showTask(); }
        var key = q ? q.id + (doneCard ? '!' : howFor > 0 ? '?' : '') : 'all';
        if (key !== cardKey) { cardKey = key; box.classList.toggle('done', !!doneCard); box.classList.toggle('all', !q); $('taskText').textContent = q ? (doneCard ? T('Xong: ', 'Done: ') : '') + tx(howFor > 0 && !doneCard ? X.HOW[q.id] : q.id === 'home' ? X.HOME_TASKS[state.home] : X.TASKS[q.id]) : T('Đủ sao của buổi này. Kết thúc lúc nào cũng được.', 'All stars of this session are yours. Finish whenever you like.'); $('taskStars').textContent = q ? '+' + q.stars : L.MAX_STARS + '/' + L.MAX_STARS; $('taskGo').hidden = !q || !!doneCard; box.style.animation = 'none'; void box.offsetWidth; box.style.animation = ''; }
        $('taskCount').textContent = q ? q.done + '/' + q.of : ''; $('taskFill').style.transform = 'scaleX(' + (q ? q.done / q.of : 1) + ')';
    }
    /** Leads to what the task needs. It never does the task and never has to be pressed. */
    $('taskGo').onclick = function () {
        var q = L.task(state); if (!q) return; FX.sound('tap'); howFor = 7; var id = { first: 'fes', flasks: 'fes', split: 'electro', black: 'copper', blue: 'copperacid', alu: 'alu', leaf: 'photo', home: L.home(state.home).task[0] }[q.id];
        if (q.id === 'water' || q.id === 'five') { tab = 'build'; show(); light(tray); } else if (q.id === 'ph' || q.id === 'metals') { tab = 'lab'; exp = q.id; show(); light(exp === 'ph' ? pour : metalSaid); }
        else { tab = 'react'; solving = ''; if (q.id === 'fed') id = L.IDS.filter(function (i) { return L.shortOf(state, i); }).map(function (i) { return L.sourceOf(L.shortOf(state, i)); })[0] || 'copper'; if (id) { while (!L.opened(state, id)) id = L.IDS[L.IDS.indexOf(id) - 1]; for (var i = L.IDS.indexOf(id); i >= 0 && !L.opened(state, L.IDS[i]); i--); } show(); if (id) light(rows[id].row); }
        showTask();
    };
    function light(n) { n.classList.remove('lit'); void n.offsetWidth; n.classList.add('lit'); setTimeout(function () { n.classList.remove('lit'); }, 4500); if (n.scrollIntoView) n.scrollIntoView({ block: 'center', behavior: still ? 'auto' : 'smooth' }); }

    // ─── Laptop column: who feeds whom ───────────────────────────────────────
    var side = $('side'), links = {}; side.appendChild(el('h1', '', T('Chip Ghép Phân Tử', 'Chip Builds Molecules'))); var where = el('p'); side.appendChild(where); side.appendChild(el('h3', '', T('Nguyên liệu', 'Supplies'))); side.appendChild(el('p', '', T('Bình này làm ra chất cho bình kia dùng, theo đúng hệ số của phương trình.', 'One flask makes what another uses, by the numbers of its equation.')));
    L.FED.forEach(function (f) { var n = el('div', 'link'), d = el('div', '', '<b>' + sub(f) + '</b> <span></span><div class="mile"><i></i></div>'); n.appendChild(iconOf(f)); n.appendChild(d); side.appendChild(n); links[f] = { node: n, text: d.querySelector('span'), fill: d.querySelector('.mile i') }; });
    side.appendChild(el('h3', '', T('Sổ phòng thí nghiệm', 'Lab notebook'))); var bookText = el('p'), bookBar = el('div', 'bookBar', '<i></i>'); side.appendChild(bookBar); side.appendChild(bookText); side.appendChild(button('plain', T('Mở sổ', 'Open the notebook'), function () { book('mol'); }));
    function showSide() { if (!side.offsetWidth) return; var f = L.flow(state); L.FED.forEach(function (k) { var a = f.supply[k], b = f.want[k], z = links[k]; z.node.className = 'link' + (!a && !b ? ' idle' : b > a + 1e-6 ? ' low' : ''); set(z.text, T('có ', 'have ') + dec(+a.toFixed(1)) + T(', cần ', ', need ') + b); z.fill.style.transform = 'scaleX(' + (b ? Math.min(1, a / b) : a ? 1 : 0) + ')'; }); set(where, tx(X.HOMES[state.home].name) + T(' · buổi số ', ' · session ') + (state.sessions + 1)); bookBar.firstChild.style.transform = 'scaleX(' + L.booked(state) / L.BOOK_TOTAL + ')'; set(bookText, L.booked(state) + '/' + L.BOOK_TOTAL + T(' mục. Mỗi mục thêm 3% mẫu.', ' entries. Each gives 3% more samples.')); }

    // ─── Still screens ───────────────────────────────────────────────────────
    function nextFact() { return tx(X.FACTS[factAt++ % X.FACTS.length]); }
    function sheet(cls) { paused = true; stage.paused = true; stage.painted = false; var v = $('veil'), s = el('div', 'sheet ' + (cls || '')); v.innerHTML = ''; v.appendChild(s); v.hidden = false; setTimeout(function () { var b = s.querySelector('.cta'); if (b) b.focus({ preventScroll: true }); }, 0); return s; }
    /** An empty bench: a new session, a restart, or the copy from before. */
    function clean() { shown = L.IDS.filter(function (i) { return state.n[i]; }).pop() || 'fes'; solving = ''; doneCard = null; tab = state.solved.fes ? 'react' : 'build'; amount = 1; stage.clear(); cardKey = ''; newCup(); picked = []; metalWon = false; }
    function swap(next, restart) { if (inRound) { inRound = false; G9K.roundEnd(); } state = next; returning = 0; clean(); if (restart) write(true); resume(); }
    function restart() {
        var s = sheet(); s.appendChild(el('h2', '', T('Chơi lại từ đầu?', 'Start over?')));
        s.appendChild(el('p', 'fact', T('Bàn thí nghiệm trở về buổi đầu tiên. Kỷ lục, bảng xếp hạng và sổ phòng thí nghiệm vẫn giữ nguyên. Đổi ý thì mở lại được từ màn tạm dừng.', 'The bench goes back to the first session. Your records, the leaderboard and the lab notebook stay. If you change your mind, you can go back from the pause screen.')));
        s.appendChild(button('cta', T('Giữ nguyên, chơi tiếp', 'Keep playing'), resume)); s.appendChild(button('plain x-restart', T('Chơi lại từ đầu', 'Start over'), function () { swap(L.again(state), true); }));
    }
    function goBack() { G9K.restore().then(function (old) { var s = old && L.load(JSON.stringify(old)); if (s) swap(s); else resume(); }); }
    function resume() { $('veil').hidden = true; $('veil').innerHTML = ''; paused = false; stage.paused = false; last = 0; show(); }
    function pause() { if (!$('veil').hidden) return; write(); var s = sheet(); s.appendChild(el('h2', '', T('Tạm dừng', 'Paused'))); s.appendChild(el('p', 'fact', '<b>' + T('Bạn có biết? ', 'Did you know? ') + '</b>' + nextFact())); s.appendChild(button('plain', T('Sổ phòng thí nghiệm', 'Lab notebook') + ' · ' + L.booked(state) + '/' + L.BOOK_TOTAL, function () { book('mol'); })); s.appendChild(coach.toggle('plain')); if (L.reached(state) || state.task || L.made(state)) s.appendChild(button('plain b-restart', T('Chơi lại từ đầu', 'Start over'), restart)); if (G9K.canRestore()) s.appendChild(button('plain b-restore', T('Mở lại bản trước đó', 'Go back to the earlier save'), goBack)); s.appendChild(button('cta', T('Chơi tiếp', 'Keep playing'), resume)); s.appendChild(el('p', 'note', T('Khi bạn vắng, bình vẫn chạy với nửa tốc độ, tối đa 8 giờ. Không mất gì.', 'While you are away the flasks run at half speed, for up to 8 hours. Nothing is lost.'))); }
    /** Opening a list of pages also brings them to the player's study notebook on Game9K, which keeps each one once. */
    function book(k) {
        if (k === 'mol') L.MOLECULES.forEach(function (m) { if (state.book[m.id]) G9K.learn(N.idOf('mol', m.id)); });
        if (k === 'rea') L.IDS.forEach(function (id) { if (state.known[id]) G9K.learn(N.idOf('rea', id)); });
        if (k === 'chip') coach.noted().forEach(coach.learn);
        var s = sheet('wide'), h = el('div', 'bookHead'), x = button('round', SVG.close, resume), g = el('div', 'seg'), box = el('div', 'entries'); x.setAttribute('aria-label', T('Đóng', 'Close')); h.appendChild(el('h2', '', T('Đã ghi ', 'Noted ') + L.booked(state) + '/' + L.BOOK_TOTAL)); h.appendChild(x); s.appendChild(h); s.appendChild(g); s.appendChild(box);
        [['mol', ['Chất', 'Substances']], ['rea', ['Phản ứng', 'Reactions']], ['chip', ['Chip mách', 'From Chip']], ['model', ['Về hình vẽ', 'About the pictures']]].forEach(function (d) { var b = button('k-' + d[0], tx(d[1]), function () { FX.sound('tap'); book(d[0]); }); b.setAttribute('aria-pressed', String(d[0] === k)); g.appendChild(b); });
        if (k === 'mol') L.MOLECULES.forEach(function (m) { var ok = state.book[m.id], e = el('div', 'entry' + (ok ? '' : ' not')); e.appendChild(pic(m.id, !ok)); e.appendChild(el('div', '', '<b>' + tx(X.MOLECULES[m.id].name) + '</b><span class="form">' + sub(m.id) + '</span><p>' + (ok ? tx(X.MOLECULES[m.id].fact) : T('Ghép chất này để mở trang.', 'Build it to open this page.')) + '</p>')); box.appendChild(e); });
        else if (k === 'rea') L.IDS.forEach(function (id) { var ok = state.known[id], q = equation(id), r = X.REACTIONS[id], e = el('div', 'entry' + (ok ? '' : ' not')); e.appendChild(pic(mainOf(id), !ok, LabArt.TINT[id])); e.appendChild(el('div', '', '<b>' + tx(r.name) + '</b>' + (ok ? '<span class="form">' + q[0] + ' → ' + q[1] + '</span><p>' + tx(r.see) + '</p><p>' + tx(r.fact) + '</p>' + (r.safe ? '' : '<p class="risk">' + tx(X.RISK[id]) + '</p>') : '<p>' + T('Cân bằng phản ứng này để mở trang.', 'Balance it to open this page.') + '</p>'))); box.appendChild(e); });
        else if (k === 'chip') { coach.list(box); if (!coach.noted().length) box.appendChild(el('p', 'fact', T('Khi bạn thử mãi chưa ra, Chip mách một mẹo rồi ghi lại ở đây để bạn xem lại.', 'When something will not work out, Chip gives you a tip and keeps it here for later.'))); }
        else { box.appendChild(el('p', 'fact', tx(X.MODEL))); box.appendChild(el('p', 'fact', T('Số mẫu, giá và tốc độ là luật chơi, không phải số đo. Hệ số cân bằng và lượng chất chuyển từ bình này sang bình kia thì đúng theo phương trình.', 'Samples, prices and speeds are rules of the game, not measurements. The balancing numbers, and how much passes from flask to flask, follow the real equations.'))); }
        s.appendChild(el('span', 'safe', tx(X.ADULT)));
    }
    $('bPause').onclick = pause; addEventListener('keydown', function (e) { if (e.key === 'Escape') { if ($('veil').hidden) pause(); else if (inRound || $('veil').querySelector('.round')) { if (!$('veil').querySelector('.big, .new')) resume(); } } });

    // ─── Time ────────────────────────────────────────────────────────────────
    function refresh() {
        var big = L.parts(Math.floor(state.samples), VI); set($('samples'), big[0] + (big[1] ? '<i>' + (VI ? ' ' : '') + big[1] + '</i>' : '')); set($('rate'), '<i>' + T('mẫu · ', 'samples · ') + '</i>+' + short(L.income(state)) + T('/giây', '/s')); set($('starBox'), '<span>' + SVG.star + '</span><b>' + state.stars + '</b>');
        if (tab === 'react' && !solving) showList(); if (tab === 'build') showBuild(); if (tab === 'lab') showLab(); if (tab === 'next') showNext(); showSide(); showTask();
        stage.shelf(L.IDS.filter(function (i) { return state.n[i]; })); tabs.react.classList.toggle('isNew', tab !== 'react' && state.task > 0 && L.IDS.some(function (i) { return !state.solved[i] && L.opened(state, i) && !L.needs(state, i); }));
    }
    function loop(now) {
        requestAnimationFrame(loop); if (document.hidden) { last = 0; return; } var dt = last ? Math.min(0.25, (now - last) / 1000) : 0; last = now; if (paused) return;
        L.step(state, dt); if (toastFor > 0 && (toastFor -= dt) <= 0) $('toast').hidden = true; if (howFor > 0) howFor -= dt; if (doneCard && (doneFor -= dt) <= 0) doneCard = null;
        if ((tick += dt) >= 0.2) { tick = 0; refresh(); } if ((saveIn -= dt) <= 0) { saveIn = 5; write(); }
    }
    document.addEventListener('visibilitychange', function () { if (document.hidden) { write(); returning = Date.now(); } else { stage.painted = false; back(); } }); addEventListener('pagehide', write);
    function back() { var gone = returning ? (Date.now() - returning) / 1000 : 0; returning = 0; if (gone < 120 || !L.income(state) || !$('veil').hidden) return; var a = L.away(state, gone); write(); var s = sheet(), h = Math.floor(a.seconds / 3600), m = Math.floor(a.seconds % 3600 / 60); s.appendChild(el('h2', '', T('Các bình vẫn chạy', 'The flasks kept going'))); s.appendChild(el('div', 'big', '+' + short(a.amount))); s.appendChild(el('p', 'sub', T('mẫu trong ', 'samples in ') + (h ? h + T(' giờ ', ' h ') : '') + (m ? m + T(' phút', ' min') : ''))); s.appendChild(el('p', 'fact', '<b>' + T('Bạn có biết? ', 'Did you know? ') + '</b>' + nextFact())); s.appendChild(button('cta', T('Vào bàn', 'To the bench'), resume)); }
    show(); back(); requestAnimationFrame(loop); G9K.ready();
    window.LabGame = { stage: stage, coach: coach, state: function () { return state; } };
});
