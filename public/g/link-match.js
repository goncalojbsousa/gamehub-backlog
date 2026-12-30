/*
 * Chơi theo lượt qua link tin nhắn (docs/nghiep-vu/153): mỗi người đi một nước rồi gửi link cho bạn.
 * Link mang cả ván ở phần sau dấu # (không gửi lên máy chủ); máy nhận kiểm lại từng nước.
 * Máy chỉ nhớ các ván trong localStorage. Không có tên người, không chat, không thông báo, không tính điểm.
 */
(function () {
    'use strict';
    var KEEP = 10, DAYS = 30;

    /**
     * game: tên dùng làm khoá lưu trên máy. rules: luật của game, hàm thuần (gomoku-rules.js, mandarin-square-rules.js):
     *   codes  số mã nước khác nhau (mỗi nước là một số nguyên 0..codes-1)
     *   max    số nước nhiều nhất của một ván
     *   width  số ký tự cho một nước trong link (1, 2 hoặc 3, hệ 36)
     *   play(moves) → null nếu dãy nước sai luật, hoặc { over, winner (0 chưa ai/hoà, 1 đi trước, 2 đi sau), turn (1|2) }
     */
    window.LinkMatch = function (game, rules) {
        var key = 'g9k-match-' + game, width = rules.width === 1 || rules.width === 3 ? rules.width : 2;

        /** Thế ván sau dãy nước, theo luật của game; null nếu dãy nước không hợp lệ. */
        function state(moves) {
            if (!Array.isArray(moves) || moves.length > rules.max) return null;
            for (var n = 0; n < moves.length; n++) {
                var i = moves[n];
                if (typeof i !== 'number' || i !== Math.floor(i) || i < 0 || i >= rules.codes) return null;
            }
            return rules.play(moves);
        }
        /** Người thắng (1 đi trước, 2 đi sau), 0 nếu chưa ai hoặc hoà; null nếu dãy nước sai luật. */
        function winner(moves) { var st = state(moves); return st ? st.winner : null; }
        function encode(m) {
            return '#match=1.' + m.id + '.' + m.moves.map(function (i) { var t = i.toString(36); while (t.length < width) t = '0' + t; return t; }).join('');
        }
        function parse(hash) {
            var p = /^#match=1\.([a-z0-9]{6})\.([0-9a-z]+)$/.exec(String(hash || ''));
            if (!p || p[2].length % width || p[2].length > rules.max * width) return null;
            var moves = p[2].match(width === 3 ? /.../g : width === 2 ? /../g : /./g).map(function (t) { return parseInt(t, 36); });
            return state(moves) ? { id: p[1], moves: moves } : null;
        }
        function list() {
            try {
                var all = JSON.parse(localStorage.getItem(key)) || [], old = Date.now() - DAYS * 864e5;
                return all.filter(function (m) { return m && m.at > old && state(m.moves); });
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
            var m = { id: from.id, moves: from.moves.slice(), side: mine ? mine.side : state(from.moves).turn };
            save(m);
            m.fresh = !mine; // lần đầu máy này thấy ván (không lưu lại)
            return m;
        }
        function create() {
            var id = '';
            while (id.length < 6) id += Math.floor(Math.random() * 36).toString(36);
            return { id: id, moves: [], side: 1 };
        }
        return { rules: rules, state: state, winner: winner, encode: encode, parse: parse, list: list, save: save, open: open, create: create };
    };
})();
