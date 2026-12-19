/*!
 * Gấp chuỗi · lõi luật (mô hình HP trên lưới vuông 2D). Không đụng DOM, không gọi mạng.
 *
 * Phần lưới, năng lượng, nước kéo (pull move) và xoay được chuyển từ
 * Protein Origami, https://github.com/kraewon7422/protein-origami (commit main, 12/2026)
 * và đã được Game9K sửa lại (docs/nghiep-vu/29-game-gap-chuoi.md).
 *
 * MIT License
 *
 * Copyright (c) 2026 kraewon7422
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 */
(function (root) {
    'use strict';
    var DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]];
    function K(x, y) { return (x + 2048) * 4096 + (y + 2048); }
    function adj(a, b) { return Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) === 1; }
    function same(a, b) { return a[0] === b[0] && a[1] === b[1]; }
    function copyPos(pos) { return pos.map(function (p) { return [p[0], p[1]]; }); }

    /**
     * Màn chơi. target là năng lượng tốt nhất: với chuỗi ngắn do máy duyệt hết mọi
     * cách gấp (bruteForceMin), với chuỗi chuẩn là giá trị trong tài liệu khoa học
     * (Unger & Moult 1993; bảng S1-1…S1-6 của Shmygelska & Hoos 2005).
     */
    var LEVELS = [
        { id: 'kep', name: ['Kẹp tóc', 'Hairpin'], seq: 'PHHPPHHP', target: -2 },
        { id: 'zic', name: ['Zích zắc', 'Zigzag'], seq: 'HPHPPHPH', target: -3 },
        { id: 'vong', name: ['Hai vòng', 'Twin loops'], seq: 'HPHHPPHHPH', target: -4 },
        { id: 'khoa', name: ['Khoá vòng', 'The clasp'], seq: 'HHPPHPPHPPHH', target: -5 },
        { id: 'loi', name: ['Lõi nhỏ', 'Little core'], seq: 'HHPHPHPHPHHPHH', target: -6 },
        { id: 's20', name: ['Chuẩn 20', 'Benchmark 20'], seq: 'HPHPPHHPHPPHPHHPPHPH', target: -9, bench: true },
        { id: 's24', name: ['Chuẩn 24', 'Benchmark 24'], seq: 'HHPPHPPHPPHPPHPPHPPHPPHH', target: -9, bench: true },
        { id: 's25', name: ['Chuẩn 25', 'Benchmark 25'], seq: 'PPHPPHHPPPPHHPPPPHHPPPPHH', target: -8, bench: true },
        { id: 's36', name: ['Chuẩn 36', 'Benchmark 36'], seq: 'PPPHHPPHHPPPPPHHHHHHHPPHHPPPPHHPPHPP', target: -14, bench: true },
        { id: 's48', name: ['Chuẩn 48', 'Benchmark 48'], seq: 'PPHPPHHPPHHPPPPPHHHHHHHHHHPPPPPPHHPPHHPPHPPHHHHH', target: -23, bench: true },
        { id: 's50', name: ['Chuẩn 50', 'Benchmark 50'], seq: 'HHPHPHPHPHHHHPHPPPHPPPHPPPPHPPPHPPPHPHHHHPHPHPHPHH', target: -21, bench: true },
    ];

    /** Chuỗi trên 8 hạt bắt đầu thành hình rắn lượn thưa (hai hàng cách nhau một ô), năng lượng 0: gọn hơn, hạt to hơn trên điện thoại. */
    function startPos(n) {
        var m = n <= 8 ? n : Math.max(6, Math.ceil(Math.sqrt(n * 3)));
        var out = [[0, 0]], x = 0, y = 0, dir = 1, run = 1;
        while (out.length < n) {
            if (run < m) { x += dir; run++; } else {
                y += 1; out.push([x, y]);
                if (out.length >= n) break;
                y += 1; dir = -dir; run = 1;
            }
            out.push([x, y]);
        }
        var b = bounds(out), ox = Math.floor((b[0] + b[2]) / 2), oy = Math.floor((b[1] + b[3]) / 2);
        return out.map(function (p) { return [p[0] - ox, p[1] - oy]; });
    }
    function bounds(pos) {
        var b = [Infinity, Infinity, -Infinity, -Infinity];
        pos.forEach(function (p) { b[0] = Math.min(b[0], p[0]); b[1] = Math.min(b[1], p[1]); b[2] = Math.max(b[2], p[0]); b[3] = Math.max(b[3], p[1]); });
        return b;
    }

    /** Chuỗi liền mạch và không tự cắt. */
    function isValid(pos) {
        var seen = new Set();
        for (var i = 0; i < pos.length; i++) {
            var k = K(pos[i][0], pos[i][1]);
            if (seen.has(k)) return false;
            seen.add(k);
            if (i > 0 && !adj(pos[i - 1], pos[i])) return false;
        }
        return true;
    }

    /** Các cặp H–H kề nhau trên lưới mà không nối liền trong chuỗi. */
    function contacts(seq, pos) {
        var occ = new Map(), out = [];
        pos.forEach(function (p, i) { occ.set(K(p[0], p[1]), i); });
        for (var i = 0; i < pos.length; i++) {
            if (seq[i] !== 'H') continue;
            for (var d = 0; d < 4; d++) {
                var j = occ.get(K(pos[i][0] + DIRS[d][0], pos[i][1] + DIRS[d][1]));
                if (j !== undefined && j > i + 1 && seq[j] === 'H') out.push([i, j]);
            }
        }
        return out;
    }
    function energy(seq, pos) { var n = contacts(seq, pos).length; return n ? -n : 0; }

    /** Số ô trống quanh mỗi hạt: hạt H còn nhiều ô trống là đang "chạm nước". */
    function exposure(pos) {
        var occ = new Set(pos.map(function (p) { return K(p[0], p[1]); }));
        return pos.map(function (p) {
            var n = 0;
            for (var d = 0; d < 4; d++) if (!occ.has(K(p[0] + DIRS[d][0], p[1] + DIRS[d][1]))) n++;
            return n;
        });
    }

    /** Mọi nước kéo (Lesh, Mitzenmacher & Whitesides 2003) dời hạt i. Kết quả luôn không tự cắt. */
    function pullMoves(pos, i) {
        var n = pos.length, out = [];
        var occ = new Set(pos.map(function (p) { return K(p[0], p[1]); }));
        var free = function (c) { return !occ.has(K(c[0], c[1])); };
        var follow = function (np, start, s) {
            for (var j = start; j >= 0 && j < n; j += s) {
                if (adj(pos[j], np[j - s])) break;
                np[j] = [pos[j - 2 * s][0], pos[j - 2 * s][1]];
            }
        };
        [-1, 1].forEach(function (s) {
            var a = i - s, b = i + s;
            if (a < 0 || a >= n) return;
            DIRS.forEach(function (dd) {
                var L = [pos[a][0] + dd[0], pos[a][1] + dd[1]];
                if (!free(L) || Math.abs(L[0] - pos[i][0]) !== 1 || Math.abs(L[1] - pos[i][1]) !== 1) return;
                var np = copyPos(pos); np[i] = L;
                if (b < 0 || b >= n) { out.push(np); return; }
                var C = [pos[i][0] + dd[0], pos[i][1] + dd[1]];
                if (same(C, pos[b])) { out.push(np); return; }
                if (!free(C)) return;
                np[b] = C; follow(np, b + s, s);
                out.push(np);
            });
        });
        if (i === 0 || i === n - 1) {
            var r = i === 0 ? 1 : -1;
            DIRS.forEach(function (d1) {
                var C = [pos[i][0] + d1[0], pos[i][1] + d1[1]];
                if (!free(C)) return;
                DIRS.forEach(function (d2) {
                    var L = [C[0] + d2[0], C[1] + d2[1]];
                    if (same(L, pos[i]) || !free(L)) return;
                    var np = copyPos(pos); np[i] = L; np[i + r] = C;
                    follow(np, i + 2 * r, r);
                    out.push(np);
                });
            });
        }
        return out;
    }

    /** Xoay 90° cả đoạn ở một phía của hạt i quanh hạt i. side −1 là phía đầu, +1 phía đuôi. null nếu đụng. */
    function pivot(pos, i, side, ccw) {
        var np = copyPos(pos), cx = pos[i][0], cy = pos[i][1];
        for (var j = i + side; j >= 0 && j < pos.length; j += side) {
            var dx = pos[j][0] - cx, dy = pos[j][1] - cy;
            np[j] = ccw ? [cx + dy, cy - dx] : [cx - dy, cy + dx];
        }
        return isValid(np) ? np : null;
    }

    function movedCount(a, b) { return a.reduce(function (c, p, i) { return c + (same(p, b[i]) ? 0 : 1); }, 0); }

    /** Năng lượng thấp nhất bằng cách duyệt hết (chỉ cho chuỗi ngắn, dùng trong test). */
    function bruteForceMin(seq) {
        var n = seq.length, pos = [[0, 0], [1, 0]], occ = new Map([[K(0, 0), 0], [K(1, 0), 1]]), best = 0, turned = false;
        (function go(e) {
            var i = pos.length;
            if (i === n) { if (e < best) best = e; return; }
            var px = pos[i - 1][0], py = pos[i - 1][1];
            DIRS.forEach(function (d) {
                if (!turned && d[1] < 0) return;
                var x = px + d[0], y = py + d[1], k = K(x, y);
                if (occ.has(k)) return;
                var de = 0;
                if (seq[i] === 'H') DIRS.forEach(function (f) {
                    var j = occ.get(K(x + f[0], y + f[1]));
                    if (j !== undefined && j < i - 1 && seq[j] === 'H') de--;
                });
                var was = turned; if (d[1] !== 0) turned = true;
                pos.push([x, y]); occ.set(k, i);
                go(e + de);
                pos.pop(); occ.delete(k); turned = was;
            });
        })(0);
        return best;
    }

    /** Nước kéo rẻ nhất làm năng lượng giảm (null nếu không có). */
    function bestSingleMove(seq, pos) {
        var e0 = energy(seq, pos), best = null;
        for (var i = 0; i < pos.length; i++) pullMoves(pos, i).forEach(function (np) {
            var e = energy(seq, np);
            if (e >= e0) return;
            var score = e * 100 + movedCount(pos, np);
            if (!best || score < best.score) best = { i: i, pos: np, e: e, score: score };
        });
        return best;
    }

    /** Gợi ý: một nước giảm năng lượng, hoặc nước đầu của chuỗi hai nước. */
    function findHint(seq, pos) {
        var one = bestSingleMove(seq, pos);
        if (one) return one;
        var e0 = energy(seq, pos), best = null;
        for (var i = 0; i < pos.length; i++) pullMoves(pos, i).forEach(function (np) {
            if (energy(seq, np) > e0) return;
            var two = bestSingleMove(seq, np);
            if (two && (!best || two.e < best.e2 || (two.e === best.e2 && movedCount(pos, np) < best.cost))) best = { i: i, pos: np, e: e0, e2: two.e, cost: movedCount(pos, np) };
        });
        return best;
    }

    /**
     * Điểm của một lượt (cao hơn là tốt hơn): 100 cho mỗi cặp H–H, thêm 300 khi đạt
     * năng lượng tốt nhất của màn. Chuỗi dài hơn cho nhiều điểm hơn, nên kỷ lục là
     * nếp gấp hay nhất trên chuỗi khó nhất mình đã giải.
     */
    function scoreOf(level, e) {
        return 100 * Math.max(0, -e) + (e <= level.target ? 300 : 0);
    }

    /** "HP" → mã sau mỗi nước, để test và nút Thách bạn so được hai nếp gấp. */
    function encode(pos) {
        var out = '';
        for (var i = 1; i < pos.length; i++) {
            var dx = pos[i][0] - pos[i - 1][0], dy = pos[i][1] - pos[i - 1][1];
            out += dx === 1 ? 'R' : dx === -1 ? 'L' : dy === 1 ? 'D' : 'U';
        }
        return out;
    }
    function decode(moves) {
        var pos = [[0, 0]];
        for (var i = 0; i < moves.length; i++) {
            var c = moves[i], p = pos[i];
            pos.push(c === 'R' ? [p[0] + 1, p[1]] : c === 'L' ? [p[0] - 1, p[1]] : c === 'D' ? [p[0], p[1] + 1] : [p[0], p[1] - 1]);
        }
        return pos;
    }

    var api = {
        DIRS: DIRS, LEVELS: LEVELS, K: K, adj: adj, same: same, copyPos: copyPos, bounds: bounds,
        startPos: startPos, isValid: isValid, contacts: contacts, energy: energy, exposure: exposure,
        pullMoves: pullMoves, pivot: pivot, movedCount: movedCount, bruteForceMin: bruteForceMin,
        bestSingleMove: bestSingleMove, findHint: findHint, scoreOf: scoreOf, encode: encode, decode: decode,
    };
    if (typeof module === 'object' && module.exports) module.exports = api;
    else root.Fold = api;
})(this);
