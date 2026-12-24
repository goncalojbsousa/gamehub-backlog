/**
 * Luật của Chip thiết kế vườn (không vẽ, không đọc màn hình): docs/nghiep-vu/125-chip-thiet-ke-vuon.md
 * Một lượt: xếp vườn, rồi ba mùa của một năm (mưa, khô, nóng). Giữa hai mùa được sửa vườn. Không có gì ngẫu nhiên.
 */
(function (root) {
    'use strict';
    var D = typeof require === 'function' && typeof module === 'object' ? require('./data.js') : root.GardenData;
    var P = D.PLANTS, TH = D.THINGS, PLOTS = D.PLOTS, SEASONS = 3, START = 80, FLOOR = 15, FINE = 60;
    var MAX = { health: 350, shade: 150, guests: 200, water: 150, asks: 150 }, EXTRA = 6, GUESTS = 7;
    var near4 = [[1, 0], [-1, 0], [0, 1], [0, -1]], near8 = near4.concat([[1, 1], [1, -1], [-1, 1], [-1, -1]]);

    /** Đề của ngày: một mảnh đất, bớt công và thêm nắng hay thêm nước theo ngày. Cùng ngày là cùng đề. */
    function dayOf(ms) { return Math.floor((ms + 7 * 3600000) / 86400000); }
    function plotOf(key) {
        if (typeof key === 'number') { var b = PLOTS[((key * 3 + 1) % 5 + 5) % 5], turn = Math.floor(key / 5) % 3, one = {}; for (var k in b) one[k] = b[k]; one.budget = b.budget - 4 - (key % 4) * 2; one.dry = Math.min(3, b.dry + (turn === 1 ? 1 : 0)); one.wet = turn === 2 ? 1 : 0; one.day = key; return one; }
        return PLOTS.filter(function (p) { return p.id === key; })[0] || PLOTS[0];
    }
    /** cells: { "x,y": { p: cây, h: độ khoẻ, f: 'path'|'pond'|'frame', m: đắp mô, u: phủ rơm } } */
    function fresh(key, free) { var p = plotOf(key); return { key: key, free: !!free, step: 0, left: p.budget, water: 1, used: 0, most: 0, cells: {}, log: [], guests: [] }; }
    function ch(p, x, y) { return y >= 0 && y < p.rows && x >= 0 && x < p.cols ? p.map[y][x] : ''; }
    function level(rows, x, y) { return rows ? +rows[y][x] : 0; }
    function each(g, fn) { Object.keys(g.cells).forEach(function (id) { var a = id.split(','); fn(g.cells[id], +a[0], +a[1], id); }); }
    function cell(g, x, y) { return g.cells[x + ',' + y]; }
    function soil(g, x, y) { return ch(plotOf(g.key), x, y) === '.'; }

    /** Ô này đang nắng, ngập, mặn, khô tới mức nào, tính cả bóng cây, ao, mô đất và rơm quanh nó. */
    function tile(g, x, y) {
        var p = plotOf(g.key), c = cell(g, x, y) || {}, shade = 0, pond = false;
        near8.forEach(function (d, i) { var n = cell(g, x + d[0], y + d[1]); if (!n) return; if (n.f === 'pond') pond = true; if (n.p && n.h >= 40 && P[n.p].shade >= (i < 4 ? 1 : 2)) shade++; });
        shade = Math.min(2, shade);
        var sun = Math.max(0, level(p.sun, x, y) - shade), flood = Math.max(0, level(p.low, x, y) + (p.wet || 0) - (c.m ? 1 : 0)), salt = Math.max(0, level(p.salt, x, y) - (pond ? 1 : 0) - (c.m ? 1 : 0));
        var dry = p.dry - (shade ? 1 : 0) - (c.u ? 1 : 0) - (pond ? 1 : 0) - (flood > 1 ? 1 : 0);
        return { sun: sun, flood: flood, salt: salt, dry: Math.max(0, dry), shade: shade, pond: pond };
    }
    /** Có đặt được không: '' là được, còn lại là lý do. */
    function why(g, item, x, y) {
        if (!soil(g, x, y)) return 'notsoil';
        var c = cell(g, x, y) || {}, plant = P[item], cost = plant ? plant.cost : TH[item].cost;
        if (item === 'mulch') { if (!c.p || P[c.p].at === 'pond') return 'mulchplant'; if (c.u) return 'taken'; }
        else if (item === 'mound') { if (c.f === 'pond' || c.f === 'path') return 'taken'; if (c.m) return 'taken'; }
        else if (plant) { if (c.p || c.f === 'path') return 'taken'; if (plant.at === 'pond' && c.f !== 'pond') return 'needpond'; if (plant.at === 'frame' && c.f !== 'frame') return 'needframe'; if (!plant.at && c.f) return c.f === 'pond' ? 'nopond' : 'noframe'; }
        else if (c.p || c.f || c.m) return 'taken';
        return !g.free && cost > g.left ? 'nowork' : '';
    }
    function put(g, item, x, y) {
        var no = why(g, item, x, y); if (no) return no;
        var id = x + ',' + y, c = g.cells[id] = g.cells[id] || {};
        if (P[item]) { c.p = item; c.h = START; c.t = g.step; } else if (item === 'mound') c.m = 1; else if (item === 'mulch') c.u = 1; else c.f = item;
        g.left -= (P[item] || TH[item]).cost; return '';
    }
    /** Bỏ món trên cùng của ô. Trước khi năm bắt đầu thì trả đủ công, sau đó trả một nửa. */
    function take(g, x, y) {
        var id = x + ',' + y, c = g.cells[id], what; if (!c) return '';
        what = c.p || c.f || (c.m ? 'mound' : ''); var cost = (P[what] || TH[what]).cost + (c.p && c.u ? 1 : 0);
        if (c.p) { delete c.p; delete c.h; delete c.t; delete c.u; } else if (c.f) delete c.f; else delete c.m;
        if (!Object.keys(c).length) delete g.cells[id];
        g.left += g.step ? Math.floor(cost / 2) : cost; return what;
    }
    /** Dời một cây sang ô khác, giữ độ khoẻ. Tốn 1 công khi năm đã bắt đầu. */
    function move(g, x, y, nx, ny) {
        var a = cell(g, x, y); if (!a || !a.p) return 'taken'; if (x === nx && y === ny) return 'taken';
        var name = a.p, h = a.h, t = a.t, u = a.u, fee = g.step ? 1 : 0, keep = g.left; if (!g.free && fee > g.left) return 'nowork';
        g.left = 999; var no = why(g, name, nx, ny); if (no) { g.left = keep; return no; }
        delete a.p; delete a.h; delete a.t; delete a.u; if (!Object.keys(a).length) delete g.cells[x + ',' + y];
        put(g, name, nx, ny); var b = cell(g, nx, ny); b.h = h; b.t = t; if (u) b.u = u; g.left = keep - fee; return '';
    }

    /** Điều làm cây khó chịu trong mùa s: [{ k: 'sun'|'dark'|'flood'|'dry'|'salt', n: độ khoẻ mất }] */
    function strain(g, x, y, s) {
        var c = cell(g, x, y), a = P[c.p], t = tile(g, x, y), out = [], river = !!plotOf(g.key).salt;
        function add(k, n) { if (n > 0) out.push({ k: k, n: n }); }
        add('dark', (a.light[0] - t.sun) * 10); add('sun', (t.sun - a.light[1]) * 12);
        if (s === 0) add('flood', (t.flood - a.flood) * 18);
        // Mùa mặn mà tưới nhiều bằng nước sông thì đất mặn thêm, trừ khi có ao trữ nước ngọt kề bên.
        if (s > 0 && a.at !== 'pond') add('dry', (t.dry - (s === 1 ? 1 : 0) - a.dry - g.water) * 22);
        if (s === 2) add('salt', (t.salt + (river && g.water === 2 && !t.pond && t.salt > 0 ? 1 : 0) - a.salt) * 20);
        return out;
    }
    /** Cho một mùa trôi qua. Trả về chuyện đã xảy ra với từng cây. */
    function season(g) {
        var s = g.step, news = [], kinds = {}, before = {}; if (s >= SEASONS) return null;
        each(g, function (c, x, y, id) { if (c.p) before[id] = strain(g, x, y, s); });
        each(g, function (c, x, y, id) {
            if (!c.p) return; var bad = before[id], loss = bad.reduce(function (n, b) { return n + b.n; }, 0), was = c.h, a = P[c.p];
            c.h = Math.max(FLOOR, Math.min(100, c.h + (loss ? -loss : 12)));
            if (s > 0) { g.used += a.thirst * g.water * (c.u ? 1 : 2); g.most += a.thirst * 4; }
            if (c.h >= FINE && a.bloom[s]) kinds[c.p] = a.bloom[s];
            bad.sort(function (m, n) { return n.n - m.n; }); news.push({ x: x, y: y, p: c.p, was: was, h: c.h, bad: bad });
        });
        g.guests[s] = Math.min(GUESTS, Object.keys(kinds).reduce(function (n, k) { return n + kinds[k]; }, 0));
        g.log[s] = news.reduce(function (n, i) { return n + i.h; }, 0) / (news.length || 1); g.step++; if (g.step < SEASONS && !g.free) g.left += EXTRA;
        return { season: s, news: news, guests: g.guests[s] };
    }

    /** Các ô sân cần mát, và ô nào đang có bóng của cây còn khoẻ. */
    function rest(g) {
        var p = plotOf(g.key), all = 0, cool = 0;
        for (var y = 0; y < p.rows; y++) for (var x = 0; x < p.cols; x++) if (ch(p, x, y) === 'p') { all++; if (tile(g, x, y).shade) cool++; }
        return { all: all, cool: cool };
    }
    function count(g, fn) { var n = 0; each(g, function (c, x, y) { if (c.p && fn(c, x, y)) n++; }); return n; }
    /** Từ cổng tới cửa hoặc tới sân, đi trên lối đi và sân lát. */
    function linked(g) {
        var p = plotOf(g.key), seen = {}, go = [], ok = false, x, y; for (y = 0; y < p.rows; y++) for (x = 0; x < p.cols; x++) if (ch(p, x, y) === 'G') go.push([x, y]);
        while (go.length) { var a = go.pop(); near4.forEach(function (d) { var X = a[0] + d[0], Y = a[1] + d[1], c = ch(p, X, Y), id = X + ',' + Y, k = cell(g, X, Y); if (seen[id] || !c) return; if (c === 'D') ok = true; if (c === 'p' || c === 'G' || k && k.f === 'path') { seen[id] = 1; go.push([X, Y]); } }); }
        return ok;
    }
    /** Ba lời nhờ của mảnh đất: { k, have, need, ok } */
    function asks(g) {
        var p = plotOf(g.key), kinds = {}, fine = function (c) { return c.h >= FINE; }; each(g, function (c) { if (c.p && fine(c)) kinds[c.p] = 1; });
        return p.asks.map(function (k) {
            var need = 1, have = 0, r;
            if (k === 'path') have = linked(g) ? 1 : 0;
            if (k === 'safe') { need = 5; have = count(g, function (c) { return P[c.p].toxic; }) ? 0 : Math.min(need, count(g, fine)); }
            if (k === 'cool') { r = rest(g); need = Math.ceil(r.all * 0.75); have = r.cool; }
            if (k === 'kinds') { need = 7; have = Object.keys(kinds).length; }
            if (k === 'bank') { need = 4; have = count(g, function (c, x, y) { return fine(c) && ch(p, x, y + 1) === '~' && P[c.p].group === 'tree'; }); }
            if (k === 'pomelo') { need = 3; have = count(g, function (c) { return fine(c) && c.p === 'pomelo'; }); }
            if (k === 'green') { need = 10; have = count(g, fine); }
            return { k: k, have: Math.min(have, need), need: need, ok: have >= need };
        });
    }
    /** Điểm hiện có của từng phần. Vườn quá thưa thì phần khoẻ và phần nước tính theo số cây. */
    function parts(g) {
        var n = count(g, function () { return true; }), sum = 0, r = rest(g), full = Math.min(1, n / 14); each(g, function (c) { if (c.p) sum += c.h; });
        return {
            health: Math.round(MAX.health * (n ? Math.max(0, sum / n - 25) / 75 : 0) * full), shade: Math.round(MAX.shade * (r.all ? r.cool / r.all : 0)),
            guests: Math.round(MAX.guests * g.guests.reduce(function (a, b) { return a + (b || 0); }, 0) / (GUESTS * SEASONS)),
            water: g.most ? Math.round(MAX.water * (1 - g.used / g.most) * full) : 0,
            asks: asks(g).reduce(function (a, q) { return a + (q.ok ? 50 : 0); }, 0),
        };
    }
    function score(g) { var q = parts(g); return q.health + q.shade + q.guests + q.water + q.asks; }
    function stars(n) { return n >= 750 ? 3 : n >= 550 ? 2 : n >= 300 ? 1 : 0; }

    /* Bản lưu */
    var ROUND = ['now'];
    function int(n, lo, hi) { return typeof n === 'number' && isFinite(n) ? Math.max(lo, Math.min(hi, Math.round(n))) : lo; }
    function cleanGarden(o) {
        if (!o || typeof o !== 'object' || !o.cells || typeof o.cells !== 'object') return null;
        var day = typeof o.key === 'number' && o.key > 0 && o.key < 1e6 && o.key % 1 === 0; if (!day && !PLOTS.some(function (p) { return p.id === o.key; })) return null;
        var g = fresh(o.key, o.free === true), bill = 0; g.step = int(o.step, 0, SEASONS); g.water = int(o.water, 0, 2); g.used = int(o.used, 0, 5000); g.most = int(o.most, g.used, 9000); g.left = int(o.left, 0, 200);
        Object.keys(o.cells).forEach(function (id) {
            var m = /^(\d),(\d)$/.exec(id), c = o.cells[id], n = {}; if (!m || !c || !soil(g, +m[1], +m[2])) return;
            if (c.f === 'path' || c.f === 'pond' || c.f === 'frame') n.f = c.f; if (c.m && n.f !== 'pond' && n.f !== 'path') n.m = 1;
            if (Object.prototype.hasOwnProperty.call(P, c.p) && (P[c.p].at || '') === (n.f || '')) { n.p = c.p; n.h = int(c.h, FLOOR, 100); n.t = int(c.t, 0, 2); if (c.u && n.f !== 'pond') n.u = 1; }
            if (Object.keys(n).length) { g.cells[id] = n; bill += (n.p ? P[n.p].cost : 0) + (n.f ? TH[n.f].cost : 0) + (n.m ? 2 : 0) + (n.u ? 1 : 0); }
        });
        for (var i = 0; i < g.step; i++) { g.guests[i] = int((o.guests || [])[i], 0, GUESTS); g.log[i] = int((o.log || [])[i], 0, 100); }
        if (!g.free) g.left = Math.min(g.left, Math.max(0, plotOf(g.key).budget + EXTRA * Math.min(2, g.step) - bill)); return g;
    }
    function tidy(o) {
        o = o && typeof o === 'object' ? o : {}; var k = { v: 1, best: {}, day: null, plays: int(o.plays, 0, 99999), met: {}, view: ['plan', 'split', '3d'].indexOf(o.view) >= 0 ? o.view : '', now: cleanGarden(o.now) };
        PLOTS.forEach(function (p) { var b = o.best && o.best[p.id]; if (typeof b === 'number' && b > 0 && b <= 1000) k.best[p.id] = Math.round(b); });
        if (o.day && int(o.day.n, 0, 1e6) && int(o.day.best, 0, 1000)) k.day = { n: int(o.day.n, 0, 1e6), best: int(o.day.best, 0, 1000) };
        if (o.met && typeof o.met === 'object') Object.keys(o.met).slice(0, 60).forEach(function (id) { if (/^garden-[a-z-]{2,32}$/.test(id)) k.met[id] = 1; }); return k;
    }
    function total(k) { return Object.keys(k.best).reduce(function (n, id) { return n + k.best[id]; }, 0); }
    /** Số lớn dần khi người chơi đi xa hơn: để hai máy gộp bản lưu. */
    function reached(o) { var k = tidy(o); return total(k) + Object.keys(k.met).length + (k.now ? k.now.step : 0); }
    function label(o) { var k = tidy(o); return k.now && !k.now.free && Object.keys(k.now.cells).length ? { level: k.now.step + 1, score: score(k.now), done: false } : { done: true }; }

    /** Mẫu gợi ý để bắt đầu: còn thiếu vài thứ, người chơi sửa tiếp. */
    var STARTS = {
        home: [['path 3,5 3,4', 'mango 5,3', 'areca 2,4 4,1', 'pepper 3,0 3,1', 'hibiscus 1,5 2,5', 'grass 5,5 6,5'], ['path 3,5 3,4', 'frame 4,2 4,3', 'paper 4,2', 'pea 4,3', 'myrtle 1,5', 'jasmine 0,4 2,4', 'taro 5,5']],
        school: [['flame 1,3 6,3', 'almond 3,5', 'grass 0,5 0,6 1,6', 'pepper 2,1 5,1', 'jasmine 2,5 5,5'], ['myrtle 1,2 1,4 6,2 6,4', 'hibiscus 2,1 5,1', 'pond 0,4', 'grass 0,3 0,5', 'frame 4,5', 'paper 4,5']],
        river: [['nipa 1,6 2,6', 'mangrove 4,6', 'coconut 1,5 5,5', 'pomelo 3,3 5,3', 'mound 3,3', 'mango 4,1'], ['cajuput 1,5 4,5', 'nipa 6,6', 'pond 5,3', 'lotus 5,3', 'pomelo 4,3', 'coconut 2,3', 'jasmine 0,3']],
        sand: [['coconut 6,1 6,4', 'almond 1,3', 'path 2,5 2,4', 'frame 4,3', 'paper 4,3', 'jasmine 3,5'], ['almond 4,2 1,4', 'coconut 6,3', 'oleander 5,5 5,6', 'pond 3,4', 'lotus 3,4', 'path 2,5']],
        alley: [['areca 1,2 1,5', 'pepper 2,1 3,1 4,1', 'taro 2,2 4,2', 'path 2,6 2,5', 'grass 4,5'], ['frame 3,5', 'pea 3,5', 'path 2,6 2,5', 'pepper 1,1 1,2 4,2', 'jasmine 3,6', 'taro 4,1']],
    };
    function plant(g, n) { var p = plotOf(g.key); STARTS[p.id][n].forEach(function (line) { var a = line.split(' '); a.slice(1).forEach(function (at) { var q = at.split(','); put(g, a[0], +q[0], +q[1]); }); }); return g; }

    var api = { SEASONS: SEASONS, MAX: MAX, FINE: FINE, START: START, EXTRA: EXTRA, GUESTS: GUESTS, ROUND: ROUND, STARTS: STARTS, dayOf: dayOf, plotOf: plotOf, fresh: fresh, ch: ch, cell: cell, each: each, tile: tile, why: why, put: put, take: take, move: move, strain: strain, season: season, rest: rest, asks: asks, parts: parts, score: score, stars: stars, tidy: tidy, total: total, reached: reached, label: label, plant: plant, linked: linked };
    if (typeof module === 'object' && module.exports) module.exports = api; else root.GardenCore = api;
})(this);
