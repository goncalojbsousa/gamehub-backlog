/** Chip Và Xe Tăng Tí Hon · screens, hands and keys, drawing, rounds (docs/nghiep-vu/91-organ-tank.md). Game9K's own code. */
(function () {
    'use strict';
    var P = TankCore, X = TankText, A = TankArt, KEY = 'g9k_organ_tank_v1', TAU = Math.PI * 2, LAST = P.ORGANS.length - 1;
    var still = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches), touch = (navigator.maxTouchPoints || 0) > 0 || !!(window.matchMedia && matchMedia('(pointer: coarse)').matches);
    function $(id) { return document.getElementById(id); }
    function tx(p) { return T(p[0], p[1]); }
    function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
    function button(cls, text, fn) { var b = el('button', cls, text); b.type = 'button'; b.onclick = function () { FX.sound('tap'); fn(); }; return b; }
    function set(n, t) { if (n.textContent !== t) n.textContent = t; }
    function pic(id, size, o) { var k = document.createElement('canvas'); k.width = k.height = Math.round(size * Math.min(3, Math.max(2, devicePixelRatio || 1))); k.setAttribute('aria-hidden', 'true'); A.icon(k, id, o); return k; }
    function face(src) { var i = new Image(); i.src = src; return i; }
    var DRIVER = [face('chip.svg'), face('friend.svg')], PAUSE = '<svg viewBox="0 0 24 24" stroke-width="4"><path d="M8 5v14M16 5v14"/></svg>', CLOSE = '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>';

    // ─── Kept on this device ───
    var kept = { far: 0, best: 0, met: {}, plays: 0 };
    try { var old = JSON.parse(localStorage.getItem(KEY) || 'null'); if (old) { kept.far = Math.min(LAST, Math.max(0, old.far | 0)); kept.best = Math.max(0, old.best | 0); kept.plays = Math.max(0, old.plays | 0); Object.keys(X.GERMS).forEach(function (g) { if (old.met && old.met[g]) kept.met[g] = 1; }); } } catch (e) { /* refused or unreadable: the game still plays */ }
    function save() { try { localStorage.setItem(KEY, JSON.stringify(kept)); } catch (e) { /* not kept */ } }

    // ─── Where everything stands: the board first, hands in the room that is left ───
    var view = $('view'), c = view.getContext('2d', { alpha: false }), field = $('field'), W = 1, H = 1, dpr = 1, quality = 1, u = 30, ox = 0, oy = 0, ground = document.createElement('canvas'), groundKey = '';
    var s = P.create('solo', 0), demo = true, mind = {}, running = false, paused = false, inRound = false, choice = 0;
    function box(id, x, y, w, h) { var e = $(id).style; e.setProperty('--x', Math.round(x) + 'px'); e.setProperty('--y', Math.round(y) + 'px'); e.setProperty('--w', Math.round(w) + 'px'); e.setProperty('--h', Math.round(h) + 'px'); }
    function layout() {
        var r = field.getBoundingClientRect(); W = Math.max(1, r.width); H = Math.max(1, r.height); dpr = Math.min(2, devicePixelRatio || 1) * quality; view.width = Math.round(W * dpr); view.height = Math.round(H * dpr); groundKey = '';
        var wide = W > H * 1.05, pair = s.tanks.length > 1 || !!s.rival, top = 76, low = pair ? 138 : 128; field.classList.toggle('wide', wide);
        if (wide) { u = Math.min((H - 16) / 13.9, (W - 2 * 176) / 11.8); ox = (W - 11 * u) / 2; oy = (H - 13 * u) / 2 - u * 0.05; } else { u = Math.min((W - 6) / 11.72, (H - top - low) / 13.95); ox = (W - 11 * u) / 2; oy = top + u * 0.42; }
        var side = ox - u * 0.5, under = oy + 13.55 * u, room = H - under, roomy = wide && side > 270 && H > 600, stick = wide ? Math.min(side - 40, 150) : Math.min(148, room - 26, pair ? W / 2 - 100 : W - 254), fire = wide ? 84 : pair ? 62 : W < 350 ? 70 : 80; field.classList.toggle('roomy', roomy);
        field.style.setProperty('--side', Math.round(side) + 'px'); field.style.setProperty('--stick', Math.round(Math.max(76, stick)) + 'px'); field.style.setProperty('--fire', fire + 'px'); field.style.setProperty('--act', (pair && !wide ? 50 : W < 350 ? 52 : wide ? 62 : 58) + 'px');
        [0, 1].forEach(function (i) { $('hands' + i).classList.toggle('stack', pair); });
        if (wide) {
            var hh = Math.min(H * 0.5, 230); box('hands0', 0, H - hh, pair ? side : side, hh); box('hands1', W - side, pair ? H - hh : H - hh, side, hh); // alone: the stick on the left, the buttons on the right
            box('chipSays', W - side + 8, 10, side - 16, 60); box('about', W - side + 14, 150, side - 34, 60);
        } else {
            if (pair) { box('hands0', 0, under, W / 2, room); box('hands1', W / 2, under, W / 2, room); } else box('hands0', 0, under, W, room);
            box('chipSays', 8, Math.max(under - 6, H - 300), W - 16, 50);
        }
    }
    addEventListener('resize', layout);
    function paintGround() {
        var o = P.ORGANS[s.organ], L = A.LAND[o.id], key = o.id + view.width + 'x' + view.height + u; if (key === groundKey) return; groundKey = key; ground.width = view.width; ground.height = view.height;
        var g = ground.getContext('2d', { alpha: false }), sky = g.createLinearGradient(0, 0, 0, view.height); sky.addColorStop(0, L.out[0]); sky.addColorStop(1, L.out[1]); g.fillStyle = sky; g.fillRect(0, 0, view.width, view.height); g.scale(dpr, dpr);
        for (var i = 0; i < 26; i++) { var x = i * 97.3 % 100 / 100 * W, y = i * 53.7 % 100 / 100 * H, r = (10 + i % 5 * 9) * (W > 900 ? 1.8 : 1); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = 'rgba(255,255,255,.13)'; g.fill(); g.lineWidth = 2; g.strokeStyle = 'rgba(255,255,255,.22)'; g.stroke(); }
        g.translate(ox, oy); A.board(g, o.id, o.map, u);
    }

    // ─── Small things that fly about (in tiles) ───
    var bits = [], lastGain = null, nudge = 0, clock = 0, hurt = 0, cheer = 0, COL = { pneumo: '#ff7d97', flu: '#3fd0c3', hpylori: '#93d63c', ecoli: '#6fb0ff', hbv: '#b98aff', staph: '#ffb02e' };
    function bubble(x, y, col, n) { if (still) return; for (var i = 0; i < n && bits.length < 150; i++) { var a = Math.random() * TAU, v = 0.6 + Math.random() * 1.6; bits.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 0.5, r: 0.05 + Math.random() * 0.12, left: 0.45 + Math.random() * 0.4, of: 0.85, col: col, ring: i % 2 }); } }
    function word(x, y, text, col, size) { bits.push({ x: x, y: y, vx: 0, vy: still ? 0 : -0.9, text: text, col: col, size: size || 0.62, left: 0.85, of: 0.85 }); return bits[bits.length - 1]; }
    function gain(x, y, n, many) { var b = lastGain; if (b && b.left > 0.3 && Math.hypot(b.x - x, b.y - y) < 2) { b.sum += n; b.text = '+' + b.sum; b.left = b.of; b.size = Math.min(1, b.size + 0.06); return; } lastGain = word(x, y, '+' + n, many ? '#ffd84a' : '#fff'); lastGain.sum = n; }
    function at(x, y, f) { c.save(); c.translate((x + 0.5) * u, (y + 0.5) * u); f(); c.restore(); }

    function draw(dt) {
        paintGround(); clock += dt; c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(ground, 0, 0); var sx = 0; if (nudge > 0) { nudge -= dt; sx = still ? 0 : Math.sin(clock * 70) * nudge * 14; } c.setTransform(dpr, 0, 0, dpr, (ox + sx) * dpr, oy * dpr);
        var id = P.ORGANS[s.organ].id; c.save(); c.beginPath(); c.roundRect(0, 0, 11 * u, 13 * u, u * 0.42); c.clip(); if (s.guard) drawGuard(s.guard); s.shields.forEach(function (q) { at(q.x, q.y, function () { A.shield(c, u, q); }); });
        s.germs.forEach(function (g) {
            at(g.x, g.y, function () {
                var hop = still ? 0 : Math.abs(Math.sin(clock * 6 + g.seed)) * 0.07 * u, k = g.hurt > 0 ? 1.18 : 1; c.beginPath(); c.ellipse(0, u * 0.3, u * 0.32, u * 0.13, 0, 0, TAU); c.fillStyle = 'rgba(50,30,80,.18)'; c.fill(); c.translate(0, -hop); c.scale(k, 2 - k);
                if (g.type === 'crowd') { A.crowd(c, u * 0.86, g.look, clock + g.seed, function (l, x, y, len) { A.put(c, l, x, y, len, 0, dpr, 'sly'); }); bar(g.hp / g.of, u * 1.1, -u * 0.98); } else { A.put(c, g.type, 0, 0, u * (g.type === 'staph' ? 1.26 : 1.14), Math.sin(clock * 3 + g.seed) * 0.1, dpr, g.hurt > 0 ? 'oops' : 'sly'); if (g.of > 1 && g.hp < g.of) bar(g.hp / g.of, u * 0.7, -u * 0.72); }
            });
        }); c.restore();
        // the organ sits in its gate, half on the rim
        hurt = Math.max(0, hurt - dt); cheer = Math.max(0, cheer - dt); var beat = still ? 0 : Math.sin(clock * 2.6) * 0.015, mood = s.hearts === 0 ? 'sleep' : hurt > 0 || s.hearts <= 2 ? 'worry' : 'happy'; at(5, 11.95, function () { if (cheer > 0) c.translate(0, -Math.abs(Math.sin(cheer * 9)) * u * 0.2); if (hurt > 0 && !still) c.translate(Math.sin(clock * 50) * u * 0.05, 0); c.scale(1 + beat, 1 - beat); if (s.guard && s.guard.id === 'barrier') { c.beginPath(); c.arc(0, 0, u * 1.75, 0, TAU); c.fillStyle = 'rgba(190,160,255,.4)'; c.fill(); c.setLineDash([u * 0.42, u * 0.12]); c.lineDashOffset = -clock * 12; c.lineWidth = u * 0.24; c.strokeStyle = '#7f58d6'; c.stroke(); c.setLineDash([]); } A.put(c, id, 0, 0, u * 2.75, 0, dpr, mood); });
        s.spit.forEach(function (b) { at(b.x, b.y, function () { A.put(c, 'bubble', 0, 0, u * (0.42 + 0.04 * Math.sin(clock * 9)), 0, dpr); }); });
        s.shots.forEach(function (b) { at(b.x, b.y, function () { var v = P.DIRS[b.dir]; c.beginPath(); c.moveTo(-v[0] * u * 0.55, -v[1] * u * 0.55); c.lineTo(0, 0); c.lineWidth = u * 0.16; c.lineCap = 'round'; c.strokeStyle = b.by ? 'rgba(255,150,180,.5)' : 'rgba(255,214,70,.55)'; c.stroke(); A.put(c, 'star', 0, 0, u * 0.36, clock * 9, dpr); }); });
        if (s.rival && !s.rival.away) at(s.rival.x, s.rival.y, function () { var q = s.rival.hurt > 0 ? 1.12 : 1; c.scale(q, 2 - q); A.captain(c, u * 0.62, { t: clock }); bar(s.rival.hp / 4, u * 0.8, -u * 0.85); });
        s.tanks.forEach(function (t) { at(t.x, t.y, function () { if (t.safe > 0 && t.stuck <= 0 && Math.floor(clock * 9) % 2) c.globalAlpha = 0.6; if (t.move && !still) c.translate(0, Math.sin(clock * 40) * u * 0.012); A.tank(c, u * 0.57, { dir: t.dir, skin: t.id, roll: t.roll, kick: t.kick }); A.driver(c, DRIVER[t.id], 0, u * 0.04, u * 0.84, { dizzy: t.stuck > 0, t: clock }); if (t.stuck > 0) A.put(c, 'bubble', 0, 0, u * 1.3, 0, dpr); c.globalAlpha = 1; }); });
        c.textAlign = 'center'; for (var i = bits.length - 1; i >= 0; i--) { var b = bits[i]; b.left -= dt; if (b.left <= 0) { bits.splice(i, 1); continue; } b.x += b.vx * dt; b.y += b.vy * dt; c.globalAlpha = Math.min(1, b.left / b.of * 1.8); var px = (b.x + 0.5) * u, py = (b.y + 0.5) * u; if (b.text) { c.font = '800 ' + Math.max(16, b.size * u) + 'px "Baloo 2", Jakarta, sans-serif'; c.lineWidth = 5; c.lineJoin = 'round'; c.strokeStyle = 'rgba(43,35,80,.9)'; c.strokeText(b.text, px, py); c.fillStyle = b.col; c.fillText(b.text, px, py); } else { c.beginPath(); c.arc(px, py, b.r * u * (1.3 - b.left * 0.5), 0, TAU); if (b.ring) { c.lineWidth = 2; c.strokeStyle = b.col; c.stroke(); } else { c.fillStyle = b.col; c.fill(); } } } c.globalAlpha = 1; c.textAlign = 'start';
    }
    function bar(part, w, y) { c.beginPath(); c.roundRect(-w / 2, y, w, u * 0.13, u * 0.07); c.fillStyle = 'rgba(43,35,80,.55)'; c.fill(); c.beginPath(); c.roundRect(-w / 2, y, w * Math.max(0, part), u * 0.13, u * 0.07); c.fillStyle = '#ffd23f'; c.fill(); }
    /** The organ's own defence, over the whole floor. */
    function drawGuard(g) {
        var p = 1 - g.left / g.of, w = 11 * u, h = 13 * u, i, x, y, fade = Math.min(1, g.left * 3) * Math.min(1, p * 8 + 0.2); c.save(); c.globalAlpha = fade; c.lineCap = 'round';
        if (g.id === 'sweep') { for (y = 0; y < 5; y++) { var fy = ((1.2 - p + y * 0.24) % 1.2) * h; c.beginPath(); for (x = 0; x <= 11; x++) c.lineTo(x * u, fy + Math.sin(x * 1.3 + clock * 5) * u * 0.25); c.lineWidth = u * 0.5; c.strokeStyle = 'rgba(150,228,255,.5)'; c.stroke(); for (x = 0; x < 22; x++) { c.beginPath(); c.moveTo((x + 0.5) * u / 2, fy + u * 0.75); c.quadraticCurveTo((x + 0.5) * u / 2, fy + u * 0.4, (x + 0.5) * u / 2 + Math.sin(clock * 14 + x * 0.6) * u * 0.25, fy + u * 0.15); c.lineWidth = u * 0.09; c.strokeStyle = 'rgba(222,96,136,.65)'; c.stroke(); } } }
        else if (g.id === 'acid') { c.fillStyle = 'rgba(214,238,63,.38)'; c.fillRect(0, h * (1 - Math.min(1, p * 2.2)), w, h); for (i = 0; i < 26; i++) { c.beginPath(); c.arc((i * 37 % 100) / 100 * w, h - ((i * 53 % 100) / 100 + p * 1.4) % 1 * h, (0.1 + i % 4 * 0.05) * u, 0, TAU); c.fillStyle = 'rgba(250,255,190,.85)'; c.fill(); } }
        else if (g.id === 'flow') { for (i = 0; i < 11; i++) { c.beginPath(); for (y = 0; y <= 13; y++) c.lineTo((i + 0.5) * u + Math.sin(y * 0.9 + clock * 6 + i) * u * 0.18, y * u); c.setLineDash([u * 1.5, u * 0.7]); c.lineDashOffset = clock * u * 9; c.lineWidth = u * 0.34; c.strokeStyle = i % 2 ? 'rgba(120,208,255,.6)' : 'rgba(255,226,130,.6)'; c.stroke(); } c.setLineDash([]); }
        else if (g.id === 'kupffer') { c.fillStyle = 'rgba(255,226,176,.3)'; c.fillRect(0, 0, w, h); }
        else if (g.id === 'smooth') { c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(0, 0, w, h); for (i = 0; i < 3; i++) { x = ((clock * 0.35 + i / 3) % 1) * w * 1.6 - w * 0.3; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + u, 0); c.lineTo(x - 3 * u, h); c.lineTo(x - 4 * u, h); c.fillStyle = 'rgba(255,255,255,.6)'; c.fill(); } }
        else { c.fillStyle = 'rgba(201,178,251,.28)'; c.fillRect(0, 0, w, h); } c.restore();
    }

    // ─── Hands and keys ───
    var keys = {}, sticks = [null, null], fires = [false, false], SETS = [{ left: 'KeyA', right: 'KeyD', up: 'KeyW', down: 'KeyS', fire: ['Space', 'KeyF'], shield: ['KeyE'] }, { left: 'ArrowLeft', right: 'ArrowRight', up: 'ArrowUp', down: 'ArrowDown', fire: ['Enter', 'NumpadEnter'], shield: ['ShiftRight', 'Slash'] }];
    function hands(i) {
        var h = $('hands' + i); h.innerHTML = ''; var stick = el('div', 'stick'), knob = el('i'); stick.innerHTML = '<svg viewBox="0 0 24 24"><path d="M9.6 5L12 2.6 14.4 5M9.6 19l2.4 2.4 2.4-2.4M5 9.6L2.6 12 5 14.4M19 9.6l2.4 2.4-2.4 2.4"/></svg>'; stick.appendChild(knob); stick.setAttribute('role', 'img'); stick.setAttribute('aria-label', T('Cần lái', 'Stick'));
        function aim(e) { var r = stick.getBoundingClientRect(), x = (e.clientX - r.left - r.width / 2) / (r.width / 2), y = (e.clientY - r.top - r.height / 2) / (r.height / 2), far = Math.hypot(x, y), k = Math.min(1, 0.62 / Math.max(far, 0.01)); knob.style.transform = 'translate(' + x * k * r.width / 2 + 'px,' + y * k * r.height / 2 + 'px)'; sticks[i] = far < 0.2 ? null : Math.abs(x) > Math.abs(y) ? (x > 0 ? 'right' : 'left') : (y > 0 ? 'down' : 'up'); }
        stick.addEventListener('pointerdown', function (e) { e.preventDefault(); try { stick.setPointerCapture(e.pointerId); } catch (x) { /* gone already */ } stick.on = e.pointerId; aim(e); }); stick.addEventListener('pointermove', function (e) { if (stick.on === e.pointerId) aim(e); }); ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (n) { stick.addEventListener(n, function (e) { if (stick.on !== e.pointerId) return; stick.on = null; sticks[i] = null; knob.style.transform = ''; }); });
        var push = el('div', 'push'), fire = el('button', 'act fire'), sh = el('button', 'act shieldBtn'); fire.type = sh.type = 'button'; fire.appendChild(pic(s.rival && i ? 'bubble' : 'star', 60)); fire.setAttribute('aria-label', T('Bắn (giữ để bắn liên tục)', 'Shoot (hold to keep shooting)')); fire.appendChild(el('kbd', '', i ? 'Enter' : 'Space'));
        fire.addEventListener('pointerdown', function (e) { e.preventDefault(); fires[i] = true; fire.classList.add('down'); try { fire.setPointerCapture(e.pointerId); } catch (x) { /* gone already */ } }); ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (n) { fire.addEventListener(n, function () { fires[i] = false; fire.classList.remove('down'); }); });
        sh.appendChild(pic('shield', 50)); sh.setAttribute('aria-label', T('Dựng khiên phía trước', 'Set a shield ahead')); sh.appendChild(el('span', 'num', '3')); sh.appendChild(el('kbd', '', i ? 'Shift' : 'E')); sh.addEventListener('pointerdown', function (e) { e.preventDefault(); shieldNow(i); }); sh.addEventListener('click', function (e) { if (e.detail === 0) shieldNow(i); });
        push.appendChild(sh); push.appendChild(fire); return { stick: stick, push: push, shield: sh };
    }
    var parts = [];
    function dress() {
        layout(); var pair = s.tanks.length > 1 || !!s.rival, wide = field.classList.contains('wide'); field.appendChild($('guard')); $('hands1').innerHTML = ''; parts = [hands(0)]; if (pair) parts.push(hands(1)); sticks = [null, null]; fires = [false, false]; $('hands0').hidden = false; $('hands1').hidden = !pair && !wide;
        if (pair) { [0, 1].forEach(function (i) { var h = $('hands' + i); if (i) { h.appendChild(parts[i].push); h.appendChild(parts[i].stick); } else { h.appendChild(parts[i].stick); h.appendChild(parts[i].push); } }); if (s.rival) parts[1].shield.remove(); } else { $('hands0').appendChild(parts[0].stick); $(wide ? 'hands1' : 'hands0').appendChild(parts[0].push); if (wide) $('hands1').style.justifyContent = touch ? 'flex-end' : 'center'; }
        $('hands1').style.justifyContent = pair ? '' : $('hands1').style.justifyContent; if (!touch) parts.forEach(function (p) { p.stick.style.display = 'none'; p.push.style.margin = '0 auto'; }); if (!touch && !pair && !wide) parts[0].push.style.margin = '0 22px 0 auto'; if (pair) $('left').appendChild($('guard')); else parts[0].push.insertBefore($('guard'), parts[0].push.firstChild);
        var o = P.ORGANS[s.organ], g = $('guard'); $('top').hidden = false; g.hidden = !!s.rival; g.innerHTML = ''; g.appendChild(pic(o.guard, 50)); g.appendChild(el('span', 'ring')); g.appendChild(el('kbd', '', 'Q')); g.setAttribute('aria-label', tx(X.ORGANS[o.id].guard) + ': ' + tx(X.ORGANS[o.id].does)); set($('where'), s.rival ? '' : tx(X.ORGANS[o.id].name)); var a = $('about'); a.hidden = !field.classList.contains('roomy') || !!s.rival; set(a.firstChild, tx(X.ORGANS[o.id].guard)); set(a.lastChild, tx(X.ORGANS[o.id].does) + T('. Bắn đủ ' + P.GUARD + ' con thì dùng được, phím\u00a0Q.', '. Ready after ' + P.GUARD + ' pops, key Q.')); lifeKey = ''; hud = 0; tick(0);
    }
    addEventListener('resize', function () { if (running) dress(); });
    function shieldNow(i) { if (!running || paused || s.rival && i) return; if (P.putShield(s, i)) { FX.sound('drop'); hud = 0; } else FX.sound('bad'); }
    function guardNow() { if (!running || paused) return; var ev = P.useGuard(s); if (!ev) return FX.sound('bad'); FX.sound('win'); toast(tx(X.ORGANS[P.ORGANS[s.organ].id].guard) + '!', 1.5); cheer = 1; events(ev); hud = 0; }
    $('guard').addEventListener('pointerdown', function (e) { e.preventDefault(); guardNow(); }); $('guard').addEventListener('click', function (e) { if (e.detail === 0) guardNow(); });
    addEventListener('keydown', function (e) {
        if (e.code === 'Escape') { if (running && !paused) pause(); else if (onClose) onClose(); return; } if (!running || paused) return; if (/^(Arrow|Space|Enter|Slash)/.test(e.code)) e.preventDefault(); if (e.repeat) return; keys[e.code] = Date.now() + (e.timeStamp % 1);
        var one = s.tanks.length === 1 && !s.rival; SETS.forEach(function (k, i) { if (k.shield.indexOf(e.code) >= 0) shieldNow(one ? 0 : i); }); if (e.code === 'KeyQ') guardNow();
    });
    addEventListener('keyup', function (e) { delete keys[e.code]; }); addEventListener('blur', function () { keys = {}; });
    /** The key pressed last wins, so a turn can be asked for before the old key is let go. */
    function keyDir(k) { var best = null, when = 0; ['left', 'right', 'up', 'down'].forEach(function (d) { if (keys[k[d]] && keys[k[d]] > when) { when = keys[k[d]]; best = d; } }); return best; }
    function hand(i, both) { var k = SETS[i], o = { dir: sticks[i] || keyDir(k) || (both ? keyDir(SETS[1]) : null), fire: fires[i] || k.fire.some(function (q) { return keys[q]; }) }; if (both) o.fire = o.fire || SETS[1].fire.some(function (q) { return keys[q]; }); return o; }
    function inputs() { var pair = s.tanks.length > 1 || !!s.rival, list = s.tanks.map(function (t, i) { return hand(i, !pair); }); if (s.rival) list.rival = hand(1, false); return list; }

    // ─── What happens, seen and heard ───
    var toastFor = 0, chipFor = 0, told = {}, hud = 0, lifeKey = '';
    function toast(text, sec, small) { var t = $('toast'); t.hidden = true; t.textContent = text; t.className = 'toast' + (small ? ' small' : ''); void t.offsetWidth; t.hidden = false; toastFor = sec || 1.8; }
    /** Chip rides in the tank all the time; it speaks only in the first rounds, beside the board (docs/nghiep-vu/43). */
    function tip(id, sec) { if (told[id] || kept.plays > 3 || demo) return; told[id] = true; var b = $('chipSays'); b.hidden = true; set($('chipText'), tx(X.TIPS[id])); void b.offsetWidth; b.hidden = false; chipFor = sec || 3.6; }
    function events(list) {
        list.forEach(function (e) {
            if (e.type === 'pop') { bubble(e.x, e.y, COL[e.germ], e.big ? 22 : 9); bubble(e.x, e.y, '#fff', 4); gain(e.x, e.y - 0.4, e.points, e.mult > 1); if (!demo) FX.sound(e.big ? 'win' : e.mult > 1 ? 'good' : 'tap'); if (s.pops === 3) tip('shield'); }
            else if (e.type === 'dent') bubble(e.x, e.y, '#fff3b0', 3); else if (e.type === 'puff') bubble(e.x, e.y, '#ffffff', 2); else if (e.type === 'splash') bubble(e.x, e.y, '#d89cff', 6); else if (e.type === 'bite') bubble(e.x, e.y, '#8fe3ff', 3); else if (e.type === 'shieldGone') bubble(e.x, e.y, '#8fe3ff', 12);
            else if (e.type === 'grab') { bubble(e.x, e.y, '#ffe2b0', 8); } else if (e.type === 'held') bubble(e.x, e.y, '#c9b2fb', 12);
            else if (e.type === 'hit') { hurt = 0.8; nudge = 0.3; bubble(5, 11.4, '#ffb3c1', 12); if (!demo) { FX.sound('bad'); if (navigator.vibrate) navigator.vibrate(30); tip('hit'); } }
            else if (e.type === 'chased') { bubble(e.x, e.y, '#f062a6', 20); FX.sound('win'); } else if (e.type === 'stuck') { if (!demo) { FX.sound('drop'); tip('stuck'); } }
            else if (demo) return;
            else if (e.type === 'ready') { FX.sound('good'); tip('ready', 4.4); } else if (e.type === 'wave') { if (!(s.organ === 0 && e.n === 1 && kept.plays < 2)) toast(T('Đợt ', 'Wave ') + e.n + '/' + P.WAVES, 1.3); }
            else if (e.type === 'crowd') { FX.sound('horn'); toast(tx(X.GERMS[e.germ].name) + T(' kéo cả đàn tới!', ': the whole crowd!'), 2.2); } else if (e.type === 'clear') organSafe(e); else if (e.type === 'over') finish(false); else if (e.type === 'held9') finish(true);
        });
    }
    function tick(dt) {
        if (toastFor > 0 && (toastFor -= dt) <= 0) $('toast').hidden = true; if (chipFor > 0 && (chipFor -= dt) <= 0) $('chipSays').hidden = true; hud -= dt; if (hud > 0 && dt) return; hud = 0.08;
        var t = s.tanks.reduce(function (a, b) { return b.chain > a.chain ? b : a; }), m = P.mult(t); if (s.rival) { set($('score'), String(Math.ceil(s.left))); set($('chain'), T('giây', 'seconds')); } else { set($('score'), num(s.score)); set($('chain'), t.chain > 1 ? T('Chuỗi ', 'Chain ') + t.chain + (m > 1 ? ' ×' + m : '') : ''); }
        if (lifeKey !== s.organ + ':' + s.hearts) { lifeKey = s.organ + ':' + s.hearts; $('lives').innerHTML = ''; for (var i = 0; i < P.HEARTS; i++) { var k = pic('life', 34); if (i >= s.hearts) k.className = 'off'; $('lives').appendChild(k); } $('lives').setAttribute('aria-label', T('Tim còn ', 'Hearts ') + s.hearts); }
        document.querySelector('.way').hidden = !!s.rival; var at2 = s.crowd ? P.WAVES : Math.min(P.WAVES, s.wave); [].forEach.call($('pips').children, function (n, i) { n.className = i < at2 ? 'on' : i === at2 ? 'now' : ''; });
        s.tanks.forEach(function (q, i) { var b = parts[i] && parts[i].shield; if (b) { set(b.querySelector('.num'), String(q.shields)); b.classList.toggle('none', !q.shields); } }); var part = s.charge / P.GUARD, g = $('guard'); g.classList.toggle('none', part < 1); g.classList.toggle('ready', part >= 1 && !s.guard); if (g.children[1]) g.children[1].style.background = 'conic-gradient(#ffc52e ' + part * 360 + 'deg, rgba(43,35,80,.18) 0)';
    }

    // ─── Rounds ───
    function start(mode, organ) {
        s = P.create(mode, organ); demo = false; running = true; paused = false; told = {}; bits = []; keys = {}; hurt = cheer = nudge = 0; closeVeil(); kept.plays++; save(); inRound = true; G9K.together(mode !== 'solo'); G9K.roundStart(); if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); dress(); tip(touch ? 'move' : 'keys', 4.2);
    }
    function meet() { Object.keys(s.met).forEach(function (g) { if (X.GERMS[g]) kept.met[g] = 1; }); }
    function organSafe(e) { paused = true; cheer = 1.4; FX.sound('win'); FX.confetti(); meet(); if (s.mode === 'solo') kept.far = Math.max(kept.far, Math.min(LAST, s.organ + 1)); save(); if (s.organ === LAST) { P.next(s); setTimeout(function () { finish(true); }, 1300); } else setTimeout(function () { organCard(e); }, 1000); }
    function organCard(e) {
        var id = P.ORGANS[s.organ].id, to = P.ORGANS[s.organ + 1].id; sheet(function (b) {
            b.appendChild(scene(id)); b.appendChild(el('h1', '', tx(X.ORGANS[id].name) + T(' an toàn rồi!', id === 'lungs' || id === 'kidneys' ? ' are safe!' : ' is safe!'))); b.appendChild(el('p', 'sub', T('Còn ', '') + e.hearts + '/' + P.HEARTS + T(' tim, thưởng +', ' hearts left, bonus +') + num(e.bonus)));
            b.appendChild(card(P.ORGANS[s.organ].guard, X.ORGANS[id].guard, X.ORGANS[id].fact, T('Tự vệ thật của cơ quan', 'How it really defends itself'))); b.appendChild(button('cta', T('Tới ', 'On to: ') + tx(X.ORGANS[to].name).toLowerCase(), function () { P.next(s); closeVeil(); paused = false; keys = {}; bits = []; dress(); toast(tx(X.ORGANS[to].name), 1.4); }));
        });
    }
    function finish(good) {
        if (!inRound) return; running = false; paused = true; inRound = false; meet(); var solo = s.mode === 'solo', record = solo && s.score > kept.best && s.score > 0; if (solo) { kept.best = Math.max(kept.best, s.score); if (s.phase === 'over') kept.far = Math.max(kept.far, s.organ); } save(); G9K.roundEnd(solo ? s.score : undefined); FX.sound(good ? 'win' : 'lose'); if (record || good) FX.confetti(); setTimeout(function () { result(good, record); }, good ? 300 : 900);
    }
    function result(good, record) {
        $('hands0').hidden = $('hands1').hidden = $('guard').hidden = $('about').hidden = true; sheet(function (b) {
            if (s.rival) { b.appendChild(scene(P.ORGANS[s.organ].id)); b.appendChild(el('h1', '', good ? T('Xe tăng giữ vững!', 'The tank held the line!') : T('Đội vi khuẩn vượt qua rồi!', 'The germ side got through!'))); b.appendChild(el('p', 'sub', T('Đổi vai thử nhé?', 'Swap sides?'))); }
            else {
                b.appendChild(el('h1', '', s.phase === 'won' ? T('Sáu cơ quan đều an toàn!', 'All six organs are safe!') : s.cleared ? T('Đã giữ được ' + s.cleared + ' cơ quan', s.cleared + (s.cleared > 1 ? ' organs' : ' organ') + ' protected') : T('Cơ quan cần nghỉ một chút', 'The organ needs a little rest'))); b.appendChild(el('span', 'big', num(s.score))); b.appendChild(el('p', 'from', s.mode === 'coop' ? T('Điểm chung của hai người', 'Your score together') : record ? T('Kỷ lục mới của bạn!', 'Your new record!') : T('Kỷ lục của bạn: ', 'Your record: ') + num(kept.best)));
                var row = el('div', 'saved'); P.ORGANS.forEach(function (o, i) { if (i >= s.from) row.appendChild(pic(o.id, 40, { ghost: i >= s.from + s.cleared })); }); b.appendChild(row); var st = el('div', 'stats'); [[num(s.pops), T('con đã bắn', 'popped')], [String(s.best), T('chuỗi dài nhất', 'longest chain')], [clockText(Math.round(s.t)), T('thời gian', 'time')]].forEach(function (q) { var d = el('div'); d.appendChild(el('b', '', q[0])); d.appendChild(document.createTextNode(q[1])); st.appendChild(d); }); b.appendChild(st);
                var o = P.ORGANS[s.organ], g = o.germs[kept.plays % o.germs.length]; b.appendChild(card(g, X.GERMS[g].name, X.GERMS[g].text));
            }
            b.appendChild(button('cta go', T('Chơi lại', 'Play again'), function () { start(s.mode, s.from); })); b.appendChild(button('plain wide', T('Về màn đầu', 'Back to start'), home)); if (s.mode === 'solo') Chip(function () { return b.isConnected; }, 'result', { el: b, score: s.score, best: record ? undefined : kept.best, isRecord: record, won: s.cleared > 0 || undefined });
        });
    }

    // ─── Pages ───
    var onClose = null;
    function closeVeil() { $('veil').hidden = true; $('veil').innerHTML = ''; onClose = null; }
    function sheet(fill) { var v = $('veil'), b = el('div', 'sheet'); v.innerHTML = ''; onClose = null; b.tabIndex = -1; v.appendChild(b); fill(b); v.hidden = false; $('toast').hidden = $('chipSays').hidden = true; b.focus({ preventScroll: true }); }
    /** A small picture: the tank in front of an organ, germs running away. */
    function scene(id) {
        var k = document.createElement('canvas'), L = A.LAND[id], w = 540, h = 150, q = 2; k.className = 'scene'; k.width = w * q; k.height = h * q; k.style.objectFit = 'cover'; k.setAttribute('aria-hidden', 'true'); function paint() { var d = k.getContext('2d'), g; d.setTransform(q, 0, 0, q, 0, 0); g = d.createLinearGradient(0, 0, 0, h); g.addColorStop(0, L.floor[0]); g.addColorStop(1, L.out[1]); d.fillStyle = g; d.fillRect(0, 0, w, h); for (var i = 0; i < 9; i++) { d.beginPath(); d.arc(i * 71 % w, i * 47 % h, 12 + i % 3 * 10, 0, TAU); d.fillStyle = 'rgba(255,255,255,.4)'; d.fill(); }
            function on(x, y, f) { d.save(); d.translate(x, y); f(); d.restore(); } var o = P.ORGANS.filter(function (z) { return z.id === id; })[0]; on(118, 78, function () { A.draw(d, id, 128, 'happy'); }); on(214, 82, function () { d.rotate(Math.PI / 2); d.scale(1.05, 1.05); A.shield(d, 78, { dir: 'up', hp: 5, of: 5, age: 1 }); }); on(298, 82, function () { A.tank(d, 46, { dir: 'right' }); A.driver(d, DRIVER[0], 0, 3, 68, {}); }); [0, 1, 2].forEach(function (n) { on(372 + n * 20, 82, function () { if (n < 2) A.draw(d, 'star', 16); }); }); on(424, 50, function () { A.draw(d, o.germs[0], 52, 'oops'); }); on(452, 108, function () { A.draw(d, o.germs[1], 48, 'sly'); }); }
        paint(); if (!DRIVER[0].complete) DRIVER[0].addEventListener('load', paint); return k;
    }
    function card(id, name, text, small, ghost) { var f = el('div', 'fact'), d = el('div'); f.appendChild(pic(id, 62, { ghost: ghost })); d.appendChild(el('b', '', tx(name))); if (small) d.appendChild(el('small', '', small)); d.appendChild(el('p', '', tx(text))); f.appendChild(d); return f; }
    function home() {
        running = false; paused = false; demo = true; s = P.create('solo', choice); bits = []; $('top').hidden = $('guard').hidden = $('hands0').hidden = $('hands1').hidden = $('about').hidden = true; layout(); sheet(function (b) {
            var top = scene(P.ORGANS[choice].id); b.appendChild(top); b.appendChild(el('h1', '', tx(X.TITLE))); b.appendChild(el('p', 'sub', tx(X.HELLO))); var row = el('div', 'body'), from = el('p', 'from'); row.setAttribute('role', 'radiogroup'); row.setAttribute('aria-label', T('Chọn cơ quan', 'Choose an organ'));
            function show() { set(from, T('Bắt đầu từ: ', 'Start from: ') + tx(X.ORGANS[P.ORGANS[choice].id].name)); [].forEach.call(row.children, function (q, i) { q.setAttribute('aria-checked', String(i === choice)); }); }
            P.ORGANS.forEach(function (o, i) { var open = i <= kept.far, q = button('', undefined, function () { choice = i; s = P.create('solo', i); groundKey = ''; var n = scene(o.id); top.replaceWith(n); top = n; show(); }); q.appendChild(pic(o.id, 44, { ghost: !open })); q.disabled = !open; q.setAttribute('role', 'radio'); q.setAttribute('aria-label', tx(X.ORGANS[o.id].name) + (open ? '' : T(', chưa tới', ', not reached yet'))); row.appendChild(q); }); show(); b.appendChild(row); b.appendChild(from);
            b.appendChild(button('cta', T('Chơi', 'Play'), function () { start('solo', choice); })); var two = el('div', 'two'); two.appendChild(button('plain', T('2 người cùng đội', '2 players: team'), function () { pairPage('coop'); })); two.appendChild(button('plain', T('2 người đấu nhau', '2 players: duel'), function () { pairPage('duel'); })); b.appendChild(two); b.appendChild(button('plain wide', T('Sổ tay khoa học', 'Science notebook'), function () { book(home); })); b.appendChild(el('p', 'fine', tx(X.SHORT)));
        });
    }
    function head(title, back) { var h = el('div', 'head'), b = button('round', '', back); b.innerHTML = CLOSE; b.setAttribute('aria-label', T('Đóng', 'Close')); h.appendChild(el('h1', '', title)); h.appendChild(b); onClose = back; return h; }
    function pairPage(mode) {
        var duel = mode === 'duel'; sheet(function (b) {
            b.appendChild(head(duel ? T('2 người đấu nhau', '2 players: duel') : T('2 người cùng đội', '2 players: team'), home)); b.appendChild(el('p', 'sub', duel ? T('Chung một máy. Chip giữ cơ quan trong ' + P.DUEL_TIME + ' giây. Người kia lái Thuyền trưởng Vi khuẩn, tìm đường tới cơ quan.', 'On one device. Chip guards the organ for ' + P.DUEL_TIME + ' seconds. The other player drives the Germ Captain and looks for a way to the organ.') : T('Chung một máy, chung cơ quan, chung điểm. Chip và Em Đậu mỗi người một xe.', 'One device, one organ, one score. Chip and little Đậu each have a tank.')));
            var k = el('div', 'keys'); function row(p, name, text) { var d = el('div'), q = el('span'); d.appendChild(p); q.appendChild(el('b', '', name)); q.appendChild(document.createTextNode(text)); d.appendChild(q); k.appendChild(d); } function img(src) { var i = el('img'); i.src = src; i.alt = ''; return i; }
            row(img('chip.svg'), 'Chip', touch ? T('Cần lái và nút ở bên trái', 'Stick and buttons on the left') : T('W A S D để lái, Space bắn, E dựng khiên', 'W A S D to drive, Space to shoot, E for a shield')); if (duel) row(pic('captain', 46), T('Thuyền trưởng Vi khuẩn', 'Germ Captain'), touch ? T('Cần lái và nút ở bên phải, thổi bong bóng dính', 'Stick and button on the right, blows sticky bubbles') : T('Phím mũi tên để đi, Enter thổi bong bóng dính', 'Arrow keys to move, Enter to blow sticky bubbles')); else row(img('friend.svg'), T('Em Đậu', 'Đậu'), touch ? T('Cần lái và nút ở bên phải', 'Stick and buttons on the right') : T('Phím mũi tên để lái, Enter bắn, Shift phải dựng khiên', 'Arrow keys to drive, Enter to shoot, right Shift for a shield'));
            b.appendChild(k); b.appendChild(button('cta', T('Bắt đầu', 'Start'), function () { start(mode, choice); })); b.appendChild(el('p', 'fine', T('Hai chế độ này chơi cho vui, không tính vào kỷ lục.', 'These two modes are for fun and do not count for records.')));
        });
    }
    function pause() { if (!running || paused || !inRound) return; paused = true; sheet(function (b) { b.appendChild(head(T('Tạm dừng', 'Paused'), resume)); b.appendChild(button('cta', T('Chơi tiếp', 'Keep playing'), resume)); b.appendChild(button('plain wide', T('Sổ tay khoa học', 'Science notebook'), function () { book(function () { paused = false; pause(); }); })); b.appendChild(button('plain wide', s.mode === 'solo' ? T('Dừng ở đây và ghi điểm', 'Stop here and keep the score') : T('Dừng ván này', 'Stop this round'), function () { closeVeil(); if (s.rival) { inRound = false; running = false; G9K.roundEnd(); home(); } else finish(false); })); }); }
    function resume() { closeVeil(); keys = {}; last = 0; paused = false; }
    function book(back) {
        meet(); sheet(function (b) {
            b.appendChild(head(T('Sổ tay khoa học', 'Science notebook'), back)); b.appendChild(el('p', 'fine', tx(X.FINE))); b.appendChild(el('h2', '', T('Cơ quan tự vệ thế nào', 'How organs defend themselves'))); P.ORGANS.forEach(function (o) { b.appendChild(card(o.guard, X.ORGANS[o.id].guard, X.ORGANS[o.id].fact, tx(X.ORGANS[o.id].name))); });
            b.appendChild(el('h2', '', T('Vi khuẩn và virus có thật', 'Real bacteria and viruses'))); Object.keys(X.GERMS).forEach(function (id) { b.appendChild(kept.met[id] ? card(id, X.GERMS[id].name, X.GERMS[id].text, tx(X.GERMS[id].kind)) : card(id, ['Chưa gặp', 'Not met yet'], ['Gặp trong game thì trang này mở ra.', 'Meet it in the game to open this page.'], null, true)); });
        });
    }

    // ─── The clock ───
    var last = 0, left = 0, slow = 0, STEP = 1 / 60;
    function frame(now) {
        requestAnimationFrame(frame); if (document.hidden) { last = 0; return; } var dt = last ? Math.min(0.05, (now - last) / 1000) : 0, gap = last ? now - last : 0; last = now; if (gap > 30 && quality > 0.55) { if (++slow > 50) { slow = 0; quality -= 0.2; layout(); } } else if (slow > 0) slow -= 0.5;
        if (demo || (running && !paused)) { left += dt; while (left >= STEP) { left -= STEP; events(P.step(s, STEP, demo ? [P.bot(s, 0, 0.7, mind)] : inputs())); if (s.phase !== 'play') { left = 0; break; } } if (demo && (s.phase !== 'play' || s.crowd)) s = P.create('solo', choice); }
        draw(dt); if (running) tick(dt);
    }
    document.addEventListener('visibilitychange', function () { if (document.hidden) { keys = {}; pause(); } });
    $('bPause').innerHTML = PAUSE; $('bPause').setAttribute('aria-label', T('Tạm dừng', 'Pause')); $('bPause').onclick = function () { FX.sound('tap'); pause(); }; FX.soundButton($('soundSlot')); document.title = tx(X.TITLE); view.setAttribute('role', 'img'); view.setAttribute('aria-label', T('Bàn chơi: xe tăng của Chip bảo vệ cơ quan', 'Board: Chip’s tank guards the organ')); for (var i = 0; i <= P.WAVES; i++) $('pips').appendChild(el('i'));
    window.OrganTankNow = { state: function () { return s; }, dress: dress, board: function () { return { u: u, x: ox, y: oy }; } }; // read by the tests and the picture tool only
    home(); requestAnimationFrame(frame); G9K.ready();
})();
