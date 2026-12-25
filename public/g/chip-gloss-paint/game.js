/**
 * Chip Tô Màu Giữ Bóng · screens and one round (docs/nghiep-vu/137-g-chip-to-mau-giu-bong.md).
 * home → practice crate (first time only, no score) → turtle: paint 13 plates, "Bật nắng" scores once → mend and recolour freely.
 */
(function () {
    'use strict';
    var C = GlossCore, $ = function (id) { return document.getElementById(id); }, TITLE = T('Chip Tô Màu Giữ Bóng', 'Chip Paints the Light');
    var kept = C.tidy(null), view, stage = 'home', sunNow = null, sun = null, tones = [], tone = 4, scored = false, inRound = false, undo = [], marks = null, coach, key = -1, countdown = 0, fresh = false;
    var ICON = {
        home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 11l8-7 8 7M6.500 10v9h11v-9"/></svg>',
        undo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 5L4 9l4 4M4 9h10a5 5 0 010 10H9"/></svg>',
        sway: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12c0-2.800 4-5 9-5s9 2.200 9 5-4 5-9 5M14.500 14L12 17l3 2.500"/></svg>',
    };
    function make(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; if (tag === 'button') e.type = 'button'; return e; }
    function save() { G9K.save(kept, { progress: kept.plays }); }
    function say(text) { $('say').hidden = !text; $('sayText').textContent = text || ''; }
    function rgb(c) { return 'rgb(' + c.join() + ')'; }
    function open() { return stage === 'crate' || stage === 'turtle'; }
    function painted() { return tones.filter(function (t) { return t !== null; }).length; }

    // ─── Colours and tones ───
    var HUE_NAMES = [['Đỏ gạch', 'Brick red'], ['Cam', 'Orange'], ['Vàng', 'Yellow'], ['Xanh lá', 'Green'], ['Xanh ngọc', 'Teal'], ['Xanh dương', 'Blue'], ['Hồng', 'Pink']];
    function paintDock() {
        [].forEach.call($('hues').children, function (b, i) { b.setAttribute('aria-pressed', String(i === kept.hue)); });
        [].forEach.call($('tones').children, function (b, i) { b.style.background = rgb(C.tone(kept.hue, i)); b.style.color = i < 3 ? '#fff' : '#2b2350'; b.setAttribute('aria-pressed', String(i === tone)); });
        // fresh: nothing was painted since the light was last looked at.
        var n = painted(), all = tones.length, done = scored && fresh && !marks.some(Boolean);
        $('bUndo').disabled = !undo.length;
        $('bSun').disabled = n < all || (scored && fresh);
        $('bSun').textContent = n < all ? T('Còn ' + (all - n) + ' mặt', (all - n) + ' to go') : scored ? (done ? T('Bóng đúng cả rồi', 'All in the right light') : T('Xem lại nắng', 'Check the light')) : T('Bật nắng', 'Turn on the sun');
    }
    function setHue(i) { kept.hue = i; save(); view.show({ hue: i }); FX.sound('tap'); paintDock(); }
    function setTone(i) { tone = i; FX.sound('tap'); paintDock(); }

    function paint(i, x, y) {
        if (!open() || tones[i] === tone) return;
        undo.push([i, tones[i]]); if (undo.length > 60) undo.shift();
        tones[i] = tone; fresh = false; if (marks) { marks = marks.slice(); marks[i] = 0; }
        view.show({ tones: tones, marks: marks }); view.pop(i); FX.sound('drop'); if (x !== undefined) FX.burst(x, y, rgb(C.tone(kept.hue, tone)), 6);
        coach.still(); if (!scored) hintLater(); paintDock();
        if (stage === 'turtle' && !scored) say('');
    }
    function stepBack() { var u = undo.pop(); if (!u) return; tones[u[0]] = u[1]; fresh = false; if (marks) marks[u[0]] = 0; view.show({ tones: tones, marks: marks }); FX.sound('tap'); paintDock(); }

    // ─── Chip, only when one is stuck ───
    var HINTS = [
        T('Tìm chỗ trên quả bóng cùng hướng với mặt đang tô.', 'Find the spot on the ball that faces the same way as this side.'),
        T('Giữ tay trên một mặt: ghim chỉ hướng mặt đó nhìn.', 'Hold a side: the peg shows which way it faces.'),
        T('Mặt nhìn thẳng về nắng thì sáng nhất.', 'The side that looks straight at the sun is the brightest.'),
    ];
    var hint = { say: function (n) { return HINTS[n % HINTS.length]; } };
    function hintLater() { coach.wait('light', 22, hint); }

    // ─── Screens ───
    function screen(name) {
        stage = name; $('home').hidden = name !== 'home'; $('result').hidden = name !== 'result'; $('bHome').hidden = name === 'home';
        $('game').className = 'game' + (name === 'home' ? ' idle' : name === 'result' ? ' over' : ''); key = -1; view.show({ key: -1, peg: -1 });
        view.onPaint = open() ? paint : null; if (!open()) { coach.still(); coach.hide(); }
    }
    function leave() { if (inRound) { inRound = false; G9K.roundEnd(); } }
    function home() {
        leave(); clearInterval(countdown); marks = null; scored = false; undo = []; sun = C.sunAt(132, 36);
        tones = C.lights('turtle', sun).map(function (c) { return Math.round(c); });
        var box = $('home'); box.innerHTML = ''; box.appendChild(make('h1', '', TITLE));
        box.appendChild(make('p', '', T('Chọn màu bạn thích. Tô mặt quay về nắng thật sáng, mặt quay lưng thật tối. Rồi bật nắng lên xem.', 'Pick a colour you like. Paint the sides facing the sun bright and the ones turned away dark. Then turn on the sun.')));
        var b = make('button', 'cta', T('Tô thôi', 'Paint')); b.id = 'bStart'; b.onclick = function () { FX.sound('tap'); if (kept.taught) round(); else practice(); }; box.appendChild(b);
        if (kept.best) box.appendChild(make('small', '', T('Kỷ lục của bạn: ', 'Your best: ') + num(kept.best)));
        say(''); screen('home'); view.show({ shape: 'turtle', sun: sun, tones: tones, marks: null, hue: kept.hue, yaw: 0, lit: 1, now: true });
    }
    function blank(shape, name) {
        clearInterval(countdown); marks = null; scored = false; undo = []; tone = 4; tones = C.SHAPES[shape].map(function () { return null; }); screen(name);
        view.show({ shape: shape, sun: sun, tones: tones, marks: null, hue: kept.hue, yaw: 0, lit: 0, now: true }); view.sway(); paintDock(); hintLater();
    }
    function practice() { sun = C.sunAt(25, 35); blank('crate', 'crate'); say(T('Tập với thùng gỗ: chọn bậc sáng rồi chạm vào từng mặt. Quả bóng là mẫu.', 'Try it on a crate: pick a tone, then tap each side. The ball is your model.')); }
    function round() {
        sunNow = C.pickSun(Math.random(), sunNow); sun = C.sunAt(sunNow[0], sunNow[1]); blank('turtle', 'turtle');
        say(T('Mai rùa có 13 tấm. Kéo trên cát để xoay nhìn.', 'The shell has 13 plates. Drag the sand to look around.')); inRound = true; G9K.roundStart();
    }
    function check() {
        var c = C.lights(stage === 'crate' ? 'crate' : 'turtle', sun); marks = c.map(function (x, i) { return C.verdict(tones[i], x); }); fresh = true;
        view.show({ marks: marks, lit: 1 }); return marks.filter(Boolean).length;
    }
    function sunOn() {
        if ($('bSun').disabled || !open()) return; coach.still();
        var off = check(), shape = stage;
        if (shape === 'crate') {
            if (off) { scored = true; FX.sound('bad'); say(T('Mũi tên lên: cần sáng hơn. Mũi tên xuống: cần tối hơn. Sửa rồi xem lại nắng.', 'Arrow up: paint it brighter. Arrow down: darker. Mend it, then check again.')); paintDock(); return; }
            FX.sound('win'); kept.taught = true; save(); say(''); screen('done'); $('game').className = 'game over';
            card(T('Thùng gỗ nổi khối rồi!', 'The crate looks solid!'), T('Giờ tới mai rùa. Cũng cách đó, nhiều mặt hơn.', 'Now the turtle’s shell. The same idea, more sides.'), null, [['cta', T('Tô rùa biển', 'Paint the turtle'), round, 'bTurtle']]); return;
        }
        if (scored) {
            paintDock(); if (off) { FX.sound('bad'); say(T('Còn ' + off + ' tấm lệch.', off + ' still off.')); return; }
            FX.sound('win'); FX.confetti(); say(T('Đúng cả 13 tấm. Đổi màu thử đi, bóng vẫn giữ.', 'All 13 are right. Try another colour: the light stays.')); return;
        }
        var r = C.score('turtle', sun, tones), record = r.score > kept.best;
        scored = true; kept.plays++; if (record) kept.best = r.score; save(); inRound = false; G9K.roundEnd(r.score); say('');
        FX.sound(off > 6 ? 'good' : 'win'); setTimeout(function () { if (stage === 'result' && off < 4) FX.confetti(); }, 500);
        screen('result');
        card(off === 0 ? T('Bóng đúng cả 13 tấm!', 'All 13 plates in the right light!') : T('Đúng ' + r.right + ' trên 13 tấm', r.right + ' of 13 plates right'),
            off ? T('Mũi tên lên là cần sáng hơn, mũi tên xuống là cần tối hơn.', 'Arrow up: brighter. Arrow down: darker.') : T('Đổi màu thử đi: bóng vẫn giữ nguyên.', 'Try another colour: the light and dark stay.'),
            r.score, [['cta', T('Nắng khác', 'Another sun'), round, 'bAgain'], ['plain', off ? T('Sửa và đổi màu', 'Mend and recolour') : T('Đổi màu', 'Recolour'), mend, 'bMend']], record);
    }
    function mend() { screen('turtle'); paintDock(); say(marks.some(Boolean) ? T('Sửa thoải mái, phần này không tính điểm.', 'Mend as you like: no score here.') : T('Chọn màu khác xem.', 'Pick another colour.')); FX.sound('tap'); }
    function card(title, text, points, buttons, record) {
        var box = $('result'); box.innerHTML = ''; box.hidden = false; box.appendChild(make('h2', '', title));
        if (points !== null) {
            var p = make('div', 'points', calm ? num(points) : '0'); p.id = 'points'; box.appendChild(p);
            box.appendChild(make('small', '', record ? T('Kỷ lục mới của bạn', 'Your new best') : T('Kỷ lục của bạn: ', 'Your best: ') + num(kept.best)));
            var n = 0; if (!calm) countdown = setInterval(function () { n++; p.textContent = num(Math.round(points * Math.min(1, n / 24))); if (n >= 24) clearInterval(countdown); }, 30);
        }
        box.appendChild(make('p', '', text)); var row = make('div', 'row'); box.appendChild(row);
        buttons.forEach(function (b) { var e = make('button', b[0], b[1]); e.id = b[3]; e.onclick = b[2]; row.appendChild(e); }); row.firstChild.focus({ preventScroll: true });
    }
    var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

    // ─── Keyboard: arrows choose a plate, Enter paints it, 1–5 choose the tone ───
    addEventListener('keydown', function (e) {
        if (!open() || e.ctrlKey || e.metaKey || e.altKey) return;
        if (e.key >= '1' && e.key <= '5') { setTone(+e.key - 1); return; }
        var d = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
        if (d) {
            e.preventDefault(); if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur();
            var from = key < 0 ? null : view.spot(key), best = -1, cost = 1e9;
            for (var i = 0; i < tones.length; i++) { var p = view.spot(i); if (!p || i === key) continue; if (!from) { best = 0; break; } var x = p.x - from.x, y = p.y - from.y, go = x * d[0] + y * d[1], side = Math.abs(x * d[1]) + Math.abs(y * d[0]); if (go > 4 && go + side * 2 < cost) { cost = go + side * 2; best = i; } }
            if (best >= 0) { key = best; view.show({ key: key, peg: key }); }
        } else if ((e.key === 'Enter' || e.key === ' ') && key >= 0 && (document.activeElement === document.body || !document.activeElement)) { e.preventDefault(); paint(key); }
    });

    // ─── Start ───
    document.title = TITLE; view = GlossView($('view'));
    $('view').setAttribute('role', 'img'); $('view').setAttribute('aria-label', T('Tranh đang tô: phím mũi tên chọn mặt, 1 tới 5 chọn bậc, Enter để tô', 'The picture: arrow keys choose a side, 1 to 5 a tone, Enter paints'));
    $('bHome').innerHTML = ICON.home; $('bHome').setAttribute('aria-label', T('Về màn đầu', 'Home')); $('bHome').onclick = home;
    $('bUndo').innerHTML = ICON.undo; $('bUndo').setAttribute('aria-label', T('Lùi một bước', 'Undo')); $('bUndo').onclick = stepBack;
    $('bSway').innerHTML = ICON.sway; $('bSway').setAttribute('aria-label', T('Lắc nhẹ để nhìn khối', 'Sway to see the shape')); $('bSway').onclick = function () { view.sway(); FX.sound('tap'); };
    $('bSun').onclick = sunOn; $('endDark').textContent = T('1 tối nhất', '1 darkest'); $('endBright').textContent = T('5 sáng nhất', '5 brightest');
    $('hues').setAttribute('aria-label', T('Màu', 'Colour')); $('tones').setAttribute('aria-label', T('Bậc sáng', 'Tone'));
    C.HUES.forEach(function (h, i) { var b = make('button', 'hue'), dot = make('i'); dot.style.background = rgb(C.tone(i, 2)); b.appendChild(dot); b.setAttribute('aria-label', T(HUE_NAMES[i][0], HUE_NAMES[i][1])); b.onclick = function () { setHue(i); }; $('hues').appendChild(b); });
    for (var t = 0; t < C.TONES; t++) (function (i) { var b = make('button', 'tone', String(i + 1)); b.setAttribute('aria-label', T('Bậc ', 'Tone ') + (i + 1)); b.onclick = function () { setTone(i); }; $('tones').appendChild(b); })(t);
    FX.soundButton($('soundSlot'));
    coach = ChipCoach({ game: 'chip-gloss-paint', notes: {}, slot: $('chipSlot'), onShow: function () { say(''); }, quiet: function () { return !open(); } });
    G9K.load({ progress: function (s) { return C.tidy(s).plays; }, show: function (s) { var k = C.tidy(s); return { level: 1, score: k.best, done: true }; } }).then(function (s) { kept = C.tidy(s); home(); G9K.ready(); });
    window.GlossNow = { view: view, coach: coach, state: function () { return { stage: stage, sun: sun, tones: tones, marks: marks, scored: scored, kept: kept }; } };
})();
