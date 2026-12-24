/** Chip Ra Lệnh · the command blocks: showing a program, dragging, tapping, undo (docs/nghiep-vu/109-chip-ra-lenh.md). Game9K's own code, no library. */
(function () {
    'use strict';
    var C = window.CarCore, X = window.CarText, DEEP = 3, SLIP = 7;
    function svg(d, more) { return '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"' + (more || '') + '>' + d + '</svg>'; }
    var ICON = {
        F: svg('<path d="M12 21V4M5 11l7-7 7 7"/>'), L: svg('<path d="M18 21v-6a6 6 0 0 0-6-6H4M9 4L4 9l5 5"/>'), R: svg('<path d="M6 21v-6a6 6 0 0 1 6-6h8M15 4l5 5-5 5"/>'),
        n: svg('<path d="M20 12a8 8 0 1 1-2.6-5.9M20 3v5h-5"/>'), u: svg('<path d="M6 21V4M6 5h11l-3 4 3 4H6"/>'), i: svg('<path d="M12 21v-7M12 14L5 7M12 14l7-7M5 12V7h5M19 12V7h-5"/>'),
        e: svg('<path d="M12 21v-7M12 14L5 7M12 14l7-7M5 12V7h5M19 12V7h-5"/>'), A: '<i>A</i>',
        o: svg('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3" fill="currentColor"/>'), b: svg('<path d="M4 4h16M12 21V10M7 14l5-5 5 5"/>'), l: svg('<path d="M20 5v14M15 12H4M9 7l-5 5 5 5"/>'), r: svg('<path d="M4 5v14M9 12h11M15 7l5 5-5 5"/>'),
    };
    function t(p) { return T(p[0], p[1]); }
    function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; if (tag === 'button') e.type = 'button'; return e; }
    function has(list, kind) { return list.some(function (n) { return n.t === kind || (n.b && has(n.b, kind)) || (n.z && has(n.z, kind)); }); }
    function tall(n) { return n.b ? 1 + Math.max.apply(null, [0].concat(n.b.map(tall), (n.z || []).map(tall))) : 0; }

    /**
     * o: { panel, work, tray, level, start: 'FF', best: number shown as the goal, onChange(prog), onFull(), onTouch(), onPick(open) }
     */
    window.CarBlocks = function (o) {
        var prog = C.parse(o.start || ''), past = [], active = prog.m, where = new Map(), locked = false, fresh = null, drag = null, picking = null;
        var caret = document.getElementById('caret'); if (!caret) { caret = el('div'); caret.id = 'caret'; caret.hidden = true; document.body.appendChild(caret); }
        var pick = el('div'); pick.id = 'pick'; pick.hidden = true; o.tray.after(pick);

        // ─── Showing ───
        function word(n) { return n.t === 'n' ? t(X.BLOCK.n) + ' ' + n.n + T(' lần', ' times') : n.c ? t(X.BLOCK.i) + ' ' + t(X.COND[n.c]) : t(X.BLOCK[n.t]); }
        function block(n, list) {
            var e;
            if (!n.b) { e = el('button', 'blk ' + n.t, n.t === 'A' ? 'A' : ICON[n.t]); e.setAttribute('aria-label', word(n) + T(', chạm để bỏ', ', tap to remove')); hold(e, n, list); }
            else {
                e = el('div', 'box ' + n.t); var g = el('button', 'grip', n.t === 'n' ? ICON.n + '<span>' + n.n + '</span>' : n.t === 'u' ? ICON.n + ICON.u : '<span style="font-size:15px">' + t(X.BLOCK.i) + '</span>' + ICON[n.c]); g.setAttribute('aria-label', word(n) + T(', chạm để đổi', ', tap to change')); hold(g, n, list);
                if (n.t === 'e') { var a = el('div', 'part'), z = el('div', 'part'), no = el('span', 'grip no'); no.textContent = T('Không', 'Else'); a.append(g, row(n.b)); z.append(no, row(n.z)); e.append(a, z); } else e.append(g, row(n.b));
            }
            if (n === fresh) e.classList.add('new');
            where.set(n, e); return e;
        }
        function row(list) {
            var e = el('div', 'list' + (list === active ? ' on' : '')); e._list = list; list.forEach(function (n) { e.appendChild(block(n, list)); });
            e.addEventListener('click', function (q) { if (q.target === e && !locked) { active = list; draw(); o.onTouch(); } }); return e;
        }
        function lane(list, fn) {
            var d = el('div', 'lane' + (fn ? ' fn' : '') + (list === active ? ' on' : '')), h = el('header'), b = el('b'); b.textContent = fn ? T('Khung A', 'Frame A') : T('Chương trình', 'Program'); h.appendChild(b);
            if (!fn) { var n = C.count(prog), c = el('span', 'count' + (n > o.best ? ' over' : n === o.best ? ' right' : '')), k = el('b'); k.textContent = n; c.append(k, document.createTextNode(T(' khối · mục tiêu ', ' blocks · goal ') + o.best)); h.appendChild(c); } else { var s = el('span'); s.textContent = T('gọi bằng khối A', 'called by block A'); h.appendChild(s); }
            var r = row(list); d.append(h, r); d.addEventListener('click', function (q) { if ((q.target === d || h.contains(q.target)) && !locked) { active = list; draw(); o.onTouch(); } }); return d;
        }
        function draw() { var top = o.work.scrollTop; where.clear(); o.work.textContent = ''; o.work.appendChild(lane(prog.m, false)); if (o.level.pal.indexOf('A') >= 0) o.work.appendChild(lane(prog.a, true)); o.work.scrollTop = top; fresh = null; }
        function tray() {
            o.tray.textContent = '';
            o.level.pal.split('').forEach(function (k) { var b = el('button', 'pal ' + k, ICON[k]), s = el('span'); s.textContent = t(X.BLOCK[k]); b.appendChild(s); b.dataset.k = k; b.addEventListener('pointerdown', function (e) { grab(e, b, { t: k }, null); }); b.addEventListener('click', function (e) { if (e.detail === 0) add(k); }); o.tray.appendChild(b); });
        }

        // ─── Changing ───
        function keep() { past.push(C.write(prog)); if (past.length > 60) past.shift(); }
        function changed() { draw(); o.onChange(prog); }
        function make(k) { return k === 'n' ? { t: k, n: 3, b: [] } : k === 'u' ? { t: k, b: [] } : k === 'i' ? { t: k, c: o.level.conds[0], b: [] } : k === 'e' ? { t: k, c: o.level.conds[0], b: [], z: [] } : { t: k }; }
        function depth(list) { var d = 0; (function walk(l, n) { if (l === list) d = n; l.forEach(function (b) { if (b.b) walk(b.b, n + 1); if (b.z) walk(b.z, n + 1); }); })(prog.m, 0); (function walk(l, n) { if (l === list) d = n; l.forEach(function (b) { if (b.b) walk(b.b, n + 1); if (b.z) walk(b.z, n + 1); }); })(prog.a, 0); return d; }
        function inA(list) { var yes = false; (function walk(l) { if (l === list) yes = true; l.forEach(function (b) { if (b.b) walk(b.b); if (b.z) walk(b.z); }); })(prog.a); return yes; }
        /** A may not call itself, and boxes go three deep at most. */
        function fits(n, list) { return !(inA(list) && has([n], 'A')) && depth(list) + tall(n) <= DEEP; }
        function put(n, list, i) { if (C.count(prog) + C.countList([n]) > C.MAX_BLOCKS) { o.onFull(); return false; } keep(); list.splice(i, 0, n); active = n.b && !n.b.length ? n.b : list; fresh = n; FX.sound('drop'); changed(); return true; }
        function add(k) { if (locked) return; closePick(); o.onTouch(); var n = make(k), list = fits(n, active) ? active : prog.m; put(n, list, list.length); var e = where.get(n); if (e && e.scrollIntoView) e.scrollIntoView({ block: 'nearest' }); }
        function remove(n, list) { keep(); list.splice(list.indexOf(n), 1); if (n.b && !still(active)) active = list; FX.sound('tap'); closePick(); changed(); }
        function still(list) { var yes = false; [prog.m, prog.a].forEach(function walk(l) { if (l === list) yes = true; l.forEach(function (b) { if (b.b) walk(b.b); if (b.z) walk(b.z); }); }); return yes; }
        function undo() { if (locked || !past.length) return; closePick(); prog = C.parse(past.pop()); active = prog.m; o.onTouch(); changed(); }
        function clear() { if (locked || !C.count(prog)) return; closePick(); keep(); prog = C.parse(''); active = prog.m; o.onTouch(); changed(); }

        // ─── The number of a loop, the question of an "if" ───
        function openPick(n, list) {
            picking = n; pick.textContent = ''; function b(cls, html, on, fn) { var e = el('button', cls, html); if (on !== null) e.setAttribute('aria-pressed', String(on)); e.onclick = function () { FX.sound('tap'); fn(); }; pick.appendChild(e); return e; }
            if (n.t === 'n') for (var i = 2; i <= C.LOOP_MAX; i++) (function (i) { b('', String(i), n.n === i, function () { if (n.n !== i) { keep(); n.n = i; } active = n.b; closePick(); changed(); }); })(i);
            if (n.c && o.level.conds.length > 1) o.level.conds.split('').forEach(function (c) { b('cond', ICON[c] + '<span>' + t(X.COND[c]) + '</span>', n.c === c, function () { if (n.c !== c) { keep(); n.c = c; } active = n.b; closePick(); changed(); }); });
            b('del', T('Bỏ khối này', 'Remove'), null, function () { remove(n, list); }); b('ok', T('Xong', 'Done'), null, closePick); pick.hidden = false; o.tray.hidden = true; var e = where.get(n); if (e) e.classList.add('now');
        }
        function closePick() { if (!picking) return; var e = where.get(picking); if (e) e.classList.remove('now'); picking = null; pick.hidden = true; o.tray.hidden = false; }

        // ─── Dragging: the page is measured once when a block is picked up, then only two things move ───
        function hold(e, n, list) {
            e.addEventListener('pointerdown', function (q) { grab(q, e, n, list); });
            e.addEventListener('click', function (q) { if (q.detail === 0 && !locked) tap(n, list); });
            e.addEventListener('keydown', function (q) { if ((q.key === 'Delete' || q.key === 'Backspace') && !locked) { q.preventDefault(); q.stopPropagation(); remove(n, list); } });
        }
        function tap(n, list) { o.onTouch(); if (n.b) { if (picking === n) closePick(); else { closePick(); openPick(n, list); FX.sound('tap'); } } else remove(n, list); }
        function grab(e, from, n, list) {
            if (locked || drag || e.button > 0) return; e.stopPropagation();
            drag = { id: e.pointerId, x: e.clientX, y: e.clientY, from: from, n: n, list: list, on: false, touch: e.pointerType !== 'mouse' };
            addEventListener('pointermove', move, { passive: false }); addEventListener('pointerup', drop); addEventListener('pointercancel', cancel);
        }
        function lift() {
            closePick(); o.onTouch(); var d = drag, e = d.list ? where.get(d.n) : null, k, r; d.on = true; if (!d.list) d.n = make(d.n.t);
            k = d.list ? e.cloneNode(true) : block(d.n, []); if (!d.list) where.delete(d.n); k.classList.remove('new', 'bad', 'now'); d.fly = el('div', 'fly'); d.fly.appendChild(k); document.body.appendChild(d.fly);
            if (e) { r = e.getBoundingClientRect(); k.style.width = r.width + 'px'; e.classList.add('held'); d.dx = d.x - r.left; d.dy = d.y - r.top; } else { r = k.getBoundingClientRect(); d.dx = r.width / 2; d.dy = r.height / 2; }
            d.tile = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--tile')) || 48; if (d.dx > 90) d.dx = 90; if (d.touch) d.dy += 22; d.area = o.work.getBoundingClientRect(); d.scroll = o.work.scrollTop; d.spots = spots(e); FX.sound('tap'); raf();
        }
        /** Every place a block can go: [list, index, x, y, height], and the boxes of the lists. */
        function spots(skip) {
            var out = []; o.work.querySelectorAll('.list').forEach(function (l) {
                if ((skip && skip.contains(l)) || !fits(drag.n, l._list)) return; var b = l.getBoundingClientRect(), kids = [].filter.call(l.children, function (k) { return k !== skip; }), at = [], h = drag.tile;
                kids.forEach(function (k, i) { var r = k.getBoundingClientRect(); at.push([i, r.left - 3, r.top], [i + 1, r.right + 3, r.top]); }); if (!kids.length) at.push([0, b.left + 6, b.top + 3]);
                var deep = 0, p = l; while ((p = p.parentElement) && p !== o.work) if (p.classList.contains('box')) deep++;
                out.push({ list: l._list, box: b, at: at, h: h, deep: deep });
            }); return out;
        }
        function aim(x, y) {
            var d = drag, s = o.work.scrollTop - d.scroll, a = d.area; if (x < a.left - 30 || x > a.right + 30 || y < a.top - 34 || y > a.bottom + 22) return null;
            var best = null, far = 1e9; d.spots.forEach(function (q) { var b = q.box, dx = Math.max(b.left - x, 0, x - b.right), dy = Math.max(b.top - s - y, 0, y - (b.bottom - s)), m = Math.hypot(dx, dy) - q.deep * 6; if (m < far) { far = m; best = q; } }); if (!best) return null;
            var spot = null; far = 1e9; best.at.forEach(function (p) { var m = Math.abs(p[1] - x) + Math.abs(p[2] - s + best.h / 2 - y) * 3; if (m < far) { far = m; spot = p; } }); return { list: best.list, i: spot[0], x: spot[1], y: spot[2] - s, h: best.h };
        }
        function raf() {
            var d = drag; if (!d || !d.on) return; requestAnimationFrame(raf); var a = d.area, px = d.x, py = d.y - (d.touch ? 22 : 0);
            if (d.y > a.top && d.y < a.bottom) { if (d.y < a.top + 30) o.work.scrollTop -= 5; else if (d.y > a.bottom - 30) o.work.scrollTop += 5; }
            d.fly.style.transform = 'translate(' + (d.x - d.dx) + 'px,' + (d.y - d.dy) + 'px)'; d.to = aim(px, py); caret.hidden = !d.to; if (d.to) { caret.style.height = d.to.h + 'px'; caret.style.transform = 'translate(' + (d.to.x - 3) + 'px,' + d.to.y + 'px)'; }
            o.work.classList.toggle('bin', !!d.list && !d.to);
        }
        function move(e) { if (!drag || e.pointerId !== drag.id) return; if (!drag.on && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < SLIP) return; e.preventDefault(); drag.x = e.clientX; drag.y = e.clientY; if (!drag.on) lift(); }
        function finish() { removeEventListener('pointermove', move); removeEventListener('pointerup', drop); removeEventListener('pointercancel', cancel); var d = drag; drag = null; caret.hidden = true; o.work.classList.remove('bin'); if (d && d.fly) d.fly.remove(); return d; }
        function drop(e) {
            if (!drag || e.pointerId !== drag.id) return; var to = drag.on ? aim(e.clientX, e.clientY - (drag.touch ? 22 : 0)) : null, d = finish();
            if (!d.on) { if (d.list) tap(d.n, d.list); else add(d.n.t); return; }
            if (!d.list) { if (to) put(d.n, to.list, to.i); else draw(); return; }
            if (!to) { remove(d.n, d.list); return; } // dropped outside: thrown away
            var i = d.list.indexOf(d.n); if (to.list === d.list && to.i === i) { draw(); return; } keep(); d.list.splice(i, 1); to.list.splice(to.i, 0, d.n); active = to.list; fresh = d.n; FX.sound('drop'); changed();
        }
        function cancel(e) { if (drag && e.pointerId === drag.id) { finish(); draw(); } }

        tray(); draw();
        return {
            prog: function () { return prog; }, text: function () { return C.write(prog); }, count: function () { return C.count(prog); }, add: add, undo: undo, clear: clear, canUndo: function () { return past.length > 0; },
            lock: function (on) { locked = on; closePick(); o.panel.classList.toggle('running', on); },
            mark: function (n, cls) { o.work.querySelectorAll('.now,.bad').forEach(function (e) { e.classList.remove('now', 'bad'); }); var e = n && where.get(n); if (!e) return; e.classList.add(cls); if (e.offsetParent && !drag) { var a = o.work.getBoundingClientRect(), b = e.getBoundingClientRect(); if (b.top < a.top || b.bottom > a.bottom) o.work.scrollTop += b.top - a.top - 40; } },
            tick: function (n, text) { var e = where.get(n); if (!e) return; var q = e.querySelector(':scope > .tick'); if (!q) { q = el('span', 'tick'); e.appendChild(q); } q.textContent = text; }, untick: function () { o.work.querySelectorAll('.tick').forEach(function (q) { q.remove(); }); },
            end: function () { if (drag) { finish(); } pick.remove(); },
        };
    };
    window.CarBlocks.ICON = ICON;
})();
