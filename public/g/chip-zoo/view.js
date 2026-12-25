/** Tìm Chip trong vườn thú · khung nhìn: ghép cảnh, phóng to thu nhỏ, vòng gợi ý, lúc thấy Chip. Không biết luật chơi. */
(function (root) {
    'use strict';
    var C = root.ZooCore, A = root.ZooArt, calm = root.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    root.ZooView = function (canvas, on) {
        var ctx = canvas.getContext('2d'), w = 1, h = 1, dpr = 1, m = null, base = 1, level = 1, cam = { x: 0, y: 0, z: 1 }, goal = null, sprites = {}, floor = null, dirty = true, act = [], nextAct = 0, still = null, ring = null, joy = null, pad = { top: 8, bottom: 8 }, cursor = null;
        function limit() { return calm ? 0 : 1; }
        // ─── Hình lưu sẵn: mỗi vật vẽ một lần, sau đó chỉ dán ───────────────
        function scaleNow() { return Math.min(4, base * dpr * level); }
        function sprite(q) {
            var key = [q.k, q.k === 'fence' ? Math.round(q.w) : q.v || 0, q.o || 0, q.f || 1, q.pose || ''].join('|'), s = sprites[key]; if (s) return s;
            var z = C.sizeOf(q), k = q.pose === 'cheer' ? Math.min(6, base * dpr * 3) : scaleNow(), pw = z.w / 2 + 16, ph = z.h + 16, low = 16, c = document.createElement('canvas'); c.width = Math.ceil(pw * 2 * k); c.height = Math.ceil((ph + low) * k);
            var g = c.getContext('2d'); g.setTransform(k, 0, 0, k, pw * k, ph * k); A.draw(g, q, m.area); return (sprites[key] = { c: c, w: pw, h: ph, k: k });
        }
        function wipe() { sprites = {}; floor = null; still = null; act = []; dirty = true; }
        function ground() {
            // Nền rộng hơn cảnh để khung nào cũng kín.
            var v = [m.W / 2 - Math.max(m.W / 2, w / base / 2) - 60, m.H / 2 - Math.max(m.H / 2, h / base / 2) - 160, m.W / 2 + Math.max(m.W / 2, w / base / 2) + 60, m.H / 2 + Math.max(m.H / 2, h / base / 2) + 160];
            var k = Math.min(scaleNow(), 4096 / Math.max(v[2] - v[0], v[3] - v[1])), c = document.createElement('canvas'); c.width = Math.ceil((v[2] - v[0]) * k); c.height = Math.ceil((v[3] - v[1]) * k); var g = c.getContext('2d'); g.setTransform(k, 0, 0, k, -v[0] * k, -v[1] * k); A.ground(g, m, C, v); floor = { c: c, v: v };
        }
        function rest() { return { x: m.W / 2, y: m.H / 2 - (pad.top - pad.bottom) / 2 / base }; }
        function fit() { if (!m) return; var a = Math.max(60, h - pad.top - pad.bottom); base = Math.min(w / m.W, a / m.H); var r = rest(); cam = { x: r.x, y: r.y, z: 1 }; goal = null; level = 1; wipe(); }
        function hold() { var z = base * cam.z, r = rest(); if (cam.z <= 1.001) { cam.x = r.x; cam.y = r.y; cam.z = 1; return; } var hx = w / 2 / z, hy = h / 2 / z; cam.x = hx * 2 > m.W ? m.W / 2 : Math.max(hx, Math.min(m.W - hx, cam.x)); cam.y = hy * 2 > m.H ? r.y : Math.max(hy - pad.top / z, Math.min(m.H - hy + pad.bottom / z, cam.y)); }
        function sharp() { var want = cam.z > 1.3 ? (dpr > 1.5 ? 1.5 : 2) : 1; if (want !== level) { level = want; wipe(); } }

        // Vẽ cả cảnh rất tốn trên máy yếu, nên chỉ vẽ lại hết khi máy quay dời hay đổi sáng tối. Bình thường mỗi lúc vài
        // con vật hay người nhún một cái, và chỉ khung quanh chúng được vẽ lại (patch).
        function place() { var z = base * cam.z * dpr; ctx.setTransform(z, 0, 0, z, canvas.width / 2 - cam.x * z, canvas.height / 2 - cam.y * z); return z; }
        function lift(q) { for (var i = 0; i < act.length; i++) if (act[i].q === q) return Math.abs(Math.sin(Math.min(1, act[i].t / act[i].last) * Math.PI * act[i].n)) * 7; return 0; }
        function paste(q, up, big) { var s = sprite(q), z = big || 1; ctx.drawImage(s.c, q.x - s.w * z, q.y - s.h * z - (up || 0), s.c.width / s.k * z, s.c.height / s.k * z); }
        function people(r) { for (var i = 0; i < m.list.length; i++) { var q = m.list[i]; if (joy && q.k === 'chip') continue; if (r) { var b = C.box(q); if (b[0] - 16 > r[2] || b[2] + 16 < r[0] || b[1] - 24 > r[3] || b[3] + 16 < r[1]) continue; } paste(q, lift(q)); } }
        function backdrop() { ctx.drawImage(floor.c, floor.v[0], floor.v[1], floor.v[2] - floor.v[0], floor.v[3] - floor.v[1]); }
        function aimMark() { if (!cursor) return; ctx.lineWidth = 6; ctx.strokeStyle = '#1e1b4b'; ctx.beginPath(); ctx.arc(cursor.x, cursor.y, 34, 0, 7); ctx.stroke(); ctx.lineWidth = 3; ctx.strokeStyle = '#ffc94d'; ctx.stroke(); }
        function draw() {
            if (!floor) ground(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = A.LOOK[m.area].out; ctx.fillRect(0, 0, canvas.width, canvas.height); place(); ctx.imageSmoothingQuality = 'medium'; backdrop(); people();
            if (ring) { var a = Math.min(1, ring.left * 2); ctx.save(); ctx.globalAlpha = a * 0.62; ctx.fillStyle = '#12233a'; ctx.beginPath(); ctx.rect(cam.x - 3000, cam.y - 3000, 6000, 6000); ctx.moveTo(ring.x + ring.r, ring.y); ctx.arc(ring.x, ring.y, ring.r, 0, Math.PI * 2); ctx.closePath(); ctx.fill('evenodd'); ctx.globalAlpha = a; ctx.lineWidth = 7; ctx.strokeStyle = '#ffe08a'; ctx.beginPath(); ctx.arc(ring.x, ring.y, ring.r, 0, 7); ctx.stroke(); ctx.restore(); }
            if (joy) { var t = Math.min(1, joy.t / 0.35), x = m.chip.x, y = m.chip.y - 50; ctx.save(); ctx.globalAlpha = 0.34 * t; ctx.fillStyle = '#12233a'; ctx.fillRect(cam.x - 3000, cam.y - 3000, 6000, 6000); ctx.globalAlpha = 1; var glow = ctx.createRadialGradient(x, y, 20, x, y, 120); glow.addColorStop(0, 'rgba(255,240,190,.95)'); glow.addColorStop(1, 'rgba(255,240,190,0)'); ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(x, y, 120, 0, 7); ctx.fill(); ctx.restore(); if (!goal && t === 1 && !still) { still = document.createElement('canvas'); still.width = canvas.width; still.height = canvas.height; still.getContext('2d').drawImage(canvas, 0, 0); } cheer(); }
            aimMark();
        }
        function cheer() { paste({ k: 'chip', x: m.chip.x, y: m.chip.y, pose: 'cheer' }, limit() * Math.abs(Math.sin(joy.t * 5)) * 16 * Math.max(0.25, 1 - joy.t / 3), 1 + 0.35 * Math.min(1, joy.t / 0.35)); }
        /** Khung [trái, trên, phải, dưới] của cảnh, đổi ra điểm ảnh nguyên. */
        function pixels(r) { var z = base * cam.z * dpr, ox = canvas.width / 2 - cam.x * z, oy = canvas.height / 2 - cam.y * z, x = Math.max(0, Math.floor(r[0] * z + ox)), y = Math.max(0, Math.floor(r[1] * z + oy)); return [x, y, Math.min(canvas.width, Math.ceil(r[2] * z + ox)) - x, Math.min(canvas.height, Math.ceil(r[3] * z + oy)) - y]; }
        function patch(r) { var p = pixels(r); if (p[2] <= 0 || p[3] <= 0) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.beginPath(); ctx.rect(p[0], p[1], p[2], p[3]); ctx.clip(); place(); backdrop(); people(r); aimMark(); ctx.restore(); }
        function hug(q) { var b = C.box(q); return [b[0] - 8, b[1] - 16, b[2] + 8, b[3] + 8]; }
        function stir(dt) {
            if (calm) return; nextAct -= dt; if (nextAct <= 0 && act.length < 4) { nextAct = 0.28; var q = m.list[Math.floor(Math.random() * m.list.length)]; if (q.k !== 'chip' && q.k !== 'fence' && !C.PROPS[q.k] && !lift(q)) act.push({ q: q, t: 0, last: 0.42, n: 1 }); }
            act = act.filter(function (a) { a.t += dt; if (a.t < a.last) return true; ends.push(a.q); return false; }); ends.concat(act.map(function (a) { return a.q; })).forEach(function (q) { patch(hug(q)); }); ends = [];
        }
        var ends = [];
        function toWorld(px, py) { var z = base * cam.z; return { x: cam.x + (px - w / 2) / z, y: cam.y + (py - h / 2) / z }; }
        function toScreen(x, y) { var z = base * cam.z; return { x: (x - cam.x) * z + w / 2, y: (y - cam.y) * z + h / 2 }; }

        // ─── Ngón tay và chuột: chạm gọn là chọn; kéo khi đã phóng; chụm hai ngón hay lăn chuột để phóng ─────
        var down = {}, moved = false, pinch = 0;
        function points() { return Object.keys(down).map(function (k) { return down[k]; }); }
        function zoomAt(k, px, py) { if (!m || joy) return; var a = toWorld(px, py); cam.z = Math.max(1, Math.min(2.6, cam.z * k)); var z = base * cam.z; cam.x = a.x - (px - w / 2) / z; cam.y = a.y - (py - h / 2) / z; goal = null; hold(); dirty = true; }
        canvas.addEventListener('pointerdown', function (e) { if (e.button > 0) return; if (canvas.setPointerCapture) try { canvas.setPointerCapture(e.pointerId); } catch (x) { /* chuột ảo */ } var n = Object.keys(down).length; down[e.pointerId] = { x: e.offsetX, y: e.offsetY, sx: e.offsetX, sy: e.offsetY, t: e.timeStamp }; if (!n) moved = false; else { moved = true; var p = points(); pinch = Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y); } });
        canvas.addEventListener('pointermove', function (e) {
            var p = down[e.pointerId]; if (!p) return; var dx = e.offsetX - p.x, dy = e.offsetY - p.y; p.x = e.offsetX; p.y = e.offsetY; if (Math.hypot(p.x - p.sx, p.y - p.sy) > 12) moved = true; if (!on.live()) return; var all = points();
            if (all.length === 2) { var d = Math.hypot(all[0].x - all[1].x, all[0].y - all[1].y); if (pinch > 0 && d > 0) zoomAt(d / pinch, (all[0].x + all[1].x) / 2, (all[0].y + all[1].y) / 2); pinch = d; } else if (moved && cam.z > 1) { cam.x -= dx / base / cam.z; cam.y -= dy / base / cam.z; hold(); dirty = true; }
        });
        canvas.addEventListener('pointerup', function (e) { var p = down[e.pointerId]; delete down[e.pointerId]; if (!p) return; if (!moved && on.live()) { cursor = null; var q = toWorld(e.offsetX, e.offsetY); on.tap(q.x, q.y, 22 / base / cam.z); } if (!Object.keys(down).length) sharp(); });
        canvas.addEventListener('pointercancel', function (e) { delete down[e.pointerId]; moved = true; });
        canvas.addEventListener('wheel', function (e) { if (!on.live()) return; e.preventDefault(); zoomAt(Math.exp(-e.deltaY * 0.0016), e.offsetX, e.offsetY); sharp(); }, { passive: false });

        var api = {
            show: function (scene) { m = scene; ring = null; joy = null; cursor = null; fit(); },
            scene: function () { return m; }, screen: toScreen, zoom: function () { return cam.z; }, unit: function () { return base * cam.z; },
            inset: function (p) { pad = p; },
            resize: function () { var b = canvas.parentNode.getBoundingClientRect(); w = Math.max(1, b.width); h = Math.max(1, b.height); dpr = Math.min(2, root.devicePixelRatio || 1); canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); if (m) fit(); },
            size: function () { return [w, Math.max(60, h - pad.top - pad.bottom)]; },
            ring: function (x, y, r, sec) { ring = { x: x, y: y, r: r, left: sec }; dirty = true; }, hop: function () { if (!calm) act.push({ q: m.chip, t: 0, last: 0.9, n: 2 }); },
            /** Thấy Chip: Chip nhảy ra trước, máy quay lại gần, chừa chỗ cho thẻ. */
            found: function (side, low) { joy = { t: 0 }; still = null; act = []; ring = null; cursor = null; level = 1; var z = Math.max(1.2, Math.min(2.4, 170 / (C.sizeOf(m.chip).h * base))), k = base * z; goal = { x: m.chip.x + side / 2 / k, y: m.chip.y - 46 + low / 2 / k, z: z, t: 0, from: { x: cam.x, y: cam.y, z: cam.z } }; if (calm) { cam = { x: goal.x, y: goal.y, z: z }; goal = null; } dirty = true; },
            /** Con trỏ bàn phím, tính theo đơn vị cảnh. */
            aim: function (dx, dy) { if (!cursor) cursor = { x: m.W / 2, y: m.H / 2 }; else { cursor.x = Math.max(0, Math.min(m.W, cursor.x + dx)); cursor.y = Math.max(0, Math.min(m.H, cursor.y + dy)); } dirty = true; }, aimed: function () { return cursor; },
            frame: function (dt) {
                if (!m) return; if (ring) { ring.left -= dt; if (ring.left < 0.5) dirty = true; if (ring.left <= 0) ring = null; } if (joy) { joy.t += dt; if (!still) dirty = true; }
                if (goal) { goal.t = Math.min(1, goal.t + dt / 0.55); var k = 1 - Math.pow(1 - goal.t, 3); cam.x = goal.from.x + (goal.x - goal.from.x) * k; cam.y = goal.from.y + (goal.y - goal.from.y) * k; cam.z = goal.from.z + (goal.z - goal.from.z) * k; if (goal.t === 1) goal = null; dirty = true; }
                if (dirty) { dirty = false; draw(); } else if (joy) { if (calm) return; var p = pixels([m.chip.x - 76, m.chip.y - 150, m.chip.x + 76, m.chip.y + 24]); if (p[2] > 0 && p[3] > 0) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(still, p[0], p[1], p[2], p[3], p[0], p[1], p[2], p[3]); place(); cheer(); } } else if (!ring) stir(dt);
            },
            /** Hình một loài, vừa khung vuông px (dùng cho thẻ và sổ). */
            portrait: function (c, id, px) { var z = C.sizeOf({ k: id }), d = Math.min(2, root.devicePixelRatio || 1), k = px * 0.88 / Math.max(z.w + 6, z.h + 8); c.width = c.height = px * d; var g = c.getContext('2d'); g.setTransform(k * d, 0, 0, k * d, px * d / 2, px * d - (px - z.h * k) / 2 * d); A.draw(g, { k: id, v: 0 }, C.AREA_OF[id]); return c; },
        };
        return api;
    };
})(this);
