/** Chip chinh phục tháp cao nhất Thế Giới · Game9K. Luật ở core.js, hình ở art.js, chữ ở locales/. docs/nghiep-vu/122-chip-chinh-phuc-thap-cao-nhat.md */
TowerText.load(function () {
    'use strict';
    var C = TowerCore, A = TowerArt, X = TowerText.t, N = TowerNotes.PAGES, F = TowerData, $ = function (id) { return document.getElementById(id); };
    var field = $('field'), still = $('still'), view = $('view'), sg = still.getContext('2d'), vg = view.getContext('2d'), panel = $('panel'), veil = $('veil'), tip = $('tip'), over = $('over'), face = new Image(); face.src = 'chip.svg';
    var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var W = 0, H = 0, wide = false, v = { x: 0, y: 0, w: 1, h: 1 }, q = Math.min(2, window.devicePixelRatio || 1), t = 0, last = 0, slow = 0, painted = '', kept = C.tidy(null);
    /** run: { plan, pts, sway }; S: chặng đang chơi; screen: 'home' | 'play' | 'card' | 'end'. */
    var run = null, S = null, step = 0, screen = 'home', shut = false, hold = false, push = 0, inRound = false, grow = { from: 0, to: 6, k: 1 }, lastTotal = 0, tipTimer = 0, seenWidth = 0;
    var ICON = {
        pause: '<svg viewBox="0 0 24 24"><path d="M8 5v14M16 5v14"/></svg>', x: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>', star: '<svg viewBox="0 0 24 24"><path d="M12 2.6l2.9 6 6.5.9-4.7 4.6 1.1 6.5L12 17.5l-5.8 3.1 1.1-6.5L2.6 9.500l6.500-.9z"/></svg>',
        square: '<svg viewBox="0 0 24 24"><rect x="5" y="5" width="14" height="14" rx="1.500"/></svg>', wing: '<svg viewBox="0 0 24 24"><path d="M12 12V4M12 12l-7 5M12 12l7 5"/></svg>',
        a: '<svg viewBox="0 0 24 24"><path d="M12 20V5M6 11l6-6 6 6"/></svg>', b: '<svg viewBox="0 0 24 24"><path d="M19 6L6 18M6 9v9h9"/></svg>', c: '<svg viewBox="0 0 24 24"><path d="M5 6l13 12M18 9v9H9"/></svg>',
        l: '<svg viewBox="0 0 24 24"><path d="M20 12H5M11 5l-7 7 7 7"/></svg>', r: '<svg viewBox="0 0 24 24"><path d="M4 12h15M13 5l7 7-7 7"/></svg>', sun: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4.500"/><path d="M12 2v2.500M12 19.500V22M2 12h2.500M19.500 12H22M5 5l1.700 1.700M17.300 17.300L19 19M5 19l1.700-1.700M17.300 6.700L19 5"/></svg>', moon: '<svg viewBox="0 0 24 24"><path d="M20 14.500A8.500 8.500 0 119.500 4a7 7 0 0010.500 10.500z"/></svg>',
    };
    var W5 = { m: function (n) { return X('m', { n: n }); }, deg: function (n) { return X('deg', { n: n }); }, deg1: function (n) { return X('deg', { n: TowerText.fmt(n, 1) }); }, kmh: function (n) { return X('kmh', { n: n }); }, sand: X('sand'), rock: X('rock'), silt: X('silt') };

    function el(tag, cls, text, onclick) { var e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined && text !== null) e.textContent = text; if (tag === 'button') { e.type = 'button'; e.onclick = onclick || null; } return e; }
    function icon(name, cls, label, onclick) { var b = el('button', cls, null, onclick); b.innerHTML = ICON[name]; b.setAttribute('aria-label', label); return b; }
    function add(box) { for (var i = 1; i < arguments.length; i++) if (arguments[i]) box.appendChild(arguments[i]); return box; }
    function starsOf(n, big) { var e = el('div', 'stars' + (big ? ' big' : '')); for (var i = 0; i < 3; i++) e.insertAdjacentHTML('beforeend', ICON.star.replace('<svg', '<svg' + (i < n ? ' class="on"' : ''))); e.setAttribute('role', 'img'); e.setAttribute('aria-label', n + '/3'); return e; }
    function save(options) { kept.run = run && run.pts.length ? { plan: run.plan, pts: run.pts, sway: run.sway } : null; G9K.save(kept, options || { progress: C.reached(kept) }); }
    /** Lượt bắt đầu ở thao tác đầu tiên, không phải lúc mở trang. */
    function begin() { if (!inRound) { inRound = true; G9K.roundStart(); } }
    function leave() { if (inRound) { inRound = false; G9K.roundEnd(); } }

    // ─── Khung hình ─────────────────────────────────────────────────────────────────────────────────────────
    function size() {
        W = field.clientWidth; H = field.clientHeight; if (!W || !H) return; wide = W >= 640 && W > H * 1.12;
        document.body.classList.toggle('wide', wide); document.body.classList.toggle('roomy', wide && H >= 600); document.body.classList.toggle('short', H < 480); document.body.classList.toggle('tight', !wide && H < 640);
        [still, view].forEach(function (c) { c.width = Math.round(W * q); c.height = Math.round(H * q); c.style.width = W + 'px'; c.style.height = H + 'px'; });
        painted = ''; place();
    }
    /** Phần màn hình còn trống cho cảnh chơi. */
    function place() {
        var side = 0, foot = 0, head = 6;
        if (screen === 'play') { if (wide) side = panel.offsetWidth + 14; else foot = panel.offsetHeight; document.body.style.setProperty('--side', side + 'px'); head = $('top').offsetHeight + 12; if (!tip.hidden) head += tip.offsetHeight + 8; }
        else { var s = veil.firstChild; if (s && !veil.hidden) { if (wide) side = -(s.offsetWidth + W * 0.05); else foot = s.offsetHeight + 8; } }
        var room = Math.min(W - Math.abs(side), wide ? 1000 : W);
        v = { x: side >= 0 ? side + (W - side - room) / 2 : (W + side - room) / 2, y: head, w: room, h: Math.max(90, H - head - foot) }; painted = '';
        if (screen === 'play' && C.STAGES[step] === 'wind') seats(); if (ui.aim) aim();
    }
    function paint() {
        var name = screen === 'play' ? C.STAGES[step] : 'site', key = name + (S && S.night ? 'n' : '') + (S && S.rusting ? 'r' : ''); if (name === 'site') key += grow.k.toFixed(2) + screen; if (key === painted) return; painted = key;
        sg.setTransform(q, 0, 0, q, 0, 0); sg.clearRect(0, 0, W, H);
        if (name === 'base') { if (!S.rusting) A.soil(sg, W, H, v, S, W5); }
        else if (name === 'core') A.backdrop(sg, W, H, 'day', v.y + v.h * 0.16); else if (name === 'wind') A.backdrop(sg, W, H, 'lab', H);
        else if (name === 'pump') A.pumpStill(sg, W, H, v, S.top, W5); else if (name === 'heat') A.heatStill(sg, W, H, v, S.night); else if (name === 'spire') A.spireStill(sg, W, H, v, S.top, W5);
        else { var a = A.GROW[grow.from], b = A.GROW[grow.to], k = 1 - Math.pow(1 - grow.k, 3), at = function (i) { return a[i] + (b[i] - a[i]) * k; }; A.site(sg, W, H, v, { mood: screen === 'home' ? 'dusk' : screen === 'end' ? 'night' : ['day', 'day', 'day', 'dusk', 'dusk', 'night'][grow.to - 1] || 'day', built: at(0), clad: at(1), spire: at(2), lights: screen === 'end' ? 1 : screen === 'home' ? 0.5 : grow.to === 5 ? 0.7 : 0, t: 0 }); }
    }

    // ─── Bảng điều khiển ────────────────────────────────────────────────────────────────────────────────────
    function say(key, params, hint) { var s = X(key, params); tip.lastElementChild.textContent = s; var was = tip.hidden ? 0 : tip.offsetHeight; tip.hidden = false; tip.classList.toggle('hint', !!hint); if (tip.offsetHeight !== was) place(); }
    function toast(text, color) { FX.float(v.x + v.w / 2, v.y + Math.min(80, v.h * 0.3), text, color || '#ffc53d', 26); }
    /** Nút giữ: chạm, chuột, hoặc phím cách/Enter khi đang chọn. */
    function holder(label, on) {
        var b = el('button', 'run hold', label); function set(x) { b.classList.toggle('down', x); on(x); }
        b.addEventListener('pointerdown', function (e) { if (e.button) return; e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (_e) { /* con trỏ giả trong test */ } set(true); });
        ['pointerup', 'pointercancel', 'lostpointercapture', 'blur'].forEach(function (n) { b.addEventListener(n, function () { set(false); }); });
        b.addEventListener('keydown', function (e) { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); set(true); } }); b.addEventListener('keyup', function (e) { if (e.key === ' ' || e.key === 'Enter') set(false); });
        b.addEventListener('contextmenu', function (e) { e.preventDefault(); }); return b;
    }
    function slider(max, stepBy, value, label, oninput) { var i = el('input', 'slide'); i.type = 'range'; i.min = 0; i.max = max; i.step = stepBy; i.value = value; i.dir = 'ltr'; i.setAttribute('aria-label', label); i.oninput = function () { oninput(+i.value); }; return i; }
    function pick(items, now, onpick) { var box = el('div', 'pick'); items.forEach(function (it) { var b = el('button', '', null, function () { [].forEach.call(box.children, function (c) { c.setAttribute('aria-pressed', String(c === b)); }); onpick(it.id); }); b.innerHTML = ICON[it.icon] || ''; b.appendChild(el('span', '', it.text)); b.setAttribute('aria-pressed', String(it.id === now)); box.appendChild(b); }); return box; }
    function meterRow(label) { var r = el('div', 'meterRow'), b = el('b'), m = el('span', 'meter'), u = el('u'); add(m, u); add(r, el('span', '', label), m, b); return { row: r, bar: u, num: b, meter: m }; }

    var ui = {}, STAGE = {
        base: {
            open: function () { S = C.base(run.plan); say('baseTip'); ui.grip = meterRow(X('grip')); add(panel, ui.grip.row, holder(X('drill'), function (x) { hold = x; if (x) begin(); })); },
            tick: function (dt) {
                if (S.rusting) { S.years = Math.min(60, S.years + dt * 11); if (!S.on) S.rust = Math.min(1, S.rust + dt * 0.19); ui.years.textContent = X('years', { n: Math.max(1, Math.round(S.years)) }); var k = S.on ? 'steelOk' : S.rust > 0.12 ? 'steelRust' : 'steelOk'; if (ui.k !== k) { ui.k = k; ui.steel.textContent = X(k); ui.steel.className = k; } return; }
                var p = S.piles[S.at], did = C.drill(S, dt, hold), i = Math.min(S.at, 4); if (p) { var g = C.gripAt(p, p.d); ui.grip.bar.style.width = Math.min(100, g / 1.25) + '%'; ui.grip.meter.className = 'meter green' + (g > 108 ? ' high' : ''); ui.grip.num.textContent = (S.at < 5 ? S.at + 1 : 5) + '/5'; }
                if (did === 'short') { say('baseShort'); FX.sound('drop'); }
                if (did === 'done') { hold = false; var deep = C.gripAt(p, p.d) > 108; say(deep ? 'baseDeep' : 'baseGood'); toast('+' + p.pts, deep ? '#ffb29e' : '#7df0c4'); FX.sound(deep ? 'drop' : 'good'); if (S.at === 5) later(0.9, rust); }
                return i;
            },
            draw: function () { if (S.rusting) A.steel(vg, W, H, v, S.on, S.rust, t); else A.piles(vg, v, S, t, hold, face, W5); },
            points: function () { return C.baseScore(S); },
        },
        core: {
            open: function () { S = C.core(run.plan); S.shown = [0, 0, 0]; say('coreTip'); ui.queue = el('div', 'queue'); var row = el('div', 'three'); ['a', 'b', 'c'].forEach(function (k, i) { var b = icon(k, 'wingBtn', X('wing' + k.toUpperCase()), function () { put(i); }); b.appendChild(el('span', '', X('wing' + k.toUpperCase()))); row.appendChild(b); }); add(panel, ui.queue, row); queue(); },
            tick: function (dt) { if (S.drop && S.drop.k < 1) { S.drop.k = Math.min(1, S.drop.k + dt / 0.42); if (S.drop.k < 1) return; } for (var i = 0; i < 3; i++) S.shown[i] += (S.load[i] - S.shown[i]) * Math.min(1, dt * 9); },
            draw: function () { A.wings(vg, v, S, t, S.shown, S.hot); var r = Math.min(40, v.w * 0.105, v.h * 0.15); A.level(vg, v.x + r + 14, v.y + r + 12, r, C.pull(S.shown)); },
            points: function () { return C.coreScore(S); },
        },
        wind: {
            open: function () {
                S = C.wind(run.plan); S.U = 90; S.edits = 0; say('windTip'); ui.chart = el('canvas', 'chart'); ui.chart.setAttribute('role', 'img'); ui.chart.setAttribute('aria-label', X('chart')); ui.info = el('p', 'info'); ui.speed = el('b', 'val'); var row = el('div', 'slideRow');
                ui.slide = slider(C.GALE, 5, S.U, X('speed'), function (n) { begin(); S.U = n; chart(); }); add(row, el('span', '', X('speed')), ui.slide, ui.speed); ui.run = el('button', 'run', X('test'), function () { if (S.blow || C.floors(S) < S.need) return; begin(); S.blow = 0.001; over.innerHTML = ''; ui.run.disabled = true; ui.slide.disabled = true; FX.sound('vroom'); });
                add(panel, pick([{ id: 'square', icon: 'square', text: X('square') }, { id: 'wing', icon: 'wing', text: X('wing') }], S.shape, function (id) { if (S.blow) return; begin(); S.shape = id; FX.sound('tap'); chart(); }), ui.info, ui.chart, row, ui.run);
            },
            tick: function (dt) { if (S.blow) { S.blow += dt; S.U = Math.min(C.GALE, S.blow / 4.2 * C.GALE); if (Math.floor(S.blow * 12) !== S.at) { S.at = Math.floor(S.blow * 12); chart(); } if (S.blow > 5) { run.sway = Math.round(C.peak(S) * 100) / 100; end(); } } },
            draw: function () { var m = C.sway(S, S.U), px = Math.min(v.w * 0.15, m * v.w * 0.035) * Math.sin(t * 3.1); A.windTower(vg, v, S, px, t, S.U); },
            points: function () { return C.windScore(S); },
        },
        pump: {
            open: function () { S = C.pump(run.plan, F.pump.high); S.live = false; say('pumpTip'); ui.press = el('p', 'info', X('pressure')); add(panel, ui.press, holder(X('pumpHold'), function (x) { hold = x; if (x) { begin(); S.live = true; } })); },
            tick: function (dt) { if (!S.live) return; C.pumpStep(S, dt, hold); var b = C.band(S), k = S.ok ? 'pumpOk' : S.p > b.mid ? 'pumpHigh' : 'pumpLow'; if (k !== ui.k) { ui.k = k; ui.press.textContent = X(k); ui.press.className = 'info ' + (S.ok ? 'good' : 'warn'); } if (S.over) end(); },
            draw: function () { A.pumpLive(vg, v, S, C.band(S), t, hold); },
            points: function () { return C.pumpScore(S); },
        },
        heat: {
            open: function () {
                S = C.heat(run.plan); S.go = 0; S.temp = null; say('heatTip'); ui.facts = el('p', 'info two2'); ui.kg = el('b', 'val'); var row = el('div', 'slideRow'); ui.slide = slider(C.ICE_MAX, 1, 0, X('ice'), function (n) { if (S.go) return; begin(); S.ice = n; ui.kg.textContent = X('kg', { n: n }); }); add(row, el('span', '', X('ice')), ui.slide, ui.kg);
                ui.when = pick([{ id: 'day', icon: 'sun', text: X('day') }, { id: 'night', icon: 'moon', text: X('night') }], 'day', function (id) { if (S.go) return; begin(); S.night = id === 'night'; FX.sound('tap'); facts(); }); ui.run = el('button', 'run', X('send'), function () { if (S.go || S.at >= C.TRUCKS) return; begin(); S.go = 0.001; S.truck = C.pour(S); ui.run.disabled = true; FX.sound('vroom'); });
                ui.rule = el('p', 'fine2', X('iceRule', { n: Math.round((C.warm(S.list[0], true, 0) - C.warm(S.list[0], true, 10)) * 10) / 10 })); add(panel, ui.when, ui.facts, row, ui.rule, ui.run); ui.kg.textContent = X('kg', { n: 0 }); facts();
            },
            tick: function (dt) {
                if (!S.go) return; S.go = Math.min(1, S.go + dt / 2.3); var a = S.truck, start = a.temp - a.road * (a.wasNight ? 0.07 : 0.14); S.temp = start + (a.temp - start) * S.go; if (S.go < 1 || S.rest) return; S.rest = true;
                var good = Math.abs(a.temp - C.AIM) <= 1.05, hot = a.temp > C.AIM; say(good ? 'heatGood' : hot ? (a.wasNight ? 'heatMore' : 'heatNight') : 'heatLess', null, !good); toast('+' + a.pts, good ? '#7df0c4' : '#ffc53d'); FX.sound(good ? 'good' : 'drop');
                later(1.5, function () { if (S.at >= C.TRUCKS) return end(); S.go = 0; S.rest = false; S.temp = null; ui.run.disabled = false; facts(); });
            },
            draw: function () { A.heatLive(vg, v, S, S.go, S.temp, t, face, W5); },
            points: function () { return C.heatScore(S); },
        },
        spire: {
            open: function () { S = C.spire(run.plan, F.spire.high); S.live = false; say('spireTip'); var row = el('div', 'pair'), side = function (d, k, label) { var b = holder('', function (x) { push = x ? d : push === d ? 0 : push; if (x) { begin(); S.live = true; } }); b.innerHTML = ICON[k]; b.setAttribute('aria-label', label); b.id = 'push' + k; return b; }; ui.up = el('p', 'info', X('raised', { n: 0 })); add(row, side(-1, 'l', X('leftBtn')), side(1, 'r', X('rightBtn'))); row.dir = 'ltr'; add(panel, ui.up, row); },
            tick: function (dt) { if (!S.live) return; C.spireStep(S, dt, push); var m = Math.round(S.h); if (m !== ui.m) { ui.m = m; ui.up.textContent = X('raised', { n: m }); } if (!S.told && S.t > 6 && S.good / S.t < 0.45) { S.told = true; say('spireHint', null, true); } if (S.over) end(); },
            draw: function () { A.spireLive(vg, v, S, S.live ? C.gust(S) : 0, push, t); },
            points: function () { return C.spireScore(S); },
        },
    };
    function rust() {
        S.rusting = true; S.rust = 0; S.years = 0; S.on = false; panel.innerHTML = ''; ui.k = ''; ui.years = el('b', 'val'); ui.steel = el('span'); var info = el('p', 'info'), sw = el('button', 'switch', null, function () { S.on = !S.on; S.rust = 0; S.years = 0; sw.setAttribute('aria-checked', String(S.on)); state.textContent = X(S.on ? 'on' : 'off'); FX.sound(S.on ? 'good' : 'drop'); }), state = el('b', '', X('off'));
        sw.setAttribute('role', 'switch'); sw.setAttribute('aria-checked', 'false'); add(sw, el('span', '', X('current')), el('i'), state); add(info, ui.steel, ui.years); add(panel, info, sw, el('button', 'run', X('done'), function () { end(); })); say('rustTip'); place();
    }
    function queue() { ui.queue.innerHTML = ''; add(ui.queue, el('span', '', X('nextBlock'))); for (var i = 0; i < 4; i++) { var w = S.queue[S.at + i], b = el('b', i ? '' : 'now', w === undefined ? '' : String(w)); if (w) b.style.setProperty('--k', w); if (w === undefined) b.style.visibility = 'hidden'; ui.queue.appendChild(b); } add(ui.queue, el('span', 'end', X('left', { n: S.queue.length - S.at }))); }
    function put(k) {
        if (S.at >= S.queue.length || screen !== 'play' || shut) return; begin(); C.place(S, k); S.drop = { wing: k, k: 0 }; queue(); FX.sound('drop'); var off = C.lean(S.load[0], S.load[1], S.load[2]);
        if (off > 5.5) { S.miss = (S.miss || 0) + 1; if (S.miss === 2) say('coreHint', null, true); } if (S.at === S.queue.length) later(0.9, end);
    }
    function chart() {
        if (!ui.chart) return; var w = ui.chart.clientWidth, h = ui.chart.clientHeight, r = Math.min(2, window.devicePixelRatio || 1); if (w && ui.chart.width !== Math.round(w * r)) { ui.chart.width = Math.round(w * r); ui.chart.height = Math.round(h * r); } var g = ui.chart.getContext('2d'); g.setTransform(r, 0, 0, r, 0, 0); if (w) A.swayChart(g, w, h, S, S.U, W5);
        var f = C.floors(S), ok = f >= S.need; ui.info.textContent = ok ? X('area', { n: f, need: S.need }) + ' · ' + X('topSway', { n: TowerText.fmt(C.peak(S), 1) }) : X('areaLow') + ' (' + f + '/' + S.need + ')'; ui.info.className = 'info ' + (ok ? 'good' : 'warn'); ui.speed.textContent = X('kmh', { n: Math.round(S.U) }); ui.slide.value = S.U; if (!S.blow) ui.run.disabled = !ok;
    }
    /** Hai nút hẹp, rộng ở hai bên mỗi đoạn tháp. */
    function seats() {
        chart(); if (S.blow) return; if (over.children.length !== 10) { over.innerHTML = ''; for (var i = 0; i < 5; i++) [-1, 1].forEach(function (by) { var n = i, b = el('button', 'seat', by < 0 ? '−' : '+', function () { if (!C.widen(S, n, by)) return FX.sound('tap'); begin(); S.edits++; FX.sound('tap'); chart(); var even = S.w.some(function (w, j) { return j && w === S.w[j - 1]; }); if (S.edits === 6 && S.shape === 'square') say('windPlan', null, true); else if (S.edits === 10 && even) say('windHint', null, true); }); b.setAttribute('aria-label', X(by < 0 ? 'slimmer' : 'wider', { n: i + 1 })); over.appendChild(b); }); }
        var rows = A.windTower(vg, v, S, 0, 0, 0), x = v.x + v.w / 2; rows.forEach(function (r, i) { [-1, 1].forEach(function (d, j) { var b = over.children[i * 2 + j]; b.style.left = Math.round(Math.max(v.x + 25, Math.min(v.x + v.w - 25, x + d * (r.half + 32 + (r.tight && i % 2 ? 49 : 0))))) + 'px'; b.style.top = Math.round(r.y) + 'px'; }); });
    }
    function facts() { var tr = S.list[Math.min(S.at, C.TRUCKS - 1)]; ui.facts.innerHTML = ''; add(ui.facts, el('b', '', X('truck', { n: Math.min(S.at + 1, C.TRUCKS) })), el('span', '', X('air', { n: S.night ? tr.night : tr.day }) + ' · ' + X('road', { n: tr.road })), el('strong', '', X('noIce', { n: TowerText.fmt(C.warm(tr, S.night, 0), 1) }))); }

    /** Mũi tên chỉ đúng nút cần bấm, ở thao tác đầu của mỗi chặng; làm xong thì biến mất. */
    var arrow = el('div', 'point'); arrow.innerHTML = '<svg viewBox="0 0 48 60" aria-hidden="true"><path d="M24 57L5 33h11V4h16v29h11z"/></svg>'; arrow.hidden = true; field.appendChild(arrow);
    function guide() {
        var k = C.STAGES[step], q1 = function (s) { return panel.querySelector(s); }, e = null;
        if (k === 'base') e = S.rusting ? (S.on || S.years < 4 ? null : q1('.switch')) : S.at === 0 && !hold ? q1('.hold') : null; else if (k === 'core') e = S.at === 0 ? q1('.wingBtn') : null;
        else if (k === 'wind') e = S.blow ? null : S.shape === 'square' ? q1('.pick button:last-child') : S.edits === 0 ? over.children[1] : null; else if (k === 'pump') e = S.live ? null : q1('.hold');
        else if (k === 'heat') e = S.at || S.go ? null : S.ice === 0 ? ui.slide : ui.run; else if (k === 'spire') e = S.live ? null : q1(C.gust(S, 1.5) > 0 ? '#pushl' : '#pushr');
        if (e === ui.aim) return; ui.aim = e; arrow.hidden = !e; if (e) aim();
    }
    function aim() { var e = ui.aim; if (!e || !e.isConnected) return; var r = e.getBoundingClientRect(), f = field.getBoundingClientRect(), seat = e.className === 'seat', x = r.left - f.left + (seat || e === ui.slide || r.width < 170 ? r.width * (e === ui.slide ? 0.05 : 0.5) : r.width * (e.className === 'switch' ? 0.95 : 0.9)); arrow.style.left = Math.round(x) + 'px'; arrow.style.top = Math.round(r.top - f.top + Math.min(18, r.height * 0.3)) + 'px'; }

    // ─── Các màn ────────────────────────────────────────────────────────────────────────────────────────────
    var jobs = [];
    /** Việc làm sau vài giây, tính theo giờ của game nên dừng cùng game. */
    function later(sec, fn) { jobs.push({ at: t + sec, fn: fn, of: S }); }
    function sheet(cls) { veil.innerHTML = ''; veil.className = 'veil ' + (cls || ''); veil.hidden = false; var s = el('div', 'sheet'); s.tabIndex = -1; veil.appendChild(s); return s; }
    function open(i) {
        step = i; screen = 'play'; shut = false; arrow.hidden = true; hold = false; push = 0; jobs = []; ui = {}; veil.hidden = true; veil.innerHTML = ''; over.innerHTML = ''; panel.innerHTML = ''; panel.hidden = false; panel.dataset.stage = C.STAGES[i]; $('top').hidden = false; $('name').textContent = X(C.STAGES[i]);
        $('dots').innerHTML = ''; for (var k = 0; k < 6; k++) $('dots').appendChild(el('i', k < i ? 'done' : k === i ? 'now' : '')); $('dots').setAttribute('aria-label', X('stage', { n: i + 1 })); $('dots').setAttribute('role', 'img');
        STAGE[C.STAGES[i]].open(); TowerSound.mood(true, i); place(); var b = panel.querySelector('.run:not(:disabled)'); if (b) b.focus({ preventScroll: true });
    }
    function meet(i) { N.forEach(function (p) { if (p.stage === i) { kept.met[p.id] = 1; if (G9K.learn) G9K.learn(p.id); } }); }
    function end() {
        if (screen !== 'play') return; var pts = STAGE[C.STAGES[step]].points(), done = step === 5, first = run.pts.length === step; if (!first) return; run.pts.push(pts); kept.top[step] = Math.max(kept.top[step], pts); meet(step); hold = false; push = 0; arrow.hidden = true; ui.aim = null; over.innerHTML = ''; panel.hidden = true; tip.hidden = true; $('top').hidden = true; grow = { from: step, to: step + 1, k: 0 }; TowerSound.rise();
        if (done) { lastTotal = C.total(run.pts); var isBest = lastTotal > kept.best; kept.best = Math.max(kept.best, lastTotal); kept.plays++; var over2 = run; run = null; save(); inRound = false; G9K.roundEnd(lastTotal); return finale(over2, isBest); }
        save(); screen = 'card'; var n = C.stars(pts), s = sheet('low'), page = N.filter(function (p) { return p.stage === step; })[step === 0 && S.on ? 1 : 0], next = el('button', 'cta', X('next'), function () { open(step + 1); });
        next.appendChild(el('small', '', X('stage', { n: step + 2 }) + ' · ' + X(C.STAGES[step + 1]))); add(s, starsOf(n, true), el('h1', '', X('r' + n)), el('p', 'score', X('points', { n: pts })), fact(page), next); if (n > 1) FX.sound('win'); else FX.sound('good'); s.focus({ preventScroll: true }); place();
    }
    function fact(p) { var e = el('div', 'entry'); add(e, el('small', '', X('real')), el('b', '', X(p.key + 't')), el('p', '', X(p.key))); return e; }
    function finale(done, isBest) {
        screen = 'end'; TowerSound.mood(true, 6); var s = sheet('low end'), n = C.stars(lastTotal, 6000), bars = el('div', 'bars'); done.pts.forEach(function (p, i) { var r = el('div'), m = el('span', 'meter'), u = el('u'); u.style.width = p / 10 + '%'; add(m, u); add(r, el('span', '', X(C.STAGES[i])), m, el('b', '', TowerText.fmt(p))); bars.appendChild(r); });
        add(s, starsOf(n, true), el('h1', '', isBest ? X('record') : X('doneTitle')), el('p', 'score', X('points', { n: lastTotal })), el('p', 'sub', X('doneSay') + (done.sway ? ' ' + X('yourSway', { n: TowerText.fmt(done.sway, 1) }) : '')), bars, el('button', 'cta', X('playAgain'), fresh)); var two = el('div', 'two'); add(two, el('button', 'plain', X('book'), function () { book(function () { finale(done, isBest); }); }), el('button', 'plain', X('home'), home)); add(s, two); FX.sound('win'); if (isBest || n === 3) FX.confetti(); s.focus({ preventScroll: true }); place();
    }
    function fresh() { leave(); run = { plan: kept.plays % C.PLANS, pts: [], sway: null }; kept.run = null; open(0); }
    function home() {
        leave(); screen = 'home'; shut = false; S = null; jobs = []; arrow.hidden = true; ui.aim = null; panel.hidden = true; tip.hidden = true; $('top').hidden = true; over.innerHTML = ''; grow = { from: 6, to: 6, k: 1 }; TowerSound.mood(false, 0); run = kept.run ? { plan: kept.run.plan, pts: kept.run.pts.slice(), sway: kept.run.sway } : null;
        var s = sheet('home'), hello = el('div', 'hello'), pic = el('img', 'pic'), words = el('div'); pic.src = 'chip.svg'; pic.alt = ''; add(words, el('h1', '', X('title')), el('p', 'sub', X('sub'))); add(hello, pic, words); add(s, hello);
        if (run) { var go = el('button', 'cta', X('resume'), function () { open(run.pts.length); }); go.appendChild(el('small', '', X('stage', { n: run.pts.length + 1 }) + ' · ' + X('points', { n: C.total(run.pts) }))); add(s, go, el('button', 'plain wide1', X('again'), function () { sure(home); })); } else add(s, el('button', 'cta', X('start'), fresh));
        add(s, el('button', 'plain wide1', X('book'), function () { book(home); }), el('p', 'fine', X('best') + ': ' + (kept.best ? X('points', { n: kept.best }) : X('none')))); place();
    }
    function sure(back) { var s = sheet(), two = el('div', 'two'); add(two, el('button', 'plain', X('no'), back), el('button', 'plain strong', X('yes'), function () { save({ restart: true }); fresh(); })); add(s, el('h1', '', X('sure')), el('p', 'sub', X('sureSay')), two); s.focus({ preventScroll: true }); place(); }
    function pause() { if (screen !== 'play' || shut) return; shut = true; hold = false; push = 0; var s = sheet(), two = el('div', 'two'); add(two, el('button', 'plain', X('book'), function () { book(function () { shut = false; pause(); }); }), el('button', 'plain', X('home'), home)); add(s, el('h1', '', X('pause')), el('p', 'sub', X('stage', { n: step + 1 }) + ' · ' + X(C.STAGES[step])), el('button', 'cta', X('go'), resume), two, el('button', 'plain wide1', X('again'), function () { sure(function () { shut = false; pause(); }); })); s.focus({ preventScroll: true }); }
    function resume() { shut = false; veil.hidden = true; veil.innerHTML = ''; }
    function book(back) {
        var s = sheet(), head = el('div', 'head'); add(head, el('h1', '', X('book')), icon('x', 'round', X('close'), back)); add(s, head, el('p', 'fine', X('bookSay')));
        N.forEach(function (p) { var e = el('div', 'entry' + (kept.met[p.id] ? '' : ' off')); add(e, el('small', '', X('stage', { n: p.stage + 1 }) + ' · ' + X(C.STAGES[p.stage])), el('b', '', X(p.key + 't')), el('p', '', kept.met[p.id] ? X(p.key) : X('locked'))); if (kept.met[p.id]) add(e, el('p', 'src', X('source') + ': ' + p.source)); s.appendChild(e); });
        add(s, el('p', 'fine', X('model'))); s.focus({ preventScroll: true }); if (screen !== 'play') place();
    }

    // ─── Vòng lặp ───────────────────────────────────────────────────────────────────────────────────────────
    function frame(ts) {
        requestAnimationFrame(frame); var gap = (ts - last) / 1000 || 0, dt = Math.min(0.05, gap); last = ts; if (!W || document.hidden) return;
        // Máy yếu: giảm độ nét của hình trước khi giật.
        if (gap > 0.024 && gap < 0.3) slow++; else if (slow > 0) slow -= 0.5; if (slow > 45 && q > 1) { q = q > 1.5 ? 1.5 : 1; slow = 0; size(); }
        var going = screen === 'play' && !shut, st = STAGE[C.STAGES[step]];
        if (going) { t += dt; var now = S; for (var left = dt; left > 1e-6 && S === now && screen === 'play'; left -= 1 / 60) st.tick(Math.min(left, 1 / 60)); for (var i = 0; i < jobs.length; i++) if (t >= jobs[i].at) { var j = jobs.splice(i--, 1)[0]; if (j.of === S && screen === 'play') j.fn(); } } else if (screen !== 'play') t += dt;
        if (screen !== 'play' && grow.k < 1) grow.k = calm ? 1 : Math.min(1, grow.k + dt / 1.3);
        TowerSound.tick(going && hold ? 1 : 0); paint(); if (shut) return; vg.setTransform(q, 0, 0, q, 0, 0); vg.clearRect(0, 0, W, H); if (screen === 'play') STAGE[C.STAGES[step]].draw(); else { if (screen === 'end' && grow.k >= 1 || screen === 'home') A.twinkle(vg, v, calm ? 1 : t); A.crowd(vg, v, calm ? 1 : t, { night: screen === 'end' || grow.to === 5, party: screen === 'end', built: screen === 'card' ? A.GROW[grow.to][0] * Math.min(1, grow.k * 1.2) : 1 }); } if (screen === 'play') guide();
    }
    view.addEventListener('pointerdown', function (e) { if (screen === 'play' && !shut && C.STAGES[step] === 'core') { var r = view.getBoundingClientRect(); put(A.wingAt(v, e.clientX - r.left, e.clientY - r.top)); } });
    addEventListener('keydown', function (e) {
        if (e.key === 'Escape') return shut ? resume() : pause(); if (screen !== 'play' || shut) return; var k = C.STAGES[step];
        if (k === 'spire' && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { e.preventDefault(); push = e.key === 'ArrowLeft' ? -1 : 1; begin(); S.live = true; }
        if (k === 'core' && !e.repeat) { var w = { ArrowUp: 0, ArrowLeft: 1, ArrowRight: 2 }[e.key]; if (w !== undefined) { e.preventDefault(); put(w); } }
    });
    addEventListener('keyup', function (e) { if (e.key === 'ArrowLeft' && push === -1 || e.key === 'ArrowRight' && push === 1) push = 0; });
    document.addEventListener('visibilitychange', function () { if (document.hidden) { hold = false; push = 0; if (screen === 'play') pause(); } });
    addEventListener('resize', size); if (window.ResizeObserver) new ResizeObserver(function () { if (field.clientWidth !== W || field.clientHeight !== H) size(); }).observe(field);
    document.title = X('title'); var bp = $('bPause'); bp.innerHTML = ICON.pause; bp.setAttribute('aria-label', X('pause')); bp.onclick = pause;
    var sb = FX.soundButton($('soundSlot')), named = function () { sb.setAttribute('aria-label', X(FX.soundOn() ? 'mute' : 'sound')); }; sb.addEventListener('click', named); named();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { painted = ''; place(); });

    G9K.load({ progress: C.reached, round: C.ROUND, show: C.label }).then(function (saved) {
        kept = C.tidy(saved); size(); home(); requestAnimationFrame(frame); G9K.ready();
        window.TowerNow = { state: function () { return S; }, run: function () { return run; }, kept: function () { return kept; }, screen: function () { return screen; }, stage: function () { return C.STAGES[step]; }, view: function () { return v; }, go: function (i, pts) { run = run || { plan: 0, pts: [], sway: null }; run.pts = pts || []; open(i); }, end: end };
    });
});
