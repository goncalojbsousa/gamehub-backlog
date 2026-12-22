/**
 * Chip Tô Rừng · rules without a screen (docs/nghiep-vu/65-game-to-hien-hinh.md). Game9K's own code.
 *
 * A picture is an animal silhouette (animal-shapes.js) under a pattern of lines drawn by code for its
 * chapter (birch trunks and leaves, hills and flowers, waves and reeds, ridges and pines, waves and
 * bubbles). The lines and the silhouette's outline cut the board into areas; every area inside the
 * animal carries a dot. Colour every dot and the animal appears; then find the two hidden hearts.
 *
 * Everything is computed here in plain JavaScript on a fixed 500x625 grid (no canvas), so every
 * device and the tests in Node see the same areas and the same dots.
 */
(function (root) {
    'use strict';
    var Shapes = root.AnimalShapes || (typeof require === 'function' ? require('./animal-shapes.js') : null);

    var N = 500;            // analysis grid width (pixels); 5 pixels per board unit
    var UH = 125;           // the page is 100 units wide and 125 tall, like a book page
    var NH = N * UH / 100;  // analysis grid height
    var LINE = 0.52;        // line width, board units
    var MIN_AREA = 200;     // pixels of the grid: an area smaller than this has no dot
    var MIN_DEPTH = 2.6;    // pixels: and it must be at least this thick

    // ─── Chapters and pictures ───────────────────────────────────────────────
    var CHAPTERS = [
        { id: 'practice', ink: '#1f5e4a', tint: '#d9ead7', paper: '#fbf4e2', accent: '#ee9a2f' },
        { id: 'forest', ink: '#1f4d3a', tint: '#d6e6cf', paper: '#f7efdb', accent: '#ee9a2f' },
        { id: 'meadow', ink: '#3f5a1e', tint: '#e5ecc8', paper: '#fbf3da', accent: '#e9862b' },
        { id: 'river', ink: '#18556a', tint: '#d3e7ea', paper: '#f5f1e3', accent: '#ef9d33' },
        { id: 'mountain', ink: '#34406b', tint: '#dde0ef', paper: '#f6f2e6', accent: '#ec8f3a' },
        { id: 'sea', ink: '#173f66', tint: '#d2e2ef', paper: '#f4f1e4', accent: '#f0a03a' },
    ];
    // [animal, chapter, pattern number]: the number fixes the pattern a picture was approved with,
    // so dropping a picture never changes the others.
    var ORDER = [
        ['fish', 'practice', 0],
        ['chip', 'forest', 1], ['rabbit', 'forest', 2], ['squirrel', 'forest', 3], ['hedgehog', 'forest', 4], ['bear', 'forest', 5], ['deer', 'forest', 6],
        ['snail', 'meadow', 8], ['cat', 'meadow', 9], ['butterfly', 'meadow', 10], ['rooster', 'meadow', 11], ['horse', 'meadow', 12],
        ['duck', 'river', 13], ['turtle', 'river', 14], ['carp', 'river', 15], ['swan', 'river', 16], ['heron', 'river', 17],
        ['eagle', 'mountain', 19], ['wolf', 'mountain', 20],
        ['crab', 'sea', 23], ['dolphin', 'sea', 24], ['octopus', 'sea', 25], ['seahorse', 'sea', 26], ['seal', 'sea', 27],
    ];

    // The materials chapter (docs/nghiep-vu/68-phu-chat-lieu.md): approved animals again, each dressed in
    // the materials of where it lives. [animal, habitat pattern, pattern number]. Saved as 'mat-<animal>',
    // so the pictures above keep their progress. The art (which part takes which material, the material
    // fact) lives in forest-reveal-materials.js, loaded only when the chapter opens.
    var MAT_ORDER = [['chip', 'forest', 40], ['squirrel', 'forest', 41], ['bear', 'forest', 42], ['horse', 'meadow', 43], ['turtle', 'river', 44], ['seal', 'sea', 45]];
    var MAT_CHAPTER = { id: 'materials', ink: '#2f3a48', tint: '#e2e4dc', paper: '#f6f1e6', accent: '#ee9a2f' };

    function animal(id) {
        for (var i = 0; i < Shapes.ANIMALS.length; i++) if (Shapes.ANIMALS[i].id === id) return Shapes.ANIMALS[i];
        throw new Error('no animal ' + id);
    }
    var LEVELS = ORDER.map(function (o, i) { return { no: i, key: o[0], animal: o[0], chapter: o[1], seed: 7919 * (o[2] + 3) }; });
    var MAT_LEVELS = MAT_ORDER.map(function (o, i) { return { no: i, key: 'mat-' + o[0], animal: o[0], chapter: 'materials', motif: o[1], seed: 7919 * (o[2] + 3) }; });
    function chapter(id) { if (id === 'materials') return MAT_CHAPTER; for (var i = 0; i < CHAPTERS.length; i++) if (CHAPTERS[i].id === id) return CHAPTERS[i]; return CHAPTERS[1]; }
    function motif(level) { return level.motif || level.chapter; }

    // ─── Random numbers with a seed ──────────────────────────────────────────
    function rng(seed) {
        var a = seed >>> 0;
        return function () {
            a = (a + 0x6D2B79F5) >>> 0;
            var t = a;
            t = Math.imul(t ^ (t >>> 15), t | 1);
            t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
    }
    function hash(text) {
        var h = 2166136261;
        for (var i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
        return h >>> 0;
    }

    // ─── Where the animal sits ───────────────────────────────────────────────
    /** The animal's polygons moved into board units: its larger side about 74 units, centred, a little off-centre by seed. */
    function place(level) {
        var poly = Shapes.polygons(animal(level.animal)), r = rng(level.seed ^ 0x51ed);
        if (level.motif) level = { chapter: level.motif, seed: level.seed };
        var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
        poly.solid.forEach(function (p) { p.forEach(function (q) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); }); });
        var k = (level.chapter === 'practice' ? 70 : 74) / Math.max(x1 - x0, y1 - y0);
        var w = (x1 - x0) * k, h = (y1 - y0) * k;
        var ox = (100 - w) / 2 + (r() - 0.5) * Math.max(0, 88 - w) * 0.5 - x0 * k;
        var oy = (UH - h) / 2 + (r() - 0.5) * Math.max(0, UH - 14 - h) * 0.4 + 3 - y0 * k;
        function move(p) { return p.map(function (q) { return [ox + q[0] * k, oy + q[1] * k]; }); }
        return {
            solid: poly.solid.map(move), holes: poly.holes.map(move), box: [ox + x0 * k, oy + y0 * k, ox + x1 * k, oy + y1 * k],
            painted: poly.painted.map(function (p) { return { polys: p.polys.map(move), colour: p.colour }; }),
        };
    }
    function inside(shape, x, y) { return Shapes.contains(shape, x, y); }

    // ─── Patterns ────────────────────────────────────────────────────────────
    // A line is { p: [x, y, x, y, ...], closed: bool } in board units.
    function wavyLine(r, y, amp, period, phase, from, to, vertical) {
        var p = [];
        for (var t = from; t <= to + 0.01; t += 1.5) {
            var off = y + Math.sin((t / period + phase) * Math.PI * 2) * amp + Math.sin((t / (period * 2.7) + phase * 1.7) * Math.PI * 2) * amp * 0.35;
            if (vertical) p.push(off, t); else p.push(t, off);
        }
        return { p: p, closed: false };
    }
    function ellipse(cx, cy, rx, ry, deg, n) {
        var p = [], a = deg * Math.PI / 180, cs = Math.cos(a), sn = Math.sin(a);
        n = n || Math.max(16, Math.round((rx + ry) * 3));
        for (var i = 0; i < n; i++) {
            var t = i / n * Math.PI * 2, x = Math.cos(t) * rx, y = Math.sin(t) * ry;
            p.push(cx + x * cs - y * sn, cy + x * sn + y * cs);
        }
        return { p: p, closed: true };
    }
    /** A leaf: two arcs meeting at both tips, and its middle vein. */
    function leaf(cx, cy, len, wid, deg) {
        var p = [], a = deg * Math.PI / 180, cs = Math.cos(a), sn = Math.sin(a), i, t, x, y;
        for (i = 0; i <= 12; i++) { t = i / 12; x = (t - 0.5) * len; y = -Math.sin(t * Math.PI) * wid / 2; p.push(cx + x * cs - y * sn, cy + x * sn + y * cs); }
        for (i = 11; i >= 1; i--) { t = i / 12; x = (t - 0.5) * len; y = Math.sin(t * Math.PI) * wid / 2; p.push(cx + x * cs - y * sn, cy + x * sn + y * cs); }
        return [{ p: p, closed: true }, { p: [cx - len * 0.5 * cs, cy - len * 0.5 * sn, cx + len * 0.42 * cs, cy + len * 0.42 * sn], closed: false }];
    }
    function heartLine(cx, cy, r) {
        var p = [];
        for (var i = 0; i < 40; i++) {
            var t = i / 40 * Math.PI * 2;
            var x = 16 * Math.pow(Math.sin(t), 3), y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
            p.push(cx + x / 17 * r, cy + y / 17 * r + r * 0.1);
        }
        return { p: p, closed: true };
    }
    function zigzag(r, base, amp, step) {
        var p = [], x = -4, y;
        while (x < 104) { y = base - r() * amp; p.push(x, y); x += step * (0.6 + r() * 0.8); p.push(x, base + r() * amp * 0.25); x += step * (0.4 + r() * 0.6); }
        return { p: p, closed: false };
    }
    function pine(cx, cy, h) {
        var out = [], w = h * 0.55;
        for (var k = 0; k < 3; k++) {
            var top = cy - h + k * h * 0.28, bot = top + h * 0.42, ww = w * (0.55 + k * 0.25);
            out.push({ p: [cx, top, cx + ww / 2, bot, cx - ww / 2, bot], closed: true });
        }
        out.push({ p: [cx, cy - h * 0.15, cx, cy + h * 0.12], closed: false });
        return out;
    }
    function flower(cx, cy, s, n, deg) {
        var out = [ellipse(cx, cy, s * 0.42, s * 0.42, 0, 18)];
        for (var i = 0; i < n; i++) {
            var a = deg + i * 360 / n, rad = a * Math.PI / 180;
            out.push(ellipse(cx + Math.cos(rad) * s, cy + Math.sin(rad) * s, s * 0.62, s * 0.36, a, 18));
        }
        return out;
    }
    function cloud(cx, cy, s) {
        var p = [], bumps = [[-1.2, 0.2, 0.55], [-0.55, -0.35, 0.7], [0.25, -0.45, 0.8], [1.05, 0.05, 0.6]];
        // Upper outline from bumps, flat bottom.
        for (var b = 0; b < bumps.length; b++) {
            var bx = cx + bumps[b][0] * s, by = cy + bumps[b][1] * s, br = bumps[b][2] * s;
            for (var i = 0; i <= 8; i++) { var t = Math.PI + i / 8 * Math.PI; p.push(bx + Math.cos(t) * br, by + Math.sin(t) * br); }
        }
        p.push(cx + 1.6 * s, cy + 0.45 * s, cx - 1.75 * s, cy + 0.45 * s);
        return { p: p, closed: true };
    }

    /** A mountain ridge: peaks at a steady pace, and from each peak a short line down its shaded side. */
    function ridge(r, base, height, step, out) {
        var p = [], x = -6, up = true, y;
        p.push(x, base);
        while (x < 106) {
            x += step * (0.8 + r() * 0.4);
            y = up ? base - height * (0.75 + r() * 0.25) : base - height * 0.15;
            p.push(x, y);
            if (up) out.push({ p: [x, y, x - step * 0.25, y + height * 0.45, x - step * 0.12, base - height * 0.05], closed: false });
            up = !up;
        }
        return { p: p, closed: false };
    }

    /**
     * The pattern of a chapter on the 100 x 125 page: one motif per chapter, laid out evenly on a
     * loose grid (birch trunks and leaves; hills, grass and small flowers; calm waves and reeds;
     * ridges and clouds; waves, bubbles and seaweed), every line the same width.
     */
    function pattern(chapterId, seed) {
        var r = rng(seed), L = [], i, j, x, y, BOT = UH + 4;
        function add(list) { L.push.apply(L, list); }
        function Y(v) { return v * UH / 100; } // a height given on a 100-unit page
        if (chapterId === 'practice') {
            L.push(wavyLine(r, Y(32), 2, 40, 0.1, -4, 104), wavyLine(r, Y(72), 2, 40, 0.35, -4, 104));
            L.push({ p: [50, -4, 51, Y(32), 49, Y(72), 50, BOT], closed: false });
            for (i = 0; i < 3; i++) L.push(ellipse(18 + i * 32, Y(90), 3, 3, 0, 18));
        } else if (chapterId === 'forest') {
            var trunks = 7;
            for (i = 0; i < trunks; i++) {
                x = (i + 0.5) * 100 / trunks + (r() - 0.5) * 3; var w = 2.2 + r() * 0.9, tilt = (r() - 0.5) * 3;
                L.push({ p: [x - w, -4, x - w + tilt, BOT], closed: false }, { p: [x + w, -4, x + w + tilt, BOT], closed: false });
                var side = r() < 0.5;
                for (y = 6 + r() * 6; y < UH - 6; y += 12 + r() * 3) {
                    var sx = x + tilt * (y + 4) / (BOT + 4), len = w * (0.8 + r() * 0.5);
                    L.push(side ? { p: [sx - w, y, sx - w + len, y + 0.8], closed: false } : { p: [sx + w, y, sx + w - len, y + 0.8], closed: false });
                    side = !side;
                }
            }
            for (j = 0; j < 6; j++) for (i = 0; i < 4; i++) {
                if (r() < 0.28) continue;
                add(leaf(12.5 + i * 25 + (r() - 0.5) * 8, Y(8 + j * 15.5) + (r() - 0.5) * 6, 8.5 + r() * 1.5, 4 + r() * 0.6, (j % 2 ? 35 : -35) + (r() - 0.5) * 30));
            }
            L.push(wavyLine(r, Y(95), 0.8, 40, 0.2, -4, 104));
        } else if (chapterId === 'meadow') {
            // Five hills, each with a fringe of short grass blades at a steady pace.
            for (var k = 0; k < 5; k++) {
                var hy = Y(26 + k * 15), ph0 = k * 0.27;
                L.push(wavyLine(r, hy, 2.4, 80, ph0, -4, 104));
                for (x = 3 + (k % 2) * 4 + r() * 2; x < 98; x += 8 + r() * 2) {
                    var gy = hy + Math.sin((x / 80 + ph0) * Math.PI * 2) * 2.4 + Math.sin((x / 216 + ph0 * 1.7) * Math.PI * 2) * 0.84;
                    L.push({ p: [x - 1.2, gy + 0.3, x + (r() - 0.5) * 1.5, gy - 5 - r() * 3, x + 1.2, gy + 0.3], closed: false });
                }
            }
            for (j = 0; j < 5; j++) for (i = 0; i < 3; i++) {
                if (r() < 0.25) continue;
                var fx = 17 + i * 33 + (r() - 0.5) * 10, fy = Y(16 + j * 15) + 3 + (r() - 0.5) * 3;
                add(flower(fx, fy, 2.4, 5, r() * 70));
                L.push({ p: [fx, fy + 1.2, fx + (r() - 0.5) * 2, fy + 8, fx + (r() - 0.5) * 3, fy + 15], closed: false });
            }
            for (x = 1 + r() * 2; x < 100; x += 3.6 + r() * 0.8) {
                var hgt = 7 + r() * 6, lean = (r() - 0.5) * 3;
                L.push({ p: [x - 1, BOT, x + lean, BOT - hgt, x + 1, BOT], closed: false });
            }
        } else if (chapterId === 'river') {
            for (i = 0; i < 9; i++) L.push(wavyLine(r, Y(7 + i * 11), 1.5, 26, i * 0.18, -4, 104));
            for (i = 0; i < 6; i++) {
                x = 8 + i * 16.8 + (r() - 0.5) * 3; var top = Y(20 + r() * 26);
                L.push({ p: [x, BOT, x + (r() - 0.5) * 2, top], closed: false }, ellipse(x, top - 3.4, 1.5, 4.2, 0, 18));
                var dir = i % 2 ? 1 : -1;
                L.push({ p: [x, BOT, x + dir * 3, top + 30, x + dir * 6, top + 16], closed: false });
            }
        } else if (chapterId === 'mountain') {
            for (i = 0; i < 7; i++) L.push(ridge(r, Y(22 + i * 12.5), 8 + r() * 3, 11, L));
            for (i = 0; i < 3; i++) L.push(cloud(18 + i * 32 + (r() - 0.5) * 6, 9 + r() * 3, 3.4));
        } else { // sea
            for (i = 0; i < 10; i++) L.push(wavyLine(r, Y(6 + i * 10), 1.8, 22, i * 0.25, -4, 104));
            for (i = 0; i < 3; i++) {
                x = 18 + i * 32 + (r() - 0.5) * 8; y = Y(30 + r() * 40);
                for (j = 0; j < 5; j++) L.push(ellipse(x + Math.sin(j * 1.7) * 1.5, y - j * 6, 1.1 + j * 0.35, 1.1 + j * 0.35, 0, 16));
            }
            for (i = 0; i < 6; i++) {
                x = 8 + i * 16.8 + (r() - 0.5) * 3; var hh = 60 + r() * 50, ph = r();
                L.push(wavyLine(r, x - 1.4, 1.6, 16, ph, BOT - hh, BOT, true), wavyLine(r, x + 1.4, 1.6, 16, ph, BOT - hh, BOT, true));
            }
        }
        return L;
    }

    /** A heart dressed as the chapter's motif: a leaf with a vein and stem on land, a bubble at sea. */
    function heartMotif(chapterId, h) {
        var out = [heartLine(h.x, h.y, h.r)];
        if (chapterId !== 'sea' && chapterId !== 'practice') {
            out.push({ p: [h.x, h.y + h.r * 0.95, h.x, h.y - h.r * 0.35], closed: false });
            out.push({ p: [h.x, h.y + h.r * 0.95, h.x - h.r * 0.25, h.y + h.r * 1.9], closed: false });
        }
        return out;
    }

    /** Two hearts outside the animal, apart from each other and from the edges. */
    function hearts(level, shape, seed) {
        var r = rng(seed ^ 0x2b7e), out = [], tries = 0;
        while (out.length < 2 && tries++ < 4000) {
            var hr = 2.9 + r() * 0.4, x = 9 + r() * 82, y = 9 + r() * (UH - 18), ok = true;
            for (var a = 0; a < 16 && ok; a++) {
                var t = a / 16 * Math.PI * 2;
                if (inside(shape, x + Math.cos(t) * (hr + 2.5), y + Math.sin(t) * (hr + 2.5))) ok = false;
            }
            if (ok && inside(shape, x, y)) ok = false;
            for (var h = 0; h < out.length && ok; h++) if (Math.hypot(out[h].x - x, out[h].y - y) < 30) ok = false;
            if (ok) out.push({ x: x, y: y, r: hr });
        }
        return out;
    }

    // ─── Raster: lines, silhouette, areas ────────────────────────────────────
    function drawLine(ink, pts, closed, half) {
        var n = pts.length / 2, s = N / 100, h2 = half * half;
        for (var i = 0; i < n - (closed ? 0 : 1); i++) {
            var j = (i + 1) % n;
            var x0 = pts[i * 2] * s, y0 = pts[i * 2 + 1] * s, x1 = pts[j * 2] * s, y1 = pts[j * 2 + 1] * s;
            var minx = Math.max(0, Math.floor(Math.min(x0, x1) - half)), maxx = Math.min(N - 1, Math.ceil(Math.max(x0, x1) + half));
            var miny = Math.max(0, Math.floor(Math.min(y0, y1) - half)), maxy = Math.min(NH - 1, Math.ceil(Math.max(y0, y1) + half));
            var dx = x1 - x0, dy = y1 - y0, dd = dx * dx + dy * dy || 1;
            for (var y = miny; y <= maxy; y++) {
                for (var x = minx; x <= maxx; x++) {
                    var px = x + 0.5 - x0, py = y + 0.5 - y0, t = (px * dx + py * dy) / dd;
                    t = t < 0 ? 0 : t > 1 ? 1 : t;
                    var ex = px - t * dx, ey = py - t * dy;
                    if (ex * ex + ey * ey <= h2) ink[y * N + x] = 1;
                }
            }
        }
    }
    /** Scanline fill of polygons (board units): value 1 for solids, then 0 for holes. */
    function fillPolys(mask, polys, value) {
        var s = N / 100;
        polys.forEach(function (poly) {
            var miny = 1e9, maxy = -1e9;
            poly.forEach(function (q) { miny = Math.min(miny, q[1] * s); maxy = Math.max(maxy, q[1] * s); });
            for (var y = Math.max(0, Math.floor(miny)); y <= Math.min(NH - 1, Math.ceil(maxy)); y++) {
                var cy = y + 0.5, xs = [];
                for (var i = 0, j = poly.length - 1; i < poly.length; j = i++) {
                    var yi = poly[i][1] * s, yj = poly[j][1] * s;
                    if ((yi > cy) !== (yj > cy)) xs.push(poly[i][0] * s + (cy - yi) / (yj - yi) * (poly[j][0] - poly[i][0]) * s);
                }
                xs.sort(function (a, b) { return a - b; });
                for (var k = 0; k + 1 < xs.length; k += 2) {
                    for (var x = Math.max(0, Math.ceil(xs[k] - 0.5)); x <= Math.min(N - 1, Math.floor(xs[k + 1] - 0.5)); x++) mask[y * N + x] = value;
                }
            }
        });
    }
    /** Chamfer distance (3-4, divided by 3) from every pixel to the nearest pixel where seed[i] is 1. */
    function distance(seed, edges) {
        var d = new Float32Array(N * NH), BIG = 1e6, x, y, i;
        for (i = 0; i < N * NH; i++) d[i] = seed[i] ? 0 : BIG;
        for (y = 0; y < NH; y++) for (x = 0; x < N; x++) {
            i = y * N + x; var v = d[i];
            if (edges && (x === 0 || y === 0)) v = Math.min(v, 3);
            if (x > 0) v = Math.min(v, d[i - 1] + 3);
            if (y > 0) { v = Math.min(v, d[i - N] + 3); if (x > 0) v = Math.min(v, d[i - N - 1] + 4); if (x < N - 1) v = Math.min(v, d[i - N + 1] + 4); }
            d[i] = v;
        }
        for (y = NH - 1; y >= 0; y--) for (x = N - 1; x >= 0; x--) {
            i = y * N + x; v = d[i];
            if (edges && (x === N - 1 || y === NH - 1)) v = Math.min(v, 3);
            if (x < N - 1) v = Math.min(v, d[i + 1] + 3);
            if (y < NH - 1) { v = Math.min(v, d[i + N] + 3); if (x < N - 1) v = Math.min(v, d[i + N + 1] + 4); if (x > 0) v = Math.min(v, d[i + N - 1] + 4); }
            d[i] = v;
        }
        for (i = 0; i < N * NH; i++) d[i] /= 3;
        return d;
    }

    /**
     * Everything a picture needs: lines and hearts to draw, and on the 500x500 grid the area of
     * every pixel (labels, -1 on a line), and per area its size, whether it is inside the animal,
     * where its dot sits and whether it needs colouring.
     */
    /**
     * opts (materials chapter): scene, polygons around the animal that also take dots (ground, rocks,
     * water...); panes, lines that cut the scene into panes of glass; seams, lines between two
     * materials. The pattern then stays outside the picture.
     */
    function build(level, opts) {
        opts = opts || {};
        var shape = place(level), lines = pattern(motif(level), level.seed), animalSolid = shape.solid;
        if (opts.scene) shape.solid = opts.scene.concat(shape.solid);
        var hs = hearts(level, shape, level.seed);
        var all = lines.slice();
        hs.forEach(function (h) { all.push.apply(all, heartMotif(motif(level), h)); });
        var ink = new Uint8Array(N * NH), mask = new Uint8Array(N * NH), half = LINE * N / 100 / 2;
        fillPolys(mask, shape.solid, 1);
        fillPolys(mask, shape.holes, 0);
        var keep = null, i;
        if (opts.scene) { keep = new Uint8Array(N * NH); fillPolys(keep, animalSolid, 1); }
        var pen = keep ? new Uint8Array(N * NH) : ink;
        all.forEach(function (l) { drawLine(pen, l.p, l.closed, half); });
        if (keep) {
            for (i = 0; i < N * NH; i++) if (pen[i] && !mask[i]) ink[i] = 1;
            pen.fill(0);
            (opts.panes || []).forEach(function (l) { drawLine(pen, l.p, l.closed, half); });
            for (i = 0; i < N * NH; i++) if (pen[i] && mask[i] && !keep[i]) ink[i] = 1;
        }
        // The animal's outline: a line just outside its fill (and inside each hole).
        var out = distance(mask, false);
        for (i = 0; i < N * NH; i++) if (!mask[i] && out[i] <= half * 2) ink[i] = 1;
        // Seams between two materials (materials chapter): lines that cut only inside the animal.
        var seams = opts.seams || [];
        if (seams.length) {
            var cut = new Uint8Array(N * NH);
            seams.forEach(function (l) { drawLine(cut, l.p, false, half); });
            for (i = 0; i < N * NH; i++) if (cut[i] && mask[i]) ink[i] = 1;
        }
        // And on the grid itself: wherever two looks meet (opts.parts, painted in order), a line, so no area holds two.
        if (opts.parts) {
            var look = new Uint8Array(N * NH);
            opts.parts.forEach(function (pt) { fillPolys(look, pt.polys, pt.look); });
            fillPolys(look, shape.holes, 0);
            for (i = 0; i < N * NH; i++) {
                var v = look[i];
                if (!v) continue;
                if (i % N < N - 1 && look[i + 1] && look[i + 1] !== v) ink[i] = ink[i + 1] = 1;
                if (i + N < N * NH && look[i + N] && look[i + N] !== v) ink[i] = ink[i + N] = 1;
            }
        }
        // Areas: 4-connected pixels off the lines.
        var labels = new Int32Array(N * NH).fill(-1), regions = [], stack = new Int32Array(N * NH);
        for (i = 0; i < N * NH; i++) {
            if (ink[i] || labels[i] >= 0) continue;
            var id = regions.length, top = 0, area = 0, inn = 0, sx = 0, sy = 0;
            stack[top++] = i; labels[i] = id;
            while (top) {
                var p = stack[--top], x = p % N, y = (p - x) / N;
                area++; inn += mask[p]; sx += x; sy += y;
                if (x > 0 && !ink[p - 1] && labels[p - 1] < 0) { labels[p - 1] = id; stack[top++] = p - 1; }
                if (x < N - 1 && !ink[p + 1] && labels[p + 1] < 0) { labels[p + 1] = id; stack[top++] = p + 1; }
                if (y > 0 && !ink[p - N] && labels[p - N] < 0) { labels[p - N] = id; stack[top++] = p - N; }
                if (y < NH - 1 && !ink[p + N] && labels[p + N] < 0) { labels[p + N] = id; stack[top++] = p + N; }
            }
            regions.push({ id: id, area: area, inside: inn * 2 > area, cx: sx / area, cy: sy / area, depth: 0, dot: null, need: false });
        }
        // Each dot sits at the point of its area farthest from any line.
        var depth = distance(ink, true);
        for (i = 0; i < N * NH; i++) {
            var lab = labels[i];
            if (lab >= 0 && depth[i] > regions[lab].depth) { regions[lab].depth = depth[i]; regions[lab].dot = [i % N + 0.5, Math.floor(i / N) + 0.5]; }
        }
        var need = 0;
        regions.forEach(function (rg) {
            rg.need = rg.inside && rg.area >= MIN_AREA && rg.depth >= MIN_DEPTH;
            if (rg.need) need++;
        });
        var heartAreas = hs.map(function (h) { return labels[Math.round(h.y * N / 100) * N + Math.round(h.x * N / 100)]; });
        return { level: level, shape: shape, lines: all, seams: seams, panes: opts.panes || [], cut: keep ? animalSolid : null, hearts: hs, heartAreas: heartAreas, labels: labels, ink: ink, mask: mask, regions: regions, need: need, w: N, h: NH };
    }

    /** The area under a point of the grid, or the nearest area with a dot within `reach` pixels when the point is on a line. */
    function areaAt(pic, x, y, reach) {
        var xi = Math.floor(x), yi = Math.floor(y);
        if (xi < 0 || yi < 0 || xi >= N || yi >= NH) return -1;
        var lab = pic.labels[yi * N + xi];
        if (lab >= 0 && (pic.regions[lab].area >= MIN_AREA || pic.regions[lab].need)) return lab;
        // On a line: the nearest area with a dot within a few pixels wins (a finger on the edge of a thin
        // leg means the leg), else the nearest area at all.
        var best = -1, bd = 1e9, dot = -1, dd = 1e9, near = 4 * 4;
        for (var dy = -reach; dy <= reach; dy++) for (var dx = -reach; dx <= reach; dx++) {
            var px = xi + dx, py = yi + dy;
            if (px < 0 || py < 0 || px >= N || py >= NH) continue;
            var l = pic.labels[py * N + px], d = dx * dx + dy * dy;
            if (l < 0) continue;
            if (pic.regions[l].need && d <= near && d < dd) { dd = d; dot = l; }
            if (d < bd && (pic.regions[l].need || pic.regions[l].area >= MIN_AREA)) { bd = d; best = l; }
        }
        return dot >= 0 ? dot : best >= 0 ? best : lab;
    }

    // ─── The animal as it appears ────────────────────────────────────────────
    /**
     * Draws the animal of a picture like stained glass: the silhouette in the chapter's ink, the
     * pattern running through it as thin cream lines, eyes and other holes left white. Fits the
     * animal into a size x size square (thumbnails, the fact card), or draws it in place on the page
     * when opts.page is set (the board, scale = CSS px per unit).
     */
    function drawAnimal(ctx, level, size, opts) {
        opts = opts || {};
        var shape = place(level), ch = chapter(level.chapter), b = shape.box, k, ox, oy;
        if (opts.page) { k = opts.scale; ox = 0; oy = 0; }
        else {
            k = size * 0.86 / Math.max(b[2] - b[0], b[3] - b[1]);
            ox = size / 2 - (b[0] + b[2]) / 2 * k; oy = size / 2 - (b[1] + b[3]) / 2 * k;
        }
        function trace(polys) {
            ctx.beginPath();
            polys.forEach(function (poly) { poly.forEach(function (q, i) { ctx[i ? 'lineTo' : 'moveTo'](ox + q[0] * k, oy + q[1] * k); }); ctx.closePath(); });
        }
        ctx.save();
        ctx.fillStyle = opts.ink || ch.ink;
        trace(shape.solid); ctx.fill('nonzero');
        ctx.clip('nonzero');
        ctx.strokeStyle = opts.glass || 'rgba(250,243,226,.78)';
        ctx.lineWidth = Math.max(0.6, 0.28 * k); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        pattern(motif(level), level.seed).forEach(function (l) {
            ctx.beginPath();
            for (var j = 0; j < l.p.length; j += 2) ctx[j ? 'lineTo' : 'moveTo'](ox + l.p[j] * k, oy + l.p[j + 1] * k);
            if (l.closed) ctx.closePath();
            ctx.stroke();
        });
        ctx.restore();
        if (shape.holes.length) { ctx.fillStyle = opts.paper || ch.paper; trace(shape.holes); ctx.fill('nonzero'); }
    }

    // ─── Score ───────────────────────────────────────────────────────────────
    /** Seconds a calm, steady colouring takes: two per dot plus ten. */
    function par(need) { return need * 2 + 10; }
    /**
     * Score, HIGHER IS BETTER: 10 per dot (bigger pictures give more), a speed bonus of 4 per second
     * under par (every mistake adds 5 seconds), 50 per heart found.
     */
    function score(need, seconds, mistakes, heartsFound) {
        var t = seconds + mistakes * 5;
        return need * 10 + Math.max(0, Math.round((par(need) - t) * 4)) + heartsFound * 50;
    }
    /** One star for the picture, one for beating par (mistakes count), one for both hearts. */
    function stars(need, seconds, mistakes, heartsFound) {
        return 1 + (seconds + mistakes * 5 <= par(need) ? 1 : 0) + (heartsFound >= 2 ? 1 : 0);
    }

    /** The picture of the day: the same animal and pattern for everyone on that date (YYYY-MM-DD). */
    function daily(date) {
        var h = hash('forest-reveal:' + date), pool = LEVELS.slice(1);
        var base = pool[h % pool.length];
        return { no: -1, animal: base.animal, chapter: base.chapter, seed: (h >>> 3) || 1, date: date };
    }

    var api = {
        N: N, NH: NH, UH: UH, LINE: LINE, MIN_AREA: MIN_AREA, MIN_DEPTH: MIN_DEPTH, CHAPTERS: CHAPTERS, LEVELS: LEVELS, MAT_LEVELS: MAT_LEVELS, chapter: chapter, animal: animal, motif: motif,
        build: build, areaAt: areaAt, place: place, heartLine: heartLine, drawAnimal: drawAnimal, pattern: pattern, par: par, score: score, stars: stars, daily: daily, rng: rng, hash: hash,
    };
    if (typeof module !== 'undefined' && module.exports) module.exports = api;
    else root.ForestCore = api;
})(this);
