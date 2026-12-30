/* Cờ caro: 5 quân liên tiếp thắng. Đấu với máy, 2 người cùng máy thay lượt (two-players.js), hoặc theo lượt qua link tin nhắn (link-match.js). Viết mới cho Game9K. */
(function () {
    'use strict';
    var $ = function (id) { return document.getElementById(id); };
    var X = 1, O = 2, DIRS = [[0, 1], [1, 0], [1, 1], [1, -1]];
    var LEVELS = [
        { name: T('Dễ', 'Easy'), base: 1000 },
        { name: T('Vừa', 'Medium'), base: 2000 },
        { name: T('Khó', 'Hard'), base: 3000 },
    ];
    var level = 0, NC = 15, NR = 15, tally = [[0, 0], [0, 0], [0, 0]], log = [], round, b, turn, moves, last, winLine, cursor, showCursor = false, cell = 24, windows = [];
    var canvas = $('board'), ctx = canvas.getContext('2d');
    var links = LinkMatch('gomoku', 11), match = null, pending = -1, badLink = false; // ván theo lượt qua link đang mở, ô đang chọn, link vừa mở có hỏng không

    var HELP = [
        T('Xếp 5 dấu X liền nhau (ngang, dọc hoặc chéo) trước máy. Thắng càng nhanh, càng nhiều điểm.',
            'Get five X in a row (any direction) before the computer. Faster wins score more.'),
        T('Hai bạn thay nhau đặt X và O. Ai xếp được 5 dấu liền nhau trước thì thắng.',
            'Take turns placing X and O. The first to get five in a row wins.'),
    ];
    var HINT = T('Nhớ chặn khi máy có 3 dấu liền nhau.', 'Block the computer when it has three in a row.');
    var duo = TwoPlayers({ icons: ['X', 'O'], help: HELP, onMode: function (on) {
        $('bonusCard').hidden = on;
        $('stop').textContent = on ? T('Dừng ván', 'Stop game') : T('Kết thúc lượt', 'End round');
        $('sb2').textContent = on ? T('Số ván thắng', 'Games won') : T('Tỉ số phiên này (Bạn – Máy)', 'This session (You – CPU)');
    } });
    /** Người đang được đặt dấu: chơi với máy thì chỉ X, chơi 2 người thì cả X lẫn O. */
    function canPlay() { return match ? turn === match.side : duo.on ? turn === X || turn === O : turn === X; }
    function live() { return !!match || round.playing(); }
    function say(text) { $('msg').textContent = text; if (duo.on) duo.say(text); }

    $('l1').textContent = T('Mức', 'Level');
    $('l2').textContent = T('Nước của bạn', 'Your moves');
    $('l3').textContent = T('Lượt', 'Turn');
    $('stop').textContent = T('Kết thúc lượt', 'End round');
    $('send').textContent = T('Gửi nước đi', 'Send move');
    $('copy').textContent = T('Sao chép link', 'Copy link');
    $('again').textContent = T('Chơi ván mới', 'New game');
    $('qrBtn').textContent = T('Mã QR', 'QR code');
    $('qrT').textContent = T('Bạn ấy quét mã này bằng camera để mở ván cờ.', 'Your friend scans this with their camera to open the game.');
    $('qrX').textContent = T('Đóng', 'Close');
    $('linkBox').setAttribute('aria-label', T('Link ván cờ', 'Game link'));
    $('sb1').textContent = T('Thưởng nếu thắng ở nước này', 'Bonus if you win on this move');
    $('sb2').textContent = T('Tỉ số phiên này (Bạn – Máy)', 'This session (You – CPU)');
    $('sb3').textContent = T('5 nước gần nhất', 'Last 5 moves');

    // ─── Bàn và luật ─────────────────────────────────────────────────────────
    function at(r, c) { return r >= 0 && c >= 0 && r < NR && c < NC ? b[r * NC + c] : -1; }
    /** Số quân liền nhau của who qua ô i theo hướng d (tính cả ô i) và số đầu còn trống. */
    function line(i, who, d) {
        var r = (i / NC) | 0, c = i % NC, n = 1, open = 0, k;
        for (k = 1; at(r + d[0] * k, c + d[1] * k) === who; k++) n++;
        if (at(r + d[0] * k, c + d[1] * k) === 0) open++;
        for (k = 1; at(r - d[0] * k, c - d[1] * k) === who; k++) n++;
        if (at(r - d[0] * k, c - d[1] * k) === 0) open++;
        return [n, open];
    }
    function five(i, who) {
        for (var k = 0; k < 4; k++) if (line(i, who, DIRS[k])[0] >= 5) return true;
        return false;
    }
    function fiveCells(i, who) {
        var r = (i / NC) | 0, c = i % NC;
        for (var k = 0; k < 4; k++) {
            var d = DIRS[k];
            if (line(i, who, d)[0] < 5) continue;
            var s = 0;
            while (at(r - d[0] * (s + 1), c - d[1] * (s + 1)) === who) s++;
            var out = [];
            for (var j = -s; j < 5 - s; j++) out.push((r + d[0] * j) * NC + c + d[1] * j);
            return out;
        }
        return null;
    }
    function makeWindows() {
        windows = [];
        for (var r = 0; r < NR; r++) for (var c = 0; c < NC; c++) DIRS.forEach(function (d) {
            var er = r + d[0] * 4, ec = c + d[1] * 4;
            if (er < 0 || er >= NR || ec < 0 || ec >= NC) return;
            var w = [];
            for (var k = 0; k < 5; k++) w.push((r + d[0] * k) * NC + c + d[1] * k);
            windows.push(w);
        });
    }

    // ─── Máy ─────────────────────────────────────────────────────────────────
    /** Giá trị của việc who đặt quân ở ô trống i (giả định). */
    function shape(n, open) {
        if (n >= 5) return 1e6;
        if (open === 0) return 0;
        if (n === 4) return open === 2 ? 1e5 : 1e4;
        if (n === 3) return open === 2 ? 5000 : 400;
        if (n === 2) return open === 2 ? 250 : 40;
        return open === 2 ? 10 : 2;
    }
    function pointValue(i, who) {
        b[i] = who;
        var v = 0, fours = 0, threes = 0;
        for (var k = 0; k < 4; k++) {
            var l = line(i, who, DIRS[k]), s = shape(l[0], l[1]);
            if (s >= 1e4 && s < 1e6) fours++;
            if (s === 5000) threes++;
            v += s;
        }
        b[i] = 0;
        if (fours >= 2 || (fours && threes)) v += 8e4; // đòn đôi
        else if (threes >= 2) v += 2e4;
        return v;
    }
    function nearby(dist) {
        var list = [], any = false;
        for (var i = 0; i < NC * NR; i++) {
            if (b[i]) { any = true; continue; }
            var r = (i / NC) | 0, c = i % NC, ok = false;
            for (var dr = -dist; dr <= dist && !ok; dr++) for (var dc = -dist; dc <= dist; dc++) if (at(r + dr, c + dc) > 0) { ok = true; break; }
            if (ok) list.push(i);
        }
        if (!any) list.push(((NR / 2) | 0) * NC + ((NC / 2) | 0));
        return list;
    }
    function ranked(who, attack, defend) {
        return nearby(2).map(function (i) {
            return { i: i, v: pointValue(i, who) * attack + pointValue(i, 3 - who) * defend };
        }).sort(function (a, c) { return c.v - a.v; });
    }
    function easy() {
        var list = ranked(O, 1, 0.6);
        // Thắng ngay thì đi; đối thủ sắp có 5 thì thường (không phải luôn) chặn.
        if (pointValue(list[0].i, O) >= 1e6 || (list[0].v >= 6e5 && Math.random() < 0.8)) return list[0].i;
        list.forEach(function (m) { m.v *= 0.3 + Math.random() * 1.4; });
        list.sort(function (a, c) { return c.v - a.v; });
        if (Math.random() < 0.3) return list[Math.floor(Math.random() * Math.min(6, list.length))].i;
        return list[0].i;
    }
    function medium() {
        var list = ranked(O, 1.15, 1);
        var top = list.filter(function (m) { return m.v >= list[0].v * 0.97; });
        return top[Math.floor(Math.random() * top.length)].i;
    }
    var W = [0, 1, 10, 80, 700, 0];
    function evaluate(who) {
        var me = 0, op = 0;
        for (var k = 0; k < windows.length; k++) {
            var w = windows[k], x = 0, o = 0;
            for (var j = 0; j < 5; j++) { var v = b[w[j]]; if (v === X) x++; else if (v === O) o++; }
            if (x && o) continue;
            if (x) { if (who === X) me += W[x]; else op += W[x]; }
            else if (o) { if (who === O) me += W[o]; else op += W[o]; }
        }
        return me - op * 1.2;
    }
    var deadline, aborted;
    function negamax(depth, alpha, beta, who) {
        if (performance.now() > deadline) { aborted = true; return 0; }
        if (depth === 0) return evaluate(who);
        var list = ranked(who, 1, 0.9).slice(0, 9);
        if (!list.length) return 0;
        var best = -1e9;
        for (var k = 0; k < list.length; k++) {
            var i = list[k].i, v;
            b[i] = who;
            v = five(i, who) ? 1e7 + depth : -negamax(depth - 1, -beta, -alpha, 3 - who);
            b[i] = 0;
            if (aborted) return 0;
            if (v > best) best = v;
            if (v > alpha) alpha = v;
            if (alpha >= beta) break;
        }
        return best;
    }
    function hard() {
        var list = ranked(O, 1.15, 1);
        if (list[0].v >= 1e6) return list[0].i; // thắng ngay hoặc chặn ngay
        var roots = list.slice(0, 12), choice = roots[0].i;
        deadline = performance.now() + 330;
        for (var depth = 2; depth <= 4; depth++) {
            aborted = false;
            var best = -1e9, pick = choice, alpha = -1e9;
            for (var k = 0; k < roots.length; k++) {
                var i = roots[k].i;
                b[i] = O;
                var v = five(i, O) ? 1e8 : -negamax(depth - 1, -1e9, -alpha, X);
                b[i] = 0;
                if (aborted) break;
                if (v > best) { best = v; pick = i; }
                if (v > alpha) alpha = v;
            }
            if (aborted) break;
            choice = pick;
            // Đưa nước tốt nhất lên đầu cho tầng sau.
            roots.sort(function (a, c) { return (c.i === pick) - (a.i === pick); });
        }
        return choice;
    }

    // ─── Vẽ ──────────────────────────────────────────────────────────────────
    var anims = {}, winAt = 0, hover = -1, raf = 0;
    function room() {
        var st = $('stage'), side = $('side'), extra = side.offsetWidth ? side.offsetWidth + 28 : 0;
        return [st.clientWidth - 36 - extra, st.clientHeight - 30];
    }
    function layout() {
        var r = room();
        cell = Math.max(12, Math.floor(Math.min(r[0] / NC, r[1] / NR)));
        var dpr = Math.min(2, window.devicePixelRatio || 1);
        canvas.style.width = cell * NC + 'px'; canvas.style.height = cell * NR + 'px';
        canvas.width = Math.round(cell * NC * dpr); canvas.height = Math.round(cell * NR * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        draw();
    }
    /** Bàn chữ nhật theo khung: ô ≥ 32px khi có thể, lấp gần hết chỗ; đủ chỗ thì 15×15. */
    function pickSize() {
        var r = room(), w = r[0], h = r[1], lim = function (v, lo, hi) { return Math.max(lo, Math.min(hi, v)); };
        if (Math.min(w, h) / 15 >= 34) { NC = NR = 15; }
        else if (h >= w) { NC = lim(Math.floor(w / 32), 9, 15); NR = lim(Math.floor(h / Math.floor(w / NC)), 9, 18); }
        else { NR = lim(Math.floor(h / 32), 9, 15); NC = lim(Math.floor(w / Math.floor(h / NR)), 9, 18); }
        makeWindows();
    }
    function request() { if (!raf) raf = requestAnimationFrame(draw); }
    /** Độ lệch nhỏ cố định cho mỗi ô, để nét trông như viết tay. */
    function wob(i, k) { var v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return (v - Math.floor(v) - 0.5) * cell * 0.08; }
    function mark(i, who, p, alpha) {
        var r = (i / NC) | 0, c = i % NC, x = c * cell, y = r * cell, m = cell * 0.22, e = 1 - Math.pow(1 - p, 2);
        ctx.save(); ctx.globalAlpha = alpha;
        ctx.lineWidth = Math.max(2.2, cell * 0.13); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        if (who === X) {
            ctx.strokeStyle = '#e11d48';
            var p1 = Math.min(1, e * 2), p2 = Math.max(0, e * 2 - 1);
            var ax = x + m + wob(i, 1), ay = y + m + wob(i, 2), bx2 = x + cell - m + wob(i, 3), by2 = y + cell - m + wob(i, 4);
            ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ax + (bx2 - ax) * p1, ay + (by2 - ay) * p1); ctx.stroke();
            if (p2 > 0) {
                var cx2 = x + cell - m + wob(i, 5), cy2 = y + m + wob(i, 6), dx2 = x + m + wob(i, 7), dy2 = y + cell - m + wob(i, 8);
                ctx.beginPath(); ctx.moveTo(cx2, cy2); ctx.lineTo(cx2 + (dx2 - cx2) * p2, cy2 + (dy2 - cy2) * p2); ctx.stroke();
            }
        } else {
            ctx.strokeStyle = '#2563eb';
            var a0 = -Math.PI / 2 + wob(i, 1);
            ctx.beginPath(); ctx.ellipse(x + cell / 2, y + cell / 2, cell / 2 - m * 0.95, cell / 2 - m * 1.05 + wob(i, 2) * 0.5, wob(i, 3), a0, a0 + Math.PI * 2.08 * e); ctx.stroke();
        }
        ctx.restore();
    }
    function draw() {
        raf = 0;
        var bw = cell * NC, bh = cell * NR, now = performance.now(), moving = false, k;
        ctx.fillStyle = '#fffdf6'; ctx.fillRect(0, 0, bw, bh);
        ctx.strokeStyle = '#cfdcf3'; ctx.lineWidth = 1;
        for (k = 1; k < NC; k++) { ctx.beginPath(); ctx.moveTo(k * cell + 0.5, 0); ctx.lineTo(k * cell + 0.5, bh); ctx.stroke(); }
        for (k = 1; k < NR; k++) { ctx.beginPath(); ctx.moveTo(0, k * cell + 0.5); ctx.lineTo(bw, k * cell + 0.5); ctx.stroke(); }
        if (!b) return;
        var win = winLine || [];
        if (last >= 0 && !win.length) {
            ctx.fillStyle = b[last] === X ? 'rgba(225,29,72,.10)' : 'rgba(37,99,235,.12)';
            ctx.fillRect((last % NC) * cell + 1.5, ((last / NC) | 0) * cell + 1.5, cell - 2, cell - 2);
        }
        if (canPlay() && moves === 0 && live() && pending < 0) { // gợi ý lượt đầu: ô giữa nhấp nháy
            var mc = ((NC / 2) | 0), mr = ((NR / 2) | 0), pulse = 0.5 + 0.5 * Math.sin(now / 250);
            ctx.strokeStyle = 'rgba(245,158,11,' + (0.4 + 0.5 * pulse) + ')'; ctx.lineWidth = 3;
            ctx.strokeRect(mc * cell + 2, mr * cell + 2, cell - 3, cell - 3);
            moving = true;
        }
        for (var i = 0; i < NC * NR; i++) {
            if (!b[i]) continue;
            var p = anims[i] ? Math.min(1, (now - anims[i]) / 260) : 1;
            if (p < 1) moving = true; else delete anims[i];
            mark(i, b[i], p, 1);
        }
        if (hover >= 0 && !b[hover] && canPlay() && live()) mark(hover, turn, 1, 0.22);
        if (pending >= 0) mark(pending, turn, 1, 0.5);
        if (win.length) {
            var q = Math.min(1, (now - winAt) / 500), a = win[0], z = win[win.length - 1];
            var ax = (a % NC + 0.5) * cell, ay = (((a / NC) | 0) + 0.5) * cell, zx = (z % NC + 0.5) * cell, zy = (((z / NC) | 0) + 0.5) * cell;
            ctx.save();
            ctx.shadowColor = b[a] === X ? '#fb7185' : '#60a5fa'; ctx.shadowBlur = 18;
            ctx.strokeStyle = 'rgba(251,191,36,.9)'; ctx.lineWidth = cell * 0.32; ctx.lineCap = 'round';
            ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ax + (zx - ax) * q, ay + (zy - ay) * q); ctx.stroke();
            ctx.restore();
            win.forEach(function (j) { mark(j, b[j], 1, 1); });
            if (q < 1) moving = true;
        }
        if (showCursor && cursor !== null && canPlay()) {
            ctx.strokeStyle = '#7c3aed'; ctx.lineWidth = 2.5;
            ctx.strokeRect((cursor % NC) * cell + 2, ((cursor / NC) | 0) * cell + 2, cell - 3, cell - 3);
        }
        if (moving) request();
    }
    function recent() {
        $('recent').innerHTML = log.slice(-5).reverse().map(function (m) {
            return '<li><span class="' + (m.w === X ? 'x">X' : 'o">O') + '</span><span>' + String.fromCharCode(65 + m.i % NC) + (((m.i / NC) | 0) + 1) + '</span></li>';
        }).join('');
    }
    function hud() {
        recent();
        if (duo.on) {
            duo.turn(turn ? turn - 1 : -1);
            var w = duo.wins();
            $('tally').innerHTML = duo.names.map(function (n, k) { return '<div' + (turn === k + 1 ? ' class="cur"' : '') + '><span>' + (k ? 'O' : 'X') + ' · ' + n + '</span><span>' + w[k] + '</span></div>'; }).join('');
            return;
        }
        $('lvl').textContent = LEVELS[level].name;
        $('moves').textContent = moves;
        $('turn').textContent = turn === X ? T('Bạn (X)', 'You (X)') : turn === O ? T('Máy (O)', 'CPU (O)') : '-';
        $('hT').classList.toggle('on', turn === X);
        var bonus = LEVELS[level].base + Math.max(0, 60 - moves - 1) * 20;
        if (turn === X && moves > 0 && !$('side').offsetWidth) $('msg').textContent = T('Thắng ngay: ', 'Win now: ') + num(bonus) + T(' điểm', ' pts');
        $('bonus').textContent = turn ? num(bonus) : '-';
        $('bonusNote').textContent = T('Mức ', 'Level ') + LEVELS[level].name + ': ' + num(LEVELS[level].base) + T(' + 20 mỗi nước dưới 60', ' + 20 per move under 60');
        $('tally').innerHTML = LEVELS.map(function (l, k) { return '<div' + (k === level ? ' class="cur"' : '') + '><span>' + l.name + '</span><span>' + tally[k][0] + ' – ' + tally[k][1] + '</span></div>'; }).join('');
    }
    function cellPoint(i) {
        var box = canvas.getBoundingClientRect();
        return [box.left + (i % NC + 0.5) * cell, box.top + (((i / NC) | 0) + 0.5) * cell];
    }

    // ─── Ván ─────────────────────────────────────────────────────────────────
    /** Ván 2 người: không gửi điểm, nên không có kỷ lục và không lên bảng xếp hạng. */
    function finishDuo(result) {
        var who = result === 'win' ? 0 : result === 'lose' ? 1 : -1, end = result === 'quit' ? duo.stopped() : duo.done(who);
        hud();
        if (winLine) winAt = performance.now();
        draw();
        if (who >= 0) { FX.confetti(); FX.sound('win'); var p = cellPoint(winLine[2]); FX.burst(p[0], p[1], '#fbbf24', 24); }
        else if (result === 'draw') FX.sound('good');
        setTimeout(function () { round.end(undefined, end); addLevels(); }, result === 'quit' ? 0 : 1200);
    }
    function finish(result) {
        turn = 0; hover = -1; say('');
        if (duo.on) return finishDuo(result);
        if (result === 'win') tally[level][0]++; else if (result !== 'draw') tally[level][1]++;
        hud();
        if (winLine) winAt = performance.now();
        draw();
        if (result === 'win') { FX.confetti(); FX.sound('win'); var wp = cellPoint(winLine[2]); FX.burst(wp[0], wp[1], '#fbbf24', 24); }
        else if (result === 'lose') { FX.sound('lose'); FX.shake(canvas); }
        else if (result === 'draw') FX.sound('good');
        var score = result === 'win' ? LEVELS[level].base + Math.max(0, 60 - moves) * 20 : result === 'draw' ? 100 : 0;
        var head = result === 'win' ? T('Bạn thắng!', 'You win!') : result === 'draw' ? T('Hoà', 'Draw') : result === 'quit' ? T('Bỏ cuộc', 'Gave up') : T('Máy thắng', 'The computer wins');
        setTimeout(function () {
            round.end(score, { won: result === 'win', chipKey: 'l' + level, heading: head, text: T('Mức ', 'Level ') + LEVELS[level].name + ' · ' + moves + T(' nước của bạn', ' moves by you') });
            addLevels();
        }, result === 'quit' ? 0 : 900);
    }
    function place(i, who) {
        b[i] = who; last = i; anims[i] = performance.now(); log.push({ w: who, i: i });
        FX.sound(who === X ? 'tap' : 'drop');
        if (who === X || duo.on) { moves++; if (moves === 1) say(''); }
        if (five(i, who)) { winLine = fiveCells(i, who); return finish(who === X ? 'win' : 'lose'); }
        if (b.indexOf(0) < 0) return finish('draw');
        turn = 3 - who; hud(); draw();
        if (turn === O && !duo.on) {
            $('msg').textContent = T('Máy đang nghĩ…', 'Thinking…');
            setTimeout(function () {
                if (!round.playing() || turn !== O) return;
                var m = level === 0 ? easy() : level === 1 ? medium() : hard();
                $('msg').textContent = '';
                place(m, O);
            }, 60);
        }
    }
    function play(i) {
        if (match) return pick(i);
        if (!round.playing() || !canPlay() || i < 0) return;
        if (b[i]) { FX.shake(canvas); FX.sound('bad'); return; }
        place(i, turn);
    }
    canvas.addEventListener('pointerup', function (e) {
        var box = canvas.getBoundingClientRect();
        var c = Math.floor((e.clientX - box.left) / cell), r = Math.floor((e.clientY - box.top) / cell);
        if (r < 0 || c < 0 || r >= NR || c >= NC) return;
        showCursor = false; cursor = r * NC + c;
        play(cursor);
    });
    canvas.addEventListener('pointermove', function (e) {
        if (e.pointerType !== 'mouse' || !b) return;
        var box = canvas.getBoundingClientRect();
        var c = Math.floor((e.clientX - box.left) / cell), r = Math.floor((e.clientY - box.top) / cell);
        var h = r < 0 || c < 0 || r >= NR || c >= NC ? -1 : r * NC + c;
        if (h !== hover) { hover = h; request(); }
    });
    canvas.addEventListener('pointerleave', function () { hover = -1; request(); });
    addEventListener('keydown', function (e) {
        if (!live() || (e.target && /^(BUTTON|INPUT)$/.test(e.target.tagName))) return;
        var mv = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] }[e.key];
        if (mv) {
            e.preventDefault();
            var r = Math.min(NR - 1, Math.max(0, ((cursor / NC) | 0) + mv[0])), c = Math.min(NC - 1, Math.max(0, cursor % NC + mv[1]));
            cursor = r * NC + c; showCursor = true; request();
        } else if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault(); showCursor = true; play(cursor);
        }
    });
    duo.stop($('stop'), function () { if (match) return leave(); if (round.playing() && turn) finish('quit'); });
    addEventListener('resize', function () { if (b) layout(); });

    // ─── Theo lượt qua link ──────────────────────────────────────────────────
    /** Trang game9k.com bao quanh (cùng nguồn) nếu có, để link gửi đi mở đúng trang chơi. */
    function host() {
        try { if (window.parent !== window && window.parent.location.origin === location.origin) return window.parent; } catch (e) { /* trang khác nguồn */ }
        return window;
    }
    function url() { var w = host(); return w.location.origin + w.location.pathname + links.encode(match); }
    function tell(text) { $('msg').textContent = text; }
    function copy() {
        // Không dùng hộp thoại prompt: khung game trên trang chơi bị sandbox chặn hộp thoại. Hiện link ngay trên trang để tự chép.
        var link = url(), manual = function () {
            var box = $('linkBox');
            box.value = link; box.hidden = false;
            tell(T('Chép link này và gửi cho bạn:', 'Copy this link and send it to your friend:'));
            try { box.focus({ preventScroll: true }); box.select(); } catch (e) { /* vẫn chép tay được */ }
        };
        if (!navigator.clipboard) return manual();
        navigator.clipboard.writeText(link).then(function () { tell(T('Đã chép link. Dán vào tin nhắn cho bạn.', 'Link copied. Paste it in a message.')); }, manual);
    }
    /** Mã QR của link, cho bạn ngồi cạnh quét. Vẽ ngay trên máy (vendor/qrcode-generator, chỉ tải khi bấm), không gửi link đi đâu. */
    var qrLib = null;
    function showQr() {
        if (!match) return;
        var link = url();
        if (!qrLib) qrLib = new Promise(function (ok, no) {
            var s = document.createElement('script');
            s.src = 'vendor/qrcode-generator.min.js'; s.onload = ok; s.onerror = function () { qrLib = null; s.remove(); no(); };
            document.head.appendChild(s);
        });
        qrLib.then(function () {
            if (!match) return;
            var q = window.qrcode(0, 'M');
            q.addData(link); q.make();
            $('qrPic').innerHTML = q.createSvgTag({ cellSize: 4, margin: 0, scalable: true });
            $('qr').hidden = false;
            try { $('qrX').focus({ preventScroll: true }); } catch (e) { /* vẫn đóng được bằng chạm */ }
        }, copy); // không tải được bộ vẽ mã: vẫn đưa link
    }
    function hideQr() { if ($('qr').hidden) return; $('qr').hidden = true; $('qrPic').innerHTML = ''; try { $('qrBtn').focus({ preventScroll: true }); } catch (e) { /* nút đã ẩn */ } }
    function share() {
        if (!navigator.share) return copy();
        var won = links.winner(match.moves);
        navigator.share({
            title: T('Cờ caro Game9K', 'Game9K Gomoku'),
            text: won ? T('Xong ván cờ caro rồi, mở ra xem nhé!', 'Our gomoku game is over, take a look!') : T('Tới lượt bạn trong ván cờ caro!', 'Your turn in our gomoku game!'),
            url: url(),
        }).catch(function (e) { if (!e || e.name !== 'AbortError') copy(); });
    }
    function status() {
        var won = links.winner(match.moves), full = match.moves.length === NC * NR;
        if (won) return won === match.side ? T('Bạn thắng!', 'You win!') : T('Bạn ấy thắng ván này.', 'Your friend wins this one.');
        if (full) return T('Hoà.', 'Draw.');
        if (turn !== match.side) return T('Gửi link để bạn ấy đi tiếp.', 'Send the link so your friend can move.');
        var mark = match.side === X ? 'X' : 'O';
        return pending < 0 ? T('Tới lượt bạn (' + mark + '): chọn một ô.', 'Your turn (' + mark + '): pick a square.') : T('Bấm Gửi nước đi để chốt.', 'Press Send move to confirm.');
    }
    function matchHud() {
        var won = links.winner(match.moves), over = won || match.moves.length === NC * NR, mine = turn === match.side;
        $('lvl').textContent = '#' + match.id.slice(0, 4);
        moves = match.moves.length;
        $('moves').textContent = moves;
        $('turn').textContent = over ? '-' : mine ? T('Bạn (', 'You (') + (turn === X ? 'X)' : 'O)') : T('Bạn ấy', 'Friend');
        $('hT').classList.toggle('on', mine);
        $('send').textContent = mine ? T('Gửi nước đi', 'Send move') : over ? T('Gửi kết quả', 'Send result') : T('Gửi lại link', 'Send again');
        $('send').disabled = mine && pending < 0;
        $('copy').hidden = !match.moves.length || mine;
        $('qrBtn').hidden = $('copy').hidden;
        $('again').hidden = !over;
        $('linkBox').hidden = true;
        recent();
        tell(match.note === 'old' ? T('Link này cũ hơn ván đang nhớ.', 'That link is older than your game.') : match.note === 'other' ? T('Link không khớp ván đang nhớ.', 'That link does not match your game.') : status());
    }
    function chrome(on) {
        document.body.classList.toggle('by-link', on);
        $('send').hidden = !on; $('copy').hidden = !on;
        if (!on) { $('again').hidden = true; $('linkBox').hidden = true; $('qrBtn').hidden = true; hideQr(); }
        $('l1').textContent = on ? T('Ván', 'Game') : T('Mức', 'Level');
        $('l2').textContent = on ? T('Số nước', 'Moves') : T('Nước của bạn', 'Your moves');
        $('stop').textContent = on ? T('Rời ván', 'Leave') : T('Kết thúc lượt', 'End round');
    }
    function enter(m) {
        match = m; pending = -1; duo.on = false;
        document.body.classList.remove('duo', 'duo-face');
        document.querySelector('.cover').hidden = true;
        NC = NR = links.size; makeWindows();
        b = new Int8Array(NC * NR); log = []; anims = {}; hover = -1; last = -1; winLine = null; showCursor = false;
        m.moves.forEach(function (i, n) { b[i] = (n % 2) + 1; last = i; log.push({ w: b[i], i: i }); });
        var won = links.winner(m.moves);
        if (won) { winLine = fiveCells(last, won); winAt = performance.now(); }
        turn = won || m.moves.length === NC * NR ? 0 : (m.moves.length % 2) + 1;
        if (last >= 0) anims[last] = performance.now();
        cursor = ((NR / 2) | 0) * NC + ((NC / 2) | 0);
        chrome(true); matchHud(); layout();
    }
    function pick(i) {
        if (!canPlay() || i < 0) return;
        if (b[i]) { FX.shake(canvas); FX.sound('bad'); return; }
        pending = i; match.note = ''; FX.sound('tap'); matchHud(); draw();
    }
    /** Báo trang chơi để đếm: chỉ tên bước, không mã ván, không nước đi (docs/nghiep-vu/153). */
    function report(step) {
        try { if (window.parent !== window) window.parent.postMessage({ type: 'g9k:match', step: step }, location.origin); } catch (e) { /* không trong Game9K */ }
    }
    function send() {
        if (!match) return;
        if (pending >= 0) {
            var i = pending;
            match.moves.push(i); match.note = '';
            links.save(match);
            enter(match);
            FX.sound('drop');
            var won = links.winner(match.moves);
            if (won) FX.confetti();
            if (match.moves.length === 1) report('invite');
            if (won || match.moves.length === NC * NR) report('finish');
        }
        share();
    }
    function leave() {
        match = null; pending = -1; turn = 0; moves = 0; b = null; log = []; last = -1; winLine = null;
        chrome(false); hud(); pickSize(); layout();
        var cover = document.querySelector('.cover');
        cover.hidden = false;
        fillLinks(cover);
    }
    /** Nút mời bạn và tối đa 3 ván đang chơi qua link, trên màn mở đầu và màn hết lượt. */
    function fillLinks(cover) {
        var old = cover.querySelectorAll('.by-link-box');
        for (var k = 0; k < old.length; k++) old[k].remove();
        function box() { var d = document.createElement('div'); d.className = 'by-link-box'; return d; }
        function button(into, label, fn, mine) {
            var btn = document.createElement('button');
            btn.type = 'button'; btn.textContent = label; btn.onclick = fn; if (mine) btn.className = 'mine'; into.appendChild(btn);
        }
        var games = links.list().filter(function (m) { return m.moves.length; }).map(function (m) {
            var over = links.winner(m.moves) || m.moves.length === links.size * links.size;
            return { m: m, over: over, mine: !over && (m.moves.length % 2) + 1 === m.side };
        });
        var open = function (g) { return function () { enter(g.m); }; };
        // Trên cùng: ván đang chờ mình đi (và lời báo link hỏng), để không phải cuộn mới thấy.
        var top = box(), waiting = games.filter(function (g) { return g.mine; }).slice(0, 3);
        top.classList.add('turn');
        if (badLink) { var p = document.createElement('p'); p.textContent = T('Link ván cờ này không đọc được. Nhờ bạn gửi lại link mới nhất.', 'This game link cannot be read. Ask your friend to send the latest one.'); top.appendChild(p); }
        waiting.forEach(function (g) { button(top, T('Tới lượt bạn', 'Your turn') + ' · #' + g.m.id.slice(0, 4), open(g), true); });
        var first = cover.querySelector('.duo-setup') || cover.querySelector('.levels');
        if (top.firstChild && first && first.parentNode === cover) cover.insertBefore(top, first);
        cover.classList.toggle('has-turn', !!top.parentNode);
        // Cuối màn: lời mời, rồi các ván còn lại.
        var rest = box();
        button(rest, T('✉️ Chơi với bạn qua tin nhắn', '✉️ Play a friend by message'), function () { enter(links.create()); });
        games.filter(function (g) { return !g.mine; }).slice(0, 3 - waiting.length).forEach(function (g) {
            button(rest, (g.over ? T('Đã xong', 'Finished') : T('Đợi bạn ấy', "Friend's turn")) + ' · #' + g.m.id.slice(0, 4), open(g));
        });
        cover.appendChild(rest);
    }
    /** Mở link bạn gửi: #match=… trên trang chơi (hoặc ngay trên trang game). */
    function fromLink() {
        var hash = String(host().location.hash || ''), from = links.parse(hash);
        if (!from) {
            // Link ván bị cắt hay sửa: nói rõ ở màn mở đầu thay vì im lặng.
            if (/^#match=/.test(hash) && !match && !round.playing()) { badLink = true; fillLinks(document.querySelector('.cover')); }
            return;
        }
        if (round.playing()) return; // đang dở ván với máy thì không cắt ngang
        badLink = false;
        var m = links.open(from);
        if (m.fresh) report('open');
        enter(m);
    }
    $('send').onclick = send;
    $('copy').onclick = copy;
    $('qrBtn').onclick = showQr;
    $('qrX').onclick = hideQr;
    $('qr').onclick = function (e) { if (e.target === this) hideQr(); };
    addEventListener('keydown', function (e) { if (e.key === 'Escape') hideQr(); });
    $('again').onclick = function () { enter(links.create()); };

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
            };
            box.appendChild(btn);
        });
        duo.setup(box);
        fillLinks(cover);
        if (first) {
            var demo = document.createElement('div');
            demo.className = 'demo'; demo.setAttribute('aria-hidden', 'true');
            demo.innerHTML = '<i>X</i><i>X</i><i>X</i><i>X</i><i>X</i>';
            cover.insertBefore(demo, cover.querySelector('p'));
        }
    }

    // Khoảnh khắc Game9K: the board as letters ('x' you, 'o' the computer), drawn again on the card (no picture).
    if (window.G9K && G9K.scene) G9K.scene(function () {
        if (match || !b || !moves || duo.on) return null; // thẻ ghi 'x' là bạn, 'o' là máy: ván 2 người không có thẻ này
        var s = '';
        for (var i = 0; i < b.length; i++) s += b[i] === X ? 'x' : b[i] === O ? 'o' : '.';
        return winLine && winLine.length ? { c: NC, r: NR, b: s, w: winLine.slice(0, 9) } : { c: NC, r: NR, b: s };
    });
    round = Round({
        title: T('Cờ caro', 'Gomoku'),
        help: HELP[0],
        chip: { hint: HINT },
        start: function () {
            match = null; pending = -1; chrome(false);
            duo.begin();
            this.chip.hint = duo.on ? '' : HINT; // lời nhắc nói về máy: ván 2 người không hiện
            pickSize();
            b = new Int8Array(NC * NR); moves = 0; last = -1; winLine = null; turn = duo.on ? duo.starter + 1 : X;
            cursor = ((NR / 2) | 0) * NC + ((NC / 2) | 0); showCursor = false;
            anims = {}; hover = -1; winAt = 0; log = [];
            hud(); layout();
            say(turn === O ? T('Chạm một ô để đặt O', 'Tap a square to place O') : T('Chạm một ô để đặt X', 'Tap a square to place X'));
            canvas.focus({ preventScroll: true });
        },
    });
    addLevels(true);
    FX.soundButton($('foot'));
    pickSize(); moves = 0; hud(); layout();
    fromLink();
    var page = host(), again = function () { fromLink(); };
    page.addEventListener('hashchange', again);
    addEventListener('pagehide', function () { page.removeEventListener('hashchange', again); });
})();
