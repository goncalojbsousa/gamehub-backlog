/**
 * Chip Thả Ghim Trái Đất · the map: a canvas that slides round the globe without end, zooms, and takes a tap.
 * Data: map/coast.js and map/ground*.webp, from Natural Earth (public domain). No country borders are drawn, on purpose; the
 * archipelagos Hoàng Sa and Trường Sa always carry the name of Viet Nam (docs/nghiep-vu/106-chip-tha-ghim-trai-dat.md §4).
 * World units: x is the longitude, y the Miller projection in degrees, growing to the south.
 */
(function () {
    'use strict';
    var DEG = 180 / Math.PI, TOP = millerY(84), SEA = '#46aedb', ICE = '#fdfeff';
    function millerY(lat) { return DEG * 1.25 * Math.asinh(Math.tan(0.8 * lat / DEG)); }
    function latOf(y) { return DEG * 1.25 * Math.atan(Math.sinh(-0.8 * y / DEG)); }
    function yOf(lat) { return -millerY(Math.max(-89, Math.min(89, lat))); }

    /** Text → rings in world units, each with its box. */
    function read(text) {
        var ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', at = {}, i;
        for (i = 0; i < 64; i++) at[ABC.charCodeAt(i)] = i;
        return text.split(' ').map(function (s) {
            var xs = [], ys = [], x = 0, y = 0, k = 0, box = [1e9, 1e9, -1e9, -1e9];
            function num() { var v = 0, b = 0, d; do { d = at[s.charCodeAt(k++)]; v |= (d & 31) << b; b += 5; } while (d & 32); return v & 1 ? -(v + 1) / 2 : v / 2; }
            while (k < s.length) { x += num(); y += num(); var X = x / 100, Y = yOf(y / 100); xs.push(X); ys.push(Y); box[0] = Math.min(box[0], X); box[1] = Math.min(box[1], Y); box[2] = Math.max(box[2], X); box[3] = Math.max(box[3], Y); }
            return { x: Float32Array.from(xs), y: Float32Array.from(ys), b: box };
        });
    }
    var BIG = [ // continents and oceans: [latitude, longitude, name, size, on water]
        [48, 92, ['CHÂU Á', 'ASIA'], 1], [51, 21, ['CHÂU ÂU', 'EUROPE'], 0.85], [13, 21, ['CHÂU PHI', 'AFRICA'], 1], [48, -101, ['BẮC MỸ', 'NORTH AMERICA'], 1], [-12, -56, ['NAM MỸ', 'SOUTH AMERICA'], 1], [-22, 134, ['CHÂU ĐẠI DƯƠNG', 'OCEANIA'], 0.8], [-79, 60, ['CHÂU NAM CỰC', 'ANTARCTICA'], 1],
        [31, -168, ['Thái Bình Dương', 'Pacific Ocean'], 1.1, 1], [35, -45, ['Đại Tây Dương', 'Atlantic Ocean'], 1, 1], [-24, 78, ['Ấn Độ Dương', 'Indian Ocean'], 1, 1], [80, -150, ['Bắc Băng Dương', 'Arctic Ocean'], 0.8, 1],
    ];

    window.EarthMap2 = function (o) {
        var canvas = o.canvas, over = o.over, g = canvas.getContext('2d'), h = over.getContext('2d'), W = 1, H = 1, dpr = 1;
        var land = read(EarthMap.land), lakes = read(EarthMap.lakes), rivers = read(EarthMap.rivers);
        var v = { x: 90, y: -10, z: 3 }, pad = { l: 0, t: 0, r: 0, b: 0 }, still = o.still;
        var sheet = document.createElement('canvas'), sg = sheet.getContext('2d'), has = null, dirtyAt = 0, ask = 0, img = null, fine = null, wantFine = false, fly = null, glide = null, lines = [], pulse = null;

        function pic(src, done) { var i = new Image(); i.decoding = 'async'; i.onload = function () { done(i); has = null; draw(); }; i.src = src; }
        pic('map/ground.webp', function (i) { img = i; });
        function needFine() { if (!wantFine) { wantFine = true; pic('map/ground-fine.webp', function (i) { fine = i; }); } }

        function minZ() { return Math.max((W - pad.l - pad.r) / 330, (H - pad.t - pad.b) / 250, 1.2); }
        function maxZ() { return 60; }
        function hold() { v.z = Math.max(minZ(), Math.min(maxZ(), v.z)); var up = (H / 2) / v.z, a = -TOP - pad.t / v.z, b = TOP + pad.b / v.z; v.y = b - a < up * 2 ? (a + b) / 2 : Math.max(a + up, Math.min(b - up, v.y)); }
        function sx(x) { return (x - v.x) * v.z + W / 2; }
        function sy(y) { return (y - v.y) * v.z + H / 2; }
        /** Where a place is on the screen: the copy of the world nearest to the middle of the free part. */
        function place(p) { var x = p[1], mid = v.x + (pad.l - pad.r) / 2 / v.z; x += Math.round((mid - x) / 360) * 360; return { x: sx(x), y: sy(yOf(p[0])) }; }
        function under(px, py) { var lon = v.x + (px - W / 2) / v.z, lat = latOf(v.y + (py - H / 2) / v.z); lon = ((lon + 180) % 360 + 360) % 360 - 180; return [Math.max(-84, Math.min(84, lat)), lon]; }

        // ─── Painting: the still picture on a sheet larger than the screen; while the map moves the sheet moves ───
        function trace(c, rings, q, min, close) {
            for (var i = 0; i < rings.length; i++) {
                var r = rings[i], b = r.b;
                if (b[2] < q.x0 || b[0] > q.x1 || b[3] < q.y0 || b[1] > q.y1 || Math.max(b[2] - b[0], b[3] - b[1]) * q.z < min) continue;
                var lx = 1e9, ly = 1e9;
                for (var k = 0, n = r.x.length; k < n; k++) { var X = (r.x[k] - q.x0) * q.z, Y = (r.y[k] - q.y0) * q.z; if (k && k < n - 1 && Math.abs(X - lx) < 0.8 && Math.abs(Y - ly) < 0.8) continue; if (k) c.lineTo(X, Y); else c.moveTo(X, Y); lx = X; ly = Y; }
                if (close) c.closePath();
            }
        }
        function copies(q, fn) { for (var m = Math.floor((q.x0 + 180) / 360); m <= Math.floor((q.x1 + 180) / 360); m++) fn({ x0: q.x0 - m * 360, x1: q.x1 - m * 360, y0: q.y0, y1: q.y1, z: q.z }, m); }
        function render() {
            var mx = Math.min(W * 0.3, 260), my = Math.min(H * 0.3, 220), w = W + mx * 2, hh = H + my * 2, q = { x0: v.x - w / 2 / v.z, x1: v.x + w / 2 / v.z, y0: v.y - hh / 2 / v.z, y1: v.y + hh / 2 / v.z, z: v.z }, c = sg;
            var pw = Math.round(w * dpr), ph = Math.round(hh * dpr); if (sheet.width !== pw || sheet.height !== ph) { sheet.width = pw; sheet.height = ph; }
            c.setTransform(dpr, 0, 0, dpr, 0, 0); c.lineJoin = 'round'; c.lineCap = 'round';
            var y = function (lat) { return (yOf(lat) - q.y0) * q.z; }, sea = c.createLinearGradient(0, y(80), 0, y(-75)); sea.addColorStop(0, '#9fd9ee'); sea.addColorStop(0.22, '#56b8df'); sea.addColorStop(0.5, '#2f9fd6'); sea.addColorStop(0.78, '#4bb0dc'); sea.addColorStop(1, '#a5dcef');
            c.fillStyle = sea; c.fillRect(0, 0, w, hh);
            if (v.z * dpr > 7.5) needFine();
            var ground = fine && v.z * dpr > 6 ? fine : img || fine, big = v.z < 9;
            copies(q, function (k) {
                c.beginPath(); trace(c, land, k, big ? 2.5 : 1.5, true);
                [[big ? 22 : 34, 0.1], [big ? 12 : 20, 0.13], [big ? 5 : 9, 0.2]].forEach(function (s) { c.lineWidth = s[0]; c.strokeStyle = 'rgba(214,248,255,' + s[1] + ')'; c.stroke(); });
                c.fillStyle = '#9fcf7c'; c.fill('evenodd');
                if (ground) { var p = c.createPattern(ground, 'no-repeat'), s = 360 / ground.width * k.z; if (p && p.setTransform) { p.setTransform(new DOMMatrix([s, 0, 0, s, (-180 - k.x0) * k.z, (-TOP - k.y0) * k.z])); c.fillStyle = p; c.fill('evenodd'); } }
                c.lineWidth = big ? 1 : 1.6; c.strokeStyle = 'rgba(38,82,92,.62)'; c.stroke();
                c.beginPath(); trace(c, lakes, k, 3, true); c.fillStyle = '#5bb9de'; c.fill(); c.lineWidth = 0.8; c.strokeStyle = 'rgba(38,82,92,.4)'; c.stroke();
                c.beginPath(); trace(c, rivers, k, 14, false); c.lineWidth = Math.max(0.8, Math.min(2.6, k.z * 0.16)); c.strokeStyle = 'rgba(74,164,212,.95)'; c.stroke();
            });
            if (y(-84) < hh) { c.fillStyle = ICE; c.fillRect(0, y(-84) - 1, w, hh); }
            // The grid, the equator, the tropics and the polar circles
            var step = v.z > 22 ? 5 : v.z > 8 ? 10 : 30, i; c.lineWidth = 1; c.strokeStyle = 'rgba(255,255,255,.2)'; c.beginPath();
            for (i = Math.ceil(q.x0 / step) * step; i < q.x1; i += step) { c.moveTo((i - q.x0) * q.z, 0); c.lineTo((i - q.x0) * q.z, hh); }
            for (i = -75 + (step === 5 ? 0 : 5); i < 84; i += step === 30 ? 20 : step) if (i) { c.moveTo(0, y(i)); c.lineTo(w, y(i)); } c.stroke();
            c.setLineDash([7, 6]); LINES.forEach(function (l) { c.lineWidth = l[0] ? 1.4 : 2; c.strokeStyle = l[0] ? 'rgba(255,255,255,.62)' : 'rgba(255,236,150,.95)'; c.beginPath(); c.moveTo(0, y(l[0])); c.lineTo(w, y(l[0])); c.stroke(); }); c.setLineDash([]);
            names(c, q, y, w);
            has = { x: v.x, y: v.y, z: v.z, w: w, h: hh, fine: ground === fine };
        }
        var LINES = [[0, ['Xích đạo', 'Equator']], [23.44, ['Chí tuyến Bắc', 'Tropic of Cancer']], [-23.44, ['Chí tuyến Nam', 'Tropic of Capricorn']], [66.56, ['Vòng Bắc Cực', 'Arctic Circle']], [-66.56, ['Vòng Nam Cực', 'Antarctic Circle']]];
        function word(c, text, x, y, size, fill, edge, face) { c.font = (face || "800 ") + size.toFixed(1) + "px 'Baloo 2', Jakarta, system-ui, sans-serif"; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = Math.max(2.5, size / 5); c.strokeStyle = edge; c.strokeText(text, x, y); c.fillStyle = fill; c.fillText(text, x, y); }
        function names(c, q, y) {
            var size = Math.max(12, Math.min(19, 7 + v.z * 2)); copies(q, function (k) {
                function X(lon) { return (lon - k.x0) * k.z; }
                if (v.z < 11) BIG.forEach(function (b) { word(c, T(b[2][0], b[2][1]), X(b[1]), y(b[0]), size * b[3], b[4] ? 'rgba(255,255,255,.95)' : 'rgba(44,62,54,.88)', b[4] ? 'rgba(24,96,146,.42)' : 'rgba(255,255,255,.6)'); });
                // Viet Nam, its sea and its two archipelagos
                var s = Math.max(11.5, Math.min(17, 8.5 + v.z * 0.75));
                [[16.5, 112, ['Hoàng Sa (Việt Nam)', 'Hoang Sa (Viet Nam)'], ['Quần đảo Hoàng Sa (Việt Nam)', 'Hoang Sa Islands (Viet Nam)'], [[16.53, 111.6], [16.45, 111.7], [16.05, 111.76], [15.78, 111.2], [16.83, 112.33], [16.95, 112.3], [16.66, 112.73]]],
                    [9.6, 114, ['Trường Sa (Việt Nam)', 'Truong Sa (Viet Nam)'], ['Quần đảo Trường Sa (Việt Nam)', 'Truong Sa Islands (Viet Nam)'], [[8.64, 111.92], [9.9, 114.33], [10.18, 114.36], [11.43, 114.33], [10.37, 114.47], [8.86, 112.83], [11.05, 114.28], [7.89, 112.91], [9.69, 114.38], [10.73, 115.82]]]].forEach(function (a) {
                    c.fillStyle = '#ffe9b0'; c.strokeStyle = 'rgba(38,82,92,.8)'; c.lineWidth = 0.8; a[4].forEach(function (d) { c.beginPath(); c.arc(X(d[1]), y(d[0]), Math.max(1.2, Math.min(3.4, v.z * 0.24)), 0, 7); c.fill(); if (v.z > 7) c.stroke(); });
                    var far = v.z > 16, t = far ? a[3] : a[2]; c.font = "800 " + s + "px 'Baloo 2', Jakarta, sans-serif"; var tw = c.measureText(T(t[0], t[1])).width; if (!far && v.z > 6.5) { var cut = T(t[0], t[1]).split(' ('), tx = X(a[1]) + Math.min(14, v.z * 1.5) + 34; word(c, cut[0], tx, y(a[0]) - s * 0.5, s, '#fff', 'rgba(20,84,132,.75)'); word(c, '(' + cut[1], tx, y(a[0]) + s * 0.6, s, '#fff', 'rgba(20,84,132,.75)'); return; } word(c, T(t[0], t[1]), far ? X(a[1]) : X(a[1]) + tw / 2 + Math.min(12, v.z * 1.6), y(a[0]) + (far ? v.z * (a[0] > 12 ? 1.35 : 3.2) : 0), s, '#fff', 'rgba(20,84,132,.75)');
                });
                c.font = '800 ' + (s * 1.12) + "px 'Baloo 2', Jakarta, sans-serif"; word(c, T('Việt Nam', 'Viet Nam'), X(v.z > 9 ? 107.9 : 105.6) - c.measureText(T('Việt Nam', 'Viet Nam')).width / 2, y(v.z > 9 ? 12.9 : 15.6), s * 1.12, '#b3261e', 'rgba(255,255,255,.88)');
                if (v.z > 9) word(c, T('Biển Đông', 'East Sea'), X(v.z > 16 ? 112.6 : 113.9), y(13), s * 1.3, 'rgba(255,255,255,.95)', 'rgba(24,96,146,.42)');
            });
        }
        function blit() {
            var k = v.z / has.z, w = has.w * k, hh = has.h * k; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.fillStyle = SEA; g.fillRect(0, 0, W, H);
            g.drawImage(sheet, W / 2 - w / 2 + (has.x - v.x) * v.z, H / 2 - hh / 2 + (has.y - v.y) * v.z, w, hh);
        }
        function covered() { if (!has) return false; var k = v.z / has.z, w = has.w * k / 2, hh = has.h * k / 2, dx = (has.x - v.x) * v.z, dy = (has.y - v.y) * v.z; return k < 1.7 && k > 0.6 && dx - w <= -W / 2 && dx + w >= W / 2 && dy - hh <= -H / 2 && dy + hh >= H / 2; }

        function top(now) { // what moves with every frame: names of the lines at the edge, the way between two pins
            h.setTransform(dpr, 0, 0, dpr, 0, 0); h.clearRect(0, 0, W, H);
            h.font = "600 13px Jakarta, system-ui, sans-serif"; h.textAlign = 'left'; h.textBaseline = 'bottom'; h.lineWidth = 3; LINES.forEach(function (l) { var y = sy(yOf(l[0])); if (y < pad.t + 18 || y > H - pad.b - 4) return; h.strokeStyle = 'rgba(24,86,130,.6)'; h.strokeText(T(l[1][0], l[1][1]), pad.l + 10, y - 2); h.fillStyle = l[0] ? '#fff' : '#ffeea6'; h.fillText(T(l[1][0], l[1][1]), pad.l + 10, y - 2); });
            var busy = false; lines.forEach(function (l) {
                var part = still ? 1 : Math.min(1, (now - l.at) / 900); if (part < 1) busy = true; var pts = l.pts, end = Math.max(1, Math.round((pts.length - 1) * (1 - Math.pow(1 - part, 3)))), p0 = place([pts[0][0], pts[0][1]]), dx = p0.x - sx(pts[0][1]);
                h.lineCap = 'round'; h.lineJoin = 'round'; [['rgba(30,42,85,.45)', 7, []], [l.color, 4, [1, 9]]].forEach(function (s) { h.strokeStyle = s[0]; h.lineWidth = s[1]; h.setLineDash(s[2]); h.beginPath(); for (var i = 0; i <= end; i++) h[i ? 'lineTo' : 'moveTo'](sx(pts[i][1]) + dx, sy(yOf(pts[i][0]))); h.stroke(); }); h.setLineDash([]);
            });
            if (pulse) { var p = place(pulse.at), r = pulse.r / 111.2 * v.z, t = still ? 0.4 : ((now - pulse.t0) / 1400) % 1; if (r > 9) { h.beginPath(); h.ellipse(p.x, p.y, r / Math.max(0.25, Math.cos(pulse.at[0] / DEG)), r / Math.max(0.25, Math.cos(pulse.at[0] / DEG)), 0, 0, 7); h.fillStyle = 'rgba(255,213,79,.24)'; h.fill(); h.strokeStyle = 'rgba(255,226,120,.95)'; h.lineWidth = 2; h.stroke(); } h.beginPath(); h.arc(p.x, p.y, 8 + t * 26, 0, 7); h.strokeStyle = 'rgba(255,226,120,' + (1 - t) + ')'; h.lineWidth = 3; h.stroke(); if (!still) busy = true; }
            return busy;
        }
        function draw() { if (!ask) ask = requestAnimationFrame(frame); }
        function frame(now) {
            ask = 0; if (document.hidden) return; var more = false;
            if (fly) { var t = Math.min(1, (now - fly.t0) / fly.ms), e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; v.z = Math.exp(Math.log(fly.a.z) + (Math.log(fly.b.z) - Math.log(fly.a.z)) * e); v.x = fly.a.x + (fly.b.x - fly.a.x) * e; v.y = fly.a.y + (fly.b.y - fly.a.y) * e; if (t < 1) more = true; else fly = null; }
            if (glide) { v.x -= glide.x; v.y -= glide.y; glide.x *= 0.93; glide.y *= 0.93; if (Math.hypot(glide.x, glide.y) * v.z < 0.25) glide = null; else more = true; }
            if (o.drift && o.drift()) { v.x += 0.02; more = true; }
            hold(); var moving = more || drag.n > 0;
            if (!covered() || !moving && (has.z !== v.z || now > dirtyAt && dirtyAt)) { render(); dirtyAt = 0; } else if (has.z !== v.z) { more = true; }
            blit(); if (top(now)) more = true; if (o.onFrame) o.onFrame(); if (more) draw();
        }

        // ─── Fingers, mouse, wheel ───
        var drag = { n: 0, on: {}, moved: 0, gap: 0 };
        function pos(e) { var b = over.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; }
        function zoomAt(px, py, k) { var a = v.x + (px - W / 2) / v.z, b = v.y + (py - H / 2) / v.z; v.z *= k; hold(); v.x = a - (px - W / 2) / v.z; v.y = b - (py - H / 2) / v.z; hold(); draw(); }
        over.addEventListener('pointerdown', function (e) { if (e.button) return; over.setPointerCapture(e.pointerId); drag.on[e.pointerId] = pos(e); drag.n = Object.keys(drag.on).length; if (drag.n === 1) { drag.moved = 0; drag.sx = drag.sy = 0; drag.t = 0; } else drag.moved = 99; fly = glide = null; drag.gap = 0; if (o.onTouch) o.onTouch(); });
        over.addEventListener('pointermove', function (e) {
            var was = drag.on[e.pointerId]; if (!was) return; var p = pos(e), dx = p[0] - was[0], dy = p[1] - was[1]; drag.on[e.pointerId] = p; drag.moved += Math.abs(dx) + Math.abs(dy);
            if (drag.n === 1) { if (drag.moved < 7) return; v.x -= dx / v.z; v.y -= dy / v.z; drag.sx = drag.sx * 0.6 + dx * 0.4; drag.sy = drag.sy * 0.6 + dy * 0.4; drag.t = performance.now(); }
            else { var ids = Object.keys(drag.on), a = drag.on[ids[0]], b = drag.on[ids[1]], gap = Math.hypot(a[0] - b[0], a[1] - b[1]); v.x -= dx / 2 / v.z; v.y -= dy / 2 / v.z; if (drag.gap) zoomAt((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, gap / drag.gap); drag.gap = gap; }
            hold(); draw();
        });
        function up(e) {
            if (!drag.on[e.pointerId]) return; var p = drag.on[e.pointerId]; delete drag.on[e.pointerId]; drag.n = Object.keys(drag.on).length; drag.gap = 0;
            if (e.type === 'pointerup' && !drag.n && drag.moved < 7) { if (o.onTap) o.onTap(under(p[0], p[1])); }
            else if (!drag.n && !still && drag.moved < 1e6 && performance.now() - drag.t < 60) glide = { x: drag.sx / v.z, y: drag.sy / v.z };
            draw();
        }
        over.addEventListener('pointerup', up); over.addEventListener('pointercancel', up);
        over.addEventListener('wheel', function (e) { e.preventDefault(); fly = glide = null; var p = pos(e); zoomAt(p[0], p[1], Math.exp(-Math.max(-120, Math.min(120, e.deltaY)) * 0.0022)); if (o.onTouch) o.onTouch(); }, { passive: false });
        document.addEventListener('visibilitychange', draw);

        function size() { var b = canvas.parentNode.getBoundingClientRect(); if (!b.width || !b.height) return; W = b.width; H = b.height; dpr = Math.min(2, window.devicePixelRatio || 1); [canvas, over].forEach(function (c) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); }); has = null; hold(); draw(); }
        addEventListener('resize', size); if (window.ResizeObserver) new ResizeObserver(size).observe(canvas.parentNode); size();
        if (document.fonts && document.fonts.load) Promise.all([document.fonts.load("800 16px 'Baloo 2'", 'Việt Nam'), document.fonts.load('600 13px Jakarta', 'Xích đạo')]).then(function () { has = null; draw(); }, function () { /* the system font stays */ });

        /** Slides to a middle (longitude, latitude) and zoom; the middle is that of the part no panel covers. */
        function go(lon, lat, z, ms, down) {
            var b = { z: Math.max(minZ(), Math.min(maxZ(), z)) }; b.x = lon - (pad.l - pad.r) / 2 / b.z; b.y = yOf(lat) - (pad.t - pad.b) / 2 / b.z - (down || 0) / b.z; b.x += Math.round((v.x - b.x) / 360) * 360; glide = null;
            if (still || !ms) { v.x = b.x; v.y = b.y; v.z = b.z; fly = null; } else { var keep = { x: v.x, y: v.y, z: v.z }; v.x = b.x; v.y = b.y; v.z = b.z; hold(); b = { x: v.x, y: v.y, z: v.z }; v.x = keep.x; v.y = keep.y; v.z = keep.z; fly = { a: keep, b: b, t0: performance.now(), ms: ms }; } draw();
        }
        return {
            go: go, place: place, under: under, draw: draw, zoom: function (k) { fly = null; zoomAt(W / 2 + (pad.l - pad.r) / 2, H / 2 + (pad.t - pad.b) / 2, k); },
            pan: function (dx, dy) { fly = glide = null; v.x += dx / v.z; v.y += dy / v.z; hold(); draw(); },
            middle: function () { return under(W / 2 + (pad.l - pad.r) / 2, H / 2 + (pad.t - pad.b) / 2); },
            /** Every point in view, with room round them. */
            fit: function (pts, ms, most) { var ys = pts.map(function (p) { return yOf(p[0]); }), xs = pts.map(function (p) { return p[1]; }), x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs), y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys), w = W - pad.l - pad.r, hh = H - pad.t - pad.b; go((x0 + x1) / 2, latOf((y0 + y1) / 2), Math.min(most || 14, w * 0.7 / Math.max(1, x1 - x0), (hh - 90) * 0.72 / Math.max(1, y1 - y0)), ms, 34); },
            pad: function (p) { pad = p; hold(); draw(); }, fine: needFine,
            line: function (pts, color) { lines.push({ pts: pts, color: color, at: performance.now() }); draw(); }, mark: function (at, r) { pulse = { at: at, r: r, t0: performance.now() }; draw(); }, wipe: function () { lines = []; pulse = null; draw(); },
            view: function () { return { x: v.x, lat: latOf(v.y), z: v.z, fine: !!fine, ground: !!img }; },
        };
    };
})();
