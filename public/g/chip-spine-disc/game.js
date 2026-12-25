/** Chip tìm hiểu Thoát Vị: màn hình, thao tác, lượt chơi. Luật ở core.js, hình ở art.js, chữ ở locales/ và notes.js. */
(function () {
    'use strict';
    var C = window.SpineCore, A = window.SpineArt, N = window.SpineNotes, LANG = window.G9K_LANG || 'en', X = null, kept = null, coach = null;
    var $ = function (id) { return document.getElementById(id); }, field = $('field'), scene = $('scene'), disc = $('disc'), veil = $('veil');
    var ICON = { pause: 'M8 5v14M16 5v14', close: 'M6 6l12 12M18 6L6 18', sit: 'M7 3.5v0M7 7v7h7v6M4 10v11', walk: 'M13 3.5v0M12 7l-1 6 4 3 1 5M11 13l-3 7M12 8l4 3M12 8l-4 3' };
    var STAR = 'M12 2.6l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.2 1.2-6.5L2.5 9.5l6.6-.9z';

    function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; if (tag === 'button') e.type = 'button'; return e; }
    function icon(d) { var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', d); s.appendChild(p); return s; }
    function button(cls, text, fn) { var b = el('button', cls, text); b.onclick = function () { FX.sound('tap'); fn(); }; return b; }
    function num(n) { try { return Math.round(n).toLocaleString(LANG); } catch (e) { return String(Math.round(n)); } }
    function fill(text, v) { return text.replace('{0}', v); }
    function stars(n, big) { var s = el('span', (big ? 'big ' : '') + 'stars'); s.setAttribute('role', 'img'); s.setAttribute('aria-label', n + ' / 3'); for (var i = 0; i < 3; i++) { var v = icon(STAR); if (i < n) v.setAttribute('class', 'on'); s.appendChild(v); } return s; }
    function grade(ease) { return ease >= 75 ? 'g3' : ease >= 35 ? 'g2' : 'g1'; }
    /** Vẽ trên canvas nét theo màn hình; cỡ lấy từ CSS. */
    function pen(c, w, h) { var d = Math.min(2, window.devicePixelRatio || 1), W = Math.round(w * d), H = Math.round(h * d); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } var g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h); return g; }

    // ─── Trạng thái ──────────────────────────────────────────────────────────
    var s = null, c = null, phase = 'home', inRound = false, paused = false, time = 0, input = null, result = null, fresh = [], play = null;
    var pose = A.mix(A.POSE.stand, A.POSE.stand, 0), goal = pose, who = 'na', at = 'street', crate = 0;
    var view = { load: 0.2, water: 100, flex: 0, flow: 0 }, want = { load: 0.2, water: 100, flex: 0 };
    var box = { W: 0, H: 0, lw: 0, lh: 0 };
    /** Thanh sức ép: căn bậc hai để thấy rõ cả lúc nằm lẫn lúc nhấc đồ. */
    function gauge(rel) { return Math.sqrt(rel / 460); }
    function flexOf(name) { return { hunch: 0.9, bend: 0.8, round: 1, far: 0.1, lean: -0.35 }[name] || 0; }
    function aim(name, rel) { goal = A.POSE[name]; want.flex = flexOf(name); want.load = gauge(rel === undefined ? C.rel(name === 'round' ? 'round' : name) : rel); }

    function layout() {
        var W = field.clientWidth, H = field.clientHeight, wide = W > H * 1.12, roomy = W >= 860 && H >= 600, short = H < 610;
        field.classList.toggle('wide', wide); field.classList.toggle('roomy', roomy && wide); field.classList.toggle('short', short);
        field.style.setProperty('--side', wide ? Math.round(Math.max(340, Math.min(620, W * 0.46))) + 'px' : '');
        field.style.setProperty('--lens', Math.round(wide ? Math.max(80, Math.min(270, H * 0.27)) : Math.max(94, Math.min(170, H * 0.165))) + 'px');
        field.style.setProperty('--opts', Math.round(wide ? Math.max(120, Math.min(260, H * 0.29)) : Math.max(124, Math.min(186, H * 0.2))) + 'px');
        var a = scene.parentNode; box.W = a.clientWidth; box.H = a.clientHeight; box.lw = disc.clientWidth; box.lh = disc.clientHeight;
        if (c) { [].forEach.call($('opts').querySelectorAll('canvas'), thumb); }
    }
    function thumb(v) { if (v.clientWidth) A.card(pen(v, v.clientWidth, v.clientHeight), v.clientWidth, v.clientHeight, v.dataset.pose, who, 0); }

    // ─── Vẽ mỗi khung hình ───────────────────────────────────────────────────
    var last = 0;
    function frame(ts) {
        var dt = Math.min(0.05, (ts - last) / 1000 || 0); last = ts; requestAnimationFrame(frame); if (paused || document.hidden) return; time += dt;
        var k = 1 - Math.exp(-dt * 7); pose = A.mix(pose, goal, k); view.load += (want.load - view.load) * k; view.flex += (want.flex - view.flex) * k;
        var before = view.water, slow = 1 - Math.exp(-dt * 2.4); view.water += (want.water - view.water) * slow; view.flow += (Math.max(-1, Math.min(1, (want.water - before) / 14)) - view.flow) * k;
        step(dt); draw(); lab(dt);
    }
    /** Nền chỉ có mây trôi và sao nhấp nháy: vẽ lại tám lần mỗi giây là đủ, máy yếu đỡ nặng. */
    var far = document.createElement('canvas'), farKey = '', farAt = 0;
    function backdrop(g, W, H, floor, u, shift) {
        var key = [W, H, at, shift, u].join(); if (key !== farKey || time - farAt > 0.12) { farKey = key; farAt = time; var q = pen(far, W, H); q.save(); q.translate(shift, 0); A.place(q, W + Math.abs(shift) * 5, H, floor, u, at, time); q.restore(); }
        g.drawImage(far, 0, 0, W, H);
    }
    function draw() {
        var W = box.W, H = box.H; if (!W || !H) return; var home = phase === 'home', side = home && W > 900, u = Math.min((H - (home ? 60 : 66)) / 112, W / 150) * (home && !side ? 0.62 : 1), g = pen(scene, W, H), floor = home && !side ? H * 0.42 : H - Math.max(14, 13 * u), x = side ? W * 0.3 : W / 2;
        backdrop(g, W, H, floor, u, side ? x - W / 2 : 0);
        g.fillStyle = 'rgba(43,58,85,.13)'; g.beginPath(); g.ellipse(x, floor + u, 38 * u, 4.4 * u, 0, 0, 7); g.fill();
        A.props(g, x, floor, u, pose, who, at); A.person(g, x, floor, u, pose, who, { t: time, box: crate, spot: 1 }); A.desk(g, x, floor, u, pose, at);
        if (box.lw && phase !== 'home') { A.spine(pen(disc, box.lw, box.lh), box.lw, box.lh, { load: view.load, water: view.water, flex: view.flex, flow: view.flow, t: time }); bars(); }
    }
    function bars() {
        var p = document.querySelector('.press u'), w = document.querySelector('.wet u'); p.style.width = Math.min(100, view.load * 100) + '%'; p.style.setProperty('--full', 100 / Math.max(0.05, view.load) + '%'); w.style.width = view.water + '%';
        var v = $('vWet'), t = num(view.water) + '%'; if (v.textContent !== t) v.textContent = t;
    }

    // ─── Một việc trong ngày ─────────────────────────────────────────────────
    function shuffled(list) { return window.shuffle(list.slice()); }
    function begin(day) {
        leave(); s = C.create(day, C.dayOf(Date.now())); inRound = true; fresh = []; kept.plays++; G9K.roundStart(); closeVeil(); field.classList.remove('home'); $('top').hidden = $('lens').hidden = $('panel').hidden = false;
        $('name').textContent = X.days[day]; view.water = want.water = 100; task(); layout(); if (day === 0 && !kept.done[0]) meet('disc-cushion');
    }
    function leave() { if (inRound) { inRound = false; G9K.roundEnd(); } if (coach) { coach.still(); coach.hide(); coach.good(); } }
    function dots() { var d = $('dots'); d.textContent = ''; s.list.forEach(function (id, i) { d.appendChild(el('i', i < s.log.length ? grade(s.log[i]) : i === s.i ? 'now' : '')); }); }
    function task() {
        c = C.now(s); phase = 'choose'; result = null; play = null; who = c.who; at = c.at; crate = 0; var o = $('opts'), go = $('bGo'); o.textContent = ''; o.className = 'opts'; go.className = 'cta off'; $('how').className = 'how'; $('vPress').textContent = ''; dots();
        $('ask').textContent = X.cases[s.list[s.i]];
        if (c.kind === 'pose') {
            aim('stand'); $('how').textContent = X.ui.pose;
            shuffled(c.opts).forEach(function (name) { var b = el('button', 'pick'), v = el('canvas'); v.dataset.pose = name; b.dataset.pose = name; b.appendChild(v); b.appendChild(el('span', '', X.pose[name])); b.onclick = function () { choose(name); }; o.appendChild(b); thumb(v); });
        } else if (c.kind === 'lift') {
            input = { knees: 0.15, near: 0.15 }; crate = 1; $('how').textContent = X.ui.lift; o.classList.add('line');
            ['knees', 'near'].forEach(function (k) { var l = el('label', 'slide'), r = el('input'); l.appendChild(el('span', '', X.ui[k])); r.type = 'range'; r.min = 0; r.max = 100; r.step = 1; r.value = 15; r.id = 'r-' + k; r.oninput = function () { input[k] = r.value / 100; bendTo(k); if (coach) coach.still(); }; l.appendChild(r); o.appendChild(l); });
            bendTo('knees'); go.className = 'cta'; go.textContent = X.ui.liftGo; go.onclick = function () { choose(input); };
        } else {
            input = []; aim('sit'); o.classList.add('line'); var row = el('div', 'cells'); row.style.setProperty('--n', c.cells > 8 ? 6 : 4); o.appendChild(row);
            for (var i = 0; i < c.cells; i++) (function (i) { var b = el('button'); b.onclick = function () { if (phase !== 'choose') return; var n = input.indexOf(i); if (n >= 0) input.splice(n, 1); else if (input.length < c.breaks) input.push(i); else { FX.shake($('how')); return; } FX.sound('tap'); if (coach) coach.still(); cells(); }; row.appendChild(b); })(i);
            cells(); go.className = 'cta'; go.textContent = X.ui.restGo; go.onclick = function () { choose(input.slice()); };
        }
        if (coach) coach.wait('wait', 30, { note: '', say: function () { return X.hints.wait; } });
    }
    function cells() {
        [].forEach.call($('opts').querySelectorAll('.cells button'), function (b, i) { var on = input.indexOf(i) >= 0; if (b.getAttribute('aria-pressed') === String(on)) return; b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', (i + 1) + '. ' + (on ? X.ui.walkCell : X.ui.sitCell)); b.textContent = ''; b.appendChild(icon(on ? ICON.walk : ICON.sit)); });
        $('how').textContent = fill(X.ui.rest, num(c.breaks - input.length)); aim(input.length ? 'walk' : 'sit');
    }
    /** Người đổi dáng theo thanh trượt; đĩa đệm ép theo số nội suy giữa hai lần đo. */
    function bendTo(k) {
        if (k === 'knees') { goal = A.mix(A.POSE.round, A.POSE.knees, input.knees); want.flex = 1 - 0.8 * input.knees; want.load = gauge(460 - 120 * input.knees); }
        else { goal = A.mix(A.POSE.far, A.POSE.near, input.near); want.flex = 0.1; want.load = gauge(360 - 140 * input.near); }
    }
    function choose(value) {
        if (phase !== 'choose' || !inRound || paused) return; var id = s.list[s.i], was = Math.round(s.water); input = value; result = C.play(s, value); if (!result) return; phase = 'act'; if (coach) { coach.still(); coach.hide(); }
        FX.sound('tap'); [].forEach.call($('opts').querySelectorAll('button, input'), function (b) { b.disabled = true; }); $('bGo').className = 'cta off'; want.water = result.water; $('how').textContent = ''; play = { t: 0, long: c.kind === 'lift' ? 2.3 : c.kind === 'rest' ? 2.2 : 1.35, id: id, was: was };
        if (c.kind === 'pose') { aim(value); $('vPress').textContent = num(C.rel(value)); [].forEach.call($('opts').children, function (b) { b.classList.toggle('mine', b.dataset.pose === value); }); }
        if (c.kind === 'lift') bendTo('knees');
    }
    /** Trong lúc nhân vật làm việc đó; đi theo đồng hồ của trò chơi. */
    function step(dt) {
        if (phase !== 'act' || !play) return; play.t += dt;
        if (c.kind === 'lift') bendTo(play.t < 1 ? 'knees' : 'near');
        if (c.kind === 'rest') { var i = Math.min(c.cells - 1, Math.floor(play.t / play.long * c.cells)); aim(input.indexOf(i) >= 0 ? 'walk' : 'sit'); }
        if (play.t >= play.long) done();
    }
    function done() {
        var r = result, how = $('how'), best = r.ease >= 99; phase = 'told'; dots();
        if (c.kind === 'pose') {
            var light = C.bestInput(c); [].forEach.call($('opts').children, function (b) { b.appendChild(el('em', '', num(C.rel(b.dataset.pose)))); b.classList.toggle('light', b.dataset.pose === light); });
            how.textContent = best ? (c.night ? X.ui.wNight : X.ui.wGood) : fill(X.ui.wOther, X.pose[light]);
        } else if (c.kind === 'lift') { $('vPress').textContent = input.knees === 1 ? num(340) : ''; how.textContent = X.ui.wLift; }
        else { $('vPress').textContent = num(C.rel('sit')); how.textContent = fill(X.ui.wRest, num(C.longest(c.cells, input))); }
        how.className = 'how' + (r.ease >= 75 ? ' good' : ''); learnFrom(input);
        var q = scene.getBoundingClientRect(); FX.float(q.left + q.width / 2, q.top + q.height * 0.34, '+' + num(r.pts), c.at === 'night' ? '#ffe3a1' : '#5a4fd0'); FX.sound(r.ease >= 75 ? 'good' : r.worst ? 'bad' : 'drop'); if (r.ease >= 75) FX.burst(q.left + q.width / 2, q.top + q.height * 0.45, '#7a6ff0', 12);
        var go = $('bGo'); go.className = 'cta'; go.textContent = C.now(s) ? X.ui.next : X.ui.end; go.onclick = function () { if (phase !== 'told') return; FX.sound('tap'); if (C.now(s)) task(); else finish(); };
        if (r.worst && coach) { var kind = c.kind === 'pose' ? (input === 'bend' ? 'bend' : 'hunch') : c.kind; coach.miss(kind, { note: { bend: 'tip-bend', hunch: 'tip-sit', lift: 'tip-lift', rest: 'tip-rest' }[kind], say: function () { return X.hints[kind]; } }); } else if (coach && r.ease >= 75) coach.good();
    }

    // ─── Sổ tay ──────────────────────────────────────────────────────────────
    function meet(id) { G9K.learn(id); if (kept.met[id]) return; kept.met[id] = 1; fresh.push(id); save(); }
    function learnFrom(v) {
        if (c.kind === 'lift') meet(kept.met['lift-knees'] ? 'hold-close' : 'lift-knees'); else if (c.kind === 'rest') meet('move');
        else if (v === 'lie') { meet('sponge'); if (c.night && s.day > 0) meet('height'); } else if (c.opts.indexOf('sit') >= 0 && c.opts.indexOf('hunch') >= 0) meet(!kept.met['disc-ring'] ? 'disc-ring' : !kept.met['disc-gel'] ? 'disc-gel' : 'sitting');
    }
    function note(id) { var n = N.found[id] || N.tips[id], i = LANG === 'vi' ? 0 : 1, o = X.notes && X.notes[id]; return { title: o ? o[0] : n.title[i], text: o ? o[1] : n.text[i], care: !!n.care }; }
    function entry(id, open) {
        var e = el('div', 'entry' + (open ? '' : ' off')), n = note(id); e.dataset.note = id; if (open && id === 'herniation') { var v = el('canvas'); e.appendChild(v); requestAnimationFrame(function () { if (v.clientWidth) A.spine(pen(v, v.clientWidth, v.clientHeight), v.clientWidth, v.clientHeight, { load: 0.35, water: 80, flex: 0.2, flow: 0, t: 0, bulge: 1 }); }); }
        e.appendChild(el('b', '', n.title)); e.appendChild(el('p', '', open ? n.text : X.ui.locked)); if (open && n.care) e.appendChild(el('p', '', X.ui.safe)); return e;
    }
    function book(back, tab) {
        // Hai mục sức khoẻ luôn mở: không ai phải chơi mới đọc được khi nào cần đi khám.
        var free = { herniation: 1, 'see-doctor': 1, 'one-person': 1 };
        sheet(function (b) {
            head(b, X.ui.book, back); var t = el('div', 'two'); [['found', X.ui.book], ['tips', X.ui.tips]].forEach(function (r) { var q = button('plain', r[1], function () { book(back, r[0]); }); q.setAttribute('aria-pressed', (tab || 'found') === r[0]); t.appendChild(q); }); b.appendChild(t);
            if (tab === 'tips') { var got = coach ? coach.noted() : []; Object.keys(N.tips).forEach(function (id) { b.appendChild(entry(id, got.indexOf(id) >= 0)); }); }
            else { Object.keys(N.found).forEach(function (id) { b.appendChild(entry(id, !!(kept.met[id] || free[id]))); }); Object.keys(free).forEach(function (id) { if (!kept.met[id]) { G9K.learn(id); kept.met[id] = 1; } }); save(); }
            b.appendChild(el('p', 'fine', X.ui.about));
        });
    }

    // ─── Trang ───────────────────────────────────────────────────────────────
    function closeVeil() { veil.hidden = true; veil.textContent = ''; veil.className = 'veil'; press = null; }
    function sheet(make, cls) { closeVeil(); veil.className = 'veil' + (cls ? ' ' + cls : ''); var b = el('div', 'sheet'); b.tabIndex = -1; veil.appendChild(b); veil.hidden = false; make(b); b.focus({ preventScroll: true }); return b; }
    function head(b, text, back) { var h = el('div', 'head'), x = button('round', '', back); x.appendChild(icon(ICON.close)); x.setAttribute('aria-label', X.ui.close); h.appendChild(el('h1', '', text)); h.appendChild(x); b.appendChild(h); }
    function home() {
        leave(); phase = 'home'; paused = false; c = null; who = 'na'; at = 'street'; crate = 0; aim('stand'); field.classList.add('home'); $('top').hidden = $('lens').hidden = $('panel').hidden = true; layout();
        var n = C.next(kept); sheet(function (b) {
            var h = el('div', 'hello'), p = el('span', 'pic'), w = el('div'); h.appendChild(p); w.appendChild(el('h1', '', X.ui.title)); w.appendChild(el('p', 'sub', X.ui.sub)); h.appendChild(w); b.appendChild(h); Chip('draw', p, 'wave');
            var go = button('cta start-day', X.ui.start, function () { begin(n); }); go.appendChild(el('small', '', X.days[n])); b.appendChild(go);
            var t = el('div', 'two'); t.appendChild(button('plain b-review', X.ui.review, function () { review(function () { begin(n); }, home); })); t.appendChild(button('plain b-book', X.ui.book, function () { book(home); })); b.appendChild(t); b.appendChild(button('plain wide1 b-days', X.ui.days, days)); b.appendChild(el('p', 'fine safe', X.ui.safe));
        }, 'start');
    }
    function days() {
        sheet(function (b) {
            head(b, X.ui.days, home); var l = el('div', 'list'); X.days.forEach(function (name, i) {
                var d = button('day', '', function () { begin(i); }), v = el('canvas'), w = el('span'), open = C.open(kept, i), first = C.CASES[i < 4 ? C.DAYS[i][0] : 'drive']; d.disabled = !open; d.appendChild(v); w.appendChild(el('b', '', name)); if (kept.best[i]) w.appendChild(el('small', '', X.ui.best + ': ' + num(kept.best[i]))); d.appendChild(w); d.appendChild(stars(kept.stars[i])); l.appendChild(d);
                var g = pen(v, 62, 62), f = first.who; g.fillStyle = A.SKY[first.at][0]; g.fillRect(0, 0, 62, 62); A.person(g, 30, 122, 1.18, A.POSE.stand, f, { t: 0 });
            }); b.appendChild(l);
        });
    }
    // Ôn trước: ấn thử lên đĩa đệm, bảng số đo, ba điều nhớ.
    var press = null;
    function lab(dt) { if (!press) return; var v = press.v; if (!v.isConnected) { press = null; return; } if (!v.clientWidth) return; press.now += (press.to - press.now) * (1 - Math.exp(-dt * 8)); press.wet += ((100 - press.to * 62) - press.wet) * (1 - Math.exp(-dt * 1.6)); A.spine(pen(v, v.clientWidth, v.clientHeight), v.clientWidth, v.clientHeight, { load: press.now, water: press.wet, flex: 0, flow: Math.max(-1, Math.min(1, ((100 - press.to * 62) - press.wet) / 14)), t: time }); }
    function review(go, back) {
        paused = false; sheet(function (b) {
            head(b, X.ui.review, back); var l = el('div', 'lab'), v = el('canvas'), s1 = el('label', 'slide'), r = el('input'); l.appendChild(v); s1.appendChild(el('span', '', X.ui.tryIt)); r.type = 'range'; r.min = 0; r.max = 100; r.value = 10; r.id = 'r-press'; r.oninput = function () { press.to = r.value / 100; }; s1.appendChild(r); l.appendChild(s1); b.appendChild(l); press = { v: v, to: 0.1, now: 0.1, wet: 94 };
            ['disc-ring', 'disc-gel', 'sponge'].forEach(function (id) { b.appendChild(entry(id, true)); meet(id); });
            b.appendChild(el('h2', '', X.ui.press + ' (' + X.ui.base + ')')); var t = el('div', 'bars'); ['lie', 'lean', 'sit', 'stand', 'hunch', 'bend'].forEach(function (p) { var d = el('div'), k = el('span', 'bar'), u = el('u'); d.appendChild(el('span', '', X.pose[p])); u.style.width = C.rel(p) / 2.2 + '%'; k.appendChild(u); d.appendChild(k); d.appendChild(el('b', '', num(C.rel(p)))); t.appendChild(d); }); b.appendChild(t); b.appendChild(el('p', 'fine', X.ui.about));
            b.appendChild(el('h2', '', X.ui.three)); var h = el('ol', 'habits'); [X.ui.h1, X.ui.h2, X.ui.h3].forEach(function (x, i) { var li = el('li'); li.appendChild(el('i', '', num(i + 1))); li.appendChild(el('span', '', x)); h.appendChild(li); }); b.appendChild(h); b.appendChild(button('cta b-begin', X.ui.start, go));
        });
    }
    function pause() { if (!inRound || paused || !veil.hidden) return; paused = true; pausePage(); }
    function resume() { paused = false; closeVeil(); }
    function pausePage() {
        paused = true; sheet(function (b) {
            b.appendChild(el('h1', '', X.ui.pause)); b.appendChild(button('cta b-resume', X.ui.resume, resume)); var t = el('div', 'two'); t.appendChild(button('plain b-book', X.ui.book, function () { book(pausePage); })); t.appendChild(button('plain b-home', X.ui.home, home)); b.appendChild(t);
            if (coach) { var h = coach.toggle('plain wide1 b-help'), flip = h.onclick, paint = function () { h.textContent = coach.on() ? X.ui.helpOn : X.ui.helpOff; }; h.onclick = function () { flip(); paint(); }; paint(); b.appendChild(h); }
            b.appendChild(button('plain wide1 b-restart', X.ui.restart, sure)); if (G9K.canRestore()) b.appendChild(button('plain wide1 b-restore', X.ui.back, function () { G9K.restore().then(function (o) { if (o) kept = C.read(o); home(); }); })); b.appendChild(el('p', 'fine safe', X.ui.safe));
        });
    }
    function sure() { sheet(function (b) { b.appendChild(el('h1', '', X.ui.restart)); b.appendChild(el('p', 'sub', X.ui.sure)); b.appendChild(button('cta b-no', X.ui.no, pausePage)); b.appendChild(button('plain wide1 b-yes', X.ui.yes, function () { kept = C.again(kept); G9K.save(kept, { restart: true }); home(); })); }); }
    function save() { G9K.save(kept, { progress: C.reached(kept) }); }
    function finish() {
        var day = s.day, pts = s.score, n = C.stars(pts, C.top(day, s.seed)), prev = kept.best[day], log = s.log.slice(), list = s.list, water = s.water, easy = log.reduce(function (a, b) { return a + b; }, 0) / log.length; phase = 'end'; inRound = false;
        kept.best[day] = Math.max(prev, pts); kept.stars[day] = Math.max(kept.stars[day], n); kept.done[day] = 1; save(); G9K.roundEnd(pts); FX.sound(n > 1 ? 'win' : 'good'); if (n === 3) FX.confetti(); if (coach) { coach.still(); coach.hide(); }
        if (day === 1) meet('one-person'); if (day === 3) meet('herniation');
        var show = function () { sheet(function (b) {
            b.appendChild(stars(n, true)); b.appendChild(el('h1', '', X.ui['e' + n])); var q = el('div', 'score', num(pts) + ' '); q.appendChild(el('small', '', X.ui.pts)); b.appendChild(q);
            var g = el('div', 'stats'); [[num(easy) + '%', X.ui.gentle], [num(water) + '%', X.ui.evening], [num(kept.best[day]), X.ui.best]].forEach(function (r) { var d = el('div'); d.appendChild(el('b', '', r[0])); d.appendChild(document.createTextNode(r[1])); g.appendChild(d); }); b.appendChild(g);
            var next = day < 4 ? day + 1 : 4, go = button('cta go', next === day ? X.ui.again : X.ui.next, function () { begin(next); }); if (next !== day) go.appendChild(el('small', '', X.days[next])); b.appendChild(go);
            var t = el('div', 'two'); if (next !== day) t.appendChild(button('plain b-again', X.ui.again, function () { begin(day); })); t.appendChild(button('plain b-book', X.ui.book, function () { book(show); })); t.appendChild(button('plain b-days', X.ui.days, days)); t.appendChild(button('plain b-home', X.ui.home, home)); b.appendChild(t);
            var r = el('div', 'recap'); list.forEach(function (id, i) { var d = el('div', grade(log[i])), k = el('span', 'bar'), u = el('u'); u.style.width = Math.max(4, log[i]) + '%'; k.appendChild(u); d.appendChild(el('span', '', X.cases[id])); d.appendChild(k); r.appendChild(d); }); b.appendChild(r);
            if (fresh.length) { b.appendChild(el('h2', '', X.ui.fresh)); fresh.slice(-2).forEach(function (id) { b.appendChild(entry(id, true)); }); } b.appendChild(el('p', 'fine safe', X.ui.safe));
            Chip(function () { return b.isConnected; }, 'result', { el: b, score: pts, best: prev || null, isRecord: pts > prev, won: n > 1, key: 'day' + day, say: function (k) { return k.rest ? X.ui.cRest : pts > prev && prev ? X.ui.cNew : n > 1 ? X.ui.cGood : X.ui.cTry; } });
        }); };
        show();
    }

    // ─── Khởi động ───────────────────────────────────────────────────────────
    window.SpineText = function (t) { X = t; };
    function words(code, then) { var e = document.createElement('script'); e.src = 'locales/' + code + '.js'; e.onload = then; e.onerror = function () { if (code !== 'en') { LANG = 'en'; words('en', then); } }; document.head.appendChild(e); }
    words(LANG, function () {
        document.documentElement.lang = LANG; document.documentElement.dir = LANG === 'ar' ? 'rtl' : 'ltr'; document.title = X.ui.title;
        $('tPress').textContent = X.ui.press; $('tWet').textContent = X.ui.wet; $('tBase').textContent = X.ui.base; document.querySelector('.press s').style.insetInlineStart = gauge(100) * 100 + '%';
        var p = $('bPause'); p.appendChild(icon(ICON.pause)); p.setAttribute('aria-label', X.ui.pause); p.onclick = pause; FX.soundButton($('soundSlot'));
        coach = window.ChipCoach ? ChipCoach({ game: 'chip-spine-disc', notes: N.tips, slot: $('slot'), quiet: function () { return paused || !inRound || !veil.hidden; }, onShow: function () { var x = document.querySelector('.g9kh-x'); if (x) x.setAttribute('aria-label', X.ui.close); } }) : null;
        G9K.load({ progress: C.reached, show: C.label }).then(function (o) { kept = C.read(o); home(); requestAnimationFrame(frame); G9K.ready(); window.SpineNow = { kept: function () { return kept; }, state: function () { return s; }, phase: function () { return phase; }, begin: begin, choose: choose, book: book, home: home, finish: finish, language: LANG }; });
        addEventListener('resize', layout); if (window.ResizeObserver) new ResizeObserver(layout).observe(field); if (document.fonts) document.fonts.ready.then(layout);
        addEventListener('keydown', function (e) {
            if (e.ctrlKey || e.metaKey || e.altKey) return; if (e.key === 'Escape') { if (paused) resume(); else pause(); return; } if (!veil.hidden || !inRound) return;
            if (/^[1-3]$/.test(e.key)) { var b = $('opts').querySelectorAll('.pick')[e.key - 1]; if (b && !b.disabled) b.click(); } else if (e.key === 'Enter' && e.target === document.body && !$('bGo').classList.contains('off')) $('bGo').click();
        });
    });
})();
