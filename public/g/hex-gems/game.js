/** Ngọc lục giác · màn hình, thao tác, lượt chơi (docs/nghiep-vu/145-ngoc-luc-giac.md). Luật ở core.js. Mã của Game9K. */
(function () {
    'use strict';
    var C = window.HexCore, $ = function (id) { return document.getElementById(id); };
    var canvas = $('board'), ctx = canvas.getContext('2d');
    var state = null, kept = null, selected = -1, cursor = { q: 0, r: 0 }, drag = null, inRound = false, readySent = false;
    var SQ3 = Math.sqrt(3);
    $('l1').textContent = T('Chặng', 'Stage');
    $('l2').textContent = T('Điểm', 'Score');
    $('l3').textContent = T('Hàng', 'Lines');
    $('l4').textContent = T('Combo', 'Combo');
    $('next').textContent = T('Chặng tiếp', 'Next stage');

    function hexPath(x, y, s) {
        ctx.beginPath();
        for (var i = 0; i < 6; i++) {
            var a = Math.PI / 3 * i - Math.PI / 6, px = x + s * Math.cos(a), py = y + s * Math.sin(a);
            if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath();
    }
    function cellXY(q, r, size, cx, cy) { return [cx + size * SQ3 * (q + r / 2), cy + size * 1.5 * r]; }
    function nearestCell(px, py, size, cx, cy) {
        var best = null, bd = 1e9;
        state.board.cells.forEach(function (c) {
            var p = cellXY(c.q, c.r, size, cx, cy), d = (p[0] - px) * (p[0] - px) + (p[1] - py) * (p[1] - py);
            if (d < bd) { bd = d; best = c; }
        });
        return best;
    }
    function layout() {
        var box = canvas.parentElement.getBoundingClientRect();
        var w = Math.max(280, Math.min(box.width - 8, 520)), h = Math.max(300, Math.min(box.height - 8, 560));
        var dpr = Math.min(2, window.devicePixelRatio || 1);
        canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
        canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        var radius = state ? state.level.radius : 3;
        var size = Math.min(w / (SQ3 * (2 * radius + 1.6)), (h - 110) / (1.5 * (2 * radius + 1) + 1));
        return { w: w, h: h, size: size, cx: w / 2, cy: (h - 96) / 2, trayY: h - 62 };
    }
    function drawGem(x, y, s, color, alpha) {
        var g = C.GEMS[color];
        ctx.globalAlpha = alpha == null ? 1 : alpha;
        hexPath(x, y, s * 0.92); ctx.fillStyle = g.face; ctx.fill();
        hexPath(x, y, s * 0.92); ctx.strokeStyle = g.edge; ctx.lineWidth = 2; ctx.stroke();
        hexPath(x - s * 0.18, y - s * 0.2, s * 0.34); ctx.fillStyle = g.light; ctx.globalAlpha = (alpha == null ? 1 : alpha) * 0.85; ctx.fill();
        ctx.globalAlpha = 1;
    }
    function draw() {
        if (!state) return;
        var L = layout(), size = L.size;
        ctx.clearRect(0, 0, L.w, L.h);
        ctx.fillStyle = '#312e81'; ctx.fillRect(0, 0, L.w, L.h);
        state.board.cells.forEach(function (c) {
            var p = cellXY(c.q, c.r, size, L.cx, L.cy);
            if (c.id in state.tiles) { drawGem(p[0], p[1], size, state.tiles[c.id]); return; }
            hexPath(p[0], p[1], size * 0.92); ctx.fillStyle = '#1e1b4b'; ctx.fill(); ctx.strokeStyle = '#4c4a8a'; ctx.lineWidth = 1.5; ctx.stroke();
        });
        var piece = selected >= 0 ? state.tray[selected] : null;
        var anchor = drag && drag.cell ? drag.cell : (piece ? cursor : null);
        if (piece && anchor) {
            var ok = C.fits(state, piece, anchor.q, anchor.r);
            piece.offsets.forEach(function (o) {
                var p = cellXY(anchor.q + o[0], anchor.r + o[1], size, L.cx, L.cy);
                hexPath(p[0], p[1], size * 0.92); ctx.fillStyle = ok ? 'rgba(52,211,153,.45)' : 'rgba(251,113,133,.45)'; ctx.fill();
            });
        }
        if (piece && !drag) {
            var cp = cellXY(cursor.q, cursor.r, size, L.cx, L.cy);
            hexPath(cp[0], cp[1], size * 0.98); ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 3; ctx.stroke();
        }
        for (var i = 0; i < C.SLOTS; i++) {
            var tx = L.w / 2 + (i - 1) * (size * 2.6), ty = L.trayY, p = state.tray[i];
            hexPath(tx, ty, size * 1.05); ctx.fillStyle = i === selected ? '#fbbf24' : '#1e1b4b'; ctx.fill();
            ctx.strokeStyle = i === selected ? '#fff' : '#4c4a8a'; ctx.lineWidth = i === selected ? 3 : 1.5; ctx.stroke();
            if (p) {
                var cx = 0, cy = 0; p.offsets.forEach(function (o) { cx += o[0]; cy += o[1]; }); cx /= p.offsets.length; cy /= p.offsets.length;
                p.offsets.forEach(function (o) {
                    var q = cellXY(o[0] - cx, o[1] - cy, size * 0.62, tx, ty);
                    drawGem(q[0], q[1], size * 0.62, p.color);
                });
            }
        }
        if (drag && drag.piece) {
            var cx2 = 0, cy2 = 0; drag.piece.offsets.forEach(function (o) { cx2 += o[0]; cy2 += o[1]; }); cx2 /= drag.piece.offsets.length; cy2 /= drag.piece.offsets.length;
            drag.piece.offsets.forEach(function (o) {
                var q = cellXY(o[0] - cx2, o[1] - cy2, size * 0.62, drag.x, drag.y);
                drawGem(q[0], q[1], size * 0.62, drag.piece.color, 0.9);
            });
        }
    }
    function hud() {
        $('stage').textContent = (state.index + 1) + '/10';
        $('score').textContent = num(state.score);
        $('lines').textContent = state.lines + '/' + state.level.goal;
        $('combo').textContent = '×' + state.combo;
    }
    function save() { if (state) G9K.save(C.pack(state), { progress: C.reached(C.pack(state)) }); }
    function sound(name) { if (window.FX && FX.sound) FX.sound(name); }
    function tryPlace(slot, q, r) {
        var move = C.place(state, slot, q, r);
        if (!move) { sound('bad'); return false; }
        selected = -1; drag = null; cursor = { q: q, r: r };
        sound(move.lines.length ? 'win' : 'tap');
        hud(); save(); draw();
        if (state.phase === 'stageclear') {
            var b = $('banner'); b.textContent = T('Qua chặng ', 'Stage clear ') + (state.index + 1) + ' · ' + num(state.score); b.hidden = false;
            $('next').hidden = false; $('next').focus({ preventScroll: true });
        } else if (state.phase === 'victory' || state.phase === 'gameover') {
            finish();
        }
        return true;
    }
    function finish() {
        var won = state.phase === 'victory';
        inRound = false;
        sound(won ? 'win' : 'bad');
        round.end(state.score, { heading: won ? T('Qua hết 10 chặng', 'All 10 stages clear') : T('Hết nước đi', 'No moves left'), text: T('Điểm lượt này', 'Your score this round') + ' · ' + state.lines + ' ' + T('hàng', 'lines'), won: won, stats: { moves: state.moves, lines: state.lines, combo: state.bestCombo } });
        G9K.save({ stage: state.index, score: state.score, lines: state.lines, moves: state.moves, done: true }, { progress: C.reached({ stage: state.index }) });
    }
    function start(saved) {
        var resumed = saved ? C.resume(saved) : null;
        state = resumed || C.createRun();
        selected = -1; drag = null; cursor = { q: 0, r: 0 };
        $('banner').hidden = true; $('next').hidden = true;
        inRound = true;
        hud(); draw(); save();
        if (!readySent) { readySent = true; G9K.ready(); }
    }
    var round = Round({
        title: T('Ngọc lục giác', 'Hex Gems'),
        help: T('Kéo cụm ngọc vào bàn tổ ong. Hàng đầy theo một trong ba hướng thì nổ. Đủ số hàng của chặng thì sang chặng; hết nước đi thì dừng.', 'Drag gem clusters onto the honeycomb. A full line in any of three directions bursts. Clear the stage goal to move on; stop when no move fits.'),
        chip: { hint: T('Để ý cả ba hướng, đừng chỉ lấp một hàng.', 'Watch all three directions, not just one line.') },
        start: function () { start(null); }
    });
    $('next').onclick = function () {
        if (C.nextStage(state)) { $('banner').hidden = true; $('next').hidden = true; selected = -1; hud(); draw(); save(); }
    };
    function pos(e) { var b = canvas.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; }
    function traySlot(px, py) {
        var L = layout(), size = L.size;
        for (var i = 0; i < C.SLOTS; i++) {
            var tx = L.w / 2 + (i - 1) * (size * 2.6);
            if (Math.abs(px - tx) < size * 1.3 && Math.abs(py - L.trayY) < size * 1.3) return i;
        }
        return -1;
    }
    canvas.addEventListener('pointerdown', function (e) {
        if (!round.playing() || state.phase !== 'playing') return;
        var p = pos(e), slot = traySlot(p[0], p[1]);
        if (slot >= 0 && state.tray[slot]) {
            selected = slot; drag = { piece: state.tray[slot], x: p[0], y: p[1], cell: null, slot: slot };
            canvas.setPointerCapture(e.pointerId); draw(); return;
        }
        var L = layout(), cell = nearestCell(p[0], p[1], L.size, L.cx, L.cy);
        if (cell && selected >= 0) tryPlace(selected, cell.q, cell.r);
    });
    canvas.addEventListener('pointermove', function (e) {
        if (!drag) return;
        var p = pos(e), L = layout();
        drag.x = p[0]; drag.y = p[1];
        drag.cell = p[1] < L.trayY - 40 ? nearestCell(p[0], p[1], L.size, L.cx, L.cy) : null;
        draw();
    });
    canvas.addEventListener('pointerup', function (e) {
        if (!drag) return;
        var slot = drag.slot, cell = drag.cell; drag = null;
        if (cell) tryPlace(slot, cell.q, cell.r); else draw();
    });
    canvas.addEventListener('keydown', function (e) {
        if (!round.playing() || state.phase !== 'playing') return;
        if (e.key >= '1' && e.key <= '3') { var s = Number(e.key) - 1; if (state.tray[s]) { selected = s; draw(); } e.preventDefault(); return; }
        var d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
        if (d) {
            var nq = cursor.q + d[0], nr = cursor.r + d[1];
            if (state.board.cells.some(function (c) { return c.q === nq && c.r === nr; })) cursor = { q: nq, r: nr };
            draw(); e.preventDefault(); return;
        }
        if (e.key === 'Enter' && selected >= 0) { tryPlace(selected, cursor.q, cursor.r); e.preventDefault(); }
    });
    window.addEventListener('resize', draw);
    G9K.load({ progress: function (s) { return C.reached(s); }, show: function (s) { return C.label(s); }, round: ['stage'] }).then(function (saved) { kept = saved; });
})();
