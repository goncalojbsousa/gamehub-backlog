/*
 * Cờ vua Thang Đấu: cảnh 3D "phòng cờ buổi tối". Viết mới cho Game9K.
 * Quân gỗ mun và xương ngà giả tiện xoay bằng LatheGeometry (dáng quân tự vẽ),
 * bàn gỗ phong và óc chó vẽ bằng canvas, đèn bàn bằng đồng. Không tải mô hình hay ảnh.
 * Quân bị ăn trượt ra khay cạnh bàn. Chỉ vẽ lại khi có chuyển động.
 *
 * window.PIECE_SHAPES: dáng quân (bán kính, độ cao) dùng chung cho bản 2D, không cần three.js.
 * window.Board3D(host, opts): trả về khung nhìn 3D, hoặc null khi máy không có WebGL.
 */
(function () {
    'use strict';
    // ─── Dáng quân: các điểm [bán kính, độ cao], một ô = 1 ───────────────────
    function foot(w) { return [[0, 0], [0.34 * w, 0], [0.352 * w, 0.025], [0.34 * w, 0.055], [0.29 * w, 0.075], [0.3 * w, 0.1], [0.25 * w, 0.125]]; }
    function round(cx, cy, r, a0, a1, n, ry) {
        var out = [];
        for (var i = 0; i <= n; i++) { var a = a0 + (a1 - a0) * i / n; out.push([cx + Math.cos(a) * r, cy + Math.sin(a) * (ry || r)]); }
        return out;
    }
    var SHAPES = {
        1: foot(0.84).concat([[0.16, 0.19], [0.105, 0.3], [0.095, 0.36], [0.165, 0.38], [0.165, 0.405], [0.085, 0.425]], round(0, 0.53, 0.125, -1.0, Math.PI / 2, 10)),
        2: foot(0.95).concat([[0.23, 0.17], [0.19, 0.2], [0.24, 0.22], [0, 0.22]]),
        3: foot(0.94).concat([[0.19, 0.18], [0.12, 0.3], [0.09, 0.47], [0.18, 0.5], [0.18, 0.53], [0.1, 0.55]], round(0, 0.69, 0.13, -1.2, 1.25, 12, 0.165), round(0, 0.89, 0.04, -Math.PI / 2, Math.PI / 2, 6)),
        4: foot(1.02).concat([[0.22, 0.17], [0.18, 0.26], [0.165, 0.5], [0.225, 0.53], [0.25, 0.57], [0.25, 0.7], [0.205, 0.7], [0.205, 0.66], [0, 0.66]]),
        5: foot(1.04).concat([[0.21, 0.19], [0.13, 0.36], [0.1, 0.58], [0.2, 0.62], [0.2, 0.65], [0.12, 0.67], [0.11, 0.72], [0.2, 0.86], [0.19, 0.885], [0.09, 0.885]], round(0, 0.95, 0.06, -1.1, Math.PI / 2, 8)),
        6: foot(1.08).concat([[0.22, 0.19], [0.14, 0.36], [0.11, 0.62], [0.21, 0.66], [0.21, 0.69], [0.13, 0.71], [0.13, 0.76], [0.2, 0.89], [0.19, 0.915], [0.07, 0.93],
            // Chóp vua là núm tiện tròn, không mang biểu tượng tôn giáo.
            [0.05, 0.95], [0.075, 1.0], [0.04, 1.05], [0.06, 1.09], [0, 1.15]]),
    };
    /** Đầu ngựa (nhìn ngang), toạ độ [x, y]: dùng cho cả khối đùn 3D và hình 2D. */
    var HORSE = [[-0.2, 0.2], [0.2, 0.2], [0.19, 0.3], [0.11, 0.41], [0.15, 0.47], [0.26, 0.51], [0.33, 0.535], [0.355, 0.58], [0.33, 0.63], [0.23, 0.685], [0.15, 0.74], [0.13, 0.8], [0.09, 0.9], [0.05, 0.83], [0.01, 0.87], [-0.04, 0.78], [-0.12, 0.74], [-0.2, 0.64], [-0.25, 0.5], [-0.26, 0.36], [-0.22, 0.26]];
    window.PIECE_SHAPES = { lathe: SHAPES, horse: HORSE };

    window.Board3D = function (host, opts) {
        if (!window.THREE) return null;
        var o = opts || {}, coarse = !!o.coarse, reduce = !!o.reduce;
        var canvas = document.createElement('canvas');
        canvas.className = 'board3d';
        var renderer;
        try {
            renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
        } catch (e) { return null; }
        if (!renderer.getContext()) return null;
        host.appendChild(canvas);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, coarse ? 1.5 : 2));
        renderer.outputEncoding = THREE.sRGBEncoding;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.1;
        var scene = new THREE.Scene();
        scene.fog = new THREE.Fog(0x17110e, 16, 34);
        var camera = new THREE.PerspectiveCamera(36, 1, 0.1, 80);

        // Đèn: một đèn bàn ấm chiếu xiên, ánh trời đêm lạnh và nhẹ phía sau, một đèn trần
        // rọi thẳng xuống bàn cờ và một đèn đi theo máy quay, để xoay góc nào quân cũng đủ sáng.
        scene.add(new THREE.HemisphereLight(0x9a8a78, 0x221810, 0.7));
        var lampLight = new THREE.SpotLight(0xffc98a, 1.7, 40, 0.75, 0.7, 1.2);
        lampLight.position.set(-6.2, 7.6, -3.8);
        lampLight.target.position.set(0.4, 0, 0.6);
        scene.add(lampLight, lampLight.target);
        var fill = new THREE.DirectionalLight(0xffe2bf, 0.55);
        fill.position.set(3, 9, 8);
        scene.add(fill);
        var night = new THREE.DirectionalLight(0x6f8fc6, 0.35);
        night.position.set(7, 4, -9);
        scene.add(night);
        // Đèn trần: vũng sáng mềm phủ cả bàn cờ, không lộ ra ngoài mép bàn.
        var ceiling = new THREE.SpotLight(0xfff0d8, 0.75, 30, 0.62, 0.85, 1);
        ceiling.position.set(0, 11, 0.8);
        ceiling.target.position.set(0, 0, 0.3);
        scene.add(ceiling, ceiling.target);
        // Đèn theo máy quay: chiếu vào mặt quân đang hướng về người chơi (vị trí đặt trong place()).
        var key = new THREE.DirectionalLight(0xfff2e0, 0.45);
        scene.add(key, key.target);

        // ─── Vân gỗ vẽ bằng canvas ───────────────────────────────────────────
        var seed = 40;
        function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
        function tex(w, h, draw) {
            var c = document.createElement('canvas');
            c.width = w; c.height = h;
            draw(c.getContext('2d'), w, h);
            var t = new THREE.CanvasTexture(c);
            t.encoding = THREE.sRGBEncoding;
            t.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
            return t;
        }
        /** Thớ gỗ chạy dọc: các đường lượn mảnh, đậm nhạt khác nhau. */
        function grain(ctx, x, y, w, h, base, dark, n, wave) {
            ctx.fillStyle = base; ctx.fillRect(x, y, w, h);
            for (var i = 0; i < n; i++) {
                var gx = x + rnd() * w, amp = (wave || 4) * (0.4 + rnd()), ph = rnd() * 6;
                ctx.strokeStyle = dark.replace('A', (0.05 + rnd() * 0.14).toFixed(2));
                ctx.lineWidth = 0.6 + rnd() * 2.2;
                ctx.beginPath();
                for (var yy = 0; yy <= h; yy += 8) {
                    var px = gx + Math.sin(yy / (30 + amp * 6) + ph) * amp;
                    if (yy === 0) ctx.moveTo(px, y + yy); else ctx.lineTo(px, y + yy);
                }
                ctx.stroke();
            }
        }
        var TS = coarse ? 768 : 1024, HALF = 4.75, PPU = TS / (HALF * 2);
        var boardTex = tex(TS, TS, function (ctx, w, h) {
            grain(ctx, 0, 0, w, h, '#3f281c', 'rgba(15,8,4,A)', 160, 6);
            var o = 0.75 * PPU, sq = PPU;
            for (var r = 0; r < 8; r++) for (var f = 0; f < 8; f++) {
                var x = o + f * sq, y = o + (7 - r) * sq, dark = (f + r) % 2 === 0;
                ctx.save();
                // Thớ của ô sẫm chạy ngang, ô sáng chạy dọc: như bàn ghép gỗ thật.
                if (dark) { ctx.translate(x + sq, y); ctx.rotate(Math.PI / 2); grain(ctx, 0, 0, sq, sq, '#6b432d', 'rgba(25,12,5,A)', 18, 3); }
                else grain(ctx, x, y, sq, sq, '#dcbf93', 'rgba(120,80,40,A)', 14, 3);
                ctx.restore();
            }
            // Viền khảm: chỉ đồng mảnh và dải gỗ sáng.
            ctx.strokeStyle = '#c99a55'; ctx.lineWidth = Math.max(2, PPU * 0.03);
            ctx.strokeRect(o - PPU * 0.06, o - PPU * 0.06, sq * 8 + PPU * 0.12, sq * 8 + PPU * 0.12);
            ctx.strokeStyle = 'rgba(220,191,147,.5)'; ctx.lineWidth = PPU * 0.05;
            ctx.strokeRect(PPU * 0.2, PPU * 0.2, w - PPU * 0.4, h - PPU * 0.4);
            ctx.fillStyle = '#e8cf9f';
            ctx.font = '600 ' + Math.round(PPU * 0.26) + 'px Georgia, "Times New Roman", serif';
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            for (var k = 0; k < 8; k++) {
                var cx = o + (k + 0.5) * sq, cy = o + (7 - k + 0.5) * sq;
                ctx.fillText('abcdefgh'[k], cx, h - o / 2);
                ctx.fillText(String(k + 1), o / 2, cy);
            }
        });
        var tableTex = tex(512, 512, function (ctx, w, h) { grain(ctx, 0, 0, w, h, '#2a1a12', 'rgba(0,0,0,A)', 120, 8); });
        tableTex.wrapS = tableTex.wrapT = THREE.RepeatWrapping;
        tableTex.repeat.set(3, 3);
        // Vân quân: gỗ mun có thớ dọc, xương ngà có vân mảnh mờ.
        var ebonyTex = tex(256, 256, function (ctx, w, h) { grain(ctx, 0, 0, w, h, '#ffffff', 'rgba(60,30,15,A)', 60, 3); });
        var boneTex = tex(256, 256, function (ctx, w, h) {
            ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h);
            for (var i = 0; i < 40; i++) { ctx.fillStyle = 'rgba(150,120,80,' + (0.03 + rnd() * 0.05) + ')'; ctx.fillRect(rnd() * w, 0, 1 + rnd() * 2, h); }
        });
        ebonyTex.wrapS = ebonyTex.wrapT = boneTex.wrapS = boneTex.wrapT = THREE.RepeatWrapping;

        var board = new THREE.Mesh(new THREE.PlaneGeometry(HALF * 2, HALF * 2), new THREE.MeshStandardMaterial({ map: boardTex, roughness: 0.42, metalness: 0.02 }));
        board.rotation.x = -Math.PI / 2;
        scene.add(board);
        var walnut = new THREE.MeshStandardMaterial({ color: 0x3a2418, roughness: 0.5, map: tableTex });
        var body = new THREE.Mesh(new THREE.BoxGeometry(HALF * 2, 0.36, HALF * 2), walnut);
        body.position.y = -0.181;
        scene.add(body);
        // Mặt bàn có cạnh thật: ngoài mép bàn là căn phòng mờ phía sau (lớp canvas #room).
        var table = new THREE.Mesh(new THREE.BoxGeometry(19, 0.5, 14.5), new THREE.MeshStandardMaterial({ color: 0x6b4a36, roughness: 0.6, map: tableTex }));
        table.position.set(-0.5, -0.61, -0.6);
        scene.add(table);

        // Đèn bàn bằng đồng (tiện xoay), có bóng đèn phát sáng.
        var brass = new THREE.MeshStandardMaterial({ color: 0xb98a45, roughness: 0.32, metalness: 0.85 });
        var lamp = new THREE.Group();
        function V2(p) { return new THREE.Vector2(p[0], p[1]); }
        lamp.add(new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [0.9, 0], [0.92, 0.08], [0.8, 0.16], [0.18, 0.22], [0.12, 0.3], [0, 0.3]].map(V2), 32), brass));
        var arm = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 5.6, 10), brass);
        arm.position.set(0, 2.9, 0);
        lamp.add(arm);
        var shade = new THREE.Mesh(new THREE.LatheGeometry([[0.25, 0], [0.32, 0.05], [1.05, 1.05], [1.12, 1.12], [1.08, 1.16], [0.3, 0.2], [0.2, 0.1]].map(V2), 40), new THREE.MeshStandardMaterial({ color: 0x2f4a3a, roughness: 0.35, metalness: 0.4, side: THREE.DoubleSide }));
        shade.rotation.z = Math.PI; shade.position.set(0, 6.6, 0);
        lamp.add(shade);
        var bulb = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 12), new THREE.MeshBasicMaterial({ color: 0xfff1cf }));
        bulb.position.set(0, 5.72, 0);
        lamp.add(bulb);
        lamp.scale.setScalar(0.5);
        lamp.position.set(-7.2, -0.36, -5.4);
        scene.add(lamp);
        // Vũng sáng ấm trên mặt bàn dưới đèn.
        var pool = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.MeshBasicMaterial({ map: tex(128, 128, function (ctx) {
            var g = ctx.createRadialGradient(64, 64, 4, 64, 64, 64);
            g.addColorStop(0, 'rgba(255,200,130,.32)'); g.addColorStop(1, 'rgba(255,200,130,0)');
            ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128);
        }), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
        pool.rotation.x = -Math.PI / 2; pool.position.set(-3, -0.35, -2);
        scene.add(pool);

        // ─── Quân ────────────────────────────────────────────────────────────
        var SEG = coarse ? 28 : 44;
        function latheGeo(t) { return new THREE.LatheGeometry(SHAPES[t].map(V2), SEG); }
        function rookTop() {
            var out = [];
            for (var i = 0; i < 5; i++) {
                var m = new THREE.BoxGeometry(0.11, 0.09, 0.08), a = i * Math.PI * 2 / 5;
                m.rotateY(-a); m.translate(Math.cos(a) * 0.215, 0.74, Math.sin(a) * 0.215);
                out.push(m);
            }
            return out;
        }
        function queenTop() {
            var out = [];
            for (var i = 0; i < 9; i++) {
                var b = new THREE.SphereGeometry(0.032, 10, 8), a = i * Math.PI * 2 / 9;
                b.translate(Math.cos(a) * 0.19, 0.895, Math.sin(a) * 0.19);
                out.push(b);
            }
            return out;
        }
        function horse() {
            var sh = new THREE.Shape();
            HORSE.forEach(function (p, i) { if (i) sh.lineTo(p[0], p[1]); else sh.moveTo(p[0], p[1]); });
            var g = new THREE.ExtrudeGeometry(sh, { depth: 0.16, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.035, bevelSegments: 3, curveSegments: 6 });
            g.translate(0, 0, -0.08);
            // Bờm: dãy hạt tròn dọc gáy.
            var out = [g];
            for (var i = 0; i < 5; i++) {
                var b = new THREE.SphereGeometry(0.045, 8, 6);
                b.translate(-0.08 - i * 0.035, 0.8 - i * 0.075, 0);
                out.push(b);
            }
            return out;
        }
        var GEO = [null, [latheGeo(1)], [latheGeo(2)].concat(horse()), [latheGeo(3)], [latheGeo(4)].concat(rookTop()), [latheGeo(5)].concat(queenTop()), [latheGeo(6)]];
        var Mat = coarse ? THREE.MeshStandardMaterial : THREE.MeshPhysicalMaterial;
        var MAT = {
            w: new Mat({ color: 0xefe3c8, roughness: 0.38, metalness: 0, map: boneTex }),
            b: new Mat({ color: 0x3b2219, roughness: 0.3, metalness: 0.05, map: ebonyTex }),
        };
        if (!coarse) { MAT.w.clearcoat = 0.35; MAT.b.clearcoat = 0.6; MAT.b.clearcoatRoughness = 0.25; }
        // Nỉ xanh rêu dán dưới đế.
        var felt = new THREE.MeshStandardMaterial({ color: 0x2f4a3a, roughness: 0.95 });
        var feltGeo = new THREE.CylinderGeometry(0.3, 0.3, 0.012, 24);
        var shadowMat = new THREE.MeshBasicMaterial({ map: tex(128, 128, function (ctx) {
            var g = ctx.createRadialGradient(64, 64, 6, 64, 64, 62);
            g.addColorStop(0, 'rgba(0,0,0,.6)'); g.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128);
        }), transparent: true, depthWrite: false });
        var shadowGeo = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);

        var group = new THREE.Group(), objs = [], tray = [];
        scene.add(group);
        function posOf(sq) { return new THREE.Vector3((sq & 7) - 3.5, 0, 3.5 - (sq >> 3)); }
        function makePiece(v) {
            var g = new THREE.Group(), t = Math.abs(v), mat = v > 0 ? MAT.w : MAT.b;
            GEO[t].forEach(function (geo) { g.add(new THREE.Mesh(geo, mat)); });
            // Ngựa quay nghiêng về phía đối phương để người chơi thấy rõ dáng đầu.
            if (t === 2) g.children.forEach(function (m) { m.rotation.y = v > 0 ? Math.PI / 2 + 0.9 : -Math.PI / 2 + 0.9; });
            var f = new THREE.Mesh(feltGeo, felt);
            f.position.y = -0.004; g.add(f);
            var sh = new THREE.Mesh(shadowGeo, shadowMat);
            sh.position.y = 0.003; sh.renderOrder = 1; sh.userData.noHit = true;
            g.add(sh);
            g.userData.v = v;
            return g;
        }
        /** Chỗ trên khay: quân trắng bị ăn nằm bên trái, quân đen bên phải, xếp thành hai hàng. */
        function trayPos(v, i) {
            var side = v > 0 ? -1 : 1, col = Math.floor(i / 8), row = i % 8;
            return new THREE.Vector3(side * (HALF + 0.75 + col * 0.7), -0.36, side > 0 ? 3.2 - row * 0.85 : -3.2 + row * 0.85);
        }
        function set(b, captured) {
            while (group.children.length) group.remove(group.children[0]);
            objs = []; tray = [[], []];
            for (var sq = 0; sq < 64; sq++) {
                objs[sq] = null;
                if (!b[sq]) continue;
                var g = makePiece(b[sq]);
                g.position.copy(posOf(sq));
                group.add(g);
                objs[sq] = g;
            }
            (captured || []).forEach(function (v) { toTray(makePiece(v), true); });
            request();
        }
        function toTray(g, instant) {
            var list = tray[g.userData.v > 0 ? 0 : 1], to = trayPos(g.userData.v, list.length), from = g.position.clone();
            list.push(g);
            if (!g.parent) group.add(g);
            g.userData.noPick = true;
            if (instant || reduce) { g.position.copy(to); g.scale.setScalar(0.78); request(); return; }
            tween(520, function (k) {
                var e = ease(k);
                g.position.lerpVectors(from, to, e);
                g.position.y = from.y + (to.y - from.y) * e + Math.sin(Math.PI * e) * 0.9;
                g.scale.setScalar(1 - 0.22 * e);
            });
        }

        // ─── Dấu trên bàn ────────────────────────────────────────────────────
        function flat(geo, color, opacity, y) {
            var m = new THREE.Mesh(geo.rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: color, transparent: true, opacity: opacity, depthWrite: false }));
            m.position.y = y; m.visible = false; m.renderOrder = 2;
            scene.add(m);
            return m;
        }
        var lastA = flat(new THREE.PlaneGeometry(1, 1), 0xf2b45a, 0.32, 0.002);
        var lastB = flat(new THREE.PlaneGeometry(1, 1), 0xf2b45a, 0.32, 0.002);
        var checkMark = flat(new THREE.CircleGeometry(0.5, 32), 0xd2553f, 0.6, 0.004);
        var selRing = flat(new THREE.RingGeometry(0.38, 0.47, 40), 0xf6d38b, 0.95, 0.007);
        var cursorMark = flat(new THREE.RingGeometry(0.62, 0.69, 4, 1, Math.PI / 4), 0xffffff, 0.9, 0.009);
        var dotGeo = new THREE.CircleGeometry(0.15, 24), capGeo = new THREE.RingGeometry(0.4, 0.48, 36), dots = [];
        function dot(i, capture) {
            while (dots.length <= i) dots.push({ move: flat(dotGeo.clone(), 0x4f9a68, 0.92, 0.008), take: flat(capGeo.clone(), 0xe0784f, 0.95, 0.008) });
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
            tween(reduce ? 1 : 130, function (k) { obj.position.y = from + (y - from) * k; });
        }

        // ─── Máy quay ────────────────────────────────────────────────────────
        function baseEl() { return host.clientWidth < host.clientHeight * 0.85 ? 1.12 : 0.92; }
        // safe: phần chiều ngang (0–1) bàn cờ được chiếm, chừa chỗ cho hai cột bảng trên máy tính.
        var safe = 1, az = 0, el = baseEl(), target = new THREE.Vector3(0, 0, 0.3), FIT = [];
        [-1, 1].forEach(function (x) { [-1, 1].forEach(function (z) { FIT.push(new THREE.Vector3(x * (HALF + 0.1), -0.36, z * (HALF + 0.1)), new THREE.Vector3(x * 3.5, 1.1, z * 3.5)); }); });
        function place() {
            var w = host.clientWidth || 1, h = host.clientHeight || 1;
            renderer.setSize(w, h, false);
            camera.aspect = w / h;
            camera.fov = w < h ? 40 : 33;
            var lo = 5, hi = 70, v = new THREE.Vector3();
            for (var it = 0; it < 22; it++) {
                var d = (lo + hi) / 2, fits = true;
                camera.position.set(target.x + d * Math.cos(el) * Math.sin(az), target.y + d * Math.sin(el), target.z + d * Math.cos(el) * Math.cos(az));
                camera.lookAt(target);
                camera.updateMatrixWorld();
                camera.updateProjectionMatrix();
                for (var j = 0; j < FIT.length; j++) {
                    v.copy(FIT[j]).project(camera);
                    if (Math.abs(v.x) > 0.97 * safe || Math.abs(v.y) > 0.93) { fits = false; break; }
                }
                if (fits) hi = d; else lo = d;
            }
            camera.position.set(target.x + hi * Math.cos(el) * Math.sin(az), target.y + hi * Math.sin(el), target.z + hi * Math.cos(el) * Math.cos(az));
            camera.lookAt(target);
            camera.updateProjectionMatrix();
            // Sương chỉ bắt đầu sau bàn cờ: hạ góc thì máy quay lùi xa, sương cố định làm cả bàn tối sầm.
            scene.fog.near = hi + 4;
            scene.fog.far = hi + 24;
            // Đèn theo máy quay, nâng cao hơn mắt một chút để quân có bóng đổ nhẹ xuống phía sau.
            key.position.set(camera.position.x, camera.position.y + 4, camera.position.z);
            key.target.position.copy(target);
            request();
        }
        function orbit(dAz, dEl, base) {
            az = Math.max(-0.9, Math.min(0.9, base.az - dAz));
            el = Math.max(0.6, Math.min(1.36, base.el + dEl));
            place();
        }
        function resetView() { az = 0; el = baseEl(); place(); }

        // ─── Vòng vẽ theo yêu cầu ────────────────────────────────────────────
        var tweens = [], raf = 0, frames = 0;
        function request() { if (!raf) raf = requestAnimationFrame(frame); }
        function tween(dur, step, done) { tweens.push({ t0: performance.now(), dur: Math.max(1, dur), step: step, done: done }); request(); }
        function ease(k) { return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; }
        function frame() {
            raf = 0;
            var now = performance.now();
            tweens.slice().forEach(function (tw) {
                var k = Math.min(1, (now - tw.t0) / tw.dur);
                tw.step(k);
                if (k >= 1) { tweens.splice(tweens.indexOf(tw), 1); if (tw.done) tw.done(); }
            });
            var pulsing = checkMark.visible && now - checkAt < 1800 && !reduce;
            if (checkMark.visible) checkMark.material.opacity = pulsing ? 0.4 + 0.25 * Math.sin((now - checkAt) / 110) : 0.55;
            renderer.render(scene, camera);
            frames++;
            if (tweens.length || pulsing) request();
        }

        function move(m, before, done) {
            var obj = objs[m.from], capSq = m.flag === 1 ? m.to - 8 * before : m.cap ? m.to : -1, capObj = capSq >= 0 ? objs[capSq] : null;
            objs[m.from] = null;
            if (capSq >= 0) objs[capSq] = null;
            objs[m.to] = obj;
            var A = obj.position.clone(), B = posOf(m.to), dist = A.distanceTo(B), hop = Math.abs(m.p) === 2 ? 0.7 : 0.12 + dist * 0.03;
            var dur = reduce ? 1 : Math.min(600, 260 + dist * 55), hit = false;
            if (m.flag === 2) {
                var rFrom = m.to > m.from ? m.from + 3 : m.from - 4, rTo = m.to > m.from ? m.from + 1 : m.from - 1, rook = objs[rFrom], RA = posOf(rFrom), RB = posOf(rTo);
                objs[rFrom] = null; objs[rTo] = rook;
                tween(dur, function (k) { var e = ease(k); rook.position.lerpVectors(RA, RB, e); rook.position.y = Math.sin(Math.PI * e) * 0.5; });
            }
            tween(dur, function (k) {
                var e = ease(k);
                obj.position.lerpVectors(A, B, e);
                obj.position.y = A.y * (1 - e) + Math.sin(Math.PI * e) * hop;
                // Quân bị ăn được gạt ra khay ngay trước khi quân kia đặt xuống.
                if (!hit && k >= 0.6) { hit = true; if (capObj) toTray(capObj); }
            }, function () {
                if (!hit && capObj) toTray(capObj);
                if (m.promo) {
                    group.remove(obj);
                    var np = makePiece(m.promo * before);
                    np.position.copy(B);
                    group.add(np);
                    objs[m.to] = np;
                    np.scale.setScalar(0.01);
                    tween(reduce ? 1 : 420, function (k) { np.scale.setScalar(Math.max(0.01, k * (1 + Math.sin(k * Math.PI) * 0.25))); });
                }
                done();
            });
        }

        var ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hp = new THREE.Vector3();
        function squareAt(x, y) {
            var box = canvas.getBoundingClientRect();
            ndc.set((x - box.left) / box.width * 2 - 1, -((y - box.top) / box.height) * 2 + 1);
            ray.setFromCamera(ndc, camera);
            var hits = ray.intersectObject(group, true).filter(function (h) { return !h.object.userData.noHit && !h.object.parent.userData.noPick; });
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
        if (window.ResizeObserver) new ResizeObserver(function () { el = Math.max(el, 0); place(); }).observe(host);
        else addEventListener('resize', place);
        place();
        return {
            kind: '3d', canvas: canvas, set: set, move: move, marks: marks, lift: lift, squareAt: squareAt, screenOf: screenOf,
            setSafe: function (f) { if (f !== safe) { safe = f; place(); } },
            orbit: orbit, view: function () { return { az: az, el: el }; }, resetView: resetView, resize: place,
            frames: function () { return frames; },
            spin: function (ms) { var a0 = az; tween(ms, function (k) { az = a0 + Math.sin(k * Math.PI * 2) * 0.5; place(); }, function () { az = a0; place(); }); },
            dispose: function () { renderer.dispose(); canvas.remove(); },
        };
    };
})();
