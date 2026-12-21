/*
 * Cờ vua Thang Đấu: phần keo cho máy cờ bản Rust/WebAssembly (chess-engine.wasm, mã ở tools/chess-wasm).
 * Đang thử, tắt mặc định: chess-ladder-worker.js chỉ nạp file này khi trang mở với ?engine=wasm.
 * Cùng thuật toán với chess-core.js; đồng hồ và số ngẫu nhiên lấy từ JS nên cùng hạt giống thì cùng nước đi.
 * Chỉ tải chess-engine.wasm cạnh file này, không gọi địa chỉ nào khác.
 */
(function (root) {
    'use strict';
    function wrap(instance, host) {
        var x = instance.exports, enc = new TextEncoder(), dec = new TextDecoder();
        function put(text) {
            var bytes = enc.encode(text), size = x.io_size();
            if (bytes.length > size) bytes = bytes.subarray(0, size);
            new Uint8Array(x.memory.buffer, x.io(), bytes.length).set(bytes);
            return bytes.length;
        }
        var S = ['attack', 'shelter', 'trade', 'pawns', 'queen', 'develop', 'grab'];
        return {
            host: host,
            /** Lập sách khai cuộc (các dòng nước dạng "e2e4 e7e5") vào ô slot. */
            loadBook: function (slot, lines) { x.load_book(slot, put(lines.join('\n'))); },
            /** Nước của máy dạng UCI ('' khi hết nước). profile như ai trong chess-ladder-opponents.js (có thể thêm nodes: ngân sách node); bookSlot < 0: không sách. */
            bestMove: function (fen, hist, profile, bookSlot, ms) {
                var L = profile, st = L.style || {};
                var n = x.best(put([fen].concat(hist || []).join('\n')), bookSlot == null ? -1 : bookSlot, L.depth, L.quiet ? 1 : 0,
                    L.noise || 0, ms || L.ms, L.wild || 0, L.killers ? 1 : 0, L.style ? 1 : 0,
                    st[S[0]] || 0, st[S[1]] || 0, st[S[2]] || 0, st[S[3]] || 0, st[S[4]] || 0, st[S[5]] || 0, st[S[6]] || 0, L.nodes || 0);
                return n ? dec.decode(new Uint8Array(x.memory.buffer, x.io(), n).slice()) : '';
            },
            /** Số node và độ sâu đã xong của lần nghĩ gần nhất; source: 0 tìm, 1 một nước, 2 sách, 3 đi bừa. */
            stats: function () { return { nodes: x.last_nodes(), depth: x.last_depth(), source: x.last_source() }; },
            perft: function (fen, depth) { return x.perft(put(fen), depth); },
        };
    }
    function imports(host) {
        return { env: { now: function () { return host.now(); }, random: function () { return host.random(); } } };
    }
    function defaultHost() {
        return { now: function () { return Date.now(); }, random: Math.random };
    }
    /** Đồng bộ, từ bytes hoặc WebAssembly.Module (Node, test). host: { now, random } đổi được sau qua engine.host. */
    function fromBytes(bytes, host) {
        var h = host || defaultHost();
        var mod = bytes instanceof WebAssembly.Module ? bytes : new WebAssembly.Module(bytes);
        return wrap(new WebAssembly.Instance(mod, imports(h)), h);
    }
    /** Trong Worker: tải file .wasm cùng thư mục rồi biên dịch. */
    function load(file, host) {
        var h = host || defaultHost();
        return fetch(file || 'chess-engine.wasm').then(function (res) {
            if (!res.ok) throw new Error('wasm ' + res.status);
            return res.arrayBuffer();
        }).then(function (buf) {
            return WebAssembly.instantiate(buf, imports(h));
        }).then(function (r) { return wrap(r.instance, h); });
    }
    var api = { fromBytes: fromBytes, load: load };
    if (typeof module === 'object' && module.exports) module.exports = api;
    else root.ChessWasm = api;
})(this);
