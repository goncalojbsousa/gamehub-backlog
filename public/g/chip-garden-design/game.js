/** Chip thiết kế vườn: màn hình và vòng chơi. Luật ở core.js, bản vẽ phẳng ở plan.js, cảnh 3D ở scene.js. */
GardenText.load(function () {
    'use strict';
    var C = GardenCore, D = GardenData, P = D.PLANTS, TH = D.THINGS, X = GardenText.t, fmt = GardenText.fmt, $ = function (id) { return document.getElementById(id); };
    var app = $('app'), view = $('view'), flat = $('flat'), deep = $('deep'), veil = $('veil'), plan = GardenPlan.on(flat), G3 = null, can3 = null;
    var keep = C.tidy(null), g = null, last = null, screen = 'home', tab = 'tree', tool = '', sel = null, moving = null, cursor = null, quietAim = false, past = [], look = '', heat = '', night = false, live = false, run = null, tipFor = 0, dirty = true, seen = {}, demo = null;
    var TABS = ['tree', 'shrub', 'climb', 'ground', 'water', 'thing'], LAYERS = ['sun', 'flood', 'salt', 'dry'];
    function svg(d, fill) { return '<svg viewBox="0 0 24 24" aria-hidden="true"' + (fill ? ' class="fill"' : '') + '><path d="' + d + '"/></svg>'; }
    var ICON = { pause: svg('M8 5v14M16 5v14'), left: svg('M4 10h11a5 5 0 0 1 0 10h-3M8 6l-4 4 4 4'), turnL: svg('M4 12a8 8 0 1 0 3-6.2M4 4v4.5h4.5'), turnR: svg('M20 12a8 8 0 1 1-3-6.2M20 4v4.5h-4.5'), moon: svg('M20 14A8.5 8.5 0 0 1 10 4a8.5 8.5 0 1 0 10 10z'), sun: svg('M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6L19 19M5 19l1.4-1.4M17.6 6.4L19 5'), layer: svg('M12 3l9 5-9 5-9-5zM3 12.5l9 5 9-5M3 17l9 5 9-5'), close: svg('M6 6l12 12M18 6L6 18'), check: svg('M5 13l5 5 9-11'), star: svg('M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z', true), flood: svg('M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z'), salt: svg('M12 3l7 4v10l-7 4-7-4V7zM5 7l7 4 7-4M12 11v10'), dry: svg('M3 20l4-7 3 3 4-9 3 6 4 7zM17 4v2M21 6l-1.5 1.5'), leaf: svg('M5 19C5 9 11 4 20 4c0 9-5 15-15 15zM5 19l8-8'), book: svg('M5 4h12a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2zM5 17a2 2 0 0 1 2-2h12'), move: svg('M12 3v18M3 12h18M12 3l-3 3M12 3l3 3M12 21l-3-3M12 21l3-3M3 12l3-3M3 12l3 3M21 12l-3-3M21 12l-3 3'), bin: svg('M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13'), warn: svg('M12 3l10 18H2zM12 10v5M12 18v.4') };
    var LIGHT = { sun: 'sun', flood: 'flood', salt: 'salt', dry: 'dry' };
    function pic(name, cls) { var i = GardenPlan.names.indexOf(name); return '<i class="pic ' + (cls || '') + '" style="background-position:' + (i / (GardenPlan.names.length - 1) * 100).toFixed(3) + '% 0"></i>'; }
    function nameOf(k) { return P[k] ? X('p_' + k) : X(k); }
    function costOf(k) { return (P[k] || TH[k]).cost; }
    function plotName(key) { return typeof key === 'number' ? X('day') : X(key); }
    function wide() { return innerWidth >= 1080 && innerHeight >= 520; } function lying() { return !wide() && innerWidth > innerHeight * 1.15; }
    function view3() { return G3 && look !== 'plan'; } function planOn() { return !G3 || look !== '3d'; }
    /** Tên mùa nằm giữa câu thì chữ đầu viết thường (trừ khi câu mở đầu bằng tên mùa). */
    function seasonIn(key, s) { var name = X('s' + s), line = X(key, { season: '\u0001' }), first = line.charAt(0) === '\u0001'; return line.replace('\u0001', first || /^(en|ja|ko|zh|hi|ar)$/.test(GardenText.lang()) ? name : name.charAt(0).toLocaleLowerCase(GardenText.lang()) + name.slice(1)); }
    function busy() { return !veil.hidden; }

    /* Lưu và lượt chơi */
    function save() { keep.now = g && screen !== 'home' && g.step < C.SEASONS ? g : keep.now; keep.view = look; G9K.save(keep); }
    function opened() { if (g.free || live) return; live = true; G9K.roundStart(); }
    function meet(k) { var id = 'garden-' + k; if (keep.met[id]) return; keep.met[id] = 1; G9K.learn(id); }

    /* Lời của Chip */
    function say(key, params, bad) { var t = $('tip'); t.lastElementChild.textContent = X(key, params); t.hidden = false; t.classList.toggle('bad', !!bad); t.style.animation = 'none'; void t.offsetWidth; t.style.animation = ''; tipFor = bad ? 4 : 9; }
    function hush() { $('tip').hidden = true; tipFor = 0; }

    /* Vẽ */
    function dress() {
        if (!g && !demo) return; var it = screen === 'home' ? demo : g, s = run ? run.s : screen === 'home' || it.step < 2 ? 1 : 2, at = run || screen === 'end' ? null : moving || sel || cursor, bad = !!(tool && cursor && !moving && C.why(it, tool, cursor[0], cursor[1]));
        if (screen !== 'home' && planOn() || screen === 'home' && !G3) plan.draw(run ? run.shown : it, { heat: heat, season: s, mark: screen === 'home' ? null : at, bad: bad, dots: true, top: 56, low: view.classList.contains('split') && !wide() || app.classList.contains('short') ? 6 : 48 });
        if (G3) { G3.set(run ? run.shown : it); G3.season(s, run || screen === 'home' || screen === 'end' ? s : null); G3.heat(heat); G3.night(night); G3.mark(screen === 'home' ? null : at, bad ? 0xe0482a : 0xffffff); G3.guests(run ? run.res.guests * 2 : it.step ? (it.guests[it.step - 1] || 0) * 2 : Math.min(8, Object.keys(it.cells).length)); }
    }
    function size() {
        app.className = 'app ' + (wide() ? 'wide' : lying() ? 'lying' + (innerHeight >= 520 ? ' mid' : '') : 'tall' + (innerHeight < 690 ? ' short' : '')) + ' ' + screen + (sel && screen === 'design' ? ' picked' : ''); var both = G3 && look === 'split' && screen !== 'home';
        view.classList.toggle('split', !!both); flat.hidden = screen === 'home' ? !!G3 : !planOn(); deep.hidden = screen === 'home' ? !G3 : !view3(); if (G3 && !deep.hidden) { G3.size(); G3.shift(!wide() && !lying() ? 0 : screen === 'home' || screen === 'end' ? .19 : 0, wide() || lying() ? 0 : screen === 'home' ? .27 : screen === 'end' ? .2 : 0); } dirty = true;
    }
    function bars() {
        $('name').textContent = plotName(g.key); $('year').innerHTML = [0, 1, 2].map(function (s) { return '<i class="' + (s < g.step ? 'past' : s === g.step ? 'now' : '') + '">' + X('s' + s) + '</i>'; }).join('');
        $('work').innerHTML = ICON.leaf + '<b>' + (g.free ? X('workFree') : X('work', { n: g.left })) + '</b>'; shop(); info(); acts(); tools(); app.classList.toggle('picked', !!sel); dirty = true;
    }
    function shop() {
        $('tabs').innerHTML = TABS.map(function (t) { return '<button type="button" role="tab" data-tab="' + t + '" aria-selected="' + (t === tab) + '">' + X(t) + '</button>'; }).join('');
        var list = tab === 'thing' ? Object.keys(TH) : Object.keys(P).filter(function (k) { return P[k].group === tab; });
        $('items').innerHTML = list.map(function (k) { var poor = !g.free && costOf(k) > g.left; return '<button type="button" class="item' + (poor ? ' poor' : '') + '" data-item="' + k + '" aria-pressed="' + (tool === k) + '">' + pic(k) + '<span>' + nameOf(k) + '</span><small>' + (g.free ? '' : X('cost', { n: costOf(k) })) + '</small>' + (P[k] && P[k].toxic === 2 ? '<em aria-hidden="true">' + ICON.warn + '</em>' : '') + '</button>'; }).join('');
    }
    function pips(n) { return '<span class="pips">' + [1, 2, 3].map(function (i) { return '<i class="' + (i <= n ? 'on' : '') + '"></i>'; }).join('') + '</span>'; }
    function bear(k) { var a = P[k], lo = X('light' + a.light[0]), hi = X('light' + a.light[1]); return '<ul class="needs"><li class="lit">' + ICON.sun + '<b>' + X('needs') + '</b><span>' + (a.light[0] === a.light[1] ? hi : X('from', { a: lo, b: hi })) + '</span></li>' + (a.at === 'pond' ? '' : ['dry', 'flood', 'salt'].map(function (q) { return '<li>' + ICON[LIGHT[q]] + '<b>' + X('l_' + q) + '</b>' + pips(a[q]) + '</li>'; }).join('')) + '</ul>'; }
    function ground(x, y) { var t = C.tile(g, x, y); return '<ul class="needs"><li class="lit">' + ICON.sun + '<b>' + X('l_sun') + '</b><span>' + X('light' + t.sun) + '</span></li>' + ['dry', 'flood', 'salt'].map(function (q) { return '<li>' + ICON[LIGHT[q]] + '<b>' + X('l_' + q) + '</b>' + pips(t[q]) + '</li>'; }).join('') + '</ul>'; }
    function meter(n, col) { return '<span class="meter"><u style="width:' + Math.round(n) + '%;background:' + (col || '') + '"></u></span>'; }
    /** Bảng "Vườn tới lúc này": đổi ngay khi thêm bớt một món. */
    function soFar() {
        var q = C.parts(g), n = 0; C.each(g, function (c) { if (c.p) n++; }); var rows = [['health', g.step || null], ['shade', 1], ['guests', g.step || null], ['water', g.step > 1 || null], ['asks', 1]];
        return '<h2>' + X('soFar') + ' <small>' + X('count', { n: n }) + '</small></h2><div class="parts">' + rows.map(function (r) { var k = r[0]; return '<div><span>' + X('h_' + k) + '</span>' + (r[1] === null ? '<em>' + X('later') + '</em>' : meter(q[k] / C.MAX[k] * 100) + '<b>' + fmt(q[k]) + '</b>') + '</div>'; }).join('') + '</div><h3>' + X('askTitle') + '</h3><ul class="asks">' + C.asks(g).map(function (a) { return '<li class="' + (a.ok ? 'ok' : '') + '"><i>' + (a.ok ? ICON.check : '') + '</i>' + X('q_' + a.k) + (a.need > 1 ? ' <b>' + fmt(a.have) + '/' + fmt(a.need) + '</b>' : '') + '</li>'; }).join('') + '</ul>';
    }
    function info() {
        var box = $('info'), top = '', c = sel && C.cell(g, sel[0], sel[1]);
        if (sel && c && c.p) {
            var a = P[c.p], why = g.step ? C.strain(g, sel[0], sel[1], Math.min(2, g.step)) : []; top = '<div class="card"><div class="who">' + pic(c.p, 'big') + '<div><b>' + nameOf(c.p) + '</b><i class="sci" lang="la">' + a.sci + '</i>' + (g.step ? '<span class="hp">' + X('health', { n: c.h }) + meter(c.h, c.h >= C.FINE ? '#2f9e5b' : c.h >= 40 ? '#e8912a' : '#c23a1c') + '</span>' : '') + '</div></div><div class="btns"><button type="button" data-do="move">' + ICON.move + X('move') + '</button>' + (c.f === 'pond' || c.u ? '' : '<button type="button" data-do="cover">' + pic('mulch', 'tiny') + X('cover') + '</button>') + (c.m || c.f === 'pond' ? '' : '<button type="button" data-do="raise">' + pic('mound', 'tiny') + X('raise') + '</button>') + '<button type="button" data-do="remove">' + ICON.bin + X('remove') + '</button><button type="button" class="shutCard" data-do="drop" aria-label="' + X('close') + '">' + ICON.close + '</button></div><h4>' + X('tile') + '</h4>' + ground(sel[0], sel[1]) + '<h4 class="more">' + nameOf(c.p) + '</h4><div class="more">' + bear(c.p) + '</div></div>';
        } else if (sel) top = '<div class="card"><h4>' + X('tile') + (c ? ': ' + nameOf(c.f || 'mound') : '') + '</h4>' + '<div class="btns' + (c ? '' : ' bare') + '">' + (c ? '<button type="button" data-do="remove">' + ICON.bin + X('remove') + '</button>' : '') + '<button type="button" class="shutCard" data-do="drop" aria-label="' + X('close') + '">' + ICON.close + '</button></div>' + ground(sel[0], sel[1]) + '</div>';
        else if (tool) { var p = P[tool]; top = '<div class="card"><div class="who">' + pic(tool, 'big') + '<div><b>' + nameOf(tool) + '</b>' + (p ? '<i class="sci" lang="la">' + p.sci + '</i>' : '') + (p && p.toxic ? '<span class="bad">' + ICON.warn + X(p.toxic === 2 ? 'poison' : 'poisonRaw') + '</span>' : p && p.shade ? '<span class="cool">' + X('shadeGives') + '</span>' : '') + '</div></div>' + (p ? bear(tool) + '<p class="fact more">' + X('f_' + tool) + '</p>' : '<p class="fact">' + X(tool + 'Say') + '</p>') + '</div>'; }
        box.innerHTML = top + '<div class="far">' + soFar() + '<div class="ahead"><h3>' + X('ahead') + '</h3>' + [0, 1, 2].map(function (s) { return '<div class="s' + s + (s < g.step ? ' gone' : '') + '"><b>' + X('s' + s) + '</b><small>' + X('m' + s) + '</small><p>' + X(s === 2 && C.plotOf(g.key).salt ? 's2Salt' : 's' + s + 'Say') + '</p></div>'; }).join('') + '</div></div>'; box.classList.toggle('hasCard', !!top);
    }
    function acts() {
        var n = C.asks(g).filter(function (a) { return a.ok; }).length; $('acts').innerHTML = '<button type="button" class="plain sq" data-do="undo" aria-label="' + X('undo') + '"' + (past.length ? '' : ' disabled') + '>' + ICON.left + '</button><button type="button" class="plain peek" data-do="far"><span>' + X('h_shade') + ' <b>' + Math.round(C.parts(g).shade / C.MAX.shade * 100) + '%</b></span><span>' + X('h_asks') + ' <b>' + n + '/3</b></span></button><button type="button" class="cta call" data-do="call">' + seasonIn('call', g.step) + '</button>';
    }
    function tools() {
        var salty = !!C.plotOf(g.key).salt; $('tools').innerHTML = (G3 ? '<div class="seg" role="group">' + [['plan', 'plan'], ['split', 'split'], ['3d', 'three']].map(function (v) { return '<button type="button" data-view="' + v[0] + '" aria-pressed="' + (look === v[0]) + '">' + X(v[1]) + '</button>'; }).join('') + '</div>' : '') + '<div class="side"><button type="button" class="pill' + (heat ? ' on' : '') + '" data-do="layer" aria-pressed="' + !!heat + '">' + (heat ? ICON[LIGHT[heat]] + X('l_' + heat) : ICON.layer + X('layer')) + '</button>' + (view3() ? '<button type="button" class="round" data-do="turnL" aria-label="' + X('turnL') + '">' + ICON.turnL + '</button><button type="button" class="round" data-do="turnR" aria-label="' + X('turnR') + '">' + ICON.turnR + '</button><button type="button" class="round" data-do="night" aria-label="' + X(night ? 'daytime' : 'night') + '">' + (night ? ICON.sun : ICON.moon) + '</button>' : '') + '</div>';
        $('legend').hidden = !heat; $('legend').innerHTML = heat ? '<span>' + X('low') + '</span><i class="g-' + heat + '"></i><span>' + X('high') + '</span>' : ''; tools.salty = salty;
    }

    /* Chạm */
    function remember() { past.push(JSON.stringify(g)); if (past.length > 30) past.shift(); }
    function spotAt(at, up) { var r = (view3() && look !== 'split' || look === 'split' && deep.contains(document.activeElement)) ? deep : flat, p = G3 && !deep.hidden ? G3.where(at[0], at[1], up || .4) : plan.where(at[0], at[1]), b = (G3 && !deep.hidden ? deep : r).getBoundingClientRect(); return [b.left + p[0], b.top + p[1]]; }
    function changed() { bars(); save(); }
    function act(at) {
        if (screen !== 'design' || !at) return; var x = at[0], y = at[1], c = C.cell(g, x, y), no; if (!quietAim) cursor = at;
        if (moving) { if (moving[0] === x && moving[1] === y) { moving = null; hush(); return bars(); } var before = JSON.stringify(g); no = C.move(g, moving[0], moving[1], x, y); if (no) { say(no, null, true); FX.sound('bad'); dirty = true; return; } past.push(before); sel = at; moving = null; hush(); pop(at); return changed(); }
        var layer = tool === 'mulch' || tool === 'mound', climbs = c && !c.p && (c.f === 'pond' || c.f === 'frame');
        if (tool && !(c && (c.p || c.f && !climbs) && !layer)) {
            var was = JSON.stringify(g); no = C.put(g, tool, x, y); if (no) { sel = c ? at : null; say(no, null, true); FX.sound('bad'); return bars(); }
            past.push(was); sel = null; if (P[tool]) { meet(tool); if (tool === 'oleander' && C.plotOf(g.key).kids) say('q_safe', null, true); } if (tool === 'mulch') meet('mulch'); if (tool === 'mound') meet('mound'); pop(at); if (seen.pick) { delete seen.pick; hush(); } var n = Object.keys(g.cells).length; if (n === 3 && !keep.plays) say('t_layer'); if (n === 7 && !keep.plays) say('t_ready'); return changed();
        }
        sel = sel && sel[0] === x && sel[1] === y ? null : C.ch(C.plotOf(g.key), x, y) === '.' ? at : null; if (sel) { tool = ''; FX.sound('tap'); } bars();
    }
    function pop(at) { var p = spotAt(at, .3); FX.sound('drop'); FX.burst(p[0], p[1], '#8fca54', 8); }
    var DO = {
        undo: function () { if (!past.length) return; var step = g.step; g = JSON.parse(past.pop()); if (g.step !== step) past = []; sel = moving = null; FX.sound('tap'); changed(); },
        move: function () { if (!sel) return; moving = sel; tool = ''; say('moveTip'); bars(); },
        remove: function () { if (!sel) return; remember(); C.take(g, sel[0], sel[1]); if (!C.cell(g, sel[0], sel[1])) sel = null; FX.sound('drop'); changed(); },
        drop: function () { sel = moving = null; FX.sound('tap'); bars(); },
        cover: function () { extra('mulch'); }, raise: function () { extra('mound'); },
        far: function () { sheet('<div class="farSheet">' + soFar() + '</div>' + button('close', X('close'), 'plain wide1')); on('close', shut); },
        layer: function () { var list = [''].concat(LAYERS.filter(function (k) { return k !== 'salt' || C.plotOf(g.key).salt; })); heat = list[(list.indexOf(heat) + 1) % list.length]; FX.sound('tap'); tools(); dirty = true; },
        turnL: function () { spinTo -= Math.PI / 4; }, turnR: function () { spinTo += Math.PI / 4; }, night: function () { night = !night; tools(); dirty = true; }, call: forecast,
    };
    function extra(k) { if (!sel) return; var no = C.why(g, k, sel[0], sel[1]); if (no) { say(no, null, true); return; } remember(); C.put(g, k, sel[0], sel[1]); meet(k); pop(sel); changed(); }
    app.addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b || busy() || screen !== 'design') return; var d = b.dataset;
        if (d.tab) { tab = d.tab; FX.sound('tap'); shop(); $('items').scrollLeft = $('items').scrollTop = 0; } else if (d.item) { tool = tool === d.item ? '' : d.item; sel = moving = null; FX.sound('tap'); var left = $('items').scrollLeft, top = $('items').scrollTop; bars(); $('items').scrollLeft = left; $('items').scrollTop = top; }
        else if (d.view) { look = d.view; size(); tools(); save(); } else if (d.do && DO[d.do]) DO[d.do]();
    });
    // Kéo để xoay, chụm hai ngón hay lăn chuột để phóng; chạm nhanh là chọn ô.
    var fingers = {}, down = null, spinTo = 0, spread = 0;
    /** Khung vừa đổi cỡ mà chưa vẽ lại thì vẽ ngay, để điểm chạm rơi đúng ô đang thấy. */
    function settleView() { if (dirty || flat.clientHeight !== settleView.h || deep.clientHeight !== settleView.d) { settleView.h = flat.clientHeight; settleView.d = deep.clientHeight; size(); dirty = false; dress(); } }
    function local(e, el) { var r = el.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
    [flat, deep].forEach(function (el) {
        el.addEventListener('pointerdown', function (e) { fingers[e.pointerId] = [e.clientX, e.clientY]; down = { x: e.clientX, y: e.clientY, far: false }; quietAim = e.pointerType !== 'mouse'; if (quietAim) cursor = null; spread = 0; try { el.setPointerCapture(e.pointerId); } catch (_e) { /* con trỏ giả khi thử */ } });
        el.addEventListener('pointermove', function (e) {
            var f = fingers[e.pointerId]; if (!f) { if (e.pointerType === 'mouse' && screen === 'design' && (tool || moving)) { var h = (el === flat ? plan : G3).pick.apply(null, local(e, el)); if (h && (!cursor || h[0] !== cursor[0] || h[1] !== cursor[1])) { cursor = h; dirty = true; } } return; }
            var dx = e.clientX - f[0], dy = e.clientY - f[1]; f[0] = e.clientX; f[1] = e.clientY; if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 9) down.far = true; if (el !== deep || !G3 || busy()) return; var ids = Object.keys(fingers);
            if (ids.length === 2) { var a = fingers[ids[0]], b = fingers[ids[1]], s = Math.hypot(a[0] - b[0], a[1] - b[1]); if (spread) G3.zoom(spread / s); spread = s; down = null; } else if (down && down.far) G3.turn(-dx * .008, dy * .006);
        });
        el.addEventListener('pointerup', function (e) { delete fingers[e.pointerId]; if (down && !down.far && !busy() && screen === 'design') { settleView(); act((el === flat ? plan : G3).pick.apply(null, local(e, el))); } down = null; }); el.addEventListener('pointercancel', function (e) { delete fingers[e.pointerId]; down = null; });
    });
    deep.addEventListener('wheel', function (e) { if (G3 && !busy()) { e.preventDefault(); G3.zoom(e.deltaY > 0 ? 1.08 : .926); } }, { passive: false });
    addEventListener('keydown', function (e) {
        if (e.key === 'Escape') { if (busy()) { if (screen === 'design' && veil.dataset.soft) shut(); return; } if (moving || sel || tool) { moving = sel = null; tool = ''; bars(); } return; } if (screen !== 'design' || busy()) return; var step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key], p = C.plotOf(g.key), onButton = document.activeElement && document.activeElement.tagName === 'BUTTON';
        if (step) { quietAim = false; cursor = cursor || [Math.floor(p.cols / 2), Math.floor(p.rows / 2)]; cursor = [Math.max(0, Math.min(p.cols - 1, cursor[0] + step[0])), Math.max(0, Math.min(p.rows - 1, cursor[1] + step[1]))]; if (sel) { sel = null; info(); } dirty = true; e.preventDefault(); }
        else if ((e.key === 'Enter' || e.key === ' ') && !onButton && cursor) { act(cursor); e.preventDefault(); } else if (e.key === 'Delete' || e.key === 'Backspace') DO.remove(); else if (/^z$/i.test(e.key)) DO.undo();
    });

    /* Các trang phủ */
    function sheet(html, cls, soft) { veil.innerHTML = '<div class="sheet">' + html + '</div>'; veil.className = 'veil ' + (cls || ''); veil.dataset.soft = soft === false ? '' : '1'; veil.hidden = false; var f = veil.querySelector('.cta') || veil.querySelector('button'); if (f) f.focus({ preventScroll: true }); veil.firstElementChild.scrollTop = 0; }
    function shut() { veil.hidden = true; veil.innerHTML = ''; }
    function button(id, label, cls) { return '<button type="button" id="' + id + '" class="' + (cls || 'cta') + '">' + label + '</button>'; }
    function on(id, fn) { var b = $(id); if (b) b.onclick = function () { FX.sound('tap'); fn(); }; }
    function head(title, id) { return '<div class="head"><h1>' + title + '</h1><button type="button" class="round" id="' + id + '" aria-label="' + X('close') + '">' + ICON.close + '</button></div>'; }
    function show(on) { ['top', 'tools', 'acts'].forEach(function (id) { $(id).hidden = !on; }); $('shop').hidden = $('info').hidden = !on; }
    function stars(n) { return '<div class="stars" role="img" aria-label="' + n + '/3">' + [1, 2, 3].map(function (i) { return '<i class="' + (i <= n ? 'on' : '') + '">' + ICON.star + '</i>'; }).join('') + '</div>'; }
    function thumb(cv, key, n) { var r = Math.min(2, devicePixelRatio || 1), w = cv.clientWidth || 100, h = cv.clientHeight || 80, garden = C.fresh(key); if (n !== undefined && n >= 0) C.plant(garden, n); cv.width = w * r; cv.height = h * r; var c = cv.getContext('2d'), p = C.plotOf(key), s = Math.min((w - 6) / (p.cols + .24), (h - 6) / (p.rows + .3)); c.setTransform(r, 0, 0, r, 0, 0); GardenPlan.paint(c, garden, (w - s * p.cols) / 2, (h - s * p.rows) / 2, s, { season: 1, grid: false }); }
    function thumbs() { GardenPlan.ready(function () { veil.querySelectorAll('canvas[data-key]').forEach(function (cv) { thumb(cv, cv.dataset.day ? +cv.dataset.key : cv.dataset.key, cv.dataset.n === undefined ? 0 : +cv.dataset.n); }); }); }

    function home() {
        screen = 'home'; run = null; heat = ''; night = false; show(false); hush(); $('legend').hidden = true; if (!demo) { demo = C.plant(C.fresh('home'), 0); ['myrtle 5,5', 'flame 1,3', 'pea 6,3', 'jasmine 0,6 2,6'].forEach(function (l) { var a = l.split(' '); a.slice(1).forEach(function (q) { demo.left = 99; q = q.split(',').map(Number); if (a[0] === 'pea') C.put(demo, 'frame', q[0], q[1]); C.put(demo, a[0], q[0], q[1]); }); }); } size();
        var now = keep.now, today = C.dayOf(Date.now()), day = keep.day && keep.day.n === today ? keep.day.best : 0;
        sheet('<div class="hello"><img src="chip.svg" alt="" width="84" height="91"><div><h1>' + X('title') + '</h1><p class="sub">' + X('sub') + '</p></div></div>' + (now ? button('resume', X('resume') + '<small>' + X('resumeAt', { name: plotName(now.key), season: X('s' + Math.min(2, now.step)) }) + '</small>') : '') + '<h2>' + X('choose') + '</h2><div class="plots"><button type="button" class="plot today" data-key="' + today + '"><canvas data-key="' + today + '" data-day="1"></canvas><span><b>' + X('day') + '</b><small>' + X('daySay') + '</small><em>' + (day ? X('best', { n: day }) : X('none')) + '</em></span></button>' + D.PLOTS.map(function (p) { var b = keep.best[p.id] || 0; return '<button type="button" class="plot" data-key="' + p.id + '"><canvas data-key="' + p.id + '"></canvas><span><b>' + X(p.id) + '</b><small>' + X(p.id + 'Say') + '</small><em>' + (b ? '<i>' + [1, 2, 3].map(function (i) { return i <= C.stars(b) ? '★' : '☆'; }).join('') + '</i> ' + X('best', { n: b }) : X('none')) + '</em></span></button>'; }).join('') + '</div><div class="two">' + button('book', ICON.book + X('book'), 'plain') + button('free', ICON.leaf + X('free'), 'plain') + '</div>', 'home', false);
        thumbs(); on('resume', function () { enter(now); }); on('book', function () { book(home); }); on('free', freePick); veil.querySelectorAll('.plot').forEach(function (b) { b.onclick = function () { FX.sound('tap'); var k = b.dataset.key, key = /^\d+$/.test(k) ? +k : k; if (keep.now && Object.keys(keep.now.cells).length && !keep.now.free) ask(function () { begin(key); }); else begin(key); }; });
    }
    function ask(yes) { sheet('<h1>' + X('leave') + '</h1><p class="sub">' + X('leaveSay') + '</p>' + button('no', X('no')) + button('yes', X('yes'), 'plain wide1'), 'home', false); on('no', home); on('yes', yes); }
    function freePick() { sheet(head(X('free'), 'x') + '<p class="sub">' + X('freeSay') + '</p><div class="plots">' + D.PLOTS.map(function (p) { return '<button type="button" class="plot" data-key="' + p.id + '"><canvas data-key="' + p.id + '" data-n="-1"></canvas><span><b>' + X(p.id) + '</b><small>' + X(p.id + 'Say') + '</small></span></button>'; }).join('') + '</div>', 'home', false); thumbs(); on('x', home); veil.querySelectorAll('.plot').forEach(function (b) { b.onclick = function () { FX.sound('tap'); enter(C.fresh(b.dataset.key, true)); }; }); }
    /** Chọn đất trống hay một mẫu gợi ý. */
    function begin(key) {
        var id = C.plotOf(key).id; sheet(head(X('begin'), 'x') + '<p class="sub">' + plotName(key) + '. ' + X(id + 'Say') + '</p><div class="starts">' + [-1, 0, 1].map(function (n) { return '<button type="button" class="startCard" data-n="' + n + '"><canvas data-key="' + key + '"' + (typeof key === 'number' ? ' data-day="1"' : '') + ' data-n="' + n + '"></canvas><b>' + (n < 0 ? X('empty') : X('sketch', { n: n + 1 })) + '</b></button>'; }).join('') + '</div><p class="fine">' + X('sketchSay') + '</p>', 'home', false);
        thumbs(); on('x', home); veil.querySelectorAll('.startCard').forEach(function (b) { b.onclick = function () { FX.sound('tap'); var n = +b.dataset.n, it = C.fresh(key); if (n >= 0) C.plant(it, n); enter(it); }; });
    }
    function enter(garden) {
        g = garden; screen = 'design'; run = null; past = []; tool = ''; sel = moving = cursor = null; tab = 'tree'; shut(); show(true); if (!look) look = wide() ? 'split' : '3d'; size(); if (g.step >= C.SEASONS) return finish(); opened(); bars(); save();
        if (!keep.plays && !Object.keys(g.cells).length) { seen.pick = 1; say('t_pick'); } else if (!keep.plays && !g.step) say('t_layer');
    }
    function pause() { if (screen !== 'design' && screen !== 'run' || busy()) return; sheet('<h1>' + X('pause') + '</h1><p class="sub">' + plotName(g.key) + '</p>' + button('go', X('go')) + '<div class="two">' + button('book', ICON.book + X('book'), 'plain') + button('out', X('toHome'), 'plain') + '</div>', '', false); on('go', shut); on('book', function () { book(function () { shut(); pause(); }); }); on('out', function () { if (run) settle(); if (screen === 'end') return; save(); home(); }); }

    /* Một mùa */
    function forecast() {
        var n = 0, s = g.step, salty = C.plotOf(g.key).salt; C.each(g, function (c) { if (c.p) n++; }); if (n < 3) return say('few', null, true); tool = ''; sel = moving = null; bars();
        function draw() { sheet('<div class="season s' + s + '"><b>' + X('s' + s) + '</b><span>' + X('m' + s) + '</span></div><p class="sub">' + X(s === 2 && salty ? 's2Salt' : 's' + s + 'Say') + '</p>' + (s ? '<h2>' + X('can') + '</h2><div class="cans" role="group">' + [0, 1, 2].map(function (w) { return '<button type="button" data-w="' + w + '" aria-pressed="' + (g.water === w) + '">' + X('can' + w) + '</button>'; }).join('') + '</div><p class="fine">' + X('canSay') + '</p>' : '') + button('start', X('start')) + button('back', X('back'), 'plain wide1'), 'low'); veil.querySelectorAll('[data-w]').forEach(function (b) { b.onclick = function () { g.water = +b.dataset.w; FX.sound('tap'); draw(); }; }); on('start', function () { shut(); play(); }); on('back', shut); }
        draw();
    }
    function play() {
        var before = JSON.parse(JSON.stringify(g)), res = C.season(g); past = []; heat = ''; run = { t: 0, s: res.season, res: res, shown: before, floated: false, fast: 1 }; screen = 'run'; hush(); size(); save(); if (res.season === 2) { C.each(g, function (c, x, y) { if (c.f === 'pond') meet('store'); }); if (C.plotOf(g.key).salt) meet('salt'); } if (res.guests >= 3) meet('guests');
        $('tools').innerHTML = $('acts').innerHTML = ''; $('acts').innerHTML = '<div class="now"><b>' + X('s' + res.season) + '</b><span>' + X('m' + res.season) + '</span>' + meter(0) + '</div><button type="button" class="plain" id="skip">' + X('skip') + '</button>'; on('skip', function () { if (run) run.fast = 5; }); $('year').innerHTML = [0, 1, 2].map(function (s) { return '<i class="' + (s < res.season ? 'past' : s === res.season ? 'now' : '') + '">' + X('s' + s) + '</i>'; }).join('');
    }
    function passing(dt) {
        run.t += dt * run.fast; var T = 5.6, k = Math.min(1, run.t / T), e = Math.max(0, Math.min(1, (k - .25) / .55)); run.res.news.forEach(function (n) { var c = C.cell(run.shown, n.x, n.y); c.h = Math.round(n.was + (n.h - n.was) * e); }); var u = $('acts').querySelector('.meter u'); if (u) u.style.width = k * 100 + '%'; dirty = true;
        if (k > .5 && !run.floated) { run.floated = true; run.res.news.slice().sort(function (a, b) { return Math.abs(b.h - b.was) - Math.abs(a.h - a.was); }).slice(0, 9).forEach(function (n) { var d = n.h - n.was; if (!d) return; var p = spotAt([n.x, n.y], 1); FX.float(p[0], p[1], (d > 0 ? '+' : '−') + fmt(Math.abs(d)), d > 0 ? '#b6f58a' : '#ffb39c'); }); FX.sound('good'); }
        if (k >= 1) settle();
    }
    function settle() { var res = run.res; run = null; if (g.step >= C.SEASONS) return finish(); screen = 'design'; size(); bars(); report(res); }
    function tired(res) { return res.news.filter(function (n) { return n.h < C.FINE || n.bad.length && n.bad[0].n >= 15; }).sort(function (a, b) { return a.h - b.h; }).slice(0, 3); }
    function report(res) {
        var bad = tired(res); sheet('<h1>' + seasonIn('after', res.season) + '</h1><p class="sub">' + X('guestsNow', { n: res.guests, all: C.GUESTS }) + '. ' + X(bad.length ? 'afterSome' : 'afterGood') + '</p>' + bad.map(function (n) { var w = n.bad[0]; return '<div class="ill">' + pic(n.p) + '<div><b>' + nameOf(n.p) + (w ? ': ' + X('w_' + w.k) : '') + '</b>' + (w ? '<span>' + X('a_' + w.k) + '</span>' : '') + '</div>' + '<em class="' + (n.h < 40 ? 'low' : '') + '">' + fmt(n.h) + '</em></div>'; }).join('') + button('fix', X('fix')), 'low'); on('fix', function () { shut(); if (!g.free) say('t_fix', { n: C.EXTRA }); });
        FX.sound(bad.length ? 'tap' : 'win');
    }
    function finish() {
        var n = C.score(g), q = C.parts(g), s = C.stars(n), record = false, day = typeof g.key === 'number'; screen = 'end'; run = null; last = g; keep.now = null; show(false); hush(); size();
        if (!g.free) { if (day) { if (!keep.day || keep.day.n !== g.key || n > keep.day.best) { record = !!keep.day && keep.day.n === g.key; keep.day = { n: g.key, best: n }; } } else if (n > (keep.best[g.key] || 0)) { record = !!keep.best[g.key]; keep.best[g.key] = n; } keep.plays++; if (live) { live = false; G9K.roundEnd(n); } } G9K.save(keep); dress();
        var bar = [300, 550, 750].filter(function (b) { return b > n; })[0];
        sheet('<h1>' + X('done') + '</h1>' + (g.free ? '<p class="sub">' + X('freeDone') + '</p>' : stars(s) + '<p class="score">' + X('points', { n: n }) + '</p>' + (record ? '<p class="record">' + X('record') + '</p>' : bar ? '<p class="sub">' + X('nextStar', { n: bar - n }) + '</p>' : '')) + '<div class="parts end">' + ['health', 'shade', 'guests', 'water', 'asks'].map(function (k) { return '<div><span>' + X('h_' + k) + '</span>' + meter(q[k] / C.MAX[k] * 100) + '<b>' + fmt(q[k]) + '</b></div>'; }).join('') + '</div>' + button('again', X('again')) + '<div class="two">' + button('see', X('look'), 'plain') + button('other', X('other'), 'plain') + '</div>', 'low endSheet', false);
        on('again', function () { var it = C.fresh(last.key, last.free), cells = last.cells; ['f', 'm', 'p', 'u'].forEach(function (part) { Object.keys(cells).forEach(function (id) { var a = id.split(','), c = cells[id], what = part === 'm' ? c.m && 'mound' : part === 'u' ? c.u && 'mulch' : c[part]; if (what) C.put(it, what, +a[0], +a[1]); }); }); enter(it); });
        on('other', home); on('see', function () { shut(); $('acts').hidden = false; $('acts').innerHTML = button('backEnd', X('back'), 'cta call'); size(); on('backEnd', function () { $('acts').hidden = true; finishAgain(); }); });
        if (!g.free && s) { FX.sound('win'); if (record || s === 3) FX.confetti(); }
        function finishAgain() { var html = endHtml; veil.innerHTML = html; veil.hidden = false; wire(); size(); } var endHtml = veil.innerHTML, handlers = ['again', 'see', 'other'].map(function (id) { return [id, $(id).onclick]; }); function wire() { handlers.forEach(function (h) { $(h[0]).onclick = h[1]; }); }
    }
    function book(back) {
        sheet(head(X('book'), 'x') + '<p class="sub">' + X('bookSay') + '</p><div class="pages">' + GardenNotes.PAGES.map(function (p) { var ok = keep.met[p.id]; return '<article class="page' + (ok ? '' : ' shut') + '">' + pic(p.plant || TH[p.k] ? p.k : p.k === 'store' ? 'pond' : p.k === 'salt' ? 'nipa' : 'hibiscus', 'big') + '<div><b>' + X((p.plant ? 'p_' : 'n_') + p.k) + '</b>' + (p.plant ? '<i class="sci" lang="la">' + P[p.k].sci + '</i>' : '') + '<p>' + X(ok ? 'f_' + p.k : 'locked') + '</p>' + (ok ? '<small>' + X('source') + ': <bdi>' + p.source + '</bdi></small>' : '') + '</div></article>'; }).join('') + '</div><p class="fine">' + X('model') + '</p>', 'bookSheet' + (screen === 'home' ? ' home' : ''), false); on('x', back);
    }

    /* Nạp 3D sau khi bản vẽ phẳng đã dùng được. Máy không có WebGL hoặc rất yếu thì ở lại bản 2D. */
    function deepOk() { if ((navigator.deviceMemory || 8) < 2 || navigator.connection && navigator.connection.saveData) return false; try { var c = document.createElement('canvas'); return !!(root3 = c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } } var root3 = null;
    function load3() {
        if (/[?&]flat=1/.test(location.search) || !deepOk()) { can3 = false; look = 'plan'; size(); return; } var ext = root3.getExtension('WEBGL_lose_context'); if (ext) ext.loseContext(); root3 = null;
        var list = ['../vendor/three-r128.min.js', 'models.js', 'scene.js']; (function next() { var src = list.shift(); if (!src) { try { G3 = Garden3D(deep, (navigator.deviceMemory || 8) < 4 || (navigator.hardwareConcurrency || 8) < 4); can3 = true; } catch (e) { G3 = null; can3 = false; look = 'plan'; } if (g && screen === 'design') { size(); bars(); } else size(); return; } var s = document.createElement('script'); s.src = src; s.onload = next; s.onerror = function () { can3 = false; look = 'plan'; size(); }; document.head.appendChild(s); })();
        deep.addEventListener('webglcontextlost', function (e) { e.preventDefault(); G3 = null; look = 'plan'; size(); if (g && screen === 'design') bars(); });
    }
    var before = 0; function frame(now) {
        requestAnimationFrame(frame); if (document.hidden) { before = now; return; } var real = Math.min(.25, (now - before) / 1000 || 0), dt = Math.min(.05, real); before = now; if (tipFor > 0 && !busy()) { tipFor -= dt; if (tipFor <= 0) hush(); }
        if (run && !busy()) passing(real); if (dirty) { dirty = false; dress(); }
        if (G3 && !deep.hidden) { if (screen === 'home') G3.turn(dt * .09); if (Math.abs(spinTo) > .002) { var d = spinTo * Math.min(1, dt * 9); spinTo -= d; G3.turn(d); } G3.frame(run && busy() ? 0 : dt, real); }
        GardenSound.tick(run ? run.s : 1, run && run.s === 0 && !busy() ? 1 : 0, screen === 'home');
    }
    document.addEventListener('visibilitychange', function () { if (document.hidden) { if (screen !== 'home' && g) save(); if (screen === 'run') pause(); } });
    addEventListener('resize', size); if (window.ResizeObserver) new ResizeObserver(function () { size(); }).observe(view);
    document.title = X('title'); var bp = $('bPause'); bp.innerHTML = ICON.pause; bp.setAttribute('aria-label', X('pause')); bp.onclick = pause; flat.setAttribute('aria-label', X('plan')); deep.setAttribute('aria-label', X('three'));
    var sb = FX.soundButton($('soundSlot')), named = function () { sb.setAttribute('aria-label', X(FX.soundOn() ? 'mute' : 'sound')); }; sb.addEventListener('click', named); named(); GardenPlan.ready(function () { dirty = true; });

    G9K.load({ progress: C.reached, round: C.ROUND, show: C.label }).then(function (saved) {
        keep = C.tidy(saved); look = keep.view; home(); requestAnimationFrame(frame); G9K.ready(); load3();
        window.GardenNow = { garden: function () { return g; }, keep: function () { return keep; }, screen: function () { return screen; }, look: function () { return look; }, deep: function () { return G3; }, can3: function () { return can3; }, tool: function (k) { tool = k; bars(); }, tap: act, enter: enter, begin: begin, play: function () { shut(); play(); }, skip: function () { if (run) run.fast = 60; }, where: function (x, y) { settleView(); return spotAt([x, y]); } };
    });
});
