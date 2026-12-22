/** Chip Giữ Nhịp Tim · the living map: lungs, heart, six organs and the red cells between them. Game9K's own code. */
(function (root) {
    'use strict';
    root.BeatScene = function (canvas, names, still) {
        var A = root.BeatArt, P = root.BeatCore, c = canvas.getContext('2d'), W = 0, H = 0, dpr = 1, G = null, base = null, baseKey = '', sprites = {};
        var cells = [], bits = [], phase = 0, breath = 0, t = 0, bounce = {}, push = 0, old = null, gone = null, s = null, slow = 0, few = false;
        var IDS = P.ORGANS.map(function (o) { return o.id; });

        function size() {
            var b = canvas.getBoundingClientRect(); W = Math.max(200, b.width); H = Math.max(180, b.height); dpr = Math.min(few ? 1.25 : 2, root.devicePixelRatio || 1);
            canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
            var big = W > 560 && H > 560, view = canvas.parentNode, bank = view.querySelector('.bank'), acts = view.querySelector('.acts'), top = bank.offsetTop + bank.parentNode.offsetTop + bank.offsetHeight + (H < 300 ? -14 : 4), low = H - acts.offsetTop + (big ? 44 : 28), h = H - top - low, w = Math.min(W - (big ? 56 : 12), h * 1.9), u = Math.min(h / 290, w / 370), cx = W / 2;
            G = { cx: cx, u: u, L: cx - w / 2 + 14 * Math.min(1.4, u), R: cx + w / 2 - 14 * Math.min(1.4, u), yL: top + h * 0.17, yH: top + h * 0.47, yT: top + h * 0.69, yO: top + h * 0.835, yB: top + h * 0.985, tube: Math.max(13, 21 * u) };
            G.lung = h * 0.34; G.heart = h * 0.31; var room = (G.R - G.L - G.tube * 2.2) / 6; G.organ = Math.min(h * 0.235, room * 0.98);
            G.room = room - 3; G.x = {}; IDS.forEach(function (id, i) { G.x[id] = G.L + G.tube * 1.1 + room * (i + 0.5); });
            G.ways = {}; IDS.forEach(function (id) { G.ways[id] = way(id); }); base = null; sprites = {};
        }
        /** Corners rounded, then cut into even small steps: the same line is drawn and travelled. */
        function line(pts, r) {
            var out = [], raw = [pts[0]];
            for (var i = 1; i < pts.length - 1; i++) {
                var a = pts[i - 1], b = pts[i], d = pts[i + 1], l1 = Math.hypot(a[0] - b[0], a[1] - b[1]), l2 = Math.hypot(d[0] - b[0], d[1] - b[1]), q = Math.min(r, l1 / 2, l2 / 2);
                var p1 = [b[0] + (a[0] - b[0]) / l1 * q, b[1] + (a[1] - b[1]) / l1 * q], p2 = [b[0] + (d[0] - b[0]) / l2 * q, b[1] + (d[1] - b[1]) / l2 * q];
                for (var k = 0; k <= 8; k++) { var v = k / 8, m = 1 - v; raw.push([m * m * p1[0] + 2 * m * v * b[0] + v * v * p2[0], m * m * p1[1] + 2 * m * v * b[1] + v * v * p2[1]]); }
            }
            raw.push(pts[pts.length - 1]);
            for (i = 1; i < raw.length; i++) { var n = Math.max(1, Math.round(Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1]) / 4)); for (k = 0; k < n; k++) out.push([raw[i - 1][0] + (raw[i][0] - raw[i - 1][0]) * k / n, raw[i - 1][1] + (raw[i][1] - raw[i - 1][1]) * k / n]); }
            return out;
        }
        function way(id) {
            var h = G.heart, lx = G.lung * 0.36, ym = (G.yL + G.lung * 0.42 + G.yH - h * 0.42) / 2 + 2, r = 24 * G.u, ly = G.yL + G.lung * 0.27, x = G.x[id];
            var a = line([[G.cx - h * 0.2, G.yH - h * 0.2], [G.cx - h * 0.2, ym], [G.cx - lx, ym], [G.cx - lx, ly], [G.cx + lx, ly], [G.cx + lx, ym], [G.cx + h * 0.2, ym], [G.cx + h * 0.2, G.yH - h * 0.2]], r);
            var b = line([[G.cx + h * 0.2, G.yH], [G.R, G.yH], [G.R, G.yT], [x, G.yT], [x, G.yB], [G.L, G.yB], [G.L, G.yH], [G.cx - h * 0.2, G.yH]], r);
            var lung = 0, organ = 0; a.forEach(function (p, i) { if (!lung && p[0] >= G.cx) lung = i; }); b.forEach(function (p, i) { if (!organ && i > 10 && Math.abs(p[0] - x) < 2 && p[1] >= G.yO) organ = i + a.length; });
            return { p: a.concat(b), lung: lung, organ: organ, split: a.length };
        }
        function open(id) { return s.n[id] > 0; }
        function tube(g, pts, from, to, k) {
            [[G.tube + 5, k[2]], [G.tube, k[1]], [G.tube * 0.55, k[0]]].forEach(function (q) { g.beginPath(); for (var i = from; i < to; i++) { if (i === from) g.moveTo(pts[i][0], pts[i][1]); else g.lineTo(pts[i][0], pts[i][1]); } g.lineWidth = q[0]; g.strokeStyle = q[1]; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); });
        }
        var RED = ['#ffc2bd', '#ff9d9b', '#d8495f'], PLUM = ['#e6ccef', '#cfa5de', '#8a55a5'];
        function paint() {
            var key = IDS.filter(open).join() + W + 'x' + H; if (base && key === baseKey) return; baseKey = key;
            base = document.createElement('canvas'); base.width = canvas.width; base.height = canvas.height; var g = base.getContext('2d'); g.scale(dpr, dpr);
            var q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, '#fff3e4'); q.addColorStop(0.55, '#ffe0d2'); q.addColorStop(1, '#ffc6bb'); g.fillStyle = q; g.fillRect(0, 0, W, H);
            // Soft tissue in the back: big round cells, the same every time.
            for (var i = 0; i < 26; i++) { var x = (i * 0.618034 % 1) * W, y = (i * 0.381966 + 0.13) % 1 * H, r = 22 + (i * 7 % 5) * 13; g.beginPath(); g.ellipse(x, y, r * 1.15, r, i, 0, 7); g.fillStyle = i % 3 ? 'rgba(255,255,255,.2)' : 'rgba(255,150,140,.13)'; g.fill(); g.beginPath(); g.arc(x + r * 0.25, y - r * 0.1, r * 0.24, 0, 7); g.fillStyle = 'rgba(240,130,130,.13)'; g.fill(); }
            // Purple first, red over it, one branch for each open organ.
            var list = IDS.filter(open);
            function part(k, f) { list.forEach(function (id) { var w = G.ways[id]; f(w, k); }); }
            part(PLUM, function (w, k) { tube(g, w.p, w.organ, w.p.length, k); }); part(RED, function (w, k) { tube(g, w.p, w.split, w.organ + 1, k); });
            // Joints where the branches meet: draw the inner colours again so no outline crosses a pipe.
            [[PLUM, 1], [PLUM, 2], [RED, 1], [RED, 2]].forEach(function (z) { list.forEach(function (id) { var w = G.ways[id], from = z[0] === RED ? w.split : w.organ, to = z[0] === RED ? w.organ + 1 : w.p.length; g.beginPath(); for (var i = from; i < to; i++) g[i === from ? 'moveTo' : 'lineTo'](w.p[i][0], w.p[i][1]); g.lineWidth = z[1] === 1 ? G.tube : G.tube * 0.55; g.strokeStyle = z[0][z[1] === 1 ? 1 : 0]; g.lineJoin = 'round'; g.stroke(); }); });
            var w = G.ways.brain; tube(g, w.p, 0, w.lung + 1, PLUM); tube(g, w.p, w.lung, w.split, RED);
            // Little arrows: which way it flows.
            g.lineCap = 'round'; g.lineJoin = 'round';
            [[G.R, (G.yH + G.yT) / 2, 1.57, RED], [G.L, (G.yH + G.yB) / 2, -1.57, PLUM], [(G.cx + G.R) / 2 + G.heart * 0.1, G.yH, 0, RED], [(G.cx + G.L) / 2 - G.heart * 0.1, G.yH, 0, PLUM]].forEach(function (m) { g.save(); g.translate(m[0], m[1]); g.rotate(m[2]); g.beginPath(); g.moveTo(-3.5, -5); g.lineTo(3, 0); g.lineTo(-3.5, 5); g.lineWidth = 3; g.strokeStyle = m[3][2]; g.stroke(); g.restore(); });
        }
        function sprite(kind) {
            if (sprites[kind]) return sprites[kind];
            var px = G.tube * (kind === 'old' ? 2.1 : 1.32), k = document.createElement('canvas'); k.width = k.height = Math.ceil(px * 1.15 * dpr); var g = k.getContext('2d'); g.scale(dpr, dpr); g.translate(px * 0.575, px * 0.575);
            if (kind === 'white' || kind === 'platelet') A.draw(g, kind, px * (kind === 'white' ? 1.02 : 0.72)); else A.draw(g, 'cell', px, { poor: kind === 'poor' || kind === 'old', old: kind === 'old' });
            return (sprites[kind] = { k: k, w: px * 1.15 });
        }
        function pick() { // more red cells go where more blood flows
            var list = IDS.filter(open), sum = 0; list.forEach(function (id) { sum += Math.sqrt(s.n[id]) * P.need(s, id); });
            var r = Math.random() * sum; for (var i = 0; i < list.length; i++) { r -= Math.sqrt(s.n[list[i]]) * P.need(s, list[i]); if (r <= 0) return list[i]; } return list[0];
        }
        function crowd() {
            var want = Math.min(few ? 22 : 46, 12 + Math.round(Math.sqrt(s.lv.cell) * 4.2));
            while (cells.length < want) { var i = cells.length, id = pick(); cells.push({ id: id, d: (i * 0.618034 % 1) * G.ways[id].p.length, lane: (i * 0.37 % 1) - 0.5, full: false, set: true, kind: i % 17 === 8 ? 'white' : i % 17 === 13 ? 'platelet' : 'cell', i: i }); }
            cells.forEach(function (q) { if (q.set) { var w = G.ways[q.id]; q.set = false; q.full = q.d >= w.lung && q.d < w.organ; } });
            if (cells.length > want) cells.length = want;
        }
        function bubble(x, y, col, up, wide) { if (bits.length < 40) bits.push({ x: x + (Math.random() - 0.5) * (wide || 10), y: y, r: (2 + Math.random() * 2.4) * Math.max(1, G.u), col: col, up: up, life: 1 }); }
        function at(w, d) { return w.p[Math.max(0, Math.min(w.p.length - 1, Math.floor(d)))]; }
        function move(dt, f) {
            var v = (34 + s.hr * 0.62) * G.u / 4 * (still ? 1 : 0.55 + 1.25 * Math.exp(-phase * 4.5));
            cells.forEach(function (q) {
                var w = G.ways[q.id], was = q.d; q.d += v * dt * (0.94 + 0.12 * (q.i * 0.29 % 1));
                if (was < w.lung && q.d >= w.lung) { q.full = (q.i * 0.618 + Math.floor(t / 7) * 0.31) % 1 < f; if (q.kind === 'cell' && q.i % 3 === 0) bubble(G.cx, G.yL - G.lung * 0.3, 'rgba(120,120,140,.5)', 26, 8); }
                if (was < w.organ && q.d >= w.organ) { if (q.full && q.kind === 'cell') { bounce[q.id] = 1; bubble(G.x[q.id], G.yO - G.organ * 0.3, '#43c3e6', 22, G.organ * 0.5); } q.full = false; }
                if (q.d >= w.p.length) { q.d -= w.p.length; q.id = pick(); }
            });
            if (s.old && !old) old = { d: 0, id: 'brain' }; if (!s.old) old = null;
            if (old) { old.d += v * dt * 0.45; if (old.d >= G.ways[old.id].p.length) old.d = 0; }
            if (gone) { gone.t += dt; if (gone.t > 1.3) gone = null; }
        }
        /** Each face of each character is drawn once per size, then copied. */
        function character(id, x, y, size, o, k) {
            var key = id + Math.round(size) + (o.off ? 'off' : o.mood + (o.blink ? 1 : 0)), m = sprites[key];
            if (!m) { var w = size * 1.5, q = document.createElement('canvas'); q.width = q.height = Math.ceil(w * dpr); var g = q.getContext('2d'); g.scale(dpr, dpr); g.translate(w / 2, w / 2); A.draw(g, id, size, o); m = sprites[key] = { k: q, w: q.width / dpr }; }
            var a = m.w * (k ? k[0] : 1), b = m.w * (k ? k[1] : 1); c.drawImage(m.k, x - a / 2, y - b / 2, a, b);
        }
        function ring(x, y, r, col) { c.beginPath(); c.arc(x, y, r, 0, 7); c.lineWidth = 4; c.strokeStyle = col; c.stroke(); }

        function draw(f, narrow, hint) {
            paint(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(base, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0);
            var blink = t % 4.3 < 0.13, air = still ? 0 : Math.sin(breath * Math.PI * 2), beat = still ? 0 : Math.exp(-phase * 6) * 0.13 + push * 0.1;
            var tired = s.act === 2 && s.tired > 0.6;
            character('lung', G.cx, G.yL, G.lung, { mood: P.fitOf(s, 'lung') < 1 || narrow === 'lung' && f < 1 ? 'tired' : 'happy', blink: blink }, [1 + air * 0.045, 1 + air * 0.03]);
            cells.forEach(function (q) {
                var w = G.ways[q.id], p = at(w, q.d), n = at(w, q.d + 2), a = Math.atan2(n[1] - p[1], n[0] - p[0]), m = sprite(q.kind !== 'cell' ? (q.kind === 'white' ? (s.seen.white ? 'white' : q.full ? 'cell' : 'poor') : s.seen.platelet ? 'platelet' : q.full ? 'cell' : 'poor') : q.full ? 'cell' : 'poor'), o = q.lane * G.tube * 0.2;
                c.drawImage(m.k, p[0] - Math.sin(a) * o - m.w / 2, p[1] + Math.cos(a) * o - m.w / 2 + Math.sin(t * 5 + q.i) * 0.8, m.w, m.w);
            });
            IDS.forEach(function (id, i) {
                var x = G.x[id], on = open(id), b = bounce[id] || 0, w = on ? Math.sin(t * 2 + i) * 0.012 : 0;
                character(id, x, G.yO + (on ? 0 : 2), G.organ * (on ? 1 : 0.86), on ? { mood: f < 0.98 || (id === 'muscle' && tired) ? 'tired' : b > 0.35 ? 'wow' : 'happy', blink: (t + i * 0.7) % 3.9 < 0.13 } : { off: true }, [1 + b * 0.07 + w, 1 - b * 0.05 - w]);
                c.font = '700 14px Jakarta, system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; var ty = G.yB + G.tube * 0.5 + 12;
                c.lineWidth = 4; c.lineJoin = 'round'; c.strokeStyle = 'rgba(255,240,232,.92)'; c.strokeText(names[id], x, ty, G.room); c.fillStyle = on ? '#5a1f3f' : '#8d6273'; c.fillText(names[id], x, ty, G.room);
            });
            if (hint === 'scene') ring(G.cx, G.yH, G.heart * (0.6 + 0.07 * Math.sin(t * 5)), 'rgba(255,190,60,' + (0.65 + 0.3 * Math.sin(t * 5)) + ')');
            character('pump', G.cx, G.yH, G.heart, { mood: P.fitOf(s, 'pump') < 1 ? 'tired' : push > 0.3 ? 'wow' : 'happy', blink: blink }, [1 + beat, 1 + beat * 0.8]);
            if (old) { var o = at(G.ways[old.id], old.d), m2 = sprite('old'); c.beginPath(); c.arc(o[0], o[1], m2.w * 0.62 + Math.sin(t * 4) * 2, 0, 7); c.fillStyle = 'rgba(255,214,90,.42)'; c.fill(); ring(o[0], o[1], m2.w * 0.62 + Math.sin(t * 4) * 2, '#ffbe3c'); c.drawImage(m2.k, o[0] - m2.w / 2, o[1] - m2.w / 2, m2.w, m2.w); }
            if (gone) { var g = Math.min(1, gone.t / 0.45), z = gone.t > 0.9 ? Math.max(0, 1 - (gone.t - 0.9) / 0.4) : 1; c.globalAlpha = z; character('white', gone.x + (1 - g) * 70, gone.y - (1 - g) * 40, G.tube * 3.4, { mood: 'happy' }, [0.6 + g * 0.4, 0.6 + g * 0.4]); if (gone.t < 0.6) { var m3 = sprite('old'); c.drawImage(m3.k, gone.x - m3.w / 2, gone.y - m3.w / 2, m3.w, m3.w); } c.globalAlpha = 1; }
            bits.forEach(function (b) { c.globalAlpha = Math.max(0, b.life); c.beginPath(); c.arc(b.x, b.y, b.r, 0, 7); c.fillStyle = b.col; c.fill(); c.globalAlpha = 1; });
        }
        function near(x, y, px, py, r) { return Math.hypot(x - px, y - py) <= r; }

        size();
        return {
            resize: function () { size(); },
            /** Returns true at the moment of a beat. */
            frame: function (dt, state, narrow, hint) {
                s = state; t += dt; var hit = false, f = P.fed(s);
                phase += dt * s.hr / 60; if (phase >= 1) { phase %= 1; hit = true; } breath = (breath + dt * s.br / 60) % 1; push = Math.max(0, push - dt * 4.5);
                Object.keys(bounce).forEach(function (k) { bounce[k] = Math.max(0, bounce[k] - dt * 3.2); });
                if (!still && Math.cos(breath * Math.PI * 2) > 0.5 && Math.random() < dt * 9) bubble(G.cx, G.yL - G.lung * 0.62, '#43c3e6', -20, 16);
                bits.forEach(function (b) { b.y -= b.up * dt; b.life -= dt * 1.1; }); bits = bits.filter(function (b) { return b.life > 0; });
                crowd(); move(dt, f); draw(f, narrow, hint);
                // A slow phone gets fewer pixels and fewer cells.
                slow = slow * 0.97 + dt * 0.03; if (!few && t > 3 && slow > 0.032) { few = true; size(); }
                return hit;
            },
            /** Is this tap in time with the beat? */
            inTime: function (hr) { var per = 60 / hr, off = Math.min(phase, 1 - phase) * per; return off < Math.min(0.14, per * 0.27); },
            hit: function (x, y) {
                if (old) { var o = at(G.ways[old.id], old.d); if (near(x, y, o[0], o[1], Math.max(34, G.tube * 1.9))) return 'old'; }
                if (near(x, y, G.cx, G.yH, G.heart * 0.68)) return 'pump';
                for (var i = 0; i < IDS.length; i++) if (near(x, y, G.x[IDS[i]], G.yO, Math.max(24, G.organ * 0.56))) return IDS[i];
                if (near(x, y, G.cx, G.yL, G.lung * 0.6)) return 'lung';
                return null;
            },
            pushed: function () { push = 1; },
            tookOld: function () { if (old) { var o = at(G.ways[old.id], old.d); gone = { x: o[0], y: o[1], t: 0 }; old = null; return o; } },
            oldAt: function () { return old ? at(G.ways[old.id], old.d) : null; },
            heartAt: function () { return [G.cx, G.yH, G.heart]; },
        };
    };
})(window);
