/**
 * Giọt Nước Ao · the lab bench at the top of the Evolve tab. Five real tools in a row; touching one opens its
 * small card, with its own upgrade button and its own control, while the drop lives on. Rules are in core.js,
 * words in text.js. What a tool teaches opens only on a still page, by the question mark.
 */
(function (root) {
    'use strict';
    var ART = {
        scope: '<path d="M10 42h28" /><path d="M15 42v-4h18v4" fill="#fffdf6"/><path d="M29 14c9 3 10 16 1 24" fill="none"/><path d="M19 6l8 3-7 20-8-3z" fill="#9a83e0"/><path d="M20 4l8 3" stroke-width="4"/><path d="M12 33h14" stroke-width="4"/>',
        heat: '<rect x="7" y="6" width="34" height="36" rx="6" fill="#fffdf6"/><rect x="12" y="11" width="24" height="17" rx="3" fill="#ffd9a0"/><path d="M18 24c-2-3 2-4 0-8M24 24c-2-3 2-4 0-8M30 24c-2-3 2-4 0-8" stroke="#e0583c" fill="none"/><path d="M13 35h10"/><circle cx="33" cy="35" r="3" fill="#e0583c"/>',
        uv: '<path d="M24 4v6" /><path d="M10 20q0-10 14-10t14 10z" fill="#7c63c9"/><path d="M14 20h20v4H14z" fill="#e9e0ff"/><path d="M17 29l-3 9M24 29v10M31 29l3 9" stroke="#7c63c9"/>',
        spin: '<path d="M8 26h32l-3 16H11z" fill="#fffdf6"/><ellipse cx="24" cy="26" rx="16" ry="6" fill="#a5dccb"/><path d="M24 26l-9-13M24 26l9-13" /><rect x="10" y="5" width="7" height="11" rx="3" transform="rotate(-35 13 10)" fill="#ffc542"/><rect x="31" y="5" width="7" height="11" rx="3" transform="rotate(35 35 10)" fill="#ffc542"/><circle cx="24" cy="26" r="2.4" fill="#0f4a4e"/>',
        drip: '<path d="M20 4h8v6h-8z" fill="#e0583c"/><path d="M17 10h14v15l-4 6h-6l-4-6z" fill="#fffdf6"/><path d="M20 15h8v5h-8z" fill="#cdeadb"/><path d="M21 31h6l-2 9h-2z" fill="#ffc542"/><path d="M24 43v2" stroke="#ffb92e" stroke-width="3.4"/>',
    };
    var TOOLS = ['scope', 'heat', 'uv', 'spin', 'drip'];

    /** k: what the game lends the bench (state, text helpers, sounds). Returns { show, pick, node }. */
    root.PondLab = function (k) {
        var P = k.P, X = k.X.LAB, T = k.T, tx = k.tx, el = k.el, set = k.set, state = k.state;
        var box = el('div', 'bench'), row = el('div', 'tools'), card = el('div', 'toolCard'), now = (P.trial(state()) || { tool: 'scope' }).tool, built = -1, buttons = {}, said = '', control = null, just = '', dose = '';
        function art(id) { return '<svg viewBox="0 0 48 48" stroke-width="2.4">' + ART[id] + '</svg>'; }
        function levels(id) { return id === 'drip' ? P.DROPPER.cost.length : P.LAB[id].length; }
        function level(id) { return id === 'drip' ? state().dropper : state().lab[id]; }
        function price(id) { return id === 'drip' ? P.dropperCost(state()) : P.labCost(state(), id); }
        box.appendChild(k.line('', 'h2', T('Bàn thí nghiệm', 'Lab bench'))); row.setAttribute('role', 'tablist');
        TOOLS.forEach(function (id) {
            var b = k.button('tool tool-' + id, '', function () { pick(id); k.top(row); k.FX.sound('tap'); }), pips = el('span', 'pips'); b.innerHTML = art(id); b.setAttribute('role', 'tab');
            b.appendChild(k.line('', 'small', tx(X[id].short))); for (var i = 0; i < levels(id); i++) pips.appendChild(el('i')); pips.setAttribute('aria-hidden', 'true'); b.appendChild(pips); row.appendChild(b); buttons[id] = b;
        });
        box.appendChild(row); box.appendChild(card);

        // The card: name and level, what the next step brings, the upgrade on the tool itself, then its control.
        var head = el('div', 'toolHead'), who = el('div', 'who', '<b><span></span><i></i></b><small class="wrap"></small>'), ask = k.button('ask', '?', learn), buy = k.button('buy', '<span></span><small></small>', upgrade), tip = el('div', 'trial', '<small></small><p></p><b></b>'), out = k.line('toolSaid', 'p', ''), place = el('div', 'control');
        head.appendChild(who); head.appendChild(ask); head.appendChild(buy); [head, tip, place, out].forEach(function (e) { card.appendChild(e); }); out.setAttribute('role', 'status');
        ask.setAttribute('aria-label', T('Dụng cụ này làm gì ngoài đời?', 'What does this tool do in real life?'));

        function upgrade() {
            k.begin(); var p = price(now); if (p === null) return;
            if (!(now === 'drip' ? P.buyDropper(state()) : P.buyLab(state(), now))) return k.deny(buy);
            k.FX.sound('win'); said = ''; just = ''; build(); k.changed();
        }
        function learn() {
            var d = X[now], parts = [k.line('', 'h1', tx(d.name)), k.line('sub', 'p', tx(d.fact))];
            if (d.safe) parts.push(k.line('band', 'p', tx(d.safe))); parts.push(k.line('fine', 'p', T('Nguồn: ', 'Source: ') + d.src), k.line('fine', 'p', tx(d.rule)));
            k.page(parts);
        }
        function pick(id) { now = id; said = ''; just = ''; build(); k.refresh(); }

        /** What the card says about the next step: always the numbers of this very drop. */
        function describe() {
            var n = level(now), top = price(now) === null, s = state();
            if (now === 'scope') return n < 3 ? T('Mở nấc ', 'Opens ') + '×' + P.SCOPE[n] + ': ' + tx(X.scope.steps[n]) : T('Đủ ba nấc phóng, giữ qua các giọt', 'All three powers, kept from drop to drop');
            if (now === 'heat') { var b = function (i) { return '+' + Math.round(P.HEAT.bonus[i] * 100) + '%'; }; return T('Loài gặp nhiệt hợp: ', 'Kinds that like the heat: ') + (n ? b(n) : '0') + (top ? '' : ' → ' + b(n + 1)); }
            if (now === 'uv') return n === 0 ? T('Mở nút chiếu ít: thêm đột biến, chết ít tế bào', 'Opens a short flash: more mutations, few cells lost') : n === 1 ? T('Mở nút chiếu nhiều: 1 → 6 đột biến, chết nhiều hơn', 'Opens a long flash: 1 → 6 mutations, many more lost') : T('Có cả hai mức chiếu', 'Both doses are ready');
            if (now === 'spin') return T('Lần lai tảo sau khi quay: ', 'Algae cross after a spin: ') + 4 * P.SPIN[n] + (top ? '' : ' → ' + 4 * P.SPIN[n + 1]) + T(' con để chọn', ' young to choose from');
            var unit = P.tapValue(s), w = function (i) { var q = P.DROPPER.power[i]; return q ? '+' + k.short(unit * q) : '0'; };
            return T('Mỗi ' + P.DROPPER.every + ' giây tự nhỏ: ', 'Every ' + P.DROPPER.every + ' s by itself: ') + w(n) + (top ? '' : ' → ' + w(n + 1));
        }

        // Controls, built once for a tool and level, then only updated.
        var build = function () {
            var n = built = level(now); place.innerHTML = ''; control = null;
            if (n) ({ scope: lenses, heat: warmer, uv: lamp, spin: rotor, drip: function () {} })[now]();
        };
        function lenses() {
            var g = el('div', 'pickOne'), all = [0].concat(P.SCOPE); g.setAttribute('role', 'radiogroup');
            all.forEach(function (p, i) { var b = k.button('', p ? '×' + p : T('Toàn cảnh', 'Overview'), function () { k.lens(p); update(); }); b.disabled = i > level('scope'); b.setAttribute('role', 'radio'); g.appendChild(b); });
            place.appendChild(g); function update() { [].forEach.call(g.children, function (b, i) { b.setAttribute('aria-checked', String(all[i] === k.lensNow())); }); } control = update;
        }
        function warmer() {
            var line = el('div', 'heatLine'), sw = k.button('plain', '', function () { P.setHeat(state(), !state().lab.on, state().lab.temp); k.FX.sound('tap'); k.changed(); }), num = k.line('degrees', 'b', ''), r = el('input'), kinds = el('div', 'heatKinds'), cells = {};
            r.type = 'range'; r.min = P.HEAT.min; r.max = P.HEAT.max; r.step = 1; r.value = state().lab.temp; r.setAttribute('aria-label', T('Nhiệt độ', 'Temperature'));
            r.oninput = function () { P.setHeat(state(), 1, Number(r.value)); k.refresh(); }; r.onchange = function () { k.changed(); };
            line.appendChild(num); line.appendChild(r); line.appendChild(sw); place.appendChild(line);
            P.SPECIES.forEach(function (s) { var c = el('div', 'heatKind'), w = P.WARM[s.id]; c.appendChild(k.pic(s.id, false, 38)); c.appendChild(k.line('', 'small', '')); c.title = tx(k.X.SPECIES[s.id].name) + ' ' + w[0] + '–' + w[1] + ' °C'; kinds.appendChild(c); cells[s.id] = c; });
            place.appendChild(kinds);
            control = function () {
                var s = state(), on = !!s.lab.on; set(num, on ? s.lab.temp + ' °C' : T('Tắt', 'Off')); set(sw, on ? T('Tắt', 'Turn off') : T('Bật', 'Turn on')); if (document.activeElement !== r) r.value = s.lab.temp;
                P.SPECIES.forEach(function (q) {
                    var c = cells[q.id], m = P.warmth(s, q.id); c.hidden = !s.n[q.id]; if (c.hidden) return;
                    c.className = 'heatKind' + (!on ? '' : P.overheated(s, q.id) ? ' hot' : m > 1 ? ' best' : ' slow'); set(c.lastChild, P.WARM[q.id][0] + '–' + P.WARM[q.id][1] + '°');
                    c.setAttribute('aria-label', tx(k.X.SPECIES[q.id].name) + ': ' + (P.overheated(s, q.id) ? T('quá nóng, đàn vơi dần', 'too hot, dwindling') : k.times(m)));
                });
            };
        }
        function lamp() {
            var g = el('div', 'doses');
            ['low', 'high'].forEach(function (d) {
                if (level('uv') < P.UV[d].level) return;
                var b = k.button('dose ' + d, '<b></b><small></small>', function () {
                    k.begin(); var r = P.flash(state(), d, Math.random); if (!r) return k.deny(b);
                    var c = { good: 0, neutral: 0, bad: 0 }; r.events.forEach(function (e) { c[e.kind]++; }); k.events(r.events);
                    said = T('Mất ' + r.lost + ' đàn. Đột biến: ' + c.good + ' có lợi, ' + c.neutral + ' trung tính, ' + c.bad + ' có hại', 'Lost ' + r.lost + ' groups. Mutations: ' + c.good + ' helpful, ' + c.neutral + ' neutral, ' + c.bad + ' harmful'); dose = d; k.changed();
                }); b.dose = d; b.firstChild.textContent = d === 'low' ? T('Chiếu ít', 'Short flash') : T('Chiếu nhiều', 'Long flash'); g.appendChild(b);
            }); place.appendChild(g);
            control = function () { [].forEach.call(g.children, function (b) {
                var l = P.uvLoss(state(), b.dose), n = Object.keys(l).reduce(function (a, id) { return a + l[id]; }, 0), few = P.groups(state()) < 5;
                set(b.lastChild, few ? T('cần 5 đàn', 'needs 5 groups') : T('mất ' + n + ' đàn, ' + P.UV[b.dose].mutations + ' đột biến', 'lose ' + n + ' groups, ' + P.UV[b.dose].mutations + (P.UV[b.dose].mutations > 1 ? ' mutations' : ' mutation'))); b.setAttribute('aria-disabled', String(few));
            }); };
        }
        /** What came down first: the big cells, then the algae; bacteria are still in the water. */
        function layers() {
            var s = state(), big = [], mid = [], rest = []; P.SPECIES.forEach(function (q) { if (!s.n[q.id]) return; (P.SPIN_WITH.indexOf(q.id) >= 0 ? mid : P.SIZE[q.id][2] >= 40 ? big : rest).push(q.id); });
            var g = el('div', 'layers'); [[T('Quay nhẹ, lắng trước', 'Gentle spin, down first'), big], [T('Quay nhanh hơn, lắng tiếp', 'Faster, down next'), mid], [T('Còn trong nước', 'Still in the water'), rest]].forEach(function (d, i) {
                var c = el('div', i === 1 ? 'on' : ''), pics = el('div', 'layerPics'); c.appendChild(k.line('', 'small', d[0])); d[1].forEach(function (id) { pics.appendChild(k.pic(id, false, 30)); }); c.appendChild(pics); g.appendChild(c);
            }); return g;
        }
        function rotor() {
            var go = k.button('plain go', '', function () { k.begin(); if (!P.spin(state())) return k.deny(go); k.FX.sound('good'); buttons.spin.classList.remove('turning'); void buttons.spin.offsetWidth; buttons.spin.classList.add('turning'); build(); k.changed(); });
            if (state().lab.clean) place.appendChild(layers()); place.appendChild(go); var was = state().lab.clean;
            control = function () {
                var s = state(), few = s.n.algae < P.BREED.grown, busy = s.breed.left > 0 || s.breed.conj > 0 || !!s.breed.kids; if (was !== s.lab.clean) return build();
                go.hidden = !!s.lab.clean; go.disabled = few || busy; set(go, few ? T('Cần 10 đàn tảo lục', 'Needs 10 groups of algae') : busy ? T('Phòng lai đang bận', 'The breeding lab is busy') : T('Quay tách tảo lục', 'Spin the algae out'));
                if (s.lab.clean) said = T('Tảo lục đã gần sạch vi khuẩn nhỏ. Vào phòng lai: lần này có ' + 4 * P.zygotes(s) + ' con để chọn.', 'The algae are nearly free of small bacteria. The next cross has ' + 4 * P.zygotes(s) + ' young.');
            };
        }
        /** One sentence, one thing to do, and the result right here: the next experiment waits until the tool is opened again or this one is read. */
        function lesson() {
            var s = state(), q = just ? { id: just } : P.trial(s, now);
            if (!just && q && P.tried(s, q.id, k.lensNow(), dose)) { s.lab.done[q.id] = 1; just = q.id; k.FX.sound('win'); k.save(); }
            tip.hidden = !q; tip.classList.toggle('got', !!just); if (!q) return;
            var t = k.X.TRIALS[q.id], at = P.TRIALS.map(function (z) { return z.id; }).indexOf(q.id);
            set(tip.children[0], T('Thí nghiệm ', 'Experiment ') + (at + 1) + '/' + P.TRIALS.length + ' · ' + tx(k.X.CHAPTERS[P.TRIALS[at].chapter]));
            set(tip.children[1], tx(just ? t.got : t.say)); set(tip.children[2], just ? '' : tx(t.act)); tip.children[2].hidden = !!just; more.hidden = !just || !P.trial(s);
        }
        var more = k.button('plain more', T('Kế tiếp', 'Next'), function () { var q = P.trial(state()); if (q) pick(q.tool); k.top(row); k.FX.sound('tap'); }); more.setAttribute('aria-label', T('Thí nghiệm kế tiếp', 'Next experiment')); tip.appendChild(more);
        build();
        function show() {
            if (built !== level(now)) { said = ''; build(); } // a new drop starts with an empty bench
            lesson(); dose = '';
            var p = price(now), n = level(now);
            TOOLS.forEach(function (id) { var b = buttons[id], q = price(id), l = level(id); b.setAttribute('aria-selected', String(id === now)); b.setAttribute('aria-label', tx(X[id].name) + ', ' + l + '/' + levels(id)); b.classList.toggle('can', q !== null && state().bio >= q); [].forEach.call(b.lastChild.children, function (i, at) { i.className = at < l ? 'on' : ''; }); });
            set(who.querySelector('span'), tx(X[now].name)); set(who.querySelector('i'), n ? T('bậc ', 'level ') + n : ''); set(who.lastChild, describe());
            buy.classList.toggle('done', p === null); buy.setAttribute('aria-disabled', String(p !== null && state().bio < p)); set(buy.firstChild, p === null ? '✓' : k.short(p)); set(buy.lastChild, p === null ? T('Cao nhất', 'Best') : n ? T('Nâng bậc', 'Upgrade') : T('Lắp vào', 'Set up'));
            if (control) control(); set(out, said); out.hidden = !said;
        }
        return { node: box, show: show, pick: pick };
    };
})(typeof window !== 'undefined' ? window : globalThis);
