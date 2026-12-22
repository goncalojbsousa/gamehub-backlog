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
    // A picture is the animal standing in its home, all of it stained glass. The animal keeps the
    // colours of its own coat: wood toned like its fur ('w'), the same wood darker for legs, ears and
    // tails ('W'), snow for white fur ('n'); only the turtle's shell is stone. The other materials
    // dress the scene around it, which also takes dots: snowy or grassy ground, rocks, leaves, water.
    // Codes: w wood, W dark wood, s stone, l leaf, a water, g grass, n snow.
    var LOOKS = { w: 0, W: 0, s: 1, l: 2, a: 3, g: 4, n: 5 };
    var SHADE = 'rgba(48,24,8,0.42)'; // over 'W': the same wood, darker

    function ell(cx, cy, rx, ry, n) {
        var p = [];
        n = n || 28;
        for (var i = 0; i < n; i++) { var t = i / n * Math.PI * 2; p.push([cx + Math.cos(t) * rx, cy + Math.sin(t) * ry]); }
        return p;
    }
    /** A rock: a flat-bottomed lump, a little uneven. */
    function rock(cx, cy, w, h, tilt) {
        var p = [], i, t;
        for (i = 0; i <= 14; i++) { t = Math.PI + i / 14 * Math.PI; p.push([cx + Math.cos(t) * w / 2, cy + Math.sin(t) * h * (1 + 0.12 * Math.sin(t * 3 + tilt)) + Math.cos(t) * tilt]); }
        p.push([cx + w * 0.42, cy + h * 0.28], [cx - w * 0.42, cy + h * 0.28]);
        return p;
    }
    /** A leaf: two arcs meeting at both tips. */
    function leafPoly(cx, cy, len, wid, deg) {
        var p = [], a = deg * Math.PI / 180, cs = Math.cos(a), sn = Math.sin(a), i, t, x, y;
        for (i = 0; i <= 10; i++) { t = i / 10; x = (t - 0.5) * len; y = -Math.sin(t * Math.PI) * wid / 2; p.push([cx + x * cs - y * sn, cy + x * sn + y * cs]); }
        for (i = 9; i >= 1; i--) { t = i / 10; x = (t - 0.5) * len; y = Math.sin(t * Math.PI) * wid / 2; p.push([cx + x * cs - y * sn, cy + x * sn + y * cs]); }
        return p;
    }
    /** Ground or water: from a gently waving top line down to near the bottom of the page. */
    function band(top, bottom, amp, phase) {
        var p = [], x;
        for (x = 3; x <= 97.01; x += 2.35) p.push([x, top + Math.sin(x / 15 + phase) * amp]);
        p.push([97, bottom], [3, bottom]);
        p.band = [top, bottom];
        return p;
    }
    /** The lead lines that cut the scene into panes: slanted cuts across ground and water, a wave through deep water, cuts across a floe. */
    function panesOf(scene) {
        var out = [];
        scene.forEach(function (s) {
            var p = s[1], i;
            if (p.band) {
                var t = p.band[0] - 4, b = p.band[1] + 2, n = 5;
                for (i = 1; i <= n; i++) {
                    var x = 3 + i * 94 / (n + 1) + (i % 2 ? 1.5 : -1.5);
                    out.push({ p: [x, t, x + 1.2, (t + b) / 2, x - 0.6, b], closed: false });
                }
                if (s[0] === 'a' && b - t > 26) {
                    var w = [], y = (t + b) / 2 + 2;
                    for (var xx = 0; xx <= 100; xx += 2.5) w.push(xx, y + Math.sin(xx / 9) * 1.6);
                    out.push({ p: w, closed: false });
                }
            }
            if (p.floe) p.floe.forEach(function (x) { out.push({ p: [x, p.floe.top - 4, x + 2, p.floe.bottom + 4], closed: false }); });
        });
        return out;
    }
    function bar(x0, y0, x1, y1, r) { // a rounded log
        var p = [], i, t;
        for (i = 0; i <= 8; i++) { t = -Math.PI / 2 + i / 8 * Math.PI; p.push([x1 + Math.cos(t) * r * 0.5, (y0 + y1) / 2 + Math.sin(t) * (y1 - y0) / 2]); }
        for (i = 0; i <= 8; i++) { t = Math.PI / 2 + i / 8 * Math.PI; p.push([x0 + Math.cos(t) * r * 0.5, (y0 + y1) / 2 + Math.sin(t) * (y1 - y0) / 2]); }
        return p;
    }

    var BOTTOM = C.UH - 3;
    var ART = {
        chip: { mats: 'wnwWWWWWWWWWWw---W-', mat: 'snow', wood: ['#ec9152', '#c4652e', '#82401a'],
            // Chip in the winter forest: snowy ground, rocks peeping out of the snow.
            scene: function (b) {
                var g = b[3] - 1.5;
                return [['n', band(g, BOTTOM, 1.4, 0.3)], ['s', rock(13, g + 9, 15, 6, 0.6)], ['s', rock(84, g + 7, 14, 5.5, -0.4)], ['s', rock(30, g + 21, 16, 6, 0.2)], ['s', rock(68, g + 22, 18, 6.5, -0.7)]];
            },
            fact: ['Tuyết mới rơi phần lớn là không khí kẹt giữa các tinh thể băng, nên giữ nhiệt rất tốt: dưới lớp tuyết dày, mặt đất ấm hơn nhiều so với gió lạnh bên trên.',
                'Fresh snow is mostly air trapped between ice crystals, so it keeps heat in: under deep snow the ground stays much warmer than the cold wind above.'] },
        squirrel: { mats: 'wwWwwWW-', mat: 'leaf', wood: ['#d07d42', '#a35628', '#622e12'],
            // Under leaves, on the grass.
            scene: function (b) {
                var g = b[3] - 1.5, top = Math.max(9, b[1] - 9);
                return [['g', band(g, BOTTOM, 1.2, 1.1)],
                    ['l', leafPoly(14, top - 1, 16, 7, -25)], ['l', leafPoly(33, top - 4, 15, 6.5, 20)], ['l', leafPoly(52, top + 1, 15, 6.5, -15)], ['l', leafPoly(70, top - 4, 16, 7, 28)], ['l', leafPoly(88, top, 15, 6.5, -30)]];
            },
            fact: ['Lá cây có màu xanh vì chất diệp lục hấp thụ nhiều ánh sáng đỏ và xanh lam để quang hợp, còn ánh sáng xanh lục bị hắt lại.',
                'Leaves look green because chlorophyll absorbs mostly red and blue light for photosynthesis and reflects the green.'] },
        bear: { mats: 'wwWWWWWw-W-', mat: 'wood', wood: ['#a3713f', '#7a4c27', '#4a2a14'],
            // On a forest floor, by a fallen log and rocks.
            scene: function (b) {
                var g = b[3] - 1.5;
                return [['g', band(g, BOTTOM, 1.2, 2.2)], ['W', bar(8, g + 14, 46, g + 22, 8)], ['s', rock(62, g + 12, 15, 6, 0.4)], ['s', rock(84, g + 9, 13, 5, -0.3)], ['s', rock(80, g + 24, 16, 6, 0.1)], ['s', rock(16, g + 5, 10, 4, 0.5)]];
            },
            fact: ['Ở nơi có mùa rõ rệt, mỗi năm thân cây lớn thêm một lớp gỗ; cắt ngang thân sẽ thấy các vòng năm, đếm vòng là biết tuổi cây.',
                'Where the seasons are distinct, a trunk adds one layer of wood a year; a cut trunk shows these growth rings, and counting them gives the tree\u2019s age.'] },
        horse: { mats: 'wwwWWWWWWW-', mat: 'grass', wood: ['#b97a46', '#8c5530', '#563018'],
            // In a meadow, a few stones in the grass.
            scene: function (b) {
                var g = b[3] - 1.5;
                return [['g', band(g, BOTTOM, 1.6, 0.8)], ['s', rock(14, g + 10, 14, 5, 0.3)], ['s', rock(86, g + 8, 12, 4.5, -0.5)], ['s', rock(38, g + 22, 16, 5.5, 0.6)], ['s', rock(72, g + 21, 15, 5.5, -0.2)]];
            },
            fact: ['Cỏ mọc lên từ phần gốc sát mặt đất chứ không phải từ ngọn, nên bị ngựa gặm hay bị cắt vẫn mọc lại.',
                'Grass grows from near its base, not from the tip, so it grows back after horses graze it or it is mown.'] },
        turtle: { mats: 'sggggss-s----', mat: 'stone',
            // Swimming in the river, pebbles on the bank below.
            scene: function (b) {
                var top = b[1] - 7, bot = Math.min(b[3] + 16, BOTTOM - 16), y = bot + 8;
                return [['a', band(top, bot, 1.5, 0.5)], ['s', rock(12, y, 13, 4.5, 0.3)], ['s', rock(31, y + 4, 14, 5, -0.4)], ['s', rock(51, y, 12, 4.5, 0.6)], ['s', rock(70, y + 4, 14, 5, -0.2)], ['s', rock(89, y, 12, 4.5, 0.4)]];
            },
            fact: ['Sỏi dưới lòng sông tròn và nhẵn vì dòng nước cuốn chúng va vào nhau và cọ với cát suốt nhiều năm.',
                'River pebbles are round and smooth because flowing water knocks them together and rubs them with sand for many years.'] },
        seal: { mats: 'wWWW-n', mat: 'water', wood: ['#a9b2bc', '#838e9a', '#58626e'],
            // Resting on a floe of ice and snow, with the sea around, a log of driftwood floating.
            scene: function (b) {
                var g = b[3] - 3, floe = [[7, g + 1], [22, g - 1.5], [44, g - 0.5], [66, g - 2], [84, g - 0.5], [94, g + 2], [90, g + 8], [60, g + 9], [30, g + 8.5], [10, g + 7]];
                floe.floe = [27, 50, 73]; floe.floe.top = g - 2; floe.floe.bottom = g + 9;
                return [['a', band(g + 1, BOTTOM, 1.3, 0.2)], ['n', floe], ['W', bar(14, g + 17, 46, g + 22, 6)]];
            },
            fact: ['Nước nở ra khoảng 9% khi đóng băng, nên băng nhẹ hơn nước và nổi lên; nhiều loài hải cẩu lên tảng băng trôi để nghỉ.',
                'Water expands by about 9% when it freezes, so ice is lighter than water and floats; many seals haul out onto floating ice to rest.'] },
    };
    function art(level) { return ART[level.animal]; }

    /** The whole stained-glass picture: scene parts first, then the animal's parts over them, each with its code. */
    var pictures = {};
    function picture(level) {
        var key = level.key + ':' + level.seed;
        if (!pictures[key]) pictures[key] = makePicture(level);
        return pictures[key];
    }
    function makePicture(level) {
        var shape = C.place(level), a = C.animal(level.animal), m = art(level).mats, scene = art(level).scene(shape.box);
        var codes = scene.map(function (s) { return s[0]; }), painted = scene.map(function (s) { return { polys: [s[1]] }; });
        for (var i = 0, k = 0; i < a.parts.length; i++) if (a.parts[i][0].charAt(0) !== '-') { codes.push(m.charAt(i)); painted.push(shape.painted[k++]); }
        return {
            solid: scene.map(function (s) { return s[1]; }).concat(shape.solid), holes: shape.holes, painted: painted, codes: codes,
            animal: shape.solid, scene: scene.map(function (s) { return s[1]; }), panes: panesOf(scene), box: shape.box,
        };
    }
    /** The material of every painted part, in order. */
    function partMats(level) { return picture(level).codes.map(function (c) { return LOOKS[c]; }); }
    /** The code at a point of the page (board units), or '' outside the picture: the last part painted there. */
    function codeAt(pc, x, y) {
        for (var h = 0; h < pc.holes.length; h++) if (Shapes.inPoly(pc.holes[h], x, y)) return '';
        for (var k = pc.painted.length - 1; k >= 0; k--) {
            var p = pc.painted[k];
            for (var j = 0; j < p.polys.length; j++) if (Shapes.inPoly(p.polys[j], x, y)) return pc.codes[k];
        }
        return '';
    }
    function matAt(pc, x, y) { var c = codeAt(pc, x, y); return c ? LOOKS[c] : -1; }

    /**
     * Seams: the stretches of each part's outline where the look changes from one side to the other.
     * Each stretch goes on a little at both ends, so it meets the outline with no gap.
     */
    function seams(level, pc) {
        pc = pc || picture(level);
        if (pc.seams) return pc.seams;
        var out = pc.seams = [], STEP = 0.4, EPS = 0.45, MORE = 0.6;
        function close(run) {
            if (run.length < 4) return;
            var n = run.length, ax = run[0] - run[2], ay = run[1] - run[3], bx = run[n - 2] - run[n - 4], by = run[n - 1] - run[n - 3];
            var la = Math.hypot(ax, ay) || 1, lb = Math.hypot(bx, by) || 1;
            var p = [run[0] + ax / la * MORE, run[1] + ay / la * MORE].concat(run, [run[n - 2] + bx / lb * MORE, run[n - 1] + by / lb * MORE]);
            out.push({ p: p.map(function (v) { return Math.round(v * 1000) / 1000; }), closed: false, seam: true });
        }
        pc.painted.forEach(function (part) {
            part.polys.forEach(function (poly) {
                var run = [];
                for (var i = 0; i < poly.length; i++) {
                    var a = poly[i], b = poly[(i + 1) % poly.length], dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy);
                    if (!len) continue;
                    var nx = dy / len * EPS, ny = -dx / len * EPS, steps = Math.max(1, Math.ceil(len / STEP));
                    for (var s = 0; s < steps; s++) {
                        var x = a[0] + dx * s / steps, y = a[1] + dy * s / steps;
                        var c1 = codeAt(pc, x + nx, y + ny), c2 = codeAt(pc, x - nx, y - ny);
                        if (c1 && c2 && c1 !== c2) run.push(x, y);
                        else { close(run); run = []; }
                    }
                }
                close(run);
            });
        });
        return out;
    }

    /** A picture of the chapter: the board with its scene and seams, the material and the look of every area. */
    function build(level) {
        var pc = picture(level), pic = C.build(level, {
            scene: pc.scene, panes: pc.panes, seams: seams(level, pc),
            parts: pc.painted.map(function (pt, i) { return { polys: pt.polys, look: 'wWslagn'.indexOf(pc.codes[i]) + 1 }; }),
        }), s = 100 / C.N;
        pic.codes = pic.regions.map(function (rg) {
            var p = rg.dot || [rg.cx, rg.cy];
            return codeAt(pc, p[0] * s, p[1] * s) || pc.codes[pc.codes.length - 1];
        });
        pic.mats = pic.codes.map(function (c) { return LOOKS[c]; });
        pic.used = MATS.map(function (_, i) { return pic.regions.some(function (rg) { return rg.need && pic.mats[rg.id] === i; }); });
        pic.picture = pc;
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
     * The picture as stained glass: every part filled with its material (opts.fill(mi, k) gives a pattern
     * or a colour; dark wood gets a shade), the old pattern as lead lines across the scene only, the seams
     * between materials, eyes and other holes left as paper, one dark outline around it all. In a
     * size x size square, or in place on the page when opts.page is set.
     */
    function drawAnimal(ctx, level, size, opts) {
        opts = opts || {};
        var pc = picture(level), ch = C.chapter(level.chapter), b = boxOf(pc), k, ox, oy;
        if (opts.page) { k = opts.scale; ox = 0; oy = 0; }
        else {
            k = size * 0.94 / Math.max(b[2] - b[0], b[3] - b[1]);
            ox = size / 2 - (b[0] + b[2]) / 2 * k; oy = size / 2 - (b[1] + b[3]) / 2 * k;
        }
        function trace(polys) {
            ctx.beginPath();
            polys.forEach(function (poly) { poly.forEach(function (q, i) { ctx[i ? 'lineTo' : 'moveTo'](q[0] * k, q[1] * k); }); ctx.closePath(); });
        }
        function stroke(l) {
            ctx.beginPath();
            for (var j = 0; j < l.p.length; j += 2) ctx[j ? 'lineTo' : 'moveTo'](l.p[j] * k, l.p[j + 1] * k);
            if (l.closed) ctx.closePath();
            ctx.stroke();
        }
        var fill = opts.fill || function (mi) { return flatOf(level, mi); }, lead = opts.lead || ch.ink;
        ctx.save();
        ctx.translate(ox, oy); // patterns line up with the board: their origin is the page's corner
        ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = lead;
        // The outline first, twice the width: the fills cover its inner half, so only the outer edge stays.
        ctx.lineWidth = Math.max(1.4, C.LINE * k * 2.4);
        pc.solid.forEach(function (poly) { trace([poly]); ctx.stroke(); });
        function paint(i) {
            var c = pc.codes[i];
            trace(pc.painted[i].polys);
            ctx.fillStyle = fill(LOOKS[c], k); ctx.fill('nonzero');
            if (c === 'W') { ctx.fillStyle = SHADE; ctx.fill('nonzero'); }
        }
        var ns = pc.scene.length, i;
        for (i = 0; i < ns; i++) paint(i);
        ctx.save();
        trace(pc.scene); ctx.clip('nonzero');
        ctx.lineWidth = Math.max(0.7, C.LINE * k * (opts.page ? 1.15 : 1));
        pc.panes.forEach(stroke);
        ctx.restore();
        for (i = ns; i < pc.painted.length; i++) paint(i);
        // A soft shine across the glass.
        ctx.save();
        trace(pc.solid); ctx.clip('nonzero');
        var g = ctx.createLinearGradient(b[0] * k, b[1] * k, b[2] * k, b[3] * k);
        g.addColorStop(0, 'rgba(255,255,255,0.20)'); g.addColorStop(0.45, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,0.08)');
        ctx.fillStyle = g; ctx.fillRect(b[0] * k - 2, b[1] * k - 2, (b[2] - b[0]) * k + 4, (b[3] - b[1]) * k + 4);
        ctx.restore();
        ctx.lineWidth = Math.max(0.7, C.LINE * k * (opts.page ? 1.15 : 1));
        seams(level, pc).forEach(stroke);
        if (pc.holes.length) {
            ctx.fillStyle = opts.paper || ch.paper; trace(pc.holes); ctx.fill('nonzero');
            ctx.lineWidth = Math.max(0.7, C.LINE * k); ctx.stroke();
        }
        ctx.restore();
    }
    function boxOf(pc) {
        var b = [1e9, 1e9, -1e9, -1e9];
        pc.solid.forEach(function (p) { p.forEach(function (q) { b[0] = Math.min(b[0], q[0]); b[1] = Math.min(b[1], q[1]); b[2] = Math.max(b[2], q[0]); b[3] = Math.max(b[3], q[1]); }); });
        return b;
    }
    /** A material's flat colour in a picture: wood takes the colour of the animal's coat. */
    function flatOf(level, mi) { var a = level && art(level); return MATS[mi].id === 'wood' && a && a.wood ? a.wood[0] : MATS[mi].flat; }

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
    /** The texture colours of a material in a picture: wood follows the animal's coat. */
    function colorsOf(level, mi) { var a = level && art(level); return MATS[mi].id === 'wood' && a && a.wood ? a.wood : MATS[mi].colors; }
    function texKey(level, mi) { return mi + '|' + (colorsOf(level, mi) || []).join(','); }
    /** Loads procedural-textures.js once (only now, when the chapter opens) and draws the textures of the picture's materials. */
    function loadTextures(level, list, done) {
        if (typeof document === 'undefined' || !texAllowed()) return;
        function go() {
            var T = root.G9KTex;
            if (!T || !T.enabled() || !T.canvas) return;
            var size = T.pickSize(512); // 256 on phones and slow machines
            list.forEach(function (mi) {
                var key = texKey(level, mi);
                if (tex[key]) return;
                tex[key] = { pending: true };
                T.canvas(MATS[mi].tex, { size: size, seed: 11 + mi, colors: colorsOf(level, mi) }).then(function (cv) {
                    tex[key] = cv ? { cv: cv, size: cv.width, pat: null } : { off: true };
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
    /**
     * A fill for a material of a picture: its texture as a pattern scaled to `k` CSS px per board unit
     * (wood turned so its grain runs along the body), or its flat colour.
     */
    function fillFor(ctx, level) {
        return function (mi, k) {
            var t = tex[texKey(level, mi)], m = MATS[mi];
            if (!t || !t.cv) return flatOf(level, mi);
            if (!t.pat) t.pat = ctx.createPattern(t.cv, 'repeat');
            if (!t.pat || !t.pat.setTransform || typeof DOMMatrix === 'undefined') return flatOf(level, mi);
            var sc = m.tile * k / t.size;
            t.pat.setTransform(new DOMMatrix(m.id === 'wood' ? [0, sc, -sc, 0, 0, 0] : [sc, 0, 0, sc, 0, 0]));
            return t.pat;
        };
    }

    // ─── The screen of the chapter (browser only) ────────────────────────────
    var CSS =
        '.orbs { display: flex; gap: 8px; justify-content: center; width: min(100% - 4px, var(--bw, 100%)); padding: 2px 0 0; }' +
        '.orbs[hidden] { display: none; }' +
        '.mat-on .stage { flex-direction: column; justify-content: flex-start; gap: 6px; }' +
        '.mat-on .coach { height: 42px; line-height: 21px; overflow: hidden; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; } /* always two lines, so a new hint never moves the board */' +
        '.orb { position: relative; flex: 0 1 88px; min-width: 68px; min-height: 74px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1px; padding: 4px 2px 3px; border-radius: 16px; background: var(--card); border: 1px solid var(--line); box-shadow: 0 3px 0 rgba(31, 77, 58, .12); font-size: 14px; font-weight: 700; color: var(--ink); transition: transform .12s, background-color .2s; }' +
        '.orb canvas { width: 48px; height: 48px; }' +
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
                document.getElementById('stage').appendChild(el); // right under the board
            }
            var had = !el.hidden;
            layers = null; layerDirty = true;
            if (on()) {
                var codes = G.pic.codes, N = C.N, NH = C.NH, lv = G.level;
                // One fill layer per look (wood and dark wood apart), drawn with its material's texture.
                layers = {};
                G.pic.regions.forEach(function (rg) {
                    var c = codes[rg.id];
                    if (!rg.inside || layers[c]) return;
                    var cv = document.createElement('canvas'); cv.width = N; cv.height = NH;
                    var cx = cv.getContext('2d');
                    layers[c] = { code: c, mi: LOOKS[c], cv: cv, cx: cx, img: cx.createImageData(N, NH), box: null, any: false };
                });
                U.sel = G.pic.used.indexOf(true);
                var need = [];
                Object.keys(layers).forEach(function (c) { if (need.indexOf(LOOKS[c]) < 0) need.push(LOOKS[c]); });
                loadTextures(lv, need, function () {
                    if (!on()) return;
                    layerDirty = true; U.orbs(); G.redraw();
                });
            }
            U.orbs();
            return had !== on();
        };
        U.layer = function (id) { return layers[G.pic.codes[id]]; };
        U.touched = function (L, b) {
            L.box = L.box ? [Math.min(L.box[0], b[0]), Math.min(L.box[1], b[1]), Math.max(L.box[2], b[2]), Math.max(L.box[3], b[3])] : b.slice();
            L.any = true; layerDirty = true;
        };
        /** Every material's coloured areas, covered by its texture (or its colour), drawn at the board's resolution. */
        U.draw = function (ctx, B, BH) {
            var w = G.board.width, h = G.board.height;
            if (layerCv.width !== w || layerCv.height !== h) { layerCv.width = tmpCv.width = w; layerCv.height = tmpCv.height = h; layerDirty = true; }
            if (layerDirty) {
                var lc = layerCv.getContext('2d'), tc = tmpCv.getContext('2d'), fill = fillFor(tc, G.level);
                lc.clearRect(0, 0, w, h);
                Object.keys(layers).forEach(function (code) {
                    var L = layers[code], mi = L.mi;
                    if (L.box) { L.cx.putImageData(L.img, 0, 0, L.box[0], L.box[1], L.box[2] - L.box[0] + 1, L.box[3] - L.box[1] + 1); L.box = null; }
                    if (!L.any) return;
                    tc.globalCompositeOperation = 'source-over'; tc.clearRect(0, 0, w, h);
                    tc.fillStyle = fill(mi, w / 100); tc.fillRect(0, 0, w, h);
                    tc.globalCompositeOperation = 'destination-in'; tc.imageSmoothingEnabled = true; tc.imageSmoothingQuality = 'high';
                    tc.drawImage(L.cv, 0, 0, w, h);
                    if (code === 'W') { tc.globalCompositeOperation = 'source-atop'; tc.fillStyle = SHADE; tc.fillRect(0, 0, w, h); }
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
            var fill = fillFor(G.ctx, G.level);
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
            if (G.phase === 'color') G.coach(T('Đang phủ <b>' + m.vi + '</b>: chạm các chấm cùng hình.', 'Covering with <b>' + m.en + '</b>: tap the dots with its sign.'));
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
        U.intro = function () { return T('Chọn <b>quả cầu chất liệu</b> ở dưới, rồi chạm các chấm cùng hình.', 'Pick a <b>material orb</b> below, then tap the dots with its sign.'); };
        U.tip = function () { return '<li>' + T('Phủ chất liệu: chọn quả cầu, rồi bấm chấm cùng hình; sai chất liệu cũng cộng 5 giây.', 'Materials: pick an orb, then click the dots with its sign; a wrong material also adds 5 s.') + '</li>'; };
        /** The material fact on the animal's card. */
        U.factHtml = function () {
            var a = art(G.level), m = MATS[matIndex(a.mat)];
            return '<p class="mf"><canvas width="88" height="88"></canvas><span><i>' + T('Chất liệu: ', 'Material: ') + T(m.vi, m.en) + '</i>' + T(a.fact[0], a.fact[1]) + '</span></p>';
        };
        U.factDraw = function (card, c2) {
            drawAnimal(c2, G.level, c2.canvas.width, { fill: fillFor(c2, G.level) });
            drawOrb(card.querySelector('.mf canvas'), matIndex(art(G.level).mat), fillFor(c2, G.level));
        };
        return U;
    }

    var api = {
        MATS: MATS, ART: ART, art: art, matIndex: matIndex, partMats: partMats, matAt: matAt, seams: seams, build: build,
        LOOKS: LOOKS, picture: picture, codeAt: codeAt, flatOf: flatOf,
        drawIcon: drawIcon, drawAnimal: drawAnimal, drawOrb: drawOrb, rgb: rgb,
        texAllowed: texAllowed, loadTextures: loadTextures, fillFor: fillFor, ui: ui,
    };
    if (typeof module !== 'undefined' && module.exports) module.exports = api;
    else root.ForestMat = api;
})(this);
