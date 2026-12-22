/** Chip Hoà Cùng Nhịp Đập · screens, buttons, saving and rounds (docs/nghiep-vu/87-heart-beat.md). Game9K's own code. */
(function () {
    'use strict';
    var P = BeatCore, X = BeatText, A = BeatArt, KEY = 'g9k_heart_beat_v1';
    var still = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    function $(id) { return document.getElementById(id); }
    function tx(p) { return T(p[0], p[1]); }
    function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
    function button(cls, text, f) { var b = el('button', cls, text); b.type = 'button'; b.onclick = f; return b; }
    function add(e) { for (var i = 1; i < arguments.length; i++) if (arguments[i]) e.appendChild(arguments[i]); return e; }
    function icon(d) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + d + '</svg>'; }
    var SVG = {
        pause: icon('<path d="M8 5v14M16 5v14" stroke-width="4"/>'), book: icon('<path d="M12 6c-2-2-5-2.5-9-2.5V18c4 0 7 .5 9 2.5 2-2 5-2.5 9-2.500V3.500C17 3.5 14 4 12 6zM12 6v14"/>'), close: icon('<path d="M6 6l12 12M18 6L6 18" stroke-width="3.4"/>'),
        rest: icon('<path d="M3 18v-7M3 15h18v3M21 15v-1a4 4 0 0 0-4-4h-6v5"/><circle cx="7" cy="11" r="2"/>'), walk: icon('<circle cx="13" cy="4" r="2" fill="currentColor"/><path d="M12 9l-1 6 4 6M11 15l-4 6M12 9l4 3M12 9l-4 2-1 3"/>'), play: icon('<circle cx="12" cy="12" r="9"/><path d="M12 8l3.8 2.8-1.5 4.400H9.700l-1.5-4.400zM12 8V3.200M15.8 10.800l4.6-1.500M14.3 15.200l2.8 3.900M9.7 15.200l-2.8 3.900M8.2 10.800L3.6 9.3"/>'),
    };
    document.title = T('Chip Hoà Cùng Nhịp Đập', 'Chip in Tune with the Heartbeat');
    var UNITS = document.documentElement.lang === 'vi' ? ['', 'K', 'Tr', 'Tỉ', 'KTỉ', 'TrTỉ', 'TỉTỉ'] : ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi'];
    function short(n) {
        if (!(n > 0)) return '0'; if (n < 10) return num(Math.floor(n * 10 + 1e-6) / 10); if (n < 1000) return String(Math.floor(n + 1e-9));
        var i = Math.min(UNITS.length - 1, Math.floor(Math.log10(n) / 3 + 1e-9)), v = n / Math.pow(1000, i); if (v >= 1000) return v.toExponential(2).replace('+', '');
        return num(Math.floor(v * (v >= 100 ? 1 : v >= 10 ? 10 : 100) + 1e-6) / (v >= 100 ? 1 : v >= 10 ? 10 : 100)) + UNITS[i];
    }
    function price(n) { return short(n < 1000 ? n : n * 1.0049); }
    var pics = {};
    function pic(id, size, o) {
        var key = id + size + (o ? JSON.stringify(o) : ''), k = document.createElement('canvas'), d = Math.max(2, Math.min(3, devicePixelRatio || 1)); k.width = k.height = size * d; k.className = 'pic'; k.setAttribute('aria-hidden', 'true');
        if (!pics[key]) { var m = document.createElement('canvas'); m.width = m.height = k.width; var g = m.getContext('2d'); g.scale(d, d); g.translate(size / 2, size / 2 + (id === 'lung' ? size * 0.04 : 0)); A.draw(g, id, size * (id === 'muscle' || id === 'lung' ? 0.8 : 0.9), o); pics[key] = m; }
        k.getContext('2d').drawImage(pics[key], 0, 0); return k;
    }

    // ─── State ───────────────────────────────────────────────────────────────
    var saved = null; try { saved = P.load(localStorage.getItem(KEY)); } catch (e) { /* storage is off: play without saving */ }
    var state = saved || P.fresh(), inRound = false, paused = false, amount = 1, tab = 'net', held = 0, glow = '', glowFor = 0, tripTimer = 0;
    function write() { try { localStorage.setItem(KEY, P.save(state, Date.now())); } catch (e) { /* full or off */ } }
    function touch() { BeatMusic.begin(); if (!inRound) { inRound = true; G9K.roundStart(); } }
    var names = {}, SHORT = { brain: ['Não', 'Brain'], gut: ['Ruột', 'Gut'], muscle: ['Cơ bắp', 'Muscle'], skin: ['Da', 'Skin'], kidney: ['Thận', 'Kidney'], coronary: ['Cơ tim', 'Cardiac'] };
    Object.keys(SHORT).forEach(function (k) { names[k] = tx(SHORT[k]); });
    var canvas = $('scene'), scene = BeatScene(canvas, names, still); canvas.setAttribute('role', 'img'); canvas.setAttribute('aria-label', T('Sơ đồ tim, phổi và các cơ quan. Phím cách để giúp tim đập.', 'Map of heart, lungs and organs. Press space to help the heart beat.'));

    // ─── Small notes ─────────────────────────────────────────────────────────
    var noteFor = 0;
    function note(text, sec) { var t = $('toast'); t.hidden = true; t.textContent = text; void t.offsetWidth; t.hidden = false; noteFor = sec || 2.6; }
    function shine(where, sec) { glow = where; glowFor = sec || 5; refresh(); }

    // ─── Top row, activities, dials ──────────────────────────────────────────
    $('bPause').innerHTML = SVG.pause; $('bPause').setAttribute('aria-label', T('Tạm dừng', 'Pause')); $('bPause').onclick = pause;
    $('bBook').innerHTML = SVG.book; $('bBook').setAttribute('aria-label', T('Sổ tay cơ thể', 'Body notebook')); $('bBook').onclick = book;
    FX.soundButton($('soundSlot'));
    var acts = P.ACTS.map(function (a, i) {
        var b = button('', '', function () { touch(); if (P.setAct(state, i)) { FX.sound('tap'); note(tx(X.ACT_SAY[a.id]), 3.4); refresh(); } }); b.innerHTML = SVG[a.id]; b.id = 'act-' + a.id;
        add(b, el('b', '', tx(X.ACTS[a.id])), el('i')); b.setAttribute('role', 'radio'); $('acts').appendChild(b); return b;
    });
    $('acts').setAttribute('aria-label', T('Hoạt động', 'Activity'));
    function dial(id, name, all, set, range) {
        var d = el('div', 'dial'), l = el('label'), v = el('b'), i = el('input'); i.type = 'range'; i.min = all[0]; i.max = all[1]; i.step = 1; i.id = 'dial-' + id; l.htmlFor = i.id; add(l, el('span', '', name), v); add(d, l, i); $('dials').appendChild(d);
        i.oninput = function () { touch(); held = 1.2; set(state, Number(i.value)); refresh(); }; i.onchange = function () { held = 0; refresh(); };
        return function () {
            var a = P.ACTS[state.act][id], val = Math.round(state[id]), f = P.fit(state[id], a), pc = function (x) { return ((x - all[0]) / (all[1] - all[0]) * 88 + 6).toFixed(1) + '%'; };
            if (Number(i.value) !== val) i.value = val; set2(v, String(val)); d.className = 'dial ' + (f === 1 ? 'ok' : 'off');
            var track = 'linear-gradient(90deg,#f3d3cb ' + pc(a[0]) + ',#5cc68e ' + pc(a[0]) + ' ' + pc(a[1]) + ',#f3d3cb ' + pc(a[1]) + ')'; if (d.track !== track) { d.track = track; i.style.setProperty('--track', track); }
            i.setAttribute('aria-valuetext', T(val + ' lần mỗi phút, vùng hợp ' + a[0] + '–' + a[1], val + ' a minute, suits ' + a[0] + '–' + a[1]));
        };
    }
    var dials = [dial('hr', T('Nhịp tim', 'Heart rate'), P.HR, P.setHr), dial('br', T('Nhịp thở', 'Breathing'), P.BR, P.setBr)];
    function set2(e, v) { if (e.was !== v) { e.was = v; e.textContent = v; } }

    $('unit').textContent = T(' năng lượng', ' energy'); $('per').textContent = T('/giây', '/s');

    // ─── Pages ───────────────────────────────────────────────────────────────
    var tabs = {}, pages = {};
    [['net', T('Mạng lưới', 'Network')], ['up', T('Nâng cấp', 'Upgrades')], ['day', T('Hành trình', 'Journey')]].forEach(function (t) {
        var b = button('t-' + t[0], t[1], function () { tab = t[0]; FX.sound('tap'); show(); }); b.setAttribute('role', 'tab'); $('tabs').appendChild(b); tabs[t[0]] = b;
        pages[t[0]] = el('div', 'page'); pages[t[0]].setAttribute('role', 'tabpanel'); $('pages').appendChild(pages[t[0]]);
    });
    function show() { Object.keys(tabs).forEach(function (k) { tabs[k].setAttribute('aria-selected', String(k === tab)); pages[k].hidden = k !== tab; }); refresh(); }

    var chain = el('div', 'chain'), links = {}; pages.net.appendChild(chain);
    [['want', T('Cần', 'Need')], ['lung', T('Phổi', 'Lungs')], ['cell', T('Hồng cầu', 'Cells')], ['pump', T('Tim', 'Heart')]].forEach(function (k) { var d = el('div', k[0] === 'want' ? 'want' : ''), b = el('b'); d.appendChild(b); d.appendChild(document.createTextNode(k[1])); chain.appendChild(d); links[k[0]] = { d: d, b: b }; });
    var how = el('div', 'amount'); add(how, el('span', '', T('Suất O₂ mỗi phần chở được', 'O₂ portions each part carries'))); pages.net.appendChild(how);
    var sizes = [[1, '×1'], [10, '×10'], [0, T('Tối đa', 'Max')]].map(function (a) { var b = button('', a[1], function () { amount = a[0]; FX.sound('tap'); refresh(); }); b.n = a[0]; how.appendChild(b); return b; });
    var rows = {};
    ['cell', 'pump', 'lung'].concat(P.ORGANS.map(function (o) { return o.id; })).forEach(function (id) {
        var r = el('div', 'row r-' + id), d = el('div'), b = el('b', '', tx(X.PARTS[id].name)), n = el('u'), g = el('p', 'gain'), m = el('div', 'mile'), i = el('i'), q = el('small'), v = el('span');
        b.appendChild(n); add(d, b, g, add(m, i)); var go = button('buy', undefined, function () { purchase(id); }); add(go, v, q); add(r, pic(id, 60), d, go); pages.net.appendChild(r); rows[id] = { r: r, n: n, g: g, m: m, i: i, go: go, v: v, q: q };
    });
    function many(id) { return amount || Math.max(1, P.maxBuy(state, id)); }
    function pop(e, text) { var b = e.getBoundingClientRect(); FX.float(b.left + b.width / 2, b.top, text, '#ffd34d', 20); FX.burst(b.left + b.width / 2, b.top + 12, '#ff8f7d', 8); }
    function purchase(id) {
        touch(); var k = many(id), first = !P.count(state, id);
        if (!P.buy(state, id, k)) { FX.shake(rows[id].go); return; }
        FX.sound(first ? 'win' : 'good'); pop(rows[id].go, '+' + k); if (first) note(T('Mới: ', 'New: ') + tx(X.PARTS[id].name) + '. ' + tx(X.PARTS[id].role), 3);
        if (glow === 'r-' + id) glowFor = 0; refresh();
    }

    var upRows = {};
    (function () {
        var g = el('div', 'row r-guide'), d = el('div'), p = el('p'), go = button('buy', undefined, function () { touch(); if (P.buyGuide(state)) { FX.sound('win'); pop(go, '✓'); note(T('Hành não tự kéo hai nhịp về vùng xanh', 'The medulla now steers both dials'), 3); } else FX.shake(go); refresh(); }), v = el('span');
        add(d, el('b', '', T('Hành não', 'Medulla')), p); go.appendChild(v); add(g, pic('medulla', 60), d, go); pages.up.appendChild(g); upRows.guide = { r: g, p: p, go: go, v: v };
        P.PARTS.forEach(function (id) {
            var r = el('div', 'row u-' + id), d = el('div'), p = el('p'), h = el('p', 'have', T('Đã mở', 'Open')), go = button('buy', undefined, function () { touch(); if (P.buyTrait(state, id)) { FX.sound('win'); pop(go, '×' + (P.isCrew(id) ? '1,5' : '3')); note(tx(X.PARTS[id].trait) + T(': xem trong sổ tay', ': see the notebook'), 3); } else FX.shake(go); refresh(); }), v = el('span');
            add(d, el('b', '', tx(X.PARTS[id].trait)), p); go.appendChild(v); var side = el('div'); add(side, go, h); add(r, pic(id, 60), d, side); pages.up.appendChild(r); upRows[id] = { r: r, p: p, go: go, v: v, h: h };
        });
    })();

    var tripBox = add(el('div', 'box'), pic('cell', 72), el('h2', '', T('Đi một vòng cùng Bé Hồng', 'Go round with Ruby')), el('p', '', T('Dẫn một hồng cầu qua bốn ngăn tim, tới cơ quan rồi về phổi.', 'Guide a red cell through the four chambers, to the organs and back to the lungs.')), button('plain goTrip', T('Đi cùng', 'Set off'), trip));
    var endText = el('p'), endGo = button('cta', T('Khép lại ngày này', 'End this day'), finish), dayName = el('h2'), endBox = add(el('div', 'box'), dayName, endText, endGo);
    add(pages.day, tripBox, endBox);

    // ─── Refresh, five times a second ────────────────────────────────────────
    var doneFor = 0, doneText = '';
    function refresh() {
        var s = state, r = P.rate(s), f = P.fed(s), low = P.narrow(s), need = P.demand(s);
        set2($('bio'), short(s.bio)); set2($('rate'), '+' + short(r));
        if ($('starBox').was !== s.stars) { $('starBox').was = s.stars; $('starBox').textContent = ''; add($('starBox'), el('span', '', '★'), el('b', '', String(s.stars))); $('starBox').setAttribute('aria-label', s.stars + '/' + P.MAX_STARS + T(' sao', ' stars')); }
        acts.forEach(function (b, i) { b.setAttribute('aria-checked', String(i === s.act)); b.classList.toggle('glow', glow === 'acts' + i && i !== s.act); b.lastChild.style.transform = 'scaleX(' + (i === 2 ? s.tired : 0) + ')'; });
        dials.forEach(function (d) { d(); }); $('dials').classList.toggle('glow', glow === 'dials' && !P.inZone(s));
        set2(links.want.b, dec(need)); P.CREW.forEach(function (c) { var v = P.serves(s, c.id); set2(links[c.id].b, dec(v)); links[c.id].d.className = v < need - 1e-9 ? 'low' : 'fine'; });
        sizes.forEach(function (b) { b.setAttribute('aria-pressed', String(b.n === amount)); });
        if (tab === 'net') Object.keys(rows).forEach(function (id) {
            var q = rows[id], n = P.count(s, id), crew = P.isCrew(id), i = P.ORGANS.findIndex(function (o) { return o.id === id; }), seen = crew || n > 0 || i === 0 || s.n[P.ORGANS[i - 1].id] > 0;
            q.r.hidden = !seen; if (!seen) return;
            var k = many(id), c = P.cost(s, id, k), v = P.preview(s, id, k), m = P.nextMilestone(n), from = P.MILESTONES.filter(function (x) { return x <= n; }).pop() || 0;
            set2(q.n, crew ? T('cấp ', 'level ') + n : n ? '×' + n : ''); q.r.classList.toggle('glow', glow === 'r-' + id);
            if (crew) { set2(q.g, dec(v[0]) + ' → ' + dec(v[1]) + T(' suất', ' portions')); q.g.className = 'gain' + (id === low && f < 1 ? '' : ' flat'); }
            else { set2(q.g, v[1] < v[0] * 0.9995 ? T('Nâng ' + tx(X.PARTS[low].name) + ' trước để đủ O₂', 'Raise ' + tx(X.PARTS[low].name) + ' first for enough O₂') : short(v[0]) + ' → ' + short(v[1]) + T('/giây', '/s')); q.g.className = 'gain' + (v[1] > v[0] * 1.0005 ? '' : ' flat'); }
            q.m.hidden = crew || !m; if (!q.m.hidden) q.i.style.transform = 'scaleX(' + (n - from) / (m - from) + ')';
            set2(q.v, price(c)); set2(q.q, amount === 1 ? (crew ? T('nâng cấp', 'raise') : T('mở mạng', 'open net')) : '+' + k); q.go.classList.toggle('can', s.bio >= c);
        });
        var c = P.guideCost(s), g = upRows.guide; set2(g.p, c === null ? T('Hai nhịp tự về vùng xanh trong 2 giây', 'Both dials reach the green in 2 seconds') : s.guide ? T('Đưa nhịp về vùng xanh nhanh hơn', 'Reaches the green faster') : T('Tự đưa nhịp tim, nhịp thở về vùng xanh', 'Brings both dials into the green for you')); set2(g.v, c === null ? '✓' : price(c)); g.go.classList.toggle('can', c !== null && s.bio >= c); g.go.disabled = c === null;
        var ready = c !== null && s.bio >= c;
        P.PARTS.forEach(function (id) {
            var u = upRows[id], n = P.count(s, id), has = !!s.traits[id], can = P.canTrait(s, id), cost = P.traitCost(id); u.r.hidden = !n; u.r.classList.toggle('glow', glow === 'u-' + id); u.go.hidden = has; u.h.hidden = !has;
            set2(u.p, tx(X.PARTS[id].name) + (P.isCrew(id) ? T(' chở được ×1,5', ' carry ×1.5') : T(' làm ra ×3', ' bring ×3')) + (has || can ? '' : T('. Cần đủ ' + P.TRAIT_AT, '. Needs ' + P.TRAIT_AT))); set2(u.v, can ? price(cost) : n + '/' + P.TRAIT_AT); u.go.classList.toggle('can', can && s.bio >= cost); if (can && s.bio >= cost) ready = true;
        });
        tabs.up.classList.toggle('isNew', ready && tab !== 'up');
        var d = X.DAYS[s.day]; set2(dayName, tx(d.name) + ' · ' + tx(d.text)); set2(endText, P.canEnd(s) ? T('Đi ngủ để ngày mai khoẻ hơn: +' + P.staminaFor(s) + ' sức bền. Ngày này được ' + s.stars + '/' + P.MAX_STARS + ' sao.', 'Sleep and wake up fitter: +' + P.staminaFor(s) + ' stamina. This day has ' + s.stars + '/' + P.MAX_STARS + ' stars.') : T('Mở mạng cho 4 cơ quan để có thể khép lại ngày.', 'Open nets for 4 organs to be able to end the day.')); endGo.disabled = !P.canEnd(s);
        tasks();
    }
    function dec(v) { return num(v >= 100 ? Math.floor(v) : Math.round(v * 10) / 10); }
    function taskText(q) { return tx(q.id === 'day' ? X.DAY_TASKS[state.day] : X.TASKS[q.id]); }
    function tasks() {
        var q = P.task(state);
        if (doneFor <= 0 && q && q.done >= q.of && !tripOpen) {
            doneText = taskText(q); P.finishTask(state); doneFor = 1.5; glowFor = 0; FX.sound('win'); stars(q.stars); write(); q = P.task(state);
            if (!q) { FX.confetti(); note(T('Đủ 30 sao cho ngày này!', 'All 30 stars for this day!'), 4); }
        }
        var box = $('task'), done = doneFor > 0; box.classList.toggle('done', done || !q);
        if (done) { set2($('taskText'), doneText); set2($('taskStars'), '★'); set2($('taskCount'), '✓'); $('taskFill').style.transform = 'scaleX(1)'; $('taskGo').hidden = true; return; }
        if (!q) { set2($('taskText'), T('Đủ sao rồi! Chơi tiếp hoặc sang Hành trình để khép lại ngày.', 'All stars! Play on, or end the day under Journey.')); set2($('taskStars'), '★30'); set2($('taskCount'), ''); $('taskGo').hidden = true; $('taskFill').style.transform = 'scaleX(1)'; return; }
        set2($('taskStars'), '★' + q.stars); set2($('taskCount'), q.done + '/' + q.of); set2($('taskText'), glowFor > 0 && glow ? tx(X.HOW[q.id]) : taskText(q)); $('taskFill').style.transform = 'scaleX(' + q.done / q.of + ')'; $('taskGo').hidden = false;
    }
    $('taskGo').textContent = T('Đi tới', 'Go to');
    $('taskGo').onclick = function () {
        var g = P.guideTo(state); if (!g) return; FX.sound('tap');
        if (g.at === 'net' || g.at === 'up') { tab = g.at; shine((g.at === 'net' ? 'r-' : 'u-') + g.id, 6); show(); var r = pages[tab].querySelector('.' + glow); if (r) r.scrollIntoView({ block: 'center', behavior: still ? 'auto' : 'smooth' }); }
        else if (g.at === 'trip') { trip(); } else if (g.at === 'acts') shine('acts' + g.id, 6); else if (g.at === 'old' && !state.old) note(T('Hồng cầu già sẽ tới sau một lát', 'An old red cell will come by soon'), 2.6); else shine(g.at, 6);
    };
    function stars(n) {
        if (still) return; var a = $('task').getBoundingClientRect(), b = $('starBox').getBoundingClientRect();
        for (var i = 0; i < n; i++) (function (i) { var e = el('div', 'flyStar', '★'); e.style.left = a.left + 18 + 'px'; e.style.top = a.top + 8 + 'px'; document.body.appendChild(e); e.animate([{ transform: 'none' }, { transform: 'translate(' + (b.left - a.left) / 2 + 'px,' + ((b.top - a.top) / 2 - 60) + 'px) scale(1.5)' }, { transform: 'translate(' + (b.left - a.left - 8) + 'px,' + (b.top - a.top + 4) + 'px)' }], { duration: 850, delay: i * 110, easing: 'ease-in-out', fill: 'both' }).onfinish = function () { e.remove(); }; })(i);
    }

    // ─── Taps on the map ─────────────────────────────────────────────────────
    function beat(x, y) {
        touch(); var good = scene.inTime(state.hr), v = P.tap(state, good); scene.pushed(); FX.sound('drop');
        FX.float(x, y - 24, '+' + short(v) + (good ? ' ♥' : ''), good ? '#ffd34d' : '#ffffff', good ? 24 : 19); if (good) FX.burst(x, y, '#ff8f9b', 5);
    }
    canvas.addEventListener('pointerdown', function (e) {
        if (paused) return; var b = canvas.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top, h = scene.hit(x, y);
        if (h === 'old') { touch(); scene.tookOld(); var v = P.takeOld(state); FX.sound('good'); FX.float(e.clientX, e.clientY - 30, '+' + short(v), '#ffd34d', 26); note(T('Cảm ơn bạn hồng cầu già! Đại thực bào giữ lại sắt để dùng tiếp.', 'Thank you, old red cell! A macrophage keeps the iron for reuse.'), 3.2); }
        else if (h && h !== 'pump') { tab = 'net'; shine('r-' + h, 2.5); show(); var r = rows[h].r; if (r.hidden) note(T('Mở lần lượt từ trái sang phải', 'Open them from left to right'), 2.4); else r.scrollIntoView({ block: 'center', behavior: still ? 'auto' : 'smooth' }); }
        else beat(e.clientX, e.clientY);
        refresh();
    });
    addEventListener('keydown', function (e) { if (e.code === 'Escape' && paused && closable) { close(); return; } if (e.code !== 'Space' || paused || e.repeat || /BUTTON/.test(e.target.tagName)) return; e.preventDefault(); var b = canvas.getBoundingClientRect(), h = scene.heartAt(); beat(b.left + h[0], b.top + h[1]); refresh(); });

    // ─── Cards: the game stands still behind them ────────────────────────────
    var closable = true, back = null, tripOpen = false;
    function open(parts, must) { if ($('veil').hidden) back = document.activeElement; paused = true; closable = !must; var v = $('veil'), s = el('div', 'sheet'); v.textContent = ''; parts.forEach(function (p) { if (p) s.appendChild(p); }); v.appendChild(s); v.hidden = false; var b = s.querySelector('.cta') || s.querySelector('button'); if (b) b.focus({ preventScroll: true }); return s; }
    function close() { $('veil').hidden = true; $('veil').textContent = ''; paused = false; tripOpen = false; clearTimeout(tripTimer); last = performance.now(); if (back && back.focus) back.focus({ preventScroll: true }); refresh(); }
    function line(cls, tag, text) { return el(tag, cls, text); }
    function headOf(text) { var c = button('round', '', close); c.innerHTML = SVG.close; c.setAttribute('aria-label', T('Đóng', 'Close')); return add(el('div', 'head'), el('h1', '', text), c); }
    var turn = Math.floor(Date.now() / 6e4);
    function know() {
        var list = X.GENERAL.map(function (g) { return [null, g]; }); P.PARTS.forEach(function (p) { if (state.seen[p] & 1) list.push([p, X.PARTS[p].fact]); }); P.EXTRA.forEach(function (p) { if (state.seen[p]) list.push([p, X.EXTRA[p].fact]); });
        var q = list[turn++ % list.length]; return add(el('div', 'know'), pic(q[0] || 'cell', 60), add(el('div'), el('b', '', T('Bạn có biết?', 'Did you know?')), el('p', '', tx(q[1]))));
    }
    function pause() { FX.sound('tap'); open([line('', 'h1', T('Tạm dừng', 'Paused')), know(), line('fine', 'p', tx(X.NOTE)), button('cta', T('Chơi tiếp', 'Play on'), close), musicButton(), button('plain', T('Mở sổ tay', 'Open the notebook'), book)]); }
    function musicButton() {
        function text() { return BeatMusic.isOn() ? T('Tắt nhạc', 'Music off') : T('Bật nhạc', 'Music on'); }
        var b = button('plain music', text(), function () { BeatMusic.set(!BeatMusic.isOn()); BeatMusic.begin(); FX.sound('tap'); b.textContent = text(); }); return b;
    }
    function book() {
        FX.sound('tap'); var parts = [headOf(T('Sổ tay cơ thể', 'Body notebook')), line('sub', 'p', T('Đã thấy ' + P.seenAll(state) + '/' + P.SEEN_TOTAL + ' điều', P.seenAll(state) + '/' + P.SEEN_TOTAL + ' things seen'))];
        function row(d, ok, title, text, todo) { var p = el('p', ok ? '' : 'todo'); add(p, el('strong', '', title + ': ')); p.appendChild(document.createTextNode(ok ? text : todo)); d.appendChild(p); }
        P.PARTS.forEach(function (id) {
            var q = X.PARTS[id], b = state.seen[id], d = add(el('div'), el('b', '', tx(q.name))); if (!b) { d.appendChild(el('p', 'todo', T('Chưa gặp', 'Not met yet'))); parts.push(add(el('div', 'know'), pic(id, 60, { off: true }), d)); return; }
            row(d, b & 1, T('Gặp', 'Met'), tx(q.fact), ''); row(d, b & 2, T('Lớn mạnh', 'Grown'), tx(q.many), T('đạt 25', 'reach 25')); row(d, b & 4, tx(q.trait), tx(q.traitFact), T('mở ở mục Nâng cấp', 'open it under Upgrades')); parts.push(add(el('div', 'know'), pic(id, 60), d));
        });
        P.EXTRA.forEach(function (id) { var q = X.EXTRA[id], ok = state.seen[id]; parts.push(add(el('div', 'know'), pic(id, 60, ok ? undefined : { off: true }), add(el('div'), el('b', '', tx(q.name)), el('p', ok ? '' : 'todo', tx(ok ? q.fact : q.how))))); });
        parts.push(line('', 'h2', T('Người xưa đã tìm ra', 'How people found out'))); var openNow = P.historyOpen(state);
        P.HISTORY.forEach(function (h, i) { var q = X.HISTORY[h], ok = openNow.indexOf(h) >= 0; parts.push(add(el('div', 'know'), el('span', 'year', ok ? q.year : '…'), add(el('div'), el('b', '', ok ? q.who : T('Mốc ' + (i + 1), 'Milestone ' + (i + 1))), el('p', ok ? '' : 'todo', ok ? tx(q.did) : T('Thấy đủ ' + P.historyNeed(i) + ' điều để mở', 'See ' + P.historyNeed(i) + ' things to open it'))))); });
        parts.push(line('fine', 'p', tx(X.GENERAL[0])), line('fine', 'p', tx(X.NOTE)), button('cta', T('Chơi tiếp', 'Play on'), close)); open(parts).scrollTop = 0;
    }

    // ─── The trip of one red cell ────────────────────────────────────────────
    // Seen from the front, as on a map in a book: the heart's right side is on the left of the picture.
    var SPOT = { lung: [50, 9], ra: [31, 40], rv: [33, 62], la: [69, 40], lv: [67, 62], organ: [50, 91] }, HERE = ['lung', 'la', 'lv', 'organ', 'ra', 'rv'];
    var ROAD = { la: [[62, 12], [88, 20], [84, 40], [69, 33]], lv: [[69, 40], [69, 50], [67, 62]], organ: [[78, 64], [96, 70], [88, 90], [60, 91]], ra: [[40, 91], [12, 90], [4, 60], [22, 40]], rv: [[31, 40], [31, 50], [33, 62]], lung: [[33, 56], [50, 46], [46, 26], [46, 14]] };
    function trip() {
        touch(); FX.sound('tap'); tripOpen = true; P.tripStart(state); var at = 'lung', busy = false;
        var art = '<svg viewBox="0 0 100 94" aria-hidden="true"><g fill="none" stroke-linecap="round" stroke-linejoin="round">';
        [['#8a55a5', '#d9b6e6', 'M12 90H40M12 90C2 88 3 44 22 40M33 58C46 52 50 40 46 14'], ['#d8495f', '#ffb0ab', 'M56 12C92 8 92 38 74 40M76 62C98 60 98 90 60 91']].forEach(function (q) { art += '<path d="' + q[2] + '" stroke="' + q[0] + '" stroke-width="7.5"/><path d="' + q[2] + '" stroke="' + q[1] + '" stroke-width="5"/>'; });
        art += '</g><path d="M50 82C22 72 12 52 17 37c4-12 24-12 33-2 9-10 29-10 33 2 5 15-5 35-33 45z" fill="#f2697b" stroke="#a92049" stroke-width="2"/><path d="M50 82C22 72 12 52 17 37c4-12 24-12 33-2z" fill="#a06ab8" opacity=".75"/><path d="M50 35v46" stroke="#a92049" stroke-width="2.5"/><path d="M22 51h9M40 51h9M51 51h9M70 51h9" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>';
        var map = el('div', 'trip'); map.innerHTML = art; var talk = el('div', 'talk'), dots = el('div', 'dots'), doors = {};
        P.TRIP.forEach(function (k) { var b = button('p-' + k, tx(X.TRIP[k].name), function () { go(k); }); b.style.left = SPOT[k][0] + '%'; b.style.top = SPOT[k][1] / 0.94 + '%'; map.appendChild(b); doors[k] = b; dots.appendChild(el('i')); });
        var red = pic('cell', 58), poor = pic('cell', 58, { poor: true }); add(map, red, poor); var full = true;
        function put(x, y) { [red, poor].forEach(function (e) { e.style.left = x + '%'; e.style.top = y / 0.94 + '%'; }); red.hidden = !full; poor.hidden = full; }
        function say(text, small) { talk.textContent = ''; if (small) talk.appendChild(el('small', '', small)); talk.appendChild(document.createTextNode(text)); }
        function rest() { Object.keys(doors).forEach(function (k) { doors[k].classList.toggle('here', k === at); }); put(SPOT[at][0], SPOT[at][1] + (at === 'organ' ? -9 : 9.5)); }
        function go(k) {
            if (busy || state.trip < 0) return; if (k === at) return;
            if (!P.tripGo(state, k)) { FX.sound('tap'); doors[k].classList.remove('no'); void doors[k].offsetWidth; doors[k].classList.add('no'); say(tx(HERE.indexOf(k) === (HERE.indexOf(at) + 5) % 6 ? X.TRIP_TEXT.wrong : X.TRIP_TEXT.far)); return; }
            busy = true; var road = [[parseFloat(red.style.left), parseFloat(red.style.top) * 0.94]].concat(ROAD[k]), n = 0, all = still ? 1 : 26, step = P.TRIP.indexOf(k);
            (function walk() { n++; var u = n / all * (road.length - 1), i = Math.min(road.length - 2, Math.floor(u)), m = Math.min(1, u - i); put(road[i][0] + (road[i + 1][0] - road[i][0]) * m, road[i][1] + (road[i + 1][1] - road[i][1]) * m); if (n < all) { tripTimer = setTimeout(walk, 26); return; } land(); })();
            function land() {
                at = k; full = k === 'organ' ? false : k === 'lung' ? true : full; rest(); busy = false; dots.children[step].className = 'on'; FX.sound(k === 'organ' || k === 'lung' ? 'good' : 'drop');
                var end = state.trip < 0; say(tx(X.TRIP[k].say) + ' ' + tx(end ? X.TRIP_TEXT.done : X.TRIP_TEXT.next), tx(X.TRIP[k].way)); if (end) { FX.confetti(); foot.textContent = T('Về bàn chơi', 'Back to the game'); foot.className = 'cta'; } write();
            }
        }
        var foot = button('plain', T('Để sau', 'Later'), function () { state.trip = -1; close(); });
        say(tx(X.TRIP_TEXT.start)); open([headOf(T('Đi cùng Bé Hồng', 'A trip with Ruby')), map, talk, dots, foot]); rest(); map.querySelector('.p-la').focus({ preventScroll: true });
    }

    // ─── The end of a day ────────────────────────────────────────────────────
    function finish() {
        var r = P.endDay(state); if (!r) return; if (!inRound) G9K.roundStart(); inRound = false; G9K.roundEnd(r.score); write(); FX.sound('win'); if (r.record) FX.confetti();
        var chosen = state.day, list = el('div', 'days'); list.setAttribute('role', 'radiogroup'); P.DAYS.forEach(function (d) { if (P.dayOpen(state, d.id) && state.bestBy[d.id] === undefined) chosen = d.id; });
        P.DAYS.forEach(function (d) { var ok = P.dayOpen(state, d.id), q = X.DAYS[d.id], b = button('', undefined, function () { chosen = d.id; FX.sound('tap'); mark(); }); b.day = d.id; b.disabled = !ok; b.setAttribute('role', 'radio'); add(b, el('b', '', tx(q.name) + (state.bestBy[d.id] === undefined ? '' : ' · ★' + state.bestBy[d.id])), el('span', '', ok ? tx(q.text) : T('Mở khi có ' + d.need + ' sức bền', 'Opens at ' + d.need + ' stamina'))); list.appendChild(b); });
        function mark() { [].forEach.call(list.children, function (b) { b.setAttribute('aria-checked', String(b.day === chosen)); }); } mark();
        function col(title, items) { var d = add(el('div'), el('b', '', title)); items.forEach(function (i) { d.appendChild(el('span', '', i)); }); return d; }
        var x = function (n) { return '×' + num(Math.round((1 + P.STAMINA * n) * 100) / 100); };
        open([line('', 'h1', T('Một ngày thật khoẻ!', 'What a healthy day!')), r.record ? line('band', 'div', T('Kỷ lục mới', 'New best')) : null, line('big', 'div', '★ ' + r.score + '/' + P.MAX_STARS), line('sub', 'p', T('+' + r.stamina + ' sức bền. Năng lượng làm ra ' + x(r.before) + ' → ' + x(state.stamina), '+' + r.stamina + ' stamina. Energy made ' + x(r.before) + ' → ' + x(state.stamina))),
            add(el('div', 'two'), col(T('Giữ lại', 'You keep'), [T('Sức bền', 'Stamina'), T('Sổ tay', 'Notebook'), T('Sao nhiều nhất', 'Best stars')]), col(T('Bắt đầu lại', 'Starts over'), [T('Năng lượng', 'Energy'), T('Mạng và cấp', 'Nets and levels'), T('Yêu cầu, sao của ngày', 'Tasks and the day’s stars')])),
            know(), line('', 'h2', T('Ngày mai là ngày gì?', 'What day is next?')), list, button('cta', T('Sang ngày mới', 'Start the new day'), function () { P.start(state, chosen); tab = 'net'; doneFor = 0; write(); close(); show(); pages.net.scrollTop = 0; })], true);
    }

    // ─── The clock ───────────────────────────────────────────────────────────
    var last = performance.now(), tick = 0, saveIn = 5;
    function frame(now) {
        requestAnimationFrame(frame);
        if (document.hidden) return;
        BeatMusic.tick(!paused && FX.soundOn(), [72, 88, 104][state.act]);
        var dt = Math.min(0.25, Math.max(0, (now - last) / 1000)); last = now; if (paused) return;
        if (held > 0) held -= dt; if (glowFor > 0) { glowFor -= dt; if (glowFor <= 0) glow = ''; } if (doneFor > 0) doneFor -= dt; if (noteFor > 0) { noteFor -= dt; if (noteFor <= 0) $('toast').hidden = true; }
        var tired = state.tired; P.step(state, dt, held > 0).forEach(function (e) { if (e.type === 'old' && !state.did.old) note(T('Một hồng cầu già đi qua. Chạm để đưa về lách', 'An old red cell is passing. Tap to bring it to the spleen'), 3.6); });
        if (tired < 0.75 && state.tired >= 0.75) note(T('Cơ bắp thấm mệt. Nghỉ một lát cho lại sức nhé', 'Muscles are getting tired. Rest a little'), 3.4);
        var q = P.task(state); scene.frame(dt, state, P.narrow(state), glowFor > 0 && glow === 'scene' || q && q.id === 'beat' ? 'scene' : '');
        tick -= dt; if (tick <= 0) { tick = 0.2; refresh(); } saveIn -= dt; if (saveIn <= 0) { saveIn = 5; write(); }
    }
    function away(at) {
        var sec = (Date.now() - at) / 1000; if (!(sec > 5)) return; var got = P.away(state, sec); write();
        if (got.seconds >= 120 && $('veil').hidden) open([line('', 'h1', T('Tim vẫn đập đều', 'The heart kept beating')), line('big', 'div', '+' + short(got.amount)), line('sub', 'p', T('năng lượng trong lúc cơ thể nghỉ, bằng nửa tốc độ' + (got.capped ? ', tính tối đa 8 giờ' : ''), 'energy while the body rested, at half speed' + (got.capped ? ', for 8 hours at most' : ''))), know(), button('cta', T('Chơi tiếp', 'Play on'), close)]);
    }
    var hiddenAt = 0;
    document.addEventListener('visibilitychange', function () { if (document.hidden) { hiddenAt = Date.now(); write(); BeatMusic.rest(); } else { last = performance.now(); if (hiddenAt) away(hiddenAt); hiddenAt = 0; } });
    addEventListener('pagehide', write);
    var sizing = 0; addEventListener('resize', function () { clearTimeout(sizing); sizing = setTimeout(function () { scene.resize(); if (paused) scene.frame(0, state, P.narrow(state), ''); }, 100); });
    show(); scene.resize(); scene.frame(0.016, state, P.narrow(state), ''); if (saved && saved.at) away(saved.at);
    last = performance.now(); requestAnimationFrame(frame); G9K.ready();
})();
