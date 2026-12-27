/** Ngọc Lục Giác · màn hình, kéo thả, lượt chơi. Luật ở core.js, hình ở art.js, chữ ở locales/. Mã của Game9K. */
(function () {
    'use strict';
    var C = window.HexCore, A = window.HexArt, S = window.Sheet, el = S.el, put = S.put, button = S.button, LANG = window.G9K_LANG || 'en', U = null;
    var still = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    var g = null, kept = null, inRound = false, sel = -1, drag = null, aim = null, L = null, beams = [], raf = 0, ending = 0;
    var area = document.getElementById('area'), canvas = document.getElementById('scene'), ctx = canvas.getContext('2d'), size = { w: 0, h: 0 };
    var slots = [].slice.call(document.querySelectorAll('.slot'));
    function $(id) { return document.getElementById(id); }
    function say(k, a, b) { return U[k].replace('{0}', a).replace('{1}', b); }
    function n0(n) { return n.toLocaleString(LANG === 'ar' ? 'ar-u-nu-latn' : LANG === 'hi' ? 'hi-u-nu-latn' : LANG); }
    function save(options) { G9K.save(kept, options || { progress: kept.done }); }
    function keepBoard() { kept.now = g && !g.over ? C.pack(g) : null; save(); }

    // ─── Lượt chơi ───
    function start(game) {
        leave(); clearTimeout(ending); S.close(); g = game; sel = -1; drag = aim = null; beams = []; inRound = true; G9K.roundStart();
        $('play').hidden = false; keepBoard(); resize(); paint(U.tip);
        canvas.focus({ preventScroll: true });
    }
    /** Rời ván giữa chừng: lượt kết thúc không có điểm, bảng vẫn được lưu. */
    function leave() { if (inRound) { inRound = false; G9K.roundEnd(); } }
    function put1(slot, q, r) {
        if (!g || S.isOpen()) return false;
        var move = C.place(g, slot, q, r);
        if (!move) return false;
        sel = -1; drag = aim = null;
        if (g.over) { inRound = false; G9K.roundEnd(g.score); }
        var record = g.over && g.score > kept.best;
        if (g.over === 'win') kept.done = Math.max(kept.done, g.i + 1);
        if (record) kept.best = g.score;
        keepBoard(); reward(move);
        paint(move.lines.length ? say(move.combo > 1 ? 'combo' : 'cleared', move.combo > 1 ? move.combo : move.lines.length) : U.tip);
        if (g.over) { var mine = g; ending = setTimeout(function () { if (g === mine && !$('play').hidden) finish(record); }, still ? 150 : 850); }
        return true;
    }
    function reward(move) {
        FX.sound(move.lines.length ? (move.combo > 1 ? 'win' : 'good') : 'drop');
        var box = canvas.getBoundingClientRect(), at = A.point(L, move.q, move.r);
        FX.float(box.left + at.x, box.top + at.y, '+' + n0(move.points), move.lines.length ? '#ffe08a' : '#aaffed', move.lines.length ? 30 : 20);
        if (!move.lines.length) return;
        move.cleared.forEach(function (c) { var p = A.point(L, c.q, c.r); FX.burst(box.left + p.x, box.top + p.y, A.COLORS[c.color][1], still ? 2 : 5); });
        move.lines.forEach(function (line) { beams.push({ a: line[0], b: line[line.length - 1], at: performance.now() }); });
        if (!still) FX.shake(area);
        animate();
    }

    // ─── Vẽ ───
    function resize() {
        var box = area.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2.5);
        if (!box.width || !g) return;
        size = { w: box.width, h: box.height };
        canvas.width = Math.round(box.width * d); canvas.height = Math.round(box.height * d); ctx.setTransform(d, 0, 0, d, 0, 0);
        L = A.layout(size.w, size.h, g.board.radius);
        slots.forEach(function (b, i) { var s = L.slots[i]; b.style.left = s.x + 'px'; b.style.top = s.y + 'px'; b.style.width = s.w + 'px'; b.style.height = s.h + 'px'; });
        draw();
    }
    function animate() { if (!raf) raf = requestAnimationFrame(tick); }
    function tick() { raf = 0; draw(); if (beams.length) animate(); }
    function draw() {
        if (!g || !L) return;
        ctx.clearRect(0, 0, size.w, size.h); A.board(ctx, L, g);
        // Nước đi đầu tiên: hai ô nên lấp sáng lên.
        if (g.i === 0 && g.moves === 0) [0, 1].forEach(function (q) { var p = A.point(L, q, 0); A.hex(ctx, p.x, p.y, L.size - 3); ctx.lineWidth = 2.5; ctx.strokeStyle = '#72f4e0'; ctx.stroke(); });
        var active = drag ? drag.slot : sel, p = active >= 0 ? g.tray[active] : null;
        if (p && aim) {
            var ok = C.fits(g, p, aim.q, aim.r), covered = p.offsets.map(function (o) { return C.cellId(aim.q + o[0], aim.r + o[1]); });
            if (ok) C.fullLines(g, covered).forEach(function (line) { line.forEach(function (c) { var at = A.point(L, c.q, c.r); A.hex(ctx, at.x, at.y, L.size - 2); ctx.fillStyle = '#d7fff266'; ctx.fill(); }); });
            p.offsets.forEach(function (o) {
                var at = A.point(L, aim.q + o[0], aim.r + o[1]);
                ctx.globalAlpha = ok ? 0.85 : 0.35; A.gem(ctx, at.x, at.y, L.size - 2, p.color); ctx.globalAlpha = 1;
                A.hex(ctx, at.x, at.y, L.size - 2); ctx.lineWidth = 2; ctx.strokeStyle = ok ? '#d0fff6' : '#ff7f9b'; ctx.stroke();
            });
        }
        g.tray.forEach(function (piece, i) {
            var s = L.slots[i];
            if (!piece || (drag && drag.moved && drag.slot === i)) return;
            var one = Math.min(s.w / 5.6, s.h / 5.8, L.size * 0.9);
            A.shape(ctx, piece, s.x + s.w / 2, s.y + s.h / 2, one);
        });
        if (drag && drag.moved && !aim && p) { ctx.globalAlpha = 0.8; A.shape(ctx, p, drag.x, drag.y, L.size * 0.85); ctx.globalAlpha = 1; }
        var now = performance.now();
        beams = beams.filter(function (b) { return now - b.at < 450; });
        beams.forEach(function (b) {
            var from = A.point(L, b.a.q, b.a.r), to = A.point(L, b.b.q, b.b.r);
            ctx.globalAlpha = 1 - (now - b.at) / 450; ctx.lineCap = 'round';
            ctx.beginPath(); ctx.moveTo(from.x, from.y); ctx.lineTo(to.x, to.y); ctx.lineWidth = 9; ctx.strokeStyle = '#7cf9ef'; ctx.stroke(); ctx.lineWidth = 3; ctx.strokeStyle = '#fff6d9'; ctx.stroke(); ctx.globalAlpha = 1;
        });
    }
    function paint(tip) {
        $('score').textContent = n0(g.score); $('stage').textContent = say('stageOf', g.i + 1, C.LEVELS.length) + ' · ' + U.names[g.i];
        $('lines').textContent = say('lines', Math.min(g.lines, g.goal), g.goal); $('streak').textContent = g.combo > 1 ? say('streak', g.combo) : '';
        $('fill').style.width = Math.min(100, 100 * g.lines / g.goal) + '%';
        slots.forEach(function (b, i) { b.disabled = !g.tray[i] || !!g.over; b.setAttribute('aria-pressed', String(sel === i)); b.setAttribute('aria-label', say('piece', i + 1)); });
        if (tip !== undefined) $('tip').textContent = tip === U.tip && g.i === 0 && g.moves === 0 ? U.tipFirst : tip;
        draw();
    }

    // ─── Thao tác ───
    function local(e) { var box = canvas.getBoundingClientRect(); return { x: e.clientX - box.left, y: e.clientY - box.top }; }
    /** Ô đặt gốc khối khi người chơi chỉ vào một ô: chính ô đó, hoặc một vị trí khác vẫn phủ lên ô đó. */
    function anchor(p, cell) {
        if (!cell) return null;
        var tries = p.offsets.map(function (o) { return { q: cell.q - o[0], r: cell.r - o[1] }; });
        return tries.filter(function (t) { return C.fits(g, p, t.q, t.r); })[0] || { q: cell.q, r: cell.r };
    }
    /** Đang kéo: khối nằm trên ngón tay, giữa khối là chỗ nhắm. */
    function dragged(p, at, touch) {
        var lift = touch ? L.size * 2.4 : 0, qs = 0, rs = 0;
        p.offsets.forEach(function (o) { qs += o[0]; rs += o[1]; });
        var mid = A.point({ x: 0, y: 0, size: L.size }, qs / p.offsets.length, rs / p.offsets.length);
        drag.x = at.x; drag.y = at.y - lift;
        return A.cellAt(L, g.board, drag.x - mid.x, drag.y - mid.y);
    }
    function choose(i) { if (!g || g.over || !g.tray[i]) return; sel = i; aim = null; FX.sound('tap'); paint(U.pick); }
    slots.forEach(function (b, i) {
        b.addEventListener('pointerdown', function (e) {
            if (drag || e.button !== 0 || !g || g.over || !g.tray[i]) return;
            var was = sel === i, at = local(e);
            choose(i); drag = { slot: i, id: e.pointerId, from: at, x: at.x, y: at.y, moved: false, was: was };
            b.setPointerCapture(e.pointerId); e.preventDefault(); draw();
        });
        b.addEventListener('pointermove', function (e) {
            if (!drag || drag.id !== e.pointerId) return;
            var at = local(e);
            drag.moved = drag.moved || Math.hypot(at.x - drag.from.x, at.y - drag.from.y) > 8;
            if (drag.moved) { var c = dragged(g.tray[i], at, e.pointerType === 'touch'); aim = c ? { q: c.q, r: c.r } : null; draw(); }
        });
        b.addEventListener('pointerup', function (e) {
            if (!drag || drag.id !== e.pointerId) return;
            var done = drag, to = aim; drag = null;
            if (done.moved) {
                if (to && put1(i, to.q, to.r)) return;
                sel = -1; aim = null; if (to) { FX.sound('bad'); paint(U.noFit); } else paint(U.tip);
            } else if (done.was) { sel = -1; paint(U.tip); } else paint(U.pick);
        });
        b.addEventListener('pointercancel', function () { drag = aim = null; paint(U.tip); });
        // Bàn phím: Enter hoặc phím cách trên một nút khối.
        b.addEventListener('click', function (e) { if (e.detail === 0) { choose(i); aim = { q: 0, r: 0 }; canvas.focus({ preventScroll: true }); draw(); } });
    });
    canvas.addEventListener('pointermove', function (e) {
        if (drag || sel < 0 || e.pointerType === 'touch' || !g.tray[sel]) return;
        var at = local(e); aim = anchor(g.tray[sel], A.cellAt(L, g.board, at.x, at.y)); draw();
    });
    canvas.addEventListener('pointerdown', function (e) {
        if (!g || g.over || sel < 0 || !g.tray[sel] || e.button !== 0) return;
        var at = local(e), to = anchor(g.tray[sel], A.cellAt(L, g.board, at.x, at.y));
        if (!to || put1(sel, to.q, to.r)) return;
        aim = to; FX.sound('bad'); paint(U.noFit);
    });
    var ARROWS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1], Home: [1, -1], End: [-1, 1] };
    addEventListener('keydown', function (e) {
        if (!g || S.isOpen() || $('play').hidden || g.over) return;
        var n = Number(e.key) - 1;
        if (n >= 0 && n < C.SLOTS && g.tray[n]) { choose(n); aim = { q: 0, r: 0 }; draw(); }
        else if (e.key === 'Escape') { if (sel >= 0) { sel = -1; aim = null; paint(U.tip); } else home(); }
        else if (sel >= 0 && ARROWS[e.key]) {
            var at = aim || { q: 0, r: 0 }, id = C.cellId(at.q + ARROWS[e.key][0], at.r + ARROWS[e.key][1]);
            aim = g.board.cells.filter(function (c) { return c.id === id; })[0] || at; draw();
        } else if (sel >= 0 && aim && (e.key === 'Enter' || e.key === ' ') && e.target.tagName !== 'BUTTON') { if (!put1(sel, aim.q, aim.r)) { FX.sound('bad'); paint(U.noFit); } }
        else return;
        e.preventDefault();
    });

    // ─── Các trang ───
    function home() {
        leave(); clearTimeout(ending); $('play').hidden = true;
        var b = S.open('home'), now = kept.now, next = Math.min(C.LEVELS.length - 1, kept.done);
        var pic = el('canvas', 'pic'), d = Math.min(window.devicePixelRatio || 1, 2.5);
        put(b, pic, el('h1', '', U.title), el('p', 'sub', U.sub));
        if (pic.clientHeight) { pic.width = pic.clientWidth * d; pic.height = pic.clientHeight * d; var c = pic.getContext('2d'); c.scale(d, d); A.emblem(c, pic.clientWidth, pic.clientHeight); }
        var go = button('cta b-start', now ? U.resume : kept.done ? say('stage', next + 1) : U.start, function () { start((now && C.resume(now)) || C.create(next)); });
        if (now) put(go, el('small', '', say('stage', now.i + 1) + ' · ' + U.names[now.i]));
        var grid = el('div', 'stages');
        C.LEVELS.forEach(function (level, i) {
            var one = button((i < kept.done ? 'done' : '') + (i === next && kept.done < C.LEVELS.length ? ' next' : ''), n0(i + 1), function () { start(C.create(i)); });
            one.disabled = i > kept.done; one.setAttribute('aria-label', say('stage', i + 1) + ', ' + U.names[i] + (one.disabled ? ', ' + U.locked : ''));
            grid.appendChild(one);
        });
        put(b, go, grid);
        if (kept.best) put(b, el('p', 'fine b-best', say('best', n0(kept.best))));
        put(b, el('p', 'fine', U.how), button('plain wide b-options', U.options, options));
        FX.soundButton(b);
    }
    function options() {
        var b = S.open('options'); S.head(b, U.options, home);
        put(b, button('plain wide b-restart', U.restart, function () {
            var q = S.open('options'); S.head(q, U.restart, options);
            put(q, el('p', 'sub', U.sure), button('cta b-no', U.no, options), button('plain wide b-yes', U.yes, function () { kept = C.clean({ best: kept.best }); save({ restart: true }); home(); }));
        }));
        if (G9K.canRestore()) put(b, button('plain wide b-restore', U.restore, function () { G9K.restore().then(function (o) { if (o) { var best = kept.best; kept = C.clean(o); kept.best = Math.max(best, kept.best); save(); } home(); }); }));
    }
    function finish(record) {
        var won = g.over === 'win', last = g.i === C.LEVELS.length - 1, b = S.open('end');
        FX.sound(won ? 'win' : 'lose');
        put(b, el('h1', '', won ? (last ? U.allDone : U.win) : U.lose), el('b', 'big', n0(g.score)), el('p', 'sub', won ? say('winText', n0(g.lines)) : say('loseText', g.lines, g.goal)), el('p', 'fine', record ? U.record : say('best', n0(kept.best))));
        var i = g.i;
        if (won && !last) put(b, button('cta b-next', U.next, function () { start(C.create(i + 1)); }));
        else if (!won) put(b, button('cta b-again', U.again, function () { start(C.create(i)); }));
        var two = el('div', 'two');
        if (won) put(two, button('plain b-again', U.again, function () { start(C.create(i)); }));
        put(two, button('plain b-map', U.map, home));
        put(b, two);
    }

    // ─── Khởi động ───
    function words(code, then) { var e = document.createElement('script'); e.src = 'locales/' + code + '.js'; e.onload = then; e.onerror = function () { if (code !== 'en') { LANG = 'en'; words('en', then); } }; document.head.appendChild(e); }
    window.HexText = function (t) { U = t; };
    words(LANG, function () {
        document.documentElement.lang = LANG; document.documentElement.dir = LANG === 'ar' ? 'rtl' : 'ltr'; document.title = U.title;
        $('bHome').innerHTML = S.ICON.home; $('bHome').setAttribute('aria-label', U.home); $('bHome').onclick = function () { FX.sound('tap'); home(); };
        canvas.setAttribute('aria-label', U.board); FX.soundButton($('soundSlot'));
        new ResizeObserver(resize).observe(area);
        G9K.load({ progress: C.reached, show: C.label, round: ['now'] }).then(function (o) {
            kept = C.clean(o); home(); G9K.ready();
            window.HexNow = { state: function () { return g; }, kept: function () { return kept; }, words: function () { return U; }, layout: function () { return L; } };
        });
    });
})();
