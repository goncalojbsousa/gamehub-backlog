/**
 * Chip Khoan Lòng Đất · luật chơi, không đụng tới DOM. Mã của Game9K: docs/nghiep-vu/150-chip-khoan-long-dat.md.
 * Bản đồ sinh từ số hạt cố định: cùng một hầm thì ai cũng gặp đúng một bản đồ (không may rủi, Thách bạn công bằng).
 */
(function (root) {
    'use strict';
    var W = 7, BAND = 20, DEPTH = 120, SHAFTS = 3;
    // Tầng từ trên xuống: độ cứng và khoáng vật hay gặp. Độ sâu là của game, không phải tỉ lệ thật.
    var LAYERS = [
        { id: 'soil', hard: 2, ore: 'quartz' }, { id: 'clay', hard: 2, ore: 'gypsum' }, { id: 'sandstone', hard: 3, ore: 'hematite' },
        { id: 'limestone', hard: 3, ore: 'calcite' }, { id: 'slate', hard: 4, ore: 'pyrite' }, { id: 'granite', hard: 5, ore: 'mica' },
    ];
    var VALUE = { quartz: 10, gypsum: 14, hematite: 20, calcite: 24, pyrite: 32, mica: 40, gold: 90 };
    var MAX = { drill: 3, battery: 3, bag: 3 }, PRICE = { drill: [60, 140, 260], battery: [40, 90, 170], bag: [30, 70, 130] };

    function rng(seed) {
        return function () {
            seed = (seed + 0x6d2b79f5) | 0;
            var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
            t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
    }
    function isStation(y) { return y > 0 && y % BAND === 0; }
    function layerAt(y) { return LAYERS[Math.max(0, Math.min(LAYERS.length - 1, Math.floor((y - 1) / BAND)))]; }
    function build(shaft) {
        var next = rng(9001 + shaft * 7919), rows = [];
        for (var y = 0; y <= DEPTH; y++) {
            var row = [];
            for (var x = 0; x < W; x++) {
                var a = next(), b = next();
                if (y === 0 || isStation(y)) row.push({ open: true });
                else if (a < 0.07) row.push({ open: true });
                else if (a < 0.17) row.push({ rock: true });
                else if (a < 0.33) row.push({ ore: y > 80 && b < 0.22 ? 'gold' : layerAt(y).ore });
                else row.push({});
            }
            rows.push(row);
        }
        return rows;
    }
    function create(shaft) {
        return { shaft: shaft, map: build(shaft), x: 3, y: 0, energy: 70, max: 70, coins: 0, earned: 0, bag: [], deepest: 0, moves: 0, ups: { drill: 0, battery: 0, bag: 0 }, visited: {}, over: null };
    }
    function capacity(g) { return 6 + 3 * g.ups.bag; }
    function inside(x, y) { return x >= 0 && x < W && y >= 0 && y <= DEPTH; }
    /** Pin cần để đi vào ô (x, y): đường đã mở tốn 1, đá tảng cứng hơn đất quanh nó. */
    function cost(g, x, y) {
        var t = g.map[y][x];
        if (t.open) return isStation(y) || y === 0 ? 0 : 1;
        return Math.max(1, layerAt(y).hard + (t.rock ? 4 : 0) - g.ups.drill);
    }
    function score(g) { return g.earned + g.deepest * 5 + (g.over === 'win' ? g.energy : 0); }
    function sell(g) {
        var sum = g.bag.reduce(function (s, o) { return s + VALUE[o]; }, 0);
        g.coins += sum; g.earned += sum; g.bag = [];
        return sum;
    }
    /** Một bước. Trả về null khi không đi được, hoặc { dug, ore, station, sold } khi đã đi. */
    function move(g, dx, dy) {
        if (g.over || Math.abs(dx) + Math.abs(dy) !== 1) return null;
        var x = g.x + dx, y = g.y + dy;
        if (!inside(x, y)) return null;
        var t = g.map[y][x];
        if (t.ore && g.bag.length >= capacity(g)) return { full: true };
        var spent = cost(g, x, y), out = { dug: !t.open, rock: !!t.rock, ore: t.ore || null, spent: spent };
        g.energy = Math.max(0, g.energy - spent);
        if (t.ore) g.bag.push(t.ore);
        g.map[y][x] = { open: true };
        g.x = x; g.y = y; g.moves++;
        if (y > g.deepest) g.deepest = y;
        if (isStation(y) && !g.visited[y]) {
            g.visited[y] = true;
            out.station = y; out.sold = sell(g);
            g.energy = Math.min(g.max, g.energy + 40);
        }
        if (y === DEPTH) { if (!out.station) sell(g); g.over = 'win'; }
        else if (g.energy <= 0) g.over = 'empty';
        return out;
    }
    function price(g, what) { return g.ups[what] >= MAX[what] ? null : PRICE[what][g.ups[what]]; }
    function buy(g, what) {
        var p = price(g, what);
        if (p === null || p > g.coins || g.over || !isStation(g.y)) return false;
        g.coins -= p; g.ups[what]++;
        if (what === 'battery') { g.max += 30; g.energy = Math.min(g.max, g.energy + 30); }
        return true;
    }
    /** Người chơi tự dừng: khoáng trong túi chưa tới trạm thì không được tính. */
    function stop(g) { if (!g.over) g.over = 'stop'; }

    var api = { W: W, BAND: BAND, DEPTH: DEPTH, SHAFTS: SHAFTS, LAYERS: LAYERS, VALUE: VALUE, MAX: MAX, create: create, move: move, cost: cost, buy: buy, price: price, stop: stop, score: score, capacity: capacity, isStation: isStation, layerAt: layerAt };
    if (typeof module === 'object' && module.exports) module.exports = api; else root.DrillCore = api;
})(this);
