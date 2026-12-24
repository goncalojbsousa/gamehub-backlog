/** Drawings of the family tree: night sky above you, sunrise at your step, a meadow below. Plain SVG text, made by code. */
(function (root) {
    'use strict';
    function f(n) { return Math.round(n * 10) / 10; }
    function dice(a) { return function () { a = (a * 16807) % 2147483647; return a / 2147483647; }; }

    /** A round of leaves. */
    function leaves(x, y, r, dark, mid, light) {
        var s = '', p = [[-0.62, 0.12, 0.6], [0.62, 0.14, 0.58], [-0.3, -0.4, 0.62], [0.36, -0.36, 0.6], [0, 0.2, 0.72]];
        p.forEach(function (q) { s += '<circle cx="' + f(x + q[0] * r) + '" cy="' + f(y + q[1] * r + r * 0.1) + '" r="' + f(q[2] * r) + '" fill="' + dark + '"/>'; });
        p.forEach(function (q) { s += '<circle cx="' + f(x + q[0] * r * 0.92) + '" cy="' + f(y + q[1] * r * 0.92) + '" r="' + f(q[2] * r * 0.86) + '" fill="' + mid + '"/>'; });
        return s + '<circle cx="' + f(x - r * 0.28) + '" cy="' + f(y - r * 0.42) + '" r="' + f(r * 0.3) + '" fill="' + light + '" opacity=".55"/>';
    }
    /**
     * w, h: the size of the tree · cx: the trunk · self: where you stand · spots: [{ x, y, side }], the inner end of each branch.
     */
    function scene(w, h, cx, self, spots, big) {
        var r = dice(77), s = '', p = function (y) { return f(Math.max(0, Math.min(1, y / h)) * 100) + '%'; }, i, reach = Math.min(h * 0.5, 330 * big), y;
        s += '<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#151a45"/><stop offset="' + p(self - reach) + '" stop-color="#2b2a66"/><stop offset="' + p(self - reach * 0.42) + '" stop-color="#7a4a86"/><stop offset="' + p(self - reach * 0.14) + '" stop-color="#e58474"/><stop offset="' + p(self + 14 * big) + '" stop-color="#fbd08a"/></linearGradient>'
            + '<linearGradient id="hill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5aa469"/><stop offset=".4" stop-color="#2f7d5c"/><stop offset="1" stop-color="#17493f"/></linearGradient>'
            + '<linearGradient id="bark" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a5340"/><stop offset=".5" stop-color="#6d3f38"/><stop offset="1" stop-color="#4b2b33"/></linearGradient>'
            + '<radialGradient id="sun"><stop offset="0" stop-color="#fff3c9"/><stop offset=".35" stop-color="#ffd884" stop-opacity=".8"/><stop offset="1" stop-color="#ffc06a" stop-opacity="0"/></radialGradient></defs>';
        s += '<rect width="' + w + '" height="' + h + '" fill="url(#sky)"/>';
        // Stars and a moon where the night is.
        var night = self - reach * 0.4;
        for (i = 0; i < 70 && night > 40; i++) { y = r() * night; s += '<circle cx="' + f(r() * w) + '" cy="' + f(y) + '" r="' + f((0.7 + r() * 1.5) * Math.min(big, 1.4)) + '" fill="#fff4dc" opacity="' + f(0.35 + (1 - y / night) * 0.6) + '"/>'; }
        if (night > 150) { var m = 23 * big, mx = w * 0.88, my = Math.min(night * 0.3, 70 * big); s += '<circle cx="' + f(mx) + '" cy="' + f(my) + '" r="' + f(m * 1.7) + '" fill="#fff4dc" opacity=".1"/><path d="M' + f(mx + m * 0.3) + ' ' + f(my - m) + 'A' + f(m) + ' ' + f(m) + ' 0 1 0 ' + f(mx + m) + ' ' + f(my + m * 0.3) + 'A' + f(m * 0.86) + ' ' + f(m * 0.86) + ' 0 0 1 ' + f(mx + m * 0.3) + ' ' + f(my - m) + 'Z" fill="#fff0c4"/>'; }
        s += '<circle cx="' + f(cx) + '" cy="' + f(self + 8) + '" r="' + f(190 * big) + '" fill="url(#sun)"/>';
        // Far hills, then the meadow the young branches grow over.
        var hy = self + 30 * big;
        if (hy < h) {
            s += '<path d="M0 ' + f(hy + 8 * big) + 'Q' + f(w * 0.2) + ' ' + f(hy - 40 * big) + ' ' + f(w * 0.46) + ' ' + f(hy + 4 * big) + 'T' + w + ' ' + f(hy - 14 * big) + 'V' + h + 'H0Z" fill="#c98074" opacity=".55"/>';
            s += '<path d="M0 ' + f(hy + 22 * big) + 'Q' + f(w * 0.3) + ' ' + f(hy - 6 * big) + ' ' + f(w * 0.6) + ' ' + f(hy + 20 * big) + 'T' + w + ' ' + f(hy + 10 * big) + 'V' + h + 'H0Z" fill="url(#hill)"/>';
            for (i = 0; i < 26; i++) { y = hy + (34 + r() * 1.0 * Math.max(0, h - hy - 40)) * 1; if (y < h - 6) s += '<circle cx="' + f(r() * w) + '" cy="' + f(y) + '" r="' + f(1.6 * big + r() * 1.4) + '" fill="' + ['#ffd884', '#ffb3a0', '#fff4dc'][i % 3] + '" opacity=".75"/>'; }
        }
        // Leaves behind the branches: deep green by night, warm by the sunrise, fresh below.
        spots.forEach(function (q, k) {
            var up = q.y < self, t = Math.min(1, Math.abs(q.y - self) / reach), size = (up ? 40 : 30) * big * (0.85 + r() * 0.4);
            if (k % 2 === 0 || !up) s += leaves(q.x + q.side * size * 0.75, q.y + 2, size, up ? '#1c4a4d' : '#246b4f', up ? (t > 0.55 ? '#28635c' : '#3f7d5b') : '#4d9a62', up ? '#7fc08a' : '#bfe08a');
        });
        if (spots.length && spots[0].y < self) s += leaves(cx, Math.max(16 * big, spots[0].y - 10 * big), 46 * big, '#1c4a4d', '#2c6a5f', '#7fc08a');
        // The trunk, thickest where you stand.
        var top = spots.length ? Math.min(self, spots[0].y) - 6 * big : 0, end = spots.length ? Math.max(self, spots[spots.length - 1].y) + 16 * big : h, a = 5 * big, b = 14 * big, c = 6 * big;
        s += '<path d="M' + f(cx - a) + ' ' + f(top) + 'C' + f(cx - a - 5) + ' ' + f((top + self) / 2) + ' ' + f(cx - b + 3) + ' ' + f((top + self) / 2) + ' ' + f(cx - b) + ' ' + f(self) + 'C' + f(cx - b + 2) + ' ' + f((self + end) / 2) + ' ' + f(cx - c) + ' ' + f((self + end) / 2) + ' ' + f(cx - c) + ' ' + f(end)
            + 'L' + f(cx + c) + ' ' + f(end) + 'C' + f(cx + c) + ' ' + f((self + end) / 2) + ' ' + f(cx + b - 2) + ' ' + f((self + end) / 2) + ' ' + f(cx + b) + ' ' + f(self) + 'C' + f(cx + b - 3) + ' ' + f((top + self) / 2) + ' ' + f(cx + a + 5) + ' ' + f((top + self) / 2) + ' ' + f(cx + a) + ' ' + f(top) + 'Z" fill="url(#bark)"/>';
        spots.forEach(function (q) { s += '<path d="M' + f(cx) + ' ' + f(q.y + 9 * big) + 'Q' + f((cx + q.x) / 2) + ' ' + f(q.y + 5 * big) + ' ' + f(q.x + q.side * 6) + ' ' + f(q.y) + '" fill="none" stroke="#6d3f38" stroke-width="' + f(5 * Math.min(big, 1.3)) + '" stroke-linecap="round"/>'; });
        return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" aria-hidden="true">' + s + '</svg>';
    }
    /** A paper lantern; `on` when it is lit. */
    function lantern(on) {
        return '<svg viewBox="0 0 32 40" aria-hidden="true"><path d="M16 1v5" stroke="#8a5340" stroke-width="2.4" stroke-linecap="round"/><rect x="10" y="5" width="12" height="4" rx="2" fill="#8a5340"/><path d="M9 9h14c6 6 6 16 0 22H9C3 25 3 15 9 9Z" fill="' + (on ? '#ffc94d' : '#4d4a7d') + '"/><path d="M13 9c-3 6-3 16 0 22M19 9c3 6 3 16 0 22" fill="none" stroke="' + (on ? '#e8833a' : '#36346a') + '" stroke-width="1.6"/><rect x="10" y="31" width="12" height="4" rx="2" fill="#8a5340"/><path d="M13 35v4M16 35v4M19 35v4" stroke="' + (on ? '#e5604d' : '#36346a') + '" stroke-width="1.6" stroke-linecap="round"/></svg>';
    }
    /** Two round people side by side: no man, no woman, nobody in particular. */
    function pair(a, b) {
        var one = function (x, c) { return '<path d="M' + (x - 15) + ' 58c0-15 6-24 15-24s15 9 15 24Z" fill="' + c + '"/><circle cx="' + x + '" cy="19" r="14" fill="#4b2b33"/><circle cx="' + x + '" cy="22" r="11.500" fill="#ffe2c2"/><path d="M' + (x - 5) + ' 23v1M' + (x + 5) + ' 23v1" stroke="#1d2350" stroke-width="2.6" stroke-linecap="round"/><path d="M' + (x - 4) + ' 28q4 3.600 8 0" fill="none" stroke="#1d2350" stroke-width="1.8" stroke-linecap="round"/>'; };
        return '<svg viewBox="0 0 72 60" aria-hidden="true">' + one(20, a) + one(52, b) + '</svg>';
    }
    function star(on) { return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2 3 6.6 7.200.8-5.400 4.900 1.500 7.100L12 17.800 5.700 21.400l1.500-7.100L1.800 9.400 9 8.600Z" fill="' + (on ? '#ffc94d' : 'rgba(29,35,80,.18)') + '" stroke="' + (on ? '#d98a1f' : 'none') + '" stroke-width="1.200" stroke-linejoin="round"/></svg>'; }
    var api = { scene: scene, lantern: lantern, pair: pair, star: star };
    if (typeof module === 'object' && module.exports) module.exports = api; else root.FamilyArt = api;
})(typeof self === 'object' ? self : this);
