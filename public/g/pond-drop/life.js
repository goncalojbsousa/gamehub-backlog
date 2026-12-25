/**
 * Giọt Nước Ao · the living drop on the canvas (docs/nghiep-vu/74-pond-drop.md). Game9K's own code.
 * It only shows what core.js counts: a handful of swimmers stand for the groups, hunters follow and
 * swallow their prey (a cute gulp, nothing hurt), cells divide, helpful mutations spread by colour.
 */
(function (root) {
    'use strict';
    var Art = root.PondArt, Core = root.PondCore, TAU = Math.PI * 2;
    var CAP = { bacteria: 13, algae: 11, paramecium: 5, cyano: 3, phage: 6, euglena: 4, amoeba: 2, rotifer: 3, didinium: 3, tardigrade: 2 };
    var SPEED = { bacteria: 20, algae: 17, paramecium: 34, cyano: 6, phage: 0, euglena: 22, amoeba: 7, rotifer: 13, didinium: 38, tardigrade: 9 };
    var SPLITS = { bacteria: 1, algae: 1, paramecium: 1, cyano: 1, euglena: 1, amoeba: 1, didinium: 1 }; // the two animals hatch, the phage bursts out of a cell
    var PLACE = { // colours: far water, near water, plants; what floats behind the drop
        pond: ['#bfe9d2', '#5fb8a0', '#3f9a72', 'lily'], paddy: ['#e6efb0', '#9cc76a', '#6fa63f', 'rice'], puddle: ['#d3ecfa', '#86bfe0', '#7aa7bd', 'sky'],
        moss: ['#dfe9a4', '#86ab55', '#55803a', 'moss'], lake: ['#c2e6f4', '#4b9fc4', '#2f7ca6', 'wave'],
    };
    var WATER = { sun: ['#f4fbd6', '#a9e3c4', '#4fb7a4'], leaf: ['#f7ecc9', '#c5cf94', '#7a9c6b'], air: ['#e4fbff', '#9fdff0', '#4aa9cd'] };

    root.PondLife = function (canvas, still) {
        var ctx = canvas.getContext('2d'), W = 0, H = 0, dpr = 1, maxDpr = 2, R = { x: 0, y: 0, rx: 1, ry: 1 }, S = R, room = 1, zoom = 1;
        var list = [], parts = [], rings = [], leaves = [], motes = [], t = 0, back = null, water = {}, state = null, place = '', env = 'sun', envMix = 1, envFrom = 'sun', wobble = 0;
        var variant = {}, slow = 0, frames = 0, lod = 1, scope = 0, blur = 0, burst = 3, hunts = 0, drip = null, tubeFull = 0;

        function rnd(a, b) { return a + Math.random() * (b - a); }
        function resize() {
            var box = canvas.getBoundingClientRect();
            if (box.width < 10 || box.height < 10) return;
            W = box.width; H = box.height; dpr = Math.min(maxDpr, root.devicePixelRatio || 1);
            canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
            var pad = 12, rx = W / 2 - pad, ry = H / 2 - pad;
            if (rx > ry * 1.25) rx = ry * 1.25; if (ry > rx * 1.2) ry = rx * 1.2;
            R = { x: W / 2, y: H / 2, rx: rx, ry: ry };
            // The part of the drop free of the counter above and the buttons below: life stays there.
            var top = Math.max(H / 2 - ry + 10, 64), low = Math.min(H / 2 + ry - 10, H - (H > 300 ? (W < 480 ? 130 : 156) : 66));
            S = { x: W / 2, y: (top + low) / 2, rx: rx - 6, ry: Math.max(40, (low - top) / 2) };
            zoom = Math.max(0.6, Math.min(1.6, Math.sqrt(S.rx * S.ry) / 190)); room = Math.max(0.55, Math.min(1, Math.sqrt(S.rx * S.ry) / 260));
            back = null; water = {}; edge = null;
            motes = []; for (var i = 0; i < 26; i++) motes.push({ x: rnd(-0.9, 0.9), y: rnd(-0.9, 0.9), s: rnd(0.8, 2.4), v: rnd(0.2, 1), p: rnd(0, 6) });
        }

        // ─── The place around the drop, and the water in it: painted once ────
        function layer(paint) {
            var k = document.createElement('canvas'); k.width = canvas.width; k.height = canvas.height;
            var c = k.getContext('2d'); c.scale(dpr, dpr); paint(c); return k;
        }
        /** The outline: nearly round, a little squarer than an ellipse, never quite still. Built once a frame. */
        function outline(moving) {
            var n = 90, path = new Path2D();
            for (var i = 0; i < n; i++) {
                var a = i / n * TAU, co = Math.cos(a), si = Math.sin(a), e = 0.9, w = moving ? 1 + 0.006 * Math.sin(a * 3 + t * 1.1) + wobble * 0.02 * Math.sin(a * 4 + t * 16) : 1;
                var x = R.x + Math.sign(co) * Math.pow(Math.abs(co), e) * R.rx * w, y = R.y + Math.sign(si) * Math.pow(Math.abs(si), e) * R.ry * w;
                if (i) path.lineTo(x, y); else path.moveTo(x, y);
            }
            path.closePath(); return path;
        }
        function paintBack(c) {
            var p = PLACE[place] || PLACE.pond, g = c.createLinearGradient(0, 0, 0, H), i, s = 91;
            function r() { s = (s * 16807) % 2147483647; return s / 2147483647; }
            g.addColorStop(0, p[0]); g.addColorStop(1, p[1]); c.fillStyle = g; c.fillRect(0, 0, W, H);
            c.globalAlpha = 0.5; c.fillStyle = p[2]; c.strokeStyle = p[2]; c.lineCap = 'round';
            if (p[3] === 'lily') for (i = 0; i < 9; i++) { var x = r() * W, y = i % 2 ? H * (0.8 + r() * 0.25) : H * r() * 0.25, q = 34 + r() * 60; c.globalAlpha = 0.28 + r() * 0.3; c.beginPath(); c.moveTo(x, y); c.ellipse(x, y, q, q * 0.72, r() * 6, 0.28, TAU - 0.28); c.closePath(); c.fill(); if (i % 4 === 1) { c.fillStyle = '#ffd3e0'; for (var k = 0; k < 6; k++) { c.beginPath(); c.ellipse(x + Math.cos(k) * 12, y - 6 + Math.sin(k) * 9, 13, 7, k, 0, TAU); c.fill(); } c.fillStyle = p[2]; } }
            if (p[3] === 'rice') for (i = 0; i < 46; i++) { var rx = r() * W, h = H * (0.25 + r() * 0.5); c.globalAlpha = 0.22 + r() * 0.3; c.lineWidth = 4 + r() * 6; c.beginPath(); c.moveTo(rx, H + 10); c.quadraticCurveTo(rx + (r() - 0.5) * 30, H - h * 0.6, rx + (r() - 0.5) * 120, H - h); c.stroke(); }
            if (p[3] === 'sky') for (i = 0; i < 7; i++) { var cx = r() * W, cy = r() * H; c.globalAlpha = 0.5; c.fillStyle = '#fff'; for (var m = 0; m < 5; m++) { c.beginPath(); c.arc(cx + m * 24 - 48, cy + Math.sin(m * 2) * 8, 22 + r() * 16, 0, TAU); c.fill(); } }
            if (p[3] === 'moss') for (i = 0; i < 130; i++) { var bx = r() * W, by = r() * H, z = 10 + r() * 22; c.globalAlpha = 0.16 + r() * 0.3; for (var f = 0; f < 5; f++) { c.beginPath(); c.ellipse(bx, by, z, z * 0.24, f * 1.26, 0, TAU); c.fill(); } }
            if (p[3] === 'wave') for (i = 0; i < 26; i++) { var wy = H * i / 25; c.globalAlpha = 0.12 + r() * 0.2; c.lineWidth = 5 + r() * 7; c.beginPath(); for (var wx = -10; wx <= W + 20; wx += 20) c.lineTo(wx, wy + Math.sin(wx / 46 + i) * 6); c.stroke(); }
            c.globalAlpha = 1;
            var o = outline(false); c.lineJoin = 'round'; // the drop's shadow never moves
            c.save(); c.translate(0, 9); c.fillStyle = 'rgba(12,70,74,.2)'; c.fill(o); c.translate(0, 5); c.fillStyle = 'rgba(12,70,74,.1)'; c.fill(o); c.lineWidth = 14; c.strokeStyle = 'rgba(12,70,74,.1)'; c.stroke(o); c.restore();
        }
        function paintWater(name) {
            return layer(function (c) {
                var w = WATER[name];
                var g = c.createRadialGradient(R.x - R.rx * 0.25, R.y - R.ry * 0.4, 8, R.x, R.y, Math.max(R.rx, R.ry) * 1.12);
                g.addColorStop(0, w[0]); g.addColorStop(0.55, w[1]); g.addColorStop(1, w[2]); c.fillStyle = g; c.fillRect(0, 0, W, H);
            });
        }

        // ─── Who is in the drop ──────────────────────────────────────────────
        // Under the microscope: how many swimmers of each kind at each power. True to scale, so they differ a lot in size.
        var VIEW = { 40: { amoeba: 2, rotifer: 3, paramecium: 6, didinium: 4, tardigrade: 3, euglena: 5, cyano: 3 }, 100: { rotifer: 1, paramecium: 3, didinium: 3, tardigrade: 2, euglena: 6, cyano: 5, algae: 9 }, 400: { euglena: 3, cyano: 3, algae: 8, bacteria: 26 } };
        function wanted(id) { var n = state.n[id];
            if (scope) return n && Core.scopesOf(id).indexOf(scope) >= 0 ? Math.min(VIEW[scope][id] || 0, Math.max(1, Math.round(2.2 * Math.log(n + 1) / Math.LN2))) : 0;
            return n ? Math.min(Math.round(CAP[id] * lod * room), Math.max(id === 'bacteria' ? 3 : 1, Math.round(1.55 * Math.log(n + 1) / Math.LN2 * (CAP[id] > 5 ? 1.35 : 0.7) * room))) : 0; }
        function make(id, x, y, small) {
            var a = rnd(0, TAU), e = { id: id, x: x, y: y, a: a, want: a, turn: rnd(1, 4), p: rnd(0, 30), s: small ? 0.35 : 1, grow: 1, v: variant[id] || 0, glow: 0, vx: 0, vy: 0, eat: 0, rest: rnd(2, 7), prey: null, gone: 0, k: rnd(0.9, 1.1) };
            list.push(e); return e;
        }
        function count(id) { var n = 0; for (var i = 0; i < list.length; i++) if (list[i].id === id && !list[i].gone) n++; return n; }
        function pick(id) { var c = list.filter(function (e) { return e.id === id && !e.gone; }); return c[Math.floor(Math.random() * c.length)] || null; }
        function divide(e) {
            if (!e || e.gone) return null;
            var dx = Math.cos(e.a), dy = Math.sin(e.a), L = len(e) * 0.32;
            var kid = make(e.id, e.x - dx * L, e.y - dy * L, !SPLITS[e.id]); kid.v = e.v; kid.p = e.p + 1;
            if (SPLITS[e.id]) { e.s = kid.s = 0.62; kid.a = kid.want = e.a + Math.PI; e.vx = dx * 46; e.vy = dy * 46; kid.vx = -dx * 46; kid.vy = -dy * 46; }
            ring(kid.x, kid.y, 8, len(e) * 0.7, 'rgba(255,255,255,.8)');
            return kid;
        }
        function sync() {
            Core.SPECIES.forEach(function (s) {
                var have = count(s.id), want = wanted(s.id);
                if (have < want) { var one = have && SPLITS[s.id] ? pick(s.id) : null; if (one) divide(one); else { var q = inside(0.75); var e = make(s.id, q.x, q.y, true); ring(e.x, e.y, 6, 40, 'rgba(255,255,255,.8)'); } }
                else if (have > want) { var x = pick(s.id); if (x) x.gone = 0.01; }
            });
        }
        function inside(k) { var a = rnd(0, TAU), r = Math.sqrt(Math.random()) * k; return { x: S.x + Math.cos(a) * r * S.rx, y: S.y + Math.sin(a) * r * S.ry }; }
        function perMicron() { return 2 * Math.min(S.rx, S.ry) / Core.fieldOf(scope); }
        function len(e) { if (scope) return Math.max(3, Core.SIZE[e.id][2] * perMicron()) * e.s * (0.9 + (e.k - 0.9) * 0.6); return Art.LOOK[e.id].size * zoom * e.s * e.k; }

        function ring(x, y, from, to, color) { if (!still) rings.push({ x: x, y: y, r: from, to: to, life: 1, color: color }); }
        function spark(x, y, color, n, power) {
            if (still) return;
            for (var i = 0; i < n && parts.length < 160; i++) { var a = rnd(0, TAU), v = rnd(20, 90) * (power || 1); parts.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: rnd(1.6, 4.2) * zoom, life: 1, d: rnd(0.9, 1.8), color: color }); }
        }
        function word(x, y, text, color, size) { if (parts.length < 190) parts.push({ x: x, y: y, vx: 0, vy: -46, life: 1, d: 1.1, text: text, color: color || '#fff', size: size || 19 }); }

        // ─── One frame of life ───────────────────────────────────────────────
        function move(e, dt) {
            e.p += dt;
            if (e.s < 1) e.s = Math.min(1, e.s + dt * (e.s < 0.6 ? 0.5 : 0.8));
            if (e.glow > 0) e.glow -= dt * 0.35;
            if (e.eat > 0) e.eat -= dt * 2;
            if (e.gone) { e.gone += dt * 3; return; }
            var sp = SPEED[e.id] * zoom * (still ? 0.4 : 1) * (scope === 40 ? 0.5 : 1), s = Core.species(e.id);
            e.turn -= dt;
            if (e.turn <= 0) { e.turn = rnd(1.4, 4.5); e.want = e.a + rnd(-1.3, 1.3); }
            if (e.id === 'phage') drift(e, s.eats, dt); else if (s.eats) hunt(e, s.eats, dt);
            if (e.prey) sp *= 1.7;
            // Stay in the water.
            var nx = (e.x - S.x) / S.rx, ny = (e.y - S.y) / S.ry, far = Math.sqrt(nx * nx + ny * ny), edge = 1 - len(e) * 0.5 / Math.min(S.rx, S.ry);
            if (far > edge) { e.want = Math.atan2(S.y - e.y, S.x - e.x) + Math.sin(e.p * 0.3 + e.k * 40) * 1.2; e.vx -= nx * 60 * dt * (1 + (far - edge) * 12); e.vy -= ny * 60 * dt * (1 + (far - edge) * 12); }
            var d = Math.atan2(Math.sin(e.want - e.a), Math.cos(e.want - e.a));
            e.a += d * Math.min(1, dt * (e.id === 'cyano' || e.id === 'amoeba' ? 0.7 : 2.4));
            var pulse = e.id === 'algae' ? 0.6 + 0.6 * Math.max(0, Math.sin(e.p * 7)) : 1, sway = e.id === 'paramecium' ? Math.sin(e.p * 3) * 0.28 : 0;
            e.x += (Math.cos(e.a + sway) * sp * pulse + e.vx) * dt; e.y += (Math.sin(e.a + sway) * sp * pulse + e.vy) * dt;
            e.vx *= Math.pow(0.12, dt); e.vy *= Math.pow(0.12, dt);
        }
        function apart(dt) {
            for (var i = 0; i < list.length; i++) for (var j = i + 1; j < list.length; j++) {
                var a = list[i], b = list[j];
                if (a.prey === b || b.prey === a) continue;
                var dx = b.x - a.x, dy = b.y - a.y, want = (len(a) + len(b)) * 0.44, d2 = dx * dx + dy * dy;
                if (d2 < want * want && d2 > 0.01) { var d = Math.sqrt(d2), f = (want - d) / d * 3 * dt, wa = len(b) / (len(a) + len(b)); a.x -= dx * f * wa; a.y -= dy * f * wa; b.x += dx * f * (1 - wa); b.y += dy * f * (1 - wa); }
            }
        }
        /** A phage cannot swim or aim: water shakes it about, and it sticks only to a bacterium it happens to touch. */
        function drift(e, hostId, dt) {
            e.a += rnd(-1, 1) * 5 * dt; e.want = e.a; e.vx += rnd(-1, 1) * 260 * dt; e.vy += rnd(-1, 1) * 260 * dt;
            e.rest -= dt; if (e.rest > 0 || e.s < 0.95 || count(hostId) < 2) return;
            for (var i = 0; i < list.length; i++) { var q = list[i]; if (q.id === hostId && !q.gone && q.s >= 0.8 && Math.hypot(q.x - e.x, q.y - e.y) < (len(e) + len(q)) * 0.46) { swallow(e, q); return; } }
        }
        function hunt(e, preyId, dt) {
            if (e.prey) {
                var p = e.prey;
                if (p.gone || list.indexOf(p) < 0) { e.prey = null; return; }
                var reach = len(e) * 0.5 + len(p) * 0.3, d = Math.hypot(p.x - e.x, p.y - e.y);
                e.want = Math.atan2(p.y - e.y, p.x - e.x); e.chase += dt;
                if (d < reach) { swallow(e, p); } else if (e.chase > 7) { e.prey = null; e.rest = rnd(2, 5); }
                return;
            }
            e.rest -= dt;
            if (e.rest > 0 || e.s < 0.95) return;
            if (count(preyId) < 2) { e.rest = 3; return; } // never the last one in sight
            var best = null, near = 1e9;
            list.forEach(function (q) { if (q.id !== preyId || q.gone || q.s < 0.8) return; var d = Math.hypot(q.x - e.x, q.y - e.y); if (d < near) { near = d; best = q; } });
            e.prey = best; e.chase = 0;
        }
        function swallow(e, p) {
            var tone = Art.tones(p.id, p.v);
            p.gone = 0.01; p.into = e; e.prey = null; e.eat = 1; e.rest = rnd(6, 12); hunts++;
            if (e.id === 'phage') { // the cell opens, new phages and nutrients come out
                spark(p.x, p.y, tone.light, 12, 1); ring(p.x, p.y, 6, 46 * zoom, tone.light);
                if (count('phage') < wanted('phage') + 1) { var k = make('phage', p.x, p.y, true); k.rest = 9; }
                e.gone = count('phage') > wanted('phage') ? 0.01 : 0;
            } else spark(p.x, p.y, '#ffffff', 6, 0.6);
            if (self.onEat) self.onEat(e, p);
        }
        function step(dt) {
            t += dt; blur = Math.max(0, blur - dt * 2.6); wobble *= Math.pow(0.05, dt); envMix = Math.min(1, envMix + dt * 1.2);
            for (var i = 0; i < list.length; i++) move(list[i], dt);
            apart(dt);
            // At x400 the phages themselves stay out of sight: only their work shows, a bacterium that bursts.
            if (scope === 400 && state.n.phage) { burst -= dt; if (burst <= 0) { burst = rnd(5, 9); var b = pick('bacteria'); if (b) { b.gone = 0.01; ring(b.x, b.y, 2, 26 * zoom, '#fff'); spark(b.x, b.y, '#ffd9b8', 9, 0.5); if (self.onBurst) self.onBurst(); } } }
            list = list.filter(function (e) { return e.gone < 1; });
            self.next -= dt; if (self.next <= 0) { self.next = 0.32; sync(); }
            parts.forEach(function (p) { p.life -= dt * p.d; p.x += p.vx * dt; p.y += p.vy * dt; if (!p.text) { p.vx *= 0.96; p.vy *= 0.96; } });
            parts = parts.filter(function (p) { return p.life > 0; });
            rings.forEach(function (r) { r.life -= dt * 1.9; }); rings = rings.filter(function (r) { return r.life > 0; });
            if (drip) { drip.v += 420 * dt; drip.y += drip.v * dt; if (drip.y >= drip.to) { var d = drip; drip = null; feed(d.x, d.to, d.text, true); } }
            tubeFull = Math.min(1, tubeFull + dt / 3.6);
            leaves.forEach(function (l) { l.p += dt; l.y += (l.taken ? 0 : 13 * zoom * dt); l.x += Math.sin(l.p * 1.4) * 10 * dt; if (l.taken) l.taken += dt * 3; });
            leaves = leaves.filter(function (l) { return l.y < R.y + R.ry * 0.86 && !(l.taken > 1); });
        }

        function drawLeaf(c, l) {
            c.save(); c.translate(l.x, l.y); c.rotate(Math.sin(l.p * 1.2) * 0.4 + 0.5); var k = zoom * (1 - (l.taken || 0)) * (1 + 0.05 * Math.sin(l.p * 5)); c.scale(k, k);
            c.beginPath(); c.arc(0, 0, 33, 0, TAU); c.fillStyle = 'rgba(255,244,190,' + (0.35 + 0.18 * Math.sin(l.p * 5)) + ')'; c.fill();
            c.beginPath(); c.moveTo(-26, 2); c.bezierCurveTo(-14, -19, 12, -17, 27, 0); c.bezierCurveTo(12, 15, -12, 17, -26, 2); c.closePath(); c.fillStyle = '#d98a35'; c.fill(); c.strokeStyle = '#8d4f16'; c.lineWidth = 2.6; c.stroke();
            c.lineWidth = 1.8; c.beginPath(); c.moveTo(-33, 4); c.lineTo(22, 0); [-12, -1, 10].forEach(function (x) { c.moveTo(x, 1); c.lineTo(x + 6, -8); c.moveTo(x, 1); c.lineTo(x + 6, 8); }); c.stroke();
            c.restore();
        }
        /** The dark edge of the round view, painted once for each size. */
        var edge = null;
        function eyepiece() {
            if (!edge) edge = layer(function (c) { var g = c.createRadialGradient(S.x, S.y, 0, S.x, S.y, 1); c.save(); c.translate(S.x, S.y); c.scale(R.rx * 1.02, R.ry * 1.02); c.translate(-S.x, -S.y); g.addColorStop(0, 'rgba(6,40,46,0)'); g.addColorStop(0.72, 'rgba(6,40,46,.04)'); g.addColorStop(0.9, 'rgba(6,40,46,.3)'); g.addColorStop(1, 'rgba(6,40,46,.66)'); c.fillStyle = g; c.fillRect(S.x - 3, S.y - 3, 6, 6); c.restore(); });
            ctx.drawImage(edge, 0, 0, W, H);
            if (blur > 0) { ctx.fillStyle = 'rgba(233,250,240,' + blur + ')'; ctx.fillRect(0, 0, W, H); }
        }
        function scaleBar() {
            var um = Core.SCALE_BAR[scope], w = um * perMicron(), x = S.x - w / 2, y = S.y + S.ry - 6;
            ctx.lineCap = 'butt'; ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(x - 2, y); ctx.lineTo(x + w + 2, y); ctx.stroke();
            ctx.strokeStyle = '#0f4a4e'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.moveTo(x + 1.5, y - 5); ctx.lineTo(x + 1.5, y + 5); ctx.moveTo(x + w - 1.5, y - 5); ctx.lineTo(x + w - 1.5, y + 5); ctx.stroke();
            ctx.font = '800 15px "Baloo 2", system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.lineJoin = 'round'; ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.strokeText(um + ' µm', S.x, y - 9); ctx.fillStyle = '#0f4a4e'; ctx.fillText(um + ' µm', S.x, y - 9);
        }
        function tubeX() { return W < 480 ? Math.min(W / 2 + 104, W - 70) : R.x + Math.min(190, R.rx * 0.5); }
        /** The automatic pipette comes in from above; one lab tool, no face and no words. */
        function drawTube() {
            var x = tubeX(), k = W < 480 ? 0.8 : 1.15, end = 72 * k;
            ctx.save(); ctx.translate(x, 0); ctx.scale(k, k); ctx.lineJoin = 'round';
            ctx.lineWidth = 2.6; ctx.strokeStyle = '#14595d';
            ctx.beginPath(); ctx.moveTo(-6, 44); ctx.lineTo(6, 44); ctx.lineTo(2.4, 72); ctx.lineTo(-2.4, 72); ctx.closePath(); ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.fill(); // the clear tip
            ctx.save(); ctx.clip(); ctx.fillStyle = '#ffc542'; ctx.fillRect(-8, 72 - 24 * tubeFull, 16, 30); ctx.restore(); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(-13, -8); ctx.lineTo(-13, 26); ctx.lineTo(-7, 44); ctx.lineTo(7, 44); ctx.lineTo(13, 26); ctx.lineTo(13, -8); ctx.closePath(); ctx.fillStyle = '#fffdf6'; ctx.fill(); ctx.stroke();
            ctx.beginPath(); ctx.roundRect(-8, 6, 16, 12, 3); ctx.fillStyle = '#cdeadb'; ctx.fill(); ctx.lineWidth = 2; ctx.stroke();
            ctx.fillStyle = '#e0583c'; ctx.fillRect(-12, -8, 24, 7); ctx.restore();
            if (drip) { ctx.beginPath(); ctx.moveTo(drip.x, drip.y - 9); ctx.quadraticCurveTo(drip.x + 7, drip.y + 1, drip.x, drip.y + 5); ctx.quadraticCurveTo(drip.x - 7, drip.y + 1, drip.x, drip.y - 9); ctx.fillStyle = '#ffb92e'; ctx.fill(); ctx.lineWidth = 1.6; ctx.strokeStyle = '#a86a00'; ctx.stroke(); }
            return end;
        }
        function draw() {
            if (!W) return;
            if (!back) back = layer(paintBack);
            ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.drawImage(back, 0, 0);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            var path = outline(!still);
            ctx.save(); ctx.clip(path);
            [envMix < 1 ? envFrom : null, env].forEach(function (name) {
                if (!name) return;
                if (!water[name]) water[name] = paintWater(name);
                ctx.globalAlpha = name === env ? envMix : 1; ctx.drawImage(water[name], 0, 0, W, H);
            });
            ctx.globalAlpha = 1;
            // What the player set: sun rays, leaf crumbs, bubbles.
            var i, m = envMix;
            if (env === 'sun') { ctx.fillStyle = 'rgba(255,250,205,' + 0.3 * m + ')'; for (i = 0; i < 4; i++) { var x = R.x - R.rx * 0.75 + i * R.rx * 0.52 + Math.sin(t * 0.3 + i) * 12, w = R.rx * (0.13 + 0.05 * Math.sin(t * 0.5 + i * 2)); ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + w, 0); ctx.lineTo(x + w * 2.2 - R.rx * 0.4, H); ctx.lineTo(x - R.rx * 0.5, H); ctx.fill(); } }
            motes.forEach(function (q) {
                var mx = R.x + q.x * R.rx + Math.sin(t * 0.4 + q.p) * 8, my, f;
                if (env === 'air') { f = ((q.y + 1 - t * 0.07 * (0.6 + q.v)) % 2 + 2) % 2 - 1; my = R.y + f * R.ry; ctx.beginPath(); ctx.arc(mx, my, q.s * 2.1 * zoom, 0, TAU); ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 1.4; ctx.stroke(); }
                else { my = R.y + q.y * R.ry + Math.cos(t * 0.3 + q.p) * 6; ctx.beginPath(); if (env === 'leaf') { ctx.ellipse(mx, my, q.s * 2.6 * zoom, q.s * 1.3 * zoom, q.p + t * 0.2, 0, TAU); ctx.fillStyle = 'rgba(150,92,32,.42)'; } else { ctx.arc(mx, my, q.s * zoom, 0, TAU); ctx.fillStyle = 'rgba(255,255,235,.7)'; } ctx.fill(); }
            });
            rings.forEach(function (r) { ctx.globalAlpha = r.life; ctx.strokeStyle = r.color; ctx.lineWidth = 3 * r.life + 0.6; ctx.beginPath(); ctx.arc(r.x, r.y, r.r + (r.to - r.r) * (1 - r.life * r.life), 0, TAU); ctx.stroke(); }); ctx.globalAlpha = 1;
            list.sort(function (a, b) { return Art.LOOK[b.id].size - Art.LOOK[a.id].size; });
            list.forEach(function (e) {
                var L = len(e), x = e.x, y = e.y, k = 1;
                if (e.gone) { k = Math.max(0, 1 - e.gone); if (e.into) { x += (e.into.x - x) * e.gone; y += (e.into.y - y) * e.gone; } }
                ctx.save(); ctx.translate(x, y);
                if (e.glow > 0) { ctx.globalAlpha = Math.min(1, e.glow); ctx.beginPath(); ctx.arc(0, 0, L * 0.68, 0, TAU); ctx.fillStyle = e.good ? 'rgba(255,240,140,.55)' : 'rgba(255,255,255,.4)'; ctx.fill(); ctx.globalAlpha = 1; }
                var a = e.a, flip = false;
                if (e.id === 'tardigrade') { flip = Math.cos(a) < 0; a = flip ? Math.PI - Math.max(-0.35, Math.min(0.35, Math.asin(Math.sin(a)))) : Math.max(-0.35, Math.min(0.35, Math.asin(Math.sin(a)))); }
                ctx.rotate(a);
                var gulp = e.eat > 0 ? 1 + 0.16 * Math.sin(e.eat * Math.PI) : 1; ctx.scale(gulp * k, gulp * k);
                Art.draw(ctx, e.id, L, { v: e.v, t: e.p, px: L * dpr, a: a, flip: flip, mood: e.prey || e.eat > 0.4 ? 'o' : '' });
                ctx.restore();
            });
            leaves.forEach(function (l) { drawLeaf(ctx, l); });
            if (scope) eyepiece();
            ctx.restore();
            if (scope) scaleBar();
            // Glass rim and the light on the drop
            ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(18,88,92,.4)'; ctx.stroke(path); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(225,247,238,.9)'; ctx.stroke(path);
            ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(255,255,255,.62)'; ctx.lineWidth = 9 * zoom; ctx.beginPath(); ctx.ellipse(R.x, R.y, R.rx * 0.9, R.ry * 0.9, 0, Math.PI * 1.13, Math.PI * 1.3); ctx.stroke(); ctx.lineWidth = 7 * zoom; ctx.beginPath(); ctx.ellipse(R.x, R.y, R.rx * 0.9, R.ry * 0.9, 0, Math.PI * 1.345, Math.PI * 1.365); ctx.stroke();
            ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 6 * zoom; ctx.beginPath(); ctx.ellipse(R.x, R.y, R.rx * 0.92, R.ry * 0.92, 0, Math.PI * 0.12, Math.PI * 0.34); ctx.stroke();
            if (state && state.dropper) drawTube();
            ctx.textAlign = 'center'; ctx.lineJoin = 'round';
            parts.forEach(function (p) {
                ctx.globalAlpha = Math.min(1, p.life * 1.6);
                if (p.text) { ctx.font = '800 ' + p.size + 'px "Baloo 2", system-ui, sans-serif'; ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(14,70,74,.75)'; ctx.strokeText(p.text, p.x, p.y); ctx.fillStyle = p.color; ctx.fillText(p.text, p.x, p.y); }
                else { ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (0.4 + 0.6 * p.life), 0, TAU); ctx.fillStyle = p.color; ctx.fill(); }
            }); ctx.globalAlpha = 1;
        }

        function feed(x, y, text, quiet) {
                if (!quiet) wobble = 1; ring(x, y, 6, 62 * zoom, 'rgba(255,255,255,.95)'); ring(x, y, 2, 34 * zoom, 'rgba(255,214,102,.95)'); spark(x, y, '#ffd666', 6, 0.7); word(x, y - 14, text, '#fff3c4', 21);
                var near = null, best = 1e9; list.forEach(function (e) { if (e.gone) return; var d = Math.hypot(e.x - x, e.y - y); if (d < best) { best = d; near = e; } if (!quiet) e.want = d < 130 * zoom && e.id !== 'phage' ? Math.atan2(y - e.y, x - e.x) : e.want; });
                if (near && best < 90 * zoom) { near.eat = 1; if (SPLITS[near.id] && near.s >= 1 && count(near.id) <= wanted(near.id)) divide(near); }
            }

        var self = {
            next: 0, onEat: null, onBurst: null, resize: resize,
            /** The kinds in view now, for "first seen". */
            shown: function () { var o = {}; list.forEach(function (e) { if (!e.gone && e.s >= 0.9) o[e.id] = 1; }); return Object.keys(o); },
            /** 0: the drawn overview. 40, 100, 400: true to scale, only what that power shows. */
            look: function (power) { scope = power; blur = still ? 0 : 0.95; self.set(state, true); }, scope: function () { return scope; },
            set: function (s, fresh) { state = s; if (fresh) { list = []; parts = []; leaves = []; variant = {}; Core.SPECIES.forEach(function (x) { variant[x.id] = 0; for (var i = wanted(x.id); i > 0; i--) { var q = inside(s.n.bacteria < 3 ? 0.4 : 0.85); make(x.id, q.x, q.y); } }); } if (place !== s.habitat) { place = s.habitat; back = null; } if (env !== s.env) { envFrom = env; env = s.env; envMix = 0; if (fresh) envMix = 1; } },
            frame: function (dt) {
                // A phone that cannot keep up gets fewer pixels first, then fewer swimmers.
                frames++; if (frames > 30) { slow = slow * 0.95 + dt * 0.05; if (slow > 0.026 && frames > 150) { frames = 31; slow = 0; if (maxDpr > 1.25) { maxDpr = maxDpr > 1.5 ? 1.5 : 1.25; resize(); } else if (lod > 0.6) lod -= 0.2; } }
                step(Math.min(0.05, dt)); draw();
            },
            /** "Go to": shows where in the water, a leaf if there is one. */
            point: function (leaf) { var l = leaf && leaves.filter(function (q) { return !q.taken; })[0], x = l ? l.x : S.x, y = l ? l.y : S.y; [0, 450, 900].forEach(function (ms) { setTimeout(function () { ring(x, y, 12, l ? 70 : 110 * zoom, '#ffb414'); }, ms); }); return !!l; },
            /** The dropper lets one drop fall. */
            drip: function (text) { var x = tubeX(), to = S.y - S.ry * rnd(0.1, 0.55); if (still) return word(x, to, text, '#fff3c4', 17); tubeFull = 0; drip = { x: x, y: 72 * (W < 480 ? 0.8 : 1.15), v: 60, to: to, text: text }; },
            /** Feed the water at a point: ripple, crumbs, and the nearest cell divides or wriggles. */
            feed: feed,
            inDrop: function (x, y) { var a = (x - R.x) / R.rx, b = (y - R.y) / R.ry; return a * a + b * b < 1.12; },
            leaf: function () { leaves.push({ x: R.x + rnd(-0.45, 0.45) * R.rx, y: R.y - R.ry * 0.8, p: 0 }); },
            takeLeaf: function (x, y) { for (var i = 0; i < leaves.length; i++) { var l = leaves[i]; if (!l.taken && Math.hypot(l.x - x, l.y - y) < 44 * zoom) { l.taken = 0.01; spark(l.x, l.y, '#ffb74a', 16, 1.2); ring(l.x, l.y, 10, 90, '#ffe08a'); return { x: l.x, y: l.y }; } } return null; },
            born: function (id, n) { self.next = 0; var e = pick(id); if (e) { for (var i = 0; i < Math.min(2, n); i++) if (count(id) < Math.max(1, wanted(id))) divide(e); spark(e.x, e.y, Art.tones(id, e.v).light, 8, 0.8); } },
            /** Shows one mutation: helpful ones spread through that kind only, neutral ones only colour one cell, bad ones fade. */
            mutation: function (m) {
                var e = pick(m.species); if (!e) return;
                e.glow = 1.6; e.good = m.kind === 'good';
                if (m.kind === 'good') { variant[m.species] = ((variant[m.species] || 0) + 1) % 6; ring(e.x, e.y, 10, Math.max(R.rx, R.ry) * 1.5, '#ffe98a'); list.forEach(function (q) { if (q.id === m.species) setTimeout(function () { q.v = variant[q.id]; q.glow = 0.7; q.good = true; }, still ? 0 : Math.hypot(q.x - e.x, q.y - e.y) * 6); }); }
                else if (m.kind === 'neutral') { e.v = (e.v + 1 + Math.floor(Math.random() * 4)) % 6; ring(e.x, e.y, 6, 44, '#fff'); }
                else { e.gone = 0.01; ring(e.x, e.y, 6, 34, 'rgba(255,255,255,.7)'); spark(e.x, e.y, 'rgba(255,255,255,.8)', 5, 0.4); }
            },
            word: word, party: function () { for (var i = 0; i < 6; i++) { var q = inside(0.7); spark(q.x, q.y, ['#ffd666', '#ff8d70', '#9be36a', '#8fd6ff', '#c3a6ff', '#fff'][i], 10, 1.3); } },
            center: function () { return S; }, count: function () { return list.length; }, eaten: function () { return hunts; },
        };
        resize();
        return self;
    };
})(this);
