/**
 * Chip Nối Mạch Carbon · the canvas (docs/nghiep-vu/83-carbon-chain.md). Game9K's own code.
 * Two views: the workshop, where the chain in front gains one link after another and the things made stand
 * below it, and the bench, where a molecule is put together. It only shows what core.js counts.
 */
(function (root) {
    'use strict';
    var A = root.CarbonArt, P = root.CarbonCore, TAU = Math.PI * 2;
    root.CarbonScene = function (canvas, still) {
        var c = canvas.getContext('2d'), W = 0, H = 0, dpr = 1, maxDpr = 2, t = 0, state = null, bench = false, front = 'pe', back = null, backKey = '', list = [], parts = [], words = [], comers = [], old = null, shift = 0, target = 0, wait = 0, hit = null, pick = 0, pop = 9, kick = 0, slow = 0, frames = 0, chosen = '', glow = 0, made = {}, S = { top: 0, low: 0 }, step = 30, mode = 0;
        function rnd(a, b) { return a + Math.random() * (b - a); }
        function resize() {
            var q = canvas.getBoundingClientRect(); if (q.width < 10 || q.height < 10) return; W = q.width; H = q.height; dpr = Math.min(maxDpr, root.devicePixelRatio || 1); canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); back = null; A.forget();
            S = { top: H > 300 ? 74 : 60, low: H - (H > 300 ? W < 480 ? 130 : 160 : 112) }; if (S.low - S.top < 60) S.low = S.top + 60;
        }
        function paintBack() {
            back = document.createElement('canvas'); back.width = canvas.width; back.height = canvas.height; var b = back.getContext('2d'); b.scale(dpr, dpr); if (bench) A.mat(b, W, H); else A.place(b, state.place, W, H); backKey = bench + state.place;
        }
        function set(s, all) {
            state = s; list = P.POLYMERS.filter(function (p) { return s.n[p.id] > 0; }).map(function (p) { return p.id; });
            if (chosen && !s.n[chosen]) chosen = ''; front = chosen || list[list.length - 1] || 'pe'; if (all) { made = Object.assign({}, s.made); parts = []; words = []; comers = []; old = null; pop = 9; }
        }
        function burst(x, y, color, n) { if (still) return; for (var i = 0; i < n; i++) { var a = rnd(0, TAU), v = rnd(40, 170); parts.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, r: rnd(2, 5.5), life: rnd(0.4, 0.9), color: color }); } }
        function word(x, y, text, color, size) { words.push({ x: Math.max(40, Math.min(W - 40, x)), y: y, text: text, color: color || '#fff', size: size || 21, life: 1 }); }
        function mid() { return S.top + (S.low - S.top) * (H < 480 ? 0.5 : thingsShown() ? 0.42 : 0.52); }
        function thingsShown() { return state && P.count(state.made) > 0; }
        function band() { return Math.min(64, Math.max(34, (S.low - S.top) * 0.24)); }
        function head() { return { x: W < 480 ? W - 72 - band() * 1.15 : W * 0.8, y: mid() }; } // on a phone the machine stands clear of the star box
        /** One more link arrives from (x, y) and clicks on to the end of the chain. */
        function link(x, y, text) {
            var long = Math.min(4, A.lengthOf(A.CHAIN[front])); if (comers.length > 10) comers.shift();
            if (still) { target += long; shift = target; } else comers.push({ x: x, y: y, k: 0, long: long, id: front, spin: rnd(-3, 3) }); if (text) word(x, y - 26, text, '#ffe08a');
        }
        function drift() { old = { x: -50, y: S.top + (S.low - S.top) * 0.82, k: 0 }; }
        function takeDrift(x, y) { if (!old || Math.hypot(old.x - x, old.y - y) > 48) return null; var o = old; old = null; burst(o.x, o.y, '#67b84d', 16); return o; }

        /** Free molecules in the air: what the chain in front is made from. They show where its links come from. */
        function drawFree() {
            var need = P.polymer(front).needs, n = W < 480 ? 3 : 5, size = W < 480 ? 62 : 92, h = mid(); if (H < 300) return;
            for (var i = 0; i < n; i++) {
                var m = P.substance(need[i % need.length]).build, x = (W + size * 2) * (((still ? 0 : t * 0.018) + i / n + 0.08) % 1) - size, y = (i % 2 ? h + band() + size * 0.42 : h - band() - size * 0.36) + (still ? 0 : Math.sin(t * 0.9 + i * 2) * 5);
                c.save(); c.translate(x, y); c.rotate(still ? 0 : Math.sin(t * 0.5 + i) * 0.35); c.globalAlpha = 0.92; c.translate(-size / 2, -size / 2); A.molecule(c, m, size, size, { px: dpr, max: size * 0.44 }); c.restore();
            }
            c.globalAlpha = 1;
        }
        function drawChain(dt) {
            var h = head(), color = A.COLOR[front], units = A.CHAIN[front], wide = band(); step = Math.max(21, Math.min(44, (S.low - S.top) * 0.15));
            // The other chains: beads on a string, behind.
            list.filter(function (id) { return id !== front; }).slice(-6).forEach(function (id, i, all) {
                var y0 = S.top + 14 + (S.low - S.top - 28) * (all.length > 1 ? i / (all.length - 1) : 0.05), gap = 23, off = (t * (6 + i * 2.2)) % (gap * 2), n; c.globalAlpha = 0.82;
                function at(x) { return y0 + Math.sin(x * 0.018 + t * 0.5 + i * 1.7) * 9; }
                c.beginPath(); for (var x = -30; x <= W + 30; x += 14) c.lineTo(x, at(x)); c.lineWidth = 5; c.strokeStyle = 'rgba(42,51,88,.3)'; c.stroke();
                for (n = -1; n * gap - off < W + 30; n++) { x = n * gap - off; y = at(x); c.beginPath(); c.arc(x, y, 9, 0, TAU); c.fillStyle = A.COLOR[id]; c.fill(); c.lineWidth = 2; c.strokeStyle = 'rgba(42,51,88,.45)'; c.stroke(); c.beginPath(); c.arc(x - 3, y - 3, 2.6, 0, TAU); c.fillStyle = 'rgba(255,255,255,.75)'; c.fill(); } var y;
            }); c.globalAlpha = 1; if (list.length < 3) drawFree(); drawThings(dt);
            // The band the front chain runs on, and the machine at its end.
            function pos(d) { var x = h.x - (shift - d) * step, k = Math.max(0, h.x - x); return { x: x, y: h.y + Math.sin(k * 0.013 - t * 0.7) * Math.min(12, k * 0.1), a: 0 }; }
            c.beginPath(); for (var x = -40; x <= h.x; x += 12) c.lineTo(x, pos(shift - (h.x - x) / step).y); c.lineWidth = wide * 2 + 8; c.lineCap = 'butt'; c.strokeStyle = 'rgba(42,51,88,.16)'; c.stroke(); c.lineWidth = wide * 2; c.strokeStyle = 'rgba(255,255,255,.8)'; c.stroke(); c.lineCap = 'round';
            c.save(); c.beginPath(); c.rect(-10, h.y - wide * 1.8, h.x + 10, wide * 3.6); c.clip(); A.row(c, units, shift - (h.x + 60) / step, shift, step, pos, dpr); c.restore();
            var q = 1 + kick * 0.09, bw = wide * 1.25, bh = wide * 2.25; c.save(); c.translate(h.x + bw * 0.42, h.y); c.scale(q, 2 - q);
            c.fillStyle = 'rgba(42,51,88,.22)'; c.beginPath(); c.roundRect(-bw / 2 - 2, -bh / 2 + 7, bw + 4, bh, 18); c.fill(); var g = c.createLinearGradient(0, -bh / 2, 0, bh / 2); g.addColorStop(0, '#ffd670'); g.addColorStop(1, '#f5a63a'); c.fillStyle = g; c.beginPath(); c.roundRect(-bw / 2, -bh / 2, bw, bh, 18); c.fill(); c.lineWidth = 4; c.strokeStyle = '#2a3358'; c.stroke();
            c.beginPath(); c.arc(0, -bh * 0.17, bw * 0.29, 0, TAU); c.fillStyle = color; c.fill(); c.lineWidth = 3.5; c.stroke(); c.save(); c.rotate(0); c.translate(0, -bh * 0.17); c.rotate(shift * 0.9); c.beginPath(); c.moveTo(0, -bw * 0.2); c.lineTo(0, bw * 0.2); c.moveTo(-bw * 0.2, 0); c.lineTo(bw * 0.2, 0); c.lineWidth = 4; c.strokeStyle = '#fff'; c.stroke(); c.restore();
            c.fillStyle = '#2a3358'; c.beginPath(); c.roundRect(-bw * 0.3, bh * 0.16, bw * 0.6, 8, 4); c.roundRect(-bw * 0.3, bh * 0.29, bw * 0.36, 8, 4); c.fill(); c.restore();
            if (glow > 0) { glow -= dt; c.beginPath(); c.arc(h.x - wide, h.y, wide * (1.3 + 0.15 * Math.sin(t * 8)), 0, TAU); c.lineWidth = 5; c.strokeStyle = 'rgba(255,180,20,' + Math.min(1, glow) + ')'; c.stroke(); }
            // Links on their way.
            comers = comers.filter(function (m) {
                m.k += dt * 3.6; var e = Math.min(1, m.k), ease = e * e * (3 - 2 * e), X = m.x + (h.x + 8 - m.x) * ease, Y = m.y + (h.y - m.y) * ease - Math.sin(e * Math.PI) * 34, u = A.CHAIN[m.id], len = Math.min(3, u.length);
                c.save(); c.translate(X, Y); c.rotate(m.spin * (1 - ease) * 0.4); c.scale(1 - 0.35 * ease, 1 - 0.35 * ease); A.row(c, u.slice(0, len), 0, A.lengthOf(u.slice(0, len)), 24, function (d) { return { x: (d - A.lengthOf(u.slice(0, len)) / 2) * 24, y: 0, a: 0 }; }, dpr, false); c.restore();
                if (m.k < 1) return true; target += m.long; kick = 1; burst(h.x - 6, h.y, color, 7); return false;
            });
            if (target - shift > 12) shift = target - 12; shift += (target - shift) * Math.min(1, dt * 9); kick = Math.max(0, kick - dt * 5); if (shift > 5000) { var whole = Math.floor(4000 / A.lengthOf(units) / 2) * A.lengthOf(units) * 2; shift -= whole; target -= whole; }
        }
        function drawThings(dt) {
            var ids = P.place(state.place).things.filter(function (id) { return state.made[id]; }); if (!ids.length) return;
            var size = Math.max(40, Math.min(96, (S.low - S.top) * 0.3)), gap = Math.min(size * 1.35, (W * 0.94) / 4), y = S.low - size - 2, x0 = W / 2 - (ids.length - 1) * gap / 2 - size / 2;
            c.fillStyle = 'rgba(42,51,88,.2)'; c.beginPath(); c.ellipse(W / 2, y + size + 1, gap * ids.length / 2 + 14, 7, 0, 0, TAU); c.fill();
            ids.forEach(function (id, i) { made[id] = made[id] === 1 ? 1 : Math.min(1, (made[id] || 0) + dt * 2.4); var k = still ? 1 : made[id], s = size / 100 * (k < 1 ? 0.4 + 0.6 * k + 0.35 * Math.sin(k * Math.PI) : 1); c.save(); c.translate(x0 + i * gap + size / 2, y + size); c.scale(s, s); c.translate(-50, -96); A.thing(c, id); c.restore(); });
        }
        function drawOld(dt) {
            if (!old) return; old.x += dt * (still ? 26 : 34); old.k += dt; if (old.x > W + 60) { old = null; return; } var y = old.y + Math.sin(old.k * 2.2) * 6;
            c.beginPath(); c.arc(old.x, y, 30 + Math.sin(t * 5) * 2.5, 0, TAU); c.fillStyle = 'rgba(103,184,77,.35)'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#fff'; c.stroke(); c.save(); c.translate(old.x, y); c.rotate(-0.5 + Math.sin(old.k * 1.6) * 0.15); c.scale(0.44, 0.44); c.translate(-50, -50); A.thing(c, 'bottle'); c.restore();
        }
        function drawBench(dt) {
            pop += dt; c.save(); c.translate(0, S.top); hit = A.molecule(c, state.mol, W, Math.max(80, S.low - S.top - (W < 480 ? 52 : 44)), { pick: pick, pop: still ? 9 : pop, px: dpr, max: 92 }); c.restore(); hit.atoms.concat(hit.bonds).forEach(function (q) { q.y += S.top; });
            hit.bonds.forEach(function (q, i) { if (!mode) return; c.beginPath(); c.arc(q.x, q.y, 9 + Math.sin(t * 6) * 2, 0, TAU); c.lineWidth = 3; c.strokeStyle = 'rgba(232,149,44,.9)'; c.stroke(); });
        }
        function frame(dt) {
            if (!W) resize(); if (!W || !state) return; t += dt; if (!back || backKey !== bench + state.place) paintBack();
            c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(back, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0);
            if (bench) drawBench(dt); else { wait -= dt; if (wait <= 0 && P.rate(state) > 0) { wait = Math.max(0.7, 2.4 - Math.log(P.rate(state) + 1) * 0.12); link(head().x - 30 + rnd(-60, 60), S.top + 6); } drawChain(dt); drawOld(dt); }
            parts = parts.filter(function (p) { p.life -= dt; p.vy += 260 * dt; p.x += p.vx * dt; p.y += p.vy * dt; c.globalAlpha = Math.max(0, Math.min(1, p.life * 2.4)); c.beginPath(); c.arc(p.x, p.y, p.r, 0, TAU); c.fillStyle = p.color; c.fill(); return p.life > 0; });
            words = words.filter(function (w) { w.life -= dt * 1.1; if (!still) w.y -= 42 * dt; c.globalAlpha = Math.max(0, Math.min(1, w.life * 2)); c.font = '800 ' + w.size + 'px "Baloo 2", sans-serif'; c.textAlign = 'center'; c.lineWidth = 5; c.lineJoin = 'round'; c.strokeStyle = 'rgba(42,51,88,.85)'; c.strokeText(w.text, w.x, w.y); c.fillStyle = w.color; c.fillText(w.text, w.x, w.y); return w.life > 0; }); c.globalAlpha = 1;
            // A slow machine gets fewer pixels, never a slower game.
            if (dt < 0.2) { slow = slow * 0.97 + dt * 0.03; if (++frames > 150 && slow > 0.026 && maxDpr > 1) { maxDpr = maxDpr > 1.5 ? 1.5 : 1; frames = 0; resize(); } }
        }
        return {
            resize: resize, set: set, frame: frame, link: link, word: word, drift: drift, takeDrift: takeDrift, burst: burst,
            view: function (b) { bench = b; parts = []; words = []; comers = []; }, choose: function (id) { chosen = id; set(state); target = shift = 0; }, front: function () { return front; },
            point: function () { glow = 3; }, bonds: function (on) { mode = on; }, hasOld: function () { return !!old; }, center: function () { return { x: W * 0.4, y: mid() }; }, size: function () { return { w: W, h: H, top: S.top, low: S.low }; },
            pick: function (i) { if (i !== undefined) { pick = i; pop = 0; } return pick; },
            /** What of the molecule is under the finger: { atom } or { bond }, the nearer of the two. */
            touch: function (x, y) { if (!hit) return null; var best = null, far = Math.max(26, hit.step * 0.62); hit.atoms.forEach(function (a) { var d = Math.hypot(a.x - x, a.y - y); if (d < far) { far = d; best = { atom: a.i, x: a.x, y: a.y }; } }); hit.bonds.forEach(function (b) { var d = Math.hypot(b.x - x, b.y - y) * 0.92; if (d < far) { far = d; best = { bond: b.i, x: b.x, y: b.y }; } }); return best; },
            spots: function () { return hit; }, cheer: function () { var h = bench ? { x: W / 2, y: (S.top + S.low) / 2 } : head(); ['#ffc542', '#f0654a', '#35bfae', '#7d74dd'].forEach(function (k) { burst(h.x, h.y, k, 9); }); },
        };
    };
})(this);
