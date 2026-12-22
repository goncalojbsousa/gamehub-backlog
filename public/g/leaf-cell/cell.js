/** Chip Thăm Tế Bào Lá · the living cell on a canvas (docs/nghiep-vu/82-leaf-cell.md). Game9K's own code. */
(function () {
    'use strict';
    window.CellScene = function (canvas, still) {
        var c = canvas.getContext('2d'), A = CellArt, W = 0, H = 0, dpr = 1, scale = 1, back = null, state = null, t = 0;
        var box = { x: 0, y: 0, w: 1, h: 1, r: 40 }, T = 60, nuc = { x: 0, y: 0, r: 40 }, inset = { top: 74, bottom: 74, side: 12 };
        var lanes = [[], []], crew = [], bits = [], words = [], rings = [], ion = null, spawn = 0, dark = 0, glow = 0, pointAt = 0, slow = 0;

        // ─── Room ────────────────────────────────────────────────────────────
        function rounded(x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
        function size() {
            var b = canvas.getBoundingClientRect(); if (!b.width || !b.height) return;
            dpr = Math.min(2, window.devicePixelRatio || 1) * scale; W = b.width; H = b.height; canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
            var top = inset.top, bottom = inset.bottom, w = Math.min(W - inset.side * 2, (H - top - bottom) * 2.3), h = Math.min(H - top - bottom, w * 1.12);
            box = { w: w, h: h, x: (W - w) / 2, y: top + (H - top - bottom - h) / 2, r: Math.min(w, h) * 0.23 };
            T = Math.min(w, h) * 0.29; nuc.r = Math.min(w, h) * 0.155; nuc.x = box.x + nuc.r * 1.62; nuc.y = box.y + box.h - nuc.r * 1.52;
            lanes = [lane(T * 0.31), lane(T * 0.8)]; back = null; if (state) arrange(true);
        }
        /** Points around the cell, `d` inside its wall, leaving out the corner of the nucleus and the ER. */
        function lane(d) {
            var x = box.x + d, y = box.y + d, w = box.w - 2 * d, h = box.h - 2 * d, r = Math.max(6, box.r - d * 0.6), out = [], step = 3, p = [];
            function line(x1, y1, x2, y2) { var n = Math.max(1, Math.round(Math.hypot(x2 - x1, y2 - y1) / step)); for (var i = 0; i < n; i++) p.push([x1 + (x2 - x1) * i / n, y1 + (y2 - y1) * i / n, Math.atan2(y2 - y1, x2 - x1)]); }
            function arc(cx, cy, a) { var n = Math.max(1, Math.round(r * Math.PI / 2 / step)); for (var i = 0; i < n; i++) { var q = a + Math.PI / 2 * i / n; p.push([cx + Math.cos(q) * r, cy + Math.sin(q) * r, q + Math.PI / 2]); } }
            // starts at the bottom left and runs clockwise: left side up, top, right side, bottom
            line(x, y + h - r, x, y + r); arc(x + r, y + r, Math.PI); line(x + r, y, x + w - r, y); arc(x + w - r, y + r, -Math.PI / 2); line(x + w, y + r, x + w, y + h - r); arc(x + w - r, y + h - r, 0); line(x + w - r, y + h, x + r, y + h); arc(x + r, y + h - r, Math.PI / 2);
            p.forEach(function (q) { if (Math.hypot(q[0] - nuc.x, q[1] - nuc.y) > nuc.r + T * (d < T * 0.5 ? 0.42 : 0.3) && Math.hypot(q[0] - erAt().x, q[1] - erAt().y) > nuc.r * 0.95) out.push(q); });
            return out;
        }
        function erAt() { return { x: nuc.x + nuc.r * 1.2, y: nuc.y - nuc.r * 0.05, len: nuc.r * 1.9 }; }

        // ─── Who is where ────────────────────────────────────────────────────
        var MAX = { chloroplast: 16, mitochondrion: 9, ribosome: 9, golgi: 5 };
        function arrange(hard) {
            var want = {}; Object.keys(MAX).forEach(function (id) { want[id] = Math.min(MAX[id], state.n[id]); });
            want.chloroplast = Math.min(want.chloroplast, { bright: 9, shade: 12 }[state.place] || 99); // fewer seats, so that they stay large enough to see
            Object.keys(want).forEach(function (id) {
                var mine = crew.filter(function (o) { return o.id === id; });
                while (mine.length > want[id]) { var o = mine.pop(); crew.splice(crew.indexOf(o), 1); }
                while (mine.length < want[id]) { var parent = mine[mine.length - 1], n = { id: id, x: parent ? parent.x : nuc.x, y: parent ? parent.y : nuc.y, a: parent ? parent.a : 0, k: hard ? 1 : 0.2, p: Math.random() * 7 }; mine.push(n); crew.push(n); }
            });
            // Chloroplasts line the wall; in strong sun they keep to the side walls, in shade they face the light.
            var by = function (id) { return crew.filter(function (o) { return o.id === id; }); }, outer = lanes[0], where = state.place;
            if (where === 'bright' || where === 'shade') { outer = outer.filter(function (q) { var up = Math.abs(Math.sin(q[2])); return where === 'bright' ? up > 0.6 : up < 0.55; }); }
            seat(by('chloroplast'), outer, T * 0.62);
            var inner = [], lists = ['mitochondrion', 'ribosome', 'golgi', 'ribosome', 'mitochondrion'].map(function (id) { return id; }), pool = { mitochondrion: by('mitochondrion'), ribosome: by('ribosome'), golgi: by('golgi') }, total = pool.mitochondrion.length + pool.ribosome.length + pool.golgi.length;
            var share = Object.keys(pool).map(function (id) { return { list: pool[id], used: 0 }; });
            for (var i = 0; i < total; i++) { share.sort(function (a, b) { return (a.used + 0.5) / (a.list.length || 1e-9) - (b.used + 0.5) / (b.list.length || 1e-9); }); var s = share.filter(function (q) { return q.used < q.list.length; })[0]; inner.push(s.list[s.used++]); }
            seat(inner, lanes[1], T * 0.56); inner.forEach(function (o, i) { o.off = [-0.13, 0.12, 0.02, -0.08, 0.15][i % 5] * T; });
            if (hard) crew.forEach(function (o) { var q = target(o); o.x = q[0]; o.y = q[1]; o.a = q[2]; });
        }
        function seat(list, path, len) {
            var room = path.length * 3, each = Math.min(len, room / Math.max(1, list.length) / 1.08);
            list.forEach(function (o, i) { o.path = path; o.len = each * ({ ribosome: 0.86, golgi: 1, mitochondrion: 1 }[o.id] || 1); o.at = (i + 0.5) / list.length; o.sway = Math.max(0, (room / list.length - each) / room) * 0.42; });
        }
        function target(o) {
            var n = o.path.length; if (!n) return [nuc.x, nuc.y, 0];
            var q = o.path[Math.max(0, Math.min(n - 1, Math.round((o.at + Math.sin(t * 0.35 + (still ? 0 : o.p * 0.2)) * o.sway) * n)))], a = q[2];
            if (a > Math.PI / 2 || a < -Math.PI / 2) a += a > 0 ? -Math.PI : Math.PI; // faces stay the right way up
            if (Math.abs(a) > 1.45) a = a > 0 ? 1.45 : -1.45;
            if (o.id === 'chloroplast') a *= state.place === 'bright' ? 1 : 0.8; else a *= o.id === 'ribosome' ? 0.25 : 0.45;
            var off = o.off || 0; return [q[0] - Math.sin(q[2]) * off, q[1] + Math.cos(q[2]) * off, a + off / T * 1.5];
        }

        // ─── Background, painted once ────────────────────────────────────────
        function paintBack() {
            back = document.createElement('canvas'); back.width = canvas.width; back.height = canvas.height; var real = c; c = back.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0);
            var g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#d8f08c'); g.addColorStop(1, '#7cc05a'); c.fillStyle = g; c.fillRect(0, 0, W, H);
            // neighbouring cells of the leaf
            var gap = 13, cols = [box.x - box.w - gap, box.x, box.x + box.w + gap], rows = [box.y - box.h - gap, box.y, box.y + box.h + gap];
            cols.forEach(function (x, i) { rows.forEach(function (y, j) {
                if (i === 1 && j === 1) return; var off = i === 1 ? 0 : box.h * 0.22 * (i ? 1 : -1);
                rounded(x, y + off, box.w, box.h, box.r); c.fillStyle = 'rgba(240,252,200,.5)'; c.fill(); c.lineWidth = 9; c.strokeStyle = 'rgba(94,160,66,.55)'; c.stroke();
                rounded(x + T * 0.9, y + off + T * 0.9, box.w - T * 1.8, box.h - T * 1.8, box.r * 0.7); c.fillStyle = 'rgba(190,232,236,.5)'; c.fill();
                c.globalAlpha = 0.42; for (var k = 0; k < 16; k++) { var u = k / 16 * Math.PI * 2, px = x + box.w / 2 + Math.cos(u) * (box.w / 2 - T * 0.36) , py = y + off + box.h / 2 + Math.sin(u) * (box.h / 2 - T * 0.36); if (px > -40 && px < W + 40 && py > -40 && py < H + 40) A.put(c, 'chloroplast', px, py, T * 0.42, u + 1.57, dpr, { sleep: true }); } c.globalAlpha = 1;
            }); });
            // this cell: shadow, wall, membrane, cytoplasm
            rounded(box.x - 5, box.y + 7, box.w + 10, box.h + 8, box.r + 6); c.fillStyle = 'rgba(30,80,36,.3)'; c.fill();
            rounded(box.x - 8, box.y - 8, box.w + 16, box.h + 16, box.r + 8); g = c.createLinearGradient(0, box.y, 0, box.y + box.h); g.addColorStop(0, '#c4e86f'); g.addColorStop(1, '#6fb045'); c.fillStyle = g; c.fill(); c.lineWidth = 2.5; c.strokeStyle = '#3f7f31'; c.stroke();
            rounded(box.x, box.y, box.w, box.h, box.r); g = c.createRadialGradient(box.x + box.w * 0.4, box.y + box.h * 0.25, 10, W / 2, box.y + box.h / 2, Math.max(box.w, box.h) * 0.75); g.addColorStop(0, '#fffde4'); g.addColorStop(0.6, '#f0f7c0'); g.addColorStop(1, '#cfe69a'); c.fillStyle = g; c.fill(); c.lineWidth = 4; c.strokeStyle = '#f1a93a'; c.stroke(); c.lineWidth = 1.4; c.strokeStyle = 'rgba(255,255,255,.85)'; c.stroke();
            c = real;
        }
        function vacuole(calm) {
            var d = T * 1.08, k = calm ? 0 : Math.sin(t * 0.8) * 1.6, x = box.x + d - k, y = box.y + d - k, w = box.w - 2 * d + 2 * k, h = box.h - 2 * d + 2 * k; if (w < 20 || h < 20) return;
            c.save(); rounded(x, y, w, h, Math.min(w, h) * 0.32);
            var g = c.createLinearGradient(x, y, x + w * 0.5, y + h); g.addColorStop(0, '#eefcff'); g.addColorStop(0.5, '#bfe9f8'); g.addColorStop(1, '#86cdec'); c.fillStyle = g; c.fill(); c.lineWidth = 3; c.strokeStyle = '#4c9ecb'; c.stroke();
            c.beginPath(); c.lineCap = 'round'; c.lineWidth = Math.max(4, T * 0.1); c.strokeStyle = 'rgba(255,255,255,.7)'; c.arc(x + w * 0.24, y + h * 0.26, Math.min(w, h) * 0.13, Math.PI, Math.PI * 1.5); c.stroke(); c.restore();
        }
        function beams(L) {
            if (L <= 0.02) return; c.save(); c.globalAlpha = 0.3 * L; c.fillStyle = '#fffbd0';
            for (var i = 0; i < 4; i++) { var x = W * (0.12 + i * 0.27) + Math.sin(t * 0.22 + i) * 14, w = W * 0.085; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + w, 0); c.lineTo(x + w - W * 0.16, H); c.lineTo(x - w * 0.5 - W * 0.16, H); c.fill(); } c.restore();
        }

        // ─── What travels ────────────────────────────────────────────────────
        function pick(id) { var l = crew.filter(function (o) { return o.id === id; }); return l[Math.floor(Math.random() * l.length)]; }
        function send(kind, from, to, end) { if (!from || !to || bits.length > 46) return; bits.push({ kind: kind, x0: from.x, y0: from.y, x1: to.x, y1: to.y, mx: (from.x + to.x) / 2 + (Math.random() - 0.5) * T * 1.1, my: (from.y + to.y) / 2 + (Math.random() - 0.5) * T * 1.1, u: 0, v: 1 / (0.9 + Math.hypot(from.x - to.x, from.y - to.y) / 190), end: end, s: kind === 'vesicle' ? 0.25 : 0.2 }); }
        function gate(o) { var x = o.x, y = o.y, d = [x - box.x, box.x + box.w - x, y - box.y, box.y + box.h - y], m = d.indexOf(Math.min.apply(null, d)); return m === 0 ? { x: box.x, y: y } : m === 1 ? { x: box.x + box.w, y: y } : m === 2 ? { x: x, y: box.y } : { x: x, y: box.y + box.h }; }
        var turn = 0;
        function traffic(dt, L) {
            var flow = CellCore.rate(state) / Math.max(1e-9, CellCore.demand(state)); spawn -= dt * (0.35 + 0.65 * Math.min(1, flow)); if (spawn > 0) return; spawn = 0.24; turn = (turn + 1) % 4;
            if (turn === 0 && (L > 0.1 || state.starch > 0)) send('sugar', pick('chloroplast'), pick('mitochondrion'));
            if (turn === 1) send('atp', pick('mitochondrion'), pick('ribosome'));
            if (turn === 2) { var via = state.n.er && Math.random() < 0.5 ? { x: erAt().x + nuc.r * 0.5, y: erAt().y } : null; send('protein', pick('ribosome'), via || pick('golgi')); if (via) send('protein', via, pick('golgi')); }
            if (turn === 3) { var g = pick('golgi'); if (g) send('vesicle', g, gate(g), true); }
        }

        // ─── One picture ─────────────────────────────────────────────────────
        function frame(dt) {
            if (!W) size(); if (!W || !state) return;
            slow = dt > 0.034 ? slow + dt : Math.max(0, slow - dt * 0.5); if (slow > 3 && scale > 0.55) { scale *= 0.8; slow = 0; size(); }
            t += still ? 0 : dt; var L = CellCore.light(state), night = 1 - L; dark += (night - dark) * Math.min(1, dt * 1.6); if (still) dark = night;
            if (!back) paintBack();
            c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(back, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0);
            beams(L); vacuole(still);
            if (dark > 0.02) { c.globalCompositeOperation = 'multiply'; c.fillStyle = 'rgb(' + Math.round(255 - 178 * dark) + ',' + Math.round(255 - 152 * dark) + ',' + Math.round(255 - 52 * dark) + ')'; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'source-over'; }
            // nucleus and ER in their corner, on a bed of cytoplasm
            var e = erAt(); c.beginPath(); c.arc(nuc.x, nuc.y, nuc.r * 1.34, 0, 7); c.fillStyle = 'rgb(' + Math.round(243 - 168 * dark) + ',' + Math.round(249 - 148 * dark) + ',' + Math.round(203 - 41 * dark) + ')'; c.fill();
            if (state.n.er) A.put(c, 'er', e.x, e.y, e.len, 0, dpr);
            var ph = CellCore.phase(state).id; if (ph === 's' || ph === 'ready') { c.beginPath(); c.arc(nuc.x, nuc.y, nuc.r * (1.16 + 0.05 * Math.sin(t * 4)), 0, 7); c.fillStyle = ph === 's' ? 'rgba(160,120,255,.42)' : 'rgba(255,214,80,.55)'; c.fill(); }
            A.put(c, 'nucleus', nuc.x, nuc.y, nuc.r * 2, 0, dpr);
            var stock = Math.min(1, state.starch / Math.max(1e-9, CellCore.starchRoom(state))), ease = Math.min(1, dt * 2.4);
            crew.forEach(function (o) {
                var q = target(o); o.x += (q[0] - o.x) * ease; o.y += (q[1] - o.y) * ease; o.a += (q[2] - o.a) * ease; o.k += (1 - o.k) * Math.min(1, dt * 5);
                var bob = still ? 0 : Math.sin(t * 1.5 + o.p) * 1.5, beat = o.id === 'mitochondrion' && !still ? 1 + 0.03 * Math.sin(t * 5 + o.p) : 1;
                if (o.id === 'mitochondrion' && dark > 0.2) { c.beginPath(); c.arc(o.x, o.y + bob, o.len * 0.62, 0, 7); c.fillStyle = 'rgba(255,170,70,' + 0.24 * dark + ')'; c.fill(); }
                A.put(c, o.id, o.x, o.y + bob, Math.round(o.len) * 1, o.a, dpr, o.id === 'chloroplast' ? { sleep: night > 0.6, starch: Math.round(stock * 6) / 6 } : null);
                if (o.k < 0.97 || beat !== 1 && false) { c.beginPath(); c.arc(o.x, o.y, o.len * (0.4 + o.k * 0.4), 0, 7); c.lineWidth = 3; c.strokeStyle = 'rgba(255,255,255,' + (1 - o.k) + ')'; c.stroke(); }
            });
            traffic(dt, L);
            bits = bits.filter(function (b) {
                b.u += b.v * dt; if (b.u >= 1) { if (b.end) rings.push({ x: b.x1, y: b.y1, u: 0, col: '255,150,200' }); return false; }
                var u = b.u * b.u * (3 - 2 * b.u), i = 1 - u, x = i * i * b.x0 + 2 * i * u * b.mx + u * u * b.x1, y = i * i * b.y0 + 2 * i * u * b.my + u * u * b.y1;
                A.put(c, b.kind, x, y, Math.max(15, T * b.s), 0, dpr); return true;
            });
            if (ion) {
                ion.u = Math.min(1, ion.u + dt * 1.2); var s = gateIon(), r = Math.max(23, T * 0.34), hop = still ? 0 : Math.sin(t * 2.4) * 4;
                c.beginPath(); c.arc(s.x, s.y + hop, r * (1.25 + 0.08 * Math.sin(t * 4)), 0, 7); c.fillStyle = pointAt > 0 ? 'rgba(255,214,70,.95)' : 'rgba(255,255,255,.88)'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#ffb41f'; c.stroke();
                A.put(c, ion.id, s.x, s.y + hop, Math.round(r * 1.5), 0, dpr);
            }
            if (pointAt > 0) { pointAt -= dt; if (!ion || pointWhat === 'cell') { c.beginPath(); c.arc(box.x + box.w * 0.56, box.y + box.h * 0.45, 34 + 16 * Math.abs(Math.sin(t * 3)), 0, 7); c.lineWidth = 5; c.strokeStyle = 'rgba(255,190,30,.95)'; c.stroke(); } }
            rings = rings.filter(function (q) { q.u += dt * 2.2; if (q.u >= 1) return false; c.beginPath(); c.arc(q.x, q.y, 6 + 26 * q.u, 0, 7); c.lineWidth = 3.4 * (1 - q.u) + 0.4; c.strokeStyle = 'rgba(' + q.col + ',' + (1 - q.u) + ')'; c.stroke(); return true; });
            if (glow > 0) { glow -= dt; rounded(box.x, box.y, box.w, box.h, box.r); c.lineWidth = 12; c.strokeStyle = 'rgba(255,214,80,' + Math.max(0, glow) + ')'; c.stroke(); }
            c.textAlign = 'center'; c.lineJoin = 'round';
            words = words.filter(function (w) { w.u += dt; if (w.u > 1) return false; c.globalAlpha = Math.min(1, (1 - w.u) * 2.4); c.font = "800 " + w.size + "px 'Baloo 2', sans-serif"; c.lineWidth = 5; c.strokeStyle = 'rgba(28,66,36,.85)'; c.strokeText(w.text, w.x, w.y - w.u * 40); c.fillStyle = w.col; c.fillText(w.text, w.x, w.y - w.u * 40); c.globalAlpha = 1; return true; });
        }
        var pointWhat = '';
        function gateIon() { return { x: Math.min(W - 34, box.x + box.w + 8 + (1 - ion.u) * 60), y: box.y + box.h * 0.36 }; }
        function word(x, y, text, col, px) { if (words.length < 14) words.push({ x: Math.max(40, Math.min(W - 40, x)), y: y, text: text, col: col || '#fff', size: px || 21, u: 0 }); }

        size(); if (window.ResizeObserver) new ResizeObserver(function () { size(); if (still) frame(0); }).observe(canvas); else addEventListener('resize', size);
        return {
            set: function (s, hard) { var moved = state && state.place !== s.place; state = s; if (hard) { crew = []; bits = []; ion = null; back = null; } arrange(hard || moved); },
            frame: frame, inset: function (o) { inset = o; size(); },
            hit: function (x, y) { if (ion) { var s = gateIon(); if (Math.hypot(x - s.x, y - s.y) < 40) return 'ion'; } return x > box.x - 8 && x < box.x + box.w + 8 && y > box.y - 8 && y < box.y + box.h + 8 ? 'cell' : ''; },
            /** A tap: water, CO2 and minerals come in through the membrane. */
            feed: function (x, y, text) { rings.push({ x: x, y: y, u: 0, col: '255,255,255' }); var g = gate({ x: x, y: y }), m = pick(['chloroplast', 'ribosome'][Math.random() < 0.5 ? 0 : 1]); if (!still && m) send(['co2', 'water', 'nitrate'][Math.floor(t * 7) % 3], g, m); word(x, y - 14, text, '#fff7c4'); },
            word: word, ion: function (id) { ion = { id: id, u: still ? 1 : 0 }; }, takeIon: function () { var s = gateIon(), id = ion.id; ion = null; for (var i = 0; i < 3; i++) send(id, s, pick(id === 'co2' ? 'chloroplast' : 'ribosome')); rings.push({ x: s.x, y: s.y, u: 0, col: '255,214,80' }); return s; }, hasIon: function () { return !!ion; },
            party: function () { glow = 1; for (var i = 0; i < 6; i++) rings.push({ x: box.x + Math.random() * box.w, y: box.y + Math.random() * box.h, u: -i * 0.12 > 0 ? 0 : 0, col: '255,214,80' }); },
            point: function (what) { pointWhat = what; pointAt = 4; }, center: function () { return { x: box.x + box.w * 0.55, y: box.y + box.h * 0.45 }; },
        };
    };

    // ─── The true-to-scale view ──────────────────────────────────────────────
    /** Draws one of three fields of view; every part has its real length (text.js SIZES). */
    window.CellScale = function (canvas, k) {
        var X = CellText, f = X.SCALES[k], S = X.SIZES, w = canvas.width, h = canvas.height, c = canvas.getContext('2d'), u = Math.min(w, h) / f.field, A = CellArt; c.setTransform(1, 0, 0, 1, 0, 0);
        c.fillStyle = '#eff6cc'; c.fillRect(0, 0, w, h); c.save(); c.translate(w / 2, h / 2);
        function put(id, x, y, len, a) { c.save(); c.translate(x * u, y * u); c.rotate(a || 0); A.draw(c, id, len * u, { starch: 0.6 }); c.restore(); }
        function dot(x, y, d) { c.beginPath(); c.arc(x * u, y * u, Math.max(0.8, d * u / 2), 0, 7); c.fill(); }
        if (f.id === 'cell') {
            var a = S.cell[0]; c.beginPath(); c.roundRect(-a / 2 * u, -a / 2 * u, a * u, a * u, a * 0.24 * u); c.fillStyle = '#fbfde2'; c.fill(); c.lineWidth = 0.35 * u; c.strokeStyle = '#7dbb4a'; c.stroke();
            c.beginPath(); c.roundRect(-3.6 * u, -3.4 * u, 7.8 * u, 6.6 * u, 2.4 * u); c.fillStyle = '#c4eaf8'; c.fill(); c.lineWidth = 0.1 * u; c.strokeStyle = '#4c9ecb'; c.stroke();
            put('nucleus', -3.6, 3.7, S.nucleus[0]); [[-4.2, -5.9, 0], [1.2, -6, 0], [5.8, -4.2, 1.2], [5.9, 1.4, 1.5], [-5.9, -1.6, 1.5], [4.6, 5.6, -0.4]].forEach(function (p) { put('chloroplast', p[0], p[1], S.chloroplast[0], p[2]); });
            var spots = [[-3.2, -4.2], [-1.6, -4], [2.9, -4.1], [4.5, -2], [4.9, -0.7], [4.8, 3.3], [3.6, 3.9], [2.2, 3.8], [0.6, 4], [-0.6, 5.6], [1.4, 5.7], [-4.5, 0.4], [-4.3, -2.6], [6.1, -1.3], [-6.3, 1.5], [0.9, 4.9]], i; spots.forEach(function (p, i) { put('mitochondrion', p[0], p[1], 0.95, i * 1.1); });
            [[-2.4, -4], [0.6, -4.2], [4.6, 0.6], [4.7, 2.1], [-0.9, 4.5], [-4.6, -0.7], [2.9, 4.7], [-5.6, 1]].forEach(function (p, i) { put('golgi', p[0], p[1], S.golgi[0], i * 0.7); });
        } else if (f.id === 'middle') {
            put('mitochondrion', -0.5, -0.62, 0.98, 0.25); put('mitochondrion', 0.75, 0.72, 0.9, -0.5); put('golgi', 0.55, -0.35, S.golgi[0], 0.3); c.fillStyle = '#6e47c2';
            for (i = 0; i < 90; i++) { var x = (i * 0.7548777 % 1 - 0.5) * 2.4, y = (i * 0.5698403 % 1 - 0.5) * 2.4; dot(x, y, S.ribosome[0]); }
            c.lineCap = 'round'; for (i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-1.4 * u, (0.35 + i * 0.2) * u); c.bezierCurveTo(-0.9 * u, (0.2 + i * 0.2) * u, -0.5 * u, (0.6 + i * 0.2) * u, 0.05 * u, (0.4 + i * 0.2) * u); c.lineWidth = S.er[0] * u; c.strokeStyle = '#1b6f93'; c.stroke(); c.lineWidth = S.er[0] * 0.62 * u; c.strokeStyle = '#8bdcf0'; c.stroke(); }
        } else {
            var m = S.membrane[0], y0 = 0.034; c.fillStyle = '#ffd98a'; c.fillRect(-w, (y0 - m / 2) * u, 2 * w, m * u); c.strokeStyle = '#a96a0a'; c.lineWidth = 1.4;
            for (x = -0.16; x < 0.16; x += 0.0026) [-1, 1].forEach(function (s) { c.beginPath(); c.arc(x * u, (y0 + s * (m / 2 - 0.0011)) * u, 0.0012 * u, 0, 7); c.fillStyle = '#ffb938'; c.fill(); c.stroke(); });
            c.beginPath(); c.moveTo(-0.08 * u, -0.012 * u); c.bezierCurveTo(-0.03 * u, -0.034 * u, 0.02 * u, 0.008 * u, 0.08 * u, -0.026 * u); c.lineWidth = 0.0013 * u; c.strokeStyle = '#4d6fd6'; c.stroke();
            [-0.042, 0, 0.041].forEach(function (x, i) { var d = S.ribosome[0], y = [-0.03, -0.022, -0.025][i]; c.lineWidth = 0.0009 * u; c.strokeStyle = '#4a2f91'; c.beginPath(); c.ellipse(x * u, (y - d * 0.16) * u, d * 0.5 * u, d * 0.37 * u, 0, 0, 7); c.fillStyle = '#a684ee'; c.fill(); c.stroke(); c.beginPath(); c.ellipse(x * u, (y + d * 0.28) * u, d * 0.42 * u, d * 0.22 * u, 0, 0, 7); c.fillStyle = '#8d68dc'; c.fill(); c.stroke(); });
        }
        c.restore();
        // scale bar
        var bw = f.bar * u, px = Math.min(w, h) / 320; c.fillStyle = 'rgba(255,255,255,.88)'; c.beginPath(); c.roundRect(10 * px, h - 44 * px, bw + 24 * px, 34 * px, 9 * px); c.fill();
        c.fillStyle = '#1e4a35'; c.fillRect(22 * px, h - 20 * px, bw, 4 * px); c.font = '800 ' + 15 * px + "px Jakarta, sans-serif"; c.textAlign = 'center'; c.fillText(f.bar >= 1 ? f.bar + ' µm' : Math.round(f.bar * 1000) + ' nm', 22 * px + bw / 2, h - 25 * px);
    };
})();
