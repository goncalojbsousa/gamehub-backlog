/*
 * Cờ vua 3D: luật cờ vua đầy đủ và máy chơi ba mức. Viết mới cho Game9K.
 * Không chép mã của trò khác; bảng điểm vị trí tính bằng công thức riêng.
 *
 * Ô: 0 = a1 … 7 = h1, 8 = a2 … 63 = h8. Quân: trắng dương, đen âm,
 * 1 tốt, 2 mã, 3 tượng, 4 xe, 5 hậu, 6 vua. turn: 1 trắng, -1 đen.
 * Nước đi: { from, to, p, cap, promo, flag } với flag 1 bắt tốt qua đường,
 * 2 nhập thành, 3 tốt đi hai ô.
 *
 * Từ 19/12/2026 (Cờ vua Thang Đấu, docs/nghiep-vu/40-co-vua-thang-dau.md) máy còn
 * nhận một "hồ sơ" thay cho số mức: độ sâu, nhiễu, thời gian, hệ số tính cách
 * (style) và sách khai cuộc (book). Gọi bằng số mức 0–2 thì đi đúng đường cũ.
 */
(function (root) {
    'use strict';
    var P = 1, N = 2, B = 3, R = 4, Q = 5, K = 6;
    var VAL = [0, 100, 320, 330, 500, 900, 0];
    var MATE = 100000;
    var LETTER = ' pnbrqk';

    // ─── Bảng nhảy và tia, tính một lần ─────────────────────────────────────
    function onBoard(f, r) { return f >= 0 && f < 8 && r >= 0 && r < 8; }
    function jumps(list) {
        var out = [];
        for (var s = 0; s < 64; s++) {
            var f = s & 7, r = s >> 3, t = [];
            list.forEach(function (d) { if (onBoard(f + d[0], r + d[1])) t.push((r + d[1]) * 8 + f + d[0]); });
            out.push(t);
        }
        return out;
    }
    function rays(dirs) {
        var out = [];
        for (var s = 0; s < 64; s++) {
            var f = s & 7, r = s >> 3, all = [];
            dirs.forEach(function (d) {
                var ray = [], x = f + d[0], y = r + d[1];
                while (onBoard(x, y)) { ray.push(y * 8 + x); x += d[0]; y += d[1]; }
                all.push(ray);
            });
            out.push(all);
        }
        return out;
    }
    var KNIGHT = jumps([[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]]);
    var KING = jumps([[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]]);
    var DIAG = rays([[1, 1], [1, -1], [-1, 1], [-1, -1]]);
    var ORTH = rays([[1, 0], [-1, 0], [0, 1], [0, -1]]);
    /** Quyền nhập thành còn lại khi một quân rời hoặc tới ô này (1 trắng cánh vua, 2 trắng cánh hậu, 4 đen cánh vua, 8 đen cánh hậu). */
    var KEEP = [];
    for (var i = 0; i < 64; i++) KEEP.push(15);
    KEEP[0] = 15 & ~2; KEEP[7] = 15 & ~1; KEEP[4] = 15 & ~3;
    KEEP[56] = 15 & ~8; KEEP[63] = 15 & ~4; KEEP[60] = 15 & ~12;

    // ─── Thế cờ ──────────────────────────────────────────────────────────────
    function fromFen(fen) {
        var parts = fen.trim().split(/\s+/), b = new Int8Array(64), k = [0, 0];
        var rows = parts[0].split('/');
        for (var r = 0; r < 8; r++) {
            var f = 0;
            for (var j = 0; j < rows[r].length; j++) {
                var ch = rows[r][j];
                if (/\d/.test(ch)) { f += +ch; continue; }
                var t = LETTER.indexOf(ch.toLowerCase()), sq = (7 - r) * 8 + f;
                b[sq] = ch === ch.toUpperCase() ? t : -t;
                if (t === K) k[ch === ch.toUpperCase() ? 0 : 1] = sq;
                f++;
            }
        }
        var castle = 0, c = parts[2] || '-';
        if (c.indexOf('K') >= 0) castle |= 1;
        if (c.indexOf('Q') >= 0) castle |= 2;
        if (c.indexOf('k') >= 0) castle |= 4;
        if (c.indexOf('q') >= 0) castle |= 8;
        var ep = parts[3] && parts[3] !== '-' ? squareOf(parts[3]) : -1;
        var s = { b: b, k: k, turn: parts[1] === 'b' ? -1 : 1, castle: castle, ep: ep, half: +(parts[4] || 0), full: +(parts[5] || 1), hist: [] };
        s.hist.push(key(s));
        return s;
    }
    function start() { return fromFen('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'); }
    function squareOf(name) { return (name.charCodeAt(1) - 49) * 8 + name.charCodeAt(0) - 97; }
    function nameOf(sq) { return String.fromCharCode(97 + (sq & 7)) + ((sq >> 3) + 1); }
    /** Phần FEN dùng để so thế lặp lại (không có đồng hồ nước). */
    function key(s) {
        var out = '';
        for (var r = 7; r >= 0; r--) {
            var gap = 0;
            for (var f = 0; f < 8; f++) {
                var v = s.b[r * 8 + f];
                if (!v) { gap++; continue; }
                if (gap) { out += gap; gap = 0; }
                var ch = LETTER[Math.abs(v)];
                out += v > 0 ? ch.toUpperCase() : ch;
            }
            if (gap) out += gap;
            if (r) out += '/';
        }
        var c = (s.castle & 1 ? 'K' : '') + (s.castle & 2 ? 'Q' : '') + (s.castle & 4 ? 'k' : '') + (s.castle & 8 ? 'q' : '');
        // Ô bắt qua đường chỉ tính khi thật sự bắt được (như luật lặp ba lần của FIDE).
        var ep = '-';
        if (s.ep >= 0) {
            var from = s.turn === 1 ? [s.ep - 9, s.ep - 7] : [s.ep + 7, s.ep + 9];
            for (var j = 0; j < 2; j++) {
                var sq = from[j];
                if (sq >= 0 && sq < 64 && Math.abs((sq & 7) - (s.ep & 7)) === 1 && s.b[sq] === P * s.turn) ep = nameOf(s.ep);
            }
        }
        return out + ' ' + (s.turn === 1 ? 'w' : 'b') + ' ' + (c || '-') + ' ' + ep;
    }
    function toFen(s) {
        var k = key(s).split(' ');
        return k[0] + ' ' + k[1] + ' ' + k[2] + ' ' + (s.ep >= 0 ? nameOf(s.ep) : '-') + ' ' + s.half + ' ' + s.full;
    }
    function clone(s) {
        return { b: new Int8Array(s.b), k: s.k.slice(), turn: s.turn, castle: s.castle, ep: s.ep, half: s.half, full: s.full, hist: s.hist.slice() };
    }

    // ─── Bị tấn công, chiếu ──────────────────────────────────────────────────
    function slider(b, list, by, a, c) {
        for (var d = 0; d < list.length; d++) {
            var ray = list[d];
            for (var j = 0; j < ray.length; j++) {
                var v = b[ray[j]];
                if (!v) continue;
                if (v === a * by || v === c * by) return true;
                break;
            }
        }
        return false;
    }
    /** Ô sq có bị bên by (1 hoặc -1) tấn công không. */
    function attacked(b, sq, by) {
        var f = sq & 7, j, t;
        if (by === 1) {
            if (f > 0 && sq - 9 >= 0 && b[sq - 9] === P) return true;
            if (f < 7 && sq - 7 >= 0 && b[sq - 7] === P) return true;
        } else {
            if (f > 0 && sq + 7 < 64 && b[sq + 7] === -P) return true;
            if (f < 7 && sq + 9 < 64 && b[sq + 9] === -P) return true;
        }
        t = KNIGHT[sq];
        for (j = 0; j < t.length; j++) if (b[t[j]] === N * by) return true;
        t = KING[sq];
        for (j = 0; j < t.length; j++) if (b[t[j]] === K * by) return true;
        return slider(b, DIAG[sq], by, B, Q) || slider(b, ORTH[sq], by, R, Q);
    }
    function inCheck(s) { return attacked(s.b, s.k[s.turn === 1 ? 0 : 1], -s.turn); }

    // ─── Sinh nước ───────────────────────────────────────────────────────────
    function add(list, from, to, p, cap, promo, flag) { list.push({ from: from, to: to, p: p, cap: cap, promo: promo, flag: flag }); }
    function pawnTo(list, from, to, p, cap, last, onlyLoud) {
        if (last) {
            add(list, from, to, p, cap, Q, 0);
            if (!onlyLoud) { add(list, from, to, p, cap, N, 0); add(list, from, to, p, cap, R, 0); add(list, from, to, p, cap, B, 0); }
        } else add(list, from, to, p, cap, 0, 0);
    }
    /** Nước giả hợp lệ (chưa xét vua bị chiếu). onlyLoud: chỉ ăn quân và phong hậu. */
    function pseudo(s, onlyLoud) {
        var b = s.b, c = s.turn, list = [], sq, v, t, j, d, ray, to, w;
        for (sq = 0; sq < 64; sq++) {
            v = b[sq];
            if (!v || (v > 0) !== (c > 0)) continue;
            t = v * c;
            if (t === P) {
                var f = sq & 7, r = sq >> 3, one = sq + 8 * c, lastRank = c === 1 ? 6 : 1, startRank = c === 1 ? 1 : 6;
                if (!b[one]) {
                    if (!onlyLoud || r === lastRank) pawnTo(list, sq, one, v, 0, r === lastRank, onlyLoud);
                    if (!onlyLoud && r === startRank && !b[one + 8 * c]) add(list, sq, one + 8 * c, v, 0, 0, 3);
                }
                for (j = -1; j <= 1; j += 2) {
                    if (f + j < 0 || f + j > 7) continue;
                    to = one + j; w = b[to];
                    if (w && (w > 0) !== (c > 0)) pawnTo(list, sq, to, v, w, r === lastRank, onlyLoud);
                    else if (to === s.ep) add(list, sq, to, v, -P * c, 0, 1);
                }
            } else if (t === N || t === K) {
                var tbl = t === N ? KNIGHT[sq] : KING[sq];
                for (j = 0; j < tbl.length; j++) {
                    to = tbl[j]; w = b[to];
                    if (!w) { if (!onlyLoud) add(list, sq, to, v, 0, 0, 0); }
                    else if ((w > 0) !== (c > 0)) add(list, sq, to, v, w, 0, 0);
                }
            } else {
                var sets = t === B ? [DIAG] : t === R ? [ORTH] : [DIAG, ORTH];
                for (var k2 = 0; k2 < sets.length; k2++) {
                    var all = sets[k2][sq];
                    for (d = 0; d < all.length; d++) {
                        ray = all[d];
                        for (j = 0; j < ray.length; j++) {
                            to = ray[j]; w = b[to];
                            if (!w) { if (!onlyLoud) add(list, sq, to, v, 0, 0, 0); continue; }
                            if ((w > 0) !== (c > 0)) add(list, sq, to, v, w, 0, 0);
                            break;
                        }
                    }
                }
            }
        }
        if (!onlyLoud) castles(s, list);
        return list;
    }
    function castles(s, list) {
        var b = s.b, c = s.turn;
        if (c === 1 && b[4] === K) {
            if (s.castle & 1 && b[7] === R && !b[5] && !b[6] && !attacked(b, 4, -1) && !attacked(b, 5, -1) && !attacked(b, 6, -1)) add(list, 4, 6, K, 0, 0, 2);
            if (s.castle & 2 && b[0] === R && !b[1] && !b[2] && !b[3] && !attacked(b, 4, -1) && !attacked(b, 3, -1) && !attacked(b, 2, -1)) add(list, 4, 2, K, 0, 0, 2);
        } else if (c === -1 && b[60] === -K) {
            if (s.castle & 4 && b[63] === -R && !b[61] && !b[62] && !attacked(b, 60, 1) && !attacked(b, 61, 1) && !attacked(b, 62, 1)) add(list, 60, 62, -K, 0, 0, 2);
            if (s.castle & 8 && b[56] === -R && !b[57] && !b[58] && !b[59] && !attacked(b, 60, 1) && !attacked(b, 59, 1) && !attacked(b, 58, 1)) add(list, 60, 58, -K, 0, 0, 2);
        }
    }

    // ─── Đi và hoàn nước ─────────────────────────────────────────────────────
    function make(s, m) {
        var b = s.b, c = s.turn, u = { castle: s.castle, ep: s.ep, half: s.half };
        b[m.to] = m.promo ? m.promo * c : m.p;
        b[m.from] = 0;
        if (m.flag === 1) b[m.to - 8 * c] = 0;
        else if (m.flag === 2) {
            if (m.to > m.from) { b[m.from + 1] = b[m.from + 3]; b[m.from + 3] = 0; }
            else { b[m.from - 1] = b[m.from - 4]; b[m.from - 4] = 0; }
        }
        if (m.p * c === K) s.k[c === 1 ? 0 : 1] = m.to;
        s.ep = m.flag === 3 ? m.from + 8 * c : -1;
        s.castle &= KEEP[m.from] & KEEP[m.to];
        s.half = m.p * c === P || m.cap ? 0 : s.half + 1;
        if (c === -1) s.full++;
        s.turn = -c;
        return u;
    }
    function unmake(s, m, u) {
        var b = s.b;
        s.turn = -s.turn;
        var c = s.turn;
        b[m.from] = m.p;
        if (m.flag === 1) { b[m.to] = 0; b[m.to - 8 * c] = m.cap; }
        else b[m.to] = m.cap;
        if (m.flag === 2) {
            if (m.to > m.from) { b[m.from + 3] = b[m.from + 1]; b[m.from + 1] = 0; }
            else { b[m.from - 4] = b[m.from - 1]; b[m.from - 1] = 0; }
        }
        if (m.p * c === K) s.k[c === 1 ? 0 : 1] = m.from;
        if (c === -1) s.full--;
        s.castle = u.castle; s.ep = u.ep; s.half = u.half;
    }
    /** Bên vừa đi có để vua mình bị chiếu không. */
    function leftInCheck(s) { var c = -s.turn; return attacked(s.b, s.k[c === 1 ? 0 : 1], s.turn); }

    function legalMoves(s) {
        var out = [], list = pseudo(s, false);
        for (var j = 0; j < list.length; j++) {
            var u = make(s, list[j]);
            if (!leftInCheck(s)) out.push(list[j]);
            unmake(s, list[j], u);
        }
        return out;
    }
    /** Đi một nước trong ván thật: ghi lại thế để xét lặp ba lần. */
    function play(s, m) {
        make(s, m);
        s.hist.push(key(s));
        return s;
    }
    function same(a, b) { return a.from === b.from && a.to === b.to && (a.promo || 0) === (b.promo || 0); }

    // ─── Kết thúc ván ────────────────────────────────────────────────────────
    function insufficient(b) {
        var minors = [], sq, t;
        for (sq = 0; sq < 64; sq++) {
            t = Math.abs(b[sq]);
            if (!t || t === K) continue;
            if (t === P || t === R || t === Q) return false;
            minors.push({ t: t, sq: sq, side: b[sq] > 0 });
        }
        if (minors.length <= 1) return true;
        // Chỉ còn tượng, tất cả cùng màu ô: không bên nào chiếu hết được.
        var color = -1;
        for (var j = 0; j < minors.length; j++) {
            if (minors[j].t !== B) return false;
            var c = ((minors[j].sq & 7) + (minors[j].sq >> 3)) & 1;
            if (color < 0) color = c; else if (c !== color) return false;
        }
        return true;
    }
    /** 'play' | 'mate' | 'stalemate' | 'fifty' | 'repeat' | 'material' */
    function status(s) {
        if (!legalMoves(s).length) return inCheck(s) ? 'mate' : 'stalemate';
        if (insufficient(s.b)) return 'material';
        if (s.half >= 100) return 'fifty';
        var now = s.hist[s.hist.length - 1], seen = 0;
        for (var j = 0; j < s.hist.length; j++) if (s.hist[j] === now) seen++;
        if (seen >= 3) return 'repeat';
        return 'play';
    }

    // ─── Ký hiệu nước đi (hình quân, như ♘f3, exd5, O-O, e8=♕+) ─────────────
    var FIG = ['', '', '♘', '♗', '♖', '♕', '♔'];
    function san(s, m) {
        var t = Math.abs(m.p), out;
        if (m.flag === 2) out = m.to > m.from ? 'O-O' : 'O-O-O';
        else {
            out = FIG[t];
            if (t !== P) {
                var others = legalMoves(s).filter(function (o) { return o.to === m.to && Math.abs(o.p) === t && o.from !== m.from; });
                if (others.length) {
                    var sameFile = others.some(function (o) { return (o.from & 7) === (m.from & 7); });
                    var sameRank = others.some(function (o) { return (o.from >> 3) === (m.from >> 3); });
                    if (!sameFile) out += nameOf(m.from)[0];
                    else if (!sameRank) out += nameOf(m.from)[1];
                    else out += nameOf(m.from);
                }
            } else if (m.cap) out += nameOf(m.from)[0];
            if (m.cap) out += 'x';
            out += nameOf(m.to);
            if (m.promo) out += '=' + FIG[m.promo];
        }
        var u = make(s, m);
        if (inCheck(s)) out += legalMoves(s).length ? '+' : '#';
        unmake(s, m, u);
        return out;
    }

    // ─── Đánh giá thế cờ (đơn vị: phần trăm tốt), nhìn từ phía trắng ────────
    function centre(sq) { var f = sq & 7, r = sq >> 3; return 3 - Math.max(Math.abs(f - 3.5), Math.abs(r - 3.5)) + 0.5; }
    /** PST[t][sq]: điểm vị trí cho quân trắng loại t ở ô sq; quân đen dùng ô lật (sq ^ 56). */
    var PST = [null, [], [], [], [], [], [], []];
    (function () {
        for (var sq = 0; sq < 64; sq++) {
            var f = sq & 7, r = sq >> 3, c = centre(sq), mid = f === 3 || f === 4;
            // Tốt: càng tiến càng tốt; tốt giữa được thưởng khi lên giữa bàn.
            PST[P][sq] = r === 0 || r === 7 ? 0 : (r - 1) * 7 + (mid && r >= 3 ? 12 : 0) + (mid && r === 1 ? -10 : 0);
            PST[N][sq] = Math.round(c * 11 - 18);
            PST[B][sq] = Math.round(c * 5 - 6) + (r === 0 ? -6 : 0);
            PST[R][sq] = (r === 6 ? 14 : 0) + (f === 3 || f === 4 ? 4 : 0);
            PST[Q][sq] = Math.round(c * 3 - 4) + (r === 0 ? -2 : 0);
            // Vua giữa ván: nấp ở hàng cuối, góc; tàn cuộc: lên giữa bàn (PST[7]).
            PST[K][sq] = r === 0 ? (f <= 2 || f >= 6 ? 18 : -2) : r === 1 ? -12 : -30 - r * 4;
            PST[7][sq] = Math.round(c * 9 - 14);
        }
    })();
    function evaluate(s) {
        var b = s.b, score = 0, heavy = 0, sq, v, t;
        for (sq = 0; sq < 64; sq++) {
            t = Math.abs(b[sq]);
            if (t > P && t < K) heavy += VAL[t];
        }
        var endgame = heavy <= 1600;
        for (sq = 0; sq < 64; sq++) {
            v = b[sq];
            if (!v) continue;
            t = Math.abs(v);
            var idx = t === K && endgame ? 7 : t;
            if (v > 0) score += VAL[t] + PST[idx][sq];
            else score -= VAL[t] + PST[idx][sq ^ 56];
        }
        return score;
    }

    // ─── Máy: negamax cắt tỉa alpha-beta, tìm yên tĩnh, đào sâu dần ─────────
    function order(list, killers) {
        for (var j = 0; j < list.length; j++) {
            var m = list[j];
            m.o = (m.cap ? 10000 + 10 * VAL[Math.abs(m.cap)] - VAL[Math.abs(m.p)] : 0) + (m.promo ? 9000 + VAL[m.promo] : 0);
            // Nước yên lặng từng gây cắt tỉa ở cùng tầng được xét sớm (chỉ khi hồ sơ bật killers).
            if (killers && !m.cap && !m.promo) {
                if (killers[0] && same(killers[0], m)) m.o = 8000;
                else if (killers[1] && same(killers[1], m)) m.o = 7000;
            }
        }
        list.sort(function (a, b) { return b.o - a.o; });
        return list;
    }
    function quiesce(s, alpha, beta, ply, ctx) {
        if ((++ctx.nodes & 1023) === 0 && (ctx.nodes >= ctx.maxNodes || ctx.now() > ctx.deadline) && ctx.canStop) ctx.stop = true;
        if (ctx.stop) return 0;
        var stand = ctx.ev(s) * s.turn;
        if (stand >= beta) return stand;
        if (stand > alpha) alpha = stand;
        if (ply > ctx.qmax) return alpha;
        var list = order(pseudo(s, true));
        for (var j = 0; j < list.length; j++) {
            var m = list[j], u = make(s, m);
            if (leftInCheck(s)) { unmake(s, m, u); continue; }
            var v = -quiesce(s, -beta, -alpha, ply + 1, ctx);
            unmake(s, m, u);
            if (ctx.stop) return 0;
            if (v >= beta) return v;
            if (v > alpha) alpha = v;
        }
        return alpha;
    }
    function negamax(s, depth, alpha, beta, ply, ctx) {
        if ((++ctx.nodes & 1023) === 0 && (ctx.nodes >= ctx.maxNodes || ctx.now() > ctx.deadline) && ctx.canStop) ctx.stop = true;
        if (ctx.stop) return 0;
        var check = inCheck(s);
        if (check) depth++;
        if (depth <= 0) return ctx.quiet ? quiesce(s, alpha, beta, ply, ctx) : ctx.ev(s) * s.turn;
        if (ply && s.half >= 100) return 0;
        var kl = ctx.killers ? (ctx.killers[ply] || (ctx.killers[ply] = [])) : null;
        var list = order(pseudo(s, false), kl), legal = 0, best = -Infinity;
        for (var j = 0; j < list.length; j++) {
            var m = list[j], u = make(s, m);
            if (leftInCheck(s)) { unmake(s, m, u); continue; }
            legal++;
            var v = -negamax(s, depth - 1, -beta, -alpha, ply + 1, ctx);
            unmake(s, m, u);
            if (ctx.stop) return 0;
            if (v > best) best = v;
            if (v > alpha) alpha = v;
            if (alpha >= beta) {
                if (kl && !m.cap && !m.promo && !(kl[0] && same(kl[0], m))) { kl[1] = kl[0]; kl[0] = m; }
                break;
            }
        }
        if (!legal) return check ? -MATE + ply : 0;
        return best;
    }

    /** Ba mức của máy. */
    var LEVELS = [
        { depth: 1, quiet: false, noise: 45, ms: 300 },
        { depth: 2, quiet: true, noise: 12, ms: 700 },
        { depth: 5, quiet: true, noise: 0, ms: 1400 },
    ];
    /**
     * Nước của máy. opts: { now, random } để test chạy được định trước;
     * opts.stats (nếu có) nhận số node đã xét và độ sâu đã xong (để so với bản WASM, tools/chess-wasm).
     * Mức có noise: chấm từng nước ở gốc rồi cộng nhiễu, nên mức dễ đôi khi đi chưa tốt.
     * Hồ sơ có nodes: ngoài giới hạn thời gian còn dừng khi đã xét đủ chừng ấy node (sau độ sâu 1),
     * để độ khó như nhau trên máy nhanh hay chậm (docs/research/chess-wasm-thu-2026-12.md). Chưa hồ sơ nào bật.
     */
    function bestMove(state, level, opts) {
        var o = opts || {}, L = level && typeof level === 'object' ? level : LEVELS[level] || LEVELS[1];
        var now = o.now || function () { return Date.now(); };
        var rnd = o.random || Math.random;
        var s = clone(state), moves = legalMoves(s);
        if (!moves.length) return null;
        if (moves.length === 1) return moves[0];
        var ctx = { nodes: 0, maxNodes: L.nodes || Infinity, stop: false, canStop: false, deadline: now() + (o.ms || L.ms), now: now, quiet: L.quiet, qmax: 10, ev: evaluate, killers: L.killers ? [] : null };
        var st = L.style;
        if (st) {
            var me = s.turn;
            ctx.ev = function (x) { return evaluate(x) + styleScore(x, st, me); };
        }
        // Sách khai cuộc của hồ sơ: đi theo sách khi thế cờ có trong sách.
        if (L.book) {
            var fromBook = bookMove(s, L.book, rnd);
            if (fromBook) return fromBook;
        }
        // Hồ sơ yếu đôi khi "đi bừa" một nước hợp lệ, trừ khi có nước chiếu hết.
        if (L.wild && rnd() < L.wild) {
            var mates = moves.filter(function (m) { var u = make(s, m), mate = inCheck(s) && !legalMoves(s).length; unmake(s, m, u); return mate; });
            return mates.length ? mates[0] : moves[Math.floor(rnd() * moves.length)];
        }
        var best = moves[0], scored = null;
        order(moves);
        // Tránh lặp thế khi đang hơn: máy không xin hoà khi thắng thế.
        var ahead = evaluate(s) * s.turn > 150, reached = 0;
        for (var depth = 1; depth <= L.depth; depth++) {
            var alpha = -Infinity, results = [];
            for (var j = 0; j < moves.length; j++) {
                var m = moves[j], u = make(s, m);
                s.hist.push(key(s));
                var v;
                if (ahead && s.hist.filter(function (h) { return h === s.hist[s.hist.length - 1]; }).length >= 2) v = -50;
                else v = L.noise ? -negamax(s, depth - 1, -Infinity, Infinity, 1, ctx) : -negamax(s, depth - 1, -Infinity, -alpha, 1, ctx);
                // Tính "ăn liền": cộng thêm cho nước ăn quân ngay ở gốc.
                if (st && st.grab && m.cap && v < MATE - 100) v += st.grab * VAL[Math.abs(m.cap)] / 100;
                s.hist.pop();
                unmake(s, m, u);
                if (ctx.stop) break;
                results.push({ m: m, v: v });
                if (v > alpha) alpha = v;
            }
            if (ctx.stop && results.length < moves.length) break;
            scored = results;
            results.sort(function (a, b) { return b.v - a.v; });
            moves = results.map(function (r) { return r.m; });
            best = moves[0];
            ctx.canStop = true;
            reached = depth;
            if (results[0].v > MATE - 100) break;
        }
        if (L.noise && scored) {
            var pick = null, top = -Infinity;
            scored.forEach(function (r) {
                // Không bao giờ bỏ qua nước chiếu hết, nhiễu chỉ làm lệch các nước gần bằng nhau.
                var v = r.v > MATE - 100 ? r.v + 1e6 : r.v + (rnd() * 2 - 1) * L.noise;
                if (v > top) { top = v; pick = r.m; }
            });
            best = pick;
        }
        if (o.stats) { o.stats.nodes = ctx.nodes; o.stats.depth = reached; }
        return best;
    }

    // ─── Tính cách (chỉ dùng khi gọi máy bằng hồ sơ có style) ───────────────
    function dist(a, b) { return Math.max(Math.abs((a & 7) - (b & 7)), Math.abs((a >> 3) - (b >> 3))); }
    /**
     * Điểm cộng theo tính cách, nhìn từ phía trắng như evaluate(). me là bên máy.
     * style: attack (quân gần vua đối phương), shelter (tốt che vua, vua đã nhập thành),
     * trade (thích bàn thưa), pawns (đẩy tốt), queen (đưa hậu ra), develop (mã, tượng rời hàng cuối).
     */
    function styleScore(s, st, me) {
        var b = s.b, sc = 0, heavy = 0, myK = s.k[me === 1 ? 0 : 1], opK = s.k[me === 1 ? 1 : 0];
        var home = me === 1 ? 0 : 7, sq, v, t, r, mine;
        for (sq = 0; sq < 64; sq++) {
            v = b[sq];
            if (!v) continue;
            t = v > 0 ? v : -v;
            if (t > P && t < K) heavy += VAL[t];
            mine = (v > 0) === (me > 0);
            r = sq >> 3;
            if (mine) {
                if (st.attack && t > P && t < K) sc += st.attack * Math.max(0, 4 - dist(sq, opK));
                if (st.pawns && t === P) sc += st.pawns * (me === 1 ? r - 1 : 6 - r);
                if (st.queen && t === Q && sq !== (me === 1 ? 3 : 59)) sc += st.queen;
                if (st.develop && (t === N || t === B) && r !== home) sc += st.develop;
            } else if (st.shelter && t > P && t < K && dist(sq, myK) <= 2) sc -= st.shelter;
        }
        if (st.trade) sc += st.trade * (6400 - heavy) / 100;
        if (st.shelter) {
            var kf = myK & 7, kr = myK >> 3, ahead = kr + me;
            if (kr === home && (kf <= 2 || kf >= 6)) sc += st.shelter * 2;
            if (ahead >= 0 && ahead < 8) {
                for (var df = -1; df <= 1; df++) {
                    var f2 = kf + df;
                    if (f2 < 0 || f2 > 7) continue;
                    if (b[ahead * 8 + f2] === P * me) sc += st.shelter;
                    else if (ahead + me >= 0 && ahead + me < 8 && b[(ahead + me) * 8 + f2] === P * me) sc += st.shelter / 2;
                }
            }
        }
        return sc * me;
    }

    // ─── Sách khai cuộc: các dòng nước dạng "e2e4 e7e5 g1f3" ────────────────
    function uci(m) { return nameOf(m.from) + nameOf(m.to) + (m.promo ? LETTER[m.promo] : ''); }
    function fromUci(s, text) {
        var list = legalMoves(s);
        for (var j = 0; j < list.length; j++) if (uci(list[j]) === text) return list[j];
        return null;
    }
    /** Từ các dòng nước, lập bảng: thế cờ → các nước sách đi tiếp. Dòng sai luật dừng ở nước sai. */
    function buildBook(lines) {
        var book = {};
        lines.forEach(function (line) {
            var s = start();
            line.trim().split(/\s+/).some(function (text) {
                var m = fromUci(s, text);
                if (!m) return true;
                var k = key(s);
                (book[k] = book[k] || []).indexOf(text) < 0 && book[k].push(text);
                make(s, m);
                return false;
            });
        });
        return book;
    }
    function bookMove(s, book, rnd) {
        var list = book[key(s)];
        if (!list || !list.length) return null;
        return fromUci(s, list[Math.floor((rnd || Math.random)() * list.length)]);
    }

    /** Đếm số thế sau depth nước, để kiểm luật sinh nước. */
    function perft(s, depth) {
        if (depth === 0) return 1;
        var list = pseudo(s, false), n = 0;
        for (var j = 0; j < list.length; j++) {
            var u = make(s, list[j]);
            if (!leftInCheck(s)) n += perft(s, depth - 1);
            unmake(s, list[j], u);
        }
        return n;
    }

    var api = {
        P: P, N: N, B: B, R: R, Q: Q, K: K, VAL: VAL, LEVELS: LEVELS,
        start: start, fromFen: fromFen, toFen: toFen, key: key, clone: clone,
        legalMoves: legalMoves, play: play, same: same, status: status, inCheck: inCheck,
        attacked: attacked, evaluate: evaluate, bestMove: bestMove, san: san, perft: perft,
        squareOf: squareOf, nameOf: nameOf,
        styleScore: styleScore, uci: uci, fromUci: fromUci, buildBook: buildBook, bookMove: bookMove,
    };
    if (typeof module === 'object' && module.exports) module.exports = api;
    else root.Chess = api;
})(this);
