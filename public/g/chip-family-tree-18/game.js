/** Screens of "Chip tập gọi tên gia phả 18 đời": the tree, the dock with Chip, rounds, notebook. docs/nghiep-vu/119-chip-family-tree-18.md */
(function () {
    'use strict';
    var C = FamilyCore, D = FamilyGens, A = FamilyArt, doc = document, $ = function (id) { return doc.getElementById(id); };
    var say = FamilyText.make(G9K_LANG);
    // The shared parts (chip-coach.js, fx.js) speak through T(vi, en): here they get this player's language too.
    window.T = function (vi, en) { return FamilyText.TEXT[en] ? say(en) : G9K_LANG === 'vi' ? vi : en; };
    doc.documentElement.lang = G9K_LANG;
    var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    var field = $('field'), tree = $('tree'), wood = $('wood'), nodes = $('nodes'), talk = $('talk'), veil = $('veil');
    var kept = C.clean(null), g = null, inRound = false, busy = false, screen = 'home', view = { lo: -9, hi: 9 }, picked = 3, flown = 0;

    function el(tag, cls, text) { var e = doc.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; if (tag === 'button') e.type = 'button'; return e; }
    /** Words of the player's language: they may run right to left while the tree does not. */
    function words(tag, cls, text) { var e = el(tag, cls, text); e.dir = 'auto'; return e; }
    function button(cls, text, fn, id) { var b = words('button', cls, text); if (id) b.id = id; b.onclick = fn; return b; }
    function step(n) { return (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n); }
    function chip(text, cls) { var s = el('div', 'says'), i = el('img'); i.src = 'chip.svg'; i.alt = ''; i.width = i.height = 52; s.appendChild(i); var p = words('p', cls || '', text); p.setAttribute('role', 'status'); s.appendChild(p); return s; }
    function put() { talk.textContent = ''; $('dock').scrollTop = 0; for (var i = 0; i < arguments.length; i++) if (arguments[i]) talk.appendChild(arguments[i]); }
    function row() { var r = el('div', 'row'); for (var i = 0; i < arguments.length; i++) if (arguments[i]) r.appendChild(arguments[i]); return r; }
    function stars(n) { var s = el('span', 'stars'); s.setAttribute('role', 'img'); s.setAttribute('aria-label', n + '/3'); for (var i = 0; i < 3; i++) { var x = el('i'); x.innerHTML = A.star(i < n); s.appendChild(x); } return s; }
    function save(o) { G9K.save(kept, o || { progress: C.reached(kept) }); }

    var coach = ChipCoach({ game: 'chip-family-tree-18', notes: GameNotes.tips, slot: $('coach'), quiet: function () { return !veil.hidden || !g || busy; },
        onShow: function () { field.classList.add('coached'); }, onHide: function () { field.classList.remove('coached'); }, onBook: function () { book(true); } });
    var HINTS = { up: ['count-up', 'hUp'], down: ['count-down', 'hDown'], side: ['above-or-below', 'hSide'], walk: ['walk-the-tree', 'hWalk'] };
    /** What went wrong: the wrong half of the tree, a slip in the walk, or the order above or below. */
    function kindOf(q, n) { return q.kind !== 'place' ? 'walk' : q.at * n < 0 && q.form === 'hv' ? 'side' : q.at > 0 ? 'up' : 'down'; }
    function hint(kind) { return { note: HINTS[kind][0], say: function () { return say(HINTS[kind][1]); } }; }

    // ─── The tree ───────────────────────────────────────────────────────────
    /** state(n): 'lit' shows the name, 'dark' only the step. */
    function draw(lo, hi, state, cls) {
        view = { lo: lo, hi: hi, state: state };
        field.className = 'field ' + cls;
        nodes.textContent = '';
        for (var n = hi; n >= lo; n--) nodes.appendChild(n ? lamp(n) : self());
        fit();
    }
    function self() { var s = el('div', 'self'), i = el('img'); i.src = 'chip.svg'; i.alt = ''; s.appendChild(i); s.appendChild(words('span', '', say('you'))); s.dataset.n = 0; return s; }
    function lamp(n) {
        var b = el('button', 'lamp'); b.dataset.n = n;
        b.onclick = function () { touch(n, b); };
        paint(b, n); return b;
    }
    function paint(b, n) {
        var lit = view.state(n), gen = D.of(n), left = Math.abs(n) % 2 === 1;
        b.className = 'lamp ' + (left ? 'l' : 'r') + (lit ? ' lit' : '');
        b.innerHTML = '<span class="ic">' + A.lantern(lit) + '</span><span class="at">' + step(n) + '</span>';
        if (lit) {
            var nm = el('span', 'nm', (gen.short || gen.hv) + ' '), sm = el('small', '', gen.day ? gen.day.join(', ') : gen.han);
            nm.lang = 'vi'; if (!gen.day) { sm.className = 'han'; sm.lang = 'zh-Hant'; }
            nm.appendChild(sm); b.appendChild(nm);
        }
        b.setAttribute('aria-label', step(n) + (lit ? ' ' + gen.hv + ' ' + gen.han : ''));
    }
    function node(n) { return nodes.querySelector('[data-n="' + n + '"]'); }
    function repaint(n) { var b = node(n); if (b) { paint(b, n); return b; } }
    /** Lanterns left and right of the trunk in turn, so each is thumb-high even with nineteen steps on a phone. */
    function fit() {
        var w = tree.clientWidth, h = tree.clientHeight, count = view.hi - view.lo + 1; if (!w || !h || !nodes.firstChild) return; // measured before the save has answered
        var wide = field.clientWidth > w + 2, over = field.classList.contains('idle') && !field.classList.contains('study') ? 58 : 62, foot = 26;
        if (wide && h > 520) { over = Math.max(over, 66); foot = 34; }
        var pitch = Math.max(25, Math.min(80, (h - over - foot) / count)), total = Math.max(h, Math.ceil(over + foot + pitch * count));
        var top = over + (total - over - foot - pitch * count) / 2, cx = w / 2, big = Math.max(0.9, Math.min(1.7, Math.min(w / 390, h / 560)));
        var gap = Math.max(33, 34 * big), wid = Math.min(cx - gap - 8, 320), tall = Math.max(44, Math.min(86, pitch * 2 - 6)), spots = [], me = 0;
        wood.style.height = total + 'px';
        for (var n = view.hi, i = 0; n >= view.lo; n--, i++) {
            var y = top + pitch * (i + 0.5), e = node(n), left = Math.abs(n) % 2 === 1;
            if (!n) { me = y; var s = Math.min(74, Math.max(52, 50 * big)); e.style.cssText = 'left:' + (cx - s / 2) + 'px;top:' + (y - s / 2) + 'px;width:' + s + 'px;height:' + s + 'px'; continue; }
            e.style.cssText = 'width:' + wid + 'px;height:' + tall + 'px;top:' + (y - tall / 2) + 'px;left:' + (left ? cx - gap - wid : cx + gap) + 'px';
            spots.push({ x: left ? cx - gap : cx + gap, y: y, side: left ? -1 : 1 });
        }
        $('scene').innerHTML = A.scene(w, total, cx, me, spots, big);
    }
    function reveal(n) {
        var b = node(n); if (!b) return;
        var y = b.offsetTop + b.offsetHeight / 2, h = tree.clientHeight;
        if (wood.offsetHeight > h + 2 && (y < tree.scrollTop + 80 || y > tree.scrollTop + h - 50)) tree.scrollTo({ top: y - h / 2, behavior: calm ? 'auto' : 'smooth' });
    }
    function touch(n, b) {
        if (screen === 'study' || screen === 'look') { FX.sound('tap'); picked = n; return study(); }
        if (screen === 'play' && g.q && g.q.kind === 'place' && !g.told && !b.classList.contains('lit')) answer(n, b);
    }

    // ─── Home ───────────────────────────────────────────────────────────────
    function home() {
        leave(); screen = 'home'; g = null; coach.good(); coach.hide();
        draw(-3, 5, function (n) { return kept.met.indexOf(n) >= 0 || Math.abs(n) <= 2; }, 'idle still home');
        var at = C.stageOf(kept), grid = el('div', 'stages');
        for (var i = 0; i < C.STAGES.length; i++) (function (i) {
            var b = button('stage' + (i === at ? ' now' : ''), say('s' + (i + 1)), function () { look(i); });
            b.setAttribute('aria-label', say('stage', i + 1) + ': ' + say('s' + (i + 1)));
            b.disabled = !C.open(kept, i); b.appendChild(stars(kept.stars[i])); grid.appendChild(b);
        })(i);
        var go = button('cta', say('practice'), function () { look(at); }, 'bGo'); go.appendChild(words('small', '', say('stage', at + 1) + ' · ' + say('s' + (at + 1))));
        var up = button('plain', say('climb'), climb, 'bClimb'); up.appendChild(words('small', '', kept.best ? say('best', kept.best) : say('rule')));
        var opt = el('button', 'round'); opt.id = 'bOptions'; opt.textContent = '⚙'; opt.setAttribute('aria-label', say('options')); opt.onclick = options;
        var h = words('h1', 'name', say('title'));
        put(h, words('p', 'line', say('tagline')), go, grid, row(button('plain', say('study'), openStudy, 'bStudy'), up, opt), words('p', 'line both', say('both')));
        fit();
    }

    // ─── Study: every name on the tree ──────────────────────────────────────
    function openStudy() { screen = 'study'; FX.sound('tap'); picked = 3; draw(-9, 9, function () { return true; }, 'idle still study'); study(); }
    /** Before a stage: its part of the tree with all lamps on, for as long as the player likes. */
    function look(i) {
        FX.sound('tap'); screen = 'look'; var s = C.STAGES[i]; g = null; picked = null; look.at = i;
        draw(s.lo, s.hi, function () { return true; }, 'still look'); bar(say('stage', i + 1) + ' · ' + say('s' + (i + 1)));
        study(); if (s.hi - s.lo > 12) reveal(3);
    }
    function detail(n) {
        var gen = D.of(n), f = el('div', 'fact'), b = el('b', '', gen.hv), h = el('span', 'han', gen.han); b.lang = 'vi'; h.lang = 'zh-Hant'; h.style.display = 'inline';
        f.appendChild(b); f.appendChild(h); f.appendChild(words('span', '', say((n > 0 ? 'above' : 'below') + (Math.abs(n) === 1 ? 1 : ''), Math.abs(n))));
        f.appendChild(words('span', '', !gen.day ? say('rare') : gen.north ? gen.north + ' (' + say('north') + '), ' + gen.south + ' (' + say('south') + ')' : say('daily', gen.day.join(', ')) + (n === -4 ? '. ' + say('chut') : '')));
        return f;
    }
    function people(n) { return n > 0 ? [['#2b2a66', '#7a4a86'], ['#c8413a', '#2b2a66'], ['#7a4a86', '#c98a1f']][n % 3] : [['#23775a', '#e0843e'], ['#e0843e', '#7a4a86'], ['#3f8fae', '#23775a']][-n % 3]; }
    function study() {
        Array.prototype.forEach.call(nodes.querySelectorAll('.sel'), function (e) { e.classList.remove('sel'); });
        var looking = screen === 'look', card = null;
        if (picked) {
            node(picked).classList.add('sel'); reveal(picked); met(picked);
            card = el('div', 'card'); var who = el('div', 'who'), c = people(picked); who.innerHTML = A.pair(c[0], c[1]); card.appendChild(who); card.appendChild(detail(picked));
        }
        var walk = function (d) { return function () { var n = (picked || 0) + d; if (!n) n += d; if (n > view.hi || n < view.lo) return; FX.sound('tap'); picked = n; study(); var b = $(d > 0 ? 'bUp' : 'bDown'); if (b && !b.disabled) b.focus({ preventScroll: true }); }; };
        var up = el('button', 'round'), down = el('button', 'round'); up.id = 'bUp'; down.id = 'bDown'; up.textContent = '▲'; down.textContent = '▼'; up.setAttribute('aria-label', say('upper')); down.setAttribute('aria-label', say('under'));
        up.onclick = walk(1); down.onclick = walk(-1); up.disabled = picked === view.hi; down.disabled = picked === view.lo;
        var go = looking ? button('cta', say('dark'), function () { start({ mode: 'stage', n: look.at }); }, 'bDark') : button('cta', say('practice'), function () { look(C.stageOf(kept)); }, 'bDark');
        put(card || chip(say('look')), card ? null : words('p', 'line', say('me')), row(up, go, down));
    }
    function met(n) { if (kept.met.indexOf(n) < 0) { kept.met.push(n); save(); } G9K.learn(D.id(n)); }

    // ─── A round ────────────────────────────────────────────────────────────
    function bar(text) { $('where').textContent = text; $('where').dir = 'auto'; $('lamps').textContent = ''; $('score').textContent = ''; }
    function status() {
        var climbing = g.ref.mode === 'climb', box = $('lamps'); bar(climbing ? say('climb') : say('stage', g.ref.n + 1));
        if (climbing) { box.setAttribute('role', 'img'); box.setAttribute('aria-label', say('lamps', g.lamps)); for (var i = 0; i < C.LAMPS; i++) { var x = el('i'); x.innerHTML = A.lantern(i < g.lamps); box.appendChild(x); } }
        else { box.removeAttribute('role'); box.removeAttribute('aria-label'); box.appendChild(el('span', 'dots', Math.min(g.total, g.done + 1) + ' / ' + g.total)); }
        $('score').textContent = g.score.toLocaleString(G9K_LANG);
    }
    function start(ref, seed) {
        leave(); g = C.create(ref, seed || Math.floor(Math.random() * 4294967295) + 1); screen = 'play'; coach.good(); coach.hide();
        inRound = true; G9K.roundStart(); FX.sound('tap');
        draw(g.lo, g.hi, function (n) { return g.lit.indexOf(n) >= 0; }, 'play' + (ref.mode === 'climb' ? ' climbing' : ''));
        question();
    }
    function climb() { start({ mode: 'climb' }); }
    /** Left before the end: the round closes without a score. */
    function leave() { if (inRound) { inRound = false; G9K.roundEnd(); } }
    function label(q) {
        var t = el('div', 'tag', q.name), gen = D.of(q.at), note = '';
        t.lang = q.form === 'han' ? 'zh-Hant' : 'vi';
        if (q.form === 'north' || q.form === 'south') note = say(q.form);
        // Chút and chít trade places in some books: the old name says which one is meant.
        else if (q.form === 'day' && q.at < -3) note = gen.hv;
        if (note) t.appendChild(words('small', '', note));
        return t;
    }
    function question(note) {
        var q = g.q, place = q.kind === 'place'; busy = false; status();
        field.classList.toggle('ask', !place); field.classList.toggle('still', !place);
        Array.prototype.forEach.call(nodes.querySelectorAll('.miss, .sel, .new'), function (e) { e.classList.remove('miss', 'sel', 'new'); });
        if (place) put(chip(note || say('hang')), label(q));
        else {
            var box = el('div', 'choices');
            q.options.forEach(function (n, i) { var b = el('button', '', q.names[i]); b.lang = 'vi'; b.dataset.n = n; b.onclick = function () { if (!b.classList.contains('off')) answer(n, b); }; box.appendChild(b); });
            put(chip(say(q.kind, q.name)), box);
        }
        if (place && wood.offsetHeight > tree.clientHeight + 2) reveal(q.at > 0 ? Math.min(5, g.hi) : Math.max(-5, g.lo));
        coach.wait(place ? (q.at > 0 ? 'up' : 'down') : 'walk', 30, hint(place ? (q.at > 0 ? 'up' : 'down') : 'walk'));
    }
    function centre(e) { var b = e.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; }
    function answer(n, b) {
        if (busy || !g || g.told) return;
        var q = g.q, kind = kindOf(q, n), r = C.answer(g, n); if (!r) return;
        coach.still();
        if (r.ok) { coach.good(kind); tell(r, q, b); return; }
        FX.sound('bad'); FX.shake(b);
        if (r.again) {
            b.classList.add(q.kind === 'place' ? 'miss' : 'off');
            var p = talk.querySelector('.says p'); p.className = 'no'; p.textContent = q.kind === 'place' ? say(r.side > 0 ? 'higher' : 'lower') : say(q.kind, q.name);
            coach.miss(kind, hint(kind)); return;
        }
        tell(r, q, b); coach.miss(kind, hint(kind));
    }
    /** The name goes to its lantern, which lights up; then its facts and one button. */
    function tell(r, q, from) {
        busy = true; var target = node(r.at), tag = talk.querySelector('.tag'), climbing = g.ref.mode === 'climb', mine = ++flown;
        if (target) reveal(r.at);
        var land = function () {
            if (mine !== flown || screen !== 'play') return;
            var b = repaint(r.at); if (b) { b.classList.add('new'); var c = centre(b); FX.burst(c[0], c[1], r.ok ? '#ffc94d' : '#ffb3a0', r.ok ? 16 : 6); if (r.points) FX.float(c[0], c[1] - 18, '+' + r.points, '#ffd884', 26); }
            FX.sound(r.ok ? 'good' : 'drop'); busy = false;
        };
        met(r.at); status();
        var go = button('cta', say('next'), next, 'bNext');
        if (tag && target && !calm && tag.animate) {
            var a = tag.getBoundingClientRect(), z = centre(target), t = tag.cloneNode(true); t.classList.add('fly');
            t.style.left = a.left + 'px'; t.style.top = a.top + 'px'; t.style.width = a.width + 'px'; doc.body.appendChild(t);
            t.animate([{ transform: 'none' }, { transform: 'translate(' + (z[0] - a.left - a.width / 2) + 'px,' + (z[1] - a.top - a.height / 2) + 'px) scale(.5)', opacity: 0.85 }], { duration: 380, easing: 'cubic-bezier(.4,0,.3,1)' }).onfinish = function () { t.remove(); land(); };
        } else land();
        put(chip(r.ok ? say('right') : climbing ? say('here') + ' ' + say('lamps', g.lamps) : say('here'), r.ok ? 'ok' : ''), detail(r.at), go);
        go.focus({ preventScroll: true });
    }
    function next() {
        if (!g || !g.told) return;
        FX.sound('tap'); coach.hide(); flown++; busy = false;
        var last = g.q.at, what = C.next(g); if (g.over) { if (!node(last).classList.contains('lit')) repaint(last); return finish(); }
        if (what === 'fresh') { FX.confetti(); FX.sound('win'); draw(g.lo, g.hi, view.state, 'play climbing'); return question(say('fresh', g.done / C.TREE + 1)); }
        repaint(last); question();
    }
    function finish() {
        var climbing = g.ref.mode === 'climb', won = climbing ? g.lamps > 0 : true, n = C.stars(g), best = climbing && g.score > kept.best, i = g.ref.n, ref = g.ref;
        screen = 'end'; kept.plays++; if (climbing) kept.best = Math.max(kept.best, g.score); else kept.stars[i] = Math.max(kept.stars[i], n);
        save(); inRound = false; G9K.roundEnd(g.score); status(); field.classList.remove('ask'); field.classList.add('still');
        var box = el('div', 'big'); box.appendChild(words('h2', '', say(climbing ? (won ? 'top' : 'out') : 'done')));
        if (!climbing) box.appendChild(stars(n));
        var sum = el('div', 'sum', g.score.toLocaleString(G9K_LANG)); sum.setAttribute('aria-label', say('points') + ' ' + g.score); box.appendChild(sum);
        if (best) box.appendChild(words('span', 'rec', say('record'))); else if (climbing && kept.best) box.appendChild(words('p', 'line', say('best', kept.best.toLocaleString(G9K_LANG))));
        var again = function () { start(ref); }, more = !climbing && i < C.STAGES.length - 1, big = more ? button('cta', say('onward'), function () { look(i + 1); }, 'bMore') : climbing ? button('cta', say('retry'), again, 'bMore') : button('cta', say('climb'), climb, 'bMore');
        put(box, big, row(climbing ? null : button('plain', say('retry'), again, 'bAgain'), button('plain', say('home'), home, 'bBack')));
        if (won || best) { FX.confetti(); FX.sound('win'); } else FX.sound('lose');
        big.focus({ preventScroll: true });
    }

    // ─── Notebook and options ───────────────────────────────────────────────
    var back = null;
    function sheet(title) {
        if (veil.hidden) back = doc.activeElement;
        veil.textContent = ''; var s = el('div', 'sheet'), h = el('div', 'head'), x = el('button', 'round', '✕'); x.id = 'bClose'; x.setAttribute('aria-label', say('close')); x.onclick = shut;
        h.appendChild(words('h2', '', title)); h.appendChild(x); s.appendChild(h); veil.appendChild(s); veil.hidden = false; veil.setAttribute('aria-label', title); x.focus({ preventScroll: true }); return s;
    }
    function shut() { veil.hidden = true; veil.textContent = ''; if (back && back.isConnected) back.focus({ preventScroll: true }); }
    function book(tipsFirst) {
        var s = sheet(say('book')), at = G9K_LANG === 'vi' ? 0 : 1, any = false;
        var tips = function () { if (!coach.noted().length) return; any = true; s.appendChild(words('h3', '', say('tips'))); coach.list(s); };
        if (tipsFirst) tips();
        C.clean(kept).met.forEach(function (n) { any = true; var o = GameNotes.found[D.id(n)], e = el('div', 'entry'); e.dataset.note = D.id(n); e.appendChild(el('b', '', o.title[at])); e.appendChild(el('p', '', o.text[at])); s.appendChild(e); });
        if (!tipsFirst) tips();
        if (!any) s.appendChild(words('p', 'line', say('empty')));
    }
    function options() {
        var s = sheet(say('options')); s.appendChild(button('plain', say('book'), function () { book(false); }, 'bBook')); s.appendChild(coach.toggle('plain'));
        if (C.starsOf(kept)) s.appendChild(button('plain b-restart', say('restart'), function () {
            var q = sheet(say('restart')); q.appendChild(words('p', 'line', say('sure')));
            q.appendChild(row(button('plain', say('no'), shut), button('cta x-restart', say('restart'), function () { kept = C.restart(kept); save({ restart: true, progress: C.reached(kept) }); shut(); home(); })));
        }));
        if (G9K.canRestore()) s.appendChild(button('plain b-restore', say('restore'), function () { G9K.restore().then(function (o) { if (o) kept = C.clean(o); shut(); home(); }); }));
    }

    // ─── Keys: arrows walk along the tree, 1 to 4 choose an answer, Escape goes back. ───
    doc.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') { if (!veil.hidden) shut(); else if (screen !== 'home') home(); return; }
        if (!veil.hidden || screen === 'home') return;
        if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
            var on = doc.activeElement && doc.activeElement.classList.contains('lamp') ? Number(doc.activeElement.dataset.n) : 0, d = e.key === 'ArrowUp' ? 1 : -1, n = on + d; if (!n) n += d;
            var b = node(n); e.preventDefault(); if (b) { b.focus({ preventScroll: true }); reveal(n); if (screen === 'study' || screen === 'look') b.click(); }
        } else if (/^[1-4]$/.test(e.key)) { var o = talk.querySelectorAll('.choices button')[e.key - 1]; if (o) o.click(); }
    });
    $('bHome').innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 11.500 12 5l8 6.500M6.500 10.500V19h11v-8.500"/></svg>';
    $('bHome').setAttribute('aria-label', say('home')); $('bHome').onclick = home;
    FX.soundButton($('soundSlot')); doc.title = say('title');
    if (window.ResizeObserver) new ResizeObserver(function () { fit(); }).observe(tree); addEventListener('resize', fit);

    G9K.load({ progress: C.reached, show: C.label }).then(function (o) { kept = C.clean(o); home(); G9K.ready(); });
    /** For the tests and the pictures. */
    window.FamilyNow = { state: function () { return g; }, kept: function () { return kept; }, start: start, look: look, home: home, book: book, nudge: function () { var q = g.q, k = q.kind === 'place' ? (q.at > 0 ? 'up' : 'down') : 'walk'; coach.wait(k, 0, hint(k)); coach.step(60); }, screen: function () { return screen; } };
})();
