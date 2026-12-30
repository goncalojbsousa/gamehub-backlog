/* Luật ô ăn quan (dân gian), hàm thuần: dùng chung cho ván thật, cho máy tính nước và cho ván qua link (link-match.js).
   Ô đánh số theo vòng ngược chiều kim đồng hồ: 0 = quan, 1..5 = dân của bên 0, 6 = quan, 7..11 = dân của bên 1. */
(function () {
    'use strict';
    var QUAN = 10, MAX_TURNS = 240;
    var ROWS = [[1, 2, 3, 4, 5], [7, 8, 9, 10, 11]];

    function fresh() {
        var d = [];
        for (var i = 0; i < 12; i++) d.push(i % 6 ? 5 : 0);
        return { d: d, q: { 0: true, 6: true }, sc: [0, 0], debt: [0, 0], qk: [0, 0] };
    }
    function clone(x) { return { d: x.d.slice(), q: { 0: x.q[0], 6: x.q[6] }, sc: x.sc.slice(), debt: x.debt.slice(), qk: x.qk.slice() }; }
    function isQ(i) { return i === 0 || i === 6; }
    function nx(i, dir) { return (i + dir + 12) % 12; }
    function has(x, i) { return x.d[i] > 0 || (isQ(i) && x.q[i]); }
    function rowSum(x, side) { return ROWS[side].reduce(function (a, i) { return a + x.d[i]; }, 0); }
    function over(x) { return !x.q[0] && !x.q[6] && x.d[0] === 0 && x.d[6] === 0; }

    function stop(rec, x, i, why) { if (rec) rec(x, i, 'stop', why); }
    /** Đi một nước: bốc ô cell rải theo dir. rec(x, ô, kiểu) ghi từng bước để vẽ. */
    function play(x, side, cell, dir, rec) {
        var n = x.d[cell], pos = cell, picks = 0;
        x.d[cell] = 0;
        if (rec) rec(x, cell, 'pick');
        for (;;) {
            while (n > 0) { pos = nx(pos, dir); x.d[pos]++; n--; if (rec) rec(x, pos, 'drop'); }
            var a = nx(pos, dir);
            if (isQ(a) && has(x, a)) return stop(rec, x, a, 'quan'); // gặp ô quan: mất lượt
            if (x.d[a] > 0) { // bốc tiếp
                if (++picks > 80) return stop(rec, x, a, 'long');
                n = x.d[a]; x.d[a] = 0; pos = a;
                if (rec) rec(x, a, 'pick');
                continue;
            }
            var b = nx(a, dir);
            while (has(x, b)) { // ăn liên hoàn
                if (isQ(b) && x.q[b] && x.d[b] < 5) return stop(rec, x, b, 'non'); // quan non
                x.sc[side] += x.d[b] + (isQ(b) && x.q[b] ? QUAN : 0);
                x.d[b] = 0; if (isQ(b) && x.q[b]) { x.q[b] = false; x.qk[side]++; }
                if (rec) rec(x, b, 'cap', side);
                a = nx(b, dir);
                if (has(x, a)) return stop(rec, x, a, 'full');
                b = nx(a, dir);
            }
            return stop(rec, x, b, 'empty');
        }
    }
    /** Đầu lượt: hàng trống thì rải lại 5 dân (vay nếu thiếu). false = không thể đi, hết ván. */
    function prepare(x, side) {
        if (rowSum(x, side) > 0) return true;
        var other = 1 - side, own = Math.min(5, Math.max(0, x.sc[side])), borrow = 5 - own;
        if (borrow > Math.max(0, x.sc[other])) return false;
        x.sc[side] -= own; x.sc[other] -= borrow; x.debt[side] += borrow;
        ROWS[side].forEach(function (i) { x.d[i] = 1; });
        return true;
    }
    /** Hết quan, tàn dân: mỗi bên thu dân trên hàng mình, rồi trả nợ. */
    function finish(x) {
        [0, 1].forEach(function (side) {
            ROWS[side].forEach(function (i) { x.sc[side] += x.d[i]; x.d[i] = 0; });
        });
        [0, 1].forEach(function (side) { x.sc[side] -= x.debt[side]; x.sc[1 - side] += x.debt[side]; x.debt[side] = 0; });
    }
    function moves(x, side) {
        var list = [];
        ROWS[side].forEach(function (i) { if (x.d[i] > 0) { list.push([i, 1]); list.push([i, -1]); } });
        return list;
    }

    // ─── Ván là một dãy nước đi (bên 0 đi trước, hai bên thay nhau) ──────────
    /** Một nước viết thành số 0..23: ô × 2, cộng 1 nếu rải theo chiều tăng số ô. */
    function code(cell, dir) { return cell * 2 + (dir > 0 ? 1 : 0); }
    function decode(c) { return [c >> 1, c & 1 ? 1 : -1]; }
    /**
     * Chạy lại cả ván từ đầu. null nếu có nước sai luật. Trả về thế cờ `s` (đã rải lại dân cho bên sắp đi,
     * hoặc đã thu quân nếu ván xong), bên sắp đi `side`, `over` và điểm cuối `score` khi ván xong.
     */
    function replay(list) {
        var s = fresh(), side = 0, n;
        for (n = 0; n < list.length; n++) {
            if (over(s) || n >= MAX_TURNS || !prepare(s, side)) return null; // ván đã xong: không còn nước nào
            var m = decode(list[n]);
            if (ROWS[side].indexOf(m[0]) < 0 || !s.d[m[0]]) return null;
            play(s, side, m[0], m[1]);
            side = 1 - side;
        }
        var done = over(s) || n >= MAX_TURNS || !prepare(s, side);
        if (done) finish(s);
        return { s: s, side: side, over: done, score: done ? [Math.max(0, s.sc[0]), Math.max(0, s.sc[1])] : null };
    }

    window.MandarinRules = {
        QUAN: QUAN, MAX_TURNS: MAX_TURNS, ROWS: ROWS,
        fresh: fresh, clone: clone, isQ: isQ, has: has, rowSum: rowSum, over: over, play: play, prepare: prepare, finish: finish, moves: moves,
        code: code, decode: decode, replay: replay,
        /** Khuôn cho link-match.js: 24 mã nước, mỗi nước một ký tự. */
        link: {
            codes: 24, max: MAX_TURNS, width: 1,
            play: function (list) {
                var r = replay(list);
                if (!r) return null;
                return { over: r.over, winner: !r.over || r.score[0] === r.score[1] ? 0 : r.score[0] > r.score[1] ? 1 : 2, turn: r.side + 1, score: r.score };
            },
        },
    };
})();
