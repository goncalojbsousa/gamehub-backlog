/**
 * Chip Tô Rừng · the screen: drawing, touch, rounds, saving (docs/nghiep-vu/65-game-to-hien-hinh.md).
 * Game9K's own code. Rules and pictures live in forest-reveal-core.js and animal-shapes.js.
 *
 * Round: round_start on the first touch of a picture; round_end(score) once, when the hearts are
 * found or skipped. Leaving a picture midway sends round_end() with no score. HIGHER IS BETTER.
 */
(function () {
    'use strict';
    var C = window.ForestCore, N = C.N, NH = C.NH, RATIO = C.UH / 100;
    var $ = function (id) { return document.getElementById(id); };
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var CH_NAMES = {
        practice: ['Trang tập', 'Practice'], forest: ['Rừng', 'Forest'], meadow: ['Đồng cỏ', 'Meadow'],
        river: ['Sông', 'River'], mountain: ['Núi', 'Mountain'], sea: ['Biển', 'Sea'], materials: ['Phủ chất liệu', 'Materials'],
    };
    // The materials chapter (doc 68): its code and textures load only when it opens.
    var M = null, MU = null;
    function isMat(lv) { return !!lv && lv.chapter === 'materials'; }
    function listOf(lv) { return isMat(lv) ? C.MAT_LEVELS : C.LEVELS; }
    /** The first open picture of the chapter not solved yet. */
    function openMat() { start(C.MAT_LEVELS.filter(function (l) { return !saved[l.key] && unlocked(l); })[0] || C.MAT_LEVELS[0]); }
    function withMat(cb) {
        if (M) return cb();
        var s = document.createElement('script');
        s.src = 'forest-reveal-materials.js';
        s.onload = function () { M = window.ForestMat; MU = M.ui(G); cb(); };
        s.onerror = function () { coach(T('Chưa mở được chương này, thử lại sau.', 'This chapter could not open; try again later.')); };
        document.head.appendChild(s);
    }
    function chName(id) { var n = CH_NAMES[id]; return T(n[0], n[1]); }
    function animalName(id) { var a = C.animal(id); return T(a.vi, a.en); }
    function today() {
        var d = new Date();
        return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    }

    // ─── Saved on this device: best score, stars and hearts of every picture (cookie for /g/ only) ───
    var COOKIE = 'g9k_forest';
    var KNOWN = {};
    C.LEVELS.concat(C.MAT_LEVELS).forEach(function (l) { KNOWN[l.key] = true; });
    function loadSave() {
        var m = new RegExp('(?:^|;\\s*)' + COOKIE + '=([^;]*)').exec(document.cookie), out = {};
        if (!m) return out;
        decodeURIComponent(m[1]).split('|').forEach(function (it) {
            var f = it.split(':');
            // Saved under the animal's id (stable when pictures are added or dropped); an id this
            // version no longer has, or an old numbered entry, is skipped.
            if (f.length === 4 && (KNOWN[f[0]] || /^d\d{8}$/.test(f[0]))) out[f[0]] = { p: +f[1] || 0, s: +f[2] || 0, h: +f[3] || 0 };
        });
        return out;
    }
    var saved = loadSave();
    function store(key, p, s, h) {
        var o = saved[key] || { p: 0, s: 0, h: 0 }, rec = p > o.p;
        saved[key] = { p: Math.max(o.p, p), s: Math.max(o.s, s), h: Math.max(o.h, h) };
        // Keep only the last week of daily pictures.
        var days = Object.keys(saved).filter(function (k) { return k.charAt(0) === 'd'; }).sort();
        while (days.length > 7) delete saved[days.shift()];
        var text = Object.keys(saved).map(function (k) { var v = saved[k]; return k + ':' + v.p + ':' + v.s + ':' + v.h; }).join('|');
        document.cookie = COOKIE + '=' + encodeURIComponent(text) + ';path=/g/;max-age=31536000;samesite=lax';
        return rec;
    }
    function doneCount() { var n = 0; C.LEVELS.forEach(function (l) { if (saved[l.key]) n++; }); return n; }
    /** Solving picture k opens up to k+3, within its own list (the materials chapter has its own). */
    function unlocked(lv) {
        var top = -1;
        listOf(lv).forEach(function (l) { if (saved[l.key]) top = Math.max(top, l.no); });
        return lv.no <= top + 3;
    }
    function nextLevel() {
        for (var i = 0; i < C.LEVELS.length; i++) if (!saved[C.LEVELS[i].key] && unlocked(C.LEVELS[i])) return i;
        return 1;
    }

    // ─── State ───────────────────────────────────────────────────────────────
    var level = null, pic = null, ch = null, dailyKey = null;
    var filled = null, left = 0, mistakes = 0, phase = 'color', playing = false;
    var found = [false, false], heartStart = 0, heartHint = [0, 0], coloredMs = 0;
    var clock = Clock(function (ms) { $('time').textContent = clockText(Math.floor(ms / 1000)); });
    var order = null, offs = null, boxes = null; // pixels of every area, grouped
    var rmat = null; // materials chapter: the material of every area (the orbs and fill layers live in forest-reveal-materials.js)

    // ─── Canvas ──────────────────────────────────────────────────────────────
    var board = $('board'), frame = $('frame'), ctx = board.getContext('2d');
    var B = 300, BH = 375, dpr = 1, k = 3; // board width and height in CSS px, device ratio, CSS px per board unit
    var fillCv = document.createElement('canvas'), fctx; fillCv.width = N; fillCv.height = NH;
    fctx = fillCv.getContext('2d');
    var fillImg = fctx.createImageData(N, NH);
    var lineCv = document.createElement('canvas'), silCv = document.createElement('canvas');
    var grain = null, anims = [], pops = [], raf = 0, dirty = true, reveal = 0, revealAt = 0, dirtyBox = null;

    function rgb(hex) { return [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)]; }
    function makeGrain() {
        var g = document.createElement('canvas'); g.width = g.height = 96;
        var c = g.getContext('2d'), r = C.rng(42);
        for (var i = 0; i < 900; i++) {
            c.fillStyle = 'rgba(90,70,30,' + (0.025 + r() * 0.05).toFixed(3) + ')';
            c.fillRect(r() * 96, r() * 96, 1 + r() * 1.4, 1 + r() * 1.4);
        }
        return ctx.createPattern(g, 'repeat');
    }

    function layout() {
        var stage = $('stage'), w = stage.clientWidth - 16, h = stage.clientHeight - 12, o = $('orbs');
        if (o && !o.hidden) h -= o.offsetHeight + 6; // materials chapter: the orbs sit right under the board
        if (getComputedStyle($('strip')).display !== 'none') strip();
        B = Math.max(200, Math.floor(Math.min(w, h / RATIO)));
        BH = Math.round(B * RATIO);
        frame.style.width = B + 'px'; frame.style.height = BH + 'px';
        document.documentElement.style.setProperty('--bw', B + 'px');
        dpr = Math.min(3, window.devicePixelRatio || 1);
        board.width = Math.round(B * dpr); board.height = Math.round(BH * dpr);
        k = B / 100;
        grain = makeGrain();
        if (pic) drawLines();
        dirty = true; need();
    }

    /** Pattern lines and the animal's outline at device resolution; the animal itself for the reveal. */
    function drawLines() {
        var px = board.width, py = board.height, s = px / 100;
        lineCv.width = silCv.width = px; lineCv.height = silCv.height = py;
        var c = lineCv.getContext('2d');
        c.clearRect(0, 0, px, py);
        c.strokeStyle = ch.ink; c.lineWidth = C.LINE * s; c.lineCap = 'round'; c.lineJoin = 'round';
        pic.lines.forEach(function (l) {
            c.beginPath();
            for (var j = 0; j < l.p.length; j += 2) c[j ? 'lineTo' : 'moveTo'](l.p[j] * s, l.p[j + 1] * s);
            if (l.closed) c.closePath();
            c.stroke();
        });
        // Materials chapter: the pattern stays off the animal; the seams between materials are drawn instead.
        if (pic.cut) {
            var rub = function (polys) {
                c.globalCompositeOperation = 'destination-out'; c.beginPath();
                polys.forEach(function (poly) { poly.forEach(function (q, i) { c[i ? 'lineTo' : 'moveTo'](q[0] * s, q[1] * s); }); c.closePath(); });
                c.fill('nonzero'); c.globalCompositeOperation = 'source-over';
            }, lines = function (list) { list.forEach(function (l) { c.beginPath(); for (var j = 0; j < l.p.length; j += 2) c[j ? 'lineTo' : 'moveTo'](l.p[j] * s, l.p[j + 1] * s); c.stroke(); }); };
            rub(pic.shape.solid); lines(pic.panes); rub(pic.cut); lines(pic.seams);
        }
        // Outline: a stroke twice the line width, with the inside rubbed out, so it sits just outside the fill.
        var o = document.createElement('canvas'); o.width = px; o.height = py;
        var oc = o.getContext('2d');
        function trace(polys) {
            oc.beginPath();
            polys.forEach(function (poly) { poly.forEach(function (q, i) { oc[i ? 'lineTo' : 'moveTo'](q[0] * s, q[1] * s); }); oc.closePath(); });
        }
        oc.strokeStyle = ch.ink; oc.fillStyle = '#000'; oc.lineJoin = 'round'; oc.lineWidth = C.LINE * s * 2;
        pic.shape.solid.forEach(function (poly) { trace([poly]); oc.stroke(); });
        oc.globalCompositeOperation = 'destination-out'; trace(pic.shape.solid); oc.fill('nonzero');
        oc.globalCompositeOperation = 'source-over';
        pic.shape.holes.forEach(function (poly) { trace([poly]); oc.stroke(); });
        c.drawImage(o, 0, 0);
        // The animal, crisp, for the moment it appears.
        // Like stained glass: the pattern keeps running through the animal as thin cream lines.
        var sc = silCv.getContext('2d');
        sc.clearRect(0, 0, px, py);
        if (rmat) M.drawAnimal(sc, level, 0, { page: true, scale: s, fill: M.fillFor(sc, level) });
        else C.drawAnimal(sc, level, 0, { page: true, scale: s });
    }

    function heartPath(c, x, y, r) {
        var l = C.heartLine(x, y, r).p;
        c.beginPath();
        for (var j = 0; j < l.length; j += 2) c[j ? 'lineTo' : 'moveTo'](l[j] * k, l[j + 1] * k);
        c.closePath();
    }

    function draw(now) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.fillStyle = ch.paper; ctx.fillRect(0, 0, B, BH);
        ctx.fillStyle = grain; ctx.fillRect(0, 0, B, BH);
        if (dirtyBox) {
            fctx.putImageData(fillImg, 0, 0, dirtyBox[0], dirtyBox[1], dirtyBox[2] - dirtyBox[0] + 1, dirtyBox[3] - dirtyBox[1] + 1);
            dirtyBox = null;
        }
        ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(fillCv, 0, 0, B, BH);
        if (rmat) MU.draw(ctx, B, BH);
        ctx.globalAlpha = 1 - 0.62 * reveal;
        ctx.drawImage(lineCv, 0, 0, B, BH);
        ctx.globalAlpha = 1;
        if (reveal > 0) {
            var bounce = reduce ? 1 : 1 + Math.sin(Math.min(1, reveal) * Math.PI) * 0.035;
            ctx.save();
            ctx.translate(B / 2, BH / 2); ctx.scale(bounce, bounce); ctx.translate(-B / 2, -BH / 2);
            ctx.shadowColor = 'rgba(238,154,47,' + (0.55 * Math.sin(Math.min(1, reveal) * Math.PI)).toFixed(3) + ')';
            ctx.shadowBlur = 24;
            ctx.globalAlpha = Math.min(1, reveal * 1.4);
            ctx.drawImage(silCv, 0, 0, B, BH);
            ctx.restore();
        }
        // Dots still to colour.
        if (phase === 'color') {
            var rd = Math.max(2.8, 0.78 * k), rb = Math.max(6.5, Math.min(10, 1.2 * k));
            pic.regions.forEach(function (rg) {
                if (!rg.need || filled[rg.id]) return;
                var x = rg.dot[0] / N * B, y = rg.dot[1] / N * B;
                if (rmat) return M.drawIcon(ctx, rmat[rg.id], x, y, rmat[rg.id] === MU.sel ? rb * 1.12 : rb, rmat[rg.id] === MU.sel ? ch.accent : null);
                ctx.beginPath(); ctx.arc(x, y, rd + 1.2, 0, 7); ctx.fillStyle = ch.paper; ctx.fill();
                ctx.beginPath(); ctx.arc(x, y, rd, 0, 7); ctx.fillStyle = ch.accent; ctx.fill();
            });
        }
        // A bright ring where a dot was just coloured; "+5 s" rises from where a slip was.
        pops = pops.filter(function (p) { return now - p.t < (p.text ? 1000 : 450); });
        pops.forEach(function (p) {
            if (p.text) {
                var tt = (now - p.t) / 1000, tx = Math.max(34, Math.min(B - 34, p.x)), ty = Math.max(22, p.y - 14 - tt * 22);
                ctx.globalAlpha = Math.min(1, (1 - tt) * 2.5);
                ctx.font = '800 17px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
                ctx.lineJoin = 'round'; ctx.lineWidth = 5; ctx.strokeStyle = '#fffaf0'; ctx.strokeText(p.text, tx, ty);
                ctx.fillStyle = '#c63d31'; ctx.fillText(p.text, tx, ty);
                ctx.globalAlpha = 1;
                return;
            }
            var t = (now - p.t) / 450;
            ctx.beginPath(); ctx.arc(p.x, p.y, (0.8 + t * 3.2) * k, 0, 7);
            ctx.strokeStyle = p.bad ? 'rgba(224,88,75,' + (1 - t) + ')' : 'rgba(255,214,120,' + (1 - t) + ')';
            ctx.lineWidth = Math.max(2, 0.5 * k); ctx.stroke();
        });
        // Hearts that were found, and a soft ring near one that hides too well.
        if (phase === 'hearts' || phase === 'done') {
            pic.hearts.forEach(function (h, i) {
                if (found[i]) {
                    heartPath(ctx, h.x, h.y, h.r);
                    ctx.fillStyle = '#e0584b'; ctx.fill();
                    ctx.lineWidth = Math.max(1.5, 0.35 * k); ctx.strokeStyle = '#fff'; ctx.stroke();
                } else if (heartHint[i] && phase === 'hearts') {
                    var t2 = ((now - heartHint[i]) % 1400) / 1400;
                    ctx.beginPath(); ctx.arc((h.x + 3) * k, (h.y - 2) * k, (9 + t2 * 5) * k, 0, 7);
                    ctx.strokeStyle = 'rgba(224,88,75,' + (0.5 * (1 - t2)).toFixed(3) + ')'; ctx.lineWidth = Math.max(2, 0.5 * k); ctx.stroke();
                }
            });
        }
    }

    function frameLoop(now) {
        if (!pic) { raf = 0; return; }
        if (pops.some(function (p) { return p.text; })) dirty = true;
        raf = 0;
        var busy = stepAnims(now);
        if (phase !== 'color' && reveal < 1 && revealAt) { reveal = Math.min(1, (now - revealAt) / (reduce ? 1 : 900)); busy = true; }
        if (pops.length) busy = true;
        if (phase === 'hearts' && (heartHint[0] || heartHint[1])) busy = true;
        if (busy || dirty) { draw(now); dirty = false; }
        if (busy && !document.hidden) raf = requestAnimationFrame(frameLoop);
    }
    function need() { if (!raf && !document.hidden) raf = requestAnimationFrame(frameLoop); }
    document.addEventListener('visibilitychange', function () { if (!document.hidden) { dirty = true; need(); } });

    /** What the materials chapter's code may see and do in this screen. */
    var G = {
        get pic() { return pic; }, get level() { return level; }, get filled() { return filled; }, get phase() { return phase; },
        board: board, ctx: ctx, T: T, FX: FX, coach: coach, miss: function (id, g, e) { miss(id, g, e); },
        redraw: function () { if (pic) drawLines(); dirty = true; need(); },
    };

    // ─── Areas: pixel lists and the spreading fill ───────────────────────────
    var edge = null, edgeOffs = null, cover2 = null; // ink pixels next to each area, and how many coloured areas cover each
    function index() {
        var n = pic.regions.length, count = new Int32Array(n + 1), labels = pic.labels, ink = pic.ink, total = N * NH, i;
        for (i = 0; i < total; i++) if (labels[i] >= 0) count[labels[i] + 1]++;
        offs = new Int32Array(n + 1);
        for (i = 0; i < n; i++) offs[i + 1] = offs[i] + count[i + 1];
        var at = offs.slice(0, n);
        order = new Int32Array(offs[n]);
        boxes = [];
        for (i = 0; i < n; i++) boxes.push([N, NH, 0, 0]);
        for (i = 0; i < total; i++) {
            var l = labels[i];
            if (l < 0) continue;
            order[at[l]++] = i;
            var x = i % N, y = (i - x) / N, b = boxes[l];
            if (x < b[0]) b[0] = x; if (y < b[1]) b[1] = y; if (x > b[2]) b[2] = x; if (y > b[3]) b[3] = y;
        }
        // A coloured area also colours the line pixels within 2 px of it, so two coloured
        // neighbours meet with no light seam (the line is drawn over in the same ink).
        var pairs = [];
        for (i = 0; i < total; i++) {
            if (!ink[i]) continue;
            var px = i % N, py = (i - px) / N, seen0 = -1, seen1 = -1, seen2 = -1;
            for (var dy = -2; dy <= 2; dy++) for (var dx = -2; dx <= 2; dx++) {
                var qx = px + dx, qy = py + dy;
                if (qx < 0 || qy < 0 || qx >= N || qy >= NH) continue;
                var q = labels[qy * N + qx];
                if (q < 0 || q === seen0 || q === seen1 || q === seen2) continue;
                if (seen0 < 0) seen0 = q; else if (seen1 < 0) seen1 = q; else seen2 = q;
                pairs.push(q, i);
            }
        }
        var ec = new Int32Array(n + 1);
        for (i = 0; i < pairs.length; i += 2) ec[pairs[i] + 1]++;
        edgeOffs = new Int32Array(n + 1);
        for (i = 0; i < n; i++) edgeOffs[i + 1] = edgeOffs[i] + ec[i + 1];
        var eat = edgeOffs.slice(0, n);
        edge = new Int32Array(edgeOffs[n]);
        for (i = 0; i < pairs.length; i += 2) edge[eat[pairs[i]]++] = pairs[i + 1];
    }
    /** Ink colour under the lines around an area: on when it is coloured, off when no coloured area touches it any more. */
    var edgeOn = null;
    function edges(id, on) {
        if (!edgeOn || edgeOn.length !== pic.regions.length) edgeOn = new Uint8Array(pic.regions.length);
        if (!!edgeOn[id] === on) return;
        edgeOn[id] = on ? 1 : 0;
        var data = fillImg.data, c = rgb(ch.ink);
        for (var j = edgeOffs[id]; j < edgeOffs[id + 1]; j++) {
            var p = edge[j], q = p * 4;
            cover2[p] = Math.max(0, cover2[p] + (on ? 1 : -1));
            if (cover2[p]) { data[q] = c[0]; data[q + 1] = c[1]; data[q + 2] = c[2]; data[q + 3] = 255; } else data[q + 3] = 0;
        }
        var b = boxes[id], e = [Math.max(0, b[0] - 2), Math.max(0, b[1] - 2), Math.min(N - 1, b[2] + 2), Math.min(NH - 1, b[3] + 2)];
        dirtyBox = dirtyBox ? [Math.min(dirtyBox[0], e[0]), Math.min(dirtyBox[1], e[1]), Math.max(dirtyBox[2], e[2]), Math.max(dirtyBox[3], e[3])] : e;
    }
    function paint(id, x, y, color, done, layer) {
        var b = boxes[id];
        var far = Math.max(Math.hypot(b[0] - x, b[1] - y), Math.hypot(b[2] - x, b[1] - y), Math.hypot(b[0] - x, b[3] - y), Math.hypot(b[2] - x, b[3] - y));
        anims = anims.filter(function (a) { return a.id !== id; });
        anims.push({ id: id, x: x, y: y, r: reduce ? far + 1 : 0, far: far + 1, color: color, start: performance.now(), done: done, layer: layer >= 0 ? layer : -1 });
        need();
    }
    function stepAnims(now) {
        if (!anims.length) return false;
        anims.forEach(function (a) {
            a.r = reduce ? a.far : Math.min(a.far, (now - a.start) * 0.9 + 4); // grid pixels per ms
            var r2 = a.r * a.r, c = a.color, L = a.layer >= 0 ? MU.layer(a.layer) : null, data = L ? L.img.data : fillImg.data;
            for (var j = offs[a.id]; j < offs[a.id + 1]; j++) {
                var p = order[j], px = p % N, py = (p - px) / N, dx = px - a.x, dy = py - a.y;
                if (dx * dx + dy * dy <= r2) {
                    var q = p * 4;
                    if (c) { data[q] = c[0]; data[q + 1] = c[1]; data[q + 2] = c[2]; data[q + 3] = c[3]; } else data[q + 3] = 0;
                }
            }
            var b = boxes[a.id];
            if (L) return MU.touched(L, b);
            dirtyBox = dirtyBox ? [Math.min(dirtyBox[0], b[0]), Math.min(dirtyBox[1], b[1]), Math.max(dirtyBox[2], b[2]), Math.max(dirtyBox[3], b[3])] : b.slice();
        });
        var finished = anims.filter(function (a) { return a.r >= a.far; });
        anims = anims.filter(function (a) { return a.r < a.far; });
        finished.forEach(function (a) { if (a.done) a.done(); });
        return true;
    }

    // ─── A picture ───────────────────────────────────────────────────────────
    function quit() {
        if (playing) { playing = false; G9K.roundEnd(); } // left midway: no score
        clock.stop();
    }
    function start(lv) {
        if (isMat(lv) && !M) return withMat(function () { start(lv); });
        quit();
        level = lv; dailyKey = lv.date ? 'd' + lv.date.replace(/-/g, '') : null;
        ch = C.chapter(lv.chapter);
        var root = document.documentElement.style;
        root.setProperty('--paper', ch.paper); root.setProperty('--ink', ch.ink); root.setProperty('--tint', ch.tint); root.setProperty('--accent', ch.accent);
        pic = isMat(lv) ? M.build(lv) : C.build(lv);
        rmat = isMat(lv) ? pic.mats : null;
        filled = new Uint8Array(pic.regions.length);
        left = pic.need; mistakes = 0; phase = 'color'; found = [false, false]; heartHint = [0, 0];
        reveal = 0; revealAt = 0; anims = []; pops = [];
        fillImg = fctx.createImageData(N, NH); fctx.clearRect(0, 0, N, NH); dirtyBox = null; cover2 = new Uint8Array(N * NH); edgeOn = null;
        index();
        clock.stop(); $('time').textContent = '0:00';
        $('chapName').textContent = lv.date ? T('Tranh của ngày', 'Picture of the day') : chName(lv.chapter) + ' · ' + T('Tranh ', 'Picture ') + (isMat(lv) ? lv.no + 1 : lv.no);
        $('lvName').textContent = '? ? ?';
        $('dotsLeft').textContent = left; $('miss').textContent = '0'; $('miss').classList.remove('bad');
        $('bSkip').hidden = true; $('bDaily').hidden = false;
        $('banner').classList.remove('on');
        var oldCard = frame.querySelector('.fact'); if (oldCard) oldCard.remove();
        coach(rmat ? MU.intro()
            : lv.no === 0 && !lv.date
            ? T('Chạm vào vùng có <b>chấm cam</b> để tô. Kéo ngón tay để tô liền nhiều vùng.', 'Tap every area with an <b>orange dot</b>. Drag to colour several at once.')
            : T('Tô mọi vùng có <b>chấm</b>, để trắng vùng không chấm. Con gì đang trốn?', 'Colour every area with a <b>dot</b>, leave the rest. Who is hiding?'));
        if (MU && MU.start()) layout();
        drawLines();
        dirty = true; need();
        side();
    }
    function coach(html) { $('coach').innerHTML = html; }

    function begin() {
        if (playing || phase !== 'color') return;
        playing = true;
        G9K.roundStart();
        clock.start();
    }

    // ─── Touch ───────────────────────────────────────────────────────────────
    var drag = null; // { mode: 'fill' | 'erase' | 'wait', first, moved }
    function gridAt(e) {
        // The frame shakes after a slip (FX.shake moves it a few pixels): read the board where it rests.
        var r = board.getBoundingClientRect(), t = getComputedStyle(frame).transform, m = t && t !== 'none' ? /matrix\(([^)]+)\)/.exec(t) : null;
        var sx = m ? +m[1].split(',')[4] || 0 : 0, sy = m ? +m[1].split(',')[5] || 0 : 0;
        return [(e.clientX - r.left + sx) / r.width * N, (e.clientY - r.top + sy) / r.height * NH];
    }
    function regionAt(g) { return C.areaAt(pic, g[0], g[1], 15); }
    function fillArea(id, g, e) {
        if (filled[id]) return;
        if (rmat && rmat[id] !== MU.sel) return MU.wrong(id, g, e);
        filled[id] = 1; left--;
        var c = rgb(rmat ? M.MATS[rmat[id]].flat : ch.ink);
        paint(id, g[0], g[1], [c[0], c[1], c[2], 255], function () { if (filled[id]) edges(id, true); }, rmat ? id : -1);
        if (rmat) MU.after();
        var rg = pic.regions[id];
        pops.push({ x: rg.dot[0] / N * B, y: rg.dot[1] / N * B, t: performance.now() });
        FX.sound('tap');
        $('dotsLeft').textContent = left; bump('dotsLeft');
        if (left === 0) done(e);
    }
    function eraseArea(id, g) {
        if (!filled[id]) return;
        filled[id] = 0; left++;
        edges(id, false);
        paint(id, g[0], g[1], null, null, rmat ? id : -1);
        if (rmat) MU.orbs();
        $('dotsLeft').textContent = left;
        FX.sound('drop');
    }
    function miss(id, g, e) {
        mistakes++;
        clock.add(5000);
        $('miss').textContent = mistakes; $('miss').classList.add('bad'); bump('miss');
        paint(id, g[0], g[1], [224, 88, 75, 150], function () { setTimeout(function () { if (!filled[id]) paint(id, g[0], g[1], null); }, 160); });
        pops.push({ x: g[0] / N * B, y: g[1] / N * B, t: performance.now(), bad: true });
        FX.shake(frame); FX.sound('bad');
        pops.push({ x: g[0] / N * B, y: g[1] / N * B, t: performance.now(), text: T('+5 giây', '+5 s') });
    }
    function bump(id) { var el = $(id); el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }

    board.addEventListener('pointerdown', function (e) {
        if (!pic) return;
        e.preventDefault();
        if (phase === 'hearts') return tapHeart(e);
        if (phase !== 'color') return;
        board.setPointerCapture(e.pointerId);
        var g = gridAt(e), id = regionAt(g);
        if (id < 0) return;
        begin();
        var rg = pic.regions[id];
        if (rg.need) {
            drag = { mode: filled[id] ? 'erase' : 'fill', first: id, moved: false };
            if (filled[id]) eraseArea(id, g); else fillArea(id, g, e);
        } else if (rg.inside) {
            drag = { mode: 'fill', first: id, moved: false }; // a sliver of the animal: harmless
        } else {
            drag = { mode: 'wait', first: id, moved: false, g: g, e: e };
        }
    });
    board.addEventListener('pointermove', function (e) {
        if (!drag || phase !== 'color') return;
        var g = gridAt(e), id = regionAt(g);
        if (id < 0 || id === drag.first && !drag.moved) return;
        drag.moved = true;
        if (drag.mode === 'wait') drag.mode = 'fill'; // a drag that starts off the dots only paints dots
        var rg = pic.regions[id];
        if (!rg.need) return;
        if (rmat && drag.mode === 'fill' && rmat[id] !== MU.sel) return; // a drag only covers dots of the chosen material
        if (drag.mode === 'fill') fillArea(id, g, e); else eraseArea(id, g);
    });
    function up() {
        if (drag && drag.mode === 'wait' && !drag.moved && phase === 'color') miss(drag.first, drag.g, drag.e);
        drag = null;
    }
    board.addEventListener('pointerup', up);
    board.addEventListener('pointercancel', function () { drag = null; });

    // ─── The animal appears, then the hearts ─────────────────────────────────
    function done() {
        coloredMs = clock.ms();
        clock.stop();
        phase = 'reveal';
        drag = null;
        // Slivers of the animal too small for a dot fill themselves.
        var c = rgb(ch.ink);
        pic.regions.forEach(function (rg) {
            if (!rg.inside || rg.need) return;
            var cc = rmat ? rgb(M.MATS[rmat[rg.id]].flat) : c;
            paint(rg.id, rg.dot ? rg.dot[0] : rg.cx, rg.dot ? rg.dot[1] : rg.cy, [cc[0], cc[1], cc[2], 255], function () { edges(rg.id, true); }, rmat ? rg.id : -1);
        });
        revealAt = performance.now();
        need();
        FX.sound('win');
        var r = board.getBoundingClientRect();
        setTimeout(function () {
            FX.confetti();
            FX.burst(r.left + r.width / 2, r.top + r.height / 2, ch.accent, 26);
        }, reduce ? 0 : 450);
        $('lvName').textContent = animalName(level.animal);
        var bn = $('banner'); bn.textContent = animalName(level.animal) + '!'; bn.classList.add('on');
        coach(T('Bạn đã tìm ra <b>' + animalName(level.animal) + '</b>!', 'You found the <b>' + animalName(level.animal) + '</b>!'));
        var mine = level;
        setTimeout(function () {
            if (phase !== 'reveal' || level !== mine) return;
            bn.classList.remove('on');
            factCard();
        }, reduce ? 500 : 1900);
    }
    /** The animal's card: its picture, its name and one short true fact. Then the hearts. */
    function factCard() {
        var a = C.animal(level.animal), card = document.createElement('div'), mf = rmat ? M.art(level) : null;
        card.className = 'fact' + (mf ? ' mat' : '');
        card.setAttribute('role', 'dialog');
        card.innerHTML = '<canvas width="168" height="168"></canvas><div><small>' + T('Bạn có biết?', 'Did you know?') + '</small><b>' + animalName(level.animal) + '</b><p>' + T(a.fact[0], a.fact[1]) + '</p>' +
            (mf ? MU.factHtml() : '') +
            '<button type="button" class="go">' + T('Tìm 2 hình trái tim <span aria-hidden="true">♥</span> giấu trong hoa văn', 'Find the 2 heart shapes <span aria-hidden="true">♥</span> hidden in the pattern') + '</button></div>';
        frame.appendChild(card);
        var cv = card.querySelector('canvas'), c2 = cv.getContext('2d');
        c2.fillStyle = ch.paper; c2.fillRect(0, 0, 168, 168);
        if (mf) MU.factDraw(card, c2);
        else C.drawAnimal(c2, level, 168);
        var go = card.querySelector('button');
        go.onclick = function () {
            card.remove();
            if (phase !== 'reveal') return;
            phase = 'hearts';
            heartStart = performance.now();
            $('bSkip').hidden = false; $('bDaily').hidden = true;
            heartCoach();
            dirty = true; need();
            setTimeout(hintHeart, 18000);
        };
        go.focus({ preventScroll: true });
    }
    function heartCoach() {
        var n = found.filter(Boolean).length;
        coach(T('Tìm <span class="h">2 hình trái tim ♥</span> giấu trong hoa văn: ', 'Find the <span class="h">2 heart shapes ♥</span> hidden in the pattern: ') + '<b>' + n + '/2</b>');
    }
    function hintHeart() {
        if (phase !== 'hearts') return;
        var i = found[0] ? 1 : 0;
        if (!found[i] && !heartHint[i]) { heartHint[i] = performance.now(); need(); }
    }
    function tapHeart(e) {
        var g = gridAt(e), x = g[0] / N * 100, y = g[1] / N * 100;
        for (var i = 0; i < pic.hearts.length; i++) {
            var h = pic.hearts[i];
            if (!found[i] && Math.hypot(h.x - x, h.y - y) <= h.r + 3) {
                found[i] = true; heartHint[i] = 0;
                FX.burst(e.clientX, e.clientY, '#e0584b', 16); FX.sound('good');
                pops.push({ x: g[0] / N * B, y: g[1] / N * B - 8, t: performance.now(), text: '+50' });
                heartCoach(); dirty = true; need();
                if (found[0] && found[1]) setTimeout(finish, 650);
                else setTimeout(hintHeart, 15000);
                return;
            }
        }
        pops.push({ x: g[0] / N * B, y: g[1] / N * B, t: performance.now() });
        need();
    }
    $('bSkip').onclick = function () { if (phase === 'hearts') finish(); };

    function finish() {
        if (phase !== 'hearts') return;
        phase = 'done';
        $('bSkip').hidden = true; $('bDaily').hidden = false;
        var hearts = found.filter(Boolean).length, sec = Math.round(coloredMs / 1000);
        var score = C.score(pic.need, sec, mistakes, hearts), stars = C.stars(pic.need, sec, mistakes, hearts);
        var key = dailyKey || level.key, prev = saved[key] ? saved[key].p : 0;
        var record = store(key, score, stars, hearts);
        if (playing) { playing = false; G9K.roundEnd(score); }
        coach(T('Tranh đã xong.', 'Picture done.'));
        dirty = true; need(); side();
        setTimeout(function () { result(score, stars, hearts, sec, record, prev); }, reduce ? 0 : 500);
    }

    // ─── End cover ───────────────────────────────────────────────────────────
    var cover = null;
    function closeCover() { if (cover) { cover.remove(); cover = null; } }
    function miniPicture(cv, lv, solved) {
        var c = cv.getContext('2d'), w = cv.width, chp = C.chapter(lv.chapter);
        c.fillStyle = chp.paper; c.fillRect(0, 0, w, w);
        if (!solved || isMat(lv) && !M) {
            // Not done yet: a few pattern-like strokes and a question mark.
            c.strokeStyle = chp.ink + '55'; c.lineWidth = Math.max(1, w / 90);
            var r = C.rng(lv.seed);
            for (var i = 0; i < 6; i++) { c.beginPath(); var x = r() * w; c.moveTo(x, 0); c.lineTo(x + (r() - 0.5) * w * 0.3, w); c.stroke(); }
            c.fillStyle = chp.ink + '99'; c.font = '800 ' + Math.round(w * 0.36) + 'px system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
            c.fillText('?', w / 2, w / 2 + w * 0.03);
            return;
        }
        if (isMat(lv) && M) M.drawAnimal(c, lv, w, { fill: M.fillFor(c, lv) });
        else if (!isMat(lv)) C.drawAnimal(c, lv, w);
    }
    function result(score, stars, hearts, sec, record, prev) {
        closeCover();
        cover = document.createElement('div');
        cover.className = 'cover';
        var name = animalName(level.animal);
        cover.innerHTML = '<canvas class="pic" width="300" height="300"></canvas>' +
            '<h1>' + name + '</h1>' +
            '<div class="stars" aria-label="' + stars + '/3">' + [1, 2, 3].map(function (i) { return '<i class="' + (i <= stars ? '' : 'off') + '">★</i>'; }).join('') + '</div>' +
            '<div class="score">' + num(score) + '</div>' +
            '<div class="row"><span>⏱ ' + clockText(sec) + '</span><span>✕ ' + mistakes + '</span><span style="color:#e0584b">♥ ' + hearts + '/2</span></div>' +
            '<p>' + (record && prev ? T('Kỷ lục mới của tranh này!', 'New best for this picture!') : prev ? T('Kỷ lục tranh này: ', 'Best for this picture: ') + num(prev) : starTip(stars, hearts)) + '</p>' +
            '<button class="go" type="button">' + (level.date ? T('Chọn tranh khác', 'More pictures') : T('Tranh tiếp →', 'Next picture →')) + '</button>' +
            '<button class="link" type="button">' + T('Tô lại tranh này', 'Colour it again') + '</button>';
        document.body.appendChild(cover);
        miniPicture(cover.querySelector('canvas'), level, true);
        var go = cover.querySelector('.go'), again = cover.querySelector('.link');
        go.onclick = function () {
            closeCover();
            if (level.date) return openPicker();
            var list = listOf(level);
            start(level.no + 1 < list.length ? list[level.no + 1] : C.LEVELS[nextLevel()]);
        };
        again.onclick = function () { closeCover(); start(level); };
        go.focus({ preventScroll: true });
        var mine = cover;
        Chip(function () { return cover === mine; }, 'result', { el: cover, score: score, won: true, key: dailyKey ? 'day' : (isMat(level) ? 'm' : 'p') + level.no, isRecord: record, best: record ? undefined : prev || undefined });
    }
    function starTip(stars, hearts) {
        if (stars === 3) return T('Ba sao: nhanh, chính xác và tìm đủ tim.', 'Three stars: quick, careful, both hearts.');
        if (hearts < 2) return T('Tìm đủ 2 hình trái tim để có thêm một sao.', 'Find both heart shapes for one more star.');
        return T('Tô nhanh hơn, ít chạm nhầm hơn để có thêm một sao.', 'Colour faster with fewer slips for one more star.');
    }

    // ─── Picture picker ──────────────────────────────────────────────────────
    function openPicker() {
        // Solved pictures of the materials chapter are drawn by its code: load it first (a small local file).
        if (!M && C.MAT_LEVELS.some(function (l) { return saved[l.key]; })) return withMat(openPicker);
        var box = $('sheetBox');
        box.innerHTML = '<h2><span id="sheetTitle">' + T('Chọn tranh', 'Pictures') + '</span><button class="x" type="button" aria-label="' + T('Đóng', 'Close') + '">✕</button></h2>';
        var day = C.daily(today()), dk = 'd' + today().replace(/-/g, '');
        var d = document.createElement('button');
        d.type = 'button'; d.className = 'card daily';
        d.innerHTML = '<i>📅</i><span><b>' + T('Tranh của ngày', 'Picture of the day') + '</b><small>' + (saved[dk] ? T('Điểm hôm nay: ', 'Today: ') + num(saved[dk].p) : T('Cùng một tranh cho mọi người hôm nay', 'The same picture for everyone today')) + '</small></span>';
        d.onclick = function () { closePicker(); start(day); };
        var m = document.createElement('button'), mg = C.MAT_LEVELS.filter(function (l) { return saved[l.key]; }).length;
        m.type = 'button'; m.className = 'card daily matc';
        m.innerHTML = '<i>🪵</i><span><b>' + chName('materials') + ' · ' + T('Mới', 'New') + '</b><small>' + T('Gỗ, đá, lá, nước, cỏ, tuyết', 'Wood, stone, leaf, water, grass, snow') + ' · ' + mg + '/' + C.MAT_LEVELS.length + '</small></span>';
        m.onclick = function () { closePicker(); openMat(); };
        var top = document.createElement('div'); top.className = 'cards'; top.appendChild(d); top.appendChild(m);
        box.appendChild(top);
        C.CHAPTERS.concat([C.chapter('materials')]).forEach(function (chp) {
            var lvls = (chp.id === 'materials' ? C.MAT_LEVELS : C.LEVELS).filter(function (l) { return l.chapter === chp.id; });
            var got = lvls.filter(function (l) { return saved[l.key]; }).length;
            var hearts = lvls.reduce(function (n, l) { return n + (saved[l.key] ? saved[l.key].h : 0); }, 0);
            var head = document.createElement('div'); head.className = 'chap';
            head.innerHTML = '<span style="color:' + chp.ink + '">' + chName(chp.id) + '</span><small>' + got + '/' + lvls.length + (chp.id === 'practice' ? '' : ' · <span style="color:#e0584b">♥ ' + hearts + '/' + lvls.length * 2 + '</span>') + '</small>';
            box.appendChild(head);
            var grid = document.createElement('div'); grid.className = 'cards';
            lvls.forEach(function (l) {
                var b = document.createElement('button'), s = saved[l.key];
                b.type = 'button'; b.className = 'card' + (level === l ? ' cur' : '');
                b.disabled = !unlocked(l);
                b.setAttribute('aria-label', (s ? animalName(l.animal) : T('Tranh ', 'Picture ') + (isMat(l) ? l.no + 1 : l.no)) + (b.disabled ? T(' (chưa mở)', ' (locked)') : ''));
                var cv = document.createElement('canvas'); cv.width = cv.height = 160;
                b.appendChild(cv);
                b.insertAdjacentHTML('beforeend', '<span class="no">' + (isMat(l) ? l.no + 1 : l.no || T('Tập', 'Try')) + '</span>' + (s ? '<span class="st">' + '★★★'.slice(0, s.s) + '</span>' + (s.h ? '<span class="ht">♥' + s.h + '</span>' : '') : ''));
                miniPicture(cv, l, !!s);
                b.onclick = function () { closePicker(); start(l); };
                grid.appendChild(b);
            });
            box.appendChild(grid);
        });
        $('sheet').hidden = false;
        box.querySelector('.x').onclick = closePicker;
        box.querySelector('.x').focus({ preventScroll: true });
    }
    function closePicker() { $('sheet').hidden = true; }
    $('sheet').addEventListener('click', function (e) { if (e.target === $('sheet')) closePicker(); });
    addEventListener('keydown', function (e) { if (e.key === 'Escape' && !$('sheet').hidden) closePicker(); });
    $('pick').onclick = openPicker;
    $('bPick').onclick = openPicker;
    $('bDaily').onclick = function () { closeCover(); start(C.daily(today())); };

    // ─── The chapter's pictures under the board (phones) ─────────────────────
    function strip() {
        var el = $('strip');
        el.innerHTML = '';
        if (!level || level.date) {
            el.insertAdjacentHTML('beforeend', '<span>📅 ' + T('Tranh của ngày', 'Picture of the day') + '</span>');
            return;
        }
        var lvls = listOf(level).filter(function (l) { return l.chapter === level.chapter; });
        lvls.forEach(function (l) {
            var b = document.createElement('button'), cv = document.createElement('canvas');
            b.type = 'button'; b.className = l.no === level.no ? 'cur' : '';
            b.disabled = !unlocked(l);
            b.setAttribute('aria-label', saved[l.key] ? animalName(l.animal) : T('Tranh ', 'Picture ') + (l.no || T('tập', 'practice')));
            cv.width = cv.height = 92; b.appendChild(cv);
            miniPicture(cv, l, !!saved[l.key]);
            b.onclick = function () { if (l.no !== level.no) start(l); };
            el.appendChild(b);
        });
        var h = lvls.reduce(function (n, l) { return n + (saved[l.key] ? saved[l.key].h : 0); }, 0);
        if (level.chapter !== 'practice') el.insertAdjacentHTML('beforeend', '<span style="color:#e0584b">♥ ' + h + '/' + lvls.length * 2 + '</span>');
    }

    // ─── Side column (laptops) ───────────────────────────────────────────────
    function side() {
        if (getComputedStyle($('strip')).display !== 'none') strip();
        var el = $('side');
        if (getComputedStyle(el).display === 'none') return;
        var rows = C.CHAPTERS.filter(function (c) { return c.id !== 'practice'; }).concat([C.chapter('materials')]).map(function (chp) {
            var lvls = (chp.id === 'materials' ? C.MAT_LEVELS : C.LEVELS).filter(function (l) { return l.chapter === chp.id; });
            var got = lvls.filter(function (l) { return saved[l.key]; }).length;
            var h = lvls.reduce(function (n, l) { return n + (saved[l.key] ? saved[l.key].h : 0); }, 0);
            return '<span>' + chName(chp.id) + '</span><span>' + got + '/' + lvls.length + '</span><span>♥ ' + h + '</span>';
        }).join('');
        var s = saved[level && !level.date ? level.key : dailyKey];
        el.innerHTML = '<section><h2>' + T('Chip Tô Rừng', 'Chip Forest Reveal') + '</h2><p>' +
            T('Tô mọi vùng có chấm cam, để trắng vùng không chấm. Tô đủ thì một con vật hiện ra; rồi tìm 2 hình trái tim giấu trong hoa văn.', 'Colour every area with an orange dot and leave the rest. An animal appears; then find the 2 heart shapes hidden in the pattern.') +
            '</p></section>' +
            '<section><h3>' + T('Cách chơi', 'How to play') + '</h3><ul>' +
            '<li>' + T('Bấm hoặc kéo chuột qua các chấm để tô.', 'Click or drag across the dots.') + '</li>' +
            '<li>' + T('Bấm vào vùng đã tô để bỏ tô.', 'Click a coloured area to clear it.') + '</li>' +
            '<li>' + T('Bấm nhầm vùng không chấm: cộng 5 giây.', 'A click on an area without a dot adds 5 s.') + '</li>' +
            (rmat ? MU.tip() : '') +
            '</ul></section>' +
            '<section><h3>' + T('Tiến độ', 'Progress') + ' · ' + doneCount() + '/' + C.LEVELS.length + '</h3><div class="prog">' + rows + '</div>' +
            (s ? '<p style="margin-top:8px">' + T('Kỷ lục tranh này: ', 'Best for this picture: ') + '<b>' + num(s.p) + '</b></p>' : '') +
            '<button type="button" id="sPick">🗂 ' + T('Chọn tranh', 'Pictures') + '</button><button type="button" id="sDaily">📅 ' + T('Tranh của ngày', 'Picture of the day') + '</button>' +
            '<button type="button" id="sMat">🪵 ' + chName('materials') + '</button></section>';
        $('sPick').onclick = openPicker;
        $('sMat').onclick = function () { closeCover(); openMat(); };
        $('sDaily').onclick = function () { closeCover(); start(C.daily(today())); };
    }

    // ─── Words, size, first picture ──────────────────────────────────────────
    document.title = T('Chip Tô Rừng', 'Chip Forest Reveal');
    $('dotsLbl').textContent = T('chấm', 'dots'); $('timeLbl').textContent = T('thời gian', 'time'); $('missLbl').textContent = T('lỗi', 'slips');
    $('bPickT').textContent = T('Chọn tranh', 'Pictures'); $('bDailyT').textContent = T('Tranh ngày', 'Daily'); $('bSkipT').textContent = T('Bỏ qua tim', 'Skip hearts');
    board.setAttribute('aria-label', T('Tranh tô: chạm vào các vùng có chấm', 'Picture: tap the areas with a dot'));
    FX.soundButton(document.querySelector('.top'));
    addEventListener('resize', function () { layout(); side(); });
    var wanted = /[?&]level=(\d+)/.exec(location.search), wantMat = /[?&]materials=(\d+)/.exec(location.search);
    if (wantMat) start(C.MAT_LEVELS[Math.min(C.MAT_LEVELS.length - 1, +wantMat[1])]);
    else start(C.LEVELS[wanted ? Math.min(C.LEVELS.length - 1, +wanted[1]) : nextLevel()]);
    layout();
    G9K.ready();
})();
