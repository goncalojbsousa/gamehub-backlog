/** Chip Lai Giống Lúa · screens, the season on the canvas, crossing, rounds (docs/nghiep-vu/123-chip-lai-giong-lua.md). Game9K's own code. */
// The player's save comes first (docs/nghiep-vu/100-ban-luu-toan-cuc.md): opened again, the fields are where they left them.
G9K.load({ old: 'g9k_rice_breeder_v1', progress: RiceBreeder.reached, round: ['now'], show: RiceBreeder.label }).then(function (saved) {
    'use strict';
    var C = RiceBreeder, X = BreederText, A = BreederArt, N = GameNotes, S = Sheet, el = S.el, put = S.put, button = S.button;
    var NOTES = Object.keys(N.found), still = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches), RUN = still ? 0.9 : 4.4;
    function $(id) { return document.getElementById(id); }
    function tx(p) { return T(p[0], p[1]); }
    function html(tag, cls, s) { var e = el(tag, cls); e.innerHTML = s; return e; }
    function today() { return C.dayOf(Date.now()); }
    var BOOK = S.ico('<path d="M4 5q4-2 8 1 4-3 8-1v14q-4-2-8 1-4-3-8-1zM12 6v14"/>'), CROSS = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M8 6q0 16 16 18t16 18M40 6q0 16-16 18T8 42" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M14 14h20M14 34h20" stroke="#ffd34d" stroke-width="4.500" stroke-linecap="round"/></svg>', SACK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 8q-4 5-3 10 1 4 5 4h8q4 0 5-4 1-5-3-10zM7 7q-2-3 0-5l5 1 5-1q2 2 0 5z" fill="#ffd34d"/></svg>';

    // ─── What is kept ───
    var kept = C.clean(saved, NOTES, today()), g = null, inRound = false, waiting = false, replay = false;
    function save(restart) { if (g && !g.done && !replay) kept.now = C.pack(g); G9K.save(kept, { restart: restart === true }); }
    function half() { return C.resume(kept.now, today()); }
    function learn(id) { if (kept.met.indexOf(id) < 0) { kept.met.push(id); fresh.push(id); } if (G9K.learn) G9K.learn(id); }
    var fresh = [];
    /** A run opened again from the save becomes a round with the first thing the player does in it, not with the page. */
    function begin() { if (waiting) { waiting = false; inRound = true; G9K.roundStart(); } }

    // ─── The canvas ───
    var scene = A.Scene($('land')), mode = 'home', at = 0, u = null, shot = null, last = 0, seenAt = 0, view = 0;
    function look() {
        if (!g) return [['flash', 1], ['fair', 1], ['fair', 1]].map(function (f, i) { return { kind: 'fair', days: 0, fit: 1, early: false, rest: false, on: false, grow: i }; });
        if (shot) return shot;
        var w = C.now(g); return g.plan.map(function (q, p) { return { kind: w[p].kind, days: w[p].days, fit: 1, early: q.early, rest: q.line < 0, on: p === at && mode === 'plan' }; });
    }
    var slow = 0, light = false;
    function frame(ms) {
        requestAnimationFrame(frame); var t = ms / 1000, dt = Math.min(0.1, t - last); last = t; if (document.hidden) return;
        if (!light && dt > 0.034 && ++slow === 30) { light = true; scene.soften(); resize(); } // a slow phone draws at one dot per pixel
        if (mode === 'run') { u += dt / RUN; if (u >= 1) { u = 1; scene.draw(look(), u, t); harvested(); return; } if (light && t - seenAt < 0.03) return; }
        else if (t - seenAt < (still ? 0.5 : light ? 0.125 : 0.045)) return; // standing plants only sway: a few drawings a second are enough
        seenAt = t; scene.draw(look(), mode === 'home' ? 0.93 : u, still ? 0 : t);
    }

    // ─── Words for lines ───
    function lineName(l) { return l.real ? X.REAL[l.real] : T('Dòng ', 'Line ') + (l.id - C.FOUNDER.length + 1); }
    function shares(dna) { return C.FOUNDER.map(function (f) { return [f, C.share(dna, f)]; }).filter(function (s) { return s[1] > 0; }).sort(function (a, b) { return b[1] - a[1]; }); }
    function rough(n) { return '~' + Math.round(n / 10) * 10; }
    function baseText(dna, read) { return read ? String(C.base(dna)) : rough(C.base(dna)); }
    function marksOf(dna, known) { var s = ''; C.TRAIT.forEach(function (t) { if (!known[t]) s += '<span class="q" aria-hidden="true">?</span>'; else if (C.has(dna, t)) s += A.sign(t); }); return s; }
    /** Several traits read as one sentence: only the first begins with a capital. */
    function listed(list) { return list.map(function (t, i) { var s = tx(X.TRAIT[t]); return i ? s[0].toLowerCase() + s.slice(1) : s; }).join(', '); }
    function traitWords(dna, known) { return listed(C.TRAIT.filter(function (t) { return known[t] && C.has(dna, t); })) || (C.TRAIT.some(function (t) { return !known[t]; }) ? T('chưa rõ đặc tính', 'traits not known yet') : T('không có dấu nào', 'no sign')); }
    function wname(w) { return tx(X.KIND[w.kind].name).replace('{d}', w.days); }
    function sack(l, fn) { var b = button('sack', '', fn); b.innerHTML = A.bag(shares(l.dna)) + '<b>' + baseText(l.dna, l.read) + '</b><span class="nm"></span><span class="marks">' + marksOf(l.dna, l.known) + '</span>' + (l.many ? '' : '<span class="one">' + T('1 bao', '1 bag') + '</span>'); b.querySelector('.nm').textContent = lineName(l); b.setAttribute('data-line', l.id); b.setAttribute('aria-label', lineName(l) + ', ' + T('nền ', 'base ') + baseText(l.dna, l.read) + ', ' + traitWords(l.dna, l.known) + (l.many ? '' : T(', đủ một ruộng', ', enough for one field'))); return b; }
    function inOrder() { return g.lines.slice().sort(function (a, b) { return (a.real ? 1 : 0) - (b.real ? 1 : 0) || (a.real ? a.id - b.id : b.id - a.id); }); }

    // ─── Choosing for the season ───
    function hud() { years($('hist'), 9); $('hist').hidden = !g.got.length; $('total').innerHTML = SACK + ' ' + num(g.total); $('season').textContent = g.ref.mode === 'long' ? T('Mùa ', 'Season ') + (g.s + 1) + ' · ' + T('kho ', 'store ') + num(Math.max(0, g.store)) : T('Mùa ', 'Season ') + (g.s + 1) + '/' + C.SEASONS; }
    function cards() {
        var box = $('cards'), w = C.now(g), nx = C.last(g) ? null : C.weather(g, g.s + 1); box.textContent = '';
        g.plan.forEach(function (q, p) {
            var l = q.line < 0 ? null : C.line(g, q.line), d = el('div', 'plot' + (p === at ? ' on' : '')), b = button('pick', '', function () { at = p; cards(); talk(); }), e = button('early', T('Gieo sớm', 'Sow early'), function () { begin(); C.put(g, p, q.line, !q.early); at = p; save(); cards(); talk(); });
            b.innerHTML = '<span class="sky">' + A.sign(w[p].kind) + '<span></span></span><span class="seed">' + (l ? A.bag(shares(l.dna)) : A.sign('rest')) + '<span><i></i><em></em></span></span>'; b.querySelector('.sky span').textContent = wname(w[p]); b.querySelector('.seed i').textContent = l ? lineName(l) : T('Nghỉ, thả cá', 'Rest, fish'); b.querySelector('.seed em').textContent = l ? baseText(l.dna, l.read) : C.REST; b.querySelector('i').style.fontStyle = 'normal';
            b.setAttribute('aria-pressed', String(p === at)); b.setAttribute('aria-label', tx(X.PLACES[p]) + ': ' + wname(w[p]) + '. ' + (l ? lineName(l) : T('Nghỉ, thả cá', 'Rest, fish'))); e.setAttribute('aria-pressed', String(q.early)); e.setAttribute('aria-label', T('Gieo sớm: ', 'Sow early: ') + tx(X.PLACES[p])); e.disabled = !l;
            put(d, b, e); if (nx) { var n = html('div', 'next', '<span>' + T('Mùa sau', 'Next') + '</span>' + A.sign(nx[p].kind)); n.setAttribute('role', 'img'); n.setAttribute('aria-label', T('Mùa sau: ', 'Next season: ') + wname(nx[p])); d.appendChild(n); } box.appendChild(d);
        });
    }
    function shelf() {
        var box = $('shelf'); box.classList.remove('rest'); var x = box.scrollLeft, y = box.scrollTop; box.textContent = ''; var c = button('sack crossing' + (kept.plays <= 1 && g.s === 1 && g.crosses === C.CROSSES ? ' call' : ''), '', crossPage); c.id = 'bCross'; c.innerHTML = CROSS + '<b>' + T('Lai giống', 'Cross') + '</b><small>' + T('còn ', '') + g.crosses + T(' lượt', ' left') + '</small>'; c.disabled = !g.crosses; if (!g.crosses) c.style.opacity = 0.55; box.appendChild(c);
        inOrder().forEach(function (l) { var b = sack(l, function () { plant(l.id); }); if (g.plan[at].line === l.id) b.classList.add('used'); box.appendChild(b); });
        var r = button('sack fish' + (g.plan[at].line < 0 ? ' used' : ''), '', function () { plant(-1); }); r.innerHTML = A.sign('rest') + '<b>' + C.REST + '</b><span class="nm">' + T('Nghỉ, thả cá', 'Rest, fish') + '</span>'; box.appendChild(r); box.scrollLeft = x; box.scrollTop = y;
    }
    function talk(text) { var w = C.now(g)[at], first = kept.plays <= 1 && g.s < X.GUIDE.length && !text; $('say').textContent = text || (first && (g.s === 0 || at === 0) ? tx(X.GUIDE[g.s]) : tx(X.PLACES[at]) + ': ' + tx(X.KIND[w.kind].say).replace('{d}', w.days)); }
    function plan() { mode = 'plan'; shot = null; u = null; hud(); cards(); shelf(); talk(); var b = $('bGo'); b.disabled = false; b.textContent = T('Gieo mùa ', 'Sow season ') + (g.s + 1); b.onclick = sow; if (coach && g.s === 2 && !g.made) coach.wait('look-ahead', 14, hintOf('look-ahead')); }
    function plant(id) {
        begin(); if (coach) coach.still(); FX.sound('drop'); var moved = C.put(g, at, id, id >= 0 && g.plan[at].early), p = scene.spot(at), o = $('land').getBoundingClientRect(); FX.burst(o.left + p.x, o.top + p.y + 20, id < 0 ? '#7fd0ee' : '#8fd14a', 10); save(); cards(); shelf();
        if (moved >= 0) talk(T('Dòng này mới có một bao, nên chuyển sang ruộng đang sáng.', 'This line has one bag, so it moved to the bright field.')); else if (at < C.PLOTS - 1) { at++; cards(); shelf(); talk(); } else talk();
    }

    // ─── The season runs ───
    var result = null;
    function sow() {
        if (mode !== 'plan') return; begin(); if (coach) { coach.hide(); coach.still(); } FX.sound('drop'); var plan0 = g.plan.map(function (q) { return { line: q.line < 0 ? null : C.line(g, q.line) }; }); result = C.sow(g); if (!result) return; result.lines = plan0.map(function (q) { return q.line; }); teach(result); if (g.done) kept.now = null; save();
        shot = result.fields.map(function (f) { return { kind: f.w.kind, days: f.w.days, fit: Math.min(1, f.factor / (f.early ? 0.88 : 1)), early: f.early, rest: f.line < 0, on: false }; }); u = 0; mode = 'run'; at = 0; $('cards').classList.add('busy'); $('shelf').classList.add('rest'); $('bGo').disabled = true; $('bGo').textContent = T('Lúa đang lên…', 'The rice is growing…'); $('say').textContent = tx([['Mỗi ruộng gặp thời tiết của mình.', 'Each field meets its own weather.']][0]);
        [].forEach.call(document.querySelectorAll('.plot button, #shelf button'), function (b) { b.disabled = true; }); [].forEach.call(document.querySelectorAll('.plot.on'), function (b) { b.classList.remove('on'); });
    }
    function reason(f, l) {
        var k = f.w.kind, key = !l ? 'rest' : k === 'fair' ? 'fair' : k === 'flash' ? C.has(l.dna, 'sub') ? f.w.days > 14 ? 'flashLong' : 'flashYes' : 'flashNo' : k === 'still' ? C.has(l.dna, 'sub') ? 'stillSub' : 'stillNo' : k === 'saltE' ? C.has(l.dna, 'salt') ? 'saltEYes' : 'saltENo' : k === 'saltL' ? f.early ? 'saltLYes' : C.has(l.dna, 'salt') ? 'saltLSalt' : 'saltLNo' : C.has(l.dna, 'dry') ? 'dryYes' : 'dryNo';
        return { key: key, text: tx(X.AFTER[key]).replace('{d}', f.w.days) };
    }
    var LEARN = { flashYes: 'sub1', flashLong: 'two-weeks', stillSub: 'still-water', saltEYes: 'saltol', saltLSalt: 'two-ages', saltLYes: 'sow-early', dryYes: 'dry-12', rest: 'rest-fish' }, SLIP = { flashNo: 'match-sign', saltENo: 'match-sign', dryNo: 'match-sign', stillSub: 'still-tip', saltLSalt: 'salt-time', saltLNo: 'salt-time' };
    function teach(r) { r.fields.forEach(function (f, p) { var l = r.lines[p], k = reason(f, l).key; if (LEARN[k]) learn(LEARN[k]); if (k === 'fair' && C.has(l.dna, 'sub')) learn('no-cost'); if (l && l.real === 'A') learn('as996'); }); }
    function harvested() {
        mode = 'done'; var o = $('land').getBoundingClientRect(), box = $('cards'), good = 0; box.textContent = ''; box.classList.remove('busy');
        result.fields.forEach(function (f, p) {
            var l = result.lines[p], why = reason(f, l), poor = l && f.factor < 0.7, s = scene.spot(p), d = html('div', 'plot done' + (poor ? ' poor' : ''), '<div class="pick"><span class="sky">' + A.sign(l ? f.w.kind : 'rest') + '<b class="gain">+' + f.crop + '</b></span><p class="why"></p></div>'); d.querySelector('.why').textContent = why.text; d.style.animationDelay = p * 90 + 'ms'; if (!poor) good++; box.appendChild(d); FX.burst(o.left + s.x, o.top + s.y, poor ? '#c79a5a' : '#f7c84a', poor ? 6 : 16); FX.float(o.left + s.x, o.top + s.y, '+' + f.crop, '#ffe08a', 26);
        });
        FX.sound(good >= 2 ? 'good' : 'bad'); hudAfter(); var t = T('Mùa này được ', 'This season: ') + num(result.sum) + T(' giạ', ' baskets'); if (result.ate) t += T(', làng ăn ', ', the village ate ') + num(result.ate); $('say').textContent = t + '.'; var b = $('bGo'); b.disabled = false; b.textContent = g.done ? T('Xem cả vụ', 'See the whole run') : T('Mùa tiếp theo', 'Next season'); b.onclick = function () { FX.sound('tap'); if (g.done) finish(); else plan(); }; b.focus({ preventScroll: true });
        var slip = null; result.fields.forEach(function (f, p) { var k = SLIP[reason(f, result.lines[p]).key]; if (k && !slip && couldHelp(f)) slip = k; }); if (coach) { if (slip) coach.miss(slip, hintOf(slip)); else coach.good(); }
        if (g.ref.mode !== 'long' ? !g.done : g.store > 0) C.now(g);
    }
    /** A bar for each of the last n seasons. Eight is the most that fits a 320 px page with three-digit harvests. */
    function years(box, n) { box.textContent = ''; var list = g.got.slice(-n), big = Math.max.apply(null, list.concat(1)); list.forEach(function (v) { var d = el('div', '', String(v)); d.style.height = Math.max(24, v / big * 100) + '%'; box.appendChild(d); }); box.setAttribute('role', 'img'); box.setAttribute('aria-label', T('Từng mùa: ', 'Each season: ') + g.got.join(', ')); return box; }
    function hudAfter() { years($('hist'), 9); $('hist').hidden = false; $('total').innerHTML = SACK + ' ' + num(g.total); if (g.ref.mode === 'long') $('season').textContent = T('Mùa ', 'Season ') + g.got.length + ' · ' + T('kho ', 'store ') + num(Math.max(0, g.store)); }
    /** Chip only speaks up when some other choice on the shelf would have been clearly better. */
    function couldHelp(f) { return Math.max(C.REST, Math.max.apply(null, g.lines.map(function (l) { return Math.max(C.crop(l.dna, f.w, false), C.crop(l.dna, f.w, true)); }))) > f.crop + 6; }

    // ─── Crossing ───
    var pick = [null, null];
    function crossPage() {
        if (mode !== 'plan' || !g.crosses) return; if (coach) { coach.hide(); coach.still(); } pick = pick.map(function (id) { return id !== null && C.line(g, id) ? id : null; }); drawCross();
    }
    function close() { S.close(); if (g) { cards(); shelf(); talk(); } }
    function drawCross() {
        var b = S.open('wide'); S.head(b, T('Lai hai giống', 'Cross two lines'), close); var row = el('div', 'pair'), turn = pick[0] === null ? 0 : 1;
        [0, 1].forEach(function (i) { var s = el('div', 'slot' + (i === turn && pick[1] === null ? ' on' : '')), l = pick[i] === null ? null : C.line(g, pick[i]); if (l) { var k = sack(l, function () { pick[i] = null; drawCross(); }); k.setAttribute('aria-label', T('Bỏ ', 'Take away ') + lineName(l)); s.appendChild(k); } else s.appendChild(el('span', '', i ? T('Chọn cây mẹ', 'Choose the mother') : T('Chọn cây bố', 'Choose the father'))); row.appendChild(s); if (!i) row.appendChild(el('span', 'times', '×')); });
        var ready = pick[0] !== null && pick[1] !== null, same = ready && C.line(g, pick[0]).dna === C.line(g, pick[1]).dna, go = button('cta', T('Lai', 'Cross them'), function () { begin(); var p = C.cross(g, pick[0], pick[1]); if (!p) return; learn('by-eye'); var a = C.line(g, pick[0]), c = C.line(g, pick[1]); if ((a.from && a.from.indexOf(c.id) >= 0) || (c.from && c.from.indexOf(a.id) >= 0)) learn('backcross'); save(); FX.sound('good'); chosen = -1; kidsPage(); }); go.id = 'bMix'; go.disabled = !ready || same;
        put(b, row, el('p', 'sub', same ? T('Hai bên giống hệt nhau thì cây con cũng y như vậy.', 'Two sides that are the same give young plants that are the same.') : ready ? T('Tám cây con, mỗi chỗ khác nhau thì bốn cây theo bố, bốn cây theo mẹ.', 'Eight young plants. Wherever the parents differ, four take after each side.') : T('Một bên có dấu cần tìm, một bên nền cao là cách bắt đầu tốt.', 'One side with the sign you need and one with a high base is a good start.')), go);
        var list = el('div', 'choose'); inOrder().forEach(function (l) { var k = sack(l, function () { var i = pick.indexOf(l.id); if (i >= 0) pick[i] = null; else if (pick[0] === null) pick[0] = l.id; else pick[1] = l.id; drawCross(); }); k.setAttribute('aria-pressed', String(pick.indexOf(l.id) >= 0)); list.appendChild(k); }); put(b, list);
    }
    var chosen = -1;
    function sprout(dna) { var h = Math.max(0, Math.min(1, (C.base(dna) - 36) / 34)), top = 32 - 30 * h, n = 2 + Math.round(h * 2), s = ''; for (var i = 0; i < n; i++) { var k = (i + 1) * 5 - 1; s += '<path d="M26 47q' + -k * 0.4 + ' ' + -(47 - top) * 0.7 + ' ' + -k + ' ' + -(47 - top - i * 4) + 'M26 47q' + k * 0.4 + ' ' + -(47 - top) * 0.75 + ' ' + (k + 1) + ' ' + -(45 - top - i * 5) + '"/>'; } return '<svg class="sprout" viewBox="0 0 52 54" aria-hidden="true"><g fill="none" stroke="#3f9b45" stroke-width="3.600" stroke-linecap="round">' + s + '</g><path d="M9 44h34l-4 9H13z" fill="#b5482a"/><path d="M7 42h38v5H7z" fill="#d1633f"/></svg>'; }
    function kidsPage() {
        var p = g.pair, all = { sub: 1, salt: 1, dry: 1 }, known = p.read ? all : p.sure, b = S.open('wide'); S.head(b, T('Tám cây con', 'Eight young plants'), function () { drop(-1); }); b.querySelector('.head .round').setAttribute('aria-label', T('Không giữ cây nào', 'Keep none'));
        put(b, el('p', 'sub', p.read ? T('Đã xem DNA. Chọn một cây để giữ làm giống.', 'The DNA is read. Choose one plant to keep.') : T('Nhìn cây thì đoán được nền, chưa biết có dấu nào.', 'Looking tells you about the base, not about the signs.')));
        var grid = el('div', 'kids'); p.kids.forEach(function (dna, i) { var k = button('kid', '', function () { chosen = i; kidsPage(); }); k.innerHTML = sprout(dna) + '<b>' + baseText(dna, p.read) + '</b><span class="marks">' + marksOf(dna, known) + '</span>' + (p.read ? A.genome(dna) : ''); k.setAttribute('aria-pressed', String(chosen === i)); k.setAttribute('aria-label', T('Cây ', 'Plant ') + (i + 1) + ', ' + T('nền ', 'base ') + baseText(dna, p.read) + ', ' + traitWords(dna, known)); grid.appendChild(k); }); b.appendChild(grid);
        var info = el('div', 'look'); if (chosen < 0) info.appendChild(el('p', '', p.read ? T('Mỗi thanh là một nhiễm sắc thể, lúa có 12 loại. Màu cho biết đoạn đó đến từ giống nào.', 'Each bar is one of the 12 kinds of rice chromosome. The colour shows which variety a piece came from.') : T('Chạm một cây để xem kỹ hơn.', 'Tap a plant for a closer look.')));
        else { var dna = p.kids[chosen]; if (p.read) { info.innerHTML = A.genome(dna, C.TRAIT.filter(function (t) { return C.has(dna, t); }).map(function (t) { return { at: C.TRAITS[t].at, tint: A.TINT[t] }; })); var key = el('div', 'key'); shares(dna).forEach(function (s) { key.appendChild(html('span', '', '<i style="background:' + A.HUE[s[0]] + '"></i>' + X.REAL[s[0]] + ' ' + Math.round(s[1] * 100) + '%')); }); info.appendChild(key); } info.appendChild(el('p', '', T('Nền ', 'Base ') + baseText(dna, p.read) + '. ' + traitWords(dna, known).replace(/^./, function (c) { return c.toUpperCase(); }) + '.')); }
        b.appendChild(info); var two = el('div', 'two'), read = button('plain', p.read ? T('Đã xem DNA', 'DNA read') : T('Xem DNA', 'Read the DNA'), function () { if (C.readDna(g)) { learn('marker'); save(); FX.sound('win'); kidsPage(); } }), none = button('plain', T('Không giữ cây nào', 'Keep none'), function () { drop(-1); }); read.id = 'bRead'; read.disabled = p.read || !g.kits; if (!p.read) read.appendChild(el('small', '', g.kits ? T('còn ', '') + g.kits + T(' bộ', ' kits left') : T('mùa sau có thêm', 'one more next season'))); if (read.disabled) read.style.opacity = 0.55; put(two, read, none);
        var go = button('cta', chosen < 0 ? T('Chọn một cây', 'Choose a plant') : T('Giữ cây này', 'Keep this one'), function () { drop(chosen); }); go.id = 'bKeep'; go.disabled = chosen < 0; if (chosen < 0) go.style.opacity = 0.6; if (p.read) put(b, go, two); else put(b, two, go);
    }
    function drop(i) {
        var l = C.keep(g, i); pick = [null, null]; if (l) { real(l); pick = [l.id, null]; C.put(g, at, l.id, false); FX.sound('win'); } save(); close(); if (l) { talk(lineName(l) + T(' đã gieo vào ruộng đang sáng. Mới có một bao, sau mùa này sẽ đủ cho cả ba ruộng.', ' is on the bright field. One bag now; after this season there is seed for all three.')); if (l.real === null && C.base(l.dna) < 50 && coach && C.TRAIT.some(function (t) { return l.known[t] && C.has(l.dna, t); })) coach.wait('cross-back', 6, hintOf('cross-back')); }
    }
    /** Lines that are close to ones breeders really made. */
    function real(l) { var n = C.TRAIT.filter(function (t) { return C.has(l.dna, t); }); if (!l.read) return; if (n.length > 1) learn('pyramid'); if (n.length === 1 && C.share(l.dna, 'A') >= 0.7) { if (n[0] === 'sub') learn('om351'); if (n[0] === 'salt') learn('as996-saltol'); } }

    // ─── Chip helps after slips (../chip-coach.js) ───
    var coach = window.ChipCoach ? ChipCoach({ game: 'rice-breeder', notes: N.tips, slot: $('coach'), quiet: function () { return !g || S.isOpen() || document.hidden || mode === 'run'; }, onBook: function () { book('tips', close); } }) : null;
    function hintOf(k) { return { note: k, say: function () { return tx(X.HINTS[k]); } }; }

    // ─── Runs ───
    function screen(name) { $('farm').classList.toggle('at-home', name === 'home'); $('home').hidden = name !== 'home'; $('top').hidden = $('cards').hidden = $('tray').hidden = name === 'home'; resize(); }
    /** At home the menu covers the foot of the picture on a phone, so the fields stand above it. */
    function resize() { var m = document.querySelector('.menu'), a = $('land').getBoundingClientRect(), b = m && !$('home').hidden ? m.getBoundingClientRect() : null; scene.size(!b ? 0 : b.width > a.width * 0.6 ? Math.max(0, a.bottom - b.top + 16) : a.height * 0.03); }
    function leave() { view++; if (coach) { coach.hide(); coach.still(); } if (inRound) { inRound = false; G9K.roundEnd(); } waiting = false; }
    function open(run) { g = run; at = 0; pick = [null, null]; fresh = []; replay = g.ref.mode === 'day' && kept.day.n === g.ref.n; waiting = true; S.close(); screen('farm'); if (g.pair) { mode = 'plan'; plan(); chosen = -1; kidsPage(); } else plan(); }
    function play(ref) { leave(); kept.plays++; open(C.create(ref, kept.plays === 1 ? C.FIRST : Math.floor(Math.random() * 4294967295))); save(); begin(); FX.sound('horn'); }
    function finish() {
        var m = g.ref.mode, record = m === 'long' ? g.total > kept.long : m === 'eight' ? g.total > kept.best : false, news = fresh.slice(); learn('three-ways'); inRound = false; kept.sum += g.total; kept.now = null; if (m === 'eight') kept.best = Math.max(kept.best, g.total); if (m === 'long') { kept.long = Math.max(kept.long, g.total); kept.far = Math.max(kept.far, g.got.length); } if (m === 'day' && !replay) kept.day = { n: g.ref.n, score: g.total, got: g.got.slice() };
        // One table, one kind of score: only eight seasons (what "Start" and a challenge open) sends its baskets. The day and the endless mode keep their own best in the save.
        if (m === 'eight') G9K.roundEnd(g.total); else G9K.roundEnd(); save(); if (coach) coach.hide(); if (record || m === 'day') FX.confetti(); FX.sound('win'); endPage(record, news);
    }
    function endPage(record, news) {
        var m = g.ref.mode, b = S.open('end'), face = el('div', 'chipBox'), top = g.lines.filter(function (l) { return !l.real; }).sort(function (x, y) { return C.base(y.dna) + 12 * count(y) - C.base(x.dna) - 12 * count(x); })[0], mine = view;
        function count(l) { return C.TRAIT.filter(function (t) { return C.has(l.dna, t); }).length; }
        put(b, el('h1', '', m === 'long' ? T('Đi được ', 'You went ') + g.got.length + T(' mùa', ' seasons') : T('Tám mùa đã xong!', 'Eight seasons done!')), el('b', 'big', num(g.total)), el('p', 'sub', T('giạ lúa', 'baskets of rice') + (replay ? ' · ' + T('chơi lại cho vui, không tính', 'a replay, not counted') : m === 'long' ? ' · ' + T('kỷ lục riêng ', 'your own best ') + num(kept.long) : m === 'day' ? ' · ' + T('đề hôm nay', 'today’s fields') : m === 'eight' ? ' · ' + T('kỷ lục ', 'best ') + num(kept.best) : '')));
        b.appendChild(years(el('div', 'years'), 8));
        if (top) { var t = html('div', 'best', A.bag(shares(top.dna)) + '<div class="in"></div>'), box = t.querySelector('.in'); put(box, el('b', '', T('Dòng tốt nhất: nền ', 'Best line: base ') + C.base(top.dna)), html('div', '', A.genome(top.dna)), el('span', '', listed(C.TRAIT.filter(function (q) { return C.has(top.dna, q); })) || T('không có dấu nào', 'no sign'))); b.appendChild(t); }
        b.appendChild(face); Chip(function () { return mine === view && face.isConnected; }, 'result', { el: face, score: g.total, won: record || undefined, best: null, isRecord: record, say: function () { return tx(X.SAY[record ? 'record' : m === 'long' ? 'long' : 'good']); } });
        var cta = m === 'day' ? button('cta', T('Chép kết quả gửi bạn', 'Copy the result'), function () { copy(cta); }) : button('cta', T('Chơi lượt nữa', 'Play again'), function () { play({ mode: m }); }), two = el('div', 'two'); put(two, button('plain', tx(X.BOOK) + (news.length ? ' · +' + news.length : ''), function () { book('found', function () { endPage(record, news); }); }), button('plain', T('Về nhà', 'Home'), home)); put(b, cta, two); cta.focus({ preventScroll: true });
    }
    /** Only the date, the score and each season's harvest: nothing about the player. */
    function dayLine() { var d = new Date(kept.day.n * 86400000), top = Math.max.apply(null, kept.day.got.concat(1)); return tx(X.TITLE) + ' · ' + d.getUTCDate() + '/' + (d.getUTCMonth() + 1) + ' · ' + num(kept.day.score) + T(' giạ', ' baskets') + '\n' + kept.day.got.map(function (n) { return '▁▂▃▄▅▆▇█'[Math.min(7, Math.floor(n / top * 7.99))]; }).join(''); }
    function copy(b) { var text = dayLine(); function done() { b.textContent = T('Đã chép, dán cho bạn xem nhé', 'Copied. Paste it to a friend'); } function byHand() { var t = el('textarea'); t.value = text; t.readOnly = true; t.className = 'copied'; b.parentNode.insertBefore(t, b); t.focus(); t.select(); try { if (document.execCommand('copy')) done(); } catch (e) { /* the text stays selected */ } } if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, byHand); else byHand(); }

    // ─── Pages ───
    function book(tab, back) {
        var b = S.open('wide'); S.head(b, tx(X.BOOK) + ' · ' + kept.met.length + '/' + NOTES.length, back); var seg = el('div', 'seg'); [['found', T('Điều đã gặp', 'What you met')], ['tips', T('Chip mách', 'From Chip')]].forEach(function (t) { var s = button('', t[1], function () { book(t[0], back); }); s.setAttribute('aria-pressed', String(t[0] === tab)); seg.appendChild(s); }); b.appendChild(seg);
        if (tab === 'tips') { if (coach) { coach.list(b); if (!coach.noted().length) b.appendChild(el('p', 'sub', T('Khi vài mùa chưa như ý, Chip sẽ mách một cách nghĩ và ghi lại ở đây.', 'When a few seasons do not go well, Chip shares a way to think and keeps it here.'))); b.appendChild(coach.toggle('plain wide')); } return; }
        NOTES.forEach(function (id) { var on = kept.met.indexOf(id) >= 0, e = el('div', 'entry' + (on ? '' : ' dark')); if (on) { e.setAttribute('data-note', id); put(e, el('b', '', tx(N.found[id].title)), el('p', '', tx(N.found[id].text))); } else e.appendChild(el('p', '', T('Trang này mở khi bạn gặp nó trên ruộng', 'This page opens when you meet it in the fields'))); b.appendChild(e); });
        b.appendChild(el('p', 'fine', T('Tên giống và đoạn DNA là có thật. Số giạ và số nền là luật của game, không phải số khảo nghiệm.', 'The varieties and pieces of DNA are real. Baskets and base numbers are rules of this game, not trial results.')));
    }
    function options() {
        var b = S.open('opts'); S.head(b, T('Tuỳ chọn', 'Options'), S.close); if (coach) b.appendChild(coach.toggle('plain wide')); if (kept.now || kept.met.length) b.appendChild(button('plain wide b-restart', T('Chơi lại từ đầu', 'Start over'), sure)); if (G9K.canRestore()) b.appendChild(button('plain wide b-restore', T('Mở lại bản trước đó', 'Go back to the earlier save'), function () { G9K.restore().then(function (old) { if (old) kept = C.clean(old, NOTES, today()); home(); }); }));
    }
    function sure() { var b = S.open('opts'); S.head(b, T('Chơi lại từ đầu?', 'Start over?'), options); put(b, el('p', 'sub', T('Lượt đang dở và sổ giống lúa về lúc đầu. Kỷ lục vẫn còn. Đổi ý thì mở lại được bản này.', 'The run half way and the notebook go back to the start. Your records stay. If you change your mind, you can open this save again.')), button('cta', T('Giữ như cũ', 'Keep it as it is'), S.close), button('plain wide x-restart', T('Chơi lại từ đầu', 'Start over'), function () { kept = C.again(kept); g = null; save(true); home(); })); }
    function home() {
        leave(); g = null; shot = null; u = null; mode = 'home'; S.close(); screen('home'); var h = $('home'), r = half(), done = kept.day.n === today(), name = el('div', 'name'), menu = el('div', 'menu'); h.textContent = ''; put(name, el('h1', '', tx(X.TITLE)), el('p', '', tx(X.SUB)));
        var cta = button('cta', r ? T('Chơi tiếp', 'Keep going') : T('Bắt đầu', 'Start'), function () { var o = half(); if (o) open(o); else play({ mode: 'eight' }); }); cta.appendChild(el('small', '', r ? tx(X[r.ref.mode.toUpperCase()]) + ' · ' + T('mùa ', 'season ') + (r.s + 1) : kept.best ? tx(X.EIGHT) + ' · ' + T('kỷ lục ', 'best ') + num(kept.best) : tx(X.EIGHT_SUB)));
        var a = el('div', 'two'), c = el('div', 'two'); function item(id, title, sub, fn) { var b = button('plain', tx(title), fn); b.id = id; if (sub) b.appendChild(el('small', '', sub)); return b; }
        put(a, item('bDay', X.DAY, done ? num(kept.day.score) + T(' giạ', ' baskets') : tx(X.DAY_SUB), function () { play({ mode: 'day', n: today() }); }), item('bLong', X.LONG, kept.long ? T('kỷ lục ', 'best ') + num(kept.long) : tx(X.LONG_SUB), function () { play({ mode: 'long' }); }));
        put(c, item('bNotes', X.BOOK, kept.met.length + '/' + NOTES.length + T(' trang', ' pages'), function () { book('found', S.close); }), r ? item('bFresh', ['Lượt mới', 'New run'], tx(X.EIGHT), function () { play({ mode: 'eight' }); }) : item('bOptions', ['Tuỳ chọn', 'Options'], '', options)); var img = el('img', 'chipHere'); img.src = 'chip.svg'; img.alt = ''; put(menu, img, cta, a, c); if (r) menu.appendChild(button('plain wide', T('Tuỳ chọn', 'Options'), options)); put(h, name, menu); resize();
    }

    document.title = tx(X.TITLE); $('bHome').innerHTML = S.ICON.home; $('bHome').setAttribute('aria-label', T('Về nhà', 'Home')); $('bHome').onclick = function () { FX.sound('tap'); home(); }; $('bBook').innerHTML = BOOK; $('bBook').setAttribute('aria-label', tx(X.BOOK)); $('bBook').onclick = function () { FX.sound('tap'); if (mode !== 'run') book('found', mode === 'plan' ? close : S.close); }; FX.soundButton($('soundSlot'));
    addEventListener('resize', resize); if (window.ResizeObserver) new ResizeObserver(resize).observe($('land').parentNode);
    addEventListener('keydown', function (e) { if (!g || mode !== 'plan' || S.isOpen() || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return; if (e.target.closest && e.target.closest('#shelf')) return; at = (at + (e.key === 'ArrowRight' ? 1 : 2)) % 3; cards(); shelf(); talk(); });
    window.BreederNow = { play: play, open: open, home: home, state: function () { return g; }, mode: function () { return mode; }, kept: function () { return kept; }, coach: coach };
    var r0 = half(); if (r0) open(r0); else home(); requestAnimationFrame(function (n) { last = n / 1000; G9K.ready(); frame(n); });
});
