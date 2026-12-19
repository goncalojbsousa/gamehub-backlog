(function () {
    'use strict';
    var $ = function (id) { return document.getElementById(id); };
    var ROUND_MS = 45000, SIZE = 68;
    var score, hits, dot, nextAt;
    $('l1').textContent = T('Giây', 'Seconds');
    $('l2').textContent = T('Trúng', 'Hits');
    $('l3').textContent = T('Điểm', 'Score');
    var clock = Clock(function (ms) {
        $('time').textContent = Math.max(0, Math.ceil((ROUND_MS - ms) / 1000));
        if (ms >= ROUND_MS) { clock.stop(); clear(); round.end(score); return; }
        if (dot && ms >= dot.until) clear();
        if (!dot && ms >= nextAt) spawn(ms);
    });
    function clear() {
        if (!dot) return;
        dot.el.remove(); dot = null;
        nextAt = clock.ms() + 150 + Math.random() * 350;
    }
    function spawn(ms) {
        // Targets stay 1.4 s at first and 0.7 s at the end; one in five is a trap.
        var life = 1400 - 700 * (ms / ROUND_MS), trap = Math.random() < 0.2, field = $('field');
        var el = document.createElement('button');
        el.className = 'dot' + (trap ? ' trap' : '');
        el.textContent = trap ? '✕' : '✓';
        el.setAttribute('aria-label', trap ? T('Bẫy', 'Trap') : T('Chạm', 'Tap'));
        el.style.left = Math.random() * Math.max(0, field.clientWidth - SIZE) + 'px';
        el.style.top = Math.random() * Math.max(0, field.clientHeight - SIZE) + 'px';
        field.appendChild(el);
        dot = { el: el, until: ms + life };
        var born = performance.now();
        el.addEventListener('pointerdown', function (e) {
            e.preventDefault();
            if (!dot || dot.el !== el || !round.playing()) return;
            var gain = trap ? -50 : 20 + Math.round(80 * Math.max(0, 1 - (performance.now() - born) / life));
            score = Math.max(0, score + gain);
            if (!trap) hits++;
            $('score').textContent = num(score); $('hits').textContent = hits;
            var plus = document.createElement('span');
            plus.className = 'plus'; plus.textContent = (gain > 0 ? '+' : '−') + Math.abs(gain);
            plus.style.left = el.style.left; plus.style.top = el.style.top;
            field.appendChild(plus);
            setTimeout(function () { plus.remove(); }, 500);
            clear();
        });
    }
    var round = Round({
        title: T('Chạm nhanh', 'Quick Tap'),
        help: T('Chạm vào hình tròn xanh ✓ càng nhanh càng nhiều điểm. Đừng chạm ô đỏ ✕. Một lượt 45 giây.', 'Tap the green ✓ circles: faster is worth more. Leave the red ✕ squares alone. 45 seconds a round.'),
        chip: {}, // hình hiện khắp bàn và trên đầu là đồng hồ: không có góc trống cho bong bóng
        start: function () {
            score = 0; hits = 0; dot = null; nextAt = 400;
            $('field').innerHTML = ''; $('score').textContent = '0'; $('hits').textContent = '0';
            clock.start();
        },
    });
})();
