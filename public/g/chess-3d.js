/*
 * Cờ vua 3D đấu với máy, 2 người cùng máy thay lượt (two-players.js), hoặc theo lượt qua link tin nhắn (link-match.js,
 * luật chạy lại ván ở chess-link-rules.js). Viết mới cho Game9K: quân cờ đá dựng bằng code (không
 * tải mô hình), bàn cờ dưới trời sao, quân bị ăn vỡ thành mảnh đá.
 * Tệp này là luật ván và giao diện. Luật cờ và máy chơi ở chess-core.js, cảnh 3D ở
 * chess-3d-scene.js, bàn 2D ở chess-board-2d.js (dùng chung với Cờ vua Thang Đấu).
 * three.js r128 trong vendor/ chỉ nạp khi chơi bàn 3D.
 */
(function () {
    'use strict';
    var $ = function (id) { return document.getElementById(id); };
    var C = window.Chess;
    var LEVELS = [
        { name: T('Dễ', 'Easy'), base: 1000 },
        { name: T('Vừa', 'Medium'), base: 2000 },
        { name: T('Khó', 'Hard'), base: 3000 },
    ];
    var level = 0, tally = [[0, 0], [0, 0], [0, 0]], round, s, busy = true, over = false, selected = -1, legal = [], lastMove = null;
    var myMoves = 0, moveLog = [], cursor = 12, showCursor = false;
    var CL = window.ChessLink, links = LinkMatch('chess', CL.link), match = null, ui; // ván theo lượt qua link đang mở, phần giao diện dùng chung (link-match-panel.js)
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var coarse = window.matchMedia && matchMedia('(pointer: coarse)').matches;

    var HELP = [
        T('Bạn cầm quân trắng. Chạm một quân rồi chạm ô sáng để đi. Chiếu hết vua đen để thắng; thắng càng nhanh, điểm càng cao. Kéo để xoay bàn 3D; máy yếu thì chọn Bàn 2D.',
            'You play White. Tap a piece, then a glowing square. Checkmate the black king to win; faster wins score more. Drag to turn the 3D board; on a slow device pick the 2D board.'),
        T('Hai bạn thay nhau đi, quân trắng đi trước. Ngồi cạnh nhau thì bàn tự xoay về phía người đang đi. Chiếu hết vua bên kia để thắng.',
            'Take turns, White first. Side by side, the board turns to the player to move. Checkmate the other king to win.'),
    ];
    var spin = true; // ngồi cạnh nhau: bàn tự xoay theo lượt, tắt được
    var duo = TwoPlayers({ icons: ['♚\uFE0E', '♚\uFE0E'], help: HELP, onMode: function (on) {
        $('stop').textContent = on ? T('Dừng ván', 'Stop game') : T('Xin thua', 'Resign');
        $('sb1').textContent = on ? T('Số ván thắng', 'Games won') : T('Tỉ số phiên này (Bạn – Máy)', 'This session (You – CPU)');
        $('spin').hidden = !on || duo.face();
        spinText();
    } });
    function spinText() { $('spin').textContent = spin ? T('Tự xoay: bật', 'Auto-turn: on') : T('Tự xoay: tắt', 'Auto-turn: off'); $('spin').setAttribute('aria-pressed', String(spin)); }
    /** Người cầm quân màu này (1 trắng, -1 đen). Người đi trước ván này cầm trắng. */
    function seatOf(color) { return color === 1 ? duo.starter : 1 - duo.starter; }
    /** Quân đang được đi: chơi với máy thì chỉ trắng, chơi 2 người thì cả hai. */
    function canPlay() { return match ? s.turn === myColor() : duo.on || s.turn === 1; }
    /** Ván qua link: người mời cầm trắng, người nhận cầm đen. */
    function myColor() { return match && match.side === 2 ? -1 : 1; }
    function live() { return !!match || (!!round && round.playing()); }
    function say(text) { $('msg').textContent = text; if (duo.on) duo.say(text); }
    /** Đặt bàn cho ván 2 người: đối diện thì đứng yên, người 1 ở dưới; cạnh nhau thì xoay theo lượt. */
    function seatBoard(done) {
        if (!view) { if (done) done(); return; }
        var low = match ? myColor() : !duo.on ? 1 : !duo.face() && spin ? s.turn : seatOf(1) === 0 ? 1 : -1;
        view.seat(low === -1, !match && duo.face() ? -low : 0, done);
    }

    $('l1').textContent = T('Mức', 'Level');
    $('l2').textContent = T('Nước của bạn', 'Your moves');
    $('l3').textContent = T('Lượt', 'Turn');
    $('stop').textContent = T('Xin thua', 'Resign');
    $('sb1').textContent = T('Tỉ số phiên này (Bạn – Máy)', 'This session (You – CPU)');
    $('sb2').textContent = T('Các nước đã đi', 'Moves');
    $('promoText').textContent = T('Phong tốt thành:', 'Promote to:');

    // ─── Bàn 3D hoặc bàn 2D ──────────────────────────────────────────────────
    // Bàn 3D ở chess-3d-scene.js, bàn 2D ở chess-board-2d.js (dùng chung với Cờ vua Thang Đấu).
    // three.js chỉ được nạp khi chơi bàn 3D: chọn bàn 2D hoặc máy không có WebGL thì không tải.
    var viewEl = $('view'), view = null, viewReady = false;
    viewEl.setAttribute('aria-label', T('Bàn cờ vua. Phím mũi tên chọn ô, Enter để đi.', 'Chess board. Arrow keys pick a square, Enter moves.'));
    /** Bàn 2D đá cẩm thạch và gỗ, cùng màu với bàn 3D dưới trời sao. */
    var STONE = {
        frame: ['#45342b', '#2a1f1a'], dark: '#7b604a', light: '#eadcc2', coord: '#e3cc9f', font: 'system-ui, sans-serif',
        white: ['#d8ccb4', '#fffaf0', '#c9bb9f', '#6d5f4a'], black: ['#141827', '#4a5272', '#10131f', '#05060c'],
        last: 'rgba(251,191,36,.32)', check: 'rgba(239,68,68,.6)', sel: 'rgba(251,191,36,.45)', move: 'rgba(52,211,153,.9)', take: 'rgba(251,113,133,.95)',
        svg: { white: ['#f4ebd9', '#6d5f4a'], black: ['#1b1f2e', '#05060c'] },
    };
    var MODE_KEY = 'g9k-co-vua-3d-ban';
    function savedMode() { try { return localStorage.getItem(MODE_KEY); } catch (e) { return null; } }
    function saveMode(m) { try { localStorage.setItem(MODE_KEY, m); } catch (e) { /* chơi tiếp, chỉ không nhớ */ } }
    var wantMode = /[?&]view=2d/.test(location.search) ? '2d' : /[?&]view=3d/.test(location.search) ? '3d' : savedMode() === '2d' ? '2d' : '3d';
    var hasGL = (function () {
        try {
            var c = document.createElement('canvas'), gl = c.getContext('webgl') || c.getContext('experimental-webgl');
            if (!gl) return false;
            var lose = gl.getExtension('WEBGL_lose_context');
            if (lose) lose.loseContext();
            return true;
        } catch (e) { return false; }
    })();
    var threeState = window.THREE ? 'ok' : '';
    /** Nạp three.js từ vendor/ (cùng thư mục) khi lần đầu cần bàn 3D. */
    function loadThree(cb) {
        if (threeState === 'ok' || threeState === 'fail') return cb();
        var waiting = loadThree.wait || (loadThree.wait = []);
        waiting.push(cb);
        if (waiting.length > 1) return;
        // Cùng lúc nạp procedural-textures.js (vân bề mặt viết bằng code, tài liệu 66); thiếu tệp này bàn vẫn chạy, chỉ không có vân.
        var left = 2;
        function done() { if (--left === 0) flush(); }
        var sc = document.createElement('script');
        sc.src = 'vendor/three-r128.min.js';
        sc.onload = function () { threeState = window.THREE ? 'ok' : 'fail'; done(); };
        sc.onerror = function () { threeState = 'fail'; done(); };
        var tx = document.createElement('script');
        tx.src = 'procedural-textures.js';
        tx.onload = tx.onerror = done;
        function flush() { var list = loadThree.wait; loadThree.wait = null; list.forEach(function (f) { f(); }); }
        document.head.appendChild(sc);
        document.head.appendChild(tx);
    }
    function makeView() {
        if (wantMode === '3d' && hasGL && threeState !== 'ok' && threeState !== 'fail') {
            $('mode').disabled = true;
            return loadThree(makeView);
        }
        $('mode').disabled = false;
        if (view) { view.dispose(); view = null; }
        if (wantMode === '3d' && hasGL) { view = window.Board3D(viewEl, { coarse: coarse, reduce: reduce }); if (!view) hasGL = false; }
        if (!view) view = window.Board2D(viewEl, { reduce: reduce, theme: STONE });
        // Không có WebGL: chỉ còn bàn 2D, ẩn nút đổi.
        $('mode').hidden = !hasGL || threeState === 'fail';
        $('mode').textContent = view.kind === '3d' ? T('Bàn 2D', '2D board') : T('Bàn 3D', '3D board');
        $('mode').setAttribute('aria-label', view.kind === '3d' ? T('Chuyển sang bàn 2D', 'Switch to the 2D board') : T('Chuyển sang bàn 3D', 'Switch to the 3D board'));
        document.body.classList.toggle('flat', view.kind === '2d');
        if (s) { view.set(s.b); seatBoard(); if (selected >= 0) view.lift(selected, 0.14); paint(); }
        if (!viewReady) { viewReady = true; G9K.ready(); }
    }
    $('mode').onclick = function () {
        if (!view) return;
        wantMode = view.kind === '3d' ? '2d' : '3d';
        saveMode(wantMode);
        makeView();
    };
    $('spin').onclick = function () { spin = !spin; spinText(); if (duo.on && round.playing() && !over) seatBoard(); };
    function paint() {
        if (!view) return;
        var check = s && !over && C.inCheck(s) ? s.k[s.turn === 1 ? 0 : 1] : -1;
        view.marks({ legal: legal, sel: selected, last: lastMove, check: check, cursor: showCursor ? cursor : -1 });
    }

    // ─── Bảng bên, ô quân đã ăn, HUD ─────────────────────────────────────────
    var GLYPH_B = ['', '\u265F\uFE0E', '\u265E\uFE0E', '\u265D\uFE0E', '\u265C\uFE0E', '\u265B\uFE0E'];
    var GLYPH_W = ['', '\u2659\uFE0E', '\u2658\uFE0E', '\u2657\uFE0E', '\u2656\uFE0E', '\u2655\uFE0E'];
    var START_COUNT = [0, 8, 2, 2, 2, 1];
    /** Hai quân trở lên cùng loại viết gọn: ♟×3, để hàng không tràn màn hình hẹp. */
    function group(glyph, n) { return n <= 0 ? '' : n === 1 ? glyph : n === 2 ? glyph + glyph : glyph + '<small>×' + n + '</small>'; }
    function captures() {
        var left = [0, 0, 0, 0, 0, 0, 0], right = [0, 0, 0, 0, 0, 0, 0], mat = 0;
        for (var sq = 0; sq < 64; sq++) {
            var v = s.b[sq];
            if (!v) continue;
            if (v > 0) left[v]++; else right[-v]++;
            mat += (v > 0 ? 1 : -1) * C.VAL[Math.abs(v)];
        }
        var me = '', cpu = '';
        for (var t = 5; t >= 1; t--) {
            // Quân phong cấp làm số quân vượt ban đầu: khi đó không vẽ thêm gì.
            me += group(GLYPH_B[t], START_COUNT[t] - right[t]);
            cpu += group(GLYPH_W[t], START_COUNT[t] - left[t]);
        }
        var lead = Math.round(mat / 100);
        $('capMe').innerHTML = me + (lead > 0 ? '<em>+' + lead + '</em>' : '');
        $('capCpu').innerHTML = cpu + (lead < 0 ? '<em>+' + -lead + '</em>' : '');
    }
    function moveList() {
        var rows = '';
        for (var i = 0; i < moveLog.length; i += 2) rows += '<li><i>' + (i / 2 + 1) + '.</i><span>' + moveLog[i] + '</span><span>' + (moveLog[i + 1] || '') + '</span></li>';
        $('log').innerHTML = rows;
        $('log').scrollTop = 1e6;
        if (s) captures();
    }
    function hud() {
        moveList();
        if (match) {
            var mineNow = !over && s.turn === myColor();
            $('lvl').textContent = '#' + match.id.slice(0, 4);
            $('moves').textContent = match.moves.length;
            $('turn').textContent = over ? '-' : mineNow ? T('Bạn', 'You') : T('Bạn ấy', 'Friend');
            $('hT').classList.toggle('on', mineNow);
            return;
        }
        if (duo.on) {
            var who = over ? -1 : seatOf(s.turn), w = duo.wins();
            duo.turn(who);
            $('tally').innerHTML = duo.names.map(function (n, k) { return '<div' + (k === who ? ' class="cur"' : '') + '><span>' + n + '</span><span>' + w[k] + '</span></div>'; }).join('');
            return;
        }
        $('lvl').textContent = LEVELS[level].name;
        $('moves').textContent = myMoves;
        var mine = s && s.turn === 1 && !over;
        $('turn').textContent = over || !s ? '-' : mine ? T('Bạn', 'You') : T('Máy', 'CPU');
        $('hT').classList.toggle('on', !!(mine && round && round.playing()));
        $('tally').innerHTML = LEVELS.map(function (l, k) {
            return '<div' + (k === level ? ' class="cur"' : '') + '><span>' + l.name + '</span><span>' + tally[k][0] + ' – ' + tally[k][1] + '</span></div>';
        }).join('');
    }

    // ─── Đi quân ─────────────────────────────────────────────────────────────
    function doMove(m, byPlayer) {
        busy = true;
        if (duo.on) say('');
        var before = s.turn, text = C.san(s, m), capSq = m.flag === 1 ? m.to - 8 * before : m.cap ? m.to : -1, capV = capSq >= 0 ? s.b[capSq] : 0;
        C.play(s, m);
        if (match && byPlayer) ui.push(match, CL.code(m)); // nhớ ngay trên máy; chưa gửi thì còn rút lại được
        moveLog.push(text);
        lastMove = m;
        if (byPlayer) myMoves++;
        selected = -1; legal = [];
        paint();
        hud();
        view.move(m, before, function () {
            if (m.promo) {
                var p = view.screenOf(m.to, 0.6);
                FX.burst(p[0], p[1], '#fbbf24', 22);
                FX.sound('good');
            } else if (capSq < 0) FX.sound('tap');
            paint();
            if (match) return settle();
            var st = C.status(s);
            if (st !== 'play') return finish(st);
            if (s.turn === -1 && !duo.on) return cpuTurn();
            var mine = s;
            function ready() {
                if (s !== mine || over || !round.playing()) return; // ván đã dừng trong lúc bàn xoay
                busy = false;
                hud();
                say(C.inCheck(s) ? T('Chiếu! Hãy cứu vua.', 'Check! Save your king.') : '');
            }
            if (duo.on) seatBoard(ready); else ready();
        }, function () {
            // Quân bị ăn: bàn 3D vỡ thành mảnh đá, bàn 2D phồng rồi mờ; cả hai bắn hạt và kêu "cạch".
            var p = view.screenOf(capSq, 0.4);
            FX.burst(p[0], p[1], capV > 0 ? '#f4ebd9' : '#8d96b3', 16);
            FX.sound('drop');
        });
    }
    function cpuTurn() {
        $('msg').textContent = T('Máy đang nghĩ…', 'Thinking…');
        hud();
        var started = performance.now();
        requestAnimationFrame(function () {
            setTimeout(function () {
                if (!round.playing() || over) return;
                var m = C.bestMove(s, level);
                // Mức dễ nghĩ quá nhanh: chờ một chút cho giống người đang nghĩ.
                var wait = Math.max(0, 420 - (performance.now() - started));
                setTimeout(function () {
                    if (!round.playing() || over) return;
                    $('msg').textContent = '';
                    doMove(m, false);
                }, wait);
            }, 30);
        });
    }

    function select(sq) {
        if (selected >= 0 && selected !== sq) view.lift(selected, 0);
        selected = sq;
        legal = sq >= 0 ? C.legalMoves(s).filter(function (m) { return m.from === sq; }) : [];
        if (sq >= 0) { view.lift(sq, 0.14); FX.sound('tap'); }
        paint();
    }
    function tapSquare(sq) {
        if (busy || over || !view || !live() || !canPlay() || sq < 0) return;
        var to = legal.filter(function (m) { return m.to === sq; });
        if (selected >= 0 && to.length) {
            if (to.length > 1) return askPromotion(to);
            view.lift(selected, 0);
            return doMove(to[0], true);
        }
        if (s.b[sq] * s.turn > 0) {
            if (sq === selected) { view.lift(sq, 0); select(-1); return; }
            select(sq);
            if (!legal.length) { FX.sound('bad'); FX.shake(viewEl); say(T('Quân này chưa đi được.', 'This piece cannot move now.')); }
            else if (moveLog.length < 2) say(T('Chạm ô sáng để đi', 'Tap a glowing square'));
            return;
        }
        if (selected >= 0) { FX.sound('bad'); view.lift(selected, 0); select(-1); }
    }
    function askPromotion(options) {
        busy = true;
        var box = $('promoBtns'), dark = s.turn === -1;
        box.innerHTML = '';
        $('promo').classList.toggle('turned', duo.face() && seatOf(s.turn) === 1); // chữ quay về phía người 2
        [C.Q, C.R, C.B, C.N].forEach(function (t) {
            var b = document.createElement('button');
            b.textContent = (dark ? GLYPH_B : GLYPH_W)[t];
            b.setAttribute('aria-label', [T('Hậu', 'Queen'), T('Xe', 'Rook'), T('Tượng', 'Bishop'), T('Mã', 'Knight')][[C.Q, C.R, C.B, C.N].indexOf(t)]);
            b.onclick = function () {
                $('promo').hidden = true;
                view.lift(selected, 0);
                doMove(options.filter(function (m) { return m.promo === t; })[0], true);
            };
            box.appendChild(b);
        });
        $('promo').hidden = false;
        box.firstChild.focus({ preventScroll: true });
    }

    // ─── Chạm, kéo xoay (bàn 3D), bàn phím ──────────────────────────────────
    var down = null;
    viewEl.addEventListener('pointerdown', function (e) {
        if (!view || e.target !== view.canvas) return; // nút phong cấp nằm trong khung bàn
        down = { x: e.clientX, y: e.clientY, base: view.view(), drag: false };
        try { viewEl.setPointerCapture(e.pointerId); } catch (err) { /* không sao */ }
    });
    viewEl.addEventListener('pointermove', function (e) {
        if (!down) return;
        var dx = e.clientX - down.x, dy = e.clientY - down.y;
        if (!down.drag && Math.abs(dx) + Math.abs(dy) > 12) down.drag = true;
        if (down.drag) view.orbit(dx * 0.006, dy * 0.005, down.base);
    });
    viewEl.addEventListener('pointerup', function (e) {
        var d = down;
        down = null;
        if (d && !d.drag) { showCursor = false; tapSquare(view.squareAt(e.clientX, e.clientY)); paint(); }
    });
    viewEl.addEventListener('pointercancel', function () { down = null; });
    viewEl.addEventListener('keydown', function (e) {
        if (!live() || e.target !== viewEl) return;
        var mv = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
        if (mv) {
            e.preventDefault();
            if (match ? myColor() === -1 : duo.on && (!duo.face() && spin ? s.turn === -1 : seatOf(1) === 1)) mv = [-mv[0], -mv[1]]; // bên đen đang ở dưới
            cursor = Math.max(0, Math.min(7, (cursor >> 3) + mv[1])) * 8 + Math.max(0, Math.min(7, (cursor & 7) + mv[0]));
            showCursor = true; paint();
        } else if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault(); showCursor = true; tapSquare(cursor); paint();
        }
    });

    // ─── Ván ─────────────────────────────────────────────────────────────────
    var DRAW_WHY = {
        stalemate: T('Hết nước đi mà không bị chiếu: hoà.', 'No legal move and not in check: draw.'),
        repeat: T('Cùng một thế cờ lặp lại ba lần: hoà.', 'The same position three times: draw.'),
        fifty: T('50 nước không ăn quân, không đi tốt: hoà.', '50 moves without a capture or pawn move: draw.'),
        material: T('Không bên nào còn đủ quân để chiếu hết: hoà.', 'Neither side can checkmate: draw.'),
    };
    /** Ván 2 người: không gửi điểm, nên không có kỷ lục và không lên bảng xếp hạng. */
    function finishDuo(st) {
        var who = st === 'mate' ? seatOf(-s.turn) : -1;
        var end = st === 'quit' ? duo.stopped() : duo.done(who, who < 0 ? '' : T('Chiếu hết! ', 'Checkmate! ') + duo.names[who] + T(' thắng!', ' wins!'), DRAW_WHY[st]);
        paint(); hud();
        if (who >= 0) { FX.confetti(); FX.sound('win'); } else if (st !== 'quit') FX.sound('good');
        $('msg').textContent = '';
        setTimeout(function () { round.end(undefined, end); addLevels(); }, st === 'quit' ? 0 : 1400);
    }
    function finish(st) {
        over = true; busy = true; selected = -1; legal = [];
        if (duo.on) return finishDuo(st);
        var result = st === 'quit' ? 'quit' : st === 'mate' ? (s.turn === -1 ? 'win' : 'lose') : 'draw';
        if (result === 'win') tally[level][0]++; else if (result !== 'draw') tally[level][1]++;
        paint(); hud();
        if (result === 'win') { FX.confetti(); FX.sound('win'); }
        else if (result === 'lose') { FX.sound('lose'); FX.shake(viewEl); }
        else if (result === 'draw') FX.sound('good');
        var base = LEVELS[level].base;
        var score = result === 'win' ? base + Math.max(0, 80 - myMoves) * 15 : result === 'draw' ? Math.round(base / 5) : 0;
        var head = result === 'win' ? T('Chiếu hết! Bạn thắng', 'Checkmate! You win') : result === 'draw' ? T('Hoà', 'Draw') : result === 'quit' ? T('Bạn xin thua', 'You resigned') : T('Máy chiếu hết', 'Checkmated');
        var line = T('Mức ', 'Level ') + LEVELS[level].name + ' · ' + myMoves + T(' nước của bạn', ' moves by you');
        $('msg').textContent = '';
        setTimeout(function () {
            round.end(score, { won: result === 'win', chipKey: 'l' + level, heading: head, text: result === 'draw' ? DRAW_WHY[st] + ' ' + line : line });
            addLevels();
        }, result === 'quit' ? 0 : 1100);
    }
    duo.stop($('stop'), function () { if (match) return leave(); if (round.playing() && !over) { $('promo').hidden = true; finish('quit'); } });

    function addLevels(first) {
        var cover = document.querySelector('.cover');
        var box = document.createElement('div');
        box.className = 'levels';
        LEVELS.forEach(function (l, k) {
            var btn = document.createElement('button');
            btn.textContent = l.name;
            btn.setAttribute('aria-pressed', k === level ? 'true' : 'false');
            btn.onclick = function () {
                level = k;
                box.querySelectorAll('button').forEach(function (x, j) { x.setAttribute('aria-pressed', j === k ? 'true' : 'false'); });
                hud();
            };
            box.appendChild(btn);
        });
        duo.setup(box);
        ui.fill(cover);
        if (first) {
            var demo = document.createElement('div');
            demo.className = 'demo'; demo.setAttribute('aria-hidden', 'true');
            demo.textContent = '\u2655\uFE0E\u2656\uFE0E\u2657\uFE0E\u2658\uFE0E\u2659\uFE0E';
            cover.insertBefore(demo, cover.querySelector('p'));
        }
    }

    // ─── Theo lượt qua link (docs/nghiep-vu/156) ─────────────────────────────
    function chrome(on) {
        if (!on) ui.off();
        $('l1').textContent = on ? T('Ván', 'Game') : T('Mức', 'Level');
        $('l2').textContent = on ? T('Số nước', 'Moves') : T('Nước của bạn', 'Your moves');
        $('stop').textContent = on ? T('Rời ván', 'Leave') : T('Xin thua', 'Resign');
        $('sb1').parentNode.hidden = on; // tỉ số phiên chơi với máy không thuộc về ván này
    }
    /** Bàn đứng yên theo đúng dãy nước của ván: tới lượt ai, hay ván đã xong. */
    function settle() {
        if (!match) return;
        var st = ui.hud(match), why = st.state.status;
        over = st.over; busy = false; selected = -1; legal = [];
        paint(); hud();
        var line = ui.note(match);
        if (!line && over) {
            line = why === 'mate' ? (st.winner === match.side ? T('Chiếu hết! Bạn thắng.', 'Checkmate! You win.') : T('Bạn ấy chiếu hết ván này.', 'Your friend wins by checkmate.'))
                : why === 'long' ? T('Ván đã dài ' + CL.MAX + ' nước: hoà.', 'The game reached ' + CL.MAX + ' moves: draw.') : DRAW_WHY[why];
        } else if (!line) {
            line = st.mine ? (C.inCheck(s) ? T('Chiếu! Hãy cứu vua.', 'Check! Save your king.') : myColor() === 1 ? T('Tới lượt bạn (quân trắng).', 'Your turn (White).') : T('Tới lượt bạn (quân đen).', 'Your turn (Black).'))
                : match.sent === false ? T('Bấm Gửi nước đi để bạn ấy đi tiếp.', 'Press Send move so your friend can play.') : T('Gửi link để bạn ấy đi tiếp.', 'Send the link so your friend can move.');
        }
        say(line);
        return st;
    }
    /** Mở một ván: nước mới nhất là của bạn ấy thì cho xem quân đi rồi mới tới lượt mình. */
    function enter(m, calm) {
        match = m; duo.on = false;
        document.body.classList.remove('duo', 'duo-face');
        document.querySelector('.cover').hidden = true;
        $('promo').hidden = true;
        chrome(true);
        var n = m.moves.length, theirs = !calm && !!view && n > 0 && !m.note && (n % 2 === 1 ? 1 : 2) !== m.side; // nước cuối do bên kia đi
        var r = CL.replay(theirs ? m.moves.slice(0, n - 1) : m.moves);
        s = r.s; moveLog = r.sans; lastMove = r.last; over = false; busy = true; selected = -1; legal = []; showCursor = false;
        [['capMe', 1], ['capCpu', -1]].forEach(function (c) { $(c[0]).classList.toggle('far', c[1] !== myColor()); });
        if (view) { view.resetView(); view.set(s.b); seatBoard(); }
        ui.hud(m);
        paint(); hud();
        if (!theirs) { settle(); return; }
        say(T('Bạn ấy vừa đi:', 'Your friend just played:'));
        var mv = CL.find(C, s, m.moves[n - 1]);
        setTimeout(function () { if (match === m && s === r.s) doMove(mv, false); }, reduce ? 60 : 350);
    }
    /** Xem lại ván: bàn sau n nước đầu, không nhận nước đi (busy). Nước vừa xem được tô sáng. */
    function review(m, n) {
        var r = CL.replay(m.moves.slice(0, n));
        s = r.s; moveLog = r.sans; lastMove = r.last; over = false; busy = true; selected = -1; legal = []; showCursor = false;
        $('promo').hidden = true;
        if (view) view.set(s.b);
        paint(); moveList();
        $('moves').textContent = n; $('turn').textContent = '-'; $('hT').classList.remove('on');
    }
    function leave() {
        match = null; chrome(false);
        s = C.start(); over = false; busy = true; selected = -1; legal = []; lastMove = null; myMoves = 0; moveLog = [];
        $('promo').hidden = true;
        if (view) { view.resetView(); view.set(s.b); seatBoard(); }
        paint(); hud(); say('');
        var cover = document.querySelector('.cover');
        cover.hidden = false;
        ui.fill(cover);
    }
    ui = LinkMatch.ui({
        links: links, foot: $('foot'), before: $('mode'), enter: enter, view: review, tell: say,
        busy: function () { return round.playing(); },
        words: {
            bad: T('Link ván cờ vua này không đọc được. Nhờ bạn gửi lại link mới nhất.', 'This game link cannot be read. Ask your friend to send the latest one.'),
            title: T('Cờ vua Game9K', 'Game9K Chess'),
            turn: T('Tới lượt bạn trong ván cờ vua!', 'Your turn in our chess game!'),
            over: T('Xong ván cờ vua rồi, mở ra xem nhé!', 'Our chess game is over, take a look!'),
        },
    });

    round = Round({
        title: T('Cờ vua 3D', 'Chess 3D'),
        help: HELP[0],
        chip: {}, // chỉ màn chờ và màn kết quả: bàn kín khung, bong bóng sẽ che quân
        start: function () {
            match = null; chrome(false);
            s = C.start(); over = false; busy = false; selected = -1; legal = []; lastMove = null; myMoves = 0; moveLog = [];
            duo.begin();
            if (duo.on) { duo.icon(seatOf(1), '#3b3f5c', '#fff7e6'); duo.icon(seatOf(-1), '#f8f1e3', '#141827'); }
            // Quân mỗi người đã ăn nằm về phía người đó.
            [['capMe', 1], ['capCpu', -1]].forEach(function (c) { $(c[0]).classList.toggle('far', duo.on ? seatOf(c[1]) === 1 : c[1] === -1); });
            if (view) { view.resetView(); view.set(s.b); seatBoard(); }
            paint(); hud();
            say(T('Chạm một quân trắng để đi', 'Tap a white piece to move'));
            viewEl.focus({ preventScroll: true });
        },
    });
    addLevels(true);
    FX.soundButton($('foot'));
    s = C.start();
    hud();
    makeView(); // báo sẵn sàng khi bàn đầu tiên đã vẽ
    ui.start();
    // Cho test và đo đạc (không ảnh hưởng ván chơi).
    window.__chess3d = {
        view: function () { return view; }, state: function () { return s; }, busy: function () { return busy; },
        load: function (fen) { s = C.fromFen(fen); lastMove = null; selected = -1; legal = []; if (view) view.set(s.b); paint(); hud(); },
    };
})();
