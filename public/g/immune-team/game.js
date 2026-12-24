/** Đội Bạch Cầu · screens, hands and keys, drawing, rounds (docs/nghiep-vu/89-bao-ve-co-the.md). Game9K's own code. */
(function () {
    'use strict';
    var P = TeamCore, X = TeamText, A = TeamArt, KEY = 'g9k_immune_team_v1', TAU = Math.PI * 2;
    var still = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches), fine = !!(window.matchMedia && matchMedia('(pointer: fine)').matches);
    function $(id) { return document.getElementById(id); }
    function tx(p) { return T(p[0], p[1]); }
    function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
    function button(cls, text, fn) { var b = el('button', cls, text); b.type = 'button'; b.onclick = function () { FX.sound('tap'); fn(); }; return b; }
    function set(n, t) { if (n.textContent !== t) n.textContent = t; }
    function pic(id, size, o) { var k = document.createElement('canvas'); k.width = k.height = Math.round(size * Math.min(3, Math.max(2, devicePixelRatio || 1))); k.setAttribute('aria-hidden', 'true'); A.icon(k, id, o); return k; }
    var PAUSE = '<svg viewBox="0 0 24 24" stroke-width="4"><path d="M8 5v14M16 5v14"/></svg>', CLOSE = '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>';

    // ─── What is kept on this device ───
    var memory = null, kept = { far: 0, best: 0, met: {}, plays: 0 };
    try { memory = localStorage.getItem(KEY); } catch (e) { /* storage refused: the game still plays */ }
    try { var old = JSON.parse(memory || 'null'); if (old) { kept.far = Math.min(P.ORGANS.length - 1, Math.max(0, old.far | 0)); kept.best = Math.max(0, old.best | 0); kept.plays = Math.max(0, old.plays | 0); P.ORGANS.forEach(function (o) { o.germs.forEach(function (g) { if (old.met && old.met[g]) kept.met[g] = 1; }); }); } } catch (e) { /* unreadable: start again */ }
    function save() { try { localStorage.setItem(KEY, JSON.stringify(kept)); } catch (e) { /* not kept */ } }

    // ─── The view ───
    var view = $('view'), c = view.getContext('2d', { alpha: false }), W = 1, H = 1, dpr = 1, u = 1, ground = document.createElement('canvas'), groundKey = '', wallPics = {}, quality = 1;
    var s = P.create('solo', 0, 0.6), demo = true, demoMind = {}, running = false, paused = false, inRound = false, choice = 0;
    function resize() {
        var r = $('field').getBoundingClientRect(); W = Math.max(1, r.width); H = Math.max(1, r.height); dpr = Math.min(2, devicePixelRatio || 1) * quality;
        view.width = Math.round(W * dpr); view.height = Math.round(H * dpr); P.fit(s, W / H); groundKey = '';
    }
    addEventListener('resize', resize);
    function paintGround() {
        var id = P.ORGANS[s.organ].id, key = id + view.width + 'x' + view.height; u = W / s.W; if (key === groundKey) return; groundKey = key;
        ground.width = view.width; ground.height = view.height; A.land(ground.getContext('2d', { alpha: false }), id, view.width, view.height, u * dpr, s.wallY * (H / s.H) * dpr);
        wallPics = {}; var w = W / P.CELLS * dpr, h = Math.min(w * 1.15, H * (W > H ? 0.092 : 0.115) * dpr); ['happy', 'worry', 'sleep'].forEach(function (m) { var k = document.createElement('canvas'); k.width = Math.ceil(w); k.height = Math.ceil(h * 1.12); var q = k.getContext('2d'); q.translate(0, h * 0.09); A.wallCell(q, id, w, h, m); wallPics[m] = k; });
        var size = Math.min(H * 0.21, W * 0.42) * dpr; wallPics.organ = {}; ['happy', 'worry', 'sleep'].forEach(function (m) { var k = document.createElement('canvas'); k.width = k.height = Math.ceil(size); var q = k.getContext('2d'); q.translate(size / 2, size / 2); A.draw(q, id, size * 0.92, m); wallPics.organ[m] = k; });
    }

    // ─── Small things that fly about ───
    var bits = [], lastGain = null, nudge = 0, jump = [], wake = [], flash = 0, clock = 0;
    function burst(x, y, col, n, sp) { if (still) return; for (var i = 0; i < n && bits.length < 160; i++) { var a = Math.random() * TAU, v = (0.4 + Math.random() * 0.6) * (sp || 40); bits.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 0.5 + Math.random() * 1.2, left: 0.5 + Math.random() * 0.35, of: 0.85, col: col }); } }
    /** Points eaten close together become one number that grows, instead of a pile of small ones. */
    function gain(x, y, points, many) { var b = lastGain; if (b && b.left > 0.3 && Math.hypot(b.x - x, b.y - y) < 26) { b.sum += points; b.text = '+' + b.sum; b.left = b.of; b.size = Math.min(8, b.size + 0.35); b.col = '#ffd84a'; return; } word(x, y, '+' + points, many ? '#ffd84a' : '#fff', 4.8); lastGain = bits[bits.length - 1]; lastGain.sum = points; }
    function word(x, y, text, col, size) { bits.push({ x: x, y: y, vx: 0, vy: still ? 0 : -16, text: text, col: col, size: size || 5, left: 0.85, of: 0.85 }); }
    var COL = { pneumo: '#ff7d97', flu: '#3fd0c3', hpylori: '#93d63c', ecoli: '#6fb0ff', hbv: '#b98aff', staph: '#ffb02e' };

    function draw(dt) {
        paintGround(); clock += dt; var wy = s.wallY * u; c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(ground, 0, 0);
        var sx = 0; if (nudge > 0) { nudge -= dt; sx = still ? 0 : Math.sin(clock * 70) * nudge * 12; } c.setTransform(dpr, 0, 0, dpr, sx * dpr, 0); u = W / s.W;
        // drifting light
        for (var i = 0; i < 14; i++) { var bx = (i * 97.3 % 100) / 100 * W, by = ((i * 53.7 + clock * (1.4 + i % 4)) % 100) / 100 * wy; c.beginPath(); c.arc(bx + Math.sin(clock * 0.6 + i) * 8, by, (1.2 + i % 3) * u * 0.6, 0, TAU); c.fillStyle = 'rgba(255,255,255,.42)'; c.fill(); }
        s.nets.forEach(drawNet);
        // under the wall: the organ itself, then the cells that protect it
        var up = P.awake(s), mood = up === 0 ? 'sleep' : up <= 3 ? 'worry' : 'happy', o = wallPics.organ[mood], os = o.width / dpr, beat = still ? 0 : Math.sin(clock * 2.4) * 0.012, cw = W / P.CELLS, ch = wallPics.happy.height / dpr, oy = Math.min(H - os * 0.15, wy + ch * 0.86 + os * 0.36);
        c.save(); c.translate(W / 2, oy); c.scale(1 + beat, 1 - beat); c.drawImage(o, -os / 2, -os / 2, os, os); c.restore();
        for (i = 0; i < P.CELLS; i++) { jump[i] = Math.max(0, (jump[i] || 0) - dt * 2.2); wake[i] = Math.max(0, (wake[i] || 0) - dt * 1.6); var hop = still ? 0 : s.cells[i] ? Math.sin(clock * 3 + i * 0.9) * 1.2 - Math.sin(wake[i] * Math.PI) * 14 : jump[i] * 9; c.drawImage(wallPics[s.cells[i] ? (up <= 3 ? 'worry' : 'happy') : 'sleep'], i * cw, wy - ch * 0.08 + hop, cw, ch); if (!s.cells[i] && !still) { var z = (clock * 0.5 + i * 0.3) % 1; c.globalAlpha = 1 - z; c.font = '800 ' + (10 + z * 5) + 'px "Baloo 2", sans-serif'; c.fillStyle = '#5b5273'; c.fillText('z', (i + 0.66) * cw + z * 6, wy - z * 16); c.globalAlpha = 1; } }
        if (s.boss) drawColony(s.boss);
        s.germs.forEach(drawGerm);
        s.powers.forEach(function (p) { var bob = Math.sin(clock * 3) * 1.2, r = 6.6 * u; c.beginPath(); c.arc(p.x * u, (p.y + bob) * u, r * 1.34 + Math.sin(clock * 4) * 2, 0, TAU); c.fillStyle = 'rgba(255,255,255,.55)'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#fff'; c.stroke(); A.put(c, p.id, p.x * u, (p.y + bob) * u, r * 1.9, 0, dpr); });
        if (s.duel) { var dx = s.duel.x * u, id = P.ORGANS[s.organ].germs[s.duel.n % P.ORGANS[s.organ].germs.length]; for (i = 0; i < 7; i++) { var a = i * 2.4, d = Math.sqrt(i) * 5.4 * u; A.put(c, P.ORGANS[s.organ].boss, dx + Math.cos(a + clock * 0.4) * d, 12 * u + Math.sin(a + clock * 0.4) * d * 0.5, 9 * u, 0, dpr, 'sly'); } c.globalAlpha = 0.35; c.setLineDash([6, 9]); c.beginPath(); c.moveTo(dx, 21 * u); c.lineTo(dx, wy); c.lineWidth = 2; c.strokeStyle = '#c2375b'; c.stroke(); c.setLineDash([]); c.globalAlpha = 1; A.put(c, id, dx, 22 * u, 7 * u, 0, dpr, 'sly'); }
        s.shots.forEach(function (q) { A.put(c, 'antibody', q.x * u, q.y * u, 5.4 * u, (q.angle || 0) + Math.PI / 2, dpr); });
        s.nets.forEach(drawCaster);
        if (s.helper) { var he = s.helper, blink = he.left < 2 && Math.floor(clock * 6) % 2; if (!blink) A.put(c, 'neutrophil', he.x * u, he.y * u, he.r * 2.3 * u * (he.chew > 0 ? 1.12 : 1), Math.sin(clock * 5) * 0.1, dpr); }
        s.heroes.forEach(drawHero);
        c.textAlign = 'center'; for (i = bits.length - 1; i >= 0; i--) { var b = bits[i]; b.left -= dt; if (b.left <= 0) { bits.splice(i, 1); continue; } b.x += b.vx * dt; b.y += b.vy * dt; b.vx *= 0.96; b.vy *= 0.96; c.globalAlpha = Math.min(1, b.left / b.of * 1.8); if (b.text) { c.font = '800 ' + Math.max(16, b.size * u) + 'px "Baloo 2", Jakarta, sans-serif'; c.lineWidth = 5; c.lineJoin = 'round'; c.strokeStyle = 'rgba(51,38,94,.9)'; c.strokeText(b.text, b.x * u, b.y * u); c.fillStyle = b.col; c.fillText(b.text, b.x * u, b.y * u); } else { c.beginPath(); c.arc(b.x * u, b.y * u, b.r * u * (0.4 + b.left), 0, TAU); c.fillStyle = b.col; c.fill(); } } c.globalAlpha = 1; c.textAlign = 'start';
        if (flash > 0) { flash -= dt * 2; if (!still) { c.fillStyle = 'rgba(255,240,170,' + Math.max(0, flash) * 0.5 + ')'; c.fillRect(-20, 0, W + 40, H); } }
    }
    function drawNet(n) { var k = Math.min(1, n.age * 5), r = n.r * u * (0.4 + 0.6 * k); c.save(); c.translate(n.x * u, n.y * u); c.globalAlpha = Math.min(1, n.left * 2) * 0.95; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fillStyle = 'rgba(122,85,208,.16)'; c.fill(); c.lineCap = 'round'; c.strokeStyle = 'rgba(110,76,196,.5)'; A.web(c, r, 5.5); c.strokeStyle = '#fff'; A.web(c, r, 3); c.restore(); }
    /** The neutrophil that cast it stays on top, so the player sees who did it. */
    function drawCaster(n) { var q = Math.min(1, n.age * 6) * Math.min(1, n.left * 3); c.globalAlpha = q; A.put(c, 'neutrophil', n.x * u, (n.y - (1 - q) * 8) * u, 13 * u, Math.sin(n.age * 7) * 0.12, dpr); c.globalAlpha = 1; }
    function germLook(type, x, y, r, tilt, tagged, need, tags, t) {
        var len = r * 2.35 * u;
        if (tagged) { c.beginPath(); c.arc(x, y, r * 1.42 * u + Math.sin(t * 7) * 1.5, 0, TAU); c.fillStyle = 'rgba(120,240,170,.5)'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#12b886'; // green: ready to be eaten
            c.stroke(); }
        A.put(c, type, x, y, len, tilt, dpr, tagged ? 'oops' : 'sly');
        var n = tagged ? 6 : tags; for (var i = 0; i < n; i++) { var a = -Math.PI / 2 + (tagged ? i * TAU / 6 + t * 0.5 : (i - (n - 1) / 2) * 0.9); A.put(c, 'antibody', x + Math.cos(a) * r * 1.22 * u, y + Math.sin(a) * r * 1.22 * u, 3.9 * u, a - Math.PI / 2, dpr); }
    }
    function drawGerm(g) {
        var d = P.GERMS[g.type], tilt = Math.max(-0.5, Math.min(0.5, g.dir / 60)) + Math.sin(g.age * 2 + g.seed) * 0.08, ready = d.splits && !g.tagged && g.gen === 0 && g.age > P.SPLIT_AT - 1.4 && g.y < s.H * 0.62;
        if (g.held > 0) tilt += Math.sin(clock * 24) * 0.07; c.save(); if (ready && !still) { var q = 1 + 0.13 * Math.abs(Math.sin(clock * 6)); c.translate(g.x * u, g.y * u); c.scale(q, 2 - q); c.translate(-g.x * u, -g.y * u); } germLook(g.type, g.x * u, g.y * u, g.r, tilt, g.tagged, g.need, g.tags, clock + g.seed); c.restore();
    }
    function drawColony(b) {
        if (!b.members.length) return; var r = Math.sqrt(b.members.length + 3) * P.GERMS[b.type].r * 1.35 * u; c.beginPath(); for (var i = 0; i <= 36; i++) { var a = i / 36 * TAU, q = r * (1 + 0.05 * Math.sin(a * 5 + clock * 2)); c.lineTo(b.x * u + Math.cos(a) * q, b.y * u + Math.sin(a) * q); } c.closePath(); c.fillStyle = 'rgba(255,255,255,.4)'; c.fill(); c.lineWidth = 4; c.strokeStyle = COL[b.type]; c.stroke();
        for (i = b.members.length - 1; i >= 0; i--) { var m = b.members[i], p = P.memberAt(b, m); germLook(b.type, p.x * u, p.y * u, P.GERMS[b.type].r, Math.sin(clock * 1.5 + i) * 0.14, false, 2, m.tags, clock); }
    }
    function drawHero(h, i) {
        var near = null, nd = 1e9; s.germs.forEach(function (g) { var d = Math.hypot(g.x - h.x, g.y - h.y) - (g.tagged ? 20 : 0); if (d < nd) { nd = d; near = g; } });
        var look = near ? { x: (near.x - h.x) / (Math.hypot(near.x - h.x, near.y - h.y) || 1), y: (near.y - h.y) / (Math.hypot(near.x - h.x, near.y - h.y) || 1) } : { x: 0, y: 0 };
        if (h.combo >= 4 && !still) { c.beginPath(); c.arc(h.x * u, h.y * u, h.r * u * (1.26 + 0.05 * Math.sin(clock * 9)), 0, TAU); c.lineWidth = 2 + P.mult(h); c.strokeStyle = 'rgba(255,190,30,.55)'; c.stroke(); }
        A.put(c, 'plasma', (h.x - h.face * 7.4) * u, (h.y - 6.6 + Math.sin(clock * 3.4) * 0.8) * u, 7.4 * u * (h.shoot > 0.3 ? 1.1 : 1), 0, dpr);
        c.save(); c.translate(h.x * u, h.y * u); A.macrophage(c, h.r * u, { t: clock + i * 3, open: h.open, chew: Math.max(0, h.chew), look: look, dizzy: h.stun > 0, skin: i, vx: h.vx, vy: h.vy }); c.restore();
    }

    // ─── Hands: every finger moves its own cell; a mouse simply leads it ───
    var fingers = {}, mouse = null, keys = {};
    function spot(e) { var r = view.getBoundingClientRect(); return { x: (e.clientX - r.left) / u, y: (e.clientY - r.top) / u }; }
    view.addEventListener('pointerdown', function (e) {
        if (!running || paused) return; e.preventDefault(); if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); var p = spot(e);
        if (s.duel && p.y < s.H * 0.3) { fingers[e.pointerId] = { who: 'rival', tx: p.x }; sendNow = true; }
        else if (e.pointerType === 'mouse') { mouse = p; return; }
        else { var taken = {}; Object.keys(fingers).forEach(function (k) { taken[fingers[k].who] = 1; }); var who = s.heroes.length > 1 ? (p.x < s.W / 2 ? 0 : 1) : 0; if (s.heroes.length > 1 && taken[who]) who = 1 - who; if (taken[who]) return; var h = s.heroes[who]; fingers[e.pointerId] = { who: who, sx: p.x, sy: p.y, hx: h.x, hy: h.y, tx: h.x, ty: h.y }; }
        try { view.setPointerCapture(e.pointerId); } catch (x) { /* the finger already left */ }
    });
    view.addEventListener('pointermove', function (e) {
        var p = spot(e), f = fingers[e.pointerId]; if (f) { if (f.who === 'rival') f.tx = p.x; else { f.tx = Math.max(0, Math.min(s.W, f.hx + (p.x - f.sx) * 1.35)); f.ty = Math.max(0, Math.min(s.wallY, f.hy + (p.y - f.sy) * 1.35)); } }
        else if (e.pointerType === 'mouse' && !(s.duel && p.y < s.H * 0.12)) mouse = p;
    });
    ['pointerup', 'pointercancel'].forEach(function (n) { view.addEventListener(n, function (e) { delete fingers[e.pointerId]; }); });
    var sendNow = false, SETS = [{ l: ['KeyA'], r: ['KeyD'], u: ['KeyW'], d: ['KeyS'], net: ['KeyE', 'Space'] }, { l: ['ArrowLeft'], r: ['ArrowRight'], u: ['ArrowUp'], d: ['ArrowDown'], net: ['Enter', 'ShiftRight'] }];
    addEventListener('keydown', function (e) {
        if (e.code === 'Escape') { if (running && !paused) pause(); else if (paused && onClose) onClose(); return; }
        if (!running || paused) return; if (/^(Arrow|Space|Enter)/.test(e.code)) e.preventDefault(); if (/^(Key[WASD]|Arrow)/.test(e.code)) mouse = null;
        keys[e.code] = true; if (e.repeat) return;
        var one = s.heroes.length === 1 && !s.duel; SETS.forEach(function (k, i) { if (k.net.indexOf(e.code) >= 0) { if (s.duel && i === 1) sendNow = true; else net(one ? 0 : i); } }); if (s.duel && e.code === 'ArrowDown') sendNow = true;
    });
    addEventListener('keyup', function (e) { keys[e.code] = false; });
    addEventListener('blur', function () { keys = {}; });
    function push(k) { function on(l) { return l.some(function (q) { return keys[q]; }); } return { x: (on(k.r) ? 1 : 0) - (on(k.l) ? 1 : 0), y: (on(k.d) ? 1 : 0) - (on(k.u) ? 1 : 0) }; }
    function inputs() {
        var list = s.heroes.map(function (h, i) {
            for (var id in fingers) if (fingers[id].who === i) return { tx: fingers[id].tx, ty: fingers[id].ty };
            var a = push(SETS[i]); if (s.heroes.length === 1 && !s.duel) { var b = push(SETS[1]); a = { x: a.x || b.x, y: a.y || b.y }; }
            if (!a.x && !a.y && i === 0 && mouse) return { tx: mouse.x, ty: mouse.y }; return a;
        });
        if (s.duel) { var r = push(SETS[1]); list.rival = { x: r.x, send: sendNow }; for (var id in fingers) if (fingers[id].who === 'rival') { list.rival.tx = fingers[id].tx; if (Math.abs(fingers[id].tx - s.duel.x) > 3) list.rival.send = false; } }
        return list;
    }

    // ─── What happens, seen and heard ───
    var toastFor = 0, told = {}, NET = [$('net0'), $('net1')];
    function toast(text, sec, big) { var t = $('toast'); t.hidden = true; t.textContent = text; t.className = 'toast' + (big ? ' big' : ''); void t.offsetWidth; t.hidden = false; toastFor = sec || 2.2; }
    function tip(id, sec) { if (told[id] || kept.plays > 3 || demo) return; told[id] = true; chipSays(tx(X.TIPS[id]), sec || 3.4); }
    /** Chip helps from under the cell wall, never over the field, and only in the first rounds (docs/nghiep-vu/43). */
    var chipFor = 0; function chipSays(text, sec) { var b = $('chipSays'); b.hidden = true; set($('chipText'), text); void b.offsetWidth; b.hidden = false; chipFor = sec; }
    function net(i) { if (P.castNet(s, i)) { FX.sound('drop'); tick(0); } else if (running && !paused) FX.sound('bad'); }
    function events(list) {
        for (var i = 0; i < list.length; i++) { var e = list[i];
            if (e.type === 'eat') { burst(e.x, e.y, COL[e.germ], 9); gain(e.x, e.y - 5, e.points, e.mult > 1); if (!demo) FX.sound(e.mult > 2 ? 'good' : 'tap'); }
            else if (e.type === 'tagged') { burst(e.x, e.y, '#4fdc9f', 5, 22); tip('eat'); }
            else if (e.type === 'stick') burst(e.x, e.y, '#ffe08a', 2, 14);
            else if (e.type === 'slip') { burst(e.x, e.y, '#ffffff', 7, 34); if (!demo) { FX.sound('drop'); tip('slip'); } }
            else if (e.type === 'hit') { jump[e.cell] = 1; nudge = 0.32; burst((e.cell + 0.5) * s.W / P.CELLS, s.wallY, '#c8c1d4', 12); if (!demo) { FX.sound('bad'); if (navigator.vibrate) navigator.vibrate(30); tip('net', 3.2); } }
            else if (e.type === 'wake') { wake[e.cell] = 1; burst((e.cell + 0.5) * s.W / P.CELLS, s.wallY, '#8fe07a', 12); }
            else if (demo) continue;
            else if (e.type === 'wave' && !(s.organ === 0 && e.n === 1 && kept.plays < 2)) toast(T('Đợt ', 'Wave ') + e.n + '/' + P.WAVES, 1.3, true);
            else if (e.type === 'boss') { toast(tx(X.GERMS[e.germ].name) + T(': cả một đàn!', ': a whole colony!'), 2.4, true); FX.sound('horn'); }
            else if (e.type === 'power') tip('power');
            else if (e.type === 'use') { flash = 1; FX.sound('win'); burst(e.x, e.y, '#fff', 18, 60); toast(tx(X.POWER[e.id]), 2); }
            else if (e.type === 'bonus') word(e.x, e.y - 6, '+' + e.points, '#8ff0b0', 6);
            else if (e.type === 'split') tip('split');
            else if (e.type === 'clear') organSafe(e); else if (e.type === 'over') finish(false); else if (e.type === 'held') finish(true);
        }
    }
    var hud = 0;
    function tick(dt) {
        if (chipFor > 0 && (chipFor -= dt) <= 0) $('chipSays').hidden = true; if (toastFor > 0 && (toastFor -= dt) <= 0) $('toast').hidden = true; hud -= dt; if (hud > 0 && dt) return; hud = 0.08;
        set($('score'), num(s.score)); var h = s.heroes.reduce(function (a, b) { return b.combo > a.combo ? b : a; }), m = P.mult(h); set($('chain'), h.combo > 1 ? T('Chuỗi ', 'Chain ') + h.combo + (m > 1 ? ' · ×' + m : '') : '');
        $('callFill').style.transform = 'scaleX(' + (s.powers.length ? 1 : s.signal / P.SIGNAL) + ')'; var next = P.POWERS[s.powerNo % 3]; if ($('callPic').dataset.id !== next) { $('callPic').dataset.id = next; A.icon($('callPic'), next); }
        var stage = s.boss ? P.WAVES : Math.min(P.WAVES, s.wave); [].forEach.call($('pips').children, function (n, i) { n.className = i < stage ? 'on' : i === stage ? 'now' : ''; });
        s.heroes.forEach(function (q, i) { var part = q.net / P.NET_CD; NET[i].classList.toggle('ready', part === 0); NET[i].lastChild.style.background = part ? 'conic-gradient(transparent ' + (1 - part) * 360 + 'deg, rgba(40,28,80,.62) 0)' : 'none'; });
        if (s.duel) { set($('rivalTime'), String(Math.ceil(s.duel.left))); [].forEach.call($('rivalPips').children, function (n, i) { n.className = i < Math.floor(s.duel.energy) ? 'on' : ''; }); }
    }

    // ─── Rounds ───
    function start(mode, organ) {
        s = P.create(mode, organ, W / H); demo = false; running = true; paused = false; told = {}; bits = []; keys = {}; fingers = {}; mouse = null; sendNow = false; closeVeil(); kept.plays++; save(); inRound = true; G9K.together(mode !== 'solo'); G9K.roundStart(); dress();
        if (mode === 'duel') toast(T('Phía trên: chạm để thả vi khuẩn. Phía dưới: kéo để bảo vệ.', 'Top: tap to send germs. Bottom: drag to defend.'), 3); else if (kept.plays <= 3) { tip(fine ? 'moveKeys' : 'move', 3.4); setTimeout(function () { if (running && s.score === 0) tip('mark', 3); }, 4200); }
    }
    function dress() {
        var duel = !!s.duel; $('top').hidden = false; $('call').hidden = duel; $('rival').hidden = !duel; document.querySelector('.mid').style.visibility = duel ? 'hidden' : ''; NET[0].hidden = false; NET[1].hidden = s.heroes.length < 2; NET[0].classList.toggle('swap', s.heroes.length > 1); $('chipSays').classList.toggle('between', s.heroes.length > 1); set($('where'), tx(X.ORGANS[P.ORGANS[s.organ].id].name)); hud = 0; groundKey = ''; tick(0);
    }
    function meet() { Object.keys(s.met).forEach(function (g) { kept.met[g] = 1; }); }
    function organSafe(e) {
        paused = true; FX.sound('win'); FX.confetti(); meet(); if (s.mode === 'solo') kept.far = Math.max(kept.far, Math.min(P.ORGANS.length - 1, s.organ + 1)); save();
        var last = s.organ === P.ORGANS.length - 1; if (last) { P.next(s); setTimeout(function () { finish(true); }, 1200); return; }
        setTimeout(function () { organCard(e); }, 900);
    }
    function organCard(e) {
        var id = P.ORGANS[s.organ].id, to = P.ORGANS[s.organ + 1].id; sheet(function (box) {
            box.appendChild(stage([[id, 124, 50, 0]])); box.appendChild(el('h1', '', tx(X.ORGANS[id].name) + T(' an toàn rồi!', id === 'lungs' || id === 'kidneys' ? ' are safe!' : ' is safe!')));
            box.appendChild(el('p', 'sub', e.awake + '/' + P.CELLS + T(' tế bào còn tỉnh, thưởng +', ' cells awake, bonus +') + num(e.bonus))); box.appendChild(factCard('macrophage', X.ORGANS[id].hero, X.ORGANS[id].fact));
            box.appendChild(button('cta', T('Tới ', 'On to: ') + tx(X.ORGANS[to].name).toLowerCase(), function () { P.next(s); closeVeil(); paused = false; dress(); toast(tx(X.ORGANS[to].hero), 1.8, true); }));
        });
    }
    function finish(good) {
        if (!inRound) return; running = false; paused = true; inRound = false; meet(); var solo = s.mode === 'solo', record = solo && s.score > kept.best && s.score > 0; if (solo) { kept.best = Math.max(kept.best, s.score); if (s.phase === 'over') kept.far = Math.max(kept.far, s.organ); } save();
        G9K.roundEnd(solo ? s.score : undefined); FX.sound(good ? 'win' : 'lose'); if (good && s.mode !== 'duel' || record) FX.confetti(); setTimeout(function () { result(good, record); }, good ? 300 : 900);
    }
    function savedRow() { var row = el('div', 'saved'); P.ORGANS.forEach(function (o, i) { if (i < s.from) return; row.appendChild(pic(o.id, 40, { ghost: i >= s.from + s.cleared })); }); return row; }
    function result(good, record) {
        sheet(function (box) {
            if (s.duel) { box.appendChild(stage(good ? [['macrophage', 110, 50, 0]] : [[P.ORGANS[s.organ].boss, 110, 50, 0]])); box.appendChild(el('h1', '', good ? T('Đội bạch cầu giữ vững!', 'The white cells held on!') : T('Vi khuẩn lọt qua rồi!', 'The germs got through!'))); box.appendChild(el('p', 'sub', good ? T('Còn ' + P.awake(s) + '/' + P.CELLS + ' tế bào tỉnh. Đổi vai thử nhé?', P.awake(s) + '/' + P.CELLS + ' cells awake. Swap sides?') : T('Người thả vi khuẩn thắng ván này. Đổi vai thử nhé?', 'The germ side wins this one. Swap sides?'))); }
            else {
                box.appendChild(el('h1', '', s.phase === 'won' ? T('Cả cơ thể an toàn!', 'The whole body is safe!') : s.cleared ? T('Đã bảo vệ ' + s.cleared + ' cơ quan', s.cleared + (s.cleared > 1 ? ' organs' : ' organ') + ' protected') : T('Các tế bào cần nghỉ một chút', 'The cells need a little rest')));
                box.appendChild(el('span', 'big' + (s.phase === 'won' ? ' won' : ''), num(s.score))); box.appendChild(el('p', 'from', s.mode === 'coop' ? T('Điểm chung của hai người', 'Your score together') : record ? T('Kỷ lục mới của bạn!', 'Your new record!') : T('Kỷ lục của bạn: ', 'Your record: ') + num(kept.best))); box.appendChild(savedRow());
                var st = el('div', 'stats'); [[num(s.eaten), T('đã ăn', 'eaten')], [String(s.best), T('chuỗi dài nhất', 'longest chain')], [clockText(Math.round(s.t)), T('thời gian', 'time')]].forEach(function (q) { var d = el('div'); d.appendChild(el('b', '', q[0])); d.appendChild(document.createTextNode(q[1])); st.appendChild(d); }); box.appendChild(st);
                var g = P.ORGANS[s.organ].germs[kept.plays % P.ORGANS[s.organ].germs.length]; box.appendChild(factCard(g, X.GERMS[g].name, X.GERMS[g].text));
            }
            var again = button('cta go', T('Chơi lại', 'Play again'), function () { start(s.mode, s.from); }); box.appendChild(again); box.appendChild(button('plain wide', T('Về màn đầu', 'Back to start'), home));
            if (s.mode === 'solo') Chip(function () { return box.isConnected; }, 'result', { el: box, score: s.score, best: record ? undefined : kept.best, isRecord: record, won: s.phase === 'won' || s.cleared > 0 || undefined });
        });
    }

    // ─── Pages ───
    var onClose = null;
    function closeVeil() { $('veil').hidden = true; $('veil').innerHTML = ''; onClose = null; }
    function sheet(fill, cls) { var v = $('veil'), box = el('div', 'sheet'); v.className = 'veil ' + (cls || ''); v.innerHTML = ''; onClose = null; box.tabIndex = -1; v.appendChild(box); fill(box); v.hidden = false; $('toast').hidden = $('chipSays').hidden = true; box.focus({ preventScroll: true }); }
    /** list: [picture, size, left %, top px] */
    function stage(list) { var d = el('div', 'stagePic'); list.forEach(function (q) { var k = pic(q[0], q[1], q[4]); k.style.cssText = 'width:' + q[1] + 'px;height:' + q[1] + 'px;left:calc(' + q[2] + '% - ' + q[1] / 2 + 'px);top:' + q[3] + 'px'; d.appendChild(k); }); return d; }
    function factCard(id, name, text, small, ghost) { var f = el('div', 'fact'), d = el('div'); f.appendChild(pic(id, 62, { ghost: ghost })); d.appendChild(el('b', '', tx(name))); if (small) d.appendChild(el('small', '', tx(small))); d.appendChild(el('p', '', tx(text))); f.appendChild(d); return f; }
    function home() {
        running = false; paused = false; demo = true; s = P.create('solo', Math.min(choice, kept.far), W / H); s.organ = choice; bits = []; groundKey = ''; $('top').hidden = $('call').hidden = $('rival').hidden = NET[0].hidden = NET[1].hidden = true;
        sheet(function (box) {
            box.appendChild(stage([['pneumo', 52, 27, 2], ['macrophage', 128, 50, 0], ['plasma', 56, 71, 2], ['antibody', 34, 82, 54], ['ecoli', 60, 90, 74]])); Chip(function () { return box.isConnected; }, 'loading', box.firstChild); box.appendChild(el('h1', '', tx(X.TITLE))); box.appendChild(el('p', 'sub', tx(X.HELLO)));
            var row = el('div', 'body'), from = el('p', 'from'); row.setAttribute('role', 'radiogroup'); row.setAttribute('aria-label', T('Bắt đầu từ cơ quan', 'Start from'));
            function show() { set(from, T('Bắt đầu từ: ', 'Start from: ') + tx(X.ORGANS[P.ORGANS[choice].id].name)); [].forEach.call(row.children, function (b, i) { b.setAttribute('aria-checked', String(i === choice)); }); }
            P.ORGANS.forEach(function (o, i) { var open = i <= kept.far, b = button('', undefined, function () { choice = i; s = P.create('solo', i, W / H); groundKey = ''; show(); }); b.appendChild(pic(o.id, 44, { ghost: !open })); b.disabled = !open; b.setAttribute('role', 'radio'); b.setAttribute('aria-label', tx(X.ORGANS[o.id].name) + (open ? '' : T(', chưa tới', ', not reached yet'))); row.appendChild(b); }); show(); box.appendChild(row); box.appendChild(from);
            box.appendChild(button('cta', T('Chơi', 'Play'), function () { start('solo', choice); })); var two = el('div', 'two'); two.appendChild(button('plain', T('2 người cùng đội', '2 players: team'), function () { twoPlayers('coop'); })); two.appendChild(button('plain', T('2 người đấu nhau', '2 players: duel'), function () { twoPlayers('duel'); })); box.appendChild(two); box.appendChild(button('plain wide', T('Sổ tay khoa học', 'Science notebook'), function () { book(home); }));
        }, 'home');
    }
    function head(title, back) { var h = el('div', 'head'), b = button('round', '', back); b.innerHTML = CLOSE; b.setAttribute('aria-label', T('Đóng', 'Close')); h.appendChild(el('h1', '', title)); h.appendChild(b); onClose = back; return h; }
    function twoPlayers(mode) {
        var duel = mode === 'duel'; sheet(function (box) {
            box.appendChild(head(duel ? T('2 người đấu nhau', '2 players: duel') : T('2 người cùng đội', '2 players: team'), home)); box.appendChild(el('p', 'sub', duel ? T('Chung một máy. Một người giữ hàng tế bào trong ' + P.DUEL_TIME + ' giây, người kia thả vi khuẩn.', 'On one device. One player guards the cell wall for ' + P.DUEL_TIME + ' seconds, the other sends germs.') : T('Chung một máy, chung hàng tế bào, chung điểm.', 'One device, one cell wall, one score.')));
            var k = el('div', 'keys'), rows = duel ? [[T('Người bảo vệ', 'Defender'), T('Kéo ở phần dưới, hoặc W A S D. Lưới: nút tím hoặc E', 'Drag on the lower part, or W A S D. Net: violet button or E')], [T('Người thả vi khuẩn', 'Germ side'), T('Chạm ở phần trên cùng, hoặc phím ← →, thả bằng ↓', 'Tap the top part, or ← → keys, send with ↓')]] : [[T('Người 1 (kem)', 'Player 1 (cream)'), T('Kéo ở nửa trái, hoặc W A S D. Lưới: nút tím hoặc E', 'Drag on the left half, or W A S D. Net: violet button or E')], [T('Người 2 (xanh)', 'Player 2 (green)'), T('Kéo ở nửa phải, hoặc phím mũi tên. Lưới: nút xanh hoặc Enter', 'Drag on the right half, or the arrow keys. Net: green button or Enter')]];
            rows.forEach(function (r) { var d = el('div'); d.appendChild(el('b', '', r[0])); d.appendChild(el('br')); d.appendChild(document.createTextNode(r[1])); k.appendChild(d); }); box.appendChild(k); box.appendChild(button('cta', T('Bắt đầu', 'Start'), function () { start(mode, choice); })); box.appendChild(el('p', 'fine', T('Hai chế độ này chơi cho vui, không tính vào kỷ lục.', 'These two modes are for fun and do not count for records.')));
        }, 'home');
    }
    function pause() {
        if (!running || paused || !inRound) return; paused = true; sheet(function (box) { box.appendChild(head(T('Tạm dừng', 'Paused'), resume)); box.appendChild(button('cta', T('Chơi tiếp', 'Keep playing'), resume)); box.appendChild(button('plain wide', T('Sổ tay khoa học', 'Science notebook'), function () { book(function () { paused = false; pause(); }); })); box.appendChild(button('plain wide', s.mode === 'solo' ? T('Dừng ở đây và ghi điểm', 'Stop here and keep the score') : T('Dừng ván này', 'Stop this round'), function () { closeVeil(); if (s.duel) { inRound = false; running = false; G9K.roundEnd(); home(); } else finish(false); })); });
    }
    function resume() { closeVeil(); keys = {}; fingers = {}; last = 0; paused = false; }
    function book(back) {
        meet(); sheet(function (box) {
            box.appendChild(head(T('Sổ tay khoa học', 'Science notebook'), back)); box.appendChild(el('h2', '', T('Đội bảo vệ', 'The team'))); Object.keys(X.TEAM).forEach(function (id) { box.appendChild(factCard(id, X.TEAM[id].name, X.TEAM[id].text)); });
            box.appendChild(el('h2', '', T('Vi khuẩn và virus có thật', 'Real bacteria and viruses'))); Object.keys(X.GERMS).forEach(function (id) { var met = kept.met[id]; box.appendChild(met ? factCard(id, X.GERMS[id].name, X.GERMS[id].text, X.GERMS[id].kind) : factCard(id, ['Chưa gặp', 'Not met yet'], ['Gặp trong game thì trang này mở ra.', 'Meet it in the game to open this page.'], null, true)); });
            box.appendChild(el('h2', '', T('Các nhà khoa học đã thấy', 'What scientists saw'))); X.HISTORY.forEach(function (q) { var f = el('div', 'fact'); f.appendChild(el('span', 'year', q[0])); f.appendChild(el('p', '', tx(q[1]))); box.appendChild(f); }); box.appendChild(el('p', 'fine', tx(X.FINE)));
        });
    }

    // ─── The clock ───
    var last = 0, left = 0, slow = 0, STEP = 1 / 60;
    function frame(now) {
        requestAnimationFrame(frame); if (document.hidden) { last = 0; return; } var dt = last ? Math.min(0.05, (now - last) / 1000) : 0, gap = last ? now - last : 0; last = now;
        if (gap > 30 && quality > 0.55) { if (++slow > 50) { slow = 0; quality -= 0.2; resize(); } } else if (slow > 0) slow -= 0.5;
        if (demo || (running && !paused)) { left += dt; while (left >= STEP) { left -= STEP; events(P.step(s, STEP, demo ? [P.bot(s, 0, 0.7, demoMind)] : inputs())); sendNow = false; if (s.phase !== 'play') { left = 0; break; } } if (demo && (s.phase !== 'play' || s.boss)) s = P.create('solo', choice, W / H); }
        draw(dt); if (running) tick(dt);
    }
    document.addEventListener('visibilitychange', function () { if (document.hidden) { keys = {}; fingers = {}; pause(); } });
    $('bPause').innerHTML = PAUSE; $('bPause').setAttribute('aria-label', T('Tạm dừng', 'Pause')); $('bPause').onclick = function () { FX.sound('tap'); pause(); }; FX.soundButton($('soundSlot')); document.title = tx(X.TITLE); view.setAttribute('role', 'img'); view.setAttribute('aria-label', T('Sân chơi: kéo để di chuyển đại thực bào', 'Field: drag to move the macrophage'));
    for (var i = 0; i <= P.WAVES; i++) $('pips').appendChild(el('i')); for (i = 0; i < P.DUEL_ENERGY; i++) $('rivalPips').appendChild(el('i'));
    NET.forEach(function (b, i) { b.setAttribute('aria-label', T('Gọi bạch cầu trung tính tung lưới', 'Call a neutrophil to cast a net')); b.appendChild(pic('net', 72)); b.appendChild(el('kbd', '', i ? 'Enter' : 'E')); b.appendChild(el('span', 'cool')); b.addEventListener('pointerdown', function (e) { e.preventDefault(); e.stopPropagation(); net(i); }); b.addEventListener('click', function (e) { if (e.detail === 0) net(i); }); });
    Chip('loading', $('chipFace')); window.ImmuneTeamNow = { state: function () { return s; }, scale: function () { return u; } }; // read by the tests only
    resize(); home(); requestAnimationFrame(frame); G9K.ready();
})();
