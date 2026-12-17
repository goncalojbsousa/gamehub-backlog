/** Rắn săn mồi: ăn mồi để dài ra, đâm tường hoặc thân mình là hết lượt. Điểm = độ dài con rắn. */
(function () {
    'use strict';
    var $ = function (id) { return document.getElementById(id); };
    var N = 17, START = 3;
    var DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
    var canvas = $('board'), ctx = canvas.getContext('2d');
    var snake, dir, queue, food, stepMs, acc, last, frame, best = START;
    $('l1').textContent = T('Độ dài', 'Length');
    $('l2').textContent = T('Dài nhất', 'Longest');
    $('stop').textContent = T('Kết thúc lượt', 'End round');

    function fit() {
        // A square that fits the stage, sharp on high-density screens.
        var box = $('stage').getBoundingClientRect(), side = Math.max(120, Math.floor(Math.min(box.width - 24, box.height - 16, 520)));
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
        var d = DIRS[name], prev = queue.length ? queue[queue.length - 1] : dir;
        // No turning back on itself, and at most two turns waiting.
        if (queue.length < 2 && !(d[0] === -prev[0] && d[1] === -prev[1]) && d !== prev) queue.push(d);
    }
    function step() {
        if (queue.length) dir = queue.shift();
        var head = [snake[0][0] + dir[0], snake[0][1] + dir[1]];
        var eat = head[0] === food[0] && head[1] === food[1];
        var body = eat ? snake : snake.slice(0, -1);
        if (head[0] < 0 || head[1] < 0 || head[0] >= N || head[1] >= N || body.some(function (p) { return p[0] === head[0] && p[1] === head[1]; })) {
            cancelAnimationFrame(frame);
            draw(true);
            setTimeout(function () { round.end(snake.length, { text: T('Độ dài con rắn', 'Snake length') }); }, 400);
            return false;
        }
        snake = [head].concat(body);
        if (eat) {
            if (snake.length === N * N) { round.end(snake.length); return false; }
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
        draw();
        frame = requestAnimationFrame(loop);
    }
    function draw(crashed) {
        var c = canvas.width / N;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = 'rgba(255,255,255,.04)';
        for (var x = 0; x < N; x++) for (var y = 0; y < N; y++) if ((x + y) % 2) ctx.fillRect(x * c, y * c, c, c);
        if (!snake) return;
        ctx.fillStyle = '#fb7185';
        ctx.beginPath(); ctx.arc((food[0] + 0.5) * c, (food[1] + 0.5) * c, c * 0.36, 0, 7); ctx.fill();
        ctx.fillStyle = '#34d399';
        ctx.fillRect((food[0] + 0.48) * c, (food[1] + 0.05) * c, c * 0.12, c * 0.22);
        snake.forEach(function (p, i) {
            ctx.fillStyle = i === 0 ? (crashed ? '#fb7185' : '#fbbf24') : i % 2 ? '#34d399' : '#2fbf8a';
            var r = c * 0.12, pad = c * 0.06;
            ctx.beginPath();
            if (ctx.roundRect) ctx.roundRect(p[0] * c + pad, p[1] * c + pad, c - 2 * pad, c - 2 * pad, r);
            else ctx.rect(p[0] * c + pad, p[1] * c + pad, c - 2 * pad, c - 2 * pad);
            ctx.fill();
        });
        // Eyes look where the snake goes.
        var h = snake[0], ex = (h[0] + 0.5 + dir[0] * 0.18) * c, ey = (h[1] + 0.5 + dir[1] * 0.18) * c;
        ctx.fillStyle = '#1e1b4b';
        [-1, 1].forEach(function (s) {
            ctx.beginPath(); ctx.arc(ex + dir[1] * s * c * 0.18, ey + dir[0] * s * c * 0.18, c * 0.08, 0, 7); ctx.fill();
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
    addEventListener('resize', fit);

    var round = Round({
        title: T('Rắn săn mồi', 'Snake'),
        help: T('Vuốt trên bàn, dùng phím mũi tên hoặc W A S D để đổi hướng. Ăn mồi đỏ để dài ra; đâm tường hay thân mình là hết lượt. Điểm là độ dài con rắn.',
            'Swipe on the board, or use the arrow keys or W A S D. Eat the red fruit to grow; hitting a wall or yourself ends the round. Your score is the snake\'s length.'),
        start: function () {
            var mid = Math.floor(N / 2);
            snake = [[mid, mid], [mid - 1, mid], [mid - 2, mid]];
            dir = DIRS.right; queue = []; stepMs = 150; acc = 0;
            place();
            $('len').textContent = snake.length;
            canvas.focus({ preventScroll: true });
            last = performance.now();
            frame = requestAnimationFrame(loop);
        },
    });
    fit();
})();
