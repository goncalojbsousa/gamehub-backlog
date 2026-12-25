/** Chip Bắc Cầu · màn hình, thao tác xây và chạy thử. Luật và mô phỏng ở core.js, hình ở art.js. docs/nghiep-vu/112-chip-bac-cau.md */
// Bản lưu của người chơi tới trước (G9K.load, docs/nghiep-vu/100-ban-luu-toan-cuc.md), rồi game mới mở.
G9K.load({ old: 'g9k_bridge_builder', progress: Bridge.reached, show: function (state) { return Bridge.label(state, BridgeLevels.length); } }).then(function (saved) {
    'use strict';
    var B = Bridge, L = BridgeLevels, X = BridgeText, A = BridgeArt, S = BridgeSound, NOTES = GameNotes;
    var $ = function (id) { return document.getElementById(id); }, tx = function (p) { return T(p[0], p[1]); };
    var view = $('view'), c = view.getContext('2d'), field = $('field');
    function ico(d) { return '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg>'; }
    var ICO = { home: 'M4 11l8-7 8 7M6 10v10h12V10', undo: 'M9 7L4 12l5 5M4 12h10a6 6 0 010 8', erase: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5', mirror: 'M12 3v18M8 7l-5 5 5 5zM16 7l5 5-5 5z', plan: 'M4 20V6l5-2 6 2 5-2v14l-5 2-6-2zM9 4v14M15 6v14', play: 'M7 4l13 8-13 8z', stop: 'M6 6h12v12H6z', book: 'M12 6c-3-2-6-2-8-1v14c2-1 5-1 8 1 3-2 6-2 8-1V5c-2-1-5-1-8 1zM12 6v14', close: 'M6 6l12 12M18 6L6 18', lock: 'M6 11h12v9H6zM8 11V8a4 4 0 018 0v3' };
    var STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6l2.9 6 6.5.9-4.7 4.6 1.1 6.6-5.8-3.1-5.8 3.1 1.1-6.6L2.6 9.5l6.5-.9z"/></svg>';

    // ─── Lưu: MỘT đối tượng nhỏ, theo tài khoản khi đã đăng nhập ─────────────────
    var save = B.tidy(saved, L.map(function (l) { return l.id; }), Object.keys(NOTES.tips));
    function keep() { save.at = Date.now(); G9K.save(save, { progress: B.reached(save) }); }
    function rec(i) { var id = L[i].id; return save.lv[id] || (save.lv[id] = { s: 0, p: 0, c: 0, d: '' }); }
    function passed(i) { return !!(save.lv[L[i].id] && save.lv[L[i].id].s); }
    /** Mở sẵn hai màn sau màn chưa qua, để không ai kẹt lại. */
    function opened(i) { var gaps = 0; for (var k = 0; k < i; k++) if (!passed(k)) gaps++; return passed(i) || gaps < 3; }
    function learn(id) { if (window.G9K && G9K.learn) G9K.learn(id); }
    function tip(id) { if (NOTES.tips[id] && !save.tips[id]) { save.tips[id] = Date.now(); keep(); } learn(id); }

    // ─── Trạng thái ─────────────────────────────────────────────────────────
    var mode = 'home', at = 0, level = L[0], bars = [], past = [], mat = 'road', erase = false, mirror = true, plan = null, helped = false, open = false;
    var sim = null, slow = 0, ended = 0, flagUp = 0, drag = null, from = null, hand = 0, t = 0, creak = 0, puffs = [];
    var W = 0, H = 0, dpr = 1, v = { s: 40, ox: 0, oy: 0, pad: 1.3, X: function (x) { return v.ox + x * v.s; }, Y: function (y) { return v.oy - y * v.s; } }, hz = 0, bgSky = $('sky'), bgLand = $('land'), sharp = (navigator.deviceMemory || 8) <= 4 || (navigator.hardwareConcurrency || 8) <= 4 ? 1.5 : 2, dirty = true;
    var chip = new Image(); chip.src = 'chip.svg';

    // ─── Chip gợi ý khi kẹt (chip-coach.js) ─────────────────────────────────
    var coach = ChipCoach({ game: 'bridge-builder', notes: NOTES.tips, slot: $('coach'), quiet: function () { return mode !== 'build' || !$('veil').hidden || !!drag; }, onShow: function () { $('chipSays').hidden = true; }, onBook: function () { book(2); } });
    function hint(why) { return { note: why, say: function () { return tx(X.FAIL[why][2]); } }; }
    /** Đứng yên lâu mà còn chỗ nối chưa ai giữ thì Chip gợi một câu. */
    function idleHint() { coach.still(); if (mode !== 'build') return; if (!whole()) coach.wait('road-gap', 45, hint('road-gap')); else if (bare()) coach.wait('square-leans', 45, hint('square-leans')); }

    // ─── Khung nhìn ─────────────────────────────────────────────────────────
    function fit() {
        W = field.clientWidth; H = field.clientHeight; dpr = Math.min(2, window.devicePixelRatio || 1); dirty = true;
        view.width = Math.round(W * dpr); view.height = Math.round(H * dpr);
        var side = H < 520 && W > H * 1.25, wide = W >= 860 && H >= 520, top = 66, bottom = 146, right = 0, left = 0;
        if (mode === 'home') { top = wide ? 150 : side ? 60 : 120; bottom = wide ? 20 : side ? 6 : Math.min(H * 0.58, 400); right = wide ? 470 : side ? Math.min(430, W * 0.58) + 10 : 0; }
        else if (wide) { top = 90; bottom = 96; right = mode === 'after' ? 430 : 0; } else if (side) { top = 52; bottom = 6; right = mode === 'after' ? $('card').offsetWidth : 168; } else if (mode === 'after') bottom = Math.min(H - 190, $('card').offsetHeight + 4);
        var up = Math.max(1.7, level.high + 0.45), down = -level.water + 0.35, w = W - right - left, h = H - top - bottom;
        v.s = Math.min(w / (Math.max(level.gap, 3.6) + 2.3), h / (up + down), 104); v.pad = (w / v.s - level.gap) / 2; v.ox = left + (w - level.gap * v.s) / 2;
        v.oy = top + (h - (up + down) * v.s) * 0.6 + up * v.s; hz = Math.round(v.Y(level.water) - v.s * (H > W ? 1.15 : 0.8));
        [bgSky, bgLand].forEach(function (b) { b.width = view.width; b.height = view.height; });
        var cl = $('clouds'), n = level.scene; cl.style.color = n === 2 ? 'rgba(143,143,216,.3)' : n === 1 ? 'rgba(255,227,207,.8)' : 'rgba(255,255,255,.82)'; [].forEach.call(cl.children, function (e, i) { e.style.top = Math.max(4, hz * (0.2 + 0.16 * i)) + 'px'; });
        var k = bgSky.getContext('2d'); k.setTransform(dpr, 0, 0, dpr, 0, 0); A.sky(k, W, H, hz, level.scene); A.sea(k, W, H, hz, level.scene);
        k = bgLand.getContext('2d'); k.setTransform(dpr, 0, 0, dpr, 0, 0); A.banks(k, W, H, v, level); lower();
    }
    /** Máy yếu thì lớp chuyển động vẽ thưa điểm ảnh hơn; cảnh nền vẫn nét. */
    function lower() { dpr = Math.min(sharp, window.devicePixelRatio || 1); view.width = Math.round(W * dpr); view.height = Math.round(H * dpr); dirty = true; }
    addEventListener('resize', function () { fit(); hidePop(); });

    // ─── Xây ────────────────────────────────────────────────────────────────
    function dist(a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1]); }
    function twin(b) { return level.rise ? null : { m: b.m, x1: level.gap - b.x1, y1: b.y1, x2: level.gap - b.x2, y2: b.y2 }; }
    function find(b) { for (var i = 0; i < bars.length; i++) if (B.same(bars[i], b)) return i; return -1; }
    function snap() { past.push(bars.map(function (b) { return Object.assign({}, b); })); if (past.length > 60) past.shift(); }
    function changed() { rec(at).d = B.write(bars); keep(); paint(); idleHint(); }
    function mid(b) { return [v.X((b.x1 + b.x2) / 2), v.Y((b.y1 + b.y2) / 2)]; }
    function client(p) { var r = view.getBoundingClientRect(); return [p[0] + r.left, p[1] + r.top]; }
    function put(b) {
        var why = B.check(level, bars, b); if (why) { refuse(why); return false; }
        snap(); bars.push(b); pop(b); var w = mirror && twin(b);
        if (w && !B.same(w, b) && !B.check(level, bars, w)) { bars.push(w); pop(w); }
        S.play(b.m); hand = -1; changed(); return true;
    }
    function pop(b) { b.born = t; var p = client(mid(b)); FX.burst(p[0], p[1], b.m === 'wood' ? '#f0c288' : '#ffffff', 7); }
    function refuse(why) { S.play('no'); if (X.WHY[why]) toast(tx(X.WHY[why])); if (why === 'money') { $('bank').classList.remove('full'); void $('bank').offsetWidth; $('bank').classList.add('full'); } }
    function take(i) {
        var b = bars[i], w = mirror && twin(b); snap(); bars.splice(i, 1); var j = w ? find(w) : -1; if (j >= 0) bars.splice(j, 1);
        var p = client(mid(b)); FX.burst(p[0], p[1], '#ffd9cd', 8); S.play('erase'); changed();
    }
    function swap(i, m) {
        var b = bars[i], w = mirror && twin(b), j = w ? find(w) : -1, rest = bars.filter(function (_, k) { return k !== i && k !== j; }), n = [b].concat(j >= 0 && j !== i ? [bars[j]] : []).map(function (o) { return { m: m, x1: o.x1, y1: o.y1, x2: o.x2, y2: o.y2 }; });
        if (B.cost(rest) + B.cost(n) > level.budget) return refuse('money');
        snap(); bars = rest.concat(n); n.forEach(function (o) { o.born = t; }); S.play(m); changed();
    }
    function grid(px, py) { return [Math.round((px - v.ox) / v.s), Math.round((v.oy - py) / v.s)]; }
    function joints() { var all = level.anchors.slice(), seen = {}; all.forEach(function (a) { seen[a] = 1; }); bars.forEach(function (b) { [[b.x1, b.y1], [b.x2, b.y2]].forEach(function (p) { if (!seen[p]) { seen[p] = 1; all.push(p); } }); }); return all; }
    function near(list, px, py, r) { var best = null, d = r; list.forEach(function (p) { var k = Math.hypot(v.X(p[0]) - px, v.Y(p[1]) - py); if (k < d) { d = k; best = p; } }); return best; }
    function barAt(px, py, r) { var best = -1, d = r; bars.forEach(function (b, i) { var x1 = v.X(b.x1), y1 = v.Y(b.y1), dx = v.X(b.x2) - x1, dy = v.Y(b.y2) - y1, u = Math.max(0.12, Math.min(0.88, ((px - x1) * dx + (py - y1) * dy) / (dx * dx + dy * dy))), k = Math.hypot(px - x1 - u * dx, py - y1 - u * dy); if (k < d) { d = k; best = i; } }); return best; }
    /** Chấm lưới xây được gần ngón tay nhất trong tầm với của vật liệu đang chọn. */
    function reach(a, px, py) {
        var max = B.longest(level, mat) + 1e-6, best = null, d = 1e9, R = Math.ceil(max);
        for (var x = a[0] - R; x <= a[0] + R; x++) for (var y = a[1] - R; y <= a[1] + R; y++) {
            var n = dist(a, [x, y]); if (n < 0.5 || n > max || !B.open(level, x, y)) continue;
            var k = Math.hypot(v.X(x) - px, v.Y(y) - py); if (k < d) { d = k; best = [x, y]; }
        }
        return best;
    }
    function bar(a, b) { return { m: mat, x1: a[0], y1: a[1], x2: b[0], y2: b[1] }; }
    function spot(e) { var r = view.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
    view.addEventListener('pointerdown', function (e) {
        if (mode !== 'build' || drag) return; hidePop(); var p = spot(e), touch = e.pointerType !== 'mouse';
        if (e.button === 2) { var q = barAt(p[0], p[1], 16); if (q >= 0) take(q); return; }
        try { view.setPointerCapture(e.pointerId); } catch (x) { /* thử nghiệm tự động */ }
        if (erase) { drag = { id: e.pointerId, erase: true, p: p }; rub(p); return; }
        var n = near(joints(), p[0], p[1], Math.max(touch ? 25 : 18, v.s * 0.4));
        // đã chọn một khớp: chạm chỗ khác là nối tới đó
        if (from && !(n && n[0] === from[0] && n[1] === from[1])) { var g = grid(p[0], p[1]), to = n || g; if (dist(from, to) <= B.longest(level, mat) + 1e-6) { drag = { id: e.pointerId, a: from, p: p, start: p, touch: touch, moved: true, tap: true, to: to }; return; } from = null; }
        if (n) { drag = { id: e.pointerId, a: n, p: p, start: p, touch: touch, moved: false, to: null }; return; }
        var i = barAt(p[0], p[1], touch ? 20 : 12); from = null; if (i >= 0) showPop(i);
    });
    view.addEventListener('pointermove', function (e) {
        if (!drag) { if (mode === 'build' && e.pointerType === 'mouse') { var m = spot(e); view.style.cursor = erase ? (barAt(m[0], m[1], 14) >= 0 ? 'pointer' : 'default') : near(joints(), m[0], m[1], Math.max(18, v.s * 0.4)) ? 'crosshair' : barAt(m[0], m[1], 12) >= 0 ? 'pointer' : 'default'; } return; }
        if (e.pointerId !== drag.id) return; var p = spot(e); drag.p = p; if (drag.erase) return rub(p);
        if (Math.hypot(p[0] - drag.start[0], p[1] - drag.start[1]) > 10) drag.moved = true;
        if (drag.moved) { var to = reach(drag.a, p[0], p[1]); if (to && drag.to && (to[0] !== drag.to[0] || to[1] !== drag.to[1]) && navigator.vibrate) navigator.vibrate(4); drag.to = Math.hypot(p[0] - v.X(drag.a[0]), p[1] - v.Y(drag.a[1])) < v.s * 0.45 ? null : to; }
    });
    function up(e) {
        if (!drag || e.pointerId !== drag.id) return; var d = drag; drag = null; if (d.erase || e.type === 'pointercancel') return;
        if (d.moved && d.to) { var ok = put(bar(d.a, d.to)); from = ok && d.tap ? d.to : null; } else from = d.moved ? null : (from && from[0] === d.a[0] && from[1] === d.a[1] ? null : d.a);
    }
    view.addEventListener('pointerup', up); view.addEventListener('pointercancel', up); view.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    function rub(p) { var i = barAt(p[0], p[1], 15); if (i >= 0) take(i); }
    function undo() { if (mode !== 'build' || !past.length) return; bars = past.pop(); from = null; hidePop(); S.play('erase'); changed(); }

    // ─── Bảng nhỏ khi chạm một thanh ────────────────────────────────────────
    function hidePop() { $('pop').hidden = true; }
    function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; if (tag === 'button') e.type = 'button'; return e; }
    function showPop(i) {
        var b = bars[i], box = $('pop'), len = Math.hypot(b.x2 - b.x1, b.y2 - b.y1), p = mid(b); box.innerHTML = '';
        var line = el('p'); line.textContent = tx(X.MATS[b.m]) + ' · ' + num(Math.round(len * 20) / 10) + ' m · ' + B.cost([b]);
        if (b.last) { var q = el('span', b.last > 0 ? 'pull' : 'push'); q.textContent = ' · ' + (b.last > 0 ? T('kéo ', 'pull ') : T('nén ', 'push ')) + Math.min(100, Math.round(Math.abs(b.last) * 100)) + '%'; line.appendChild(q); }
        box.appendChild(line); var row = el('div'); box.appendChild(row);
        level.mats.forEach(function (m) { if (m === b.m || m === 'road' || b.m === 'road' || len > B.longest(level, m) + 1e-6) return; var k = el('button'); k.textContent = T('Đổi sang ', 'Use ') + tx(X.MATS[m]).toLowerCase(); k.onclick = function () { hidePop(); swap(i, m); }; row.appendChild(k); });
        var d = el('button', 'del', ico(ICO.erase)); d.setAttribute('aria-label', T('Gỡ thanh này', 'Remove this bar')); d.onclick = function () { hidePop(); take(i); }; row.appendChild(d);
        box.hidden = false; var w = box.offsetWidth, h = box.offsetHeight, y = p[1] - h - 18; if (y < 74) y = p[1] + 20; box.style.left = Math.max(8, Math.min(W - w - 8, p[0] - w / 2)) + 'px'; box.style.top = Math.min(H - h - 8, y) + 'px'; S.play('erase');
    }

    // ─── Chữ và nút ─────────────────────────────────────────────────────────
    var toastAt = 0; function toast(text) { $('toast').textContent = text; $('toast').hidden = false; toastAt = t + 2.4; }
    function say(text) { $('chipText').textContent = text; $('chipSays').hidden = !text; }
    $('chipX').onclick = function () { say(''); }; $('chipX').setAttribute('aria-label', T('Đóng', 'Close'));
    function tool(id, icon, name, press) { var b = $(id); b.innerHTML = ico(ICO[icon]) + '<span></span>'; b.lastChild.textContent = name; b.setAttribute('aria-label', name); b.title = name; b.onclick = press; return b; }
    tool('bUndo', 'undo', T('Lùi', 'Undo'), undo);
    tool('bErase', 'erase', T('Gỡ', 'Remove'), function () { erase = !erase; from = null; hidePop(); paint(); if (erase) toast(T('Chạm thanh muốn gỡ', 'Tap the bars to remove')); });
    tool('bMirror', 'mirror', T('Đối xứng', 'Mirror'), function () { mirror = !mirror; paint(); toast(mirror ? T('Đối xứng: xây một bên, bên kia tự có', 'Mirror on: build one side, get both') : T('Đã tắt đối xứng', 'Mirror off')); });
    tool('bPlan', 'plan', T('Bản vẽ', 'Plan'), showPlan);
    $('bHome').innerHTML = ico(ICO.home); $('bHome').setAttribute('aria-label', T('Chọn màn', 'All levels')); $('bHome').onclick = goHome;
    $('bRun').onclick = function () { if (mode === 'build') test(); else if (mode === 'run') back(); };
    $('legend').innerHTML = '<span><i class="a"></i>' + T('Kéo ← →', 'Pull ← →') + '</span><span><i class="b"></i>' + T('Nén → ←', 'Push → ←') + '</span>';
    var sound = FX.soundButton($('soundSlot'));
    function showPlan() { if (plan) plan = null; else { plan = B.parse(level.plan); if (!helped) { helped = true; toast(T('Bản vẽ mẫu: điểm lượt này bớt 100', 'Sample plan: 100 points less this round')); } } paint(); }
    function paint() {
        var cost = B.cost(bars), run = mode === 'run';
        $('levelName').textContent = (at + 1) + ' · ' + tx(X.LEVELS[level.id].name); $('cost').textContent = cost; $('budget').textContent = ' / ' + level.budget; $('bank').setAttribute('aria-label', T('Chi phí ', 'Cost ') + cost + ' / ' + level.budget);
        $('fill').style.width = Math.min(100, 100 * cost / level.budget) + '%'; $('mark').style.left = 100 * level.gold / level.budget + '%'; $('bank').classList.toggle('over', cost > level.gold);
        $('mats').innerHTML = ''; level.mats.forEach(function (m) {
            var b = el('button', 'mat', '<canvas width="104" height="32"></canvas>'), k = b.firstChild.getContext('2d'); k.scale(2, 2); A.bar(k, m, 5, 8, 47, 8, m === 'cable' ? 70 : 62, 0);
            b.appendChild(document.createTextNode(tx(X.MATS[m]) + ' ')); var s = el('small'); s.textContent = B.MATS[m].cost + T('/ô', '/sq'); b.appendChild(s); b.setAttribute('aria-pressed', String(m === mat && !erase)); b.setAttribute('data-mat', m);
            b.onclick = function () { mat = m; erase = false; hidePop(); S.play(m); paint(); }; $('mats').appendChild(b);
        });
        $('bUndo').disabled = !past.length; $('bErase').setAttribute('aria-pressed', String(erase)); $('bMirror').hidden = !!level.rise; $('bMirror').setAttribute('aria-pressed', String(mirror)); $('bPlan').setAttribute('aria-pressed', String(!!plan));
        $('dock').classList.toggle('quiet', mode !== 'build'); $('dock').hidden = mode === 'after'; $('play').classList.toggle('after', mode === 'after'); $('legend').hidden = !run;
        $('bRun').className = 'cta run' + (run ? ' stop' : ''); $('bRun').innerHTML = ico(run ? ICO.stop : ICO.play) + '<span></span>'; $('bRun').lastChild.textContent = run ? T('Dừng', 'Stop') : T('Chạy thử', 'Test');
    }

    // ─── Mở màn, chạy thử, kết thúc ─────────────────────────────────────────
    function closeRound() { if (open) { open = false; G9K.roundEnd(); } }
    function start(i, fresh) {
        closeRound(); at = i; level = L[i]; mode = 'build'; past = []; plan = null; helped = false; from = null; drag = null; erase = false; sim = null; ended = 0; flagUp = 0; puffs = [];
        var d = fresh ? '' : rec(i).d; bars = B.parse(d).filter(function (b, k, all) { return !B.check(level, all.slice(0, k), b); });
        // từ màn 2, mặt đường được lát sẵn để tay rảnh lo phần khung
        if (!bars.length && i) bars = B.parse(level.plan).filter(function (b) { return b.m === 'road' && b.y1 >= 0 && b.y2 >= 0; });
        mat = i ? level.mats[level.mats.length > 2 ? 2 : 1] : 'road'; if (level.id === 'slim' || level.id === 'grand') mat = 'steel'; hand = i < 3 && !passed(i) ? 0 : -1;
        $('home').hidden = true; $('card').hidden = true; $('play').hidden = false; hidePop(); $('soundSlot').appendChild(sound); say(tx(X.LEVELS[level.id].say)); fit(); paint();
        open = true; G9K.roundStart(); coach.good(); coach.hide(); idleHint();
    }
    function test() { hidePop(); from = null; drag = null; sim = B.Sim(level, bars); mode = 'run'; slow = 0; ended = 0; flagUp = 0; say(''); coach.still(); coach.hide(); S.play('horn'); paint(); }
    function back() { mode = 'build'; S.engine(false); mark(); sim = null; ended = 0; $('card').hidden = true; fit(); paint(); idleHint(); }
    function mark() { if (!sim) return; sim.bars.forEach(function (s) { if (s.i >= 0 && bars[s.i]) { bars[s.i].last = s.peak ? (s.peakF > 0 ? s.peak : -s.peak) : 0; bars[s.i].first = !!(sim.first && sim.first.i === s.i); } }); }
    function whole() { var q = ['0,0'], seen = { '0,0': 1 }, goal = level.gap + ',' + (level.rise || 0); while (q.length) { var n = q.pop(); if (n === goal) return true; bars.forEach(function (b) { if (b.m !== 'road') return; var a = b.x1 + ',' + b.y1, z = b.x2 + ',' + b.y2, o = a === n ? z : z === n ? a : ''; if (o && !seen[o]) { seen[o] = 1; q.push(o); } }); } return false; }
    /** Một chỗ nối trên đường không có gì ngoài đường giữ lại. */
    function bare() { return bars.some(function (b) { return b.m === 'road' && [[b.x1, b.y1], [b.x2, b.y2]].some(function (p) { return !level.anchors.some(function (a) { return a[0] === p[0] && a[1] === p[1]; }) && !bars.some(function (o) { return o.m !== 'road' && (o.x1 === p[0] && o.y1 === p[1] || o.x2 === p[0] && o.y2 === p[1]); }); }); }); }
    function reason() { var f = sim.first; if (!whole()) return 'road-gap'; if (sim.state === 'fall' && bare()) return 'square-leans'; if (!f) return sim.state === 'stuck' ? 'too-steep' : 'square-leans'; if (f.t < 1) return 'square-leans'; return f.pull ? 'pulled-apart' : f.slim ? 'long-bends' : 'pressed-down'; }
    function finish() {
        mode = 'after'; S.engine(false); mark(); var box = $('card'); box.innerHTML = ''; say(''); $('toast').hidden = true;
        if (sim.state === 'pass') won(box); else failed(box); box.hidden = false; box.scrollTop = 0; paint(); fit();
        var go = box.querySelector('.cta'); if (go) go.focus({ preventScroll: true });
    }
    function head(title, text) { var h = el('div', 'head', '<img src="chip.svg" alt="" width="62" height="62"><div><h2></h2><p></p></div>'); h.querySelector('h2').textContent = title; h.querySelector('p').textContent = text; return h; }
    function button(cls, text, press) { var b = el('button', cls); b.textContent = text; b.onclick = press; return b; }
    function failed(box) {
        var why = reason(), F = X.FAIL[why], m = sim.first ? tx(X.MATS[sim.first.m]).toLowerCase() : '';
        box.appendChild(head(tx(F[0]), tx(F[1]).replace('{m}', m))); tip(why); coach.miss(why, hint(why));
        var row = el('div', 'row'); if (!plan) row.appendChild(button('plain', T('Xem bản vẽ', 'See a plan'), function () { back(); showPlan(); })); row.appendChild(button('cta', T('Sửa cầu', 'Fix the bridge'), back)); box.appendChild(row);
    }
    function won(box) {
        var cost = B.cost(bars), g = B.grade(level, at + 1, cost, sim, helped), r = rec(at), best = r.p, first = !r.s, note = NOTES.found[X.LEVELS[level.id].note];
        r.s = Math.max(r.s, g.stars); r.p = Math.max(r.p, g.points); r.c = r.c ? Math.min(r.c, cost) : cost; keep(); learn(X.LEVELS[level.id].note); if (open) { open = false; G9K.roundEnd(g.points); }
        coach.good(); S.play('win'); FX.confetti();
        var top = head(g.stars === 3 ? T('Cầu tuyệt đẹp!', 'A beautiful bridge!') : T('Qua sông rồi!', 'Across the river!'), T('Thanh vất vả nhất làm việc ', 'The hardest working bar used ') + Math.round(g.worst * 100) + T('% sức.', '% of its strength.'));
        var pts = el('div', 'score', '<b></b><small></small>'); pts.firstChild.textContent = num(g.points); pts.lastChild.textContent = !first && g.points > best ? T('kỷ lục mới', 'new best') : T('điểm', 'points'); top.appendChild(pts); box.appendChild(top);
        var stars = el('div', 'stars'), ok = [true, !sim.broken, g.stars === 3]; X.STARS.forEach(function (s, i) { var d = el('div', ok[i] ? 'on' : '', STAR + '<span></span>'); d.lastChild.textContent = tx(s).replace('{n}', level.gold) + (i === 2 ? ' (' + T('bạn dùng ', 'you used ') + cost + ')' : ''); d.firstChild.style.animationDelay = 0.25 + i * 0.22 + 's'; stars.appendChild(d); if (ok[i]) setTimeout(function () { S.play('star', i); }, 450 + i * 220); }); box.appendChild(stars);
        box.appendChild(page(X.LEVELS[level.id].note, note));
        var row = el('div', 'row'); row.appendChild(button('plain', T('Xây lại', 'Build again'), function () { start(at); }));
        row.appendChild(at + 1 < L.length ? button('cta', T('Màn tiếp theo', 'Next level'), function () { start(at + 1); }) : button('cta', T('Chọn màn', 'All levels'), goHome)); box.appendChild(row);
    }
    function page(pic, n) { var e = el('article', 'page', (pic ? A.pic(pic) : '') + '<div><b></b><p></p></div>'); e.querySelector('b').textContent = tx(n.title); e.querySelector('p').textContent = tx(n.text); return e; }

    // ─── Màn chờ và sổ ──────────────────────────────────────────────────────
    function demo() { bars = B.parse(level.plan); sim = B.Sim(level, bars); }
    function goHome() {
        closeRound(); S.engine(false); coach.still(); coach.hide(); var next = 0; while (next < L.length - 1 && passed(next)) next++;
        mode = 'home'; at = next; level = L[Math.max(3, next)]; plan = null; demo(); $('play').hidden = true; $('card').hidden = true; $('home').hidden = false; hidePop();
        var box = $('home'); box.innerHTML = '<div class="logo"><h1></h1><p></p></div><div class="menu"></div>'; box.querySelector('h1').textContent = tx(X.TITLE); box.querySelector('p').textContent = tx(X.SUB); var menu = box.lastChild;
        var go = el('button', 'cta', ico(ICO.play) + '<span></span>'); go.lastChild.textContent = (next ? T('Chơi tiếp: màn ', 'Continue: level ') : T('Chơi màn ', 'Play level ')) + (next + 1); go.onclick = function () { start(next); }; menu.appendChild(go);
        X.PLACES.forEach(function (name, p) {
            var d = el('div', 'place p' + p, '<h3></h3><div class="cells"></div>'); d.firstChild.textContent = tx(name);
            for (var k = 0; k < 5; k++) (function (i) { var can = opened(i), b = el('button', 'cell' + (i === next ? ' next' : ''), can ? '<span>' + (i + 1) + '</span><i>' + [1, 2, 3].map(function (n) { return STAR.replace('<svg', '<svg class="' + (save.lv[L[i].id] && save.lv[L[i].id].s >= n ? 'on' : '') + '"'); }).join('') + '</i>' : ico(ICO.lock)); b.disabled = !can; b.setAttribute('aria-label', T('Màn ', 'Level ') + (i + 1) + ': ' + tx(X.LEVELS[L[i].id].name) + (can ? '' : T(', chưa mở', ', locked'))); b.onclick = function () { start(i); }; d.lastChild.appendChild(b); })(p * 5 + k);
            menu.appendChild(d);
        });
        var row = el('div', 'row'), bk = el('button', 'plain', '<span></span>'); bk.id = 'bBook'; bk.firstChild.textContent = T('Sổ cầu đường', 'Bridge notebook'); bk.onclick = function () { book(0); }; row.appendChild(bk); row.appendChild(sound); menu.appendChild(row); fit();
    }
    var BRIDGES = ['roofed', 'comb', 'stayed', 'hung', 'rail', 'dragon'];
    function book(tab) {
        var veil = $('veil'), sheet = el('div', 'sheet', '<div class="bookHead"><h2></h2></div>'); veil.innerHTML = ''; veil.appendChild(sheet); sheet.querySelector('h2').textContent = T('Sổ cầu đường', 'Bridge notebook');
        var x = el('button', 'round', ico(ICO.close)); x.setAttribute('aria-label', T('Đóng sổ', 'Close')); x.onclick = shut; sheet.firstChild.appendChild(x);
        var tabs = el('div', 'tabs'); [T('Vì sao cầu đứng vững', 'Why bridges stand'), T('Cầu có thật', 'Real bridges'), T('Chip mách', "Chip's tips")].forEach(function (n, i) { var b = button('', n, function () { book(i); }); b.setAttribute('aria-pressed', String(i === tab)); tabs.appendChild(b); }); sheet.appendChild(tabs);
        var list = el('div', 'entries'); sheet.appendChild(list);
        if (tab === 2) { var ids = Object.keys(save.tips).filter(function (k) { return NOTES.tips[k]; }).sort(function (a, b) { return save.tips[b] - save.tips[a]; }); ids.forEach(function (k) { var e = page('', NOTES.tips[k]); e.classList.add('tip'); e.setAttribute('data-note', k); list.appendChild(e); }); if (!ids.length) { var none = el('p', 'none'); none.textContent = T('Khi một cây cầu chưa vững, điều Chip mách sẽ nằm ở đây.', 'When a bridge gives way, what Chip explains is kept here.'); list.appendChild(none); } sheet.appendChild(coach.toggle('plain tipsOff')); }
        else L.forEach(function (l, i) { var id = X.LEVELS[l.id].note; if ((BRIDGES.indexOf(id) >= 0) !== (tab === 1)) return; var ok = passed(i), e = page(id, ok ? NOTES.found[id] : { title: NOTES.found[id].title, text: ['Mở ra khi xe qua được màn ' + (i + 1) + '.', 'Opens when you cross level ' + (i + 1) + '.'] }); if (!ok) e.classList.add('shut'); list.appendChild(e); });
        veil.hidden = false; x.focus({ preventScroll: true });
    }
    function shut() { $('veil').hidden = true; $('veil').innerHTML = ''; var b = $('bBook'); if (b && !$('home').hidden) b.focus({ preventScroll: true }); }
    $('veil').onclick = function (e) { if (e.target === $('veil')) shut(); };
    addEventListener('keydown', function (e) {
        if (e.key === 'Escape') { if (!$('veil').hidden) shut(); else { hidePop(); from = null; drag = null; } return; }
        if ($('play').hidden || mode === 'after' || e.ctrlKey && e.key !== 'z' || e.metaKey && e.key !== 'z' || e.altKey) return; var k = e.key.toLowerCase();
        if (k === ' ') { e.preventDefault(); if (!e.repeat) $('bRun').onclick(); } else if (mode === 'build') { if (k === 'z') undo(); else if (k === 'x') $('bErase').click(); else if (k === 'm' && !level.rise) $('bMirror').click(); else if (level.mats[+k - 1]) { mat = level.mats[+k - 1]; erase = false; paint(); } }
    });

    // ─── Vẽ mỗi khung hình ──────────────────────────────────────────────────
    function events() {
        sim.events.splice(0).forEach(function (e) {
            if (e.type === 'snap') { if (mode === 'home') return; var p = client([v.X(e.x), v.Y(e.y)]); FX.burst(p[0], p[1], e.m === 'wood' ? '#e8b170' : '#dfe6f3', 12); S.play('snap'); if (sim.broken === 1) { slow = 0.55; FX.shake(view); } }
            else { for (var i = 0; i < (e.big ? 16 : 5); i++) puffs.push({ x: v.X(e.x) + (Math.random() - 0.5) * v.s * 0.5, y: v.Y(level.water), vx: (Math.random() - 0.5) * 130, vy: -(e.big ? 190 : 90) * (0.4 + Math.random()), r: v.s * (0.04 + Math.random() * 0.07), a: 1 }); if (e.big && mode !== 'home') S.play('splash'); }
        });
    }
    function draw() {
        c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H); var n = level.scene, s = v.s;
        c.save(); A.channel(c, v, level, H); c.clip(); A.water(c, W, H, v.Y(level.water), hz, t, n); if (level.boat) A.boat(c, v, level, t); c.restore(); A.flag(c, v, level, flagUp, t);
        if (mode === 'build') build(); else crossing();
        c.save(); A.channel(c, v, level, H); c.clip(); A.fish(c, W, H, v.Y(level.water) + 8, t, n); A.front(c, W, H, v.Y(level.water), t, n); c.restore();
        c.fillStyle = '#ffffff'; puffs.forEach(function (p) { c.globalAlpha = Math.max(0, p.a) * 0.9; c.beginPath(); c.arc(p.x, p.y, p.r, 0, 7); c.fill(); }); c.globalAlpha = 1;
        if (sim && sim.state === 'fall' && sim.t - sim.at > 0.45) afloat();
        if (drag && drag.touch && drag.moved && !drag.erase) loupe();
    }
    /** Xe chìm nửa chừng, Chip nổi lên trong phao: không ai bị sao cả. */
    function afloat() { var w = sim.car.wheels[0], x = v.X(Math.max(0.8, Math.min(level.gap - 0.8, w.x))), y = v.Y(level.water) + Math.sin(t * 2.4) * 3, q = v.s * 0.95; c.save(); c.translate(x, y); c.rotate(Math.sin(t * 1.7) * 0.08); if (chip.width) c.drawImage(chip, -q / 2, -q * 1.02, q, q * chip.height / chip.width); c.beginPath(); c.ellipse(0, 0, q * 0.62, q * 0.2, 0, 0, 7); c.fillStyle = '#ff5a5f'; c.fill(); c.lineWidth = Math.max(1.5, q * 0.045); c.strokeStyle = A.INK; c.stroke(); c.fillStyle = '#fff'; [-0.42, 0, 0.42].forEach(function (k) { c.fillRect(q * k - q * 0.07, -q * 0.12, q * 0.14, q * 0.26); }); c.restore(); }
    function dots(list, r, fill) { c.fillStyle = fill; c.beginPath(); list.forEach(function (p) { var x = v.X(p[0]), y = v.Y(p[1]); c.moveTo(x + r, y); c.arc(x, y, r, 0, 7); }); c.fill(); }
    function build() {
        var s = v.s, free = [], x, y, max = B.longest(level, mat) + 1e-6, a = drag && !drag.erase ? drag.a : from;
        for (x = 0; x <= level.gap; x++) for (y = -level.low; y <= level.high; y++) if (B.open(level, x, y)) free.push([x, y]);
        if (level.boat) { var q = level.boat, bx = v.X(q[0]), by = v.Y(q[3]), bh = v.Y(level.water) - by; c.save(); A.box(c, bx + 3, by + (q[3] ? 3 : s * 0.3), (q[2] - q[0]) * s - 6, bh - (q[3] ? 3 : s * 0.3), 10); c.fillStyle = 'rgba(255,250,240,.2)'; c.fill(); c.setLineDash([9, 7]); c.lineWidth = 2; c.strokeStyle = 'rgba(255,255,255,.9)'; c.stroke(); c.restore(); }
        dots(free, Math.max(2.6, s * 0.055), 'rgba(30,27,75,.55)'); dots(free, Math.max(1.7, s * 0.036), 'rgba(255,255,255,.95)');
        if (a) { c.save(); c.beginPath(); c.arc(v.X(a[0]), v.Y(a[1]), max * s, 0, 7); c.fillStyle = 'rgba(255,255,255,.13)'; c.fill(); c.setLineDash([5, 7]); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 1.6; c.stroke(); c.restore(); dots(free.filter(function (p) { var d = dist(a, p); return d > 0.4 && d <= max; }), Math.max(3.6, s * 0.075), '#ffe27a'); }
        if (plan) plan.forEach(function (b) { if (find(b) < 0) A.bar(c, b.m, v.X(b.x1), v.Y(b.y1), v.X(b.x2), v.Y(b.y2), s, 0, { alpha: 0.42 + 0.12 * Math.sin(t * 3), dash: true, fill: '#ffffff' }); });
        ['cable', 'steel', 'wood', 'road'].forEach(function (m) { bars.forEach(function (b) { if (b.m !== m) return; var k = b.born ? Math.min(1, (t - b.born) / 0.22) : 1, mx = (b.x1 + b.x2) / 2, my = (b.y1 + b.y2) / 2, e = 0.55 + 0.45 * k + 0.12 * Math.sin(k * Math.PI), blink = b.first && Math.sin(t * 9) > 0; A.bar(c, b.m, v.X(mx + (b.x1 - mx) * e), v.Y(my + (b.y1 - my) * e), v.X(mx + (b.x2 - mx) * e), v.Y(my + (b.y2 - my) * e), s, (b.last || 0) * 0.8, { marks: !!b.last, fill: blink ? '#fff27a' : undefined }); }); });
        if (drag && drag.moved && drag.to) { var g = bar(drag.a, drag.to), bad = B.check(level, bars, g), w = mirror && twin(g); if (w && !bad && !B.same(w, g)) A.bar(c, g.m, v.X(w.x1), v.Y(w.y1), v.X(w.x2), v.Y(w.y2), s, 0, { alpha: 0.4 }); A.bar(c, g.m, v.X(g.x1), v.Y(g.y1), v.X(g.x2), v.Y(g.y2), s, 0, { alpha: 0.86, fill: bad ? '#ff8f7d' : undefined }); A.joint(c, v.X(g.x2), v.Y(g.y2), s, false); label(v.X((g.x1 + g.x2) / 2), v.Y((g.y1 + g.y2) / 2) - s * 0.42, (bad === 'money' ? T('vượt ', 'over ') : '+') + B.cost([g]), bad); }
        joints().forEach(function (p) { A.joint(c, v.X(p[0]), v.Y(p[1]), s, level.anchors.some(function (q) { return q[0] === p[0] && q[1] === p[1]; })); });
        if (a) { c.beginPath(); c.arc(v.X(a[0]), v.Y(a[1]), Math.max(9, s * 0.2) + Math.sin(t * 6) * 1.5, 0, 7); c.lineWidth = 3; c.strokeStyle = '#ffc52e'; c.stroke(); }
        parked(); if (hand >= 0 && !drag && !from) guide();
    }
    function label(x, y, text, bad) { c.font = "800 15px 'Baloo 2', system-ui"; c.textAlign = 'center'; var w = c.measureText(text).width + 16; A.box(c, x - w / 2, y - 12, w, 23, 11); c.fillStyle = bad ? '#c2330f' : A.INK; c.fill(); c.fillStyle = '#fff'; c.fillText(text, x, y + 5); }
    var idle = {}; function parked() { if (!idle[level.id]) idle[level.id] = B.Sim(level, []); A.car(c, v, idle[level.id], chip, 0); }
    /** Bàn tay chỉ cách kéo thanh đầu tiên. */
    function guide() {
        var b = at === 0 ? { x1: 0, y1: 0, x2: 2, y2: 0 } : B.parse(level.plan).filter(function (o) { return o.m === 'wood' && find(o) < 0; })[0]; if (!b) return; hand = (t % 2.6) / 2.6; var k = Math.min(1, Math.max(0, (hand - 0.15) / 0.55)); k = k * k * (3 - 2 * k); var x = v.X(b.x1 + (b.x2 - b.x1) * k), y = v.Y(b.y1 + (b.y2 - b.y1) * k), z = Math.max(26, v.s * 0.5), al = Math.min(1, hand * 8, (1 - hand) * 5);
        A.bar(c, b.m || 'road', v.X(b.x1), v.Y(b.y1), x + 0.01, y, v.s, 0, { alpha: 0.5 * al }); c.save(); c.globalAlpha = al; c.translate(x, y); c.scale(z / 24, z / 24); c.rotate(-0.25); c.beginPath(); c.moveTo(-2.6, 3); c.arc(0, 2, 2.6, Math.PI, 0); c.lineTo(2.6, 10); c.quadraticCurveTo(10, 9.5, 11, 13); c.quadraticCurveTo(11.5, 21, 6, 25); c.lineTo(-3, 25); c.quadraticCurveTo(-9, 19, -9.5, 14.5); c.quadraticCurveTo(-7, 12, -2.6, 16); c.closePath(); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 1.7; c.strokeStyle = A.INK; c.lineJoin = 'round'; c.stroke(); c.restore();
    }
    function crossing() {
        var N = sim.nodes, s = v.s;
        ['cable', 'steel', 'wood', 'road'].forEach(function (m) { sim.bars.forEach(function (b) { if (b.m !== m || b.gone) return; var p = N[b.a], q = N[b.b], d = Math.hypot(p.x - q.x, p.y - q.y), sag = m === 'cable' && !b.loose && d < b.L ? Math.sqrt(Math.max(0, b.L * b.L - d * d)) * s * 0.55 : 0; A.bar(c, m, v.X(p.x), v.Y(p.y), v.X(q.x), v.Y(q.y), s, b.loose ? 0 : b.load, { marks: !b.loose && mode !== 'home', slack: sag * (q.x > p.x ? 1 : -1) }); }); });
        N.forEach(function (p, i) { if (i < sim.solid) A.joint(c, v.X(p.x), v.Y(p.y), s, p.fix); }); A.car(c, v, sim, chip, t);
    }
    /** Kính lúp phía trên ngón tay, để ngón tay không che chỗ đang nối. */
    function loupe() { var p = drag.p, r = 56, x = Math.max(r + 6, Math.min(W - r - 6, p[0])), y = p[1] - 116; if (y < r + 66) { y = p[1]; x = p[0] > W / 2 ? p[0] - 120 : p[0] + 120; } var z = 1.7, w = r / z, sx = Math.max(0, Math.min(W - 2 * w, p[0] - w)), sy = Math.max(0, Math.min(H - 2 * w, p[1] - w)); c.save(); c.beginPath(); c.arc(x, y, r, 0, 7); c.clip(); [bgSky, bgLand, view].forEach(function (b) { var q = b.width / W; c.drawImage(b, sx * q, sy * q, 2 * w * q, 2 * w * q, x - r, y - r, 2 * r, 2 * r); }); c.restore(); c.beginPath(); c.arc(x, y, r, 0, 7); c.lineWidth = 6; c.strokeStyle = A.INK; c.stroke(); c.lineWidth = 3; c.strokeStyle = '#fffaf0'; c.stroke(); }

    var last = 0, debt = 0, drawn = 0, slowness = 0, lowered = 0;
    function frame(now) {
        requestAnimationFrame(frame); var dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; if (document.hidden) return; t += dt; if (t > toastAt && !$('toast').hidden) $('toast').hidden = true;
        if (sim && mode !== 'build') {
            if (sim.solid === undefined) sim.solid = sim.nodes.length;
            if (slow > 0) slow -= dt; debt += dt * (slow > 0 ? 0.22 : 1); var steps = 0; while (debt > 1 / 60 && steps < 4) { sim.step(); debt -= 1 / 60; steps++; } if (steps === 4) debt = 0; events();
            if (mode === 'run') {
                S.engine(sim.drive && sim.state === 'run', level.car !== 'mini'); var hot = sim.bars.reduce(function (m, b) { return b.gone || b.loose ? m : Math.max(m, Math.abs(b.load)); }, 0); if (hot > 0.86 && t > creak) { creak = t + 0.5; S.play('creak'); }
                if (sim.state !== 'run') { ended += dt; if (sim.state === 'pass') flagUp = Math.min(1, flagUp + dt * 1.8); if (ended > (sim.state === 'fall' ? 1.5 : 0.9)) finish(); }
            } else if (mode === 'home' && sim.state !== 'run' && sim.t - sim.at > 1.4) sim = B.Sim(level, bars);
        }
        puffs = puffs.filter(function (p) { p.vy += 520 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a -= dt * 1.1; return p.a > 0; });
        // đang xây mà không ai kéo gì: cảnh chỉ cần động nhẹ, đỡ nóng máy
        if (dt > 0) { slowness += ((dt > 0.024 ? 1 : 0) - slowness) * 0.04; if (slowness > 0.6 && sharp > 1 && t - lowered > 1.5) { sharp = sharp > 1.5 ? 1.5 : 1; lowered = t; slowness = 0; lower(); } }
        if (mode === 'home' && !dirty && t - drawn < 0.03) return;
        if (mode === 'build' && !drag && !dirty && t - drawn < 0.045 && !puffs.length && hand < 0) return; drawn = t; dirty = false; draw();
    }
    document.title = tx(X.TITLE); goHome(); requestAnimationFrame(function (n) { last = n; G9K.ready(); frame(n); });
    // Cho test tự động: đọc trạng thái, không sửa gì.
    window.BridgeGame = { state: function () { return { mode: mode, at: at, bars: B.write(bars), cost: B.cost(bars), sim: sim && sim.state, helped: helped, open: open }; }, point: function (x, y) { return client([v.X(x), v.Y(y)]); } };
});
