/**
 * Chip Tô Rừng · the materials chapter "Phủ chất liệu" (docs/nghiep-vu/68-phu-chat-lieu.md). Game9K's own code.
 *
 * Loaded only when the chapter opens, so the first load of the game stays as it was. Every area with a
 * dot takes one material (wood, stone, leaf, water, grass, snow); its dot shows the material's sign
 * (a drop for water, a leaf for leaf...). Each part of the animal has a material, and the seams between
 * two materials are lines of the picture, so an area never holds two materials. When every dot is
 * covered the animal appears as stained glass of several materials.
 *
 * Textures come from the shared code textures (procedural-textures.js, doc 66) as canvases turned into
 * patterns; with ?tex=off, or before they are drawn, each material is a flat colour.
 */
(function (root) {
    'use strict';
    var C = root.ForestCore || (typeof require === 'function' ? require('./forest-reveal-core.js') : null);
    var Shapes = root.AnimalShapes || (typeof require === 'function' ? require('./animal-shapes.js') : null);

    // ─── Materials ───────────────────────────────────────────────────────────
    // tex: the shared texture; flat: its colour when textures are off; deep: its sign and orb shade;
    // tile: board units one texture tile covers.
    var MATS = [
        { id: 'wood', code: 'w', tex: 'wood', vi: 'Gỗ', en: 'Wood', flat: '#b98250', deep: '#6b4022', tile: 30 },
        { id: 'stone', code: 's', tex: 'stone', vi: 'Đá', en: 'Stone', flat: '#97928b', deep: '#4f4b46', tile: 24 },
        { id: 'leaf', code: 'l', tex: 'leaf', vi: 'Lá', en: 'Leaf', flat: '#4f9b3f', deep: '#245f1f', tile: 22 },
        { id: 'water', code: 'a', tex: 'water', vi: 'Nước', en: 'Water', flat: '#3f92d2', deep: '#174f86', tile: 30 },
        { id: 'grass', code: 'g', tex: 'grass', vi: 'Cỏ', en: 'Grass', flat: '#a6c64e', deep: '#56781a', tile: 20, colors: ['#5f7f1c', '#86a92e', '#b5cf52', '#e2ea96'] },
        { id: 'snow', code: 'n', tex: 'snow', vi: 'Tuyết', en: 'Snow', flat: '#e8eff8', deep: '#5d7aa3', tile: 26 },
    ];
    function matIndex(code) { for (var i = 0; i < MATS.length; i++) if (MATS[i].code === code || MATS[i].id === code) return i; return -1; }

    // ─── The pictures ────────────────────────────────────────────────────────
    // mats: one letter per part of the animal (animal-shapes.js), '-' where the part is a hole, like `paint`.
    // fact: one checked sentence about a material of the animal's home [vi, en].
    var ART = {
        chip: { mats: 'wnwssnnnnssssw---s-', mat: 'snow',
            fact: ['Tuyết mới rơi phần lớn là không khí kẹt giữa các tinh thể băng, nên giữ nhiệt rất tốt: dưới lớp tuyết dày, mặt đất ấm hơn nhiều so với gió lạnh bên trên.',
                'Fresh snow is mostly air trapped between ice crystals, so it keeps heat in: under deep snow the ground stays much warmer than the cold wind above.'] },
        squirrel: { mats: 'wwwllws-', mat: 'leaf',
            fact: ['Lá cây có màu xanh vì chất diệp lục hấp thụ nhiều ánh sáng đỏ và xanh lam để quang hợp, còn ánh sáng xanh lục bị hắt lại.',
                'Leaves look green because chlorophyll absorbs mostly red and blue light for photosynthesis and reflects the green.'] },
        bear: { mats: 'wwsssssn-s-', mat: 'wood',
            fact: ['Ở nơi có mùa rõ rệt, mỗi năm thân cây lớn thêm một lớp gỗ; cắt ngang thân sẽ thấy các vòng năm, đếm vòng là biết tuổi cây.',
                'Where the seasons are distinct, a trunk adds one layer of wood a year; a cut trunk shows these growth rings, and counting them gives the tree\u2019s age.'] },
        horse: { mats: 'wwwggssssg-', mat: 'grass',
            fact: ['Cỏ mọc lên từ phần gốc sát mặt đất chứ không phải từ ngọn, nên bị ngựa gặm hay bị cắt vẫn mọc lại.',
                'Grass grows from near its base, not from the tip, so it grows back after horses graze it or it is mown.'] },
        turtle: { mats: 'sggggaa-a----', mat: 'stone',
            fact: ['Sỏi dưới lòng sông tròn và nhẵn vì dòng nước cuốn chúng va vào nhau và cọ với cát suốt nhiều năm.',
                'River pebbles are round and smooth because flowing water knocks them together and rubs them with sand for many years.'] },
        seal: { mats: 'saaa-n', mat: 'water',
            fact: ['Nước nở ra khoảng 9% khi đóng băng, nên băng nhẹ hơn nước và nổi lên; nhiều loài hải cẩu lên tảng băng trôi để nghỉ.',
                'Water expands by about 9% when it freezes, so ice is lighter than water and floats; many seals haul out onto floating ice to rest.'] },
    };
    function art(level) { return ART[level.animal]; }

    /** The material of every solid part, in the order of shape.painted. */
    function partMats(level) {
        var a = C.animal(level.animal), m = art(level).mats, out = [];
        for (var i = 0; i < a.parts.length; i++) if (a.parts[i][0].charAt(0) !== '-') out.push(matIndex(m.charAt(i)));
        return out;
    }
    /** The material at a point of the page (board units), or -1 outside the animal: the last part painted there. */
    function matAt(shape, pm, x, y) {
        if (!Shapes.contains(shape, x, y)) return -1;
        for (var k = shape.painted.length - 1; k >= 0; k--) {
            var p = shape.painted[k];
            for (var j = 0; j < p.polys.length; j++) if (Shapes.inPoly(p.polys[j], x, y)) return pm[k];
        }
        return pm[0];
    }

    /**
     * Seams: the stretches of each part's outline where the material changes from one side to the other.
     * Each stretch goes on a little at both ends, so it meets the animal's outline with no gap.
     */
    function seams(level) {
        var shape = C.place(level), pm = partMats(level), out = [], STEP = 0.4, EPS = 0.45, MORE = 0.6;
        function close(run) {
            if (run.length < 4) return;
            var n = run.length, ax = run[0] - run[2], ay = run[1] - run[3], bx = run[n - 2] - run[n - 4], by = run[n - 1] - run[n - 3];
            var la = Math.hypot(ax, ay) || 1, lb = Math.hypot(bx, by) || 1;
            var p = [run[0] + ax / la * MORE, run[1] + ay / la * MORE].concat(run, [run[n - 2] + bx / lb * MORE, run[n - 1] + by / lb * MORE]);
            out.push({ p: p.map(function (v) { return Math.round(v * 1000) / 1000; }), closed: false, seam: true });
        }
        shape.painted.forEach(function (part) {
            part.polys.forEach(function (poly) {
                var run = [];
                for (var i = 0; i < poly.length; i++) {
                    var a = poly[i], b = poly[(i + 1) % poly.length], dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy);
                    if (!len) continue;
                    var nx = dy / len * EPS, ny = -dx / len * EPS, steps = Math.max(1, Math.ceil(len / STEP));
                    for (var s = 0; s < steps; s++) {
                        var x = a[0] + dx * s / steps, y = a[1] + dy * s / steps;
                        var m1 = matAt(shape, pm, x + nx, y + ny), m2 = matAt(shape, pm, x - nx, y - ny);
                        if (m1 >= 0 && m2 >= 0 && m1 !== m2) run.push(x, y);
                        else { close(run); run = []; }
                    }
                }
                close(run);
            });
        });
        return out;
    }

    /** A picture of the chapter: the board with its seams, and the material of every area. */
    function build(level) {
        var pic = C.build(level, seams(level)), pm = partMats(level), s = 100 / C.N;
        pic.mats = pic.regions.map(function (rg) {
            var p = rg.dot || [rg.cx, rg.cy], m = matAt(pic.shape, pm, p[0] * s, p[1] * s);
            return m < 0 ? pm[0] : m;
        });
        pic.used = MATS.map(function (_, i) { return pic.regions.some(function (rg) { return rg.need && pic.mats[rg.id] === i; }); });
        return pic;
    }

    // ─── Drawing ─────────────────────────────────────────────────────────────
    function rgb(hex) { return [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)]; }

    /** A material's sign on a dot: a badge of its colour with a small white drawing (wood rings, a pebble, a leaf, a drop, blades, a flake). */
    function drawIcon(ctx, mi, x, y, r, ring) {
        var m = MATS[mi], light = m.id === 'snow';
        ctx.save();
        ctx.beginPath(); ctx.arc(x, y, r + 1.4, 0, 7); ctx.fillStyle = ring || '#fffaf0'; ctx.fill();
        ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = light ? '#ffffff' : m.flat; ctx.fill();
        ctx.lineWidth = Math.max(1, r * 0.16); ctx.strokeStyle = m.deep; ctx.stroke();
        var g = light ? m.deep : '#ffffff', u = r * 0.62;
        ctx.strokeStyle = g; ctx.fillStyle = g; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = Math.max(1, r * 0.17);
        ctx.translate(x, y);
        ctx.beginPath();
        if (m.id === 'wood') {
            ctx.arc(0, 0, u, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, u * 0.45, 0, 7); ctx.stroke();
        } else if (m.id === 'stone') {
            ctx.moveTo(-u, u * 0.35); ctx.quadraticCurveTo(-u * 0.9, -u * 0.6, -u * 0.1, -u * 0.7); ctx.quadraticCurveTo(u, -u * 0.6, u, u * 0.25);
            ctx.quadraticCurveTo(u * 0.8, u * 0.75, 0, u * 0.7); ctx.quadraticCurveTo(-u * 0.8, u * 0.75, -u, u * 0.35); ctx.fill();
        } else if (m.id === 'leaf') {
            ctx.rotate(-0.7);
            ctx.moveTo(0, -u * 1.05); ctx.quadraticCurveTo(u * 0.95, 0, 0, u * 1.05); ctx.quadraticCurveTo(-u * 0.95, 0, 0, -u * 1.05); ctx.fill();
            ctx.beginPath(); ctx.moveTo(0, -u * 0.6); ctx.lineTo(0, u * 0.8); ctx.strokeStyle = m.flat; ctx.lineWidth = Math.max(0.8, r * 0.1); ctx.stroke();
        } else if (m.id === 'water') {
            ctx.moveTo(0, -u * 1.1); ctx.bezierCurveTo(u * 0.35, -u * 0.5, u * 0.85, 0, u * 0.8, u * 0.35);
            ctx.arc(0, u * 0.35, u * 0.8, 0, Math.PI); ctx.bezierCurveTo(-u * 0.85, 0, -u * 0.35, -u * 0.5, 0, -u * 1.1); ctx.fill();
        } else if (m.id === 'grass') {
            ctx.moveTo(-u * 0.75, u * 0.8); ctx.quadraticCurveTo(-u * 0.6, 0, -u * 0.95, -u * 0.6);
            ctx.moveTo(0, u * 0.8); ctx.lineTo(0, -u * 0.95);
            ctx.moveTo(u * 0.75, u * 0.8); ctx.quadraticCurveTo(u * 0.6, 0, u * 0.95, -u * 0.6); ctx.stroke();
        } else { // snow
            for (var i = 0; i < 3; i++) { var a = i * Math.PI / 3; ctx.moveTo(Math.cos(a) * u, Math.sin(a) * u); ctx.lineTo(-Math.cos(a) * u, -Math.sin(a) * u); }
            ctx.stroke();
        }
        ctx.restore();
    }

    /**
     * The animal as stained glass of materials: every part filled with its material (opts.fill(mi, k)
     * gives a pattern or a colour), the pattern and the seams as dark lead lines, a soft shine, eyes and
     * other holes left as paper. In a size x size square, or in place on the page when opts.page is set.
     */
    function drawAnimal(ctx, level, size, opts) {
        opts = opts || {};
        var shape = C.place(level), ch = C.chapter(level.chapter), b = shape.box, pm = partMats(level), k, ox, oy;
        if (opts.page) { k = opts.scale; ox = 0; oy = 0; }
        else {
            k = size * 0.86 / Math.max(b[2] - b[0], b[3] - b[1]);
            ox = size / 2 - (b[0] + b[2]) / 2 * k; oy = size / 2 - (b[1] + b[3]) / 2 * k;
        }
        function trace(polys) {
            ctx.beginPath();
            polys.forEach(function (poly) { poly.forEach(function (q, i) { ctx[i ? 'lineTo' : 'moveTo'](ox + q[0] * k, oy + q[1] * k); }); ctx.closePath(); });
        }
        function stroke(l) {
            ctx.beginPath();
            for (var j = 0; j < l.p.length; j += 2) ctx[j ? 'lineTo' : 'moveTo'](ox + l.p[j] * k, oy + l.p[j + 1] * k);
            if (l.closed) ctx.closePath();
            ctx.stroke();
        }
        var fill = opts.fill || function (mi) { return MATS[mi].flat; };
        ctx.save();
        ctx.translate(ox, oy); // patterns line up with the board: their origin is the page's corner
        ox = 0; oy = 0;
        ctx.save();
        trace(shape.solid); ctx.clip('nonzero');
        shape.painted.forEach(function (part, i) { ctx.fillStyle = fill(pm[i], k); trace(part.polys); ctx.fill('nonzero'); });
        // A soft shine across the glass.
        var g = ctx.createLinearGradient(b[0] * k, b[1] * k, b[2] * k, b[3] * k);
        g.addColorStop(0, 'rgba(255,255,255,0.22)'); g.addColorStop(0.45, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,0.10)');
        ctx.fillStyle = g; ctx.fillRect(b[0] * k - 2, b[1] * k - 2, (b[2] - b[0]) * k + 4, (b[3] - b[1]) * k + 4);
        ctx.strokeStyle = opts.lead || ch.ink; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.lineWidth = Math.max(0.7, C.LINE * k * (opts.page ? 1.15 : 1));
        C.pattern(C.motif(level), level.seed).forEach(stroke);
        seams(level).forEach(stroke);
        ctx.restore();
        if (shape.holes.length) { ctx.fillStyle = opts.paper || ch.paper; trace(shape.holes); ctx.fill('nonzero'); }
        ctx.strokeStyle = opts.lead || ch.ink; ctx.lineJoin = 'round'; ctx.lineWidth = Math.max(1, C.LINE * k * 1.6);
        trace(shape.solid); ctx.stroke();
        if (shape.holes.length) { ctx.lineWidth = Math.max(0.7, C.LINE * k); trace(shape.holes); ctx.stroke(); }
        ctx.restore();
    }

    /** A material orb for the bar: a small sphere of its texture (or colour), lit from the top left. */
    function drawOrb(cv, mi, fill) {
        var c = cv.getContext('2d'), w = cv.width, r = w / 2 - 2;
        c.clearRect(0, 0, w, w);
        c.save();
        c.beginPath(); c.arc(w / 2, w / 2, r, 0, 7); c.clip();
        c.fillStyle = fill ? fill(mi, w / 30) : MATS[mi].flat; c.fillRect(0, 0, w, w);
        var g = c.createRadialGradient(w * 0.34, w * 0.3, r * 0.1, w / 2, w / 2, r * 1.05);
        g.addColorStop(0, 'rgba(255,255,255,0.55)'); g.addColorStop(0.35, 'rgba(255,255,255,0.05)'); g.addColorStop(0.8, 'rgba(0,0,0,0.12)'); g.addColorStop(1, 'rgba(0,0,0,0.35)');
        c.fillStyle = g; c.fillRect(0, 0, w, w);
        c.restore();
        c.beginPath(); c.arc(w / 2, w / 2, r, 0, 7); c.lineWidth = 2; c.strokeStyle = MATS[mi].deep; c.stroke();
        drawIcon(c, mi, w * 0.76, w * 0.76, w * 0.17, 'rgba(255,250,240,.95)');
    }

    // ─── Textures (browser only) ─────────────────────────────────────────────
    var tex = {}, texWanted = false;
    /** Is the shared texture code allowed here? Respects ?tex=off and the saved choice, before loading anything. */
    function texAllowed() {
        try {
            if (/[?&]tex=(off|0)\b/.test(location.search)) return false;
            if (/[?&]tex=on\b/.test(location.search)) return true;
            return localStorage.getItem('g9k-tex') !== 'off';
        } catch (e) { return true; }
    }
    /** Loads procedural-textures.js once (only now, when the chapter opens) and draws the textures of the given materials. */
    function loadTextures(list, done) {
        if (typeof document === 'undefined' || !texAllowed()) return;
        function go() {
            var T = root.G9KTex;
            if (!T || !T.enabled() || !T.canvas) return;
            var size = T.pickSize(512); // 256 on phones and slow machines
            list.forEach(function (mi) {
                if (tex[mi]) return;
                var m = MATS[mi];
                tex[mi] = { pending: true };
                T.canvas(m.tex, { size: size, seed: 11 + mi, colors: m.colors }).then(function (cv) {
                    tex[mi] = cv ? { cv: cv, size: cv.width, pat: null } : { off: true };
                    if (cv && done) done(mi);
                });
            });
        }
        if (root.G9KTex) return go();
        if (texWanted) { texWanted.push(go); return; }
        texWanted = [go];
        var s = document.createElement('script');
        s.src = 'procedural-textures.js';
        s.onload = function () { var q = texWanted; texWanted = true; q.forEach(function (f) { f(); }); };
        document.head.appendChild(s);
    }
    /** A fill for a material: its texture as a pattern scaled to `k` CSS px per board unit, or its flat colour. */
    function fillFor(ctx) {
        return function (mi, k) {
            var t = tex[mi], m = MATS[mi];
            if (!t || !t.cv) return m.flat;
            if (!t.pat) t.pat = ctx.createPattern(t.cv, 'repeat');
            if (!t.pat || !t.pat.setTransform || typeof DOMMatrix === 'undefined') return m.flat;
            var sc = m.tile * k / t.size;
            t.pat.setTransform(new DOMMatrix([sc, 0, 0, sc, 0, 0]));
            return t.pat;
        };
    }
    function hasTexture(mi) { return !!(tex[mi] && tex[mi].cv); }


    // ─── The screen of the chapter (browser only) ────────────────────────────
    var CSS =
        '.orbs { display: flex; gap: 8px; justify-content: center; width: min(100% - 4px, var(--bw, 100%)); padding: 2px 0 0; }' +
        '.orbs[hidden], .mat-on .strip { display: none; }' +
        '.mat-on .coach { min-height: 42px; } /* two lines, so a new hint never moves the board */' +
        '.orb { position: relative; flex: 0 1 88px; min-width: 64px; min-height: 66px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1px; padding: 4px 2px 3px; border-radius: 16px; background: var(--card); border: 1px solid var(--line); box-shadow: 0 3px 0 rgba(31, 77, 58, .12); font-size: 14px; font-weight: 700; color: var(--ink); transition: transform .12s, background-color .2s; }' +
        '.orb canvas { width: 42px; height: 42px; }' +
        '.orb b { position: absolute; top: 2px; inset-inline-end: 7px; font-size: 14px; color: var(--soft); }' +
        '.orb.on { outline: 3px solid var(--accent); outline-offset: -2px; transform: translateY(-3px); background: #fff3d6; }' +
        '.orb.done { opacity: .5; }' +
        '.orb.flash { animation: orbflash .45s 2; }' +
        '@keyframes orbflash { 50% { transform: translateY(-6px) scale(1.08); box-shadow: 0 0 0 4px var(--accent); } }' +
        '.fact.mat { align-items: flex-start; }' +
        '.fact .mf { display: flex; gap: 8px; align-items: flex-start; font-size: 14px; padding: 6px 8px; border-radius: 12px; background: color-mix(in srgb, var(--tint) 60%, #fff); }' +
        '.fact .mf canvas { width: 40px; height: 40px; box-shadow: none; border-radius: 50%; flex: none; }' +
        '.fact .mf i { display: block; font-style: normal; font-weight: 800; color: var(--ink); }';
    /**
     * The chapter's part of the screen, given the hooks of forest-reveal.js (G): the material orbs under
     * the board, one fill layer per material covered by its texture, the material fact on the card.
     */
    function ui(G) {
        var T = G.T, el = null, layers = null, layerCv = document.createElement('canvas'), tmpCv = document.createElement('canvas'), layerDirty = true;
        var st = document.createElement('style');
        st.textContent = CSS;
        document.head.appendChild(st);
        var U = { sel: 0 };
        function mats() { return G.pic.mats; }
        function on() { return !!(G.level && G.level.chapter === 'materials' && G.pic && G.pic.mats); }
        function leftOf(mi) {
            var n = 0, m = mats(), f = G.filled;
            G.pic.regions.forEach(function (rg) { if (rg.need && !f[rg.id] && m[rg.id] === mi) n++; });
            return n;
        }
        /** A new picture: returns true when the orbs appeared or went, so the board is laid out again. */
        U.start = function () {
            if (!el) {
                el = document.createElement('div'); el.className = 'orbs'; el.id = 'orbs'; el.hidden = true;
                var strip = document.getElementById('strip');
                strip.parentNode.insertBefore(el, strip);
            }
            var had = !el.hidden;
            layers = null; layerDirty = true;
            if (on()) {
                var m = mats(), N = C.N, NH = C.NH;
                layers = MATS.map(function (_, i) {
                    if (!G.pic.regions.some(function (rg) { return rg.inside && m[rg.id] === i; })) return null;
                    var cv = document.createElement('canvas'); cv.width = N; cv.height = NH;
                    var cx = cv.getContext('2d');
                    return { cv: cv, cx: cx, img: cx.createImageData(N, NH), box: null, any: false };
                });
                U.sel = G.pic.used.indexOf(true);
                loadTextures(MATS.map(function (_, i) { return layers[i] ? i : -1; }).filter(function (i) { return i >= 0; }), function () {
                    if (!on()) return;
                    layerDirty = true; U.orbs(); G.redraw();
                });
            }
            U.orbs();
            return had !== on();
        };
        U.layer = function (mi) { return layers[mi]; };
        U.touched = function (L, b) {
            L.box = L.box ? [Math.min(L.box[0], b[0]), Math.min(L.box[1], b[1]), Math.max(L.box[2], b[2]), Math.max(L.box[3], b[3])] : b.slice();
            L.any = true; layerDirty = true;
        };
        /** Every material's coloured areas, covered by its texture (or its colour), drawn at the board's resolution. */
        U.draw = function (ctx, B, BH) {
            var w = G.board.width, h = G.board.height;
            if (layerCv.width !== w || layerCv.height !== h) { layerCv.width = tmpCv.width = w; layerCv.height = tmpCv.height = h; layerDirty = true; }
            if (layerDirty) {
                var lc = layerCv.getContext('2d'), tc = tmpCv.getContext('2d'), fill = fillFor(tc);
                lc.clearRect(0, 0, w, h);
                layers.forEach(function (L, mi) {
                    if (!L) return;
                    if (L.box) { L.cx.putImageData(L.img, 0, 0, L.box[0], L.box[1], L.box[2] - L.box[0] + 1, L.box[3] - L.box[1] + 1); L.box = null; }
                    if (!L.any) return;
                    tc.globalCompositeOperation = 'source-over'; tc.clearRect(0, 0, w, h);
                    tc.fillStyle = fill(mi, w / 100); tc.fillRect(0, 0, w, h);
                    tc.globalCompositeOperation = 'destination-in'; tc.imageSmoothingEnabled = true; tc.imageSmoothingQuality = 'high';
                    tc.drawImage(L.cv, 0, 0, w, h);
                    tc.globalCompositeOperation = 'source-over';
                    lc.drawImage(tmpCv, 0, 0);
                });
                layerDirty = false;
            }
            ctx.drawImage(layerCv, 0, 0, B, BH);
        };
        /** The material orbs: pick one, then tap the dots with its sign. */
        U.orbs = function () {
            el.hidden = !on();
            document.body.classList.toggle('mat-on', on());
            el.innerHTML = '';
            if (!on()) return;
            var fill = fillFor(G.ctx);
            MATS.forEach(function (m, i) {
                if (!G.pic.used[i]) return;
                var b = document.createElement('button'), n = leftOf(i), cv = document.createElement('canvas');
                b.type = 'button'; b.className = 'orb' + (i === U.sel ? ' on' : '') + (n ? '' : ' done');
                b.id = 'orb-' + m.id; b.setAttribute('aria-pressed', i === U.sel ? 'true' : 'false');
                cv.width = cv.height = 96; b.appendChild(cv);
                b.insertAdjacentHTML('beforeend', '<span>' + T(m.vi, m.en) + '</span><b>' + (n || '✓') + '</b>');
                drawOrb(cv, i, fill);
                b.onclick = function () {
                    if (U.sel === i) return;
                    U.sel = i; G.FX.sound('tap'); U.orbs(); hint();
                    G.redraw();
                };
                el.appendChild(b);
            });
        };
        function hint() {
            var m = MATS[U.sel];
            if (G.phase === 'color') G.coach(T('Đang phủ <b>' + m.vi + '</b>: chạm các chấm có hình giống quả cầu.', 'Covering with <b>' + m.en + '</b>: tap the dots with the same sign.'));
        }
        /** After a fill: count down on the orbs, and move on to the next material when this one is done. */
        U.after = function () {
            if (leftOf(U.sel) === 0) for (var i = 0; i < MATS.length; i++) if (G.pic.used[i] && leftOf(i)) { U.sel = i; hint(); break; }
            U.orbs();
        };
        /** A dot of another material: a slip like any other (+5 s), and the right orb waves. */
        U.wrong = function (id, g, e) {
            G.miss(id, g, e);
            var m = MATS[mats()[id]], b = document.getElementById('orb-' + m.id);
            G.coach(T('Chấm này là <b>' + m.vi + '</b>: chọn quả cầu ' + m.vi + ' ở dưới.', 'This dot is <b>' + m.en + '</b>: pick the ' + m.en + ' orb below.'));
            if (b) { b.classList.remove('flash'); void b.offsetWidth; b.classList.add('flash'); }
        };
        U.intro = function () { return T('Chọn <b>quả cầu chất liệu</b> ở dưới, rồi chạm các chấm cùng hình: giọt nước là Nước, chiếc lá là Lá.', 'Pick a <b>material orb</b> below, then tap the dots with its sign: a drop is Water, a leaf is Leaf.'); };
        U.tip = function () { return '<li>' + T('Phủ chất liệu: chọn quả cầu, rồi bấm chấm cùng hình; sai chất liệu cũng cộng 5 giây.', 'Materials: pick an orb, then click the dots with its sign; a wrong material also adds 5 s.') + '</li>'; };
        /** The material fact on the animal's card. */
        U.factHtml = function () {
            var a = art(G.level), m = MATS[matIndex(a.mat)];
            return '<p class="mf"><canvas width="88" height="88"></canvas><span><i>' + T('Chất liệu: ', 'Material: ') + T(m.vi, m.en) + '</i>' + T(a.fact[0], a.fact[1]) + '</span></p>';
        };
        U.factDraw = function (card, c2) {
            drawAnimal(c2, G.level, c2.canvas.width, { fill: fillFor(c2) });
            drawOrb(card.querySelector('.mf canvas'), matIndex(art(G.level).mat), fillFor(c2));
        };
        return U;
    }

    var api = {
        MATS: MATS, ART: ART, art: art, matIndex: matIndex, partMats: partMats, matAt: matAt, seams: seams, build: build,
        drawIcon: drawIcon, drawAnimal: drawAnimal, drawOrb: drawOrb, rgb: rgb,
        texAllowed: texAllowed, loadTextures: loadTextures, fillFor: fillFor, hasTexture: hasTexture, ui: ui,
    };
    if (typeof module !== 'undefined' && module.exports) module.exports = api;
    else root.ForestMat = api;
})(this);
