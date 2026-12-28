/** Chip Khoan Lòng Đất · hình vẽ trên canvas: tầng đất, khoáng vật, trạm nghỉ, cáo Chip trong xe khoan. Mã và hình của Game9K. */
(function (root) {
    'use strict';
    var LAYER = { soil: ['#8a5a38', '#6f4529'], clay: ['#b5674a', '#96503a'], sandstone: ['#cf9a54', '#ab7a3c'], limestone: ['#9aa39a', '#7c857f'], slate: ['#56657a', '#414e61'], granite: ['#8a6b7c', '#6b5061'] };
    var ORE = { quartz: ['#ffffff', '#b9e4ff'], gypsum: ['#fff3e0', '#e8c9a0'], hematite: ['#e2604a', '#8c2f2a'], calcite: ['#fff7b8', '#e5c95a'], pyrite: ['#f4e27a', '#a8902a'], mica: ['#c8f7ea', '#4fb49b'], gold: ['#ffe066', '#e89a00'] };

    function poly(c, pts, fill) { c.beginPath(); pts.forEach(function (p, i) { c[i ? 'lineTo' : 'moveTo'](p[0], p[1]); }); c.closePath(); c.fillStyle = fill; c.fill(); }
    function disc(c, x, y, r, fill) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = fill; c.fill(); }
    function round(c, x, y, w, h, r, fill) { c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); c.fillStyle = fill; c.fill(); }
    function ore(c, id, x, y, s) {
        var k = ORE[id];
        poly(c, [[x - s * 0.5, y + s * 0.2], [x - s * 0.22, y - s * 0.42], [x + s * 0.08, y - s * 0.1], [x - s * 0.08, y + s * 0.4]], k[1]);
        poly(c, [[x - s * 0.1, y + s * 0.4], [x + s * 0.18, y - s * 0.5], [x + s * 0.5, y - s * 0.02], [x + s * 0.28, y + s * 0.42]], k[1]);
        poly(c, [[x - s * 0.22, y - s * 0.42], [x - s * 0.3, y + s * 0.06], [x - s * 0.08, y + s * 0.4]], k[0]);
        poly(c, [[x + s * 0.18, y - s * 0.5], [x + s * 0.14, y + s * 0.02], [x + s * 0.5, y - s * 0.02]], k[0]);
    }
    /** Một ô: x, y là góc trên trái, s là cạnh. n làm các đốm khác nhau giữa các ô. */
    function tile(c, layer, t, x, y, s, n) {
        var k = LAYER[layer];
        if (t.open) { c.fillStyle = '#1b1430'; c.fillRect(x, y, s, s); c.fillStyle = k[1] + '33'; c.fillRect(x, y, s, s); return; }
        round(c, x + 0.5, y + 0.5, s - 1, s - 1, s * 0.16, k[1]);
        round(c, x + 1.5, y + 1.5, s - 3, s - 5, s * 0.14, k[0]);
        for (var i = 0; i < 4; i++) { var h = (n * 37 + i * 53) % 97, v = (n * 61 + i * 29) % 89; disc(c, x + s * (0.15 + 0.7 * h / 97), y + s * (0.15 + 0.65 * v / 89), s * (0.025 + (i % 2) * 0.02), i % 2 ? '#ffffff2e' : '#00000026'); }
        if (t.rock) {
            poly(c, [[x + s * 0.12, y + s * 0.68], [x + s * 0.22, y + s * 0.3], [x + s * 0.55, y + s * 0.14], [x + s * 0.86, y + s * 0.38], [x + s * 0.82, y + s * 0.76], [x + s * 0.45, y + s * 0.88]], '#3c3a4a');
            poly(c, [[x + s * 0.22, y + s * 0.3], [x + s * 0.55, y + s * 0.14], [x + s * 0.86, y + s * 0.38], [x + s * 0.5, y + s * 0.46]], '#66637a');
        }
        if (t.ore) ore(c, t.ore, x + s / 2, y + s / 2, s * 0.66);
    }
    /** Cáo Chip trong xe khoan, tâm (x, y). dir là hướng khoan. */
    function chip(c, x, y, s, dir, spin) {
        c.save(); c.translate(x, y);
        c.save(); c.rotate(dir === 'left' ? Math.PI / 2 : dir === 'right' ? -Math.PI / 2 : dir === 'up' ? Math.PI : 0);
        poly(c, [[-s * 0.2, s * 0.24], [s * 0.2, s * 0.24], [0, s * 0.54]], '#dfe6f5');
        c.strokeStyle = '#7b859e'; c.lineWidth = s * 0.04;
        for (var i = 0; i < 3; i++) { var p = ((i / 3 + spin) % 1), w = s * 0.18 * (1 - p); c.beginPath(); c.moveTo(-w, s * (0.27 + 0.24 * p)); c.lineTo(w, s * (0.31 + 0.24 * p)); c.stroke(); }
        c.restore();
        round(c, -s * 0.34, -s * 0.06, s * 0.68, s * 0.34, s * 0.12, '#ffc52e');
        poly(c, [[-s * 0.3, -s * 0.16], [-s * 0.26, -s * 0.5], [-s * 0.07, -s * 0.3]], '#ee7b2b');
        poly(c, [[s * 0.3, -s * 0.16], [s * 0.26, -s * 0.5], [s * 0.07, -s * 0.3]], '#ee7b2b');
        disc(c, 0, -s * 0.13, s * 0.25, '#ff8f3a');
        poly(c, [[-s * 0.23, -s * 0.07], [0, s * 0.14], [s * 0.23, -s * 0.07], [0, -s * 0.03]], '#fff8ee');
        disc(c, -s * 0.1, -s * 0.15, s * 0.038, '#2b1c14'); disc(c, s * 0.1, -s * 0.15, s * 0.038, '#2b1c14'); disc(c, 0, s * 0.03, s * 0.042, '#2b1c14');
        round(c, -s * 0.3, s * 0.16, s * 0.6, s * 0.08, s * 0.04, '#b9780c');
        c.restore();
    }
    function station(c, x, y, w, s, used) {
        c.fillStyle = '#241b42'; c.fillRect(x, y, w, s);
        c.fillStyle = used ? '#4b7f6c' : '#2fbf8f'; c.fillRect(x, y + s - 5, w, 5);
        for (var i = 0; i < 4; i++) { var lx = x + w * (0.12 + i * 0.25); disc(c, lx, y + s * 0.22, s * 0.2, '#ffd86b22'); disc(c, lx, y + s * 0.22, s * 0.07, '#ffd86b'); }
    }
    function emblem(c, w, h) {
        var s = Math.min(w / 5.4, h / 3.2), x0 = w / 2 - s * 2.5, y0 = h / 2 - s * 1.5;
        ['soil', 'sandstone', 'slate'].forEach(function (id, row) { for (var i = 0; i < 5; i++) tile(c, id, row === 0 && i === 2 ? { open: true } : i === (row * 2 + 1) % 5 ? { ore: ['quartz', 'hematite', 'gold'][row] } : {}, x0 + i * s, y0 + row * s, s, row * 7 + i + 3); });
        chip(c, w / 2, y0 + s * 0.55, s * 1.5, 'down', 0);
    }
    root.DrillArt = { LAYER: LAYER, ORE: ORE, tile: tile, ore: ore, chip: chip, station: station, emblem: emblem };
})(this);
