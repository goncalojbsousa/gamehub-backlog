/** Chip Tìm Đồ Bằng Tiếng Anh · puts a picture together and says what is under a finger (docs/nghiep-vu/111-chip-tim-do-tieng-anh.md). Game9K's own code. */
(function (root) {
    'use strict';
    var node = typeof module !== 'undefined' && module.exports, A = node ? require('./art.js') : root.HuntArt, D = node ? require('./scenes.js') : root.HuntScenes;

    /** A tall screen pulls the tall picture apart: the wall stays, the middle row goes down by half of `extra`, the front row by all of it. The market's stall is tall already, so it stays near the top. */
    function down(scene, form, y, extra) { return form !== 'p' || !extra ? y : y + extra * (y <= (scene.id === 'beach' ? 0 : 340) ? 0 : scene.id === 'market' && y < 700 ? 0.1 : y < 830 ? 0.5 : 1); }
    /** Every thing of a picture in drawing order: { id, art, look, k, x, y, w, h, big, how, slot, cut }. at: { slot: item }; cut: how much of its foot is hidden in a box or bowl. */
    function things(scene, at, form, extra) {
        var list = [], big = {};
        Object.keys(scene.big).forEach(function (id) { var b = scene.big[id], p = b[form]; big[id] = { small: b.small }; big[id][form] = [p[0], down(scene, form, p[1], extra), p[2]]; });
        Object.keys(big).forEach(function (id, n) { var p = big[id][form], k = p[2] || 1, z = A.PLACE[id] || A.ITEM[id]; list.push({ id: id, art: id, look: '', k: k, x: p[0], y: p[1], w: z[0] * k, h: z[1] * k, big: !big[id].small, cut: 0, z: p[1] + n / 100 }); });
        Object.keys(at).forEach(function (slot, n) {
            var s = scene.slots[slot], it = scene.items[at[slot]], k = it[2] || 1, z = A.ITEM[it[0]], how = typeof s[0] === 'string' ? s[4] : s[2], x, y, depth;
            if (typeof s[0] === 'string') { var b = big[s[0]][form], bk = b[2] || 1; x = b[0] + s[1] * bk; y = b[1] + s[2] * bk; depth = list.filter(function (t) { return t.id === s[0]; })[0].z + (how === 'in' ? -0.001 : 0.001 + n / 1e5); if (s[2] > 0) depth = Math.max(depth, y); } else { x = s[0][form][0]; y = down(scene, form, s[0][form][1], extra); depth = y; }
            if (how === 'hang') y += z[1] * k - 14;
            list.push({ id: at[slot], art: it[0], look: it[1] === undefined ? '' : it[1], k: k, x: x, y: y, w: z[0] * k, h: z[1] * k, big: false, how: how, slot: slot, cut: how === 'in' ? Math.min(38, z[1] * k * 0.4) : 0, z: depth });
        });
        return list.sort(function (a, b) { return a.z - b.z; });
    }
    /** What a tap at (x, y) means: the small thing nearest to it, or the big thing right under it. pad: how far beside a small thing still counts.
     *  want: what is asked for; a big one is taken when the finger is on it and not on something small. */
    function hit(list, x, y, pad, want) {
        var best = null, bestD = 1e9, near = 0;
        list.forEach(function (t) { if (t.big) return; var h = t.h - t.cut, my = t.y - t.cut - h / 2, dx = Math.max(Math.abs(x - t.x) - t.w / 2, 0), dy = Math.max(Math.abs(y - my) - h / 2, 0), out = Math.sqrt(dx * dx + dy * dy); if (out > pad) return; var d = out * 4 + Math.sqrt(Math.pow((x - t.x) / t.w, 2) + Math.pow((y - my) / h, 2)) * 60; if (d < bestD) { bestD = d; best = t; near = out; } });
        var under = null, i, t;
        for (i = list.length - 1; i >= 0 && !under; i--) { t = list[i]; if (t.big && Math.abs(x - t.x) <= t.w / 2 + pad / 2 && y <= t.y + pad / 2 && y >= t.y - t.h - pad / 2) under = t; }
        return best && !(near > 0 && under && want && want.indexOf(under.id) >= 0) ? best : under;
    }
    function draw(t, live) {
        var sea = t.how === 'sea' ? '<g stroke="none"><ellipse cx="0" cy="' + (-1 / t.k) + '" rx="' + t.w * 0.56 / t.k + '" ry="' + 13 / t.k + '" fill="#8bdcff"/></g><path d="M' + -t.w * 0.44 / t.k + ' ' + -3 / t.k + 'Q' + -t.w * 0.2 / t.k + ' ' + 7 / t.k + ' 0 ' + -2 / t.k + 'T' + t.w * 0.44 / t.k + ' ' + -3 / t.k + '" fill="none" stroke="#fff" stroke-width="' + 5 / t.k + '"/>' : '';
        var shade = !t.big && !t.how && t.slot && !/^(a|r)\d/.test(t.slot) ? '<ellipse cx="0" cy="-1" rx="' + t.w * 0.44 / t.k + '" ry="6" fill="rgba(43,35,80,.2)" stroke="none"/>' : '';
        return '<g transform="translate(' + t.x + ' ' + t.y + ') scale(' + t.k + ')"' + (live ? ' data-id="' + t.id + '"' : '') + '><g class="it">' + shade + A.size(t.art)[2](t.look) + sea + '</g></g>';
    }
    /** The picture as SVG text; live = with names on the parts so the game can move them. */
    function svg(scene, at, form, live, extra) { var s = D.SIZE[form]; return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + s[0] + ' ' + s[1] + '" preserveAspectRatio="xMidYMid ' + (live ? 'meet' : 'slice') + '" aria-hidden="true">' + A.OPEN + A.BACK[scene.id](down(scene, form, scene.y[form], extra), form, extra) + things(scene, at, form, extra).map(function (t) { return draw(t, live); }).join('') + '</g></svg>'; }
    var api = { things: things, hit: hit, svg: svg };
    if (node) module.exports = api; else root.HuntStage = api;
})(this);
