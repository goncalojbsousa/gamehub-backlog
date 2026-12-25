/*
 * Cờ vua Thang Đấu: máy nghĩ trong Web Worker để trang không đứng trên điện thoại.
 * Nhận { id, fen, hist, opponent, engine }; trả { id, uci, engine } (uci rỗng khi hết nước).
 * engine 'wasm' (chỉ khi trang mở với ?engine=wasm, đang thử): dùng máy Rust/WebAssembly
 * (chess-wasm.js + chess-engine.wasm); tải hay chạy lỗi thì tự quay về máy JS. Mặc định luôn là JS.
 */
/* global importScripts, Chess, LADDER, ChessWasm */
importScripts('chess-core.js', 'chess-ladder-opponents.js');
var books = {};
function answerJs(d) {
    var o = LADDER.OPPONENTS[d.opponent];
    if (!books[o.id]) books[o.id] = Chess.buildBook(o.book);
    var s = Chess.fromFen(d.fen);
    s.hist = d.hist.slice();
    var m = Chess.bestMove(s, Object.assign({ book: books[o.id] }, o.ai));
    self.postMessage({ id: d.id, uci: m ? Chess.uci(m) : '', engine: 'js' });
}

// ─── Máy WASM (thử nghiệm) ───────────────────────────────────────────────────
var wasm = null, wasmBooks = {};
function wasmReady() {
    if (!wasm) {
        wasm = new Promise(function (ok) {
            importScripts('chess-wasm.js');
            ok(ChessWasm.load('chess-engine.wasm'));
        }).catch(function () { return null; });
    }
    return wasm;
}
function answerWasm(d, eng) {
    var o = LADDER.OPPONENTS[d.opponent];
    if (!wasmBooks[d.opponent]) { eng.loadBook(d.opponent, o.book); wasmBooks[d.opponent] = true; }
    var uci = eng.bestMove(d.fen, d.hist, o.ai, d.opponent);
    self.postMessage({ id: d.id, uci: uci, engine: 'wasm' });
}

self.onmessage = function (e) {
    var d = e.data;
    if (d.engine !== 'wasm') return answerJs(d);
    wasmReady().then(function (eng) {
        if (!eng) return answerJs(d);
        try { answerWasm(d, eng); } catch (err) { wasm = Promise.resolve(null); answerJs(d); }
    });
};
