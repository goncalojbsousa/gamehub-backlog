/**
 * Chip Taxi Xếp Xe · lõi luật (Game9K tự viết, docs/nghiep-vu/60-chip-taxi-xep-xe.md).
 *
 * Bãi đỗ 6x6. Mỗi xe chỉ trượt theo chiều dài của nó, không xoay, không đi xuyên xe khác.
 * Taxi của Chip ('A', dài 2) nằm ở hàng thứ 3; đưa taxi tới cổng bên phải (cột 5-6) là xong màn.
 * Một nước = trượt một xe đi bao nhiêu ô cũng được.
 *
 * Màn chơi: chuỗi 36 ký tự theo hàng, '.' là ô trống, 'A' là taxi, 'B'…'Z' là xe khác,
 * 'x' là thùng hàng đứng yên. `n` là số nước tối thiểu mà bộ giải BFS dưới đây tìm được;
 * tools/games/chip-taxi-levels.mjs sinh màn và tests/player/chip-taxi-puzzle.test.ts giải lại mọi màn.
 *
 * Không gọi mạng, không tải gì. Dùng được trong trình duyệt (window.TaxiCore) và trong Node.
 */
(function (root) {
    'use strict';
    var SIZE = 6;
    var EXIT_ROW = 2;
    var GOAL = SIZE - 2; // cột đầu của taxi khi đã tới cổng

    /** Đọc một màn: danh sách xe (xe 0 là taxi), vị trí đầu và ô thùng hàng. */
    function parse(board) {
        if (typeof board !== 'string' || board.length !== SIZE * SIZE) throw new Error('board must have 36 cells');
        var seen = {}, cars = [], pos = [], walls = [];
        for (var i = 0; i < board.length; i++) {
            var c = board[i];
            if (c === '.') continue;
            if (c === 'x') { walls.push(i); continue; }
            if (!/[A-Z]/.test(c)) throw new Error('bad cell ' + c);
            (seen[c] = seen[c] || []).push(i);
        }
        var ids = Object.keys(seen).sort();
        if (ids[0] !== 'A') throw new Error('no taxi');
        ids.forEach(function (id) {
            var cells = seen[id], first = cells[0], len = cells.length;
            var r = Math.floor(first / SIZE), c = first % SIZE;
            var h = len > 1 && cells[1] === first + 1;
            if (len < 2 || len > 3) throw new Error(id + ': length ' + len);
            for (var k = 0; k < len; k++) {
                var want = h ? first + k : first + k * SIZE;
                if (cells[k] !== want || (h && Math.floor(want / SIZE) !== r)) throw new Error(id + ': not a straight car');
            }
            cars.push({ id: id, len: len, h: h, lane: h ? r : c });
            pos.push(h ? c : r);
        });
        if (!cars[0].h || cars[0].lane !== EXIT_ROW || cars[0].len !== 2) throw new Error('taxi must lie on row 3');
        return { cars: cars, pos: pos, walls: walls };
    }

    /** Ô mà xe i chiếm khi đầu xe ở vị trí p. */
    function cellsOf(car, p) {
        var out = [];
        for (var k = 0; k < car.len; k++) out.push(car.h ? car.lane * SIZE + p + k : (p + k) * SIZE + car.lane);
        return out;
    }

    /** Lưới 36 ô: 0 trống, -1 thùng hàng, i+1 là xe i. */
    function grid(cars, pos, walls) {
        var g = new Int8Array(SIZE * SIZE);
        walls.forEach(function (w) { g[w] = -1; });
        for (var i = 0; i < cars.length; i++) cellsOf(cars[i], pos[i]).forEach(function (cell) { g[cell] = i + 1; });
        return g;
    }

    /** Khoảng xe i trượt được: [nhỏ nhất, lớn nhất] cho đầu xe. */
    function range(cars, pos, walls, i, g) {
        g = g || grid(cars, pos, walls);
        var car = cars[i], lo = pos[i], hi = pos[i];
        var at = function (p) { return car.h ? car.lane * SIZE + p : p * SIZE + car.lane; };
        while (lo > 0 && g[at(lo - 1)] === 0) lo--;
        while (hi + car.len < SIZE && g[at(hi + car.len)] === 0) hi++;
        return [lo, hi];
    }

    /** Mọi nước đi: [xe, vị trí mới]. */
    function moves(cars, pos, walls) {
        var g = grid(cars, pos, walls), out = [];
        for (var i = 0; i < cars.length; i++) {
            var r = range(cars, pos, walls, i, g);
            for (var p = r[0]; p <= r[1]; p++) if (p !== pos[i]) out.push([i, p]);
        }
        return out;
    }

    function isGoal(pos) { return pos[0] === GOAL; }
    function key(pos) { return String.fromCharCode.apply(null, pos.map(function (p) { return 48 + p; })); }

    /**
     * Lời giải ngắn nhất (BFS theo số nước) từ vị trí pos: mảng [xe, vị trí mới], hoặc null
     * khi không có lời giải. Trạng thái là một số (3 bit mỗi xe) để chạy nhanh trên điện thoại.
     * limit chặn số trạng thái để không treo máy.
     */
    function solve(cars, pos, walls, limit) {
        limit = limit || 400000;
        if (isGoal(pos)) return [];
        var N = cars.length, W = [], i, t;
        for (i = 0; i < N; i++) W.push(Math.pow(8, i));
        var g = new Int8Array(SIZE * SIZE), p = new Array(N);
        var k0 = 0;
        for (i = 0; i < N; i++) k0 += pos[i] * W[i];
        var prev = new Map([[k0, -1]]), queue = [k0];
        for (var h = 0; h < queue.length; h++) {
            var k = queue[h];
            for (i = 0; i < N; i++) p[i] = Math.floor(k / W[i]) % 8;
            g.fill(0);
            for (i = 0; i < walls.length; i++) g[walls[i]] = -1;
            for (i = 0; i < N; i++) for (t = 0; t < cars[i].len; t++) g[cars[i].h ? cars[i].lane * SIZE + p[i] + t : (p[i] + t) * SIZE + cars[i].lane] = 1;
            for (i = 0; i < N; i++) {
                var c = cars[i];
                for (var dir = -1; dir <= 1; dir += 2) {
                    for (var q = p[i] + dir; q >= 0 && q + c.len <= SIZE; q += dir) {
                        var edge = dir < 0 ? q : q + c.len - 1;
                        if (g[c.h ? c.lane * SIZE + edge : edge * SIZE + c.lane] !== 0) break;
                        var nk = k + (q - p[i]) * W[i];
                        if (prev.has(nk)) continue;
                        prev.set(nk, k);
                        if (i === 0 && q === GOAL) return path(nk);
                        if (prev.size > limit) return null;
                        queue.push(nk);
                    }
                }
            }
        }
        return null;
        /** Lần ngược từ khoá đích về đầu: mỗi bước là xe đổi vị trí. */
        function path(end) {
            var out = [], cur = end;
            while (prev.get(cur) !== -1) {
                var before = prev.get(cur);
                for (var j = 0; j < N; j++) {
                    var a = Math.floor(cur / W[j]) % 8, b = Math.floor(before / W[j]) % 8;
                    if (a !== b) { out.unshift([j, a]); break; }
                }
                cur = before;
            }
            return out;
        }
    }

    /** Nước gợi ý từ vị trí hiện tại: [xe, vị trí mới] trên một lời giải ngắn nhất, hoặc null. */
    function hint(cars, pos, walls) {
        var path = solve(cars, pos, walls);
        return path && path.length ? path[0] : null;
    }

    /**
     * Sao của một màn: 3 khi bằng số nước tối thiểu; 2 khi dư không quá max(3, nửa tối thiểu);
     * còn lại 1. Đã dùng gợi ý thì tối đa 2 sao (gợi ý vẫn miễn phí).
     */
    function stars(best, moves, hinted) {
        var s = moves <= best ? 3 : moves <= best + Math.max(3, Math.round(best / 2)) ? 2 : 1;
        return hinted ? Math.min(2, s) : s;
    }

    /**
     * Điểm gửi Game9K, CAO HƠN LÀ TỐT HƠN: 100 × số thứ tự màn × (tối thiểu / số nước đã đi),
     * nhân 0,75 nếu đã dùng gợi ý, làm tròn. Màn 1 giải tối ưu = 100, màn 40 giải tối ưu = 4.000.
     */
    function score(levelNo, best, moves, hinted) {
        var eff = Math.min(1, best / Math.max(1, moves));
        return Math.round(100 * levelNo * eff * (hinted ? 0.75 : 1));
    }

    /* LEVELS:BEGIN · viết bởi tools/games/chip-taxi-levels.mjs, đừng sửa tay */
    var LEVELS = [
        { b: '............AAB.....BCC...........DD', n: 2 },
        { b: '..........B.AA..BC.....CD.x...D.....', n: 3 },
        { b: '..BB........AA..CD....CD....CD...EE.', n: 4 },
        { b: '..........B...AAB.C..DB.C..DEE......', n: 5 },
        { b: '..........BC..AABC...DB....DEE......', n: 6 },
        { b: '....x........AA.BC..D.BC..DEEC..D...', n: 7 },
        { b: '.BC....BCDDD.AA.EF....EF....G.....G.', n: 8 },
        { b: '..........BC.AA.BC.DE.BC.DEFFF...GG.', n: 9 },
        { b: '.BBBC.....C..AA.C..DEE...DFGG...FHH.', n: 10 },
        { b: '.BBB.....C.DAA.C.DEEEC..F.GG..FHHH..', n: 11 },
        { b: '...B.....BC.AA.DC..E.DF..EGGF..HH...', n: 12 },
        { b: '.........B..AA.BCDEF.BCDEFGGCDE.....', n: 13 },
        { b: '.........BCDAA.BCDEF.B.GEF.HHGE.II..', n: 14 },
        { b: '........B.CDAAB.CDEFFFCGEHI..GEHI.JJ', n: 15 },
        { b: 'BBC.D...CED.FAAED.FG.E...G.HH.......', n: 16 },
        { b: '....BB...CDDAA.C...E.CFFGE.HHIGJJJ.I', n: 17 },
        { b: 'BBBCC...D...AAD.EFGHH.EFG.IIE.......', n: 18 },
        { b: 'B.CD..B.CDEEAA.D...FGGHI.F..HI.F.JJ.', n: 19 },
        { b: 'BBC.D...C.DEFGAADEFGHII...HJJ.......', n: 20 },
        { b: 'BCCDEEB..D..AAFD....FGGG.HHHIJ..KKIJ', n: 21 },
        { b: '.BC....BCDDEAAFG.EH.FGIIH.JJJ.......', n: 22 },
        { b: 'B..CDDBEECF.B.AAF.GGH.F...HII..JJKK.', n: 23 },
        { b: 'BBC.DE..CFDEAAGF.EH.GI..HJJI.....KKK', n: 24 },
        { b: 'BCDDE.BCFFE.AAGHE.I.GHJJI....K.LLL.K', n: 25 },
        { b: '.BBC.DE.FC.DE.FAADGGH.....HIJJKKKI..', n: 26 },
        { b: 'BBC.D...CEDFAAGE.FH.GIIFHJJK.....K..', n: 27 },
        { b: 'BCDDDEBC..FEBCAAFEGGH.F...HII..JJKK.', n: 28 },
        { b: 'BCCC..BDDDE.AAFGEH..FGEH...IJJ...IKK', n: 29 },
        { b: 'B.CCCDB.EFGDAAEFG.HH.IG....IJJ...KK.', n: 30 },
        { b: '.BBCD...ECD.AAEFD.G.HFIIG.HJJK.....K', n: 31 },
        { b: '..BCCCD.BE.FDAAEGFHIJJGKHILLGK......', n: 32 },
        { b: '.BBCD...ECD.AAEFD...GFHHI.GJJKILL..K', n: 33 },
        { b: 'B.CCCDB.EFGDAAEFGH.IIJGH...JKK..LL..', n: 34 },
        { b: '.B..C.DBEEC.DAAFC...GFHHI.GJJKILLL.K', n: 35 },
        { b: '..BBB.C..DEFCAADEFGHIIEJGHKLLJMMK...', n: 36 },
        { b: 'BCCC.DB.EEFDAAGHFIJJGHFI...KLL.MMK..', n: 38 },
        { b: 'B.CCCDBEEF.DAAGFHDIIGJH....JKK.LLMM.', n: 40 },
        { b: 'B.CCC.BDDEF.AA.EF.GGHIF...HIJJ.KKLL.', n: 42 },
        { b: 'BCCC..BDDDE.AA.FEGHHIFEG..IJKK.LLJ..', n: 45 },
        { b: 'BBBCDEFGGCDEF.AAD.HHI....JIKK..JLLMM', n: 48 },
    ];
    /* LEVELS:END */

    var api = {
        SIZE: SIZE, EXIT_ROW: EXIT_ROW, GOAL: GOAL, LEVELS: LEVELS,
        parse: parse, cellsOf: cellsOf, grid: grid, range: range, moves: moves,
        isGoal: isGoal, key: key, solve: solve, hint: hint, stars: stars, score: score,
    };
    if (typeof module === 'object' && module.exports) module.exports = api;
    else root.TaxiCore = api;
})(this);
