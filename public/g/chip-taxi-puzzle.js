/**
 * Chip Taxi Xếp Xe · Game9K tự viết (docs/nghiep-vu/58-chip-taxi-xep-xe.md).
 *
 * Kéo các xe trên bãi 6x6 để mở đường cho taxi của Chip ra cổng. 40 màn, bốn chặng, mỗi màn
 * có số nước tối thiểu do bộ giải BFS (chip-taxi-puzzle-core.js) xác nhận. Sao theo số nước so
 * với tối thiểu; đi lùi, làm lại, gợi ý một nước miễn phí.
 *
 * Báo Game9K (g9k.js): round_start ở nước đầu của màn, round_end đúng một lần khi taxi ra cổng,
 * với điểm CAO HƠN LÀ TỐT HƠN = TaxiCore.score(). Rời màn giữa chừng: round_end không điểm.
 *
 * Bàn 2D vẽ bằng canvas (mặc định, nhẹ). Bàn 3D ở chip-taxi-puzzle-3d.js, chỉ tải khi chọn.
 * Không gọi mạng ngoài, không phần thưởng may rủi.
 */
(function () {
    'use strict';
    var C = window.TaxiCore, LEVELS = C.LEVELS, N = C.SIZE;
    var $ = function (id) { return document.getElementById(id); };
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

    var CHAPTERS = [
        { name: ['Phố nhỏ', 'Little Street'], level: ['Dễ', 'Easy'], tint: '#2dd4bf' },
        { name: ['Chợ đêm', 'Night Market'], level: ['Vừa', 'Medium'], tint: '#fb7185' },
        { name: ['Ga tàu', 'Train Station'], level: ['Khó', 'Hard'], tint: '#a78bfa' },
        { name: ['Sân bay', 'Airport'], level: ['Rất khó', 'Expert'], tint: '#38bdf8' },
    ];
    var PER = 10;
    var chapterOf = function (k) { return CHAPTERS[Math.min(CHAPTERS.length - 1, Math.floor(k / PER))]; };
    var NIGHT = '#1e1b4b';
    /** Màu xe con và xe dài (3 ô); taxi luôn vàng. */
    var CAR_COLORS = ['#fb7185', '#38bdf8', '#34d399', '#a78bfa', '#f472b6', '#a3e635', '#fb923c', '#60a5fa', '#f87171', '#2dd4bf'];
    var LONG_COLORS = ['#14b8a6', '#e2e8f0', '#818cf8', '#22c55e', '#f97316'];

    // ─── Lưu trên máy: số nước, sao, điểm tốt nhất từng màn (cookie, chỉ cho /g/) ─────
    var COOKIE = 'g9k_taxi';
    var best = (function () {
        var m = new RegExp('(?:^|;\\s*)' + COOKIE + '=([^;]*)').exec(document.cookie), out = {};
        if (m) decodeURIComponent(m[1]).split('_').forEach(function (it) {
            var v = it.split('.').map(Number);
            if (v.length === 4 && LEVELS[v[0]] && v[1] >= LEVELS[v[0]].n && v[2] >= 1 && v[2] <= 3 && v[3] >= 0) out[v[0]] = { m: v[1], s: v[2], p: v[3] };
        });
        return out;
    })();
    function saveBest() {
        var text = Object.keys(best).map(function (k) { var b = best[k]; return [k, b.m, b.s, b.p].join('.'); }).join('_');
        document.cookie = COOKIE + '=' + encodeURIComponent(text) + ';path=/g/;max-age=31536000;samesite=lax';
    }
    function lastSolved() { var top = -1; Object.keys(best).forEach(function (k) { top = Math.max(top, +k); }); return top; }
    /** Mở dần: đã giải màn k thì mở tới màn k+3, để kẹt một màn vẫn chơi tiếp được. */
    var isOpen = function (k) { return k <= lastSolved() + 3; };

    // ─── Trạng thái ván ────────────────────────────────────────────────────────
    var level = 0, lv, cars = [], walls = [], start, pos = [], hist = [], hinted = false, playing = false, won = false;
    var S = { cars: [], walls: [], vis: [], vel: [], lift: [], sel: 0, focus: false, hint: null, hintT: 0, gate: 0, out: 0, tint: '#2dd4bf', color: [], kind: [], front: [], wobble: [] };
    var stage = $('stage');
    var taxiImg = new Image();
    taxiImg.onload = function () { if (view && view.taxiReady) view.taxiReady(); need(); };
    taxiImg.src = '../brand/chip-fox/chip-taxi-top.svg';
    S.taxiImg = taxiImg;

    function loadLevel(k, opts) {
        if (playing && !won) { playing = false; G9K.roundEnd(); } // rời màn giữa chừng: lượt không tính điểm
        hideCover();
        closeLevels();
        level = k; lv = LEVELS[k];
        var p = C.parse(lv.b);
        cars = p.cars; walls = p.walls; start = p.pos; pos = start.slice();
        hist = []; hinted = false; won = false; playing = false;
        S.cars = cars; S.walls = walls; S.tint = chapterOf(k).tint;
        S.vis = pos.slice(); S.vel = pos.map(function () { return 0; }); S.lift = pos.map(function () { return 0; });
        S.wobble = pos.map(function () { return 0; });
        S.hint = null; S.gate = 0; S.out = 0; S.sel = 0;
        // Màu và kiểu xe theo chữ của xe: cùng màn luôn cùng màu.
        var ci = 0, li = 0;
        S.color = cars.map(function (c, i) { return i === 0 ? '#fbbf24' : c.len === 3 ? LONG_COLORS[(li++ + k) % LONG_COLORS.length] : CAR_COLORS[(ci++ + k * 3) % CAR_COLORS.length]; });
        S.kind = cars.map(function (c, i) { return i === 0 ? 'taxi' : c.len === 3 ? ((i + k) % 2 ? 'bus' : 'truck') : ((i * 7 + k) % 5 === 0 ? 'van' : 'car'); });
        S.front = cars.map(function (c, i) { return i === 0 ? 1 : ((i * 5 + k) % 3 === 0 ? -1 : 1); });
        if (view) view.level();
        hud();
        side();
        coach(level === 0 && !best[0]
            ? T('Kéo xe chắn đường sang bên, rồi đưa <b>taxi của Chip</b> ra cổng →', 'Slide the cars out of the way, then drive <b>Chip\'s taxi</b> out of the gate →')
            : T('Ra cổng trong <b>' + lv.n + '</b> nước để được ba sao.', 'Reach the gate in <b>' + lv.n + '</b> moves for three stars.'));
        if (!reduce && !(opts && opts.quiet)) { stage.classList.remove('enter'); void stage.offsetWidth; stage.classList.add('enter'); }
        if (level === 0 && !best[0]) Chip('hint', T('Kéo xe theo chiều dài của nó. Xe không xoay được!', 'Drag each car along its length. Cars cannot turn!'), { at: 'bottom', lift: 40, ms: 9000 });
        label();
        need();
    }

    function coach(html) { $('coach').innerHTML = html; }

    // ─── HUD ───────────────────────────────────────────────────────────────────
    function liveStars() { return Math.min(C.stars(lv.n, Math.max(hist.length, lv.n), hinted), hist.length > lv.n ? 2 : 3); }
    function hud() {
        var ch = chapterOf(level);
        $('lvNum').textContent = T('Màn ', 'Level ') + (level + 1) + '/' + LEVELS.length + ' · ' + T(ch.level[0], ch.level[1]);
        $('lvName').textContent = T(ch.name[0], ch.name[1]);
        var v = $('mVal');
        if (v.textContent !== String(hist.length)) { v.textContent = hist.length; v.classList.remove('bump'); void v.offsetWidth; v.classList.add('bump'); }
        $('mGoal').textContent = T('/ tối thiểu ', '/ best ') + lv.n;
        var s = liveStars();
        [].forEach.call($('live').children, function (el, i) { el.classList.toggle('off', i >= s); });
        $('bUndo').disabled = !hist.length || won;
        $('bReset').disabled = !hist.length || won;
        $('bHint').disabled = won;
    }
    function label() {
        $('board').setAttribute('aria-label', T('Màn ', 'Level ') + (level + 1) + '. ' +
            T('Taxi ở cột ', 'Taxi at column ') + (pos[0] + 1) + T(', cổng ở bên phải hàng 3. ', ', gate on the right of row 3. ') +
            T('Chọn xe bằng phím cách, di chuyển bằng phím mũi tên.', 'Pick a car with Space, move it with the arrow keys.'));
    }

    /** Dải dưới bãi (điện thoại, máy tính bảng): 10 màn của chặng này, chạm để chọn màn. */
    function strip() {
        var el = $('strip'), c = Math.floor(level / PER), ch = CHAPTERS[c], stars = 0;
        el.innerHTML = '<span class="nm"></span><span class="dots"></span><span class="st"></span>';
        el.querySelector('.nm').textContent = T(ch.name[0], ch.name[1]);
        for (var k = c * PER; k < Math.min(LEVELS.length, (c + 1) * PER); k++) {
            var d = document.createElement('i');
            d.className = (best[k] ? 'ok' : '') + (k === level ? ' cur' : '');
            el.querySelector('.dots').appendChild(d);
            if (best[k]) stars += best[k].s;
        }
        el.querySelector('.st').textContent = '⭐ ' + stars + '/' + 3 * PER;
        el.style.setProperty('--tint', ch.tint);
        el.setAttribute('aria-label', T('Chặng ', 'Chapter ') + T(ch.name[0], ch.name[1]) + ', ' + stars + T(' sao. Chọn màn', ' stars. Pick a level'));
    }
    $('strip').onclick = function () { FX.sound('tap'); openLevels(); };

    /** Cột bên (laptop): tiến độ sao, kỷ lục trên máy, lưới 40 màn. */
    function side() {
        strip();
        var stars = 0, rec = 0;
        Object.keys(best).forEach(function (k) { stars += best[k].s; rec = Math.max(rec, best[k].p); });
        $('progBar').style.width = (100 * stars / (3 * LEVELS.length)) + '%';
        $('progText').textContent = '⭐ ' + stars + '/' + (3 * LEVELS.length) + ' · ' + T('đã xong ', 'solved ') + Object.keys(best).length + '/' + LEVELS.length + T(' màn', ' levels');
        $('recVal').textContent = num(rec);
        grid($('sideGrid'));
    }
    function grid(box) {
        box.innerHTML = '';
        CHAPTERS.forEach(function (ch, c) {
            var sec = document.createElement('section'); sec.className = 'chapter';
            var h = document.createElement('h3');
            h.innerHTML = '<i></i><span></span><small></small>';
            h.querySelector('i').style.background = ch.tint;
            h.querySelector('span').textContent = T(ch.name[0], ch.name[1]);
            h.querySelector('small').textContent = '· ' + T(ch.level[0], ch.level[1]);
            sec.appendChild(h);
            var g = document.createElement('div'); g.className = 'levels';
            for (var k = c * PER; k < Math.min(LEVELS.length, (c + 1) * PER); k++) g.appendChild(levelButton(k));
            sec.appendChild(g);
            box.appendChild(sec);
        });
    }
    function levelButton(k) {
        var b = document.createElement('button'), got = best[k], open = isOpen(k);
        b.type = 'button';
        b.className = 'lv' + (k === level ? ' cur' : '');
        b.disabled = !open;
        var st = got ? '★★★'.slice(0, got.s) + '☆☆☆'.slice(got.s) : open ? '☆☆☆' : '🔒';
        b.innerHTML = '<span></span><small></small>';
        b.firstChild.textContent = k + 1;
        b.lastChild.textContent = st;
        if (!got) b.lastChild.className = 'none';
        b.setAttribute('aria-label', T('Màn ', 'Level ') + (k + 1) + ', ' + (got ? got.s + T(' sao', ' stars') : open ? T('chưa chơi', 'not solved') : T('chưa mở', 'locked')) + ', ' + T('tối thiểu ', 'best ') + LEVELS[k].n);
        b.onclick = function () { if (!drag) { FX.sound('tap'); loadLevel(k); } };
        return b;
    }
    function openLevels() {
        if (won) return;
        $('lvLead').textContent = T('Mở dần từng màn. Số dưới mỗi màn là sao bạn đã có.', 'Levels open as you go. The marks under each level are your stars.');
        grid($('lvGrid'));
        $('levels').hidden = false;
        $('levels').querySelector('.x').focus({ preventScroll: true });
    }
    function closeLevels() { $('levels').hidden = true; }
    $('pick').onclick = function () { FX.sound('tap'); openLevels(); };
    $('levels').querySelector('[data-close]').onclick = function () { closeLevels(); $('board').focus({ preventScroll: true }); };

    // ─── Nước đi ───────────────────────────────────────────────────────────────
    /** Ghi nước: trượt cùng một xe hai lần liền nhau vẫn tính là một nước (như bộ giải đếm). */
    function commit(i, from, to) {
        if (from === to) return;
        var last = hist[hist.length - 1];
        if (last && last.i === i) { last.to = to; if (last.from === to) hist.pop(); }
        else hist.push({ i: i, from: from, to: to });
        pos[i] = to;
        if (!playing && !won) { playing = true; G9K.roundStart(); }
        if (S.hint) { S.hint = null; }
        FX.sound('drop');
        hud(); label();
        if (C.isGoal(pos)) win();
    }
    function undo() {
        if (busy() || !hist.length) return;
        var h = hist.pop();
        pos[h.i] = h.from;
        S.hint = null;
        FX.sound('tap');
        hud(); label(); need();
    }
    function reset() {
        if (busy() || !hist.length) return;
        hist = []; pos = start.slice(); S.hint = null;
        FX.sound('drop');
        hud(); label(); need();
    }
    function showHint() {
        if (busy()) return;
        var m = C.hint(cars, pos, walls);
        if (!m) return;
        hinted = true;
        S.hint = m; S.hintT = 0; S.sel = m[0];
        FX.sound('good');
        coach(T('Chip gợi ý: kéo xe có <b>viền vàng</b> tới chỗ đánh dấu. Dùng gợi ý thì tối đa hai sao.', 'Chip\'s hint: drag the car with the <b>gold outline</b> to the marked spot. With a hint, two stars at most.'));
        hud(); need();
    }
    $('bUndo').onclick = undo;
    $('bReset').onclick = reset;
    $('bHint').onclick = showHint;

    function win() {
        won = true; playing = false;
        var moves = hist.length, stars = C.stars(lv.n, moves, hinted), score = C.score(level + 1, lv.n, moves, hinted);
        G9K.roundEnd(score);
        var old = best[level], record = !old || score > old.p;
        best[level] = { m: old ? Math.min(old.m, moves) : moves, s: old ? Math.max(old.s, stars) : stars, p: old ? Math.max(old.p, score) : score };
        saveBest();
        S.hint = null;
        FX.sound('horn');
        setTimeout(function () { FX.sound('vroom'); }, 260);
        hud(); side();
        banner(stars === 3 ? T('Tối ưu!', 'Perfect!') : T('Ra cổng!', 'Out!'), moves + T(' nước', moves === 1 ? ' move' : ' moves'));
        // Xe chạy ra rồi mới hiện màn kết thúc.
        S.out = 0.001;
        var at = performance.now();
        (function wait() {
            if (S.out >= 1 || performance.now() - at > 2600) return showCover(moves, stars, score, record);
            setTimeout(wait, 60);
        })();
        need();
    }
    function banner(big, small) {
        var el = $('banner');
        el.querySelector('b').textContent = big;
        el.querySelector('small').textContent = small;
        el.classList.remove('show'); void el.offsetWidth; el.classList.add('show');
    }

    var cover = null;
    function showCover(moves, stars, score, record) {
        hideCover();
        if (!reduce) FX.confetti();
        FX.sound('win');
        cover = document.createElement('div');
        cover.className = 'cover';
        var last = level === LEVELS.length - 1;
        var h = document.createElement('h1');
        h.textContent = stars === 3 ? T('Đường đi đẹp nhất!', 'The shortest way out!') : T('Taxi đã ra cổng!', 'The taxi is out!');
        cover.appendChild(h);
        var st = document.createElement('div'); st.className = 'stars'; st.setAttribute('aria-label', stars + '/3');
        for (var i = 0; i < 3; i++) { var s = document.createElement('span'); s.textContent = '⭐'; if (i < stars) s.className = 'on'; st.appendChild(s); }
        cover.appendChild(st);
        var sc = document.createElement('div'); sc.className = 'score'; sc.textContent = num(score); cover.appendChild(sc);
        var p = document.createElement('p'); p.className = 'stat';
        p.textContent = moves + T(' nước', moves === 1 ? ' move' : ' moves') + ' · ' + T('tối thiểu ', 'best possible ') + lv.n;
        cover.appendChild(p);
        var note = document.createElement('p'); note.className = 'note';
        note.textContent = hinted ? T('Có dùng gợi ý nên tối đa hai sao. Thử lại không gợi ý để lấy sao thứ ba.', 'A hint was used, so two stars at most. Try without one for the third star.')
            : stars < 3 ? T('Bớt nước đi để có thêm sao.', 'Use fewer moves for more stars.') : T('Bằng đúng số nước của bộ giải.', 'Exactly as few moves as the solver.');
        cover.appendChild(note);
        var go = document.createElement('button'); go.type = 'button'; go.className = 'go';
        go.textContent = last ? T('Chọn màn', 'Levels') : T('Màn tiếp →', 'Next level →');
        go.onclick = function () { FX.sound('tap'); if (last) { hideCover(); won = false; loadLevel(level, { quiet: true }); openLevels(); } else loadLevel(level + 1); };
        cover.appendChild(go);
        var again = document.createElement('button'); again.type = 'button'; again.className = 'link';
        again.textContent = T('Chơi lại màn này', 'Replay this level');
        again.onclick = function () { FX.sound('tap'); loadLevel(level); };
        cover.appendChild(again);
        stage.appendChild(cover);
        go.focus({ preventScroll: true });
        var mine = cover;
        Chip(function () { return cover === mine; }, 'result', { el: cover, score: score, won: true, key: 'l' + level, isRecord: record, best: record ? undefined : best[level].p });
    }
    function hideCover() { if (cover) { cover.remove(); cover = null; } }
    function busy() { return !!drag || won || !!cover || !$('levels').hidden; }

    // ─── Kéo xe (chung cho bàn 2D và 3D) ───────────────────────────────────────
    var drag = null;
    function carAt(x, y) {
        if (x < 0 || y < 0 || x >= N || y >= N) return -1;
        var g = C.grid(cars, pos, walls), v = g[Math.floor(y) * N + Math.floor(x)];
        return v > 0 ? v - 1 : -1;
    }
    function along(i, b) { return cars[i].h ? b[0] : b[1]; }
    function onDown(e) {
        if (busy() || (e.button !== undefined && e.button > 0)) return;
        var b = view.toBoard(e.clientX, e.clientY);
        if (!b) return;
        var i = carAt(b[0], b[1]);
        if (i < 0) return;
        e.preventDefault();
        var r = C.range(cars, pos, walls, i);
        drag = { i: i, id: e.pointerId, from: pos[i], at: along(i, b), cur: pos[i], lo: r[0], hi: r[1], moved: 0, bumped: false, t: performance.now(), v: 0, last: along(i, b) };
        S.sel = i;
        try { view.el.setPointerCapture(e.pointerId); } catch (err) { /* jsdom, older Safari */ }
        view.el.classList.add('grabbing');
        FX.sound(i === 0 ? 'horn' : 'tap');
        need();
    }
    function onMove(e) {
        if (!drag || e.pointerId !== drag.id) return;
        var b = view.toBoard(e.clientX, e.clientY);
        if (!b) return;
        var a = along(drag.i, b), now = performance.now();
        var raw = drag.from + (a - drag.at);
        drag.moved = Math.max(drag.moved, Math.abs(a - drag.at));
        var dt = Math.max(1, now - drag.t);
        drag.v = 0.7 * drag.v + 0.3 * ((a - drag.last) / dt) * 1000; // ô mỗi giây
        drag.last = a; drag.t = now;
        // Chạm xe khác hay mép bãi: dừng lại, nhún nhẹ (dây chun) và kêu một lần.
        var over = raw < drag.lo ? raw - drag.lo : raw > drag.hi ? raw - drag.hi : 0;
        drag.cur = over ? (raw < drag.lo ? drag.lo : drag.hi) + Math.tanh(over * 2) * 0.12 : raw;
        if (Math.abs(over) > 0.3 && !drag.bumped) { drag.bumped = true; FX.sound('bad'); if (navigator.vibrate) navigator.vibrate(15); S.wobble[drag.i] = 1; }
        if (Math.abs(over) < 0.1) drag.bumped = false;
        need();
    }
    function onUp(e) {
        if (!drag || (e && e.pointerId !== drag.id)) return;
        var d = drag; drag = null;
        view.el.classList.remove('grabbing');
        var to = Math.round(d.cur);
        // Vuốt nhanh: xe trượt tới hết đường theo hướng vuốt.
        if (Math.abs(d.v) > 9 && d.moved > 0.25) to = d.v > 0 ? d.hi : d.lo;
        to = Math.max(d.lo, Math.min(d.hi, to));
        S.vis[d.i] = d.cur; S.vel[d.i] = 0;
        if (to === d.from && d.moved < 0.12) wiggle(d.i);
        commit(d.i, d.from, to);
        need();
    }
    /** Chạm (không kéo): xe lắc nhẹ cho biết nó đi theo chiều nào. */
    function wiggle(i) { S.wobble[i] = 1; }

    // ─── Bàn phím ──────────────────────────────────────────────────────────────
    addEventListener('keydown', function (e) {
        if (cover || !$('levels').hidden) { if (e.key === 'Escape') closeLevels(); return; }
        if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return;
        var k = e.key;
        if (k === 'z' || k === 'Z' || k === 'Backspace') { undo(); e.preventDefault(); return; }
        if (k === 'r' || k === 'R') { reset(); return; }
        if (k === 'h' || k === 'H') { showHint(); return; }
        if (document.activeElement !== view.el) return;
        if (k === ' ' || k === 'Enter') { S.sel = (S.sel + (e.shiftKey ? cars.length - 1 : 1)) % cars.length; FX.sound('tap'); e.preventDefault(); need(); return; }
        var dir = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[k];
        if (!dir || busy()) return;
        e.preventDefault();
        var i = S.sel, c = cars[i], step = c.h ? dir[0] : dir[1];
        if (!step) { wiggle(i); need(); return; }
        var r = C.range(cars, pos, walls, i), to = pos[i] + step;
        if (to < r[0] || to > r[1]) { FX.sound('bad'); S.wobble[i] = 1; need(); return; }
        commit(i, pos[i], to);
        need();
    });

    // ─── Vòng vẽ: chỉ chạy khi có gì đang động ─────────────────────────────────
    var raf = 0, lastT = 0;
    function need() { if (!raf) { lastT = performance.now(); raf = requestAnimationFrame(frame); } }
    function frame(now) {
        raf = 0;
        var dt = Math.min(0.05, (now - lastT) / 1000); lastT = now;
        var busyAnim = step(dt);
        if (view) view.draw(S, now / 1000);
        if (busyAnim && !document.hidden) raf = requestAnimationFrame(frame);
    }
    /** Lò xo cho từng xe, cổng chắn, xe ra cổng. Trả true khi còn cần vẽ tiếp. */
    function step(dt) {
        var moving = false;
        for (var i = 0; i < cars.length; i++) {
            var lifted = drag && drag.i === i;
            S.lift[i] += ((lifted ? 1 : 0) - S.lift[i]) * Math.min(1, dt * 14);
            if (Math.abs(S.lift[i] - (lifted ? 1 : 0)) > 0.01) moving = true;
            if (S.wobble[i] > 0) { S.wobble[i] = Math.max(0, S.wobble[i] - dt * 2.4); moving = true; }
            if (lifted) { S.vis[i] = drag.cur; moving = true; continue; }
            if (i === 0 && S.out > 0) continue;
            if (reduce) { S.vis[i] = pos[i]; S.vel[i] = 0; continue; }
            var x = S.vis[i] - pos[i];
            S.vel[i] += (-260 * x - 24 * S.vel[i]) * dt;
            S.vis[i] += S.vel[i] * dt;
            if (Math.abs(x) < 0.002 && Math.abs(S.vel[i]) < 0.01) { S.vis[i] = pos[i]; S.vel[i] = 0; } else moving = true;
        }
        // Cổng mở khi taxi tới gần, xe chạy ra khi đã thắng.
        var wantGate = won || (S.vis[0] > N - 2.6) ? 1 : 0;
        S.gate += (wantGate - S.gate) * Math.min(1, dt * 8);
        if (Math.abs(S.gate - wantGate) > 0.01) moving = true;
        if (S.out > 0 && S.out < 1) {
            S.out = Math.min(1, S.out + dt * (reduce ? 4 : 0.9));
            S.vis[0] = C.GOAL + 3.4 * S.out * S.out;
            moving = true;
        }
        if (S.hint) { S.hintT += dt; moving = true; }
        if (S.focus) moving = moving || false;
        return moving;
    }

    // ─── Bàn 2D (canvas) ───────────────────────────────────────────────────────
    function View2D(canvas) {
        var ctx = canvas.getContext('2d'), dpr = 1, W = 0, H = 0, s = 40, ox = 0, oy = 0, bg = null;
        var F = 0.32, EXIT = 0.75; // khung bãi và đoạn đường sau cổng, tính theo ô (màn hẹp thì mỏng hơn)
        function rr(c, x, y, w, h, r) {
            r = Math.min(r, w / 2, h / 2);
            c.beginPath();
            c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
            c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
        }
        function resize() {
            var r = canvas.getBoundingClientRect();
            dpr = Math.min(2, window.devicePixelRatio || 1);
            W = Math.max(1, r.width); H = Math.max(1, r.height);
            F = W < 500 ? 0.24 : 0.32; EXIT = W < 500 ? 0.5 : 0.75;
            canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
            var wu = N + 2 * F + EXIT, hu = N + 2 * F, pad = W < 500 ? 6 : 24;
            s = Math.min((W - 2 * pad) / wu, (H - 2 * pad) / hu);
            ox = (W - wu * s) / 2 + F * s; oy = (H - hu * s) / 2 + F * s;
            paintBg();
        }
        /** Nền bãi vẽ một lần mỗi màn/cỡ màn hình: khung, mặt đường, vạch đỗ, đường ra. */
        function paintBg() {
            bg = document.createElement('canvas');
            bg.width = canvas.width; bg.height = canvas.height;
            var c = bg.getContext('2d');
            c.setTransform(dpr, 0, 0, dpr, 0, 0);
            var f = F * s, B = N * s, ey = oy + C.EXIT_ROW * s;
            // bóng dưới cả bãi
            c.fillStyle = 'rgba(0,0,0,.35)';
            rr(c, ox - f + 4, oy - f + 10, B + 2 * f, B + 2 * f, f * 1.6); c.fill();
            // đường ra sau cổng
            c.fillStyle = '#2a3552';
            rr(c, ox + B, ey + s * 0.04, f + EXIT * s, s * 0.92, s * 0.12); c.fill();
            c.fillStyle = S.tint;
            for (var k = 0; k < 2; k++) {
                var ax = ox + B + f + k * s * 0.32 + s * 0.06, ay = ey + s / 2;
                c.globalAlpha = 0.55 + 0.3 * k;
                c.beginPath(); c.moveTo(ax, ay - s * 0.16); c.lineTo(ax + s * 0.16, ay); c.lineTo(ax, ay + s * 0.16); c.lineTo(ax + s * 0.07, ay); c.closePath(); c.fill();
            }
            c.globalAlpha = 1;
            // khung bê tông, có khe cổng ở hàng 3 bên phải
            var g = c.createLinearGradient(0, oy - f, 0, oy + B + f);
            g.addColorStop(0, '#53627f'); g.addColorStop(1, '#36435f');
            c.fillStyle = g;
            rr(c, ox - f, oy - f, B + 2 * f, B + 2 * f, f * 1.6); c.fill();
            c.lineWidth = Math.max(2, s * 0.045); c.strokeStyle = NIGHT; c.stroke();
            // viền màu chặng trên khung
            c.strokeStyle = S.tint; c.globalAlpha = 0.5; c.lineWidth = Math.max(1.5, s * 0.03);
            rr(c, ox - f * 0.55, oy - f * 0.55, B + f * 1.1, B + f * 1.1, f * 1.2); c.stroke(); c.globalAlpha = 1;
            // mặt đường
            var a = c.createLinearGradient(0, oy, 0, oy + B);
            a.addColorStop(0, '#26324f'); a.addColorStop(1, '#1d2742');
            c.fillStyle = a;
            rr(c, ox, oy, B, B, s * 0.18); c.fill();
            // khe cổng
            c.fillStyle = '#2a3552';
            c.fillRect(ox + B - 2, ey + s * 0.04, f + 4, s * 0.92);
            // ô đỗ
            for (var r = 0; r < N; r++) for (var q = 0; q < N; q++) {
                c.fillStyle = (r + q) % 2 ? 'rgba(255,255,255,.035)' : 'rgba(255,255,255,.055)';
                rr(c, ox + q * s + s * 0.06, oy + r * s + s * 0.06, s * 0.88, s * 0.88, s * 0.14); c.fill();
            }
            // vạch hàng taxi: dải màu chặng dẫn tới cổng
            c.fillStyle = S.tint; c.globalAlpha = 0.16;
            rr(c, ox + s * 0.04, ey + s * 0.38, B - s * 0.04, s * 0.24, s * 0.12); c.fill(); c.globalAlpha = 1;
            // thùng hàng
            walls.forEach(function (w) { crate(c, ox + (w % N) * s, oy + Math.floor(w / N) * s, s); });
        }
        function crate(c, x, y, s) {
            var p = s * 0.1, w = s - 2 * p;
            c.fillStyle = 'rgba(0,0,0,.3)'; rr(c, x + p + 2, y + p + 5, w, w, s * 0.1); c.fill();
            c.fillStyle = '#92400e'; rr(c, x + p, y + p + 3, w, w, s * 0.1); c.fill();
            c.fillStyle = '#d97706'; rr(c, x + p, y + p, w, w, s * 0.1); c.fill();
            c.lineWidth = Math.max(1.5, s * 0.035); c.strokeStyle = NIGHT; c.stroke();
            c.strokeStyle = '#92400e'; c.lineWidth = Math.max(1, s * 0.03);
            c.beginPath(); c.moveTo(x + p + w * 0.15, y + p + w * 0.15); c.lineTo(x + p + w * 0.85, y + p + w * 0.85);
            c.moveTo(x + p + w * 0.85, y + p + w * 0.15); c.lineTo(x + p + w * 0.15, y + p + w * 0.85); c.stroke();
            c.strokeStyle = '#fbbf24'; c.globalAlpha = 0.5;
            rr(c, x + p + w * 0.1, y + p + w * 0.1, w * 0.8, w * 0.8, s * 0.06); c.stroke(); c.globalAlpha = 1;
        }
        function shade(hex, k) {
            var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
            var f = function (v) { return Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k); };
            return 'rgb(' + f(r) + ',' + f(g) + ',' + f(b) + ')';
        }
        /** Xe nhìn từ trên, đầu xe theo +x, tâm ở (0,0), dài L rộng D. */
        function body(c, kind, col, L, D, lw) {
            var r = D * 0.3;
            var g = c.createLinearGradient(0, -D / 2, 0, D / 2);
            g.addColorStop(0, shade(col, 0.22)); g.addColorStop(0.5, col); g.addColorStop(1, shade(col, -0.12));
            c.fillStyle = g; rr(c, -L / 2, -D / 2, L, D, r); c.fill();
            c.lineWidth = lw; c.strokeStyle = NIGHT; c.stroke();
            var glass = '#bfdbfe';
            if (kind === 'truck') {
                // buồng lái phía trước, thùng hàng phía sau
                var cab = L * 0.3, gap = D * 0.08;
                c.fillStyle = shade(col, 0.35); rr(c, -L / 2 + D * 0.12, -D / 2 + D * 0.12, L - cab - gap - D * 0.12, D * 0.76, D * 0.14); c.fill();
                c.strokeStyle = shade(col, -0.25); c.lineWidth = lw * 0.6;
                for (var k = 1; k < 5; k++) { var xx = -L / 2 + D * 0.12 + k * (L - cab - gap - D * 0.12) / 5; c.beginPath(); c.moveTo(xx, -D * 0.32); c.lineTo(xx, D * 0.32); c.stroke(); }
                c.fillStyle = glass; c.strokeStyle = NIGHT; c.lineWidth = lw;
                rr(c, L / 2 - cab * 0.62, -D * 0.34, cab * 0.32, D * 0.68, D * 0.1); c.fill(); c.stroke();
            } else if (kind === 'bus') {
                c.fillStyle = shade(col, 0.4); rr(c, -L / 2 + D * 0.18, -D * 0.3, L - D * 0.5, D * 0.6, D * 0.14); c.fill();
                c.fillStyle = 'rgba(30,27,75,.75)';
                for (var w = 0; w < 5; w++) {
                    var bx = -L / 2 + D * 0.3 + w * (L - D * 0.9) / 5;
                    rr(c, bx, -D / 2 + D * 0.05, (L - D * 0.9) / 5 - D * 0.08, D * 0.1, D * 0.04); c.fill();
                    rr(c, bx, D / 2 - D * 0.15, (L - D * 0.9) / 5 - D * 0.08, D * 0.1, D * 0.04); c.fill();
                }
                c.fillStyle = glass; c.strokeStyle = NIGHT; c.lineWidth = lw;
                rr(c, L / 2 - D * 0.3, -D * 0.34, D * 0.16, D * 0.68, D * 0.06); c.fill(); c.stroke();
            } else {
                // xe con / xe van: kính sau, mui, kính trước
                var van = kind === 'van', roofL = L * (van ? 0.56 : 0.4), rx = van ? -L * 0.26 : -L * 0.18;
                c.fillStyle = glass; c.strokeStyle = NIGHT; c.lineWidth = lw;
                rr(c, rx - L * 0.1, -D * 0.33, L * 0.1, D * 0.66, D * 0.08); c.fill(); c.stroke();
                rr(c, rx + roofL, -D * 0.36, L * 0.13, D * 0.72, D * 0.1); c.fill(); c.stroke();
                c.fillStyle = shade(col, 0.3); rr(c, rx, -D * 0.34, roofL, D * 0.68, D * 0.14); c.fill(); c.stroke();
                c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = lw * 0.8;
                c.beginPath(); c.moveTo(rx + roofL + L * 0.04, -D * 0.22); c.lineTo(rx + roofL + L * 0.07, -D * 0.06); c.stroke();
            }
            // đèn pha, đèn hậu
            c.fillStyle = '#fff7ed'; c.strokeStyle = NIGHT; c.lineWidth = lw * 0.7;
            [-1, 1].forEach(function (sd) {
                c.beginPath(); c.ellipse(L / 2 - D * 0.07, sd * D * 0.3, D * 0.05, D * 0.09, 0, 0, 7); c.fill(); c.stroke();
            });
            c.fillStyle = '#fb7185';
            [-1, 1].forEach(function (sd) { rr(c, -L / 2 + lw * 0.3, sd * D * 0.3 - D * 0.07, D * 0.06, D * 0.14, D * 0.03); c.fill(); });
        }
        function carRect(i, S, p) {
            var car = S.cars[i], ins = 0.08;
            var x = car.h ? p : car.lane, y = car.h ? car.lane : p;
            var w = car.h ? car.len : 1, h = car.h ? 1 : car.len;
            return { x: ox + (x + ins) * s, y: oy + (y + ins) * s, w: (w - 2 * ins) * s, h: (h - 2 * ins) * s };
        }
        function drawCar(i, S, t) {
            var car = S.cars[i], R = carRect(i, S, S.vis[i]);
            var lift = S.lift[i], wob = S.wobble[i];
            var cx = R.x + R.w / 2, cy = R.y + R.h / 2;
            var L = car.h ? R.w : R.h, D = car.h ? R.h : R.w;
            var ang = car.h ? (S.front[i] > 0 ? 0 : Math.PI) : (S.front[i] > 0 ? -Math.PI / 2 : Math.PI / 2);
            var sc = 1 + 0.05 * lift, depth = s * (0.07 + 0.05 * lift), lw = Math.max(1.5, s * 0.035);
            var jig = wob ? Math.sin(wob * 22) * wob * s * 0.05 : 0;
            if (car.h) cx += jig; else cy += jig;
            // cổng ra: phần xe vượt khỏi đường thì mờ dần
            var alpha = 1;
            if (i === 0 && S.vis[0] > N - 1.6) alpha = Math.max(0, 1 - (S.vis[0] - (N - 1.6)) / 1.6);
            ctx.globalAlpha = alpha;
            ctx.fillStyle = 'rgba(0,0,0,' + (0.28 + 0.12 * lift) + ')';
            ctx.save(); ctx.translate(cx + depth * 0.4, cy + depth * 1.4); ctx.rotate(ang); ctx.scale(sc, sc);
            rr(ctx, -L / 2, -D / 2, L, D, D * 0.3); ctx.fill(); ctx.restore();
            // thân dưới (độ dày), rồi mặt trên
            ctx.save(); ctx.translate(cx, cy + depth * 0.7 - lift * s * 0.04); ctx.rotate(ang); ctx.scale(sc, sc);
            ctx.fillStyle = shade(S.color[i], -0.45); rr(ctx, -L / 2, -D / 2, L, D, D * 0.3); ctx.fill();
            ctx.lineWidth = lw; ctx.strokeStyle = NIGHT; ctx.stroke(); ctx.restore();
            ctx.save(); ctx.translate(cx, cy - lift * s * 0.06); ctx.rotate(ang); ctx.scale(sc, sc);
            if (i === 0 && S.taxiImg.complete && S.taxiImg.naturalWidth) ctx.drawImage(S.taxiImg, -L / 2 - D * 0.02, -D / 2 - D * 0.02, L + D * 0.04, D * 1.04);
            else body(ctx, S.kind[i], S.color[i], L, D, lw);
            ctx.restore();
            ctx.globalAlpha = 1;
            // gợi ý: viền vàng nhấp nháy quanh xe
            if (S.hint && S.hint[0] === i) {
                var pulse = 0.55 + 0.45 * Math.sin(t * 6);
                ctx.strokeStyle = 'rgba(251,191,36,' + pulse + ')'; ctx.lineWidth = Math.max(3, s * 0.07);
                rr(ctx, R.x - s * 0.06, R.y - s * 0.06, R.w + s * 0.12, R.h + s * 0.12, s * 0.3); ctx.stroke();
            }
            // chọn bằng bàn phím
            if (S.focus && S.sel === i) {
                ctx.setLineDash([s * 0.12, s * 0.08]); ctx.strokeStyle = '#f1f5ff'; ctx.lineWidth = Math.max(2, s * 0.04);
                rr(ctx, R.x - s * 0.05, R.y - s * 0.05, R.w + s * 0.1, R.h + s * 0.1, s * 0.26); ctx.stroke(); ctx.setLineDash([]);
            }
        }
        function draw(S, t) {
            ctx.setTransform(1, 0, 0, 1, 0, 0);
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            if (bg) ctx.drawImage(bg, 0, 0);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            // chỗ đích của gợi ý: khung nét đứt và mũi tên
            if (S.hint) {
                var h = S.hint, R = carRect(h[0], S, h[1]), from = carRect(h[0], S, S.vis[h[0]]);
                ctx.setLineDash([s * 0.14, s * 0.1]); ctx.lineDashOffset = -t * s * 0.6;
                ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = Math.max(2.5, s * 0.05);
                ctx.fillStyle = 'rgba(251,191,36,.14)';
                rr(ctx, R.x, R.y, R.w, R.h, s * 0.26); ctx.fill(); ctx.stroke(); ctx.setLineDash([]);
                arrow(from.x + from.w / 2, from.y + from.h / 2, R.x + R.w / 2, R.y + R.h / 2);
            }
            // xe không kéo trước, xe đang kéo sau cùng để nổi lên trên
            var order = S.cars.map(function (_, i) { return i; }).sort(function (a, b) { return S.lift[a] - S.lift[b]; });
            order.forEach(function (i) { drawCar(i, S, t); });
            gate(S);
        }
        function arrow(x1, y1, x2, y2) {
            var d = Math.hypot(x2 - x1, y2 - y1);
            if (d < s * 0.4) return;
            var ux = (x2 - x1) / d, uy = (y2 - y1) / d, hl = s * 0.22;
            ctx.strokeStyle = '#fde68a'; ctx.fillStyle = '#fde68a'; ctx.lineWidth = Math.max(3, s * 0.08); ctx.lineCap = 'round';
            ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2 - ux * hl, y2 - uy * hl); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x2 - ux * hl - uy * hl * 0.7, y2 - uy * hl + ux * hl * 0.7); ctx.lineTo(x2 - ux * hl + uy * hl * 0.7, y2 - uy * hl - ux * hl * 0.7); ctx.closePath(); ctx.fill();
        }
        /** Thanh chắn cổng: trụ ở mép trên khe cổng, cần sọc đỏ trắng xoay lên khi taxi tới. */
        function gate(S) {
            var px = ox + N * s + F * s * 0.5, py = oy + C.EXIT_ROW * s + s * 0.02, len = s * 0.95;
            ctx.save(); ctx.translate(px, py); ctx.rotate(-S.gate * Math.PI * 0.45 + Math.PI / 2);
            ctx.fillStyle = '#f8fafc'; rr(ctx, 0, -s * 0.06, len, s * 0.12, s * 0.06); ctx.fill();
            ctx.fillStyle = '#ef4444';
            for (var k = 0; k < 4; k++) { ctx.fillRect(len * (0.12 + k * 0.22), -s * 0.06, len * 0.1, s * 0.12); }
            ctx.lineWidth = Math.max(1.5, s * 0.03); ctx.strokeStyle = NIGHT; rr(ctx, 0, -s * 0.06, len, s * 0.12, s * 0.06); ctx.stroke();
            ctx.restore();
            ctx.fillStyle = S.tint; ctx.beginPath(); ctx.arc(px, py, s * 0.11, 0, 7); ctx.fill();
            ctx.lineWidth = Math.max(1.5, s * 0.03); ctx.strokeStyle = NIGHT; ctx.stroke();
        }
        return {
            kind: '2d', el: canvas,
            resize: function () { resize(); },
            level: function () { paintBg(); },
            draw: draw,
            toBoard: function (x, y) { var r = canvas.getBoundingClientRect(); return [(x - r.left - ox) / s, (y - r.top - oy) / s]; },
            /** Toạ độ màn hình của một ô (cho hạt bung, chữ bay). */
            screen: function (x, y) { var r = canvas.getBoundingClientRect(); return [r.left + ox + x * s, r.top + oy + y * s]; },
            show: function (on) { canvas.hidden = !on; },
        };
    }

    // ─── Chọn bàn 2D / 3D ──────────────────────────────────────────────────────
    var board = $('board');
    var v2d = View2D(board), v3d = null, view = v2d;
    function bind(el) {
        el.addEventListener('pointerdown', onDown);
        el.addEventListener('pointermove', onMove);
        el.addEventListener('pointerup', onUp);
        el.addEventListener('pointercancel', onUp);
        el.addEventListener('lostpointercapture', function (e) { if (drag && e.pointerId === drag.id) onUp(e); });
        el.addEventListener('contextmenu', function (e) { e.preventDefault(); });
        el.addEventListener('focus', function () { S.focus = true; need(); });
        el.addEventListener('blur', function () { S.focus = false; need(); });
    }
    bind(board);
    function canWebGL() { try { var c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } }
    var hasGL = canWebGL();
    var savedView = (/(?:^|;\s*)g9k_taxi_view=(2d|3d)/.exec(document.cookie) || [])[1];
    var strong = matchMedia('(pointer: fine)').matches && (navigator.hardwareConcurrency || 4) >= 4;
    var want3d = /[?&]view=3d/.test(location.search) || (!/[?&]view=2d/.test(location.search) && (savedView ? savedView === '3d' : strong));
    $('bView').hidden = !hasGL;
    function viewButton() {
        var is3d = view.kind === '3d';
        $('tView').textContent = is3d ? '2D' : '3D';
        $('bView').setAttribute('aria-label', is3d ? T('Chuyển sang bàn 2D (nhẹ hơn)', 'Switch to the 2D board (lighter)') : T('Chuyển sang bàn 3D', 'Switch to the 3D board'));
    }
    function use(next) {
        if (drag) return;
        view = next;
        v2d.show(next === v2d);
        $('view3d').hidden = next === v2d;
        view.resize(); view.level();
        viewButton();
        need();
    }
    var loading3d = false;
    function load3d(done) {
        if (v3d) return done(v3d);
        if (loading3d) return;
        loading3d = true;
        $('bView').disabled = true;
        var add = function (src, next) { var s = document.createElement('script'); s.src = src; s.onload = next; s.onerror = fail; document.head.appendChild(s); };
        function fail() { loading3d = false; $('bView').disabled = false; $('bView').hidden = true; use(v2d); }
        add('vendor/three-r128.min.js', function () {
            add('chip-taxi-puzzle-3d.js', function () {
                loading3d = false; $('bView').disabled = false;
                try {
                    v3d = window.TaxiView3D($('view3d'), { core: C, state: S, need: need });
                    bind(v3d.el);
                    done(v3d);
                } catch (e) { fail(); }
            });
        });
    }
    $('bView').onclick = function () {
        FX.sound('tap');
        var to3d = view.kind !== '3d';
        document.cookie = 'g9k_taxi_view=' + (to3d ? '3d' : '2d') + ';path=/g/;max-age=31536000;samesite=lax';
        if (to3d) load3d(use); else use(v2d);
    };

    addEventListener('resize', function () { view.resize(); need(); });
    document.addEventListener('visibilitychange', function () { if (!document.hidden) need(); });

    // ─── Mở game ───────────────────────────────────────────────────────────────
    document.querySelectorAll('[aria-label="Đóng"]').forEach(function (b) { b.setAttribute('aria-label', T('Đóng', 'Close')); });
    $('mLabel').textContent = T('Nước đi', 'Moves');
    $('tUndo').textContent = T('Đi lùi', 'Undo');
    $('tReset').textContent = T('Làm lại', 'Restart');
    $('tHint').textContent = T('Gợi ý', 'Hint');
    $('lvTitle').textContent = T('Chọn màn', 'Levels');
    $('sideTitle').textContent = T('Tiến độ', 'Progress');
    $('recLabel').textContent = T('Kỷ lục trên máy này', 'Best on this device');
    $('board').setAttribute('aria-roledescription', T('bãi đỗ xe', 'parking lot'));
    $('keys').innerHTML = T('Phím: <kbd>Space</kbd> chọn xe, <kbd>←↑→↓</kbd> đẩy xe, <kbd>Z</kbd> đi lùi, <kbd>R</kbd> làm lại, <kbd>H</kbd> gợi ý.',
        'Keys: <kbd>Space</kbd> pick a car, <kbd>←↑→↓</kbd> move it, <kbd>Z</kbd> undo, <kbd>R</kbd> restart, <kbd>H</kbd> hint.');
    FX.soundButton($('pick').parentNode);
    document.title = T('Chip Taxi Xếp Xe', 'Chip Taxi Puzzle');

    var first = 0;
    while (first < LEVELS.length - 1 && best[first]) first++;
    if (!isOpen(first)) first = 0;
    var m = /[?&]level=(\d+)/.exec(location.search);
    if (m && LEVELS[m[1] - 1] && isOpen(m[1] - 1)) first = m[1] - 1;
    v2d.resize();
    loadLevel(first, { quiet: true });
    viewButton();
    G9K.ready();
    if (hasGL && want3d) load3d(use);

    // Cho test: đọc trạng thái, không đổi luật.
    window.__taxi = { state: function () { return { level: level, pos: pos.slice(), moves: hist.length, won: won, playing: playing, hinted: hinted, view: view.kind }; }, toScreen: function (x, y) { return view.screen ? view.screen(x, y) : null; } };
})();
