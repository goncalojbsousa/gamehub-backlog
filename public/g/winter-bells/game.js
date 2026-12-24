/** Winter Bells · the screen, the hands and the round (docs/nghiep-vu/105-winter-bells.md). */
(function () {
    'use strict';
    var P = WinterBells, X = WinterText, A = WinterArt, S = WinterSound, vi = document.documentElement.lang === 'vi';
    var $ = function (id) { return document.getElementById(id); }, view = $('view'), c = view.getContext('2d'), field = $('field'), veil = $('veil'), home = $('home');
    var calm = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches), keysShown = !!(window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches);
    var KEY = 'g9k_winter_bells_v1', kept = { stars: {}, seen: 0, song: 'star', level: 'easy' }, LETTERS = ['asdf', 'jkl;'];
    try { var old = JSON.parse(localStorage.getItem(KEY)); if (old && typeof old === 'object') { kept.stars = old.stars && typeof old.stars === 'object' ? old.stars : {}; kept.seen = Number(old.seen) || 0; if (P.song(old.song)) kept.song = old.song; if (P.LEVELS[old.level]) kept.level = old.level; } } catch (e) { /* private mode */ }
    function keep() { try { localStorage.setItem(KEY, JSON.stringify(kept)); } catch (e) { /* private mode */ } }
    function say(pair) { return pair[vi ? 0 : 1]; }
    function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; }
    function button(cls, text, act) { var b = el('button', cls, text); b.type = 'button'; b.onclick = act; return b; }
    var ICON = { pause: '<path d="M8 5v14M16 5v14"/>', book: '<path d="M4 5c3-1 6-1 8 1 2-2 5-2 8-1v13c-3-1-6-1-8 1-2-2-5-2-8-1zM12 6v13"/>', close: '<path d="M6 6l12 12M18 6L6 18"/>' };
    function icon(k) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + ICON[k] + '</svg>'; }
    function starIcon(on, i) { return '<svg class="st' + (on ? ' on' : '') + '" style="--i:' + i + '" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.8l3.1 6.5 7.1.9-5.2 5 1.3 7.1L12 17.8l-6.300 3.500 1.300-7.100-5.200-5 7.100-.9z"/></svg>'; }
    function starsOf(id) { var s = Number(kept.stars[id]); return s >= 0 && s <= 3 ? Math.floor(s) : 0; }

    var faces = {}; ['chip', 'brother', 'father', 'mother', 'grandma', 'grandpa', 'sister'].forEach(function (k) { var i = new Image(); i.src = k + '.svg'; faces[k] = i; });
    var COATS = { chip: '#2f6df0', brother: '#12a594', father: '#d97706', mother: '#ef4444', grandma: '#0ea5e9', grandpa: '#16a34a', sister: '#8b5cf6' };
    /** Who comes out to listen as the town lights up. */
    var GUESTS = [['mother', -1, 0.22, -1.62], ['father', 1, 0.4, 1.62], ['grandma', -2, 0.58, -0.45], ['grandpa', 2, 0.74, 0.45], ['sister', -3, 0.88, 0]];

    var W = 0, H = 0, dpr = 1, box = null, scene = null, sprites = [], bodies = {}, sharp = 2, slowFor = 0, gold = null, lit = 0, wide = false, ground = 0, snow = [];
    var two = false, chart = null, round = null, spots = [], playing = false, paused = false, now = 0, last = 0, sung = 0, under = 0, clicks = 0, swing = [], held = {}, bits = [], words = [], rings = [], shownScore = -1, shownChain = '', ended = false, sayUntil = 0, stage = 'home', breath = 0, lag = 0;

    // ─── Where everything is ─────────────────────────────────────────────────
    function place() {
        W = field.clientWidth; H = field.clientHeight; if (!W || !H) return; dpr = Math.min(sharp, window.devicePixelRatio || 1); bodies = {}; view.width = Math.round(W * dpr); view.height = Math.round(H * dpr);
        wide = W >= 640 && W > H * 1.05; box = null; spots = [];
        if (chart) {
            var halves = [[], []]; chart.bells.forEach(function (m, i) { halves[chart.side[i]].push(i); }); var pad = Math.max(8, Math.min(26, W * 0.02)), gap = two ? Math.max(12, W * 0.03) : wide ? Math.max(10, W * 0.02) : 6;
            if (wide) {
                var n = chart.bells.length, cell = Math.min(158, (W - pad * 2 - gap) / n, H * 0.34), r = Math.min(cell * 0.4, H * 0.125), all = cell * n + gap, x0 = (W - all) / 2, top = H - r * 3.5 - (keysShown ? 26 : 8);
                halves.forEach(function (list, s) { list.forEach(function (b, k) { spots[b] = { x: x0 + (s ? gap + halves[0].length * cell : 0) + (k + 0.5) * cell, r: r, side: s, key: LETTERS[s][s ? k : 4 - list.length + k] }; }); });
                box = { rails: [[x0 - 6, top, all + 12]], y: top, cell: cell, half: [[x0 - 4, halves[0].length * cell + 8], [x0 + halves[0].length * cell + gap - 4, halves[1].length * cell + 8]], bottom: H - 6 };
            } else {
                var cw = (W - pad * 2 - gap) / 4, rows = Math.min(cw * 1.62, H * 0.225), rr = Math.min(cw * 0.42, rows * 0.29), y0 = H - rows * 2 - Math.max(4, H * 0.008);
                halves.forEach(function (list, s) { list.forEach(function (b, k) { var down = Math.min(2, list.length), low = k < down, col = low ? k : k - down, wide1 = !low && list.length - down === 1 ? 0.5 : 0; spots[b] = { x: pad + (s ? gap + cw * 2 : 0) + (col + 0.5 + wide1) * cw, r: rr, side: s, row: low ? 1 : 0, key: LETTERS[s][s ? k : 4 - list.length + k] }; }); });
                box = { rails: [[pad - 4, y0 + 6, W - pad * 2 + 8], [pad - 4, y0 + rows + 6, W - pad * 2 + 8]], y: y0, cell: cw, half: [[pad - 5, cw * 2 + 8], [pad + cw * 2 + gap - 3, cw * 2 + 8]], bottom: H - 3 };
            }
            // low bells are bigger, as in a real set
            spots.forEach(function (p, i) { var rail = box.rails[p.row || 0]; p.size = p.r * (1 - 0.2 * i / Math.max(1, spots.length - 1)); p.top = rail[1]; p.y = rail[1] + p.r * 0.42 + p.size * 1.6; });
        }
        ground = box ? (wide ? box.y - H * 0.075 : box.y - Math.max(26, H * 0.045)) : Math.round(H * (H < 480 ? 0.62 : W >= 760 ? 0.65 : 0.42));
        scene = A.town(W, H, ground, dpr); if (box) stand(scene.c); lit = 0; light(target(), true);
        sprites = chart ? spots.map(function (p, i) { var q = p.size, s = A.sheet(q * 2.5, q * 3.6, dpr); s.c.translate(q * 1.25, q * 2); A.bell(s.c, q, A.COLORS[i % 8], say(X.NOTES[chart.bells[i] % 12])); return { n: s.n, w: q * 2.5, h: q * 3.6 }; }) : [];
        snow = []; var rnd = A.dice(7); for (var i = 0; i < (calm ? 0 : Math.min(110, W * H / 9000)); i++) snow.push({ x: rnd() * W, y: rnd() * H, r: 1 + rnd() * 2.2, v: 14 + rnd() * 26, p: rnd() * 6 });
        $('chipSays').style.setProperty('--y', (scene.star.y > 210 ? (110 + scene.star.y - scene.star.r * 3) / 2 + 12 : ground - 20) + 'px');
    }
    /** How many windows and lamps are on right now. */
    function target() {
        if (!scene) return 0; if (stage === 'home') { var got = P.SONGS.reduce(function (n, s) { return n + starsOf(s.id); }, 0); return Math.round(scene.panes.length * Math.max(0.1, got / (P.SONGS.length * 3))); }
        return round ? Math.round(scene.panes.length * Math.min(1, P.part(round) * 1.04)) : 0;
    }
    function light(n, quiet) { while (lit < n && lit < scene.panes.length) { var p = scene.panes[lit++]; A.pane(scene.c, p, true); if (!quiet && !calm) rings.push({ x: p.x + (p.bulb ? 0 : p.w / 2), y: p.y + (p.bulb ? 0 : p.h / 2), r: p.w * 0.5, to: p.w * 2.6, life: 1, color: '#ffe38f' }); } }

    // ─── Drawing ─────────────────────────────────────────────────────────────
    function spark(x, y, color, n) { if (calm) n = Math.min(n, 3); for (var i = 0; i < n; i++) { var a = Math.random() * 6.3, v = 60 + Math.random() * 190; bits.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, life: 1, color: i % 3 ? color : '#fff', r: 2 + Math.random() * 3.5 }); } if (bits.length > 160) bits.splice(0, bits.length - 160); }
    function people(t) {
        var low = scene.low, big = Math.min(low * 0.62, box ? 200 : 170), y = ground + big * 0.12, base = Math.min(W * 0.25, low * 0.85), part = stage === 'home' ? 0 : round ? P.part(round) : 0, bob = function (k) { return calm ? 0 : Math.abs(Math.sin(t / 480 + k)) * 3; };
        GUESTS.forEach(function (g, i) { var come = Math.max(0, Math.min(1, (part - g[2]) * 14)); if (!come) return; var tight = W / 2 < base + big * 2, h = big * (tight ? 0.64 : 0.86), x = tight ? W / 2 + g[3] * base : W / 2 + g[1] * h * 0.72 + (g[1] < 0 ? -base : base); if (x < -h * 0.2 || x > W + h * 0.2) return; put(faces[g[0]], x, y - big * (tight ? 0.16 : 0.1) + (1 - come) * 30 - bob(i), h, COATS[g[0]], Math.sin(t / 240 + i) * 0.14, come); });
        put(faces.chip, W / 2 - base, y - bob(0), big, COATS.chip, arm(0), 1); put(faces.brother, W / 2 + base, y - bob(1.6), big * 0.94, COATS.brother, arm(1), 1);
        function put(f, x, yy, h, coat, a, alpha) { c.save(); c.globalAlpha = alpha; c.translate(x, yy); var b = bodies[coat]; if (!b || b.h !== h || b.ready !== (f.naturalWidth > 0)) { var s = A.sheet(h * 0.8, h * 1.12, dpr); s.c.translate(h * 0.4, h * 1.04); A.person(s.c, f, h, coat, 0, 'body'); b = bodies[coat] = { n: s.n, h: h, ready: f.naturalWidth > 0 }; } c.drawImage(b.n, -h * 0.4, -h * 1.04, h * 0.8, h * 1.12); A.person(c, f, h, coat, a, 'arm'); c.restore(); }
    }
    function arm(side) { var m = 0; swing.forEach(function (s, i) { if (chart && chart.side[i] === side && s) m = Math.max(m, s.a); }); return Math.sin(now / 45) * m * 0.9; }
    function draw(t, dt) {
        c.setTransform(dpr, 0, 0, dpr, 0, 0); if (!scene) return; c.drawImage(scene.n, 0, 0, W, H); A.topStar(c, scene.star, t); people(t);
        c.fillStyle = 'rgba(255,255,255,.9)'; snow.forEach(function (s) { s.y += s.v * dt; if (s.y > H) { s.y = -4; } var x = s.x + Math.sin(t / 900 + s.p) * 12; c.globalAlpha = s.r / 3.4; c.beginPath(); c.arc(x, s.y, s.r, 0, 6.3); c.fill(); }); c.globalAlpha = 1;
        if (chart && stage !== 'home') bells(t, dt);
        rings = rings.filter(function (r) { r.life -= dt * 2.6; if (r.life <= 0) return false; c.globalAlpha = r.life; c.strokeStyle = r.color; c.lineWidth = r.wide || 2.5; c.beginPath(); c.arc(r.x, r.y, r.r + (r.to - r.r) * (1 - r.life), 0, 6.3); c.stroke(); return true; });
        bits = bits.filter(function (b) { b.life -= dt * 1.9; if (b.life <= 0) return false; b.vy += 420 * dt; b.x += b.vx * dt; b.y += b.vy * dt; c.globalAlpha = Math.min(1, b.life * 1.6); c.fillStyle = b.color; c.beginPath(); c.arc(b.x, b.y, b.r * b.life + 0.6, 0, 6.3); c.fill(); return true; });
        c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; words = words.filter(function (w) { w.life -= dt * 1.7; if (w.life <= 0) return false; c.globalAlpha = Math.min(1, w.life * 2); c.font = '800 ' + w.size + "px 'Baloo 2', system-ui, sans-serif"; c.lineWidth = 5; c.strokeStyle = 'rgba(27,26,75,.85)'; var y = w.y - (calm ? 0 : (1 - w.life) * 22); c.strokeText(w.text, w.x, y); c.fillStyle = w.color; c.fillText(w.text, w.x, y); return true; }); c.globalAlpha = 1;
    }
    /** What never moves while a song plays: the mats, the rails, the cords. */
    function stand(c) {
        box.half.forEach(function (h, s) { // two mats: whose bells are whose
            var y = box.y - (wide ? 4 : 0), hh = box.bottom - y; c.fillStyle = two ? (s ? 'rgba(13,120,112,.5)' : 'rgba(30,70,190,.5)') : 'rgba(27,33,100,.42)'; if (!two && s) return; A.path(c, h[0], y, two ? h[1] : box.half[1][0] + box.half[1][1] - h[0], hh, 20); c.fill();
            if (two) { c.strokeStyle = s ? '#5fe0d3' : '#8db4ff'; c.lineWidth = 3; c.stroke(); }
        });
        box.rails.forEach(function (r) { A.rail(c, r[0], r[1], r[2], wide ? 13 : 10); });
        c.strokeStyle = '#1b1a4b'; c.lineWidth = 4; spots.forEach(function (p) { c.beginPath(); c.moveTo(p.x, p.top); c.lineTo(p.x, p.y - p.size * 1.4); c.stroke(); });
    }
    function bells(t, dt) {
        var now = clock(); // what the player sees goes with what the player hears
        var lead = round.level.lead, near = [], i;
        for (i = round.next; i < round.due.length; i++) { var n = round.due[i]; if (n.t - now > lead) break; if (!n.got) near.push(n); }
        near.forEach(function (n) { if (!n.second || !n.pair) return; var m = near.filter(function (q) { return q.pair === n.pair && q !== n; })[0]; if (!m) return; var a = spots[n.bell], b = spots[m.bell], k = 1 - (n.t - now) / lead; c.globalAlpha = Math.max(0, Math.min(1, k * 1.5)) * 0.9; c.strokeStyle = '#ffe27a'; c.lineCap = 'round'; c.lineWidth = 7; c.beginPath(); c.moveTo(a.x, a.y); c.quadraticCurveTo((a.x + b.x) / 2, (a.y + b.y) / 2 - box.cell * 0.55, b.x, b.y); c.stroke(); c.globalAlpha = 1; });
        spots.forEach(function (p, i) {
            var w = swing[i] || (swing[i] = { a: 0, t: 0 }); w.t += dt; w.a *= Math.pow(0.045, dt); var turn = calm ? 0 : Math.sin(w.t * 17) * w.a * 0.42, s = sprites[i], soon = near.filter(function (n) { return n.bell === i; })[0], close = soon ? Math.max(0, 1 - Math.abs(soon.t - now) / 420) : 0;
            if (close) { if (!gold) gold = A.halo(80, 'rgba(255,236,160,.8)', 'rgba(255,220,120,0)'); c.globalAlpha = close; c.drawImage(gold, p.x - p.size * 1.8, p.y - p.size * 1.8, p.size * 3.6, p.size * 3.6); c.globalAlpha = 1; }
            c.save(); c.translate(p.x, p.y - p.size * 1.45); c.rotate(turn); c.drawImage(s.n, -s.w / 2, -p.size * 0.55, s.w, s.h); c.restore();
        });
        near.slice().reverse().forEach(function (n) { // a spark flies from the star while a ring closes on the bell
            var p = spots[n.bell], k = Math.max(0, 1 - (n.t - now) / lead), color = A.COLORS[n.bell % 8], first = n.bell !== undefined && near.filter(function (q) { return q.bell === n.bell; })[0] === n, late = now > n.t;
            var u = Math.min(1, k), e = u * u * (3 - 2 * u), sx = scene.star.x, sy = scene.star.y, mx = (sx + p.x) / 2 + (p.x - sx) * 0.35, my = Math.min(sy, p.y) + (p.y - sy) * 0.18; for (var q = calm ? 0 : 3; q >= 0; q--) { var v = Math.max(0, e - q * 0.028), x = (1 - v) * (1 - v) * sx + 2 * v * (1 - v) * mx + v * v * p.x, y = (1 - v) * (1 - v) * sy + 2 * v * (1 - v) * my + v * v * p.y; if (u < 1) { c.globalAlpha = (1 - q * 0.24) * Math.min(1, k * 5); c.fillStyle = q ? '#ffe9a8' : '#fff'; c.beginPath(); c.arc(x, y, (q ? 5.5 - q : 7) * (0.7 + 0.5 * v), 0, 6.3); c.fill(); if (!q) { c.strokeStyle = color; c.lineWidth = 3; c.stroke(); } } }
            var from = first ? 1.25 : 0.7, r = p.size * (1.2 + from * Math.max(0, 1 - k)); if (k > 0.25 || first) { c.globalAlpha = late ? 0.35 : Math.min(1, Math.max(0, (k - (first ? 0.12 : 0.3)) * 2.2)); c.strokeStyle = 'rgba(27,26,75,.75)'; c.lineWidth = first ? 9 : 5; c.beginPath(); c.arc(p.x, p.y, r, 0, 6.3); c.stroke(); c.strokeStyle = k > 0.9 ? '#fff' : first ? '#ffe27a' : '#ffffffaa'; c.lineWidth = first ? 5 : 2.5; c.stroke(); } c.globalAlpha = 1;
        });
        spots.forEach(function (p) { // on top of the rings: the key is needed just when a ring closes
            if (keysShown && playing) { c.font = '800 16px Jakarta, system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; var ky = p.y + p.size * 0.95 + 20; c.fillStyle = 'rgba(255,255,255,.94)'; A.path(c, p.x - 14, ky - 13, 28, 26, 7); c.fill(); c.fillStyle = '#1b1a4b'; c.fillText(p.key.toUpperCase(), p.x, ky + 1); }
        });
    }

    // ─── The round ───────────────────────────────────────────────────────────
    function start() {
        closeVeil(); two = !!two; chart = P.chart(P.song(kept.song), kept.level, two); round = P.create(chart); playing = true; paused = false; ended = false; stage = 'play'; now = 0; sung = 0; under = 0; clicks = 0; swing = []; bits = []; words = []; rings = []; held = {}; shownScore = -1; shownChain = '-'; kept.seen++; keep();
        home.hidden = true; $('mid').hidden = false; $('bPause').hidden = false; $('view').setAttribute('aria-label', say(X.SONGS[chart.id].name)); place(); S.hold(false); G9K.together(two); G9K.roundStart(); hud(); if (Chip) Chip('hide');
        speak(say(two ? X.HOW_TWO : keysShown ? X.HOW_KEYS : X.HOW), kept.seen <= 3 || two ? chart.intro + 2600 : 0); if (kept.seen > 3 && !two) $('chipSays').hidden = true;
    }
    function speak(text, until) { if (!until) return; $('chipText').textContent = text; $('chipSays').hidden = false; sayUntil = until; }
    function hud() {
        if (!round) return; if (round.score !== shownScore) { shownScore = round.score; $('score').textContent = num(round.score); }
        var x = P.times(round), t = round.chain > 1 ? (vi ? say(X.CHAIN) + ' ' + round.chain : round.chain + ' ' + say(X.CHAIN)) + (x > 1 ? ' · ×' + x : '') : ''; if (t !== shownChain) { shownChain = t; $('chain').textContent = t; } $('here').style.transform = 'scaleX(' + Math.max(0, Math.min(1, (now - chart.intro) / (chart.end - chart.intro - 900))).toFixed(4) + ')';
    }
    /** The moment in the song that is coming out of the speaker now: wireless headphones can be a quarter of a second behind. */
    function clock() { return now - lag; }
    function step(dt) {
        now += dt; lag += (S.late() - lag) * Math.min(1, dt / 400); var ahead = now + 180, i;
        while (clicks < chart.bar && chart.intro - (chart.bar - clicks) * chart.beat < ahead) { S.click(chart.intro - (chart.bar - clicks) * chart.beat - now, !clicks); clicks++; }
        while (under < chart.under.length && chart.under[under].t < ahead) { S.chord(chart.under[under], chart.beat, chart.under[under].t - now); under++; }
        while (sung < chart.notes.length && chart.notes[sung].t < ahead) { var n = chart.notes[sung++]; if (!n.mine) S.bell(n.midi, n.t - now, 0.3); }
        P.pass(round, clock()).forEach(function (n) { var p = spots[n.bell]; rings.push({ x: p.x, y: p.y, r: p.size * 1.2, to: p.size * 0.9, life: 0.8, color: '#9aa3d6', wide: 4 }); });
        if (sayUntil && now > sayUntil) { sayUntil = 0; $('chipSays').hidden = true; } light(target()); hud(); if (now >= chart.end) finish(true);
    }
    /** A finger or a key on bell b. */
    function strike(b) {
        if (!playing || paused || !spots[b]) return; var p = spots[b], w = swing[b] || (swing[b] = { a: 0, t: 0 }); w.a = 1; w.t = 0.05; var got = P.ring(round, b, clock()); S.bell(chart.bells[b], 0, got.kind === 'spare' ? 0.35 : 1);
        if (got.kind === 'spare') return hud(); var near = got.kind === 'near'; spark(p.x, p.y, A.COLORS[b % 8], near ? 13 : 6); rings.push({ x: p.x, y: p.y, r: p.size, to: p.size * 2.1, life: 1, color: near ? '#fff3bf' : '#c9d2ff', wide: near ? 6 : 3 });
        words = words.filter(function (q) { return q.b !== b; }); words.push({ b: b, x: Math.max(52, Math.min(W - 52, p.x)), y: p.y - p.size * 1.5, text: say(near ? X.NEAR : X.FAR), color: near ? '#ffe27a' : '#dfe5ff', size: wide ? 21 : 17, life: 1 });
        if (got.together) { var m = spots[round.due.filter(function (n) { return n.pair === got.note.pair && n !== got.note; })[0].bell]; words.push({ b: -1, x: (p.x + m.x) / 2, y: (p.y + m.y) / 2 - box.cell * 0.5, text: say(X.BOTH), color: '#9ff5c8', size: wide ? 32 : 25, life: 1.3 }); spark((p.x + m.x) / 2, (p.y + m.y) / 2 - box.cell * 0.4, '#9ff5c8', 16); }
        light(target()); hud();
    }
    function finish(whole) {
        if (!playing || ended) return; ended = true; playing = false; paused = false; $('bPause').hidden = true; $('chipSays').hidden = true; S.hold(false); var s = P.stars(round), got = whole ? s : 0; if (got > starsOf(chart.id)) { kept.stars[chart.id] = got; keep(); }
        G9K.roundEnd(two ? undefined : round.score); if (got > 1) { S.cheer(); FX.confetti(); } result(got, whole);
    }

    // ─── Pages ───────────────────────────────────────────────────────────────
    function closeVeil() { veil.hidden = true; veil.innerHTML = ''; }
    function sheet(label) { veil.innerHTML = ''; var s = el('div', 'sheet'); s.tabIndex = -1; veil.setAttribute('aria-label', label); veil.appendChild(s); veil.hidden = false; setTimeout(function () { if (s.isConnected) s.focus({ preventScroll: true }); }, 0); return s; }
    function stat(n, label) { var d = el('div'); d.appendChild(el('b', '', String(n))); d.appendChild(document.createTextNode(label)); return d; }
    function result(got, whole) {
        var song = X.SONGS[chart.id], s = sheet(say(X.DONE[got])), e = el('div', 'earned'), page = s, i; s.classList.add('over'); s = el('div'); page.appendChild(s); s.appendChild(el('h1', '', say(X.DONE[got]))); s.appendChild(el('p', 'sub', say(song.name) + ' · ' + say(X.LEVELS[chart.level]))); for (i = 0; i < 3; i++) e.innerHTML += starIcon(i < got, i); e.setAttribute('role', 'img'); e.setAttribute('aria-label', got + '/3'); s.appendChild(e);
        s.appendChild(el('b', 'big', num(round.score))); s.appendChild(el('p', 'sub', say(two ? X.TEAM : X.SCORE))); var d = el('div', 'stats'); d.appendChild(stat((round.near + round.far) + '/' + round.due.length, say(X.RUNG))); d.appendChild(stat(round.near, say(X.ON_BEAT))); d.appendChild(two ? stat(round.together + '/' + chart.pairs, say(X.PAIRS)) : stat(round.best, say(X.ROW))); s.appendChild(d); s = el('div'); page.appendChild(s);
        var spot = el('div'); s.appendChild(spot); if (!two && whole) Chip(function () { return spot.isConnected; }, 'result', { el: spot, score: round.score, won: got > 1 });
        s.appendChild(el('p', 'fact', say(song.fact))); var k = el('div', 'stack'); k.appendChild(button('cta againB', say(X.AGAIN), start)); var t = el('div', 'two'); t.style.marginTop = 0; t.appendChild(button('plain homeB', say(X.HOME), goHome)); t.appendChild(button('plain nextB', say(X.NEXT), function () { var at = P.SONGS.map(function (q) { return q.id; }).indexOf(chart.id); kept.song = P.SONGS[(at + 1) % P.SONGS.length].id; keep(); start(); })); k.appendChild(t); s.appendChild(k);
    }
    function pause() {
        if (!playing || paused) return; paused = true; S.hold(true); var s = sheet(say(X.PAUSED)); s.appendChild(el('h1', '', say(X.PAUSED))); s.appendChild(el('p', 'sub', say(X.SONGS[chart.id].name))); var k = el('div', 'stack'); k.appendChild(button('cta goB', say(X.GO_ON), resume)); k.appendChild(button('plain stopB', say(X.STOP), function () { closeVeil(); finish(false); })); s.appendChild(k);
    }
    /** Back in after a short breath, so nobody is caught out. */
    function resume() { closeVeil(); if (!playing) return; paused = false; last = 0; S.hold(false); breath = 700; }
    function book(back) { var s = sheet(say(X.BOOK)), h = el('div', 'head'), x = button('round', '', back); x.innerHTML = icon('close'); x.setAttribute('aria-label', say(X.CLOSE)); h.appendChild(el('h1', '', say(X.BOOK))); h.appendChild(x); s.appendChild(h); X.BOOK_PAGES.forEach(function (p) { var f = el('div', 'fact'); f.appendChild(el('h2', '', say(p.head))); f.appendChild(document.createTextNode(say(p.text))); s.appendChild(f); }); P.SONGS.forEach(function (q) { var f = el('div', 'fact'); f.appendChild(el('h2', '', say(X.SONGS[q.id].name))); f.appendChild(document.createTextNode(say(X.SONGS[q.id].fact))); s.appendChild(f); }); }
    /** A small sign for each song. */
    function sign(n, id) {
        var g = n.getContext('2d'); n.width = 108; n.height = 92; g.translate(54, 46); g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = '#1b1a4b'; g.lineWidth = 5;
        if (id === 'star') { A.star(g, 0, 4, 40, 5, 0.52); g.fillStyle = '#ffce45'; g.fill(); g.stroke(); }
        else if (id === 'joy') { g.fillStyle = '#ffb52e'; g.beginPath(); g.arc(0, 0, 21, 0, 6.3); g.fill(); g.stroke(); for (var i = 0; i < 8; i++) { g.save(); g.rotate(i * Math.PI / 4); g.strokeStyle = '#f0731f'; g.beginPath(); g.moveTo(0, -30); g.lineTo(0, -39); g.stroke(); g.restore(); } }
        else if (id === 'fir') { g.fillStyle = '#80503f'; g.fillRect(-6, 28, 12, 14); g.fillStyle = '#2b9a68'; [[38, 30, 6], [30, 10, -14], [21, -8, -40]].forEach(function (q) { g.beginPath(); g.moveTo(0, q[2]); g.lineTo(q[0], q[1]); g.lineTo(-q[0], q[1]); g.closePath(); g.fill(); g.stroke(); }); }
        else if (id === 'sleigh') { g.fillStyle = '#ef4468'; g.beginPath(); g.moveTo(-34, -24); g.quadraticCurveTo(-24, 2, 4, -2); g.lineTo(34, -8); g.quadraticCurveTo(38, 22, 12, 22); g.lineTo(-18, 22); g.quadraticCurveTo(-36, 18, -34, -24); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-34, 36); g.lineTo(32, 36); g.quadraticCurveTo(46, 34, 44, 20); g.moveTo(-14, 24); g.lineTo(-14, 35); g.moveTo(14, 24); g.lineTo(14, 35); g.stroke(); }
        else if (id === 'halls') { g.strokeStyle = '#1b1a4b'; g.lineWidth = 21; g.beginPath(); g.arc(0, -2, 27, 0, 6.3); g.stroke(); g.strokeStyle = '#2b9a68'; g.lineWidth = 12; g.stroke(); [0.6, 1.9, 3.1, 4.3, 5.5].forEach(function (a) { g.fillStyle = '#ffd45a'; g.beginPath(); g.arc(Math.cos(a) * 27, -2 + Math.sin(a) * 27, 5, 0, 6.3); g.fill(); }); g.fillStyle = '#ef4468'; g.lineWidth = 4; g.strokeStyle = '#1b1a4b'; [-1, 1].forEach(function (d) { g.beginPath(); g.moveTo(0, 27); g.lineTo(d * 22, 15); g.lineTo(d * 22, 40); g.closePath(); g.fill(); g.stroke(); }); }
        else { g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, 37, 0, 6.3); g.fill(); g.stroke(); g.fillStyle = '#1b1a4b'; for (var h = 0; h < 12; h++) { g.beginPath(); g.arc(Math.cos(h * Math.PI / 6) * 28, Math.sin(h * Math.PI / 6) * 28, 2.6, 0, 6.3); g.fill(); } g.strokeStyle = '#2f74ee'; g.beginPath(); g.moveTo(0, 0); g.lineTo(-1, -23); g.stroke(); g.strokeStyle = '#ef4468'; g.beginPath(); g.moveTo(0, 0); g.lineTo(-7, -15); g.stroke(); }
    }
    function tabs(label, items, value, act) { var t = el('div', 'tabs'); t.setAttribute('role', 'radiogroup'); t.setAttribute('aria-label', label); items.forEach(function (q) { var b = button(q[3] || '', '', function () { act(q[0]); }); if (q[2]) q[2].forEach(function (f) { var i = new Image(); i.src = f + '.svg'; i.alt = ''; b.appendChild(i); }); b.appendChild(document.createTextNode(q[1])); b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', String(q[0] === value)); t.appendChild(b); }); return t; }
    function goHome() { closeVeil(); stage = 'home'; chart = null; round = null; playing = false; paused = false; $('mid').hidden = true; $('bPause').hidden = true; $('chipSays').hidden = true; home.hidden = false; place(); menu(); }
    function menu() {
        home.innerHTML = ''; var h = el('header'); h.appendChild(el('h1', '', say(X.TITLE))); h.appendChild(el('p', '', say(X.HELLO))); home.appendChild(h); var p = el('div', 'pick'), g = el('div', 'songs'), about = el('p', 'about', two ? say(X.TWO_SAYS) : say(X.SONGS[kept.song].old) + ' · ' + say(X.LEVEL_SAYS[kept.level])); g.setAttribute('role', 'radiogroup'); g.setAttribute('aria-label', say(X.HOME));
        P.SONGS.forEach(function (q) { var b = button('', '', function () { kept.song = q.id; keep(); menu(); S.bell(P.bellsOf(q)[P.bellsOf(q).length - 1], 0, 0.6); }), n = el('canvas'), st = el('small'), got = starsOf(q.id); sign(n, q.id); for (var i = 0; i < 3; i++) st.innerHTML += starIcon(i < got, i); b.appendChild(n); b.appendChild(el('b', '', say(X.SONGS[q.id].name))); b.appendChild(st); b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', String(q.id === kept.song)); b.setAttribute('aria-label', say(X.SONGS[q.id].name) + ', ' + got + '/3'); g.appendChild(b); });
        p.appendChild(g); p.appendChild(about); var o = el('div', 'opts'); o.appendChild(tabs(say(X.LEVELS.medium), ['easy', 'medium', 'hard'].map(function (l) { return [l, say(X.LEVELS[l])]; }), kept.level, function (l) { kept.level = l; keep(); menu(); })); o.appendChild(tabs(say(X.TWO), [[false, say(X.ONE), ['chip'], 'oneB'], [true, say(X.TWO), ['chip', 'brother'], 'twoB']], two, function (v) { two = v; menu(); }));
        var r = el('div', 'row'), b = button('round bookB', '', function () { book(closeVeil); }); b.innerHTML = icon('book'); b.setAttribute('aria-label', say(X.BOOK)); r.appendChild(b); r.appendChild(button('cta', say(X.PLAY), start)); o.appendChild(r); p.appendChild(o); home.appendChild(p);
    }

    // ─── Hands ───────────────────────────────────────────────────────────────
    function nearest(x, y) { var best = -1, least = Infinity; spots.forEach(function (p, i) { var dx = Math.abs(x - p.x) / (box.cell * 0.62), dy = Math.abs(y - p.y) / (p.r * 2.5), d = Math.max(dx, dy); if (d <= 1 && dx + dy * 0.4 < least) { least = dx + dy * 0.4; best = i; } }); return best; }
    view.addEventListener('pointerdown', function (e) { if (!playing || paused) return; e.preventDefault(); var q = view.getBoundingClientRect(), b = nearest(e.clientX - q.left, e.clientY - q.top); if (b >= 0) strike(b); });
    ['contextmenu', 'dblclick', 'selectstart'].forEach(function (k) { view.addEventListener(k, function (e) { e.preventDefault(); }); });
    addEventListener('keydown', function (e) {
        if (e.ctrlKey || e.metaKey || e.altKey) return; var k = e.key.toLowerCase();
        if (k === 'escape') { if (playing) { if (paused) resume(); else pause(); } else if (!veil.hidden && stage === 'home') closeVeil(); return; } if (!playing || paused || e.repeat) return;
        var code = { KeyA: 'a', KeyS: 's', KeyD: 'd', KeyF: 'f', KeyJ: 'j', KeyK: 'k', KeyL: 'l', Semicolon: ';' }[e.code] || k; for (var i = 0; i < spots.length; i++) if (spots[i] && spots[i].key === code) { e.preventDefault(); keysShown = true; strike(i); return; }
    });
    document.addEventListener('visibilitychange', function () { if (document.hidden) pause(); });
    var bp = $('bPause'); bp.innerHTML = icon('pause'); bp.setAttribute('aria-label', say(X.PAUSE)); bp.onclick = pause; FX.soundButton($('soundSlot'));

    // ─── Every frame ─────────────────────────────────────────────────────────
    // Up to 400 ms at once: slow frames must not hold the song back, the sound goes on.
    function frame(t) {
        requestAnimationFrame(frame); if (document.hidden) { last = 0; return; } var dt = last ? Math.min(400, t - last) : 0; last = t;
        if (playing && !paused) { if (breath > 0) breath -= dt; else step(dt); } draw(t, paused ? 0 : Math.min(100, dt) / 1000);
        // A slow phone gets a softer picture instead of late rings.
        if (playing && !paused && dt) { slowFor = dt > 24 ? slowFor + 1 : Math.max(0, slowFor - 0.5); if (slowFor > 24 && sharp > 0.75) { sharp = sharp > 1.5 ? 1.5 : sharp > 1 ? 1 : 0.75; slowFor = 0; place(); } }
    }
    var again = 0; addEventListener('resize', function () { clearTimeout(again); again = setTimeout(place, 60); });
    document.title = say(X.TITLE); place(); menu(); requestAnimationFrame(frame); G9K.ready(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (chart) place(); });
    /** For the tests: what is going on, and a player who never misses. */
    window.WinterBellsNow = { state: function () { return { now: now, playing: playing, paused: paused, two: two, chart: chart, round: round, spots: spots, lit: lit, panes: scene ? scene.panes.length : 0 }; }, skip: function (ms) { if (playing) for (var i = 0; i < ms; i += 40) { if (playing) step(40); } }, auto: function (ms, miss) { for (var i = 0; i < ms && playing; i += 20) { step(20); if (playing) round.due.forEach(function (n) { if (!n.got && n.t <= clock() && n.t > clock() - 60 && !(miss && n.i % miss === 0)) strike(n.bell); }); } } };
})();
