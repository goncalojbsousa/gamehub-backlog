/*
 * Cờ vua 3D: cảnh "bàn cờ đá dưới trời sao". Viết mới cho Game9K.
 * Quân đá cẩm thạch tiện xoay theo dáng chung window.PIECE_SHAPES (chess-board-2d.js), bàn và vân
 * đá vẽ bằng canvas, không tải mô hình hay ảnh. Vân cẩm thạch, gỗ và normal map vẽ bằng code
 * (procedural-textures.js, tài liệu 66) phủ thêm khi vẽ xong. Quân bị ăn vỡ thành mảnh đá rồi tan.
 * Chỉ vẽ lại khi có chuyển động. Cần three.js r128 (vendor/), trang chỉ nạp khi chơi bàn 3D.
 *
 * window.Board3D(host, opts): trả về khung nhìn 3D cùng giao diện với Board2D, hoặc null khi
 * máy không có WebGL hay chưa có three.js.
 */
(function () {
    'use strict';
    window.Board3D = function (host, opts) {
        if (!window.THREE) return null;
        var o = opts || {}, coarse = !!o.coarse, reduce = !!o.reduce;
        var canvas = document.createElement('canvas');
        canvas.className = 'board3d';
        canvas.setAttribute('data-g9k-clip', ''); // the board, not a backdrop, is what the round video keeps
        var renderer;
        try {
            renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' }); // the loop draws only while something moves: keep the buffer so the round recorder (clip.js) always reads a picture
        } catch (e) { return null; }
        if (!renderer.getContext()) return null;
        host.appendChild(canvas);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, coarse ? 1.6 : 2));
        renderer.outputEncoding = THREE.sRGBEncoding;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.05;
        var scene = new THREE.Scene();
        var camera = new THREE.PerspectiveCamera(36, 1, 0.1, 120);
        // Đèn: trời sao lạnh phía trên, đèn chính ấm phía trước bên trái, viền xanh phía sau.
        // Không có sương: hạ góc nhìn tới thấp nhất, bàn vẫn đủ sáng (đã kiểm ảnh góc thấp).
        scene.add(new THREE.HemisphereLight(0xd6dcff, 0x3a2c26, 0.8));
        var key = new THREE.DirectionalLight(0xfff0d6, 1.15);
        key.position.set(-5, 11, 7);
        scene.add(key);
        var rim = new THREE.DirectionalLight(0x8fa0ff, 0.6);
        rim.position.set(6, 5, -8);
        scene.add(rim);

        /** Số ngẫu nhiên có hạt: vân đá giống nhau mỗi lần mở. */
        var seed = 9;
        function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
        function canvasTex(w, h, draw) {
            var c = document.createElement('canvas');
            c.width = w; c.height = h;
            draw(c.getContext('2d'), w, h);
            var t = new THREE.CanvasTexture(c);
            t.encoding = THREE.sRGBEncoding;
            t.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
            return t;
        }
        function grain(ctx, x, y, w, h, n, dark) {
            for (var i = 0; i < n; i++) {
                ctx.fillStyle = dark ? 'rgba(0,0,0,' + (0.03 + rnd() * 0.06) + ')' : 'rgba(255,255,255,' + (0.03 + rnd() * 0.05) + ')';
                ctx.fillRect(x + rnd() * w, y + rnd() * h, 1 + rnd() * 2, 1 + rnd() * 2);
            }
        }
        // Vân đá cẩm thạch cho quân cờ.
        var marble = canvasTex(256, 256, function (ctx, w, h) {
            ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h);
            for (var i = 0; i < 14; i++) {
                ctx.strokeStyle = 'rgba(70,60,80,' + (0.05 + rnd() * 0.1) + ')';
                ctx.lineWidth = 0.6 + rnd() * 1.8;
                ctx.beginPath();
                var x = rnd() * w, y = rnd() * h;
                ctx.moveTo(x, y);
                for (var k = 0; k < 4; k++) { x += (rnd() - 0.3) * 90; y += (rnd() - 0.5) * 80; ctx.quadraticCurveTo(x - 30, y + 20, x, y); }
                ctx.stroke();
            }
            grain(ctx, 0, 0, w, h, 900, true);
        });
        marble.wrapS = marble.wrapT = THREE.RepeatWrapping;

        // Bàn: 8 ô một đơn vị, viền 0,6 có chữ toạ độ.
        var HALF = 4.6, PPU = 1024 / (HALF * 2);
        /** Vẽ mặt bàn; `pat` là mẫu vân bề mặt (đá cẩm thạch, gỗ) khi procedural-textures.js đã vẽ xong, null thì tô màu. */
        function paintBoard(ctx, w, h, pat) {
            var g = ctx.createLinearGradient(0, 0, w, h);
            g.addColorStop(0, '#45342b'); g.addColorStop(1, '#2a1f1a');
            ctx.fillStyle = pat ? pat.frame : g; ctx.fillRect(0, 0, w, h);
            if (!pat) grain(ctx, 0, 0, w, h, 2500, true);
            var off = 0.6 * PPU, sq = PPU;
            for (var r = 0; r < 8; r++) for (var f = 0; f < 8; f++) {
                var x = off + f * sq, y = off + (7 - r) * sq, dark = (f + r) % 2 === 0;
                ctx.fillStyle = pat ? (dark ? pat.dark : pat.light) : (dark ? '#7b604a' : '#eadcc2');
                ctx.fillRect(x, y, sq, sq);
                if (!pat) grain(ctx, x, y, sq, sq, 70, !dark);
            }
            ctx.strokeStyle = '#c9a66b'; ctx.lineWidth = 3;
            ctx.strokeRect(off - 4, off - 4, sq * 8 + 8, sq * 8 + 8);
            ctx.strokeStyle = 'rgba(201,166,107,.35)'; ctx.lineWidth = 2;
            ctx.strokeRect(10, 10, w - 20, h - 20);
            ctx.fillStyle = '#e3cc9f';
            ctx.font = '700 30px system-ui, sans-serif';
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            for (var k = 0; k < 8; k++) {
                var cx = off + (k + 0.5) * sq, cy = off + (7 - k + 0.5) * sq;
                ctx.fillText('abcdefgh'[k], cx, h - off / 2);
                ctx.fillText('abcdefgh'[k], cx, off / 2);
                ctx.fillText(String(k + 1), off / 2, cy);
                ctx.fillText(String(k + 1), w - off / 2, cy);
            }
        }
        var boardTex = canvasTex(1024, 1024, function (ctx, w, h) { paintBoard(ctx, w, h, null); });
        var top = new THREE.Mesh(new THREE.PlaneGeometry(HALF * 2, HALF * 2), new THREE.MeshStandardMaterial({ map: boardTex, roughness: 0.62, metalness: 0.02 }));
        top.rotation.x = -Math.PI / 2;
        scene.add(top);
        var slab = new THREE.Mesh(new THREE.BoxGeometry(HALF * 2, 0.42, HALF * 2), new THREE.MeshStandardMaterial({ color: 0x2c211c, roughness: 0.7 }));
        slab.position.y = -0.212;
        scene.add(slab);
        var plinth = new THREE.Mesh(new THREE.BoxGeometry(HALF * 2 + 0.7, 0.3, HALF * 2 + 0.7), new THREE.MeshStandardMaterial({ color: 0x15183a, roughness: 0.6, metalness: 0.1 }));
        plinth.position.y = -0.57;
        scene.add(plinth);

        // ─── Quân đá: mặt tròn xoay theo dáng chung (không tải mô hình) ─────
        var GEO = window.PIECE_SHAPES.geometry(THREE, coarse ? 28 : 40);
        var MAT = {
            w: new THREE.MeshStandardMaterial({ color: 0xf4ebd9, roughness: 0.36, metalness: 0, map: marble }),
            b: new THREE.MeshStandardMaterial({ color: 0x1b1f2e, roughness: 0.26, metalness: 0.12, map: marble }),
        };
        var shadowTex = canvasTex(128, 128, function (ctx) {
            var g = ctx.createRadialGradient(64, 64, 6, 64, 64, 62);
            g.addColorStop(0, 'rgba(0,0,0,.55)'); g.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128);
        });
        var shadowGeo = new THREE.PlaneGeometry(0.95, 0.95).rotateX(-Math.PI / 2);
        var shadowMat = new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false });

        // ─── Vân bề mặt viết bằng code (procedural-textures.js, docs/nghiep-vu/66-van-be-mat-bang-code.md) ─────
        // Bàn hiện ngay bằng màu và vân vẽ tay ở trên; vân mới vẽ dần trong nền rồi phủ lên, không chặn khung hình.
        // Tắt bằng ?tex=off; máy chậm (FPS thấp kéo dài) thì tự gỡ vân.
        var TX = window.G9KTex, texGuard = null;
        if (TX && TX.enabled()) {
            var tsz = TX.pickSize(512);
            texGuard = TX.fpsGuard(function () { request(); });
            var LIGHT = { size: tsz, seed: 9, colors: ['#efe5d2', '#a8977f', '#dccfb8'] };
            var DARK = { size: tsz, seed: 33, colors: ['#7d6149', '#5a4334', '#8e735a'] };
            var FRAME = { size: tsz, seed: 4, colors: ['#4c392d', '#2e221c', '#1d1511'] };
            var redraw = function () { request(); };
            TX.apply(THREE, MAT.w, 'marble', { size: tsz, seed: 9, normalScale: 0.3 }).then(redraw);
            TX.apply(THREE, MAT.b, 'marble', { size: tsz, seed: 21, colors: ['#565c74', '#aab3cd', '#464b60'], color: 0xffffff, normalScale: 0.3 }).then(redraw);
            TX.apply(THREE, slab.material, 'wood', { size: tsz, seed: 4, colors: FRAME.colors, color: 0xffffff, repeat: [2, 0.25] }).then(redraw);
            Promise.all([TX.three(THREE, 'marble', LIGHT), TX.three(THREE, 'marble', DARK), TX.three(THREE, 'wood', FRAME)]).then(function (t) {
                if (!TX.enabled() || (texGuard && texGuard.low)) return;
                var ctx = boardTex.image.getContext('2d');
                paintBoard(ctx, 1024, 1024, { light: ctx.createPattern(t[0].map.image, 'repeat'), dark: ctx.createPattern(t[1].map.image, 'repeat'), frame: ctx.createPattern(t[2].map.image, 'repeat') });
                boardTex.needsUpdate = true;
                request();
            });
            TX.apply(THREE, top.material, 'marble', { size: tsz, seed: 9, normalOnly: true, normalScale: 0.25, repeat: [2, 2] }).then(redraw);
        }

        var pieces = new THREE.Group(), objs = [];
        scene.add(pieces);
        function posOf(sq) { return new THREE.Vector3((sq & 7) - 3.5, 0, 3.5 - (sq >> 3)); }
        function makePiece(v) {
            var g = new THREE.Group(), t = Math.abs(v), mat = v > 0 ? MAT.w : MAT.b;
            GEO[t].forEach(function (geo) { g.add(new THREE.Mesh(geo, mat)); });
            // Mã quay nghiêng về phía đối phương để người chơi thấy rõ dáng đầu.
            if (t === 2) g.children.forEach(function (m) { m.rotation.y = v > 0 ? Math.PI / 2 + 0.9 : -Math.PI / 2 + 0.9; });
            var sh = new THREE.Mesh(shadowGeo, shadowMat);
            sh.position.y = 0.004; sh.userData.noHit = true; sh.renderOrder = 1;
            g.add(sh);
            g.userData.v = v;
            return g;
        }
        function set(b) {
            while (pieces.children.length) pieces.remove(pieces.children[0]);
            objs = [];
            for (var sq = 0; sq < 64; sq++) {
                objs[sq] = null;
                if (!b[sq]) continue;
                var g = makePiece(b[sq]);
                g.position.copy(posOf(sq));
                pieces.add(g);
                objs[sq] = g;
            }
            request();
        }

        // ─── Dấu trên bàn ────────────────────────────────────────────────────
        function flat(geo, color, opacity, y) {
            var m = new THREE.Mesh(geo.rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: color, transparent: true, opacity: opacity, depthWrite: false }));
            m.position.y = y; m.visible = false; m.renderOrder = 2;
            scene.add(m);
            return m;
        }
        var lastA = flat(new THREE.PlaneGeometry(1, 1), 0xfbbf24, 0.3, 0.003);
        var lastB = flat(new THREE.PlaneGeometry(1, 1), 0xfbbf24, 0.3, 0.003);
        var checkMark = flat(new THREE.PlaneGeometry(1, 1), 0xef4444, 0.55, 0.005);
        var selRing = flat(new THREE.RingGeometry(0.36, 0.47, 40), 0xfbbf24, 0.95, 0.008);
        var cursorMark = flat(new THREE.RingGeometry(0.6, 0.68, 4, 1, Math.PI / 4), 0xffffff, 0.9, 0.01);
        var dotGeo = new THREE.CircleGeometry(0.14, 24), capGeo = new THREE.RingGeometry(0.38, 0.47, 36), dots = [];
        function dot(i, capture) {
            while (dots.length <= i) dots.push({ move: flat(dotGeo.clone(), 0x34d399, 0.85, 0.009), take: flat(capGeo.clone(), 0xfb7185, 0.9, 0.009) });
            var d = dots[i];
            d.move.visible = !capture; d.take.visible = capture;
            return capture ? d.take : d.move;
        }
        function at(mesh, sq) { var p = posOf(sq); mesh.position.x = p.x; mesh.position.z = p.z; mesh.visible = true; }
        var checkAt = 0;
        function marks(m) {
            dots.forEach(function (d) { d.move.visible = d.take.visible = false; });
            (m.legal || []).forEach(function (mv, i) { at(dot(i, !!mv.cap), mv.to); });
            if (m.sel >= 0) at(selRing, m.sel); else selRing.visible = false;
            if (m.last) { at(lastA, m.last.from); at(lastB, m.last.to); } else lastA.visible = lastB.visible = false;
            if (m.check >= 0) { if (!checkMark.visible) checkAt = performance.now(); at(checkMark, m.check); } else checkMark.visible = false;
            if (m.cursor >= 0) at(cursorMark, m.cursor); else cursorMark.visible = false;
            request();
        }
        function lift(sq, y) {
            var obj = objs[sq];
            if (!obj) return;
            var from = obj.position.y;
            tween(reduce ? 1 : 120, function (k) { obj.position.y = from + (y - from) * k; });
        }

        // ─── Máy quay: khung bàn luôn vừa màn hình, kéo để xoay ─────────────
        function baseEl() { return host.clientWidth < host.clientHeight * 0.85 ? 1.2 : 0.98; }
        // base: 0 là bên trắng ở gần, π là bên đen ở gần (chơi 2 người). facing: nhìn gần như từ trên xuống cho cả hai phía.
        var base0 = 0, facing = false;
        var safe = 1, az = 0, el = baseEl(), target = new THREE.Vector3(0, 0, 0.25), FIT = [];
        [-1, 1].forEach(function (x) { [-1, 1].forEach(function (z) { FIT.push(new THREE.Vector3(x * (HALF + 0.35), -0.4, z * (HALF + 0.35)), new THREE.Vector3(x * 3.5, 1.1, z * 3.5)); }); });
        function place() {
            target.z = facing ? 0 : 0.25 * Math.cos(az);
            var w = host.clientWidth || 1, h = host.clientHeight || 1;
            renderer.setSize(w, h, false);
            camera.aspect = w / h;
            camera.fov = w < h ? 40 : 34;
            var lo = 6, hi = 80, v = new THREE.Vector3();
            // Tìm khoảng cách gần nhất mà cả bàn và quân hàng đầu, hàng cuối đều lọt khung.
            for (var it = 0; it < 22; it++) {
                var d = (lo + hi) / 2, fits = true;
                camera.position.set(target.x + d * Math.cos(el) * Math.sin(az), target.y + d * Math.sin(el), target.z + d * Math.cos(el) * Math.cos(az));
                camera.lookAt(target);
                camera.updateMatrixWorld();
                camera.updateProjectionMatrix();
                for (var j = 0; j < FIT.length; j++) {
                    v.copy(FIT[j]).project(camera);
                    if (Math.abs(v.x) > 0.96 * safe || Math.abs(v.y) > 0.9) { fits = false; break; }
                }
                if (fits) hi = d; else lo = d;
            }
            camera.position.set(target.x + hi * Math.cos(el) * Math.sin(az), target.y + hi * Math.sin(el), target.z + hi * Math.cos(el) * Math.cos(az));
            camera.lookAt(target);
            camera.updateProjectionMatrix();
            request();
        }
        function orbit(dAz, dEl, base) {
            az = Math.max(base0 - 0.85, Math.min(base0 + 0.85, base.az - dAz));
            el = Math.max(0.62, Math.min(1.38, base.el + dEl));
            place();
        }
        function restEl() { return facing ? 1.36 : baseEl(); }
        function resetView() { az = base0; el = restEl(); place(); }
        /** Chơi 2 người: xoay bàn để bên đen (black) hoặc bên trắng ở gần; done gọi khi xoay xong. */
        function seat(black, face, done) {
            var next = black ? Math.PI : 0;
            if (next === base0 && !!face === facing) { if (done) done(); return; } // giữ góc nhìn người chơi đã kéo
            base0 = next; facing = !!face;
            var a0 = az, e0 = el, a1 = base0, e1 = restEl();
            tween(reduce ? 1 : 650, function (k) { var e = ease(k); az = a0 + (a1 - a0) * e; el = e0 + (e1 - e0) * e; place(); }, function () { resetView(); if (done) done(); });
        }

        // ─── Vòng vẽ: chỉ chạy khi có gì đang động ──────────────────────────
        var tweens = [], shards = [], raf = 0, lastT = 0, frames = 0, dead = false;
        function request() { if (!raf) raf = requestAnimationFrame(frame); }
        function tween(dur, step, done) { tweens.push({ t0: performance.now(), dur: Math.max(1, dur), step: step, done: done }); request(); }
        function ease(k) { return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; }
        function frame() {
            raf = 0;
            if (dead) return;
            var now = performance.now(), dt = Math.min(0.05, (now - (lastT || now)) / 1000);
            lastT = now;
            tweens.slice().forEach(function (tw) {
                var k = Math.min(1, (now - tw.t0) / tw.dur);
                tw.step(k);
                if (k >= 1) { tweens.splice(tweens.indexOf(tw), 1); if (tw.done) tw.done(); }
            });
            for (var i = shards.length - 1; i >= 0; i--) {
                var sh = shards[i];
                sh.age += dt;
                sh.v.y -= 9.8 * dt;
                sh.m.position.addScaledVector(sh.v, dt);
                if (sh.m.position.y < 0.05) { sh.m.position.y = 0.05; sh.v.y *= -0.35; sh.v.x *= 0.7; sh.v.z *= 0.7; }
                sh.m.rotation.x += sh.spin.x * dt; sh.m.rotation.y += sh.spin.y * dt;
                var left = sh.life - sh.age;
                if (left < 0.35) sh.m.scale.setScalar(sh.size * Math.max(0, left / 0.35));
                if (left <= 0) { scene.remove(sh.m); shards.splice(i, 1); }
            }
            var pulsing = checkMark.visible && now - checkAt < 1600 && !reduce;
            if (checkMark.visible) checkMark.material.opacity = pulsing ? 0.35 + 0.25 * Math.sin((now - checkAt) / 120) : 0.5;
            renderer.render(scene, camera);
            if (texGuard) texGuard.frame(now);
            frames++;
            if (tweens.length || shards.length || pulsing) request();
            else lastT = 0;
        }

        var shardGeo = new THREE.TetrahedronGeometry(0.1, 0);
        /** Quân bị ăn vỡ thành mảnh đá rồi tan (tắt khi máy đặt giảm chuyển động). */
        function shatter(obj) {
            if (!obj) return;
            var p = obj.position.clone(), mat = obj.userData.v > 0 ? MAT.w : MAT.b;
            pieces.remove(obj);
            if (reduce) { request(); return; }
            for (var i = 0; i < 16; i++) {
                var m = new THREE.Mesh(shardGeo, mat), size = 0.55 + Math.random() * 0.9, a = Math.random() * Math.PI * 2, sp = 0.9 + Math.random() * 1.8;
                m.position.set(p.x + (Math.random() - 0.5) * 0.25, 0.12 + Math.random() * 0.65, p.z + (Math.random() - 0.5) * 0.25);
                m.scale.setScalar(size);
                scene.add(m);
                shards.push({ m: m, size: size, age: 0, life: 0.9 + Math.random() * 0.5, v: new THREE.Vector3(Math.cos(a) * sp, 1.6 + Math.random() * 2.4, Math.sin(a) * sp), spin: new THREE.Vector3(Math.random() * 12 - 6, Math.random() * 12 - 6, 0) });
            }
            request();
        }

        /** hit (tuỳ chọn): gọi lúc quân đi chạm quân bị ăn, để trang bắn hạt và phát tiếng đúng lúc vỡ. */
        function move(m, before, done, hit) {
            var obj = objs[m.from], capSq = m.flag === 1 ? m.to - 8 * before : m.cap ? m.to : -1, capObj = capSq >= 0 ? objs[capSq] : null;
            objs[m.from] = null;
            if (capSq >= 0) objs[capSq] = null;
            objs[m.to] = obj;
            var A = obj.position.clone(), B = posOf(m.to), dist = A.distanceTo(B), hop = Math.abs(m.p) === 2 ? 0.75 : 0.16 + dist * 0.03;
            var dur = reduce ? 1 : Math.min(560, 240 + dist * 50), struck = capSq < 0;
            function strike() { struck = true; shatter(capObj); if (hit) hit(); }
            if (m.flag === 2) {
                var rFrom = m.to > m.from ? m.from + 3 : m.from - 4, rTo = m.to > m.from ? m.from + 1 : m.from - 1, rook = objs[rFrom], RA = posOf(rFrom), RB = posOf(rTo);
                objs[rFrom] = null; objs[rTo] = rook;
                tween(dur, function (k) { var e = ease(k); rook.position.lerpVectors(RA, RB, e); rook.position.y = Math.sin(Math.PI * e) * 0.55; });
            }
            tween(dur, function (k) {
                var e = ease(k);
                obj.position.lerpVectors(A, B, e);
                obj.position.y = A.y * (1 - e) + Math.sin(Math.PI * e) * hop;
                if (!struck && k >= 0.72) strike();
            }, function () {
                if (!struck) strike();
                if (m.promo) {
                    pieces.remove(obj);
                    var np = makePiece(m.promo * before);
                    np.position.copy(B);
                    pieces.add(np);
                    objs[m.to] = np;
                    np.scale.setScalar(0.01);
                    tween(reduce ? 1 : 420, function (k) { var bb = 1 + Math.sin(k * Math.PI) * 0.25; np.scale.setScalar(Math.max(0.01, k * bb)); });
                }
                done();
            });
        }

        // ─── Chạm: tia từ máy quay tới quân hoặc mặt bàn ────────────────────
        var ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hp = new THREE.Vector3();
        function squareAt(x, y) {
            var box = canvas.getBoundingClientRect();
            ndc.set((x - box.left) / box.width * 2 - 1, -((y - box.top) / box.height) * 2 + 1);
            ray.setFromCamera(ndc, camera);
            var hits = ray.intersectObject(pieces, true).filter(function (h) { return !h.object.userData.noHit; });
            if (hits.length) { var sq = objs.indexOf(hits[0].object.parent); if (sq >= 0) return sq; }
            if (!ray.ray.intersectPlane(ground, hp)) return -1;
            var f = Math.round(hp.x + 3.5), r = Math.round(3.5 - hp.z);
            return f < 0 || f > 7 || r < 0 || r > 7 ? -1 : r * 8 + f;
        }
        function screenOf(sq, y) {
            var p = posOf(sq); p.y = y || 0;
            var v = p.project(camera), box = canvas.getBoundingClientRect();
            return [box.left + (v.x + 1) / 2 * box.width, box.top + (1 - v.y) / 2 * box.height];
        }
        var ro = null;
        if (window.ResizeObserver) { ro = new ResizeObserver(function () { if (!dead) place(); }); ro.observe(host); }
        else addEventListener('resize', place);
        place();
        return {
            kind: '3d', canvas: canvas, set: set, move: move, marks: marks, lift: lift, squareAt: squareAt, screenOf: screenOf,
            setSafe: function (f) { if (f !== safe) { safe = f; place(); } },
            seat: seat, orbit: orbit, view: function () { return { az: az, el: el }; }, resetView: resetView, resize: place,
            frames: function () { return frames; },
            spin: function (ms) { var a0 = az; tween(ms, function (k) { az = a0 + Math.sin(k * Math.PI * 2) * 0.5; place(); }, function () { az = a0; place(); }); },
            dispose: function () {
                // Đổi sang bàn 2D giữa lúc quân đang chạy: cho mọi chuyển động tới đích để ván đi tiếp.
                while (tweens.length) { var tw = tweens.shift(); tw.step(1); if (tw.done) tw.done(); }
                dead = true;
                if (raf) cancelAnimationFrame(raf);
                if (ro) ro.disconnect(); else removeEventListener('resize', place);
                renderer.dispose(); renderer.forceContextLoss(); canvas.remove();
            },
        };
    };
})();
