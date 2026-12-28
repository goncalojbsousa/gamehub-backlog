/** Chip Khoan Lòng Đất · màn hình, thao tác, lượt chơi. Luật ở core.js, hình ở art.js, chữ ở locales/. Mã của Game9K. */
(function () {
    'use strict';
    var C = window.DrillCore, A = window.DrillArt, S = window.Sheet, el = S.el, put = S.put, button = S.button, LANG = window.G9K_LANG || 'en', U = null;
    var BEST = 'g9k-chip-drill';
    var g = null, shaft = 0, best = 0, dir = 'down', cam = 0, raf = 0, size = { w: 0, h: 0 }, cell = 40, left = 0, ending = 0, spin = 0, inRound = false;
    var area = document.getElementById('area'), canvas = document.getElementById('scene'), ctx = canvas.getContext('2d');
    function $(id) { return document.getElementById(id); }
    function say(k, a, b) { return U[k].replace('{0}', a).replace('{1}', b); }
    function n0(n) { return n.toLocaleString(LANG === 'ar' ? 'ar-u-nu-latn' : LANG === 'hi' ? 'hi-u-nu-latn' : LANG); }

    function start() {
        leave(); clearTimeout(ending); S.close(); g = C.create(shaft); dir = 'down'; inRound = true; G9K.roundStart();
        $('play').hidden = false; resize(); cam = target(); paint(U.tip);
        canvas.focus({ preventScroll: true });
    }
    /** Rời ván giữa chừng: lượt kết thúc không có điểm. */
    function leave() { if (inRound) { inRound = false; G9K.roundEnd(); } }

    // ─── Vẽ ───
    function rows() { return size.h / cell; }
    function target() { return Math.max(-0.2, Math.min(C.DEPTH + 1 - rows(), g.y - rows() * 0.4)); }
    function resize() {
        var box = area.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2.5);
        if (!box.width || !g) return;
        size = { w: box.width, h: box.height };
        canvas.width = Math.round(box.width * d); canvas.height = Math.round(box.height * d); ctx.setTransform(d, 0, 0, d, 0, 0);
        // Ô đủ to để chạm, và luôn thấy ít nhất 6 hàng.
        cell = Math.floor(Math.min(size.w / C.W, size.h / 6)); left = (size.w - cell * C.W) / 2;
        cam = target(); animate();
    }
    function animate() { if (!raf) raf = requestAnimationFrame(tick); }
    function tick() {
        raf = 0;
        if (!g) return;
        var t = target();
        cam += (t - cam) * 0.3;
        if (Math.abs(t - cam) < 0.01) cam = t;
        draw();
        if (cam !== t) animate();
    }
    function draw() {
        ctx.clearRect(0, 0, size.w, size.h);
        var first = Math.max(0, Math.floor(cam)), last = Math.min(C.DEPTH, Math.ceil(cam + rows()));
        for (var y = first; y <= last; y++) {
            var py = Math.round((y - cam) * cell);
            if (y === 0) { ctx.fillStyle = '#7fc8ee'; ctx.fillRect(left, py, cell * C.W, cell); ctx.fillStyle = '#5cbf5a'; ctx.fillRect(left, py + cell - 7, cell * C.W, 7); continue; }
            if (C.isStation(y)) { A.station(ctx, left, py, cell * C.W, cell, !!g.visited[y]); continue; }
            var layer = C.layerAt(y).id;
            for (var x = 0; x < C.W; x++) {
                A.tile(ctx, layer, g.map[y][x], left + x * cell, py, cell, y * C.W + x);
                // Đèn khoan chỉ soi gần: xa hơn thì tối dần.
                var far = Math.max(Math.abs(x - g.x), Math.abs(y - g.y));
                if (far > 2) { ctx.fillStyle = far > 3 ? '#120c20e6' : '#120c2088'; ctx.fillRect(left + x * cell, py, cell, cell); }
            }
        }
        var cx = left + (g.x + 0.5) * cell, cy = (g.y - cam + 0.5) * cell;
        if (!g.over) [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) {
            var x = g.x + d[0], y = g.y + d[1];
            if (x < 0 || x >= C.W || y < 0 || y > C.DEPTH) return;
            ctx.lineWidth = 2; ctx.strokeStyle = '#ffffff55'; ctx.strokeRect(left + x * cell + 3, (y - cam) * cell + 3, cell - 6, cell - 6);
        });
        A.chip(ctx, cx, cy, cell, dir, spin);
    }
    function paint(tip) {
        $('score').textContent = n0(C.score(g));
        $('depth').textContent = say('depth', g.y) + (g.y ? ' · ' + U.layers[C.LAYERS.indexOf(C.layerAt(g.y))] : '');
        $('energy').textContent = '🔋 ' + n0(g.energy) + '/' + n0(g.max);
        $('bag').textContent = '🎒 ' + g.bag.length + '/' + C.capacity(g);
        $('coins').textContent = '🪙 ' + n0(g.coins);
        $('fill').style.width = 100 * g.energy / g.max + '%';
        $('fill').className = g.energy <= 20 ? 'low' : '';
        if (tip !== undefined) $('tip').textContent = tip;
        animate();
    }

    // ─── Thao tác ───
    function step(dx, dy) {
        if (!g || g.over || S.isOpen()) return;
        dir = dx < 0 ? 'left' : dx > 0 ? 'right' : dy < 0 ? 'up' : 'down';
        var r = C.move(g, dx, dy);
        if (!r) return animate();
        if (r.full) { FX.sound('bad'); return paint(U.full); }
        var box = canvas.getBoundingClientRect(), fx = box.left + left + (g.x + 0.5) * cell, fy = box.top + (g.y - target() + 0.5) * cell, tip;
        if (r.dug) { spin = (spin + 0.17) % 1; FX.burst(fx, fy, A.LAYER[C.layerAt(g.y).id][0], 6); }
        if (r.ore) {
            FX.sound('good'); FX.float(fx, fy, '+' + C.VALUE[r.ore], A.ORE[r.ore][0], 24);
            var k = Object.keys(C.VALUE).indexOf(r.ore);
            tip = U.ores[k] + ': ' + U.facts[k];
        } else {
            FX.sound(r.dug ? 'drop' : 'tap');
            if (g.energy <= 20) tip = U.low;
        }
        if (r.rock) FX.shake(area);
        paint(tip);
        if (g.over) return over();
        if (r.station) { FX.sound('win'); shop(r.sold); }
    }
    function over() {
        inRound = false;
        var total = C.score(g), record = total > best, mine = g;
        G9K.roundEnd(total, { stats: { distance: g.deepest, moves: g.moves } });
        if (record) { best = total; S.keep(BEST, { best: best }); FX.confetti(); }
        ending = setTimeout(function () { if (g === mine && !$('play').hidden) finish(record); }, 500);
    }
    canvas.addEventListener('pointerdown', function (e) { canvas.setPointerCapture(e.pointerId); canvas.from = { x: e.clientX, y: e.clientY }; });
    canvas.addEventListener('pointerup', function (e) {
        var from = canvas.from; canvas.from = null;
        if (!from || !g) return;
        var dx = e.clientX - from.x, dy = e.clientY - from.y;
        // Vuốt đi theo hướng vuốt; chạm thì đi về phía ô được chạm.
        if (Math.hypot(dx, dy) < 24) {
            var box = canvas.getBoundingClientRect();
            dx = e.clientX - box.left - (left + (g.x + 0.5) * cell); dy = e.clientY - box.top - (g.y - cam + 0.5) * cell;
            if (Math.abs(dx) < cell / 2 && Math.abs(dy) < cell / 2) return;
        }
        if (Math.abs(dx) > Math.abs(dy)) step(dx > 0 ? 1 : -1, 0); else step(0, dy > 0 ? 1 : -1);
    });
    addEventListener('keydown', function (e) {
        var d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
        if (!d || $('play').hidden || S.isOpen()) return;
        e.preventDefault(); step(d[0], d[1]);
    });

    // ─── Các trang ───
    function home() {
        leave(); clearTimeout(ending); $('play').hidden = true;
        var b = S.open('home'), pic = el('canvas', 'pic'), d = Math.min(window.devicePixelRatio || 1, 2.5);
        put(b, pic, el('h1', '', U.title), el('p', 'sub', U.sub));
        if (pic.clientHeight) { pic.width = pic.clientWidth * d; pic.height = pic.clientHeight * d; var c = pic.getContext('2d'); c.scale(d, d); A.emblem(c, pic.clientWidth, pic.clientHeight); }
        var list = el('div', 'shafts'), all = [];
        for (var i = 0; i < C.SHAFTS; i++) (function (i) {
            var one = button('', say('shaft', i + 1), function () { shaft = i; all.forEach(function (o, j) { o.setAttribute('aria-pressed', String(j === i)); }); });
            one.setAttribute('aria-pressed', String(i === shaft)); all.push(one); list.appendChild(one);
        })(i);
        put(b, list, button('cta b-start', U.start, start));
        if (best) put(b, el('p', 'fine', say('best', n0(best))));
        put(b, el('p', 'fine', U.how));
        FX.soundButton(b);
    }
    function shop(sold) {
        var b = S.open('shop');
        put(b, el('h1', '', U.station), el('p', 'sub', say('sold', n0(sold || 0), n0(g.coins))));
        var list = el('div', 'shop');
        ['drill', 'battery', 'bag'].forEach(function (what) {
            var p = C.price(g, what), one = button('plain b-' + what, U[what], function () { if (C.buy(g, what)) { paint(); shop(sold); } });
            put(one, el('small', '', p === null ? U.max : '🪙 ' + n0(p) + ' · ' + U[what + 'Does']));
            one.disabled = p === null || p > g.coins;
            list.appendChild(one);
        });
        put(b, list, button('cta b-go', U.go, function () { S.close(); paint(U.tip); canvas.focus({ preventScroll: true }); }));
    }
    function finish(record) {
        var b = S.open('end');
        put(b, el('h1', '', g.over === 'win' ? U.win : g.over === 'empty' ? U.empty : U.stopped), el('b', 'big', n0(C.score(g))), el('p', 'sub', say('result', g.deepest, n0(g.earned))), el('p', 'fine', record ? U.record : say('best', n0(best))));
        put(b, button('cta b-again', U.again, start), button('plain wide b-map', U.home, home));
    }

    // ─── Khởi động ───
    function words(code, then) { var e = document.createElement('script'); e.src = 'locales/' + code + '.js'; e.onload = then; e.onerror = function () { if (code !== 'en') { LANG = 'en'; words('en', then); } }; document.head.appendChild(e); }
    window.DrillText = function (t) { U = t; };
    words(LANG, function () {
        document.documentElement.lang = LANG; document.documentElement.dir = LANG === 'ar' ? 'rtl' : 'ltr'; document.title = U.title;
        $('bHome').innerHTML = S.ICON.home; $('bHome').setAttribute('aria-label', U.home); $('bHome').onclick = function () { FX.sound('tap'); home(); };
        $('bEnd').textContent = U.end; $('bEnd').onclick = function () { if (!g || g.over) return; C.stop(g); paint(); over(); };
        canvas.setAttribute('aria-label', U.board); FX.soundButton($('soundSlot'));
        new ResizeObserver(resize).observe(area);
        best = Number(S.read(BEST).best) || 0;
        home(); G9K.ready();
        window.DrillNow = { state: function () { return g; }, step: step };
    });
})();
