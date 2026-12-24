/** Phòng màu của Chip · hình vẽ bằng canvas: phòng đèn, ống mực, lăng kính (docs/nghiep-vu/133-phong-mau-cua-chip.md). Game9K tự vẽ. */
(function (root) {
    'use strict';
    var C = root.ColorCore, INKED = '#241f3d', TAU = Math.PI * 2;
    var HUE = { light: ['#ff4a4a', '#35d06c', '#5b86ff'], ink: ['#2bb9e6', '#e0489c', '#f3cf2b'] };
    /** Ký hiệu của ba đèn, ba lọ mực: tròn, tam giác, vuông. Nhìn hình cũng biết, không cần nhìn màu. */
    function mark(c, i, x, y, r) { c.beginPath(); if (i === 0) c.arc(x, y, r, 0, TAU); else if (i === 1) { c.moveTo(x, y - r * 1.1); c.lineTo(x + r * 1.1, y + r * 0.85); c.lineTo(x - r * 1.1, y + r * 0.85); c.closePath(); } else c.rect(x - r * 0.9, y - r * 0.9, r * 1.8, r * 1.8); }
    function markSvg(i, color) { var p = ['<circle cx="12" cy="12" r="8.5"/>', '<path d="M12 2.8 21.4 20H2.6z"/>', '<rect x="4" y="4" width="16" height="16" rx="1.5"/>'][i]; return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="' + color + '" stroke="' + INKED + '" stroke-width="2.4" stroke-linejoin="round">' + p + '</svg>'; }
    function box(c, x, y, w, h, r) { c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); }

    // ─── Phòng đèn: ba vệt sáng chồng nhau. Phép vẽ 'lighter' cộng đỏ, lục, lam đúng như luật chơi. ───
    function light(c, v, x, y, w, h, on) {
        var g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#2b2750'); g.addColorStop(0.72, '#1d1a3a'); g.addColorStop(0.721, '#15122b'); g.addColorStop(1, '#100e22'); c.fillStyle = g; c.fillRect(x, y, w, h);
        var cx = x + w / 2, r = Math.min(h * 0.27, w * 0.2), cy = y + h * 0.4, off = r * 0.62, floor = y + h * 0.86, gap = Math.min(w * 0.29, r * 2.3);
        var spot = [[cx - off * 0.92, cy + off * 0.5], [cx, cy - off], [cx + off * 0.92, cy + off * 0.5]], lamp = [[cx - gap, floor], [cx, floor + h * 0.02], [cx + gap, floor]];
        c.fillStyle = '#35305c'; c.strokeStyle = '#4a4478'; c.lineWidth = 2; box(c, cx - r * 2.05, cy - r * 1.85, r * 4.1, r * 3.5, r * 0.18); c.fill(); c.stroke();
        spot.forEach(function (s, i) { var l = lamp[i], power = v[i] / C.MAX * on, k = Math.max(20, r * 0.42); if (!power) return; c.save(); c.globalAlpha = 0.12 + 0.24 * power; c.fillStyle = HUE.light[i]; c.beginPath(); c.moveTo(l[0] - k * 0.4, l[1] - k * 0.6); c.lineTo(s[0] - r * 0.96, s[1] + r * 0.28); c.lineTo(s[0] + r * 0.96, s[1] + r * 0.28); c.lineTo(l[0] + k * 0.4, l[1] - k * 0.6); c.fill(); c.restore(); });
        // Nền đen dưới các vệt đang sáng: chỗ chồng nhau ra đúng tổng của ba đèn, không lẫn màu tường hay tia.
        spot.forEach(function (s, i) { if (!v[i] || !on) return; c.beginPath(); c.arc(s[0], s[1], r, 0, TAU); c.fillStyle = '#000'; c.fill(); });
        c.save(); c.globalCompositeOperation = 'lighter'; spot.forEach(function (s, i) { var a = Math.round(51 * v[i] * on), col = [0, 0, 0]; col[i] = a; if (!a) return; c.fillStyle = 'rgb(' + col.join() + ')'; c.beginPath(); c.arc(s[0], s[1], r, 0, TAU); c.fill(); });
        c.restore(); spot.forEach(function (s) { c.beginPath(); c.arc(s[0], s[1], r, 0, TAU); c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 1.5; c.stroke(); });
        lamp.forEach(function (l, i) {
            var s = spot[i], power = v[i] / C.MAX * on, k = Math.max(20, r * 0.42), a = Math.atan2(s[1] - l[1], s[0] - l[0]) + Math.PI / 2;
            c.save(); c.translate(l[0], l[1]); c.fillStyle = '#6d66a3'; c.fillRect(-3, 0, 6, k * 1.1); c.rotate(a); c.fillStyle = '#d8d3f2'; c.strokeStyle = INKED; c.lineWidth = 2.5; box(c, -k * 0.55, -k * 0.8, k * 1.1, k * 1.35, k * 0.25); c.fill(); c.stroke(); c.fillStyle = power ? '#fff' : '#57507f'; box(c, -k * 0.66, -k * 1.02, k * 1.32, k * 0.34, k * 0.12); c.fill(); c.stroke(); c.rotate(-a); c.fillStyle = HUE.light[i]; mark(c, i, 0, 0, k * 0.25); c.fill(); c.lineWidth = 2; c.stroke(); c.restore();
        });
    }

    // ─── Phòng mực: ống nước trước hộp đèn trắng, ba lọ nhỏ giọt ───
    function ink(c, v, x, y, w, h, on) {
        c.fillStyle = '#e4dfef'; c.fillRect(x, y, w, h); c.fillStyle = '#c9c1dd'; c.fillRect(x, y + h * 0.86, w, h * 0.14);
        var cx = x + w / 2, bw = Math.min(w * 0.5, h * 0.62), top = y + h * 0.36, low = y + h * 0.88, bh = low - top, wide = Math.min(w * 0.94, bw * 1.9);
        c.fillStyle = '#fff'; c.strokeStyle = '#b3a9cd'; c.lineWidth = 3; box(c, cx - wide / 2, y + h * 0.05, wide, h * 0.83, 14); c.fill(); c.stroke();
        var fill = top + bh * 0.16; c.save(); box(c, cx - bw / 2, top, bw, bh, [4, 4, bw * 0.16, bw * 0.16]); c.clip(); c.fillStyle = C.css('ink', v.map(function (n) { return n * on; })); c.fillRect(cx - bw / 2, fill, bw, bh);
        c.fillStyle = 'rgba(255,255,255,.22)'; c.fillRect(cx - bw / 2, fill, bw, Math.max(3, bh * 0.03)); c.restore();
        box(c, cx - bw / 2, top, bw, bh, [4, 4, bw * 0.16, bw * 0.16]); c.strokeStyle = INKED; c.lineWidth = 3; c.stroke(); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(cx - bw * 0.4, fill + bh * 0.12); c.lineTo(cx - bw * 0.4, low - bh * 0.24); c.stroke(); c.lineCap = 'butt';
        [0, 1, 2].forEach(function (i) {
            var px = cx + (i - 1) * bw * 0.32, k = Math.max(7, bw * 0.075), py = y + h * 0.05, len = h * 0.2; c.fillStyle = HUE.ink[i]; c.strokeStyle = INKED; c.lineWidth = 2.5; c.lineJoin = 'round';
            c.beginPath(); c.moveTo(px - k, py); c.lineTo(px + k, py); c.lineTo(px + k, py + len * 0.62); c.lineTo(px + k * 0.32, py + len); c.lineTo(px - k * 0.32, py + len); c.lineTo(px - k, py + len * 0.62); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#fff'; mark(c, i, px, py + len * 0.32, k * 0.55); c.fill(); c.lineWidth = 1.8; c.stroke();
            if (on < 1) for (var n = 0; n < v[i]; n++) { var t = on * 1.5 - n * 0.1 - i * 0.03; if (t <= 0 || t >= 1) continue; var dy = py + len + (fill - py - len) * t * t; c.fillStyle = HUE.ink[i]; c.beginPath(); c.moveTo(px, dy - k * 0.9); c.quadraticCurveTo(px + k * 0.75, dy + k * 0.2, px, dy + k * 0.5); c.quadraticCurveTo(px - k * 0.75, dy + k * 0.2, px, dy - k * 0.9); c.fill(); }
        });
    }
    function scene(c, part, v, x, y, w, h, on) { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); (part === 'ink' ? ink : light)(c, v, x, y, w, h, on); c.restore(); }

    /** Hai đèn lơ, vàng chồng nhau; hoặc hai mực lơ, vàng chồng nhau. */
    function pair(c, part, w, h) {
        var r = Math.min(h * 0.4, w * 0.29), y = h / 2, a = w / 2 - r * 0.55, b = w / 2 + r * 0.55; c.fillStyle = part === 'light' ? '#1d1a3a' : '#fff'; c.fillRect(0, 0, w, h);
        c.save(); c.globalCompositeOperation = part === 'light' ? 'lighter' : 'multiply'; (part === 'light' ? ['rgb(0,140,140)', 'rgb(140,140,0)'] : [C.css('ink', [2, 0, 0]), C.css('ink', [0, 0, 2])]).forEach(function (col, i) { c.fillStyle = col; c.beginPath(); c.arc(i ? b : a, y, r, 0, TAU); c.fill(); }); c.restore();
        c.strokeStyle = part === 'light' ? 'rgba(255,255,255,.4)' : INKED; c.lineWidth = 2; [a, b].forEach(function (x) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); });
    }
    function prism(c, w, h) {
        c.fillStyle = '#1d1a3a'; c.fillRect(0, 0, w, h); var s = Math.min(h * 0.8, w * 0.36), cx = w * 0.42, base = h * 0.9, top = base - s * 0.87, inX = cx - s * 0.25, inY = (top + base) / 2, outX = cx + s * 0.25;
        c.strokeStyle = '#fff'; c.lineWidth = Math.max(4, h * 0.035); c.beginPath(); c.moveTo(0, h * 0.78); c.lineTo(inX, inY); c.stroke();
        var bands = ['#ff3b30', '#ff8a1e', '#ffd92e', '#3fcf5b', '#28b6e8', '#4a62ff', '#8d3bff'], y0 = h * 0.42, y1 = h * 0.96, step = (y1 - y0) / bands.length;
        var g = c.createLinearGradient(0, y0, 0, y1); bands.forEach(function (b, i) { g.addColorStop((i + 0.5) / bands.length, b); }); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.moveTo(inX, inY); c.lineTo(outX, inY - 1); c.lineTo(outX, inY + step * 0.9); c.fill();
        c.fillStyle = g; c.beginPath(); c.moveTo(outX, inY); c.lineTo(w, y0); c.lineTo(w, y1); c.lineTo(outX, inY + step * 0.6); c.fill();
        c.fillStyle = 'rgba(200,220,255,.28)'; c.strokeStyle = '#e9f0ff'; c.lineWidth = 3; c.lineJoin = 'round'; c.beginPath(); c.moveTo(cx, top); c.lineTo(cx + s / 2, base); c.lineTo(cx - s / 2, base); c.closePath(); c.fill(); c.stroke();
    }
    root.ColorArt = { HUE: HUE, INKED: INKED, mark: mark, markSvg: markSvg, scene: scene, pair: pair, prism: prism };
})(this);
