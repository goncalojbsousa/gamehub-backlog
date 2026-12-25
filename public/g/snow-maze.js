/**
 * Mê cung Giáng Sinh (Game9K): drawing, swipes, keys and the round.
 * Rules live in snow-maze-core.js. docs/nghiep-vu/36-me-cung-giang-sinh.md
 */
(function () {
    'use strict';
    var M = window.MazeCore;
    var $ = function (id) { return document.getElementById(id); };
    var lang = document.documentElement.lang === 'vi' ? 'vi' : 'en';
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var SPEED = 9; // cells per second
    var HINTS = 3;

    var field = $('field'), cv = $('cv'), ctx = cv.getContext('2d');
    var stat = document.createElement('canvas'), sctx = stat.getContext('2d');
    var W = 0, H = 0, dpr = 1, cs = 20, ox = 0, oy = 0;

    var L = null;            // the level from MazeCore.buildLevel
    var lv = 0, total = 0, runFlakes = 0, runMs = 0, runCells = 0;
    var got = 0, flakes = 0, wrong = 0, hints = 0;
    var cur = 0, from = 0, to = 0, p = 0, dir = -1, queue = [], moving = false, pending = null;
    var facing = 1, bump = null, trail = [], hintPath = null, hintUntil = 0, firstMove = false, betweenLevels = false;
    var snow = [], raf = 0, last = 0, tipTimer = 0;

    var clock = Clock(function (ms) { $('time').textContent = clockText(Math.floor(ms / 1000)); });
    var round = Round({
        title: T('Mê cung Giáng Sinh', 'Christmas Maze'),
        help: T('Vuốt hoặc bấm phím mũi tên để đưa chim cánh cụt qua mê cung tuyết. Nhặt chữ dọc đường cho đủ từ, rồi tới cây thông. 6 màn, mỗi lượt một mê cung mới.',
            'Swipe or use the arrow keys to guide the penguin through the snow maze. Pick up the letters on the way to spell the word, then reach the tree. 6 levels, a new maze every time.'),
        chip: {}, // chim cánh cụt là nhân vật chính: Chip chỉ ở màn chờ và màn kết quả
        start: startRun,
    });

    $('lLevel').textContent = T('Màn', 'Level');
    $('lTime').textContent = T('Giờ', 'Time');
    $('lScore').textContent = T('Điểm', 'Score');
    $('keys').textContent = T('Phím: ← ↑ → ↓ hoặc WASD · H gợi ý', 'Keys: ← ↑ → ↓ or WASD · H for a hint');
    FX.soundButton($('bottom'));
    placeholderWord();
    updateHint();

    /* ---------- layout ---------- */

    function layout() {
        var r = field.getBoundingClientRect();
        W = Math.max(1, r.width); H = Math.max(1, r.height);
        dpr = Math.min(2, window.devicePixelRatio || 1);
        cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
        if (!L) return;
        cs = Math.min(W / (L.maze.cols + 0.7), H / (L.maze.rows + 0.7));
        ox = (W - cs * L.maze.cols) / 2;
        oy = (H - cs * L.maze.rows) / 2;
        stat.width = cv.width; stat.height = cv.height;
        drawStatic();
        draw(performance.now());
    }
    function cx(cell) { return ox + (cell % L.maze.cols + 0.5) * cs; }
    function cy(cell) { return oy + (Math.floor(cell / L.maze.cols) + 0.5) * cs; }
    function screen(x, y) { var r = cv.getBoundingClientRect(); return [r.left + x, r.top + y]; }

    /* ---------- the round ---------- */

    function startRun() {
        lv = 0; total = 0; runFlakes = 0; runMs = 0; runCells = 0;
        $('score').textContent = num(0);
        startLevel();
    }

    function startLevel() {
        var r = field.getBoundingClientRect();
        L = M.buildLevel(lv, r.width / Math.max(1, r.height), lang, Math.random);
        got = 0; flakes = 0; wrong = 0; hints = 0;
        cur = from = to = L.start; p = 0; dir = -1; queue = []; moving = false; pending = null;
        trail = [L.start]; hintPath = null; bump = null; betweenLevels = false;
        firstMove = lv > 0;
        $('level').textContent = (lv + 1) + '/' + M.LEVELS;
        $('done').hidden = true;
        cv.setAttribute('aria-label', T('Mê cung màn ', 'Maze, level ') + (lv + 1) + T(', từ cần ghép có ', ', the word has ') + L.letters.length + T(' chữ', ' letters'));
        buildWord();
        updateHint();
        layout();
        var mouse = window.matchMedia && matchMedia('(pointer: fine)').matches;
        if (lv === 0) tip(mouse ? T('Phím mũi tên để đi · nhặt chữ cho đủ từ 🎄', 'Arrow keys to move · collect the letters 🎄')
            : T('Vuốt để đi · nhặt chữ cho đủ từ 🎄', 'Swipe to move · collect the letters 🎄'), 4000);
        else tip(T('Màn ', 'Level ') + (lv + 1) + ' · ' + L.letters.length + T(' chữ', ' letters'), 1800);
        clock.start();
        loop();
    }

    function finishLevel() {
        clock.stop();
        betweenLevels = true;
        var ms = clock.ms(), sec = Math.floor(ms / 1000);
        var pts = M.levelScore({ par: L.par, seconds: sec, flakes: flakes, wrong: wrong, hints: hints });
        total += pts; runFlakes += flakes; runMs += ms;
        $('score').textContent = num(total);
        updateHint();
        FX.sound('win');
        FX.confetti();
        var lastLevel = lv === M.LEVELS - 1;
        var card = $('card');
        card.innerHTML = '';
        var h = document.createElement('h2'); h.textContent = T('Màn ', 'Level ') + (lv + 1) + T(' xong!', ' done!'); card.appendChild(h);
        var w = document.createElement('div'); w.className = 'w'; w.textContent = L.word; card.appendChild(w);
        var s = document.createElement('div'); s.className = 'pts'; s.textContent = '+' + num(pts); card.appendChild(s);
        var ul = document.createElement('ul');
        [
            [T('Thời gian', 'Time'), clockText(sec) + ' / ' + clockText(L.par)],
            [T('Bông tuyết', 'Snowflakes'), '❄ ' + flakes],
            [T('Nhặt nhầm', 'Wrong letters'), String(wrong)],
            [T('Gợi ý', 'Hints'), String(hints)],
        ].forEach(function (row) {
            var li = document.createElement('li');
            var a = document.createElement('span'); a.textContent = row[0];
            var b = document.createElement('b'); b.textContent = row[1];
            li.appendChild(a); li.appendChild(b); ul.appendChild(li);
        });
        card.appendChild(ul);
        var go = document.createElement('button'); go.className = 'go'; go.type = 'button';
        go.textContent = lastLevel ? T('Xem điểm 🎄', 'See score 🎄') : T('Màn tiếp ▶', 'Next level ▶');
        go.onclick = next;
        card.appendChild(go);
        $('done').hidden = false;
        go.focus({ preventScroll: true });
    }

    function next() {
        if (!betweenLevels) return;
        if (lv < M.LEVELS - 1) { lv++; startLevel(); return; }
        betweenLevels = false;
        $('done').hidden = true;
        stopLoop();
        round.end(total, {
            heading: T('Xong 6 màn! 🎄', 'All 6 levels done! 🎄'),
            text: M.LEVELS + T(' từ · ❄ ', ' words · ❄ ') + runFlakes + ' · ' + clockText(Math.floor(runMs / 1000)),
            stats: { time: Math.floor(runMs / 1000), cells: runCells, collected: runFlakes },
        });
    }

    /* ---------- word slots ---------- */

    function placeholderWord() {
        var box = $('word'); box.innerHTML = '';
        Array.from('NOEL').forEach(function () { var i = document.createElement('i'); i.textContent = '?'; box.appendChild(i); });
    }
    function buildWord() {
        var box = $('word'); box.innerHTML = '';
        var k = 0;
        Array.from(L.word.normalize('NFC')).forEach(function (ch) {
            if (ch === ' ') { var g = document.createElement('span'); g.className = 'gap'; box.appendChild(g); return; }
            var i = document.createElement('i');
            i.textContent = ch;
            i.dataset.k = String(k);
            if (k % 2) i.classList.add('g');
            box.appendChild(i);
            k++;
        });
        markWord();
        fitWord();
    }
    /** One row of slots whatever the word's length: shrink them to the width there is. */
    function fitWord() {
        var box = $('word'), n = box.querySelectorAll('i').length, gaps = box.querySelectorAll('.gap').length;
        if (!n) return;
        var room = box.clientWidth - 12 - (n + gaps - 1) * 5 - gaps * 10;
        var max = window.innerWidth >= 760 ? 40 : 36;
        var size = Math.max(22, Math.min(max, Math.floor(room / n)));
        box.style.setProperty('--s', size + 'px');
    }
    function markWord() {
        Array.prototype.forEach.call($('word').querySelectorAll('i'), function (i) {
            var k = Number(i.dataset.k);
            i.classList.toggle('on', k < got);
            i.classList.toggle('next', k === got);
        });
    }

    /* ---------- moving ---------- */

    function stopsAt(cell) { return !!L.items[cell] || cell === L.goal; }

    function input(d) {
        if (!round.playing() || betweenLevels || !L) return;
        firstMove = true;
        if (moving) {
            if (d === back(dir)) {
                var f = from; from = to; to = f; p = 1 - p; queue = []; dir = d; pending = d;
                face(d);
            } else pending = d;
            return;
        }
        go(d);
    }
    function back(d) { return d < 0 ? -1 : (d + 2) % 4; }
    function face(d) { if (d === 1) facing = 1; else if (d === 3) facing = -1; }

    function go(d) {
        var cells = M.slide(L.maze, cur, d, stopsAt);
        if (!cells.length) { bump = { d: d, t: 0 }; FX.sound('drop'); return; }
        from = cur; to = cells.shift(); queue = cells; p = 0; dir = d; moving = true; face(d);
    }

    function step(dt) {
        if (!moving) return;
        p += SPEED * dt;
        while (moving && p >= 1) {
            p -= 1;
            arrive(to);
            if (!moving) { p = 0; break; }
        }
    }

    function arrive(cell) {
        cur = cell; runCells++;
        if (trail[trail.length - 1] !== cell) trail.push(cell);
        if (trail.length > 3000) trail.shift();
        take(cell);
        if (betweenLevels) { moving = false; return; }
        if (pending !== null && pending !== dir && M.neighbour(L.maze, cell, pending) >= 0) {
            queue = M.slide(L.maze, cell, pending, stopsAt); dir = pending; pending = null; face(dir);
        } else if (!queue.length && pending !== null && M.neighbour(L.maze, cell, pending) >= 0) {
            // Stopped at a crossing or an item with a swipe waiting: carry on that way.
            queue = M.slide(L.maze, cell, pending, stopsAt); dir = pending; pending = null; face(dir);
        }
        if (queue.length) {
            from = cell; to = queue.shift();
            var d = M.dirBetween(L.maze, from, to);
            if (d >= 0) { dir = d; face(d); }
        } else {
            moving = false; from = to = cell; pending = null;
        }
    }

    /** Picks up what lies on a cell. Returns true when something was there. */
    function take(cell) {
        var it = L.items[cell], x = cx(cell), y = cy(cell), at = screen(x, y);
        if (it && it.kind === 'letter' && it.index === got) {
            delete L.items[cell];
            got++;
            markWord();
            FX.burst(at[0], at[1], it.index % 2 ? '#f6b93b' : '#e5484d', 14);
            FX.float(at[0], at[1] - cs * 0.4, it.ch, '#ffffff', Math.max(18, cs * 0.6));
            FX.sound('good');
            hintPath = null;
            if (got === L.letters.length) {
                tip(T('Đủ chữ! Tới cây thông 🎄', 'Word complete! Go to the tree 🎄'), 2600);
                var g = screen(cx(L.goal), cy(L.goal));
                FX.burst(g[0], g[1] - cs * 0.3, '#f6b93b', 24);
            }
            updateHint();
            return true;
        }
        if (it && it.kind === 'fake') {
            delete L.items[cell];
            wrong++;
            FX.burst(at[0], at[1], '#9aa8b6', 10);
            FX.float(at[0], at[1] - cs * 0.4, '−40', '#e5484d');
            FX.shake(field);
            FX.sound('bad');
            tip(T('“' + it.ch + '” không có trong từ · ngõ cụt', '“' + it.ch + '” is not in the word · dead end'), 2000);
            return true;
        }
        if (it && it.kind === 'flake') {
            delete L.items[cell];
            flakes++;
            FX.burst(at[0], at[1], '#8fd0ec', 12);
            FX.float(at[0], at[1] - cs * 0.4, '+25 ❄', '#2f7fb0');
            FX.sound('tap');
            return true;
        }
        if (cell === L.goal) {
            if (got === L.letters.length) { finishLevel(); return true; }
            tip(T('Còn thiếu ', 'Still missing ') + (L.letters.length - got) + T(' chữ: quay lại tìm nhé', ' letters: look back for them'), 2200);
            return true;
        }
        return false;
    }

    /* ---------- hint ---------- */

    function updateHint() {
        var b = $('hint');
        var left = L ? HINTS - hints : HINTS;
        b.textContent = '';
        b.appendChild(document.createTextNode('💡 ' + T('Gợi ý ', 'Hint ')));
        var em = document.createElement('em'); em.textContent = '−100 · ' + left + '/' + HINTS; b.appendChild(em);
        b.disabled = !L || left <= 0 || betweenLevels;
    }
    function hint() {
        if (!round.playing() || betweenLevels || !L || hints >= HINTS) return;
        var target = got < L.letters.length ? L.letterCells[got] : L.goal;
        hintPath = M.pathBetween(L.maze, cur, target);
        hintUntil = performance.now() + 2500;
        hints++;
        FX.sound('tap');
        updateHint();
        ensureLoop();
    }
    $('hint').onclick = hint;

    /* ---------- input ---------- */

    var KEYS = { ArrowUp: 0, KeyW: 0, ArrowRight: 1, KeyD: 1, ArrowDown: 2, KeyS: 2, ArrowLeft: 3, KeyA: 3 };
    document.addEventListener('keydown', function (e) {
        if (e.code in KEYS) { e.preventDefault(); input(KEYS[e.code]); return; }
        if (e.code === 'KeyH') { hint(); return; }
        if ((e.code === 'Enter' || e.code === 'Space') && betweenLevels && document.activeElement && document.activeElement.className !== 'go') { e.preventDefault(); next(); }
    });

    var sx = 0, sy = 0, moved = false, down = false;
    cv.addEventListener('pointerdown', function (e) {
        down = true; moved = false; sx = e.clientX; sy = e.clientY;
        try { cv.setPointerCapture(e.pointerId); } catch (err) { /* old browser */ }
    });
    cv.addEventListener('pointermove', function (e) {
        if (!down) return;
        var dx = e.clientX - sx, dy = e.clientY - sy;
        if (Math.hypot(dx, dy) < Math.max(14, Math.min(28, cs * 0.45))) return;
        input(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : (dy > 0 ? 2 : 0));
        moved = true; sx = e.clientX; sy = e.clientY;
    });
    function up(e) {
        if (!down) return;
        down = false;
        if (moved || !L) return;
        var r = cv.getBoundingClientRect(), px = playerXY();
        var dx = e.clientX - r.left - px[0], dy = e.clientY - r.top - px[1];
        if (Math.hypot(dx, dy) < cs * 0.45) return;
        input(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : (dy > 0 ? 2 : 0));
    }
    cv.addEventListener('pointerup', up);
    cv.addEventListener('pointercancel', function () { down = false; });

    /* ---------- loop ---------- */

    function loop() { last = performance.now(); ensureLoop(); }
    function ensureLoop() { if (!raf && !document.hidden) raf = requestAnimationFrame(frame); }
    function stopLoop() { if (raf) cancelAnimationFrame(raf); raf = 0; }
    function frame(now) {
        raf = 0;
        var dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        step(dt);
        if (bump) { bump.t += dt; if (bump.t > 0.2) bump = null; }
        draw(now);
        if (round.playing()) ensureLoop();
    }
    document.addEventListener('visibilitychange', function () {
        if (document.hidden) stopLoop(); else if (round.playing()) loop();
    });
    window.addEventListener('resize', function () { layout(); fitWord(); });

    /* ---------- drawing ---------- */

    function playerXY() {
        var t = moving ? p : 0;
        var x = cx(from) + (cx(to) - cx(from)) * t, y = cy(from) + (cy(to) - cy(from)) * t;
        if (!moving) { x = cx(cur); y = cy(cur); }
        if (bump) {
            var k = Math.sin((bump.t / 0.2) * Math.PI) * cs * 0.12, D = M.DIRS[bump.d];
            x += D.dx * k; y += D.dy * k;
        }
        return [x, y];
    }

    function drawStatic() {
        var c = sctx, m = L.maze;
        c.setTransform(dpr, 0, 0, dpr, 0, 0);
        var g = c.createLinearGradient(0, 0, 0, H);
        g.addColorStop(0, '#f6fbff'); g.addColorStop(1, '#e3eef7');
        c.fillStyle = g; c.fillRect(0, 0, W, H);
        // Soft snow drifts and sparkles, the same for one level.
        var rand = M.rng(L.start * 7919 + m.cols * 31 + m.rows);
        for (var i = 0; i < m.cols * m.rows * 0.5; i++) {
            c.fillStyle = 'rgba(255,255,255,' + (0.5 + rand() * 0.4) + ')';
            c.beginPath();
            c.ellipse(ox + rand() * m.cols * cs, oy + rand() * m.rows * cs, cs * (0.2 + rand() * 0.35), cs * (0.08 + rand() * 0.12), 0, 0, 7);
            c.fill();
        }
        for (var j = 0; j < m.cols * m.rows * 0.35; j++) {
            c.fillStyle = rand() < 0.5 ? 'rgba(143,208,236,.55)' : 'rgba(255,255,255,.95)';
            var sxp = ox + rand() * m.cols * cs, syp = oy + rand() * m.rows * cs, sz = 0.8 + rand() * 1.4;
            c.fillRect(sxp - sz / 2, syp - sz / 2, sz, sz);
        }
        // Start: a ring of snow where the penguin begins.
        c.strokeStyle = 'rgba(143,208,236,.9)'; c.lineWidth = Math.max(2, cs * 0.06);
        c.setLineDash([cs * 0.12, cs * 0.1]);
        c.beginPath(); c.arc(cx(L.start), cy(L.start), cs * 0.38, 0, 7); c.stroke();
        c.setLineDash([]);
        // Ice walls.
        var t = Math.max(3, cs * 0.26), segs = [];
        for (var cell = 0; cell < m.open.length; cell++) {
            var x = ox + (cell % m.cols) * cs, y = oy + Math.floor(cell / m.cols) * cs;
            if (!(m.open[cell] & M.N)) segs.push([x, y, x + cs, y]);
            if (!(m.open[cell] & M.W)) segs.push([x, y, x, y + cs]);
            if (cell % m.cols === m.cols - 1) segs.push([x + cs, y, x + cs, y + cs]);
            if (Math.floor(cell / m.cols) === m.rows - 1) segs.push([x, y + cs, x + cs, y + cs]);
        }
        function pass(dy, color, width) {
            c.strokeStyle = color; c.lineWidth = width; c.lineCap = 'round'; c.lineJoin = 'round';
            c.beginPath();
            segs.forEach(function (s) { c.moveTo(s[0], s[1] + dy); c.lineTo(s[2], s[3] + dy); });
            c.stroke();
        }
        pass(t * 0.45, 'rgba(30,80,130,.16)', t * 1.2);
        pass(0, '#5aa7d1', t);
        pass(-t * 0.14, '#8fd0ec', t * 0.7);
        pass(-t * 0.26, '#e9f8ff', t * 0.32);
    }

    function draw(now) {
        if (!L) return;
        var c = ctx, time = now / 1000;
        c.setTransform(1, 0, 0, 1, 0, 0);
        c.drawImage(stat, 0, 0);
        c.setTransform(dpr, 0, 0, dpr, 0, 0);
        drawTrail(c);
        if (hintPath && now < hintUntil) drawHint(c, time); else hintPath = null;
        Object.keys(L.items).forEach(function (k) {
            var cell = Number(k), it = L.items[k], x = cx(cell), y = cy(cell);
            var bob = reduce ? 0 : Math.sin(time * 2.2 + cell) * cs * 0.04;
            if (it.kind === 'flake') drawFlake(c, x, y + bob, cs * 0.3, reduce ? 0 : time * 0.8 + cell);
            else drawBauble(c, x, y + bob, cs * 0.36, it.kind === 'fake' ? null : (it.index % 2 ? 'gold' : 'red'), it.ch, it.kind === 'letter' && it.index === got);
        });
        drawTree(c, cx(L.goal), cy(L.goal) + cs * 0.05, cs * 1.2, got === L.letters.length, time);
        if (!firstMove && L.path.length > 1) drawArrow(c, M.dirBetween(L.maze, L.start, L.path[1]), time);
        var pxy = playerXY();
        var hop = moving && !reduce ? -Math.abs(Math.sin(p * Math.PI)) * cs * 0.08 : 0;
        drawPenguin(c, pxy[0], pxy[1] + hop, cs * 0.4, facing, dir, moving ? time : 0);
        drawSnow(c);
    }

    function drawTrail(c) {
        if (trail.length < 2) return;
        c.strokeStyle = 'rgba(122,160,196,.28)'; c.lineWidth = cs * 0.16; c.lineCap = 'round'; c.lineJoin = 'round';
        c.beginPath();
        c.moveTo(cx(trail[0]), cy(trail[0]));
        for (var i = 1; i < trail.length; i++) c.lineTo(cx(trail[i]), cy(trail[i]));
        if (moving) { var pp = playerXY(); c.lineTo(pp[0], pp[1]); }
        c.stroke();
    }

    function drawHint(c, time) {
        c.save();
        c.strokeStyle = '#f6b93b'; c.lineWidth = Math.max(3, cs * 0.14); c.lineCap = 'round'; c.lineJoin = 'round';
        c.setLineDash([cs * 0.18, cs * 0.22]); c.lineDashOffset = -time * cs * 1.5;
        c.shadowColor = 'rgba(246,185,59,.6)'; c.shadowBlur = 8;
        c.beginPath();
        hintPath.forEach(function (cell, i) { if (i) c.lineTo(cx(cell), cy(cell)); else c.moveTo(cx(cell), cy(cell)); });
        c.stroke();
        c.restore();
    }

    function drawBauble(c, x, y, r, tone, ch, isNext) {
        c.save();
        // Shadow on the snow.
        c.fillStyle = 'rgba(30,80,130,.18)';
        c.beginPath(); c.ellipse(x, y + r * 0.95, r * 0.75, r * 0.22, 0, 0, 7); c.fill();
        if (isNext && !reduce) {
            c.strokeStyle = 'rgba(246,185,59,.55)'; c.lineWidth = r * 0.16;
            c.beginPath(); c.arc(x, y, r * (1.22 + 0.06 * Math.sin(performance.now() / 180)), 0, 7); c.stroke();
        }
        // Cap and ring.
        c.fillStyle = '#c9a23a'; c.fillRect(x - r * 0.22, y - r * 1.12, r * 0.44, r * 0.26);
        c.strokeStyle = '#c9a23a'; c.lineWidth = Math.max(1, r * 0.08);
        c.beginPath(); c.arc(x, y - r * 1.22, r * 0.14, 0, 7); c.stroke();
        var g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
        if (tone === 'red') { g.addColorStop(0, '#ff9a9a'); g.addColorStop(0.55, '#e5484d'); g.addColorStop(1, '#a8262b'); }
        else if (tone === 'gold') { g.addColorStop(0, '#fff0b8'); g.addColorStop(0.55, '#f2b632'); g.addColorStop(1, '#b77d0c'); }
        else { g.addColorStop(0, '#ffffff'); g.addColorStop(0.55, '#c3ccd6'); g.addColorStop(1, '#8593a3'); }
        c.fillStyle = g;
        c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
        c.fillStyle = 'rgba(255,255,255,.55)';
        c.beginPath(); c.ellipse(x - r * 0.38, y - r * 0.45, r * 0.22, r * 0.13, -0.6, 0, 7); c.fill();
        c.font = '800 ' + Math.round(r * 1.08) + 'px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
        c.textAlign = 'center'; c.textBaseline = 'middle';
        c.lineWidth = Math.max(2, r * 0.16); c.strokeStyle = tone ? 'rgba(90,20,20,.45)' : 'rgba(60,70,85,.35)';
        c.strokeText(ch, x, y + r * 0.08);
        c.fillStyle = tone ? '#ffffff' : '#4b5868';
        c.fillText(ch, x, y + r * 0.08);
        c.restore();
    }

    function drawFlake(c, x, y, r, spin) {
        c.save();
        c.translate(x, y); c.rotate(spin);
        c.lineCap = 'round';
        for (var pass = 0; pass < 2; pass++) {
            c.strokeStyle = pass ? '#ffffff' : '#5aa7d1';
            c.lineWidth = pass ? Math.max(1.5, r * 0.16) : Math.max(3, r * 0.34);
            for (var a = 0; a < 6; a++) {
                c.save(); c.rotate((a * Math.PI) / 3);
                c.beginPath();
                c.moveTo(0, 0); c.lineTo(0, -r);
                c.moveTo(0, -r * 0.55); c.lineTo(-r * 0.28, -r * 0.78);
                c.moveTo(0, -r * 0.55); c.lineTo(r * 0.28, -r * 0.78);
                c.stroke(); c.restore();
            }
        }
        c.restore();
    }

    function star(c, x, y, r) {
        c.beginPath();
        for (var i = 0; i < 10; i++) {
            var a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.45 : r;
            c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
        }
        c.closePath();
    }

    function drawTree(c, x, y, s, lit, time) {
        c.save();
        var base = y + s * 0.42;
        c.fillStyle = 'rgba(30,80,130,.2)';
        c.beginPath(); c.ellipse(x, base, s * 0.42, s * 0.12, 0, 0, 7); c.fill();
        c.fillStyle = '#8a5a3b'; c.fillRect(x - s * 0.07, base - s * 0.16, s * 0.14, s * 0.16);
        var layers = [[0.42, 0.3], [0.34, 0.06], [0.25, -0.17]];
        layers.forEach(function (l, i) {
            var w = s * l[0], yb = base - s * 0.12 - i * s * 0.2, h = s * 0.34;
            c.fillStyle = i % 2 ? '#2e8b6e' : '#257a5f';
            c.beginPath(); c.moveTo(x - w, yb); c.lineTo(x + w, yb); c.lineTo(x, yb - h); c.closePath(); c.fill();
            c.fillStyle = 'rgba(255,255,255,.92)';
            c.beginPath(); c.moveTo(x - w, yb); c.quadraticCurveTo(x, yb - s * 0.09, x + w, yb); c.quadraticCurveTo(x, yb - s * 0.02, x - w, yb); c.fill();
        });
        var top = base - s * 0.12 - 2 * s * 0.2 - s * 0.34;
        if (lit) {
            var colors = ['#e5484d', '#f6b93b', '#8fd0ec', '#ffffff'];
            for (var i = 0; i < 7; i++) {
                var lx = x + Math.sin(i * 2.3) * s * 0.22, ly = base - s * 0.2 - (i / 7) * s * 0.55;
                c.fillStyle = colors[i % 4];
                c.globalAlpha = reduce ? 1 : 0.55 + 0.45 * Math.sin(time * 4 + i);
                c.beginPath(); c.arc(lx, ly, s * 0.045, 0, 7); c.fill();
            }
            c.globalAlpha = 1;
            c.shadowColor = 'rgba(246,185,59,.9)'; c.shadowBlur = s * 0.5;
            c.fillStyle = '#f6b93b';
            star(c, x, top, s * (0.2 + (reduce ? 0 : 0.02 * Math.sin(time * 3))));
            c.fill();
        } else {
            c.fillStyle = '#c9d6e2'; c.strokeStyle = '#ffffff'; c.lineWidth = Math.max(1, s * 0.03);
            star(c, x, top, s * 0.17); c.fill(); c.stroke();
        }
        c.restore();
    }

    function drawArrow(c, d, time) {
        if (d < 0) return;
        var D = M.DIRS[d], k = reduce ? 0 : (Math.sin(time * 5) + 1) * 0.1;
        var x = cx(L.start) + D.dx * cs * (0.8 + k), y = cy(L.start) + D.dy * cs * (0.8 + k), r = cs * 0.26;
        c.save();
        c.translate(x, y); c.rotate(Math.atan2(D.dy, D.dx));
        c.fillStyle = '#f6b93b'; c.strokeStyle = '#ffffff'; c.lineWidth = Math.max(2, cs * 0.05);
        c.beginPath(); c.moveTo(r, 0); c.lineTo(-r * 0.6, -r * 0.8); c.lineTo(-r * 0.2, 0); c.lineTo(-r * 0.6, r * 0.8); c.closePath();
        c.fill(); c.stroke();
        c.restore();
    }

    function drawPenguin(c, x, y, r, face, d, time) {
        c.save();
        c.fillStyle = 'rgba(30,80,130,.22)';
        c.beginPath(); c.ellipse(x, y + r * 0.95, r * 0.7, r * 0.2, 0, 0, 7); c.fill();
        var sway = time ? Math.sin(time * 18) * 0.12 : 0;
        c.translate(x, y); c.rotate(sway);
        // Feet.
        c.fillStyle = '#f39c34';
        c.beginPath(); c.ellipse(-r * 0.3, r * 0.86, r * 0.24, r * 0.12, 0, 0, 7); c.fill();
        c.beginPath(); c.ellipse(r * 0.3, r * 0.86, r * 0.24, r * 0.12, 0, 0, 7); c.fill();
        // Body and flippers.
        c.fillStyle = '#22364f';
        c.beginPath(); c.ellipse(-r * 0.68, r * 0.12, r * 0.18, r * 0.42, 0.35, 0, 7); c.fill();
        c.beginPath(); c.ellipse(r * 0.68, r * 0.12, r * 0.18, r * 0.42, -0.35, 0, 7); c.fill();
        c.beginPath(); c.ellipse(0, 0, r * 0.72, r * 0.92, 0, 0, 7); c.fill();
        var lookX = d === 0 ? 0 : face * r * 0.12, lookY = d === 0 ? -r * 0.08 : d === 2 ? r * 0.05 : 0;
        if (d !== 0) {
            c.fillStyle = '#ffffff';
            c.beginPath(); c.ellipse(lookX * 0.6, r * 0.16, r * 0.5, r * 0.66, 0, 0, 7); c.fill();
            // Eyes and beak.
            c.beginPath(); c.arc(lookX - r * 0.22, -r * 0.34, r * 0.15, 0, 7); c.arc(lookX + r * 0.22, -r * 0.34, r * 0.15, 0, 7); c.fill();
            c.fillStyle = '#16212f';
            c.beginPath(); c.arc(lookX * 1.4 - r * 0.2, -r * 0.33 + lookY, r * 0.075, 0, 7); c.arc(lookX * 1.4 + r * 0.24, -r * 0.33 + lookY, r * 0.075, 0, 7); c.fill();
            c.fillStyle = '#f39c34';
            c.beginPath(); c.moveTo(lookX * 1.5 - r * 0.13, -r * 0.16); c.lineTo(lookX * 1.5 + r * 0.13, -r * 0.16); c.lineTo(lookX * 1.8, -r * 0.02); c.closePath(); c.fill();
            c.fillStyle = 'rgba(255,140,150,.45)';
            c.beginPath(); c.arc(lookX - r * 0.38, -r * 0.1, r * 0.08, 0, 7); c.arc(lookX + r * 0.38, -r * 0.1, r * 0.08, 0, 7); c.fill();
        }
        // Red scarf with a tail that flutters.
        c.fillStyle = '#e5484d';
        c.beginPath();
        c.moveTo(-r * 0.62, r * 0.02); c.quadraticCurveTo(0, r * 0.2, r * 0.62, r * 0.02);
        c.lineTo(r * 0.6, r * 0.2); c.quadraticCurveTo(0, r * 0.38, -r * 0.6, r * 0.2); c.closePath(); c.fill();
        var flap = time ? Math.sin(time * 14) * r * 0.08 : 0;
        c.beginPath();
        c.moveTo(-face * r * 0.3, r * 0.22); c.lineTo(-face * r * 0.55 + flap, r * 0.62); c.lineTo(-face * r * 0.28 + flap, r * 0.6); c.lineTo(-face * r * 0.12, r * 0.28); c.closePath(); c.fill();
        c.fillStyle = '#ffffff';
        c.fillRect(-face * r * 0.52 + flap - r * 0.02, r * 0.5, r * 0.22, r * 0.05);
        // Little knitted hat.
        c.fillStyle = '#e5484d';
        c.beginPath(); c.ellipse(0, -r * 0.78, r * 0.48, r * 0.24, 0, Math.PI, 0); c.fill();
        c.fillStyle = '#ffffff';
        c.fillRect(-r * 0.5, -r * 0.8, r, r * 0.12);
        c.beginPath(); c.arc(0, -r * 1.06, r * 0.13, 0, 7); c.fill();
        c.restore();
    }

    function drawSnow(c) {
        if (reduce) return;
        if (!snow.length) for (var i = 0; i < 36; i++) snow.push({ x: Math.random(), y: Math.random(), r: 1 + Math.random() * 2.2, v: 0.02 + Math.random() * 0.04, w: Math.random() * 6 });
        c.fillStyle = '#ffffff'; c.strokeStyle = 'rgba(90,167,209,.45)'; c.lineWidth = 1;
        snow.forEach(function (f) {
            f.y += f.v / 60; f.w += 0.02;
            if (f.y > 1.02) { f.y = -0.02; f.x = Math.random(); }
            c.beginPath(); c.arc(f.x * W + Math.sin(f.w) * 6, f.y * H, f.r, 0, 7); c.fill(); c.stroke();
        });
    }

    function tip(text, ms) {
        var el = $('tip');
        el.textContent = text;
        el.classList.remove('off');
        clearTimeout(tipTimer);
        tipTimer = setTimeout(function () { el.classList.add('off'); }, ms || 2000);
    }

    // Automated play tests read the level with ?debug=1; players never see it.
    if (/[?&]debug=1/.test(location.search)) window.mazeDebug = function () { return { L: L, cur: cur, got: got, moving: moving, betweenLevels: betweenLevels, total: total, lv: lv }; };

    layout();
    G9K.ready();
})();
