/**
 * Chip Xây Làng Xanh: luật chơi (docs/nghiep-vu/131-cham-cong-1-chip-xay-lang-xanh.md, mục 6). Không vẽ, không ngẫu nhiên lúc chơi:
 * cùng một làng và cùng cách đặt thì luôn cùng điểm. Hạt giống chỉ tạo bản đồ.
 *
 *   làng: 8 cột x 9 hàng. '.' cỏ   '~' sông (chỉ làm cầu)   '^' đồi (chỉ trồng cây)
 *   món:  road đường · house nhà · tree cây · shop cửa hàng · work xưởng · bus trạm xe buýt
 *   Điểm: tổng số dân sống ở chỗ không khí sạch, cộng lại qua 30 ngày. Cao hơn là tốt hơn.
 */
(function (root) {
    'use strict';
    var COLS = 8, ROWS = 9, SIZE = COLS * ROWS, DAYS = 30, START = 50, BUSY = 42;
    var COST = { road: 1, house: 8, tree: 4, shop: 14, work: 22, bus: 12 }, BRIDGE = 4, ITEMS = ['road', 'house', 'tree', 'shop', 'work', 'bus'];
    var ROOM = { base: 10, cool: 4, shop: 3, dirty: -6 }, GROW = 2, WORK_PAY = 6, BASE_PAY = 3, TAX_PER = 12, SHOP_PER = 12, SHOP_MAX = 5;
    var GOALS = [{ k: 'pop', n: 40, gift: 12 }, { k: 'cool', n: 5, gift: 12 }, { k: 'shop', n: 2, gift: 14 }, { k: 'pop', n: 110, gift: 20 }, { k: 'clean', n: 180, gift: 24 }];
    var STARS = [1000, 2000, 3000], VILLAGES = 12, ROUND = ['now'];

    // ─── Ô và khoảng cách ────────────────────────────────────────────────────
    var SIDE = [], RING = [], REACH = [];
    for (var k0 = 0; k0 < SIZE; k0++) {
        SIDE[k0] = []; RING[k0] = []; REACH[k0] = [];
        for (var j = 0; j < SIZE; j++) { var dx = Math.abs(j % COLS - k0 % COLS), dy = Math.abs(Math.floor(j / COLS) - Math.floor(k0 / COLS)); if (dx + dy === 1) SIDE[k0].push(j); if (Math.max(dx, dy) === 1) RING[k0].push(j); if (dx + dy > 0 && dx + dy <= 2) REACH[k0].push(j); }
    }
    function rng(seed) { var a = seed >>> 0; return function () { a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

    // ─── Bản đồ: làng nào cũng có 9 ô sông, 5 ô đồi, 3 ô đường vào, nên khó gần bằng nhau ─
    var maps = {};
    /** Ngày ở Việt Nam, đếm từ 1/1/1970. */
    function dayOf(ms) { return Math.floor((ms + 7 * 3600000) / 86400000); }
    function isKey(key) { var m = /^([dv])(\d{1,5})$/.exec(typeof key === 'string' ? key : ''); return !!m && (m[1] === 'd' || (+m[2] >= 1 && +m[2] <= VILLAGES)) && key === m[1] + +m[2]; }
    function mapOf(key) {
        if (maps[key]) return maps[key];
        var r = rng((key.charAt(0) === 'd' ? 700001 : 31) + +key.slice(1) * 7919), land = [], i, gate = 2 + Math.floor(r() * 4);
        for (i = 0; i < SIZE; i++) land.push('.');
        var y = 3 + Math.floor(r() * 2), bend = 1 + Math.floor(r() * 6), way = y === 3 ? 1 : -1;
        for (i = 0; i < COLS; i++) { land[y * COLS + i] = '~'; if (i === bend) { y += way; land[y * COLS + i] = '~'; } }
        var roads = [0, 1, 2].map(function (n) { return (ROWS - 1 - n) * COLS + gate; }), left = 5, tries = 0;
        while (left && tries++ < 500) { i = Math.floor(r() * SIZE); if (land[i] !== '.' || roads.indexOf(i) >= 0 || roads.some(function (q) { return SIDE[q].indexOf(i) >= 0; })) continue; land[i] = '^'; left--; }
        return maps[key] = { land: land, gate: roads[0], roads: roads };
    }

    // ─── Một ván ─────────────────────────────────────────────────────────────
    function fresh(key) { var m = mapOf(key), g = { key: key, day: 0, bricks: START, score: 0, goal: 0, cells: {} }; m.roads.forEach(function (k) { g.cells[k] = { is: 'road', at: -1 }; }); return g; }
    function price(g, is, k) { return is === 'road' && k !== undefined && mapOf(g.key).land[k] === '~' ? BRIDGE : COST[is]; }
    /** '' là đặt được, còn lại là mã lý do. */
    function why(g, is, k) {
        var land = mapOf(g.key).land[k];
        if (!land || !COST[is]) return 'no'; if (g.day >= DAYS) return 'over'; if (g.cells[k]) return 'taken'; if (land === '~' && is !== 'road') return 'river'; if (land === '^' && is !== 'tree') return 'hill';
        return g.bricks < price(g, is, k) ? 'bricks' : '';
    }
    function put(g, is, k) { var no = why(g, is, k); if (no) return no; g.bricks -= price(g, is, k); g.cells[k] = { is: is, at: g.day }; if (is === 'house') g.cells[k].n = 0; return ''; }
    /** Dỡ trong ngày thì lấy lại đủ gạch, sang ngày khác được một nửa. Đường vào làng thì không dỡ. */
    function back(g, k) { var c = g.cells[k]; return !c || c.at < 0 ? -1 : c.at === g.day ? price(g, c.is, k) : Math.floor(price(g, c.is, k) / 2); }
    function take(g, k) { var n = back(g, k); if (n < 0 || g.day >= DAYS) return false; g.bricks += n; delete g.cells[k]; return true; }

    /** Nhìn cả làng: nhà nào có đường, chỗ nào mát, chỗ nào bẩn, đường nào đông xe. */
    function look(g) {
        var m = mapOf(g.key), c = g.cells, far = {}, line = [m.gate], load = {}, busy = {}, smoke = {}, fumes = {}, cool = {}, near = {}, on = {}, room = {}, door = {}, o = { pop: 0, clean: 0, houses: 0, coolHouses: 0, shops: 0, works: 0, trees: 0, noRoad: [], smoky: [], jammed: [], hot: [] };
        function is(k, what) { return c[k] && c[k].is === what; }
        far[m.gate] = 0; for (var i = 0; i < line.length; i++) SIDE[line[i]].forEach(function (k) { if (is(k, 'road') && far[k] === undefined) { far[k] = far[line[i]] + 1; line.push(k); } });
        Object.keys(c).map(Number).sort(function (a, b) { return a - b; }).forEach(function (k) {
            var best = -1; SIDE[k].forEach(function (q) { if (far[q] !== undefined && (best < 0 || far[q] < far[best])) best = q; }); door[k] = best; on[k] = is(k, 'road') ? far[k] !== undefined : is(k, 'tree') || best >= 0;
            if (is(k, 'tree')) { o.trees++; RING[k].concat(k).forEach(function (q) { cool[q] = true; }); }
            if (is(k, 'work') && on[k]) { o.works++; REACH[k].concat(k).forEach(function (q) { smoke[q] = true; }); }
            if (is(k, 'shop') && on[k]) { o.shops++; REACH[k].forEach(function (q) { near[q] = true; }); }
        });
        // Xe trên một đoạn đường: số dân ở trong tầm hai ô. Có trạm xe buýt trong tầm thì nhiều người đi chung, chỉ còn một nửa.
        line.forEach(function (k) { var n = 0, bus = false; REACH[k].forEach(function (q) { if (is(q, 'house') && on[q]) n += c[q].n; if (is(q, 'bus') && on[q]) bus = true; }); load[k] = bus ? Math.ceil(n / 2) : n; if (load[k] > BUSY) { busy[k] = true; SIDE[k].forEach(function (q) { fumes[q] = true; }); } });
        Object.keys(c).map(Number).forEach(function (k) {
            if (!is(k, 'house')) return; o.houses++; if (!on[k]) { o.noRoad.push(k); room[k] = 0; return; }
            var bad = smoke[k] || fumes[k]; room[k] = ROOM.base + (cool[k] ? ROOM.cool : 0) + (near[k] ? ROOM.shop : 0) + (bad ? ROOM.dirty : 0);
            o.pop += c[k].n; if (!bad) o.clean += c[k].n; if (smoke[k]) o.smoky.push(k); else if (fumes[k]) o.jammed.push(k); if (cool[k]) o.coolHouses++; else o.hot.push(k);
        });
        o.on = on; o.smoke = smoke; o.fumes = fumes; o.cool = cool; o.near = near; o.load = load; o.busy = busy; o.room = room; o.door = door; o.pay = BASE_PAY + Math.floor(o.pop / TAX_PER) + o.works * WORK_PAY;
        Object.keys(c).map(Number).forEach(function (k) { if (is(k, 'shop') && on[k]) o.pay += shopPay(g, k); }); return o;
    }
    /** Cửa hàng: 1 gạch cho mỗi 12 người ở trong tầm hai ô, tối đa 5. */
    function shopPay(g, k) { var n = 0; REACH[k].forEach(function (q) { var c = g.cells[q]; if (c && c.is === 'house') n += c.n; }); return Math.min(SHOP_MAX, Math.floor(n / SHOP_PER)); }
    function goalNow(g, o) { var q = GOALS[g.goal]; if (!q) return null; o = o || look(g); return { k: q.k, n: q.n, gift: q.gift, have: q.k === 'pop' ? o.pop : q.k === 'clean' ? o.clean : q.k === 'shop' ? o.shops : o.coolHouses }; }
    /** Một ngày trôi qua. Trả về những gì đã đổi. */
    function step(g) {
        if (g.day >= DAYS) return null; var o = look(g), pay = o.pay;
        Object.keys(g.cells).forEach(function (k) { var c = g.cells[k]; if (c.is === 'house') c.n = c.n < o.room[k] ? Math.min(o.room[k], c.n + GROW) : Math.max(o.room[k], c.n - GROW); });
        g.day++; g.bricks += pay; var now = look(g), won = null, q = goalNow(g, now); g.score += now.clean; if (q && q.have >= q.n) { won = q; g.bricks += q.gift; g.goal++; }
        return { pay: pay, add: now.clean, look: now, won: won, over: g.day >= DAYS };
    }
    /** Điều đáng làm nhất lúc này, để Chip nói một câu: [mã, ô]. */
    function advise(g, o) {
        o = o || look(g); if (!o.houses) return ['house']; if (o.noRoad.length) return ['road', o.noRoad[0]]; if (o.smoky.length) return ['smoke', o.smoky[0]]; if (o.jammed.length) return ['jam', o.jammed[0]];
        if (o.houses >= 2 && !o.shops && !o.works) return ['pay']; if (o.hot.length) return ['hot', o.hot[0]]; if (g.bricks >= 30) return ['grow']; return ['good'];
    }
    function stars(n) { return STARS.filter(function (s) { return n >= s; }).length; }

    // ─── Bản lưu: chỉ nhận dữ liệu đúng ──────────────────────────────────────
    function whole(n, lo, hi) { return typeof n === 'number' && Math.floor(n) === n && n >= lo && n <= hi; }
    function tidyGame(a) {
        if (!a || typeof a !== 'object' || !isKey(a.key) || !whole(a.day, 0, DAYS) || !whole(a.bricks, 0, 3000) || !whole(a.score, 0, 60000) || !whole(a.goal, 0, GOALS.length) || !a.cells || typeof a.cells !== 'object') return null;
        var g = fresh(a.key), m = mapOf(a.key); g.day = a.day; g.bricks = a.bricks; g.score = a.score; g.goal = a.goal;
        Object.keys(a.cells).forEach(function (s) { var k = +s, c = a.cells[s]; if (!whole(k, 0, SIZE - 1) || g.cells[k] || !c || ITEMS.indexOf(c.is) < 0 || !whole(c.at, 0, a.day)) return; if (m.land[k] === '~' ? c.is !== 'road' : m.land[k] === '^' && c.is !== 'tree') return; g.cells[k] = { is: c.is, at: c.at }; if (c.is === 'house') g.cells[k].n = whole(c.n, 0, 17) ? c.n : 0; });
        return g;
    }
    function tidy(a) {
        a = a && typeof a === 'object' ? a : {}; var kept = { v: 1, best: {}, met: {}, plays: whole(a.plays, 0, 1e6) ? a.plays : 0, now: tidyGame(a.now) };
        Object.keys(a.best || {}).forEach(function (k) { if (isKey(k) && whole(a.best[k], 0, 60000)) kept.best[k] = a.best[k]; }); Object.keys(a.met || {}).forEach(function (k) { if (/^village-[a-z]{2,12}$/.test(k)) kept.met[k] = 1; });
        if (kept.now && kept.now.day >= DAYS) kept.now = null; return kept;
    }
    /** Làng ngày cũ thì bỏ bớt, chỉ giữ 20 ngày gần nhất. */
    function keepBest(kept, key, n) { var old = kept.best[key] || 0, first = !kept.best[key]; if (n > old) kept.best[key] = n; Object.keys(kept.best).filter(function (k) { return k.charAt(0) === 'd'; }).sort(function (a, b) { return +b.slice(1) - +a.slice(1); }).slice(20).forEach(function (k) { delete kept.best[k]; }); return n > old && !first; }
    function reached(s) { s = tidy(s); return s.plays * 100 + (s.now ? s.now.day + 1 : 0); }
    function label(s) { s = tidy(s); return s.now ? { level: s.now.day + 1, score: s.now.score, done: false } : { score: 0, done: true }; }

    var api = { COLS: COLS, ROWS: ROWS, SIZE: SIZE, DAYS: DAYS, START: START, BUSY: BUSY, WORK_PAY: WORK_PAY, COST: COST, BRIDGE: BRIDGE, ITEMS: ITEMS, ROOM: ROOM, GOALS: GOALS, STARS: STARS, VILLAGES: VILLAGES, ROUND: ROUND, SIDE: SIDE, RING: RING, REACH: REACH, rng: rng, dayOf: dayOf, isKey: isKey, mapOf: mapOf, fresh: fresh, price: price, why: why, put: put, back: back, take: take, look: look, shopPay: shopPay, goalNow: goalNow, step: step, advise: advise, stars: stars, tidy: tidy, keepBest: keepBest, reached: reached, label: label };
    if (typeof module === 'object' && module.exports) module.exports = api; else root.VillageCore = api;
})(this);
