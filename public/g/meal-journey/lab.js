/** Chip Du Lịch Trong Bụng · three small experiments and the way stretched out to scale. Game9K's own code. */
(function (root) {
    'use strict';
    /** o: { P, X, A, tx, T, el, dec, done(id), FX } */
    root.MealLab = function (o) {
        var P = o.P, X = o.X, A = o.A, box = o.el('div', 'labs');
        function card(id, body) {
            var L = X.LABS[id], c = o.el('div', 'lab'), h = o.el('h2', '', o.tx(L.name)), p = o.el('p', '', o.tx(L.like)), got = o.el('p', 'got', o.tx(L.got)); got.hidden = true;
            c.appendChild(h); c.appendChild(p); body(c, function () { if (got.hidden) { got.hidden = false; o.done(id); } }); c.appendChild(got); box.appendChild(c);
        }
        function picture(c, h) { var v = o.el('canvas'); v.width = 660; v.height = h * 2; v.style.aspectRatio = 330 + ' / ' + h; c.appendChild(v); return function (draw) { var q = v.getContext('2d'); q.setTransform(2, 0, 0, 2, 0, 0); q.clearRect(0, 0, 330, h); q.lineCap = q.lineJoin = 'round'; draw(q); }; }
        function slider(c, label, min, max, step, value, change) { var l = o.el('label', 'slide', '<span></span>'), i = o.el('input'); i.type = 'range'; i.min = min; i.max = max; i.step = step; i.value = value; i.setAttribute('aria-label', label); l.insertBefore(i, l.firstChild); var out = l.lastChild; i.oninput = function () { change(+i.value, out, true); }; c.appendChild(l); change(value, out, false); }

        card('ph', function (c, got) {
            var pic = picture(c, 92), was = 7;
            slider(c, 'pH', 1, 8, 0.5, 7, function (ph, out, moved) {
                var work = P.LAB.pepsin(ph), cuts = Math.round(work * 6);
                out.textContent = 'pH ' + o.dec(String(ph)); if (moved && ph !== was) { was = ph; o.FX.sound(work === 1 ? 'good' : 'tap'); }
                pic(function (q) {
                    q.fillStyle = 'hsl(' + (20 + (ph - 1) * 22) + ' 75% 86%)'; A.round(q, 0, 0, 330, 92, 16); q.fill();
                    q.save(); q.translate(8, 14); q.scale(0.64, 0.64); A.helper(q, 'pepsin', 0, work === 0); q.restore();
                    for (var i = 0; i < 7; i++) { var gap = 0; for (var j = 0; j < i; j++) gap += j < cuts ? 9 : 0; var x = 108 + i * 22 + gap; if (i < 6 && i >= cuts) { q.strokeStyle = '#8f1f42'; q.lineWidth = 4; q.beginPath(); q.moveTo(x, 36); q.lineTo(x + 22, 36); q.stroke(); } q.save(); q.translate(x, 36); A.piece(q, 'protein', 3, 13, 0); q.restore(); }
                    q.fillStyle = A.INK; q.font = "800 15px 'Baloo 2', Jakarta, sans-serif"; q.textAlign = 'left'; q.fillText(work === 1 ? o.T('Pepsin làm việc tốt nhất', 'Pepsin works at its best') : work > 0 ? o.T('Pepsin làm chậm hơn', 'Pepsin works more slowly') : o.T('Pepsin gần như ngừng', 'Pepsin almost stops'), 100, 78);
                });
                if (moved && work === 1) got();
            });
        });
        card('drops', function (c, got) {
            var pic = picture(c, 100), n = 1, line = o.el('p', 'lineNow'), b = o.el('button', 'plain', ''); b.type = 'button';
            function show() {
                pic(function (q) {
                    q.fillStyle = '#d9f0f7'; A.round(q, 0, 0, 330, 100, 16); q.fill(); var r = 34 / Math.pow(n, 1 / 3), cols = n === 1 ? 1 : n === 10 ? 5 : n === 100 ? 20 : 50, rows = n / cols;
                    for (var i = 0; i < n; i++) { var x = 165 + (i % cols - (cols - 1) / 2) * (300 / Math.max(cols, 3.6)), y = 50 + (Math.floor(i / cols) - (rows - 1) / 2) * (88 / Math.max(rows, 1.9)); A.blob(q, x, y, r * 0.92, r * 0.92, n < 50 ? A.shade(q, x, y, r, A.COLOR.fat) : A.COLOR.fat[1], n < 200 ? A.COLOR.fat[2] : '', n < 50 ? 2 : 1); }
                    if (n === 1) A.face(q, 165, 53, 22, '');
                });
                line.textContent = n === 1 ? o.T('1 giọt to', '1 big drop') : o.T('Khoảng ', 'About ') + n.toLocaleString(o.T('vi-VN', 'en-US')) + o.T(' giọt nhỏ, mặt ngoài gấp ', ' droplets, surface ×') + o.dec(P.LAB.surface(n).toFixed(1).replace(/\.0$/, '')); b.textContent = n < 1000 ? o.T('Nhỏ mật', 'Drop bile') : o.T('Làm lại', 'Again');
            }
            b.onclick = function () { n = n < 1000 ? n * 10 : 1; o.FX.sound(n === 1000 ? 'good' : 'drop'); show(); if (n === 1000) got(); };
            c.appendChild(line); c.appendChild(b); show();
        });
        card('folds', function (c, got) {
            var pic = picture(c, 92);
            slider(c, o.T('Số nếp', 'Folds'), 0, 12, 1, 0, function (f, out, moved) {
                var long = P.LAB.wall(f, 3); out.textContent = '×' + o.dec(String(long));
                pic(function (q) {
                    q.fillStyle = '#ffe9dc'; A.round(q, 0, 0, 330, 92, 16); q.fill(); q.beginPath(); q.moveTo(15, 78); for (var i = 0; i < 12; i++) { var x = 15 + i * 25; if (i < f) { q.lineTo(x + 5, 78); q.lineTo(x + 5, 20); q.arc(x + 12.5, 20, 7.5, Math.PI, 0); q.lineTo(x + 20, 78); } q.lineTo(x + 25, 78); }
                    q.strokeStyle = A.INK; q.lineWidth = 9; q.stroke(); q.strokeStyle = '#f4867c'; q.lineWidth = 5; q.stroke();
                    for (i = 0; i <= f; i++) { q.save(); q.translate(i === 0 ? 8 : 15 + i * 25, i % 2 ? 40 : 62); A.piece(q, i % 3 ? 'starch' : 'protein', i % 3 ? 2 : 3, 7, 0); q.restore(); }
                });
                if (moved) o.FX.sound('tap'); if (f >= 10) got();
            });
        });

        /** The way stretched out: metres are to scale with each other and with the child. */
        function stretch() {
            var m = 56, s = '', T = o.T, bar = function (x, y, len, more, w, col, name, size) { // len, more in metres
                s += '<path d="M' + x + ' ' + y + 'h' + len * m + '" stroke="#4a2545" stroke-width="' + (w + 4) + '" stroke-linecap="round"/>' + (more ? '<path d="M' + (x + len * m) + ' ' + y + 'h' + more * m + '" stroke="' + col + '" stroke-width="' + w + '" stroke-dasharray="6 6" opacity=".65"/>' : '') + '<path d="M' + x + ' ' + y + 'h' + len * m + '" stroke="' + col + '" stroke-width="' + w + '" stroke-linecap="round"/><text x="' + (x - 4) + '" y="' + (y - 14) + '">' + name + ' <tspan class="sz">' + size + '</tspan></text>';
            };
            // a child 1.4 m tall, standing
            s += '<g transform="translate(26 104)"><circle cy="-66" r="10" fill="#ffd2b2" stroke="#4a2545" stroke-width="2.4"/><path d="M-9-69c1-14 18-14 19 0-6-6-13-6-19 0z" fill="#5b3345"/><path d="M0-54v28M0-48l-10 14M0-48l10 14M0-26l-7 26M0-26l7 26" stroke="#37a5dc" stroke-width="6" stroke-linecap="round" fill="none"/></g>';
            s += '<text x="46" y="46">' + T('Bạn cao 1,4 m', 'A child of 1.4 m') + '</text>';
            bar(20, 148, 0.25, 0, 9, '#f79a86', o.tx(X.ZONES.gullet), T('khoảng 25 cm', 'about 25 cm')); bar(20, 198, 3, 2, 10, '#ffb59f', o.tx(X.ZONES.small), T('khoảng 3–5 m', 'about 3–5 m')); bar(20, 250, 1.5, 0, 17, '#f7b08c', o.tx(X.ZONES.large), T('khoảng 1,5 m', 'about 1.5 m'));
            for (var i = 0; i <= 5; i++) s += '<path d="M' + (20 + i * m) + ' 280v' + (i % 5 ? 7 : 10) + '" stroke="#4a2545" stroke-width="2"/><text class="mid" x="' + (20 + i * m) + '" y="306">' + i + (i === 5 ? ' m' : '') + '</text>'; s += '<path d="M20 280h' + 5 * m + '" stroke="#4a2545" stroke-width="2"/>';
            var node = o.el('div', 'stretch'); node.innerHTML = '<svg viewBox="0 20 330 292" role="img" aria-label="' + T('Ống tiêu hoá duỗi thẳng, đúng tỉ lệ chiều dài', 'The digestive tract stretched out, lengths to scale') + '">' + s + '</svg>'; return node;
        }
        return { node: box, stretch: stretch };
    };
})(typeof self !== 'undefined' ? self : this);
