/* Luật cờ vua cho ván qua link (link-match.js): chạy lại cả ván từ dãy nước bằng chess-core.js. Hàm thuần, không đụng tới trang.
   Một nước viết thành số: (ô đi × 64 + ô đến) × 5 + phong cấp (0 không, 1 mã, 2 tượng, 3 xe, 4 hậu); ba ký tự trong link. */
(function (root) {
    'use strict';
    var MAX = 400; // số nước (tính cả hai bên) nhiều nhất của một ván qua link; tới đó thì hoà
    function code(m) { return (m.from * 64 + m.to) * 5 + (m.promo ? m.promo - 1 : 0); }
    /** Nước hợp lệ ở thế s ứng với mã c; null nếu không có. */
    function find(C, s, c) {
        var promo = c % 5, to = Math.floor(c / 5) % 64, from = Math.floor(c / 320), list = C.legalMoves(s);
        for (var j = 0; j < list.length; j++) if (list[j].from === from && list[j].to === to && (list[j].promo ? list[j].promo - 1 : 0) === promo) return list[j];
        return null;
    }
    /**
     * null nếu có nước sai luật hoặc đi tiếp sau khi ván đã xong. Trả về thế cờ `s`, nước cuối `last`, ký hiệu từng nước `sans`,
     * và `status`: 'play' | 'mate' | 'stalemate' | 'fifty' | 'repeat' | 'material' | 'long' (ván dài quá mức, hoà).
     */
    function replay(list) {
        var C = root.Chess, s = C.start(), sans = [], last = null, status = 'play';
        for (var n = 0; n < list.length; n++) {
            if (status !== 'play') return null;
            var m = find(C, s, list[n]);
            if (!m) return null;
            sans.push(C.san(s, m));
            C.play(s, m);
            last = m;
            status = C.status(s);
            if (status === 'play' && n + 1 >= MAX) status = 'long';
        }
        return { s: s, last: last, sans: sans, status: status };
    }
    root.ChessLink = {
        MAX: MAX, code: code, find: find, replay: replay,
        /** Khuôn cho link-match.js. Trắng đi trước (bên 1), đen là bên 2. */
        link: {
            codes: 64 * 64 * 5, max: MAX, width: 3,
            play: function (list) {
                var r = replay(list);
                if (!r) return null;
                return { over: r.status !== 'play', winner: r.status === 'mate' ? (r.s.turn === -1 ? 1 : 2) : 0, turn: r.s.turn === 1 ? 1 : 2, status: r.status };
            },
        },
    };
})(this);
