/** Chip and the Pea Garden · the garden itself: sky, hills, beds, plants, water and flying peas on one canvas. Game9K's own code. */
(function () {
    'use strict';
    var A = PeaArt, TAU = Math.PI * 2;
    var SKY = { first: ['#a9dcf2', '#eaf7dc', '#9fd08a', '#7dbb6d'], seeds: ['#f9dfa8', '#fff6da', '#b9cf77', '#94b95c'], mystery: ['#b7d2f3', '#f3ecfa', '#93c49a', '#6ea97b'], linked: ['#ffd2b0', '#fff0dc', '#a6c67a', '#80ad62'], field: ['#9ed4ee', '#fdf3cf', '#c3cf6b', '#a2b84f'] };
    window.PeaScene = function (cv, opt) {
        var c = cv.getContext('2d'), W = 0, H = 0, D = 1, back = null, state = null, season = null, t = 0, drops = [], peas = [], grown = {}, slow = 0, frames = 0, low = false, spots = [], picked = [null, null], price = '';
        function size() {
            var r = cv.getBoundingClientRect(); if (!r.width || !r.height) return; W = r.width; H = r.height; D = low ? 1 : Math.min(2, window.devicePixelRatio || 1); cv.width = Math.round(W * D); cv.height = Math.round(H * D); place(); paintBack(); if (opt.onLayout) opt.onLayout(spots);
        }
        function place() {
            var cell = Math.min(W, H * 2.1) / 4; spots = [];
            for (var i = 0; i < 8; i++) { var front = i < 4, col = i % 4, k = front ? 1 : 0.86, y = front ? H - Math.max(23, H * 0.055) : H * 0.53, tall = Math.min(H * (front ? 0.355 : 0.34), cell * 1.95 * k); spots.push({ x: W / 2 + (col - 1.5) * cell * k, y: y, w: cell * k, h: tall, k: k, box: [W / 2 + (col - 1.5) * cell * k - cell * k / 2, y - tall * 1.02, cell * k, tall * 1.02 + Math.max(14, H * 0.05)] }); }
        }
        function paintBack() {
            var k = document.createElement('canvas'), b = k.getContext('2d'), s = SKY[season] || SKY.first, i, x; k.width = cv.width; k.height = cv.height; b.scale(D, D);
            var g = b.createLinearGradient(0, 0, 0, H * 0.4); g.addColorStop(0, s[0]); g.addColorStop(1, s[1]); b.fillStyle = g; b.fillRect(0, 0, W, H);
            g = b.createRadialGradient(W * 0.82, H * 0.06, 4, W * 0.82, H * 0.06, H * 0.3); g.addColorStop(0, 'rgba(255,250,205,.95)'); g.addColorStop(0.22, 'rgba(255,244,180,.55)'); g.addColorStop(1, 'rgba(255,244,180,0)'); b.fillStyle = g; b.fillRect(0, 0, W, H * 0.4);
            [[0.1, 0.24, 0.5, '#a8cdb0'], [0.62, 0.22, 0.6, '#97c3a0'], [0.34, 0.27, 0.62, '#86b88b']].forEach(function (h) { b.fillStyle = h[3]; b.beginPath(); b.ellipse(W * h[0], H * (h[1] + 0.13), W * h[2] * 0.62, H * 0.17, 0, 0, TAU); b.fill(); });
            for (i = 0; i < 17; i++) { x = W * (i / 16); b.fillStyle = i % 2 ? '#5b9a63' : '#6bab6d'; b.beginPath(); b.arc(x, H * 0.31, H * (0.032 + (i * 7 % 5) * 0.006), 0, TAU); b.fill(); }
            glass(b, W * 0.5, H * 0.315, Math.min(W * 0.34, H * 0.42));
            g = b.createLinearGradient(0, H * 0.3, 0, H); g.addColorStop(0, s[2]); g.addColorStop(1, s[3]); b.fillStyle = g; b.fillRect(0, H * 0.31, W, H);
            // A picket fence, then mown stripes in the grass.
            var gap = Math.max(13, W / 34), fh = H * 0.075, fy = H * 0.345; b.fillStyle = '#fff8e8'; b.fillRect(0, fy - fh * 0.62, W, fh * 0.14); b.fillRect(0, fy - fh * 0.25, W, fh * 0.14);
            for (x = gap / 2; x < W + gap; x += gap) { b.fillStyle = '#fffdf4'; b.beginPath(); b.moveTo(x - gap * 0.24, fy); b.lineTo(x - gap * 0.24, fy - fh * 0.82); b.lineTo(x, fy - fh); b.lineTo(x + gap * 0.24, fy - fh * 0.82); b.lineTo(x + gap * 0.24, fy); b.fill(); b.fillStyle = 'rgba(120,140,90,.2)'; b.fillRect(x + gap * 0.06, fy - fh * 0.8, gap * 0.18, fh * 0.8); }
            b.fillStyle = 'rgba(255,255,220,.13)'; for (i = 0; i < 9; i += 2) { b.beginPath(); b.moveTo(W * (0.5 + (i - 4.5) * 0.08), H * 0.35); b.lineTo(W * (0.5 + (i - 3.5) * 0.08), H * 0.35); b.lineTo(W * (0.5 + (i - 3.5) * 0.2), H); b.lineTo(W * (0.5 + (i - 4.5) * 0.2), H); b.fill(); }
            for (i = 0; i < 70; i++) { x = (i * 97.3 + 31) % W; var y = H * 0.37 + ((i * 53.7) % (H * 0.62)); b.strokeStyle = i % 3 ? 'rgba(60,120,50,.35)' : 'rgba(240,255,190,.5)'; b.lineWidth = 1.4; b.beginPath(); b.moveTo(x - 3, y); b.lineTo(x - 4.5, y - 5); b.moveTo(x, y); b.lineTo(x, y - 7); b.moveTo(x + 3, y); b.lineTo(x + 4.5, y - 5); b.stroke(); if (i % 9 === 0) { b.fillStyle = i % 2 ? '#fff' : '#ffe27a'; b.beginPath(); b.arc(x + 6, y - 5, 1.9, 0, TAU); b.fill(); } }
            back = k;
        }
        function glass(b, x, y, w) {
            var h = w * 0.36, n = 6, i, lv = state ? state.tools.house : 0; b.save(); b.globalAlpha = 0.96; b.fillStyle = lv ? '#dff6f3' : '#cfe6df'; b.beginPath(); b.moveTo(x - w / 2, y); b.lineTo(x - w / 2, y - h * 0.62); b.lineTo(x - w * 0.36, y - h); b.lineTo(x + w * 0.36, y - h); b.lineTo(x + w / 2, y - h * 0.62); b.lineTo(x + w / 2, y); b.closePath(); b.fill();
            b.fillStyle = 'rgba(80,160,90,.42)'; for (i = 0; i < 9; i++) { b.beginPath(); b.arc(x - w * 0.42 + i * w * 0.105, y - h * 0.14, w * 0.05, 0, TAU); b.fill(); }
            b.fillStyle = 'rgba(255,255,255,.5)'; b.beginPath(); b.moveTo(x - w * 0.28, y); b.lineTo(x - w * 0.14, y); b.lineTo(x + w * 0.02, y - h); b.lineTo(x - w * 0.12, y - h); b.fill();
            b.strokeStyle = '#fff'; b.lineWidth = Math.max(1.4, w * 0.014); b.beginPath(); for (i = 0; i <= n; i++) { b.moveTo(x - w / 2 + i * w / n, y); b.lineTo(x - w / 2 + i * w / n, y - h * 0.62); b.lineTo(x - w * 0.36 + i * w * 0.72 / n, y - h); } b.moveTo(x - w / 2, y - h * 0.62); b.lineTo(x + w / 2, y - h * 0.62); b.moveTo(x - w * 0.36, y - h); b.lineTo(x + w * 0.36, y - h); b.stroke(); b.restore();
        }
        function rr(x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
        function bed(p, i, line) {
            var w = p.w * 0.86, d = p.w * 0.13, h = Math.max(20, p.w * 0.2), x = p.x - w / 2, y = p.y;
            c.fillStyle = 'rgba(40,70,30,.22)'; c.beginPath(); c.ellipse(p.x, y + h * 0.72, w * 0.56, d * 0.8, 0, 0, TAU); c.fill();
            c.fillStyle = '#a8743f'; rr(x, y - d, w, d * 2.1, 6); c.fill(); c.fillStyle = '#6b4427'; c.beginPath(); c.ellipse(p.x, y - d * 0.1, w * 0.45, d * 0.72, 0, 0, TAU); c.fill(); c.fillStyle = '#835838'; for (var k = 0; k < 7; k++) { c.beginPath(); c.arc(p.x - w * 0.34 + k * w * 0.115, y - d * 0.2 + (k * 5 % 3) * d * 0.16, d * 0.14, 0, TAU); c.fill(); }
            return [function () {
                c.fillStyle = '#c98f52'; rr(x, y + d * 0.42, w, h * 0.74, 5); c.fill(); c.fillStyle = 'rgba(255,240,200,.35)'; c.fillRect(x + 4, y + d * 0.42 + 1.5, w - 8, 2);
            }, function () {
                var who = picked[0] === i ? 1 : picked[1] === i ? 2 : 0; if (!line) return;
                var text = opt.label(line), fs = Math.max(14, Math.min(19, p.w * 0.135)); c.font = '700 ' + fs + 'px Gene, "Baloo 2", system-ui, sans-serif'; var tw = Math.min(c.measureText(text).width + 14, p.w * 0.98), ly = y + d * 0.42 + h * 0.37;
                c.fillStyle = who ? '#ffc542' : line.open.length ? '#efe3ff' : '#fffdf6'; rr(p.x - tw / 2, ly - fs * 0.68, tw, fs * 1.36, fs * 0.5); c.fill(); c.fillStyle = line.open.length ? '#5b3f9d' : '#23462c'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, p.x, ly + 1, tw - 8);
            }];
        }
        /** A plant is painted once and then only swayed: dozens of leaves a frame are too much for a slow phone. */
        var sprites = {};
        function sprite(p, n, look) {
            var k = n + JSON.stringify(look) + Math.round(p.h) + D; if (sprites[k]) return sprites[k]; if (Object.keys(sprites).length > 60) sprites = {};
            var w = Math.ceil(p.h * 1.1), h = Math.ceil(p.h * 1.14) + 6, m = A.canvas(w, h, D); A.plant(m.c, w / 2, h - 6, p.h * 0.95, look, { seed: n * 1.7 + 0.4 }); sprites[k] = { el: m.el, w: w, h: h }; return sprites[k];
        }
        function empty(p, i) {
            var next = i === state.plots.length, w = p.w * 0.78, h = p.w * 0.3; if (i > state.plots.length) return;
            c.save(); c.setLineDash([7, 6]); c.lineWidth = 2.4; c.strokeStyle = 'rgba(255,255,255,.85)'; c.fillStyle = 'rgba(110,80,40,.22)'; rr(p.x - w / 2, p.y - h * 0.5, w, h, 10); c.fill(); c.stroke(); c.restore();
            if (next) { c.font = '800 ' + Math.max(15, Math.min(19, p.w * 0.16)) + 'px "Baloo 2", system-ui, sans-serif'; var tw = c.measureText(price).width; A.pea(c, p.x - tw / 2 - 5, p.y, 7, true, true); c.fillStyle = '#23462c'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.lineWidth = 4; c.strokeStyle = 'rgba(255,253,240,.92)'; c.lineJoin = 'round'; c.strokeText(price, p.x - tw / 2 + 6, p.y + 1); c.fillText(price, p.x - tw / 2 + 6, p.y + 1); }
        }
        function draw(dt) {
            if (!W || !state) return; t += dt; c.setTransform(1, 0, 0, 1, 0, 0); if (back) c.drawImage(back, 0, 0); c.setTransform(D, 0, 0, D, 0, 0);
            var i, k, tags = []; c.fillStyle = 'rgba(255,255,255,.8)'; for (i = 0; i < 3; i++) { var cx = ((t * (3 + i) + i * W * 0.42) % (W + 160)) - 80, cy = H * (0.05 + i * 0.045); [[0, 0, 30, 9], [15, -6, 15, 9], [-12, -4, 13, 8]].forEach(function (q) { c.beginPath(); c.ellipse(cx + q[0], cy + q[1], q[2], q[3], 0, 0, TAU); c.fill(); }); }
            [4, 5, 6, 7, 0, 1, 2, 3].forEach(function (n) {
                var p = spots[n], id = state.plots[n]; if (n >= state.plots.length) { empty(p, n); return; }
                var line = id ? opt.line(id) : null, end = bed(p, n, line); if (id) {
                    if (grown[n] === undefined || grown[n].id !== id) grown[n] = { id: id, g: opt.still ? 1 : 0.12 }; var G = grown[n]; G.g = Math.min(1, G.g + dt * 1.1);
                    var sel = picked[0] === n || picked[1] === n; if (sel) { var r = c.createRadialGradient(p.x, p.y - p.h * 0.45, 4, p.x, p.y - p.h * 0.45, p.w * 0.72); r.addColorStop(0, 'rgba(255,246,170,.95)'); r.addColorStop(1, 'rgba(255,246,170,0)'); c.fillStyle = r; c.fillRect(p.x - p.w, p.y - p.h * 1.2, p.w * 2, p.h * 1.3); }
                    var e = G.g < 1 ? 1 - Math.pow(1 - G.g, 3) * Math.cos(G.g * 6) : 1; var m = sprite(p, n, opt.look(line)), sway = opt.still ? 0 : Math.sin(t * 1.3 + n * 1.7) * 0.03 + Math.sin(t * 2.1 + n) * 0.012; c.save(); c.translate(p.x, p.y); c.transform(1, 0, -sway, 1, 0, 0); c.scale(0.55 + 0.45 * e, Math.max(0.05, e)); c.drawImage(m.el, -m.w / 2, -m.h + 6, m.w, m.h); c.restore();
                    if (opt.seedLook) { var q = opt.seedLook(line); if (q) { c.save(); for (k = 0; k < 3; k++) A.pea(c, p.x - p.w * 0.31 + k * p.w * 0.085, p.y - p.w * (k === 1 ? 0.09 : 0.03), p.w * 0.072, q[0], q[1]); c.restore(); } }
                } else { grown[n] = undefined; }
                end[0](); tags.push(end[1]);
            });
            tags.forEach(function (f) { f(); });
            drops = drops.filter(function (d) { return d.life > 0; }); drops.forEach(function (d) { d.life -= dt * 1.7; d.vy += 420 * dt; d.x += d.vx * dt; d.y += d.vy * dt; c.globalAlpha = Math.max(0, d.life); c.fillStyle = '#4db5e8'; c.beginPath(); c.moveTo(d.x, d.y - 6); c.quadraticCurveTo(d.x + 5, d.y + 2, d.x, d.y + 4); c.quadraticCurveTo(d.x - 5, d.y + 2, d.x, d.y - 6); c.fill(); }); c.globalAlpha = 1;
            peas = peas.filter(function (d) { return d.f < 1; }); peas.forEach(function (d) { d.f += dt * 1.25; var f = Math.min(1, Math.max(0, d.f)), e = f * f * (3 - 2 * f); A.pea(c, d.x + (W / 2 - d.x) * e, d.y + (-14 - d.y) * e - Math.sin(f * Math.PI) * 26, d.r, d.round, d.yellow); });
            if (!low && !opt.still) { frames++; slow += dt > 0.03 ? 1 : 0; if (frames > 150) { if (slow > 75) { low = true; size(); } frames = slow = 0; } }
        }
        return {
            size: size, draw: draw,
            set: function (s, id) { var again = season !== id; state = s; season = id; if (again) grown = {}; size(); },
            repaint: paintBack, sky: function () { return (SKY[season] || SKY.first)[0]; }, spots: function () { return spots; }, price: function (p) { price = p; }, pick: function (a, b) { picked = [a, b]; },
            splash: function (i) { var p = spots[i]; if (opt.still || !p) return; for (var k = 0; k < 9; k++) drops.push({ x: p.x + (k - 4) * p.w * 0.07, y: p.y - p.h * 0.95, vx: (k - 4) * 9, vy: -40 - k * 9 % 50, life: 1 }); },
            fly: function (i, round, yellow, n) { var p = spots[i]; if (opt.still || !p || peas.length > 40) return; for (var k = 0; k < (n || 1); k++) peas.push({ x: p.x + (k % 3 - 1) * 10, y: p.y - p.h * 0.45, f: -k * 0.12, r: Math.max(4.5, p.w * 0.05), round: round, yellow: yellow }); },
        };
    };
})();
