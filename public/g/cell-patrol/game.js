/** Tuần Tra Tế Bào · screens, hands and keys, drawing, rounds (docs/nghiep-vu/90-cell-patrol.md). Game9K's own code. */
(function () {
    'use strict';
    var P = PatrolCore, X = PatrolText, A = PatrolArt, KEY = 'g9k_cell_patrol_v1', TAU = Math.PI * 2;
    var still = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches), fine = !!(window.matchMedia && matchMedia('(pointer: fine)').matches);
    function $(id) { return document.getElementById(id); }
    function tx(p) { return T(p[0], p[1]); }
    function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
    function button(cls, text, fn) { var b = el('button', cls, text); b.type = 'button'; b.onclick = function () { FX.sound('tap'); fn(); }; return b; }
    function set(n, t) { if (n.textContent !== t) n.textContent = t; }
    function pic(id, size, o) { var k = document.createElement('canvas'); k.width = k.height = Math.round(size * Math.min(3, Math.max(2, devicePixelRatio || 1))); k.setAttribute('aria-hidden', 'true'); A.icon(k, id, o); return k; }
    var PAUSE = '<svg viewBox="0 0 24 24" stroke-width="4"><path d="M8 5v14M16 5v14"/></svg>', CLOSE = '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>';

    // ─── What is kept on this device ───
    var kept = { far: 0, best: 0, plays: 0 };
    try { var old = JSON.parse(localStorage.getItem(KEY) || 'null'); if (old) { kept.far = Math.min(P.BOSSES.length - 1, Math.max(0, old.far | 0)); kept.best = Math.max(0, old.best | 0); kept.plays = Math.max(0, old.plays | 0); } } catch (e) { /* storage refused or unreadable: the game still plays */ }
    function save() { try { localStorage.setItem(KEY, JSON.stringify(kept)); } catch (e) { /* not kept */ } }

    // ─── The view ───
    var view = $('view'), c = view.getContext('2d', { alpha: false }), W = 1, H = 1, dpr = 1, u = 1, ox = 0, oy = 0, ground = document.createElement('canvas'), groundKey = '', quality = 1;
    var s = P.create('solo', 0, 0.55), demo = true, demoMind = {}, running = false, paused = false, inRound = false, choice = 0;
    function resize() {
        var r = $('field').getBoundingClientRect(); W = Math.max(1, r.width); H = Math.max(1, r.height); dpr = Math.min(2, devicePixelRatio || 1) * quality;
        view.width = Math.round(W * dpr); view.height = Math.round(H * dpr); P.fit(s, W / H); scale();
    }
    function scale() { u = Math.min(W / s.W, H / s.H); ox = (W - s.W * u) / 2; oy = (H - s.H * u) / 2; }
    addEventListener('resize', resize);
    function paintGround() { var key = s.boss + ':' + view.width + 'x' + view.height; if (key === groundKey) return; groundKey = key; ground.width = view.width; ground.height = view.height; A.land(ground.getContext('2d', { alpha: false }), s.boss, view.width, view.height, u * dpr); }

    // ─── Small things that fly about ───
    var bits = [], lastGain = null, nudge = 0, flash = 0, clock = 0;
    function burst(x, y, col, n, sp) { if (still) return; for (var i = 0; i < n && bits.length < 150; i++) { var a = Math.random() * TAU, v = (0.4 + Math.random() * 0.6) * (sp || 36); bits.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 0.4 + Math.random() * 1.1, left: 0.4 + Math.random() * 0.35, of: 0.75, col: col }); } }
    function word(x, y, text, col, size) { bits.push({ x: x, y: y, vx: 0, vy: still ? 0 : -15, text: text, col: col, size: size || 4.6, left: 0.85, of: 0.85 }); return bits[bits.length - 1]; }
    /** Points won close together become one number that grows. */
    function gain(x, y, points, col) { if (!points) return; var b = lastGain; if (b && b.left > 0.25 && Math.hypot(b.x - x, b.y - y) < 22) { b.sum += points; b.text = '+' + b.sum; b.left = b.of; b.size = Math.min(7, b.size + 0.3); return; } lastGain = word(x, y, '+' + points, col); lastGain.sum = points; }
    var COL = { card: '#d79bf5', hidden: '#ffb74d', brake: '#ff8bb4' };

    function draw(dt) {
        paintGround(); clock += dt; c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(ground, 0, 0); var sx = 0; if (nudge > 0) { nudge -= dt; sx = still ? 0 : Math.sin(clock * 70) * nudge * 14; }
        c.setTransform(dpr, 0, 0, dpr, (ox + sx) * dpr, oy * dpr); var i, k, q;
        // drifting light
        for (i = 0; i < 16; i++) { var bx = (i * 97.3 % 100) / 100 * s.W * u, by = ((i * 53.7 + clock * (1.4 + i % 4)) % 100) / 100 * s.H * u; c.beginPath(); c.arc(bx + Math.sin(clock * 0.6 + i) * 8, by, (0.5 + i % 3 * 0.4) * u, 0, TAU); c.fillStyle = 'rgba(255,255,255,.16)'; c.fill(); }
        var o = s.core, down = s.phase !== 'play' && s.phase !== 'over', cx = o.x * u, cy = o.y * u;
        // the faint tracks the cells travel on
        if (!down) P.RINGS.forEach(function (r) { c.beginPath(); c.arc(cx, cy, r.d * s.k * u, 0, TAU); c.lineWidth = 2; c.strokeStyle = 'rgba(255,255,255,.1)'; c.stroke(); });
        // the line between the lump's place and ours
        c.setLineDash([3, 11]); c.beginPath(); c.moveTo(0, (s.top - 5.6) * u); c.lineTo(s.W * u, (s.top - 5.6) * u); c.lineWidth = 2; c.strokeStyle = 'rgba(255,255,255,.16)'; c.stroke(); c.setLineDash([]);
        if (!down) for (i = 0; i < s.units.length; i++) { k = s.units[i]; if (k.kind === 'self') continue; c.beginPath(); c.moveTo(k.x * u, k.y * u); c.lineTo(cx + Math.cos(k.a) * o.r * u, cy + Math.sin(k.a) * o.r * u); c.lineWidth = 3.4 * u * s.k; c.lineCap = 'round'; c.strokeStyle = 'rgba(214,140,240,.13)'; c.stroke(); }
        if (s.phase === 'play' || s.phase === 'over') {
            var swell = s.warn > 0 ? 1 - s.warn / 0.7 : 0; if (swell) { c.beginPath(); c.arc(cx, cy, o.r * u * (1.25 + swell * 0.25), 0, TAU); c.fillStyle = 'rgba(200,120,255,' + swell * 0.4 + ')'; c.fill(); }
            c.save(); c.translate(cx, cy); A.boss(c, P.BOSSES[s.boss].id, o.r * u * 1.02, { t: clock, kind: o.kind, shake: o.shake > 0 && !still, swell: swell, shut: o.shut }); c.restore(); if (s.mark > 0) tags(cx, cy, o.r, 5);
        } else if (s.phase === 'sweep') { var z = Math.max(0, (s.sweep - 1.2) / 1.8); if (z > 0) { c.save(); c.translate(cx, cy); c.globalAlpha = Math.min(1, z * 2); A.boss(c, P.BOSSES[s.boss].id, o.r * u * (0.35 + z * 0.65), { t: clock, kind: 'card', down: true }); c.restore(); } }
        for (i = 0; i < s.units.length; i++) {
            k = s.units[i]; var grow = Math.min(1, 0.3 + k.born * 3.4), len = k.r * 2.32 * u * grow * (k.flash > 0 ? 1.14 : 1), wob = still ? 0 : Math.sin(clock * 2.2 + k.id) * 0.07; if (down && !still) wob += Math.sin(clock * 6 + k.id) * 0.12;
            c.save(); c.translate(k.x * u, k.y * u); if (k.split > 0 && !still) { var w = 1 + 0.2 * Math.abs(Math.sin(k.split * 9)); c.rotate(k.a + Math.PI / 2); c.scale(w, 2 - w); c.rotate(-k.a - Math.PI / 2); }
            A.put(c, k.kind, 0, 0, len, wob, dpr); c.restore();
            if (k.kind !== 'self') { if (k.hp < 3) { for (q = 0; q < 3 - k.hp; q++) { c.beginPath(); c.arc(k.x * u + (q ? 1 : -1) * k.r * 0.72 * u, k.y * u - k.r * 0.7 * u, k.r * 0.26 * u, 0, TAU); c.fillStyle = '#28164f'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = 'rgba(255,255,255,.5)'; c.stroke(); } } if (s.mark > 0) tags(k.x * u, k.y * u, k.r, 3); }
        }
        s.crumbs.forEach(function (m) { A.put(c, 'crumb', m.x * u, m.y * u, m.r * 2.7 * u, clock * 2 + m.spin, dpr); });
        s.viruses.forEach(function (v) { c.beginPath(); c.arc(v.x * u, v.y * u, v.r * 1.35 * u, 0, TAU); c.fillStyle = 'rgba(214,240,74,.18)'; c.fill(); A.put(c, 'virus', v.x * u, v.y * u, v.r * 2.35 * u, Math.sin(v.age * 2) * 0.25, dpr); });
        s.shots.forEach(function (m) { var a = Math.atan2(m.vy, m.vx); c.beginPath(); c.moveTo(m.x * u, m.y * u); c.lineTo((m.x - Math.cos(a) * 7) * u, (m.y - Math.sin(a) * 7) * u); c.lineWidth = 2.6 * u; c.lineCap = 'round'; c.strokeStyle = m.type === 't' ? 'rgba(85,195,255,.38)' : 'rgba(255,155,82,.38)'; c.stroke(); A.put(c, m.type, m.x * u, m.y * u, 6.2 * u, a + Math.PI / 2, dpr); });
        s.puffs.forEach(function (m) { A.put(c, 'puff', m.x * u, m.y * u, m.r * 2.5 * u * (1 + (still ? 0 : 0.06 * Math.sin(clock * 9 + m.id))), 0, dpr); });
        s.heroes.forEach(drawHero);
        c.textAlign = 'center'; for (i = bits.length - 1; i >= 0; i--) { var b = bits[i]; b.left -= dt; if (b.left <= 0) { bits.splice(i, 1); continue; } b.x += b.vx * dt; b.y += b.vy * dt; b.vx *= 0.96; b.vy *= 0.96; c.globalAlpha = Math.min(1, b.left / b.of * 1.8); if (b.text) { c.font = '800 ' + Math.max(15, b.size * u) + 'px "Baloo 2", Jakarta, sans-serif'; c.lineWidth = 5; c.lineJoin = 'round'; c.strokeStyle = 'rgba(34,18,74,.92)'; c.strokeText(b.text, b.x * u, b.y * u); c.fillStyle = b.col; c.fillText(b.text, b.x * u, b.y * u); } else { c.beginPath(); c.arc(b.x * u, b.y * u, b.r * u * (0.4 + b.left), 0, TAU); c.fillStyle = b.col; c.fill(); } } c.globalAlpha = 1; c.textAlign = 'start';
        if (flash > 0) { flash -= dt * 2; if (!still) { c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = 'rgba(160,255,220,' + Math.max(0, flash) * 0.4 + ')'; c.fillRect(0, 0, view.width, view.height); } }
    }
    /** Antibodies sit on top of a marked cell like a small crown, so its card or brake below stays readable. */
    function tags(x, y, r, n) { if (s.mark < 1.5 && Math.floor(clock * 8) % 2) return; for (var i = 0; i < n; i++) { var a = -Math.PI / 2 + (i - (n - 1) / 2) * (n > 3 ? 0.42 : 0.62) - 0.12; A.put(c, 'antibody', x + Math.cos(a) * r * 1.2 * u, y + Math.sin(a) * r * 1.2 * u, 3.5 * u, a - Math.PI / 2, dpr); } }
    function drawHero(h) {
        var o = s.core, d = Math.hypot(o.x - h.x, o.y - h.y) || 1, near = null, nd = 24; s.viruses.forEach(function (v) { var q = Math.hypot(v.x - h.x, v.y - h.y); if (q < nd) { nd = q; near = v; } }); var look = near ? { x: (near.x - h.x) / (nd || 1), y: (near.y - h.y) / (nd || 1) } : { x: (o.x - h.x) / d, y: (o.y - h.y) / d };
        ell(h.x * u, (h.y + h.r * 0.95) * u, h.r * 0.8 * u, h.r * 0.2 * u, 'rgba(10,4,30,.3)'); if (s.phase === 'play') { c.beginPath(); c.arc(h.x * u, h.y * u, h.r * 1.32 * u, 0, TAU); c.lineWidth = 3; c.strokeStyle = h.type === 't' ? 'rgba(85,195,255,.75)' : 'rgba(255,155,82,.8)'; c.stroke(); }
        c.save(); c.globalAlpha = h.safe > 0 && !still ? 0.62 + 0.38 * Math.sin(clock * 22) : 1; c.translate(h.x * u, h.y * u); A.macrophage(c, h.r * 1.02 * u, { t: clock + h.id * 3, open: h.open, chew: Math.max(0, h.chew), look: look, dizzy: h.safe > 1.1 || s.phase === 'over', suit: h.id, vx: h.vx, vy: h.vy }); c.restore();
        if (h.safe > 0.8) { c.font = '800 ' + 5 * u + 'px "Baloo 2", sans-serif'; c.fillStyle = '#e7c8ff'; c.fillText('z', (h.x + 5) * u, (h.y - 6 - (1.9 - h.safe) * 4) * u); }
        // the white cell that goes next waits beside the macrophage
        if (s.phase === 'play') A.put(c, h.type, (h.x + 6.6) * u, (h.y - 5.4 + (still ? 0 : Math.sin(clock * 4) * 0.5)) * u, 6.2 * u * (s.energy >= 1 ? 1 : 0.7), 0, dpr);
    }
    function ell(x, y, a, b, col) { c.beginPath(); c.ellipse(x, y, a, b, 0, 0, TAU); c.fillStyle = col; c.fill(); }

    // ─── Hands: drag to move, a quick tap swaps the white cell; a mouse leads, a click swaps ───
    var fingers = {}, mouse = null, keys = {};
    function spot(e) { var r = view.getBoundingClientRect(); return { x: (e.clientX - r.left - ox) / u, y: (e.clientY - r.top - oy) / u }; }
    view.addEventListener('pointerdown', function (e) {
        if (!running || paused) return; e.preventDefault(); if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); var p = spot(e);
        if (e.pointerType === 'mouse') { mouse = p; swap(); return; }
        var taken = {}, two = s.heroes.length > 1, who = two && p.x > s.W / 2 ? 1 : 0; Object.keys(fingers).forEach(function (k) { taken[fingers[k].who] = 1; }); if (two && taken[who]) who = 1 - who; if (taken[who]) return;
        var h = s.heroes[who]; fingers[e.pointerId] = { who: who, sx: p.x, sy: p.y, hx: h.x, hy: h.y, tx: h.x, ty: h.y, at: e.timeStamp, far: 0 }; try { view.setPointerCapture(e.pointerId); } catch (x) { /* the finger already left */ }
    });
    view.addEventListener('pointermove', function (e) {
        var p = spot(e), f = fingers[e.pointerId]; if (f) { f.far = Math.max(f.far, Math.hypot(p.x - f.sx, p.y - f.sy) * u); f.tx = Math.max(0, Math.min(s.W, f.hx + (p.x - f.sx) * 1.35)); f.ty = Math.max(0, Math.min(s.H, f.hy + (p.y - f.sy) * 1.35)); }
        else if (e.pointerType === 'mouse') mouse = p;
    });
    ['pointerup', 'pointercancel'].forEach(function (n) { view.addEventListener(n, function (e) { var f = fingers[e.pointerId]; delete fingers[e.pointerId]; if (f && n === 'pointerup' && running && !paused && f.far < 9 && e.timeStamp - f.at < 260) swap(); }); });
    var SETS = [{ l: ['KeyA'], r: ['KeyD'], u: ['KeyW'], d: ['KeyS'] }, { l: ['ArrowLeft'], r: ['ArrowRight'], u: ['ArrowUp'], d: ['ArrowDown'] }];
    addEventListener('keydown', function (e) {
        if (e.code === 'Escape') { if (running && !paused) pause(); else if (paused && onClose) onClose(); return; }
        if (!running || paused) return; if (/^(Arrow|Space|Enter)/.test(e.code)) e.preventDefault(); if (/^(Key[WASD]|Arrow)/.test(e.code)) mouse = null;
        keys[e.code] = true; if (e.repeat) return; if (e.code === 'Space' || e.code === 'KeyQ') swap(); if (e.code === 'KeyE' || e.code === 'Enter') useMark();
    });
    addEventListener('keyup', function (e) { keys[e.code] = false; }); addEventListener('blur', function () { keys = {}; });
    function push(k) { function on(l) { return l.some(function (q) { return keys[q]; }); } return { x: (on(k.r) ? 1 : 0) - (on(k.l) ? 1 : 0), y: (on(k.d) ? 1 : 0) - (on(k.u) ? 1 : 0) }; }
    function inputs() {
        return s.heroes.map(function (h, i) {
            for (var id in fingers) if (fingers[id].who === i) return { tx: fingers[id].tx, ty: fingers[id].ty };
            var a = push(SETS[i]); if (s.heroes.length === 1) { var b = push(SETS[1]); a = { x: a.x || b.x, y: a.y || b.y }; } if (!a.x && !a.y && i === 0 && mouse) return { tx: mouse.x, ty: mouse.y }; return a;
        });
    }
    function swap() { if (s.phase === 'play' && P.swap(s)) { FX.sound('tap'); told.swapped = true; tick(0); } }
    function useMark() { if (!running || paused) return; if (P.mark(s)) { flash = 1; FX.sound('win'); toast(T('Kháng thể đã dán nhãn. Tế bào NK, đi thôi!', 'Marked with antibodies. Go, NK cells!'), 1.9); tick(0); } else FX.sound('bad'); }

    // ─── What happens, seen and heard ───
    var toastFor = 0, told = {}, chipFor = 0, soundIn = 0;
    function toast(text, sec) { var t = $('toast'); t.hidden = true; t.textContent = text; void t.offsetWidth; t.hidden = false; toastFor = sec || 2; }
    /** Chip helps from the dock, never over the field, and only in the first rounds (docs/quy-tac/01, P15; docs/nghiep-vu/43). */
    function tip(id, sec) { if (told[id] || kept.plays > 3 || demo || chipFor > 0.6) return; told[id] = true; var b = $('chipSays'); b.hidden = true; set($('chipText'), tx(X.TIPS[id])); void b.offsetWidth; b.hidden = false; chipFor = sec || 3.6; }
    function quiet(kind) { if (soundIn > 0) return; soundIn = 0.09; FX.sound(kind); }
    function events(list) {
        for (var i = 0; i < list.length; i++) { var e = list[i];
            if (e.type === 'gone') { burst(e.x, e.y, COL[e.kind], 12, 48); if (!demo) { gain(e.x, e.y, e.points, '#fff'); quiet('good'); tip('crumb'); } }
            else if (e.type === 'hit') burst(e.x, e.y, '#fff', 3, 20);
            else if (e.type === 'core') { burst(e.x, e.y, '#ffd6f0', 4, 28); if (!demo) quiet('tap'); }
            else if (e.type === 'sleep') { word(e.x, e.y, 'zzz', '#ffb3c8', 5); tip('brake', 4.4); }
            else if (e.type === 'miss') word(e.x, e.y, '?', '#cfe9ff', 5);
            else if (e.type === 'pass') { word(e.x, e.y, '✓', '#9fe9b9', 5); tip('self'); }
            else if (e.type === 'virus') { burst(e.x, e.y, '#d6f04a', 8); if (!demo) { word(e.x, e.y - 5, T('+5 bạn', '+5 cells'), '#e6ff6b', 4.4); FX.sound('drop'); } }
            else if (e.type === 'split') burst(e.x, e.y, '#fff', 5, 18);
            else if (demo) continue;
            else if (e.type === 'crumb') { gain(e.x, e.y - 5, e.points, '#ffe27a'); quiet('tap'); }
            else if (e.type === 'warn') { if (s.puffNo === 0) tip('puff'); }
            else if (e.type === 'sleepy') { nudge = 0.3; FX.sound('bad'); if (navigator.vibrate) navigator.vibrate(30); burst(e.x, e.y, '#e0b0ff', 14); word(e.x, e.y - 8, T('Buồn ngủ quá…', 'So sleepy…'), '#e7c8ff', 4.8); }
            else if (e.type === 'trick') { toast(e.n === 1 && s.boss === 0 ? T('Chúng giấu thẻ hết rồi!', 'They all hid their cards!') : tx(X.TRICK[e.n]), 2.1); FX.sound('horn'); burst(s.core.x, s.core.y, '#fff', 22, 70); }
            else if (e.type === 'down') { FX.sound('win'); FX.confetti(); nudge = 0.25; burst(e.x, e.y, '#fff', 30, 80); toast(T('Dọn nốt mảnh vụn nào!', 'Now clean up the crumbs!'), 2.4); $('chipSays').hidden = true; chipFor = 0; }
            else if (e.type === 'clear') bossGone(); else if (e.type === 'over') finish();
        }
    }
    var hud = 0;
    function tick(dt) {
        if (soundIn > 0) soundIn -= dt; if (chipFor > 0 && (chipFor -= dt) <= 0) $('chipSays').hidden = true; if (toastFor > 0 && (toastFor -= dt) <= 0) $('toast').hidden = true; hud -= dt; if (hud > 0 && dt) return; hud = 0.07;
        var m = P.mult(s), o = s.core, solo = s.heroes.length === 1, h = s.heroes[0]; set($('score'), num(s.score)); set($('chain'), s.chain > 3 ? T('Chuỗi ', 'Chain ') + s.chain + (m > 1 ? ' · ×' + m : '') : ''); $('lifeFill').style.transform = 'scaleX(' + o.hp / o.of + ')'; $('life').setAttribute('aria-label', T('Khối tế bào lạ còn ', 'Strange lump left: ') + Math.round(o.hp / o.of * 100) + '%');
        $('teamFill').style.transform = 'scaleX(' + s.energy / P.ENERGY + ')'; $('teamFill').parentNode.classList.toggle('low', s.energy < 4); [].forEach.call($('pips').children, function (n, i) { n.className = i < s.awake ? 'on' : ''; }); $('pips').setAttribute('aria-label', T('Tỉnh táo ', 'Awake ') + s.awake + '/' + s.most);
        $('bPick').classList.toggle('nk', solo && h.type === 'nk'); var part = s.gauge / P.GAUGE, B = $('bMark'); B.classList.toggle('ready', part === 1); B.querySelector('.cool').style.background = part < 1 ? 'conic-gradient(transparent ' + part * 360 + 'deg, rgba(20,8,50,.66) 0)' : 'none';
        // which white cell is useful now, said only while someone is still learning
        var lost = solo && s.phase === 'play' && h.idle > 0.12 && s.time > 1.5; $('bPick').classList.toggle('hint', lost && kept.plays <= 3 && !demo); if (lost && h.type === 't' && o.kind === 'hidden') tip(fine ? 'hiddenKeys' : 'hidden', 4.4); else if (lost && h.type === 'nk' && told.swapped && o.kind === 'card') tip('back'); if (part === 1 && s.boss > 1) tip('ready');
    }

    // ─── Rounds ───
    function start(mode, boss) {
        s = P.create(mode, boss, W / H); scale(); demo = false; running = true; paused = false; told = {}; bits = []; keys = {}; fingers = {}; mouse = null; toastFor = chipFor = 0; closeVeil(); kept.plays++; save(); inRound = true; G9K.together(mode !== 'solo'); G9K.roundStart(); dress(); tip(fine ? 'moveKeys' : 'move', 4.2);
    }
    function dress() {
        var two = s.heroes.length > 1; $('top').hidden = false; $('dock').hidden = false; $('bPick').classList.toggle('both', two); $('bPick').disabled = two; $('pips').innerHTML = ''; for (var i = 0; i < s.most; i++) $('pips').appendChild(el('i')); set($('who'), tx(X.BOSSES[P.BOSSES[s.boss].id].name)); hud = 0; resize(); toast(tx(X.BOSSES[P.BOSSES[s.boss].id].name), 1.7); tick(0);
    }
    function bossGone() {
        paused = true; if (s.mode === 'solo') kept.far = Math.max(kept.far, Math.min(P.BOSSES.length - 1, s.boss + 1)); save(); FX.sound('win');
        if (s.boss === P.BOSSES.length - 1) { P.next(s); FX.confetti(); setTimeout(finish, 500); return; }
        var id = P.BOSSES[s.boss].id, to = X.BOSSES[P.BOSSES[s.boss + 1].id]; sheet(function (box) {
            box.appendChild(stage([['self', 74, 24, 46], ['macrophage', 116, 50, 8], ['self', 74, 76, 46]])); box.appendChild(el('h1', '', T('Dọn sạch rồi!', 'All cleared!')));
            var st = el('div', 'stats'), b = s.bonus; [['+' + num(b.boss), T('dọn xong', 'cleared')], ['+' + num(b.awake), T('còn tỉnh táo', 'still awake')], ['+' + num(b.fast), T('nhanh nhẹn', 'quickness')]].forEach(function (q) { var d = el('div'); d.appendChild(el('b', '', q[0])); d.appendChild(document.createTextNode(q[1])); st.appendChild(d); }); box.appendChild(st);
            box.appendChild(factCard(id, X.BOSSES[id].name, X.BOSSES[id].fact)); box.appendChild(button('cta', T('Tiếp: ', 'Next: ') + tx(to.name), function () { P.next(s); closeVeil(); paused = false; bits = []; fingers = {}; dress(); }));
        });
    }
    function finish() {
        if (!inRound) return; running = false; paused = true; inRound = false; var solo = s.mode === 'solo', record = solo && s.score > kept.best && s.score > 0, won = s.phase === 'won'; if (solo) kept.best = Math.max(kept.best, s.score); save();
        G9K.roundEnd(solo ? s.score : undefined); if (!won) FX.sound('lose'); if (won || record) FX.confetti(); setTimeout(function () { result(won, record); }, won ? 300 : 900);
    }
    function savedRow() { var row = el('div', 'saved'); P.BOSSES.forEach(function (o, i) { if (i < s.from) return; row.appendChild(pic(o.id, 46, { ghost: i >= s.from + s.cleared })); }); return row; }
    function result(won, record) {
        sheet(function (box) {
            box.appendChild(el('h1', '', won ? T('Cơ thể đã dọn sạch tế bào lạ!', 'The body has cleared the strange cells!') : s.cleared ? T('Đã dọn sạch ' + s.cleared + ' khối tế bào lạ', s.cleared + (s.cleared > 1 ? ' strange lumps' : ' strange lump') + ' cleared') : T('Đội bạch cầu nghỉ một chút nhé', 'The white cells take a little rest')));
            box.appendChild(el('span', 'big' + (won ? ' won' : ''), num(s.score))); box.appendChild(el('p', 'from', s.mode === 'coop' ? T('Điểm chung của hai người', 'Your score together') : record ? T('Kỷ lục mới của bạn!', 'Your new record!') : T('Kỷ lục của bạn: ', 'Your record: ') + num(kept.best))); box.appendChild(savedRow());
            var st = el('div', 'stats'); [[num(s.gone), T('tế bào lạ đã dọn', 'strange cells cleared')], [num(s.eaten), T('virus đã ăn', 'viruses eaten')], [clockText(Math.round(s.t)), T('thời gian', 'time')]].forEach(function (q) { var d = el('div'); d.appendChild(el('b', '', q[0])); d.appendChild(document.createTextNode(q[1])); st.appendChild(d); }); box.appendChild(st);
            var ids = Object.keys(X.TEAM), g = ids[kept.plays % ids.length]; if (won) box.appendChild(factCard('tricks', X.BOSSES.tricks.name, X.BOSSES.tricks.fact)); else box.appendChild(factCard(g, X.TEAM[g].name, X.TEAM[g].text));
            box.appendChild(button('cta go', T('Chơi lại', 'Play again'), function () { start(s.mode, s.from); })); box.appendChild(button('plain wide', T('Về màn đầu', 'Back to start'), home));
            if (s.mode === 'solo') Chip(function () { return box.isConnected; }, 'result', { el: box, score: s.score, best: record ? undefined : kept.best, isRecord: record, won: won || s.cleared > 0 || undefined });
        });
    }

    // ─── Pages ───
    var onClose = null;
    function closeVeil() { $('veil').hidden = true; $('veil').innerHTML = ''; onClose = null; }
    function sheet(fill, cls) { var v = $('veil'), box = el('div', 'sheet'); v.className = 'veil ' + (cls || ''); v.innerHTML = ''; onClose = null; box.tabIndex = -1; v.appendChild(box); fill(box); v.hidden = false; $('toast').hidden = $('chipSays').hidden = true; chipFor = toastFor = 0; box.focus({ preventScroll: true }); }
    /** list: [picture, size, left %, top px] */
    function stage(list) { var d = el('div', 'stagePic'); list.forEach(function (q) { var k = pic(q[0], q[1]); k.style.cssText = 'width:' + q[1] + 'px;height:' + q[1] + 'px;left:calc(' + q[2] + '% - ' + q[1] / 2 + 'px);top:' + q[3] + 'px'; d.appendChild(k); }); return d; }
    function factCard(id, name, text, small) { var f = el('div', 'fact'), d = el('div'); f.appendChild(pic(id, 62)); d.appendChild(el('b', '', tx(name))); if (small) d.appendChild(el('small', '', tx(small))); d.appendChild(el('p', '', tx(text))); f.appendChild(d); return f; }
    function home() {
        running = false; paused = false; demo = true; s = P.create('solo', choice, W / H); bits = []; $('top').hidden = $('dock').hidden = true; resize();
        sheet(function (box) {
            box.appendChild(stage([['silly', 122, 60, 8], ['t', 46, 34, 4], ['nk', 50, 88, 6], ['virus', 46, 88, 84], ['macrophage', 64, 37, 66]])); Chip(function () { return box.isConnected; }, 'loading', box.firstChild); box.appendChild(el('h1', '', tx(X.TITLE))); box.appendChild(el('p', 'sub', tx(X.HELLO)));
            var row = el('div', 'body'), from = el('p', 'from'); row.setAttribute('role', 'radiogroup'); row.setAttribute('aria-label', T('Bắt đầu từ', 'Start from'));
            function show() { set(from, T('Bắt đầu từ: ', 'Start from: ') + tx(X.BOSSES[P.BOSSES[choice].id].name)); [].forEach.call(row.children, function (b, i) { b.setAttribute('aria-checked', String(i === choice)); }); }
            P.BOSSES.forEach(function (o, i) { var open = i <= kept.far, b = button('', undefined, function () { choice = i; s = P.create('solo', i, W / H); scale(); show(); }); b.appendChild(pic(o.id, 54, { ghost: !open })); b.disabled = !open; b.setAttribute('role', 'radio'); b.setAttribute('aria-label', tx(X.BOSSES[o.id].name) + (open ? '' : T(', chưa tới', ', not reached yet'))); row.appendChild(b); }); show(); box.appendChild(row); box.appendChild(from);
            box.appendChild(button('cta', T('Chơi', 'Play'), function () { start('solo', choice); })); var two = el('div', 'two'); two.appendChild(button('plain', T('2 người cùng đội', '2 players: team'), twoPlayers)); two.appendChild(button('plain', T('Sổ tay khoa học', 'Science notebook'), function () { book(home); })); box.appendChild(two); box.appendChild(el('p', 'fine', T('Game là kiến thức phổ thông, không phải lời khuyên y tế.', 'This is general knowledge, not medical advice.')));
        }, 'home');
    }
    function head(title, back) { var h = el('div', 'head'), b = button('round', '', back); b.innerHTML = CLOSE; b.setAttribute('aria-label', T('Đóng', 'Close')); h.appendChild(el('h1', '', title)); h.appendChild(b); onClose = back; return h; }
    function twoPlayers() {
        sheet(function (box) {
            box.appendChild(head(T('2 người cùng đội', '2 players: team'), home)); box.appendChild(el('p', 'sub', T('Chung một máy. Mỗi người gọi một loại bạch cầu, nên phải nói với nhau!', 'On one device. Each of you calls one kind of white cell, so talk to each other!')));
            var k = el('div', 'keys'); [['t', T('Người 1: tế bào T', 'Player 1: T cells'), T('Dọn thẻ xanh. Kéo ở nửa trái, hoặc W A S D', 'Blue cards. Drag on the left half, or W A S D')], ['nk', T('Người 2: tế bào NK', 'Player 2: NK cells'), T('Dọn bạn giấu thẻ. Kéo ở nửa phải, hoặc phím mũi tên', 'Hidden cards. Drag on the right half, or the arrow keys')], ['antibody', T('Cả hai: kháng thể', 'Both: antibodies'), T('Nút chữ Y, phím E hoặc Enter', 'The Y button, E or Enter')]].forEach(function (r) { var d = el('div'), q = el('span'); d.appendChild(pic(r[0], 54)); q.appendChild(el('b', '', r[1])); q.appendChild(document.createTextNode(r[2])); d.appendChild(q); k.appendChild(d); });
            box.appendChild(k); box.appendChild(button('cta', T('Bắt đầu', 'Start'), function () { start('coop', choice); })); box.appendChild(el('p', 'fine', T('Chế độ này chơi cho vui, không tính vào kỷ lục.', 'This mode is for fun and does not count for records.')));
        }, 'home');
    }
    function pause() {
        if (!running || paused || !inRound) return; paused = true; sheet(function (box) { box.appendChild(head(T('Tạm dừng', 'Paused'), resume)); box.appendChild(button('cta', T('Chơi tiếp', 'Keep playing'), resume)); box.appendChild(button('plain wide', T('Sổ tay khoa học', 'Science notebook'), function () { book(function () { paused = false; pause(); }); })); box.appendChild(button('plain wide', s.mode === 'solo' ? T('Dừng ở đây và ghi điểm', 'Stop here and keep the score') : T('Dừng lượt này', 'Stop this round'), function () { closeVeil(); finish(); })); });
    }
    function resume() { closeVeil(); keys = {}; fingers = {}; last = 0; paused = false; }
    function book(back) {
        sheet(function (box) {
            box.appendChild(head(T('Sổ tay khoa học', 'Science notebook'), back)); var t = el('div', 'fact wide'); t.appendChild(el('p', '', tx(X.TRUTH))); box.appendChild(t);
            box.appendChild(el('h2', '', T('Nhìn thẻ, chọn bạn', 'Read the card, pick the cell'))); Object.keys(X.TRICKS).forEach(function (id) { box.appendChild(factCard(id, X.TRICKS[id].name, X.TRICKS[id].text, X.TRICKS[id].who)); });
            box.appendChild(el('h2', '', T('Đội tuần tra và virus', 'The patrol and the virus'))); Object.keys(X.TEAM).forEach(function (id) { box.appendChild(factCard(id, X.TEAM[id].name, X.TEAM[id].text)); });
            box.appendChild(el('h2', '', T('Các nhà khoa học đã thấy', 'What scientists saw'))); X.HISTORY.forEach(function (q) { var f = el('div', 'fact'); f.appendChild(el('span', 'year', q[0])); f.appendChild(el('p', '', tx(q[1]))); box.appendChild(f); }); box.appendChild(el('p', 'fine', tx(X.FINE)));
        });
    }

    // ─── The clock ───
    var last = 0, left = 0, slow = 0, STEP = 1 / 60;
    function frame(now) {
        requestAnimationFrame(frame); if (document.hidden) { last = 0; return; } var dt = last ? Math.min(0.05, (now - last) / 1000) : 0, gap = last ? now - last : 0; last = now;
        if (gap > 30 && quality > 0.55) { if (++slow > 50) { slow = 0; quality -= 0.2; resize(); } } else if (slow > 0) slow -= 0.5;
        if (demo || (running && !paused)) { left += dt; while (left >= STEP) { left -= STEP; events(P.step(s, STEP, demo ? [P.bot(s, 0, 0.7, demoMind)] : inputs())); if (s.phase !== 'play' && s.phase !== 'sweep') { left = 0; break; } } if (demo && s.phase !== 'play') { s = P.create('solo', choice, W / H); scale(); } }
        draw(paused ? 0 : dt); if (running) tick(dt);
    }
    document.addEventListener('visibilitychange', function () { if (document.hidden) { keys = {}; fingers = {}; pause(); } });
    $('bPause').innerHTML = PAUSE; $('bPause').setAttribute('aria-label', T('Tạm dừng', 'Pause')); $('bPause').onclick = function () { FX.sound('tap'); pause(); }; FX.soundButton($('soundSlot')); document.title = tx(X.TITLE); view.setAttribute('role', 'img'); view.setAttribute('aria-label', T('Sân chơi: kéo để di chuyển, chạm nhanh để đổi bạch cầu', 'Field: drag to move, tap to swap the white cell'));
    A.icon($('pickT'), 't'); A.icon($('pickNk'), 'nk'); A.icon($('markPic'), 'antibody'); set($('teamLabel'), T('Đội sẵn sàng', 'Team ready')); set($('awakeLabel'), T('Tỉnh táo', 'Awake')); $('bPick').setAttribute('aria-label', T('Đổi tế bào T và tế bào NK', 'Swap T cells and NK cells')); $('bMark').setAttribute('aria-label', T('Dán kháng thể', 'Mark with antibodies'));
    [[$('bPick'), swap], [$('bMark'), useMark]].forEach(function (q) { q[0].addEventListener('pointerdown', function (e) { e.preventDefault(); if (running && !paused) q[1](); }); q[0].addEventListener('click', function (e) { if (e.detail === 0 && running && !paused) q[1](); }); });
    Chip('loading', $('chipFace')); window.CellPatrolNow = { state: function () { return s; }, scale: function () { return u; } }; // read by the tests only
    resize(); home(); requestAnimationFrame(frame); G9K.ready();
})();
