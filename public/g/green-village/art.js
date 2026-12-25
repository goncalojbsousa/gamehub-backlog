/**
 * Hình của Chip Xây Làng Xanh, vẽ hết bằng code: một ô là 100 đơn vị, gốc ở giữa mép dưới của ô. Công trình cao hơn ô nên vẽ từ hàng xa tới hàng gần.
 * Mỗi hình vẽ một lần vào một tấm nhỏ rồi dùng lại (sprite). Đất, sông, đường vẽ vào một tấm nền, chỉ vẽ lại khi làng đổi.
 */
(function (root) {
    'use strict';
    var INK = '#2f3a4f', WOOD = '#9a6640', GRASS = ['#b5df82', '#abd878'], LEAF = ['#3f9d55', '#57b565', '#7bcb74'], WALL = ['#fff3dc', '#ffe3c4', '#e3f1ff', '#fde1e1'], ROOF = [['#e8694a', '#c94f35'], ['#3f8fc4', '#2c70a0'], ['#e3a23a', '#c1821f'], ['#5fa779', '#43865c']];
    function rnd(seed) { var a = seed >>> 0; return function () { a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
    function box(g, x, y, w, h, r, fill) { g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h); g.fillStyle = fill; g.fill(); }
    function poly(g, pts, fill) { g.beginPath(); pts.forEach(function (p, i) { if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); }); g.closePath(); g.fillStyle = fill; g.fill(); }
    function dot(g, x, y, r, fill, ry) { g.beginPath(); g.ellipse(x, y, r, ry || r, 0, 0, 7); g.fillStyle = fill; g.fill(); }
    function shade(g, w, x) { dot(g, x || 6, -8, w, 'rgba(40,70,40,.2)', 11); }
    function win(g, x, y, w, h, lit) { box(g, x - 2, y - 2, w + 4, h + 4, 3, '#fff'); box(g, x, y, w, h, 2, lit ? '#ffd866' : '#7db9dc'); g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(x + 2, y + 2, w * 0.3, h - 4); }
    function roof(g, w, y, h, c, over) { poly(g, [[-w - over, y], [w + over, y], [w - 8, y - h], [-w + 8, y - h]], c[0]); g.fillStyle = c[1]; g.fillRect(-w - over, y - 4, (w + over) * 2, 5); g.strokeStyle = 'rgba(255,255,255,.28)'; g.lineWidth = 2; for (var i = 1; i < 3; i++) { var t = i / 3, ww = w + over - (over + 8) * t; g.beginPath(); g.moveTo(-ww + 3, y - h * t); g.lineTo(ww - 3, y - h * t); g.stroke(); } }
    function pot(g, x, y) { box(g, x - 4, y - 6, 8, 6, 2, '#c8663f'); dot(g, x, y - 10, 6, LEAF[1]); }

    var DRAW = {
        /** Nhà: 0 mới dựng, 1 nhà một tầng, 2 hai tầng, 3 nhà ống ba tầng có vườn trên mái. */
        house: function (g, v, lv) {
            var c = ROOF[v % 4], w = WALL[(v + 1) % 4]; shade(g, 44);
            if (!lv) { box(g, -34, -40, 68, 34, 4, '#f3e3c5'); g.strokeStyle = WOOD; g.lineWidth = 5; g.strokeRect(-34, -40, 68, 34); poly(g, [[-42, -40], [42, -40], [26, -66], [-26, -66]], '#d9b98a'); box(g, -9, -30, 18, 24, 3, WOOD); return; }
            var tall = lv === 1 ? 40 : lv === 2 ? 66 : 88, half = lv === 3 ? 33 : 36; box(g, -half, -6 - tall, half * 2, tall, 4, w); g.fillStyle = 'rgba(70,60,90,.1)'; g.fillRect(half - 13, -4 - tall, 13, tall - 4);
            box(g, -9, -32, 18, 26, 4, c[1]); dot(g, 4, -18, 1.8, '#ffe08a'); win(g, -30, -31, 14, 13, lv > 2); win(g, 16, -31, 14, 13, true);
            for (var f = 1; f < lv; f++) { var y = -31 - f * 25; box(g, -half - 2, y + 18, half * 2 + 4, 4, 2, c[1]); win(g, -26, y, 15, 14, (v + f) % 2); win(g, 11, y, 15, 14, (v + f) % 2 === 0); }
            if (lv < 3) { roof(g, half, -5 - tall, 27, c, 9); box(g, 16, -tall - 40, 9, 16, 2, '#b06a4c'); } else { box(g, -half - 4, -tall - 14, half * 2 + 8, 11, 3, c[0]); pot(g, -22, -tall - 13); pot(g, 0, -tall - 13); pot(g, 21, -tall - 13); }
            dot(g, -38, -9, 8, LEAF[1], 6); dot(g, 39, -8, 7, LEAF[0], 5);
        },
        tree: function (g, v) {
            shade(g, 40); var one = function (x, y, s, k) { box(g, x - 4 * s, y - 30 * s, 8 * s, 30 * s, 3, WOOD); dot(g, x, y - 46 * s, 26 * s, LEAF[k]); dot(g, x - 13 * s, y - 36 * s, 17 * s, LEAF[k]); dot(g, x + 14 * s, y - 37 * s, 17 * s, LEAF[k]); dot(g, x - 7 * s, y - 54 * s, 13 * s, LEAF[Math.min(2, k + 1)]); };
            if (v % 3 === 0) { one(-20, -20, 0.8, 0); one(20, -8, 1.05, 1); } else if (v % 3 === 1) { one(20, -22, 0.78, 1); one(-17, -7, 1.05, 0); [[-26, -44], [-8, -54], [-14, -34]].forEach(function (p) { dot(g, p[0], p[1], 3.4, '#ffd34d'); }); } else { one(0, -14, 1.25, 1); box(g, 20, -14, 22, 5, 2, WOOD); box(g, 23, -9, 3, 6, 1, INK); box(g, 36, -9, 3, 6, 1, INK); }
            [[-36, -6], [-2, -4], [38, -3]].forEach(function (p, i) { dot(g, p[0], p[1], 2.6, ['#ff8fa3', '#fff', '#ffd34d'][(i + v) % 3]); });
        },
        shop: function (g, v) {
            shade(g, 46); box(g, -38, -58, 76, 52, 4, '#fff6e6'); box(g, -40, -72, 80, 17, 4, '#2c8f86'); [-24, 0, 24].forEach(function (x, i) { dot(g, x, -63.5, 4.6, ['#ff8f5a', '#ffd34d', '#9be07f'][i]); });
            for (var i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#fff' : '#ef6a55'; g.beginPath(); g.moveTo(-40 + i * 10, -55); g.lineTo(-30 + i * 10, -55); g.lineTo(-30 + i * 11.4 - 5.4, -40); g.arc(-34.7 + i * 11.4 - 5.7 + 0.2, -40, 5.6, 0, Math.PI); g.closePath(); g.fill(); }
            win(g, -31, -31, 26, 17, true); box(g, 6, -34, 20, 28, 3, '#2c8f86'); box(g, 9, -31, 14, 14, 2, '#bfe9e4');
            [[-36, '#ff8f5a'], [-20, '#8fd06b'], [29, '#ffd34d']].forEach(function (b) { box(g, b[0], -13, 14, 9, 2, WOOD); [2, 7, 12].forEach(function (x) { dot(g, b[0] + x, -14, 3.4, b[1]); }); });
        },
        work: function (g) {
            shade(g, 48); box(g, 14, -104, 17, 62, 3, '#b9674c'); g.fillStyle = '#fff'; g.fillRect(14, -94, 17, 7); box(g, 11, -108, 23, 8, 3, '#8e4a36'); box(g, -42, -50, 84, 44, 4, '#d98a66');
            [-42, -14, 14].forEach(function (x) { poly(g, [[x, -48], [x, -72], [x + 28, -48]], '#7f8fa6'); poly(g, [[x + 3, -52], [x + 3, -66], [x + 18, -52]], '#bfe3f2'); }); g.strokeStyle = 'rgba(120,60,40,.35)'; g.lineWidth = 1.6; for (var y = -40; y < -8; y += 8) { g.beginPath(); g.moveTo(-40, y); g.lineTo(40, y); g.stroke(); }
            box(g, -34, -36, 28, 30, 3, '#5b6880'); [-30, -23, -16].forEach(function (yy) { g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(-32, yy, 24, 2); }); win(g, 5, -33, 12, 11, true); win(g, 23, -33, 12, 11, true); box(g, 5, -14, 13, 9, 2, WOOD); box(g, 20, -14, 13, 9, 2, WOOD); box(g, 12, -23, 13, 9, 2, '#b98052');
        },
        bus: function (g) {
            shade(g, 40); box(g, -34, -48, 5, 42, 2, INK); box(g, 18, -48, 5, 42, 2, INK); box(g, -30, -44, 48, 28, 3, 'rgba(160,215,240,.8)'); box(g, -40, -57, 68, 11, 5, '#2f7de0'); box(g, -26, -19, 40, 6, 2, WOOD); box(g, 34, -66, 4, 60, 2, INK); box(g, 22, -86, 28, 26, 7, '#2f7de0'); box(g, 27, -81, 18, 13, 3, '#fff'); g.fillStyle = '#2f7de0'; g.fillRect(29, -78, 6, 5); g.fillRect(37, -78, 6, 5); dot(g, 31, -67, 2.6, '#fff'); dot(g, 41, -67, 2.6, '#fff');
        },
        /** Món Đường trên bảng chọn. */
        road: function (g) { box(g, -22, -84, 44, 80, 8, '#f4e4bd'); box(g, -17, -84, 34, 80, 5, '#8d93a5'); [-74, -52, -30].forEach(function (y) { box(g, -2, y, 4, 13, 2, '#fff'); }); },
    };
    var kept = {};
    function forget() { kept = {}; }
    function sprite(is, v, lv, size, dpr) {
        var key = is + v + '_' + (lv || 0) + '_' + size + '_' + dpr; if (kept[key]) return kept[key];
        var c = document.createElement('canvas'), z = size / 100 * dpr, g; c.width = Math.ceil(120 * z); c.height = Math.ceil(140 * z); g = c.getContext('2d'); g.setTransform(z, 0, 0, z, 60 * z, 130 * z); g.lineJoin = 'round'; DRAW[is](g, v || 0, lv || 0); return kept[key] = c;
    }
    /** x, y: giữa mép dưới của ô, theo điểm ảnh CSS. */
    function draw(g, is, x, y, size, v, lv, dpr, grow) { var s = sprite(is, v, lv, size, dpr), k = grow === undefined ? 1 : grow, w = 1.2 * size, h = 1.4 * size; g.drawImage(s, x - w / 2 * (2 - k), y - 1.3 * size * k, w * (2 - k), h * k); }

    // ─── Nền ─────────────────────────────────────────────────────────────────
    function smooth(g, p) { g.beginPath(); g.moveTo(p[0][0], p[0][1]); for (var i = 1; i < p.length - 1; i++) g.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2); g.lineTo(p[p.length - 1][0], p[p.length - 1][1]); }
    function stroke(g, w, c) { g.lineWidth = w; g.strokeStyle = c; g.stroke(); }
    function hill(g, x, y, s, k) { dot(g, x + 0.04 * s, y - 0.07 * s, 0.47 * s, 'rgba(40,70,40,.18)', 0.13 * s); g.beginPath(); g.moveTo(x - 0.48 * s, y - 0.08 * s); g.bezierCurveTo(x - 0.3 * s, y - 0.72 * s, x + (0.02 + k * 0.05) * s, y - 0.86 * s, x + 0.2 * s, y - 0.5 * s); g.bezierCurveTo(x + 0.32 * s, y - 0.6 * s, x + 0.46 * s, y - 0.3 * s, x + 0.48 * s, y - 0.08 * s); g.closePath(); var f = g.createLinearGradient(0, y - 0.8 * s, 0, y); f.addColorStop(0, '#93cf74'); f.addColorStop(1, '#6fb35d'); g.fillStyle = f; g.fill(); g.lineWidth = 0.03 * s; g.strokeStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.moveTo(x - 0.3 * s, y - 0.34 * s); g.quadraticCurveTo(x - 0.16 * s, y - 0.62 * s, x + 0.02 * s, y - 0.64 * s); g.stroke(); }
    /**
     * v: { W, H, dpr, T, at(k) → giữa ô, wide }. land, cells: của core. Vẽ đồng quê quanh làng, ô đất, sông, cầu, đường.
     */
    function ground(v, map, cells, C) {
        var c = document.createElement('canvas'), g = c.getContext('2d'), T = v.T, r = rnd(v.seed + 5), W = v.W, H = v.H, i, k; c.width = Math.round(W * v.dpr); c.height = Math.round(H * v.dpr); g.scale(v.dpr, v.dpr); g.lineCap = g.lineJoin = 'round';
        var f = g.createLinearGradient(0, 0, 0, H); f.addColorStop(0, '#9fd38a'); f.addColorStop(1, '#8cc873'); g.fillStyle = f; g.fillRect(0, 0, W, H);
        for (i = 0; i < 46; i++) dot(g, r() * W, r() * H, T * (0.3 + r() * 0.9), r() < 0.5 ? 'rgba(255,255,220,.1)' : 'rgba(40,110,60,.07)', T * (0.2 + r() * 0.4));
        // Ruộng lúa quanh làng
        for (i = 0; i < 26; i++) { var fx = r() * W, fy = r() * H, fw = T * (1.1 + r()), fh = T * (0.6 + r() * 0.4), tone = r() < 0.5; if (fx + fw > v.x0 - 14 && fx < v.x1 + 14 && fy + fh > v.y0 - 14 && fy < v.y1 + 14) continue; box(g, fx, fy, fw, fh, 8, tone ? '#d8dc78' : '#a5d86d'); g.strokeStyle = 'rgba(90,130,50,.25)'; g.lineWidth = 1.5; for (var q = 6; q < fh - 3; q += 7) { g.beginPath(); g.moveTo(fx + 6, fy + q); g.lineTo(fx + fw - 6, fy + q); g.stroke(); } }
        // Ô đất của làng
        box(g, v.x0 - 7, v.y0 - 7, v.x1 - v.x0 + 14, v.y1 - v.y0 + 16, 18, 'rgba(60,100,50,.25)'); box(g, v.x0 - 6, v.y0 - 6, v.x1 - v.x0 + 12, v.y1 - v.y0 + 12, 16, '#d6efab');
        for (k = 0; k < C.SIZE; k++) { var p = v.at(k); box(g, p.x - T / 2 + 1, p.y - T / 2 + 1, T - 2, T - 2, T * 0.16, GRASS[(k % C.COLS + Math.floor(k / C.COLS)) % 2]); if (map.land[k] === '.' && !cells[k]) for (i = 0; i < 3; i++) { var hx = p.x + (r() - 0.5) * T * 0.7, hy = p.y + (r() - 0.5) * T * 0.7; g.strokeStyle = 'rgba(70,140,60,.35)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(hx - 3, hy); g.lineTo(hx - 1, hy - 5); g.moveTo(hx + 1, hy); g.lineTo(hx + 2, hy - 6); g.stroke(); } else for (i = 0; i < 6; i++) r(); }
        // Sông: đi qua giữa các ô, kéo dài ra hai mép màn hình
        var river = []; for (k = 0; k < C.SIZE; k++) if (map.land[k] === '~') river.push(k); river = river.sort(function (a, b) { return a % C.COLS - b % C.COLS; }); var path = [], last = null; while (river.length) { var n = 0; if (last !== null) { for (n = 0; n < river.length; n++) if (C.SIDE[last].indexOf(river[n]) >= 0) break; } else { var second = river.filter(function (z) { return z % C.COLS === 0; }); n = second.length > 1 && river.some(function (z) { return z % C.COLS === 1 && C.SIDE[river[0]].indexOf(z) >= 0; }) ? 1 : 0; } last = river.splice(n < river.length ? n : 0, 1)[0]; path.push(v.at(last)); }
        var a = path[0], b = path[path.length - 1], line = path.map(function (p) { return [p.x, p.y]; }); line = v.wide ? [[a.x - T, -40], [a.x, a.y - T]].concat(line, [[b.x, b.y + T], [b.x + T, H + 40]]) : [[-40, a.y - T * 0.6], [a.x - T, a.y]].concat(line, [[b.x + T, b.y], [W + 40, b.y + T * 0.6]]);
        smooth(g, line); stroke(g, T * 0.92, '#f0dfae'); smooth(g, line); stroke(g, T * 0.76, '#4fb4de'); smooth(g, line); stroke(g, T * 0.5, '#6cc7ea');
        // Đường: nối các ô đường cạnh nhau, ô cổng nối ra ngoài màn hình
        var roads = Object.keys(cells).map(Number).filter(function (k) { return cells[k].is === 'road'; }), arms = [], out = v.at(map.gate);
        roads.forEach(function (k) { var p = v.at(k); C.SIDE[k].forEach(function (q) { if (q > k && cells[q] && cells[q].is === 'road') { var z = v.at(q); arms.push([p, z]); } }); arms.push([p, p]); });
        arms.push([out, v.wide ? { x: W + 60, y: out.y } : { x: out.x, y: H + 60 }]);
        [[0.62, '#f4e4bd'], [0.48, '#8d93a5']].forEach(function (s) { g.beginPath(); arms.forEach(function (e) { g.moveTo(e[0].x, e[0].y); g.lineTo(e[1].x + 0.01, e[1].y); }); stroke(g, T * s[0], s[1]); });
        g.setLineDash([T * 0.12, T * 0.13]); g.lineCap = 'butt'; g.beginPath(); arms.forEach(function (e) { if (e[0] !== e[1]) { g.moveTo(e[0].x, e[0].y); g.lineTo(e[1].x, e[1].y); } }); stroke(g, Math.max(1.4, T * 0.04), 'rgba(255,255,255,.85)'); g.setLineDash([]); g.lineCap = 'round';
        roads.forEach(function (k) { if (map.land[k] !== '~') return; var p = v.at(k), across = C.SIDE[k].some(function (q) { return cells[q] && cells[q].is === 'road' && (Math.abs(q - k) === 1) !== v.wide; }); [-1, 1].forEach(function (s) { if (across) box(g, p.x - T * 0.5, p.y + s * T * 0.29 - T * 0.05, T, T * 0.1, 4, WOOD); else box(g, p.x + s * T * 0.29 - T * 0.05, p.y - T * 0.5, T * 0.1, T, 4, WOOD); }); });
        for (k = 0; k < C.SIZE; k++) if (map.land[k] === '^') { var h = v.at(k); hill(g, h.x, h.y + T / 2, T, k % 3 - 1); }
        // Rừng thưa ngoài làng, hàng xa trước
        var wood = []; for (i = 0; i < 70; i++) { var x = r() * W, y = r() * H, near = v.wide ? Math.abs(y - out.y) < T * 0.7 && x > v.x1 : Math.abs(x - out.x) < T * 0.7 && y > v.y1; if (x > v.x0 - T * 0.55 && x < v.x1 + T * 0.55 && y > v.y0 - 6 && y < v.y1 + T * 1.05 || near || g.isPointInPath === undefined) continue; if (line.some(function (p, j) { var o = line[j + 1]; if (!o) return false; for (var t = 0; t <= 1; t += 0.2) if (Math.hypot(p[0] + (o[0] - p[0]) * t - x, p[1] + (o[1] - p[1]) * t - y) < T * 0.8) return true; return false; })) continue; wood.push([x, y, i]); }
        wood.sort(function (a, b) { return a[1] - b[1]; }).forEach(function (w) { draw(g, 'tree', w[0], w[1], Math.round(T * 0.86), w[2] % 3, 0, v.dpr); });
        return c;
    }
    /** Xe nhỏ nhìn từ trên. a: góc. */
    function car(g, x, y, s, a, color, bus) { g.save(); g.translate(x, y); g.rotate(a); var L = bus ? 0.36 : 0.23, w = bus ? 0.17 : 0.14; box(g, -L / 2 * s + 1, -w / 2 * s + 2, L * s, w * s, 0.04 * s, 'rgba(30,30,50,.25)'); box(g, -L / 2 * s, -w / 2 * s, L * s, w * s, 0.045 * s, color); box(g, bus ? -L * 0.42 * s : -L * 0.2 * s, -w * 0.36 * s, (bus ? L * 0.7 : L * 0.42) * s, w * 0.72 * s, 0.02 * s, bus ? 'rgba(255,255,255,.7)' : 'rgba(255,255,255,.55)'); g.restore(); }
    function puff(g, x, y, r, a) { g.globalAlpha = a; dot(g, x, y, r, '#7e8697'); dot(g, x + r * 0.5, y - r * 0.4, r * 0.7, '#9aa1b0'); g.globalAlpha = 1; }
    /** Dấu nhắc nổi trên nhà: khói, đông xe, chưa có đường. */
    function sign(g, x, y, s, kind) {
        dot(g, x, y, s * 0.22, '#fff'); g.lineWidth = s * 0.04; g.strokeStyle = kind === 'smoke' ? '#7e8697' : '#e8604c'; g.beginPath(); g.arc(x, y, s * 0.22, 0, 7); g.stroke();
        if (kind === 'smoke') { dot(g, x - s * 0.06, y + s * 0.03, s * 0.08, '#7e8697'); dot(g, x + s * 0.05, y - s * 0.02, s * 0.09, '#7e8697'); } else if (kind === 'jam') { car(g, x, y, s * 1.1, 0, '#e8604c'); } else { box(g, x - s * 0.13, y - s * 0.05, s * 0.09, s * 0.1, 1, '#8d93a5'); box(g, x + s * 0.04, y - s * 0.05, s * 0.09, s * 0.1, 1, '#8d93a5'); }
    }
    root.VillageArt = { draw: draw, ground: ground, car: car, puff: puff, sign: sign, box: box, dot: dot, forget: forget, rnd: rnd };
})(this);
