/*
 * Bàn cờ vua 2D và dáng quân dùng chung cho Cờ vua 3D và Cờ vua Thang Đấu. Viết mới cho Game9K.
 * Không cần three.js: chế độ 2D chỉ nạp tệp này, máy yếu không phải tải thư viện 3D.
 *
 * window.PIECE_SHAPES: dáng quân (các điểm [bán kính, độ cao], một ô = 1), dùng cho cả hình 2D
 *   lẫn mặt tiện xoay 3D. PIECE_SHAPES.geometry(THREE, seg) dựng khối 3D khi trang đã có three.js.
 * window.Board2D(host, opts): bàn vẽ bằng canvas, cùng giao diện với Board3D của từng game
 *   (kind, canvas, set, move, marks, lift, squareAt, screenOf, setSafe, orbit, view, resetView,
 *   resize, frames, spin, dispose). opts: { reduce, theme }.
 * Board2D.svg(v, theme): hình quân dạng SVG nhỏ (ô quân bị ăn, nút phong cấp).
 */
(function () {
    'use strict';
    // ─── Dáng quân ───────────────────────────────────────────────────────────
    function foot(w) { return [[0, 0], [0.34 * w, 0], [0.352 * w, 0.025], [0.34 * w, 0.055], [0.29 * w, 0.075], [0.3 * w, 0.1], [0.25 * w, 0.125]]; }
    function round(cx, cy, r, a0, a1, n, ry) {
        var out = [];
        for (var i = 0; i <= n; i++) { var a = a0 + (a1 - a0) * i / n; out.push([cx + Math.cos(a) * r, cy + Math.sin(a) * (ry || r)]); }
        return out;
    }
    var SHAPES = {
        1: foot(0.84).concat([[0.16, 0.19], [0.105, 0.3], [0.095, 0.36], [0.165, 0.38], [0.165, 0.405], [0.085, 0.425]], round(0, 0.53, 0.125, -1.0, Math.PI / 2, 10)),
        2: foot(0.95).concat([[0.23, 0.17], [0.19, 0.2], [0.24, 0.22], [0, 0.22]]),
        3: foot(0.94).concat([[0.19, 0.18], [0.12, 0.3], [0.09, 0.47], [0.18, 0.5], [0.18, 0.53], [0.1, 0.55]], round(0, 0.69, 0.13, -1.2, 1.25, 12, 0.165), round(0, 0.89, 0.04, -Math.PI / 2, Math.PI / 2, 6)),
        4: foot(1.02).concat([[0.22, 0.17], [0.18, 0.26], [0.165, 0.5], [0.225, 0.53], [0.25, 0.57], [0.25, 0.7], [0.205, 0.7], [0.205, 0.66], [0, 0.66]]),
        5: foot(1.04).concat([[0.21, 0.19], [0.13, 0.36], [0.1, 0.58], [0.2, 0.62], [0.2, 0.65], [0.12, 0.67], [0.11, 0.72], [0.2, 0.86], [0.19, 0.885], [0.09, 0.885]], round(0, 0.95, 0.06, -1.1, Math.PI / 2, 8)),
        6: foot(1.08).concat([[0.22, 0.19], [0.14, 0.36], [0.11, 0.62], [0.21, 0.66], [0.21, 0.69], [0.13, 0.71], [0.13, 0.76], [0.2, 0.89], [0.19, 0.915], [0.07, 0.93],
            // Chóp vua là núm tiện tròn, không mang biểu tượng tôn giáo.
            [0.05, 0.95], [0.075, 1.0], [0.04, 1.05], [0.06, 1.09], [0, 1.15]]),
    };
    /** Đầu ngựa (nhìn ngang), toạ độ [x, y]: dùng cho cả khối đùn 3D và hình 2D. */
    var HORSE = [[-0.2, 0.2], [0.2, 0.2], [0.19, 0.3], [0.11, 0.41], [0.15, 0.47], [0.26, 0.51], [0.33, 0.535], [0.355, 0.58], [0.33, 0.63], [0.23, 0.685], [0.15, 0.74], [0.13, 0.8], [0.09, 0.9], [0.05, 0.83], [0.01, 0.87], [-0.04, 0.78], [-0.12, 0.74], [-0.2, 0.64], [-0.25, 0.5], [-0.26, 0.36], [-0.22, 0.26]];

    /** Khối 3D của từng loại quân (GEO[t] là danh sách hình), dựng từ đúng các dáng trên. */
    function geometry(THREE, seg) {
        function V2(p) { return new THREE.Vector2(p[0], p[1]); }
        function latheGeo(t) { return new THREE.LatheGeometry(SHAPES[t].map(V2), seg); }
        function rookTop() {
            var out = [];
            for (var i = 0; i < 5; i++) {
                var m = new THREE.BoxGeometry(0.11, 0.09, 0.08), a = i * Math.PI * 2 / 5;
                m.rotateY(-a); m.translate(Math.cos(a) * 0.215, 0.74, Math.sin(a) * 0.215);
                out.push(m);
            }
            return out;
        }
        function queenTop() {
            var out = [];
            for (var i = 0; i < 9; i++) {
                var b = new THREE.SphereGeometry(0.032, 10, 8), a = i * Math.PI * 2 / 9;
                b.translate(Math.cos(a) * 0.19, 0.895, Math.sin(a) * 0.19);
                out.push(b);
            }
            return out;
        }
        function horse() {
            var sh = new THREE.Shape();
            HORSE.forEach(function (p, i) { if (i) sh.lineTo(p[0], p[1]); else sh.moveTo(p[0], p[1]); });
            var g = new THREE.ExtrudeGeometry(sh, { depth: 0.16, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.035, bevelSegments: 3, curveSegments: 6 });
            g.translate(0, 0, -0.08);
            // Bờm: dãy hạt tròn dọc gáy.
            var out = [g];
            for (var i = 0; i < 5; i++) {
                var b = new THREE.SphereGeometry(0.045, 8, 6);
                b.translate(-0.08 - i * 0.035, 0.8 - i * 0.075, 0);
                out.push(b);
            }
            return out;
        }
        return [null, [latheGeo(1)], [latheGeo(2)].concat(horse()), [latheGeo(3)], [latheGeo(4)].concat(rookTop()), [latheGeo(5)].concat(queenTop()), [latheGeo(6)]];
    }
    window.PIECE_SHAPES = { lathe: SHAPES, horse: HORSE, geometry: geometry };

    // ─── Hình quân 2D: đường viền nhìn ngang của chính dáng tiện xoay ───────
    function outline(t) {
        var p = SHAPES[t], pts = [];
        for (var i = 0; i < p.length; i++) pts.push([p[i][0], p[i][1]]);
        var back = pts.slice().reverse().map(function (q) { return [-q[0], q[1]]; });
        return pts.concat(back);
    }
    function pathOf(t, flip) {
        var parts = [outline(t)];
        if (t === 2) parts.push(HORSE.map(function (q) { return [flip ? -q[0] : q[0], q[1]]; }));
        if (t === 4) for (var i = -2; i <= 2; i += 2) parts.push([[i * 0.08 - 0.05, 0.66], [i * 0.08 + 0.05, 0.66], [i * 0.08 + 0.05, 0.75], [i * 0.08 - 0.05, 0.75]]);
        return parts;
    }

    /**
     * Màu của bàn. Mặc định là gỗ phong và óc chó của Thang Đấu; game khác truyền theme riêng.
     * Quân: [mép tối, giữa sáng, mép kia, viền]. Dấu: nước vừa đi, chiếu, chọn, chấm đi, vòng ăn.
     */
    var WOOD = {
        frame: ['#4a2f20', '#2c1b12'], dark: '#6b432d', light: '#dcbf93', coord: '#e8cf9f', font: 'Georgia, serif',
        white: ['#cdb88f', '#fbf4e4', '#bfa67c', '#6d5535'], black: ['#24140e', '#6a4230', '#1c100b', '#0e0805'],
        last: 'rgba(242,180,90,.35)', check: 'rgba(210,85,63,.6)', sel: 'rgba(246,211,139,.45)', move: 'rgba(79,154,104,.92)', take: 'rgba(224,120,79,.95)',
        svg: { white: ['#efe3c8', '#6d5535'], black: ['#3b2219', '#120905'] },
    };
    function svgPiece(v, theme) {
        var t = Math.abs(v), dark = v < 0, d = '', c = (theme || WOOD).svg[dark ? 'black' : 'white'];
        pathOf(t, dark).forEach(function (pts) { d += 'M' + pts.map(function (q) { return (q[0] * 40 + 25).toFixed(1) + ' ' + (62 - q[1] * 48).toFixed(1); }).join('L') + 'Z'; });
        if (t === 5) for (var i = -2; i <= 2; i++) d += 'M' + (25 + i * 6.5) + ' 18.5a2.2 2.2 0 1 0 0.1 0Z';
        return '<svg viewBox="0 0 50 64" aria-hidden="true"><path d="' + d + '" fill="' + c[0] + '" stroke="' + c[1] + '" stroke-width="1.6" stroke-linejoin="round"/></svg>';
    }

    /** Bàn cờ 2D vẽ bằng canvas. Chỉ vẽ lại khi có thay đổi hoặc đang có chuyển động. */
    function Board2D(host, opts) {
        var o = opts || {}, reduce = !!o.reduce, th = o.theme || WOOD;
        var canvas = document.createElement('canvas'), ctx = canvas.getContext('2d');
        canvas.className = 'board2d';
        canvas.setAttribute('data-g9k-clip', ''); // the board, not a backdrop, is what the round video keeps
        host.appendChild(canvas);
        var b = new Int8Array(64), mk = {}, anim = null, lifted = -1, size = 0, ox = 0, oy = 0, dpr = 1, frames = 0, dead = false, safe = 1, flip = false, faceUp = 0;
        var paths = {};
        function piecePath(t, flip) {
            var k = t + (flip ? 'f' : '');
            if (paths[k]) return paths[k];
            var p = new Path2D();
            pathOf(t, flip).forEach(function (pts) { pts.forEach(function (q, i) { if (i) p.lineTo(q[0], -q[1]); else p.moveTo(q[0], -q[1]); }); p.closePath(); });
            if (t === 5) for (var i = -2; i <= 2; i++) { p.moveTo(i * 0.13 + 0.045, -0.9); p.arc(i * 0.13, -0.9, 0.045, 0, 7); }
            return (paths[k] = p);
        }
        function fit() {
            if (dead) return;
            dpr = Math.min(2, window.devicePixelRatio || 1);
            var w = host.clientWidth || 1, h = host.clientHeight || 1;
            canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
            // safe: phần chiều ngang bàn được chiếm (trang có cột bảng nổi hai bên trên máy tính).
            size = Math.floor(Math.min(w * safe, h) - 8);
            ox = (w - size) / 2; oy = (h - size) / 2;
            draw();
        }
        function sqXY(sq) { var s = size / 8.7, m = (size - 8 * s) / 2; var f = sq & 7, r = sq >> 3; return [ox + m + (flip ? 7 - f : f) * s, oy + m + (flip ? r : 7 - r) * s, s]; }
        function drawPiece(v, x, y, s, alpha, grow) {
            var t = Math.abs(v), dark = v < 0, k = s * 0.74 * (grow || 1), c = th[dark ? 'black' : 'white'];
            ctx.save();
            ctx.globalAlpha = alpha == null ? 1 : alpha;
            // Hai người ngồi đối diện: quân của người ngồi phía trên quay đầu về phía họ.
            if (faceUp && (v > 0) === (faceUp > 0)) { ctx.translate(x + s / 2, y + s / 2); ctx.rotate(Math.PI); ctx.translate(-x - s / 2, -y - s / 2); }
            ctx.translate(x + s / 2, y + s * 0.9);
            ctx.fillStyle = 'rgba(0,0,0,.28)';
            ctx.beginPath(); ctx.ellipse(0, 0, s * 0.3, s * 0.07, 0, 0, 7); ctx.fill();
            ctx.scale(k, k);
            var g = ctx.createLinearGradient(-0.35, 0, 0.35, 0);
            g.addColorStop(0, c[0]); g.addColorStop(0.35, c[1]); g.addColorStop(1, c[2]);
            ctx.fillStyle = g;
            ctx.strokeStyle = c[3];
            ctx.lineWidth = 1.4 / k; ctx.lineJoin = 'round';
            var p = piecePath(t, dark);
            ctx.fill(p); ctx.stroke(p);
            ctx.restore();
        }
        function draw() {
            if (dead) return;
            frames++;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            var fr = ctx.createLinearGradient(ox, oy, ox + size, oy + size);
            fr.addColorStop(0, th.frame[0]); fr.addColorStop(1, th.frame[1]);
            ctx.fillStyle = fr;
            ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(ox, oy, size, size, 10); else ctx.rect(ox, oy, size, size); ctx.fill();
            for (var sq = 0; sq < 64; sq++) {
                var c = sqXY(sq), dark = ((sq & 7) + (sq >> 3)) % 2 === 0;
                ctx.fillStyle = dark ? th.dark : th.light;
                ctx.fillRect(c[0], c[1], c[2] + 0.5, c[2] + 0.5);
            }
            var mg = (size - 8 * size / 8.7) / 2;
            ctx.fillStyle = th.coord; ctx.font = '600 ' + Math.max(9, Math.round(mg * 0.72)) + 'px ' + th.font;
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            for (var k2 = 0; k2 < 8; k2++) {
                var a = sqXY(k2), r = sqXY(k2 * 8);
                ctx.fillText('abcdefgh'[k2], a[0] + a[2] / 2, oy + size - mg / 2);
                ctx.fillText(String(k2 + 1), ox + mg / 2, r[1] + r[2] / 2);
            }
            function tint(sq2, color) { var q = sqXY(sq2); ctx.fillStyle = color; ctx.fillRect(q[0], q[1], q[2], q[2]); }
            if (mk.last) { tint(mk.last.from, th.last); tint(mk.last.to, th.last); }
            if (mk.check >= 0) { var ch = sqXY(mk.check); ctx.fillStyle = th.check; ctx.beginPath(); ctx.arc(ch[0] + ch[2] / 2, ch[1] + ch[2] / 2, ch[2] * 0.48, 0, 7); ctx.fill(); }
            if (mk.sel >= 0) tint(mk.sel, th.sel);
            for (sq = 0; sq < 64; sq++) {
                if (!b[sq] || (anim && (sq === anim.from || sq === anim.cap))) continue;
                var p2 = sqXY(sq);
                drawPiece(b[sq], p2[0], p2[1] - (sq === lifted ? p2[2] * 0.08 : 0), p2[2]);
            }
            (mk.legal || []).forEach(function (m) {
                var q = sqXY(m.to);
                ctx.beginPath();
                if (m.cap) { ctx.strokeStyle = th.take; ctx.lineWidth = q[2] * 0.08; ctx.arc(q[0] + q[2] / 2, q[1] + q[2] / 2, q[2] * 0.42, 0, 7); ctx.stroke(); }
                else { ctx.fillStyle = th.move; ctx.arc(q[0] + q[2] / 2, q[1] + q[2] / 2, q[2] * 0.15, 0, 7); ctx.fill(); }
            });
            if (mk.cursor >= 0) { var cu = sqXY(mk.cursor); ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.strokeRect(cu[0] + 2, cu[1] + 2, cu[2] - 4, cu[2] - 4); }
            if (anim) {
                var A = sqXY(anim.from), B = sqXY(anim.to), e = anim.k < 0.5 ? 2 * anim.k * anim.k : 1 - Math.pow(-2 * anim.k + 2, 2) / 2;
                // Quân bị ăn: phồng nhẹ rồi mờ đi (bản 2D của hiệu ứng vỡ quân).
                if (anim.capV) { var cq = sqXY(anim.cap); drawPiece(anim.capV, cq[0], cq[1], cq[2], 1 - e, 1 + 0.18 * e); }
                drawPiece(anim.v, A[0] + (B[0] - A[0]) * e, A[1] + (B[1] - A[1]) * e - Math.sin(Math.PI * e) * A[2] * 0.25, A[2]);
            }
        }
        /** hit (tuỳ chọn): gọi khi quân đi chạm quân bị ăn, để trang bắn hạt và phát tiếng đúng lúc. */
        function move(m, before, done, hit) {
            var capSq = m.flag === 1 ? m.to - 8 * before : m.cap ? m.to : -1;
            anim = { m: m, before: before, done: done, hit: capSq >= 0 ? hit : null, from: m.from, to: m.to, v: b[m.from], cap: capSq, capV: capSq >= 0 ? b[capSq] : 0, k: 0 };
            var a = anim, t0 = performance.now(), dur = reduce ? 1 : 240;
            (function step() {
                if (anim !== a) return;
                a.k = Math.min(1, (performance.now() - t0) / dur);
                if (a.hit && a.k >= 0.72) { a.hit(); a.hit = null; }
                draw();
                if (a.k < 1) return requestAnimationFrame(step);
                land();
            })();
        }
        /** Đặt quân xuống ngay: cuối chuyển động, hoặc khi đổi sang bàn 3D giữa chừng. */
        function land() {
            var a = anim;
            if (!a) return;
            anim = null;
            if (a.hit) a.hit();
            var m = a.m;
            b[m.to] = m.promo ? m.promo * a.before : b[m.from]; b[m.from] = 0;
            if (m.flag === 1) b[a.cap] = 0;
            if (m.flag === 2) { var rf = m.to > m.from ? m.from + 3 : m.from - 4, rt = m.to > m.from ? m.from + 1 : m.from - 1; b[rt] = b[rf]; b[rf] = 0; }
            draw();
            a.done();
        }
        function squareAt(x, y) {
            var box = canvas.getBoundingClientRect(), px = x - box.left, py = y - box.top, s = size / 8.7, m = (size - 8 * s) / 2;
            var f = Math.floor((px - ox - m) / s), r = 7 - Math.floor((py - oy - m) / s);
            return f < 0 || f > 7 || r < 0 || r > 7 ? -1 : flip ? 63 - (r * 8 + f) : r * 8 + f;
        }
        var ro = null;
        if (window.ResizeObserver) { ro = new ResizeObserver(fit); ro.observe(host); } else addEventListener('resize', fit);
        fit();
        return {
            kind: '2d', canvas: canvas,
            set: function (board) { b = new Int8Array(board); draw(); },
            move: move, marks: function (m) { mk = m; draw(); },
            lift: function (sq, y) { lifted = y > 0 ? sq : -1; draw(); },
            squareAt: squareAt,
            /** Chơi 2 người: black = true thì bên đen ở dưới; facing = màu quân (1, -1) quay đầu về phía trên, 0 là không. */
            seat: function (black, facing, done) { flip = !!black; faceUp = facing || 0; draw(); if (done) done(); },
            screenOf: function (sq) { var q = sqXY(sq), box = canvas.getBoundingClientRect(); return [box.left + q[0] + q[2] / 2, box.top + q[1] + q[2] / 2]; },
            setSafe: function (f) { if (f !== safe) { safe = f; fit(); } }, orbit: function () {}, view: function () { return { az: 0, el: 0 }; }, resetView: function () {}, resize: fit,
            frames: function () { return frames; }, spin: function () {},
            dispose: function () {
                land();
                dead = true;
                if (ro) ro.disconnect(); else removeEventListener('resize', fit);
                canvas.remove();
            },
        };
    }
    Board2D.svg = svgPiece;
    Board2D.WOOD = WOOD;
    window.Board2D = Board2D;
})();
