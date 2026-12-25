/**
 * Chip Bắc Cầu · bộ mô phỏng cầu thanh (không vẽ gì). docs/nghiep-vu/112-chip-bac-cau.md
 * Mỗi thanh là một lò xo rất cứng nối hai khớp, khối lượng dồn về khớp. Bước thời gian cố định,
 * không có số ngẫu nhiên: cùng một cây cầu luôn cho cùng một kết quả trên mọi máy.
 * Lực kéo mang dấu dương, lực nén mang dấu âm. Thanh dài chịu nén kém hơn theo bình phương chiều dài (Euler).
 */
(function (root) {
    'use strict';
    var G = 10, SUB = 20, DT = 1 / 60 / SUB, WHEEL = 0.27;
    // cap: lực thanh ngắn chịu được; stiff: độ cứng EA; mass: khối lượng mỗi ô; max: thanh dài nhất; slim: dài hơn mức này thì cong oằn trước khi bị nghiền
    var MATS = {
        road: { cost: 20, mass: 0.9, cap: 170, stiff: 12000, max: 2, slim: 2 },
        wood: { cost: 10, mass: 0.25, cap: 160, stiff: 13000, max: 2.3, slim: 1.7 },
        steel: { cost: 24, mass: 0.5, cap: 400, stiff: 32000, max: 3.7, slim: 2 },
        cable: { cost: 14, mass: 0.12, cap: 240, stiff: 20000, max: 8, slim: 0 },
    };
    var CARS = {
        mini: { gap: [1.05], mass: [1.5, 1.5], speed: 2.3 },
        truck: { gap: [1.7], mass: [4.6, 5.4], speed: 1.9 },
        bus: { gap: [2.3], mass: [7, 7.5], speed: 1.8 },
        train: { gap: [1.2, 1.1, 1.2, 1.1, 1.2], mass: [4, 4, 3.6, 3.6, 3.6, 3.6], speed: 1.7 },
    };
    function key(x, y) { return x + ',' + y; }
    function dist(a, b, c, d) { return Math.hypot(c - a, d - b); }
    function costOf(bars) { return bars.reduce(function (n, b) { return n + Math.round(dist(b.x1, b.y1, b.x2, b.y2) * MATS[b.m].cost); }, 0); }

    /** Bản vẽ gọn: "r0,0,2,0;w..." dùng để lưu và để viết lời giải mẫu. */
    var CODE = { r: 'road', w: 'wood', s: 'steel', c: 'cable' };
    function parse(text) {
        return String(text || '').split(';').filter(Boolean).map(function (t) {
            var n = t.slice(1).split(',').map(Number);
            return { m: CODE[t[0]], x1: n[0], y1: n[1], x2: n[2], y2: n[3] };
        }).filter(function (b) { return b.m && [b.x1, b.y1, b.x2, b.y2].every(Number.isInteger); });
    }
    function write(bars) { return bars.map(function (b) { return b.m[0] + [b.x1, b.y1, b.x2, b.y2].join(','); }).join(';'); }
    function same(a, b) { return (a.x1 === b.x1 && a.y1 === b.y1 && a.x2 === b.x2 && a.y2 === b.y2) || (a.x1 === b.x2 && a.y1 === b.y2 && a.x2 === b.x1 && a.y2 === b.y1); }

    /** Hai thanh nằm đè lên nhau trên cùng một đường thẳng. */
    function over(a, b) {
        var dx = a.x2 - a.x1, dy = a.y2 - a.y1, L = dx * dx + dy * dy;
        if (dx * (b.y1 - a.y1) !== dy * (b.x1 - a.x1) || dx * (b.y2 - a.y1) !== dy * (b.x2 - a.x1)) return false;
        var p = (dx * (b.x1 - a.x1) + dy * (b.y1 - a.y1)) / L, q = (dx * (b.x2 - a.x1) + dy * (b.y2 - a.y1)) / L;
        return Math.min(1, Math.max(p, q)) - Math.max(0, Math.min(p, q)) > 1e-9;
    }

    /** Điểm này có xây được không: trong khung, không nằm trong đất, trụ hay lối thuyền. */
    function open(level, x, y) {
        if (level.anchors.some(function (a) { return a[0] === x && a[1] === y; })) return true;
        if (x < 0 || x > level.gap || y < -level.low || y > level.high) return false;
        if (x === 0 && y <= 0) return false;
        if (x === level.gap && y <= (level.rise || 0)) return false;
        if (level.pier && x === level.pier[0] && y <= level.pier[1]) return false;
        return !(level.boat && x > level.boat[0] && x < level.boat[2] && y < level.boat[3] && y > level.boat[1]);
    }
    /** Đoạn thẳng có cắt qua phần trong của lối thuyền không. */
    function inBoat(level, b) {
        if (!level.boat) return false;
        var q = level.boat;
        for (var i = 1; i < 40; i++) {
            var x = b.x1 + (b.x2 - b.x1) * i / 40, y = b.y1 + (b.y2 - b.y1) * i / 40;
            if (x > q[0] + 0.01 && x < q[2] - 0.01 && y > q[1] + 0.01 && y < q[3] - 0.01) return true;
        }
        return false;
    }
    function longest(level, m) { return (level.max && level.max[m]) || MATS[m].max; }
    /** '' khi đặt được, không thì mã lý do. */
    function check(level, bars, b) {
        var L = dist(b.x1, b.y1, b.x2, b.y2);
        if (L < 0.5) return 'short';
        if (level.mats.indexOf(b.m) < 0) return 'mat';
        if (L > longest(level, b.m) + 1e-6) return 'long';
        if (!open(level, b.x1, b.y1) || !open(level, b.x2, b.y2)) return 'ground';
        if (inBoat(level, b)) return 'boat';
        if (bars.some(function (o) { return over(o, b); })) return 'same';
        if (costOf(bars) + costOf([b]) > level.budget) return 'money';
        return '';
    }

    /** Mặt đất cho bánh xe: hai bờ (và đỉnh trụ nếu ngang mặt đường). */
    function ground(level) {
        var h = level.rise || 0;
        return [[-9, 0, 0, 0], [level.gap, h, level.gap + 9, h]];
    }

    function Sim(level, bars, opt) {
        var s = { t: 0, level: level, nodes: [], bars: [], car: null, state: 'run', first: null, broken: 0, worst: 0, events: [], drive: false };
        var at = {}, water = level.water;
        function node(x, y) {
            var k = key(x, y);
            if (at[k] === undefined) {
                at[k] = s.nodes.length;
                s.nodes.push({ x: x, y: y, vx: 0, vy: 0, m: 0.35, fx: 0, fy: 0, fix: level.anchors.some(function (a) { return a[0] === x && a[1] === y; }), wet: false });
            }
            return at[k];
        }
        bars.forEach(function (b, i) {
            var M = MATS[b.m], L = dist(b.x1, b.y1, b.x2, b.y2), a = node(b.x1, b.y1), c = node(b.x2, b.y2);
            s.nodes[a].m += M.mass * L / 2; s.nodes[c].m += M.mass * L / 2;
            var push = M.slim ? M.cap * Math.min(1, Math.pow(M.slim / L, 2)) : 1e9;
            s.bars.push({ i: i, m: b.m, a: a, b: c, L: L, k: M.stiff / L, pull: M.cap, push: push, F: 0, load: 0, peak: 0, peakF: 0, gone: false, loose: false });
        });
        var C = CARS[level.car], x = -0.9;
        s.car = { kind: level.car, v: C.speed, wheels: C.mass.map(function (m) { return { x: 0, y: WHEEL, vx: 0, vy: 0, m: m, fx: 0, fy: 0, spin: 0, on: false, wet: false }; }), links: C.gap };
        s.car.wheels.forEach(function (w, i) { w.x = x; x -= C.gap[i] || 0; });
        if (opt && opt.still) s.car.wheels = [];
        var land = ground(level), idle = 0, far = -1e9;

        function link(a, b, L, k, c) {
            var dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1e-9, ux = dx / d, uy = dy / d;
            var f = k * (d - L) + c * ((b.vx - a.vx) * ux + (b.vy - a.vy) * uy);
            a.fx += f * ux; a.fy += f * uy; b.fx -= f * ux; b.fy -= f * uy;
            return k * (d - L);
        }
        /** Bánh xe tì lên một đoạn đường: đẩy lên, bám để chạy; phản lực chia cho hai khớp. */
        function touch(w, x1, y1, x2, y2, n1, n2) {
            var dx = x2 - x1, dy = y2 - y1, len = dx * dx + dy * dy;
            if (dx < 0) { touch(w, x2, y2, x1, y1, n2, n1); return; }
            var u = Math.max(0, Math.min(1, ((w.x - x1) * dx + (w.y - y1) * dy) / len));
            var nx = w.x - x1 - u * dx, ny = w.y - y1 - u * dy, d = Math.hypot(nx, ny);
            if (d >= WHEEL || d < 1e-6) return;
            nx /= d; ny /= d;
            var l = Math.sqrt(len); if ((nx * -dy + ny * dx) / l < 0.2) return; // chỉ đỡ từ mặt trên
            var vx = n1 ? n1.vx * (1 - u) + n2.vx * u : 0, vy = n1 ? n1.vy * (1 - u) + n2.vy * u : 0;
            var rvx = w.vx - vx, rvy = w.vy - vy, vn = rvx * nx + rvy * ny;
            var N = Math.max(0, 2600 * w.m / 4 * (WHEEL - d) - 26 * w.m * vn);
            var tx = ny, ty = -nx, vt = rvx * tx + rvy * ty, want = s.drive ? s.car.v : 0;
            var T = Math.max(-1.1 * N, Math.min(1.1 * N, (want - vt) * w.m * (s.drive ? 9 : 30)));
            T = Math.min(T, w.m * 9);
            var fx = N * nx + T * tx, fy = N * ny + T * ty;
            w.fx += fx; w.fy += fy; w.on = true;
            if (n1) { n1.fx -= fx * (1 - u); n1.fy -= fy * (1 - u); n2.fx -= fx * u; n2.fy -= fy * u; }
        }
        function snap(b) {
            b.gone = true; s.broken++;
            var a = s.nodes[b.a], c = s.nodes[b.b], mx = (a.x + c.x) / 2, my = (a.y + c.y) / 2, vx = (a.vx + c.vx) / 2, vy = (a.vy + c.vy) / 2;
            if (!s.first) s.first = { i: b.i, m: b.m, pull: b.F > 0, L: b.L, slim: b.F < 0 && b.push < b.pull * 0.95, x: mx, y: my, t: s.t };
            s.events.push({ type: 'snap', x: mx, y: my, m: b.m, pull: b.F > 0 });
            // hai nửa gãy còn treo vào khớp, không chịu lực nữa
            [[b.a, -1], [b.b, 1]].forEach(function (p) {
                var o = s.nodes[p[0]]; s.nodes.push({ x: mx, y: my, vx: vx + p[1] * 0.4, vy: vy - 0.6, m: 0.4, fx: 0, fy: 0, fix: false, wet: false });
                s.bars.push({ i: -1, m: b.m, a: p[0], b: s.nodes.length - 1, L: Math.max(0.1, dist(o.x, o.y, mx, my)), k: 2500, pull: 1e9, push: 1e9, F: 0, load: 0, peak: 0, peakF: 0, gone: false, loose: true });
            });
        }
        function move(p, g, air) {
            if (p.fix) { p.vx = p.vy = p.fx = p.fy = 0; return; }
            var deep = p.y < water, drag = deep ? 5 : air;
            p.vx += (p.fx / p.m - drag * p.vx) * DT;
            p.vy += (p.fy / p.m - g + (deep ? g * (p.car ? 1.25 : 0.8) : 0) - drag * p.vy) * DT;
            p.x += p.vx * DT; p.y += p.vy * DT;
            // khớp rơi thì trượt theo vách đá, không chui vào bờ
            if (!p.car && p.x < 0 && p.y < -0.02) { p.x = 0; p.vx = 0; } else if (!p.car && p.x > level.gap && p.y < (level.rise || 0) - 0.02) { p.x = level.gap; p.vx = 0; }
            if (deep && !p.wet) { p.wet = true; s.events.push({ type: 'splash', x: p.x, big: !!p.car }); }
            p.fx = p.fy = 0;
        }
        s.car.wheels.forEach(function (w) { w.car = true; });

        function sub() {
            var g = G * Math.min(1, s.t / 0.5), i, b, F, r;
            for (i = 0; i < s.bars.length; i++) {
                b = s.bars[i]; if (b.gone) continue;
                var A = s.nodes[b.a], B = s.nodes[b.b], d = Math.hypot(B.x - A.x, B.y - A.y);
                if (b.m === 'cable' && d < b.L) { b.F += (0 - b.F) * 0.05; b.load = b.F / b.pull; continue; } // dây chùng
                F = link(A, B, b.L, b.k, b.loose ? 2 : 2 * 0.12 * Math.sqrt(b.k * Math.min(A.m, B.m)));
                if (b.loose) continue;
                b.F += (F - b.F) * 0.03; // làm mượt khoảng 0,03 giây, để một cú xóc rất ngắn không bẻ gãy thanh
                r = b.F > 0 ? b.F / b.pull : -b.F / b.push; b.load = b.F > 0 ? r : -r;
                if (r > b.peak) { b.peak = r; b.peakF = b.F; if (r > s.worst) s.worst = Math.min(1, r); }
                if (r > 1) snap(b);
            }
            var W = s.car.wheels;
            for (i = 0; i < W.length; i++) {
                W[i].on = false;
                for (var j = 0; j < land.length; j++) touch(W[i], land[j][0], land[j][1], land[j][2], land[j][3], null, null);
                for (j = 0; j < s.bars.length; j++) { b = s.bars[j]; if (b.m === 'road' && !b.gone && !b.loose) touch(W[i], s.nodes[b.a].x, s.nodes[b.a].y, s.nodes[b.b].x, s.nodes[b.b].y, s.nodes[b.a], s.nodes[b.b]); }
                // hông bờ bên kia: đường thấp hơn bờ thì xe bị chặn lại
                if (W[i].x > level.gap - WHEEL && W[i].x < level.gap + 0.2 && W[i].y < (level.rise || 0) - 0.02) W[i].fx -= 900 * (W[i].x - level.gap + WHEEL);
                if (W[i].x < WHEEL && W[i].x > -0.4 && W[i].y < -0.05) W[i].fx += 900 * (WHEEL - W[i].x);
            }
            for (i = 0; i + 1 < W.length; i++) link(W[i + 1], W[i], s.car.links[i], 2400 * W[i].m / 4, 24 * W[i].m / 4);
            for (i = 0; i < s.nodes.length; i++) move(s.nodes[i], g, 0.35);
            for (i = 0; i < W.length; i++) { move(W[i], G, 0.02); W[i].spin += W[i].vx * DT / WHEEL; }
            s.t += DT;
        }
        /** Một khung hình 1/60 giây. */
        s.step = function () {
            for (var i = 0; i < SUB; i++) sub();
            if (s.t > 0.9) s.drive = true;
            var W = s.car.wheels; if (!W.length || s.state !== 'run') return s;
            var tail = W[W.length - 1], head = W[0];
            if (W.some(function (w) { return w.y < water + 0.05; })) { s.state = 'fall'; s.at = s.t; }
            else if (tail.x > level.gap + 0.45) { s.state = 'pass'; s.at = s.t; }
            else { if (tail.x + head.x > far + 0.02) { far = tail.x + head.x; idle = 0; } else idle += 1 / 60; if (idle > 4 && s.drive || s.t > 45) { s.state = 'stuck'; s.at = s.t; } }
            return s;
        };
        return s;
    }
    /** Chạy hết một lượt thử, không vẽ. */
    function run(level, bars) { var s = Sim(level, bars); while (s.state === 'run') s.step(); return s; }

    /**
     * Sao: 1 xe qua sông · 2 không thanh nào gãy · 3 không gãy và trong mức "tiết kiệm".
     * Điểm: 100 cho mỗi số màn + tối đa 600 cho tiền còn lại + tối đa 300 cho cầu còn dư sức.
     */
    function grade(level, n, cost, sim, helped) {
        var stars = sim.broken ? 1 : cost <= level.gold ? 3 : 2, low = level.gold * 0.8;
        var save = Math.max(0, Math.min(1, (level.budget - cost) / (level.budget - low))), spare = sim.broken ? 0 : Math.max(0, Math.min(1, (1 - sim.worst) / 0.6));
        return { stars: stars, points: Math.max(10, Math.round(100 * n + 600 * save + 300 * spare) - (helped ? 100 : 0)), worst: sim.worst };
    }
    /** Bản lưu đọc lên có thể cũ, hỏng hay bị sửa: chỉ giữ những gì đúng dạng. ids: mã các màn; tips: các mẹo có thật. */
    function tidy(raw, ids, tips) {
        var out = { v: 1, at: 0, lv: {}, tips: {} }, has = Object.prototype.hasOwnProperty;
        function num(x, max) { return typeof x === 'number' && isFinite(x) ? Math.max(0, Math.min(max, Math.round(x))) : 0; }
        if (!raw || typeof raw !== 'object' || raw.v !== 1) return out;
        out.at = num(raw.at, 1e14);
        if (raw.lv && typeof raw.lv === 'object') ids.forEach(function (id) { var q = has.call(raw.lv, id) ? raw.lv[id] : null; if (q && typeof q === 'object') out.lv[id] = { s: num(q.s, 3), p: num(q.p, 9999), c: num(q.c, 9999), d: typeof q.d === 'string' && q.d.length < 4000 ? write(parse(q.d)) : '' }; });
        if (raw.tips && typeof raw.tips === 'object') tips.forEach(function (id) { if (has.call(raw.tips, id)) out.tips[id] = num(raw.tips[id], 1e14); });
        return out;
    }
    /** Đã đi được bao xa, cho G9K.save: tổng số sao. */
    function reached(state) { return Object.keys((state && state.lv) || {}).reduce(function (n, id) { return n + (state.lv[id].s | 0); }, 0); }

    /** Dòng "Đang chơi dở": màn kế tiếp và số sao. Chưa đặt thanh nào, hoặc đã qua hết các màn thì thôi. Bản vẽ nằm trong từng màn và chỉ mở khi người chơi chọn màn, nên không có ván nào phải cất khi vào từ lời thách. */
    function label(state, all) {
        var lv = (state && state.lv) || {}, ids = Object.keys(lv), won = ids.filter(function (id) { return lv[id].s > 0; }).length;
        return { level: Math.min(all, won + 1), score: reached(state), done: won === all || !ids.some(function (id) { return lv[id].s > 0 || lv[id].d; }) };
    }

    var api = { tidy: tidy, reached: reached, label: label, G: G, WHEEL: WHEEL, MATS: MATS, CARS: CARS, cost: costOf, parse: parse, write: write, same: same, over: over, longest: longest, open: open, check: check, Sim: Sim, run: run, grade: grade };
    if (typeof module === 'object' && module.exports) module.exports = api; else root.Bridge = api;
})(typeof window === 'object' ? window : this);
