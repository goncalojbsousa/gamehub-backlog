/** Bản vẽ phẳng nhìn từ trên xuống. Đủ để chơi trọn game khi máy không vẽ được 3D. Hình cây: sprites.webp. */
(function (root) {
    'use strict';
    var C = root.GardenCore, D = root.GardenData, CELL = 144, NAMES = Object.keys(D.PLANTS).concat(Object.keys(D.THINGS));
    var GROUND = [{ '.': '#8cc665', s: '#e6cd96' }, { '.': '#a9ca62', s: '#edd6a0' }, { '.': '#cfc268', s: '#f2dca4' }];
    var HEAT = { sun: ['#5b6a9c', '#9aa3b8', '#f3d272', '#ffb52e'], flood: ['#efe9d8', '#a9d6e4', '#5aa9d6', '#2467b0'], salt: ['#efe9d8', '#d9c2ea', '#b588dd', '#7a48b8'], dry: ['#86c06a', '#e6d07a', '#e59a4c', '#c2562f'] };
    function hash(x, y) { var n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); }
    var sheet = new Image(), waiting = []; sheet.onload = function () { waiting.forEach(function (f) { f(); }); waiting = []; }; sheet.src = 'sprites.webp';
    /** Vẽ một hình; row 0 nhìn nghiêng, 1 từ trên xuống. */
    function sprite(c, name, x, y, size, row) { var i = NAMES.indexOf(name); if (i < 0 || !sheet.complete || !sheet.naturalWidth) return; c.drawImage(sheet, i * CELL, row * CELL, CELL, CELL, x - size / 2, y - size / 2, size, size); }
    function round(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }

    /** Vẽ vườn g vào khung [ox, oy] với ô rộng s. o: { heat, season, mark, bad, grid, dots } */
    function paint(c, g, ox, oy, s, o) {
        var p = C.plotOf(g.key), x, y, X = function (i) { return ox + i * s; }, Y = function (i) { return oy + i * s; }, season = o.season === undefined ? 1 : o.season;
        c.save(); round(c, ox - s * .1, oy - s * .1, p.cols * s + s * .2, p.rows * s + s * .28, s * .2); c.fillStyle = '#6f4a30'; c.fill(); round(c, ox - s * .1, oy - s * .1, p.cols * s + s * .2, p.rows * s + s * .2, s * .2); c.fillStyle = '#8a6040'; c.fill();
        for (y = 0; y < p.rows; y++) for (x = 0; x < p.cols; x++) {
            var k = p.map[y][x], t = C.tile(g, x, y), v = hash(x, y); c.fillStyle = k === '~' ? ['#8db4a4', '#4fb0c6', '#5cc4b8'][season] : k === 'p' ? ((x + y) % 2 ? '#eebb95' : '#f6d0ab') : k === '.' ? GROUND[season][p.look === 'sand' ? 's' : '.'] : k === 'G' || k === 'D' ? '#e6dccb' : '#d9cbb4';
            if (o.heat && k !== 'H' && k !== 'W') c.fillStyle = HEAT[o.heat][o.heat === 'sun' ? t.sun : t[o.heat]]; c.fillRect(X(x), Y(y), s + .6, s + .6);
            if (!o.heat && k === '.') { c.globalAlpha = .05 + v * .07; c.fillStyle = v > .5 ? '#fff' : '#37541f'; c.fillRect(X(x), Y(y), s + .6, s + .6); if (season === 0 && t.flood) { c.globalAlpha = .16 + t.flood * .14; c.fillStyle = '#4d9cc4'; c.fillRect(X(x), Y(y), s + .6, s + .6); } if (season === 2 && t.salt) { c.globalAlpha = .1 + t.salt * .12; c.fillStyle = '#fff'; c.fillRect(X(x), Y(y), s + .6, s + .6); } if (t.sun < 2) { c.globalAlpha = (2 - t.sun) * .13; c.fillStyle = '#20304f'; c.fillRect(X(x), Y(y), s + .6, s + .6); } c.globalAlpha = 1; }
            if (k === '~') { c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = Math.max(1, s * .035); c.lineCap = 'round'; for (var w = 0; w < 2; w++) { var a = X(x) + s * (.2 + .3 * w + v * .1), b = Y(y) + s * (.34 + .34 * w); c.beginPath(); c.moveTo(a, b); c.quadraticCurveTo(a + s * .12, b - s * .09, a + s * .24, b); c.stroke(); } }
        }
        if (o.grid !== false) { c.strokeStyle = 'rgba(48,66,30,.16)'; c.lineWidth = 1; for (x = 1; x < p.cols; x++) { c.beginPath(); c.moveTo(X(x), Y(0)); c.lineTo(X(x), Y(p.rows)); c.stroke(); } for (y = 1; y < p.rows; y++) { c.beginPath(); c.moveTo(X(0), Y(y)); c.lineTo(X(p.cols), Y(y)); c.stroke(); } }
        // Mái nhà, tường, cổng, cửa
        for (y = 0; y < p.rows; y++) for (x = 0; x < p.cols; x++) {
            k = p.map[y][x]; if (k === 'W') { c.fillStyle = '#a86f50'; c.fillRect(X(x), Y(y), s + .6, s + .6); c.fillStyle = '#d39a78'; c.fillRect(X(x) + s * .06, Y(y) + s * .06, s * .88, s * .8); }
            if (k === 'D') { c.fillStyle = '#c8503a'; round(c, X(x) + s * .22, Y(y) + s * .3, s * .56, s * .4, s * .06); c.fill(); } if (k === 'G') { c.fillStyle = '#d9914a'; if (p.map[y][x - 1] !== 'G') c.fillRect(X(x), Y(y) + s * .72, s * .16, s * .2); if (p.map[y][x + 1] !== 'G') c.fillRect(X(x) + s * .84, Y(y) + s * .72, s * .16, s * .2); }
            if (k === 'H') { var up = C.ch(p, x, y - 1) !== 'H', n = 1; if (!up && p.look !== 'alley') continue; if (p.look !== 'alley') while (C.ch(p, x, y + n) === 'H') n++; var h = n * s, col = p.look === 'river' ? ['#c9a254', '#b18a40'] : p.look === 'alley' ? [['#f2c98f', '#e0b277'], ['#a9d8d2', '#8fc3bd'], ['#f2b0a8', '#dc978f']][y % 3] : ['#e8694a', '#cf5236']; c.fillStyle = col[0]; c.fillRect(X(x), Y(y), s + .6, h * .5); c.fillStyle = col[1]; c.fillRect(X(x), Y(y) + h * .5, s + .6, h * .5); if (p.look !== 'alley') { c.strokeStyle = 'rgba(90,30,14,.2)'; c.lineWidth = 1; for (var q = 1; q < 5; q++) { c.beginPath(); c.moveTo(X(x) + s * q / 5, Y(y)); c.lineTo(X(x) + s * q / 5, Y(y) + h); c.stroke(); } c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(X(x), Y(y) + h * .5 - s * .03, s + .6, s * .06); } }
        }
        // Đồ sát đất trước, cây sau; tán cây lớn vẽ sau cùng.
        var late = []; C.each(g, function (e, i, j) { var a = X(i) + s / 2, b = Y(j) + s / 2; if (e.m) sprite(c, 'mound', a, b, s * .98, 1); if (e.f) sprite(c, e.f, a, b, s * .98, 1); if (e.u) sprite(c, 'mulch', a, b, s, 1); if (e.p) late.push([D.PLANTS[e.p].group === 'tree' ? 1 : 0, j, i, e]); });
        late.sort(function (m, n) { return m[0] - n[0] || m[1] - n[1] || m[2] - n[2]; }).forEach(function (l) {
            var e = l[3], a = X(l[2]) + s / 2, b = Y(l[1]) + s / 2, big = s * (l[0] ? D.PLANTS[e.p].shade === 2 ? 1.5 : 1.28 : 1), dry = Math.max(0, Math.min(1, (80 - e.h) / 62));
            if (l[0]) { c.globalAlpha = .2; c.fillStyle = '#1d3314'; c.beginPath(); c.ellipse(a + s * .14, b + s * .16, big * .4, big * .38, 0, 0, 7); c.fill(); c.globalAlpha = 1; }
            big *= 1 - dry * .14; if (o.heat) c.globalAlpha = .82; if (dry > .05 && 'filter' in c) c.filter = 'sepia(' + dry.toFixed(2) + ') saturate(' + (1 - dry * .25).toFixed(2) + ')'; sprite(c, e.p, a, b, big, 1); c.filter = 'none'; c.globalAlpha = 1;
        });
        if (o.dots) late.forEach(function (l) { var e = l[3], a = X(l[2]) + s * .82, b = Y(l[1]) + s * .18, r = Math.max(5, s * .13); if (e.h >= C.FINE) return; c.beginPath(); c.arc(a, b, r, 0, 7); c.fillStyle = e.h < 40 ? '#c23a1c' : '#e8912a'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#fff'; c.stroke(); c.fillStyle = '#fff'; c.font = '800 ' + Math.round(r * 1.5) + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('!', a, b + 1); });
        if (o.mark) { c.lineWidth = Math.max(3, s * .07); c.strokeStyle = o.bad ? '#e0482a' : '#fff'; round(c, X(o.mark[0]) + 2, Y(o.mark[1]) + 2, s - 4, s - 4, s * .14); c.stroke(); c.lineWidth = 1.5; c.strokeStyle = 'rgba(23,60,34,.8)'; round(c, X(o.mark[0]) - .5, Y(o.mark[1]) - .5, s + 1, s + 1, s * .17); c.stroke(); }
        c.restore();
    }
    root.GardenPlan = {
        sprite: sprite, names: NAMES, cell: CELL, paint: paint, ready: function (f) { if (sheet.complete && sheet.naturalWidth) f(); else waiting.push(f); },
        /** Bản vẽ trong một thẻ canvas, biết chạm vào ô nào. */
        on: function (canvas) {
            var c = canvas.getContext('2d'), W = 1, H = 1, s = 10, ox = 0, oy = 0, p = null;
            return {
                draw: function (g, o) { var r = Math.min(2, root.devicePixelRatio || 1); W = canvas.clientWidth || 1; H = canvas.clientHeight || 1; if (canvas.width !== Math.round(W * r) || canvas.height !== Math.round(H * r)) { canvas.width = Math.round(W * r); canvas.height = Math.round(H * r); } p = C.plotOf(g.key); var top = o.top || 0, low = o.low || 0; s = Math.floor(Math.min((W - 14) / (p.cols + .24), (H - top - low - 12) / (p.rows + .3))); ox = Math.round((W - s * p.cols) / 2); oy = Math.round(top + (H - top - low - s * p.rows) / 2); c.setTransform(r, 0, 0, r, 0, 0); c.clearRect(0, 0, W, H); paint(c, g, ox, oy, s, o); },
                pick: function (x, y) { if (!p) return null; var i = Math.floor((x - ox) / s), j = Math.floor((y - oy) / s); return i >= 0 && j >= 0 && i < p.cols && j < p.rows ? [i, j] : null; },
                where: function (i, j) { return [ox + (i + .5) * s, oy + (j + .5) * s]; }, size: function () { return s; },
            };
        },
    };
})(this);
