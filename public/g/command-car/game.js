/** Chip Ra Lệnh · screens, running a program on the board, rounds and what is kept (docs/nghiep-vu/109-chip-ra-lenh.md). Game9K's own code. */
// The player's save comes first: the level opens with the program where they left it.
G9K.load({ old: 'g9k_command_car_v1', progress: window.CarCore.reached, round: ['now'], show: window.CarCore.label }).then(function (saved) {
    'use strict';
    var C = window.CarCore, X = window.CarText, A = window.CarArt, B = window.CarBlocks, N = window.GameNotes, TAU = Math.PI * 2;
    var still = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    function $(id) { return document.getElementById(id); }
    function t(p) { return T(p[0], p[1]); }
    function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; if (tag === 'button') e.type = 'button'; return e; }
    function button(cls, text, fn) { var b = el('button', cls, text); b.onclick = function () { FX.sound('tap'); fn(); }; return b; }
    function ico(d) { return '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">' + d + '</svg>'; }
    var I = { home: ico('<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>'), close: ico('<path d="M6 6l12 12M18 6L6 18"/>'), undo: ico('<path d="M9 14L4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3"/>'), clear: ico('<path d="M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13"/>'), bulb: ico('<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.7.6 1 1.3 1 2.2h5.2c0-.9.3-1.6 1-2.2A6 6 0 0 0 12 3z"/>'), step: ico('<path d="M6 5v14l9-7zM19 5v14"/>'), run: ico('<path d="M7 4v16l13-8z" fill="currentColor"/>'), stop: ico('<path d="M7 7h10v10H7z" fill="currentColor"/>'), fast: ico('<path d="M4 6v12l8-6zM12 6v12l8-6z"/>'), more: ico('<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>') };
    var GEM = '<svg class="gem" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4h10l5 6-10 11L2 10z"/></svg>', STAR = function (on) { return '<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M30 5l7.6 16 17.4 2.3-12.7 12.1 3.2 17.3L30 44.2 14.5 52.7l3.2-17.3L5 23.3 22.4 21z" fill="' + (on ? '#ffc52e' : '#e7e1f2') + '" stroke="' + (on ? '#b87900' : '#c9c1dc') + '" stroke-width="3" stroke-linejoin="round"/></svg>'; };

    // ─── What is kept: with the player, by Game9K's page (docs/nghiep-vu/100-ban-luu-toan-cuc.md); CarCore.tidy says what is in it ───
    var kept = C.tidy(saved), FAST = 'g9k_command_car_fast', fast = false; try { fast = localStorage.getItem(FAST) === '1'; } catch (e) { /* the speed is this machine's own */ }
    function save(restart) { kept.r = Math.max(kept.r, C.reached(kept)); if (ref && E) { kept.now = { t: E.text(), h: hints }; if (ref.day !== undefined) kept.now.day = ref.day; else { kept.now.c = ref.c; kept.now.i = ref.i; } } else kept.now = null; G9K.save(kept, { restart: restart === true }); }
    function got(c, i) { var q = kept.s[c + '.' + i]; return q ? q[0] : 0; }
    function first(c) { for (var i = 0; i < C.LEVELS[c].length; i++) if (!got(c, i)) return i; return -1; }
    /** The next two after the first unsolved one are open too, so nobody is stuck behind one level. */
    function isOpen(c, i) { var f = first(c); return f < 0 || i <= f + 2 || got(c, i) > 0; }
    function nextUp() { for (var c = 0; c < C.LEVELS.length; c++) { var f = first(c); if (f >= 0) return { c: c, i: f }; } return { day: today() }; }
    function today() { return C.dayOf(Date.now()); }
    function placeOf(r) { return r.day !== undefined ? r.day % 4 : r.c; }
    function nameOf(r) { return r.day !== undefined ? T('Việc của ngày', 'Job of the day') : (r.c + 1) + '-' + (r.i + 1) + ' · ' + t(X.LEVELS[r.c][r.i]); }
    /** Blocks nobody has met before this level. */
    function newBlock(r) { if (r.day !== undefined) return ''; var seen = ''; for (var c = 0; c <= r.c; c++) for (var i = 0; i < C.LEVELS[c].length && (c < r.c || i < r.i); i++) seen += C.LEVELS[c][i].pal; return C.LEVELS[r.c][r.i].pal.split('').filter(function (k) { return X.NEW[k] && seen.indexOf(k) < 0; })[0] || ''; }

    // ─── The scene ───
    var stage = $('stage'), scene = $('scene'), g = scene.getContext('2d'), dpr = 1, W = 0, H = 0, V = null, clock = 0, last = 0, odd = 0;
    function look(lv, n, seed) { V = { lv: lv, n: n, seed: seed, cam: new A.Camera(), x: lv.start.x, y: lv.start.y, a: lv.start.d * Math.PI / 2, roll: 0, lift: 0, nod: 0, got: 0, mood: '', way: null, flag: 0, grab: null }; layout(); }
    function layout() {
        dpr = Math.min(2, window.devicePixelRatio || 1); W = stage.clientWidth || 1; H = stage.clientHeight || 1; scene.width = Math.round(W * dpr); scene.height = Math.round(H * dpr); if (!V) return;
        var side = getComputedStyle(document.body).flexDirection === 'row', home = document.body.classList.contains('home'), low = H < 420, top = home ? H * (side && H > 420 ? 0.32 : H < 420 ? 0.44 : 0.4) : low && side ? 58 : Math.max(84, H * 0.17);
        V.cam.fit(V.lv.w, V.lv.h, { l: 10, r: W - (side ? 34 : 10), t: top, b: H - (side ? 26 : 32) - (low || side ? 0 : H * 0.02) }, home ? 150 : W > 700 ? 124 : 100);
        V.bg = A.ground(W, H, dpr, V.cam, V.lv, V.n, V.seed); V.rocks = A.rocks(dpr, V.cam, V.lv, V.n, V.seed); V.trk = A.canvas(W * dpr, H * dpr); V.tg = V.trk.getContext('2d'); V.tg.scale(dpr, dpr); (V.path || []).forEach(function (p) { A.track(V.tg, V.cam, p[0], p[1], p[2], p[3]); });
    }
    function paint() {
        var lv = V.lv, cam = V.cam, items = [], i; g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(V.bg, 0, 0); g.drawImage(V.trk, 0, 0); g.setTransform(dpr, 0, 0, dpr, 0, 0);
        for (i = 0; i < lv.cells.length; i++) if (lv.cells[i] === C.BEACON) A.glow(g, cam, i % lv.w, Math.floor(i / lv.w), still ? 0 : clock);
        if (V.way) A.way(g, cam, V.way, still ? 0 : clock);
        V.rocks.forEach(function (r) { items.push([r.y, function () { g.drawImage(r.c, r.x, r.top, r.w, r.h); }]); });
        lv.samples.forEach(function (s, k) { if (!(V.got >> k & 1)) items.push([s.y - 0.02, function () { A.sample(g, cam, s.x, s.y, still ? 1 : clock, k); }]); });
        if (V.grab) items.push([9, function () { A.sample(g, cam, V.grab.x, V.grab.y - V.grab.t * 0.9, clock * 3, V.grab.k, 1 + V.grab.t * 0.6); }]);
        items.push([lv.goal.y - 0.3, function () { if (lv.goal.x >= 0) A.flag(g, cam, lv.goal.x, lv.goal.y, still ? 1 : clock, V.flag); }]);
        items.push([V.y + 0.1, function () { A.rover(g, cam, V.x, V.y, V.a, { roll: V.roll, lift: V.lift + (still || V.lift ? 0 : Math.max(0, Math.sin(clock * 5)) * 0.008), nod: V.nod, mood: V.mood, beam: true, blink: !V.mood && clock % 3.7 < 0.13 }); }]);
        items.sort(function (a, b) { return a[0] - b[0]; }).forEach(function (q) { q[1](); });
    }
    function at(x, y, z) { var p = V.cam.at(x, y, z || 0.5), b = scene.getBoundingClientRect(); return [p[0] + b.left, p[1] + b.top]; }
    /** One loop for everything that moves. Nothing runs in a hidden tab; a resting board is drawn every other frame. */
    function frame(now) {
        requestAnimationFrame(frame); if (document.hidden || !V || !$('veil').hidden) { last = now; return; }
        var dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; clock += dt; if (R) play(dt * 1000); else if (V.after) V.after(dt); else if ((odd ^= 1)) return; if (V) paint();
    }

    // ─── Running a program ───
    var R = null; // { steps, i, t, end, once, demo }
    var E = null, ref = null, inRound = false, back = false, hints = 0, tries = 0, timer = 0;
    var DUR = { F: 440, L: 340, R: 340, loop: 170, 'if': 260, call: 190 };
    function ease(p) { return p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; }
    function rest() { clearTimeout(timer); if (!V) return; V.x = V.lv.start.x; V.y = V.lv.start.y; V.a = V.lv.start.d * Math.PI / 2; V.got = 0; V.mood = ''; V.flag = 0; V.lift = V.nod = 0; V.after = null; V.grab = null; V.path = []; V.tg.clearRect(0, 0, W, H); bag(); if (E) { E.mark(null); E.untick(); } }
    function begin(s) { // the first moment of one step
        s.x0 = V.x; s.y0 = V.y; s.a0 = V.a; s.dur = DUR[s.k] * (fast && !R.demo ? 0.45 : 1) * (R.demo ? 1.5 : 1); if (R.demo) return; E.mark(s.n, s.hit ? 'bad' : 'now');
        if (s.k === 'loop') E.tick(s.n, s.n.t === 'n' ? s.i + '/' + s.n.n : s.i); if (s.k === 'if') E.tick(s.n, s.yes ? '✓' : '✗'); if (s.k === 'F' && !s.hit) FX.sound('tap');
        if (s.hit) { V.mood = 'oops'; FX.sound('bad'); }
    }
    function play(ms) {
        var s = R.steps[R.i]; if (!s) { finish(); return; } if (R.t === 0) { if (R.once === 0) return; begin(s); } R.t += ms; var p = Math.min(1, R.t / s.dur), q = ease(p);
        if (s.k === 'F') {
            if (s.hit) { var k = Math.sin(Math.min(1, p * 1.15) * Math.PI) * 0.2; V.x = s.x0 + C.DX[s.d] * k; V.y = s.y0 + C.DY[s.d] * k; V.nod = -k * 0.5; if (p > 0.4 && !s.bang) { s.bang = true; FX.shake(stage); var b = at(s.x0 + C.DX[s.d] * 0.5, s.y0 + C.DY[s.d] * 0.5, 0.3); FX.burst(b[0], b[1], '#fff3d0', 10); } }
            else { V.x = s.x0 + (s.x - s.x0) * q; V.y = s.y0 + (s.y - s.y0) * q; V.roll += ms / s.dur * 1.6; if (s.got !== undefined && p > 0.6 && !(V.got >> s.got & 1)) { V.got |= 1 << s.got; V.grab = { x: s.x, y: s.y, k: s.got, t: 0 }; bag(); if (!R.demo) { FX.sound('good'); var c = at(s.x, s.y, 0.6); FX.burst(c[0], c[1], '#ffd84d', 14); } } }
        } else if (s.k === 'L' || s.k === 'R') { V.a = s.a0 + (s.k === 'L' ? -1 : 1) * Math.PI / 2 * q; V.roll += ms / s.dur * 0.7; }
        if (V.grab && (V.grab.t += ms / 420) >= 1) V.grab = null;
        if (p >= 1) { if (s.k === 'F' && !s.hit) { V.x = s.x; V.y = s.y; var tr = [s.x0, s.y0, s.x, s.y]; V.path = V.path || []; V.path.push(tr); if (V.path.length > 400) V.path.shift(); if (!R.demo) A.track(V.tg, V.cam, tr[0], tr[1], tr[2], tr[3]); } else if (s.k === 'L' || s.k === 'R') V.a = s.d * Math.PI / 2; R.i++; R.t = 0; if (R.once > 0) R.once--; }
    }
    function start(once) {
        if (!E || !V) return; awake(); if (R && !R.demo) { R.once = once ? 1 : -1; buttons(); return; } quiet(); rest(); stopHand(); $('toast').hidden = true; if (coach) coach.still();
        var out = C.run(V.lv, E.prog()); if (out.end === 'empty') { toast(X.END.empty); FX.shake($('work')); return; }
        V.way = null; E.lock(true); R = { steps: out.steps, i: 0, t: 0, end: out.end, passed: out.passed, got: out.got, moves: out.moves, once: once ? 1 : -1 }; if (!once) FX.sound('vroom'); buttons();
    }
    function stop() { if (!R) return; R = null; E.lock(false); rest(); buttons(); }
    function finish() {
        var r = R; R = null; if (r.demo) { demo(); return; } E.lock(false);
        if (r.end === 'win') { win(); return; }
        tries++; E.mark(r.end === 'rock' || r.end === 'edge' ? r.steps[r.steps.length - 1].n : null, 'bad'); V.mood = 'oops'; if (r.end !== 'rock' && r.end !== 'edge') FX.sound('bad'); buttons();
        var why = r.end === 'short' && r.passed ? 'passed' : r.end; if (!stuck(why, r)) toast(X.END[why]); timer = setTimeout(function () { if (!R && V && V.mood === 'oops') { V.mood = ''; V.x = V.lv.start.x; V.y = V.lv.start.y; V.a = V.lv.start.d * Math.PI / 2; V.got = 0; bag(); } }, 2600);
    }
    function win() {
        var n = E.count(), lv = V.lv, st = C.stars(lv.par, n, hints), pts = C.points(lv.par, n, hints), r = ref, text = E.prog(); if (inRound) { inRound = false; G9K.roundEnd(pts); }
        if (r.day !== undefined) { if (!kept.d || kept.d.n !== r.day || kept.d.s < st || (kept.d.s === st && kept.d.b > n)) kept.d = { n: r.day, s: st, b: n }; } else { var k = r.c + '.' + r.i, was = kept.s[k]; kept.s[k] = was ? [Math.max(was[0], st), Math.min(was[1], n)] : [st, n]; learn(['commands-in-order', 'loops', 'conditions', 'functions'][r.c]); if (r.c === 2) learn('mars-delay'); } kept.p++; keepWon(); if (coach) coach.good();
        E.mark(null); E.untick(); V.mood = 'happy'; FX.sound('win'); FX.confetti(); var s = 0, a = V.a; V.after = function (dt) { s += dt; V.flag = Math.min(1, s * 2.5); if (still) { V.a = Math.PI; return; } V.lift = s < 1.5 ? Math.abs(Math.sin(s * 6)) * 0.2 * (1 - s / 1.5) : 0; var to = Math.PI + TAU; V.a = s < 1 ? a + (to - a) * ease(s) : Math.PI; };
        lock(); timer = setTimeout(function () { if (ref === r && !R) result(r, n, st, text); }, still ? 500 : 1350);
    }
    /** Solved: the level is no longer open, so coming back does not play it again. */
    function keepWon() { var r = ref; ref = null; save(); ref = r; }
    function lock() { ['bUndo', 'bClear', 'bHint', 'bStep', 'bRun'].forEach(function (id) { var b = $(id); if (b) b.disabled = true; }); E.lock(true); }

    // ─── Chip helps: words of the game's own, and the shared "stuck" helper when it is on the page ───
    var coach = window.ChipCoach ? window.ChipCoach({ game: 'command-car', notes: merge(N.tips, N.found), slot: $('slot'), quiet: function () { return !inRound || !!R || !$('veil').hidden; }, onShow: function () { $('toast').hidden = true; $('top').classList.add('quiet'); }, onHide: function () { $('top').classList.remove('quiet'); }, onBook: function () { book('tips'); } }) : null;
    function merge(a, b) { var o = {}, k; for (k in a) o[k] = a[k]; for (k in b) o[k] = b[k]; return o; }
    function learn(id) { if (coach) coach.learn(id); else if (window.G9K && G9K.learn) G9K.learn(id); }
    // Two short lines at most on a phone: a longer bubble would sit on the rover.
    var SAY = {
        crash: { note: 'first-wrong-command', say: function (n) { return n ? T('Bấm “Từng lệnh”: lệnh nào sai đầu tiên?', 'Press “Step”: which command goes wrong first?') : T('Trước khối viền đỏ, xe đang nhìn về đâu?', 'Before the red block, where did the rover face?'); } },
        turn: { note: 'turn-is-not-a-step', say: function () { return T('Ngồi vào ghế của Chip: bên phải xe là bên nào?', 'Sit in Chip’s seat: which side is right?'); } },
        far: { note: 'count-the-loop', say: function () { return T('Đếm lại số ô tới chỗ rẽ xem sao?', 'Shall we count the tiles to the turn again?'); } },
        endless: { note: 'a-loop-must-end', say: function () { return T('Sau mỗi vòng, xe có gần trạm hơn không?', 'After each turn of the loop, is it any closer?'); } },
        missing: { note: 'plan-backwards', say: function () { return T('Ghé mẫu đá trước, rồi hãy về trạm nhé?', 'Reach the sample first, then the station?'); } },
        idle: { note: 'plan-backwards', say: function () { return T('Ghép tới chỗ rẽ đầu tiên rồi chạy thử xem.', 'Build up to the first corner, then try it.'); } },
    };
    function stuck(why, r) {
        if (!coach) return false; var kind = why === 'rock' || why === 'edge' ? (r.moves < 2 || /[LR]/.test((r.steps[r.steps.length - 2] || {}).k || '') ? 'turn' : 'crash') : why === 'short' || why === 'passed' ? 'far' : why; return coach.miss(kind, SAY[kind] || SAY.crash);
    }
    /** Chip says one thing over the sky; it goes away with a tap, the first change or after a while. */
    var hush = 0;
    function says(text, stay) {
        quiet(); if (coach) coach.hide(); var b = el('button', 'says'), c = A.canvas(92, 92), q = c.getContext('2d'); A.chip(q, 46, 88, 84, Math.PI, 'happy'); b.append(c, el('span', '', text)); b.onclick = quiet; $('slot').textContent = ''; $('slot').appendChild(b); $('top').classList.add('quiet'); hush = setTimeout(quiet, stay || 14000);
    }
    function quiet() { clearTimeout(hush); var s = $('slot').querySelector('.says'); if (s) { s.remove(); $('top').classList.remove('quiet'); } }
    var fade = 0; function toast(p) { var e = $('toast'); clearTimeout(fade); e.hidden = true; void e.offsetWidth; e.textContent = t(p); e.hidden = false; fade = setTimeout(function () { e.hidden = true; }, 3600); }
    /** First idea: a sentence. Second: the way on the board. The commands stay the player's own. */
    function hint() {
        if (R || !ref) return; awake(); rest(); if (hints < 2) hints++; save(); stopHand(); if (hints === 1) says(ref.day !== undefined ? T('Tìm một đoạn đường lặp lại y hệt nhau, rồi cho đoạn đó vào khối “Lặp”.', 'Find a piece of road that repeats exactly, and put that piece in “Repeat”.') : t(X.IDEAS[ref.c][ref.i]));
        else { var p = [{ x: V.lv.start.x, y: V.lv.start.y }]; C.run(V.lv, C.parse(V.lv.sol)).steps.forEach(function (s) { if (s.k === 'F') p.push({ x: s.x, y: s.y }); }); V.way = p; says(T('Đây là đường Chip đi. Bạn ghép lệnh cho đường này nhé!', 'This is the way Chip would go. The commands are up to you!')); }
        buttons();
    }

    // ─── The hand that shows the first drag ───
    function hand() {
        stopHand(); var a = document.querySelector('.pal[data-k=F]'), l = document.querySelector('.lane .list'); if (!a || !l) return; var p = a.getBoundingClientRect(), q = l.getBoundingClientRect(), h = el('div'), n = E.count(); h.id = 'hand';
        h.innerHTML = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M17 24V8.5a3.7 3.7 0 0 1 7.4 0V20l11 2.4c3 .7 4.6 2.8 4.3 5.8l-1.2 9.3c-.5 4-3.4 6.5-7.4 6.5h-6.4c-2.6 0-4.6-.9-6.2-3L10.6 31c-1.3-1.8-.9-3.9.7-5 1.5-1 3.2-.8 4.5.6z" fill="#fff" stroke="#1e1b4b" stroke-width="2.8" stroke-linejoin="round"/></svg>';
        h.style.setProperty('--x0', p.left + p.width / 2 - 20 + 'px'); h.style.setProperty('--y0', p.top + p.height / 2 - 6 + 'px'); h.style.setProperty('--x1', q.left + 26 + n * 54 + 'px'); h.style.setProperty('--y1', q.top + 24 + 'px'); document.body.appendChild(h);
    }
    function stopHand() { var h = $('hand'); if (h) h.remove(); }
    function teach() { if (!ref || ref.c !== 0 || ref.i !== 0 || got(0, 0) || R) return; var n = E.count(); $('bRun').classList.toggle('call', n >= 2); if (n < 2) hand(); else stopHand(); }

    // ─── Screens ───
    var panel = $('panel');
    function clean(cls) { quiet(); if (coach) { coach.hide(); coach.still(); } stopHand(); clearTimeout(timer); $('toast').hidden = true; if (E) { E.end(); E = null; } R = null; panel.className = cls; panel.textContent = ''; panel.scrollTop = 0; }
    /** A level opened from the save becomes a round with the first thing the player does in it. */
    function awake() { if (back) { back = false; inRound = true; G9K.roundStart(); } }
    function leave() { back = false; if (inRound) { inRound = false; G9K.roundEnd(); } }
    function corner(home) { var b = $('bHome'); b.innerHTML = home ? I.more : I.home; b.setAttribute('aria-label', home ? T('Tuỳ chọn', 'Options') : T('Về trang đầu', 'Home')); }
    function bag() { var b = $('bag'); if (!V || !ref) { b.textContent = ''; return; } b.innerHTML = V.lv.samples.map(function (_, k) { return V.got >> k & 1 ? GEM.replace('gem"', 'gem got"') : GEM; }).join(''); b.setAttribute('aria-label', T('Mẫu đá: ', 'Samples: ') + V.lv.samples.length); }
    function tool(id, icon, text, fn) { var b = el('button', 'tool'); b.id = id; b.innerHTML = icon + '<span></span>'; b.lastChild.textContent = text; b.setAttribute('aria-label', text); b.onclick = function () { FX.sound('tap'); fn(); }; return b; }
    function buttons() {
        var run = $('bRun'); if (!run || !E) return; var on = !!R && !R.demo, walk = on && R.once >= 0; run.className = on && !walk ? 'stop' : ''; run.innerHTML = (on && !walk ? I.stop : I.run) + '<span></span>'; run.lastChild.textContent = on && !walk ? T('Dừng', 'Stop') : walk ? T('Tiếp', 'Go on') : T('Chạy', 'Run'); run.disabled = false;
        $('bUndo').disabled = on || !E.canUndo(); $('bClear').disabled = !on && !E.count(); $('bClear').innerHTML = (on ? I.fast : I.clear) + '<span></span>'; var word = on ? T('Nhanh', 'Fast') : T('Xoá', 'Clear'); $('bClear').lastChild.textContent = word; $('bClear').setAttribute('aria-label', word); if (on) $('bClear').setAttribute('aria-pressed', String(fast)); else $('bClear').removeAttribute('aria-pressed'); $('bHint').disabled = on; $('bStep').disabled = on && !walk;
    }
    function open(r, text, was) {
        leave(); clean(''); document.body.classList.remove('home'); corner(false); ref = r; hints = was ? was.h : 0; tries = 0; var lv = r.day !== undefined ? C.make(r.day) : C.LEVELS[r.c][r.i]; $('name').textContent = nameOf(r);
        panel.className = lv.pal.indexOf('A') >= 0 ? 'fnl' : ''; var work = el('div'), tray = el('div'), bar = el('div'); work.id = 'work'; tray.id = 'tray'; bar.id = 'bar'; panel.append(mission(r, lv), work, tray, bar);
        var run = el('button'); run.id = 'bRun'; run.onclick = function () { if (R && R.once < 0) stop(); else start(false); };
        bar.append(tool('bUndo', I.undo, T('Lùi', 'Undo'), function () { E.undo(); }), tool('bClear', I.clear, T('Xoá', 'Clear'), function () { if (R) { fast = !fast; try { localStorage.setItem(FAST, fast ? '1' : '0'); } catch (e) { /* not kept */ } buttons(); } else E.clear(); }), tool('bHint', I.bulb, T('Gợi ý', 'Hint'), hint), tool('bStep', I.step, T('Từng lệnh', 'Step'), function () { start(true); }), run);
        look(lv, placeOf(r), r.day !== undefined ? r.day : r.c * 20 + r.i + 3); V.flag = 0;
        E = B({ panel: panel, work: work, tray: tray, level: lv, start: text || '', best: lv.par, onFull: function () { toast(X.END.full); FX.shake(work); }, onTouch: function () { awake(); quiet(); $('toast').hidden = true; if (V.mood || V.path && V.path.length) rest(); if (coach) { coach.still(); coach.wait('idle', 40, SAY.idle); } }, onChange: function () { save(); buttons(); teach(); } });
        bag(); buttons(); if (was) back = true; else { inRound = true; G9K.roundStart(); } save(); if (coach) coach.wait('idle', 40, SAY.idle); var k = newBlock(r); if (k && !text) says(t(X.NEW[k]), 20000); setTimeout(teach, 350);
    }
    /** On a wide screen there is room to say what the job is. */
    function mission(r, lv) {
        var m = el('div'), c = A.canvas(152, 152), d = el('div'), n = lv.samples.length; m.id = 'mission'; A.chip(c.getContext('2d'), 76, 144, 138, Math.PI * 0.93, ''); d.append(el('h2', '', T('Nhiệm vụ', 'Your job')), el('p', '', (n ? T('Lấy ' + n + ' mẫu đá, rồi dừng xe ở trạm có lá cờ xanh. ', 'Collect ' + n + (n > 1 ? ' samples' : ' sample') + ', then stop at the station with the blue flag. ') : T('Đưa xe tới trạm có lá cờ xanh. ', 'Drive to the station with the blue flag. ')) + T('Càng ít khối càng nhiều sao.', 'Fewer blocks, more stars.'))); m.append(c, d); return m;
    }
    function demo() { if (!V || !document.body.classList.contains('home')) return; V.path = []; R = { steps: C.run(V.lv, C.parse('9(3(F)R2(F)R)')).steps, i: 0, t: 0, once: -1, demo: true }; }
    function home() {
        leave(); clean('home'); document.body.classList.add('home'); corner(true); ref = null; save(); var n = nextUp(), lv = C.map(['>...', '.##.', '....']); lv.goal = { x: -9, y: -9 }; look(lv, placeOf(n), 4); if (still) { V.x = 1; V.y = 2; V.a = Math.PI * 0.8; } else demo();
        var go = button('cta', '', function () { open(n); }), s = el('small', '', nameOf(n)); go.append(document.createTextNode(kept.p ? T('Chơi tiếp', 'Continue') : T('Bắt đầu', 'Start')), s);
        var box = el('div', 'places'); X.PLACES.forEach(function (p, c) { var b = button('place', '', function () { levels(c); }), q = C.LEVELS[c].reduce(function (m, _, i) { return m + got(c, i); }, 0); b.style.backgroundImage = 'url(' + photo(c) + ')'; b.append(el('span', 'got', '★ ' + q + '/' + C.LEVELS[c].length * 3), el('b', '', t(p.name)), el('small', '', t(p.skill))); box.appendChild(b); });
        var two = el('div', 'two'), day = button('plain', T('Việc của ngày', 'Job of the day'), function () { open({ day: today() }); }), d = kept.d && kept.d.n === today(); day.appendChild(el('small', '', d ? '★'.repeat(kept.d.s) + ' · ' + kept.d.b + T(' khối', ' blocks') : T('Mỗi ngày một đường', 'A new road daily'))); var nb = button('plain', T('Sổ lập trình', 'Notebook'), function () { book(); }); nb.appendChild(el('small', '', T('Vì sao xe cần lệnh?', 'Why send commands?'))); two.append(day, nb); panel.append(go, box, two); bag();
    }
    var photos = [];
    function photo(n) { if (!photos[n]) { var lv = C.map(['.']); lv.start = lv.goal = { x: -9, y: -9, d: 0 }; lv.cells = [0]; var cam = new A.Camera(); cam.fit(1, 1, { l: 60, r: 180, t: 78, b: 190 }); photos[n] = A.ground(260, 130, 1.5, cam, lv, n, 9).toDataURL('image/jpeg', 0.82); } return photos[n]; }
    function head(text, sub, fn) { var h = el('div', 'head'), d = el('div'), c = button('round', '', fn); c.innerHTML = I.close; c.setAttribute('aria-label', T('Đóng', 'Close')); d.appendChild(el('h2', '', text)); if (sub) d.appendChild(el('p', '', sub)); h.append(d, c); return h; }
    function levels(c) {
        clean('home'); demo(); panel.appendChild(head(t(X.PLACES[c].name), t(X.PLACES[c].skill), home)); var box = el('div', 'levels'); if (V.n !== c) { look(V.lv, c, 4); demo(); }
        C.LEVELS[c].forEach(function (lv, i) { var b = button('lv', '', function () { open({ c: c, i: i }); }), s = got(c, i), k = el('i'); b.disabled = !isOpen(c, i); b.append(el('b', '', i + 1), el('span', '', t(X.LEVELS[c][i]))); if (s) { k.innerHTML = '<u>' + '★'.repeat(s) + '</u>' + '★'.repeat(3 - s); k.setAttribute('aria-label', s + T(' sao', ' stars')); b.appendChild(k); } box.appendChild(b); }); panel.appendChild(box);
    }
    /** The player's own program, written the way programmers write it. */
    function code(p) {
        var words = { F: 'forward', L: 'turnLeft', R: 'turnRight', A: 'A', o: 'onLight()', b: 'blockedAhead()', l: 'leftIsOpen()', r: 'rightIsOpen()' }, out = [];
        function w(list, pad) { list.forEach(function (n) { if (!n.b) { out.push(pad + '<em>' + words[n.t] + '</em>();'); return; } out.push(pad + (n.t === 'n' ? '<strong>for</strong> (let i = 0; i &lt; ' + n.n + '; i++) {' : n.t === 'u' ? '<strong>while</strong> (!atStation()) {' : '<strong>if</strong> (' + words[n.c] + ') {')); w(n.b, pad + '  '); if (n.t === 'e') { out.push(pad + '} <strong>else</strong> {'); w(n.z, pad + '  '); } out.push(pad + '}'); }); }
        if (p.a.length) { out.push('<strong>function</strong> A() {'); w(p.a, '  '); out.push('}'); } w(p.m, ''); var d = el('details', 'code'), s = el('summary', '', T('Xem bằng JavaScript', 'See it in JavaScript')), pre = el('pre'); pre.innerHTML = out.join('\n'); d.append(s, pre); return d;
    }
    function result(r, n, st, prog) {
        var par = V.lv.par, text = C.write(prog), mood = V.after, more = r.c !== undefined && r.i + 1 < C.LEVELS[r.c].length, last = r.c === C.LEVELS.length - 1 && !more; clean('done'); V.after = mood; ref = r;
        var s = el('div', 'stars'); s.innerHTML = STAR(st > 0) + STAR(st > 1) + STAR(st > 2); s.setAttribute('role', 'img'); s.setAttribute('aria-label', st + T(' sao', ' stars')); var p = el('p', 'sub'); p.append(el('b', '', n + T(' khối', ' blocks')), document.createTextNode(n <= par ? (r.day !== undefined ? T('. Gọn bằng cách của Chip!', '. As short as Chip’s own!') : T('. Không cách nào gọn hơn!', '. Nothing shorter exists!')) + (hints ? T(' Lần sau thử không cần gợi ý nhé.', ' Next time, try it without a hint.') : '') : T('. Có cách chỉ cần ', '. It can be done with ') + par + '.'));
        panel.append(s, el('h2', '', st === 3 ? T('Gọn tuyệt vời!', 'Neat work!') : T('Xe tới trạm rồi!', 'The rover made it!')), p);
        var to = r.day !== undefined ? nextUp() : more ? { c: r.c, i: r.i + 1 } : last ? { day: today() } : { c: r.c + 1, i: Math.max(0, first(r.c + 1)) }; if (to.day !== undefined && r.day !== undefined) to = null;
        var go = button('cta', to ? (to.day !== undefined ? T('Việc của ngày', 'Job of the day') : T('Màn tiếp theo', 'Next level')) : T('Về trang đầu', 'Home'), function () { if (to) open(to); else home(); }); if (to && to.day === undefined) go.appendChild(el('small', '', nameOf(to))); panel.appendChild(go);
        var two = el('div', 'two'); two.append(st < 3 ? button('plain', T('Làm gọn hơn', 'Make it shorter'), function () { open(r, n > par ? text : ''); }) : button('plain', T('Chơi lại', 'Play again'), function () { open(r); }), button('plain', T('Chọn màn', 'Levels'), function () { document.body.classList.add('home'); home(); if (r.c !== undefined) levels(r.c); })); panel.append(two, code(prog));
    }
    function book(tab) {
        var v = $('veil'), b = el('div', 'sheet'), tips = tab === 'tips'; if (coach) coach.hide(); v.textContent = ''; v.hidden = false; b.tabIndex = -1; b.appendChild(head(T('Sổ lập trình', 'Notebook'), '', shut));
        if (coach) { var tabs = el('div', 'tabs'); [['', T('Kiến thức', 'Good to know')], ['tips', T('Chip mách', 'Chip’s tips')]].forEach(function (q) { var k = button('', q[1], function () { book(q[0]); }); k.setAttribute('aria-pressed', String(q[0] === (tab || ''))); tabs.appendChild(k); }); b.appendChild(tabs); }
        if (tips) { coach.list(b); if (!coach.noted().length) b.appendChild(el('p', 'fact', T('Chưa có gì ở đây. Khi Chip mách điều gì, mục đó sẽ nằm ở trang này.', 'Nothing here yet. Whatever Chip tells you will be kept on this page.'))); b.appendChild(coach.toggle('plain')); }
        else { X.BOOK.forEach(function (q) { var f = el('div', 'fact'); f.append(el('h2', '', t(q.head)), el('p', '', t(q.text))); b.appendChild(f); }); b.appendChild(el('p', 'fine', T('Con đường trong game là tưởng tượng. Xe thật đi chậm hơn nhiều và tự tránh đá được.', 'The roads in this game are made up. Real rovers drive much more slowly and can steer around rocks by themselves.'))); }
        v.appendChild(b); b.focus({ preventScroll: true });
    }
    /** The game has no clock to stop, so what other games keep on the pause page is here. */
    function options() {
        var v = $('veil'), b = el('div', 'sheet'); v.textContent = ''; v.hidden = false; b.tabIndex = -1; b.append(head(T('Tuỳ chọn', 'Options'), T('Đang có ', 'You have ') + C.reached(kept) + T(' sao', ' stars') + (kept.r > C.reached(kept) ? T(' · kỷ lục ', ' · record ') + kept.r : ''), shut));
        if (coach) b.appendChild(coach.toggle('plain')); b.appendChild(button('plain', T('Sổ lập trình', 'Notebook'), function () { book(); }));
        if (C.reached(kept)) b.appendChild(button('plain b-restart', T('Chơi lại từ đầu', 'Start over'), sure)); if (G9K.canRestore()) b.appendChild(button('plain b-restore', T('Mở lại bản trước đó', 'Go back to the earlier save'), goBack)); v.appendChild(b); b.focus({ preventScroll: true });
    }
    function sure() {
        var v = $('veil'), b = el('div', 'sheet'); v.textContent = ''; b.tabIndex = -1; b.append(head(T('Chơi lại từ đầu?', 'Start over?'), '', options), el('p', 'fact', T('Sao của mọi màn về 0. Kỷ lục và sổ vẫn còn. Đổi ý thì mở lại bản này được.', 'The stars of every level go back to 0. Your record and notebook stay. You can come back to this save if you change your mind.')),
            button('cta', T('Giữ nguyên', 'Keep my stars'), shut), button('plain x-restart', T('Chơi lại từ đầu', 'Start over'), function () { kept = C.again(kept); save(true); shut(); home(); })); v.appendChild(b); b.focus({ preventScroll: true });
    }
    function goBack() { G9K.restore().then(function (old) { if (!old) return; kept = C.tidy(old); shut(); arrive(); }); }
    /** Straight back into the level that was open; a job of another day is over. */
    function arrive() { var q = C.resume(kept.now); if (q && (q.r.day === undefined || q.r.day === today())) open(q.r, q.t, q); else home(); }
    function shut() { var v = $('veil'); v.hidden = true; v.textContent = ''; }

    // ─── Start ───
    $('bHome').onclick = function () { FX.sound('tap'); if (document.body.classList.contains('home')) options(); else home(); }; FX.soundButton($('soundSlot')); $('title').textContent = document.title = t(X.TITLE); $('veil').addEventListener('click', function (e) { if (e.target === this) shut(); });
    addEventListener('keydown', function (e) {
        if (e.ctrlKey || e.metaKey || e.altKey) return; if (!$('veil').hidden) { if (e.key === 'Escape') shut(); return; } if (!E) return; var k = { ArrowUp: 'F', ArrowLeft: 'L', ArrowRight: 'R' }[e.key], on = document.activeElement && document.activeElement.tagName === 'BUTTON' && document.activeElement.id !== 'bRun';
        if (k) { e.preventDefault(); if (!R) E.add(k); } else if ((e.key === ' ' || e.key === 'Enter') && !on) { e.preventDefault(); $('bRun').click(); } else if (e.key === 'Backspace' || e.key === 'z') { if (!R) E.undo(); } else if (e.key === 's') { if (!$('bStep').disabled) start(true); }
    });
    if (window.ResizeObserver) new ResizeObserver(function () { layout(); if (V) paint(); }).observe(stage); else addEventListener('resize', layout);
    window.CarNow = { open: open, home: home, ref: function () { return ref; }, running: function () { return !!R && !R.demo; }, count: function () { return E ? E.count() : 0; }, text: function () { return E ? E.text() : ''; }, level: function () { return V && V.lv; }, head: function () { return V.cam.at(V.lv.start.x, V.lv.start.y, 1.3)[1]; } };
    arrive(); requestAnimationFrame(frame); G9K.ready();
});
