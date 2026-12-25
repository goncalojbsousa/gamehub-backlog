/**
 * Chip Xây Làng Xanh: màn hình, thao tác và lượt chơi (docs/nghiep-vu/131-cham-cong-1-chip-xay-lang-xanh.md).
 * Một làng là một lượt: món đầu tiên đặt xuống là round_start, hết ngày 30 là round_end có điểm (cao hơn là tốt hơn).
 */
// Mở lại là vào đúng làng đang xây, đúng ngày (docs/nghiep-vu/100-ban-luu-toan-cuc.md).
G9K.load({ progress: VillageCore.reached, round: VillageCore.ROUND, show: VillageCore.label }).then(function (saved) { VillageText.load(function () {
    'use strict';
    var C = VillageCore, A = VillageArt, X = VillageText.t, PAGES = VillageNotes.PAGES, DAY_SEC = 2.6, FAST_SEC = 1, VIEWS = ['', 'air', 'cool', 'car'], BADGE = { jam: '#e8604c', smoke: '#7e8697', road: '#e8604c' }, CARS = ['#e8604c', '#ffffff', '#ffc52e', '#3f8fc4', '#8a6fd0'];
    function $(id) { return document.getElementById(id); }
    function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; if (tag === 'button') e.type = 'button'; return e; }
    function button(cls, text, go) { var b = el('button', cls, text); b.onclick = function () { FX.sound('tap'); go(); }; return b; }
    var ICON = { pause: 'M8 5v14M16 5v14', play: 'M8 5l11 7-11 7z', close: 'M6 6l12 12M18 6L6 18', fast: 'M4 6l7 6-7 6zM13 6l7 6-7 6z', eye: 'M2 12c3-5 6-7 10-7s7 2 10 7c-3 5-6 7-10 7s-7-2-10-7zM12 9a3 3 0 110 6 3 3 0 010-6z', star: 'M12 2.6l2.9 6 6.5.8-4.8 4.5 1.3 6.5-5.9-3.2-5.9 3.2 1.3-6.5L2.6 9.4l6.5-.8z' };
    function icon(k) { var ns = 'http:' + '//www.w3.org/2000/svg', s = document.createElementNS(ns, 'svg'), p = document.createElementNS(ns, 'path'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', ICON[k]); s.appendChild(p); return s; }
    function starRow(n, big) { var d = el('div', (big ? 'big ' : '') + 'stars'); for (var i = 0; i < 3; i++) { var s = icon('star'); if (i < n) s.classList.add('on'); s.style.animationDelay = i * 0.18 + 's'; d.appendChild(s); } return d; }

    // ─── Trạng thái và bản lưu ───────────────────────────────────────────────
    var kept = C.tidy(saved), g = null, look = null, item = 'house', running = false, fast = false, live = false, clock = 0, time = 0, last = 0, view = '', sheet = '', V = null, base = null, dirty = true, cursor = -1, over = -1, open = -1, flash = null, grown = {}, tipOn = '', tipAt = 0, demo = C.fresh('v4'), sharp = 1.5, slowFor = 0;
    /** Làng mẫu ở trang đầu: đường từ cổng lên, nhà hai bên. */
    var DEMO = (function () { var m = C.mapOf(demo.key), list = [], x = m.gate % C.COLS, y; for (y = 5; y >= 0; y--) list.push(['road', y * C.COLS + x]); for (y = 8; y >= 0; y--) [-1, 1, -2, 2].forEach(function (d, i) { if (x + d >= 0 && x + d < C.COLS) list.push([Math.abs(d) === 1 ? (y * 3 + i) % 7 === 5 ? 'shop' : (y * 3 + i) % 11 === 7 ? 'bus' : 'house' : (y + i) % 3 ? 'tree' : 'no', y * C.COLS + x + d]); }); return list.concat([['work', 0], ['tree', 7]]); })();
    var still = $('still'), cv = $('view'), sg = still.getContext('2d'), ctx = cv.getContext('2d');
    DEMO.forEach(function (a) { demo.bricks = 999; C.put(demo, a[0], a[1]); var c = demo.cells[a[1]]; if (c && c.is === 'house') c.n = 6 + a[1] % 11; });
    function today() { return 'd' + C.dayOf(Date.now()); }
    function nameOf(key) { return key.charAt(0) === 'd' ? X('today') : X('village', { n: +key.slice(1) }); }
    function save(restart) { if (g) kept.now = g.day < C.DAYS ? g : null; G9K.save(kept, restart ? { restart: true } : {}); }
    function learn(k) { var id = 'village-' + k; if (!kept.met[id]) { kept.met[id] = 1; G9K.learn(id); } }
    function refresh() { look = C.look(g || demo); dirty = true; hud(); }

    // ─── Bố cục: dọc thì 8 x 9 ô, ngang thì xoay thành 9 x 8 ô ────────────────
    function layout() {
        var f = $('field'), W = f.clientWidth, H = f.clientHeight, wide = W > H * 1.05 && W >= 560, roomy = W >= 1100 && H >= 640, css = f.style, playing = !!g; f.classList.toggle('wide', wide); f.classList.toggle('roomy', roomy); f.classList.toggle('short', H < 470);
        var side = wide && playing ? (roomy ? 340 : Math.min(262, Math.round(W * 0.33))) : 0; css.setProperty('--side', side + 'px'); $('info').hidden = !roomy || !playing; var tight = !wide && playing && H < 720; f.classList.toggle('tight', tight); if (wide && playing) $('panel').insertBefore($('tip'), $('panel').lastElementChild); else f.appendChild($('tip'));
        var right = 8, head = !playing ? 24 : tight ? 62 : wide ? 72 : 70, foot = wide ? 14 : playing ? $('panel').offsetHeight + 12 : H * 0.42, cols = wide ? C.ROWS : C.COLS, rows = wide ? C.COLS : C.ROWS, room = { x: side + 8, w: W - side - 8 - right, h: H - head - foot };
        if (H < 470 && playing) { head = 66; room.h = H - head - foot; } if (!playing && wide) { room.x = 24; room.w = W * 0.58; } var T = Math.max(26, Math.floor(Math.min(room.w / cols, room.h / (rows + (tight ? 0.28 : wide ? 0.3 : 0.45)), 110))), bw = T * cols, bh = T * rows, x0 = Math.round(room.x + (room.w - bw) / 2), y0 = Math.round(head + Math.max(T * 0.45, (room.h - bh) / 2 + T * 0.2)); if (y0 + bh > head + room.h + 6) y0 = Math.round(head + room.h - bh + 6);
        V = { W: W, H: H, T: T, dpr: Math.min(2, window.devicePixelRatio || 1), wide: wide, x0: x0, y0: y0, x1: x0 + bw, y1: y0 + bh, seed: +(g || demo).key.slice(1), at: function (k) { var x = k % C.COLS, y = Math.floor(k / C.COLS); return wide ? { x: x0 + (y + 0.5) * T, y: y0 + (x + 0.5) * T } : { x: x0 + (x + 0.5) * T, y: y0 + (y + 0.5) * T }; } };
        V.order = []; for (var k = 0; k < C.SIZE; k++) V.order.push(k); V.order.sort(function (a, b) { return V.at(a).y - V.at(b).y || a - b; });
        still.width = Math.round(W * V.dpr); still.height = Math.round(H * V.dpr); still.style.width = W + 'px'; still.style.height = H + 'px';
        // Lớp động chỉ phủ vùng làng và bớt nét, để điện thoại yếu vẽ kịp
        V.d2 = Math.min(sharp, V.dpr); V.ox = Math.max(0, Math.floor(x0 - T * 0.5)); V.oy = Math.max(0, Math.floor(y0 - T * 0.9)); var vw = Math.min(W, Math.ceil(V.x1 + T * 0.9)) - V.ox, vh = Math.min(H, Math.ceil(V.y1 + T * 0.4)) - V.oy; cv.width = Math.round(vw * V.d2); cv.height = Math.round(vh * V.d2); cv.style.cssText = 'left:' + V.ox + 'px;top:' + V.oy + 'px;width:' + vw + 'px;height:' + vh + 'px';
        css.setProperty('--tx', room.x + room.w / 2 + 'px'); css.setProperty('--ty', (wide ? (roomy ? 84 : 72) : 72) + 'px'); css.setProperty('--tw', Math.min(room.w - 12, 440) + 'px'); css.setProperty('--foot', foot + 'px'); A.forget(); base = null; dirty = true; closeAbout();
    }
    function cellAt(px, py) { var b = still.getBoundingClientRect(), i = Math.floor((px - b.left - V.x0) / V.T), j = Math.floor((py - b.top - V.y0) / V.T); if (V.wide) { var s = i; i = j; j = s; } return i < 0 || j < 0 || i >= C.COLS || j >= C.ROWS ? -1 : j * C.COLS + i; }
    function where(k) { var b = still.getBoundingClientRect(), p = V.at(k); return [b.left + p.x, b.top + p.y]; }

    // ─── Vẽ ──────────────────────────────────────────────────────────────────
    function levelOf(c) { return c.n >= 13 ? 3 : c.n >= 7 ? 2 : c.n > 0 ? 1 : 0; }
    function tint(gx, k, color) { var p = V.at(k), T = V.T; A.box(gx, p.x - T / 2 + 2, p.y - T / 2 + 2, T - 4, T - 4, T * 0.16, color); }
    function scene() {
        var w = g || demo, d = V.dpr, T = V.T, roads = Object.keys(w.cells).filter(function (k) { return w.cells[k].is === 'road'; }).join(); if (!base || base.key !== w.key + roads) { base = { key: w.key + roads, canvas: A.ground(V, C.mapOf(w.key), w.cells, C) }; }
        sg.setTransform(d, 0, 0, d, 0, 0); sg.drawImage(base.canvas, 0, 0, V.W, V.H);
        if (view === 'air') for (var k = 0; k < C.SIZE; k++) tint(sg, k, look.smoke[k] ? 'rgba(92,98,116,.62)' : look.fumes[k] ? 'rgba(214,110,70,.5)' : 'rgba(90,215,150,.28)');
        if (view === 'cool') for (k = 0; k < C.SIZE; k++) tint(sg, k, look.cool[k] ? 'rgba(28,110,140,.5)' : 'rgba(255,205,70,.38)');
        if (view === 'car') for (k = 0; k < C.SIZE; k++) if (look.load[k] !== undefined) tint(sg, k, look.busy[k] ? 'rgba(220,60,50,.6)' : look.load[k] > C.BUSY * 0.6 ? 'rgba(255,190,50,.6)' : 'rgba(90,215,150,.45)');
        if (view !== 'air') { sg.globalAlpha = 0.2; Object.keys(look.smoke).forEach(function (k) { tint(sg, +k, '#5c6274'); }); sg.globalAlpha = 1; }
        V.order.forEach(function (k) { var c = w.cells[k]; if (!c || c.is === 'road' || grown[k] !== undefined) return; thing(sg, k, c); });
    }
    function thing(gx, k, c, grow) { var p = V.at(k), lift = C.mapOf((g || demo).key).land[k] === '^' ? V.T * 0.3 : 0; A.draw(gx, c.is, p.x, p.y + V.T * 0.46 - lift, V.T, k % 12, c.is === 'house' ? levelOf(c) : 0, V.dpr, grow); }
    function reachOf(is, k) { return is === 'tree' ? C.RING[k] : is === 'road' || is === 'house' ? [] : C.REACH[k]; }
    function frame(now) {
        requestAnimationFrame(frame); var dt = Math.min(0.1, (now - last) / 1000 || 0); last = now; if (document.hidden) return; time += dt; slowFor = dt > 0.045 ? slowFor + 1 : Math.max(0, slowFor - 0.5); if (slowFor > 45 && sharp > 1) { sharp = 1; slowFor = 0; layout(); } if (time > tipAt && tipOn) { tipOn = ''; $('tip').hidden = true; } VillageSound.tick();
        var moving = false; Object.keys(grown).forEach(function (k) { grown[k] += dt * 3.2; if (grown[k] >= 1) { delete grown[k]; dirty = true; } else moving = true; }); if (running && !sheet) { clock += dt / (fast ? FAST_SEC : DAY_SEC); if (clock >= 1) { clock = 0; dayGone(); } }
        if (dirty) { dirty = false; scene(); } var w = g || demo, T = V.T, d = V.d2, m = C.mapOf(w.key), i, k; ctx.setTransform(d, 0, 0, d, -V.ox * d, -V.oy * d); ctx.clearRect(V.ox, V.oy, cv.width / d, cv.height / d);
        // Lấp lánh trên sông
        for (k = 0; k < C.SIZE; k++) if (m.land[k] === '~' && !w.cells[k]) { var s = V.at(k), a = Math.sin(time * 1.3 + k * 1.7); ctx.globalAlpha = 0.25 + 0.25 * a; ctx.strokeStyle = '#fff'; ctx.lineWidth = Math.max(1.5, T * 0.035); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(s.x - T * 0.14 + a * 3, s.y - T * 0.08); ctx.lineTo(s.x + T * 0.04 + a * 3, s.y - T * 0.08); ctx.moveTo(s.x, s.y + T * 0.1); ctx.lineTo(s.x + T * 0.13, s.y + T * 0.1); ctx.stroke(); ctx.globalAlpha = 1; }
        cars(w); // xe chạy trước, nhà ở hàng gần che lên
        ctx.save(); V.order.forEach(function (k) { var c = w.cells[k]; if (!c || c.is === 'road') return; if (grown[k] !== undefined) { var q = grown[k]; thing(ctx, k, c, 1 + Math.sin(q * Math.PI * 1.6) * 0.18 * (1 - q) - (1 - Math.min(1, q * 3)) * 0.6); } }); ctx.restore();
        Object.keys(w.cells).forEach(function (k) { if (w.cells[k].is !== 'work' || !look.on[k]) return; var p = V.at(+k); for (i = 0; i < 5; i++) { var t = (time * 0.22 + i / 5 + k * 0.13) % 1; A.puff(ctx, p.x + T * (0.23 + t * 0.75), p.y - T * (0.62 + t * 0.62), T * (0.07 + t * 0.17), 0.5 * (1 - t)); } });
        if (g) Object.keys(w.cells).forEach(function (k) { if (w.cells[k].is !== 'house') return; k = +k; var kind = look.room[k] === 0 ? 'road' : look.smoke[k] ? 'smoke' : look.fumes[k] ? 'jam' : ''; if (!kind) return; var p = V.at(k); A.sign(ctx, p.x + T * 0.3, p.y - T * 0.5 + Math.sin(time * 3 + k) * T * 0.03, T, kind); });
        birds(T); ghost(T);
    }
    /** Xe đi theo từng đoạn giữa hai ô đường: mọi đoạn cùng nhịp nên xe chạy liền từ ô này sang ô kia. */
    function cars(w) {
        var T = V.T, near = {}; Object.keys(w.cells).forEach(function (k) { if (w.cells[k].is === 'bus' && look.on[k]) C.REACH[k].forEach(function (q) { near[q] = true; }); });
        Object.keys(look.load).forEach(function (a) { a = +a; C.SIDE[a].forEach(function (b) { if (look.load[b] === undefined) return; var n = look.busy[a] && look.busy[b] ? 3 : Math.min(2, Math.ceil(Math.min(look.load[a], look.load[b]) / 22)), p = V.at(a), q = V.at(b), dx = q.x - p.x, dy = q.y - p.y; for (var i = 0; i < n; i++) { var t = (time * (look.busy[a] ? 0.22 : 0.5) + i / 3) % 1, bus = i === 1 && near[a]; A.car(ctx, p.x + dx * t - dy / T * T * 0.11, p.y + dy * t + dx / T * T * 0.11, T, Math.atan2(dy, dx), bus ? '#2f7de0' : CARS[(i * 2 + (b > a ? 1 : 0)) % 5], bus); } }); });
        // Nhà, cây ở hàng ngay dưới đường che lên xe: vẽ lại phần nóc
        V.order.forEach(function (k) { var c = w.cells[k]; if (!c || c.is === 'road' || grown[k] !== undefined) return; var up = V.wide ? k - 1 : k - C.COLS, row = V.wide ? k % C.COLS : 1; if (row > 0 && w.cells[up] && w.cells[up].is === 'road' && look.load[up]) thing(ctx, k, c); });
    }
    function birds(T) { ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = Math.max(1.6, T * 0.035); ctx.lineCap = 'round'; for (var i = 0; i < 3; i++) { var x = ((time * 26 + i * 34) % (V.W + 160)) - 80, y = V.y0 + V.T * 0.4 + i * 15 + Math.sin(time * 0.6 + i) * 14, f = Math.sin(time * 9 + i) * T * 0.07; ctx.beginPath(); ctx.moveTo(x - T * 0.12, y - f); ctx.quadraticCurveTo(x - T * 0.04, y - T * 0.03, x, y); ctx.quadraticCurveTo(x + T * 0.04, y - T * 0.03, x + T * 0.12, y - f); ctx.stroke(); } }
    function ghost(T) {
        if (!g || sheet || g.day >= C.DAYS) return; var k = over >= 0 ? over : cursor;
        if (flash && time - flash.t < 1.3) { ctx.globalAlpha = 0.6 * (1 - (time - flash.t) / 1.3); flash.cells.forEach(function (q) { tint(ctx, q, flash.color); }); ctx.globalAlpha = 1; }
        if (open >= 0) k = open; if (k < 0) return; var p = V.at(k), no = C.why(g, item, k), c = g.cells[k];
        if (c && open >= 0) reachOf(c.is, k).forEach(function (q) { tint(ctx, q, color(c.is)); }); else if (!no) { reachOf(item, k).forEach(function (q) { tint(ctx, q, color(item)); }); if (item === 'road') { ctx.globalAlpha = 0.6; tint(ctx, k, '#8d93a5'); } else { ctx.globalAlpha = 0.62; thing(ctx, k, { is: item, n: 5 }); } ctx.globalAlpha = 1; }
        ctx.strokeStyle = c || !no ? '#fff' : '#d93a4e'; ctx.lineWidth = 3; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(p.x - T / 2 + 2, p.y - T / 2 + 2, T - 4, T - 4, T * 0.16); else ctx.rect(p.x - T / 2 + 2, p.y - T / 2 + 2, T - 4, T - 4); ctx.stroke();
    }
    function color(is) { return is === 'work' ? 'rgba(92,98,116,.5)' : is === 'tree' ? 'rgba(28,110,140,.32)' : 'rgba(255,214,90,.42)'; }

    // ─── Chơi ────────────────────────────────────────────────────────────────
    function say(text, sec) { if (tipOn === text && !$('tip').hidden) { tipAt = time + (sec || 5); return; } tipOn = text; tipAt = time + (sec || 5); var t = $('tip'); t.lastChild.textContent = text; t.hidden = !text; t.style.animation = 'none'; void t.offsetWidth; t.style.animation = ''; }
    function chip() { var a = C.advise(g, look); say(X('a_' + a[0]), $('field').classList.contains('tight') ? 5 : 99); }
    function tap(k) {
        if (!g || g.day >= C.DAYS || k < 0) return closeAbout(); var had = open >= 0; closeAbout(); if (g.cells[k]) return about(k); if (had && C.why(g, item, k)) return;
        var no = C.put(g, item, k), at = where(k); if (no) { say(X('w_' + no), 3.5); FX.sound('bad'); return; }
        if (!live) { live = true; G9K.roundStart(); } FX.sound('drop'); FX.burst(at[0], at[1], item === 'tree' ? '#57b565' : '#ffd34d', 9); if (item !== 'road') grown[k] = 0; flash = { t: time, cells: reachOf(item, k), color: color(item) };
        if (item === 'tree') { learn('trees'); if (look.smoke[k]) learn('leaves'); } if (item === 'work') learn('smoke'); if (item === 'bus') learn('bus'); if (item === 'road') learn('paving'); if (item === 'house') learn('heat');
        var first = { tree: 'news_tree', shop: 'news_shop', bus: 'news_bus' }[item], same = Object.keys(g.cells).filter(function (q) { return g.cells[q].is === item; }).length; refresh(); if (first && same === 1) say(X(first), 3); else chip(); save();
    }
    function dayGone() {
        var was = look.pop, r = C.step(g), at; refresh(); Object.keys(g.cells).forEach(function (k) { if (g.cells[k].is === 'house' && look.room[k] && !look.smoke[k] && !look.fumes[k] && (+k + g.day) % 3 === 0) { at = where(+k); FX.float(at[0], at[1] - V.T * 0.5, '+' + VillageText.fmt(g.cells[k].n), '#1d7f4e', 17); } });
        if (Object.keys(look.busy).length) learn('roads');
        if (r.won) { FX.sound('good'); say(X('gift', { n: r.won.gift }), 3.4); at = $('task').getBoundingClientRect(); FX.burst(innerWidth / 2, at.top || innerHeight / 3, '#ffc52e', 18); } else if (!was && look.pop) say(X('news_first'), 3); else if (g.day === 15) say(X('news_half'), 3); else if (Math.floor(look.pop / 50) > Math.floor(was / 50)) say(X('news_many', { n: look.pop }), 3); else if (time > tipAt || tipAt > time + 20) chip();
        if (open >= 0) about(open); if (r.over) finish(); else save();
    }
    function run(on) { running = on; if (on) closeAbout(); hud(); }
    function finish() {
        running = false; var n = g.score, key = g.key, record = C.keepBest(kept, key, n); kept.plays++; save(); if (live) { live = false; G9K.roundEnd(n); } hud(); VillageSound.mood(false, 0); FX.sound('win'); if (C.stars(n) === 3 || record) FX.confetti();
        page('done', function (s) {
            s.appendChild(el('h1', '', X('done'))); s.appendChild(starRow(C.stars(n), true)); s.appendChild(el('div', 'points', X('score', { n: n }))); if (record) s.appendChild(el('span', 'mark', X('record')));
            var st = el('div', 'stats'); [[look.pop, 'e_people'], [look.clean, 'e_clean'], [look.coolHouses, 'e_cool']].forEach(function (a) { var d = el('div'); d.appendChild(el('b', '', VillageText.fmt(a[0]))); d.appendChild(document.createTextNode(X(a[1]))); st.appendChild(d); }); s.appendChild(st);
            var next = C.STARS.filter(function (x) { return x > n; })[0]; s.appendChild(el('p', 'sub', next ? X('nextStar', { n: next - n }) : X('topStar')));
            var b = button('cta', X('again'), function () { begin(key); }); b.id = 'again'; s.appendChild(b); var two = el('div', 'two'); two.appendChild(button('plain', X('other'), home)); two.appendChild(button('plain', X('look'), shut)); s.appendChild(two);
        });
    }
    function begin(key, back) {
        if (live) { live = false; G9K.roundEnd(); } // bỏ giữa chừng thì không có điểm
        g = back || C.fresh(key); live = false; running = false; fast = false; view = ''; clock = 0; open = cursor = over = -1; grown = {}; item = 'house'; if (back && back.day) { live = true; G9K.roundStart(); } shut(); $('top').hidden = $('panel').hidden = false; look = C.look(g); layout(); tray(); hud(); layout(); chip(); if (!back) save();
    }

    // ─── Bảng và thông tin ───────────────────────────────────────────────────
    function tray() { var t = $('tray'); t.textContent = ''; C.ITEMS.forEach(function (is) { var b = el('button', 'item'), c = el('canvas'); b.dataset.item = is; c.width = c.height = 168; var x = c.getContext('2d'); A.draw(x, is, 84, 158, 126, 1, 2, 1); b.appendChild(c); var name = el('span', '', X(is)); if (!V || !V.wide) name.style.fontSize = Math.max(10.5, Math.min(12.5, 90 / Math.max.apply(null, X(is).split(' ').map(function (w) { return w.length; })))) + 'px'; b.appendChild(name); b.appendChild(el('em', '', VillageText.fmt(C.COST[is]))); b.setAttribute('aria-label', X(is) + ', ' + X('bricks', { n: C.COST[is] })); b.onclick = function () { item = is; closeAbout(); FX.sound('tap'); hud(); if (!$('brief').offsetHeight) say(X(is + 'Say', { n: C.BRIDGE }), 6); }; t.appendChild(b); }); }
    function face(b, k, text) { b.textContent = ''; if (k) b.appendChild(icon(k)); if (text) b.appendChild(el('span', '', text)); }
    function hud() {
        if (!g) return; var q = C.goalNow(g, look), done = g.day >= C.DAYS; $('day').textContent = X('day', { n: Math.min(g.day + 1, C.DAYS), all: C.DAYS }); $('score').textContent = X('score', { n: g.score }); $('bar').style.width = g.day / C.DAYS * 100 + '%'; var words = V && V.wide, gain = ' (+' + VillageText.fmt(look.pay) + ')'; $('bricks').textContent = (words ? X('bricks', { n: g.bricks }) : '🧱 ' + VillageText.fmt(g.bricks)) + gain; $('bricks').title = X('bricks', { n: g.bricks }) + gain; $('people').textContent = words ? X('people', { n: look.pop }) : '👪 ' + VillageText.fmt(look.pop); $('people').title = X('people', { n: look.pop });
        document.querySelectorAll('.item').forEach(function (b) { var is = b.dataset.item; b.setAttribute('aria-pressed', is === item); b.classList.toggle('none', g.bricks < C.COST[is]); }); $('brief').textContent = X(item + 'Say', { n: C.BRIDGE });
        var t = $('task'); t.textContent = ''; t.appendChild(el('span', '', q ? X('g_' + q.k, { n: q.n }) + ' · ' + X('gifts', { n: q.gift }) : X('allDone'))); t.appendChild(el('span', '', q ? VillageText.fmt(Math.min(q.have, q.n)) + '/' + VillageText.fmt(q.n) : ''));
        var info = $('info'); info.textContent = ''; info.appendChild(el('h2', '', X('goal'))); var ol = el('ol'); C.GOALS.forEach(function (w, i) { var li = el('li', i < g.goal ? 'did' : i === g.goal ? 'now' : ''), d = el('div', '', X('g_' + w.k, { n: w.n }) + (i === g.goal ? ' (' + VillageText.fmt(Math.min(q.have, q.n)) + '/' + VillageText.fmt(q.n) + ')' : '')); if (i >= g.goal) d.appendChild(el('small', '', X('gifts', { n: w.gift }))); li.appendChild(d); ol.appendChild(li); }); info.appendChild(ol);
        face($('bRun'), running ? 'pause' : 'play', X(running ? 'hold' : 'start')); $('bRun').disabled = done; $('bRun').classList.toggle('call', !running && !done && look.houses > 0 && g.day === 0); face($('bFast'), 'fast', V && V.wide ? X('fast') : ''); $('bFast').setAttribute('aria-pressed', fast); $('bFast').setAttribute('aria-label', X('fast'));
        face($('bView'), 'eye', view ? X('v_' + view) : V && V.wide ? X('view') : ''); $('bView').setAttribute('aria-pressed', !!view); $('bView').setAttribute('aria-label', view ? X('v_' + view) : X('view')); VillageSound.mood(running && !sheet, look.pop / 200);
    }
    function closeAbout() { open = -1; $('about').hidden = true; }
    function about(k) {
        var c = g.cells[k], a = $('about'), p = V.at(k), line = function (cls, text) { a.appendChild(el('p', cls, text)); }; if (!c) return closeAbout(); open = k; a.textContent = ''; var x = button('x', '', closeAbout); x.appendChild(icon('close')); x.setAttribute('aria-label', X('close')); a.appendChild(x); a.appendChild(el('b', '', X(c.is)));
        if (!look.on[k]) line('bad', X('i_road')); else if (c.is === 'house') { line('', X('i_people', { n: c.n, all: look.room[k] })); line(look.smoke[k] || look.fumes[k] ? 'bad' : 'ok', X(look.smoke[k] ? 'i_smoke' : look.fumes[k] ? 'i_fumes' : 'i_clean')); line(look.cool[k] ? 'ok' : '', X(look.cool[k] ? 'i_cool' : 'i_hot')); } else if (c.is === 'shop') line('', X('i_pay', { n: C.shopPay(g, k) })); else if (c.is === 'work') line('', X('i_pay', { n: C.WORK_PAY })); else if (c.is === 'road') line(look.busy[k] ? 'bad' : '', X('i_cars', { n: look.load[k] || 0, all: C.BUSY })); else line('', X(c.is + 'Say'));
        var n = C.back(g, k); if (n < 0) line('', X('fixed')); else if (g.day < C.DAYS) { var b = button('plain', X('remove', { n: n }), function () { C.take(g, k); closeAbout(); refresh(); chip(); save(); }); b.id = 'remove'; a.appendChild(b); }
        a.hidden = false; var w = a.offsetWidth, h = a.offsetHeight, foot = V.wide ? V.H : V.H - $('panel').offsetHeight, up = p.y - V.T * 0.9 - h; a.style.left = Math.max(V.wide ? parseFloat($('field').style.getPropertyValue('--side')) + 8 : 8, Math.min(V.W - w - 8, p.x - w / 2)) + 'px'; a.style.top = Math.max(66, up > 66 ? up : Math.min(foot - h - 8, p.y + V.T * 0.6)) + 'px';
    }

    // ─── Các trang ───────────────────────────────────────────────────────────
    function page(kind, fill, cls) { sheet = kind; closeAbout(); var v = $('veil'), s = el('div', 'sheet'); v.textContent = ''; v.className = 'veil ' + (cls || ''); s.tabIndex = -1; fill(s); v.appendChild(s); v.hidden = false; s.focus({ preventScroll: true }); if (g) hud(); }
    function shut() { sheet = ''; $('veil').hidden = true; $('veil').textContent = ''; if (g) hud(); }
    function headRow(s, title, go) { var h = el('div', 'head'), b = button('round', '', go); b.appendChild(icon('close')); b.setAttribute('aria-label', X('close')); h.appendChild(el('h1', '', title)); h.appendChild(b); s.appendChild(h); }
    function start(key) { if (kept.now && kept.now.day > 0 && !(g && g.day >= C.DAYS)) ask('leave', function () { begin(key); }, home); else begin(key); }
    function ask(k, yes, no) { page('ask', function (s) { s.appendChild(el('h1', '', X(k))); s.appendChild(el('p', 'sub', X(k + 'Say'))); var two = el('div', 'two'), a = button('plain', X('yes'), yes), b = button('plain', X('no'), no); a.id = 'yes'; b.id = 'no'; two.appendChild(a); two.appendChild(b); s.appendChild(two); }); }
    function home() {
        if (live) { live = false; G9K.roundEnd(); } running = false; save(); g = null; look = C.look(demo); $('top').hidden = $('panel').hidden = $('info').hidden = true; say(''); layout(); VillageSound.mood(false, 0);
        page('home', function (s) {
            var h = el('div', 'hello'), t = el('div'), img = el('img'), day = today(), now = kept.now, b; img.src = 'chip.svg'; img.alt = ''; h.appendChild(img); t.appendChild(el('h1', '', X('title'))); t.appendChild(el('p', 'sub', X('sub'))); h.appendChild(t); s.appendChild(h);
            if (now) { b = button('cta', X('resume'), function () { begin(now.key, now); }); b.id = 'resume'; b.appendChild(el('small', '', nameOf(now.key) + ' · ' + X('day', { n: now.day + 1, all: C.DAYS }))); s.appendChild(b); }
            b = button(now ? 'plain wide1' : 'cta', X('today'), function () { start(day); }); b.id = 'today'; if (!now) b.appendChild(el('small', '', kept.best[day] ? X('best', { n: kept.best[day] }) : X('todaySay'))); s.appendChild(b);
            s.appendChild(el('h2', '', X('villages'))); var l = el('div', 'list'); for (var i = 1; i <= C.VILLAGES; i++) (function (key, i) { var n = kept.best[key] || 0, v = button(n ? 'lit' : '', VillageText.fmt(i), function () { start(key); }); v.dataset.key = key; v.setAttribute('aria-label', X('village', { n: i }) + ', ' + (n ? X('best', { n: n }) : X('none'))); v.appendChild(starRow(C.stars(n))); l.appendChild(v); })('v' + i, i); s.appendChild(l);
            b = button('plain wide1', X('book'), function () { book(home); }); b.id = 'book'; s.appendChild(b);
        }, 'home');
    }
    function book(back) { page('book', function (s) { headRow(s, X('book'), back); s.appendChild(el('p', 'sub', X('bookSay'))); PAGES.forEach(function (p) { var met = kept.met[p.id], d = el('div', 'page' + (met ? '' : ' shut')); d.appendChild(el('b', '', X('n_' + p.k))); d.appendChild(el('p', '', met ? X('f_' + p.k) : X('locked'))); if (met) d.appendChild(el('small', '', X('source') + ': ' + p.source)); s.appendChild(d); }); s.appendChild(el('p', 'fine', X('model'))); }); }
    function pause() { if (!g || sheet) return; run(false); save(); page('pause', function (s) { s.appendChild(el('h1', '', X('pause'))); s.appendChild(el('p', 'sub', nameOf(g.key) + ' · ' + X('day', { n: Math.min(g.day + 1, C.DAYS), all: C.DAYS }))); var b = button('cta', X('go'), shut); b.id = 'go'; s.appendChild(b); s.appendChild(button('plain wide1', X('book'), function () { book(function () { sheet = ''; pause(); }); })); var two = el('div', 'two'), r = button('plain', X('again'), function () { ask('restart', function () { var key = g.key; if (live) { live = false; G9K.roundEnd(); } g = C.fresh(key); save(true); begin(key, g); }, function () { sheet = ''; pause(); }); }); r.id = 'restart'; two.appendChild(r); two.appendChild(button('plain', X('back'), home)); s.appendChild(two); }); }

    // ─── Thao tác ────────────────────────────────────────────────────────────
    cv.addEventListener('pointermove', function (e) { over = e.pointerType === 'touch' ? -1 : cellAt(e.clientX, e.clientY); cursor = -1; }); cv.addEventListener('pointerleave', function () { over = -1; });
    var down = null; cv.addEventListener('pointerdown', function (e) { down = [e.clientX, e.clientY]; }); cv.addEventListener('pointerup', function (e) { if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 14) tap(cellAt(e.clientX, e.clientY)); down = null; });
    $('bRun').onclick = function () { FX.sound('tap'); if (!running && !look.houses) return chip(); run(!running); }; $('bFast').onclick = function () { fast = !fast; FX.sound('tap'); hud(); }; $('bView').onclick = function () { view = VIEWS[(VIEWS.indexOf(view) + 1) % VIEWS.length]; FX.sound('tap'); dirty = true; hud(); say(view === 'air' ? X('v_air') + ': ' + X('clean') + ' / ' + X('dirty') : view === 'cool' ? X('v_cool') + ': ' + X('cool') + ' / ' + X('hot') : view === 'car' ? X('v_car') + ': ' + X('few') + ' / ' + X('many') : '', 4); if (!view) chip(); };
    $('bPause').appendChild(icon('pause')); $('bPause').setAttribute('aria-label', X('pause')); $('bPause').onclick = pause; FX.soundButton($('soundSlot'));
    addEventListener('keydown', function (e) {
        if (!g) return; if (e.key === 'Escape') { if (sheet === 'pause') shut(); else if (open >= 0) closeAbout(); else if (!sheet) pause(); return; } if (sheet || e.target.closest && e.target.closest('button')) return; var n = '123456'.indexOf(e.key); if (e.key.length === 1 && n >= 0) { item = C.ITEMS[n]; hud(); return; }
        var m = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (m) { e.preventDefault(); if (V.wide) m = [m[1], m[0]]; if (cursor < 0) cursor = C.mapOf(g.key).gate; var x = Math.max(0, Math.min(C.COLS - 1, cursor % C.COLS + m[0])), y = Math.max(0, Math.min(C.ROWS - 1, Math.floor(cursor / C.COLS) + m[1])); cursor = y * C.COLS + x; over = -1; closeAbout(); } else if ((e.key === ' ' || e.key === 'Enter') && cursor >= 0) { e.preventDefault(); tap(cursor); }
    });
    addEventListener('resize', function () { layout(); if (g) { tray(); hud(); layout(); } }); document.addEventListener('visibilitychange', function () { if (document.hidden) { if (running) run(false); save(); } });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (g) layout(); });

    document.title = X('title'); look = C.look(demo); layout(); home(); requestAnimationFrame(frame); G9K.ready();
    /** Cho bài kiểm và máy chụp ảnh. */
    window.VillageNow = { game: function () { return g; }, look: function () { return look; }, keep: function () { return kept; }, where: where, tap: tap, item: function (k) { item = k; hud(); }, begin: begin, run: run, pass: function (n) { while (n-- && g.day < C.DAYS) dayGone(); }, home: home, show: function (v) { view = v; dirty = true; hud(); }, size: function () { return V.T; }, refresh: refresh };
}); });
