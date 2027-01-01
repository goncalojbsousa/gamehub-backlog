/**
 * Khung nhìn của Chip soi chỗ sai: xoay, phóng, chạm trúng phần nào, và vẽ mô hình của models.js.
 * Vẽ bằng canvas 2D ngay từ khung hình đầu; three.js r128 (../vendor, tải sau) thay vào khi máy có WebGL.
 * Phép chiếu tự tính nên hai cách vẽ cùng một góc nhìn và chạm trúng như nhau. ?view=2d giữ bản 2D.
 */
(function () {
    'use strict';
    var FOV = 30, TAN = Math.tan(FOV / 2 * Math.PI / 180), SUN = (function (v) { var l = Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]); return v.map(function (x) { return x / l; }); })([0.45, 0.8, 0.5]);
    function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }

    window.SpotView = function (host, o) {
        var flat = document.createElement('canvas'), g = flat.getContext('2d'), gl = null, me = {}, W = 0, H = 0, dpr = 1, dirty = true;
        var cam = { yaw: -0.6, pitch: 0.28, zoom: 1, x: 0, y: 0 }, want = { yaw: -0.6, pitch: 0.28, zoom: 1, x: 0, y: 0 }, shift = { x: 0, y: 0 }, to = { x: 0, y: 0 }, spin = 0, drift = false, time = 0;
        var parts = [], box = { r: 1, mid: 1, half: 1 }, glow = '';
        flat.setAttribute('aria-hidden', 'true'); host.appendChild(flat);

        // ─── Mô hình ─────────────────────────────────────────────────────────
        function wrap(p) {
            var n = p.pos.length / 9, nor = new Float32Array(n * 3), c = [0, 0, 0], i, k, a = p.pos;
            for (i = 0; i < n; i++) { k = i * 9; var ux = a[k + 3] - a[k], uy = a[k + 4] - a[k + 1], uz = a[k + 5] - a[k + 2], vx = a[k + 6] - a[k], vy = a[k + 7] - a[k + 1], vz = a[k + 8] - a[k + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = Math.sqrt(x * x + y * y + z * z) || 1; nor[i * 3] = x / l; nor[i * 3 + 1] = y / l; nor[i * 3 + 2] = z / l; }
            for (i = 0; i < a.length; i += 3) for (k = 0; k < 3; k++) c[k] += a[i + k]; return { name: p.name, pos: a, col: p.col, nor: nor, mid: c.map(function (x) { return x / (a.length / 3); }), s: 1, to: 1 };
        }
        /** Đổi sang mô hình khác. pop: chỉ những phần khác nhau co lại và nảy ra. */
        me.show = function (model, pop) {
            var old = parts, fresh = model.parts.map(wrap); glow = '';
            if (pop) { var had = {}, has = {}; old.forEach(function (p) { had[p.name] = 1; }); fresh.forEach(function (p) { has[p.name] = 1; if (!had[p.name]) p.s = 0.01; }); old.forEach(function (p) { if (!has[p.name]) { p.to = 0; fresh.push(p); } }); }
            else {
                var lo = 9, hi = -9, r = 0; fresh.forEach(function (p) { for (var i = 0; i < p.pos.length; i += 3) { lo = Math.min(lo, p.pos[i + 1]); hi = Math.max(hi, p.pos[i + 1]); r = Math.max(r, Math.sqrt(p.pos[i] * p.pos[i] + p.pos[i + 2] * p.pos[i + 2])); } });
                box = { r: Math.min(r, 1.95), mid: (lo + hi) / 2, half: (hi - lo) / 2 };
            }
            parts = fresh; if (gl) gl.load(); dirty = true;
        };
        me.home = function (yaw, pitch) { spin = 0; want = { yaw: yaw === undefined ? -0.6 : yaw, pitch: pitch === undefined ? 0.28 : pitch, zoom: 1, x: 0, y: 0 }; cam = { yaw: want.yaw - 0.9, pitch: want.pitch, zoom: 0.8, x: 0, y: 0 }; dirty = true; };
        me.glow = function (name) { glow = name || ''; dirty = true; };
        me.drift = function (on) { drift = on; };
        /** Chừa chỗ cho thẻ: dời tâm mô hình (px). */
        me.shift = function (x, y) { to = { x: x, y: y }; };
        /** Xoay để phần này quay ra trước. */
        me.look = function (name, zoom) {
            var p = parts.filter(function (q) { return q.name === name; })[0]; if (!p) return; spin = 0;
            // Phần đối xứng hai bên có tâm nằm giữa thân: ngắm vào tam giác bên gần người xem hơn.
            var m = [0, 0, 0], n = 0, best = null; [-1, 1].forEach(function (side) { var c = [0, 0, 0], k = 0; for (var i = 0; i < p.pos.length; i += 3) if (p.pos[i + 2] * side > 0.02) { c[0] += p.pos[i]; c[1] += p.pos[i + 1]; c[2] += p.pos[i + 2]; k++; } if (k) { c = c.map(function (x) { return x / k; }); var w = -Math.atan2(c[0], c[2] * 1.8 || 0.001), d = Math.abs(turn(w - cam.yaw)); if (!best || d < best.d) best = { d: d, yaw: w, c: c }; } });
            var wide = 0; for (var j = 2; j < p.pos.length; j += 3) wide = Math.max(wide, Math.abs(p.pos[j]));
            // Phần nằm giữa thân (đuôi dựng, bướu): nhìn từ bên sườn, không nhìn dọc theo cạnh mỏng.
            if (!best || wide < 0.3) { var flank = [-0.4, 0.4, Math.PI - 0.4, Math.PI + 0.4].sort(function (a, b) { return Math.abs(turn(a - cam.yaw)) - Math.abs(turn(b - cam.yaw)); })[0]; best = { yaw: flank, c: p.mid }; } m = best.c; n = m[1] < 0 ? -0.12 : 0.3; want.yaw = cam.yaw + turn(best.yaw - cam.yaw); want.pitch = n; want.zoom = zoom || 1.25; want.x = want.y = 0;
            var q = project(m, want); want.x = clamp(W / 2 - q[0], -W, W) * 0.7; want.y = clamp(H / 2 - q[1], -H, H) * 0.7; dirty = true;
        };
        function turn(a) { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; }

        // ─── Phép chiếu ──────────────────────────────────────────────────────
        function focal() { return H / 2 / TAN; }
        function distance(c) { var room = Math.max(160, H - Math.abs(shift.y) * 2), wide = Math.max(200, W - Math.abs(shift.x) * 2), f = focal(); return Math.max(box.r * 1.06 * f / (wide * 0.5), (box.half + box.r * 0.24) * f / (room * 0.46)) / c.zoom + 1.2; }
        function project(v, c) {
            var d = distance(c), cy = Math.cos(c.yaw), sy = Math.sin(c.yaw), x = v[0] * cy + v[2] * sy, z = -v[0] * sy + v[2] * cy, y = v[1] - box.mid, cp = Math.cos(c.pitch), sp = Math.sin(c.pitch), far = d - (y * sp + z * cp), k = focal() / Math.max(0.2, far);
            return [W / 2 + c.x + shift.x + x * k, H / 2 + c.y + shift.y - (y * cp - z * sp) * k, far];
        }
        function corner(p, i, out) { var s = p.s, a = p.pos, m = p.mid; return project(s === 1 ? [a[i], a[i + 1], a[i + 2]] : [m[0] + (a[i] - m[0]) * s, m[1] + (a[i + 1] - m[1]) * s, m[2] + (a[i + 2] - m[2]) * s], cam); }

        /** Phần gần nhất dưới điểm chạm. prefer: các phần được ưu tiên khi ngón tay chạm sát bên (vùng chạm 44 px). */
        me.pick = function (x, y, prefer) {
            var spots = [[0, 0]]; for (var k = 0; k < 8; k++) spots.push([Math.cos(k * 0.785) * 11, Math.sin(k * 0.785) * 11]); for (k = 0; k < 12; k++) spots.push([Math.cos(k * 0.5236) * 22, Math.sin(k * 0.5236) * 22]);
            var hit = spots.map(function () { return { d: 1e9, name: '' }; });
            parts.forEach(function (p) { if (!p.to) return; for (var i = 0; i < p.pos.length; i += 9) {
                var a = corner(p, i), b = corner(p, i + 3), c = corner(p, i + 6), area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); if (area >= 0) continue;
                if (Math.min(a[0], b[0], c[0]) > x + 23 || Math.max(a[0], b[0], c[0]) < x - 23 || Math.min(a[1], b[1], c[1]) > y + 23 || Math.max(a[1], b[1], c[1]) < y - 23) continue;
                for (var k = 0; k < spots.length; k++) { var px = x + spots[k][0], py = y + spots[k][1], u = ((b[0] - px) * (c[1] - py) - (b[1] - py) * (c[0] - px)) / area, v = ((c[0] - px) * (a[1] - py) - (c[1] - py) * (a[0] - px)) / area, w = 1 - u - v; if (u < -1e-6 || v < -1e-6 || w < -1e-6) continue; var d = u * a[2] + v * b[2] + w * c[2]; if (d < hit[k].d) hit[k] = { d: d, name: p.name }; }
            } });
            if (prefer) for (k = 0; k < hit.length; k++) if (prefer.indexOf(hit[k].name) >= 0) return hit[k].name;
            return hit[0].name;
        };
        /** Một điểm trên màn hình mà người chơi thấy được phần này, hoặc null (dùng cho test). near: tránh các phần này trong tầm ngón tay. */
        me.spot = function (name, near) {
            var p = parts.filter(function (q) { return q.name === name && q.to; })[0], best = null; if (!p) return null; var step = Math.ceil(p.pos.length / 9 / 60) * 9;
            for (var i = 0; i < p.pos.length && !best; i += step) { var a = corner(p, i), b = corner(p, i + 3), c = corner(p, i + 6), x = (a[0] + b[0] + c[0]) / 3, y = (a[1] + b[1] + c[1]) / 3; if (x > 8 && y > 8 && x < W - 8 && y < H - 8 && me.pick(x, y, near) === name) best = { x: x, y: y }; }
            return best;
        };

        // ─── Bản 2D: xếp tam giác từ xa tới gần ──────────────────────────────
        var shade = document.createElement('canvas'); shade.width = shade.height = 1;
        function paint() {
            g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H); var list = [], above = cam.pitch >= 0, cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw);
            parts.forEach(function (p) {
                if (p.s <= 0.02) return; var lit = p.name === glow ? 0.35 + 0.3 * Math.sin(time * 5) : 0;
                for (var t = 0; t < p.pos.length / 9; t++) {
                    var a = corner(p, t * 9), b = corner(p, t * 9 + 3), c = corner(p, t * 9 + 6); if ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) >= 0) continue;
                    var n = t * 3, nx = p.nor[n] * cy + p.nor[n + 2] * sy, nz = -p.nor[n] * sy + p.nor[n + 2] * cy, ny = p.nor[n + 1], k = 0.62 + 0.13 * ny + 0.38 * Math.max(0, nx * SUN[0] + ny * SUN[1] + nz * SUN[2]), low = p.pos[t * 9 + 1] < -0.55 && p.name !== 'ground', deck = p.name === 'ground' && p.pos[t * 9 + 1] < 0.04 && p.pos[t * 9 + 4] < 0.04 && p.pos[t * 9 + 7] < 0.04;
                    var mix = function (v, w) { v = Math.min(1, v * k); return Math.round(255 * (v + (w - v) * lit)); }; list.push([low ? (above ? 0 : 2) : deck ? 1 : above ? 2 : 0, (a[2] + b[2] + c[2]) / 3, a, b, c, 'rgb(' + mix(p.col[n], 1) + ',' + mix(p.col[n + 1], 0.86) + ',' + mix(p.col[n + 2], 0.2) + ')']);
                }
            });
            list.sort(function (a, b) { return a[0] - b[0] || b[1] - a[1]; }); g.lineWidth = 0.8; g.lineJoin = 'round';
            var shadow = function () { var q = project([0, 0.01, 0], cam), e = project([Math.cos(cam.yaw) * 0.85, 0.01, Math.sin(cam.yaw) * 0.85], cam), r = Math.abs(e[0] - q[0]); if (above) { g.fillStyle = 'rgba(40,56,70,.16)'; g.beginPath(); g.ellipse(q[0], q[1], r, Math.max(2, r * Math.sin(cam.pitch)), 0, 0, 7); g.fill(); } }, done = false;
            list.forEach(function (q) { if (!done && q[0] === 2) { done = true; shadow(); } g.fillStyle = g.strokeStyle = q[5]; g.beginPath(); g.moveTo(q[2][0], q[2][1]); g.lineTo(q[3][0], q[3][1]); g.lineTo(q[4][0], q[4][1]); g.closePath(); g.fill(); g.stroke(); });
        }

        // ─── Bản 3D ──────────────────────────────────────────────────────────
        function solid(T) {
            var c = document.createElement('canvas'); c.setAttribute('aria-hidden', 'true'); c.setAttribute('data-g9k-clip', ''); // the 3D board is the round video's picture, as the flat one is
            // preserveDrawingBuffer: the board draws only while moving, and the round recorder (clip.js) must always read a picture.
            var r = new T.WebGLRenderer({ canvas: c, antialias: true, alpha: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' }), scene = new T.Scene(), eye = new T.PerspectiveCamera(FOV, 1, 0.1, 100), group = new T.Group(), meshes = {}, slow = 0, seen = 0;
            r.outputEncoding = T.sRGBEncoding; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; scene.add(group); scene.add(new T.HemisphereLight(0xf4faff, 0xb99f7c, 0.68));
            var sun = new T.DirectionalLight(0xfff0d2, 0.62); sun.position.set(SUN[0] * 8, SUN[1] * 8, SUN[2] * 8); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -0.002; sun.shadow.normalBias = 0.02; var q = sun.shadow.camera; q.left = q.bottom = -2.9; q.right = q.top = 2.9; q.near = 1; q.far = 16; scene.add(sun);
            c.addEventListener('webglcontextlost', function (e) { e.preventDefault(); c.remove(); gl = null; me.mode = '2d'; flat.style.display = ''; resize(); });
            return {
                size: function () { r.setPixelRatio(slow > 1 ? 1 : Math.min(dpr, 2)); r.setSize(W, H, false); eye.aspect = W / H; },
                load: function () {
                    Object.keys(meshes).forEach(function (k) { meshes[k].forEach(function (m) { group.remove(m); m.geometry.dispose(); m.material.dispose(); }); }); meshes = {};
                    parts.forEach(function (p) {
                        var geo = new T.BufferGeometry(), n = p.pos.length / 3, at = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3);
                        for (var i = 0; i < n; i++) for (var k = 0; k < 3; k++) { var t = Math.floor(i / 3) * 3 + k; at[i * 3 + k] = p.pos[i * 3 + k] - p.mid[k]; nor[i * 3 + k] = p.nor[t]; col[i * 3 + k] = Math.pow(p.col[t], 2.2); }
                        geo.setAttribute('position', new T.BufferAttribute(at, 3)); geo.setAttribute('normal', new T.BufferAttribute(nor, 3)); geo.setAttribute('color', new T.BufferAttribute(col, 3));
                        var m = new T.Mesh(geo, new T.MeshLambertMaterial({ vertexColors: true })); m.position.set(p.mid[0], p.mid[1], p.mid[2]); m.castShadow = p.name !== 'ground'; m.receiveShadow = true; group.add(m); (meshes[p.name] = meshes[p.name] || []).push(m); p.mesh = m;
                    });
                },
                draw: function (dt) {
                    parts.forEach(function (p) { if (!p.mesh) return; p.mesh.visible = p.s > 0.02; p.mesh.scale.setScalar(Math.max(0.01, p.s)); var k = p.name === glow ? 0.35 + 0.3 * Math.sin(time * 5) : 0; p.mesh.material.emissive.setRGB(k, k * 0.62, 0); });
                    var d = distance(cam); group.rotation.y = cam.yaw; eye.position.set(0, box.mid + Math.sin(cam.pitch) * d, Math.cos(cam.pitch) * d); eye.lookAt(0, box.mid, 0); eye.setViewOffset(W, H, -(cam.x + shift.x), -(cam.y + shift.y), W, H); r.render(scene, eye);
                    // Máy đuối thật (dưới 28 khung hình/giây kéo dài): bỏ bóng đổ, rồi giảm độ nét.
                    seen = dt > 0.036 ? seen + dt : Math.max(0, seen - dt * 2); if (seen > 2.5 && slow < 2) { slow++; seen = 0; if (slow === 1) { r.shadowMap.enabled = false; sun.castShadow = false; parts.forEach(function (p) { p.mesh.material.needsUpdate = true; }); } else this.size(); }
                },
                canvas: c,
            };
        }
        me.mode = '2d';
        me.upgrade = function () {
            if (gl || /[?&]view=2d/.test(location.search)) return; try { var c = document.createElement('canvas'); if (!window.WebGLRenderingContext || !c.getContext('webgl')) return; } catch (e) { return; }
            var s = document.createElement('script'); s.src = '../vendor/three-r128.min.js'; s.onload = function () { try { var x = solid(window.THREE); gl = x; host.appendChild(x.canvas); x.size(); x.load(); x.draw(0); flat.style.display = 'none'; me.mode = '3d'; dirty = true; } catch (e) { if (gl) gl.canvas.remove(); gl = null; flat.style.display = ''; } }; document.head.appendChild(s);
        };
        function resize() { W = host.clientWidth; H = host.clientHeight; dpr = Math.min(2, window.devicePixelRatio || 1); if (!W || !H) return; if (!gl) { flat.width = Math.round(W * dpr); flat.height = Math.round(H * dpr); } else gl.size(); dirty = true; }
        me.resize = resize;

        me.frame = function (dt) {
            time += dt; var k = 1 - Math.exp(-dt * 9), moving = false; if (!W || !H) return;
            if (drift) want.yaw += dt * 0.35; else if (Math.abs(spin) > 0.02 && !fingers.length) { want.yaw += spin * dt; spin *= Math.exp(-dt * 4); }
            ['yaw', 'pitch', 'zoom', 'x', 'y'].forEach(function (n) { var d = want[n] - cam[n]; if (Math.abs(d) > 0.0006) { cam[n] += d * k; moving = true; } }); ['x', 'y'].forEach(function (n) { var d = to[n] - shift[n]; if (Math.abs(d) > 0.3) { shift[n] += d * k; moving = true; } });
            parts = parts.filter(function (p) { var d = p.to - p.s; if (d) { moving = true; if (p.to) { p.t = (p.t || 0) + dt; var w = Math.min(1, p.t / 0.55); p.s = w >= 1 ? 1 : 1 - Math.pow(1 - w, 3) * Math.cos(w * 7); p.s = Math.max(0.01, p.s); } else p.s = Math.max(0, p.s - dt * 5); } if (!p.to && p.s <= 0) { if (p.mesh) p.mesh.visible = false; return false; } return true; });
            if (moving || glow || dirty) { dirty = false; if (gl) gl.draw(dt); else paint(); }
        };

        // ─── Tay: một ngón xoay, hai ngón phóng và dời, chạm nhanh là chọn ───
        var fingers = [], start = null, pinch = null;
        function find(e) { return fingers.filter(function (f) { return f.id === e.pointerId; })[0]; }
        function spread() { var a = fingers[0], b = fingers[1]; return { d: Math.max(20, Math.hypot(a.x - b.x, a.y - b.y)), x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; }
        function zoomAt(z, x, y) { z = clamp(z, 0.75, 3.2); var k = z / want.zoom, ox = x - W / 2 - shift.x, oy = y - H / 2 - shift.y; want.x = clamp(ox - (ox - want.x) * k, -W * z / 2, W * z / 2); want.y = clamp(oy - (oy - want.y) * k, -H * z / 2, H * z / 2); if (z <= 1) want.x = want.y = 0; want.zoom = z; }
        me.zoom = function (k) { zoomAt(want.zoom * k, W / 2 + shift.x, H / 2 + shift.y); };
        me.turn = function (x, y) { spin = 0; want.yaw += x; want.pitch = clamp(want.pitch + y, -0.5, 1.3); };
        host.addEventListener('pointerdown', function (e) { if (!o.live() || e.button > 0) return; var b = host.getBoundingClientRect(), f = { id: e.pointerId, x: e.clientX - b.left, y: e.clientY - b.top }; fingers.push(f); spin = 0; try { host.setPointerCapture(e.pointerId); } catch (x) { /* chuột đã thả */ } // A mouse or trackpad click drifts more than a fingertip and may be held longer: it gets more slack and no time limit.
            var mouse = e.pointerType === 'mouse'; if (fingers.length === 1) start = { x: f.x, y: f.y, t: performance.now(), far: 0, mouse: mouse, slack: mouse ? 18 : 9 }; else { start = null; if (fingers.length === 2) pinch = spread(); } });
        host.addEventListener('pointermove', function (e) {
            var f = find(e); if (!f) return; var b = host.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top, dx = x - f.x, dy = y - f.y; f.x = x; f.y = y;
            if (fingers.length === 1) { if (start) start.far = Math.max(start.far, Math.hypot(x - start.x, y - start.y)); if (!start || start.far > start.slack) { me.turn(dx * 0.0085, dy * 0.0065); spin = e.pointerType === 'mouse' ? 0 : clamp(dx * 0.35, -5, 5); } /* no fling after a mouse drag */ }
            else if (fingers.length === 2 && pinch) { var p = spread(); zoomAt(want.zoom * p.d / pinch.d, p.x, p.y); if (want.zoom > 1) { want.x += p.x - pinch.x; want.y += p.y - pinch.y; } pinch = p; }
        });
        function lift(e) { var f = find(e); if (!f) return; fingers.splice(fingers.indexOf(f), 1); pinch = null; if (e.type === 'pointerup' && start && start.far <= start.slack && (start.mouse || performance.now() - start.t < 700)) o.tap(f.x, f.y); start = null; }
        host.addEventListener('pointerup', lift); host.addEventListener('pointercancel', lift);
        host.addEventListener('wheel', function (e) { if (!o.live()) return; e.preventDefault(); var b = host.getBoundingClientRect(); zoomAt(want.zoom * Math.exp(-clamp(e.deltaY, -120, 120) * 0.0022), e.clientX - b.left, e.clientY - b.top); }, { passive: false });
        me.steady = function () { return Math.abs(spin) <= 0.02 && Math.abs(want.yaw - cam.yaw) < 0.01 && Math.abs(want.zoom - cam.zoom) < 0.02 && Math.abs(want.pitch - cam.pitch) < 0.01 && Math.abs(want.y - cam.y) < 1 && Math.abs(want.x - cam.x) < 1 && Math.abs(to.y - shift.y) < 1 && Math.abs(to.x - shift.x) < 1 && parts.every(function (p) { return p.s === p.to; }); };
        return me;
    };
})();
