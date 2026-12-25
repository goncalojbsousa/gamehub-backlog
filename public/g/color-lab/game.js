/** Phòng màu của Chip · màn hình, thao tác, lượt chơi (docs/nghiep-vu/133-phong-mau-cua-chip.md). Luật ở core.js, hình ở art.js, chữ ở locales/. Mã của Game9K. */
(function () {
    'use strict';
    var C = window.ColorCore, A = window.ColorArt, S = window.Sheet, el = S.el, put = S.put, button = S.button, LANG = window.G9K_LANG || 'en', X = null, U = null, coach = null, kept = null;
    var still = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches), INK = [['#e0342c', '#fff'], ['#1f9450', '#fff'], ['#3f66dc', '#fff']], WET = [['#2bb9e6', '#241f3d'], ['#cf3a8a', '#fff'], ['#f3cf2b', '#241f3d']];
    var KEYS = { light: ['red', 'green', 'blue'], ink: ['cyan', 'magenta', 'yellow'] }, TIPS = ['tip-one', 'tip-bright', 'tip-ink'], LATER = ['three-cones', 'red-green-yellow', 'rainbow-continuous', 'color-distance'];
    function $(id) { return document.getElementById(id); }
    function say(k, a, b) { return U[k].replace('{0}', a).replace('{1}', b); }
    function n0(n) { return n.toLocaleString(LANG === 'ar' ? 'ar-u-nu-latn' : LANG === 'hi' ? 'hi-u-nu-latn' : LANG); }
    function today() { return C.dayOf(Date.now()); }

    // ─── Bản lưu ───
    var g = null, set = [0, 0, 0], at = 0, inRound = false, shown = null, began = 0, raf = 0, canvas = $('scene'), ctx = canvas.getContext('2d'), size = { w: 0, h: 0, d: 1 };
    function save() { if (g) kept[g.mode === 'day' ? 'today' : 'now'] = g.done ? null : C.pack(g); G9K.save(kept, { progress: C.reached(kept) }); }
    function learn(id) { if (kept.met.indexOf(id) < 0) kept.met.push(id); G9K.learn(id); }

    // ─── Lượt chơi ───
    function start(mode, seed, rival) {
        var again = kept.seen.indexOf(seed) >= 0; if (!again) kept.seen = kept.seen.concat(seed).slice(-C.SEEN); kept.plays++; g = C.create(mode, seed, rival, again); enter();
    }
    function enter() { S.close(); inRound = true; G9K.roundStart(); $('play').hidden = false; serve(); save(); }
    function leave() { if (inRound) { inRound = false; G9K.roundEnd(); } hush(); }
    function hush() { if (coach) { coach.still(); coach.hide(); coach.good(); } }
    function free() { start('free', Math.floor(Math.random() * C.SEEDS)); }
    function serve() {
        var last = g.pours[g.pours.length - 1]; set = last ? last.mix.slice() : [0, 0, 0]; at = 0; shown = last ? { mix: last.mix } : null; began = -1e9; build(); paint(); resize();
        if (coach && !C.closed(g)) coach.wait('wait', 40, hint(1));
    }
    function hint(i) { return { note: TIPS[i], say: function () { return X.tips[i][1]; } }; }
    function pour() {
        if (!g || S.isOpen() || C.closed(g) || !ready()) return; var before = g.pours[g.pours.length - 1], one = C.pour(g, set); if (!one) return;
        shown = { mix: one.mix }; began = performance.now(); save(); paint(); draw(); FX.sound('drop');
        var mine = g, count = g.pours.length; setTimeout(function () {
            if (g !== mine || g.pours.length !== count || $('play').hidden) return; var b = $('got').getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2;
            if (one.right) { FX.sound(count === 1 ? 'win' : 'good'); FX.burst(x, y, '#ffc52e', 20); FX.float(x, y, '+' + one.mark.pts, '#ffffff', 28); hush(); }
            else if (one.mark) { FX.sound('bad'); hush(); }
            else { FX.sound('tap'); FX.shake($('got')); if (coach) { var moved = before ? before.mix.filter(function (n, i) { return n !== one.mix[i]; }).length : 0; if (!coach.miss('mix', hint(moved > 1 ? 0 : C.target(g).part === 'ink' ? 2 : 1))) coach.wait('wait', 40, hint(1)); } }
        }, still ? 0 : 620);
    }
    /** Pha lại y như một lần đã pha thì chỉ tốn lượt, nên nút Pha nghỉ. */
    function ready() { return set.some(function (n) { return n > 0; }) && !g.pours.some(function (p) { return p.mix.join() === set.join(); }); }
    function onward() {
        if (!g || !C.closed(g) || S.isOpen()) return; C.next(g); if (g.done) return finish(); save();
        if (g.i === C.COUNT / 2 && (kept.met.indexOf('ink-takes-away') < 0 || kept.met.indexOf('prism-spread') < 0)) { serve(); bridge(function () { S.close(); }); } else serve();
    }
    function finish() {
        var best = kept.best, record = !g.replay && g.sum > best; inRound = false; if (g.replay) G9K.roundEnd(); else G9K.roundEnd(g.sum); hush();
        if (!g.replay) { kept.best = Math.max(best, g.sum); if (g.mode === 'day') kept.day = { n: g.seed, score: g.sum, over: true }; }
        var fact = LATER.filter(function (n) { return kept.met.indexOf(n) < 0; })[0]; if (fact) learn(fact); save(); FX.sound('win'); if (record) FX.confetti(); result(record, best, fact);
    }

    // ─── Bảng điều khiển ───
    function build() {
        var part = C.target(g).part, box = $('rows'), tone = part === 'light' ? INK : WET; box.textContent = ''; KEYS[part].forEach(function (k, i) {
            var row = el('div', 'row'), name = el('div', 'name'), words = el('div', '', U[k]); name.innerHTML = A.markSvg(i, tone[i][0]); row.setAttribute('role', 'group'); row.setAttribute('aria-label', U[k]); row.style.setProperty('--c', tone[i][0]); row.style.setProperty('--t', tone[i][1]); put(row, put(name, words)); words.appendChild(el('small'));
            for (var n = 0; n <= C.MAX; n++) (function (n) { var b = el('button', 'seg', String(n)); b.type = 'button'; b.setAttribute('aria-label', U[k] + ', ' + say(part === 'light' ? 'level' : 'drops', n)); b.onclick = function () { choose(i, n); }; row.appendChild(b); })(n); box.appendChild(row);
        });
    }
    function choose(i, n) { if (!g || C.closed(g)) return; n = Math.max(0, Math.min(C.MAX, n)); at = i; if (set[i] !== n) { set[i] = n; FX.sound('tap'); if (coach) coach.still(); } paint(); }
    function paint() {
        if (!g) return; var t = C.target(g), closed = C.closed(g), last = g.pours[g.pours.length - 1], part = t.part, word = kept.words;
        $('score').textContent = n0(g.sum); $('step').textContent = U[part] + ' · ' + say('step', g.i + 1); $('want').style.background = C.css(part, t.mix); var got = $('got'); got.className = 'half' + (last ? '' : ' empty'); got.style.background = last ? C.css(part, last.mix) : ''; got.firstChild.textContent = last ? U.yours : U.none; $('want').firstChild.textContent = U.target;
        var w = $('words'); w.hidden = !word; if (word) w.textContent = KEYS[part].map(function (k, i) { return U[k] + ': ' + U[t.mix[i] < 2 ? 'little' : t.mix[i] < 4 ? 'some' : 'lots']; }).join(' · ');
        $('meter').className = 'meter' + (last && last.right ? ' ok' : ''); $('fill').style.width = (last ? last.match : 0) + '%'; $('near').textContent = last ? (last.right ? '✓ ' : '') + say('match', last.match) : U.goal;
        var dots = $('dots'); dots.textContent = ''; dots.setAttribute('role', 'img'); dots.setAttribute('aria-label', say('left', C.TRIES - g.pours.length)); for (var i = 0; i < C.TRIES; i++) { var d = el('i', g.pours[i] ? 'on' : ''); if (g.pours[i]) d.style.background = C.css(part, g.pours[i].mix); dots.appendChild(d); }
        [].forEach.call($('rows').children, function (row, i) {
            row.classList.toggle('at', paint.keys === true && i === at); var tag = row.querySelector('small'), side = last && last.side[i]; tag.className = !word || !last ? '' : side ? 'off' : 'fits'; tag.textContent = word && last ? (side < 0 ? '▲ ' + U.less : side > 0 ? '▼ ' + U.more : '✓ ' + U.enough) : '';
            [].forEach.call(row.querySelectorAll('.seg'), function (b, n) { b.classList.toggle('on', n > 0 && n <= set[i]); b.setAttribute('aria-pressed', String(n === set[i])); });
        });
        $('rows').hidden = $('bPour').hidden = closed; $('bPour').disabled = !ready(); $('bPour').textContent = U.pour; $('tip').textContent = closed || g.pours.length || kept.plays > 3 || g.i % 4 ? '' : U[part === 'light' ? 'tipLight' : 'tipInk']; $('verdict').hidden = !closed;
        if (closed) { var m = g.marks[g.i]; $('verdict').className = 'verdict' + (m.tries ? ' good' : ''); $('grade').textContent = m.tries ? U.right + ' +' + m.pts : U.recipe + (m.pts ? ' · +' + m.pts : ''); $('recipe').textContent = recipe(t); $('bNext').textContent = g.i + 1 < C.COUNT ? U.next : U.result; }
    }
    function recipe(t) { return KEYS[t.part].map(function (k, i) { return U[k] + ' ' + t.mix[i]; }).join(' · '); }

    // ─── Cảnh ───
    function resize() { var f = $('field'), d = Math.min(2, window.devicePixelRatio || 1), w = f.clientWidth, h = f.clientHeight; if (w !== size.w || h !== size.h || d !== size.d) { size = { w: w, h: h, d: d }; canvas.width = Math.round(w * d); canvas.height = Math.round(h * d); } draw(); }
    addEventListener('resize', resize);
    function draw() { if (!raf) raf = requestAnimationFrame(frame); }
    function frame(now) {
        raf = 0; ctx.setTransform(size.d, 0, 0, size.d, 0, 0); ctx.fillStyle = '#1d1a3a'; ctx.fillRect(0, 0, size.w, size.h); if (!g || g.done) { A.scene(ctx, 'light', [5, 5, 5], 0, 0, size.w, size.h, 1); return; }
        var p = still ? 1 : Math.min(1, (now - began) / 700), part = C.target(g).part, v = $('view').getBoundingClientRect(), f = $('field').getBoundingClientRect(), wide = size.w > size.h, top = wide && part === 'light' ? 0 : v.top - f.top, bottom = v.bottom - f.top + (wide ? 0 : 26); if (part === 'ink') { ctx.fillStyle = '#e4dfef'; ctx.fillRect(0, 0, size.w, size.h); }
        A.scene(ctx, part, shown ? shown.mix : [0, 0, 0], v.left - f.left, top, v.width, bottom - top, p); if (p < 1) draw();
    }
    if (window.ResizeObserver) new ResizeObserver(function () { draw(); }).observe($('view'));

    // ─── Trang ───
    function page(cls, title, back) { var b = S.open(cls); if (title) { S.head(b, title, back); b.querySelector('.head .round').setAttribute('aria-label', U.close); } return b; }
    function drawing(cls, fn) { var d = el('div', cls), k = el('canvas'); d.appendChild(k); requestAnimationFrame(function () { var w = d.clientWidth, h = d.clientHeight, s = Math.min(2, window.devicePixelRatio || 1); if (!w || !h) return; k.width = w * s; k.height = h * s; var q = k.getContext('2d'); q.scale(s, s); fn(q, w, h); }); return d; }
    function wordSwitch() { var b = button('switch', '', function () { kept.words = !kept.words; b.setAttribute('aria-pressed', String(kept.words)); save(); paint(); }); b.id = 'bWords'; put(b, el('span', '', U.words), el('i')); b.setAttribute('aria-pressed', String(kept.words)); return b; }
    function home() {
        leave(); g = null; $('play').hidden = true; resize(); var b = page('home'), pic = drawing('pic', function (c, w, h) { A.scene(c, 'light', [5, 5, 5], 0, 0, w, h, 1); }), face = el('img'); face.src = 'chip.svg'; face.alt = ''; put(b, put(pic, face), el('h1', '', U.title), el('p', 'sub', U.sub));
        var go = button('cta', kept.now ? U.resume : U.start, function () { if (kept.now) { g = C.resume(kept.now, today()); enter(); } else free(); }); go.id = 'bStart'; if (kept.best) go.appendChild(el('small', '', say('best', n0(kept.best)))); b.appendChild(go); if (kept.now) b.appendChild(button('plain wide b-new', U.again, free));
        var day = button('plain', U.day, function () { if (kept.today && (g = C.resume(kept.today, today()))) enter(); else start('day', today()); }); day.id = 'bDay'; if (kept.day.n === today() && kept.day.over) day.appendChild(el('small', '', say('today', n0(kept.day.score))));
        var two = put(el('div', 'two'), day, button('plain b-code', U.enter, enterCode)); put(two, button('plain b-book', U.book, function () { book(home); }), button('plain b-options', U.options, options)); put(b, two, wordSwitch());
    }
    function options() {
        var b = page('home', U.options, home); if (coach) { var h = coach.toggle('plain wide b-help'), flip = h.onclick, label = function () { h.textContent = coach.on() ? U.helpOn : U.helpOff; }; h.onclick = function () { flip(); label(); }; label(); b.appendChild(h); }
        b.appendChild(button('plain wide b-restart', U.restart, function () { var q = page('home', U.restart, options); put(q, el('p', 'sub', U.sure), button('cta b-no', U.no, options), button('plain wide b-yes', U.yes, function () { var fresh = C.clean({ best: kept.best, words: kept.words, seen: kept.seen, day: kept.day }, today()); kept = fresh; G9K.save(kept, { restart: true }); home(); })); }));
        if (G9K.canRestore()) b.appendChild(button('plain wide b-restore', U.back, function () { G9K.restore().then(function (o) { if (o) { kept = C.clean(o, today()); home(); } }); }));
    }
    function bridge(then) {
        learn('ink-takes-away'); save(); var b = page('home'); function side(part, k) { return put(el('div'), drawing('show', function (c, w, h) { A.pair(c, part, w, h); }), el('p', '', U[k])); }
        put(b, el('h1', '', U.same), put(el('div', 'both'), side('light', 'lampPair'), side('ink', 'inkPair')), el('p', 'sub', U.sameText), button('cta b-bridge', U.prism, function () { learn('prism-spread'); save(); var p = page('home'); put(p, el('h1', '', U.prism), drawing('show tall', A.prism), el('p', 'sub', U.prismText), button('cta b-bridge', U.resume, then)); }), button('plain wide b-skip', U.skip, then));
    }
    function result(record, best, fact) {
        var r = g, b = page('end'), marks = el('div', 'marks'); r.marks.forEach(function (m, i) { var d = el('div'), c = el('i'); c.style.background = C.css(r.list[i].part, r.list[i].mix); put(d, c, document.createTextNode(m.pts)); marks.appendChild(d); });
        put(b, el('h1', '', record ? U.record : U.done), el('b', 'big', n0(r.sum)), el('p', 'sub', U.of + (best && !record ? ' · ' + say('best', n0(best)) : '')), marks); if (r.rival) b.appendChild(el('p', 'sub', r.sum > r.rival ? say('ahead', n0(r.rival)) : say('behind', n0(r.rival)))); if (r.replay) b.appendChild(el('p', 'sub b-replay', U.noScore));
        if (fact) { var n = X.notes[C.NOTES.indexOf(fact)]; put(b, put(el('div', 'fact'), el('h2', '', n[0]), el('p', '', n[1]))); }
        var back = function () { g = r; result(record, best, fact); }; put(b, button('cta b-again', U.again, free), put(el('div', 'two'), button('plain b-share', U.challenge, function () { share(r, back); }), button('plain b-book', U.book, function () { book(back); })), button('plain wide b-home', U.home, home));
    }
    function share(r, back) {
        var code = C.code(r.seed, r.sum), b = page('home', U.challenge, back), line = say('line', n0(r.sum), code), c; put(b, el('p', 'sub', U.sendCode), el('b', 'code', code)); c = button('cta b-copy', U.copy, function () {
            function ok() { c.textContent = U.copied; } function byHand() { var a = el('textarea'); a.value = line; a.style.cssText = 'position:fixed;opacity:0'; b.appendChild(a); a.select(); try { if (document.execCommand('copy')) ok(); } catch (e) { /* còn mã trên màn hình để chép tay */ } a.remove(); }
            if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(line).then(ok, byHand); else byHand();
        }); b.appendChild(c);
    }
    function enterCode() {
        var b = page('home', U.enter, home), i = el('input', 'code'), bad = el('p', 'bad'); i.maxLength = 12; i.autocapitalize = 'characters'; i.autocomplete = 'off'; i.spellcheck = false; i.setAttribute('aria-label', U.enter); bad.setAttribute('role', 'alert');
        function go() { var d = C.decode(i.value); if (d) start('code', d.seed, d.score); else { bad.textContent = U.badCode; FX.sound('bad'); FX.shake(i); } } i.onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); go(); } }; put(b, el('p', 'sub', U.codeHelp), i, bad, button('cta b-play', U.play, go));
    }
    function book(back) {
        var b = page('home', U.book, back), art = { 'ink-takes-away': function (c, w, h) { A.pair(c, 'ink', w, h); }, 'red-green-yellow': function (c, w, h) { A.scene(c, 'light', [5, 5, 0], 0, 0, w, h, 1); }, 'prism-spread': A.prism };
        C.NOTES.forEach(function (id, i) { var met = kept.met.indexOf(id) >= 0, f = el('div', 'fact' + (met ? '' : ' shut')); if (met && art[id]) f.appendChild(drawing('show', art[id])); put(f, el('h2', '', X.notes[i][0]), el('p', '', met ? X.notes[i][1] : U.locked)); f.setAttribute('data-page', id); b.appendChild(f); }); if (coach) coach.list(b);
    }

    // ─── Bàn phím: lên xuống chọn hàng, trái phải đổi mức, Enter pha ───
    addEventListener('keydown', function (e) {
        if (!g || g.done || S.isOpen() || e.ctrlKey || e.metaKey || e.altKey) return; var k = e.key, on = document.activeElement, press = on && on.tagName === 'BUTTON' && !on.classList.contains('seg');
        if (k === 'Enter' && !press) { e.preventDefault(); if (e.repeat) return; if (C.closed(g)) onward(); else pour(); return; } if (C.closed(g)) return;
        var row = { ArrowUp: -1, ArrowDown: 1 }[k], step = { ArrowLeft: -1, ArrowRight: 1 }[k]; if (!row && !step) return; e.preventDefault(); paint.keys = true; if (row) { at = (at + row + 3) % 3; paint(); } else choose(at, set[at] + step * (document.documentElement.dir === 'rtl' ? -1 : 1));
    });
    addEventListener('pointerdown', function () { paint.keys = false; });

    // ─── Mở game: tải chữ của ngôn ngữ đang dùng rồi tới bản lưu ───
    function words(code, then) { var e = document.createElement('script'); e.src = 'locales/' + code + '.js'; e.onload = then; e.onerror = function () { if (code !== 'en') { LANG = 'en'; words('en', then); } }; document.head.appendChild(e); }
    window.ColorText = function (t) { X = t; U = t.ui; };
    words(LANG, function () {
        document.documentElement.lang = LANG; document.documentElement.dir = LANG === 'ar' ? 'rtl' : 'ltr'; document.title = U.title; $('bHome').innerHTML = S.ICON.home; $('bHome').setAttribute('aria-label', U.home); $('bHome').onclick = function () { FX.sound('tap'); home(); }; $('bPour').onclick = pour; $('bNext').onclick = function () { FX.sound('tap'); onward(); }; FX.soundButton($('soundSlot'));
        var tips = {}; TIPS.forEach(function (id, i) { tips[id] = { title: [X.tips[i][0], X.tips[i][0]], text: [X.tips[i][1], X.tips[i][1]] }; });
        coach = window.ChipCoach ? ChipCoach({ game: 'color-lab', notes: tips, slot: $('slot'), quiet: function () { return !inRound || S.isOpen() || !g || C.closed(g); }, onShow: function () { var x = document.querySelector('.g9kh-x'); if (x) x.setAttribute('aria-label', U.hintShut); draw(); }, onHide: draw }) : null;
        G9K.load({ progress: C.reached, show: C.label, round: ['now', 'today'] }).then(function (o) { kept = C.clean(o, today()); home(); G9K.ready(); window.ColorNow = { state: function () { return g; }, kept: function () { return kept; }, words: function () { return X; } }; });
    });
})();
