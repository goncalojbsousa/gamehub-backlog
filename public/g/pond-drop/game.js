/** Giọt Nước Ao · screens, buttons, saving and rounds (docs/nghiep-vu/74-pond-drop.md). Game9K's own code. */
(function () {
    'use strict';
    var P = PondCore, X = PondText, KEY = 'g9k_pond_drop_v2';
    var still = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    function $(id) { return document.getElementById(id); }
    function tx(pair) { return T(pair[0], pair[1]); }
    function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; }
    var SVG = {
        sun: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4.6" fill="currentColor"/><path d="M12 2v2.4M12 19.6V22M2 12h2.4M19.6 12H22M4.9 4.9l1.7 1.7M17.4 17.4l1.7 1.7M4.9 19.1l1.7-1.7M17.4 6.6l1.7-1.7"/></svg>',
        leaf: '<svg viewBox="0 0 24 24"><path d="M4 20C3 9 9 4 21 4c0 11-5 17-14 14z" fill="currentColor" fill-opacity=".35"/><path d="M4 21c2-6 6-9 11-11"/></svg>',
        air: '<svg viewBox="0 0 24 24"><circle cx="9" cy="14" r="6" fill="currentColor" fill-opacity=".3"/><circle cx="18" cy="7" r="3.4"/><circle cx="18.5" cy="18" r="2"/></svg>',
        star: '<svg viewBox="0 0 24 24"><path d="M12 2.6l2.9 6 6.5.8-4.8 4.5 1.3 6.5-5.9-3.2-5.9 3.2 1.3-6.5L2.6 9.4l6.5-.8z" fill="currentColor"/></svg>',
        dropper: '<svg viewBox="0 0 48 48" stroke-width="2.4"><path d="M18 17v13q0 5 4 7v5h4v-5q4-2 4-7V17z" fill="#fffdf6"/><path d="M18 27h12v3q0 5-4 7v5h-4v-5q-4-2-4-7z" fill="#ffc542" stroke="none"/><path d="M18 17v13q0 5 4 7v5h4v-5q4-2 4-7V17z"/><rect x="16" y="5" width="16" height="12" rx="5" fill="#e0583c"/></svg>',
        pea: '<svg viewBox="0 0 48 48" stroke-width="2.2"><path d="M5 30C12 14 34 8 44 12c-2 16-20 28-39 18z" fill="#8cc85a"/><circle cx="15" cy="27" r="4.5" fill="#c7e88f"/><circle cx="25" cy="23" r="5" fill="#c7e88f"/><circle cx="35" cy="18" r="4" fill="#c7e88f"/></svg>',
        pause: '<svg viewBox="0 0 24 24" stroke-width="4"><path d="M8 5v14M16 5v14"/></svg>',
        scope: '<svg viewBox="0 0 24 24"><path d="M9 3l4 2-4 9-4-2z" fill="currentColor" fill-opacity=".3"/><path d="M13 8a6.5 6.5 0 0 1 1 12M4 20h16M7 16h5"/></svg>',
        close: '<svg viewBox="0 0 24 24" stroke-width="3.4"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    };

    // ─── Numbers ─────────────────────────────────────────────────────────────
    var UNITS = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No', 'Dc'], comma = T(1, 0);
    function short(n) {
        if (n < 1000) return n < 10 && n % 1 > 0.05 ? dec(n.toFixed(1)) : String(Math.floor(n + 1e-9));
        var i = Math.floor(Math.log(n) / Math.LN10 / 3 + 1e-9);
        if (i >= UNITS.length) return dec((n / Math.pow(10, Math.floor(Math.log(n) / Math.LN10))).toFixed(2)) + 'e' + Math.floor(Math.log(n) / Math.LN10);
        var v = n / Math.pow(1000, i);
        if (v >= 999.5 && i < UNITS.length - 1) { v /= 1000; i++; }
        return dec(v >= 100 ? String(Math.floor(v)) : (Math.floor(v * (v >= 10 ? 10 : 100) + 1e-6) / (v >= 10 ? 10 : 100)).toFixed(v >= 10 ? 1 : 2)) + UNITS[i];
    }
    function dec(s) { return comma ? s.replace('.', ',') : s; }
    function x(n) { return '×' + dec(String(n)); }
    function span(sec) { var h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60); return h ? h + T(' giờ', ' h') + (m ? ' ' + m + T(' phút', ' min') : '') : Math.max(1, m) + T(' phút', ' min'); }

    // ─── State, saving, rounds ───────────────────────────────────────────────
    var memory = null; // when the browser refuses storage, the game still plays
    function read() { try { return localStorage.getItem(KEY); } catch (e) { return memory; } }
    function write() { var s = P.save(state, Date.now()); try { localStorage.setItem(KEY, s); } catch (e) { memory = s; } }
    var state = P.load(read()) || P.fresh(), returning = state.at || 0;
    var inRound = false, paused = false, amount = 1, tab = 'life', last = 0, tick = 0, saveIn = 5, message = 0, factAt = Math.floor(Math.random() * 40);
    var life = PondLife($('drop'), still);
    life.set(state, true);
    /** A round is one drop; it starts with the first touch, not with the page. */
    function begin() { if (!inRound) { inRound = true; G9K.roundStart(); } }

    // ─── Pictures ────────────────────────────────────────────────────────────
    function pic(id, ghost, size) {
        var box = el('div', 'pic'), c = document.createElement('canvas'); c.width = c.height = Math.round((size || 58) * Math.min(3, Math.max(2, devicePixelRatio || 1)));
        PondArt.icon(c, id, 0, ghost); box.appendChild(c); box.ghost = !!ghost; return box;
    }
    function repaint(box, id, ghost) { if (box.ghost !== ghost) { box.ghost = ghost; PondArt.icon(box.firstChild, id, 0, ghost); } }

    // ─── Fixed parts ─────────────────────────────────────────────────────────
    document.title = T('Giọt Nước Ao', 'Pond Drop');
    $('bPause').innerHTML = SVG.pause; $('bPause').setAttribute('aria-label', T('Tạm dừng', 'Pause'));
    $('task').querySelector('.star').innerHTML = SVG.star; $('drop').setAttribute('aria-label', T('Giọt nước ao: chạm để cho ăn', 'Pond drop: tap to feed'));
    $('web').setAttribute('aria-label', T('Lưới thức ăn', 'Food web'));
    FX.soundButton($('soundSlot'));
    var envButtons = {};
    $('envs').setAttribute('aria-label', T('Điều kiện của nước', 'Water condition'));
    P.ENVS.forEach(function (e) {
        var b = el('button', e, SVG[e] + '<b>' + tx(X.ENVS[e].name) + '</b><small></small>');
        b.type = 'button'; b.setAttribute('role', 'radio'); b.title = tx(X.ENVS[e].who) + ' ' + x(P.ENV_BOOST);
        b.onclick = function () { begin(); if (P.setEnv(state, e)) { life.set(state); FX.sound('drop'); say('<em>' + tx(X.ENVS[e].name) + ':</em> ' + tx(X.ENVS[e].who) + ' ' + x(P.ENV_BOOST), 3); refresh(); } };
        envButtons[e] = b; $('envs').appendChild(b);
    });

    // The microscope: overview (drawn) → x40 → x100 → x400, true to scale.
    var POWERS = [0].concat(P.SCOPE), lensText = { 0: ['Toàn cảnh: hình vẽ, không theo tỉ lệ', 'Overview: a drawing, not to scale'], 40: ['×40, đúng tỉ lệ: thấy những con lớn nhất', '×40, true to scale: the biggest ones'], 100: ['×100, đúng tỉ lệ: con lớn quá thì không lọt khung', '×100, true to scale: the biggest no longer fit'], 400: ['×400, đúng tỉ lệ: vi khuẩn chỉ là que nhỏ', '×400, true to scale: bacteria are tiny rods'] };
    function showScope() { var p = life.scope(); $('bScope').innerHTML = p ? '<b>×' + p + '</b>' : SVG.scope; $('bScope').classList.toggle('on', !!p); $('bScope').setAttribute('aria-label', T('Kính hiển vi: ', 'Microscope: ') + (p ? '×' + p : T('toàn cảnh', 'overview'))); }
    $('bScope').onclick = function () {
        life.look(POWERS[(POWERS.indexOf(life.scope()) + 1) % POWERS.length]); FX.sound('tap'); showScope();
        var p = life.scope(); waiting = []; note(tx(lensText[p]), 2.4); burstTold = false;
    };
    var burstTold = false;
    life.onBurst = function () { if (burstTold) return; burstTold = true; later(T('Một vi khuẩn vỡ ra vì phage. Muốn thấy rõ phage phải dùng kính hiển vi điện tử', 'A bacterium burst because of a phage. Seeing a phage clearly takes an electron microscope')); };
    /** Notes wait for each other, so that none covers another. */
    var waiting = [];
    function later(text) { if (waiting.length < 8) waiting.push(text); }
    function day() { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
    function dayText(s) { var d = s.split('-'); return T(d[2] + '/' + d[1] + '/' + d[0], s); }
    /** First time under the microscope: a short note, and the day goes into the notebook. */
    function firstSeen() {
        var p = life.scope(); if (!p) return;
        life.shown().forEach(function (id) {
            if (!P.spot(state, id, p, day())) return;
            var t = X.SPECIES[id], long = id === 'cyano' ? tx(X.SIZE_NOTE.cyano).split(',')[0] : T('khoảng ', 'about ') + dec(String(P.SIZE[id][2])) + ' µm';
            later(T('Lần đầu thấy: ', 'First seen: ') + tx(t.name) + ' (' + t.latin + '), ' + T('dài ', 'length ') + long); write();
        });
    }
    showScope();

    var pages = {}, tabs = {};
    [['life', ['Sinh vật', 'Life']], ['trait', ['Tiến hoá', 'Evolve']], ['web', ['Lưới thức ăn', 'Food web']], ['next', ['Giọt mới', 'New drop']]].forEach(function (d) {
        var b = el('button', 't-' + d[0], tx(d[1])), p = el('div', 'page'); b.type = 'button'; b.setAttribute('role', 'tab');
        b.onclick = function () { tab = d[0]; showTab(); }; $('tabs').appendChild(b); $('pages').appendChild(p); tabs[d[0]] = b; pages[d[0]] = p;
    });
    function showTab() { Object.keys(tabs).forEach(function (k) { tabs[k].setAttribute('aria-selected', String(k === tab)); pages[k].hidden = k !== tab; }); refresh(); }

    // Life: one row for each kind
    var bar = el('div', 'amount', '<span>' + T('Nuôi thêm mỗi lần', 'Add each time') + '</span>'), amountButtons = [];
    [1, 10, 'max'].forEach(function (a) { var b = el('button', '', a === 'max' ? T('Tối đa', 'Max') : '×' + a); b.type = 'button'; b.onclick = function () { amount = a; FX.sound('tap'); refresh(); }; b.dataset.a = a; amountButtons.push(b); bar.appendChild(b); });
    var room = el('div', 'room', '<span></span><div class="roomBar"><i></i></div><small></small>'); pages.life.appendChild(room);
    pages.life.appendChild(bar);
    var rows = {};
    P.SPECIES.forEach(function (s) {
        var r = el('div', 'row'), name = tx(X.SPECIES[s.id].name), p = pic(s.id, true); p.appendChild(el('u', '', s.virus ? '' : SVG[s.g])); if (s.virus) p.lastChild.hidden = true;
        p.lastChild.style.color = { sun: '#c98500', leaf: '#a8641f', air: '#2489b5' }[s.g];
        var who = el('div', 'who', '<b><span></span><i></i></b><small></small><small></small><div class="mile"><i></i></div>'), b = el('button', 'buy', '<span></span><small></small>'); b.type = 'button';
        b.onclick = function () { buy(s.id, b); };
        r.appendChild(p); r.appendChild(who); r.appendChild(b); pages.life.appendChild(r);
        rows[s.id] = { row: r, pic: p, name: name, title: who.querySelector('b span'), n: who.querySelector('b i'), a: who.children[1], b: who.children[2], mile: who.children[3], fill: who.querySelector('.mile i'), buy: b, price: b.firstChild, count: b.lastChild };
        r.hidden = true;
    });
    pages.trait.appendChild(el('p', 'note', T('Nuôi đủ 10 đàn để một nhóm tiến hoá đặc điểm riêng, giúp cả nhóm tạo sinh khối ' + x(P.TRAIT_MULT) + '.', 'Raise 10 groups and a kind can evolve its own trait: ' + x(P.TRAIT_MULT) + ' biomass for all of them.')));
    // The dropper: buys time with biomass, never stars. It is a tool, not a character (doc 43: only the game while playing).
    var tool = (function () {
        var r = el('div', 'row'), p = el('div', 'pic tool', SVG.dropper), who = el('div', 'who', '<b><span></span><i></i></b><small class="wrap"></small>'), b = el('button', 'buy', '<span></span><small></small>'); b.type = 'button';
        b.onclick = function () { begin(); if (P.buyDropper(state)) { FX.sound('good'); refresh(); write(); } else if (P.dropperCost(state) !== null) deny(b); };
        who.querySelector('span').textContent = T('Ống nhỏ giọt', 'Dropper');
        r.appendChild(p); r.appendChild(who); r.appendChild(b); pages.trait.appendChild(r);
        return { n: who.querySelector('i'), text: who.lastChild, buy: b, price: b.firstChild, note: b.lastChild };
    })();
    function showTool() {
        var n = state.dropper, price = P.dropperCost(state), unit = P.tapValue(state), every = T('Mỗi ' + P.DROPPER.every + ' giây tự nhỏ: ', 'Every ' + P.DROPPER.every + ' s by itself: ');
        function worth(i) { var k = P.DROPPER.power[i]; return k ? '+' + short(unit * k) : '0'; }
        set(tool.n, n ? T('bậc ', 'level ') + n : '');
        if (price === null) { tool.text.seen = ''; set(tool.text, every + worth(n)); } else change(tool.text, every + worth(n), worth(n + 1), '');
        tool.buy.classList.toggle('done', price === null); tool.buy.setAttribute('aria-disabled', String(price !== null && state.bio < price));
        set(tool.price, price === null ? '✓' : short(price)); set(tool.note, price === null ? T('Cao nhất', 'Best') : n ? T('Nâng bậc', 'Upgrade') : T('Lắp vào', 'Set up'));
    }
    // Breeding opens its own page; the row says what is going on.
    var breedRow = (function () {
        var r = el('div', 'row'), p = pic('algae', false), who = el('div', 'who', '<b><span></span><i></i></b><small class="wrap"></small>'), b = el('button', 'buy', '<span></span><small></small>'); b.type = 'button';
        b.onclick = function () { begin(); breedPage(); };
        who.querySelector('span').textContent = T('Chọn giống', 'Breeding'); b.firstChild.textContent = T('Mở', 'Open'); b.lastChild.textContent = T('phòng lai', 'the lab');
        r.appendChild(p); r.appendChild(who); r.appendChild(b); pages.trait.appendChild(r);
        return { row: r, n: who.querySelector('i'), text: who.lastChild };
    })();
    function showBreedRow() {
        var b = state.breed; breedRow.row.hidden = state.n.algae < P.BREED.grown && !b.chart.length;
        set(breedRow.n, P.bestStrain(state) + '/' + P.BREED.genes + T(' gen tốt', ' good genes'));
        set(breedRow.text, b.kids ? T('Có con mới, vào chọn con để giữ', 'New young: choose one to keep') : b.left > 0 ? T('Hai giống tảo đang hợp lại', 'Two lines are joining') : b.conj > 0 ? T('Hai trùng giày đang tiếp hợp', 'Two paramecia are conjugating') : T('Lai hai giống cùng loài, chọn con tốt để lai tiếp', 'Cross two lines of one species, breed on with the best'));
    }
    var traitRows = {};
    P.SPECIES.forEach(function (s) {
        var r = el('div', 'row'), p = pic(s.id, true), who = el('div', 'who', '<b><span></span></b><small class="wrap"></small>'), b = el('button', 'buy', '<span></span><small></small>'); b.type = 'button';
        b.onclick = function () { begin(); if (P.buyTrait(state, s.id)) { FX.sound('win'); life.party(); life.born(s.id, 1); say('<em class="good">' + tx(X.SPECIES[s.id].trait) + '</em> · ' + tx(X.SPECIES[s.id].name) + ' ' + x(P.TRAIT_MULT), 4); refresh(); write(); } else if (!state.traits[s.id]) deny(b); };
        r.appendChild(p); r.appendChild(who); r.appendChild(b); pages.trait.appendChild(r);
        traitRows[s.id] = { row: r, pic: p, title: who.querySelector('span'), text: who.lastChild, buy: b, price: b.firstChild, note: b.lastChild };
    });

    // Food web, on a phone tab and in the laptop's left column
    var AT = { bacteria: [14, 84], algae: [40, 88], cyano: [66, 88], euglena: [89, 88], paramecium: [28, 49], phage: [7, 47], rotifer: [55, 50], amoeba: [20, 13], didinium: [44, 11], tardigrade: [82, 45] }, webs = [];
    function foodWeb(parent) {
        var box = el('div', 'webBox'), svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), w = { nodes: {}, lines: {} };
        svg.setAttribute('viewBox', '0 0 100 100'); svg.setAttribute('preserveAspectRatio', 'none'); box.appendChild(svg);
        P.SPECIES.forEach(function (s) {
            if (s.eats) { var l = document.createElementNS(svg.namespaceURI, 'line'), a = AT[s.eats], b = AT[s.id]; l.setAttribute('x1', a[0]); l.setAttribute('y1', a[1]); l.setAttribute('x2', b[0]); l.setAttribute('y2', b[1]); l.setAttribute('vector-effect', 'non-scaling-stroke'); svg.appendChild(l); w.lines[s.id] = l; }
        });
        P.SPECIES.forEach(function (s) { var n = el('div', 'node'), p = pic(s.id, true, 54), c = el('small'); n.style.left = AT[s.id][0] + '%'; n.style.top = AT[s.id][1] + '%'; n.appendChild(p); n.appendChild(c); box.appendChild(n); w.nodes[s.id] = { pic: p, n: c, box: n }; });
        parent.appendChild(box);
        parent.appendChild(el('div', 'webKey', '<span><i style="background:#2f9e63"></i>' + T('Đủ mồi', 'Well fed') + '</span><span><i style="background:#e0583c"></i>' + T('Thiếu mồi', 'Short of prey') + '</span>'));
        parent.appendChild(el('p', 'note', T('Mỗi đàn thợ săn cần ' + P.PREY_PER_HUNTER + ' đàn mồi. Thợ săn ăn no trả dưỡng chất lại cho nước, nên nhóm bị ăn tạo thêm tới 50% sinh khối. Ngoài đời, khi quá đông, sinh vật lớn chậm lại: đó là sức chứa của môi trường.', 'Each group of hunters needs ' + P.PREY_PER_HUNTER + ' groups of prey. Well-fed hunters return nutrients to the water, so their prey makes up to 50% more. In nature, living things grow more slowly when crowded: the carrying capacity of a place.')));
        webs.push(w);
    }
    var side = $('web'); side.appendChild(el('h2', '', T('Giọt Nước Ao', 'Pond Drop'))); var where = el('p', 'where'); side.appendChild(where); side.appendChild(el('h3', '', T('Lưới thức ăn', 'Food web'))); foodWeb(side);
    var totals = el('div', 'totals'); side.appendChild(totals); side.appendChild(el('h3', 'more', T('Nơi sống', 'Homes'))); var homes = el('div', 'homes'); side.appendChild(homes);
    foodWeb(pages.web);

    var packBox = el('div', 'pack', '<h2>' + T('Mang mầm sống sang giọt mới', 'Carry life to a new drop') + '</h2><div class="gain"><div><b id="gCyst"></b>' + T('bào nang mới', 'new cysts') + '</div><div><b id="gScore"></b>' + T('sao giọt này', 'stars of this drop') + '</div></div><p id="gText"></p><button class="cta" id="gGo" type="button">' + T('Kết giọt này', 'Finish this drop') + '</button>');
    pages.next.appendChild(packBox);
    $('gGo').onclick = finish;

    // ─── Doing things ────────────────────────────────────────────────────────
    function deny(b) { if (!still && b.animate) b.animate([{ transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'none' }], 160); FX.sound('bad'); }
    function want(id) { return amount === 'max' ? Math.max(1, P.maxBuy(state, id)) : amount; }
    function buy(id, b) {
        var k = want(id), before = P.nextMilestone(state.n[id]), first = !state.n[id];
        begin();
        if (!P.buy(state, id, k)) return deny(b);
        FX.sound('good'); life.set(state); life.born(id, k);
        var s = P.species(id), name = tx(X.SPECIES[id].name);
        if (before && state.n[id] >= before) { life.party(); FX.sound('win'); say('<em class="good">' + before + T(' đàn ', ' groups of ') + name + '!</em> ' + T('Sinh khối của nhóm ×2', 'They make ×2 biomass'), 4); }
        else if (first && s.virus) say('<em>' + name + T(' lây vào vi khuẩn.</em> Giữ ', ' infect bacteria.</em> Keep ') + P.PREY_PER_HUNTER + T(' đàn vi khuẩn cho mỗi đàn phage', ' groups of bacteria for each'), 7);
        else if (first && s.eats) say('<em>' + name + T(' ăn ', ' eats ') + tx(X.SPECIES[s.eats].name).toLowerCase() + '.</em> ' + T('Giữ ' + P.PREY_PER_HUNTER + ' đàn mồi cho mỗi đàn thợ săn', 'Keep ' + P.PREY_PER_HUNTER + ' groups of prey for each'), 7);
        refresh(); write();
    }
    $('drop').addEventListener('pointerdown', function (e) {
        if (paused) return;
        var r = this.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top, leaf = life.takeLeaf(px, py);
        if (leaf) { begin(); var v = P.takeLeaf(state); FX.sound('win'); life.word(leaf.x, leaf.y - 26, '+' + short(v), '#ffe08a', 28); return refresh(); }
        if (!life.inDrop(px, py)) return;
        begin();
        var t = P.tap(state, Math.random); FX.sound('tap'); life.feed(px, py, '+' + short(t.value)); events(t.events); refresh();
    });
    addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && !paused) pause();
        else if (e.key === ' ' && !paused && !(document.activeElement && document.activeElement.tagName === 'BUTTON')) { e.preventDefault(); if (e.repeat) return; begin(); var t = P.tap(state, Math.random), c = life.center(); life.feed(c.x, c.y, '+' + short(t.value)); events(t.events); refresh(); }
    });
    function events(list) {
        list.forEach(function (e) {
            if (e.type === 'leaf') { life.leaf(); return; }
            if (e.type === 'drip') { life.drip('+' + short(e.value)); return; }
            if (e.type === 'young' || e.type === 'joined') { FX.sound('good'); later(e.type === 'young' ? T('Tảo lục đã có con mới. Vào phòng lai để chọn', 'The algae have young. Visit the lab to choose') : T('Hai trùng giày đã tiếp hợp xong', 'Two paramecia have finished conjugating')); return; }
            life.mutation(e);
            var name = tx(X.SPECIES[e.species].name);
            if (e.kind === 'good') { FX.sound('win'); say('<em class="good">' + T('Có lợi', 'Helpful') + ' · ' + name + ':</em> ' + T('hợp môi trường, lan ra trong đàn. Trong game, mọi bên hợp nước cùng được ', 'suits the water and spreads in its groups. In this game all that suit the water get ') + x(P.ADAPT), 6); }
            else if (e.kind === 'neutral') say('<em class="neutral">' + T('Trung tính', 'Neutral') + ' · ' + name + ':</em> ' + T('chỉ đổi màu, không hơn không kém', 'only the colour changes'), 4);
            else say('<em class="bad">' + T('Bất lợi', 'Harmful') + ' · ' + name + ':</em> ' + T('không hợp nên không lan ra', 'does not suit the water, does not spread'), 4);
        });
    }
    function say(html, sec) { $('geneText').innerHTML = '<span>' + html + '</span>'; message = sec; }

    // ─── The task card: one at a time, the first three teach the game ────────
    var doneCard = null, doneFor = 0, cardKey = '', howFor = 0;
    $('taskGo').textContent = T('Đi tới', 'Go to');
    /** Leads to what the task needs and lights it up. It never does the task and never has to be pressed for the stars. */
    $('taskGo').onclick = function () {
        var g = P.guide(state); if (!g) return;
        FX.sound('tap'); howFor = 6;
        if (g.at === 'drop' || g.at === 'leaf') life.point(g.at === 'leaf');
        else if (g.at === 'water') P.ENVS.forEach(function (e) { if (e !== state.env) light(envButtons[e]); });
        else if (g.at === 'gene') light($('gene'));
        else if (g.at === 'web') { if (side.offsetWidth) light(side.querySelector('.webBox')); else { tab = 'web'; showTab(); light(pages.web.querySelector('.webBox')); } }
        else { tab = g.at === 'trait' ? 'trait' : 'life'; showTab(); light((g.at === 'trait' ? traitRows : rows)[g.id].row); }
        showTask();
    };
    function light(node) {
        [].forEach.call(document.querySelectorAll('.lit'), function (n) { if (n.className.indexOf('envs') < 0) n.classList.remove('lit'); });
        setTimeout(function () { node.classList.add('lit'); }, 0); setTimeout(function () { node.classList.remove('lit'); }, 4600);
        if (node.scrollIntoView) node.scrollIntoView({ block: 'center', behavior: still ? 'auto' : 'smooth' });
    }
    /** The stars go to their place by themselves; there is nothing to claim. */
    function flyStars(n) {
        var from = $('task').querySelector('.star').getBoundingClientRect(), to = $('starBox').getBoundingClientRect();
        if (still || !document.body.animate) return;
        for (var i = 0; i < n; i++) (function (i) {
            var s = el('span', 'flyStar', SVG.star); s.style.left = from.left + 'px'; s.style.top = from.top + 'px'; document.body.appendChild(s);
            var dx = to.left + to.width / 2 - from.left - 10, dy = to.top + to.height / 2 - from.top - 10;
            s.animate([{ transform: 'none', opacity: 0 }, { transform: 'translate(' + dx * 0.25 + 'px,' + (dy * 0.45 - 30) + 'px) scale(1.7)', opacity: 1, offset: 0.4 }, { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.8)', opacity: 1 }], { duration: 850, delay: i * 110, easing: 'ease-in-out', fill: 'backwards' }).onfinish = function () { s.remove(); $('starBox').animate([{ transform: 'scale(1.25)' }, { transform: 'none' }], 200); };
        })(i);
    }
    function taskText(id) { return tx(id === 'home' ? X.HOME_TASKS[state.habitat] : X.TASKS[id]); }
    function showTask() {
        var q = doneCard || P.task(state), c = $('task'), key = q ? q.id + (doneCard ? '!' : howFor > 0 ? '?' : '') : 'all';
        if (!doneCard && q && q.done >= q.of && !paused && last) { // stars are given once, by the rules
            doneCard = P.finishTask(state); doneFor = 1.7; howFor = 0; FX.sound('win'); flyStars(q.stars); life.party(); write(); return showTask();
        }
        if (key !== cardKey) {
            cardKey = key; c.classList.toggle('done', !!doneCard); c.classList.toggle('all', !q);
            set($('taskText'), q ? (doneCard ? T('Xong: ', 'Done: ') : '') + (howFor > 0 && !doneCard ? tx(X.HOW[q.id]) : taskText(q.id)) : T('Đã đủ sao của giọt này. Kết giọt lúc nào cũng được.', 'All stars of this drop are yours. Finish whenever you like.'));
            set($('taskStars'), q ? '+' + q.stars : P.MAX_STARS + '/' + P.MAX_STARS);
            $('taskGo').hidden = !q || !!doneCard;
            c.style.animation = 'none'; void c.offsetWidth; c.style.animation = '';
        }
        set($('taskCount'), q ? q.done + '/' + q.of : ''); $('taskFill').style.transform = 'scaleX(' + (q ? q.done / q.of : 1) + ')';
        var id = q && !doneCard ? q.id : '';
        rows.bacteria.buy.classList.toggle('hint', id === 'colony' && state.bio >= P.cost(state, 'bacteria', 1));
        rows.paramecium.buy.classList.toggle('hint', id === 'hunter' && state.bio >= P.cost(state, 'paramecium', 1) && !P.preyMissing(state, 'bacteria'));
        P.ENVS.forEach(function (e) { envButtons[e].classList.toggle('hint', id === 'water' && state.env !== e); });
        tabs.trait.classList.toggle('hint', id === 'trait' && tab !== 'trait' && tabs.trait.ready);
    }

    // ─── Showing the state, five times a second ──────────────────────────────
    /** "before → after" of a purchase. */
    function change(node, before, after, unit) { var h = before + ' → <em>' + after + '</em>' + unit; if (node.seen !== h) { node.seen = h; node.innerHTML = h; } }
    function set(node, text) { if (node.textContent !== text) node.textContent = text; }
    function refresh() {
        var rate = P.income(state);
        set($('bio'), short(Math.floor(state.bio))); set($('rate'), T('sinh khối · +', 'biomass · +') + short(rate) + T('/giây', '/s'));
        P.ENVS.forEach(function (e) { envButtons[e].setAttribute('aria-checked', String(state.env === e)); set(envButtons[e].lastChild, state.adapt[e] ? T('Tăng ', 'Boost ') + x(Math.round(Math.pow(P.ADAPT, state.adapt[e]) * 10) / 10) : tx(X.ENVS[e].who)); });
        amountButtons.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.a === String(amount))); });
        if (tab === 'life') showLife(); if (tab === 'trait') { showTool(); showBreedRow(); showTraits(); } if (tab === 'next') showNext();
        webs.forEach(showWeb);
        var canEvolve = P.SPECIES.filter(function (s) { return P.traitOpen(state, s.id) && state.bio >= P.traitCost(s.id); }).map(function (s) { return s.id; });
        fresh('trait', canEvolve); fresh('next', P.canPack(state) && P.cystsFor(state) >= Math.max(3, state.cysts * 0.5) ? ['ready'] : []);
        $('starBox').innerHTML !== starHtml() && ($('starBox').innerHTML = starHtml());
        set(where, tx(X.HABITATS[state.habitat].name) + T(' · giọt số ', ' · drop no. ') + (state.drops + 1));
        var html = [[T('nhóm sinh vật', 'kinds of life'), P.kinds(state) + '/' + P.LIVING.length], [T('đặc điểm đã thấy', 'features seen'), P.seenAll(state) + '/' + P.SEEN_TOTAL], [T('bào nang', 'cysts'), num(state.cysts)], [T('sao nhiều nhất', 'most stars'), state.best + '/' + P.MAX_STARS]].map(function (c) { return '<div><b>' + c[1] + '</b>' + c[0] + '</div>'; }).join('');
        if (totals.seen !== html) { totals.seen = html; totals.innerHTML = html; }
        html = P.HABITATS.map(function (h) { var open = P.habitatOpen(state, h.id); return '<div class="' + (open ? h.id === state.habitat ? 'here' : '' : 'shut') + '"><b>' + tx(X.HABITATS[h.id].name) + '</b><span>' + (open ? state.bestBy[h.id] ? state.bestBy[h.id] + '/' + P.MAX_STARS + T(' sao', ' stars') : T('chưa có sao', 'no stars yet') : T('cần ' + h.need + ' bào nang', 'needs ' + h.need + ' cysts')) + '</span></div>'; }).join('');
        if (homes.seen !== html) { homes.seen = html; homes.innerHTML = html; }
        showTask();
    }
    /** How full the drop is. It never fills up; growing just gets slower. */
    function showRoom() {
        var c = P.crowd(state), dear = P.crowdCost(P.groups(state));
        set(room.children[0], c < 0.25 ? T('Giọt nước còn thoáng', 'The drop has room') : c < 0.45 ? T('Giọt nước vừa đông', 'The drop is filling') : c < 0.6 ? T('Giọt nước đông', 'The drop is crowded') : T('Giọt nước rất đông', 'The drop is very crowded'));
        room.querySelector('i').style.transform = 'scaleX(' + c + ')'; room.classList.toggle('full', c >= 0.45);
        set(room.lastChild, dear < 1.05 ? T('Thức ăn và chỗ ở còn nhiều', 'Plenty of food and space') : T('Thức ăn và chỗ ở có hạn, nên đàn càng đông càng khó tăng. Trong game: nuôi thêm tốn ', 'Food and space are limited, so a bigger crowd grows with more difficulty. In this game growing costs ') + x(Math.round(dear * 10) / 10));
    }
    function starHtml() { return '<span>★</span><b>' + state.stars + '</b>'; }
    /** A tab with something new gets a soft edge, no red dot and no number; it goes once the tab is opened. */
    var viewed = { trait: {}, next: {} };
    function fresh(name, items) {
        var v = viewed[name]; if (!items.length && name === 'next') v.ready = 0;
        if (tab === name) items.forEach(function (i) { v[i] = 1; });
        tabs[name].classList.toggle('isNew', items.some(function (i) { return !v[i]; })); tabs[name].ready = items.length > 0;
    }
    function showLife() {
        showRoom();
        var ahead = 0;
        P.SPECIES.forEach(function (s) {
            var r = rows[s.id], n = state.n[s.id], near = n > 0 || state.total >= s.cost * 0.35 || s.i < 2, show = near || ahead === 0;
            if (!near) ahead++;
            if (r.row.hidden === show) { r.row.hidden = !show; if (show && last) { r.row.classList.add('new'); } }
            if (!show) return;
            repaint(r.pic, s.id, !near);
            set(r.title, r.name); set(r.n, n ? '×' + n : '');
            var k = near ? want(s.id) : 1, price = P.cost(state, s.id, k), can = state.bio >= price && near;
            var step = near ? P.preview(state, s.id, k) : null;
            if (n) change(r.a, short(step[0]), short(step[1]), T('/giây', '/s')); else r.a.seen = '';
            if (!n) set(r.a, near ? tx(X.SPECIES[s.id].role) : s.virus ? T('Chưa gặp virus này', 'A virus not met yet') : T('Chưa gặp', 'Not met yet'));
            r.a.classList.toggle('wrap', !n);
            var cls = '', line = '';
            if (s.eats && near) { var fed = P.fedOn(state, s.eats), miss = P.preyMissing(state, s.eats), prey = tx(X.SPECIES[s.eats].name).toLowerCase(); if (n && fed < 1) { cls = 'lack'; line = T('Thiếu ' + miss + ' đàn ' + prey, 'Needs ' + miss + ' more ' + prey); } else if (n) { cls = 'full'; line = (s.id === 'phage' ? T('Đủ vật chủ: ', 'Enough hosts: ') : T('Đủ mồi: ', 'Well fed: ')) + prey; } }
            else if (P.hasHunter(state, s.id) && n) { line = T('Được trả dưỡng chất +', 'Nutrients returned +') + Math.round(P.RECYCLE * 100 * P.fedOn(state, s.id)) + '%'; cls = 'full'; }
            if (near && !n) { change(r.b, '0', short(step[1]), T('/giây', '/s')); line = ' '; } else { r.b.seen = ''; set(r.b, line); } r.b.className = cls; r.b.hidden = !line;
            var next = P.nextMilestone(n); r.mile.hidden = !n || !next; if (n && next) { var from = 0; P.MILESTONES.forEach(function (m) { if (m <= n) from = m; }); r.fill.style.transform = 'scaleX(' + (n - from) / (next - from) + ')'; r.mile.title = T('Tới ' + next + ' đàn: ×2', 'At ' + next + ' groups: ×2'); }
            r.buy.setAttribute('aria-disabled', String(!can)); set(r.price, short(price)); set(r.count, near ? (n ? T('Nuôi +', 'Add +') + k : T('Thả vào', 'Release') + (k > 1 ? ' ' + k : '')) : T('sinh khối', 'biomass'));
            r.buy.setAttribute('aria-label', r.name + ': +' + k + ', ' + short(price) + T(' sinh khối', ' biomass'));
        });
    }
    function showTraits() {
        P.SPECIES.forEach(function (s) {
            var r = traitRows[s.id], n = state.n[s.id], known = n > 0 || !!state.seenTraits[s.id]; r.row.hidden = !known; if (!known) return;
            repaint(r.pic, s.id, false);
            var done = !!state.traits[s.id], open = P.traitOpen(state, s.id), price = P.traitCost(s.id);
            set(r.title, tx(X.SPECIES[s.id].trait));
            var pre = P.preview(state, s.id, 0, true), name = tx(X.SPECIES[s.id].name);
            if (done || !n) { r.text.seen = ''; set(r.text, name + ' ' + x(P.TRAIT_MULT)); }
            else change(r.text, name + (open ? '' : ' ' + n + '/' + P.TRAIT_AT + T(' đàn', ' groups')) + ': ' + short(pre[0]), short(pre[1]), T('/giây', '/s'));
            r.buy.classList.toggle('done', done); r.buy.setAttribute('aria-disabled', String(!done && (!open || state.bio < price)));
            set(r.price, done ? '✓' : short(price)); set(r.note, done ? T('Đã có', 'Evolved') : T('Tiến hoá', 'Evolve'));
        });
    }
    function showWeb(w) {
        P.SPECIES.forEach(function (s) {
            var n = state.n[s.id], q = w.nodes[s.id], fed = s.eats ? P.fedOn(state, s.eats) : 1; repaint(q.pic, s.id, !n); set(q.n, n ? '×' + n : '?'); q.n.style.opacity = n ? 1 : 0.45;
            q.box.title = tx(X.SPECIES[s.id].name); q.pic.classList.toggle('lack', n > 0 && fed < 1);
            if (w.lines[s.id]) w.lines[s.id].style.stroke = !n ? 'rgba(15,74,78,.16)' : fed >= 1 ? '#2f9e63' : '#e0583c';
        });
    }
    function showNext() {
        var can = P.canPack(state), c = P.cystsFor(state), kinds = P.kinds(state);
        set($('gCyst'), '+' + num(kinds >= P.MIN_KINDS ? c : 0)); set($('gScore'), P.score(state) + '/' + P.MAX_STARS);
        set($('gText'), can ? T('Mỗi bào nang giúp mọi giọt sau tạo thêm ' + Math.round(P.CYST_BONUS * 100) + '% sinh khối, giữ mãi. Bào nang không cộng vào sao. Các đàn, đặc điểm và thích nghi của giọt này sẽ bắt đầu lại.', 'Each cyst gives every later drop ' + Math.round(P.CYST_BONUS * 100) + '% more biomass, for good. Cysts add no stars. Groups, traits and adaptations of this drop start over.')
            : kinds < P.MIN_KINDS ? T('Một số sinh vật tí hon, như Didinium và trùng roi xanh, kết bào nang khi gặp điều kiện xấu. Trong game, bào nang là điểm chung của cả giọt. Cần ít nhất ' + P.MIN_KINDS + ' nhóm sinh vật, bạn có ' + kinds + '.', 'Some tiny living things, such as Didinium and Euglena, form cysts when conditions turn bad. In this game cysts belong to the whole drop. You need ' + P.MIN_KINDS + ' kinds of life, you have ' + kinds + '.')
            : T('Nuôi thêm sinh khối để có bào nang đầu tiên.', 'Grow more biomass for the first cyst.'));
        $('gGo').disabled = !can;
    }

    // ─── Facts, only on screens where nothing moves ──────────────────────────
    function facts() {
        var list = X.GENERAL.map(function (g) { return { text: tx(g) }; });
        P.SPECIES.forEach(function (s) { if (state.seen[s.id]) list.push({ id: s.id, text: tx(X.SPECIES[s.id].fact) }); if (state.seenTraits[s.id]) list.push({ id: s.id, text: tx(X.SPECIES[s.id].traitFact) }); });
        P.historyOpen(state).forEach(function (h) { var m = X.HISTORY[h]; list.push({ id: m.id, text: m.year + ', ' + m.who + ': ' + tx(m.did) }); });
        return list;
    }
    function know() {
        var list = facts(), f = list[(factAt = factAt + 7) % list.length], k = el('div', 'know' + (f.id ? '' : ' wide'));
        if (f.id) k.appendChild(pic(f.id, false, 64)); var d = el('div', '', '<b>' + T('Bạn có biết', 'Did you know') + '</b>'), p = el('p'); p.textContent = f.text; d.appendChild(p); k.appendChild(d); return k;
    }
    function open(parts) { breedOpen = false; var v = $('veil'), s = el('div', 'sheet'); parts.forEach(function (p) { if (p) s.appendChild(p); }); v.innerHTML = ''; v.appendChild(s); v.hidden = false; paused = true; var b = s.querySelector('.cta'); if (b) b.focus({ preventScroll: true }); return s; }
    function close() { $('veil').hidden = true; breedOpen = false; breedDraw = null; paused = false; last = performance.now(); refresh(); }
    function button(cls, text, fn) { var b = el('button', cls, text); b.type = 'button'; b.onclick = fn; return b; }
    function line(cls, tag, text) { var e = el(tag || 'p', cls); e.textContent = text; return e; }

    function starLine(n) { var e = el('div', 'big stars', SVG.star + '<span>' + n + '</span><small>/' + P.MAX_STARS + '</small>'); e.setAttribute('aria-label', n + '/' + P.MAX_STARS + T(' sao', ' stars')); return e; }
    function pause() {
        write();
        var b = el('div', 'btns'); b.appendChild(button('plain', T('Sổ quan sát ', 'Notebook ') + P.seenAll(state) + '/' + P.SEEN_TOTAL, book)); b.appendChild(button('plain', T('Nuôi lại từ đầu', 'Start all over'), wipe));
        open([line('', 'h1', T('Tạm dừng', 'Paused')), line('sub', 'p', T('Tiến trình đã lưu trên máy này. Khi bạn vắng, giọt nước vẫn sống với nửa tốc độ, tính tối đa 8 giờ.', 'Your progress is saved on this device. While you are away the drop lives on at half speed, for up to 8 hours.')), know(), line('fine', 'p', tx(X.ODDS_NOTE)), button('cta', T('Chơi tiếp', 'Continue'), close), b]);
    }
    $('bPause').onclick = pause;
    function wipe() {
        var b = el('div', 'btns'); b.appendChild(button('plain', T('Xoá và nuôi lại', 'Erase and start over'), function () { if (inRound) { inRound = false; G9K.roundEnd(); } state = P.fresh(); doneCard = null; doneFor = 0; life.set(state, true); write(); close(); }));
        open([line('', 'h1', T('Nuôi lại từ đầu?', 'Start all over?')), line('sub', 'p', T('Mọi giọt nước, bào nang và sổ quan sát trên máy này sẽ bị xoá.', 'All drops, cysts and the notebook on this device will be erased.')), button('cta', T('Giữ lại', 'Keep everything'), pause), b]);
    }
    /** Four things to see of each kind; a missing one says how to see it. Nothing expires, nothing depends on luck. */
    function latin(s) { var l = X.SPECIES[s.id].latin; return line('latin' + (s.virus ? ' virus' : ''), 'small', (s.virus ? T('Virus, lớp ', 'Virus, class ') : l.indexOf(' ') < 0 ? T('Chi ', 'Genus ') : '') + l); }
    /** Mendel's peas, AaBb x AaBb: the only place where 9 in 16 is right. */
    function peaSquare() {
        var g = ['AB', 'Ab', 'aB', 'ab'], sq = el('div', 'peas'); sq.setAttribute('role', 'img'); sq.setAttribute('aria-label', T('Trong 16 ô, 9 ô mang cả A và B', '9 of 16 squares have both A and B'));
        g.forEach(function (x1) { g.forEach(function (y1) { var both = (x1[0] === 'A' || y1[0] === 'A') && (x1[1] === 'B' || y1[1] === 'B'); sq.appendChild(el('i', both ? 'on' : '')); }); });
        return sq;
    }
    var bookPage = 'kinds';
    function bookTabs() {
        var n = el('div', 'tabs bookTabs'); n.setAttribute('role', 'tablist');
        [['kinds', T('Đã thấy ', 'Seen ') + P.seenAll(state) + '/' + P.SEEN_TOTAL], ['history', T('Lịch sử ', 'History ') + P.historyOpen(state).length + '/' + P.HISTORY.length], ['odds', T('Xác suất', 'Chances')], ['papers', T('Bài viết ', 'Papers ') + Object.keys(state.papers).length + '/' + P.PAPERS.length]].forEach(function (d) {
            var b = button('', d[1], function () { bookPage = d[0]; book(); }); b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', String(bookPage === d[0])); b.className = 'k-' + d[0]; n.appendChild(b);
        });
        return n;
    }
    /** Real moments of science, oldest first. They open by what was seen, with nothing to buy and no title to win. */
    function historyList() {
        var list = el('div', 'book line'), n = P.seenAll(state), open = P.historyOpen(state);
        P.HISTORY.forEach(function (h, i) {
            var m = X.HISTORY[h], ok = open.indexOf(h) >= 0, k = el('div', 'know' + (ok ? '' : ' un')), d = el('div'); k.appendChild(m.id ? pic(m.id, !ok, 64) : el('div', 'pic tool', SVG.pea));
            d.appendChild(line('year', 'b', m.year)); 
            if (ok) { d.appendChild(line('name', 'b', m.who)); d.appendChild(line('', 'p', tx(m.did))); d.appendChild(line('means', 'p', tx(m.means))); if (h === 'mendel') d.appendChild(peaSquare()); d.appendChild(line('src', 'p', T('Nguồn: ', 'Source: ') + m.src)); }
            else d.appendChild(line('todo', 'p', T('Thấy ' + P.historyNeed(i) + ' đặc điểm để đọc mốc này, bạn có ' + n + '.', 'See ' + P.historyNeed(i) + ' features to read this one, you have ' + n + '.')));
            k.appendChild(d); list.appendChild(k);
        });
        return list;
    }
    // ─── Papers: pick a question, two pages of the notebook and a conclusion; Chip reviews. No waiting, no luck. ───
    /** What to do to get a page that is still missing. */
    function noteTodo(note) {
        if (note === 'breed') return T('chọn giống tảo lục thành công một lần', 'breed green algae once'); if (note === 'mutation') return T('xem một đột biến', 'watch one mutation');
        var p = note.split('.'), name = tx(X.SPECIES[p[0]].name).toLowerCase();
        return { seen: T('thả ', 'release ') + name, many: T('nuôi ' + P.MANY + ' đàn ', 'raise ' + P.MANY + ' groups of ') + name, trait: T('tiến hoá đặc điểm của ', 'evolve the trait of ') + name, size: T('soi ', 'look at ') + name + T(' dưới kính hiển vi', ' under the microscope') }[p[1]];
    }
    function stamp(rank) { return line('stamp r' + rank, 'span', tx(X.RANKS[rank - 1])); }
    function paperList() {
        var list = el('div', 'book'), n = P.seenAll(state), out = [line('', 'h2', T('Viết bài khoa học', 'Write a paper'))];
        out.push(line('fine', 'p', T('Chọn một câu hỏi, hai trang trong sổ và một kết luận. Chip đọc và góp ý trước khi đăng: việc đó gọi là bình duyệt.', 'Pick a question, two pages of your notebook and a conclusion. Chip reads it before it is printed: that is peer review.')));
        if (!P.papersReady(state)) { out.push(line('sub', 'p', T('Thấy ' + P.PAPER_AT + ' đặc điểm để viết bài đầu tiên, bạn có ' + n + '.', 'See ' + P.PAPER_AT + ' features to write your first paper, you have ' + n + '.'))); return out; }
        P.PAPERS.slice().sort(function (a, b) { return P.paperOpen(state, b.id) - P.paperOpen(state, a.id); }).forEach(function (q) {
            var ok = P.paperOpen(state, q.id), had = state.papers[q.id], k = el('div', 'know paper' + (ok ? '' : ' un')), d = el('div'); k.appendChild(pic(q.pic, !ok, 64)); d.appendChild(line('', 'b', tx(X.PAPERS[q.id].ask)));
            if (had) d.appendChild(stamp(had.rank));
            if (!ok) d.appendChild(line('todo', 'p', T('Còn thiếu một trang: ', 'One page is missing: ') + noteTodo(P.paperNeeds(state, q.id)) + '.'));
            var acts = el('div', 'acts'); if (had) acts.appendChild(button('plain', T('Đọc bài', 'Read it'), function () { printed(q.id); }));
            if (ok && (!had || had.rank < 3)) acts.appendChild(button('plain go', had ? T('Viết lại', 'Rewrite') : T('Viết bài', 'Write'), function () { draft = { id: q.id, notes: [], end: '', said: '' }; writePaper(true); }));
            if (acts.children.length) d.appendChild(acts); k.appendChild(d); list.appendChild(k);
        });
        out.push(list); return out;
    }
    var draft = null;
    function chipSays(text) { var talk = el('div', 'chipTalk'), art = el('div', 'chipArt'), p = el('p'); p.textContent = text; talk.setAttribute('role', 'status'); talk.appendChild(art); talk.appendChild(p); setTimeout(function () { Chip(function () { return art.isConnected; }, 'loading', art); }, 0); return talk; /* once it is on the page */ }
    function backHead(title, back) { var head = el('div', 'head'), c = button('round', SVG.close, back); head.appendChild(line('', 'h1', title)); c.setAttribute('aria-label', T('Đóng', 'Close')); head.appendChild(c); return head; }
    function writePaper(top) {
        var q = X.PAPERS[draft.id], old = $('veil').querySelector('.sheet'), at = old && !top ? old.scrollTop : 0;
        function step(n, title) { var h = line('step', 'h2', title); h.insertBefore(line('', 'i', n), h.firstChild); return h; }
        function choice(on, role, text, picture, fn) { var b = button('choice', '', fn); b.setAttribute('role', role); b.setAttribute('aria-checked', String(on)); if (picture) b.appendChild(picture); b.appendChild(line('', 'span', text)); b.appendChild(el('i', 'tick')); return b; }
        var notes = el('div', 'choices'), ends = el('div', 'choices'); notes.setAttribute('role', 'group'); ends.setAttribute('role', 'radiogroup');
        P.notesFor(state, draft.id).forEach(function (n) {
            var id = n.split('.')[0]; notes.appendChild(choice(draft.notes.indexOf(n) >= 0, 'checkbox', tx(X.NOTES[n]), pic(P.species(id) ? id : 'algae', false, 44), function () {
                var i = draft.notes.indexOf(n); if (i >= 0) draft.notes.splice(i, 1); else { draft.notes.push(n); if (draft.notes.length > 2) draft.notes.shift(); } draft.said = ''; FX.sound('tap'); writePaper();
            }));
        });
        Object.keys(q.ends).forEach(function (e) { ends.appendChild(choice(draft.end === e, 'radio', tx(q.ends[e]), null, function () { draft.end = e; draft.said = ''; FX.sound('tap'); writePaper(); })); });
        var go = button('cta', T('Nộp cho Chip đọc', 'Hand it to Chip'), function () {
            var r = P.publish(state, draft.id, draft.notes, draft.end, day()); if (!r) return;
            if (!r.ok) { draft.said = r.why === 'end' ? tx(q.hint) : r.why === 'off' ? T('Có một trang nói về chuyện khác: “', 'One page is about something else: “') + tx(X.NOTES[r.note]) + T('” Bạn thử đổi trang đó nhé.', '” Try another page.') : tx(q[r.why]); FX.sound('tap'); writePaper(); var c = $('veil').querySelector('.chipTalk'); if (c) c.scrollIntoView({ block: 'center' }); return; }
            FX.sound('win'); write(); printed(draft.id, r);
        });
        go.disabled = draft.notes.length !== 2 || !draft.end;
        var s = open([backHead(T('Bài của bạn', 'Your paper'), book), step(1, T('Câu hỏi', 'Question')), line('asked', 'p', tx(q.ask)), step(2, T('Bằng chứng: chọn 2 trang', 'Evidence: pick 2 pages')), notes, step(3, T('Kết luận', 'Conclusion')), ends, draft.said ? chipSays(draft.said) : null, go, button('plain', T('Chọn câu hỏi khác', 'Pick another question'), book)]);
        if (!top) { s.classList.add('calm'); s.scrollTop = at; }
    }
    /** The printed page. r is there only right after handing in. */
    function printed(id, r) {
        var p = state.papers[id], q = X.PAPERS[id], s = P.PAPERS.filter(function (x) { return x.id === id; })[0].pic, art = el('canvas'); art.width = art.height = 208; PondArt.icon(art, s, 0, false);
        var page = NewsPage({ paper: T('Tin Giọt Nước', 'Pond Drop News'), date: dayText(p.day), stamp: tx(X.RANKS[p.rank - 1]), level: p.rank, title: tx(q.ask), by: T('Tác giả: ', 'By '), author: T('Nhà quan sát', 'An observer'), art: art, caption: tx(X.SPECIES[s].name), latin: X.SPECIES[s].latin,
            parts: [{ title: T('Bằng chứng', 'Evidence'), items: p.notes.map(function (n) { return tx(X.NOTES[n]); }) }, { title: T('Kết luận', 'Conclusion'), text: tx(q.ends[p.end]), strong: true }], foot: T('Chip đã bình duyệt', 'Reviewed by Chip') });
        var said = !r ? '' : r.kept ? T('Bài này đúng, nhưng bài đã đăng trước đầy đủ hơn nên mình giữ bài cũ.', 'This one is right, but the one already printed is more complete, so I kept that.')
            : r.first ? T('Bài đầu tiên của bạn là một lá thư, như Leeuwenhoek ngày xưa. Viết lại bài này hoặc viết câu hỏi khác để lên hạng.', 'Your first paper is a letter, as Leeuwenhoek\'s were. Rewrite it or take another question to go further.')
            : r.tip === 'short' ? T('Kết luận đúng nhưng còn chung chung. Viết rõ hơn thì bài lên hạng.', 'The conclusion is right but vague. Say it more exactly to go further.') : r.tip ? T('Đúng rồi. Muốn chắc hơn: ', 'Right. To be surer: ') + tx(q[r.tip]) : T('Đủ hai bằng chứng, kết luận nói đúng những gì đã thấy.', 'Both pieces of evidence are there, and the conclusion says exactly what was seen.');
        var why = id === 'genes' ? button('plain', T('Vì sao là 1/X?', 'Why 1 in X?'), function () { bookPage = 'odds'; book(); }) : null;
        open([backHead(r && !r.kept ? T('Bài đã đăng', 'It is printed') : T('Bài của bạn', 'Your paper'), book), page, said ? chipSays(said) : null, why, button('cta', T('Về danh sách bài', 'Back to the papers'), book)]);
    }
    var oddsKind = 'good';
    function frac(a, b, cls) { return '<span class="frac ' + cls + '"><u>' + a + '</u><span>' + b + '</span></span>'; }
    /** Why 1 in X: the two draws of the game's own rules as rows and columns of one square. */
    function oddsPage() {
        var c = P.chance(state, oddsKind), pool = P.mutationPool(state), id = pool[0], name = tx(X.SPECIES[id].name).toLowerCase(), box = el('div', 'odds');
        var KIND = { good: T('có lợi', 'helpful'), neutral: T('trung tính', 'neutral'), bad: T('có hại', 'harmful') };
        box.appendChild(line('', 'h2', T('Vì sao đột biến ' + KIND[oddsKind] + ' ở ' + name + ' là ' + c.low + '/' + c.of + '?', 'Why is a ' + KIND[oddsKind] + ' mutation in ' + name + ' ' + c.low + ' in ' + c.of + '?')));
        var picks = el('div', 'pickOne'); picks.setAttribute('role', 'radiogroup');
        ['good', 'neutral', 'bad'].forEach(function (k) { var b = button('', KIND[k], function () { oddsKind = k; book(); }); b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', String(k === oddsKind)); picks.appendChild(b); }); box.appendChild(picks);
        var sq = el('div', 'square'), i, j; sq.style.gridTemplateColumns = 'repeat(' + c.k + ', minmax(0, 1fr))'; sq.setAttribute('aria-hidden', 'true');
        pool.forEach(function (p, n) { var q = pic(p, false, 34); if (!n) q.classList.add('on'); sq.appendChild(q); });
        for (i = 0; i < c.b; i++) for (j = 0; j < c.k; j++) sq.appendChild(el('i', i < c.a ? j ? 'row' : 'hit' : j ? '' : 'col'));
        box.appendChild(sq);
        box.appendChild(el('div', 'sumLine', frac(c.a, c.b, 'v') + '×' + frac(1, c.k, 'g') + '=' + frac(c.top, c.all, 's') + (c.low !== c.top ? '=' + frac(c.low, c.of, 's') : '')));
        box.appendChild(line('', 'p', T('Mỗi khi có đột biến, game chọn ngẫu nhiên hai lần riêng biệt. Lần một xem là loại nào: ' + KIND[oddsKind] + ' chiếm ' + c.a + ' phần trong ' + c.b + '. Lần hai xem ở nhóm nào: ' + (c.k > 1 ? c.k + ' nhóm hợp nước bây giờ có phần như nhau.' : 'bây giờ chỉ có một nhóm.'), 'For each mutation the game picks at random twice, separately. First what it is: ' + KIND[oddsKind] + ' is ' + c.a + ' part in ' + c.b + '. Then which kind it happens in: ' + (c.k > 1 ? 'the ' + c.k + ' kinds that suit the water now have equal parts.' : 'there is only one kind now.'))));
        box.appendChild(line('', 'p', T('Hai việc không ảnh hưởng nhau thì nhân xác suất với nhau. Trong hình, ô vàng là ' + c.top + ' ô trong tất cả ' + c.all + ' ô.', 'When two things do not affect each other, their chances multiply. In the picture the yellow part is ' + c.top + ' of all ' + c.all + ' squares.')));
        box.appendChild(line('', 'p', T('Đây là luật của game. Ngoài đời, nhóm nào cũng có đột biến, dù nước hợp hay không, và đàn càng đông càng nhiều đột biến.', 'This is a rule of the game. In nature every kind has mutations, whether the water suits it or not, and bigger groups have more.')));
        return box;
    }
    function book() {
        var list = el('div', 'book'), all = P.seenAll(state);
        P.SPECIES.forEach(function (s) {
            if (!state.seen[s.id]) return;
            var t = X.SPECIES[s.id], n = P.seenOf(state, s.id), k = el('div', 'know'), d = el('div'); k.appendChild(pic(s.id, false, 64));
            var h = el('div', 'kHead'); h.appendChild(line('', 'b', tx(t.name))); h.appendChild(line('', 'span', n + '/4')); d.appendChild(h); d.appendChild(latin(s));
            var bar = el('div', 'four'); for (var i = 0; i < 4; i++) bar.appendChild(el('i', i < n ? 'on' : '')); bar.setAttribute('aria-hidden', 'true'); d.appendChild(bar);
            function row(ok, title, text, how) { var p = el('p', ok ? '' : 'todo'), b = el('strong'); b.textContent = title + ': '; p.appendChild(b); p.appendChild(document.createTextNode(ok ? text : how)); d.appendChild(p); }
            d.appendChild(line('', 'p', tx(t.fact)));
            var sz = P.SIZE[s.id], at = P.scopesOf(s.id); d.appendChild(line('size', 'p', T('Dài ', 'Length ') + (X.SIZE_NOTE[s.id] ? tx(X.SIZE_NOTE[s.id]) : sz[0] + '–' + sz[1] + ' µm') + (at.length ? T('. Thấy ở ', '. Seen at ') + at.map(function (p) { return '×' + p; }).join(', ') : '')));
            if (state.spotted[s.id]) d.appendChild(line('spot', 'p', T('Lần đầu thấy ngày ', 'First seen on ') + dayText(state.spotted[s.id].day) + T(' ở ×', ' at ×') + state.spotted[s.id].power));
            if (s.virus) row(state.seenWater[s.id], T('Cần có', 'Needs'), T('vi khuẩn làm vật chủ', 'bacteria as hosts'), T('nuôi đủ vi khuẩn để thấy', 'raise enough bacteria to see'));
            else row(state.seenWater[s.id], T('Nước hợp trong game', 'Water it likes in this game'), tx(X.ENVS[s.g].name), T('đổi điều kiện nước để tìm', 'change the water to find out'));
            row(state.seenMany[s.id], s.virus ? T('Nhân lên', 'How it multiplies') : T('Sinh sản', 'Reproduction'), tx(t.born), T('nuôi ' + P.MANY + ' đàn để thấy', 'raise ' + P.MANY + ' groups to see'));
            row(state.seenTraits[s.id], tx(t.trait), tx(t.traitFact), T('tiến hoá đặc điểm này để đọc', 'evolve this trait to read'));
            k.appendChild(d); list.appendChild(k);
        });
        // Only what is in the game, by its real name, to make one curious.
        var rest = P.SPECIES.filter(function (s) { return !state.seen[s.id]; });
        if (rest.length) {
            list.appendChild(line('', 'h2', T('Chưa gặp', 'Not met yet')));
            var un = el('div', 'unmet'); rest.forEach(function (s) { var q = el('div', s.virus ? 'wide' : ''), d = el('div'); q.appendChild(pic(s.id, true, 44)); d.appendChild(line('', 'b', tx(X.SPECIES[s.id].name))); d.appendChild(latin(s)); q.appendChild(d); un.appendChild(q); }); list.appendChild(un);
        }
        var head = el('div', 'head', '<h1>' + T('Sổ quan sát', 'Notebook') + '</h1>'), c = button('round', SVG.close, pause); c.setAttribute('aria-label', T('Đóng', 'Close')); head.appendChild(c);
        var sum = el('div', 'sum', '<b>' + T('Đã thấy ', 'Seen ') + all + '/' + P.SEEN_TOTAL + T(' đặc điểm', ' features') + '</b><div class="mile"><i style="transform:scaleX(' + all / P.SEEN_TOTAL + ')"></i></div>');
        if (bookPage === 'odds') return open([head, bookTabs(), oddsPage(), line('fine', 'p', T('Đây là số của game. ', 'These are the numbers of the game. ') + tx(X.ODDS_NOTE)), button('cta', T('Chơi tiếp', 'Continue'), close)]);
        if (bookPage === 'papers') return open([head, bookTabs()].concat(paperList(), [button('cta', T('Chơi tiếp', 'Continue'), close)]));
        if (bookPage === 'history') return open([head, bookTabs(), line('', 'h2', T('Lịch sử khoa học', 'Moments of science')), sum, historyList(), button('cta', T('Chơi tiếp', 'Continue'), close)]);
        open([head, bookTabs(), sum, list, line('fine', 'p', tx(X.ODDS_NOTE)), line('fine', 'p', T('Hình vẽ cách điệu: sinh vật thật không có khuôn mặt như vậy và ở chế độ toàn cảnh kích thước không theo tỉ lệ. Luật chơi là mô hình đơn giản.', 'The drawings are stylised: real microbes have no such faces and the overview is not to scale. The rules are a simple model.')), button('cta', T('Chơi tiếp', 'Continue'), close)]);
    }
    function welcome(got) { open([line('', 'h1', T('Giọt nước vẫn sống', 'The drop lived on')), line('big', 'div', '+' + short(got.amount)), line('sub', 'p', T('sinh khối trong ', 'biomass in ') + span(got.seconds) + T(' bạn vắng', ' away') + (got.capped ? T(' (tính tối đa 8 giờ)', ' (8 hours at most)') : '')), know(), button('cta', T('Chơi tiếp', 'Continue'), close)]); }

    function finish() {
        begin();
        var r = P.pack(state); if (!r) return;
        inRound = false; G9K.roundEnd(r.score); write(); FX.sound('win'); 
        var crew = el('div', 'crew'); P.SPECIES.forEach(function (s) { if (r.n[s.id]) { var p = pic(s.id, false, 50); p.appendChild(el('u', '', '×' + r.n[s.id])); crew.appendChild(p); } });
        var stats = el('div', 'stats', [['+' + num(r.cysts), T('bào nang', 'cysts')], [r.kinds + '/' + P.LIVING.length, T('nhóm', 'kinds')], [r.good, T('đột biến có lợi', 'helpful mutations')], [clockText(Math.round(r.time)), T('thời gian', 'time')]].map(function (c) { return '<div><b>' + c[0] + '</b>' + c[1] + '</div>'; }).join(''));
        var chosen = P.habitatOpen(state, r.habitat) ? r.habitat : 'pond', places = el('div', 'places'); places.setAttribute('role', 'radiogroup');
        // Suggest the newest place the player has just reached.
        P.HABITATS.forEach(function (h) { if (P.habitatOpen(state, h.id) && !state.bestBy[h.id]) chosen = h.id; });
        P.HABITATS.forEach(function (h) {
            var open = P.habitatOpen(state, h.id), b = button('', '', function () { chosen = h.id; FX.sound('tap'); mark(); }); b.setAttribute('role', 'radio'); b.disabled = !open; b.dataset.h = h.id;
            b.appendChild(line('', 'b', tx(X.HABITATS[h.id].name))); b.appendChild(document.createTextNode(open ? tx(X.HABITATS[h.id].text) : T('Cần ' + h.need + ' bào nang', 'Needs ' + h.need + ' cysts'))); places.appendChild(b);
        });
        function mark() { [].forEach.call(places.children, function (b) { b.setAttribute('aria-checked', String(b.dataset.h === chosen)); }); } mark();
        open([line('', 'h1', T('Hệ sinh thái của bạn', 'Your ecosystem')), r.record ? line('band', 'div', T('Kỷ lục mới', 'New best')) : null, starLine(r.score), crew, stats, know(), line('sub', 'p', T('Nhỏ giọt mới ở đâu?', 'Where will the next drop come from?')), places, button('cta', T('Nhỏ giọt mới', 'Start the new drop'), function () {
            P.start(state, chosen); doneCard = null; doneFor = 0; life.set(state, true); write(); rankUp(r);
        })]);
    }

    /** The step up between two drops: what it brings, what starts over, what stays. Everything here is read from the state. */
    function rankUp(r) {
        var before = state.cysts - r.cysts, name = tx(X.HABITATS[state.habitat].name), top = el('div', 'rise'), i;
        top.appendChild(el('div', 'rays'));
        for (i = 0; i < 7; i++) { var st = el('i', 'fly', SVG.star); st.style.left = 8 + i * 14 + '%'; st.style.animationDelay = i % 4 * 0.18 + 's'; st.style.fontSize = 14 + i % 3 * 7 + 'px'; top.appendChild(st); }
        var art = el('canvas'); art.width = art.height = 260; PondArt.icon(art, 'tardigrade', 0, false); top.appendChild(art);
        top.appendChild(line('', 'h1', T('Giọt thứ ' + (state.drops + 1), 'Drop no. ' + (state.drops + 1)))); top.appendChild(line('place', 'div', name));
        function boost(c) { return x((1 + P.CYST_BONUS * c).toFixed(2).replace(/\.?0+$/, '')); }
        var gain = el('div', 'gainLine', '<small>' + T('Sinh khối nhờ bào nang', 'Biomass from cysts') + '</small><b>' + boost(before) + ' → <em>' + boost(state.cysts) + '</em></b>');
        function column(cls, title, items) { var c = el('div', cls); c.appendChild(line('', 'b', title)); items.forEach(function (t) { c.appendChild(line('', 'span', t)); }); return c; }
        var two = el('div', 'twoCols');
        two.appendChild(column('again', T('Làm lại từ đầu', 'Starts over'), [T('Sinh khối', 'Biomass'), T('Các đàn', 'Groups'), T('Đặc điểm, thích nghi', 'Traits, adaptation'), T('Ống nhỏ giọt', 'Dropper'), T('Yêu cầu và sao của giọt', 'Tasks and stars of a drop')]));
        two.appendChild(column('keep', T('Giữ lại', 'Stays'), [num(state.cysts) + T(' bào nang', ' cysts'), T('Sao nhiều nhất: ', 'Most stars: ') + state.best + '/' + P.MAX_STARS, T('Sổ quan sát: ', 'Notebook: ') + P.seenAll(state) + '/' + P.SEEN_TOTAL, T('Mốc lịch sử: ', 'Moments: ') + P.historyOpen(state).length + '/' + P.HISTORY.length]));
        var opened = P.HABITATS.filter(function (h) { return h.need > before && h.need <= state.cysts; }), news = null;
        if (opened.length) { news = el('div', 'news'); news.appendChild(line('', 'b', T('Mở mới', 'Newly open'))); opened.forEach(function (h) { var p = el('p'), n = el('strong'); n.textContent = tx(X.HABITATS[h.id].name) + ': '; p.appendChild(n); p.appendChild(document.createTextNode(tx(X.HABITATS[h.id].text))); news.appendChild(p); }); }
        open([top, gain, two, news, button('cta', T('Bắt đầu nuôi', 'Start growing'), function () { tab = 'life'; close(); showTab(); say('<em>' + name + ':</em> ' + tx(X.HABITATS[state.habitat].text), 6); })]).classList.add('up');
    }
    /** A small note when the notebook opens a moment of history. It never stops the game and leaves by itself. */
    function canWrite() { return P.PAPERS.some(function (q) { return P.paperOpen(state, q.id); }); }
    var noted = P.historyOpen(state).length, noteFor = 0, wrote = canWrite();
    function note(text, sec) { var t = $('toast'); t.hidden = true; t.textContent = text; void t.offsetWidth; t.hidden = false; noteFor = sec; }
    function notebookNote(dt) {
        var n = P.historyOpen(state).length, t = $('toast');
        if (n > noted) { note( T('Sổ quan sát: ' + P.seenAll(state) + ' đặc điểm. Mở mốc năm ', 'Notebook: ' + P.seenAll(state) + ' features. Opened the year ') + X.HISTORY[P.HISTORY[n - 1]].year, 2.6); }
        noted = n;
        if (!wrote && canWrite()) { wrote = true; later(T('Sổ quan sát đủ trang để viết bài khoa học đầu tiên', 'The notebook has enough pages for a first paper')); }
        if (noteFor > 0) { noteFor -= dt; if (noteFor <= 0) t.hidden = true; }
        else if (waiting.length) note(waiting.shift(), 2.5);
    }

    // ─── Breeding page ───────────────────────────────────────────────────────
    var breedTab = 'algae', picked = [], breedOpen = false, breedDraw = null;
    function geneText(s) { return s.map(function (g, i) { return 'ABCD'[i][g ? 'toUpperCase' : 'toLowerCase'](); }).join(''); }
    function strainCard(s, cls) {
        var b = el('button', 'genLine ' + (cls || '')); b.type = 'button'; b.appendChild(pic('algae', false, 40));
        var d = el('span', 'genes'); s.forEach(function (g, i) { var q = el('i', g ? 'on' : ''); q.textContent = 'ABCD'[i][g ? 'toUpperCase' : 'toLowerCase'](); d.appendChild(q); }); b.appendChild(d);
        b.setAttribute('aria-label', T('Giống ', 'Line ') + geneText(s) + ', ' + P.goodGenes(s) + '/' + P.BREED.genes + T(' gen tốt', ' good genes')); return b;
    }
    /** Two cells swim together while the cross lasts. */
    function pairScene(id, part) {
        var c = document.createElement('canvas'), k = Math.min(3, Math.max(2, devicePixelRatio || 1)); c.width = 300 * k; c.height = 110 * k; c.className = 'pairScene'; c.setAttribute('aria-hidden', 'true');
        var g = c.getContext('2d'), t = 0;
        breedDraw = function (dt) {
            t += dt; var p = part(), near = id === 'algae' ? 24 : 0, gap = near + (1 - Math.min(1, p * 2.2)) * 84, L = id === 'algae' ? 58 : 112;
            g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, 300, 110);
            if (p > 0.45 && p < 1) { g.beginPath(); g.arc(150, 55, 34 + 4 * Math.sin(t * 5), 0, 7); g.fillStyle = 'rgba(255,214,102,.45)'; g.fill(); }
            [-1, 1].forEach(function (s) { g.save(); if (id === 'algae') { g.translate(150 + s * gap, 55); g.rotate(s < 0 ? 0 : Math.PI); PondArt.draw(g, id, L, { t: t + s, px: L * k, v: s < 0 ? 0 : 1, a: s < 0 ? 0 : Math.PI }); } else { g.translate(150 + s * gap * 0.7, 55 + s * (13 + gap * 0.1)); PondArt.draw(g, id, L, { t: t + s, px: L * k, v: s < 0 || p >= 1 ? 0 : 1, a: 0 }); } g.restore(); });
        };
        breedDraw(0); return c;
    }
    function chart(rows) {
        var W = 280, H = 84, n = Math.max(2, rows.length), px = function (i) { return 26 + i * (W - 40) / (n - 1); }, py = function (v) { return H - 14 - v * (H - 26) / P.BREED.genes; };
        function path(k) { return rows.map(function (r, i) { return (i ? 'L' : 'M') + px(i).toFixed(1) + ' ' + py(r[k]).toFixed(1); }).join(''); }
        var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + T('Số gen tốt qua các thế hệ', 'Good genes over the generations') + '">';
        [0, 2, 4].forEach(function (v) { s += '<path class="grid" d="M22 ' + py(v) + 'H' + (W - 8) + '"/><text x="14" y="' + (py(v) + 4) + '">' + v + '</text>'; });
        s += '<path class="avg" d="' + path(0) + '"/><path class="top" d="' + path(1) + '"/>'; rows.forEach(function (r, i) { s += '<circle cx="' + px(i) + '" cy="' + py(r[1]) + '" r="4"/>'; });
        var d = el('div', 'chart', s + '</svg>'); d.appendChild(el('div', 'webKey', '<span><i style="background:#2f9e63"></i>' + T('Con tốt nhất', 'Best young') + '</span><span><i style="background:#b9a7ee"></i>' + T('Trung bình', 'Average') + '</span>')); return d;
    }
    function square(a, b, c) {
        var g1 = c.differ[0], g2 = c.differ[1], L = 'ABCD', box = el('div', 'cross2'), up = function (g, on) { return on ? L[g] : L[g].toLowerCase(); };
        [1, 0].forEach(function (x1) { [1, 0].forEach(function (y1) { var q = el('i', x1 && y1 ? 'on' : ''); q.textContent = up(g1, x1) + up(g2, y1); box.appendChild(q); }); }); return box;
    }
    function breedAlgae(parts) {
        var b = state.breed, i = picked[0], j = picked[1], top = el('p', 'fine'); top.textContent = tx(X.BREED.algae); parts.push(top);
        if (b.left > 0) { parts.push(pairScene('algae', function () { return 1 - state.breed.left / P.BREED.seconds; }), line('sub', 'p', T('Hai giống đang hợp lại…', 'The two lines are joining…'))); return; }
        if (b.kids) {
            parts.push(line('', 'h2', T('Chọn một con để giữ', 'Choose one to keep'))); var g = el('div', 'strains'), best = Math.max.apply(null, b.kids.map(P.goodGenes));
            b.kids.forEach(function (s, k) { var c = strainCard(s, P.goodGenes(s) === best ? 'best' : ''); c.onclick = function () { var was = P.bestStrain(state); P.keepYoung(state, k, day()); picked = []; FX.sound(P.bestStrain(state) > was ? 'win' : 'good'); write(); breedPage(); }; g.appendChild(c); });
            parts.push(g, button('plain', T('Không giữ con nào', 'Keep none'), function () { P.keepYoung(state, -1); write(); breedPage(); })); return;
        }
        parts.push(line('', 'h2', T('Chọn hai giống để lai', 'Choose two lines to cross')));
        var list = el('div', 'strains');
        b.strains.forEach(function (s, k) { var c = strainCard(s, picked.indexOf(k) >= 0 ? 'on' : ''); c.setAttribute('aria-pressed', String(picked.indexOf(k) >= 0)); c.onclick = function () { var at = picked.indexOf(k); if (at >= 0) picked.splice(at, 1); else { picked.push(k); if (picked.length > 2) picked.shift(); } FX.sound('tap'); breedPage(); }; list.appendChild(c); }); parts.push(list);
        if (picked.length === 2) {
            var c = P.crossChance(b.strains[i], b.strains[j]), odds = el('div', 'odds');
            if (!c.differ.length) odds.appendChild(line('', 'p', T('Hai giống này giống hệt nhau, con cũng sẽ như vậy.', 'These two are the same, and so will be their young.')));
            else {
                if (c.differ.length >= 2) odds.appendChild(square(b.strains[i], b.strains[j], c));
                odds.appendChild(line('', 'p', T('Mỗi con có ' + (c.differ.length > 1 ? c.differ.map(function () { return '1/2'; }).join(' × ') + ' = ' : '') + '1/' + c.of + ' khả năng mang mọi gen tốt của cả hai bên.', 'Each young has a ' + (c.differ.length > 1 ? c.differ.map(function () { return '1/2'; }).join(' × ') + ' = ' : '') + '1/' + c.of + ' chance of all the good genes of both sides.')));
            }
            parts.push(odds);
        }
        var why = P.crossBlock(state, i, j), go = button('cta', T('Lai hai giống', 'Cross them'), function () { if (P.cross(state, picked[0], picked[1])) { FX.sound('drop'); breedPage(); } }); go.disabled = !!why; parts.push(go);
        if (why === 'young') parts.push(line('fine', 'p', T('Cần 10 đàn tảo lục đã lớn.', 'You need 10 grown groups of green algae.')));
        if (b.chart.length) parts.push(chart(b.chart));
        parts.push(line('fine', 'p', tx(X.BREED.chosen)));
        var key = el('p', 'fine'); key.textContent = X.BREED.genes.map(function (g, k) { return 'ABCD'[k] + ': ' + tx(g).toLowerCase(); }).join(' · ') + T('. Chữ hoa là gen có lợi trong game. Đây là gen minh hoạ, không phải gen có thật. Giống tốt nhất giúp tảo lục ', '. A capital letter helps in this game. These genes are examples, not real ones. The best line gives green algae ') + x(Math.round((1 + P.BREED.algae * (P.bestStrain(state) - 1)) * 10) / 10) + '.'; parts.push(key);
    }
    function breedParamecium(parts) {
        var b = state.breed; parts.push(line('fine', 'p', tx(X.BREED.paramecium)));
        parts.push(pairScene('paramecium', function () { return state.breed.joined ? 1 : state.breed.conj > 0 ? 1 - state.breed.conj / P.BREED.seconds : 0; }));
        if (b.joined) parts.push(line('sub', 'p', tx(X.BREED.joined)));
        else { var go = button('cta', b.conj > 0 ? T('Đang tiếp hợp…', 'Conjugating…') : T('Cho tiếp hợp', 'Let them conjugate'), function () { if (P.conjugate(state)) { FX.sound('drop'); breedPage(); } }); go.disabled = b.conj > 0 || b.left > 0 || state.n.paramecium < P.BREED.grown; parts.push(go); if (state.n.paramecium < P.BREED.grown) parts.push(line('fine', 'p', T('Cần 10 đàn trùng giày đã lớn.', 'You need 10 grown groups of paramecia.'))); }
    }
    function breedOthers(parts) {
        parts.push(chipSays(tx(X.BREED.chip)));
        var list = el('div', 'book'); P.SPECIES.forEach(function (s) { if (!X.BREED.why[s.id]) return; var k = el('div', 'know'), d = el('div'); k.appendChild(pic(s.id, false, 64)); d.appendChild(line('', 'b', tx(X.SPECIES[s.id].name))); d.appendChild(line('', 'p', tx(X.BREED.why[s.id]))); k.appendChild(d); list.appendChild(k); }); parts.push(list);
    }
    function breedPage() {
        var keep = $('veil').querySelector('.sheet'), again = !!keep && breedOpen && !$('veil').hidden, at = again ? keep.scrollTop : 0;
        breedDraw = null; var head = el('div', 'head', '<h1>' + T('Chọn giống', 'Breeding') + '</h1>'), c = button('round', SVG.close, close); c.setAttribute('aria-label', T('Đóng', 'Close')); head.appendChild(c);
        var n = el('div', 'tabs bookTabs'); n.setAttribute('role', 'tablist');
        [['algae', T('Tảo lục', 'Green algae')], ['paramecium', T('Trùng giày', 'Paramecia')], ['others', T('Nhóm khác', 'Others')]].forEach(function (d) { var b = button('b-' + d[0], d[1], function () { breedTab = d[0]; breedPage(); }); b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', String(breedTab === d[0])); n.appendChild(b); });
        var parts = [head, n]; ({ algae: breedAlgae, paramecium: breedParamecium, others: breedOthers })[breedTab](parts);
        var sheet = open(parts); if (again) sheet.classList.add('calm'); sheet.scrollTop = at; breedOpen = true;
    }

    // ─── The clock ───────────────────────────────────────────────────────────
    function geneIdle() { var o = P.ODDS; return P.groups(state) < 5 ? T('Nuôi đủ 5 đàn để thấy đột biến', 'Raise 5 groups to see mutations') : T('Trong game: ', 'In this game: ') + '<em class="good">' + T('lợi ', 'helps ') + o.good * 100 + '%</em> · <em class="neutral">' + T('trung tính ', 'neutral ') + o.neutral * 100 + '%</em> · <em class="bad">' + T('hại ', 'harms ') + o.bad * 100 + '%</em>'; }
    function frame(now) {
        requestAnimationFrame(frame);
        if (document.hidden) return;
        var dt = Math.min(0.25, Math.max(0, (now - last) / 1000)); last = now;
        if (paused) { if (breedOpen) { if (breedDraw && !still) breedDraw(dt); if (P.stepBreed(state, dt, Math.random).length) { FX.sound('good'); write(); breedPage(); } } return; }
        events(P.step(state, dt, Math.random)); life.frame(dt);
        $('geneFill').style.transform = 'scaleX(' + state.gen / 100 + ')';
        if (message > 0) message -= dt; if (message <= 0 && message > -9) { $('geneText').innerHTML = '<span>' + geneIdle() + '</span>'; message = P.groups(state) < 5 ? 0 : -10; }
        notebookNote(dt);
        if (howFor > 0) howFor -= dt;
        if (doneFor > 0) { doneFor -= dt; if (doneFor <= 0) doneCard = null; }
        tick -= dt; if (tick <= 0) { tick = 0.2; firstSeen(); refresh(); }
        saveIn -= dt; if (saveIn <= 0) { saveIn = 5; write(); }
    }
    function back(at) {
        var sec = (Date.now() - at) / 1000; if (!(sec > 5) || !P.rate(state)) return;
        var got = P.away(state, sec); life.set(state); write();
        if (got.seconds >= 120 && $('veil').hidden) { life.frame(0.016); welcome(got); }
    }
    var hiddenAt = 0;
    document.addEventListener('visibilitychange', function () { if (document.hidden) { hiddenAt = Date.now(); write(); } else { last = performance.now(); if (hiddenAt) back(hiddenAt); hiddenAt = 0; } });
    addEventListener('pagehide', write);
    var sizing = 0; addEventListener('resize', function () { clearTimeout(sizing); sizing = setTimeout(function () { if (tab === 'web' && !tabs.web.offsetWidth) { tab = 'life'; showTab(); } life.resize(); life.set(state, true); if (paused) life.frame(0.016); }, 120); });

    showTab(); life.frame(0.016); $('geneText').innerHTML = '<span>' + geneIdle() + '</span>'; message = 0;
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(refresh);
    if (returning) back(returning);
    last = performance.now(); requestAnimationFrame(frame); G9K.ready();
})();
