/** Toàn bộ hình của game, vẽ bằng code. Tháp là hình cách điệu tự thiết kế; không logo, không hình của ai khác. */
(function (root) {
    'use strict';
    var P = { ink: '#17224d', cream: '#fff7e8', sand: '#f0c48a', dune: '#dfa468', coral: '#ff7a59', gold: '#ffc53d', teal: '#12a594', glass: '#a9dcec', deep: '#2c5f8f', stone: '#cfc6bb' };
    var SKY = { day: ['#4fa9de', '#a9dcec', '#fdeccb'], dusk: ['#39357f', '#d9618c', '#ffc27a'], night: ['#0b1437', '#22356f', '#5a5aa8'], dawn: ['#34549a', '#a685c4', '#ffc7a0'], lab: ['#0e2748', '#164a69', '#1d6a80'] };
    var LAND = { day: ['#f3cb92', '#e0a768', '#c98a50'], dusk: ['#d98a63', '#b8644f', '#8d4650'], night: ['#3b3f73', '#2c2f5e', '#20234b'], dawn: ['#dba37f', '#b57c70', '#8a5d68'], lab: ['#123a56', '#0f314c', '#0c2740'] };
    function mix(a, b) { return root.TowerCore.mix(a, b); }
    function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
    function box(g, x, y, w, h, r) { g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h); }
    function poly(g, pts, color) { g.fillStyle = color; g.beginPath(); pts.forEach(function (p, i) { if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); }); g.closePath(); g.fill(); }
    function word(g, text, x, y, size, color, align, back) {
        g.font = '800 ' + size + "px Jakarta, system-ui, sans-serif"; g.textAlign = align || 'center'; g.textBaseline = 'middle';
        if (back) { var w = g.measureText(text).width + 14, l = align === 'left' ? x - 7 : align === 'right' ? x - w + 7 : x - w / 2; g.fillStyle = back; box(g, l, y - size * 0.8, w, size * 1.6, size * 0.8); g.fill(); }
        g.fillStyle = color; g.fillText(text, x, y + 1);
    }

    /** Trời, mặt trời hay trăng, mây, phố xa, cồn cát. ground: y của chân trời. */
    function backdrop(g, W, H, mood, ground) {
        var c = SKY[mood], sky = g.createLinearGradient(0, 0, 0, ground); sky.addColorStop(0, c[0]); sky.addColorStop(0.62, c[1]); sky.addColorStop(1, c[2]); g.fillStyle = sky; g.fillRect(0, 0, W, H);
        var i, s = Math.min(W, H);
        if (mood === 'night') { for (i = 0; i < 90; i++) { g.globalAlpha = 0.25 + 0.7 * mix(i, 3); g.fillStyle = '#fff'; g.beginPath(); g.arc(mix(i, 1) * W, mix(i, 2) * ground * 0.8, 0.6 + 1.1 * mix(i, 4), 0, 7); g.fill(); } g.globalAlpha = 1; }
        if (mood === 'lab') { g.strokeStyle = 'rgba(160,220,240,.1)'; g.lineWidth = 1; for (i = 0; i < W; i += 34) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, H); g.stroke(); } for (i = 0; i < H; i += 34) { g.beginPath(); g.moveTo(0, i); g.lineTo(W, i); g.stroke(); } return; }
        var sx = W * 0.8, sy = ground * (mood === 'day' ? 0.24 : mood === 'night' ? 0.2 : 0.78), sr = s * (mood === 'night' ? 0.045 : 0.075);
        var glow = g.createRadialGradient(sx, sy, sr * 0.6, sx, sy, sr * 5); glow.addColorStop(0, mood === 'night' ? 'rgba(220,225,255,.35)' : 'rgba(255,240,200,.7)'); glow.addColorStop(1, 'rgba(255,240,200,0)'); g.fillStyle = glow; g.fillRect(0, 0, W, ground);
        g.fillStyle = mood === 'night' ? '#f3f1ff' : '#fff3cf'; g.beginPath(); g.arc(sx, sy, sr, 0, 7); g.fill(); if (mood === 'night') { g.fillStyle = '#18265c'; g.beginPath(); g.arc(sx + sr * 0.42, sy - sr * 0.2, sr * 0.86, 0, 7); g.fill(); }
        if (mood !== 'night') for (i = 0; i < 5; i++) cloud(g, W * (0.06 + mix(i, 11) * 0.95), ground * (0.1 + 0.5 * mix(i, 12)), s * (0.05 + 0.05 * mix(i, 13)), mood === 'day' ? 'rgba(255,255,255,.75)' : 'rgba(255,225,215,.42)');
        // Phố xa, hai lớp: chỉ là các khối nhà chung chung.
        for (var layer = 0; layer < 2; layer++) {
            g.fillStyle = LAND[mood][layer ? 1 : 0]; g.globalAlpha = layer ? 0.55 : 0.4; var x = -10, n = 0;
            while (x < W + 20) { var w = 12 + 26 * mix(n, 20 + layer), h = ground * (0.03 + (layer ? 0.07 : 0.13) * Math.pow(mix(n, 30 + layer), 2)); box(g, x, ground - h, w, h + 4, [3, 3, 0, 0]); g.fill(); x += w + 2 + 8 * mix(n, 40); n++; }
        }
        g.globalAlpha = 1; var L = LAND[mood], soil = g.createLinearGradient(0, ground, 0, H); soil.addColorStop(0, L[0]); soil.addColorStop(1, L[1]); g.fillStyle = soil; g.fillRect(0, ground, W, H - ground);
        for (i = 0; i < 3; i++) { var y = ground + (H - ground) * (0.14 + i * 0.27); g.fillStyle = L[i % 2 + 1]; g.globalAlpha = 0.32; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(W * 0.3, y - 24 + i * 14, W * 0.55, y + 26, W, y - 8 + i * 6); g.lineTo(W, H); g.lineTo(0, H); g.fill(); } g.globalAlpha = 1;
    }
    function cloud(g, x, y, r, color) { g.fillStyle = color; g.beginPath(); g.arc(x, y, r * 0.55, 0, 7); g.arc(x + r * 0.6, y - r * 0.28, r * 0.66, 0, 7); g.arc(x + r * 1.3, y, r * 0.5, 0, 7); g.rect(x, y - r * 0.05, r * 1.3, r * 0.55); g.fill(); }

    // ─── Tháp ───────────────────────────────────────────────────────────────────────────────────────────────
    /** Mỗi ống: [lệch ngang, bề rộng, đỉnh] theo chiều cao tháp. Ba cánh lùi vào ở các độ cao xen kẽ nhau. */
    var TUBES = [[-0.094, 0.021, 0.13], [0.094, 0.021, 0.18], [-0.077, 0.022, 0.25], [0.077, 0.022, 0.31], [-0.059, 0.023, 0.38], [0.059, 0.023, 0.44], [-0.041, 0.024, 0.51], [0.041, 0.024, 0.565], [-0.023, 0.025, 0.635], [0.023, 0.025, 0.685], [0, 0.03, 0.745]];
    var CORE_TOP = 0.79;
    /**
     * built: phần chiều cao đã xây (0–1, không tính chóp); clad: phần đã ốp kính; spire: chóp đã nâng (0–1); lights: đèn đêm (0–1).
     * H là chiều cao cả tháp gồm chóp, base là y của mặt đất.
     */
    function tower(g, cx, base, H, o) {
        var built = o.built === undefined ? 1 : o.built, clad = o.clad === undefined ? built : o.clad, fat = o.fat || 1, night = o.lights || 0;
        g.fillStyle = 'rgba(23,34,77,.2)'; g.beginPath(); g.ellipse(cx + H * 0.03, base + H * 0.006, H * 0.15 * fat, H * 0.016, 0, 0, 7); g.fill();
        if (built > 0) { poly(g, [[cx - H * 0.125 * fat, base + 2], [cx - H * 0.112 * fat, base - H * 0.02], [cx + H * 0.112 * fat, base - H * 0.02], [cx + H * 0.125 * fat, base + 2]], night ? '#4b5488' : '#e9dcc8'); }
        if (o.spire > 0) {
            var foot = base - H * CORE_TOP, top = foot - H * (1 - CORE_TOP) * o.spire, sw = H * 0.0085 * fat;
            var sg = g.createLinearGradient(cx - sw, 0, cx + sw, 0); sg.addColorStop(0, '#f3f8fc'); sg.addColorStop(1, night ? '#7885bb' : '#7f9db8');
            poly(g, [[cx - sw, foot], [cx - sw * 0.75, foot - (foot - top) * 0.4], [cx - sw * 0.4, foot - (foot - top) * 0.42], [cx - sw * 0.28, foot - (foot - top) * 0.75], [cx, top], [cx + sw * 0.28, foot - (foot - top) * 0.75], [cx + sw * 0.4, foot - (foot - top) * 0.42], [cx + sw * 0.75, foot - (foot - top) * 0.4], [cx + sw, foot]], sg);
            if (night) { g.fillStyle = 'rgba(255,120,110,' + (0.5 + 0.5 * Math.sin((o.t || 0) * 3)) + ')'; g.beginPath(); g.arc(cx, top, Math.max(2, H * 0.005), 0, 7); g.fill(); }
        }
        if (built <= 0) return;
        function tube(dx, w, top, front) {
            var x = cx + (dx - w / 2) * H * fat, wide = w * H * fat, tall = Math.min(top, built) * H, y = base - tall, shine = Math.min(top, clad) * H, whole = built >= top, r = whole ? wide * 0.42 : 1, lit = 0.5 - dx * 4.2;
            // Bê tông trước, kính ốp sau.
            if (shine < tall) { var cg = g.createLinearGradient(x, 0, x + wide, 0); cg.addColorStop(0, '#e4ddd2'); cg.addColorStop(1, '#a79c90'); g.fillStyle = cg; box(g, x, y, wide, tall, [r, r, 0, 0]); g.fill(); g.fillStyle = 'rgba(70,60,70,.28)'; for (var f = base - shine - H * 0.012; f > y + 2; f -= H * 0.012) g.fillRect(x, f, wide, 1); }
            if (shine > 0) {
                var gg = g.createLinearGradient(x, 0, x + wide, 0), a = night ? ['#7f9fe0', '#4763b4', '#2a3a83'] : ['#eefaff', '#8cc7dd', '#3d7ca6']; gg.addColorStop(0, a[lit > 0.62 ? 0 : 1]); gg.addColorStop(0.42, a[1]); gg.addColorStop(1, a[lit < 0.3 ? 2 : lit > 0.62 ? 1 : 2]); g.fillStyle = gg;
                box(g, x, base - shine, wide, shine, [shine >= tall ? r : 0, shine >= tall ? r : 0, 0, 0]); g.fill();
                g.fillStyle = night ? 'rgba(255,255,255,.09)' : 'rgba(255,255,255,.42)'; var lines = wide > 16 ? 4 : 2; for (var l = 1; l <= lines; l++) g.fillRect(x + wide * l / (lines + 1), base - shine + r, 1, shine - r);
                g.fillStyle = night ? 'rgba(8,14,48,.5)' : 'rgba(23,52,94,.5)'; [0.09, 0.21, 0.345, 0.475, 0.6, 0.71].forEach(function (b) { if (b * H < shine - r) g.fillRect(x, base - b * H, wide, Math.max(1.5, H * 0.0075)); });
                if (night) { g.fillStyle = '#ffdf8a'; var step = Math.max(5, H * 0.0125), across = wide > 16 ? 4 : 2; for (var k = 1; k * step < shine - r; k++) for (var q = 0; q < across; q++) { var dice = mix(k * 7 + q, Math.round(dx * 1000) + 5); if (dice < night * 0.72) { g.globalAlpha = 0.5 + 0.5 * mix(k, q + 9); g.fillRect(x + wide * (q + 0.5) / across - 1, base - k * step, Math.max(1.5, wide * 0.09), Math.max(1.5, step * 0.34)); } } g.globalAlpha = 1; }
            }
            if (front) { g.fillStyle = night ? 'rgba(190,205,255,.18)' : 'rgba(255,255,255,.4)'; g.fillRect(x + wide * 0.14, y + r, Math.max(1, wide * 0.09), tall - r); }
        }
        tube(0, 0.018, CORE_TOP, false);
        TUBES.forEach(function (t, i) { tube(t[0], t[1], t[2], i === TUBES.length - 1); });
        if (built < 0.78) crane(g, cx + H * 0.012, base - built * H, H * 0.085, o.t || 0);
    }
    function crane(g, x, y, s, t) {
        g.strokeStyle = '#ffb21f'; g.lineWidth = Math.max(2, s * 0.05); g.lineCap = 'round'; var top = y - s, reach = s * (0.95 + 0.12 * Math.sin(t * 0.5));
        g.beginPath(); g.moveTo(x, y); g.lineTo(x, top); g.moveTo(x - s * 0.4, top); g.lineTo(x + reach, top); g.moveTo(x, top - s * 0.24); g.lineTo(x + reach * 0.8, top); g.moveTo(x, top - s * 0.24); g.lineTo(x - s * 0.36, top); g.moveTo(x, top); g.lineTo(x, top - s * 0.24); g.stroke();
        g.lineWidth = 1; g.beginPath(); g.moveTo(x + reach * 0.75, top); g.lineTo(x + reach * 0.75, top + s * 0.5); g.stroke(); g.fillStyle = P.coral; g.fillRect(x + reach * 0.75 - s * 0.08, top + s * 0.5, s * 0.16, s * 0.1); g.fillStyle = P.ink; g.fillRect(x - s * 0.46, top - s * 0.02, s * 0.14, s * 0.16);
    }
    /** Tháp ở từng thời điểm: đã xong n chặng. */
    var GROW = [[0, 0, 0], [0.02, 0, 0], [0.27, 0.05, 0], [0.45, 0.2, 0], [0.7, 0.42, 0], [0.79, 0.66, 0], [0.79, 0.79, 1]];

    // ─── Người và xe: làm cảnh sống động ────────────────────────────────────────────────────────────────────
    var SKIN = ['#f2c29b', '#c98a5e', '#8d5a3b', '#e8ad82'], VEST = ['#ff7a3d', '#ffc53d', '#12a594', '#ff7a3d'], HAT = ['#ffd23f', '#ffffff', '#ffd23f', '#4fa9de'];
    /** Một người thợ cao s, chân ở (x, y). act: 'walk' | 'wave' | 'dig' | 'note'. dir: 1 nhìn phải, −1 nhìn trái. */
    function worker(g, x, y, s, t, k, act, dir) {
        var step = act === 'walk' ? Math.sin(t * 9 + k) : 0, bob = act === 'walk' ? Math.abs(step) * s * 0.03 : Math.sin(t * 3 + k * 2) * s * 0.012, d = dir || 1, line = function (a, b, c, e) { g.beginPath(); g.moveTo(a, b); g.lineTo(c, e); g.stroke(); };
        g.save(); g.translate(x, y - bob); g.scale(d, 1); g.lineCap = 'round'; g.fillStyle = 'rgba(20,20,50,.2)'; g.beginPath(); g.ellipse(0, bob, s * 0.22, s * 0.045, 0, 0, 7); g.fill();
        g.strokeStyle = '#2b3a78'; g.lineWidth = s * 0.13; line(-s * 0.05, -s * 0.36, -s * 0.05 - step * s * 0.13, -s * 0.04); line(s * 0.05, -s * 0.36, s * 0.05 + step * s * 0.13, -s * 0.04);
        g.fillStyle = VEST[k % 4]; box(g, -s * 0.15, -s * 0.67, s * 0.3, s * 0.34, s * 0.08); g.fill(); g.fillStyle = 'rgba(255,255,255,.85)'; g.fillRect(-s * 0.15, -s * 0.5, s * 0.3, s * 0.05);
        g.strokeStyle = VEST[k % 4]; g.lineWidth = s * 0.09; var swing = Math.sin(t * 6 + k);
        if (act === 'wave') { line(s * 0.13, -s * 0.6, s * (0.26 + 0.05 * swing), -s * 0.86); line(-s * 0.13, -s * 0.6, -s * 0.2, -s * 0.4); } else if (act === 'dig') { line(s * 0.1, -s * 0.58, s * 0.26, -s * (0.44 + 0.06 * swing)); g.strokeStyle = '#7a5a3a'; g.lineWidth = s * 0.05; line(s * 0.14, -s * (0.62 + 0.06 * swing), s * 0.42, -s * (0.14 - 0.1 * swing)); g.fillStyle = '#c9cfdd'; box(g, s * 0.36, -s * (0.2 - 0.1 * swing), s * 0.16, s * 0.13, s * 0.03); g.fill(); }
        else if (act === 'note') { line(s * 0.12, -s * 0.58, s * 0.24, -s * 0.46); g.fillStyle = '#fff'; box(g, s * 0.16, -s * 0.6, s * 0.17, s * 0.21, s * 0.02); g.fill(); g.fillStyle = '#8fb3cc'; g.fillRect(s * 0.19, -s * 0.54, s * 0.11, s * 0.025); g.fillRect(s * 0.19, -s * 0.48, s * 0.08, s * 0.025); } else { line(-s * 0.12, -s * 0.6, -s * 0.16 + step * s * 0.12, -s * 0.38); line(s * 0.12, -s * 0.6, s * 0.16 - step * s * 0.12, -s * 0.38); }
        g.fillStyle = SKIN[(k * 3 + 1) % 4]; g.beginPath(); g.arc(0, -s * 0.8, s * 0.13, 0, 7); g.fill(); g.fillStyle = P.ink; g.beginPath(); g.arc(s * 0.055, -s * 0.79, s * 0.02, 0, 7); g.fill();
        g.fillStyle = HAT[k % 4]; g.beginPath(); g.arc(0, -s * 0.84, s * 0.15, Math.PI, 0); g.fill(); box(g, -s * 0.16, -s * 0.86, s * 0.37, s * 0.045, s * 0.02); g.fill(); g.restore();
    }
    /** Xe ben dài s, bánh ở y. */
    function lorry(g, x, y, s, t, dir, color, night) {
        g.save(); g.translate(x, y + Math.sin(t * 22) * s * 0.006); g.scale(dir, 1); g.fillStyle = 'rgba(20,20,50,.2)'; g.beginPath(); g.ellipse(0, 0, s * 0.55, s * 0.05, 0, 0, 7); g.fill();
        if (night) { var b = g.createLinearGradient(s * 0.5, 0, s * 1.3, 0); b.addColorStop(0, 'rgba(255,236,170,.6)'); b.addColorStop(1, 'rgba(255,236,170,0)'); poly(g, [[s * 0.5, -s * 0.16], [s * 1.3, -s * 0.26], [s * 1.3, 0], [s * 0.5, -s * 0.08]], b); }
        g.fillStyle = P.ink; g.fillRect(-s * 0.48, -s * 0.14, s * 0.96, s * 0.06); poly(g, [[-s * 0.52, -s * 0.38], [s * 0.18, -s * 0.38], [s * 0.12, -s * 0.13], [-s * 0.44, -s * 0.13]], color); g.fillStyle = '#c99257'; g.beginPath(); g.ellipse(-s * 0.17, -s * 0.38, s * 0.28, s * 0.07, 0, Math.PI, 0); g.fill();
        g.fillStyle = color; box(g, s * 0.22, -s * 0.42, s * 0.28, s * 0.31, [s * 0.04, s * 0.08, 2, 2]); g.fill(); g.fillStyle = '#d8f1fa'; box(g, s * 0.32, -s * 0.38, s * 0.15, s * 0.13, s * 0.02); g.fill(); [-0.32, -0.12, 0.36].forEach(function (k) { g.fillStyle = '#20233f'; g.beginPath(); g.arc(s * k, -s * 0.05, s * 0.075, 0, 7); g.fill(); g.fillStyle = '#c9cce0'; g.beginPath(); g.arc(s * k, -s * 0.05, s * 0.03, 0, 7); g.fill(); }); g.restore();
    }
    /** Đi qua đi lại giữa a và b: [x, hướng]. */
    function stroll(t, a, b, speed, from) { var w = b - a, u = ((t * speed + from * w) % (2 * w) + 2 * w) % (2 * w); return u < w ? [a + u, 1] : [b - (u - w), -1]; }
    function birds(g, x, y, w, t, color) { g.strokeStyle = color; g.lineWidth = 2; g.lineCap = 'round'; for (var i = 0; i < 4; i++) { var bx = x + ((t * 16 + i * 26 + (i % 2) * 9) % (w + 80)) - 40, by = y + (i % 2) * 11 + Math.sin(t + i) * 5, f = 3 + 3 * Math.sin(t * 7 + i); g.beginPath(); g.moveTo(bx - 7, by - f); g.quadraticCurveTo(bx - 2, by - 1, bx, by + 1); g.quadraticCurveTo(bx + 2, by - 1, bx + 7, by - f); g.stroke(); } }
    /** Thang nâng chạy dọc thân tháp. */
    function hoist(g, x, foot, tall, s, t) { var k = 0.5 - 0.5 * Math.cos(t * 0.55), y = foot - 6 - (tall - s) * k; g.strokeStyle = 'rgba(23,34,77,.45)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, foot); g.lineTo(x, foot - tall); g.stroke(); g.fillStyle = P.gold; box(g, x - s * 0.5, y - s, s, s, 3); g.fill(); g.fillStyle = '#3a4a86'; g.fillRect(x - s * 0.34, y - s * 0.82, s * 0.68, s * 0.42); g.fillStyle = HAT[0]; g.beginPath(); g.arc(x, y - s * 0.52, s * 0.15, 0, 7); g.fill(); }
    /** Người và xe quanh chân tháp ở màn đầu, sau mỗi chặng và lúc xong. party: cả đội vẫy tay. */
    function crowd(g, v, t, o) {
        var foot = v.y + v.h * 0.88, H = v.h * 0.85, cx = v.x + v.w / 2, s = clamp(v.h * 0.075, 17, 56), side = Math.min(v.w * 0.46, H * 0.5), y = foot + (v.y + v.h - foot) * 0.55, i, p;
        if (!o.night) birds(g, v.x, v.y + v.h * 0.26, v.w, t, 'rgba(23,34,77,.5)'); p = stroll(t, cx - side, cx + side, s * 1.5, 0.3); lorry(g, p[0], y + s * 0.15, s * 2, t, p[1], P.coral, o.night); if (o.built > 0.1 && o.built < 0.78) hoist(g, cx + H * 0.03, foot, H * o.built * 0.86, s * 0.62, t);
        for (i = 0; i < 5; i++) { if (o.party) worker(g, cx + (i - 2) * Math.min(s * 1.4, side * 0.42), y + s * 0.42 + (i % 2) * s * 0.12, s, t, i, 'wave', i > 2 ? -1 : 1); else { p = stroll(t, cx - side * (0.95 - i * 0.12), cx + side * (0.5 + i * 0.1), s * (0.45 + 0.1 * i), i * 0.37); worker(g, p[0], y + s * 0.42 + (i % 3) * s * 0.1, s, t, i, i === 2 ? 'note' : 'walk', p[1]); } }
    }

    // ─── Chặng 1 ────────────────────────────────────────────────────────────────────────────────────────────
    function ground(v, s) { var top = v.y + v.h * 0.2; return { top: top, px: (v.y + v.h - top - 6) / 60, x: function (i) { return v.x + v.w * (0.2 + 0.135 * i); } }; }
    function soil(g, W, H, v, s, words) {
        var G = ground(v, s), i, n = s.piles.length; backdrop(g, W, H, 'day', G.top);
        function edge(depth) { var pts = [[0, G.top + depth(s.piles[0]) * G.px]]; for (i = 0; i < n; i++) { pts.push([G.x(i), G.top + depth(s.piles[i]) * G.px]); } pts.push([W, G.top + depth(s.piles[n - 1]) * G.px]); return pts; }
        function layer(depth, color, foot) { var p = edge(depth); g.fillStyle = color; g.beginPath(); g.moveTo(p[0][0], p[0][1]); for (i = 1; i < p.length; i++) { var a = p[i - 1], b = p[i], m = (a[0] + b[0]) / 2; g.bezierCurveTo(m, a[1], m, b[1], b[0], b[1]); } g.lineTo(W, H); g.lineTo(0, H); g.fill(); if (foot) { g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 2; g.stroke(); } }
        layer(function () { return 0; }, '#f0cd92'); layer(function (p) { return p.sand; }, '#d5905d', 1); layer(function (p) { return p.sand + p.rock; }, '#94606c', 1);
        for (i = 0; i < 420; i++) { var x = mix(i, 51) * W, y = G.top + 4 + mix(i, 52) * (H - G.top), kind = mix(i, 53); g.fillStyle = kind > 0.5 ? 'rgba(255,240,215,.2)' : 'rgba(70,30,50,.16)'; g.beginPath(); g.ellipse(x, y, 1 + 3.4 * kind, 1 + 1.3 * kind, 0, 0, 7); g.fill(); }
        // Nước ngầm nằm nông, vài mét dưới mặt đất.
        g.fillStyle = 'rgba(54,150,196,.17)'; g.fillRect(0, G.top + 2.5 * G.px, W, H); g.strokeStyle = 'rgba(30,110,170,.75)'; g.lineWidth = 2; g.setLineDash([7, 6]); g.beginPath(); g.moveTo(0, G.top + 2.5 * G.px); g.lineTo(W, G.top + 2.5 * G.px); g.stroke(); g.setLineDash([]);
        var edgeX = v.x + 10; for (i = 10; i <= 50; i += 10) { g.fillStyle = 'rgba(23,34,77,.55)'; g.fillRect(v.x, G.top + i * G.px, 7, 2); word(g, words.m(i), edgeX, G.top + i * G.px, 13, P.ink, 'left'); }
        if (v.w > 560) { var lx = v.x + v.w - 96, p = s.piles[n - 1]; [[words.sand, p.sand / 2 + 0.6], [words.rock, p.sand + p.rock / 2], [words.silt, p.sand + p.rock + 12]].forEach(function (a) { word(g, a[0], lx, G.top + a[1] * G.px, 14, P.ink, 'right', 'rgba(255,247,232,.78)'); }); }
    }
    function piles(g, v, s, t, hold, face, words) {
        var G = ground(v, s), wide = clamp(v.w * 0.052, 14, 34), H = v.y + v.h;
        s.piles.forEach(function (p, i) {
            var x = G.x(i), deep = p.d * G.px, now = i === s.at;
            if (deep > 0) {
                g.fillStyle = '#3a2438'; box(g, x - wide / 2 - 2, G.top, wide + 4, deep + 2, [0, 0, 5, 5]); g.fill();
                if (p.done) { var c = g.createLinearGradient(x - wide / 2, 0, x + wide / 2, 0); c.addColorStop(0, '#f1ebe0'); c.addColorStop(1, '#a9a096'); g.fillStyle = c; box(g, x - wide / 2, G.top, wide, deep, [0, 0, 4, 4]); g.fill(); g.strokeStyle = 'rgba(180,82,50,.7)'; g.lineWidth = 1.5; g.beginPath(); [-0.24, 0.24].forEach(function (k) { g.moveTo(x + wide * k, G.top + 4); g.lineTo(x + wide * k, G.top + deep - 6); }); g.stroke(); }
                else { g.strokeStyle = '#ffcf5a'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, G.top - 20); g.lineTo(x, G.top + deep); g.stroke(); g.lineWidth = 2.6; g.strokeStyle = '#e9f0f7'; var spin = hold ? t * 26 : 0; g.beginPath(); for (var y = 0; y < Math.min(deep, 86); y += 3) { var sx = Math.sin(y * 0.32 + spin) * wide * 0.42; if (y) g.lineTo(x + sx, G.top + deep - y); else g.moveTo(x + sx, G.top + deep); } g.stroke(); poly(g, [[x - wide * 0.4, G.top + deep - 4], [x + wide * 0.4, G.top + deep - 4], [x, G.top + deep + 9]], '#ffcf5a'); }
            }
            if (now) { g.strokeStyle = 'rgba(255,255,255,.65)'; g.setLineDash([4, 7]); g.lineWidth = 2; g.beginPath(); g.moveTo(x, G.top + deep + 12); g.lineTo(x, H - 8); g.stroke(); g.setLineDash([]); rig(g, x, G.top, Math.min(v.h * 0.17, v.w * 0.19, 96), t, hold, face); }
        });
        // Đội thợ trên mặt đất và xe chở đất.
        var ws = clamp(v.h * 0.075, 16, 48), now2 = G.x(Math.min(s.at, 4)), pl; pl = stroll(t, v.x + v.w * 0.42, v.x + v.w * 0.8, ws * 1.1, 0.2); if (s.at < 2) { lorry(g, pl[0], G.top + 1, ws * 1.9, t, pl[1], P.teal); } else lorry(g, v.x + v.w * 0.16, G.top + 1, ws * 1.9, 0, 1, P.teal);
        worker(g, now2 + wide * 1.5 + ws * 0.4, G.top, ws, t, 0, hold ? 'wave' : 'note', -1); worker(g, now2 + wide * 1.5 + ws * 1.5, G.top, ws, t, 2, 'dig', -1);
        // Đồng hồ sức bám ở bên phải.
        var cur = s.piles[s.at], grip = cur ? root.TowerCore.gripAt(cur, cur.d) : 100, gx = v.x + v.w - 46, gy = G.top + 34, gh = H - gy - 14, full = 125, at = function (n) { return gy + gh - gh * clamp(n / full, 0, 1); };
        g.fillStyle = 'rgba(23,34,77,.88)'; box(g, gx - 6, gy - 34, 44, gh + 42, 18); g.fill(); g.fillStyle = 'rgba(255,255,255,.18)'; box(g, gx + 4, gy, 24, gh, 12); g.fill();
        g.fillStyle = '#3fd6a4'; g.fillRect(gx + 4, at(107), 24, at(99) - at(107)); g.fillStyle = grip > 108 ? P.coral : P.gold; var y0 = at(grip); g.save(); box(g, gx + 4, gy, 24, gh, 12); g.clip(); g.fillRect(gx + 9, y0, 14, gy + gh - y0); g.restore();
        g.fillStyle = '#fff'; g.fillRect(gx + 1, y0 - 2, 30, 4); word(g, '⚓', gx + 16, gy - 17, 18, '#fff');
    }
    function rig(g, x, y, s, t, hold, face) {
        var shake = hold ? Math.sin(t * 60) * 0.8 : 0; y += shake; g.fillStyle = P.ink; box(g, x - s * 0.95, y - s * 0.16, s * 0.86, s * 0.16, s * 0.08); g.fill(); g.fillStyle = P.gold; box(g, x - s * 0.9, y - s * 0.5, s * 0.72, s * 0.36, s * 0.07); g.fill(); g.fillStyle = '#d8f1fa'; box(g, x - s * 0.88, y - s * 0.84, s * 0.44, s * 0.4, s * 0.07); g.fill();
        if (face && face.complete && face.naturalWidth) g.drawImage(face, x - s * 0.87, y - s * 0.87, s * 0.42, s * 0.45); g.fillStyle = '#e59a12'; box(g, x - s * 0.07, y - s * 1.12, s * 0.14, s * 1.06, 3); g.fill(); g.strokeStyle = P.ink; g.lineWidth = 2; g.beginPath(); g.moveTo(x - s * 0.24, y - s * 0.42); g.lineTo(x, y - s * 0.98); g.stroke();
        if (hold) for (var i = 0; i < 5; i++) { var k = (t * 2.4 + i / 5) % 1; g.fillStyle = 'rgba(240,205,146,' + (1 - k) + ')'; g.beginPath(); g.arc(x + (i - 2) * s * 0.1 * (1 + k * 2), y - k * s * 0.3, s * 0.07 * (1 - k * 0.5), 0, 7); g.fill(); }
    }
    /** Mặt cắt bè móng sau nhiều năm. rust 0–1. */
    function steel(g, W, H, v, on, rust, t) {
        var x = v.x + v.w * 0.1, w = v.w * 0.8, h = Math.min(v.h * 0.5, w * 0.72), y = v.y + (v.h - h) * 0.36, i;
        g.fillStyle = '#94606c'; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(54,150,196,.34)'; g.fillRect(0, 0, W, H); for (i = 0; i < 160; i++) { g.fillStyle = 'rgba(255,240,215,.13)'; g.beginPath(); g.ellipse(mix(i, 71) * W, mix(i, 72) * H, 2 + 6 * mix(i, 73), 2 + 3 * mix(i, 74), 0, 0, 7); g.fill(); }
        var c = g.createLinearGradient(0, y, 0, y + h); c.addColorStop(0, '#ded7cb'); c.addColorStop(1, '#b9b0a4'); g.fillStyle = 'rgba(23,34,77,.3)'; box(g, x, y + 8, w, h, 16); g.fill(); g.fillStyle = c; box(g, x, y, w, h, 16); g.fill(); for (i = 0; i < 90; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,255,.3)' : 'rgba(90,80,80,.18)'; g.beginPath(); g.arc(x + 8 + mix(i, 75) * (w - 16), y + 8 + mix(i, 76) * (h - 16), 1.5 + 4 * mix(i, 77), 0, 7); g.fill(); }
        var r = Math.round, tone = 'rgb(' + r(116 + 66 * rust) + ',' + r(138 - 58 * rust) + ',' + r(168 - 126 * rust) + ')';
        [0.3, 0.68].forEach(function (k, row) { var by = y + h * k, th = h * 0.11; g.fillStyle = tone; box(g, x + 10, by, w - 20, th, th / 2); g.fill(); g.fillStyle = 'rgba(255,255,255,' + (0.45 * (1 - rust)) + ')'; g.fillRect(x + 20, by + th * 0.2, w - 40, th * 0.16); g.fillStyle = 'rgba(40,25,30,.25)'; for (i = 0; i < 16; i++) g.fillRect(x + 22 + i * (w - 44) / 16, by, 3, th); for (i = 0; i < rust * 46; i++) { g.fillStyle = i % 3 ? '#a8431f' : '#d9742e'; g.beginPath(); g.arc(x + 16 + mix(i, 80 + row) * (w - 32), by + mix(i, 82 + row) * th, 2 + 4.5 * mix(i, 84), 0, 7); g.fill(); } });
        // Lưới dẫn điện dưới bè và dòng điện đi lên cốt thép.
        var my = y + h + Math.max(24, v.h * 0.09); g.strokeStyle = on ? '#ffe28a' : '#8f93ad'; g.lineWidth = 5; g.beginPath(); g.moveTo(x + 8, my); g.lineTo(x + w - 8, my); g.stroke(); for (i = 0; i <= 12; i++) { g.fillStyle = on ? '#fff3c4' : '#b6b9cc'; g.beginPath(); g.arc(x + 12 + i * (w - 24) / 12, my, 5, 0, 7); g.fill(); }
        if (on) for (i = 0; i < 18; i++) { var u = (t * 0.55 + mix(i, 90)) % 1, px = x + 20 + mix(i, 91) * (w - 40), py = my - u * (my - y - h * 0.74); g.globalAlpha = Math.sin(u * Math.PI); word(g, '⚡', px, py, 15, '#ffd84d'); } g.globalAlpha = 1;
        for (i = 0; i < 16; i++) { var d = (t * 0.07 + mix(i, 95)) % 1, qx = x + mix(i, 96) * w, qy = v.y + v.h - d * (v.y + v.h - my - 10); g.fillStyle = 'rgba(190,232,248,.8)'; box(g, qx, qy, 7, 7, 2); g.fill(); }
        return { y: my + 26 };
    }

    // ─── Chặng 2: ba cánh nhìn chéo từ trên ─────────────────────────────────────────────────────────────────
    var DIRS = [[0, -1], [-0.866, 0.5], [0.866, 0.5]];
    function layout2(v) { var s = Math.min(v.w * 0.34, v.h * 0.33, 190); return { x: v.x + v.w / 2, y: v.y + v.h * 0.6, s: s }; }
    function arm(L, k, far, half) { var d = DIRS[k], n = [-d[1], d[0]], pts = [], r = half; function at(a, b) { return [L.x + (d[0] * a + n[0] * b) * L.s, L.y + (d[1] * a + n[1] * b) * L.s * 0.64]; } pts.push(at(0.16, -r)); pts.push(at(far - 0.1, -r)); pts.push(at(far, -r * 0.45)); pts.push(at(far, r * 0.45)); pts.push(at(far - 0.1, r)); pts.push(at(0.16, r)); return pts; }
    function hexa(L, r) { var pts = []; for (var i = 0; i < 6; i++) { var a = Math.PI / 6 + i * Math.PI / 3; pts.push([L.x + Math.cos(a) * r * L.s, L.y + Math.sin(a) * r * L.s * 0.64]); } return pts; }
    function prism(g, pts, tall, top, side, floorGap) {
        var n = pts.length, i, faces = [], cx = 0; pts.forEach(function (p) { cx += p[0] / n; });
        var area = 0; for (i = 0; i < n; i++) { var a = pts[i], b = pts[(i + 1) % n]; area += a[0] * b[1] - b[0] * a[1]; }
        for (i = 0; i < n; i++) { a = pts[i]; b = pts[(i + 1) % n]; var nx = (b[1] - a[1]) * (area > 0 ? 1 : -1), ny = -(b[0] - a[0]) * (area > 0 ? 1 : -1), len = Math.hypot(nx, ny) || 1; if (ny > 0) faces.push([a, b, nx / len]); }
        faces.forEach(function (f) { var a = f[0], b = f[1]; poly(g, [a, b, [b[0], b[1] - tall], [a[0], a[1] - tall]], side[f[2] < -0.25 ? 0 : f[2] > 0.25 ? 2 : 1]); g.strokeStyle = 'rgba(255,255,255,.34)'; g.lineWidth = 1; g.beginPath(); for (var z = floorGap; z < tall - 1; z += floorGap) { g.moveTo(a[0], a[1] - z); g.lineTo(b[0], b[1] - z); } g.stroke();
            // Cửa kính từng tầng, vài ô sáng đèn.
            var span = Math.hypot(b[0] - a[0], b[1] - a[1]), cols = Math.floor(span / 13); if (floorGap > 5) for (var r = 0; (r + 1) * floorGap <= tall; r++) for (var c = 0; c < cols; c++) { var u = (c + 0.28) / cols, u2 = (c + 0.72) / cols, y0 = -r * floorGap - floorGap * 0.24, y1 = -r * floorGap - floorGap * 0.76, lx = a[0] + (b[0] - a[0]) * u, rx = a[0] + (b[0] - a[0]) * u2, ly = a[1] + (b[1] - a[1]) * u, ry = a[1] + (b[1] - a[1]) * u2; poly(g, [[lx, ly + y0], [rx, ry + y0], [rx, ry + y1], [lx, ly + y1]], mix(c + r * 5, 77) > 0.8 ? '#ffe08a' : 'rgba(16,52,96,.34)'); } });
        poly(g, pts.map(function (p) { return [p[0], p[1] - tall]; }), top);
    }
    function wings(g, v, s, t, shown, hot) {
        var L = layout2(v), unit = Math.min(L.s * 0.05, v.h * 0.0165), order = [0, 1, 2]; g.fillStyle = 'rgba(60,30,50,.2)'; g.beginPath(); g.ellipse(L.x + 6, L.y + 10, L.s * 1.24, L.s * 0.72, 0, 0, 7); g.fill();
        crane(g, L.x - L.s * 1.18, L.y - L.s * 0.3, L.s * 1.25, t); poly(g, hexa(L, 1.16), '#e9dcc8'); [[1.2, 0.42], [1.34, 0.28], [-1.22, 0.4]].forEach(function (c) { var x = L.x + c[0] * L.s, y = L.y + c[1] * L.s, r = L.s * 0.075; poly(g, [[x - r, y], [x, y - r * 2.4], [x + r, y]], P.coral); poly(g, [[x - r * 0.62, y - r * 0.9], [x - r * 0.34, y - r * 1.6], [x + r * 0.34, y - r * 1.6], [x + r * 0.62, y - r * 0.9]], '#fff'); }); var tops = [];
        function wing(k) { var tall = 8 + shown[k] * unit * 2, light = hot === k; prism(g, arm(L, k, 1, 0.225), tall, light ? '#ffe9a6' : ['#d8f3fb', '#c6ecf8', '#c6ecf8'][k], light ? ['#ffd45c', '#f7bf3a', '#dfa11f'] : ['#8fcfe4', '#5fa9cc', '#3b7fab'], unit * 2); var p = [L.x + DIRS[k][0] * L.s * 0.66, L.y + DIRS[k][1] * L.s * 0.64 * 0.66 - tall]; tops[k] = p; }
        wing(order[0]); prism(g, hexa(L, 0.3), 20 + Math.max(shown[0], shown[1], shown[2], 2) * unit * 2, '#fff3d6', ['#e4ddd2', '#cbbfb0', '#a79c90'], unit * 2); wing(1); wing(2);
        // Cần cẩu thả khối mới xuống cánh vừa chọn.
        if (s.drop && s.drop.k < 1) { var q = s.drop.k, tp = tops[s.drop.wing], bs = L.s * 0.2, by = tp[1] - (1 - q * q) * L.s * 1.1 - bs * 0.3; g.strokeStyle = 'rgba(23,34,77,.7)'; g.lineWidth = 2; g.beginPath(); g.moveTo(tp[0], v.y); g.lineTo(tp[0], by - bs * 0.5); g.stroke(); prism(g, [[tp[0] - bs, by], [tp[0], by - bs * 0.5], [tp[0] + bs, by], [tp[0], by + bs * 0.5]], bs * 0.7, '#ffe9a6', ['#ffd45c', '#f7bf3a', '#dfa11f'], 99); }
        var ws = clamp(L.s * 0.25, 17, 48), pw = stroll(t, L.x - L.s * 0.9, L.x + L.s * 0.9, ws * 0.7, 0.4); worker(g, L.x - L.s * 1.04, L.y + L.s * 0.3, ws, t, 1, 'wave', 1); worker(g, L.x + L.s * 1.08, L.y + L.s * 0.24, ws, t, 0, 'note', -1); worker(g, pw[0], L.y + L.s * 0.92, ws, t, 2, 'walk', pw[1]); if (v.h > 300) { var tr = stroll(t, L.x - v.w * 0.36, L.x + v.w * 0.36, ws * 1.4, 0.8); lorry(g, tr[0], L.y + L.s * 1.16, ws * 2.1, t, tr[1], P.coral); }
        tops.forEach(function (p, k) { word(g, String(s.load[k]), p[0], p[1], 19, P.ink, 'center', 'rgba(255,255,255,.86)'); });
        return tops;
    }
    /** Chạm vào đâu thì là cánh nào. */
    function wingAt(v, x, y) { var L = layout2(v), dx = x - L.x, dy = (y - L.y) / 0.64; if (dx < 0 && dy > -Math.abs(dx) * 1.2) return 1; if (dx > 0 && dy > -Math.abs(dx) * 1.2) return 2; return 0; }
    function level(g, x, y, r, off) {
        g.fillStyle = 'rgba(23,34,77,.9)'; g.beginPath(); g.arc(x, y, r + 6, 0, 7); g.fill(); g.fillStyle = '#d9f5b0'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.strokeStyle = 'rgba(23,34,77,.55)'; g.lineWidth = 2; [0.32, 0.68].forEach(function (k) { g.beginPath(); g.arc(x, y, r * k, 0, 7); g.stroke(); });
        // Bọt nước nổi về phía nhẹ hơn, như thước thuỷ thật.
        var d = Math.hypot(off[0], off[1]) || 1, m = Math.min(1, d / 9) * r * 0.8, bx = x - off[0] / d * m, by = y - off[1] / d * m; g.fillStyle = 'rgba(255,255,255,.92)'; g.beginPath(); g.arc(bx, by, r * 0.22, 0, 7); g.fill(); g.strokeStyle = '#4d9a2a'; g.stroke();
    }

    // ─── Chặng 3: hầm gió ───────────────────────────────────────────────────────────────────────────────────
    function tunnel(v) { var tall = v.h - (v.h < 200 ? 10 : 22), seg = tall * (v.h < 200 ? 0.95 : 0.88) / 5; return { x: v.x + v.w / 2, foot: v.y + v.h - (v.h < 200 ? 6 : 14), seg: seg, top: tall - seg * 5, unit: Math.min(v.w * (seg < 47 ? 0.042 : 0.058), 25) }; }
    /** lean: độ lắc tức thời, −1…1 nhân mét; trả vị trí từng đoạn để đặt nút. */
    function windTower(g, v, s, off, t, U) {
        var T = tunnel(v), rows = [], i, u = U / 240;
        function dx(y) { var k = clamp((T.foot - y) / (T.foot - v.y), 0, 1); return off * Math.pow(k, 1.6); }
        // Dòng khí: đi vòng qua tháp rồi thành xoáy phía sau, đoạn nào đang rung thì xoáy lớn.
        for (i = 0; i < 5; i++) {
            var w = s.w[i], mid = T.foot - T.seg * (i + 0.5), half = w * T.unit * 0.5, d = (U - 27 * w) / 15, stir = Math.exp(-d * d) * (s.shape === 'square' ? 1 : 0.6);
            for (var l = -1; l <= 1; l++) {
                var y0 = mid + l * T.seg * 0.3; g.strokeStyle = 'rgba(150,226,244,' + (0.16 + 0.5 * u) + ')'; g.lineWidth = 2; g.lineCap = 'round'; g.setLineDash([26, 20]); g.lineDashOffset = -t * (30 + 330 * u) - i * 13 - l * 31;
                g.beginPath(); g.moveTo(v.x, y0); g.lineTo(T.x - half - 26, y0); g.stroke(); g.beginPath();
                for (var x = T.x + half + 6; x < v.x + v.w; x += 9) { var q = (x - T.x - half) / 60, yy = y0 + Math.sin(q * 2.6 - t * 7) * T.seg * (0.07 + 0.36 * stir) * Math.min(1, q); if (x === T.x + half + 6) g.moveTo(x, yy); else g.lineTo(x, yy); } g.stroke(); g.setLineDash([]);
            }
        }
        g.fillStyle = '#0a1c33'; g.fillRect(v.x, T.foot, v.w, 16); g.fillStyle = 'rgba(160,220,240,.4)'; g.fillRect(v.x, T.foot, v.w, 2);
        for (i = 0; i < 5; i++) {
            var bottom = T.foot - T.seg * i, up = bottom - T.seg, wide = s.w[i] * T.unit, a = dx(bottom), b = dx(up), x0 = T.x, dd = (U - 27 * s.w[i]) / 15, hot = Math.exp(-dd * dd) * Math.min(1, u * 3);
            if (s.shape === 'square') { poly(g, [[x0 - wide / 2 + a, bottom], [x0 + wide * 0.18 + a, bottom], [x0 + wide * 0.18 + b, up], [x0 - wide / 2 + b, up]], '#f1d9b4'); poly(g, [[x0 + wide * 0.18 + a, bottom], [x0 + wide / 2 + a, bottom], [x0 + wide / 2 + b, up], [x0 + wide * 0.18 + b, up]], '#c79a72'); }
            else { [[-0.5, -0.2, '#d6f2fa'], [0.2, 0.5, '#4588b0'], [-0.22, 0.22, '#8fd0e6']].forEach(function (c) { g.fillStyle = c[2]; g.beginPath(); g.moveTo(x0 + wide * c[0] + a, bottom); g.lineTo(x0 + wide * c[1] + a, bottom); g.lineTo(x0 + wide * c[1] + b, up + 4); g.quadraticCurveTo(x0 + wide * (c[0] + c[1]) / 2 + b, up - 5, x0 + wide * c[0] + b, up + 4); g.fill(); }); }
            g.strokeStyle = 'rgba(23,34,77,.3)'; g.lineWidth = 1; g.beginPath(); for (var z = 1; z < 5; z++) { var yy2 = bottom - T.seg * z / 5, e = dx(yy2); g.moveTo(x0 - wide / 2 + e, yy2); g.lineTo(x0 + wide / 2 + e, yy2); } g.stroke();
            if (hot > 0.25) { g.strokeStyle = 'rgba(255,122,89,' + hot + ')'; g.lineWidth = 4; g.beginPath(); g.moveTo(x0 - wide / 2 + a, bottom); g.lineTo(x0 - wide / 2 + b, up); g.moveTo(x0 + wide / 2 + a, bottom); g.lineTo(x0 + wide / 2 + b, up); g.stroke(); }
            rows.push({ y: (bottom + up) / 2, half: 8 * T.unit / 2, tight: T.seg < 47 });
        }
        var tip = T.foot - T.seg * 5, o1 = dx(tip), o2 = dx(tip - T.top); g.strokeStyle = '#f3f8fc'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(T.x + o1, tip); g.lineTo(T.x + o2, tip - T.top); g.stroke();
        // Quạt gió lớn và hai kỹ sư ghi số.
        if (v.w > 500 && T.seg >= 47) { var fx = v.x + 58, fy = v.y + v.h * 0.45, fr = Math.min(50, v.h * 0.16); g.fillStyle = '#0a1c33'; g.fillRect(fx - 5, fy, 10, T.foot - fy); g.beginPath(); g.arc(fx, fy, fr + 7, 0, 7); g.fill(); g.fillStyle = '#1f5673'; g.beginPath(); g.arc(fx, fy, fr, 0, 7); g.fill(); g.fillStyle = '#d8f1fa'; for (i = 0; i < 5; i++) { g.save(); g.translate(fx, fy); g.rotate(t * (1 + 11 * u) + i * Math.PI * 0.4); g.beginPath(); g.ellipse(fr * 0.5, 0, fr * 0.44, fr * 0.15, 0.35, 0, 7); g.fill(); g.restore(); } g.fillStyle = P.gold; g.beginPath(); g.arc(fx, fy, fr * 0.18, 0, 7); g.fill(); }
        if (T.seg >= 47) { var ls = clamp(v.h * 0.11, 28, 66), lx2 = v.w > 500 ? v.w * 0.3 : v.w * 0.1; worker(g, T.x + (v.w > 500 ? 1 : 0) * v.w * 0.34 + (v.w > 500 ? 0 : v.w * 0.43), T.foot, ls, t, 1, 'note', -1); worker(g, v.w > 500 ? T.x - lx2 : v.x + v.w * 0.06, T.foot, ls, t, 0, u > 0.7 ? 'wave' : 'note', 1); }
        return rows;
    }
    function swayChart(g, w, h, s, U, words) {
        var C = root.TowerCore, l = 6, b = h - 16, top = 5.2; g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(18,165,148,.16)'; var safe = b - (b - 6) * 1.5 / top; g.fillRect(0, safe, w, b - safe); g.strokeStyle = 'rgba(23,34,77,.25)'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, b); g.lineTo(w, b); g.stroke();
        g.beginPath(); g.moveTo(l, b); for (var u = 0; u <= 240; u += 4) g.lineTo(l + (w - 2 * l) * u / 240, b - (b - 6) * Math.min(1, C.sway(s, u) / top)); g.strokeStyle = P.coral; g.lineWidth = 3; g.lineJoin = 'round'; g.stroke(); g.lineTo(w - l, b); g.fillStyle = 'rgba(255,122,89,.18)'; g.fill();
        var x = l + (w - 2 * l) * U / 240; g.strokeStyle = P.ink; g.lineWidth = 2; g.beginPath(); g.moveTo(x, 4); g.lineTo(x, b); g.stroke(); g.fillStyle = P.ink; g.beginPath(); g.arc(x, b - (b - 6) * Math.min(1, C.sway(s, U) / top), 5, 0, 7); g.fill();
        [0, 120, 240].forEach(function (n) { word(g, words.kmh(n), n === 0 ? l : n === 240 ? w - l : w / 2, h - 7, 11.5, '#5b5a80', n === 0 ? 'left' : n === 240 ? 'right' : 'center'); });
    }

    // ─── Chặng 4: bơm bê tông ───────────────────────────────────────────────────────────────────────────────
    function pumpView(v) { return { x: v.x + v.w * 0.36, foot: v.y + v.h - v.h * 0.1, tall: v.h * 0.76 }; }
    function pumpStill(g, W, H, v, top, words) {
        var V = pumpView(v); backdrop(g, W, H, 'dusk', V.foot); tower(g, V.x, V.foot, V.tall / 0.79, { built: 0.745, clad: 0.3, fat: 1.25, t: 0 });
        for (var m = 100; m <= top; m += 100) { var y = V.foot - V.tall * m / top * 0.94; g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(v.x + 2, y, 8, 2); word(g, words.m(m), v.x + 14, y, 13, '#fff', 'left'); }
    }
    function pumpLive(g, v, s, b, t, hold) {
        var V = pumpView(v), px = V.x + V.tall * 0.012, full = V.tall * 0.94, h = full * s.h / s.top, i;
        g.strokeStyle = 'rgba(23,34,77,.75)'; g.lineWidth = 11; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(px - v.w * 0.2, V.foot - 9); g.lineTo(px, V.foot - 9); g.lineTo(px, V.foot - full); g.stroke();
        g.strokeStyle = s.ok ? '#7df0c4' : P.gold; g.lineWidth = 6; g.beginPath(); g.moveTo(px - v.w * 0.2, V.foot - 9); g.lineTo(px, V.foot - 9); g.lineTo(px, V.foot - Math.max(9, h)); g.stroke();
        g.fillStyle = 'rgba(255,255,255,.75)'; for (i = 0; i < 9; i++) { var k = ((t * (hold ? 0.7 : 0.25) + i / 9) % 1) * h; if (k > 9) { g.beginPath(); g.arc(px, V.foot - k, 2.4, 0, 7); g.fill(); } }
        g.fillStyle = '#fff'; g.beginPath(); g.arc(px, V.foot - Math.max(9, h), 7, 0, 7); g.fill(); word(g, TowerText.t('m', { n: Math.round(s.h) }), px + 14, V.foot - Math.max(14, h), 17, P.ink, 'left', 'rgba(255,255,255,.92)');
        var sx = px - v.w * 0.2, q = Math.min(54, v.w * 0.12), j = hold ? Math.sin(t * 40) : 0; g.fillStyle = P.ink; g.beginPath(); g.arc(sx - q * 0.35, V.foot, q * 0.16, 0, 7); g.arc(sx + q * 0.35, V.foot, q * 0.16, 0, 7); g.fill(); g.fillStyle = P.coral; box(g, sx - q * 0.65, V.foot - q * 0.68 + j, q * 1.3, q * 0.58, 7); g.fill(); g.fillStyle = '#ffe1d4'; box(g, sx - q * 0.5, V.foot - q * 0.56 + j, q * 0.4, q * 0.24, 4); g.fill();
        var ws = clamp(v.h * 0.078, 17, 52), pw = stroll(t, V.x + v.w * 0.06, V.x + v.w * 0.32, ws * 0.8, 0.1); hoist(g, V.x - V.tall * 0.03, V.foot, V.tall * 0.72, ws * 0.6, t); worker(g, sx - q * 1.05, V.foot + 6, ws, t, 1, hold ? 'wave' : 'note', 1); worker(g, pw[0], V.foot + 9, ws, t, 2, 'walk', pw[1]); worker(g, V.x + v.w * 0.17, V.foot + 5, ws, t, 0, 'dig', -1); birds(g, v.x, v.y + v.h * 0.2, v.w * 0.75, t, 'rgba(255,240,235,.75)');
        // Đồng hồ áp lực: vùng xanh đi lên theo độ cao.
        var gx = v.x + v.w - Math.max(74, v.w * 0.16), gw = 46, gy = v.y + 8, gh = v.h - 20, at = function (p) { return gy + gh - 10 - (gh - 20) * clamp(p, 0, 1); }; g.fillStyle = 'rgba(23,34,77,.9)'; box(g, gx - 8, gy, gw + 16, gh, 24); g.fill(); var gr = g.createLinearGradient(0, gy, 0, gy + gh); gr.addColorStop(0, '#ff7a59'); gr.addColorStop(0.5, '#6d74a8'); gr.addColorStop(1, '#4a8fd6'); g.globalAlpha = 0.45; g.fillStyle = gr; box(g, gx, at(1), gw, at(0) - at(1), 16); g.fill(); g.globalAlpha = 1;
        g.fillStyle = '#3fd6a4'; box(g, gx, at(b.mid + b.half), gw, at(b.mid - b.half) - at(b.mid + b.half), 9); g.fill(); var y = at(s.p); poly(g, [[gx - 14, y - 11], [gx + 6, y], [gx - 14, y + 11]], s.ok ? '#fff' : P.gold); g.fillStyle = s.ok ? '#fff' : P.gold; box(g, gx + 2, y - 3, gw - 4, 6, 3); g.fill();
    }

    // ─── Chặng 5: trộn đá ───────────────────────────────────────────────────────────────────────────────────
    function heatStill(g, W, H, v, night) {
        var y = v.y + v.h * 0.8; backdrop(g, W, H, night ? 'night' : 'day', y); tower(g, v.x + v.w * 0.84, y, v.h * 0.95, { built: 0.72, clad: 0.5, lights: night ? 0.7 : 0, t: 0 });
        g.fillStyle = night ? '#2a2d59' : '#8c7a72'; g.fillRect(0, y + v.h * 0.07, W, v.h * 0.09); g.fillStyle = 'rgba(255,255,255,.55)'; for (var x = 0; x < W; x += 46) g.fillRect(x, y + v.h * 0.112, 24, 3);
        var s = Math.min(v.h * 0.5, v.w * 0.34), sx = v.x + v.w * 0.2; g.fillStyle = night ? '#6c76ad' : '#e9e2d8'; box(g, sx - s * 0.36, y - s, s * 0.3, s * 0.72, [s * 0.12, s * 0.12, 2, 2]); g.fill(); g.fillStyle = night ? '#59639c' : '#cfc3b4'; box(g, sx - s * 0.02, y - s * 0.88, s * 0.3, s * 0.6, [s * 0.12, s * 0.12, 2, 2]); g.fill(); g.strokeStyle = P.ink; g.lineWidth = 4; g.beginPath(); [-0.33, -0.09, 0.01, 0.25].forEach(function (k) { g.moveTo(sx + s * k, y - s * 0.3); g.lineTo(sx + s * k, y); }); g.stroke();
    }
    function cube(g, x, y, s) { g.fillStyle = '#d9f6ff'; box(g, x - s / 2, y - s / 2, s, s, s * 0.22); g.fill(); g.fillStyle = 'rgba(255,255,255,.95)'; box(g, x - s * 0.32, y - s * 0.32, s * 0.28, s * 0.28, s * 0.1); g.fill(); g.strokeStyle = '#6cb8d8'; g.lineWidth = 1.5; box(g, x - s / 2, y - s / 2, s, s, s * 0.22); g.stroke(); }
    /** go: 0–1 quãng đường của xe; temp: nhiệt độ hiện trên nhiệt kế (null khi chưa chạy). */
    function heatLive(g, v, s, go, temp, t, face, words) {
        var y = v.y + v.h * 0.8 + v.h * 0.1, q = Math.min(v.h * 0.26, v.w * 0.22, 120), x = v.x + v.w * (0.26 + 0.52 * go), i, bump = go > 0 && go < 1 ? Math.sin(t * 24) * 1.2 : 0;
        if (go === 0) for (i = 0; i < Math.round(s.ice / 5); i++) cube(g, v.x + v.w * 0.2 - 44 + (i % 7) * 15 + (Math.floor(i / 7) % 2) * 7, v.y + v.h * 0.8 - 6 - Math.floor(i / 7) * 14, 15);
        g.fillStyle = 'rgba(20,20,50,.25)'; g.beginPath(); g.ellipse(x, y + q * 0.1, q * 0.85, q * 0.09, 0, 0, 7); g.fill(); y += bump; g.fillStyle = P.ink; box(g, x - q * 0.78, y - q * 0.2, q * 1.5, q * 0.14, 4); g.fill();
        g.save(); g.translate(x - q * 0.2, y - q * 0.52); g.rotate(-0.14); g.fillStyle = '#fff3d6'; g.beginPath(); g.ellipse(0, 0, q * 0.56, q * 0.33, 0, 0, 7); g.fill(); g.save(); g.clip(); g.fillStyle = P.teal; for (i = -4; i < 5; i++) { var a = i * q * 0.3 + (go > 0 ? (t * 60) % (q * 0.3) : 0); poly(g, [[a, -q * 0.4], [a + q * 0.12, -q * 0.4], [a - q * 0.06, q * 0.4], [a - q * 0.18, q * 0.4]], P.teal); } g.restore(); g.restore();
        g.fillStyle = P.coral; box(g, x + q * 0.34, y - q * 0.68, q * 0.42, q * 0.5, [q * 0.1, q * 0.14, 4, 4]); g.fill(); g.fillStyle = '#d8f1fa'; box(g, x + q * 0.4, y - q * 0.62, q * 0.31, q * 0.28, 5); g.fill(); if (face && face.complete && face.naturalWidth) g.drawImage(face, x + q * 0.41, y - q * 0.66, q * 0.3, q * 0.32);
        [-0.52, -0.2, 0.52].forEach(function (k) { g.fillStyle = '#20233f'; g.beginPath(); g.arc(x + q * k, y, q * 0.14, 0, 7); g.fill(); g.fillStyle = '#c9cce0'; g.beginPath(); g.arc(x + q * k, y, q * 0.06, 0, 7); g.fill(); });
        var ws = clamp(v.h * 0.12, 19, 66), gy = v.y + v.h * 0.8 + 3; worker(g, v.x + v.w * 0.07, gy, ws, t, 0, go === 0 && s.ice > 0 ? 'dig' : 'note', 1); worker(g, v.x + v.w * 0.7, gy, ws, t, 3, go > 0 ? 'wave' : 'note', -1); worker(g, v.x + v.w * 0.96, gy + 2, ws, t, 2, 'dig', -1);
        // Nhiệt kế lớn.
        var tx = v.x + v.w * 0.52, th = v.h * 0.5, ty = v.y + 12, val = temp === null ? null : temp, lo = 15, hi = 55, at = function (n) { return ty + th - 10 - (th - 22) * clamp((n - lo) / (hi - lo), 0, 1); };
        g.fillStyle = 'rgba(255,247,232,.94)'; box(g, tx - 54, ty - 6, 132, th + 38, 22); g.fill(); g.fillStyle = '#e4e2ee'; box(g, tx - 34, ty, 22, th, 11); g.fill(); g.beginPath(); g.arc(tx - 23, ty + th + 6, 18, 0, 7); g.fill(); g.fillStyle = 'rgba(63,214,164,.75)'; g.fillRect(tx - 34, at(32), 22, at(29) - at(32));
        var hot = val !== null && val > 32.5; g.fillStyle = val === null ? '#a9a8c2' : hot ? P.coral : P.teal; g.beginPath(); g.arc(tx - 23, ty + th + 6, 13, 0, 7); g.fill(); g.fillRect(tx - 28, val === null ? ty + th - 8 : at(val), 10, val === null ? 8 : ty + th - at(val)); word(g, words.deg(32), tx - 4, at(32), 14, '#0c7f72', 'left'); word(g, val === null ? '?' : words.deg1(val), tx + 35, ty + th + 7, 18, val === null ? P.ink : hot ? '#c23a1c' : '#0c7f72');
    }

    // ─── Chặng 6: kích chóp ─────────────────────────────────────────────────────────────────────────────────
    function spireView(v) { return { x: v.x + v.w * 0.5, collar: v.y + v.h * 0.8, tall: v.h * 0.72 }; }
    function spireStill(g, W, H, v, top, words) {
        var V = spireView(v), i; backdrop(g, W, H, 'dawn', H + 400); for (i = 0; i < 12; i++) cloud(g, mix(i, 61) * W * 1.1 - 30, V.collar + (H - V.collar) * (0.25 + 0.7 * mix(i, 62)), 40 + 60 * mix(i, 63), 'rgba(255,240,235,.6)');
        for (i = 0; i <= top; i += 50) { var y = V.collar - V.tall * 0.95 * i / top; g.fillStyle = 'rgba(255,255,255,.75)'; g.fillRect(v.x + 2, y, 8, 2); word(g, words.m(i), v.x + 14, y, 13, '#fff', 'left'); }
        var w = Math.min(v.w * 0.17, 92), c = V.collar; [[-1.25, 0.5, 34], [1.25, 0.5, 58], [0, 1, 0]].forEach(function (a, k) { var x = V.x + a[0] * w, half = w * (k === 2 ? 1 : 0.62), y = c + a[2], gr = g.createLinearGradient(x - half, 0, x + half, 0); gr.addColorStop(0, '#e9f8ff'); gr.addColorStop(0.45, '#8cc7dd'); gr.addColorStop(1, '#356f99'); g.fillStyle = gr; box(g, x - half, y, half * 2, H - y + 20, [half * 0.3, half * 0.3, 0, 0]); g.fill(); g.fillStyle = 'rgba(255,255,255,.45)'; for (var l = 1; l < 6; l++) g.fillRect(x - half + half * l / 3, y + 12, 1.5, H); g.fillStyle = 'rgba(23,52,94,.45)'; for (var f = y + 40; f < H; f += 26) g.fillRect(x - half, f, half * 2, 3); });
    }
    function spireLive(g, v, s, wind, push, t) {
        var V = spireView(v), up = V.tall * 0.95 * s.h / s.top, w = Math.min(v.w * 0.055, 28), ang = s.a * 0.24, ok = Math.abs(s.a) < 0.16, i;
        g.save(); g.beginPath(); g.rect(v.x - 40, v.y - 60, v.w + 80, V.collar - v.y + 64); g.clip(); g.translate(V.x, V.collar); g.rotate(ang); var top = -up - 26, gr = g.createLinearGradient(-w, 0, w, 0); gr.addColorStop(0, '#fff'); gr.addColorStop(1, '#7f9db8'); poly(g, [[-w, 30], [-w, Math.min(0, top * 0.45)], [-w * 0.62, Math.min(-4, top * 0.47)], [-w * 0.5, top * 0.74], [-w * 0.2, top * 0.76], [0, top], [w * 0.2, top * 0.76], [w * 0.5, top * 0.74], [w * 0.62, Math.min(-4, top * 0.47)], [w, Math.min(0, top * 0.45)], [w, 30]], gr);
        g.strokeStyle = 'rgba(23,52,94,.35)'; g.lineWidth = 2; g.beginPath(); for (i = 0; i < 16; i++) { var y = 6 - i * 22 - (up % 22); if (y < top * 0.45) break; g.moveTo(-w, y); g.lineTo(w, y - 14); } g.stroke(); g.restore();
        // Hai thợ lái kích đứng trên sàn, mây trôi, chim bay ngang.
        for (i = 0; i < 3; i++) cloud(g, v.x - 90 + ((t * (7 + i * 4) + mix(i, 97) * v.w) % (v.w + 180)), v.y + V.tall * (0.18 + 0.27 * i), 26 + 12 * i, 'rgba(255,240,235,.3)'); birds(g, v.x, v.y + v.h * 0.36, v.w, t, 'rgba(255,255,255,.7)'); var ws = clamp(v.h * 0.1, 19, 58); worker(g, V.x - w * 4.1, V.collar + 2 + ws * 0.2, ws, t, 0, push > 0 ? 'wave' : 'note', 1); worker(g, V.x + w * 4.1, V.collar + 2 + ws * 0.2, ws, t, 1, push < 0 ? 'wave' : 'note', -1);
        // Vòng cổ và hai kích thuỷ lực.
        g.fillStyle = P.ink; box(g, V.x - w * 5.2, V.collar + 6 + v.h * 0.012, w * 10.4, 9, 4); g.fill(); box(g, V.x - w * 2.6, V.collar - 9, w * 5.2, 20, 8); g.fill(); [-1, 1].forEach(function (k) { var on = push === -k; g.fillStyle = on ? P.gold : P.coral; box(g, V.x + k * w * 2 - 11, V.collar - 44, 22, 38, 6); g.fill(); g.fillStyle = '#e9eef6'; box(g, V.x + k * w * 2 - 5, V.collar - 58 - (on ? 6 : 0) - 3 * Math.sin(t * 5), 10, 22, 4); g.fill(); });
        g.strokeStyle = 'rgba(255,255,255,.55)'; g.setLineDash([5, 8]); g.lineWidth = 2; g.beginPath(); g.moveTo(V.x, V.collar - 20); g.lineTo(V.x, v.y + 6); g.stroke(); g.setLineDash([]);
        // Gió: vệt gió và mũi tên lớn.
        var force = Math.min(1, Math.abs(wind)), dir = wind >= 0 ? 1 : -1; g.strokeStyle = 'rgba(255,255,255,' + (0.25 + 0.6 * force) + ')'; g.lineCap = 'round'; g.lineWidth = 3; for (i = 0; i < 9; i++) { var k2 = (t * (0.25 + force) + mix(i, 65)) % 1, lx = dir > 0 ? v.x + k2 * v.w : v.x + v.w - k2 * v.w, ly = v.y + 30 + mix(i, 66) * V.tall * 0.8; g.beginPath(); g.moveTo(lx, ly); g.lineTo(lx - dir * (14 + 44 * force), ly); g.stroke(); }
        var ax = v.x + v.w - 62, ay = v.y + 40, len = 12 + 26 * force; g.fillStyle = 'rgba(23,34,77,.88)'; box(g, ax - 48, ay - 26, 96, 52, 26); g.fill(); g.fillStyle = '#9fe6ff'; g.strokeStyle = '#9fe6ff'; g.lineWidth = 7; g.beginPath(); g.moveTo(ax - dir * len, ay); g.lineTo(ax + dir * (len - 6), ay); g.stroke(); poly(g, [[ax + dir * (len + 8), ay], [ax + dir * (len - 8), ay - 13], [ax + dir * (len - 8), ay + 13]], '#9fe6ff');
        // Thước nghiêng.
        var by = Math.min(v.y + v.h - 26, V.collar + 46), bw = Math.min(v.w * 0.5, 230); g.fillStyle = 'rgba(23,34,77,.9)'; box(g, V.x - bw / 2, by - 15, bw, 30, 15); g.fill(); g.fillStyle = '#3fd6a4'; box(g, V.x - bw * 0.075, by - 10, bw * 0.15, 20, 8); g.fill(); g.fillStyle = ok ? '#fff' : P.gold; g.beginPath(); g.arc(V.x + s.a * (bw / 2 - 14), by, 11, 0, 7); g.fill();
    }

    /** Tháp ở màn đầu, sau mỗi chặng và lúc kết thúc. */
    function site(g, W, H, v, o) { var foot = v.y + v.h * 0.88; backdrop(g, W, H, o.mood, foot); if (o.lights) { var cx = v.x + v.w / 2, R = v.h * 0.62, gl = g.createRadialGradient(cx, foot - v.h * 0.32, 4, cx, foot - v.h * 0.32, R); gl.addColorStop(0, 'rgba(255,196,140,' + 0.42 * o.lights + ')'); gl.addColorStop(1, 'rgba(255,196,140,0)'); g.fillStyle = gl; g.fillRect(0, 0, W, foot); } tower(g, v.x + v.w / 2, foot, v.h * 0.85, o); }
    /** Đèn nhấp nháy và lấp lánh trên tháp đã xong: chỉ vẽ vài chục điểm, nên nhẹ. */
    function twinkle(g, v, t) { var foot = v.y + v.h * 0.88, H = v.h * 0.85, cx = v.x + v.w / 2; for (var i = 0; i < 34; i++) { var k = Math.pow(Math.max(0, Math.sin(t * (1.2 + mix(i, 5)) + i * 2.1)), 6), h = mix(i, 6) * 0.95, half = (1 - h) * 0.09 * H; if (k < 0.05) continue; var x = cx + (mix(i, 7) * 2 - 1) * half, y = foot - h * H, r = 1.5 + 3.5 * k; g.fillStyle = 'rgba(255,244,196,' + k + ')'; g.beginPath(); g.moveTo(x, y - r * 2); g.quadraticCurveTo(x, y, x + r * 2, y); g.quadraticCurveTo(x, y, x, y + r * 2); g.quadraticCurveTo(x, y, x - r * 2, y); g.quadraticCurveTo(x, y, x, y - r * 2); g.fill(); } }

    root.TowerArt = { P: P, GROW: GROW, word: word, backdrop: backdrop, tower: tower, site: site, twinkle: twinkle, crowd: crowd, worker: worker, lorry: lorry, soil: soil, piles: piles, steel: steel, wings: wings, wingAt: wingAt, level: level, windTower: windTower, swayChart: swayChart, pumpStill: pumpStill, pumpLive: pumpLive, heatStill: heatStill, heatLive: heatLive, spireStill: spireStill, spireLive: spireLive };
})(this);
