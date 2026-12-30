/*
 * Chơi theo lượt qua link tin nhắn (docs/nghiep-vu/153): mỗi người đi một nước rồi gửi link cho bạn.
 * Link mang cả ván ở phần sau dấu # (không gửi lên máy chủ); máy nhận kiểm lại từng nước.
 * Máy chỉ nhớ các ván trong localStorage. Không có tên người, không chat, không thông báo, không tính điểm.
 */
(function () {
    'use strict';
    var KEEP = 10, DAYS = 30, DIRS = [[0, 1], [1, 0], [1, 1], [1, -1]];

    window.LinkMatch = function (game, size) {
        var key = 'g9k-match-' + game;

        /** Người thắng sau dãy nước (1 đi trước, 2 đi sau), 0 nếu chưa ai; null nếu dãy nước sai luật. */
        function winner(moves) {
            var b = [], won = 0;
            for (var n = 0; n < moves.length; n++) {
                var i = moves[n], who = (n % 2) + 1;
                if (won || i !== Math.floor(i) || i < 0 || i >= size * size || b[i]) return null;
                b[i] = who;
                var r = Math.floor(i / size), c = i % size;
                DIRS.forEach(function (d) {
                    var run = 1;
                    [1, -1].forEach(function (s) {
                        for (var k = 1; ; k++) {
                            var y = r + d[0] * k * s, x = c + d[1] * k * s;
                            if (y < 0 || x < 0 || y >= size || x >= size || b[y * size + x] !== who) break;
                            run++;
                        }
                    });
                    if (run >= 5) won = who;
                });
            }
            return won;
        }
        function encode(m) {
            return '#match=1.' + m.id + '.' + m.moves.map(function (i) { return (i < 36 ? '0' : '') + i.toString(36); }).join('');
        }
        function parse(hash) {
            var p = /^#match=1\.([a-z0-9]{6})\.((?:[0-9a-z]{2})+)$/.exec(String(hash || ''));
            if (!p || p[2].length > size * size * 2) return null;
            var moves = p[2].match(/../g).map(function (s) { return parseInt(s, 36); });
            return winner(moves) === null ? null : { id: p[1], moves: moves };
        }
        function list() {
            try {
                var all = JSON.parse(localStorage.getItem(key)) || [], old = Date.now() - DAYS * 864e5;
                return all.filter(function (m) { return m && m.at > old && Array.isArray(m.moves) && winner(m.moves) !== null; });
            } catch (e) { return []; }
        }
        function save(m) {
            var all = list().filter(function (x) { return x.id !== m.id; });
            all.unshift({ id: m.id, moves: m.moves, side: m.side, at: Date.now() });
            try { localStorage.setItem(key, JSON.stringify(all.slice(0, KEEP))); } catch (e) { /* chế độ riêng tư: link vẫn mang đủ ván */ }
        }
        function starts(a, b) { return b.every(function (v, k) { return a[k] === v; }); }
        /**
         * Ván mở từ link, so với bản máy đang nhớ. Người chưa có ván này là người tới lượt.
         * note: 'old' = link cũ hơn ván đã nhớ, 'other' = link không khớp; cả hai giữ bản đã nhớ.
         */
        function open(from) {
            var mine = list().filter(function (m) { return m.id === from.id; })[0];
            if (mine && !starts(from.moves, mine.moves)) return { id: mine.id, moves: mine.moves, side: mine.side, note: starts(mine.moves, from.moves) ? 'old' : 'other' };
            var m = { id: from.id, moves: from.moves.slice(), side: mine ? mine.side : (from.moves.length % 2) + 1 };
            save(m);
            m.fresh = !mine; // lần đầu máy này thấy ván (không lưu lại)
            return m;
        }
        function create() {
            var id = '';
            while (id.length < 6) id += Math.floor(Math.random() * 36).toString(36);
            return { id: id, moves: [], side: 1 };
        }
        return { size: size, winner: winner, encode: encode, parse: parse, list: list, save: save, open: open, create: create };
    };
})();
