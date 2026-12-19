/*
 * Cờ vua 3D đấu với máy. Viết mới cho Game9K: quân cờ đá dựng bằng code (không
 * tải mô hình), bàn cờ dưới trời sao, quân bị ăn vỡ thành mảnh đá.
 * Luật và máy chơi ở co-vua-core.js. three.js r128 dùng chung trong vendor/.
 */
(function () {
    'use strict';
    var $ = function (id) { return document.getElementById(id); };
    var C = window.Chess;
    var LEVELS = [
        { name: T('Dễ', 'Easy'), base: 1000 },
        { name: T('Vừa', 'Medium'), base: 2000 },
        { name: T('Khó', 'Hard'), base: 3000 },
    ];
    var level = 0, tally = [[0, 0], [0, 0], [0, 0]], round, s, busy = true, over = false, selected = -1, legal = [], lastMove = null;
    var myMoves = 0, moveLog = [], cursor = 12, showCursor = false, checkAt = 0;
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var coarse = window.matchMedia && matchMedia('(pointer: coarse)').matches;

    $('l1').textContent = T('Mức', 'Level');
    $('l2').textContent = T('Nước của bạn', 'Your moves');
    $('l3').textContent = T('Lượt', 'Turn');
    $('stop').textContent = T('Xin thua', 'Resign');
    $('sb1').textContent = T('Tỉ số phiên này (Bạn – Máy)', 'This session (You – CPU)');
    $('sb2').textContent = T('Các nước đã đi', 'Moves');
    $('promoText').textContent = T('Phong tốt thành:', 'Promote to:');
    $('board').setAttribute('aria-label', T('Bàn cờ vua 3D. Phím mũi tên chọn ô, Enter để đi.', '3D chess board. Arrow keys pick a square, Enter moves.'));

    // ─── Cảnh 3D ─────────────────────────────────────────────────────────────
    var view = $('view'), canvas = $('board');
    var renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, coarse ? 1.6 : 2));
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(36, 1, 0.1, 120);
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
    var boardTex = canvasTex(1024, 1024, function (ctx, w, h) {
        var g = ctx.createLinearGradient(0, 0, w, h);
        g.addColorStop(0, '#45342b'); g.addColorStop(1, '#2a1f1a');
        ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
        grain(ctx, 0, 0, w, h, 2500, true);
        var o = 0.6 * PPU, sq = PPU;
        for (var r = 0; r < 8; r++) for (var f = 0; f < 8; f++) {
            var x = o + f * sq, y = o + (7 - r) * sq, dark = (f + r) % 2 === 0;
            ctx.fillStyle = dark ? '#7b604a' : '#eadcc2';
            ctx.fillRect(x, y, sq, sq);
            grain(ctx, x, y, sq, sq, 70, dark ? false : true);
        }
        ctx.strokeStyle = '#c9a66b'; ctx.lineWidth = 3;
        ctx.strokeRect(o - 4, o - 4, sq * 8 + 8, sq * 8 + 8);
        ctx.strokeStyle = 'rgba(201,166,107,.35)'; ctx.lineWidth = 2;
        ctx.strokeRect(10, 10, w - 20, h - 20);
        ctx.fillStyle = '#e3cc9f';
        ctx.font = '700 30px system-ui, sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        for (var k = 0; k < 8; k++) {
            var cx = o + (k + 0.5) * sq, cy = o + (7 - k + 0.5) * sq;
            ctx.fillText('abcdefgh'[k], cx, h - o / 2);
            ctx.fillText('abcdefgh'[k], cx, o / 2);
            ctx.fillText(String(k + 1), o / 2, cy);
            ctx.fillText(String(k + 1), w - o / 2, cy);
        }
    });
    var top = new THREE.Mesh(new THREE.PlaneGeometry(HALF * 2, HALF * 2), new THREE.MeshStandardMaterial({ map: boardTex, roughness: 0.62, metalness: 0.02 }));
    top.rotation.x = -Math.PI / 2;
    scene.add(top);
    var slab = new THREE.Mesh(new THREE.BoxGeometry(HALF * 2, 0.42, HALF * 2), new THREE.MeshStandardMaterial({ color: 0x2c211c, roughness: 0.7 }));
    slab.position.y = -0.212;
    scene.add(slab);
    var plinth = new THREE.Mesh(new THREE.BoxGeometry(HALF * 2 + 0.7, 0.3, HALF * 2 + 0.7), new THREE.MeshStandardMaterial({ color: 0x15183a, roughness: 0.6, metalness: 0.1 }));
    plinth.position.y = -0.57;
    scene.add(plinth);

    // ─── Quân cờ dựng bằng mặt tròn xoay (không tải mô hình) ────────────────
    var SEG = coarse ? 28 : 40;
    function V(x, y) { return new THREE.Vector2(x, y); }
    function arc(pts, cx, cy, r, a0, a1, n, ry) {
        for (var i = 0; i <= n; i++) { var a = a0 + (a1 - a0) * i / n; pts.push(V(cx + Math.cos(a) * r, cy + Math.sin(a) * (ry || r))); }
    }
    function foot(w) { return [V(0, 0), V(0.36 * w, 0), V(0.375 * w, 0.035), V(0.36 * w, 0.075), V(0.3 * w, 0.1), V(0.315 * w, 0.13), V(0.26 * w, 0.165)]; }
    function lathe(pts) { return new THREE.LatheGeometry(pts, SEG); }
    function pawnGeo() {
        var p = foot(0.86).concat([V(0.17, 0.24), V(0.12, 0.37), V(0.105, 0.44), V(0.2, 0.47), V(0.2, 0.5), V(0.1, 0.52)]);
        arc(p, 0, 0.63, 0.14, -0.9, Math.PI / 2, 10);
        return [lathe(p)];
    }
    function rookGeo() {
        var p = foot(1).concat([V(0.24, 0.2), V(0.2, 0.3), V(0.19, 0.56), V(0.24, 0.6), V(0.27, 0.64), V(0.27, 0.78), V(0.21, 0.78), V(0.21, 0.73), V(0, 0.73)]);
        var out = [lathe(p)];
        for (var i = 0; i < 6; i++) {
            var m = new THREE.BoxGeometry(0.1, 0.1, 0.07), a = i * Math.PI / 3;
            m.rotateY(-a);
            m.translate(Math.cos(a) * 0.235, 0.83, Math.sin(a) * 0.235);
            out.push(m);
        }
        return out;
    }
    function bishopGeo() {
        var p = foot(0.94).concat([V(0.2, 0.22), V(0.13, 0.36), V(0.11, 0.5), V(0.2, 0.54), V(0.2, 0.57), V(0.11, 0.59)]);
        arc(p, 0, 0.73, 0.14, -1.25, 1.42, 12, 0.17);
        arc(p, 0, 0.93, 0.045, -Math.PI / 2, Math.PI / 2, 6);
        return [lathe(p)];
    }
    function queenGeo() {
        var p = foot(1.04).concat([V(0.22, 0.22), V(0.15, 0.36), V(0.12, 0.57), V(0.22, 0.61), V(0.22, 0.64), V(0.14, 0.66), V(0.13, 0.71), V(0.21, 0.86), V(0.2, 0.89), V(0.1, 0.89)]);
        arc(p, 0, 0.96, 0.065, -1.1, Math.PI / 2, 8);
        var out = [lathe(p)];
        for (var i = 0; i < 8; i++) {
            var b = new THREE.SphereGeometry(0.036, 10, 8), a = i * Math.PI / 4;
            b.translate(Math.cos(a) * 0.205, 0.9, Math.sin(a) * 0.205);
            out.push(b);
        }
        return out;
    }
    function kingGeo() {
        var p = foot(1.08).concat([V(0.23, 0.22), V(0.16, 0.36), V(0.13, 0.6), V(0.23, 0.64), V(0.23, 0.67), V(0.15, 0.69), V(0.15, 0.74), V(0.22, 0.87), V(0.21, 0.91), V(0.09, 0.93), V(0, 0.93)]);
        // Đỉnh vua là một viên kim cương: dấu hiệu chung, không mang biểu tượng tôn giáo.
        var gem = new THREE.OctahedronGeometry(0.085, 0);
        gem.scale(1, 1.55, 1);
        gem.translate(0, 1.06, 0);
        return [lathe(p), gem];
    }
    function knightGeo() {
        var p = foot(0.94).concat([V(0.25, 0.19), V(0, 0.19)]);
        var sh = new THREE.Shape();
        sh.moveTo(-0.2, 0.17);
        sh.lineTo(0.2, 0.17);
        sh.quadraticCurveTo(0.22, 0.3, 0.12, 0.42);
        sh.quadraticCurveTo(0.22, 0.48, 0.31, 0.52);
        sh.quadraticCurveTo(0.37, 0.57, 0.31, 0.645);
        sh.quadraticCurveTo(0.2, 0.72, 0.11, 0.76);
        sh.lineTo(0.075, 0.885);
        sh.lineTo(0, 0.79);
        sh.quadraticCurveTo(-0.14, 0.81, -0.19, 0.66);
        sh.quadraticCurveTo(-0.27, 0.42, -0.2, 0.17);
        var head = new THREE.ExtrudeGeometry(sh, { depth: 0.17, bevelEnabled: true, bevelThickness: 0.035, bevelSize: 0.03, bevelSegments: 2, curveSegments: 8 });
        head.translate(0, 0, -0.085);
        return [lathe(p), head];
    }
    var GEO = [null, pawnGeo(), knightGeo(), bishopGeo(), rookGeo(), queenGeo(), kingGeo()];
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

    var pieces = new THREE.Group(), objs = [];
    scene.add(pieces);
    function posOf(sq) { return new THREE.Vector3((sq & 7) - 3.5, 0, 3.5 - (sq >> 3)); }
    function makePiece(v) {
        var g = new THREE.Group(), t = Math.abs(v), mat = v > 0 ? MAT.w : MAT.b;
        GEO[t].forEach(function (geo) { g.add(new THREE.Mesh(geo, mat)); });
        if (t === C.N) g.children.forEach(function (m) { m.rotation.y = v > 0 ? 0.62 : Math.PI + 0.62; });
        var sh = new THREE.Mesh(shadowGeo, shadowMat);
        sh.position.y = 0.004; sh.userData.noHit = true; sh.renderOrder = 1;
        g.add(sh);
        g.userData.v = v;
        return g;
    }
    function placeAll() {
        while (pieces.children.length) pieces.remove(pieces.children[0]);
        objs = [];
        for (var sq = 0; sq < 64; sq++) {
            objs[sq] = null;
            if (!s.b[sq]) continue;
            var g = makePiece(s.b[sq]);
            g.position.copy(posOf(sq));
            pieces.add(g);
            objs[sq] = g;
        }
    }

    // ─── Dấu trên bàn ────────────────────────────────────────────────────────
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
    function markers() {
        dots.forEach(function (d) { d.move.visible = d.take.visible = false; });
        legal.forEach(function (m, i) { at(dot(i, !!m.cap), m.to); });
        if (selected >= 0) at(selRing, selected); else selRing.visible = false;
        if (lastMove) { at(lastA, lastMove.from); at(lastB, lastMove.to); } else lastA.visible = lastB.visible = false;
        if (s && C.inCheck(s) && !over) { at(checkMark, s.k[s.turn === 1 ? 0 : 1]); checkAt = performance.now(); } else checkMark.visible = false;
        if (showCursor) at(cursorMark, cursor); else cursorMark.visible = false;
        request();
    }

    // ─── Máy quay: khung bàn luôn vừa màn hình, kéo để xoay ─────────────────
    function baseEl() { return view.clientWidth < view.clientHeight * 0.85 ? 1.2 : 0.98; }
    var az = 0, el = baseEl(), target = new THREE.Vector3(0, 0, 0.25);
    var FIT = [];
    [-1, 1].forEach(function (x) { [-1, 1].forEach(function (z) { FIT.push(new THREE.Vector3(x * (HALF + 0.35), -0.4, z * (HALF + 0.35)), new THREE.Vector3(x * 3.5, 1.05, z * 3.5)); }); });
    function placeCamera() {
        var w = view.clientWidth || 1, h = view.clientHeight || 1;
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
                if (Math.abs(v.x) > 0.96 || Math.abs(v.y) > 0.9) { fits = false; break; }
            }
            if (fits) hi = d; else lo = d;
        }
        var dd = hi;
        camera.position.set(target.x + dd * Math.cos(el) * Math.sin(az), target.y + dd * Math.sin(el), target.z + dd * Math.cos(el) * Math.cos(az));
        camera.lookAt(target);
        camera.updateProjectionMatrix();
        request();
    }
    if (window.ResizeObserver) new ResizeObserver(placeCamera).observe(view);
    else addEventListener('resize', placeCamera);

    // ─── Vòng vẽ: chỉ chạy khi có gì đang động ──────────────────────────────
    var tweens = [], shards = [], raf = 0, lastT = 0;
    function request() { if (!raf) raf = requestAnimationFrame(frame); }
    function tween(dur, step, done) { tweens.push({ t0: performance.now(), dur: Math.max(1, dur), step: step, done: done }); request(); }
    function ease(k) { return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; }
    function frame() {
        raf = 0;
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
        if (tweens.length || shards.length || pulsing) request();
        else lastT = 0;
    }

    function screenOf(p) {
        var v = p.clone().project(camera), box = canvas.getBoundingClientRect();
        return [box.left + (v.x + 1) / 2 * box.width, box.top + (1 - v.y) / 2 * box.height];
    }
    var shardGeo = new THREE.TetrahedronGeometry(0.1, 0);
    /** Quân bị ăn vỡ thành mảnh đá rồi tan. */
    function shatter(obj) {
        if (!obj) return;
        var p = obj.position.clone(), mat = obj.userData.v > 0 ? MAT.w : MAT.b;
        pieces.remove(obj);
        var at2 = screenOf(new THREE.Vector3(p.x, 0.4, p.z));
        FX.burst(at2[0], at2[1], obj.userData.v > 0 ? '#f4ebd9' : '#8d96b3', 16);
        FX.sound('drop');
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

    // ─── Bảng bên, ô quân đã ăn, HUD ─────────────────────────────────────────
    var GLYPH_B = ['', '\u265F\uFE0E', '\u265E\uFE0E', '\u265D\uFE0E', '\u265C\uFE0E', '\u265B\uFE0E'];
    var GLYPH_W = ['', '\u2659\uFE0E', '\u2658\uFE0E', '\u2657\uFE0E', '\u2656\uFE0E', '\u2655\uFE0E'];
    var START_COUNT = [0, 8, 2, 2, 2, 1];
    /** Hai quân trở lên cùng loại viết gọn: ♟×3, để hàng không tràn màn hình hẹp. */
    function group(glyph, n) { return n <= 0 ? '' : n === 1 ? glyph : n === 2 ? glyph + glyph : glyph + '<small>×' + n + '</small>'; }
    function captures() {
        var left = [0, 0, 0, 0, 0, 0, 0], right = [0, 0, 0, 0, 0, 0, 0], mat = 0;
        for (var sq = 0; sq < 64; sq++) {
            var v = s.b[sq];
            if (!v) continue;
            if (v > 0) left[v]++; else right[-v]++;
            mat += (v > 0 ? 1 : -1) * C.VAL[Math.abs(v)];
        }
        var me = '', cpu = '';
        for (var t = 5; t >= 1; t--) {
            // Quân phong cấp làm số quân vượt ban đầu: khi đó không vẽ thêm gì.
            me += group(GLYPH_B[t], START_COUNT[t] - right[t]);
            cpu += group(GLYPH_W[t], START_COUNT[t] - left[t]);
        }
        var lead = Math.round(mat / 100);
        $('capMe').innerHTML = me + (lead > 0 ? '<em>+' + lead + '</em>' : '');
        $('capCpu').innerHTML = cpu + (lead < 0 ? '<em>+' + -lead + '</em>' : '');
    }
    function hud() {
        $('lvl').textContent = LEVELS[level].name;
        $('moves').textContent = myMoves;
        var mine = s && s.turn === 1 && !over;
        $('turn').textContent = over || !s ? '-' : mine ? T('Bạn', 'You') : T('Máy', 'CPU');
        $('hT').classList.toggle('on', !!(mine && round && round.playing()));
        $('tally').innerHTML = LEVELS.map(function (l, k) {
            return '<div' + (k === level ? ' class="cur"' : '') + '><span>' + l.name + '</span><span>' + tally[k][0] + ' – ' + tally[k][1] + '</span></div>';
        }).join('');
        var rows = '';
        for (var i = 0; i < moveLog.length; i += 2) rows += '<li><i>' + (i / 2 + 1) + '.</i><span>' + moveLog[i] + '</span><span>' + (moveLog[i + 1] || '') + '</span></li>';
        $('log').innerHTML = rows;
        $('log').scrollTop = 1e6;
        if (s) captures();
    }

    // ─── Đi quân ─────────────────────────────────────────────────────────────
    function lift(obj, y) {
        if (!obj) return;
        var from = obj.position.y;
        tween(reduce ? 1 : 120, function (k) { obj.position.y = from + (y - from) * k; });
    }
    function animate(m, before, done) {
        var obj = objs[m.from], capSq = m.flag === 1 ? m.to - 8 * before : m.cap ? m.to : -1, capObj = capSq >= 0 ? objs[capSq] : null;
        objs[m.from] = null;
        if (capSq >= 0) objs[capSq] = null;
        objs[m.to] = obj;
        var A = obj.position.clone(), B = posOf(m.to), dist = A.distanceTo(B), hop = Math.abs(m.p) === C.N ? 0.75 : 0.16 + dist * 0.03;
        var dur = reduce ? 1 : Math.min(560, 240 + dist * 50), hit = false;
        if (m.flag === 2) {
            var rFrom = m.to > m.from ? m.from + 3 : m.from - 4, rTo = m.to > m.from ? m.from + 1 : m.from - 1, rook = objs[rFrom], RA = posOf(rFrom), RB = posOf(rTo);
            objs[rFrom] = null; objs[rTo] = rook;
            tween(dur, function (k) { var e = ease(k); rook.position.lerpVectors(RA, RB, e); rook.position.y = Math.sin(Math.PI * e) * 0.55; });
        }
        tween(dur, function (k) {
            var e = ease(k);
            obj.position.lerpVectors(A, B, e);
            obj.position.y = A.y * (1 - e) + Math.sin(Math.PI * e) * hop;
            if (!hit && k >= 0.72) { hit = true; shatter(capObj); }
        }, function () {
            if (!hit) shatter(capObj);
            if (m.promo) {
                pieces.remove(obj);
                var np = makePiece(m.promo * before);
                np.position.copy(B);
                pieces.add(np);
                objs[m.to] = np;
                np.scale.setScalar(0.01);
                tween(reduce ? 1 : 420, function (k) { var b = 1 + Math.sin(k * Math.PI) * 0.25; np.scale.setScalar(Math.max(0.01, k * b)); });
                var at2 = screenOf(new THREE.Vector3(B.x, 0.6, B.z));
                FX.burst(at2[0], at2[1], '#fbbf24', 22);
                FX.sound('good');
            } else if (!m.cap) FX.sound('tap');
            done();
        });
    }
    function doMove(m, byPlayer) {
        busy = true;
        var before = s.turn, text = C.san(s, m);
        C.play(s, m);
        moveLog.push(text);
        lastMove = m;
        if (byPlayer) myMoves++;
        selected = -1; legal = [];
        markers();
        hud();
        animate(m, before, function () {
            markers();
            var st = C.status(s);
            if (st !== 'play') return finish(st);
            if (s.turn === -1) cpuTurn();
            else {
                busy = false;
                $('msg').textContent = C.inCheck(s) ? T('Chiếu! Hãy cứu vua.', 'Check! Save your king.') : '';
                hud();
            }
        });
    }
    function cpuTurn() {
        $('msg').textContent = T('Máy đang nghĩ…', 'Thinking…');
        hud();
        var started = performance.now();
        requestAnimationFrame(function () {
            setTimeout(function () {
                if (!round.playing() || over) return;
                var m = C.bestMove(s, level);
                // Mức dễ nghĩ quá nhanh: chờ một chút cho giống người đang nghĩ.
                var wait = Math.max(0, 420 - (performance.now() - started));
                setTimeout(function () {
                    if (!round.playing() || over) return;
                    $('msg').textContent = '';
                    doMove(m, false);
                }, wait);
            }, 30);
        });
    }

    function select(sq) {
        if (selected >= 0 && selected !== sq) lift(objs[selected], 0);
        selected = sq;
        legal = sq >= 0 ? C.legalMoves(s).filter(function (m) { return m.from === sq; }) : [];
        if (sq >= 0) { lift(objs[sq], 0.14); FX.sound('tap'); }
        markers();
    }
    function tapSquare(sq) {
        if (busy || over || !round || !round.playing() || s.turn !== 1 || sq < 0) return;
        var to = legal.filter(function (m) { return m.to === sq; });
        if (selected >= 0 && to.length) {
            if (to.length > 1) return askPromotion(to);
            lift(objs[selected], 0);
            return doMove(to[0], true);
        }
        if (s.b[sq] > 0) {
            if (sq === selected) { lift(objs[sq], 0); select(-1); return; }
            select(sq);
            if (!legal.length) { FX.sound('bad'); FX.shake(canvas); $('msg').textContent = T('Quân này chưa đi được.', 'This piece cannot move now.'); }
            else if (myMoves === 0) $('msg').textContent = T('Chạm ô sáng để đi', 'Tap a glowing square');
            return;
        }
        if (selected >= 0) { FX.sound('bad'); lift(objs[selected], 0); select(-1); }
    }
    function askPromotion(options) {
        busy = true;
        var box = $('promoBtns');
        box.innerHTML = '';
        [C.Q, C.R, C.B, C.N].forEach(function (t) {
            var b = document.createElement('button');
            b.textContent = GLYPH_W[t];
            b.setAttribute('aria-label', [T('Hậu', 'Queen'), T('Xe', 'Rook'), T('Tượng', 'Bishop'), T('Mã', 'Knight')][[C.Q, C.R, C.B, C.N].indexOf(t)]);
            b.onclick = function () {
                $('promo').hidden = true;
                lift(objs[selected], 0);
                doMove(options.filter(function (m) { return m.promo === t; })[0], true);
            };
            box.appendChild(b);
        });
        $('promo').hidden = false;
        box.firstChild.focus({ preventScroll: true });
    }

    // ─── Chạm, kéo xoay, bàn phím ────────────────────────────────────────────
    var ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hitPoint = new THREE.Vector3();
    function squareAt(x, y) {
        var box = canvas.getBoundingClientRect();
        ndc.set((x - box.left) / box.width * 2 - 1, -((y - box.top) / box.height) * 2 + 1);
        ray.setFromCamera(ndc, camera);
        var hits = ray.intersectObject(pieces, true).filter(function (h) { return !h.object.userData.noHit; });
        if (hits.length) {
            var g = hits[0].object.parent, sq = objs.indexOf(g);
            if (sq >= 0) return sq;
        }
        if (!ray.ray.intersectPlane(ground, hitPoint)) return -1;
        var f = Math.round(hitPoint.x + 3.5), r = Math.round(3.5 - hitPoint.z);
        return f < 0 || f > 7 || r < 0 || r > 7 ? -1 : r * 8 + f;
    }
    var down = null;
    canvas.addEventListener('pointerdown', function (e) {
        down = { x: e.clientX, y: e.clientY, az: az, el: el, drag: false };
        try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* không sao */ }
    });
    canvas.addEventListener('pointermove', function (e) {
        if (!down) return;
        var dx = e.clientX - down.x, dy = e.clientY - down.y;
        if (!down.drag && Math.abs(dx) + Math.abs(dy) > 12) down.drag = true;
        if (!down.drag) return;
        az = Math.max(-0.85, Math.min(0.85, down.az - dx * 0.006));
        el = Math.max(0.62, Math.min(1.38, down.el + dy * 0.005));
        placeCamera();
    });
    canvas.addEventListener('pointerup', function (e) {
        var d = down;
        down = null;
        if (d && !d.drag) { showCursor = false; tapSquare(squareAt(e.clientX, e.clientY)); markers(); }
    });
    canvas.addEventListener('pointercancel', function () { down = null; });
    canvas.addEventListener('keydown', function (e) {
        if (!round || !round.playing()) return;
        var mv = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: 8, ArrowDown: -8 }[e.key];
        if (mv) {
            e.preventDefault();
            var f = (cursor & 7) + (mv === 1 ? 1 : mv === -1 ? -1 : 0), r = (cursor >> 3) + (mv === 8 ? 1 : mv === -8 ? -1 : 0);
            cursor = Math.max(0, Math.min(7, r)) * 8 + Math.max(0, Math.min(7, f));
            showCursor = true; markers();
        } else if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault(); showCursor = true; tapSquare(cursor); markers();
        }
    });

    // ─── Ván ─────────────────────────────────────────────────────────────────
    var DRAW_WHY = {
        stalemate: T('Hết nước đi mà không bị chiếu: hoà.', 'No legal move and not in check: draw.'),
        repeat: T('Cùng một thế cờ lặp lại ba lần: hoà.', 'The same position three times: draw.'),
        fifty: T('50 nước không ăn quân, không đi tốt: hoà.', '50 moves without a capture or pawn move: draw.'),
        material: T('Không bên nào còn đủ quân để chiếu hết: hoà.', 'Neither side can checkmate: draw.'),
    };
    function finish(st) {
        over = true; busy = true; selected = -1; legal = [];
        var result = st === 'quit' ? 'quit' : st === 'mate' ? (s.turn === -1 ? 'win' : 'lose') : 'draw';
        if (result === 'win') tally[level][0]++; else if (result !== 'draw') tally[level][1]++;
        markers(); hud();
        if (result === 'win') { FX.confetti(); FX.sound('win'); }
        else if (result === 'lose') { FX.sound('lose'); FX.shake(canvas); }
        else if (result === 'draw') FX.sound('good');
        var base = LEVELS[level].base;
        var score = result === 'win' ? base + Math.max(0, 80 - myMoves) * 15 : result === 'draw' ? Math.round(base / 5) : 0;
        var head = result === 'win' ? T('Chiếu hết! Bạn thắng', 'Checkmate! You win') : result === 'draw' ? T('Hoà', 'Draw') : result === 'quit' ? T('Bạn xin thua', 'You resigned') : T('Máy chiếu hết', 'Checkmated');
        var line = T('Mức ', 'Level ') + LEVELS[level].name + ' · ' + myMoves + T(' nước của bạn', ' moves by you');
        $('msg').textContent = '';
        setTimeout(function () {
            round.end(score, { won: result === 'win', chipKey: 'l' + level, heading: head, text: result === 'draw' ? DRAW_WHY[st] + ' ' + line : line });
            addLevels();
        }, result === 'quit' ? 0 : 1100);
    }
    $('stop').onclick = function () { if (round.playing() && !over) finish('quit'); };

    function addLevels(first) {
        var cover = document.querySelector('.cover'), go = cover.querySelector('.go');
        var box = document.createElement('div');
        box.className = 'levels';
        LEVELS.forEach(function (l, k) {
            var btn = document.createElement('button');
            btn.textContent = l.name;
            btn.setAttribute('aria-pressed', k === level ? 'true' : 'false');
            btn.onclick = function () {
                level = k;
                box.querySelectorAll('button').forEach(function (x, j) { x.setAttribute('aria-pressed', j === k ? 'true' : 'false'); });
                hud();
            };
            box.appendChild(btn);
        });
        cover.insertBefore(box, go);
        if (first) {
            var demo = document.createElement('div');
            demo.className = 'demo'; demo.setAttribute('aria-hidden', 'true');
            demo.textContent = '\u2655\uFE0E\u2656\uFE0E\u2657\uFE0E\u2658\uFE0E\u2659\uFE0E';
            cover.insertBefore(demo, cover.querySelector('p'));
        }
    }

    round = Round({
        title: T('Cờ vua 3D', 'Chess 3D'),
        help: T('Bạn cầm quân trắng. Chạm một quân rồi chạm ô sáng để đi. Chiếu hết vua đen để thắng; thắng càng nhanh, điểm càng cao. Kéo để xoay bàn.',
            'You play White. Tap a piece, then a glowing square. Checkmate the black king to win; faster wins score more. Drag to turn the board.'),
        chip: {}, // chỉ màn chờ và màn kết quả: bàn 3D kín khung, bong bóng sẽ che quân
        start: function () {
            s = C.start(); over = false; busy = false; selected = -1; legal = []; lastMove = null; myMoves = 0; moveLog = [];
            az = 0; el = baseEl();
            placeAll(); placeCamera(); markers(); hud();
            $('msg').textContent = T('Chạm một quân trắng để đi', 'Tap a white piece to move');
            canvas.focus({ preventScroll: true });
        },
    });
    addLevels(true);
    FX.soundButton($('foot'));
    s = C.start();
    placeAll(); placeCamera(); hud();
    frame();
    G9K.ready();
})();
