/**
 * Chip Thắp Sáng Thành Phố: luật chơi, không đụng tới màn hình (docs/nghiep-vu/113-chip-thap-sang-thanh-pho.md).
 * Một ngày chạy từ 5 giờ sáng tới 5 giờ sáng hôm sau, mỗi bước 15 phút. Ở mỗi bước, điện đi từ nguồn tới nơi dùng
 * qua các đường dây, mỗi dây chở được một mức nhất định. Nắng và gió dùng trước, rồi nước, pin, sau cùng là khí.
 * Số thật (hệ số phát thải, tốc độ gió, hiệu suất pin) có nguồn trong tài liệu 113 mục 4.
 */
(function (root) {
    'use strict';
    var REST = 4, STEPS = 96, DT = 0.25, DAWN = 5, LINE_MW = 4, REACH = 47, EFF = 0.82;
    /** mw: công suất; g: gam CO2 tương đương mỗi kWh tính cả vòng đời (IPCC 2014, giá trị giữa). */
    var KIT = {
        sun: { mw: 4, g: 48, on: ['sun', 'flat'] },
        wind: { mw: 3, g: 11, on: ['wind'] },
        hydro: { mw: 3, g: 24, on: ['water'], mwh: 34.5 }, // 3 MW x 24 giờ x 48%
        bat: { mw: 4, g: 0, on: ['flat', 'sun', 'wind'], mwh: 16 },
        gas: { mw: 4, g: 490, on: ['flat'] },
    };
    var ORDER = ['sun', 'wind', 'hydro', 'bat', 'gas'];
    /** Phần của mức cao nhất mà mỗi loại khu dùng, theo giờ 0..23. Hình dạng do game đặt, đỉnh nhà ở rơi vào buổi tối. */
    var USE = {
        home: [.36, .32, .3, .3, .32, .42, .58, .56, .44, .42, .44, .5, .5, .44, .42, .44, .54, .76, .96, 1, 1, .92, .72, .48],
        school: [0, 0, 0, 0, 0, 0, 0, .7, 1, 1, 1, .8, .6, .9, 1, 1, .5, 0, 0, 0, 0, 0, 0, 0],
        clinic: [.75, .75, .75, .75, .75, .8, .85, .95, 1, 1, 1, 1, 1, 1, 1, 1, .95, .95, .95, .95, .9, .85, .8, .75],
        works: [.2, .2, .2, .2, .2, .25, .5, .9, 1, 1, 1, .8, .9, 1, 1, 1, .9, .5, .25, .2, .2, .2, .2, .2],
    };
    var FIRST = { clinic: 0, home: 1, school: 1, works: 2 }; // bệnh viện được cấp trước
    /** Tốc độ gió theo giờ, m/s. */
    var WIND = {
        sea: [10.5, 10.5, 10, 9.5, 9, 8.5, 7.5, 6.5, 5.5, 5, 4.6, 4.6, 5, 5.6, 6.5, 7.5, 8.5, 9.5, 10.5, 11, 11.5, 11.5, 11, 11],
        calm: [3.2, 3, 3, 3, 3.4, 4, 6, 7.5, 9, 10, 10.5, 11, 11, 10.5, 10, 9, 8, 6, 4, 3.4, 3, 3, 3, 3],
        gale: [11, 11, 11, 11, 11, 11, 12, 13, 15, 18, 22, 26, 28, 28, 27, 23, 18, 14, 12, 12, 12, 11.5, 11, 11],
        even: [8, 8, 8, 8, 8, 8, 8, 8, 8.4, 8.6, 9, 9, 9, 9, 9, 9, 9, 9, 8.6, 8.4, 8, 8, 8, 8],
    };
    var SKY = { clear: 0.88, fair: 0.72, cloud: 0.34 };

    function lerpDay(list, h) { h = (h % 24 + 24) % 24; var a = Math.floor(h), f = h - a; return list[a] * (1 - f) + list[(a + 1) % 24] * f; }
    function hourOf(step) { return DAWN + step * DT; }
    /** Mặt trời mọc 5 giờ 30, lặn 18 giờ. */
    function sunAt(h) { h = h % 24; return h <= 5.5 || h >= 18 ? 0 : Math.pow(Math.sin((h - 5.5) / 12.5 * Math.PI), 1.15); }
    function windAt(w, h) { var v = lerpDay(WIND[w.wind], h); return Math.max(0, v * (w.blow || 1)); }
    /** Tua-bin bắt đầu quay ở 3,5 m/s, đủ công suất từ 12 m/s, tự dừng từ 25 m/s để giữ an toàn. */
    function turbine(v) { return v < 3.5 || v >= 25 ? 0 : v >= 12 ? 1 : (v * v * v - 42.875) / (1728 - 42.875); }
    function need(p, h, grow) { return p.mw * lerpDay(USE[p.is], h) * (grow || 1); }
    function gap(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }

    /** level: { places: [{ id, is, x, y, mw?, k? }], inv, weather: { sky, wind, blow } } */
    function create(level) {
        var inv = {}; ORDER.concat('line').forEach(function (k) { inv[k] = level.inv[k] || 0; });
        var s = { level: level, places: level.places.slice(), inv: inv, put: {}, lines: [], grow: level.grow || 1, day: 0, log: [] };
        wake(s); return s;
    }
    function find(s, id) { return s.places.filter(function (p) { return p.id === id; })[0]; }
    function isUse(p) { return !!USE[p.is]; }
    /** Đầu ngày: hồ đầy nước, pin còn 4 MWh từ hôm trước. */
    function wake(s) { s.step = 0; s.store = {}; s.water = {}; s.sum = { need: 0, got: 0, full: 0, all: 0, co2: 0, gen: {}, spare: 0, dark: {} }; s.now = null; }
    function canPut(s, kind, id) { var p = find(s, id); return !!(p && !isUse(p) && !s.put[id] && s.inv[kind] > 0 && KIT[kind].on.indexOf(p.is) >= 0); }
    function put(s, kind, id) { if (!canPut(s, kind, id)) return false; s.put[id] = kind; s.inv[kind]--; s.log.push(['put', id]); return true; }
    function take(s, id) {
        var kind = s.put[id]; if (!kind) return false;
        delete s.put[id]; delete s.store[id]; delete s.water[id]; s.inv[kind]++;
        s.lines.slice().forEach(function (l) { if (l.a === id || l.b === id) cut(s, l.a, l.b); });
        s.log = s.log.filter(function (e) { return !(e[0] === 'put' && e[1] === id); }); return true;
    }
    function lineOf(s, a, b) { return s.lines.filter(function (l) { return (l.a === a && l.b === b) || (l.a === b && l.b === a); })[0]; }
    /** '' khi nối được; nếu không thì lý do. Dây chỉ bắt vào khu dân cư và chỗ đã có nguồn. */
    function whyNot(s, a, b) {
        var p = find(s, a), q = find(s, b);
        if (!p || !q || a === b) return 'same';
        if ((!isUse(p) && !s.put[a]) || (!isUse(q) && !s.put[b])) return 'empty';
        if (lineOf(s, a, b)) return 'have';
        if (gap(p, q) > REACH) return 'far';
        return s.inv.line > 0 ? '' : 'none';
    }
    function link(s, a, b) { if (whyNot(s, a, b)) return false; s.lines.push({ a: a, b: b, f: 0 }); s.inv.line--; s.log.push(['link', a, b]); return true; }
    function cut(s, a, b) { var l = lineOf(s, a, b); if (!l) return false; s.lines.splice(s.lines.indexOf(l), 1); s.inv.line++; s.log = s.log.filter(function (e) { return !(e[0] === 'link' && ((e[1] === a && e[2] === b) || (e[1] === b && e[2] === a))); }); return true; }
    function undo(s) { var e = s.log[s.log.length - 1]; if (!e) return false; return e[0] === 'put' ? take(s, e[1]) : cut(s, e[1], e[2]); }

    /**
     * Một bước. Đẩy điện theo đường ngắn nhất còn chỗ, cho tới khi hết đường (tìm luồng lớn nhất).
     * Đẩy thêm từ nhóm nguồn sau không làm nhóm trước mất phần, nên thứ tự nắng, gió, nước, pin, khí luôn giữ được.
     */
    function step(s, look) {
        var h = hourOf(s.step), w = s.level.weather, n = s.places.length, at = {}, i, j;
        s.places.forEach(function (p, k) { at[p.id] = k; });
        var near = s.places.map(function () { return []; }), flow = s.lines.map(function () { return 0; });
        s.lines.forEach(function (l, k) { near[at[l.a]].push([at[l.b], k, 1]); near[at[l.b]].push([at[l.a], k, -1]); });
        var want = s.places.map(function (p) { return isUse(p) ? need(p, h, s.grow) : 0; }), left = want.slice(), avail = [], used = s.places.map(function () { return 0; });
        var v = windAt(w, h), bright = sunAt(h) * SKY[w.sky];
        s.places.forEach(function (p, k) {
            var kind = s.put[p.id], c = KIT[kind]; avail[k] = 0;
            if (kind === 'sun') avail[k] = c.mw * bright * (p.k || 1);
            if (kind === 'wind') avail[k] = c.mw * turbine(v * (p.k || 1));
            if (kind === 'gas') avail[k] = c.mw;
            if (kind === 'hydro') { if (s.water[p.id] === undefined) s.water[p.id] = c.mwh; avail[k] = Math.min(c.mw, s.water[p.id] / DT); }
            if (kind === 'bat') { if (s.store[p.id] === undefined) s.store[p.id] = REST; avail[k] = Math.min(c.mw, s.store[p.id] / DT); }
        });
        function push(kinds, sink, room) { // từ các nguồn thuộc kinds tới một nơi nhận
            while (room[sink] > 1e-6) {
                var from = [], seen = [], q = [], hit = -1;
                for (i = 0; i < n; i++) if (avail[i] > 1e-6 && i !== sink && kinds.indexOf(s.put[s.places[i].id]) >= 0) { q.push(i); seen[i] = true; }
                for (j = 0; j < q.length && hit < 0; j++) {
                    var at0 = q[j];
                    for (i = 0; i < near[at0].length; i++) {
                        var e = near[at0][i];
                        if (seen[e[0]] || LINE_MW - e[2] * flow[e[1]] <= 1e-6) continue;
                        seen[e[0]] = true; from[e[0]] = [at0, e]; if (e[0] === sink) { hit = sink; break; } q.push(e[0]);
                    }
                }
                if (hit < 0) return;
                var amount = room[sink], c = sink;
                while (from[c]) { amount = Math.min(amount, LINE_MW - from[c][1][2] * flow[from[c][1][1]]); c = from[c][0]; }
                amount = Math.min(amount, avail[c]); avail[c] -= amount; used[c] += amount; room[sink] -= amount; c = sink;
                while (from[c]) { flow[from[c][1][1]] += from[c][1][2] * amount; c = from[c][0]; }
            }
        }
        var users = s.places.map(function (p, k) { return k; }).filter(function (k) { return want[k] > 0; }).sort(function (a, b) { return FIRST[s.places[a].is] - FIRST[s.places[b].is] || a - b; });
        [['sun', 'wind'], ['hydro'], ['bat'], ['gas']].forEach(function (kinds) { users.forEach(function (k) { push(kinds, k, left); }); });
        var spare = 0, filled = s.places.map(function () { return 0; });
        var room = s.places.map(function (p) { return s.put[p.id] === 'bat' ? Math.min(KIT.bat.mw, (KIT.bat.mwh - s.store[p.id]) / EFF / DT) : 0; });
        s.places.forEach(function (p, k) { if (room[k] > 0 && used[k] < 1e-6) { var r = room[k]; push(['sun', 'wind'], k, room); filled[k] = r - room[k]; } });
        s.places.forEach(function (p, k) { var kind = s.put[p.id]; if (kind === 'sun' || kind === 'wind') spare += avail[k]; });

        var out = { h: h, need: 0, got: 0, spare: spare, charge: 0, by: { sun: 0, wind: 0, hydro: 0, bat: 0, gas: 0 }, ratio: {}, make: {}, store: {}, wind: v, sun: bright, flow: flow };
        s.places.forEach(function (p, k) {
            var kind = s.put[p.id];
            if (kind) { out.by[kind] += used[k]; out.make[p.id] = used[k] - filled[k]; out.charge += filled[k]; }
            if (kind === 'hydro') s.water[p.id] = Math.max(0, s.water[p.id] - used[k] * DT);
            if (kind === 'bat') s.store[p.id] = Math.max(0, Math.min(KIT.bat.mwh, s.store[p.id] - used[k] * DT + filled[k] * EFF * DT)); if (kind === 'bat') out.store[p.id] = s.store[p.id]; if (kind === 'hydro') out.store[p.id] = s.water[p.id];
            if (kind) { s.sum.gen[kind] = (s.sum.gen[kind] || 0) + used[k] * DT; s.sum.co2 += used[k] * DT * KIT[kind].g; }
            if (!isUse(p)) return;
            var ok = want[k] ? 1 - left[k] / want[k] : 1; if (ok > 0.995) ok = 1;
            out.ratio[p.id] = ok; out.need += want[k]; out.got += want[k] - left[k];
            // Giờ có điện ổn định: đủ điện thì tính trọn, thiếu thì chỉ tính một nửa phần nhận được.
            s.sum.all += p.mw * DT; s.sum.full += p.mw * DT * (ok === 1 ? 1 : ok / 2);
            if (ok < 1) s.sum.dark[p.id] = (s.sum.dark[p.id] || 0) + DT;
        });
        s.sum.need += out.need * DT; s.sum.got += out.got * DT; s.sum.spare += spare * DT;
        s.lines.forEach(function (l, k) { l.f = flow[k]; });
        s.step++; s.now = out; return out;
    }
    /** Chạy thử từ bây giờ tới hết ngày trên một bản sao: đường dự báo dưới bản đồ. */
    function forecast(s) {
        var c = { level: s.level, places: s.places, put: s.put, lines: s.lines.map(function (l) { return { a: l.a, b: l.b, f: 0 }; }), grow: s.grow };
        wake(c); c.step = s.step; for (var k in s.store) c.store[k] = s.store[k]; for (k in s.water) c.water[k] = s.water[k];
        c.sum = JSON.parse(JSON.stringify(s.sum)); var list = []; while (c.step < STEPS) list.push(step(c));
        return { list: list, sum: c.sum };
    }
    /** Phần giờ có điện ổn định, 0..1. */
    function steady(sum) { return sum.all ? sum.full / sum.all : 0; }
    /** Gam CO2 tương đương cho mỗi kWh đã dùng. */
    function carbon(sum) { return sum.got ? sum.co2 / sum.got : 0; }
    function clean(sum) { return 1 - 0.3 * Math.min(1, carbon(sum) / KIT.gas.g); }
    function stars(sum) { var a = steady(sum); return a >= 0.995 && carbon(sum) <= 100 ? 3 : a >= 0.93 ? 2 : a >= 0.75 ? 1 : 0; }
    /** Điểm một ngày: mỗi MW có điện ổn định trong một giờ là 10 điểm, nguồn phát thải nhiều thì giảm tối đa ba phần mười. */
    function points(sum) { return Math.round(sum.full * 10 * clean(sum)); }
    /** Làm tốt mà còn thừa đồ: mỗi món 25 điểm. */
    function thrift(s) { return stars(s.sum) < 2 ? 0 : ORDER.concat('line').reduce(function (n, k) { return n + s.inv[k]; }, 0) * 25; }
    function runDay(s) { while (s.step < STEPS) step(s); return s.sum; }

    // ─── Mười hai thành phố ──────────────────────────────────────────────────
    /** 'a home 30 40 1.5': mã, loại, vị trí, MW lúc cao nhất (khu) hoặc độ mạnh của gió (bãi). */
    function map(text) {
        return text.split(',').map(function (t) { var a = t.trim().split(/\s+/), p = { id: a[0], is: a[1], x: +a[2], y: +a[3] }; if (USE[a[1]]) p.mw = +a[4]; else if (a[4]) p.k = +a[4]; return p; });
    }
    function lv(places, inv, sky, wind, put, lines, more) {
        var l = { places: map(places), inv: inv, weather: { sky: sky, wind: wind }, sol: { put: put, lines: lines.split(' ') } };
        for (var k in more || {}) l[k] = more[k];
        return l;
    }
    var LEVELS = [
        lv('a school 62 46 1.5, p sun 34 66', { sun: 1, line: 1 }, 'clear', 'even', { p: 'sun' }, 'pa'),
        lv('a home 50 36 1.8, p sun 28 64, q flat 72 64', { sun: 1, bat: 1, line: 2 }, 'clear', 'even', { p: 'sun', q: 'bat' }, 'pq qa', { coast: 88 }),
        lv('a home 36 34 1.5, b school 66 40 1.1, p sun 24 64, w wind 74 72 1.05', { sun: 1, wind: 1, line: 3 }, 'clear', 'sea', { p: 'sun', w: 'wind' }, 'pa ab bw', { coast: 78 }),
        lv('a home 54 52 1.8, b home 74 76 1, r water 30 22, p sun 30 70', { sun: 1, hydro: 1, line: 3 }, 'clear', 'even', { r: 'hydro', p: 'sun' }, 'ra pa ab'),
        lv('a works 50 38 3, b home 78 32 1.6, c school 64 62 1.6, p sun 22 46, q sun 34 70, r water 60 12', { sun: 2, hydro: 1, line: 5 }, 'clear', 'even', { p: 'sun', q: 'sun', r: 'hydro' }, 'pa qa rb ab ac', { flip: true }),
        lv('a clinic 52 40 1.7, b home 26 34 2.1, p sun 30 66, q flat 54 68, w wind 80 62 1.1, x wind 84 84 1.1', { sun: 1, bat: 1, wind: 2, line: 6 }, 'fair', 'sea', { p: 'sun', q: 'bat', w: 'wind', x: 'wind' }, 'pq qa ab wa wx', { coast: 76 }),
        lv('a works 40 34 3.2, b home 70 40 1.9, c home 60 64 1.2, p sun 16 54, q sun 34 72, f flat 84 66, r water 20 16', { sun: 2, bat: 1, hydro: 1, line: 6 }, 'clear', 'even', { p: 'sun', q: 'sun', f: 'bat', r: 'hydro' }, 'pa qa cb cf ra ab'),
        lv('a home 34 48 2.3, b school 58 32 2.2, c home 66 58 2, r water 20 20, o water 40 12, p sun 36 74, w wind 84 74 1', { hydro: 2, wind: 1, sun: 1, line: 5 }, 'cloud', 'sea', { r: 'hydro', o: 'hydro', w: 'wind' }, 'ra ob ab wc bc', { coast: 82 }),
        lv('a home 38 36 1.5, b clinic 64 38 1, c home 54 60 1.2, p sun 22 58, q sun 36 78, f flat 78 58, g flat 84 34, w wind 72 82 1', { sun: 2, bat: 2, wind: 1, line: 8 }, 'clear', 'calm', { p: 'sun', q: 'sun', f: 'bat', g: 'bat', w: 'wind' }, 'pa ac qc cf fb bg fw ab', { coast: 86 }),
        lv('a home 32 42 2.9, b works 58 32 3.8, c home 58 62 2.5, p sun 24 70, w wind 80 56 1, x wind 86 78 1, f flat 40 82, g flat 82 30, r water 34 14', { sun: 1, wind: 2, bat: 1, hydro: 1, gas: 1, line: 8 }, 'clear', 'gale', { p: 'sun', w: 'wind', x: 'wind', f: 'bat', r: 'hydro' }, 'pa ac cw xw wb fc rb pf', { coast: 84, flip: true }),
        lv('a home 26 38 2.4, b clinic 50 28 1.7, c home 74 34 2.2, d school 48 54 2.1, e home 70 62 1.7, r water 34 10, p sun 20 64, q sun 40 78, f flat 88 54, w wind 82 82 1.05, x wind 60 88 1.05', { sun: 2, wind: 2, bat: 1, hydro: 1, gas: 1, line: 11 }, 'fair', 'sea', { r: 'hydro', p: 'sun', q: 'sun', f: 'bat', w: 'wind', x: 'wind' }, 'rb ab bc pa qd db de ef fc we xe', { coast: 80 }),
        lv('a home 22 36 2.4, b works 46 30 3, c clinic 70 28 2, d home 38 54 2.5, e home 64 52 2.5, g school 86 46 2.1, r water 30 10, o water 58 10, p sun 16 60, q sun 32 78, f flat 54 72, h flat 90 24, w wind 78 74 1.1, x wind 88 90 1.1, y wind 62 92 1.1', { sun: 2, wind: 3, bat: 2, hydro: 2, gas: 1, line: 15 }, 'fair', 'sea', { r: 'hydro', o: 'hydro', p: 'sun', q: 'sun', f: 'bat', h: 'bat', w: 'wind', x: 'wind', y: 'wind' }, 'ra rb oc ob ad pa qd df fe ec cg ch we wx yf', { coast: 82 }),
    ];
    LEVELS.forEach(function (l, i) { l.n = i; l.sol.lines = l.sol.lines.map(function (t) { return [t[0], t[1]]; }); });

    // ─── Thành phố lớn dần: mỗi ngày thêm một khu, chọn thêm một món; cả nước chơi cùng một bản đồ trong ngày ─────
    function rng(seed) { var a = seed >>> 0; return function () { a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
    function mix(list, r) { list = list.slice(); for (var i = list.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), k = list[i]; list[i] = list[j]; list[j] = k; } return list; }
    var TOWN = { use: 'a home 32 34 1.3, b school 56 44 1.2, c home 76 32 1.3, d clinic 36 58 1, e works 62 64 1.8, g home 86 54 1.4, h home 16 48 1.4, i home 54 24 1.4',
        pad: 'p sun 18 70, q sun 34 80, u sun 92 16, f flat 70 50, j flat 50 76, k flat 14 22, r water 30 10, o water 66 10, w wind 76 78 1.05, x wind 92 74 1.05, y wind 62 91 1, z wind 84 92 1.1' };
    var OFFER = [['sun', 'wind', 'bat'], ['hydro', 'bat', 'line'], ['wind', 'sun', 'gas'], ['bat', 'wind', 'line']];
    function dayOf(ms) { return Math.floor((ms + 7 * 3600e3) / 864e5); } // ngày theo giờ Việt Nam
    function town(seed) {
        var r = rng(seed * 7919 + 13), use = map(TOWN.use), first = use.filter(function (p) { return p.is === 'home'; }), start = first[Math.floor(r() * first.length)];
        var rest = mix(use.filter(function (p) { return p !== start; }), r), skies = [], winds = [], i;
        for (i = 0; i < 60; i++) { skies.push(i < 2 ? 'clear' : ['clear', 'clear', 'fair', 'fair', 'cloud'][Math.floor(r() * 5)]); winds.push(i < 1 ? 'sea' : ['sea', 'sea', 'even', 'calm', 'gale'][Math.floor(r() * 5)]); }
        return { town: seed, places: map(TOWN.pad).concat(start), rest: rest, inv: { sun: 1, wind: 1, bat: 1, line: 5 }, weather: { sky: skies[0], wind: winds[0] }, skies: skies, winds: winds, coast: 82, flip: r() < 0.5 };
    }
    function startTown(seed) { var s = create(town(seed)); s.calm = 100; s.score = 0; s.gifts = []; return s; }
    function offers(s) { return OFFER[s.day % OFFER.length]; }
    /** Hết ngày: cộng điểm, trừ độ vững theo phần giờ thiếu điện. Trả false khi độ vững đã hết. */
    function closeDay(s) { s.score += points(s.sum); s.lost = Math.round((1 - steady(s.sum)) * 160); s.calm = Math.max(0, Math.min(100, s.calm - s.lost + (s.lost ? 0 : 8))); return s.calm > 0; }
    function nextDay(s, gift) {
        if (gift) s.inv[gift] += gift === 'line' ? 3 : 1; if (s.gifts) s.gifts.push(gift);
        s.day++; s.inv.line += 1; if (s.level.rest.length) s.places.push(s.level.rest.shift()); s.grow *= s.day < 3 ? 1.04 : 1.09;
        s.level.weather = { sky: s.level.skies[s.day % 60], wind: s.level.winds[s.day % 60] }; wake(s); s.log = [];
    }

    /** Việc nên làm tiếp theo lời giải mẫu: { put, kind } | { link } | { cut } | { take } | null. */
    function hint(s) {
        var sol = s.level.sol, id, i, l; if (!sol) return null;
        for (id in s.put) if (sol.put[id] !== s.put[id]) return { take: id };
        for (id in sol.put) if (!s.put[id]) return { put: id, kind: sol.put[id] };
        for (i = 0; i < sol.lines.length; i++) if (!lineOf(s, sol.lines[i][0], sol.lines[i][1])) {
            if (s.inv.line < 1) { l = s.lines.filter(function (x) { return !sol.lines.some(function (y) { return (y[0] === x.a && y[1] === x.b) || (y[0] === x.b && y[1] === x.a); }); })[0]; if (l) return { cut: [l.a, l.b] }; }
            return { link: sol.lines[i] };
        }
        return null;
    }
    function solve(level) { var s = create(level); for (var id in level.sol.put) put(s, level.sol.put[id], id); level.sol.lines.forEach(function (l) { link(s, l[0], l[1]); }); return s; }

    // ─── Bản lưu (docs/nghiep-vu/100-ban-luu-toan-cuc.md) ────────────────────
    function whole(v, top) { v = Math.floor(Number(v)); return v > 0 ? Math.min(v, top) : 0; }
    /** Bản lưu sạch từ dữ liệu bất kỳ. now: chế độ chơi sau cùng; city, run: màn và thành phố lớn dần đang dở. */
    function read(old) {
        var o = old && typeof old === 'object' ? old : {}, k = { v: 1, stars: [], best: [], town: { best: 0, days: 0 }, met: {}, plays: whole(o.plays, 1e6), now: null, city: null, run: null };
        LEVELS.forEach(function (_, i) { k.stars.push(whole(o.stars && o.stars[i], 3)); k.best.push(whole(o.best && o.best[i], 1e5)); });
        if (o.town) k.town = { best: whole(o.town.best, 1e6), days: whole(o.town.days, 999) };
        if (o.met && typeof o.met === 'object') Object.keys(o.met).slice(0, 60).forEach(function (id) { if (/^[a-z0-9-]{1,40}$/.test(id)) k.met[id] = 1; });
        if (resume(o.city)) k.city = o.city; if (resume(o.run)) k.run = o.run; k.now = o.now === 'town' && k.run ? 'town' : k.city ? 'city' : k.run ? 'town' : null; return k;
    }
    /** Đã đi tới đâu, cho G9K.save(): tổng số sao. */
    function reached(k) { return (k && k.stars || []).reduce(function (n, v) { return n + whole(v, 3); }, 0); }
    /** Việc đang dở: lời thách và thẻ thử thách mở ván mới, phần này được cất lại. */
    var ROUND = ['now', 'city', 'run'];
    /** Dòng "Đang chơi dở": thành phố kế tiếp và số sao. Chưa có gì hoặc đủ mười hai thành phố thì thôi. */
    function label(o) { var k = read(o), lit = k.stars.filter(Boolean).length; return { level: Math.min(LEVELS.length, lit + 1), score: reached(k), done: !k.now && (!lit || lit === LEVELS.length) }; }
    /** Chơi lại từ đầu: sao và việc đang dở bỏ đi; điểm cao nhất và sổ học tập ở lại. */
    function again(k) { var f = read(null); f.best = k.best.slice(); f.town = { best: k.town.best, days: k.town.days }; f.met = k.met; f.plays = k.plays; return f; }
    /** Thành phố đang xây, gọn thành các món đã đặt; dựng lại bằng chính luật chơi. */
    function pack(s) { var d = { put: s.put, lines: s.lines.map(function (l) { return [l.a, l.b]; }) }; if (s.gifts) { d.seed = s.level.town; d.gifts = s.gifts; d.calm = s.calm; d.score = s.score; } else d.n = s.level.n; return JSON.parse(JSON.stringify(d)); }
    function resume(d) {
        if (!d || typeof d !== 'object' || !d.put || !Array.isArray(d.lines)) return null; var s, i, id;
        if (Array.isArray(d.gifts)) {
            if (!(d.seed > 0 && d.seed < 1e6 && d.seed % 1 === 0) || d.gifts.length > 200) return null; s = startTown(d.seed);
            for (i = 0; i < d.gifts.length; i++) { if (offers(s).indexOf(d.gifts[i]) < 0) return null; nextDay(s, d.gifts[i]); }
            s.calm = whole(d.calm, 100); s.score = whole(d.score, 1e6); if (!s.calm) return null;
        } else { if (typeof d.n !== 'number' || !LEVELS[d.n]) return null; s = create(LEVELS[d.n]); }
        for (id in d.put) if (!Object.prototype.hasOwnProperty.call(KIT, d.put[id]) || !put(s, d.put[id], id)) return null;
        for (i = 0; i < d.lines.length; i++) if (!Array.isArray(d.lines[i]) || !link(s, d.lines[i][0], d.lines[i][1])) return null;
        return s;
    }

    var api = { read: read, reached: reached, ROUND: ROUND, label: label, again: again, pack: pack, resume: resume, REST: REST, STEPS: STEPS, DT: DT, DAWN: DAWN, LINE_MW: LINE_MW, REACH: REACH, EFF: EFF, KIT: KIT, ORDER: ORDER, USE: USE, WIND: WIND, SKY: SKY, LEVELS: LEVELS, hourOf: hourOf, sunAt: sunAt, windAt: windAt, turbine: turbine, need: need, isUse: isUse,
        create: create, find: find, wake: wake, canPut: canPut, put: put, take: take, whyNot: whyNot, link: link, cut: cut, lineOf: lineOf, undo: undo, step: step, forecast: forecast, runDay: runDay, steady: steady, carbon: carbon, stars: stars, points: points, thrift: thrift,
        dayOf: dayOf, startTown: startTown, offers: offers, closeDay: closeDay, nextDay: nextDay, hint: hint, solve: solve };
    if (typeof module === 'object' && module.exports) module.exports = api; else root.LightCore = api;
})(this);
