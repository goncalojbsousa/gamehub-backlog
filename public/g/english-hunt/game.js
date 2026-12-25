/** Chip Tìm Đồ Bằng Tiếng Anh · screens, taps, saving and rounds (docs/nghiep-vu/111-chip-tim-do-tieng-anh.md). Game9K's own code. */
// The player's save comes first (G9K.load, docs/nghiep-vu/100-ban-luu-toan-cuc.md): stars, words and tips on any machine.
G9K.load({ old: 'g9k_english_hunt_v1', progress: HuntCore.reached, show: HuntCore.label }).then(function (saved) {
    'use strict';
    var C = HuntCore, D = HuntScenes, S = HuntStage, A = HuntArt, X = HuntText, N = GameNotes, V = HuntSpeech, WAIT = 1250;
    function $(id) { return document.getElementById(id); }
    function tx(p) { return T(p[0], p[1]); }
    function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
    function button(cls, text, fn) { var b = el('button', cls, text); b.type = 'button'; b.onclick = function () { fn(b); }; return b; }
    function put(p) { for (var i = 1; i < arguments.length; i++) p.appendChild(arguments[i]); return p; }
    function ico(d) { return '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">' + d + '</svg>'; }
    function name(b, text) { b.setAttribute('aria-label', text); b.title = text; }
    var HOME = ico('<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>'), CLOSE = ico('<path d="M6 6l12 12M18 6L6 18"/>'), SAY = ico('<path d="M4 9.500v5h3.500L12 19V5L7.500 9.500z" fill="currentColor"/><path d="M15.500 9a4.200 4.200 0 0 1 0 6M18.300 6.200a8.200 8.200 0 0 1 0 11.600"/>'), LENS = ico('<circle cx="10.500" cy="10.500" r="6"/><path d="M15 15l5 5"/>'), LOCK = ico('<path d="M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3"/>');
    var STAR = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 4l6 13 14 1.600-10.500 9.600 3 14L24 35l-12.500 7.200 3-14L4 18.600 18 17z" fill="FILL" stroke="#2b2350" stroke-width="3" stroke-linejoin="round"/></svg>';

    // ─── One object holds everything that is kept ────────────────────────────
    var state = C.clean(saved);
    function keep(restart) { G9K.save(state, { restart: restart === true }); }
    /** Pages of the study notebook the player already has; saying one again is harmless. */
    function tell() { Object.keys(state.tips).forEach(function (id) { if (N.tips[id]) G9K.learn(id); }); D.SCENES.forEach(function (s) { C.halves(s).forEach(function (half, i) { if (half.every(function (w) { return state.met[w]; })) G9K.learn('words-' + s.id + '-' + (i + 1)); }); }); }

    // ─── The picture ─────────────────────────────────────────────────────────
    var g = null, list = [], view = null, nodes = {}, timer = 0, idle = 0, box = $('scene'), veil = $('veil');
    /** The picture is as large as fits between the bars; its wall, sky and floor run on to the edges of the screen. */
    function fit() {
        if (!g) return;
        var W = innerWidth, H = innerHeight, side = H <= 460 && W >= 500, low = document.querySelector('.low').offsetHeight + 10, a = side ? { x: 220, y: 4, w: W - 224, h: H - 8 } : { x: 0, y: 60, w: W, h: H - 60 - low };
        var again = false, form = Math.min(a.w / 800, a.h / 1000) > Math.min(a.w / 1500, a.h / 840) ? 'p' : 'l', z = D.SIZE[form], k = Math.min(a.w / z[0], a.h / z[1]), extra = form === 'p' ? Math.max(0, Math.min(300, Math.round((a.h / k - z[1]) / 20) * 20)) : 0;
        if (!view || view.form !== form || view.g !== g || Math.abs(view.extra - extra) > 60 || a.h / k < z[1] + view.extra) {
            box.innerHTML = S.svg(g.scene, g.at, form, true, extra); list = S.things(g.scene, g.at, form, extra); nodes = {};
            [].forEach.call(box.querySelectorAll('[data-id]'), function (e) { var id = e.getAttribute('data-id'), w = C.wordAt(g.scene, id); nodes[id] = e; if (!w) return; e.setAttribute('role', 'button'); e.setAttribute('tabindex', '0'); e.setAttribute('aria-label', nameOf(id).vi); });
            box.firstChild.removeAttribute('aria-hidden'); again = true;
        } else extra = view.extra;
        view = { form: form, g: g, k: k, extra: extra, x: a.x + (a.w - z[0] * k) / 2, y: a.y + (a.h - (z[1] + extra) * k) / 2 };
        box.firstChild.setAttribute('viewBox', [-view.x / k, -view.y / k, W / k, H / k].map(function (n) { return n.toFixed(2); }).join(' ')); light(); if (again && g.tries >= 3 && !g.busy) glow();
    }
    function spot(id) { var t = list.filter(function (q) { return q.id === id; })[0]; return { x: view.x + t.x * view.k, y: view.y + (t.y - t.h / 2) * view.k, top: view.y + (t.y - t.h) * view.k, bottom: view.y + t.y * view.k, r: Math.max(t.w, t.h) * view.k / 2 }; }
    /** A point where a tap means this thing (used by tests and pictures). */
    function where(id) { var p = spot(id), t = list.filter(function (q) { return q.id === id; })[0], best = null, far = 1e9; for (var i = 1; i < 12; i++) for (var j = 1; j < 12; j++) { var x = t.x + (i / 12 - 0.5) * t.w, y = t.y - t.h * j / 12, h = S.hit(list, x, y, 24 / view.k, now().ok), d = Math.abs(i - 6) + Math.abs(j - 6); if (h && h.id === id && d < far) { far = d; best = { x: view.x + x * view.k, y: view.y + y * view.k }; } } return best || p; }
    function move(id, cls) { var e = nodes[id] && nodes[id].querySelector('.it'); if (!e) return; e.classList.remove('pop', 'not'); void e.getBoundingClientRect(); e.classList.add(cls); }
    function clearMarks() { [].forEach.call(box.querySelectorAll('.glow, .pop, .not'), function (e) { e.classList.remove('glow', 'pop', 'not'); }); }

    /** How a thing is called: "a blue cup" when the picture has such a phrase, else its word; with the place of its sound. */
    function nameOf(id) {
        var s = g.scene, i, w = C.wordAt(s, id);
        for (i = 0; i < s.phrases.length; i++) if (s.phrases[i][2] === id) return { en: s.phrases[i][0], vi: s.phrases[i][1], kind: 'phrases', n: i };
        return w ? { en: D.WORDS[w][0], vi: D.WORDS[w][2], kind: 'words', n: s.words.indexOf(w) } : null;
    }
    function tag(id, title, line, cls) {
        var t = el('div', 'tag ' + (cls || '')), b = el('b', '', title); b.lang = 'en'; put(t, b, el('span', '', T(line, ''))); $('labels').textContent = ''; $('labels').appendChild(t);
        var p = spot(id), w = t.offsetWidth, h = t.offsetHeight, y = p.top - h - 8; if (y < 62) y = Math.min(p.bottom + 8, innerHeight - h - 8);
        t.style.transform = 'translate(' + Math.round(Math.max(6, Math.min(innerWidth - w - 6, p.x - w / 2))) + 'px,' + Math.round(y) + 'px)';
    }

    // ─── Chip helps when stuck (../chip-coach.js): above the card, and the picture moves up to make room ─
    var coach = ChipCoach({ game: 'english-hunt', notes: N.tips, slot: $('coach'), quiet: function () { return !g || g.over || g.busy || !veil.hidden; }, onShow: function () { room(true); }, onHide: function () { room(false); }, onBook: function () { book('tips'); } });
    function room(on) { document.querySelector('.low').classList.toggle('coached', on); fit(); }
    function idea(t) { var id = N.tipFor(t); return { note: id, say: function () { if (!state.tips[id]) { state.tips[id] = 1; keep(); } return tx(X.SAYS[id]); } }; }

    // ─── A round ─────────────────────────────────────────────────────────────
    function play(o) {
        clearTimeout(timer); V.stop(); closePage();
        if (g && !g.over) G9K.roundEnd();
        g = o.day ? C.daily(o.day) : C.round(o.id, o.stage, o.seed || Math.floor(Math.random() * 1e9), state.met);
        g.i = 0; g.sum = 0; g.first = 0; g.marks = []; g.fresh = 0; g.over = false; g.ears = state.ears && V.can(); V.ready(g.scene.id); G9K.roundStart(); view = null; ask();
    }
    function now() { return g.tasks[g.i]; }
    function ask() {
        g.tries = 0; g.hint = false; g.busy = false; g.shown = !(g.ears && FX.soundOn()); g.at0 = performance.now(); clearMarks(); $('labels').textContent = ''; $('mask').hidden = true; card(true); fit(); speak(true);
        coach.wait(N.tipFor(now()), 20, idea(now()));
    }
    function card(fresh) {
        var t = now(), b = $('word'), w = D.WORDS[t.word], n = t.text.length; $('score').textContent = num(g.sum);
        b.className = 'word' + (g.shown ? n > 22 ? ' long' : n > 8 ? ' mid' : '' : ' ears') + (fresh ? ' in' : ''); document.querySelector('.ask').classList.toggle('tall', g.shown && (n > 22 || /\S{7}/.test(t.text))); $('text').lang = g.shown ? 'en' : document.documentElement.lang; $('text').textContent = g.shown ? t.text : tx(X.LISTEN); $('sub').textContent = !g.shown ? tx(X.SHOW) : t.kind === 'words' ? w[1] : '';
        $('sub').hidden = !$('sub').textContent; $('dots').textContent = ''; g.tasks.forEach(function (_, i) { $('dots').appendChild(el('i', g.marks[i] || (i === g.i ? 'now' : ''))); });
        clearTimeout(idle); $('bHint').classList.remove('call'); idle = setTimeout(function () { if (g && !g.over && !g.hint) $('bHint').classList.add('call'); }, 12000);
    }
    function speak(first) {
        var t = now(), mine = g, at = g.i; $('bSay').classList.add('on');
        return V.say(g.scene.id, t.kind, t.n).then(function (ok) { $('bSay').classList.remove('on'); if (mine === g && at === g.i && !g.over && !ok && first && !FX.soundOn() && !g.shown) { g.shown = true; card(); } return ok; });
    }
    function tap(x, y) { if (!g || g.over || g.busy) return; var t = S.hit(list, (x - view.x) / view.k, (y - view.y) / view.k, 24 / view.k, now().ok); if (t) choose(t.id); }
    function choose(id) {
        if (!g || g.over || g.busy) return;
        var t = now(), n = nameOf(id), p = spot(id);
        coach.still();
        if (t.ok.indexOf(id) >= 0) return right(id, t, p);
        if (!n) return move(id, 'not'); // a shelf or a cupboard has no word here: nothing is counted
        g.tries++; move(id, 'not'); FX.sound('bad'); mood('no'); tag(id, n.en, n.vi);
        coach.miss(N.tipFor(t), idea(t)); if (g.tries >= 3) glow();
        var mine = g, at = g.i, tries = g.tries;
        V.say(g.scene.id, n.kind, n.n).then(function (ok) { if (ok && mine === g && at === g.i && tries === g.tries && !g.busy && !g.over) setTimeout(function () { if (mine === g && at === g.i && tries === g.tries && !g.busy && !g.over && veil.hidden) speak(); }, 250); });
    }
    function right(id, t, p) {
        g.busy = true; g.tries++; clearTimeout(idle); clearMarks(); $('mask').hidden = true; coach.good();
        var got = C.points({ tries: g.tries, hint: g.hint, sec: (performance.now() - g.at0) / 1000, ears: g.ears && !g.shown }), clear = g.tries === 1 && !g.hint;
        g.sum += got; if (clear) g.first++; g.marks[g.i] = clear ? 'b' : 'a';
        if (!g.shown) { g.shown = true; }
        card(); clearTimeout(idle); move(id, 'pop'); mood('yes'); FX.sound('good'); FX.burst(p.x, p.y, '#ffd34d', 14); FX.burst(p.x, p.y, '#ff8fa3', 8); tag(id, t.text, t.vi, 'yes'); FX.float(p.x, p.bottom, '+' + got, '#ffd34d', 28); met(t.word);
        timer = setTimeout(function () { if (g.i + 1 < g.tasks.length) { g.i++; ask(); } else finish(); }, t.kind === 'words' ? WAIT : WAIT + 500);
    }
    function met(w) {
        if (state.met[w]) return; state.met[w] = 1; g.fresh++; keep();
        C.halves(g.scene).forEach(function (half, i) { if (half.indexOf(w) >= 0 && half.every(function (q) { return state.met[q]; })) G9K.learn('words-' + g.scene.id + '-' + (i + 1)); });
    }
    function mood(k) { var c = $('chip'); c.classList.remove('yes', 'no'); void c.offsetWidth; c.classList.add(k); }
    function glow() { now().ok.forEach(function (id) { var e = nodes[id] && nodes[id].querySelector('.it'); if (e) e.classList.add('glow'); }); }
    /** A round light on the part of the picture where it is, never exactly in the middle. */
    function light() {
        var m = $('mask'); if (!g || !g.hint || g.busy) { m.hidden = true; return; }
        var p = spot(now().ok[0]), r = Math.max(p.r * 1.7, Math.min(innerWidth, innerHeight) * 0.2), a = g.i * 2.4, x = p.x + Math.cos(a) * r * 0.3, y = p.y + Math.sin(a) * r * 0.3;
        m.style.background = 'radial-gradient(circle at ' + x.toFixed(0) + 'px ' + y.toFixed(0) + 'px, rgba(43,35,80,0) ' + r.toFixed(0) + 'px, rgba(43,35,80,.62) ' + (r + 26).toFixed(0) + 'px)'; m.hidden = false;
    }
    function hint() { if (!g || g.over || g.busy) return; $('bHint').classList.remove('call'); FX.sound('tap'); if (g.hint) glow(); g.hint = true; light(); speak(); }
    function finish() {
        g.over = true; coach.still(); coach.hide(); $('labels').textContent = ''; var n = C.stars(g.first, g.tasks.length), day = g.stage < 0;
        if (day) { state.dayBest = state.day === g.day ? Math.max(state.dayBest, g.sum) : g.sum; state.day = g.day; } else state.stars[g.scene.id][g.stage] = Math.max(state.stars[g.scene.id][g.stage], n);
        keep(); G9K.roundEnd(g.sum); FX.sound('win'); if (n === 3) FX.confetti(); result(n, day);
    }
    /** Leaving early closes the round without a score. */
    function home() { clearTimeout(timer); clearTimeout(idle); V.stop(); coach.still(); coach.hide(); if (g && !g.over) { g.over = true; G9K.roundEnd(); } front(); }

    // ─── Pages ───────────────────────────────────────────────────────────────
    function closePage() { veil.hidden = true; veil.textContent = ''; document.body.classList.remove('still'); }
    function page(cls, inner) { veil.className = cls; veil.textContent = ''; veil.hidden = false; veil.scrollTop = 0; document.body.classList.add('still'); var b = el('div', inner); b.tabIndex = -1; veil.appendChild(b); b.focus({ preventScroll: true }); return b; }
    function head(b, text, fn) { var c = button('round', '', function () { FX.sound('tap'); fn(); }); c.innerHTML = CLOSE; name(c, tx(X.CLOSE)); put(b, put(el('div', 'head'), el('h1', '', text), c)); }
    var shots = {};
    function shot(s) { return shots[s.id] || (shots[s.id] = 'data:image/svg+xml,' + encodeURIComponent(S.svg(s, s.at, 'l'))); }
    function starsText(n) { var s = document.createDocumentFragment(); if (n) s.appendChild(el('u', '', '★★★'.slice(0, n))); s.appendChild(document.createTextNode('★★★'.slice(n))); return s; }
    function front() {
        var b = page('home', 'front'), to = C.next(state), begun = Object.keys(state.met).length > 0, today = C.dayOf(Date.now()), s = D.scene(to.id), hero = el('div', 'hero'), img = el('img'), words = el('div');
        img.src = 'chip.svg'; img.alt = 'Chip'; put(words, el('h1', '', tx(X.TITLE)), el('p', '', tx(X.LEAD)));
        var go = button('cta', tx(begun ? X.GO_ON : X.PLAY), function () { FX.sound('tap'); play(to); }); go.appendChild(el('small', '', tx(s.name) + ' · ' + tx(X.STAGE_FULL[to.stage]))); put(b, put(hero, img, words, go));
        var grid = el('div', 'scenes');
        D.SCENES.forEach(function (c) {
            var k = el('div', 'card'), pic = button('shot', '', function () { FX.sound('tap'); play(C.next(state, c.id)); }), im = el('img'), steps = el('div', 'steps'); im.src = shot(c); im.alt = ''; put(pic, im, el('b', '', tx(c.name)));
            X.STAGE.forEach(function (st, i) { var q = button('step', tx(st), function () { FX.sound('tap'); play({ id: c.id, stage: i }); }), open = C.isOpen(state, c.id, i), n = state.stars[c.id][i], m = el('i'); if (open) put(m, starsText(n)); else { m.innerHTML = LOCK; q.disabled = true; } m.setAttribute('aria-hidden', 'true'); q.setAttribute('aria-label', tx(c.name) + ', ' + tx(X.STAGE_FULL[i]) + (open ? ', ' + n + '/3 ★' : ', ' + tx(X.LOCKED))); put(q, m); put(steps, q); });
            put(grid, put(k, pic, steps));
        });
        put(b, grid);
        var more = el('div', 'more'), day = button('plain', tx(X.DAY), function () { FX.sound('tap'); play({ day: today }); }), bk = button('plain', tx(X.BOOK), function () { FX.sound('tap'); book(); }), ears = button('plain', tx(X.EARS), function () { state.ears = !state.ears; keep(); paint(); if (state.ears) FX.sound('good'); else FX.sound('tap'); }), note = el('small');
        put(day, el('small', '', state.day === today ? tx(X.DAY_DONE) + num(state.dayBest) : tx(X.DAY_NEW))); put(bk, el('small', '', Object.keys(state.met).length + '/' + total() + tx(X.BOOK_COUNT))); put(ears, note); function paint() { note.textContent = tx(state.ears ? X.EARS_ON : X.EARS_OFF); ears.setAttribute('aria-pressed', String(state.ears)); } paint();
        put(b, put(more, day, bk, ears));
        var far = C.reached(state) > 0; if (far || G9K.canRestore()) { var quiet = el('div', 'quiet'); if (far) put(quiet, button('thin b-restart', tx(X.OVER), sure)); if (G9K.canRestore()) put(quiet, button('thin b-restore', tx(X.BACK), function () { FX.sound('tap'); G9K.restore().then(function (old) { if (old) state = C.clean(old); front(); }); })); put(b, quiet); }
    }
    function sure() {
        FX.sound('tap'); var b = page('', 'sheet'); head(b, tx(X.OVER), front);
        put(b, el('p', 'sub', tx(X.OVER_ASK)), put(el('div', 'two'), button('plain', tx(X.KEEP), function () { FX.sound('tap'); front(); }), button('plain b-sure', tx(X.OVER), function () { FX.sound('drop'); state = C.again(state); keep(true); front(); })));
    }
    function total() { return D.SCENES.reduce(function (n, s) { return n + s.words.length; }, 0); }
    function picture(w) { var x = D.WORDS[w]; return A.one(x[3], x[4]); }
    /** One word: its picture, spelling, sounds and meaning; a tap says it. */
    function item(scene, kind, n, w, text, vi, miss) {
        var b = button('item' + (miss ? ' miss' : ''), '', function () { if (miss) return; b.classList.add('on'); V.say(scene.id, kind, n).then(function () { b.classList.remove('on'); }); }), s = el('span'), e = el('b', '', miss ? '· · ·' : text), art = null;
        if (kind !== 'words' && scene.items[scene[kind][n][2]]) { art = scene.items[scene[kind][n][2]]; art = A.one(art[0], art[1]); } b.innerHTML = art || picture(w); if (miss) b.disabled = true; else e.lang = 'en'; put(s, e); if (miss) put(s, el('span', '', tx(X.NOT_YET))); else { if (kind === 'words') { var p = el('span', '', D.WORDS[w][1]); p.lang = 'en-fonipa'; put(s, p); } if (T(1, 0)) put(s, el('span', '', vi)); } put(b, s); return b;
    }
    function result(n, day) {
        var b = page('', 'sheet'), st = el('div', 'stars'), i, scene = g.scene; for (i = 1; i <= 3; i++) st.innerHTML += STAR.replace('FILL', i <= n ? '#ffc52e' : '#e9e3d6'); st.setAttribute('role', 'img'); st.setAttribute('aria-label', n + '/3 ★');
        var big = el('span', 'big', num(g.sum)); put(big, el('small', '', tx(X.POINTS))); put(b, st, el('h1', '', tx(X.DONE[n - 1])), big, el('p', 'sub', g.first + '/' + g.tasks.length + ' ' + tx(X.FIRST)));
        var to = day ? C.next(state) : null; if (!day) { to = C.next(state, scene.id); if (state.stars[to.id][to.stage]) to = C.next(state); }
        var go = button('cta', tx(X.GO_ON), function () { FX.sound('tap'); play(to); }); go.classList.add('go-on'); go.appendChild(el('small', '', tx(D.scene(to.id).name) + ' · ' + tx(X.STAGE_FULL[to.stage]))); put(b, go);
        put(b, put(el('div', 'two'), button('plain', tx(X.AGAIN), function () { FX.sound('tap'); play(day ? { day: g.day } : { id: scene.id, stage: g.stage }); }), button('plain', tx(X.HOME), function () { FX.sound('tap'); front(); })));
        var l = el('div', 'list' + (g.stage === 2 || day ? ' wide' : '')); g.tasks.forEach(function (t) { put(l, item(scene, t.kind, t.n, t.word, t.text, t.vi)); }); put(b, l); b.classList.add('result');
        var mine = g; Chip(function () { return mine === g && !veil.hidden && b.parentNode; }, 'result', { el: chipAt(b, go), score: g.sum, key: day ? 'day' : scene.id + g.stage });
    }
    function chipAt(b, before) { var d = el('div'); b.insertBefore(d, before); return d; }
    function book(tab) {
        var back = g && !g.over ? function () { closePage(); } : front, b = page('', 'sheet'), body = el('div'), tabs = el('div', 'tabs'), at = tab || (g ? g.scene.id : 'kitchen'), all = D.SCENES.map(function (s) { return [s.id, tx(s.name)]; }).concat([['tips', tx(X.TIPS)]]);
        V.stop(); head(b, tx(X.BOOK), back); tabs.setAttribute('role', 'tablist'); all.forEach(function (d) { var t = button('', d[1], function () { at = d[0]; FX.sound('tap'); draw(); }); t.setAttribute('role', 'tab'); put(tabs, t); }); put(b, tabs, body);
        function draw() {
            [].forEach.call(tabs.children, function (t, i) { t.setAttribute('aria-selected', String(all[i][0] === at)); if (all[i][0] === at && tabs.scrollWidth > tabs.clientWidth) tabs.scrollLeft = t.offsetLeft - tabs.offsetLeft - 60; }); body.textContent = '';
            if (at === 'tips') { var had = Object.keys(N.tips).filter(function (id) { return state.tips[id]; }); had.forEach(function (id) { put(body, put(el('div', 'entry'), el('b', '', tx(N.tips[id].title)), el('p', '', tx(N.tips[id].text)))); }); if (!had.length) put(body, el('p', 'sub', tx(X.TIPS_NONE))); put(body, put(el('div', 'two'), coach.toggle('plain'))); return; }
            var s = D.scene(at), l = el('div', 'list'); V.ready(at); s.words.forEach(function (w, i) { put(l, item(s, 'words', i, w, D.WORDS[w][0], D.WORDS[w][2], !state.met[w])); }); put(body, l, el('p', 'fine', tx(X.VOICE)));
        }
        draw();
    }

    // ─── Hands ───────────────────────────────────────────────────────────────
    var down = null; box.addEventListener('pointerdown', function (e) { down = { x: e.clientX, y: e.clientY, id: e.pointerId }; }); box.addEventListener('pointerup', function (e) { if (down && down.id === e.pointerId && Math.abs(e.clientX - down.x) < 24 && Math.abs(e.clientY - down.y) < 24) tap(e.clientX, e.clientY); down = null; });
    box.addEventListener('keydown', function (e) { if (e.key !== 'Enter' && e.key !== ' ') return; var n = e.target.closest && e.target.closest('[data-id]'); if (n) { e.preventDefault(); if (!e.repeat) choose(n.getAttribute('data-id')); } });
    $('bHome').innerHTML = HOME; name($('bHome'), tx(X.HOME)); $('bHome').onclick = function () { FX.sound('tap'); home(); }; $('bSay').innerHTML = SAY; name($('bSay'), tx(X.SAY)); $('bSay').onclick = function () { if (g && !g.over && !g.busy) speak(); }; $('bHint').innerHTML = LENS; name($('bHint'), tx(X.HINT)); $('bHint').onclick = hint;
    $('word').onclick = function () { if (!g || g.over || g.busy) return; if (!g.shown) { g.shown = true; card(); fit(); } speak(); };
    var mute = FX.soundButton($('soundSlot')), was = mute.onclick; mute.onclick = function () { was.call(mute); if (!FX.soundOn()) { V.stop(); if (g && !g.over && !g.busy && !g.shown) { g.shown = true; card(); } } else if (g && !g.over && !g.busy) speak(); };
    addEventListener('keydown', function (e) { if (e.ctrlKey || e.metaKey || e.altKey) return; if (e.key === 'Escape' && !veil.hidden) { var c = veil.querySelector('.head .round'); if (c) c.click(); return; } if (!veil.hidden || !g || g.over) return; if (e.key === 'r' || e.key === 'l') speak(); else if (e.key === 'h') hint(); });
    addEventListener('resize', fit); document.addEventListener('visibilitychange', function () { document.body.classList.toggle('still', document.hidden || !veil.hidden); if (document.hidden && g && !g.over) g.hid = performance.now(); else if (g && g.hid) { g.at0 += performance.now() - g.hid; g.hid = 0; } });
    document.title = tx(X.TITLE); window.HuntNow = { game: function () { return g; }, spot: spot, where: where, show: function (t) { g.tasks[g.i] = t; g.shown = true; card(); fit(); }, play: play, state: function () { return state; }, book: book, front: front };
    tell(); front(); G9K.ready();
});
