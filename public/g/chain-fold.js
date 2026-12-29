/*!
 * Gấp chuỗi · giao diện, Game9K. Luật nằm ở chain-fold-core.js (MIT, © 2026 kraewon7422).
 * Cách kéo hạt theo nước kéo, lò xo và đường viền chuỗi được chuyển từ
 * Protein Origami, https://github.com/kraewon7422/protein-origami (commit main, 12/2026).
 *
 * MIT License
 *
 * Copyright (c) 2026 kraewon7422
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 *
 * Lượt chơi (SDK g9k.js): một lượt là một màn. Lượt bắt đầu ở nước đi đầu tiên;
 * kết thúc khi đạt năng lượng tốt nhất của màn hoặc khi bấm "Xong" (gửi điểm),
 * hoặc khi rời màn giữa chừng (gửi không kèm điểm). Mỗi lượt đúng một round_end.
 */
(function () {
    'use strict';
    var F = window.Fold, LEVELS = F.LEVELS;
    var $ = function (id) { return document.getElementById(id); };
    var MINUS = '−';
    var fmtE = function (e) { return (e < 0 ? MINUS : '') + Math.abs(e); };
    var nameOf = function (lv) { return T(lv.name[0], lv.name[1]); };

    // ─── Lưu trên máy: năng lượng tốt nhất từng màn (cookie, chỉ cho /g/) ─────────
    var COOKIE = 'g9k_gap';
    var best = (function () {
        var m = new RegExp('(?:^|;\\s*)' + COOKIE + '=([^;]*)').exec(document.cookie), out = {};
        if (m) decodeURIComponent(m[1]).split('.').forEach(function (pair) {
            var kv = pair.split('_'), lv = LEVELS.find(function (l) { return l.id === kv[0]; });
            var e = parseInt(kv[1], 10);
            if (lv && e <= 0 && e >= lv.target) out[lv.id] = e;
        });
        return out;
    })();
    function saveBest() {
        var text = Object.keys(best).map(function (id) { return id + '_' + best[id]; }).join('.');
        document.cookie = COOKIE + '=' + encodeURIComponent(text) + ';path=/g/;max-age=31536000;samesite=lax';
    }
    var solved = function (lv) { return best[lv.id] !== undefined && best[lv.id] <= lv.target; };

    // ─── Trạng thái ────────────────────────────────────────────────────────────
    var cv = $('board'), ctx = cv.getContext('2d'), stage = $('stage');
    var level = 0, lv = LEVELS[0], seq = '', pos = [], hist = [], moves = 0, E = 0, playing = false, won = false;
    var beads = [], glow = new Map(), pulses = [], hint = null, hintT = 0, winT = -1, expo = [];
    var cam = { x: 0, y: 0, s: 40, tx: 0, ty: 0, ts: 40 };
    var W = 0, H = 0, DPR = 1, ptr = null, press = null, drag = null, hover = -1, dispE = 0, shownE = 0;
    var over = false, coverT = 0;   // lượt đã chốt: bàn khoá tới khi nạp màn; hẹn giờ hiện màn kết quả
    var clock = 0, coachTimer = 0, cover = null, firstTouch = true, shock = -1, loaded = false;
    /** Phóng to do người chơi chọn: zoom × cỡ vừa khung, px/py là độ lệch khung (đơn vị ô). */
    var view = { zoom: 1, px: 0, py: 0 }, pointers = new Map(), pinch = null, pan = null;
    var TOUCH = 44;   // vùng chạm tối thiểu của một hạt trên màn cảm ứng (px)

    // ─── Chữ ───────────────────────────────────────────────────────────────────
    $('tUndo').textContent = T('Hoàn tác', 'Undo');
    $('tReset').textContent = T('Làm lại', 'Reset');
    $('tHint').textContent = T('Gợi ý', 'Hint');
    $('tDone').textContent = T('Xong', 'Done');
    $('eLabel').textContent = T('Năng lượng', 'Energy');
    $('lvTitle').textContent = T('Chọn màn', 'Levels');
    $('lvLead').textContent = T('Năm màn khởi động, rồi sáu chuỗi chuẩn mà giới khoa học dùng để thử thuật toán gấp. Mục tiêu là năng lượng tốt nhất từng tìm được.',
        'Five warm-ups, then six benchmark chains scientists use to test folding algorithms. The goal is the best energy ever found.');
    $('tip3d').textContent = T('Kéo để xoay · nếp gấp của bạn trong 3D', 'Drag to turn · your fold in 3D');
    $('bZoom').textContent = T('🔍 Xem cả chuỗi', '🔍 Whole chain');
    $('sideTitle').textContent = T('Tiến độ', 'Progress');
    $('recLabel').textContent = T('Kỷ lục trên máy này', 'Best on this device');
    $('sideNote').textContent = T('Mục tiêu của chuỗi chuẩn là năng lượng tốt nhất từng tìm được (Unger & Moult 1993).', 'A benchmark goal is the best energy ever found (Unger & Moult 1993).');
    document.querySelectorAll('[aria-label="Đóng"]').forEach(function (b) { b.setAttribute('aria-label', T('Đóng', 'Close')); });
    cv.setAttribute('aria-label', T('Bàn gấp chuỗi: kéo hoặc chạm một hạt', 'Folding board: drag or tap a bead'));
    var FACTS = [
        T('Protein thật cũng gấp như vậy: phần kỵ nước gom vào lõi, tránh xa nước.', 'Real proteins fold the same way: water-fearing parts gather in a core, away from water.'),
        T('Mô hình hạt H và P này do nhà khoa học Ken Dill đề xuất năm 1985 để hiểu vì sao protein gấp được.', 'This H and P bead model was proposed by Ken Dill in 1985 to understand how proteins fold.'),
        T('Chuỗi chuẩn này được dùng từ năm 1993 để so các thuật toán gấp protein trên máy tính.', 'This benchmark chain has been used since 1993 to compare protein folding algorithms.'),
    ];
    function coach(html, ms) {
        var el = $('coach');
        el.innerHTML = html;
        el.style.opacity = 1;
        clearTimeout(coachTimer);
        if (ms) coachTimer = setTimeout(function () { el.style.opacity = 0; }, ms);
    }
    var HOW = function () {
        return T('Kéo hoặc chạm một hạt. Giấu hạt <b>cam</b> (sợ nước) vào trong, cho chúng chạm nhau.',
            'Drag or tap a bead. Hide the <b>orange</b> beads (they fear water) inside, touching each other.');
    };

    // ─── Màn chơi ──────────────────────────────────────────────────────────────
    function loadLevel(k) {
        if (playing) { playing = false; G9K.score(undefined); G9K.roundEnd(); }   // rời màn giữa chừng: lượt không tính điểm
        clearTimeout(coverT); over = false;
        hideCover();
        level = (k + LEVELS.length) % LEVELS.length;
        lv = LEVELS[level];
        seq = lv.seq; pos = F.startPos(seq.length); hist = []; moves = 0; won = false; winT = -1;
        hint = null; glow = new Map(); pulses = []; drag = null; press = null;
        beads = pos.map(function (p, i) { return { x: p[0], y: p[1], vx: 0, vy: 0, s: 0, vs: 0, arc: null, born: 0.15 + i * 0.03 }; });
        view = { zoom: 1, px: 0, py: 0 }; pinch = pan = null; shock = -1;
        sync(true);
        fit(true);
        if (loaded) {   // chuyển màn: bàn trượt vào, tên màn bật lên
            cv.classList.remove('enter'); void cv.offsetWidth; cv.classList.add('enter');
            banner(T('Màn ', 'Level ') + (level + 1) + ' · ' + nameOf(lv), seq.length + T(' hạt · mục tiêu ', ' beads · goal ') + fmtE(lv.target), false);
            FX.sound('tap');
        }
        loaded = true;
        side();
        dispE = shownE = E; $('eVal').textContent = fmtE(E);
        $('lvNum').textContent = T('Màn ', 'Level ') + (level + 1) + '/' + LEVELS.length + (lv.bench && W >= 600 ? T(' · chuỗi chuẩn', ' · benchmark') : '');
        $('lvName').textContent = nameOf(lv);
        $('eGoal').textContent = '/ ' + fmtE(lv.target);
        var pips = $('pips'); pips.innerHTML = ''; pips.classList.toggle('tiny', -lv.target > 12);
        for (var i = 0; i < -lv.target; i++) pips.appendChild(document.createElement('i'));
        hud();
        coach(level === 0 ? HOW() : lv.bench
            ? T('Chuỗi chuẩn ' + seq.length + ' hạt. Tốt nhất từng tìm được: <b>' + fmtE(lv.target) + '</b>. Bạn gấp được tới đâu?', 'Benchmark chain, ' + seq.length + ' beads. Best ever found: <b>' + fmtE(lv.target) + '</b>. How close can you get?')
            : T('Tìm cách cho <b>' + (-lv.target) + ' cặp</b> hạt cam chạm nhau.', 'Find a fold where <b>' + (-lv.target) + ' pairs</b> of orange beads touch.'), level === 0 ? 0 : 5000);
    }

    function setPos(np, kind, info) {
        var old = pos;
        pos = np;
        if (kind === 'pivot') {
            var cx = old[info.c][0], cy = old[info.c][1];
            for (var j = 0; j < np.length; j++) {
                if (F.same(old[j], np[j])) continue;
                var b = beads[j], a0 = Math.atan2(b.y - cy, b.x - cx), a1 = Math.atan2(np[j][1] - cy, np[j][0] - cx);
                b.arc = { cx: cx, cy: cy, r0: Math.hypot(b.x - cx, b.y - cy), r1: Math.hypot(np[j][0] - cx, np[j][1] - cy), a0: a0, da: Math.atan2(Math.sin(a1 - a0), Math.cos(a1 - a0)), t: 0, dur: 0.3 };
                b.vx = b.vy = 0;
            }
        }
        if (kind !== 'drag') hint = null;
        sync(false);
        hud();
    }

    /** Cặp H–H, năng lượng, độ "chạm nước"; mừng khi đạt mục tiêu. */
    function sync(silent) {
        var cs = F.contacts(seq, pos), keys = new Set();
        cs.forEach(function (c) {
            var k = c[0] + '-' + c[1];
            keys.add(k);
            if (!glow.has(k)) glow.set(k, { i: c[0], j: c[1], a: 0, on: true });
            var g = glow.get(k);
            if (!silent && (!g.on || g.a < 0.05)) pulses.push({ i: c[0], j: c[1], t: 0 });
            g.on = true;
        });
        glow.forEach(function (g, k) { if (!keys.has(k)) g.on = false; });
        expo = F.exposure(pos);
        var before = E;
        E = cs.length ? -cs.length : 0;
        if (!silent && E !== before) {
            var el = $('eVal'); el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump');
            var mid = screenOfPairs(cs, before);
            if (E < before) { FX.sound('good'); if (mid) { FX.burst(mid[0], mid[1], '#ffcf4a', 10); FX.float(mid[0], mid[1] - 10, MINUS + '1', '#ffcf4a'); } }
            else FX.sound('drop');
        }
        if (playing) G9K.score(F.scoreOf(lv, E));
        if (E < 0 && (best[lv.id] === undefined || E < best[lv.id])) { best[lv.id] = Math.max(E, lv.target); saveBest(); side(); }
        if (!silent && !won && E <= lv.target) win();
    }
    /** Toạ độ màn hình (trong trang) của cặp vừa tạo, để bung hạt đúng chỗ. */
    function screenOfPairs(cs) {
        var fresh = cs.find(function (c) { var g = glow.get(c[0] + '-' + c[1]); return g && g.a < 0.05; });
        if (!fresh) return null;
        var r = cv.getBoundingClientRect(), a = toScreen(pos[fresh[0]][0], pos[fresh[0]][1]), b = toScreen(pos[fresh[1]][0], pos[fresh[1]][1]);
        return [r.left + (a[0] + b[0]) / 2, r.top + (a[1] + b[1]) / 2];
    }

    function hud() {
        $('bUndo').disabled = hist.length === 0;
        $('bDone').disabled = !playing || E >= 0;
        $('eVal').classList.toggle('done', E <= lv.target);
        [].forEach.call($('pips').children, function (p, k) { p.classList.toggle('on', k < -E); });
    }

    // ─── Lượt chơi ─────────────────────────────────────────────────────────────
    function moved() {
        moves++;
        if (!playing && !won) {
            playing = true;
            G9K.roundStart();
        }
        if (firstTouch) { firstTouch = false; if (level === 0) coach(T('Hay lắm! Mỗi cặp hạt cam chạm nhau là <b>' + MINUS + '1</b> năng lượng. Càng thấp càng tốt.', 'Nice! Each pair of touching orange beads is <b>' + MINUS + '1</b> energy. Lower is better.'), 6000); }
    }
    function finish(reached) {
        if (!playing) return;
        playing = false;
        // Chốt nếp gấp: ngón tay còn đang giữ hạt cũng không được xoay hay kéo tiếp.
        over = true; drag = null; press = null; cv.className = '';
        var score = F.scoreOf(lv, E);
        G9K.roundEnd(score);
        hud();
        coverT = setTimeout(function () { showCover(reached, score); }, reached ? 1600 : 150);
    }
    function win() {
        won = true; winT = 0; shock = 0; hint = null;
        FX.sound('win');
        FX.confetti();
        banner(lv.bench ? T('Nếp tốt nhất từng tìm được!', 'Best fold ever found!') : T('Năng lượng tối ưu!', 'Optimal energy!'), fmtE(E), true);
        // Mỗi cặp H–H bung hạt vàng, lần lượt.
        var r = cv.getBoundingClientRect();
        F.contacts(seq, pos).forEach(function (c, k) {
            setTimeout(function () {
                var a = toScreen(pos[c[0]][0], pos[c[0]][1]), b = toScreen(pos[c[1]][0], pos[c[1]][1]);
                FX.burst(r.left + (a[0] + b[0]) / 2, r.top + (a[1] + b[1]) / 2, k % 2 ? '#ffd766' : '#ff9f43', 8);
            }, 60 * k);
        });
        finish(true);
    }
    function banner(big, small, gold) {
        var el = $('banner');
        el.querySelector('b').textContent = big;
        el.querySelector('small').textContent = small;
        el.classList.toggle('gold', !!gold);
        el.classList.remove('show'); void el.offsetWidth; el.classList.add('show');
    }

    /** Cột bên (laptop): tiến độ, kỷ lục trên máy, danh sách màn với năng lượng tốt nhất đã biết. */
    function side() {
        var done = LEVELS.filter(solved).length, rec = 0;
        LEVELS.forEach(function (l) { if (best[l.id] !== undefined) rec = Math.max(rec, F.scoreOf(l, best[l.id])); });
        $('progBar').style.width = (100 * done / LEVELS.length) + '%';
        $('progText').textContent = T('Đã xong ', 'Solved ') + done + '/' + LEVELS.length + T(' màn', ' levels');
        $('recVal').textContent = num(rec);
        var rows = $('rows'); rows.innerHTML = '';
        LEVELS.forEach(function (l, k) {
            var li = document.createElement('li'), b = document.createElement('button'), got = best[l.id];
            b.type = 'button';
            b.className = (k === level ? 'cur ' : '') + (solved(l) ? 'ok' : '');
            b.innerHTML = '<span class="k"></span><span class="nm"><b></b><small></small></span><span class="e"><b></b><br><small></small></span>';
            b.querySelector('.k').textContent = solved(l) ? '✓' : String(k + 1);
            b.querySelector('.nm b').textContent = nameOf(l);
            b.querySelector('.nm small').textContent = l.seq.length + T(' hạt', ' beads');
            b.querySelector('.e b').textContent = got !== undefined ? fmtE(got) : '–';
            b.querySelector('.e small').textContent = T('tốt nhất ', 'best ') + fmtE(l.target);
            b.setAttribute('aria-label', nameOf(l) + ', ' + T('của bạn ', 'yours ') + (got !== undefined ? fmtE(got) : '–') + ', ' + T('tốt nhất đã biết ', 'best known ') + fmtE(l.target));
            b.onclick = function () { if (!drag) loadLevel(k); };
            li.appendChild(b); rows.appendChild(li);
        });
    }

    function stars() {
        // 3 sao: đạt mục tiêu; 2: còn thiếu 1–2 cặp (hoặc ≥ 80%); 1: có ít nhất một cặp.
        if (E <= lv.target) return 3;
        return E <= lv.target + 2 || E <= lv.target * 0.8 ? 2 : 1;
    }
    function showCover(reached, score) {
        hideCover();
        cover = document.createElement('div');
        cover.className = 'cover';
        var last = level === LEVELS.length - 1;
        var h = document.createElement('h1');
        h.textContent = reached ? (lv.bench ? T('Bằng nếp tốt nhất từng tìm được!', 'Matches the best fold ever found!') : T('Gấp xong!', 'Folded!')) : T('Đã nộp nếp gấp', 'Fold submitted');
        cover.appendChild(h);
        var st = document.createElement('div'); st.className = 'stars'; st.setAttribute('aria-label', stars() + '/3');
        for (var i = 0; i < 3; i++) { var s = document.createElement('span'); s.textContent = '⭐'; if (i < stars()) s.className = 'on'; st.appendChild(s); }
        cover.appendChild(st);
        var sc = document.createElement('div'); sc.className = 'score'; sc.textContent = num(score); cover.appendChild(sc);
        var p = document.createElement('p'); p.className = 'stat';
        p.textContent = T('Năng lượng ', 'Energy ') + fmtE(E) + ' / ' + fmtE(lv.target) + ' · ' + moves + T(' nước', moves === 1 ? ' move' : ' moves');
        cover.appendChild(p);
        var f = document.createElement('p'); f.className = 'fact';
        f.textContent = '🔬 ' + (lv.bench ? FACTS[2] : FACTS[level % 2]);
        cover.appendChild(f);
        var go = document.createElement('button'); go.type = 'button'; go.className = 'go';
        var nextK = reached ? (last ? 0 : level + 1) : level;
        go.textContent = reached ? (last ? T('Về màn 1', 'Back to level 1') : T('Màn tiếp →', 'Next level →')) : T('Gấp lại màn này', 'Fold this again');
        go.onclick = function () { FX.sound('tap'); loadLevel(nextK); };
        cover.appendChild(go);
        var other = document.createElement('button'); other.type = 'button'; other.className = 'link';
        other.textContent = reached ? T('Gấp lại màn này', 'Fold this again') : (last ? T('Chọn màn', 'Levels') : T('Sang màn tiếp', 'Skip to next level'));
        other.onclick = function () { if (reached || !last) loadLevel(reached ? level : level + 1); else openLevels(); };
        cover.appendChild(other);
        stage.appendChild(cover);
        go.focus({ preventScroll: true });
        // Chip trong màn kết thúc (docs/nghiep-vu/43). Không gợi ý lúc chơi: game đã có lời dẫn riêng.
        var mine = cover;
        Chip(function () { return cover === mine; }, 'result', { el: cover, score: score, won: reached, key: 'l' + level });
    }
    function hideCover() { if (cover) { cover.remove(); cover = null; } }

    // ─── Thao tác ──────────────────────────────────────────────────────────────
    function pushHist() { hist.push(F.copyPos(pos)); if (hist.length > 300) hist.shift(); }
    function busy() { return drag || over || cover || !$('levels').hidden || !$('view3d').hidden; }
    function undo() {
        if (busy() || !hist.length) return;
        FX.sound('tap');
        setPos(hist.pop(), 'jump');
        moves = Math.max(0, moves - 1);
        hud();
    }
    function reset() {
        if (busy()) return;
        var fresh = F.startPos(seq.length);
        if (F.movedCount(fresh, pos) === 0) return;
        pushHist(); moved();
        setPos(fresh, 'jump');
        FX.sound('drop');
        coach(T('Đã duỗi chuỗi. Bấm Hoàn tác để lấy lại nếp cũ.', 'Chain straightened. Undo brings your fold back.'), 3000);
    }
    function doPivot(i, ccw) {
        var n = pos.length, tries;
        if (i === 0) tries = [[1, -1, ccw], [1, -1, !ccw]];
        else if (i === n - 1) tries = [[n - 2, 1, ccw], [n - 2, 1, !ccw]];
        else {
            var side = i < n - 1 - i ? -1 : 1;
            tries = [[i, side, ccw], [i, side, !ccw], [i, -side, ccw], [i, -side, !ccw]];
        }
        for (var t = 0; t < tries.length; t++) {
            var np = F.pivot(pos, tries[t][0], tries[t][1], tries[t][2]);
            if (np) { pushHist(); moved(); FX.sound('tap'); setPos(np, 'pivot', { c: tries[t][0] }); return; }
        }
        var b = beads[i]; b.vx += 7; b.vs += 6;
        FX.sound('bad');
        coach(T('Không đủ chỗ để xoay quanh hạt này. Chuỗi không được tự cắt.', 'No room to swing around this bead. The chain may not cross itself.'), 3000);
    }
    function showHint() {
        if (busy()) return;
        if (E <= lv.target) return;
        var h = F.findHint(seq, pos);
        if (!h) { coach(T('Chưa thấy nước nhanh. Thử mở một vòng ra bằng cách chạm.', 'No quick win here. Try opening a loop with a tap.'), 3500); return; }
        hint = { i: h.i, to: h.pos[h.i], two: h.e2 !== undefined }; hintT = 0;
        FX.sound('tap');
        coach(hint.two ? T('Kéo hạt đang sáng tới vòng xanh: nước sau sẽ tạo thêm một cặp.', 'Drag the glowing bead to the green ring: the next move makes a pair.')
            : T('Kéo hạt đang sáng tới vòng xanh để tạo thêm một cặp.', 'Drag the glowing bead to the green ring to make a new pair.'), 4000);
    }

    /** Mỗi khung hình, chọn nước kéo đưa hạt đang giữ tới gần ngón tay nhất. */
    function stepDrag() {
        var P = toWorld(ptr.x, ptr.y), i = drag.i;
        for (var it = 0; it < 4; it++) {
            var B = pos[i], d0 = Math.hypot(B[0] - P[0], B[1] - P[1]);
            if (d0 < 0.6) break;
            var pick = null, ps = Infinity;
            F.pullMoves(pos, i).forEach(function (np) {
                var s = Math.hypot(np[i][0] - P[0], np[i][1] - P[1]) + 0.035 * F.movedCount(pos, np);
                if (s < ps) { ps = s; pick = np; }
            });
            if (!pick || Math.hypot(pick[i][0] - P[0], pick[i][1] - P[1]) > d0 - 0.3) break;
            if (!drag.moved) pushHist();
            drag.moved++; moved();
            if (hint && i === hint.i && F.same(pick[i], hint.to)) hint = null;
            setPos(pick, 'drag');
            if (over) break;   // nước này thắng màn: finish() đã thả hạt
        }
    }

    // ─── Camera ────────────────────────────────────────────────────────────────
    /** Cỡ ô (px) để cả chuỗi vừa khung. */
    function fitScale() {
        var b = F.bounds(pos), narrow = W < 600, pad = narrow ? 6 : 30, m = narrow ? 0.7 : 2;
        return Math.max(12, Math.min(narrow ? 64 : 84, (W - pad * 2) / (b[2] - b[0] + m), (H - pad * 2) / (b[3] - b[1] + m)));
    }
    function maxZoom() { return Math.max(1, 90 / fitScale()); }
    function fit(snap) {
        var b = F.bounds(pos), fs = fitScale();
        view.zoom = Math.max(1, Math.min(maxZoom(), view.zoom));
        if (view.zoom <= 1.001) { view.zoom = 1; view.px = view.py = 0; view.touch = false; }
        // Đã phóng to bằng cảm ứng: chuỗi duỗi rộng ra cũng không làm hạt nhỏ dưới vùng chạm 44 px.
        else if (view.touch && !pinch) view.zoom = Math.max(view.zoom, Math.min(maxZoom(), TOUCH * 1.15 / fs));
        var hx = (b[2] - b[0]) / 2 + 1, hy = (b[3] - b[1]) / 2 + 1;   // khung không trôi khỏi chuỗi
        view.px = Math.max(-hx, Math.min(hx, view.px)); view.py = Math.max(-hy, Math.min(hy, view.py));
        cam.ts = fs * view.zoom; cam.tx = (b[0] + b[2]) / 2 + view.px; cam.ty = (b[1] + b[3]) / 2 + view.py;
        if (snap) { cam.x = cam.tx; cam.y = cam.ty; cam.s = cam.ts; }
        $('bZoom').hidden = view.zoom <= 1.001;
    }
    /** Phóng tới z, giữ nguyên điểm thế giới đang nằm dưới (sx, sy). */
    function zoomAt(z, sx, sy, snap) {
        var b = F.bounds(pos), fs = fitScale(), w = [(sx - W / 2) / cam.ts + cam.tx, (sy - H / 2) / cam.ts + cam.ty];
        view.zoom = Math.max(1, Math.min(maxZoom(), z));
        var s = fs * view.zoom;
        view.px = w[0] - (sx - W / 2) / s - (b[0] + b[2]) / 2;
        view.py = w[1] - (sy - H / 2) / s - (b[1] + b[3]) / 2;
        fit(snap);
    }
    /** Trên màn cảm ứng, hạt phải có vùng chạm ≥ 44 px trước khi chạm vào được. */
    function tooSmall() { return cam.ts < TOUCH - 0.5; }
    function toScreen(x, y) { return [W / 2 + (x - cam.x) * cam.s, H / 2 + (y - cam.y) * cam.s]; }
    function toWorld(sx, sy) { return [(sx - W / 2) / cam.s + cam.x, (sy - H / 2) / cam.s + cam.y]; }
    function local(e) { var r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
    function pickBead(p) {
        var w = toWorld(p.x, p.y), bi = -1, bd = Math.max(0.62, 22 / cam.s);
        beads.forEach(function (b, i) { var d = Math.hypot(b.x - w[0], b.y - w[1]); if (d < bd) { bd = d; bi = i; } });
        return bi;
    }

    // ─── Nhập ──────────────────────────────────────────────────────────────────
    function twoFingers() {
        var p = Array.from(pointers.values());
        return { d: Math.max(1, Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y)), x: (p[0].x + p[1].x) / 2, y: (p[0].y + p[1].y) / 2 };
    }
    cv.addEventListener('pointerdown', function (e) {
        if (busy() || e.button === 1) return;
        var at = local(e);
        pointers.set(e.pointerId, at);
        try { cv.setPointerCapture(e.pointerId); } catch (err) { /* đã nhả */ }
        if (pointers.size === 2) {        // chụm hai ngón: phóng to/thu nhỏ và kéo khung
            drag = null; press = null; pan = null; cv.className = '';
            var f = twoFingers();
            pinch = { d: f.d, z: view.zoom, x: f.x, y: f.y, touch: e.pointerType !== 'mouse' };
            return;
        }
        if (pointers.size > 2) return;
        ptr = at;
        if (e.pointerType !== 'mouse' && tooSmall()) {   // hạt quá nhỏ để chạm: phóng to vùng vừa chạm
            view.touch = true;
            zoomAt(TOUCH * 1.15 / fitScale(), at.x, at.y, false);
            FX.sound('tap');
            coach(T('Đã phóng to chỗ bạn chạm. Kéo nền để dời khung, chụm hai ngón hoặc bấm 🔍 để xem cả chuỗi.', 'Zoomed in where you tapped. Drag the background to move, pinch or tap 🔍 for the whole chain.'), 4500);
            return;
        }
        var i = pickBead(at);
        if (i < 0) { if (view.zoom > 1.001) pan = { x: at.x, y: at.y, px: view.px, py: view.py }; return; }
        press = { i: i, x: at.x, y: at.y, ccw: e.button === 2 || e.shiftKey, at: performance.now() };
    });
    cv.addEventListener('pointermove', function (e) {
        var at = local(e);
        if (pointers.has(e.pointerId)) pointers.set(e.pointerId, at);
        if (pinch && pointers.size === 2) {
            var f = twoFingers();
            zoomAt(pinch.z * f.d / pinch.d, pinch.x, pinch.y, true);   // phóng quanh điểm giữa lúc bắt đầu
            view.px -= (f.x - pinch.x) / cam.ts; view.py -= (f.y - pinch.y) / cam.ts;
            pinch.x = f.x; pinch.y = f.y; pinch.d = f.d; pinch.z = view.zoom;
            fit(true);
            return;
        }
        ptr = at;
        if (pan) { view.px = pan.px - (at.x - pan.x) / cam.ts; view.py = pan.py - (at.y - pan.y) / cam.ts; fit(true); return; }
        if (press && !drag && Math.hypot(at.x - press.x, at.y - press.y) > 6) { drag = { i: press.i, moved: 0 }; cv.className = 'grabbing'; }
        if (drag) stepDrag();
        else hover = e.pointerType === 'mouse' ? pickBead(at) : -1;
    });
    function endPress(e) {
        pointers.delete(e.pointerId);
        if (pinch) {
            if (pointers.size < 2) {
                var fs = fitScale(), t = pinch.touch;
                pinch = null;
                // Chụm xong mà hạt vẫn dưới vùng chạm: về toàn chuỗi hoặc lên đủ 44 px, tuỳ gần bên nào.
                if (t && cam.ts < TOUCH && view.zoom > 1.001) { view.touch = true; view.zoom = cam.ts < (fs + TOUCH) / 2 ? 1 : TOUCH * 1.15 / fs; }
                else if (t) view.touch = true;
                fit(false);
            }
            return;
        }
        pan = null;
        if (drag) { drag = null; cv.className = ''; }
        else if (press && e.type === 'pointerup' && !busy()) doPivot(press.i, press.ccw || performance.now() - press.at > 450);
        press = null;
    }
    cv.addEventListener('wheel', function (e) {
        if (busy()) return;
        e.preventDefault();
        var at = local(e);
        zoomAt(view.zoom * (e.deltaY < 0 ? 1.15 : 1 / 1.15), at.x, at.y, false);
    }, { passive: false });
    $('bZoom').onclick = function () { view = { zoom: 1, px: 0, py: 0 }; fit(false); FX.sound('tap'); };
    cv.addEventListener('pointerup', endPress);
    cv.addEventListener('pointercancel', endPress);
    cv.addEventListener('pointerleave', function () { if (!press) hover = -1; });
    cv.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    addEventListener('keydown', function (e) {
        if (e.key === 'Escape') { closeLevels(); close3d(); return; }
        if (e.altKey || e.ctrlKey || e.metaKey) return;
        var k = e.key.toLowerCase();
        if (k === 'z') undo(); else if (k === 'r') reset(); else if (k === 'h') showHint(); else if (k === 'l') openLevels();
    });
    $('bUndo').onclick = undo;
    $('bReset').onclick = reset;
    $('bHint').onclick = showHint;
    $('bDone').onclick = function () { if (!busy()) finish(false); };
    $('pick').onclick = openLevels;

    // ─── Chọn màn ──────────────────────────────────────────────────────────────
    function openLevels() {
        if (drag) return;
        var grid = $('lvGrid'); grid.innerHTML = '';
        LEVELS.forEach(function (l, k) {
            var b = document.createElement('button'); b.type = 'button';
            b.className = 'lvl' + (k === level ? ' cur' : '');
            var got = best[l.id];
            b.innerHTML = '<div class="n">' + (k + 1) + ' · ' + l.seq.length + T(' hạt', ' beads') + '</div><div class="t"></div><div class="seq">' +
                l.seq.split('').map(function (c) { return '<i class="' + c + '"></i>'; }).join('') + '</div><div class="m">' + T('Mục tiêu ', 'Goal ') + fmtE(l.target) +
                (got !== undefined ? ' · ' + (solved(l) ? '<span class="ok">' + fmtE(got) + ' ✓</span>' : T('của bạn ', 'yours ') + fmtE(got)) : '') + '</div>';
            b.querySelector('.t').textContent = nameOf(l);
            b.onclick = function () { closeLevels(); loadLevel(k); };
            grid.appendChild(b);
        });
        $('levels').hidden = false;
        $('levels').querySelector('.x').focus({ preventScroll: true });
    }
    function closeLevels() { $('levels').hidden = true; }
    $('levels').querySelector('[data-close]').onclick = closeLevels;

    // ─── Xem 3D: three.js chỉ tải khi bấm ────────────────────────────────────────
    var three = null;
    function canWebGL() { try { var c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } }
    if (!canWebGL()) $('b3d').hidden = true;
    $('b3d').onclick = function () {
        if (drag || cover) return;
        $('view3d').hidden = false;
        if (window.THREE) return build3d();
        var s = document.createElement('script');
        s.src = 'vendor/three-r128.min.js';
        s.onload = build3d;
        s.onerror = function () { close3d(); };
        document.body.appendChild(s);
    };
    $('close3d').onclick = close3d;
    function close3d() {
        $('view3d').hidden = true;
        if (three) { cancelAnimationFrame(three.raf); three.renderer.dispose(); three.renderer.domElement.remove(); three = null; }
    }
    function build3d() {
        if ($('view3d').hidden) return;
        var THREE = window.THREE, box = $('view3d');
        var renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
        renderer.setSize(box.clientWidth, box.clientHeight);
        renderer.domElement.setAttribute('data-g9k-clip', ''); // the molecule in 3D, not the 2D chain behind it, is what the round video keeps while it is up
        box.insertBefore(renderer.domElement, box.firstChild);
        var scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(40, box.clientWidth / box.clientHeight, 0.1, 500);
        scene.add(new THREE.HemisphereLight(0xcfe8ff, 0x0b1d3a, 0.9));
        var sun = new THREE.DirectionalLight(0xffffff, 0.8); sun.position.set(5, 10, 8); scene.add(sun);
        var group = new THREE.Group(); scene.add(group);
        var b = F.bounds(pos), cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2;
        var P = pos.map(function (p) { return new THREE.Vector3(p[0] - cx, -(p[1] - cy), 0); });
        var hMat = new THREE.MeshStandardMaterial({ color: 0xffa53a, roughness: 0.35, metalness: 0.05, emissive: 0x5a2000, emissiveIntensity: 0.25 });
        var pMat = new THREE.MeshStandardMaterial({ color: 0x5ee7df, roughness: 0.3, metalness: 0.05, transparent: true, opacity: 0.92 });
        var ball = new THREE.SphereGeometry(0.34, 28, 20);
        P.forEach(function (v, i) { var m = new THREE.Mesh(ball, seq[i] === 'H' ? hMat : pMat); m.position.copy(v); group.add(m); });
        var tube = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P, false, 'centripetal'), P.length * 8, 0.09, 10, false);
        group.add(new THREE.Mesh(tube, new THREE.MeshStandardMaterial({ color: 0xd8e6ff, roughness: 0.5 })));
        var dash = new THREE.LineDashedMaterial({ color: 0xffd766, dashSize: 0.12, gapSize: 0.1 });
        F.contacts(seq, pos).forEach(function (c) {
            var line = new THREE.Line(new THREE.BufferGeometry().setFromPoints([P[c[0]], P[c[1]]]), dash);
            line.computeLineDistances(); group.add(line);
        });
        var span = Math.max(b[2] - b[0], b[3] - b[1]) + 2;
        var dist = span / (2 * Math.tan(20 * Math.PI / 180)) / Math.min(1, camera.aspect) * 1.05;
        camera.position.set(0, -dist * 0.25, dist); camera.lookAt(0, 0, 0);
        var rot = { x: -0.5, y: 0, vy: 0.35, down: null };
        var el = renderer.domElement;
        el.addEventListener('pointerdown', function (e) { rot.down = { x: e.clientX, y: e.clientY, rx: rot.x, ry: rot.y }; el.setPointerCapture(e.pointerId); rot.vy = 0; });
        el.addEventListener('pointermove', function (e) { if (!rot.down) return; rot.y = rot.down.ry + (e.clientX - rot.down.x) * 0.01; rot.x = Math.max(-1.4, Math.min(1.4, rot.down.rx + (e.clientY - rot.down.y) * 0.01)); });
        el.addEventListener('pointerup', function () { rot.down = null; });
        var last = performance.now();
        three = { renderer: renderer, raf: 0 };
        (function loop(now) {
            if (!three) return;
            var dt = Math.min(0.05, (now - last) / 1000); last = now;
            if (!rot.down) rot.y += rot.vy * dt;
            group.rotation.set(rot.x, rot.y, 0);
            if (renderer.domElement.width !== Math.round(box.clientWidth * renderer.getPixelRatio())) { renderer.setSize(box.clientWidth, box.clientHeight); camera.aspect = box.clientWidth / box.clientHeight; camera.updateProjectionMatrix(); }
            renderer.render(scene, camera);
            three.raf = requestAnimationFrame(loop);
        })(last);
    }

    // ─── Vẽ ────────────────────────────────────────────────────────────────────
    function resize() {
        DPR = Math.min(window.devicePixelRatio || 1, 2);
        W = stage.clientWidth; H = stage.clientHeight;
        cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
        if (pos.length) fit(true);
    }
    addEventListener('resize', resize);
    var ease = function (u) { return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
    var damp = function (a, b, rate, dt) { return a + (b - a) * (1 - Math.exp(-rate * dt)); };
    var last = performance.now();

    function frame(now) {
        var dt = Math.min(0.033, (now - last) / 1000);
        last = now; clock += dt;
        if (document.hidden) { requestAnimationFrame(frame); return; }
        if (drag && ptr) {
            if (view.zoom > 1.001) {   // kéo hạt sát mép khi đang phóng to: khung trôi theo
                var edge = 48, sp = 7 * dt;
                if (ptr.x < edge) view.px -= sp; else if (ptr.x > W - edge) view.px += sp;
                if (ptr.y < edge) view.py -= sp; else if (ptr.y > H - edge) view.py += sp;
                fit(false);
            }
            stepDrag();
        }
        if (!drag && !pinch && !pan) fit(false);
        if (shock >= 0) { shock += dt; if (shock > 1.4) shock = -1; }
        var P = drag && ptr ? toWorld(ptr.x, ptr.y) : null;
        beads.forEach(function (b, i) {
            var tx = pos[i][0], ty = pos[i][1];
            if (drag && drag.i === i) { var dx = P[0] - tx, dy = P[1] - ty, d = Math.hypot(dx, dy), m = Math.min(0.32, d * 0.4); if (d > 0) { tx += dx / d * m; ty += dy / d * m; } }
            if (b.arc) {
                var A = b.arc; A.t += dt;
                var u = Math.min(1, A.t / A.dur), e = ease(u), ang = A.a0 + A.da * e, r = A.r0 + (A.r1 - A.r0) * e;
                b.x = A.cx + Math.cos(ang) * r; b.y = A.cy + Math.sin(ang) * r;
                if (u >= 1) b.arc = null;
            } else {
                var k = drag && drag.i === i ? 420 : 240, c = 2 * Math.sqrt(k) * 0.8;
                for (var s = 0; s < 2; s++) { var h = dt / 2; b.vx += (k * (tx - b.x) - c * b.vx) * h; b.vy += (k * (ty - b.y) - c * b.vy) * h; b.x += b.vx * h; b.y += b.vy * h; }
            }
            b.born -= dt;
            var ts = b.born > 0 ? 0 : 1;
            if (i === hover && !drag) ts = 1.12;
            if (drag && drag.i === i) ts = 1.22;
            if (winT >= 0) { var w = winT * 14 - i; ts += 0.3 * Math.exp(-(w * w) / 6); }
            var ks = 300, cs = 2 * Math.sqrt(ks) * 0.55;
            b.vs += (ks * (ts - b.s) - cs * b.vs) * dt; b.s += b.vs * dt;
        });
        if (winT >= 0) winT += dt;
        glow.forEach(function (g, k) { g.a = damp(g.a, g.on ? 1 : 0, 10, dt); if (!g.on && g.a < 0.01) glow.delete(k); });
        pulses = pulses.filter(function (p) { return (p.t += dt) < 0.9; });
        hintT += dt;
        cam.x = damp(cam.x, cam.tx, 4, dt); cam.y = damp(cam.y, cam.ty, 4, dt); cam.s = damp(cam.s, cam.ts, 4, dt);
        dispE = damp(dispE, E, 9, dt);
        var rE = Math.round(dispE);
        if (rE !== shownE) { shownE = rE; $('eVal').textContent = fmtE(rE); }
        draw();
        requestAnimationFrame(frame);
    }

    function draw() {
        ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
        ctx.clearRect(0, 0, W, H);
        var S = cam.s, i;
        // Lưới: chấm sáng hơn quanh ngón tay; vài vệt sóng nước trôi chậm.
        var a0 = toWorld(0, 0), a1 = toWorld(W, H), fw = ptr ? toWorld(ptr.x, ptr.y) : null, dotR = Math.max(1, S * 0.04);
        for (var gx = Math.floor(a0[0]); gx <= Math.ceil(a1[0]); gx++) for (var gy = Math.floor(a0[1]); gy <= Math.ceil(a1[1]); gy++) {
            var al = 0.1 + 0.04 * Math.sin(clock * 1.2 + gx * 0.7 + gy * 0.5);
            if (fw && drag) { var dd = Math.hypot(gx - fw[0], gy - fw[1]); al += 0.3 * Math.exp(-dd * dd / 4); }
            var sp = toScreen(gx, gy);
            ctx.fillStyle = 'rgba(160,215,255,' + al.toFixed(3) + ')';
            ctx.beginPath(); ctx.arc(sp[0], sp[1], dotR, 0, 7); ctx.fill();
        }
        var pts = beads.map(function (b) { return toScreen(b.x, b.y); });
        // Xương sống: một đường cong qua mọi hạt.
        var path = function () {
            ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
            for (var k = 1; k < pts.length - 1; k++) ctx.quadraticCurveTo(pts[k][0], pts[k][1], (pts[k][0] + pts[k + 1][0]) / 2, (pts[k][1] + pts[k + 1][1]) / 2);
            ctx.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]);
        };
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        path(); ctx.strokeStyle = 'rgba(120,180,255,.18)'; ctx.lineWidth = S * 0.36; ctx.stroke();
        path(); ctx.strokeStyle = 'rgba(220,236,255,.75)'; ctx.lineWidth = Math.max(2.5, S * 0.09); ctx.stroke();
        // Cặp H–H đang tính: đường đứt phát sáng.
        ctx.save();
        ctx.setLineDash([Math.max(3, S * 0.12), Math.max(3, S * 0.1)]);
        ctx.lineDashOffset = -clock * S * 0.4;
        ctx.lineWidth = Math.max(2.5, S * 0.08);
        ctx.shadowColor = 'rgba(255,190,80,.9)'; ctx.shadowBlur = S * 0.3;
        glow.forEach(function (g) {
            var a = pts[g.i], b = pts[g.j];
            ctx.strokeStyle = 'rgba(255,215,102,' + (0.95 * g.a).toFixed(3) + ')';
            ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
        });
        ctx.restore();
        pulses.forEach(function (p) {
            var a = pts[p.i], b = pts[p.j], u = p.t / 0.9;
            ctx.strokeStyle = 'rgba(255,207,74,' + (0.8 * (1 - u) * (1 - u)).toFixed(3) + ')';
            ctx.lineWidth = 3;
            ctx.beginPath(); ctx.arc((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, S * (0.25 + 0.9 * ease(Math.min(1, u * 1.2))), 0, 7); ctx.stroke();
        });
        // Mừng năng lượng tối ưu: hai vòng sáng lan từ tâm nếp gấp.
        if (shock >= 0) {
            var bb = F.bounds(pos), c0 = toScreen((bb[0] + bb[2]) / 2, (bb[1] + bb[3]) / 2), rr = Math.max(W, H) * 0.6;
            [0, 0.25].forEach(function (d) {
                var u = Math.max(0, Math.min(1, (shock - d) / 1.1));
                if (u <= 0 || u >= 1) return;
                ctx.strokeStyle = 'rgba(255,215,102,' + (0.7 * (1 - u)).toFixed(3) + ')';
                ctx.lineWidth = 6 * (1 - u) + 1;
                ctx.beginPath(); ctx.arc(c0[0], c0[1], rr * ease(u), 0, 7); ctx.stroke();
            });
        }
        // Gợi ý.
        if (hint) {
            var g0 = toScreen(hint.to[0], hint.to[1]), bp = pts[hint.i], pul = 0.5 + 0.5 * Math.sin(hintT * 5);
            ctx.save();
            ctx.setLineDash([S * 0.12, S * 0.1]); ctx.lineDashOffset = -hintT * S * 0.6;
            ctx.strokeStyle = 'rgba(74,222,128,' + (0.55 + 0.4 * pul).toFixed(3) + ')'; ctx.lineWidth = 3;
            ctx.beginPath(); ctx.arc(g0[0], g0[1], S * (0.38 + 0.05 * pul), 0, 7); ctx.stroke();
            ctx.setLineDash([2, 6]); ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(bp[0], bp[1]); ctx.lineTo(g0[0], g0[1]); ctx.stroke();
            ctx.restore();
            ctx.fillStyle = 'rgba(74,222,128,' + (0.2 + 0.15 * pul).toFixed(3) + ')';
            ctx.beginPath(); ctx.arc(bp[0], bp[1], S * 0.64 * beads[hint.i].s, 0, 7); ctx.fill();
        }
        // Hạt (hạt đang giữ vẽ sau cùng).
        var order = beads.map(function (_, k) { return k; });
        if (drag) { order.splice(drag.i, 1); order.push(drag.i); }
        for (var o = 0; o < order.length; o++) { i = order[o]; bead(i, pts[i][0], pts[i][1], S); }
        // Lượt đầu ở màn 1: bàn tay chỉ vào hạt giữa.
        if (level === 0 && moves === 0 && !drag && !cover) {
            var mid = pts[Math.floor(pts.length / 2) - 1], bob = Math.sin(clock * 4) * S * 0.12;
            ctx.font = Math.round(Math.max(28, S * 0.7)) + 'px system-ui, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('👆', mid[0] + S * 0.15, mid[1] + S * 0.85 + bob);
        }
    }

    function bead(i, x, y, S) {
        var b = beads[i], r = S * 0.36 * Math.max(0, b.s), H_ = seq[i] === 'H', lifted = drag && drag.i === i;
        if (r < 0.5) return;
        var wet = H_ ? expo[i] : 0;                         // số ô nước quanh hạt H
        var jit = wet >= 2 && !won ? Math.sin(clock * 22 + i) * r * 0.04 * (wet - 1) : 0;   // run khi chạm nhiều nước
        x += jit;
        ctx.fillStyle = 'rgba(0,8,30,' + (lifted ? 0.45 : 0.32) + ')';
        ctx.beginPath(); ctx.ellipse(x, y + r * (lifted ? 0.5 : 0.24), r, r * 0.9, 0, 0, 7); ctx.fill();
        var g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
        if (H_) { g.addColorStop(0, '#ffe9bd'); g.addColorStop(0.45, '#ffb547'); g.addColorStop(1, '#e8592f'); }
        else { g.addColorStop(0, '#e3fffd'); g.addColorStop(0.5, '#5ee7df'); g.addColorStop(1, '#1d8fb0'); }
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
        if (i === 0 || i === seq.length - 1) { ctx.strokeStyle = 'rgba(240,247,255,.7)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, r * 1.28, 0, 7); ctx.stroke(); }
        if (r < 7) return;
        // Mặt: hạt P luôn vui (thích nước); hạt H vui khi đã trốn kín, lo khi còn chạm nước.
        var mood = H_ ? (wet === 0 ? 1 : wet === 1 ? 0 : -1) : 1;
        if (won) mood = 1;
        var ink = H_ ? '#5a1d08' : '#063a4a', ex = r * 0.3, ey = y - r * 0.12, er = Math.max(1.2, r * 0.11);
        ctx.fillStyle = ink; ctx.strokeStyle = ink; ctx.lineWidth = Math.max(1.4, r * 0.1); ctx.lineCap = 'round';
        if (mood === 1 && H_) {            // mắt cười híp
            [-1, 1].forEach(function (sd) { ctx.beginPath(); ctx.arc(x + sd * ex, ey + er * 0.6, er * 1.3, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke(); });
        } else {
            var big = mood === -1 ? 1.3 : 1;
            [-1, 1].forEach(function (sd) { ctx.beginPath(); ctx.arc(x + sd * ex, ey, er * big, 0, 7); ctx.fill(); });
        }
        ctx.beginPath();
        if (mood === 1) ctx.arc(x, y + r * 0.12, r * 0.26, Math.PI * 0.15, Math.PI * 0.85);
        else if (mood === 0) { ctx.moveTo(x - r * 0.16, y + r * 0.32); ctx.lineTo(x + r * 0.16, y + r * 0.32); }
        else ctx.arc(x, y + r * 0.36, r * 0.12, 0, 7);
        ctx.stroke();
        if (mood === 1 && H_) { ctx.fillStyle = 'rgba(255,110,90,.45)'; [-1, 1].forEach(function (sd) { ctx.beginPath(); ctx.ellipse(x + sd * r * 0.52, y + r * 0.18, r * 0.14, r * 0.09, 0, 0, 7); ctx.fill(); }); }
        if (mood === -1) {                 // giọt mồ hôi: hạt sợ nước đang bị nước bao quanh
            var dy = (clock * 0.8 + i * 0.37) % 1, dx = x + r * 0.78, dyy = y - r * 0.55 + dy * r * 0.5;
            ctx.globalAlpha = 1 - dy * 0.6;
            ctx.fillStyle = '#8fe3ff';
            ctx.beginPath(); ctx.moveTo(dx, dyy - r * 0.26); ctx.quadraticCurveTo(dx + r * 0.16, dyy, dx, dyy + r * 0.06); ctx.quadraticCurveTo(dx - r * 0.16, dyy, dx, dyy - r * 0.26); ctx.fill();
            ctx.globalAlpha = 1;
        }
    }

    // ─── Bắt đầu ───────────────────────────────────────────────────────────────
    FX.soundButton(document.querySelector('.top'));
    resize();
    var first = LEVELS.findIndex(function (l) { return !solved(l); });
    loadLevel(first < 0 ? 0 : first);
    requestAnimationFrame(frame);
    G9K.ready();
    /** Chỉ khi mở với ?test (Playwright): đọc trạng thái và đặt sẵn một nếp gấp. */
    if (/[?&]test\b/.test(location.search)) window.GapChuoi = { get pos() { return pos; }, get E() { return E; }, get level() { return level; }, get cell() { return cam.ts; }, get zoom() { return view.zoom; }, screenOf: function (i) { var r = cv.getBoundingClientRect(), q = toScreen(beads[i].x, beads[i].y); return [r.left + q[0], r.top + q[1]]; }, loadLevel: loadLevel, setFold: function (moves) { pushHist(); moved(); setPos(F.decode(moves), 'jump'); } };
})();
