/** Chip and the Pea Garden · screens, buttons, saving and rounds (docs/nghiep-vu/84-pea-garden.md). Game9K's own code. */
(function () {
    'use strict';
    var P = PeaCore, X = PeaText, A = PeaArt, KEY = 'g9k_pea_garden_v1';
    var still = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    function $(id) { return document.getElementById(id); }
    function tx(p) { return T(p[0], p[1]); }
    function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) put(e, text); return e; }
    /** Gene symbols anywhere in a text get their own font: there a small l has a tail and cannot be read as a capital I. */
    function put(e, text) { e.textContent = ''; X.splitGenes(String(text)).forEach(function (s, i) { if (i % 2) { var g = document.createElement('span'); g.className = 'gene'; g.textContent = s; e.appendChild(g); } else if (s) e.appendChild(document.createTextNode(s)); }); }
    function add(e) { for (var i = 1; i < arguments.length; i++) if (arguments[i]) e.appendChild(arguments[i]); return e; }
    function button(cls, text, fn) { var b = el('button', cls, text); b.type = 'button'; b.onclick = fn; return b; }
    function set(e, v) { if (e.seen !== v) { e.seen = v; put(e, v); } }
    function icon(d) { var s = el('span'); s.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + d + '</svg>'; return s.firstChild; }
    var I = { pause: '<path d="M8 5v14M16 5v14"/>', book: '<path d="M4 5.5c3-1.5 6-1.2 8 .5 2-1.700 5-2 8-.5V19c-3-1.500-6-1.200-8 .5-2-1.700-5-2-8-.5zM12 6v13.500"/>', close: '<path d="M6 6l12 12M18 6L6 18"/>', star: '<path d="M12 3l2.700 5.700 6.300.8-4.600 4.300 1.200 6.200L12 17l-5.600 3 1.200-6.200L3 9.500l6.300-.8z"/>', trellis: '<path d="M6 21V3M12 21V3M18 21V3M4 8h16M4 15h16"/>', soil: '<path d="M12 12V4M12 7c-2-3-5-3-6-2 0 2 3 4 6 3M4 14h16M7 18h.01M12 19h.01M17 18h.01"/>', house: '<path d="M4 20V10l8-6 8 6v10zM12 4v16M4 13h16"/>', field: '<path d="M3 19c4-3 14-3 18 0M5 14v-4M10 13V8M15 13V8M19 14v-4M4 9l1 1 1-1M9 7l1 1 1-1M14 7l1 1 1-1M18 9l1 1 1-1"/>', lock: '<path d="M6 11h12v9H6zM9 11V8a3 3 0 0 1 6 0v3"/>' };
    function short(n) { if (n < 1000) return num(n < 10 && n % 1 ? Math.round(n * 10) / 10 : Math.floor(n)); if (n < 100000) return num(Math.floor(n)); var u = n < 1e6 ? [1e3, T(' nghìn', 'K')] : n < 1e9 ? [1e6, T(' triệu', 'M')] : [1e9, T(' tỉ', 'B')]; return num(Math.floor(n / u[0] * 10) / 10) + u[1]; }

    var state = null, tab = 'garden', placing = null, pair = [null, null], paused = false, inRound = false, last = 0, saveAt = 0, flyAt = 0, howUntil = 0, doneUntil = 0, doneTask = null, toastTimer = 0, cross = null;
    try { state = P.load(localStorage.getItem(KEY) || ''); } catch (e) { state = null; }
    var isNew = !state; state = state || P.fresh();
    function write() { state.at = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* private window: play on */ } }
    function begin() { if (!inRound) { inRound = true; G9K.roundStart(); } }

    // ─── Words for plants ────────────────────────────────────────────────────
    function loci() { return P.season(state).loci; }
    function gene(l, pair2) { var k = X.LOCI[l], n = pair2[0] + pair2[1]; return n === 2 ? k.up + k.up : n === 1 ? k.up + k.low : k.low + k.low; }
    function label(x) { return loci().map(function (l, i) { return x.open.indexOf(l) >= 0 ? X.LOCI[l].up + '?' : gene(l, x.g[i]); }).join(' '); }
    function looksText(look, some) { return loci().map(function (l, i) { return some && !some[i] ? '' : tx(X.LOCI[l][look[i]]); }).filter(Boolean).join(', '); }
    /** The genes that make a difference in this cross; the others are not worth a word. */
    function vary() { var x = P.lineOf(state, cross.a), y = P.lineOf(state, cross.b), v = loci().map(function (l, i) { var all = x.g[i].concat(y.g[i]); return all.indexOf(0) >= 0 && all.indexOf(1) >= 0; }); return v.some(Boolean) ? v : null; }
    function young() { return P.season(state).id === 'seeds' ? T('hạt', 'seeds') : T('cây', 'plants'); }
    function plantLook(x) { var o = {}; loci().forEach(function (l, i) { o[l] = P.look(x.g[i], l); }); return o; }
    function percent(p) { return num(Math.round(p * 1000) / 10) + '%'; }
    /** 3/16, or a percentage where linked genes give no neat fraction. */
    function part(p) {
        if (p <= 1e-9) return T('Không có', 'None'); if (p >= 1 - 1e-9) return T('Tất cả', 'All');
        var n = Math.round(p * 16), d = 16; if (Math.abs(p * 16 - n) > 1e-6 || P.season(state).link !== undefined) return percent(p); while (n % 2 === 0) { n /= 2; d /= 2; } return n + '/' + d;
    }
    function wantText(w) { return loci().filter(function (l) { return w[l] !== undefined; }).map(function (l) { return tx(X.LOCI[l][w[l]]); }).join(', '); }

    // ─── The garden ──────────────────────────────────────────────────────────
    var scene = PeaScene($('scene'), {
        still: still, line: function (id) { return P.lineOf(state, id); }, label: label, look: plantLook, onLayout: laySpots,
        seedLook: function (x) { var l = loci(); if (l.indexOf('R') < 0) return null; return [P.look(x.g[l.indexOf('R')], 'R'), l.indexOf('I') < 0 ? 1 : P.look(x.g[l.indexOf('I')], 'I')]; },
    });
    var spotEls = [];
    for (var sp = 0; sp < P.MAX_PLOTS; sp++) (function (i) { var b = button('spot', '', function (e) { tapSpot(i, e); }); spotEls.push(b); $('spots').appendChild(b); })(sp);
    function laySpots(list) { list.forEach(function (p, i) { var s = spotEls[i].style, b = p.box, lift = i >= state.plots.length ? p.h * 0.55 : 0; s.left = b[0] + 'px'; s.top = b[1] + lift + 'px'; s.width = b[2] + 'px'; s.height = b[3] - lift + 'px'; }); nameSpots(); }
    function nameSpots() {
        scene.price(short(P.plotCost(state)));
        spotEls.forEach(function (b, i) { var id = state.plots[i], x = id && P.lineOf(state, id); b.hidden = i > state.plots.length || i >= P.MAX_PLOTS; b.setAttribute('aria-label', i === state.plots.length ? T('Mở luống mới, giá ', 'Open a new bed for ') + short(P.plotCost(state)) : T('Luống ', 'Bed ') + (i + 1) + ': ' + (x ? looksText(P.looks(x.g, loci())) + ', ' + label(x) : T('trống', 'empty'))); });
        $('garden').classList.toggle('placing', placing !== null);
    }
    function tapSpot(i) {
        var p = scene.spots()[i], r = $('scene').getBoundingClientRect(), x = r.left + p.x, y = r.top + p.y - p.h * 0.6;
        if (i >= state.plots.length) return openPlot(x, r.top + p.y);
        if (placing !== null) { begin(); P.plant(state, i, placing); placing = null; FX.sound('good'); FX.burst(x, y, '#57b868', 14); refresh(true); return; }
        if (!state.plots[i]) { show('store'); toast(T('Chọn một giống trong Kho hạt để trồng vào đây', 'Pick a line from the Seed store to plant here')); return; }
        if (tab === 'cross') return choose(i);
        begin(); var v = P.water(state, i); scene.splash(i); flyFrom(i, 1); FX.sound('drop'); FX.float(x, y, '+' + short(v), '#fff4b8', 20); refresh();
    }
    function openPlot(x, y) { if (P.buyPlot(state)) { begin(); FX.sound('good'); FX.burst(x, y, '#ffc542', 16); refresh(true); } else { FX.sound('bad'); toast(T('Cần ', 'You need ') + short(P.plotCost(state)) + T(' hạt để mở luống này', ' seeds to open this bed')); } }
    function flyFrom(i, n) { var x = P.lineOf(state, state.plots[i]), l = loci(); if (!x) return; var r = l.indexOf('R'), y = l.indexOf('I'); scene.fly(i, r < 0 || P.look(x.g[r], 'R') === 1, y < 0 || P.look(x.g[y], 'I') === 1, n); }
    function toast(text, ms) { var t = $('toast'); put(t, text); t.hidden = false; t.style.animation = 'none'; void t.offsetWidth; t.style.animation = ''; clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.hidden = true; }, ms || 3200); }

    // ─── Tabs ────────────────────────────────────────────────────────────────
    var TABS = [['garden', ['Vườn', 'Garden']], ['cross', ['Lai giống', 'Cross']], ['store', ['Kho hạt', 'Seeds']], ['end', ['Kết vụ', 'Finish']]], tabEls = {}, pages = {};
    TABS.forEach(function (d) { var b = button('t-' + d[0], tx(d[1]), function () { FX.sound('tap'); show(d[0]); }); b.setAttribute('role', 'tab'); tabEls[d[0]] = b; $('tabs').appendChild(b); var p = el('div', 'page p-' + d[0]); p.setAttribute('role', 'tabpanel'); pages[d[0]] = p; $('pages').appendChild(p); });
    function show(name) { tab = name; if (name !== 'store') placing = null; if (name !== 'cross') pair = [null, null]; TABS.forEach(function (d) { tabEls[d[0]].setAttribute('aria-selected', String(d[0] === name)); pages[d[0]].hidden = d[0] !== name; }); tabEls[name].classList.remove('new'); refresh(true); }

    var toolRows = {}, plotRow, fieldRow;
    function row(id, name) { var r = el('div', 'row r-' + id), b = el('span', 'badge'), d = el('div'), t = el('b', '', name), s = el('small'); add(b, icon(I[id] || I.soil)); add(d, t, s); add(r, b, d); r.info = s; return r; }
    function buildGarden() {
        var g = pages.garden; g.textContent = '';
        Object.keys(P.TOOLS).forEach(function (t) {
            var r = row(t, tx(X.TOOLS[t].name)), b = button('buy', '', function () { if (P.buyTool(state, t)) { begin(); FX.sound('good'); var q = b.getBoundingClientRect(); FX.burst(q.left + q.width / 2, q.top, '#8ad66c', 14); if (t === 'house') scene.repaint(); refresh(true); } else { FX.sound('bad'); FX.shake(b); } });
            r.level = el('span'); r.head = r.querySelector('b'); r.price = el('span'); r.note = el('small', '', T('Nâng cấp', 'Improve')); add(b, r.price, r.note); r.buy = b; add(r, b); toolRows[t] = r; add(g, r);
        });
        plotRow = row('plots', T('Luống mới', 'New bed')); plotRow.buy = button('buy', '', function () { var q = plotRow.buy.getBoundingClientRect(); openPlot(q.left + q.width / 2, q.top); }); plotRow.price = el('span'); add(plotRow.buy, plotRow.price, el('small', '', T('Mở', 'Open'))); add(plotRow, plotRow.buy); add(g, plotRow);
        fieldRow = null; if (P.season(state).id === 'field') { fieldRow = row('field', T('Cánh đồng lớn', 'The big field')); fieldRow.info.textContent = T('Xem cả quần thể đổi qua từng đời', 'Watch a whole population change'); add(fieldRow, button('buy', T('Ra đồng', 'Go there'), fieldSheet)); g.insertBefore(fieldRow, g.firstChild); }
        add(g, el('h2', 'legendHead', T('Gene của vụ này', 'Genes of this season'))); loci().forEach(function (l, i) { var k = X.LOCI[l], r = el('div', 'genes'); (P.LOCI[l].semi ? [1, 'M', 0] : [1, 0]).forEach(function (v) { var look = [1, 1]; look[i] = v; add(r, add(el('div'), A.picture(loci(), look, 54), el('b', '', v === 1 ? k.up + k.up + (P.LOCI[l].semi ? '' : ', ' + k.up + k.low) : v === 'M' ? k.up + k.low : k.low + k.low), el('span', '', tx(k[v])))); }); add(g, r); });
    }
    function paintGarden() {
        Object.keys(toolRows).forEach(function (t) {
            var r = toolRows[t], lv = state.tools[t], cost = P.toolCost(state, t); set(r.head, tx(X.TOOLS[t].name) + (lv ? T(' · bậc ', ' · level ') + lv : ''));
            var k = short(P.rate(state)) + '|' + short(P.toolAfter(state, t)); if (r.k !== k) { r.k = k; r.info.textContent = k.split('|')[0] + ' → '; add(r.info, el('i', '', k.split('|')[1])); r.info.appendChild(document.createTextNode(T(' hạt/giây', ' seeds/s'))); }
            set(r.price, short(cost)); r.buy.setAttribute('aria-disabled', String(state.seeds < cost));
        });
        plotRow.hidden = state.plots.length >= P.MAX_PLOTS; if (!plotRow.hidden) { set(plotRow.info, state.plots.length + '/' + P.MAX_PLOTS + T(' luống. Thêm chỗ để trồng và lai', ' beds. More room to plant and cross')); set(plotRow.price, short(P.plotCost(state))); plotRow.buy.setAttribute('aria-disabled', String(state.seeds < P.plotCost(state))); }
    }
    function choose(i) { FX.sound('tap'); if (pair[0] === null || pair[1] !== null) pair = [i, null]; else pair[1] = i; refresh(true); if (pair[1] !== null) toast(pair[0] === pair[1] ? T('Cây này sẽ tự thụ phấn', 'This plant will self-pollinate') : T('Hai cây đã sẵn sàng để lai', 'Both plants are ready'), 1800); }
    function slot(i, name, none) { var s = el('div', 'slot' + (i === null ? '' : ' full')), x = i !== null && P.lineOf(state, state.plots[i]); if (x) add(s, A.portrait(plantLook(x), 80, innerWidth >= 1100 ? 130 : 58), el('b', '', label(x)), el('span', '', name)); else add(s, el('span', '', none)); return s; }
    function paintCross() {
        var g = pages.cross, one = pair[0] !== null, two = pair[1] !== null, self = two && pair[0] === pair[1]; g.textContent = '';
        add(g, add(el('div', 'pair'), slot(pair[0], T('♀ Cây mẹ', '♀ Mother'), T('Chạm một cây trong vườn', 'Tap a plant in the garden')), el('i', '', '×'), slot(pair[1], T('♂ Cây bố', '♂ Father'), one ? T('Chạm cây khác, hoặc chạm lại cây mẹ để tự thụ phấn', 'Tap another plant, or the mother again to self it') : T('Rồi chạm cây thứ hai', 'Then a second plant'))));
        var go = button('cta', self ? T('Cho tự thụ phấn', 'Self-pollinate') : T('Lai hai cây', 'Cross them'), function () { startCross(state.plots[pair[0]], state.plots[pair[1]]); }); go.disabled = !two; add(g, go);
    }
    function paintStore() {
        var g = pages.store, list = el('div', 'store'); g.textContent = ''; add(g, el('p', 'fine', placing === null ? T('Chọn một giống, rồi chạm vào luống muốn trồng. Hạt trong kho không bao giờ hết.', 'Pick a line, then tap a bed. The seed store never runs out.') : T('Chạm vào một luống trong vườn để trồng.', 'Tap a bed in the garden to plant it.')));
        state.lines.forEach(function (x) { var b = button('line' + (x.open.length ? ' q' : ''), '', function () { placing = placing === x.id ? null : x.id; FX.sound('tap'); refresh(true); }), look = P.looks(x.g, loci()); b.setAttribute('aria-pressed', String(placing === x.id)); b.setAttribute('aria-label', label(x) + ': ' + looksText(look)); add(b, A.picture(loci(), look, 46), el('b', '', label(x)), P.isPure(x) ? el('small', '', T('thuần chủng', 'pure')) : x.m ? el('small', '', T('bí mật ', 'mystery ') + x.m) : null); add(list, b); });
        add(g, list);
    }
    function seasonList(now, pick) {
        var g = el('div', 'seasons'); g.setAttribute('role', 'radiogroup');
        P.SEASONS.forEach(function (d, i) {
            var ok = P.open(state, i), s = X.SEASONS[d.id], b = button('', '', function () { if (ok) { FX.sound('tap'); pick(i); } }), w = el('span'), best = state.best[d.id]; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', String(i === now)); b.disabled = !ok;
            add(w, el('b', '', tx(s.name)), el('small', '', ok ? tx(s.about) : T('Mở khi vụ trước đạt ', 'Opens at ') + P.UNLOCK_AT + T(' sao', ' stars in the one before'))); add(b, ok ? el('span', 'n', String(i + 1)) : add(el('span', 'n'), icon(I.lock)), w, best ? add(el('span', 'worth'), icon(I.star), el('span', '', String(best))) : null); add(g, b);
        }); return g;
    }
    function starLine(n) { var e = el('div', 'big stars'); add(e, icon(I.star), el('span', '', String(n)), el('small', '', '/' + P.MAX_STARS)); return e; }
    function paintEnd() {
        var g = pages.end, can = P.canEnd(state), done = !P.task(state); g.textContent = '';
        add(g, el('h2', '', tx(X.SEASONS[P.season(state).id].name) + ': ' + state.stars + '/' + P.MAX_STARS + T(' sao', ' stars')), el('p', 'fine', can ? (done ? T('Đã xong mọi yêu cầu của vụ này.', 'Every task of this season is done.') : T('Bạn có thể kết vụ bây giờ, hoặc làm tiếp để có thêm sao.', 'You can finish now, or go on for more stars.')) + ' ' + T('Giống thuần chủng trong sổ được giữ, mỗi giống giúp mọi vụ sau thu nhiều hơn 3%.', 'Pure lines stay in the notebook; each gives every later season 3% more.') : T('Có từ ', 'With ') + P.END_AT + T(' sao thì kết được vụ. Không cần vội.', ' stars you can finish the season. No hurry.')));
        var b = button('cta', T('Kết vụ này', 'Finish this season'), endSeason); b.disabled = !can; add(g, b);
    }

    // ─── Tasks ───────────────────────────────────────────────────────────────
    function words(t) { return X.TASKS[P.season(state).id][t.id]; }
    $('taskIcon').appendChild(icon(I.star)); $('taskGo').textContent = T('Đi tới', 'Go to');
    function paintTask(now) {
        var t = now < doneUntil ? doneTask : P.task(state), box = $('task'), p, how = now < howUntil; box.classList.toggle('done', now < doneUntil); box.classList.toggle('how', how && now >= doneUntil);
        if (!t) { set($('taskText'), T('Xong cả vụ! Bấm Kết vụ khi bạn muốn.', 'All done! Finish the season when you like.')); set($('taskStars'), '✓'); set($('taskCount'), ''); $('taskFill').style.transform = 'scaleX(1)'; $('taskGo').hidden = false; return; }
        p = now < doneUntil ? [1, 1] : P.progress(state); set($('taskStars'), String(t.stars)); set($('taskText'), now < doneUntil ? T('Xong: ', 'Done: ') + tx(words(t).t) : tx(how ? words(t).how : words(t).t)); set($('taskCount'), p[1] > 1 ? short(Math.min(p[0], p[1])) + '/' + short(p[1]) : ''); $('taskFill').style.transform = 'scaleX(' + Math.min(1, p[0] / p[1]) + ')'; $('taskGo').hidden = now < doneUntil;
    }
    function light(e) { if (!e) return; e.classList.remove('lit'); void e.offsetWidth; e.classList.add('lit'); e.scrollIntoView({ block: 'nearest' }); setTimeout(function () { e.classList.remove('lit'); }, 4200); }
    $('taskGo').onclick = function () {
        var t = P.task(state); FX.sound('tap'); if (!t) { show('end'); return; } howUntil = performance.now() + 6500; doneUntil = 0;
        if (t.kind === 'code') return codeSheet(t.code); if (t.kind === 'field') return fieldSheet();
        if (t.kind === 'water') show('garden'); else if (t.kind === 'tools') { show('garden'); light(toolRows.trellis); } else if (t.kind === 'plots') { show('garden'); light(plotRow); }
        else if (t.kind === 'supply') { show('store'); light(pages.store.querySelector('.store')); }
        else if (t.kind === 'have' && state.lines.some(function (x) { return state.plots.indexOf(x.id) < 0 && (t.het ? !x.open.length && !P.isPure(x) : P.matches(x.g, loci(), t.want) && (!t.pure || P.isPure(x))); })) { show('store'); light(pages.store.querySelector('.store')); }
        else show('cross');
    };
    function finishTask(t) {
        doneTask = t; doneUntil = performance.now() + 1500; howUntil = 0; FX.sound('win'); if (still) return;
        var a = $('taskIcon').getBoundingClientRect(), b = $('starBox').getBoundingClientRect(); for (var i = 0; i < t.stars; i++) (function (k) { var s = add(el('span', 'flyStar'), icon(I.star)); s.style.left = a.left + 'px'; s.style.top = a.top + 'px'; document.body.appendChild(s); s.animate([{ transform: 'translate(0,0) scale(.6)' }, { transform: 'translate(' + (b.left - a.left) * 0.5 + 'px,' + (40 + k * 10) + 'px) scale(1.7)', offset: 0.5 }, { transform: 'translate(' + (b.left + 12 - a.left) + 'px,' + (b.top + 10 - a.top) + 'px) scale(.8)' }], { duration: 850 + k * 110, easing: 'ease-in-out' }).onfinish = function () { s.remove(); }; })(i);
    }

    // ─── Sheets ──────────────────────────────────────────────────────────────
    function sheet(parts, calm) { var v = $('veil'), s = el('div', 'sheet' + (calm ? ' calm' : '')), old = v.querySelector('.sheet'), at = calm && old ? old.scrollTop : 0; parts.forEach(function (p) { if (p) s.appendChild(p); }); v.textContent = ''; v.appendChild(s); v.hidden = false; paused = true; if (calm) s.scrollTop = at; return s; }
    function close() { $('veil').hidden = true; $('veil').textContent = ''; paused = false; cross = null; last = performance.now(); refresh(true); }
    function head(title, back) { var h = el('div', 'head'), b = button('round', '', back || close); add(b, icon(I.close)); b.setAttribute('aria-label', T('Đóng', 'Close')); return add(h, el('h1', '', title), b); }

    // ─── Crossing: predict, sow, count, see why, plant ───────────────────────
    function startCross(a, b) { begin(); FX.sound('tap'); cross = { a: a, b: b, q: null, res: null, said: null }; var x = P.lineOf(state, a), y = P.lineOf(state, b); cross.q = P.question(state, x, y); if (cross.q) ask(); else sowBed(); }
    function versus() { var x = P.lineOf(state, cross.a), y = P.lineOf(state, cross.b), v = el('div', 'versus'); function side(z) { return add(el('div'), A.portrait(plantLook(z), 84, 92), el('b', '', label(z))); } add(v, side(x)); if (cross.a === cross.b) add(v, el('i', '', '↻'), el('span', '', T('tự thụ phấn', 'selfing'))); else add(v, el('i', '', '×'), side(y)); return v; }
    function ask() {
        var q = cross.q, o = el('div', 'opts'), k = add(el('div', 'ask'), A.picture(loci(), q.look, 52), el('span', '', T('Bao nhiêu phần đời con có ', 'What share of the young has ') + looksText(q.look, vary()) + '?'));
        q.options.forEach(function (p) { add(o, button('opt', part(p), function () { cross.guess = p; cross.said = P.answer(state, q, p); sowBed(); })); });
        sheet([head(T('Bạn đoán thử', 'Make a prediction')), versus(), k, o, button('plain', T('Gieo luôn, không đoán', 'Just sow'), function () { sowBed(); })]);
    }
    function sowBed() {
        var res = cross.res = P.sow(state, cross.a, cross.b, Math.random); cross.groups = res.classes.map(function (c, i) { return res.n[i] ? { c: c, n: res.n[i], list: P.picks(state, res, i, Math.random), open: false, i: i } : null; }).filter(Boolean).sort(function (a, b) { return b.n - a.n; });
        if (cross.said) cross.bonus = P.reward(state); write();
        var w = Math.min(560, Math.min(innerWidth - 20, innerWidth >= 1100 ? 600 : 520) - 32), h = Math.round(w * 0.45), k = A.canvas(w, h); k.el.className = 'bed'; k.el.style.width = '100%'; k.el.style.height = 'auto';
        var s = sheet([head(T('Gieo 160 ', 'Sowing 160 ') + young()), k.el, el('p', 'fine', T('Chạm để xem ngay', 'Tap to skip ahead'))]); animate(k, w, h, function () { if (s.isConnected) results(k.el); });
    }
    function animate(k, w, h, done) {
        var L = loci(), rows = 8, gap = 1.3, cols = cross.groups.reduce(function (n, g) { return n + Math.ceil(g.n / rows); }, 0) + gap * (cross.groups.length - 1), cell = Math.min(w / (cols + 1), h / (rows + 0.8)), x0 = (w - cols * cell) / 2, items = [], at = 0, i;
        cross.groups.forEach(function (g) { var pic = A.canvas(cell, cell, 3); A.icon(pic.c, L, g.c.look, cell / 2, cell / 2, cell * 0.98); for (i = 0; i < g.n; i++) items.push({ img: pic.el, x: x0 + (at + Math.floor(i / rows)) * cell, y: (h - rows * cell) / 2 + (i % rows) * cell }); at += Math.ceil(g.n / rows) + gap; });
        var mix = shuffle(items.map(function (_, n) { return n; })), cw = w / 20.6, rh = h / 8.6; items.forEach(function (it, n) { var m = mix[n]; it.sx = cw * 0.3 + (m % 20) * cw; it.sy = rh * 0.3 + Math.floor(m / 20) * rh; it.born = m / 160 * 1.15; });
        var t0 = 0, skip = still; k.el.onclick = function () { skip = true; };
        function frame(now) {
            if (!k.el.isConnected) return; t0 = t0 || now; var t = skip ? 9 : (now - t0) / 1000, c = k.c; c.clearRect(0, 0, w, h); c.fillStyle = '#6f4a2c'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(255,220,170,.09)'; for (var r = 0; r < 8; r++) c.fillRect(0, h / 8 * r + 2, w, h / 8 - 5);
            var m = Math.max(0, Math.min(1, (t - 1.65) / 0.75)); m = m * m * (3 - 2 * m); items.forEach(function (it) { var g = Math.min(1, Math.max(0, (t - it.born) / 0.3)); if (!g) return; g = g < 1 ? g * (1.6 - 0.6 * g) : 1; var x = it.sx + (it.x - it.sx) * m, y = it.sy + (it.y - it.sy) * m, z = cell * g; c.drawImage(it.img, x + (cell - z) / 2, y + (cell - z) / 2, z, z); });
            if (t < 2.45) requestAnimationFrame(frame); else done();
        }
        requestAnimationFrame(frame);
    }
    function results(bed) {
        var res = cross.res, q = cross.q, parts = [head(T('Đời con: 160 ', 'The young: 160 ') + young()), bed]; bed.onclick = null;
        if (q && cross.guess !== undefined) add2(parts, el('p', 'verdict' + (cross.said ? '' : ' off'), cross.said ? T('Đoán đúng! ', 'Right! ') + part(q.p) + ' ' + looksText(q.look, vary()) + '. +' + short(cross.bonus) + T(' hạt', ' seeds') : T('Theo lí thuyết là ', 'In theory it is ') + part(q.p).toLowerCase() + T(', bạn chọn ', ', you chose ') + part(cross.guess).toLowerCase() + T('. Không mất gì, xem "Vì sao?" nhé.', '. Nothing is lost, have a look at “Why?”.')));
        res.learned.forEach(function (id) { var x = P.lineOf(state, id); parts.push(el('p', 'verdict new', T('Nhìn đời con, ta biết cây bố mẹ này là ', 'The young show that this parent is ') + label(x) + '.')); });
        if (!res.sure && !res.learned.length) parts.push(el('p', 'verdict off', T('Phép lai này chưa đủ để biết kiểu gene. Hãy lai với cây lặn.', 'This cross cannot tell the genotype. Try the recessive plant.')));
        if (res.sure) { var link = P.season(state).link !== undefined && P.gametes(P.lineOf(state, cross.a).g).length + P.gametes(P.lineOf(state, cross.b).g).length > 4; parts.push(button('plain why', link ? T('Vì sao không phải 1 : 1 : 1 : 1?', 'Why is it not 1 : 1 : 1 : 1?') : T('Vì sao? Xem ô Punnett', 'Why? See the Punnett square'), function () { why(bed); })); }
        var list = el('div', 'groups'); cross.groups.forEach(function (g) { add(list, group(g, bed)); }); parts.push(list); sheet(parts, true);
    }
    function add2(list, e) { list.push(e); }
    function group(g, bed) {
        var one = g.list.length === 1, unsure = g.list.some(function (x) { return x.open.length; }), e = el('div', 'group'), d = el('div'), name = looksText(g.c.look, vary()); add(d, el('b', '', name.charAt(0).toUpperCase() + name.slice(1)), el('small', '', g.n + ' ' + young() + (cross.res.sure ? T(' · lí thuyết: ', ' · in theory: ') + part(g.c.p).toLowerCase() : '')));
        var b = button('buy', one ? T('Trồng', 'Plant') : g.open ? T('Đóng', 'Close') : T('Chọn cây', 'Pick one'), function () { if (one) return takeHome(g.list[0]); FX.sound('tap'); g.open = !g.open; results(bed); }); add(e, add(el('div', 'in'), A.picture(loci(), g.c.look, 50), d, b));
        if (g.open && !one) {
            var few = el('div', 'few'); g.list.forEach(function (x) { var k = button('line' + (x.open.length ? ' q' : ''), '', function () { takeHome(x); }), pure = !x.open.length && P.isPure(x); add(k, A.picture(loci(), g.c.look, 36), el('b', '', label(x)), g.tested ? el('small', '', pure ? T('con giống hệt', 'breeds true') : T('con có 2 loại trở lên', 'mixed young')) : null); add(few, k); }); add(e, few);
            add(e, unsure ? button('plain test', T('Gieo thử đời con', 'Test their young'), function () { P.progeny(state, g.list); g.tested = true; FX.sound('good'); results(bed); }) : null);
            add(e, el('p', 'fine', unsure ? T('Nhìn ngoài giống nhau, nhưng kiểu gene có thể khác. Dấu ? là chưa biết.', 'They look the same, but their genotypes may differ. A ? is unknown.') : g.tested ? T('Gieo riêng hạt của từng cây: cây thuần chủng cho con giống hệt mình.', 'Sown apart, a pure plant has young just like itself.') : ''));
        }
        return e;
    }
    function takeHome(x) { var l = P.addLine(state, x.g, x.open), i = state.plots.indexOf(null); if (i >= 0) { P.plant(state, i, l.id); close(); toast(T('Đã trồng ', 'Planted ') + label(l)); FX.sound('good'); } else { close(); show('store'); placing = l.id; refresh(true); toast(T('Chạm vào luống muốn thay bằng ', 'Tap the bed to replace with ') + label(l), 5000); } write(); }
    function why(bed) {
        var d = P.season(state), a = P.lineOf(state, cross.a), b = P.lineOf(state, cross.b), ga = P.gametes(a.g, d.link), gb = P.gametes(b.g, d.link), target = cross.q ? cross.q.look : cross.groups[cross.groups.length - 1].c.look, hit = 0, sum = 0, linked = d.link !== undefined && (ga.length > 2 || gb.length > 2); if (gb.length > ga.length) { var t = ga; ga = gb; gb = t; }
        function cellName(x) { return x.h.map(function (v, i) { return X.LOCI[d.loci[i]][v ? 'up' : 'low']; }).join(' '); }
        var sq = el('div', 'square'); sq.style.gridTemplateColumns = 'minmax(48px,.7fr) repeat(' + gb.length + ', minmax(0, 1fr))'; add(sq, el('span', 'h', '♀ × ♂'));
        function top(x) { var h = add(el('span', 'h'), el('span', '', cellName(x))); if (linked) add(h, el('small', '', percent(x.p))); return h; }
        gb.forEach(function (y) { add(sq, top(y)); });
        ga.forEach(function (x) { add(sq, top(x)); gb.forEach(function (y) { var g = [[x.h[0], y.h[0]], [x.h[1], y.h[1]]], look = P.looks(g, d.loci), on = look.join() === target.join(), c = el('span', on ? 'on' : ''); if (on) { hit++; sum += x.p * y.p; } add(c, A.picture(d.loci, look, gb.length > 2 ? 28 : 34), el('span', '', d.loci.map(function (l, i) { return gene(l, g[i]); }).join(' '))); add(sq, c); }); });
        var all = ga.length * gb.length, name = looksText(target, vary()), parts = [head(T('Vì sao là ', 'Why ') + part(sum).toLowerCase() + '?', function () { results(bed); })];
        if (linked) { state.did.why = 1; var ch = el('div', 'chroms'), src = P.gametes(a.g).length > 1 ? a.g : b.g; [0, 1].forEach(function (s) { add(ch, add(el('div'), el('span', '', X.LOCI[d.loci[0]][src[0][s] ? 'up' : 'low']), el('span', '', X.LOCI[d.loci[1]][src[1][s] ? 'up' : 'low']))); });
            parts.push(ch, el('p', '', T('Gene R và Tl nằm trên cùng một nhiễm sắc thể nên thường đi cùng nhau. Khi giảm phân, đôi khi hai nhiễm sắc thể đổi đoạn cho nhau (hoán vị gene), tạo ra tổ hợp mới. Trong game, 10% giao tử là tổ hợp mới để dễ thấy; ở đậu thật chỉ khoảng 1,6%.', 'Genes R and Tl sit on the same chromosome, so they usually travel together. In meiosis the two chromosomes sometimes swap pieces (crossing over) and make new mixes. In this game 10% of the sex cells are new mixes, so you can see them; in real peas it is about 1.6%.'))); }
        parts.push(sq, el('p', '', linked ? T('Cộng các ô vàng: ', 'Add the yellow squares: ') + part(sum) + ' ' + name + '.' : hit + T(' trong ', ' of ') + all + T(' ô có ', ' squares show ') + name + ': ' + part(sum) + '. ' + (ga.length > 1 || gb.length > 1 ? T('Mỗi ô có cơ hội như nhau vì mỗi giao tử nhận ngẫu nhiên một trong hai allele.', 'Every square is equally likely, because each sex cell gets one of the two alleles at random.') : T('Mỗi bên chỉ tạo một loại giao tử, nên mọi cây con có cùng kiểu gene.', 'Each side makes one kind of sex cell, so all young share one genotype.'))));
        parts.push(el('p', 'fine', T('Số đếm thật luôn lệch lí thuyết một chút. Đếm càng nhiều cây, tỉ lệ càng gần lí thuyết.', 'Real counts always stray a little from theory. The more plants you count, the closer they get.'))); if (linked) parts.push(el('p', 'fine', tx(X.EXPERT) + '.'));
        parts.push(button('cta', T('Đã hiểu', 'Got it'), function () { results(bed); })); sheet(parts, true).scrollTop = 0;
    }

    // ─── Reading genes ───────────────────────────────────────────────────────
    function codeSheet(id) {
        begin(); var d = P.CODES[id], w = X.CODES[id], made = [];
        function done() { state.codes[id] = 1; FX.sound('win'); write(); }
        function strand(list, cls) { var s = el('div', 'strand'); list.forEach(function (b, i) { add(s, el('i', (b ? 'b' + b : 'bN') + (cls && i === made.length ? ' now' : ''), b || '')); }); return s; }
        function finish(parts) { parts.push(el('p', 'verdict', tx(w.end)), id === 'change' ? el('p', 'fine', T('Nguồn: ', 'Source: ') + 'Lester 1997, Plant Cell. ' + tx(X.EXPERT) + '.') : el('p', 'fine', tx(X.CODE_NOTE)), button('cta', T('Về vườn', 'Back to the garden'), close)); }
        function pairing(top) {
            var from = d.from.split(''), parts = [head(tx(w.title)), el('p', '', tx(w.lead)), add(el('div'), strand(from), strand(from.map(function (_, i) { return made[i]; }), true))], ok = made.length === from.length;
            if (ok) finish(parts); else { var g = el('div', 'bases'); (d.kind === 'rna' ? ['A', 'U', 'G', 'C'] : ['A', 'T', 'G', 'C']).forEach(function (b) { var k = button('b' + b, b, function () { if (P.partner(from[made.length], d.kind) === b) { made.push(b); FX.sound('tap'); if (made.length === from.length) done(); pairing(); } else { FX.sound('bad'); FX.shake(k); } }); add(g, k); }); parts.push(g); }
            sheet(parts, !top);
        }
        function reading(top) {
            var c = d.codons, i = made.length, ok = i === c.length, m = el('div', 'strand'), ch = el('div', 'chain'); c.forEach(function (k, n) { k.split('').forEach(function (b, q) { var e = el('i', 'b' + b + (n === i ? ' now' : ''), b); if (q === 2 && n < c.length - 1) e.style.marginRight = '4px'; add(m, e); }); }); made.forEach(function (a) { add(ch, el('b', '', a === '*' ? '■ ' + tx(X.AMINO[a]) : tx(X.AMINO[a]))); });
            var parts = [head(tx(w.title)), el('p', '', tx(w.lead)), m, ch]; if (ok) finish(parts); else {
                var right = P.amino(c[i]), opts = [right]; ['K', 'A', 'F', 'E', 'M', 'L', '*'].forEach(function (a) { if (opts.length < 4 && opts.indexOf(a) < 0) opts.push(a); }); opts.sort(); var o = el('div', 'opts'); opts.forEach(function (a) { var b = button('opt', tx(X.AMINO[a]), function () { if (a === right) { made.push(a); FX.sound('tap'); if (made.length === c.length) done(); reading(); } else { FX.sound('bad'); FX.shake(b); } }); add(o, b); }); parts.push(o);
                var t = el('div', 'code'); 'UCAG'.split('').forEach(function (x) { 'UCAG'.split('').forEach(function (z) { 'UCAG'.split('').forEach(function (y) { add(t, el('div', '', x + y + z + ' ' + (P.amino(x + y + z) === '*' ? T('Dừng', 'Stop') : tx(X.AMINO[P.amino(x + y + z)])))); }); }); }); parts.push(t); }
            sheet(parts, !top);
        }
        function changing(top) {
            var parts = [head(tx(w.title)), el('p', '', tx(w.lead))], n = made.length;
            function trip(name, list, hot) { var r = el('div'), s = el('div', 'strand'); list.forEach(function (b, i) { var e; if (hot && !n) { e = button('b' + (b === '?' ? 'N' : b), b === '?' ? '' : b, function () { if (i === 0) { made.push('G'); FX.sound('good'); changing(); } else { FX.sound('bad'); FX.shake(e); } }); e.style.cssText = 'width:62px;height:56px;border-radius:12px;font:800 24px "Baloo 2",sans-serif;color:#23352a'; e.setAttribute('aria-label', b === '?' ? T('chữ thứ ba', 'third letter') : b); } else { e = el('i', 'b' + (b === '?' ? 'N' : b) + (n && i === 0 ? ' now' : ''), b === '?' ? '' : b); e.style.flexBasis = '62px'; } add(s, e); }); return add(r, el('p', 'fine', name), s); }
            parts.push(trip(T('Cây cao (Le)', 'Tall plant (Le)'), ['G', 'C', '?']), trip(T('Cây thấp (le)', 'Short plant (le)'), ['A', 'C', '?'], true));
            if (n === 0) parts.push(el('div', 'ask', T('Chạm vào chữ đã đổi ở cây thấp.', 'Tap the letter that changed in the short plant.')));
            else if (n === 1) { parts.push(el('div', 'ask', T('GC? luôn là Ala. Vậy AC? là amino acid nào?', 'GC? is always Ala. Which amino acid is AC?')), el('p', 'fine', 'ACU, ACC, ACA, ACG')); var o = el('div', 'opts'); ['A', 'N', 'S', 'T'].forEach(function (a) { var b = button('opt', tx(X.AMINO[a]), function () { if (a === P.amino('ACU')) { made.push(a); done(); changing(); } else { FX.sound('bad'); FX.shake(b); } }); add(o, b); }); parts.push(o, el('p', 'fine', T('Trong bảng mã, bốn bộ ba bắt đầu bằng AC cùng mã hoá một amino acid: Thr (threonine).', 'In the code all four triplets starting with AC mean one amino acid: Thr (threonine).'))); }
            else { parts.push(add(el('div', 'chain'), el('b', '', 'Ala'), el('b', '', '→'), el('b', '', 'Thr'))); finish(parts); }
            sheet(parts, !top);
        }
        (id === 'read' ? reading : id === 'change' ? changing : pairing)(true);
    }

    // ─── The big field ───────────────────────────────────────────────────────
    function fieldSheet(calm, note) {
        begin(); var f = state.field, d = P.fieldStep(state), n = f.n, plot = el('div', 'plot'), N = 128, c = [Math.round(n[0] * N), 0, Math.round(n[2] * N)], i, all = []; c[1] = N - c[0] - c[2]; for (i = 0; i < N; i++) all.push(i < c[0] ? 'd' : i < c[0] + c[1] ? 'm' : ''); 
        all = all.map(function (v, k) { return [(k * 53 + 17) % N, v]; }).sort(function (a, b) { return a[0] - b[0]; }); all.forEach(function (v) { add(plot, el('i', v[1])); }); plot.setAttribute('role', 'img'); plot.setAttribute('aria-label', 'AA ' + percent(n[0]) + ', Aa ' + percent(n[1]) + ', aa ' + percent(n[2]));
        var hide = d && f.acts >= d.times, legend = el('div', 'legend'); [['AA', 0, T('hoa tím', 'purple')], ['Aa', 1, T('hoa tím', 'purple')], ['aa', 2, T('hoa trắng', 'white')]].forEach(function (k) { var show2 = !hide || (d.id === 'root' && k[1] === 2) || d.id === 'allele'; add(legend, add(el('div'), el('b', '', k[0] + ' ' + (show2 ? percent(n[k[1]]) : '?')), el('span', '', k[2]))); });
        var parts = [head(T('Cánh đồng lớn', 'The big field')), plot, legend]; if (note) parts.push(el('p', 'verdict' + (note.ok ? '' : ' off'), note.text));
        if (!d) parts.push(el('p', '', T('Bạn đã đi hết sáu bước ở cánh đồng.', 'You have done all six steps in the field.')), button('cta', T('Về vườn', 'Back to the garden'), close));
        else if (f.acts < d.times) parts.push(el('p', '', tx(X.FIELD[d.id].do)), button('cta', d.act === 'self' ? T('Gieo một đời tự thụ phấn', 'Sow one selfed generation') : d.act === 'mix' ? T('Giao phấn ngẫu nhiên', 'Cross at random') : T('Sang cánh đồng khác', 'Go to another field'), function () { P.fieldAct(state); FX.sound('good'); write(); fieldSheet(true); }));
        else {
            if (!d.times) parts.push(el('p', '', tx(X.FIELD[d.id].do))); parts.push(el('div', 'ask', tx(X.FIELD[d.id].ask))); var o = el('div', 'opts');
            d.options.forEach(function (v) { add(o, button('opt', d.pct ? (d.id === 'root' ? num(v) : percent(v)) : part(v), function () { if (P.fieldAnswer(state, v)) { FX.sound('win'); write(); fieldSheet(true, { ok: true, text: T('Đúng. ', 'Right. ') + tx(X.FIELD[d.id].why) }); } else { FX.sound('bad'); fieldSheet(true, { text: T('Chưa đúng, thử đếm lại nhé. Mỗi cây có hai bản gene.', 'Not yet, count again. Every plant has two copies.') }); } })); }); parts.push(o);
        }
        parts.push(el('p', 'fine', T('Mỗi chấm là một phần của cánh đồng rất lớn. Coi như cây nào cũng cho số hạt như nhau.', 'Each dot is a share of a very large field. All plants are taken to give the same amount of seed.'))); sheet(parts, calm);
    }

    // ─── Pause, notebook, end of a season ────────────────────────────────────
    var factAt = Math.floor(Math.random() * X.FACTS.length);
    function factCard(f) { var k = el('div', 'know' + (f.id ? '' : ' wide')), d = el('div'); if (f.id) { var c = A.canvas(52, 52), g = c.c; if (f.id === 'A') A.flower(g, 26, 26, 21, true); else if (f.id === 'R') A.pea(g, 26, 26, 20, false, true); else if (f.id === 'I') A.pea(g, 26, 26, 20, true, false); else if (f.id === 'Le') A.plant(g, 26, 50, 92, { Le: 0 }, { stick: false }); else if (f.id === 'Tl') A.leaf(g, 8, 44, -0.8, 36, 1); else A.pod(g, 6, 12, 46, 0.6, f.id === 'Gp' ? 0 : 1, f.id === 'V' ? 0 : 1); add(k, c.el); } add(d, el('p', '', tx(f.t)), el('p', 'src', T('Nguồn: ', 'Source: ') + f.src)); return add(k, d); }
    function pause() {
        write(); var f = X.FACTS[factAt++ % X.FACTS.length], b = add(el('div', 'btns'), button('plain', T('Sổ tay', 'Notebook'), function () { book('lines'); }), button('plain', T('Trồng lại từ đầu', 'Start all over'), wipe));
        sheet([el('h1', '', T('Tạm dừng', 'Paused')), el('p', 'fine', T('Tiến trình đã lưu trên máy này. Khi bạn vắng, vườn vẫn cho hạt với nửa tốc độ, tính tối đa 8 giờ.', 'Your progress is saved on this device. While you are away the garden gives seed at half speed, for up to 8 hours.')), factCard(f), button('cta', T('Chơi tiếp', 'Continue'), close), b]);
    }
    function wipe() { sheet([el('h1', '', T('Trồng lại từ đầu?', 'Start all over?')), el('p', '', T('Mọi vụ, sao và sổ tay trên máy này sẽ bị xoá.', 'All seasons, stars and the notebook on this device will be erased.')), button('cta', T('Giữ lại', 'Keep everything'), pause), button('plain', T('Xoá và trồng lại', 'Erase and start over'), function () { if (inRound) { inRound = false; G9K.roundEnd(); } state = P.fresh(); write(); enter(); close(); })]); }
    function book(page) {
        var nav = el('div', 'tabs'), box = el('div'); [['lines', T('Giống', 'Lines')], ['mendel', T('Số đếm', 'Counts')], ['facts', T('Gene', 'Genes')], ['history', T('Lịch sử', 'History')]].forEach(function (d) { var b = button('k-' + d[0], d[1], function () { book(d[0]); }); b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', String(d[0] === page)); add(nav, b); });
        if (page === 'lines') { add(box, el('p', 'fine', T('Bạn đã có ', 'You have had ') + P.lines(state) + '/' + P.LINES_ALL + T(' giống thuần chủng. Mỗi giống giúp mọi vụ thu nhiều hơn 3%.', ' pure lines. Each gives every season 3% more seed.'))); P.SEASONS.forEach(function (d) { var g = el('div', 'kinds'); ['22', '20', '02', '00'].forEach(function (k) { var has = state.pures[d.id + ':' + k], v = [+k[0] ? 1 : 0, +k[1] ? 1 : 0]; add(g, add(el('div', has ? '' : 'un'), A.picture(d.loci, v, 50), el('span', '', has ? d.loci.map(function (l, i) { return tx(X.LOCI[l][v[i]]); }).join(', ') : T('chưa có', 'not yet')))); }); add(box, el('h2', '', tx(X.SEASONS[d.id].name)), g); }); [].forEach.call(box.children, function (e) { e.style.marginTop = '8px'; }); }
        if (page === 'mendel') { var t = el('table', 'table'), h = el('tr'); [T('Tính trạng', 'Trait'), T('Số đếm', 'Counts'), T('Tỉ lệ', 'Ratio')].forEach(function (v) { add(h, el('th', '', v)); }); add(t, h); X.COUNTS.forEach(function (r) { var q = el('tr'); add(q, el('td', '', tx(r.k)), el('td', '', num(r.n[0]) + ' : ' + num(r.n[1])), el('td', '', num(Math.round(r.n[0] / r.n[1] * 100) / 100) + ' : 1')); add(t, q); }); add(box, el('p', '', T('Đây là số cây và số hạt Mendel đếm được ở đời con của cây lai. Tính trạng nào cũng gần 3 : 1.', 'These are Mendel\'s own counts among the young of hybrids. Every trait comes close to 3 : 1.')), t, el('p', 'src', T('Nguồn: ', 'Source: ') + 'Mendel 1866')); }
        if (page === 'facts') { X.FACTS.forEach(function (f) { add(box, factCard(f)); }); add(box, el('h2', '', T('Game đơn giản hoá những gì?', 'What does the game simplify?'))); X.SIMPLE.forEach(function (s) { add(box, el('p', 'fine', '• ' + tx(s))); }); add(box, el('p', 'fine', tx(X.EXPERT) + '.')); }
        if (page === 'history') X.HISTORY.forEach(function (m) { var k = el('div', 'know wide'), d = el('div'); add(d, el('b', 'year', m.year), el('b', '', ' ' + (m.whoEn ? T(m.who, m.whoEn) : m.who)), el('p', '', tx(m.did)), el('p', 'src', T('Nguồn: ', 'Source: ') + m.src)); add(box, add(k, d)); });
        sheet([head(T('Sổ tay vườn đậu', 'Garden notebook')), nav, box]);
    }
    function endSeason() {
        if (!P.canEnd(state)) return; begin(); var old = state.best[P.season(state).id] || 0, n = P.finish(state), next = state.season; if (P.open(state, state.season + 1) && P.SEASONS[state.season + 1] && !state.best[P.SEASONS[state.season + 1].id]) next = state.season + 1;
        write(); inRound = false; G9K.roundEnd(n); FX.sound('win'); FX.confetti(); chooseSeason(n, old, next);
    }
    function chooseSeason(n, old, next) {
        sheet([el('h1', '', T('Xong vụ ', 'Season done: ') + tx(X.SEASONS[P.season(state).id].name)), starLine(n), el('p', '', (n > old ? T('Nhiều sao nhất của bạn ở vụ này. ', 'Your best for this season. ') : '') + T('Bạn giữ lại ', 'You keep ') + P.lines(state) + T(' giống thuần chủng: mọi vụ thu nhiều hơn ', ' pure lines: every season gives ') + Math.round(P.lines(state) * P.LINE_BONUS * 100) + '%' + T('.', ' more.')), el('h2', '', T('Vụ tiếp theo', 'Next season')), seasonList(next, function (i) { chooseSeason(n, old, i); }), button('cta', T('Gieo vụ mới', 'Sow the next season'), function () { P.start(state, next); write(); enter(); close(); FX.sound('good'); toast(T('Vụ mới: ', 'New season: ') + tx(X.SEASONS[P.season(state).id].name)); })], !!$('veil').querySelector('.seasons'));
    }

    // ─── Running ─────────────────────────────────────────────────────────────
    function refresh(all) {
        var now = performance.now(), gift = state.gift, t = P.check(state); if (t) { finishTask(t); write(); all = true; var after = P.task(state); if (!after) tabEls.end.classList.add('new'); else if (after.kind === 'supply' && tab !== 'store') tabEls.store.classList.add('new'); }
        if (!gift && state.gift) { toast(T('Kho hạt có giống mới: cây thấp, hoa tím', 'New in the Seed store: short, purple'), 5000); tabEls.store.classList.add('new'); all = true; }
        set($('seeds'), short(state.seeds)); set($('rate'), '+' + short(P.rate(state)) + T('/giây', '/s')); var sb = $('starBox').lastChild; set(sb, String(state.stars)); paintTask(now); paintGarden();
        var s = P.task(state); if (s && s.kind === 'supply' && now >= doneUntil && now >= howUntil) { var share = P.supplyRate(state) / Math.max(1e-9, P.rate(state)); set($('taskText'), tx(words(s).t) + T('. Vườn đang cho ', '. Now ') + Math.round(share * 100) + T('% đúng loại', '% of the right kind')); }
        if (all) { if (tab === 'cross') paintCross(); if (tab === 'store') paintStore(); if (tab === 'end') paintEnd(); scene.pick(pair[0], pair[1]); nameSpots(); }
    }
    function enter() { tab = 'garden'; pair = [null, null]; placing = null; doneUntil = howUntil = 0; buildGarden(); scene.set(state, P.season(state).id); document.documentElement.style.setProperty('--sky', scene.sky()); TABS.forEach(function (d) { tabEls[d[0]].classList.remove('new'); }); show('garden'); }
    var uiAt = 0;
    function frame(now) {
        var dt = Math.min(0.1, (now - last) / 1000); last = now; if (!paused && !document.hidden) {
            P.step(state, dt); scene.draw(dt); if (now > flyAt) { flyAt = now + 900; state.plots.forEach(function (id, i) { if (id && (i + Math.floor(now / 900)) % 3 === 0) flyFrom(i, 1); }); }
            if (now > uiAt) { uiAt = now + 120; refresh(); } if (now > saveAt) { saveAt = now + 5000; write(); }
        }
        requestAnimationFrame(frame);
    }
    add($('bPause'), icon(I.pause)); $('bPause').setAttribute('aria-label', T('Tạm dừng', 'Pause')); $('bPause').onclick = pause; add($('bBook'), icon(I.book)); $('bBook').setAttribute('aria-label', T('Sổ tay', 'Notebook')); $('bBook').onclick = function () { book('lines'); };
    add($('starBox'), icon(I.star), el('b', '', '0')); FX.soundButton($('soundSlot')); $('tabs').setAttribute('aria-label', T('Việc trong vườn', 'Garden work')); document.title = T('Chip Trồng Vườn Đậu', 'Chip and the Pea Garden');
    new ResizeObserver(function () { scene.size(); if (paused) scene.draw(0); }).observe($('garden')); addEventListener('resize', function () { if (tab === 'cross') paintCross(); });
    addEventListener('keydown', function (e) { if (e.key === 'Escape') { if ($('veil').hidden) pause(); else if (!$('veil').querySelector('.seasons')) close(); } });
    document.addEventListener('visibilitychange', function () { if (document.hidden) { write(); if ($('veil').hidden) pause(); } last = performance.now(); });
    addEventListener('pagehide', write);
    enter(); var gone = !isNew && state.at ? (Date.now() - state.at) / 1000 : 0;
    if (gone >= 120) { var got = P.away(state, gone), hours = Math.floor(got.seconds / 3600), mins = Math.round(got.seconds % 3600 / 60); P.check(state); write(); sheet([el('h1', '', T('Vườn vẫn lớn', 'The garden kept growing')), el('div', 'big', '+' + short(got.amount)), el('p', 'sub', T('hạt trong ', 'seeds in ') + (hours ? hours + T(' giờ ', ' h ') : '') + (mins ? mins + T(' phút', ' min') : '') + (got.capped ? T(' (tính tối đa 8 giờ)', ' (8 hours at most)') : '')), factCard(X.FACTS[factAt % X.FACTS.length]), button('cta', T('Vào vườn', 'To the garden'), close)]); }
    last = performance.now(); requestAnimationFrame(frame); G9K.ready();
    if (document.fonts && document.fonts.ready) { document.fonts.load('700 16px Gene', 'TlI'); document.fonts.ready.then(function () { scene.repaint(); }); }
})();
