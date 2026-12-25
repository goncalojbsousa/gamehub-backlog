/** Chip Chăm Ruộng Lúa · four close-ups (340 × 250). Root hairs and stomata are to scale; the other two are not and say so. Game9K's own drawing. */
(function (root) {
    'use strict';
    var A = root.RiceArt, TAU = Math.PI * 2, W = 340, H = 250;
    function wrap(v) { return v - Math.floor(v); }
    function bar(c, px, text) { c.fillStyle = 'rgba(31,61,43,.82)'; c.beginPath(); c.roundRect(W - px - 34, H - 40, px + 24, 32, 9); c.fill(); c.fillStyle = '#fff'; c.fillRect(W - px - 22, H - 15, px, 3); c.font = '800 14px Jakarta, sans-serif'; c.textAlign = 'center'; c.fillText(text, W - 22 - px / 2, H - 21); }
    function dot(c, x, y, r, col, line) { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); if (line) { c.lineWidth = 1.2; c.strokeStyle = line; c.stroke(); } }
    // 1 px = 1/340 mm, so 0.18–0.32 mm is 61–109 px.
    function hair(c, t, on) {
        var g = c.createLinearGradient(0, 0, W, 0), rnd = A.seeded(19), i; g.addColorStop(0, '#94694a'); g.addColorStop(1, '#6d4930'); c.fillStyle = g; c.fillRect(0, 0, W, H);
        for (i = 0; i < 34; i++) { c.fillStyle = i % 3 ? '#5a3b27' : '#b98e63'; c.beginPath(); c.ellipse(105 + rnd() * 235, rnd() * H, 6 + rnd() * 13, 5 + rnd() * 9, rnd() * 3, 0, TAU); c.fill(); }
        var len = [70, 96, 84, 109, 61, 92, 78];
        c.fillStyle = '#f7ebc9'; c.strokeStyle = '#a98548'; c.lineWidth = 2;
        len.forEach(function (l, i) { var y = 18 + i * 36, b = Math.sin(i * 2.1) * 13; c.beginPath(); c.moveTo(94, y - 8); c.bezierCurveTo(100 + l * 0.4, y - 5, 94 + l * 0.7, y + b - 5, 94 + l, y + b - 3); c.arc(94 + l, y + b, 4, -1.4, 1.4); c.bezierCurveTo(94 + l * 0.7, y + b + 5, 100 + l * 0.4, y + 6, 94, y + 9); c.fill(); c.stroke(); });
        c.fillStyle = '#f2e0b2'; c.fillRect(0, 0, 95, H); c.strokeStyle = 'rgba(169,133,72,.75)'; c.lineWidth = 1.6;
        for (i = 0; i < 8; i++) { c.beginPath(); c.moveTo(0, i * 36); c.lineTo(95, i * 36); c.stroke(); } [30, 64, 95].forEach(function (x) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); });
        for (i = 0; i < 24; i++) { var k = i % 7, u = wrap(t * (0.1 + 0.07 * on) + i * 0.137), y = 18 + k * 36 + Math.sin(k * 2.1) * 13 * Math.max(0, 1 - u * 2.2); dot(c, 94 + len[k] + 58 - u * (len[k] + 140), y + Math.sin(i) * 3, 4, '#5cc4f3', '#1b6c9b'); }
        if (on > 0.05) for (i = 0; i < 12; i++) { k = i % 7; u = wrap(t * 0.16 + i * 0.21); c.globalAlpha = on; c.fillStyle = ['#ffd23f', '#f2795a', '#b28af0'][i % 3]; c.strokeStyle = 'rgba(40,30,20,.6)'; c.lineWidth = 1; c.beginPath(); c.roundRect(94 + len[k] + 40 - u * (len[k] + 110) - 4, 14 + k * 36 + Math.sin(k * 2.1) * 13 * Math.max(0, 1 - u * 2.2), 8, 8, 2); c.fill(); c.stroke(); c.globalAlpha = 1; }
        bar(c, 68, '0,2 mm'.replace(',', document.documentElement.lang === 'vi' ? ',' : '.'));
    }
    // 2 px = 1 µm: 170 × 125 µm of the lower side of an IR64 leaf, 733 stomata per mm² is 15.6 of them, about 187 µm² each.
    function stoma(c, t, on) {
        c.fillStyle = '#a5d67c'; c.fillRect(0, 0, W, H); var row, i, n = 0;
        for (row = 0; row < 9; row++) { var y = 14 + row * 28; c.fillStyle = row % 3 === 1 ? '#97cc6e' : '#aedd86'; c.fillRect(0, y - 14, W, 28); c.strokeStyle = 'rgba(66,120,50,.5)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(0, y - 14); c.lineTo(W, y - 14); c.stroke(); for (i = 0; i < 6; i++) { c.beginPath(); c.moveTo((i * 64 + row * 23) % (W + 20), y - 14); c.lineTo((i * 64 + row * 23) % (W + 20), y + 14); c.stroke(); } }
        for (row = 0; row < 9; row++) if (row % 3 !== 1 || row === 4) for (i = 0; i < (row === 4 ? 4 : 2); i++) {
            var x = row === 4 ? 45 + i * 84 : 70 + i * 168 + (row * 53) % 80 - 30; y = 14 + row * 28; n++;
            var openW = (1 - on) * (3.6 + Math.sin(t * 1.4 + n) * 0.5) + 0.5;
            c.save(); c.translate(x, y); c.strokeStyle = '#3f7a35'; c.lineWidth = 1.3; c.fillStyle = '#c9ecA2';
            c.beginPath(); c.moveTo(-14, -6); c.lineTo(0, -12.5); c.lineTo(14, -6); c.moveTo(-14, 6); c.lineTo(0, 12.5); c.lineTo(14, 6); c.fill(); c.stroke();
            c.fillStyle = '#24502b'; c.beginPath(); c.ellipse(0, 0, 13, openW, 0, 0, TAU); c.fill();
            [-1, 1].forEach(function (s) { var o = s * (openW + 2); c.fillStyle = '#5da647'; c.beginPath(); c.moveTo(-22, s * 1); c.bezierCurveTo(-22, s * 8, -13, s * 7, -9, o + s * 1.2); c.lineTo(9, o + s * 1.2); c.bezierCurveTo(13, s * 7, 22, s * 8, 22, s * 1); c.bezierCurveTo(15, s * 0.5, 13, o - s * 1.4, 9, o - s * 1.4); c.lineTo(-9, o - s * 1.4); c.bezierCurveTo(-13, o - s * 1.4, -15, s * 0.5, -22, s * 1); c.fill(); c.stroke(); });
            c.restore();
            if (on < 0.6) { var u = wrap(t * 0.32 + n * 0.17); c.globalAlpha = (1 - u) * 0.85 * (1 - on); dot(c, x + Math.sin(n + u * 4) * 5, y - u * 30, 3 + u * 5, '#fff'); u = wrap(t * 0.25 + n * 0.31); c.globalAlpha = (1 - on) * Math.min(1, u * 2); dot(c, x + (1 - u) * 28 * (n % 2 ? 1 : -1), y + (1 - u) * 20, 3.2, '#4b5a63'); c.globalAlpha = 1; }
        }
        bar(c, 100, '50 µm');
    }
    function vessel(c, t, on) {
        c.fillStyle = '#d7ecb4'; c.fillRect(0, 0, W, H); var i, y; c.strokeStyle = 'rgba(80,130,60,.35)'; c.lineWidth = 1.4;
        for (i = 0; i < 9; i++) for (y = 0; y < 7; y++) c.strokeRect(i * 40 - 10, y * 38 + (i % 2) * 19 - 19, 40, 38);
        c.fillStyle = '#cdeefc'; c.strokeStyle = '#2b7ba6'; c.lineWidth = 4; c.fillRect(58, -5, 78, 260); c.strokeRect(58, -5, 78, 260); c.lineWidth = 3; c.strokeStyle = 'rgba(43,123,166,.5)'; for (y = 6; y < H; y += 22) { c.beginPath(); c.ellipse(97, y, 37, 7, 0, 0, Math.PI); c.stroke(); }
        c.fillStyle = '#fff1c4'; c.strokeStyle = '#b8862b'; c.lineWidth = 4; c.fillRect(206, -5, 66, 260); c.strokeRect(206, -5, 66, 260);
        [62, 146, 230].forEach(function (p) { c.lineWidth = 3.4; c.setLineDash([8, 6]); c.beginPath(); c.moveTo(208, p); c.lineTo(271, p); c.stroke(); c.setLineDash([]); });
        c.fillStyle = '#c4df94'; c.lineWidth = 2; c.beginPath(); c.rect(274, 66, 34, 76); c.fill(); c.stroke(); dot(c, 291, 104, 9, '#8d72c9', '#59449a');
        var speed = 0.1 + on * 0.2;
        c.strokeStyle = 'rgba(27,108,155,.55)'; c.lineWidth = 2.4; for (var col = 0; col < 3; col++) { c.beginPath(); for (i = 0; i < 9; i++) c.lineTo(76 + col * 21 + Math.sin(i * 1.9) * 4, H + 14 - ((i + wrap(t * speed * 5)) * 34)); c.stroke(); for (i = 0; i < 9; i++) dot(c, 76 + col * 21 + Math.sin(i * 1.9) * 4, H + 14 - ((i + wrap(t * speed * 5)) * 34), 6, '#54bff0', '#16608c'); }
        for (i = 0; i < 13; i++) { var u = wrap(t * 0.09 + i * 0.077); c.save(); c.translate(219 + (i * 17) % 42, u * 270 - 10); c.rotate(i); c.fillStyle = '#ffbe2e'; c.strokeStyle = '#8c5a00'; c.lineWidth = 1.4; c.beginPath(); for (var k = 0; k < 6; k++) c.lineTo(Math.cos(k * TAU / 6) * 7, Math.sin(k * TAU / 6) * 7); c.closePath(); c.fill(); c.stroke(); c.restore(); }
        var L = document.documentElement.lang === 'vi' ? ['Mạch gỗ: nước', 'Mạch rây: đường'] : ['Xylem: water', 'Phloem: sugar']; c.font = '800 14px Jakarta, sans-serif'; c.textAlign = 'center';
        [[97, L[0], '#1b5f86', 124], [246, L[1], '#8c5a00', 136]].forEach(function (a) { c.fillStyle = 'rgba(255,255,255,.93)'; c.beginPath(); c.roundRect(a[0] - a[3] / 2, 8, a[3], 26, 9); c.fill(); c.fillStyle = a[2]; c.fillText(a[1], a[0], 26); });
    }
    function flower(c, t, on) {
        var g = c.createLinearGradient(0, 0, 0, H), i; g.addColorStop(0, '#cdebf4'); g.addColorStop(1, '#eef6d8'); c.fillStyle = g; c.fillRect(0, 0, W, H);
        var cx = 170, by = 214; c.strokeStyle = '#6c9a3a'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(cx - 70, H + 10); c.quadraticCurveTo(cx - 20, by + 16, cx, by - 6); c.stroke();
        function husk(side) { c.save(); c.translate(cx, by); c.rotate(side * (0.03 + on * 0.36)); c.fillStyle = side < 0 ? '#a9cc55' : '#93bb47'; c.strokeStyle = '#4f7a26'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(side * 58, -24, side * 58, -118, side * 6, -168); c.bezierCurveTo(side * 1, -118, 0, -52, 0, 0); c.fill(); c.stroke(); c.lineWidth = 1.5; c.strokeStyle = 'rgba(79,122,38,.55)'; [0.35, 0.62].forEach(function (k) { c.beginPath(); c.moveTo(side * 4, -10); c.bezierCurveTo(side * 58 * k, -30, side * 58 * k, -112, side * 6, -156); c.stroke(); }); c.restore(); }
        husk(1);
        if (on > 0.02) {
            c.globalAlpha = Math.min(1, on * 1.6);
            for (i = 0; i < 6; i++) { var a = (i - 2.5) * 0.24, len = 66 + on * 76 - Math.abs(i - 2.5) * 6, x = cx + Math.sin(a) * len + Math.sin(t * 1.8 + i) * 2.4 * on, y = by - 12 - Math.cos(a) * len; c.strokeStyle = '#fdfdf0'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(cx, by - 12); c.quadraticCurveTo(cx + Math.sin(a) * len * 0.3, by - 12 - len * 0.62, x, y); c.stroke(); c.save(); c.translate(x, y); c.rotate(a + 0.3 * Math.sin(t * 1.4 + i)); c.fillStyle = '#ffd84a'; c.strokeStyle = '#a87a10'; c.lineWidth = 1.6; c.beginPath(); c.roundRect(-4.5, -4, 9, 27, 4); c.fill(); c.stroke(); c.restore(); }
            [-1, 1].forEach(function (s) { c.strokeStyle = '#ffffff'; c.lineWidth = 3; c.beginPath(); c.moveTo(cx, by - 24); c.quadraticCurveTo(cx + s * 13, by - 44, cx + s * 27, by - 58); c.stroke(); c.lineWidth = 1.7; for (i = 0; i < 9; i++) { var q = i / 8, px = cx + s * (9 + q * 18), py = by - 36 - q * 22; c.beginPath(); c.moveTo(px - 7, py - 3); c.lineTo(px + 7, py + 3); c.moveTo(px - 4, py + 6); c.lineTo(px + 4, py - 6); c.stroke(); } });
            for (i = 0; i < 16; i++) { var u = wrap(t * 0.3 + i * 0.163); dot(c, cx + Math.sin(i * 2.4) * 40 * (1 - u * 0.5), by - 118 + u * 74, 2.3, '#ffe88a', '#a87a10'); }
            c.globalAlpha = 1;
        }
        dot(c, cx, by - 16, 11, '#e7f3a8', '#6c9a3a'); husk(-1);
    }
    var VIEWS = { hair: hair, stoma: stoma, vessel: vessel, flower: flower };
    root.RiceLens = { W: W, H: H, draw: function (c, id, t, on) { c.save(); c.beginPath(); c.rect(0, 0, W, H); c.clip(); VIEWS[id](c, t, on); c.restore(); }, scaled: { hair: true, stoma: true } };
})(window);
