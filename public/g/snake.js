/** Rắn săn mồi: ăn mồi để dài ra, đâm tường hoặc thân mình là hết lượt. Điểm = độ dài con rắn. */
(function () {
    'use strict';
    var $ = function (id) { return document.getElementById(id); };
    var N = 17, START = 3;
    var DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
    var canvas = $('board'), ctx = canvas.getContext('2d');
    var snake, prev, dir, queue, food, stepMs, acc, last, frame, best = START, firstRound = true;
    $('l1').textContent = T('Độ dài', 'Length');
    $('l2').textContent = T('Dài nhất', 'Longest');
    $('stop').textContent = T('Kết thúc lượt', 'End round');

    function fit() {
        // A square that fits the stage, sharp on high-density screens.
        var box = $('stage').getBoundingClientRect(), side = Math.max(120, Math.floor(Math.min(box.width - 24, box.height - 16, 760)));
        var dpr = Math.min(2, window.devicePixelRatio || 1);
        canvas.style.width = canvas.style.height = side + 'px';
        canvas.width = canvas.height = Math.round(side * dpr);
        draw();
    }
    function place() {
        var free = [];
        for (var x = 0; x < N; x++) for (var y = 0; y < N; y++) {
            if (!snake.some(function (p) { return p[0] === x && p[1] === y; })) free.push([x, y]);
        }
        food = free[Math.floor(Math.random() * free.length)];
    }
    function turn(name) {
        if (!round.playing()) return;
        var d = DIRS[name], last2 = queue.length ? queue[queue.length - 1] : dir;
        // No turning back on itself, and at most two turns waiting.
        if (queue.length < 2 && !(d[0] === -last2[0] && d[1] === -last2[1]) && d !== last2) { queue.push(d); $('hint').hidden = true; }
    }
    function step() {
        if (queue.length) dir = queue.shift();
        var head = [snake[0][0] + dir[0], snake[0][1] + dir[1]];
        var eat = head[0] === food[0] && head[1] === food[1];
        var body = eat ? snake : snake.slice(0, -1);
        if (head[0] < 0 || head[1] < 0 || head[0] >= N || head[1] >= N || body.some(function (p) { return p[0] === head[0] && p[1] === head[1]; })) {
            cancelAnimationFrame(frame);
            prev = snake;
            draw(1, true);
            FX.shake(canvas); FX.sound('lose');
            setTimeout(function () { round.end(snake.length, { text: T('Độ dài con rắn', 'Snake length') }); }, 400);
            return false;
        }
        prev = snake.slice();
        if (eat) prev.push(prev[prev.length - 1]);
        snake = [head].concat(body);
        if (eat) {
            var at = screenOf(food);
            FX.burst(at[0], at[1], '#fb7185', 14);
            FX.float(at[0], at[1] - 10, '+1', '#fde68a');
            FX.sound('good');
            if (snake.length === N * N) { FX.confetti(); round.end(snake.length); return false; }
            place();
            stepMs = Math.max(70, stepMs - 4);
            if (navigator.vibrate) navigator.vibrate(15);
        }
        $('len').textContent = snake.length;
        if (snake.length > best) { best = snake.length; $('best').textContent = best; }
        return true;
    }
    function loop(now) {
        // The snake waits while the tab is hidden.
        acc += document.hidden ? 0 : Math.min(now - last, 250);
        last = now;
        while (acc >= stepMs) { acc -= stepMs; if (!step()) return; }
        draw(acc / stepMs);
        frame = requestAnimationFrame(loop);
    }
    /** Centre of a cell on the screen, for the effects layer. */
    function screenOf(p) {
        var r = canvas.getBoundingClientRect(), c = r.width / N;
        return [r.left + (p[0] + 0.5) * c, r.top + (p[1] + 0.5) * c];
    }
    /** t: 0..1 between the last step and the next, so the snake glides instead of jumping. */
    function draw(t, crashed) {
        var c = canvas.width / N, W = canvas.width;
        var bg = ctx.createLinearGradient(0, 0, W, W);
        bg.addColorStop(0, '#2a2470'); bg.addColorStop(1, '#3b2f8f');
        ctx.fillStyle = bg; ctx.fillRect(0, 0, W, W);
        ctx.fillStyle = 'rgba(255,255,255,.045)';
        for (var x = 0; x < N; x++) for (var y = 0; y < N; y++) if ((x + y) % 2) ctx.fillRect(x * c, y * c, c, c);
        if (!snake) return;
        t = t === undefined ? 1 : t;
        // Fruit: an apple that breathes, with a leaf and a shine.
        var pulse = 1 + 0.06 * Math.sin(performance.now() / 180), fx = (food[0] + 0.5) * c, fy = (food[1] + 0.55) * c, fr = c * 0.36 * pulse;
        ctx.fillStyle = 'rgba(0,0,0,.25)';
        ctx.beginPath(); ctx.ellipse(fx, fy + fr * 0.9, fr * 0.8, fr * 0.25, 0, 0, 7); ctx.fill();
        var ag = ctx.createRadialGradient(fx - fr * 0.4, fy - fr * 0.4, fr * 0.1, fx, fy, fr);
        ag.addColorStop(0, '#fecdd3'); ag.addColorStop(0.35, '#fb7185'); ag.addColorStop(1, '#be123c');
        ctx.fillStyle = ag; ctx.beginPath(); ctx.arc(fx, fy, fr, 0, 7); ctx.fill();
        ctx.fillStyle = '#34d399';
        ctx.beginPath(); ctx.ellipse(fx + fr * 0.35, fy - fr * 1.05, fr * 0.38, fr * 0.18, -0.6, 0, 7); ctx.fill();
        // Body: one thick rounded line through the glided segment centres, darker towards the tail.
        var pts = snake.map(function (p, i) {
            var q = prev && prev[i] ? prev[i] : p;
            return [(q[0] + (p[0] - q[0]) * t + 0.5) * c, (q[1] + (p[1] - q[1]) * t + 0.5) * c];
        });
        ctx.lineCap = ctx.lineJoin = 'round';
        ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = c * 0.78;
        ctx.beginPath(); pts.forEach(function (p, i) { i ? ctx.lineTo(p[0], p[1] + c * 0.08) : ctx.moveTo(p[0], p[1] + c * 0.08); }); ctx.stroke();
        for (var i = pts.length - 1; i > 0; i--) {
            var k = i / pts.length;
            ctx.strokeStyle = crashed ? '#fda4af' : 'hsl(' + (158 - 30 * k) + ',65%,' + (52 - 14 * k) + '%)';
            ctx.lineWidth = c * (0.74 - 0.2 * k);
            ctx.beginPath(); ctx.moveTo(pts[i][0], pts[i][1]); ctx.lineTo(pts[i - 1][0], pts[i - 1][1]); ctx.stroke();
        }
        // Head with eyes that look where it goes.
        var h = pts[0], hr = c * 0.44;
        var hg = ctx.createRadialGradient(h[0] - hr * 0.3, h[1] - hr * 0.3, hr * 0.1, h[0], h[1], hr);
        hg.addColorStop(0, crashed ? '#fecdd3' : '#fde68a'); hg.addColorStop(1, crashed ? '#fb7185' : '#f59e0b');
        ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(h[0], h[1], hr, 0, 7); ctx.fill();
        var ex = h[0] + dir[0] * c * 0.14, ey = h[1] + dir[1] * c * 0.14;
        [-1, 1].forEach(function (s) {
            var x = ex + dir[1] * s * c * 0.2, y = ey + dir[0] * s * c * 0.2;
            ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, c * 0.12, 0, 7); ctx.fill();
            ctx.fillStyle = '#1e1b4b'; ctx.beginPath(); ctx.arc(x + dir[0] * c * 0.04, y + dir[1] * c * 0.04, c * 0.065, 0, 7); ctx.fill();
        });
    }

    addEventListener('keydown', function (e) {
        var name = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', w: 'up', s: 'down', a: 'left', d: 'right', W: 'up', S: 'down', A: 'left', D: 'right' }[e.key];
        if (name && round.playing()) { e.preventDefault(); turn(name); }
    });
    // Swipe anywhere on the board; a long swipe can turn twice.
    var from = null;
    canvas.addEventListener('pointerdown', function (e) { from = [e.clientX, e.clientY]; canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener('pointermove', function (e) {
        if (!from) return;
        var dx = e.clientX - from[0], dy = e.clientY - from[1];
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 22) return;
        turn(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
        from = [e.clientX, e.clientY];
    });
    canvas.addEventListener('pointerup', function () { from = null; });
    $('pad').addEventListener('pointerdown', function (e) {
        var d = e.target.closest('button');
        if (d) { e.preventDefault(); turn(d.dataset.d); }
    });
    $('stop').onclick = function () {
        if (!round.playing()) return;
        cancelAnimationFrame(frame);
        round.end(snake.length, { text: T('Độ dài con rắn', 'Snake length') });
    };
    FX.soundButton();
    addEventListener('resize', fit);

    var round = Round({
        title: T('Rắn săn mồi', 'Snake'),
        help: T('Ăn táo để dài ra, đừng đâm tường hay cắn vào mình.', 'Eat apples to grow; don\'t hit a wall or yourself.'),
        chip: {}, // lượt đầu đã có dòng chỉ cách vuốt giữa bàn: không thêm bong bóng
        start: function () {
            var mid = Math.floor(N / 2);
            snake = [[mid, mid], [mid - 1, mid], [mid - 2, mid]];
            prev = null; dir = DIRS.right; queue = []; stepMs = 150; acc = -450; // a short breath before the first step
            $('hint').textContent = matchMedia('(pointer: coarse)').matches ? T('👆 Vuốt để đổi hướng', '👆 Swipe to turn') : T('⌨️ Phím mũi tên hoặc W A S D', '⌨️ Arrow keys or W A S D');
            $('hint').hidden = !firstRound; firstRound = false;
            place();
            $('len').textContent = snake.length;
            canvas.focus({ preventScroll: true });
            last = performance.now();
            frame = requestAnimationFrame(loop);
        },
    });
    fit();
})();
