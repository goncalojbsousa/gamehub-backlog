/** Chip Đoán Con Gì · screens, asking, naming, rounds, notebook (docs/nghiep-vu/99-chia-phan-va-doan-con-gi.md). Game9K's own code. */
(function () {
    'use strict';
    var P = GuessCore, X = GuessText, A = GuessArt, S = Sheet, el = S.el, put = S.put, button = S.button, KEY = 'g9k_animal_guess_v1', WIN = 3;
    var still = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches), WAIT = still ? 500 : 1150;
    function $(id) { return document.getElementById(id); }
    function tx(p) { return T(p[0], p[1]); }
    function id(i) { return P.ANIMALS[i].id; }
    function name(i) { return tx(X.WHO[id(i)][0]); }
    function pic(k, cls) { var d = el('div', cls); d.innerHTML = A.svg(k); return d; }

    var kept = S.read(KEY); kept = { best: Math.max(0, kept.best | 0), plays: Math.max(0, kept.plays | 0), met: (Array.isArray(kept.met) ? kept.met : []).filter(function (k, i, l) { return X.WHO[k] && l.indexOf(k) === i; }) };
    function save() { S.keep(KEY, kept); }

    // ─── The round ───
    var g = null, s = null, inRound = false, busy = false, timer = 0, tiles = [];
    function play(duel, seed) {
        leave(); S.close(); var rnd = P.random(seed || 1 + Math.floor(Math.random() * 1e9)); g = { duel: duel, rnd: rnd, list: P.secrets(rnd, duel ? null : kept.met), i: -1, sum: 0, marks: [], wins: [0, 0], who: 0 };
        kept.plays++; save(); inRound = true; G9K.together(duel === true); G9K.roundStart(); $('play').hidden = false; $('play').classList.toggle('duel', duel); next();
    }
    function next() { g.i++; if (duelOver() || g.i >= P.GAMES) return finish(); s = P.create(g.list[g.i], g.rnd); if (g.duel) g.who = g.i % 2; S.close(); busy = false; build(); paint(); say(); }
    function duelOver() { return g.duel && Math.max(g.wins[0], g.wins[1]) >= WIN; }
    function build() { var b = $('grid'); b.textContent = ''; tiles = P.ANIMALS.map(function (a, i) { var t = button('tile', '', function () { tap(i); }); t.innerHTML = A.svg(a.id); t.appendChild(el('span', '', name(i))); t.dataset.a = a.id; b.appendChild(t); return t; }); }
    function paint() {
        var n = P.count(s.left); tiles.forEach(function (t, i) { var on = s.left >> i & 1; t.classList.toggle('out', !on); t.classList.toggle('last', !!on && n === 1); t.setAttribute('aria-label', name(i) + (on ? '' : T(', đã loại', ', ruled out'))); });
        if (g.duel) { $('score').textContent = g.wins[0] + ' : ' + g.wins[1]; $('step').textContent = T('Lượt bạn ', 'Player ') + (g.who + 1); $('play').classList.toggle('second', g.who === 1); } else { $('score').textContent = num(g.sum); $('step').textContent = T('Con thứ ', 'Animal ') + (g.i + 1) + '/' + P.GAMES; }
        var box = $('asks'); box.textContent = ''; if (n > 1) s.choices.forEach(function (q) { var b = button('ask', tx(X.ASK[q].q), function () { ask(q); }); b.dataset.q = q; b.disabled = busy; box.appendChild(b); });
    }
    /** What Chip says now. html is built only from our own words. */
    function say(html) {
        var n = P.count(s.left); if (html) { $('say').innerHTML = html; return; }
        $('say').innerHTML = (n === 1 ? T('Chỉ còn một con! <br>Chạm vào nó để gọi tên.', 'Only one left! <br>Tap it to name it.') : g.duel ? T('Bạn ', 'Player ') + (g.who + 1) + T(': hỏi một câu, hoặc chạm vào con bạn đoán.', ': ask a question, or tap the animal you think it is.') : s.asked.length ? T('Còn <b>' + n + '</b> con. Hỏi tiếp, hoặc chạm vào con bạn đoán.', '<b>' + n + '</b> left. Ask again, or tap your guess.') : g.i === 0 && kept.plays < 4 ? T('Mình nghĩ tới một con rồi. Chọn câu hỏi loại được nhiều con nhất!', 'I have one in mind. Pick the question that rules out the most!') : T('Mình nghĩ tới con khác rồi. Bạn hỏi gì?', 'I have another one in mind. What do you ask?'));
    }
    function later(fn, ms) { var mine = s; clearTimeout(timer); timer = setTimeout(function () { if (s === mine && g) fn(); }, ms); }
    function ask(q) {
        if (busy || s.done) return; var r = P.ask(s, q); if (!r) return; busy = true; var n = P.count(s.left), gone = P.count(r.gone), i = 0;
        tiles.forEach(function (t, k) { if (r.gone >> k & 1) setTimeout(function () { t.classList.add('pop'); }, still ? 0 : i++ * 28); }); FX.sound(r.yes ? 'good' : 'drop');
        paint(); say('<b class="' + (r.yes ? 'yes' : 'no') + '">' + (r.yes ? T('Có!', 'Yes!') : T('Không!', 'No!')) + '</b> ' + T('Loại ' + gone + ' con, còn ' + n + '.', gone + ' ruled out, ' + n + ' left.') + (g.duel ? '' : '<br>' + (r.best ? T('Câu hỏi rất hay, không mất điểm.', 'A great question, no points lost.') : T('Có câu chia đều hơn: −', 'Another splits them better: −') + r.lost)));
        later(function () { busy = false; if (g.duel) g.who = 1 - g.who; paint(); say(); }, WAIT + (r.best ? 0 : 350));
    }
    function tap(i) {
        if (busy || s.done) return; var out = !(s.left >> i & 1), b = S.open(), k = id(i), w = P.why(s, i); S.head(b, name(i), S.close); b.appendChild(pic(k, 'hero'));
        if (out) { b.appendChild(el('p', 'lead', w ? T('Con này bị loại vì ', 'Ruled out because it ') + tx(X.ASK[w.q][w.yes ? 'yes' : 'no']) + '.' : T('Bạn đã đoán con này rồi, chưa đúng.', 'You already guessed this one.'))); b.appendChild(button('plain wide', T('Quay lại', 'Back'), S.close)); return; }
        put(b, button('cta', T('Đoán con này!', 'This is my guess!'), function () { guess(i); }), el('p', 'fine', g.duel ? T('Đoán sai thì tới lượt bạn kia.', 'A wrong guess passes the turn.') : P.count(s.left) === 1 ? T('Chỉ còn mỗi con này thôi!', 'It is the only one left!') : T('Đoán sai mất 50 điểm.', 'A wrong guess costs 50 points.')), button('plain wide', T('Hỏi thêm đã', 'Ask more first'), S.close));
    }
    function guess(i) {
        S.close(); if (P.guess(s, i)) return found(); busy = true; FX.sound('bad'); FX.shake(tiles[i]); paint(); say('<b class="no">' + T('Chưa đúng!', 'Not that one!') + '</b> ' + T('Không phải ', 'It is not the ') + name(i).toLowerCase() + '.' + (g.duel ? '' : ' −50'));
        later(function () { busy = false; if (g.duel) g.who = 1 - g.who; paint(); say(); }, WAIT);
    }
    function found() {
        var k = id(s.secret), p = P.points(s); busy = true; if (g.duel) g.wins[g.who]++; else { g.sum += p; if (kept.met.indexOf(k) < 0) kept.met.push(k); save(); } g.marks.push({ a: k, p: p, who: g.who }); FX.sound('win'); if (g.duel || p >= 180) FX.confetti(); paint();
        var b = S.open(), last = g.i + 1 >= P.GAMES || duelOver(); card(b, k); b.insertBefore(el('p', 'gain', g.duel ? T('Bạn ' + (g.who + 1) + ' đoán trúng!', 'Player ' + (g.who + 1) + ' got it!') : '+' + p + T(' điểm · ' + s.asked.length + ' câu hỏi', ' points · ' + s.asked.length + ' questions')), b.firstChild); b.appendChild(button('cta', last ? T('Xem kết quả', 'See the result') : T('Con tiếp theo', 'Next animal'), next));
    }
    function card(b, k) { var w = X.WHO[k], a = P.ANIMALS.filter(function (q) { return q.id === k; })[0]; put(b, pic(k, 'hero'), el('h1', '', tx(w[0])), el('p', 'latin', w[1]), el('span', 'kin', tx(X.KIN[a.kin])), el('p', 'lead', tx(w[2]))); }
    function leave() { clearTimeout(timer); busy = false; if (inRound) { inRound = false; G9K.roundEnd(); } }
    function finish() { var best = kept.best, record = !g.duel && g.sum > best; inRound = false; G9K.roundEnd(g.duel ? undefined : g.sum); FX.sound('win'); if (!g.duel) { kept.best = Math.max(best, g.sum); save(); } if (record || g.duel) FX.confetti(); result(record, best); }

    // ─── Pages ───
    function home() {
        leave(); g = s = null; $('play').hidden = true; var b = S.open('home'), p = el('div', 'pic'), m = el('img'); m.src = 'chip.svg'; m.alt = ''; p.innerHTML = A.svg('frog') + A.svg('saola'); p.appendChild(m); p.insertAdjacentHTML('beforeend', A.svg('elephant') + A.svg('clownfish'));
        put(b, p, el('h1', '', tx(X.TITLE)), el('p', 'sub', tx(X.HELLO))); var c = button('cta', T('Chơi', 'Play'), function () { play(false); }); if (kept.best) c.appendChild(el('small', '', T('Kỷ lục của bạn: ', 'Your best: ') + num(kept.best)));
        var n = button('plain', T('Sổ loài vật', 'Animal notebook'), function () { book(home); }); n.appendChild(el('small', '', T('Đã gặp ', 'Met ') + kept.met.length + '/' + P.ANIMALS.length)); put(b, c, put(el('div', 'two'), button('plain', T('Hai người', 'Two players'), rules), n));
    }
    function rules() { var b = S.open('home'); S.head(b, T('Hai người, một máy', 'Two players, one device'), home); put(b, el('p', 'sub', T('Chip giấu một con. Hai bạn thay lượt: mỗi lượt hỏi một câu hoặc đoán một con. Câu bạn hỏi cũng giúp bạn kia, nên hãy đoán đúng lúc! Ai trúng 3 con trước thì thắng.', 'Chip hides one animal. Take turns: ask one question or make one guess. Your question helps the other player too, so guess at the right time! First to find 3 wins.')), button('cta', T('Bắt đầu', 'Start'), function () { play(true); })); }
    function result(record, best) {
        var b = S.open(), duel = g.duel, row = el('div', 'row'); g.marks.forEach(function (m) { var d = pic(m.a); d.appendChild(el('span', '', duel ? T('Bạn ', 'P') + (m.who + 1) : String(m.p))); row.appendChild(d); });
        if (duel) { var w = g.wins; put(b, el('h1', '', T('Bạn ' + (w[0] > w[1] ? 1 : 2) + ' thắng!', 'Player ' + (w[0] > w[1] ? 1 : 2) + ' wins!')), put(el('div', 'score2'), put(el('div', '', T('Bạn 1', 'Player 1')), el('b', '', String(w[0]))), put(el('div', '', T('Bạn 2', 'Player 2')), el('b', '', String(w[1]))))); }
        else put(b, el('h1', '', record ? T('Kỷ lục mới!', 'A new best!') : T('Tìm ra cả năm con!', 'All five found!')), el('b', 'big', num(g.sum)), el('p', 'sub', T('trên 1.000 điểm', 'out of 1,000') + (best && !record ? T(' · Kỷ lục: ', ' · Best: ') + num(best) : '')));
        put(b, row, button('cta', T('Chơi lại', 'Play again'), function () { play(duel); }), put(el('div', 'two'), button('plain', T('Sổ loài vật', 'Animal notebook'), function () { book(function () { result(record, best); }); }), button('plain', T('Màn đầu', 'Start screen'), home)));
    }
    function book(back) {
        var b = S.open('home'), box = el('div', 'kins'); S.head(b, T('Sổ loài vật', 'Animal notebook'), back); b.appendChild(el('p', 'sub', T('Đã gặp ', 'Met ') + kept.met.length + '/' + P.ANIMALS.length + T('. Chạm vào một con để đọc.', '. Tap one to read about it.')));
        Object.keys(X.KIN).forEach(function (kin) { var d = el('div'); P.ANIMALS.forEach(function (a) { if (a.kin !== kin) return; var q = button(kept.met.indexOf(a.id) >= 0 ? 'met' : '', '', function () { var p = S.open('home'); S.head(p, T('Sổ loài vật', 'Animal notebook'), function () { book(back); }); card(p, a.id); }); q.innerHTML = A.svg(a.id); q.setAttribute('aria-label', tx(X.WHO[a.id][0])); d.appendChild(q); }); put(box, el('h2', '', tx(X.KIN[kin])), d); }); put(b, box, el('p', 'fine', tx(X.FINE)));
    }

    $('bHome').innerHTML = S.ICON.home; $('bHome').setAttribute('aria-label', T('Màn đầu', 'Start screen')); $('bHome').onclick = function () { FX.sound('tap'); home(); }; FX.soundButton($('soundSlot'));
    addEventListener('keydown', function (e) { if (e.ctrlKey || e.metaKey || e.altKey || !s || S.isOpen()) return; var n = '1234'.indexOf(e.key), b = $('asks').children[n]; if (n >= 0 && b) b.click(); });
    document.title = tx(X.TITLE); window.GuessNow = { state: function () { return s; }, round: function () { return g; }, busy: function () { return busy; }, play: play };
    home(); G9K.ready();
})();
