/*
 * Cờ vua Thang Đấu: máy nghĩ trong Web Worker để trang không đứng trên điện thoại.
 * Nhận { id, fen, hist, opponent }; trả { id, uci } (uci rỗng khi hết nước).
 */
/* global importScripts, Chess, LADDER */
importScripts('co-vua-core.js', 'co-vua-thang-dau-doi-thu.js');
var books = {};
self.onmessage = function (e) {
    var d = e.data, o = LADDER.OPPONENTS[d.opponent];
    if (!books[o.id]) books[o.id] = Chess.buildBook(o.book);
    var s = Chess.fromFen(d.fen);
    s.hist = d.hist.slice();
    var m = Chess.bestMove(s, Object.assign({ book: books[o.id] }, o.ai));
    self.postMessage({ id: d.id, uci: m ? Chess.uci(m) : '' });
};
