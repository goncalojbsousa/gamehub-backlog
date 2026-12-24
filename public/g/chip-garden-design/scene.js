/** Cảnh 3D của mảnh đất: đọc vườn từ GardenCore, không giữ luật nào. Chỉ nạp khi máy vẽ được 3D. */
(function (root) {
    'use strict';
    var C = root.GardenCore, D = root.GardenData, M = root.GardenModels, ROOM = 64, TAU = 6.2832;
    /** Ba mùa: nắng, trời, cỏ, mực nước. */
    var MOOD = [
        { sun: 0xdfe9f2, power: .62, sky: 0xd3e6ee, land: 0x7f9c62, hemi: .72, grass: 0x7fbf55, soil: 0xa77a4e, water: -.02, river: 0x93b3a8, rain: 1 },
        { sun: 0xffe9c4, power: .95, sky: 0xdff1ff, land: 0x98a663, hemi: .6, grass: 0x9ac65a, soil: 0xc09062, water: -.27, river: 0x4fb0c6, rain: 0 },
        { sun: 0xffd89a, power: 1.12, sky: 0xffeed2, land: 0xb59d5e, hemi: .56, grass: 0xc9bf62, soil: 0xd6a873, water: -.3, river: 0x5cc4b8, rain: 0 },
    ];
    function lerp(a, b, t) { return a + (b - a) * t; }
    /** Màu viết theo mắt nhìn, đổi sang tuyến tính để tính sáng. */
    function ink(col, h) { return col.setHex(h).convertSRGBToLinear(); }
    function hash(x, y) { var n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); }

    root.Garden3D = function (canvas, light) {
        var gl = new THREE.WebGLRenderer({ canvas: canvas, antialias: !light, alpha: true, powerPreference: 'low-power' }); gl.outputEncoding = THREE.sRGBEncoding; gl.shadowMap.enabled = !light; gl.shadowMap.type = THREE.PCFSoftShadowMap; gl.shadowMap.autoUpdate = false;
        var scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(28, 1, .1, 120), hemi = new THREE.HemisphereLight(0xffffff, 0x889966, .6), sun = new THREE.DirectionalLight(0xffffff, 1); scene.add(hemi, sun, sun.target);
        sun.castShadow = !light; sun.shadow.mapSize.set(1536, 1536); sun.shadow.normalBias = .025; sun.shadow.bias = -.0006; sun.shadow.radius = 3;
        var paint = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), glow = new THREE.MeshBasicMaterial({ color: 0xffd98a }), glass = new THREE.MeshLambertMaterial({ color: 0x1b3a48 });
        var stage = new THREE.Group(); scene.add(stage); var kinds = {}, plot = null, garden = null, tiles = null, water = null, spin = .55, tilt = .86, dist = 1, W = 1, H = 1, time = 0, mood = {}, want = 0, night = 0, wantNight = 0, tone = new THREE.Color(), tone2 = new THREE.Color(), dummy = new THREE.Object3D(), spot = null, ghost = null, homes = [], windows = [], show = null, guests = 0, birth = {}, calm = root.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches, heat = '', shift = [0, 0], ticks = 0, slow = 0, calmed = 0, sharp = light ? 1 : 2;

        function kind(name) {
            if (kinds[name]) return kinds[name]; var g = M.make(name), k = kinds[name] = { n: 0 };
            ['body', 'bloom'].forEach(function (part) { if (!g[part]) return; var m = k[part] = new THREE.InstancedMesh(g[part], paint, ROOM); m.castShadow = name !== 'grass' && name !== 'tuft' && name !== 'mulch' && name !== 'path'; m.receiveShadow = true; m.frustumCulled = false; for (var i = 0; i < ROOM; i++) m.setColorAt(i, tone.setRGB(1, 1, 1)); m.count = 0; scene.add(m); });
            return k;
        }
        function mesh(shape, shadow) { var m = new THREE.Mesh(shape.done(), paint); m.castShadow = shadow !== false; m.receiveShadow = true; return m; }
        function pane(x, y, z, w, h, turn) { var m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), glass); m.position.set(x, y, z); m.rotation.y = turn || 0; stage.add(m); windows.push(m); }
        function X(x) { return x - plot.cols / 2 + .5; } function Z(y) { return y - plot.rows / 2 + .5; }
        function rects(sign) { var seen = {}, out = []; for (var y = 0; y < plot.rows; y++) for (var x = 0; x < plot.cols; x++) { if (plot.map[y][x] !== sign || seen[x + ',' + y]) continue; var w = 1, h = 1; while (C.ch(plot, x + w, y) === sign && !seen[(x + w) + ',' + y]) w++; for (;;) { var ok = true; for (var i = 0; i < w; i++) if (C.ch(plot, x + i, y + h) !== sign) ok = false; if (!ok) break; h++; } for (var a = 0; a < w; a++) for (var b = 0; b < h; b++) seen[(x + a) + ',' + (y + b)] = 1; out.push({ x: x, y: y, w: w, h: h }); } return out; }

        function house(r) {
            var h = M.hex, s = new M.Shape(), cx = X(r.x) + (r.w - 1) / 2, cz = Z(r.y) + (r.h - 1) / 2, w = r.w - .14, d = r.h - .14, wall = h(plot.look === 'school' ? 0xffd977 : plot.look === 'river' ? 0xc58a52 : 0xfff1d6), wall2 = h(plot.look === 'river' ? 0xe0ac72 : 0xffffff), tile = h(plot.look === 'river' ? 0xc9a254 : 0xe2603a), i, n;
            if (plot.look === 'alley') { var tall = 1.15 + hash(r.x, r.y) * .3; ['', 1, 2].slice(0, r.h).forEach(function (_q, j) { var hh = tall + (j % 2 ? .45 : 0), c = [0xffe0b8, 0xbfe3df, 0xf9c6c0][j % 3]; s.box(cx, 0, Z(r.y + j), .96, hh, .96, h(c), h(0xd98a5f)); s.box(cx, hh, Z(r.y + j), 1, .07, 1, h(0xffffff)); for (var f = 0; f < 2; f++) pane(cx - .485, .45 + f * .72, Z(r.y + j), .42, .36, -Math.PI / 2); }); }
            else if (plot.look === 'school') { d = r.h - .1; s.box(cx, 0, cz - .12, w, 1.5, d - .24, wall, wall2); s.box(cx, .74, cz + .3, w, .06, .36, wall2); s.box(cx, 0, cz + .3, w, .05, .36, h(0xe7d9c2)); for (i = 0; i <= r.w; i++) s.box(cx - w / 2 + .05 + i * (w - .1) / r.w, 0, cz + .44, .07, 1.5, .07, wall2); s.roof(cx, 1.5, cz + .03, w + .24, .52, d + .3, tile, wall); s.box(cx, 1.42, cz + .08, 1.1, .82, .95, wall, wall2); s.roof(cx, 2.24, cz + .08, 1.3, .3, 1.15, tile, wall2); for (i = 0; i < r.w; i++) for (n = 0; n < 2; n++) pane(cx - w / 2 + (i + .5) * w / r.w, .4 + n * .74, cz + .245, .46, .38); }
            else { var stilts = plot.look === 'river' ? .16 : .08; s.box(cx, 0, cz, w + .06, stilts, d + .06, h(0xcabfae), h(0xe9dfcd)); s.box(cx, stilts, cz, w - .1, .92, d - .1, wall, wall2); s.roof(cx, stilts + .92, cz, w + .34, .74, d + .42, tile, wall); for (i = 0; i < 6; i++) s.box(cx - w / 2 + .1 + i * (w - .2) / 5, stilts + .94 + .02, cz + d / 2 + .1, .035, .05, .1, h(0x9c3c22)); for (i = 0; i < r.w; i++) pane(cx + (i - (r.w - 1) / 2) * .95, stilts + .5, cz + d / 2 - .045, .4, .42); for (i = 0; i < r.h; i++) { pane(cx + w / 2 - .045, stilts + .5, cz + (i - (r.h - 1) / 2) * .95, .4, .42, Math.PI / 2); pane(cx - w / 2 + .045, stilts + .5, cz + (i - (r.h - 1) / 2) * .95, .4, .42, -Math.PI / 2); } }
            var m = mesh(s); stage.add(m); homes.push(m);
        }
        function build(p) {
            plot = p; while (stage.children.length) { var o = stage.children[0]; stage.remove(o); if (o.geometry) o.geometry.dispose(); } homes = []; windows = []; spin = p.look === 'alley' ? -.5 : .55;
            var h = M.hex, s = new M.Shape(), w = p.cols, d = p.rows, i, x, y;
            // Khay đất dày, mép dưới tròn, mấy lớp đất như lát bánh.
            s.box(0, -.62, 0, w + .16, .2, d + .16, h(0x6f4a30)); s.box(0, -.84, 0, w + .02, .24, d + .02, h(0x5b3b27)); stage.add(mesh(s, false));
            for (y = 0; y < d; y++) for (x = 0; x < w; x++) { var c = p.map[y][x], t = new M.Shape(), q = X(x), z = Z(y); if (c === 'D') { t.box(q, -.02, z, .9, .1, .9, h(0xd9cbb4), h(0xf2e8d6)); t.box(q, .08, z, .5, .02, .34, h(0xb8452f), h(0xd9614a)); stage.add(mesh(t)); } if (c === 'G') { var one = p.map[y][x - 1] !== 'G', last = p.map[y][x + 1] !== 'G'; t.box(q, -.02, z, .94, .05, .94, h(0xcfc4b2), h(0xe6dccb)); [one ? -.44 : 0, last ? .44 : 0].forEach(function (a) { if (!a) return; t.box(q + a, 0, z + .4, .12, .72, .12, h(0xe9b36a), h(0xffd99a)); t.ball(q + a, .78, z + .4, .08, .08, .08, h(0xe2603a), h(0xff8a5c), 5); }); stage.add(mesh(t)); } if (c === 'W') { t.box(q, 0, z, 1, p.look === 'alley' ? .62 : .66, .98, h(0xe9d8bd), h(0xc98f6c)); stage.add(mesh(t)); } }
            rects('H').forEach(house);
            var seats = new M.Shape(), pads = []; for (y = 0; y < d; y++) for (x = 0; x < w; x++) if (p.map[y][x] === 'p') pads.push([x, y]); var mid = pads[Math.floor(pads.length / 2)];
            if (mid) { seats.box(X(mid[0]) + .1, .3, Z(mid[1]), .5, .05, .34, h(0xb07a47), h(0xe0ac72)); [[-.12, -.12], [.32, -.12], [-.12, .12], [.32, .12]].forEach(function (a) { seats.box(X(mid[0]) + a[0], .02, Z(mid[1]) + a[1], .04, .28, .04, h(0x8a5a32)); }); seats.ball(X(mid[0]) + .1, .39, Z(mid[1]), .05, .05, .05, h(0x3b82c4), h(0xe8f4ff), 5); stage.add(mesh(seats)); }
            var chipAt = pads[0] || [1, 1], fox = new THREE.Mesh(M.make('chip').body, paint); fox.castShadow = fox.receiveShadow = true; fox.position.set(X(chipAt[0]), .02, Z(chipAt[1])); fox.rotation.y = .35; fox.scale.setScalar(.92); stage.add(fox); stage.fox = fox;
            // Ô đất
            if (tiles) { scene.remove(tiles); tiles.geometry.dispose(); } var tg = new THREE.BoxGeometry(.985, .5, .985); tiles = new THREE.InstancedMesh(tg, new THREE.MeshLambertMaterial(), w * d); tiles.receiveShadow = true; tiles.frustumCulled = false; scene.add(tiles);
            for (i = 0; i < w * d; i++) { x = i % w; y = Math.floor(i / w); dummy.position.set(X(x), high(x, y) - .25, Z(y)); dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix(); tiles.setMatrixAt(i, dummy.matrix); tiles.setColorAt(i, tone.setRGB(1, 1, 1)); }
            if (!water) { water = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshPhongMaterial({ transparent: true, opacity: .8, shininess: 90, specular: 0x99aaaa })); scene.add(water); } water.scale.set(w - .03, .5, d - .03);
            var span = Math.max(w, d) * .75; sun.shadow.camera.left = sun.shadow.camera.bottom = -span; sun.shadow.camera.right = sun.shadow.camera.top = span; sun.shadow.camera.updateProjectionMatrix(); aim();
        }
        function high(x, y) { var c = C.ch(plot, x, y); return c === '~' ? -.42 : c === '.' ? [0, -.055, -.11, -.18][+plot.low[y][x]] : 0; }
        function aim() { if (!plot) return; var need = Math.max(plot.cols * .8 + plot.rows * .32, 5), tan = Math.tan(cam.fov * Math.PI / 360), fitW = need * .66 / (tan * cam.aspect), fitH = (plot.rows * .43 + plot.cols * .2 + 1.05) / tan, r = Math.max(fitW, fitH) * dist; cam.position.set(Math.sin(spin) * Math.cos(tilt) * r, Math.sin(tilt) * r, Math.cos(spin) * Math.cos(tilt) * r); cam.position.y += .2; cam.lookAt(0, .32, 0); }
        function size() { W = canvas.clientWidth || 1; H = canvas.clientHeight || 1; gl.setPixelRatio(Math.min(root.devicePixelRatio || 1, sharp)); gl.setSize(W, H, false); cam.aspect = W / H; cam.setViewOffset(W, H, W * shift[0], H * shift[1], W, H); aim(); }

        /** Màu của một ô theo mùa, theo lớp bản đồ (nắng, ngập, mặn). */
        function tileTone(x, y, m) {
            var c = C.ch(plot, x, y), t = C.tile(garden, x, y), n = hash(x, y) * .1 - .05; if (c === '~') return ink(tone, 0x6d5a3c);
            if (c === 'p') ink(tone, (x + y) % 2 ? 0xe8b48c : 0xf3caa4); else if (c !== '.') ink(tone, 0xcdbfa8); else { (plot.look === 'sand' ? ink(tone, 0xe9d3a0) : tone.copy(m.cgrass)); tone.lerp(tone2.copy(m.csoil), .12 + t.dry * .14 + t.flood * .12); if (want === 2 && t.salt) tone.lerp(ink(tone2, 0xf2f1ea), t.salt * .16); }
            if (heat && c !== 'H' && c !== 'W') { var v = heat === 'sun' ? t.sun : heat === 'flood' ? t.flood : heat === 'salt' ? t.salt : t.dry, map = { sun: [0x4a5a8a, 0x8a94a8, 0xf0cf6a, 0xffb52e], flood: [0xe8e2cf, 0xa9d6e4, 0x5aa9d6, 0x2467b0], salt: [0xe8e2cf, 0xd9c2ea, 0xb588dd, 0x7a48b8], dry: [0x86c06a, 0xe6d07a, 0xe59a4c, 0xc2562f] }[heat]; tone.lerp(ink(tone2, map[v]), .86); }
            tone.offsetHSL(0, 0, n * .5); return tone;
        }
        function hot(h) { return h >= 80 ? 0 : Math.min(1, (80 - h) / 62); }
        function layout() {
            if (!garden) return; Object.keys(kinds).forEach(function (k) { kinds[k].n = 0; kinds[k].list = []; });
            for (var ty = 0; ty < plot.rows; ty++) for (var tx = 0; tx < plot.cols; tx++) if (C.ch(plot, tx, ty) === '.' && !C.cell(garden, tx, ty)) { var tk = kind('tuft'); tk.list = tk.list || []; tk.list.push({ x: X(tx) + (hash(tx, ty) - .5) * .3, y: high(tx, ty), z: Z(ty) + (hash(ty, tx) - .5) * .3, h: 100, id: 'tuft' + tx + ',' + ty, turn: hash(tx, ty) * TAU, s: .8 + hash(ty, tx) * .5 }); }
            C.each(garden, function (c, x, y, id) {
                var base = high(x, y), put = function (name, h, up, extra) { var k = kind(name); k.list = k.list || []; k.list.push({ x: X(x), y: base + (up || 0), z: Z(y), h: h, id: id + name, turn: extra ? 0 : hash(x, y) * TAU, s: (D.PLANTS[name] && D.PLANTS[name].group === 'tree' ? 1.24 : 1.1) + hash(y, x) * .12, plain: extra }); };
                if (c.m) put('mound', 100, 0, true); if (c.f && !(c.f === 'frame' && c.p)) put(c.f, 100, .005, true); if (c.u) put('mulch', 100, c.m ? .13 : 0, true); if (c.p) put(c.p, c.h, c.m ? .12 : c.f === 'pond' ? .02 : 0, !!c.f);
            });
            Object.keys(kinds).forEach(function (name) { var k = kinds[name], a = D.PLANTS[name]; k.on = !a || show === null || !!a.bloom[show] || name === 'paper'; ['body', 'bloom'].forEach(function (p) { if (k[p]) k[p].count = k.list ? k.list.length : 0; }); });
            pose(true); gl.shadowMap.needsUpdate = true;
        }
        function pose(all) {
            var sway = calm ? 0 : 1, gust = 1 + (mood.rain || 0) * 1.3;
            Object.keys(kinds).forEach(function (name) {
                var k = kinds[name]; if (!k.list || !k.list.length) return; var a = D.PLANTS[name], tall = a && a.group === 'tree' ? 1 : .6;
                k.list.forEach(function (i, n) {
                    if (birth[i.id] === undefined) birth[i.id] = time; if (!all && !a && time - birth[i.id] > .7) return; var age = Math.min(1, (time - birth[i.id]) / .55), pop = calm || age >= 1 ? 1 : 1 + Math.pow(2, -9 * age) * Math.sin((age * 9 - .75) * 2.09) * -1, dry = a ? hot(i.h) : 0, w = a ? Math.sin(time * 1.3 + i.x * 1.7 + i.z) * .022 * tall * sway * gust : 0;
                    if (age < 1 && !calm) pop = Math.max(.02, pop); dummy.position.set(i.x, i.y, i.z); dummy.rotation.set(w * .7 + dry * .1, i.turn, w + dry * .13); dummy.scale.set(i.s * pop * (1 - dry * .1), i.s * pop * (1 - dry * .24), i.s * pop * (1 - dry * .1)); if (i.plain) dummy.scale.set(pop, pop * (1 - dry * .12), pop); dummy.updateMatrix();
                    k.body.setMatrixAt(n, dummy.matrix); if (k.bloom) { if (!k.on || a && i.h < C.FINE) dummy.scale.setScalar(.0001), dummy.updateMatrix(); k.bloom.setMatrixAt(n, dummy.matrix); }
                    if (all) { k.body.setColorAt(n, tone.setRGB(1 + dry * .75, 1 - dry * .16, 1 - dry * .42)); }
                });
                k.body.instanceMatrix.needsUpdate = true; if (all) k.body.instanceColor.needsUpdate = true; if (k.bloom) k.bloom.instanceMatrix.needsUpdate = true;
            });
        }

        // Mưa
        var drops = 420, rp = new Float32Array(drops * 6), rs = new Float32Array(drops), rain = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0xeaf6ff, transparent: true, opacity: 0 })); rain.geometry.setAttribute('position', new THREE.BufferAttribute(rp, 3)); rain.frustumCulled = false; scene.add(rain);
        for (var i = 0; i < drops; i++) { rs[i] = hash(i, 3); rp[i * 6] = rp[i * 6 + 3] = (hash(i, 1) - .5) * 9; rp[i * 6 + 2] = rp[i * 6 + 5] = (hash(i, 2) - .5) * 9; }
        // Khách của vườn: ong và bướm ban ngày, dơi ban đêm bên cây bần.
        var BUGS = 14, bees = new THREE.InstancedMesh(M.make('bee').body, paint, BUGS), wings = new THREE.InstancedMesh(M.make('wings').body, new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, emissive: 0x222222 }), BUGS * 2); bees.frustumCulled = wings.frustumCulled = false; [0xff8fc4, 0xffc93d, 0x7fb8ff, 0xffffff].forEach(function (c, n, all) { for (var i = n; i < BUGS * 2; i += all.length) wings.setColorAt(i, ink(tone, i < BUGS ? 0xeaf6ff : c)); }); scene.add(bees, wings);
        function fly(dt) {
            var spots = []; if (garden) C.each(garden, function (c, x, y) { if (c.p && c.h >= C.FINE && (show === null ? Math.max.apply(null, D.PLANTS[c.p].bloom) : D.PLANTS[c.p].bloom[show])) spots.push([X(x), D.PLANTS[c.p].group === 'tree' ? 1.35 : .65, Z(y), c.p]); });
            var n = spots.length ? Math.min(BUGS, guests) : 0; bees.count = 0; wings.count = 0;
            for (var i = 0; i < n; i++) { var s = spots[i % spots.length], t = time * (.5 + hash(i, 5) * .4) + i * 9, r = .32 + hash(i, 7) * .3, x = s[0] + Math.sin(t) * r, y = s[1] + Math.sin(t * 2.3) * .16 + (i % 2 ? 0 : .12), z = s[2] + Math.cos(t * .8) * r, turn = Math.atan2(Math.cos(t), -Math.sin(t * .8) * .8), bat = night > .5; if (bat && s[3] !== 'mangrove') continue; dummy.position.set(x, y + (bat ? .3 : 0), z); dummy.rotation.set(0, turn, 0); dummy.scale.setScalar(i % 2 ? 1 : 1.35); if (i % 2 && !bat) { dummy.updateMatrix(); bees.setMatrixAt(bees.count++, dummy.matrix); } dummy.scale.x = (.35 + Math.abs(Math.sin(time * (bat ? 11 : i % 2 ? 40 : 13) + i)) * .9) * (bat ? 2.6 : i % 2 ? .75 : 1.5); dummy.scale.z = bat ? 1.6 : i % 2 ? .75 : 1.4; dummy.updateMatrix(); wings.setMatrixAt(wings.count, dummy.matrix); wings.setColorAt(wings.count++, ink(tone, bat ? 0x3b2f4a : i % 2 ? 0xeaf6ff : [0xff8fc4, 0xffc93d, 0x7fb8ff, 0xff9a5c][(i >> 1) % 4])); }
            bees.instanceMatrix.needsUpdate = wings.instanceMatrix.needsUpdate = true; wings.instanceColor.needsUpdate = true;
        }
        // Khung chọn ô
        spot = new THREE.Mesh(new THREE.RingGeometry(.6, .7, 4, 1), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .95, side: THREE.DoubleSide, depthTest: false })); spot.rotation.set(-Math.PI / 2, 0, 0); spot.geometry.rotateZ(Math.PI / 4); spot.visible = false; spot.renderOrder = 5; scene.add(spot);
        // Mây
        var cloud = new M.Shape(); [[0, 0, 0, .5], [.5, -.05, .1, .36], [-.5, -.06, 0, .34], [.1, .18, .1, .34]].forEach(function (c) { cloud.ball(c[0], c[1], c[2], c[3], c[3] * .62, c[3] * .8, M.hex(0xdfe9f2), M.hex(0xffffff), 6); }); var cg = cloud.done(), clouds = [0, 1, 2].map(function (i) { var m = new THREE.Mesh(cg, new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: .92, emissive: 0x333333 })); m.scale.setScalar(.7 + i * .16); scene.add(m); return m; });

        function blend(dt) {
            var a = MOOD[want], k = mood.power === undefined ? 1 : Math.min(1, dt * 2.2), was = night; night = lerp(night, wantNight, mood.power === undefined ? 1 : Math.min(1, dt * 3));
            ['power', 'hemi', 'water', 'rain'].forEach(function (p) { mood[p] = mood[p] === undefined ? a[p] : lerp(mood[p], a[p], k); }); ['sun', 'sky', 'land', 'grass', 'soil', 'river'].forEach(function (p) { if (!mood['c' + p]) mood['c' + p] = ink(new THREE.Color(), a[p]); mood['c' + p].lerp(ink(tone, a[p]), k); });
            sun.color.copy(mood.csun).lerp(ink(tone, 0x8fa8ff), night); sun.intensity = lerp(mood.power, .34, night); hemi.color.copy(mood.csky).lerp(ink(tone, 0x5a6bb0), night); hemi.groundColor.copy(mood.cland).lerp(ink(tone, 0x26305a), night); hemi.intensity = lerp(mood.hemi, .5, night);
            sun.position.set(-5.2, 8.5, 5.2); windows.forEach(function (w) { w.material = night > .5 ? glow : glass; }); if (plot && tiles && (ticks % 5 === 0 || heat !== blend.heat)) { blend.heat = heat; for (var i = 0; i < plot.cols * plot.rows; i++) tiles.setColorAt(i, tileTone(i % plot.cols, Math.floor(i / plot.cols), mood)); tiles.instanceColor.needsUpdate = true; }
            var top = mood.water + (calm ? 0 : Math.sin(time * 1.1) * .008); water.position.y = top - .25; water.material.color.copy(mood.criver).lerp(ink(tone, 0x223a66), night * .7); water.visible = !!plot && (!!plot.salt || top > -.17 && /[1-3]/.test(plot.low.join('')));
            rain.material.opacity = mood.rain * .55; rain.visible = mood.rain > .05; if (rain.visible) { for (i = 0; i < drops; i++) { var y = 4.6 - ((time * 6.5 + rs[i] * 5) % 5); rp[i * 6 + 1] = y; rp[i * 6 + 4] = y - .22; rp[i * 6 + 3] = rp[i * 6] - .03; } rain.geometry.attributes.position.needsUpdate = true; }
            clouds.forEach(function (c, i) { var r = (plot ? plot.cols : 7) * .5; c.position.set(((time * .12 + i * 3.4) % 10) - 5, 2.9 + i * .25, -r + i * 1.1); c.visible = mood.rain > .3 || i === 1; c.material.color.setScalar(lerp(lerp(1, .68, mood.rain), .4, night)); });
            if (stage.fox && !calm) { stage.fox.scale.y = .92 + Math.sin(time * 2.4) * .012; stage.fox.rotation.z = Math.sin(time * .9) * .03; }
        }
        var ray = new THREE.Raycaster(), flat = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hit = new THREE.Vector3(), eye = new THREE.Vector2();
        return {
            size: size,
            set: function (g) { if (!plot || !garden || garden.key !== g.key) { garden = g; birth = {}; build(C.plotOf(g.key)); mood.power = undefined; } garden = g; layout(); },
            /** season: mùa đang hiện; bloom: mùa hoa hay null là mọi loài đều có hoa. */
            season: function (s, bloom) { want = s; show = bloom === undefined ? s : bloom; if (garden) layout(); }, night: function (on) { wantNight = on ? 1 : 0; }, heat: function (k) { heat = k || ''; }, guests: function (n) { guests = n; },
            turn: function (a, b) { spin += a; tilt = Math.max(.42, Math.min(1.35, tilt + (b || 0))); aim(); }, zoom: function (k) { dist = Math.max(.5, Math.min(1.5, dist * k)); aim(); }, home: function () { spin = plot && plot.look === 'alley' ? -.5 : .55; tilt = .86; dist = 1; aim(); }, /** Dời khung hình (phần bề ngang, phần bề cao) để vườn không nằm sau bảng. */
            shift: function (x, y) { if (x === shift[0] && y === shift[1]) return; shift = [x, y]; size(); }, angle: function () { return spin; },
            pick: function (px, py) { eye.set(px / W * 2 - 1, 1 - py / H * 2); ray.setFromCamera(eye, cam); if (!ray.ray.intersectPlane(flat, hit)) return null; var x = Math.floor(hit.x + plot.cols / 2), y = Math.floor(hit.z + plot.rows / 2); return x >= 0 && y >= 0 && x < plot.cols && y < plot.rows ? [x, y] : null; },
            where: function (x, y, up) { hit.set(X(x), up || 0, Z(y)).project(cam); return [(hit.x + 1) / 2 * W, (1 - hit.y) / 2 * H]; },
            mark: function (at, color) { spot.visible = !!at; if (at) { spot.position.set(X(at[0]), high(at[0], at[1]) + .035, Z(at[1])); spot.material.color.setHex(color || 0xffffff); } },
            /** real: thời gian thật của khung hình trước. Chậm lâu thì bớt nét, rồi bớt vẽ lại bóng. */
            frame: function (dt, real) {
                time += dt; ticks++; if (real) { slow = slow * .95 + (real > .036 ? .05 : 0); if (slow > .75 && calmed < 2) { calmed++; slow = 0; sharp = calmed === 1 ? 1.25 : 1; size(); } }
                blend(dt); pose(false); fly(dt); if (ticks % (calmed ? 12 : 3) === 0) gl.shadowMap.needsUpdate = true; if (spot.visible) spot.scale.setScalar(1 + Math.sin(time * 5) * .03); gl.render(scene, cam); },
            fox: function () { return stage.fox; }, stats: function () { return gl.info.render; }, camera: cam, scene: scene, gl: gl, high: high,
        };
    };
})(this);
