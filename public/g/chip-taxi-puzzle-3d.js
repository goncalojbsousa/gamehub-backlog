/**
 * Chip Taxi Xếp Xe · bàn 3D (Game9K tự viết, docs/nghiep-vu/60-chip-taxi-xep-xe.md).
 *
 * Bãi đỗ đồ chơi trên mặt bàn: xe dựng từ khối bo tròn của three.js r128 (public/g/vendor),
 * Chip ló đầu trên mui taxi (cắt từ public/brand/chip-fox/chip-taxi-top.svg, không bản sao).
 * Nhựa đường, viền bê tông và normal map vẽ bằng code (procedural-textures.js, tài liệu 66), phủ thêm khi vẽ xong.
 * Chỉ tải khi người chơi chọn bàn 3D. Luật, kéo thả và vòng vẽ nằm ở chip-taxi-puzzle.js:
 * tệp này chỉ vẽ trạng thái S và đổi toạ độ chạm sang toạ độ ô (tia chiếu xuống mặt bãi).
 */
(function () {
    'use strict';
    /** Nạp procedural-textures.js (vân bề mặt, tài liệu 66) sau khi bãi đã hiện: không nằm trong lần tải đầu. */
    function withTex(fn) {
        if (window.G9KTex) return fn(window.G9KTex);
        var w = withTex.wait || (withTex.wait = []);
        w.push(fn);
        if (w.length > 1) return;
        var sc = document.createElement('script');
        sc.src = 'procedural-textures.js';
        sc.onload = function () { var l = withTex.wait; withTex.wait = null; if (window.G9KTex) l.forEach(function (f) { f(window.G9KTex); }); };
        document.head.appendChild(sc);
    }
    window.TaxiView3D = function (box, api) {
        var THREE = window.THREE, C = api.core, S = api.state, N = C.SIZE, H = N / 2;
        var canvas = document.createElement('canvas');
        canvas.tabIndex = 0;
        canvas.setAttribute('role', 'application');
        canvas.setAttribute('aria-label', document.getElementById('board').getAttribute('aria-label') || '');
        canvas.setAttribute('data-g9k-clip', ''); // the 3D yard, not the 2D board behind it, is what the round video keeps while it is up
        box.appendChild(canvas);
        var coarse = matchMedia('(pointer: coarse)').matches;
        var renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' }); // the board draws on demand: keep the buffer so the round recorder (clip.js) always reads a picture
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, coarse ? 1.6 : 2));
        renderer.outputEncoding = THREE.sRGBEncoding;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.05;
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;

        var scene = new THREE.Scene();
        var camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
        scene.add(new THREE.HemisphereLight(0xdbeafe, 0x1e1b4b, 0.75));
        var sun = new THREE.DirectionalLight(0xfff1d6, 1.15);
        sun.position.set(-4, 10, 6);
        sun.castShadow = true;
        sun.shadow.mapSize.set(coarse ? 1024 : 2048, coarse ? 1024 : 2048);
        var sc = sun.shadow.camera; sc.left = -6; sc.right = 6; sc.top = 6; sc.bottom = -6; sc.near = 1; sc.far = 30;
        sun.shadow.bias = -0.0008;
        scene.add(sun);
        var rim = new THREE.DirectionalLight(0x93c5fd, 0.35); rim.position.set(6, 4, -6); scene.add(rim);

        /** Màu viết theo sRGB như CSS; three.js tính ánh sáng tuyến tính nên phải đổi trước. */
        var lin = function (c) { return new THREE.Color(c).convertSRGBToLinear(); };
        var mat = function (color, o) {
            o = Object.assign({ roughness: 0.55, metalness: 0.05 }, o || {});
            if (o.emissive !== undefined) o.emissive = lin(o.emissive);
            return new THREE.MeshStandardMaterial(Object.assign(o, { color: lin(color) }));
        };
        var NIGHT = 0x1e1b4b;

        /** Khối chữ nhật bo góc nhìn từ trên (dài theo x, rộng theo z), đáy ở y = 0. */
        function rounded(L, D, r, h, bevel) {
            var s = new THREE.Shape(), x = -L / 2 + bevel, y = -D / 2 + bevel, w = L - 2 * bevel, d = D - 2 * bevel;
            r = Math.max(0.01, Math.min(r, w / 2, d / 2));
            s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
            s.lineTo(x + w, y + d - r); s.quadraticCurveTo(x + w, y + d, x + w - r, y + d);
            s.lineTo(x + r, y + d); s.quadraticCurveTo(x, y + d, x, y + d - r);
            s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
            var g = new THREE.ExtrudeGeometry(s, { depth: Math.max(0.001, h - 2 * bevel), bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: 5 });
            g.rotateX(-Math.PI / 2);
            g.translate(0, bevel, 0);
            return g;
        }

        // ─── Bãi đỗ ──────────────────────────────────────────────────────────
        var lot = new THREE.Group(); scene.add(lot);
        // Mặt hứng bóng trong suốt: nền là màu trời của trang, bãi đổ bóng xuống đó.
        var table = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.ShadowMaterial({ opacity: 0.35 }));
        table.rotation.x = -Math.PI / 2; table.position.y = -0.36; table.receiveShadow = true; lot.add(table);
        var frameMat = mat(0x56657f, { roughness: 0.8 }), tintMat = mat(0x2dd4bf, { roughness: 0.7, emissive: 0x2dd4bf, emissiveIntensity: 0.05 });
        var frame = new THREE.Mesh(rounded(N + 0.7, N + 0.7, 0.5, 0.36, 0.08), frameMat);
        frame.position.y = -0.36; frame.receiveShadow = true; frame.castShadow = true; lot.add(frame);
        var trim = new THREE.Mesh(rounded(N + 0.3, N + 0.3, 0.3, 0.02, 0), tintMat);
        trim.position.y = 0.0; lot.add(trim);
        var asphalt = new THREE.Mesh(rounded(N + 0.08, N + 0.08, 0.2, 0.03, 0), mat(0x222c48, { roughness: 0.95 }));
        asphalt.position.y = 0.0; asphalt.receiveShadow = true; lot.add(asphalt);
        var tileGeo = rounded(0.88, 0.88, 0.12, 0.012, 0), tileA = mat(0x2a3555, { roughness: 0.95 }), tileB = mat(0x28324f, { roughness: 0.95 });
        for (var r = 0; r < N; r++) for (var q = 0; q < N; q++) {
            var t = new THREE.Mesh(tileGeo, (r + q) % 2 ? tileA : tileB);
            t.position.set(q - H + 0.5, 0.03, r - H + 0.5); t.receiveShadow = true; lot.add(t);
        }
        var lane = new THREE.Mesh(rounded(N - 0.1, 0.22, 0.1, 0.01, 0), mat(0x2dd4bf, { transparent: true, opacity: 0.3, emissive: 0x2dd4bf, emissiveIntensity: 0.3 }));
        lane.position.set(0, 0.045, C.EXIT_ROW - H + 0.5); lot.add(lane);
        // đường ra sau cổng, có mũi tên
        var road = new THREE.Mesh(rounded(1.3, 0.92, 0.12, 0.06, 0), mat(0x2a3552, { roughness: 0.95 }));
        road.position.set(H + 0.55, -0.02, C.EXIT_ROW - H + 0.5); road.receiveShadow = true; lot.add(road);
        var chevMat = mat(0x2dd4bf, { emissive: 0x2dd4bf, emissiveIntensity: 0.5 });
        [0, 0.32].forEach(function (dx) {
            var sh = new THREE.Shape(); sh.moveTo(0, -0.16); sh.lineTo(0.16, 0); sh.lineTo(0, 0.16); sh.lineTo(0.07, 0); sh.closePath();
            var m = new THREE.Mesh(new THREE.ShapeGeometry(sh), chevMat); m.rotation.x = -Math.PI / 2;
            m.position.set(H + 0.45 + dx, 0.05, C.EXIT_ROW - H + 0.5); lot.add(m);
        });
        // thanh chắn: trụ và cần sọc đỏ trắng
        var post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.5, 16), tintMat);
        post.position.set(H + 0.18, 0.25, C.EXIT_ROW - H + 0.02); post.castShadow = true; lot.add(post);
        var arm = new THREE.Group(); arm.position.set(H + 0.18, 0.42, C.EXIT_ROW - H + 0.02); lot.add(arm);
        for (var k = 0; k < 6; k++) {
            var seg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.16), mat(k % 2 ? 0xef4444 : 0xf8fafc));
            seg.position.z = 0.08 + k * 0.16; seg.castShadow = true; arm.add(seg);
        }

        // ─── Vân bề mặt viết bằng code (procedural-textures.js, docs/nghiep-vu/66-van-be-mat-bang-code.md) ─────
        // Bãi hiện ngay bằng màu phẳng; nhựa đường và viền bê tông lấm tấm hạt đá, vết nứt mảnh và normal map vẽ dần trong nền
        // rồi phủ lên. Màu vân bám màu cũ để bãi vẫn là bãi đêm. Tắt bằng ?tex=off; FPS thấp kéo dài thì tự gỡ.
        var texGuard = null;
        withTex(function (TX) {
            if (!TX.enabled()) return;
            var sz = TX.pickSize(512), redraw = function () { api.need(); };
            texGuard = TX.fpsGuard(redraw);
            var ASPHALT = ['#26304a', '#1e263c', '#34405e'];
            TX.apply(THREE, asphalt.material, 'asphalt', { size: sz, seed: 3, colors: ASPHALT, color: 0xffffff, repeat: [0.25, 0.25], normalScale: 0.7 }).then(redraw);
            TX.apply(THREE, road.material, 'asphalt', { size: sz, seed: 3, colors: ASPHALT, color: 0xffffff, repeat: [0.5, 0.5], normalScale: 0.7 }).then(redraw);
            TX.apply(THREE, tileA, 'asphalt', { size: sz, seed: 5, colors: ['#2d3959', '#252e48', '#3a4768'], color: 0xffffff, repeat: [0.45, 0.45], normalScale: 0.5 }).then(redraw);
            TX.apply(THREE, tileB, 'asphalt', { size: sz, seed: 6, colors: ['#2a3451', '#222b44', '#374364'], color: 0xffffff, repeat: [0.45, 0.45], normalScale: 0.5 }).then(redraw);
            TX.apply(THREE, frameMat, 'asphalt', { size: sz, seed: 8, colors: ['#5b6a86', '#505e79', '#6c7a95'], color: 0xffffff, repeat: [0.5, 0.5], normalScale: 0.35 }).then(redraw);
        });

        // ─── Xe ──────────────────────────────────────────────────────────────
        var glassMat = mat(0xbfdbfe, { roughness: 0.15, metalness: 0.3 }), tyreMat = mat(0x1f2433, { roughness: 0.8 });
        var lightMat = mat(0xfff7ed, { emissive: 0xfff1c7, emissiveIntensity: 0.6 }), tailMat = mat(0xfb7185, { emissive: 0xfb7185, emissiveIntensity: 0.4 });
        var wheelGeo = new THREE.CylinderGeometry(0.15, 0.15, 0.1, 18); wheelGeo.rotateX(Math.PI / 2);
        var chipTex = null, headImg = new Image();
        headImg.onload = function () { if (S.cars.length) { level(); api.need(); } };
        headImg.src = '../brand/chip-fox/chip-taxi-head.svg';
        /** Đầu Chip trên mui taxi: chân dung chuẩn public/brand/chip-fox/chip-taxi-head.svg. */
        function chipSprite() {
            if (!headImg.complete || !headImg.naturalWidth) return null;
            if (!chipTex) {
                var c = document.createElement('canvas'); c.width = c.height = 256;
                c.getContext('2d').drawImage(headImg, 0, 0, 256, 256);
                chipTex = new THREE.CanvasTexture(c); chipTex.encoding = THREE.sRGBEncoding; chipTex.anisotropy = 4;
            }
            var sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: chipTex, transparent: true }));
            sp.scale.set(0.7, 0.7, 1);
            return sp;
        }
        function buildCar(i) {
            var car = S.cars[i], kind = S.kind[i], col = new THREE.Color(S.color[i]);
            var L = car.len - 0.16, D = 0.8, g = new THREE.Group(), body = new THREE.Group();
            g.add(body);
            var paint = mat(col, { roughness: 0.38, metalness: 0.15 });
            var low = new THREE.Mesh(rounded(L, D, 0.24, 0.34, 0.06), paint);
            low.position.y = 0.1; low.castShadow = true; low.receiveShadow = true; body.add(low);
            var cab;
            if (kind === 'truck') {
                var box = new THREE.Mesh(rounded(L * 0.68, D * 0.96, 0.08, 0.5, 0.04), mat(new THREE.Color(col).lerp(new THREE.Color(0xffffff), 0.35)));
                box.position.set(-L * 0.15, 0.42, 0); box.castShadow = true; body.add(box);
                cab = new THREE.Mesh(rounded(L * 0.24, D * 0.86, 0.1, 0.32, 0.05), glassMat);
                cab.position.set(L * 0.32, 0.42, 0); cab.castShadow = true; body.add(cab);
                var cabRoof = new THREE.Mesh(rounded(L * 0.24, D * 0.88, 0.1, 0.06, 0.02), paint); cabRoof.position.set(L * 0.32, 0.74, 0); body.add(cabRoof);
            } else if (kind === 'bus') {
                cab = new THREE.Mesh(rounded(L * 0.92, D * 0.9, 0.18, 0.3, 0.05), glassMat);
                cab.position.y = 0.42; cab.castShadow = true; body.add(cab);
                var roof = new THREE.Mesh(rounded(L * 0.94, D * 0.92, 0.2, 0.08, 0.03), paint); roof.position.y = 0.7; roof.castShadow = true; body.add(roof);
            } else {
                var van = kind === 'van', taxi = kind === 'taxi';
                cab = new THREE.Mesh(rounded(L * (van ? 0.66 : 0.5), D * 0.82, 0.16, 0.26, 0.05), glassMat);
                cab.position.set(van ? -L * 0.08 : -L * 0.04, 0.42, 0); cab.castShadow = true; body.add(cab);
                var top = new THREE.Mesh(rounded(L * (van ? 0.62 : 0.44), D * 0.8, 0.16, 0.06, 0.02), paint);
                top.position.set(cab.position.x, 0.67, 0); top.castShadow = true; body.add(top);
                if (taxi) {
                    // dải ca-rô đen trắng hai bên và biển "9K" trên mui
                    for (var s = -1; s <= 1; s += 2) for (var c = 0; c < 8; c++) {
                        var chk = new THREE.Mesh(new THREE.BoxGeometry(L / 10, 0.05, 0.02), mat(c % 2 ? 0x1e1b4b : 0xf8fafc));
                        chk.position.set(-L * 0.4 + c * L / 10 + L / 20, 0.3, s * (D / 2 + 0.002)); body.add(chk);
                    }
                    var sign = new THREE.Mesh(rounded(0.14, 0.3, 0.05, 0.14, 0.02), mat(0x2563eb, { emissive: 0x2563eb, emissiveIntensity: 0.35 }));
                    sign.position.set(-L * 0.32, 0.72, 0); body.add(sign);
                    var chip = chipSprite();
                    if (chip) { chip.position.set(-L * 0.02, 1.0, 0); body.add(chip); g.userData.chip = chip; }
                }
            }
            [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(function (p) {
                var w = new THREE.Mesh(wheelGeo, tyreMat);
                w.position.set(p[0] * (L / 2 - 0.26), 0.15, p[1] * (D / 2 - 0.02)); w.castShadow = true; g.add(w);
            });
            [-1, 1].forEach(function (sd) {
                var hl = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.08, 0.14), lightMat); hl.position.set(L / 2 - 0.0, 0.3, sd * D * 0.3); body.add(hl);
                var tl = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.08, 0.12), tailMat); tl.position.set(-L / 2 + 0.0, 0.3, sd * D * 0.3); body.add(tl);
            });
            g.userData.body = body;
            return g;
        }
        var crateGeo = new THREE.BoxGeometry(0.8, 0.6, 0.8), crateMat = mat(0xd97706, { roughness: 0.75 });
        var carGroup = new THREE.Group(); scene.add(carGroup);
        var meshes = [];
        var ghost = new THREE.Mesh(rounded(1, 1, 0.3, 0.06, 0), new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.35, depthWrite: false }));
        ghost.visible = false; scene.add(ghost);
        var halo = new THREE.Mesh(rounded(1, 1, 0.34, 0.03, 0), new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.6, depthWrite: false }));
        halo.visible = false; scene.add(halo);
        var focusRing = new THREE.Mesh(rounded(1, 1, 0.34, 0.025, 0), new THREE.MeshBasicMaterial({ color: 0xf1f5ff, transparent: true, opacity: 0.7, depthWrite: false }));
        focusRing.visible = false; scene.add(focusRing);

        function level() {
            while (carGroup.children.length) carGroup.remove(carGroup.children[0]);
            meshes = S.cars.map(function (_, i) { var m = buildCar(i); carGroup.add(m); return m; });
            S.walls.forEach(function (w) {
                var m = new THREE.Mesh(crateGeo, crateMat);
                m.position.set((w % N) - H + 0.5, 0.33, Math.floor(w / N) - H + 0.5); m.rotation.y = 0.08 * ((w * 7) % 5 - 2);
                m.castShadow = true; m.receiveShadow = true; carGroup.add(m);
                var band = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.08, 0.82), mat(0x92400e)); band.position.copy(m.position); band.position.y = 0.5; band.rotation.y = m.rotation.y; carGroup.add(band);
            });
            var tint = lin(S.tint);
            tintMat.color.copy(tint); tintMat.emissive.copy(tint); chevMat.color.copy(tint); chevMat.emissive.copy(tint);
            lane.material.color.copy(tint); lane.material.emissive.copy(tint);
        }
        /** Tâm xe theo toạ độ bãi (x sang phải, z về phía người chơi). */
        function place(i, p) {
            var car = S.cars[i];
            return car.h ? [p + car.len / 2 - H, car.lane + 0.5 - H] : [car.lane + 0.5 - H, p + car.len / 2 - H];
        }
        function heading(i) {
            var car = S.cars[i], f = S.front[i];
            return car.h ? (f > 0 ? 0 : Math.PI) : (f > 0 ? Math.PI / 2 : -Math.PI / 2);
        }
        function sizeOf(m, i, pad) {
            var car = S.cars[i];
            m.scale.set(car.h ? car.len - 0.1 + pad : 0.9 + pad, 1, car.h ? 0.9 + pad : car.len - 0.1 + pad);
        }

        function draw(S, t) {
            for (var i = 0; i < meshes.length; i++) {
                var m = meshes[i], p = place(i, S.vis[i]), lift = S.lift[i], wob = S.wobble[i];
                var jig = wob ? Math.sin(wob * 22) * wob * 0.05 : 0;
                m.position.set(p[0] + (S.cars[i].h ? jig : 0), lift * 0.18, p[1] + (S.cars[i].h ? 0 : jig));
                m.rotation.y = heading(i);
                m.userData.body.rotation.z = -lift * 0.03;
                m.visible = !(i === 0 && S.vis[0] > N + 0.9);
                if (m.userData.chip) m.userData.chip.position.y = 1.0 + Math.sin(t * 3) * 0.02 + lift * 0.06;
            }
            arm.rotation.x = -S.gate * Math.PI * 0.45;
            if (S.hint) {
                var h = S.hint, gp = place(h[0], h[1]), pulse = 0.5 + 0.5 * Math.sin(t * 6);
                ghost.visible = true; ghost.position.set(gp[0], 0.05, gp[1]); sizeOf(ghost, h[0], 0);
                ghost.material.opacity = 0.2 + 0.25 * pulse;
                var cp = place(h[0], S.vis[h[0]]);
                halo.visible = true; halo.position.set(cp[0], 0.05, cp[1]); sizeOf(halo, h[0], 0.16);
                halo.material.opacity = 0.35 + 0.5 * pulse;
            } else { ghost.visible = false; halo.visible = false; }
            if (S.focus && meshes[S.sel]) {
                var fp = place(S.sel, S.vis[S.sel]);
                focusRing.visible = true; focusRing.position.set(fp[0], 0.055, fp[1]); sizeOf(focusRing, S.sel, 0.12);
            } else focusRing.visible = false;
            renderer.render(scene, camera);
            if (texGuard) texGuard.frame();
        }

        // ─── Camera vừa khung, tia chạm ──────────────────────────────────────
        var W = 1, Hh = 1;
        function resize() {
            var r = box.getBoundingClientRect();
            W = Math.max(1, r.width); Hh = Math.max(1, r.height);
            renderer.setSize(W, Hh, false);
            camera.aspect = W / Hh;
            // Lùi camera tới khi cả bãi (cả đường ra) nằm gọn trong khung.
            var tilt = 0.98, span = N + 1.7, vf = THREE.MathUtils.degToRad(camera.fov);
            var hf = 2 * Math.atan(Math.tan(vf / 2) * camera.aspect);
            var dist = Math.max((span * 0.8) / (2 * Math.tan(vf / 2)), span / (2 * Math.tan(hf / 2))) + 0.6;
            camera.position.set(0.35, Math.sin(tilt) * dist, Math.cos(tilt) * dist);
            camera.lookAt(0.35, 0, 0.25);
            camera.updateProjectionMatrix();
        }
        var ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.3), hit = new THREE.Vector3(), v2 = new THREE.Vector2();
        function toBoard(x, y) {
            var r = canvas.getBoundingClientRect();
            v2.set(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1);
            ray.setFromCamera(v2, camera);
            if (!ray.ray.intersectPlane(plane, hit)) return null;
            return [hit.x + H, hit.z + H];
        }
        function screen(x, y) {
            var v = new THREE.Vector3(x - H, 0.3, y - H).project(camera), r = canvas.getBoundingClientRect();
            return [r.left + (v.x + 1) / 2 * r.width, r.top + (1 - v.y) / 2 * r.height];
        }
        if (window.ResizeObserver) new ResizeObserver(function () { resize(); api.need(); }).observe(box);

        return {
            kind: '3d', el: canvas,
            resize: resize, level: level, draw: draw, toBoard: toBoard, screen: screen,
            taxiReady: function () {},
            show: function () {},
        };
    };
})();
