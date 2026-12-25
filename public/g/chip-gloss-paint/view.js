/**
 * Chip Tô Màu Giữ Bóng · the picture: a beach, the sun, the model ball and the thing to paint, on one 2D canvas.
 * Drawn only when something changed or moves. Everything turns together, so the light never slides over the shape.
 */
(function () {
    'use strict';
    var C = GlossCore, TILT = 1.17, INK = '#2b2350';
    function css(c, a) { return a === undefined ? 'rgb(' + c.join() + ')' : 'rgba(' + c.join() + ',' + a + ')'; }
    function mix(a, b, t) { return a.map(function (x, i) { return Math.round(x + (b[i] - x) * t); }); }

    window.GlossView = function (canvas, onHold) {
        var g = canvas.getContext('2d'), W = 0, H = 0, dpr = 1, wide = false, frame = 0;
        var s = { shape: 'turtle', sun: C.sunAt(140, 36), hue: 3, tones: [], marks: null, lit: 0, yaw: 0, peg: -1, pops: {}, free: false };
        var goal = { lit: 0 }, sway = 0, polys = [], ballPic = null, ballKey = '', calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches, last = 0;

        function base() { return s.shape === 'crate' ? -34 : -16; }
        function turnBy() { return (base() + s.yaw + (sway > 0 ? Math.sin((1 - sway) * Math.PI * 4) * 13 * Math.min(1, sway * 2) : 0)) * Math.PI / 180; }
        /** How far above the beach the player looks from: 67° for the turtle, so its far plates are not too thin for a finger. */
        function aim(shape) { TILT = (shape === 'crate' ? 57 : 67) * Math.PI / 180; }
        /** World to eye: right, up, towards the player. */
        function eye(v) { var a = turnBy(), x = v[0] * Math.cos(a) - v[1] * Math.sin(a), y = v[0] * Math.sin(a) + v[1] * Math.cos(a); return [x, y * Math.sin(TILT) + v[2] * Math.cos(TILT), v[2] * Math.sin(TILT) - y * Math.cos(TILT)]; }
        var cx = 0, cy = 0, unit = 1;
        function put(v) { var e = eye(v); return [cx + e[0] * unit, cy - e[1] * unit, e[2]]; }
        function trace(pts) { g.beginPath(); pts.forEach(function (p, i) { if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); }); g.closePath(); }
        function smooth(pts) { g.beginPath(); pts.forEach(function (p, i) { var q = pts[(i + 1) % pts.length], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; if (i) g.quadraticCurveTo(p[0], p[1], m[0], m[1]); else { var z = pts[pts.length - 1]; g.moveTo((z[0] + p[0]) / 2, (z[1] + p[1]) / 2); g.quadraticCurveTo(p[0], p[1], m[0], m[1]); } }); g.closePath(); }
        function hull(p) {
            p = p.slice().sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
            function half(list) { var h = []; list.forEach(function (q) { while (h.length > 1) { var a = h[h.length - 2], b = h[h.length - 1]; if ((b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]) > 0) break; h.pop(); } h.push(q); }); h.pop(); return h; }
            return half(p).concat(half(p.slice().reverse()));
        }

        // ─── The beach ───
        function beach() {
            var warm = s.lit, sand = g.createLinearGradient(0, 0, 0, H);
            sand.addColorStop(0, css(mix([226, 211, 188], [255, 226, 168], warm))); sand.addColorStop(1, css(mix([214, 195, 170], [246, 203, 138], warm)));
            g.fillStyle = sand; g.fillRect(0, 0, W, H);
            // The sea in the far corner, with two lines of foam.
            var sea = wide ? 0.2 : 0.17;
            [[0, mix([250, 246, 238], [255, 252, 240], warm), 0.028], [0.02, mix([150, 196, 202], [120, 214, 214], warm), 0], [-0.03, mix([112, 170, 184], [64, 184, 200], warm), 0], [-0.085, mix([84, 142, 166], [38, 150, 186], warm), 0]].forEach(function (b, k) {
                var y = H * (sea + b[0] + b[2]); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, y);
                for (var i = 0; i <= 40; i++) g.lineTo(W * i / 40, y + H * (0.012 * Math.sin(i * 0.42 + k * 1.3) + 0.005 * Math.sin(i * 0.95 + k) - 0.0009 * i));
                g.lineTo(W, 0); g.closePath(); g.fillStyle = css(b[1]); g.fill();
            });
            g.fillStyle = css(mix([170, 146, 120], [205, 150, 92], warm), 0.35);
            for (var i = 0; i < 70; i++) { var x = (i * 97.3 % 100) / 100 * W, y2 = H * (0.27 + (i * 53.7 % 73) / 100); g.beginPath(); g.arc(x, y2, 0.8 + i % 3 * 0.5, 0, 7); g.fill(); }
        }
        function sunMark() {
            var e = eye(s.sun), l = Math.hypot(e[0], e[1]) || 1, dx = e[0] / l, dy = -e[1] / l, r = Math.min(W, H) * (wide ? 0.06 : 0.075), pad = r * 1.95;
            var far = Math.min(dx ? ((dx > 0 ? W - pad : pad) - cx) / dx : 1e9, dy ? ((dy > 0 ? H - pad : pad + (wide ? 0 : 52)) - cy) / dy : 1e9), x = cx + dx * far, y = cy + dy * far;
            var glow = g.createRadialGradient(x, y, r * 0.5, x, y, r * (3 + 3 * s.lit)); glow.addColorStop(0, 'rgba(255,214,92,' + (0.5 + 0.35 * s.lit) + ')'); glow.addColorStop(1, 'rgba(255,214,92,0)');
            g.fillStyle = glow; g.fillRect(0, 0, W, H);
            g.strokeStyle = '#f59e0b'; g.lineWidth = r * 0.17; g.lineCap = 'round';
            for (var i = 0; i < 12; i++) { var a = i * Math.PI / 6; g.beginPath(); g.moveTo(x + Math.cos(a) * r * 1.25, y + Math.sin(a) * r * 1.25); g.lineTo(x + Math.cos(a) * r * (i % 2 ? 1.45 : 1.62), y + Math.sin(a) * r * (i % 2 ? 1.45 : 1.62)); g.stroke(); }
            g.fillStyle = '#fbbf24'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.arc(x - r * 0.28, y - r * 0.3, r * 0.42, 0, 7); g.fill();
            // Three rays on their way to the thing being painted.
            g.strokeStyle = 'rgba(217,119,6,.75)'; g.fillStyle = 'rgba(217,119,6,.9)'; g.lineWidth = 3; g.setLineDash([2, 8]);
            var from = r * 2, to = Math.min(from + Math.min(W, H) * 0.13, far - unit * 1.25);
            if (to > from + 14) [-1, 0, 1].forEach(function (k) {
                var ox = x - dy * k * r * 0.95, oy = y + dx * k * r * 0.95, ex = ox - dx * to, ey = oy - dy * to;
                g.beginPath(); g.moveTo(ox - dx * from, oy - dy * from); g.lineTo(ex, ey); g.stroke();
                g.beginPath(); g.moveTo(ex - dx * 9, ey - dy * 9); g.lineTo(ex + dy * 5.5, ey - dx * 5.5); g.lineTo(ex - dy * 5.5, ey + dx * 5.5); g.fill();
            });
            g.setLineDash([]);
        }
        function shadowOf(points) { return hull(points.map(function (p) { var k = (p[2] - low()) / s.sun[2]; return put([p[0] - s.sun[0] * k, p[1] - s.sun[1] * k, low()]); })); }
        function low() { return s.shape === 'crate' ? 0 : -0.08; }
        function dark() { return css(mix([92, 70, 80], [110, 58, 40], s.lit), 0.3); }

        /** The model ball: the same sun, the same five tones as the buttons. */
        function ball() {
            var r = Math.min(wide ? 62 : 40, Math.min(W, H) * 0.115), x = wide ? W - r * 1.9 : W - r * 1.55, y = H - r * (wide ? 2.3 : 1.95), e = eye(s.sun), px = Math.round(r * dpr);
            var gx = -s.sun[0], gy = -s.sun[1], a = turnBy(), sx = (gx * Math.cos(a) - gy * Math.sin(a)) / s.sun[2], sy = (gx * Math.sin(a) + gy * Math.cos(a)) / s.sun[2] * Math.sin(TILT);
            g.fillStyle = dark(); g.beginPath(); g.ellipse(x + sx * r * 0.55, y + r * 0.5 - sy * r * 0.55, r * (0.95 + 0.25 * Math.abs(sx)), r * 0.8, -Math.atan2(sy, sx || 0.001) * 0.5, 0, 7); g.fill();
            var key = [px, s.hue, e.map(function (v) { return v.toFixed(3); })].join();
            if (key !== ballKey) {
                ballKey = key; ballPic = document.createElement('canvas'); ballPic.width = ballPic.height = px * 2;
                var b = ballPic.getContext('2d'), im = b.createImageData(px * 2, px * 2), cols = [0, 1, 2, 3, 4].map(function (t) { return C.tone(s.hue, t); });
                for (var j = 0; j < px * 2; j++) for (var i = 0; i < px * 2; i++) {
                    var nx = (i + 0.5) / px - 1, ny = 1 - (j + 0.5) / px, q = nx * nx + ny * ny; if (q > 1.03) continue;
                    var t = cols[Math.min(4, Math.round(C.light([nx, ny, Math.sqrt(Math.max(0, 1 - q))], e)))], o = (j * px * 2 + i) * 4;
                    im.data[o] = t[0]; im.data[o + 1] = t[1]; im.data[o + 2] = t[2]; im.data[o + 3] = 255;
                }
                b.putImageData(im, 0, 0);
            }
            g.save(); g.beginPath(); g.arc(x, y, r, 0, 7); g.clip(); g.drawImage(ballPic, x - r, y - r, r * 2, r * 2); g.restore();
            g.strokeStyle = INK; g.lineWidth = 2.5; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke();
            canvas.dataset.ball = [Math.round(x), Math.round(y), Math.round(r)].join();
        }

        // ─── The turtle around its shell ───
        function flat(list, z) { return list.map(function (p) { return put([p[0], p[1], z]); }); }
        function turtleBody() {
            var skin = [[250, 243, 228], C.tone(s.hue, 3)], fill = css(mix(skin[0], mix(skin[1], [250, 236, 200], 0.35), s.lit)), spot = css(mix([232, 220, 198], C.tone(s.hue, 2), s.lit));
            g.lineWidth = 2.5; g.lineJoin = 'round'; g.strokeStyle = INK;
            [1, -1].forEach(function (k) {
                var front = [[0.55, 0.78], [0.9, 1.14], [1.22, 1.1], [1.44, 0.68], [1.47, 0.2], [1.3, 0.42], [1.1, 0.62], [0.86, 0.5]], back = [[0.42, -0.95], [0.78, -1.12], [1.02, -1.46], [0.86, -1.62], [0.56, -1.42], [0.3, -1.16]];
                [front, back].forEach(function (f, n) {
                    smooth(flat(f.map(function (p) { return [p[0] * k, p[1]]; }), -0.04)); g.fillStyle = fill; g.fill(); g.stroke(); g.fillStyle = spot;
                    (n ? [[0.7, -1.26], [0.84, -1.44]] : [[0.93, 0.92], [1.14, 0.88], [1.29, 0.68], [1.38, 0.46]]).forEach(function (p, i) { var q = put([p[0] * k, p[1], 0]); g.beginPath(); g.ellipse(q[0], q[1], unit * (0.075 - i * 0.008), unit * 0.055, 0.4 * k, 0, 7); g.fill(); });
                });
            });
            smooth(flat([[0.1, -1.12], [0, -1.42], [-0.1, -1.12]], -0.02)); g.fillStyle = fill; g.fill(); g.stroke();
            smooth(flat([[0.22, 1.0], [0.27, 1.3], [0.33, 1.52], [0.24, 1.78], [0, 1.92], [-0.24, 1.78], [-0.33, 1.52], [-0.27, 1.3], [-0.22, 1.0]], 0.12)); g.fillStyle = fill; g.fill(); g.stroke();
            g.fillStyle = spot; [[0, 1.42, 0.09], [0.12, 1.6, 0.06], [-0.12, 1.6, 0.06]].forEach(function (p) { var q = put([p[0], p[1], 0.14]); g.beginPath(); g.ellipse(q[0], q[1], unit * p[2], unit * p[2] * 0.85, 0, 0, 7); g.fill(); });
            [0.235, -0.235].forEach(function (k) { var q = put([k, 1.66, 0.16]); g.fillStyle = INK; g.beginPath(); g.arc(q[0], q[1], unit * 0.062, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(q[0] - unit * 0.018, q[1] - unit * 0.022, unit * 0.022, 0, 7); g.fill(); });
            // The edge of the shell, one ring of small plates.
            var edge = [], n = 24; for (var i = 0; i < n; i++) { var a = i * 2 * Math.PI / n; edge.push([1.06 * Math.cos(a), 1.06 * Math.sin(a) * 1.22]); }
            trace(flat(edge, -0.04)); g.fillStyle = css(mix([240, 228, 206], mix(C.tone(s.hue, 2), [120, 80, 50], 0.18), s.lit)); g.fill(); g.stroke();
            g.lineWidth = 1.5; for (i = 0; i < n; i++) { var u = (i + 0.5) * 2 * Math.PI / n, o = put([1.05 * Math.cos(u), 1.05 * Math.sin(u) * 1.22, -0.04]), q2 = put([0.9 * Math.cos(u), 0.9 * Math.sin(u) * 1.22, 0.16]); g.beginPath(); g.moveTo(o[0], o[1]); g.lineTo(q2[0], q2[1]); g.stroke(); }
        }

        function middle(pts) { var x = 0, y = 0, a = 0; pts.forEach(function (p, i) { var q = pts[(i + 1) % pts.length], c = p[0] * q[1] - q[0] * p[1]; a += c; x += (p[0] + q[0]) * c; y += (p[1] + q[1]) * c; }); return [x / (3 * a), y / (3 * a)]; }
        function plates(now) {
            var list = C.SHAPES[s.shape];
            polys = list.map(function (p, i) { var pts = p.at.map(put), z = 0; pts.forEach(function (q) { z += q[2] / pts.length; }); return { i: i, pts: pts, z: z, face: eye(p.n)[2], mid: middle(pts) }; }).filter(function (p) { return p.face > 0.02; }).sort(function (a, b) { return a.z - b.z; });
            polys.forEach(function (p) {
                var t = s.tones[p.i], done = t !== undefined && t !== null, col = done ? C.tone(s.hue, t) : [255, 253, 247], line = done ? css(mix(col, [20, 12, 40], 0.42), 0.55) : 'rgba(43,35,80,.16)';
                trace(p.pts); g.fillStyle = css(col); g.fill();
                if (s.pops[p.i] !== undefined && !calm) { var k = Math.max(0, now - s.pops[p.i]) / 260; if (k < 1) { g.save(); trace(p.pts); g.clip(); g.fillStyle = 'rgba(255,255,255,' + 0.55 * (1 - k) + ')'; g.beginPath(); g.arc(p.mid[0], p.mid[1], unit * 0.7 * k, 0, 7); g.fill(); g.restore(); } else delete s.pops[p.i]; } else delete s.pops[p.i];
                // Growth lines, as on a real shell; boards on the crate.
                g.strokeStyle = line; g.lineWidth = 1.5;
                if (s.shape === 'turtle') [0.74, 0.5].forEach(function (f) { trace(p.pts.map(function (q) { return [p.mid[0] + (q[0] - p.mid[0]) * f, p.mid[1] + (q[1] - p.mid[1]) * f]; })); g.stroke(); });
                else [1 / 3, 2 / 3].forEach(function (f) { var q = p.pts; g.beginPath(); g.moveTo(q[0][0] + (q[3][0] - q[0][0]) * f, q[0][1] + (q[3][1] - q[0][1]) * f); g.lineTo(q[1][0] + (q[2][0] - q[1][0]) * f, q[1][1] + (q[2][1] - q[1][1]) * f); g.stroke(); });
                trace(p.pts); g.strokeStyle = INK; g.lineWidth = 2.5; g.lineJoin = 'round'; g.stroke();
                if (p.i === s.key) { g.strokeStyle = '#2563eb'; g.lineWidth = 5; g.stroke(); }
                if (done && !(s.marks && s.marks[p.i])) { g.fillStyle = t < 3 ? '#fff' : INK; g.font = "800 15px 'Jakarta', system-ui, sans-serif"; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t + 1, p.mid[0], p.mid[1] + 1); }
            });
            if (s.marks) polys.forEach(function (p) {
                var m = s.marks[p.i]; if (!m) return; var x = p.mid[0], y = p.mid[1];
                g.fillStyle = '#fff'; g.strokeStyle = '#c2410c'; g.lineWidth = 2.5; g.beginPath(); g.arc(x, y, 14, 0, 7); g.fill(); g.stroke();
                g.fillStyle = '#c2410c'; g.beginPath(); g.moveTo(x, y - 7 * m); g.lineTo(x + 7, y + 5 * m); g.lineTo(x - 7, y + 5 * m); g.fill();
            });
        }
        /** Hold a plate: a peg stands straight out of it. */
        function peg() {
            var p = polys.filter(function (q) { return q.i === s.peg; })[0]; if (!p) return;
            var n = eye(C.SHAPES[s.shape][s.peg].n), l = unit * 0.75, x = p.mid[0] + n[0] * l, y = p.mid[1] - n[1] * l;
            g.lineCap = 'round'; g.strokeStyle = '#fff'; g.lineWidth = 9; g.beginPath(); g.moveTo(p.mid[0], p.mid[1]); g.lineTo(x, y); g.stroke();
            g.strokeStyle = '#2563eb'; g.lineWidth = 5; g.beginPath(); g.moveTo(p.mid[0], p.mid[1]); g.lineTo(x, y); g.stroke();
            g.fillStyle = '#2563eb'; g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.arc(p.mid[0], p.mid[1], 5, 0, 7); g.fill();
        }

        function draw(now) {
            frame = 0; var dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
            if (s.lit !== goal.lit) { s.lit += Math.sign(goal.lit - s.lit) * (calm ? 1 : dt * 1.8); s.lit = Math.max(0, Math.min(1, s.lit)); }
            if (sway > 0) sway = Math.max(0, sway - dt / 2.6);
            g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
            aim(s.shape); wide = W > H * 1.05; unit = Math.min(W / (s.shape === 'crate' ? 4.4 : 3.16), H / (s.shape === 'crate' ? 4 : wide ? 4.3 : 4.15)); cx = W / 2 - unit * 0.1; cy = H * (wide ? 0.56 : 0.555) + (s.shape === 'crate' ? unit * 0.4 : 0);
            beach(); sunMark();
            var all = []; C.SHAPES[s.shape].forEach(function (p) { all = all.concat(p.at); }); if (s.shape === 'crate') all.push([-0.72, -0.72, 0], [0.72, -0.72, 0], [0.72, 0.72, 0], [-0.72, 0.72, 0]);
            g.fillStyle = dark(); if (s.shape === 'turtle') smooth(shadowOf(all)); else trace(shadowOf(all)); g.fill();
            ball(); if (s.shape === 'turtle') turtleBody();
            plates(now); if (s.peg >= 0) peg();
            if (s.lit !== goal.lit || sway > 0 || Object.keys(s.pops).length) wake(); else last = 0;
        }
        function wake() { if (!frame) frame = requestAnimationFrame(draw); }
        function size() { var b = canvas.getBoundingClientRect(); if (!b.width || !b.height) return; dpr = Math.min(2, window.devicePixelRatio || 1); W = b.width; H = b.height; canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); wake(); }
        new ResizeObserver(size).observe(canvas); size();

        // ─── Fingers: on a plate paint, on the sand turn, stay on a plate to see where it faces ───
        function local(e) { var b = canvas.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; }
        function hit(x, y) {
            for (var i = polys.length - 1; i >= 0; i--) { var q = polys[i].pts, inside = false; for (var a = 0, b = q.length - 1; a < q.length; b = a++) if ((q[a][1] > y) !== (q[b][1] > y) && x < (q[b][0] - q[a][0]) * (y - q[a][1]) / (q[b][1] - q[a][1]) + q[a][0]) inside = !inside; if (inside) return polys[i].i; }
            return -1;
        }
        var touch = null, api;
        canvas.addEventListener('pointerdown', function (e) {
            if (touch || e.button > 0 || !api.onPaint) return; var p = local(e), at = hit(p[0], p[1]);
            touch = { id: e.pointerId, x: p[0], yaw: s.yaw, paint: at >= 0, at: at, hold: 0 }; try { canvas.setPointerCapture(e.pointerId); } catch (x) { /* already gone */ }
            if (at >= 0) { api.onPaint(at, e.clientX, e.clientY); touch.hold = setTimeout(function () { s.peg = at; wake(); if (onHold) onHold(at); }, 380); }
        });
        canvas.addEventListener('pointermove', function (e) {
            if (!touch || e.pointerId !== touch.id) return; var p = local(e);
            if (!touch.paint) { s.yaw = Math.max(-32, Math.min(32, touch.yaw + (p[0] - touch.x) * 0.25)); sway = 0; wake(); return; }
            var at = hit(p[0], p[1]); if (at === touch.at) return; clearTimeout(touch.hold); s.peg = -1; touch.at = at; wake(); if (at >= 0) api.onPaint(at, e.clientX, e.clientY);
        });
        function up(e) { if (!touch || e.pointerId !== touch.id) return; clearTimeout(touch.hold); touch = null; s.peg = -1; wake(); }
        canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up); canvas.addEventListener('contextmenu', function (e) { e.preventDefault(); });

        api = {
            onPaint: null,
            show: function (o) { Object.keys(o).forEach(function (k) { if (k === 'lit') goal.lit = o.lit; else s[k] = o[k]; }); if (o.now) s.lit = goal.lit; wake(); },
            pop: function (i) { s.pops[i] = performance.now(); wake(); },
            sway: function () { if (calm) { s.yaw = s.yaw > 0 ? -22 : 22; } else sway = 1; wake(); },
            /** Middle of a plate on the screen. */
            spot: function (i) { var b = canvas.getBoundingClientRect(), p = polys.filter(function (q) { return q.i === i; })[0]; return p ? { x: b.left + p.mid[0], y: b.top + p.mid[1] } : null; },
            /** Smallest width and height of a plate, for the tests. */
            smallest: function () { return Math.min.apply(0, polys.map(function (p) { var x = p.pts.map(function (q) { return q[0]; }), y = p.pts.map(function (q) { return q[1]; }); return Math.min(Math.max.apply(0, x) - Math.min.apply(0, x), Math.max.apply(0, y) - Math.min.apply(0, y)); })); },
            resting: function () { return !frame; },
        };
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(wake);
        return api;
    };
})();
