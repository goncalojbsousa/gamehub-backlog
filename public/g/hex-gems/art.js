/** Ngọc Lục Giác · hình: viên ngọc, bảng tổ ong, tia sáng. Cách vẽ viên ngọc chuyển từ mẫu hexa-clear-puzzle (MIT): xem licenses.txt. */
(function (root) {
    'use strict';
    var ROOT3 = Math.sqrt(3), TAU = Math.PI * 2;
    var COLORS = [['#cffff8', '#37e4dd', '#097d9d', '#114365'], ['#e7daff', '#a888ff', '#6147d4', '#38257a'], ['#ffeac0', '#ffc064', '#dc7154', '#80395a'], ['#ffd6ed', '#fb81c5', '#b74092', '#68285c'], ['#ddebff', '#7fb0ff', '#3c6ad7', '#223b83']];
    var CORNERS = [0, 1, 2, 3, 4, 5].map(function (i) { var a = (i * 60 - 90) * Math.PI / 180; return [Math.cos(a), Math.sin(a)]; });
    function polygon(ctx, pts) { ctx.beginPath(); pts.forEach(function (p, i) { if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); }); ctx.closePath(); }
    function hex(ctx, x, y, s) { polygon(ctx, CORNERS.map(function (c) { return [x + c[0] * s, y + c[1] * s]; })); }
    function fill(ctx, y0, y1, stops) { var g = ctx.createLinearGradient(0, y0, 0, y1); stops.forEach(function (c, i) { g.addColorStop(i / (stops.length - 1), c); }); return g; }

    var stamps = {};
    function stamp(size, color) {
        var key = Math.round(size * 2) + ':' + color;
        if (stamps[key]) return stamps[key];
        var pad = Math.ceil(size + 6), c = document.createElement('canvas'); c.width = c.height = pad * 6;
        var ctx = c.getContext('2d'), col = COLORS[color], inner = size * 0.7;
        ctx.scale(3, 3); ctx.translate(pad, pad);
        hex(ctx, 0, 2, size); ctx.fillStyle = col[3]; ctx.fill();
        hex(ctx, 0, 0, size); ctx.fillStyle = fill(ctx, -size, size, [col[0], col[1], col[2]]); ctx.fill();
        hex(ctx, 0, -1, inner); ctx.fillStyle = fill(ctx, -inner, inner, [col[2], col[1], col[0]]); ctx.fill();
        [[5, 0, '#ffffffa0'], [0, 1, '#ffffff60'], [2, 3, '#15286335'], [3, 4, '#14183d5b']].forEach(function (f) {
            var a = CORNERS[f[0]], b = CORNERS[f[1]];
            polygon(ctx, [[a[0] * size, a[1] * size], [b[0] * size, b[1] * size], [b[0] * inner, b[1] * inner - 1], [a[0] * inner, a[1] * inner - 1]]); ctx.fillStyle = f[2]; ctx.fill();
        });
        ctx.beginPath(); ctx.arc(-size * 0.3, -size * 0.45, Math.max(1.4, size * 0.11), 0, TAU); ctx.fillStyle = '#ffffffd6'; ctx.fill();
        return (stamps[key] = { c: c, pad: pad });
    }
    function gem(ctx, x, y, size, color) { var s = stamp(size, color); ctx.drawImage(s.c, x - s.pad, y - s.pad, s.pad * 2, s.pad * 2); }

    /** Chia chỗ: dọc thì khay ở dưới, ngang thì khay một cột bên phải. */
    function layout(w, h, radius) {
        var wide = w > h * 1.15, tray = wide ? Math.max(110, Math.min(220, w * 0.24)) : Math.max(92, Math.min(190, h * 0.24));
        var bw = wide ? w - tray : w, bh = wide ? h : h - tray;
        var size = Math.max(8, Math.min((bw - 12) / (ROOT3 * (2 * radius + 1) + 1.4), (bh - 14) / (3 * radius + 3)));
        // Màn dọc còn thừa chỗ: kéo khay lại gần bảng, cả hai nằm giữa.
        var spare = wide ? 0 : Math.max(0, bh - size * (3 * radius + 3) - 20);
        bh -= spare; var top = spare / 2;
        var slots = [0, 1, 2].map(function (i) {
            return wide ? { x: bw + 6, y: h / 2 - Math.min(h, 480) / 2 + i * Math.min(h, 480) / 3 + 4, w: tray - 12, h: Math.min(h, 480) / 3 - 8 }
                : { x: 6 + i * (w - 6) / 3, y: top + bh + 4, w: (w - 6) / 3 - 6, h: tray - 8 };
        });
        return { x: bw / 2, y: top + bh / 2, size: size, slots: slots };
    }
    function point(L, q, r) { return { x: L.x + ROOT3 * L.size * (q + r / 2), y: L.y + 1.5 * L.size * r }; }
    function cellAt(L, board, x, y) {
        var best = null, near = L.size * 1.05;
        board.cells.forEach(function (c) { var p = point(L, c.q, c.r), d = Math.hypot(p.x - x, p.y - y); if (d < near) { near = d; best = c; } });
        return best;
    }
    function board(ctx, L, g) {
        var s = L.size, R = g.board.radius, span = ROOT3 * R * s + s + 7, rise = 1.5 * R * s + s + 5;
        var outline = [[L.x - span, L.y], [L.x - span / 2, L.y - rise], [L.x + span / 2, L.y - rise], [L.x + span, L.y], [L.x + span / 2, L.y + rise], [L.x - span / 2, L.y + rise]];
        polygon(ctx, outline); ctx.fillStyle = fill(ctx, L.y - rise, L.y + rise, ['#3b4d7a', '#1a2745']); ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = '#a9bbec77'; ctx.stroke();
        g.board.cells.forEach(function (c) {
            var p = point(L, c.q, c.r);
            hex(ctx, p.x, p.y, s - 1.4); ctx.fillStyle = '#131d3d'; ctx.fill(); ctx.lineWidth = 1; ctx.strokeStyle = '#9ab5f33a'; ctx.stroke();
            if (g.tiles[c.id] !== undefined) gem(ctx, p.x, p.y, s - 2, g.tiles[c.id]);
        });
    }
    /** Một khối, tâm ở (x, y). */
    function shape(ctx, p, x, y, size) {
        var pts = p.offsets.map(function (o) { return [ROOT3 * size * (o[0] + o[1] / 2), 1.5 * size * o[1]]; });
        var mid = [0, 1].map(function (k) { var v = pts.map(function (a) { return a[k]; }); return (Math.min.apply(null, v) + Math.max.apply(null, v)) / 2; });
        pts.forEach(function (a) { gem(ctx, x + a[0] - mid[0], y + a[1] - mid[1], size - 1, p.color); });
        return mid;
    }
    /** Hình đầu trang và ảnh bìa: ba đường ngọc đan nhau trên một bảng nhỏ. */
    function emblem(ctx, w, h) {
        var R = 3, s = Math.min(w / (ROOT3 * (2 * R + 1) + 1), h / (3 * R + 2.6)), L = { x: w / 2, y: h / 2, size: s }, cells = [], tiles = {};
        for (var q = -R; q <= R; q++) for (var r = Math.max(-R, -R - q); r <= Math.min(R, R - q); r++) {
            var id = q + ':' + r; cells.push({ q: q, r: r, id: id });
            if (r === 0) tiles[id] = 0; else if (q === 0) tiles[id] = 1; else if (q + r === 0) tiles[id] = 3;
        }
        tiles['0:0'] = 2; ['2:1', '-2:-1', '1:2', '-1:-2'].forEach(function (id, i) { tiles[id] = i % 2 ? 4 : 2; });
        board(ctx, L, { board: { radius: R, cells: cells }, tiles: tiles });
    }
    var api = { emblem: emblem, ROOT3: ROOT3, COLORS: COLORS, hex: hex, gem: gem, layout: layout, point: point, cellAt: cellAt, board: board, shape: shape };
    if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.HexArt = api;
})(typeof window !== 'undefined' ? window : globalThis);
