/**
 * Big numbers as people read them, for Game9K's own games (docs/nghiep-vu/83-carbon-chain.md, section 6).
 * Vietnamese in words ("1,34 tỷ", 14.100 in full below 100 nghìn), English with K, M, B, T.
 * The same look as the game of doc 81.
 *
 *   NumberText.short(1.34e9, true)          "1,34 tỷ"      short(1.34e9, false)   "1.34B"
 *   NumberText.span(2.62e6, 2.66e6, true)   ["2,62", "2,66 triệu"], a unit both share is written once
 */
(function (root) {
    'use strict';
    var VI = ['', 'nghìn', 'triệu', 'tỷ', 'nghìn tỷ', 'triệu tỷ', 'tỷ tỷ', 'nghìn tỷ tỷ', 'triệu tỷ tỷ', 'tỷ tỷ tỷ'], EN = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc'];
    /** [digits, unit] */
    function parts(n, vi) {
        function point(t) { return vi ? t.replace('.', ',') : t; }
        if (n < 1000) return [n < 10 && n % 1 > 0.05 ? point(n.toFixed(1)) : String(Math.floor(n + 1e-9)), ''];
        if (vi && n < 1e5) return [String(Math.floor(n + 1e-9)).replace(/\d{3}$/, function (t) { return '.' + t; }), ''];
        if (n >= 1e30) { var e = Math.floor(Math.log(n) / Math.LN10 + 1e-9); return [point((n / Math.pow(10, e)).toFixed(2)) + ' × 10' + String(e).replace(/\d/g, function (d) { return '⁰¹²³⁴⁵⁶⁷⁸⁹'[+d]; }), '']; }
        var i = Math.floor(Math.log(n) / Math.LN10 / 3 + 1e-9), v = n / Math.pow(1000, i);
        if (v >= 999.5 && i < EN.length - 1) { v /= 1000; i++; }
        var d = v >= 99.95 ? 0 : v >= 9.995 ? 1 : 2;
        return [point(d ? v.toFixed(d) : String(Math.max(100, Math.floor(v + 1e-9)))), (vi ? VI : EN)[i]];
    }
    function glue(p, vi) { return p[0] + (p[1] ? (vi ? '\u00a0' : '') + p[1] : ''); }
    var api = {
        parts: parts,
        short: function (n, vi) { return glue(parts(n, vi), vi); },
        span: function (a, b, vi) { var p = parts(a, vi), q = parts(b, vi); return [vi && p[1] === q[1] ? p[0] : glue(p, vi), glue(q, vi)]; },
    };
    if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.NumberText = api;
})(this);
