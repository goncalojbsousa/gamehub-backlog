/* Cờ caro "Áo len Chip": quân hạt cà phê và quả cacao, áo gile đan dần theo ván thắng, câu đố mỗi ngày.
 * Phần giao diện và dữ liệu; luật chơi vẫn ở gomoku.js. Hình tự vẽ cho Game9K. Không may rủi: mỗi quả trám là một việc làm được. */
(function () {
    'use strict';
    var MAX = 8;
    var state = { on: false, knit: 0, day: '' };

    /* [hàng, cột] trên bàn 11×11: quân người chơi, rồi quân đối thủ. Mỗi thế có đúng nước thắng chắc. */
    var PUZZLES = [
        [[[5, 3], [5, 4], [5, 5]], [[2, 2], [3, 8], [8, 4]]],
        [[[5, 2], [5, 3], [5, 4], [3, 5], [4, 5]], [[5, 1], [2, 8], [8, 8], [8, 2], [1, 3]]],
        [[[3, 3], [4, 4], [5, 5], [6, 7], [6, 8]], [[2, 2], [2, 7], [8, 3], [9, 9], [4, 9]]],
        [[[4, 4], [5, 4], [6, 4], [7, 5], [7, 6]], [[3, 4], [2, 2], [2, 8], [9, 1], [5, 8]]],
        [[[7, 3], [6, 4], [5, 5], [4, 7], [4, 8]], [[8, 2], [4, 2], [1, 7], [9, 8], [2, 9]]],
    ];
    function dayKey(d) { return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
    /** Thế cờ của ngày d, theo giờ máy người chơi; hết vòng thì lật trái phải. */
    function daily(d) {
        var n = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
        var p = PUZZLES[n % PUZZLES.length], flip = Math.floor(n / PUZZLES.length) % 2;
        return p.map(function (list) { return list.map(function (q) { return [q[0], flip ? 10 - q[1] : q[1]]; }); });
    }

    function save() { if (window.G9K && G9K.save) G9K.save({ on: state.on, knit: state.knit, day: state.day }, { progress: state.knit }); }
    /** Số quả trám đã đan: hai máy chơi riêng thì giữ bản đan xa hơn. */
    function reached(s) { return Math.max(0, Math.min(MAX, Math.floor(s && s.knit) || 0)); }
    /** Cờ caro không giữ ván dở (chỉ giữ áo và câu đố), nên không bao giờ nằm trong "Đang chơi dở". */
    function label(s) { return { level: reached(s), done: true }; }
    var ready = window.G9K && G9K.load ? G9K.load({ progress: reached, show: label }).then(function (s) {
        if (!s) return;
        state.on = !!s.on;
        state.knit = reached(s);
        state.day = typeof s.day === 'string' ? s.day : '';
    }) : Promise.resolve();

    function earn() { if (state.knit >= MAX) return false; state.knit++; save(); return true; }

    /** Vẽ quân trong ô (x, y) cạnh cell: 1 = hạt cà phê, 2 = quả cacao. */
    function mark(ctx, who, x, y, cell) {
        ctx.save();
        ctx.translate(x + cell / 2, y + cell / 2); ctx.rotate(who === 1 ? 0.6 : -0.6); ctx.scale(cell / 24, cell / 24);
        ctx.lineCap = 'round'; ctx.lineWidth = 1.4;
        ctx.beginPath();
        if (who === 1) {
            ctx.ellipse(0, 0, 7, 9.5, 0, 0, Math.PI * 2);
            ctx.fillStyle = '#5b3418'; ctx.strokeStyle = '#2c170a'; ctx.fill(); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(1, -7.5); ctx.bezierCurveTo(-5, -2, 5, 2, -1, 7.5);
            ctx.strokeStyle = '#e8c390'; ctx.lineWidth = 2; ctx.stroke();
        } else {
            ctx.moveTo(-10, 0); ctx.quadraticCurveTo(-3, -9, 6, -5); ctx.lineTo(10, 0); ctx.lineTo(6, 5); ctx.quadraticCurveTo(-3, 9, -10, 0);
            ctx.fillStyle = '#f59e0b'; ctx.strokeStyle = '#7c2d12'; ctx.fill(); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(8, 0); ctx.moveTo(-6, -3); ctx.quadraticCurveTo(0, -5, 6, -3); ctx.moveTo(-6, 3); ctx.quadraticCurveTo(0, 5, 6, 3);
            ctx.lineWidth = 1; ctx.stroke();
        }
        ctx.restore();
    }

    function vest() {
        var body = 'M30 8H58Q62 58 80 72Q98 58 102 8H130Q126 45 152 68L150 160H10L8 68Q34 45 30 8Z';
        var spots = [[45, 78], [115, 78], [45, 108], [115, 108], [45, 138], [115, 138], [80, 108], [80, 138]];
        var s = '<svg viewBox="0 0 160 170" width="52" height="55" aria-hidden="true"><path d="' + body + '" fill="#c89b66" stroke="#fef3c7" stroke-width="6" stroke-linejoin="round"/>';
        spots.forEach(function (p, k) {
            var done = k < state.knit;
            s += '<path d="M' + p[0] + ' ' + (p[1] - 15) + 'l17 15l-17 15l-17-15z" fill="' + (done ? (k % 2 ? '#6b3f1f' : '#ffd98e') : 'none') + '" stroke="#5b3418" stroke-width="3"' + (done ? '' : ' stroke-dasharray="4 4"') + '/>';
        });
        return s + '</svg>';
    }

    window.GomokuKnit = { state: state, ready: ready, puzzles: PUZZLES, daily: daily, dayKey: dayKey, save: save, earn: earn, mark: mark, vest: vest, MAX: MAX };
})();
