/**
 * Chip Tranh Ô Số · the screen: drawing, touch, keys, rounds, saving (docs/nghiep-vu/65-game-to-hien-hinh.md).
 * Game9K's own code. Rules, solver and levels live in grid-reveal-core.js.
 *
 * Round: round_start on the first move of a puzzle; round_end(score) once, when the picture is
 * complete. Leaving a puzzle midway sends round_end() with no score. HIGHER IS BETTER.
 */
(function () {
    'use strict';
    var G = window.GridCore, S = window.AnimalShapes;
    var $ = function (id) { return document.getElementById(id); };
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var STAGE = {
        warm: { vi: 'Làm quen', en: 'Warm-up', ink: '#2f6b4f' },
        small: { vi: 'Dễ · 10×10', en: 'Easy · 10×10', ink: '#1d5a6a' },
        mid: { vi: 'Vừa · 12×12', en: 'Medium · 12×12', ink: '#3b4a86' },
        big: { vi: 'Khó · 15×15', en: 'Hard · 15×15', ink: '#1b3c63' },
    };
    function stageName(id) { return T(STAGE[id].vi, STAGE[id].en); }
    function animal(id) { for (var i = 0; i < S.ANIMALS.length; i++) if (S.ANIMALS[i].id === id) return S.ANIMALS[i]; return null; }
    function animalName(id) { var a = animal(id); return a ? T(a.vi, a.en) : id; }
    function today() {
        var d = new Date();
        return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    }
    G.LEVELS.forEach(function (l, i) { l.no = i; l.key = l.a + l.g.indexOf('/'); }); // key: animal and size, e.g. cat10

    // ─── Saved on this device (cookie for /g/ only) ──────────────────────────
    var COOKIE = 'g9k_grid';
    var KNOWN = {};
    G.LEVELS.forEach(function (l) { KNOWN[l.key] = true; });
    function loadSave() {
        var m = new RegExp('(?:^|;\\s*)' + COOKIE + '=([^;]*)').exec(document.cookie), out = {};
        if (!m) return out;
        decodeURIComponent(m[1]).split('|').forEach(function (it) {
            var f = it.split(':');
            // Saved under animal and size (stable when puzzles are added or dropped); a puzzle this
            // version no longer has, or an old numbered entry, is skipped.
            if (f.length === 3 && (KNOWN[f[0]] || /^d\d{8}$/.test(f[0]))) out[f[0]] = { p: +f[1] || 0, s: +f[2] || 0 };
        });
        return out;
    }
    var saved = loadSave();
    function store(key, p, s) {
        var o = saved[key] || { p: 0, s: 0 }, rec = p > o.p;
        saved[key] = { p: Math.max(o.p, p), s: Math.max(o.s, s) };
        var days = Object.keys(saved).filter(function (k) { return k.charAt(0) === 'd'; }).sort();
        while (days.length > 7) delete saved[days.shift()];
        document.cookie = COOKIE + '=' + encodeURIComponent(Object.keys(saved).map(function (k) { return k + ':' + saved[k].p + ':' + saved[k].s; }).join('|')) + ';path=/g/;max-age=31536000;samesite=lax';
        return rec;
    }
    function unlocked(no) {
        var top = -1;
        G.LEVELS.forEach(function (l) { if (saved[l.key]) top = Math.max(top, l.no); });
        return no <= top + 3;
    }
    function nextLevel() {
        for (var i = 0; i < G.LEVELS.length; i++) if (!saved[G.LEVELS[i].key] && unlocked(i)) return i;
        return 0;
    }

    // ─── State ───────────────────────────────────────────────────────────────
    var lv = null, sol = null, cl = null, n = 0, cells = null, auto = null, born = null, wrong = [], floats = [];
    var mistakes = 0, hints = 0, playing = false, solved = false, solvedAt = 0, hintAt = null, dailyKey = null, ink = '#1d5a6a';
    var mode = 'fill', cursor = [0, 0], hover = null, pal = null;
    var clock = Clock(function (ms) { $('time').textContent = clockText(Math.floor(ms / 1000)); });

    // ─── Geometry and drawing ────────────────────────────────────────────────
    var board = $('board'), ctx = board.getContext('2d');
    var W = 300, H = 300, dpr = 1, cs = 20, f = 14, LW = 40, TH = 40, PAD = 8;
    function maxLen(list) { return list.reduce(function (m, c) { return Math.max(m, Math.max(1, c.length)); }, 1); }
    function layout() {
        var stage = $('stage'), aw = stage.clientWidth - 12, ah = stage.clientHeight - 8;
        // Widest row of clues, in characters plus gaps (two-digit numbers take more room).
        var rl = cl.rows.reduce(function (m, c) { var w = 0; (c.length ? c : [0]).forEach(function (v) { w += String(v).length * 0.62 + 0.42; }); return Math.max(m, w); }, 1);
        var cn = maxLen(cl.cols);
        // Font follows the cell, never under 14 px; clue bands follow the font.
        f = 16;
        for (var it = 0; it < 3; it++) {
            LW = Math.ceil(rl * f + 12); TH = Math.ceil(cn * f * 1.08 + 8);
            cs = Math.floor(Math.min((aw - LW - PAD * 2) / n, (ah - TH - PAD * 2) / n, 58));
            f = Math.max(14, Math.min(19, Math.round(cs * 0.62)));
        }
        W = LW + n * cs + PAD * 2; H = TH + n * cs + PAD * 2;
        dpr = Math.min(3, window.devicePixelRatio || 1);
        board.width = Math.round(W * dpr); board.height = Math.round(H * dpr);
        board.style.width = W + 'px'; board.style.height = H + 'px';
        board.style.borderRadius = '18px';
        board.style.boxShadow = '0 0 0 1px rgba(29,74,90,.16), 0 4px 0 rgba(29,74,90,.14), 0 18px 40px rgba(40,45,30,.16)';
        document.documentElement.style.setProperty('--bw', Math.max(W, 340) + 'px');
        board.dataset.grid = [PAD + LW, PAD + TH, cs, n].join(','); // where the cells are, for tests
        dirty = true; need();
    }
    function gx(x) { return PAD + LW + x * cs; }
    function gy(y) { return PAD + TH + y * cs; }
    function lineDone(kind, i) {
        for (var j = 0; j < n; j++) {
            var at = kind === 'r' ? i * n + j : j * n + i;
            if (sol.cells[at] === 1 && cells[at] !== 1) return false;
        }
        return true;
    }
    function hex(c) { return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]; }
    function mix(a, b, t) {
        var p = hex(a), q = hex(b);
        return 'rgb(' + [0, 1, 2].map(function (i) { return Math.round(p[i] + (q[i] - p[i]) * t); }).join(',') + ')';
    }
    function rounded(x, y, w, h, r) {
        ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
        ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
    }
    function draw(now) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.fillStyle = '#f6f0e1'; ctx.fillRect(0, 0, W, H);
        var rv = solved ? Math.min(1, (now - solvedAt) / (reduce ? 1 : 1100)) : 0;
        var x, y, i;
        // Clue bands, and the row and column under the finger.
        ctx.globalAlpha = 1 - rv;
        ctx.fillStyle = 'rgba(29,74,90,.06)';
        ctx.fillRect(gx(0), PAD, n * cs, TH - 4); ctx.fillRect(PAD, gy(0), LW - 4, n * cs);
        var hl = hover || (keyOn ? cursor : null);
        if (hl && !solved) {
            ctx.fillStyle = 'rgba(240,160,48,.16)';
            ctx.fillRect(PAD, gy(hl[1]), LW - 4 + n * cs + 4, cs);
            ctx.fillRect(gx(hl[0]), PAD, cs, TH - 4 + n * cs + 4);
        }
        // Clues.
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.font = '700 ' + f + 'px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
        ctx.textAlign = 'right';
        for (y = 0; y < n; y++) {
            var rc = cl.rows[y].length ? cl.rows[y] : [0], done = lineDone('r', y), right = PAD + LW - 8;
            ctx.fillStyle = done ? 'rgba(31,54,64,.32)' : '#1f3640';
            for (i = rc.length - 1; i >= 0; i--) {
                ctx.fillText(rc[i], right, gy(y) + cs / 2 + 1);
                right -= ctx.measureText(String(rc[i])).width + f * 0.42;
            }
        }
        ctx.textAlign = 'center';
        for (x = 0; x < n; x++) {
            var cc = cl.cols[x].length ? cl.cols[x] : [0], dn = lineDone('c', x);
            ctx.fillStyle = dn ? 'rgba(31,54,64,.32)' : '#1f3640';
            for (i = 0; i < cc.length; i++) ctx.fillText(cc[cc.length - 1 - i], gx(x) + cs / 2, PAD + TH - 8 - i * f * 1.08 - f * 0.5 + 2);
        }
        ctx.globalAlpha = 1;
        // Cells.
        ctx.fillStyle = '#fffdf7';
        ctx.globalAlpha = 1 - rv;
        ctx.fillRect(gx(0), gy(0), n * cs, n * cs);
        ctx.globalAlpha = 1;
        // The scene behind the coloured picture fades in.
        if (solved && pal) {
            ctx.globalAlpha = rv; ctx.fillStyle = pal.bg;
            rounded(gx(0) - 4, gy(0) - 4, n * cs + 8, n * cs + 8, 14); ctx.fill();
            ctx.globalAlpha = 1;
        }
        for (y = 0; y < n; y++) for (x = 0; x < n; x++) {
            var at = y * n + x, v = cells[at], cx = gx(x), cy = gy(y), wave = 0;
            var show = solved ? sol.cells[at] === 1 : v === 1;
            if (show) {
                var age = born[at] ? (now - born[at]) / 220 : 1, sc = reduce || age >= 1 ? 1 : 0.55 + 0.45 * Math.sin(Math.min(1, age) * Math.PI * 0.5) + Math.sin(Math.min(1, age) * Math.PI) * 0.12;
                if (solved) {
                    wave = Math.max(0, Math.min(1, rv * 2.2 - (x + y) / (2 * n)));
                    sc = 1 + Math.sin(wave * Math.PI) * 0.18;
                }
                var inset = solved ? 0 : 1.2, w = (cs - inset * 2) * sc;
                ctx.fillStyle = ink;
                // Solved: each cell turns to the animal's own colour as the wave passes it.
                if (solved && pal) ctx.fillStyle = mix(ink, pal.pal[+(sol.colours.charAt(at)) || 0], wave);
                rounded(cx + cs / 2 - w / 2, cy + cs / 2 - w / 2, w, w, solved ? cs * 0.12 * (1 - rv) : Math.min(5, cs * 0.18));
                ctx.fill();
                if (!solved) { ctx.fillStyle = 'rgba(255,255,255,.14)'; ctx.fillRect(cx + inset + 2, cy + inset + 2, w - 6, Math.max(2, w * 0.14)); }
            } else if (!solved && v === 0) {
                ctx.strokeStyle = auto[at] ? 'rgba(120,110,90,.26)' : 'rgba(110,100,80,.7)';
                ctx.lineWidth = Math.max(1.5, Math.min(3, cs * 0.07)); ctx.lineCap = 'round';
                var m = cs * (auto[at] ? 0.38 : 0.32);
                ctx.beginPath(); ctx.moveTo(cx + m, cy + m); ctx.lineTo(cx + cs - m, cy + cs - m); ctx.moveTo(cx + cs - m, cy + m); ctx.lineTo(cx + m, cy + cs - m); ctx.stroke();
            }
        }
        // A wrong cell flashes red, then keeps its cross.
        wrong = wrong.filter(function (w) { return now - w.t < 700; });
        wrong.forEach(function (w) {
            var t = (now - w.t) / 700;
            ctx.fillStyle = 'rgba(224,88,75,' + (0.55 * (1 - t)).toFixed(3) + ')';
            ctx.fillRect(gx(w.x), gy(w.y), cs, cs);
        });
        // Grid lines, thicker every five.
        ctx.globalAlpha = 1 - rv;
        for (i = 0; i <= n; i++) {
            var thick = i % 5 === 0 || i === n;
            ctx.strokeStyle = thick ? 'rgba(29,74,90,.55)' : 'rgba(29,74,90,.16)';
            ctx.lineWidth = thick ? 1.6 : 1;
            ctx.beginPath(); ctx.moveTo(gx(i), gy(0)); ctx.lineTo(gx(i), gy(n)); ctx.moveTo(gx(0), gy(i)); ctx.lineTo(gx(n), gy(i)); ctx.stroke();
        }
        ctx.globalAlpha = 1;
        if (keyOn && !solved) {
            ctx.strokeStyle = '#f0a030'; ctx.lineWidth = 3;
            ctx.strokeRect(gx(cursor[0]) + 1.5, gy(cursor[1]) + 1.5, cs - 3, cs - 3);
        }
        // "+10 s" rises from the wrong cell, clear on any background.
        floats = floats.filter(function (q) { return now - q.t < 1000; });
        floats.forEach(function (q) {
            var tt = (now - q.t) / 1000, tx = Math.max(40, Math.min(W - 40, q.x)), ty = Math.max(16, q.y - 6 - tt * 22);
            ctx.globalAlpha = Math.min(1, (1 - tt) * 2.5);
            ctx.font = '800 17px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.lineJoin = 'round'; ctx.lineWidth = 5; ctx.strokeStyle = '#fffaf0'; ctx.strokeText(q.text, tx, ty);
            ctx.fillStyle = '#c63d31'; ctx.fillText(q.text, tx, ty);
            ctx.globalAlpha = 1;
        });
        if (hintAt && !solved) {
            var ht = ((now - hintAt.t) % 1000) / 1000;
            ctx.strokeStyle = 'rgba(240,160,48,' + (1 - ht).toFixed(3) + ')'; ctx.lineWidth = 3;
            var grow = ht * cs * 0.5;
            ctx.strokeRect(gx(hintAt.x) - grow, gy(hintAt.y) - grow, cs + grow * 2, cs + grow * 2);
        }
        return rv < 1 || wrong.length > 0 || floats.length > 0 || (hintAt && now - hintAt.t < 3000) || born.some(function (b) { return b && now - b < 260; });
    }
    var raf = 0, dirty = true;
    function frame(now) {
        raf = 0;
        var busy = draw(now);
        dirty = false;
        if (busy && !document.hidden) raf = requestAnimationFrame(frame);
    }
    function need() { if (!raf && !document.hidden) raf = requestAnimationFrame(frame); }
    document.addEventListener('visibilitychange', function () { if (!document.hidden) need(); });

    // ─── A puzzle ────────────────────────────────────────────────────────────
    function quit() {
        if (playing) { playing = false; G9K.roundEnd(); } // left midway: no score
        clock.stop();
    }
    function start(level) {
        quit();
        lv = level; dailyKey = level.date ? 'd' + level.date.replace(/-/g, '') : null;
        sol = G.parse(level); cl = G.clues(sol); n = sol.n;
        sol.colours = (level.c || '').replace(/\//g, '');
        var an = animal(level.a); pal = an ? { pal: an.pal, bg: an.bg } : null;
        cells = new Int8Array(n * n).fill(-1); auto = new Uint8Array(n * n); born = new Array(n * n).fill(0); wrong = [];
        mistakes = 0; hints = 0; solved = false; solvedAt = 0; hintAt = null; cursor = [0, 0];
        ink = STAGE[level.stage].ink;
        document.documentElement.style.setProperty('--ink', ink);
        clock.stop(); $('time').textContent = '0:00';
        $('miss').textContent = '0'; $('miss').classList.remove('bad');
        $('stageName').textContent = level.date ? T('Tranh của ngày', 'Puzzle of the day') + ' · ' + n + '×' + n : stageName(level.stage) + ' · ' + T('Tranh ', 'Picture ') + (level.no + 1);
        $('lvName').textContent = '? ? ?';
        $('banner').classList.remove('on');
        var oldCard = document.querySelector('.fact'); if (oldCard) oldCard.remove();
        coach(level.no === 0 && !level.date
            ? T('Số bên cạnh mỗi hàng, trên mỗi cột là <b>độ dài các đoạn ô tô</b>, theo thứ tự. Thử hàng có số 5 trước!', 'The numbers give the <b>runs of filled cells</b> in each row and column, in order. Start with the 5s!')
            : T('Tô đúng các ô theo gợi ý số. Gạch ✕ ô chắc chắn trống.', 'Fill the cells the numbers ask for. Cross ✕ the cells that must stay empty.'));
        $('bHint').disabled = false;
        layout(); side();
    }
    function coach(html) { $('coach').innerHTML = html; }
    function begin() {
        if (playing || solved) return;
        playing = true;
        G9K.roundStart();
        clock.start();
    }

    /** After a move: cross out what is left of every finished line, and check for the end. */
    function settle() {
        for (var i = 0; i < n; i++) {
            var r = lineDone('r', i), c = lineDone('c', i);
            for (var j = 0; j < n; j++) {
                if (r && cells[i * n + j] === -1) { cells[i * n + j] = 0; auto[i * n + j] = 1; }
                if (c && cells[j * n + i] === -1) { cells[j * n + i] = 0; auto[j * n + i] = 1; }
            }
        }
        for (var k = 0; k < n * n; k++) if (sol.cells[k] === 1 && cells[k] !== 1) return;
        win();
    }
    /** Act on one cell. Returns false when the move was a mistake (the drag stops there). */
    function act(x, y, action, e) {
        var at = y * n + x, v = cells[at];
        if (action === 'fill') {
            if (v !== -1) return true;
            begin();
            if (sol.cells[at] === 1) {
                cells[at] = 1; born[at] = performance.now();
                FX.sound('tap');
            } else {
                cells[at] = 0; auto[at] = 0; mistakes++;
                clock.add(10000);
                wrong.push({ x: x, y: y, t: performance.now() });
                $('miss').textContent = mistakes; $('miss').classList.add('bad'); bump('miss');
                FX.shake(board); FX.sound('bad');
                floats.push({ x: gx(x) + cs / 2, y: gy(y), t: performance.now(), text: T('+10 giây', '+10 s') });
                settle(); need();
                return false;
            }
        } else if (action === 'cross') {
            if (v !== -1) return true;
            begin();
            cells[at] = 0; auto[at] = 0;
        } else if (action === 'clear') {
            if (v !== 0) return true;
            cells[at] = -1; auto[at] = 0;
        }
        settle(); need();
        return true;
    }
    function bump(id) { var el = $(id); el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }

    // ─── Touch and mouse ─────────────────────────────────────────────────────
    var drag = null, keyOn = false;
    function cellAt(e) {
        var r = board.getBoundingClientRect(), x = (e.clientX - r.left) * W / r.width, y = (e.clientY - r.top) * H / r.height;
        var cx = Math.floor((x - gx(0)) / cs), cy = Math.floor((y - gy(0)) / cs);
        return cx >= 0 && cy >= 0 && cx < n && cy < n ? [cx, cy] : null;
    }
    board.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    board.addEventListener('pointerdown', function (e) {
        if (solved) return;
        e.preventDefault();
        keyOn = false;
        var c = cellAt(e);
        if (!c) return;
        board.setPointerCapture(e.pointerId);
        var m = e.button === 2 ? 'cross' : mode, v = cells[c[1] * n + c[0]];
        var action = m === 'fill' ? (v === 0 && !auto[c[1] * n + c[0]] ? 'clear' : 'fill') : (v === 0 ? 'clear' : 'cross');
        drag = { action: action, from: c, axis: null, last: c.join() };
        hover = c;
        if (!act(c[0], c[1], action, e)) drag = null;
    });
    board.addEventListener('pointermove', function (e) {
        if (e.pointerType === 'mouse' && !drag) { var h = cellAt(e); if (String(h) !== String(hover)) { hover = h; need(); } }
        if (!drag || solved) return;
        var c = cellAt(e);
        if (!c || c.join() === drag.last) return;
        // A drag keeps to the row or column it started along.
        if (!drag.axis) drag.axis = Math.abs(c[0] - drag.from[0]) >= Math.abs(c[1] - drag.from[1]) ? 'x' : 'y';
        if (drag.axis === 'x') c[1] = drag.from[1]; else c[0] = drag.from[0];
        drag.last = c.join(); hover = c;
        // Fill every cell between the last one and this one, so a fast swipe skips nothing.
        var steps = drag.axis === 'x' ? c[0] - drag.from[0] : c[1] - drag.from[1], dir = steps > 0 ? 1 : -1;
        for (var s = dir; Math.abs(s) <= Math.abs(steps); s += dir) {
            var x = drag.axis === 'x' ? drag.from[0] + s : drag.from[0], y = drag.axis === 'y' ? drag.from[1] + s : drag.from[1];
            if (!act(x, y, drag.action, e)) { drag = null; break; }
        }
        need();
    });
    board.addEventListener('pointerup', function () { drag = null; });
    board.addEventListener('pointercancel', function () { drag = null; });
    board.addEventListener('pointerleave', function () { if (!drag) { hover = null; need(); } });

    // ─── Keys (laptops) ──────────────────────────────────────────────────────
    addEventListener('keydown', function (e) {
        if (!$('sheet').hidden || document.querySelector('.cover') || solved || !lv) return;
        var k = e.key, d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[k];
        if (d) {
            e.preventDefault(); keyOn = true; hover = null;
            cursor = [(cursor[0] + d[0] + n) % n, (cursor[1] + d[1] + n) % n];
            if (e.shiftKey) act(cursor[0], cursor[1], 'fill'); else need();
        } else if (k === ' ' || k === 'Enter') { e.preventDefault(); keyOn = true; var v = cells[cursor[1] * n + cursor[0]]; act(cursor[0], cursor[1], v === 0 && !auto[cursor[1] * n + cursor[0]] ? 'clear' : 'fill'); }
        else if (k === 'x' || k === 'X') { keyOn = true; var w = cells[cursor[1] * n + cursor[0]]; act(cursor[0], cursor[1], w === 0 ? 'clear' : 'cross'); }
        else if (k === 'h' || k === 'H') hint();
    });

    // ─── Modes and hint ──────────────────────────────────────────────────────
    function setMode(m) {
        mode = m;
        $('mFill').setAttribute('aria-pressed', String(m === 'fill'));
        $('mCross').setAttribute('aria-pressed', String(m === 'cross'));
    }
    $('mFill').onclick = function () { setMode('fill'); };
    $('mCross').onclick = function () { setMode('cross'); };
    /** One cell that line logic gives from what is already right on the board; costs 15 seconds. */
    function hint() {
        if (solved || !lv) return;
        var at = -1, i;
        for (i = 0; i < n * n && at < 0; i++) if (cells[i] === 0 && !auto[i] && sol.cells[i] === 1) at = i; // a wrong cross first
        if (at >= 0) { cells[at] = -1; }
        else {
            var known = [];
            for (i = 0; i < n * n; i++) known.push(cells[i] === 1 ? 1 : cells[i] === 0 && sol.cells[i] === 0 ? 0 : -1);
            var once = G.propagate(n, cl, known) || [];
            // Prefer a cell to fill that logic gives right now.
            for (i = 0; i < n * n && at < 0; i++) if (cells[i] === -1 && once[i] === 1) at = i;
            for (i = 0; i < n * n && at < 0; i++) if (cells[i] === -1 && sol.cells[i] === 1) at = i;
        }
        if (at < 0) return;
        begin();
        hints++;
        clock.add(15000);
        var x = at % n, y = (at - x) / n;
        hintAt = { x: x, y: y, t: performance.now() };
        cursor = [x, y];
        if (sol.cells[at] === 1) { cells[at] = 1; born[at] = performance.now(); } else { cells[at] = 0; auto[at] = 0; }
        FX.sound('good');
        settle(); need();
    }
    $('bHint').onclick = hint;

    // ─── The picture appears ─────────────────────────────────────────────────
    function win() {
        if (solved) return;
        solved = true; solvedAt = performance.now(); hover = null; drag = null;
        var ms = clock.ms(); clock.stop();
        var sec = Math.round(ms / 1000), extra = mistakes * 10; // mistakes and hints are already in the clock
        var score = G.score(n, sec - extra, mistakes), stars = G.stars(n, sec - extra, mistakes);
        var key = dailyKey || lv.key, prev = saved[key] ? saved[key].p : 0;
        var record = store(key, score, stars);
        if (playing) { playing = false; G9K.roundEnd(score); }
        $('bHint').disabled = true;
        FX.sound('win');
        var r = board.getBoundingClientRect();
        setTimeout(function () { FX.confetti(); FX.burst(r.left + r.width / 2, r.top + r.height / 2, '#f0a030', 24); }, reduce ? 0 : 700);
        $('lvName').textContent = animalName(lv.a);
        var bn = $('banner'); bn.textContent = animalName(lv.a) + '!';
        setTimeout(function () { bn.classList.add('on'); }, reduce ? 0 : 900);
        coach(T('Bức tranh là <b>' + animalName(lv.a) + '</b>!', 'The picture is a <b>' + animalName(lv.a) + '</b>!'));
        need(); side();
        var mine = lv;
        setTimeout(function () {
            bn.classList.remove('on');
            if (lv !== mine) return;
            factCard(function () { result(score, stars, sec, record, prev); });
        }, reduce ? 300 : 2300);
    }

    /** The animal's card: the coloured picture, its name and one short true fact. */
    function factCard(next) {
        var a = animal(lv.a), card = document.createElement('div');
        card.className = 'fact';
        card.setAttribute('role', 'dialog');
        card.innerHTML = '<canvas width="168" height="168"></canvas><div><small>' + T('Bạn có biết?', 'Did you know?') + '</small><b>' + animalName(lv.a) + '</b><p>' + (a ? T(a.fact[0], a.fact[1]) : '') + '</p>' +
            '<button type="button" class="go">' + T('Xem kết quả', 'See the result') + ' →</button></div>';
        document.body.appendChild(card);
        drawPixels(card.querySelector('canvas'), lv, true);
        var go = card.querySelector('button');
        go.onclick = function () { card.remove(); next(); };
        go.focus({ preventScroll: true });
    }

    var cover = null;
    function closeCover() { if (cover) { cover.remove(); cover = null; } }
    function drawPixels(cv, level, solvedPic) {
        var c = cv.getContext('2d'), w = cv.width, p = G.parse(level), m = w * 0.1, s = (w - m * 2) / p.n;
        c.fillStyle = '#f6f0e1'; c.fillRect(0, 0, w, w);
        if (!solvedPic) {
            c.strokeStyle = 'rgba(29,74,90,.18)'; c.lineWidth = 1;
            for (var i = 0; i <= p.n; i++) { c.beginPath(); c.moveTo(m + i * s, m); c.lineTo(m + i * s, w - m); c.moveTo(m, m + i * s); c.lineTo(w - m, m + i * s); c.stroke(); }
            c.fillStyle = 'rgba(29,74,90,.55)'; c.font = '800 ' + Math.round(w * 0.22) + 'px system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
            c.fillText(p.n + '×' + p.n, w / 2, w / 2);
            return;
        }
        var a = animal(level.a), cols = (level.c || '').replace(/\//g, '');
        if (a) { c.fillStyle = a.bg; c.fillRect(0, 0, w, w); }
        for (var k = 0; k < p.n * p.n; k++) if (p.cells[k]) {
            c.fillStyle = a ? a.pal[+cols.charAt(k) || 0] : STAGE[level.stage].ink;
            c.fillRect(m + (k % p.n) * s, m + Math.floor(k / p.n) * s, s + 0.4, s + 0.4);
        }
    }
    /** The animal as a smooth picture in its own colours, for the result card. */
    function drawShape(cv, id) {
        var c = cv.getContext('2d'), w = cv.width, a = animal(id);
        c.fillStyle = a ? a.bg : '#f6f0e1'; c.fillRect(0, 0, w, w);
        if (!a) return;
        var poly = S.polygons(a), x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
        poly.solid.forEach(function (pl) { pl.forEach(function (q) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); }); });
        var k = w * 0.8 / Math.max(x1 - x0, y1 - y0), ox = w / 2 - (x0 + x1) / 2 * k, oy = w / 2 - (y0 + y1) / 2 * k;
        function trace(polys) {
            c.beginPath();
            polys.forEach(function (pl) { pl.forEach(function (q, i) { c[i ? 'lineTo' : 'moveTo'](ox + q[0] * k, oy + q[1] * k); }); c.closePath(); });
        }
        poly.painted.forEach(function (part) { c.fillStyle = a.pal[part.colour] || a.pal[0]; trace(part.polys); c.fill('nonzero'); });
        c.fillStyle = a.bg; trace(poly.holes); c.fill('nonzero');
    }
    function result(score, stars, sec, record, prev) {
        closeCover();
        cover = document.createElement('div');
        cover.className = 'cover';
        cover.innerHTML = '<div class="pics"><canvas width="240" height="240"></canvas><canvas width="240" height="240"></canvas></div>' +
            '<h1>' + animalName(lv.a) + '</h1>' +
            '<div class="stars" aria-label="' + stars + '/3">' + [1, 2, 3].map(function (i) { return '<i class="' + (i <= stars ? '' : 'off') + '">★</i>'; }).join('') + '</div>' +
            '<div class="score">' + num(score) + '</div>' +
            '<div class="row"><span>⏱ ' + clockText(sec) + '</span><span>✕ ' + mistakes + '</span><span>💡 ' + hints + '</span></div>' +
            '<p>' + (record && prev ? T('Kỷ lục mới của tranh này!', 'New best for this puzzle!') : prev ? T('Kỷ lục tranh này: ', 'Best for this puzzle: ') + num(prev) : stars === 3 ? T('Ba sao: nhanh và không sai ô nào.', 'Three stars: quick, and not one wrong cell.') : mistakes ? T('Không sai ô nào để có thêm một sao.', 'No wrong cell for one more star.') : T('Giải nhanh hơn để có thêm một sao.', 'Solve faster for one more star.')) + '</p>' +
            '<button class="go" type="button">' + (lv.date ? T('Chọn tranh khác', 'More puzzles') : T('Tranh tiếp →', 'Next puzzle →')) + '</button>' +
            '<button class="link" type="button">' + T('Giải lại tranh này', 'Solve it again') + '</button>';
        document.body.appendChild(cover);
        var cvs = cover.querySelectorAll('canvas');
        drawPixels(cvs[0], lv, true);
        drawShape(cvs[1], lv.a);
        var go = cover.querySelector('.go');
        go.onclick = function () {
            closeCover();
            if (lv.date) return openPicker();
            start(G.LEVELS[lv.no + 1 < G.LEVELS.length ? lv.no + 1 : nextLevel()]);
        };
        cover.querySelector('.link').onclick = function () { closeCover(); start(lv); };
        go.focus({ preventScroll: true });
        var mine = cover;
        Chip(function () { return cover === mine; }, 'result', { el: cover, score: score, won: true, key: dailyKey ? 'day' : 'p' + lv.no, isRecord: record, best: record ? undefined : prev || undefined });
    }

    // ─── Picker ──────────────────────────────────────────────────────────────
    function openPicker() {
        var box = $('sheetBox');
        box.innerHTML = '<h2><span id="sheetTitle">' + T('Chọn tranh', 'Puzzles') + '</span><button class="x" type="button" aria-label="' + T('Đóng', 'Close') + '">✕</button></h2>';
        var dk = 'd' + today().replace(/-/g, ''), day = G.daily(today());
        var d = document.createElement('button');
        d.type = 'button'; d.className = 'card daily';
        d.innerHTML = '<i>📅</i><span><b>' + T('Tranh của ngày', 'Puzzle of the day') + '</b><small>' + (saved[dk] ? T('Điểm hôm nay: ', 'Today: ') + num(saved[dk].p) : T('Cùng một tranh cho mọi người hôm nay', 'The same puzzle for everyone today')) + '</small></span>';
        d.onclick = function () { closePicker(); start(day); };
        var top = document.createElement('div'); top.className = 'cards'; top.appendChild(d); box.appendChild(top);
        Object.keys(STAGE).forEach(function (st) {
            var lvls = G.LEVELS.filter(function (l) { return l.stage === st; });
            var got = lvls.filter(function (l) { return saved[l.key]; }).length;
            var head = document.createElement('div'); head.className = 'chap';
            head.innerHTML = '<span style="color:' + STAGE[st].ink + '">' + stageName(st) + '</span><small>' + got + '/' + lvls.length + '</small>';
            box.appendChild(head);
            var grid = document.createElement('div'); grid.className = 'cards';
            lvls.forEach(function (l) {
                var b = document.createElement('button'), s = saved[l.key], cv = document.createElement('canvas');
                b.type = 'button'; b.className = 'card' + (lv && !lv.date && lv.no === l.no ? ' cur' : '');
                b.disabled = !unlocked(l.no);
                b.setAttribute('aria-label', (s ? animalName(l.a) : T('Tranh ', 'Puzzle ') + (l.no + 1)) + (b.disabled ? T(' (chưa mở)', ' (locked)') : ''));
                cv.width = cv.height = 150; b.appendChild(cv);
                b.insertAdjacentHTML('beforeend', '<span class="no">' + (l.no + 1) + '</span>' + (s ? '<span class="st">' + '★★★'.slice(0, s.s) + '</span>' : ''));
                drawPixels(cv, l, !!s);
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

    function side() {
        var el = $('side');
        if (getComputedStyle(el).display === 'none') return;
        var rows = Object.keys(STAGE).map(function (st) {
            var lvls = G.LEVELS.filter(function (l) { return l.stage === st; });
            return '<span>' + stageName(st) + '</span><span>' + lvls.filter(function (l) { return saved[l.key]; }).length + '/' + lvls.length + '</span>';
        }).join('');
        var s = saved[lv && !lv.date ? lv.key : dailyKey];
        el.innerHTML = '<section><h2>' + T('Chip Tranh Ô Số', 'Chip Grid Reveal') + '</h2><p>' +
            T('Số cạnh mỗi hàng và trên mỗi cột cho biết các đoạn ô liền nhau phải tô, theo đúng thứ tự. Giải xong, một con vật hiện ra.', 'The numbers beside each row and above each column are the runs of filled cells, in order. Solve it and an animal appears.') + '</p></section>' +
            '<section><h3>' + T('Cách chơi', 'How to play') + '</h3><ul>' +
            '<li>' + T('Bấm để tô, bấm chuột phải để gạch ✕. Kéo để làm cả hàng.', 'Click to fill, right-click to cross ✕. Drag along a line.') + '</li>' +
            '<li>' + T('Phím mũi tên, Space để tô, X để gạch, H để gợi ý.', 'Arrows, Space to fill, X to cross, H for a hint.') + '</li>' +
            '<li>' + T('Tô nhầm ô trống: cộng 10 giây. Gợi ý: cộng 15 giây.', 'A wrong cell adds 10 s; a hint adds 15 s.') + '</li>' +
            '<li>' + T('Mỗi tranh có đúng một lời giải, tìm được bằng suy luận, không cần đoán.', 'Every puzzle has exactly one solution, found by logic, no guessing.') + '</li>' +
            '</ul></section>' +
            '<section><h3>' + T('Tiến độ', 'Progress') + '</h3><div class="prog">' + rows + '</div>' +
            (s ? '<p style="margin-top:8px">' + T('Kỷ lục tranh này: ', 'Best for this puzzle: ') + '<b>' + num(s.p) + '</b></p>' : '') +
            '<button type="button" id="sPick">🗂 ' + T('Chọn tranh', 'Puzzles') + '</button><button type="button" id="sDaily">📅 ' + T('Tranh của ngày', 'Puzzle of the day') + '</button></section>';
        $('sPick').onclick = openPicker;
        $('sDaily').onclick = function () { closeCover(); start(G.daily(today())); };
    }

    document.title = T('Chip Tranh Ô Số', 'Chip Grid Reveal');
    $('timeLbl').textContent = T('thời gian', 'time'); $('missLbl').textContent = T('lỗi', 'slips');
    $('mFillT').textContent = T('Tô', 'Fill'); $('mCrossT').textContent = T('Gạch', 'Cross');
    $('bHintT').textContent = T('Gợi ý', 'Hint'); $('bPickT').textContent = T('Tranh', 'Puzzles');
    $('modeGroup').setAttribute('aria-label', T('Chế độ', 'Mode'));
    board.setAttribute('aria-label', T('Lưới tranh ô số', 'Picture grid'));
    FX.soundButton(document.querySelector('.top'));
    addEventListener('resize', function () { if (lv) { layout(); side(); } });
    var wanted = /[?&]level=(\d+)/.exec(location.search);
    start(G.LEVELS[wanted ? Math.min(G.LEVELS.length - 1, +wanted[1]) : nextLevel()]);
    G9K.ready();
})();
