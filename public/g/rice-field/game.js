/** Chip Chăm Ruộng Lúa · screens, buttons, saving and rounds (docs/nghiep-vu/85-rice-field.md). Game9K's own code. */
(function () {
    'use strict';
    var R = RiceCore, X = RiceText, KEY = 'g9k_rice_field_v1', vi = document.documentElement.lang === 'vi';
    var calm = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    function $(id) { return document.getElementById(id); }
    function tx(p) { return T(p[0], p[1]); }
    function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; }
    function button(cls, html, go) { var b = el('button', cls, html); b.type = 'button'; b.onclick = go; return b; }
    function dec(n, d) { return n.toLocaleString(vi ? 'vi-VN' : 'en-US', { maximumFractionDigits: d, minimumFractionDigits: 0 }); }
    function fmt(n) {
        if (n < 10) return dec(Math.floor(n * 10) / 10, 1);
        if (n < 1000) return dec(Math.floor(n), 0);
        var u = ['K', 'M', 'B', 'T'], i = -1;
        while (n >= 1000 && i < 3) { n /= 1000; i++; }
        return dec(n, n < 10 ? 2 : n < 100 ? 1 : 0) + u[i];
    }
    function clock(sec) { var h = Math.floor(sec / 3600), m = Math.round(sec % 3600 / 60); return h ? h + T(' giờ ', ' h ') + (m ? m + T(' phút', ' min') : '') : Math.max(1, m) + T(' phút', ' min'); }

    // ─── Icons ───────────────────────────────────────────────────────────────
    function leafSvg(body, edge) { return '<svg viewBox="0 0 48 48" stroke="none"><path d="M6 43C7 21 20 7 43 5 41 27 29 41 6 43z" fill="' + (edge || body) + '" stroke="#1f3d2b" stroke-width="2.2"/><path d="M12 38c2-15 11-25 26-28-2 15-11 26-26 28z" fill="' + body + '"/><path d="M8 41C18 30 27 20 39 9" stroke="#fff" stroke-opacity=".75" stroke-width="2.2" fill="none"/></svg>'; }
    var S24 = '<svg viewBox="0 0 24 24">', S48 = '<svg viewBox="0 0 48 48" stroke="#1f3d2b" stroke-width="2.2">';
    var ICON = {
        pause: S24 + '<path d="M8 5v14M16 5v14" stroke-width="4"/></svg>', close: S24 + '<path d="M6 6l12 12M18 6L6 18" stroke-width="3.2"/></svg>',
        lens: S24 + '<circle cx="10.5" cy="10.5" r="6.5" fill="currentColor" fill-opacity=".15"/><path d="M15.5 15.5L21 21"/></svg>',
        more: S24 + '<path d="M12 3c4 5 6 7.500 6 11a6 6 0 0 1-12 0c0-3.500 2-6 6-11z" fill="currentColor" fill-opacity=".25"/><path d="M12 10.500v6M9 13.500h6"/></svg>',
        less: S24 + '<path d="M12 3c4 5 6 7.500 6 11a6 6 0 0 1-12 0c0-3.500 2-6 6-11z" fill="currentColor" fill-opacity=".25"/><path d="M9 13.500h6"/></svg>',
        star: S24 + '<path d="M12 2.6l2.9 6 6.5.8-4.800 4.500 1.300 6.500-5.900-3.200-5.900 3.200 1.300-6.500L2.600 9.400l6.500-.8z" fill="currentColor"/></svg>',
        leaf: leafSvg('#6cb944'),
        root: S48 + '<path d="M18 5h12l-1 12H19z" fill="#8cc85a"/><path d="M24 17v26M21 17c0 9-4 12-12 19M27 17c0 9 4 12 12 19M22 26c-2 6-4 9-7 15M26 26c2 6 4 9 7 15" stroke="#8a5a2c" stroke-width="4.6"/><path d="M24 17v26M21 17c0 9-4 12-12 19M27 17c0 9 4 12 12 19M22 26c-2 6-4 9-7 15M26 26c2 6 4 9 7 15" stroke="#f6e6bf" stroke-width="2"/></svg>',
        stem: S48 + '<rect x="14" y="4" width="20" height="40" rx="6" fill="#8cc85a"/><path d="M14 24h20" /><path d="M21 38V10M18 14l3-4 3 4" stroke="#1f80b0" stroke-width="3"/><path d="M29 10v28M26 34l3 4 3-4" stroke="#d58b00" stroke-width="3"/></svg>',
        tiller: S48 + '<path d="M24 44V8M24 44C20 30 16 20 8 11M24 44c4-14 8-24 16-33M24 44c-5-9-10-14-20-18M24 44c5-9 10-14 20-18" stroke="#1f3d2b" stroke-width="6"/><path d="M24 44V8M24 44C20 30 16 20 8 11M24 44c4-14 8-24 16-33M24 44c-5-9-10-14-20-18M24 44c5-9 10-14 20-18" stroke="#77c04b" stroke-width="3"/></svg>',
        panicle: S48 + '<path d="M10 45C10 22 18 7 33 9c8 1 11 8 9 17" stroke="#6c9a3a" stroke-width="3"/>' + [[17, 18, 30], [23, 11, 60], [31, 8, 95], [38, 11, 130], [42, 19, 165], [41, 28, 190], [24, 20, 40], [32, 18, 80], [36, 25, 160], [34, 33, 185]].map(function (g) { return '<ellipse cx="' + g[0] + '" cy="' + g[1] + '" rx="3.300" ry="5.600" transform="rotate(' + g[2] + ' ' + g[0] + ' ' + g[1] + ')" fill="#ffc53d" stroke="#8f6000" stroke-width="1.500"/>'; }).join('') + '</svg>',
        chart: S48 + '<rect x="5" y="13" width="38" height="22" rx="4" fill="#fff"/><path d="M8 16h8v16H8z" fill="#d6e36a" stroke="none"/><path d="M16 16h8v16h-8z" fill="#9ccc4b" stroke="none"/><path d="M24 16h8v16h-8z" fill="#5a9f3c" stroke="none"/><path d="M32 16h8v16h-8z" fill="#2d6f37" stroke="none"/></svg>',
        tube: S48 + '<rect x="16" y="4" width="16" height="40" rx="4" fill="#fff"/><path d="M17 25h14v18H17z" fill="#6cc3e6" stroke="none"/><g fill="#1f3d2b" stroke="none"><circle cx="20.500" cy="29" r="1.500"/><circle cx="27.500" cy="29" r="1.500"/><circle cx="20.500" cy="35" r="1.500"/><circle cx="27.500" cy="35" r="1.500"/></g><path d="M4 22h12M32 22h12" stroke="#7a5236" stroke-width="3.400"/></svg>',
        azolla: S48 + '<path d="M4 34q5-4 10 0t10 0 10 0 10 0" stroke="#2f8fb8" stroke-width="3"/><g fill="#7cc256" stroke-width="1.800"><circle cx="14" cy="25" r="6"/><circle cx="23" cy="20" r="6.500"/><circle cx="33" cy="25" r="6"/><circle cx="24" cy="28" r="5"/></g><circle cx="29" cy="18" r="4" fill="#d47a5e" stroke-width="1.800"/></svg>',
    };
    var TINT = { auxin: '#7cc256', cytokinin: '#f2a03a', ethylene: '#58b6dc', gibberellin: '#c39af0', florigen: '#f2799a', aba: '#dfc15a' };
    function hormoneIcon(id) { return S48 + '<path d="M19 5h10M21 5v13L9 38a4 4 0 0 0 4 6h22a4 4 0 0 0 4-6L27 18V5" fill="#fff"/><path d="M16 29h16l6 10a3 3 0 0 1-3 4H13a3 3 0 0 1-3-4z" fill="' + TINT[id] + '" stroke="none"/><circle cx="21" cy="36" r="2" fill="#fff" stroke="none"/><circle cx="28" cy="33" r="1.600" fill="#fff" stroke="none"/></svg>'; }
    var SIGN = { N: leafSvg('#eccb45'), P: leafSvg('#28643f'), K: leafSvg('#7dbb4b', '#a9602a') };

    // ─── State ───────────────────────────────────────────────────────────────
    var s = load(), inRound = false, paused = false, tab = 'grow', field = RiceArt.Field($('field')), t = 0, drawT = 0, shown = {}, signSince = 0, bought = 0, lensId = 'stoma';
    function load() {
        var f = R.fresh();
        try {
            var o = JSON.parse(localStorage.getItem(KEY));
            if (!o || o.v !== 1 || !(o.total >= 0) || !(o.sugar >= 0) || !(o.stage >= 0 && o.stage < 6) || !o.n || !(o.n.leaf > 0) || !R.by(R.REGIONS, o.region) || !(o.level > -99) || !o.min || !o.did || !o.did.signs) return f;
            for (var k in f) if (o[k] === undefined) o[k] = f[k];
            return o;
        } catch (e) { return f; }
    }
    function save() { try { s.at = Date.now(); localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* private window */ } }
    function begin() { if (!inRound) { inRound = true; G9K.roundStart(); } }

    // ─── Notes on the scene ──────────────────────────────────────────────────
    var toastTimer = 0;
    function toast(text, ms) { var b = $('toast'); b.textContent = text; b.hidden = true; void b.offsetWidth; b.hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(function () { b.hidden = true; }, ms || 2600); }
    function set(id, v) { if (shown[id] !== v) { shown[id] = v; $(id).innerHTML = v; } }
    function flyStar(n) {
        FX.sound('good'); if (calm) return;
        var a = $('task').getBoundingClientRect(), b = $('starBox').getBoundingClientRect();
        for (var i = 0; i < n; i++) (function (i) {
            var f = el('span', 'flyStar star', ICON.star); f.style.left = a.left + 24 + 'px'; f.style.top = a.top + 14 + 'px'; document.body.appendChild(f);
            var m = f.animate([{ transform: 'none' }, { transform: 'translate(' + (b.left - a.left - 8) / 2 + 'px,' + ((b.top - a.top) * 0.75) + 'px) scale(1.5)' }, { transform: 'translate(' + (b.left - a.left - 8) + 'px,' + (b.top - a.top) + 'px) scale(.8)' }], { duration: 750, delay: i * 90, easing: 'ease-in-out', fill: 'backwards' });
            m.onfinish = function () { f.remove(); };
        })(i);
    }
    function events(list) {
        list.forEach(function (e) {
            if (e.type === 'task') { flyStar(e.stars); $('task').classList.add('done'); setTimeout(function () { $('task').classList.remove('done'); }, 700); }
            if (e.type === 'stage') { toast(tx(X.STAGES[e.id].name) + ' · ' + tx(X.STAGES[e.id].tip), 3600); FX.sound('win'); var p = scenePoint(); FX.burst(p.x, p.y, '#ffd45a', 18); build(); save(); }
            if (e.type === 'sign') { signSince = t; FX.sound('drop'); }
        });
    }
    function scenePoint() { var b = $('field').getBoundingClientRect(), p = field.center(); return { x: b.left + p.x, y: b.top + p.y }; }

    // ─── Playing ─────────────────────────────────────────────────────────────
    function touchPlant(x, y) {
        if (paused) return; begin();
        var v = R.tap(s); field.bump(); FX.float(x + Math.random() * 44 - 22, y - 14 - Math.random() * 12, '+' + fmt(v), '#ffe27a'); FX.burst(x, y, '#ffd45a', 4); FX.sound('tap'); refresh();
    }
    $('field').addEventListener('pointerdown', function (e) { touchPlant(e.clientX, e.clientY); });
    addEventListener('keydown', function (e) {
        if (e.code === 'Escape' && !$('veil').hidden && closing) closing();
        if (e.code === 'Space' && $('veil').hidden && (e.target === document.body || e.target === null)) { e.preventDefault(); if (!e.repeat) { var p = scenePoint(); touchPlant(p.x, p.y); } }
    });
    function waterBy(d) { begin(); R.water(s, d); FX.sound('drop'); refresh(); }
    $('bMore').onclick = function () { waterBy(1); }; $('bLess').onclick = function () { waterBy(-1); };
    function feed(m, b) {
        begin(); var was = s.sign, r = R.feed(s, m), at = b.getBoundingClientRect();
        if (r.right) { FX.sound('good'); FX.float(at.left + at.width / 2, at.top, '+' + fmt(r.gain), '#ffe27a'); var p = scenePoint(); FX.burst(p.x, p.y, '#9be36a', 20); }
        if (r.lean) FX.sound('bad');
        toast((r.right ? T('Đúng rồi, lá đang hồi lại.', 'Right, the leaves are recovering.') : r.lean ? T('Nhiều đạm quá, cây vươn cao và dễ ngả.', 'Too much nitrogen: the plants grow tall and lean over.')
            : was ? T('Cây đang thiếu chất khác. Nhìn lại màu lá nhé.', 'It is short of something else. Look at the leaves again.') : T('Đất đã đủ hơn.', 'The soil has more of it now.')) + ' ' + tx(X.SAFE), 3200);
        refresh();
    }

    // ─── Panel ───────────────────────────────────────────────────────────────
    var TABS = [['grow', T('Cây lúa', 'Plant')], ['hormone', 'Hormone'], ['tools', T('Dụng cụ', 'Tools')], ['crop', T('Gặt', 'Harvest')]], rows = {};
    TABS.forEach(function (d) { var b = button('t-' + d[0], d[1], function () { openTab(d[0]); FX.sound('tap'); }); b.setAttribute('role', 'tab'); $('tabs').appendChild(b); });
    var opened = { crop: false };
    function openTab(id) { tab = id; if (id === 'crop') opened.crop = true; build(); $('pages').scrollTop = 0; }
    function row(icon, name) { var r = el('div', 'row'); r.appendChild(el('div', 'pic', icon)); var m = el('div'); m.head = el('h3', '', name); m.appendChild(m.head); m.text = el('p'); m.appendChild(m.text); r.main = m; r.appendChild(m); return r; }
    function wide() { return innerWidth >= 900 && innerHeight > 500; }
    function build() {
        if (wide() && tab === 'hormone') tab = 'grow';
        rows = {}; var page = el('div', 'page'); $('pages').innerHTML = ''; $('pages').appendChild(page);
        [].forEach.call($('tabs').children, function (b) { b.setAttribute('aria-selected', String(b.classList.contains('t-' + tab))); });
        if (tab === 'grow') R.ORGANS.forEach(function (o) {
            var r = row(ICON[o.id], tx(X.ORGANS[o.id].name)); r.miles = el('div', 'miles', '<i></i>'); if (o.chain) r.main.appendChild(r.miles);
            r.buy = button('buy', '', function () { buyOrgan(o.id, r); }); r.appendChild(r.buy); page.appendChild(r); rows[o.id] = r;
        });
        if (tab === 'hormone' || (tab === 'grow' && wide())) {
            if (tab === 'grow') page.appendChild(el('h3', 'sub', 'Hormone'));
            page.appendChild(el('p', 'note', T('Hormone chỉ cần rất ít cũng báo cho cây lớn, ra nhánh hay ra hoa. Mỗi vụ bật lại.', 'Tiny amounts of hormone tell a plant to grow, branch or flower. Switch them on again each crop.')));
            R.HORMONES.forEach(function (h) { var r = row(hormoneIcon(h.id), tx(X.HORMONES[h.id].name)); r.main.text.textContent = tx(X.HORMONES[h.id].does); r.buy = button('buy', '', function () { begin(); if (R.buyHormone(s, h.id)) { FX.sound('win'); var p = scenePoint(); FX.burst(p.x, p.y, TINT[h.id], 24); refresh(); save(); } }); r.appendChild(r.buy); page.appendChild(r); rows[h.id] = r; });
        }
        if (tab === 'tools') {
            R.TOOLS.forEach(function (d) { var r = row(ICON[d.id], tx(X.TOOLS[d.id].name)); r.main.text.textContent = tx(X.TOOLS[d.id].does); r.buy = button('buy', '', function () { begin(); if (R.buyTool(s, d.id)) { FX.sound('win'); refresh(); save(); } }); r.appendChild(r.buy); page.appendChild(r); rows[d.id] = r; });
            page.appendChild(button('plain', T('Dụng cụ này ngoài đời thế nào?', 'What are these in real life?'), toolFacts));
        }
        if (tab === 'crop') cropPage(page);
        refresh();
    }
    function buyOrgan(id, r) {
        begin(); if (!R.buy(s, id)) return; bought = 1; FX.sound('tap');
        var b = r.buy.getBoundingClientRect(); FX.burst(b.left + b.width / 2, b.top + 10, '#9be36a', 7); field.bump(); refresh();
    }
    function regionBonus(id) { return tx(X.ORGANS[R.by(R.REGIONS, id).organ].name) + ' ×1,25'.replace(',', vi ? ',' : '.'); }
    function cropPage(page) {
        var c = el('div', 'cropCard'), done = R.ready(s); page.appendChild(c); rows.crop = done;
        c.innerHTML = '<div class="big">' + (done ? T('Lúa chín rồi', 'The rice is ripe') : T('Lúa chưa chín', 'Not ripe yet')) + '</div>';
        c.appendChild(el('p', '', done ? T('Gặt được ', 'This harvest gives ') + '<b id="cropSeeds"></b>' + T(' hạt giống để gieo vụ sau. Mỗi hạt giúp cây làm ra thêm 8% đường, giữ mãi.', ' seeds for the next crop. Each one adds 8% more sugar, for good.') : T('Khi cây tới ngày 120, bạn gặt và giữ lại hạt giống cho vụ sau.', 'On day 120 you can harvest and keep seeds for the next crop.')));
        c.appendChild(el('p', 'small', T('Ngoài đời, nông dân chọn những hạt chắc và khoẻ để làm giống.', 'In real life, farmers pick full, healthy grains for seed.')));
        var b = button('cta', T('Gặt vụ này', 'Harvest this crop'), finish); b.id = 'cropGo'; b.disabled = !done; c.appendChild(b);
        if (done && s.stars < R.MAX_STARS) c.appendChild(el('p', 'small', T('Vẫn còn yêu cầu chưa xong. Bạn gặt lúc nào cũng được.', 'Some tasks are still open. Harvest whenever you like.')));
        regions(page, false);
    }
    function regions(box, pick) {
        R.REGIONS.forEach(function (g) {
            var open = R.regionOpen(s, g.id), right = open ? (s.bestBy[g.id] ? s.bestBy[g.id] + '/30 ' + T('sao', 'stars') : T('chưa gặt', 'no harvest yet')) : T('cần ', 'needs ') + g.need + T(' hạt giống', ' seeds');
            var html = '<b>' + tx(X.REGIONS[g.id].name) + '</b><span>' + right + '</span><small>' + T('Trong game: ', 'In the game: ') + regionBonus(g.id) + '</small>', r = pick ? button('region', html, function () { pick(g.id); }) : el('div', 'region' + (g.id === s.region ? ' on' : ''), html);
            if (pick) { r.disabled = !open; r.dataset.id = g.id; } box.appendChild(r);
        });
    }

    // ─── Every tenth of a second ─────────────────────────────────────────────
    function link(id, weak, cap) { return '<div class="node' + (weak ? ' weak' : '') + '"><span><b>' + tx(X.ORGANS[id].name) + '</b></span><span>' + (weak ? T('yếu', 'weak') : id === 'root' ? T('hút', 'take') : id === 'stem' ? T('dẫn', 'carry') : T('tạo', 'make')) + ' ' + fmt(cap) + '</span></div>'; }
    function refresh() {
        var r = R.rate(s), weak = R.weak(s), i;
        set('sugar', fmt(s.sugar)); set('rate', T('đường · +', 'sugar · +') + fmt(r) + T('/giây', '/s'));
        set('starBox', '<span class="star">' + ICON.star + '</span><b>' + s.stars + '</b>');
        var html = ''; for (i = 0; i < 6; i++) html += '<i style="--k:' + (i < s.stage ? 1 : i === s.stage ? R.stagePart(s).toFixed(2) : 0) + '"></i>';
        set('stages', html); set('day', T('Ngày ', 'Day ') + R.day(s) + '/120 · ' + tx(X.STAGES[R.STAGES[s.stage].id].name));
        // water
        var b = R.band(s), span = R.WATER_HIGH - R.WATER_LOW, y = function (v) { return (R.WATER_HIGH - v) / span * 100; }, fits = R.waterFits(s), out = s.level < b[0] || s.level > b[1];
        $('zone').style.top = y(b[1]) + '%'; $('zone').style.height = y(b[0]) - y(b[1]) + '%'; document.querySelector('.soilLine').style.top = y(0) + '%'; $('mark').style.top = y(s.level) + '%';
        set('cm', dec(Math.round(s.level), 0).replace('-0', '0') + ' cm'); $('gauge').classList.toggle('off', !fits);
        $('bMore').classList.toggle('hint', out && s.level < b[0] && !fits); $('bLess').classList.toggle('hint', out && s.level > b[1] && !fits);
        // minerals
        var box = $('minerals'), chart = !!s.tools.chart; box.classList.toggle('ask', !!s.sign);
        [].forEach.call(box.children, function (m) { var id = m.dataset.id; m.classList.toggle('dim', chart && !!s.sign && s.sign !== id); m.classList.toggle('low', s.sign === id); m.lastChild.hidden = !chart; m.lastChild.style.transform = 'scaleX(' + Math.max(0.03, s.min[id] / 100) + ')'; });
        if (s.sign) set('bubble', SIGN[s.sign] + '<span><b>' + tx(X.MINERALS[s.sign].sign) + '</b><br>' + T('Cây thiếu chất gì?', 'Which mineral is missing?') + '</span>'); $('bubble').hidden = !s.sign;
        // chain
        var caps = ['root', 'stem', 'leaf'].map(function (id) { return R.cap(s, id); }), even = Math.max.apply(0, caps) === Math.min.apply(0, caps);
        set('chain', link('root', !even && weak === 'root', caps[0]) + '<span class="to">→</span>' + link('stem', !even && weak === 'stem', caps[1]) + '<span class="to">→</span>' + link('leaf', !even && weak === 'leaf', caps[2]));
        // task
        var k = s.task;
        if (k < R.TASKS.length) {
            var d = R.TASKS[k], p = R.progress(s, k), text = d.id === 'region' ? X.REGIONS[s.region].task : X.TASKS[d.id];
            set('taskStars', String(d.stars)); set('taskText', tx(text)); set('taskCount', p.goal > 1 ? Math.floor(p.have) + '/' + p.goal : ''); $('taskFill').style.transform = 'scaleX(' + p.have / p.goal + ')'; $('taskGo').hidden = !GO[goal()];
        } else { set('taskStars', '30/30'); set('taskText', T('Đủ sao của vụ này. Gặt lúc nào cũng được.', 'All stars for this crop. Harvest whenever you like.')); set('taskCount', ''); $('taskFill').style.transform = 'none'; $('taskGo').hidden = false; }
        var cropTab = $('tabs').querySelector('.t-crop'); cropTab.classList.toggle('isNew', R.ready(s) && !opened.crop);
        $('tabs').querySelector('.t-hormone').classList.toggle('isNew', !rows.auxin && R.HORMONES.some(function (h) { return !s.h[h.id] && s.stage >= h.stage && s.sugar >= h.cost; }));
        // panel
        if (tab === 'grow') R.ORGANS.forEach(function (o) {
            var w = rows[o.id], n = s.n[o.id], c = R.cost(s, o.id), open = R.open(s, o.id), text;
            if (!open) text = T('Mở ở giai đoạn ', 'Opens at ') + (vi ? tx(X.STAGES[R.STAGES[o.stage].id].name).toLowerCase() : tx(X.STAGES[R.STAGES[o.stage].id].name).toLowerCase());
            else { var after = R.rateAfter(s, o.id); text = after > r * 1.00001 ? '<span class="up">' + fmt(r) + ' → <b>' + fmt(after) + '</b>' + T('/giây', '/s') + '</span>' : T('Chưa tăng: chờ ', 'No gain yet: waits for ') + tx(X.ORGANS[weak === o.id ? other(o.id, caps) : weak].name).toLowerCase(); w.main.text.className = after > r * 1.00001 ? '' : 'warn'; }
            var head = tx(X.ORGANS[o.id].name) + (n ? ' <em>' + T('bậc ', 'lv ') + n + '</em>' : ''); if (w.h !== head) { w.h = head; w.main.head.innerHTML = head; }
            if (w.t !== text) { w.t = text; w.main.text.innerHTML = text; }
            if (o.chain) { var nx = R.nextMile(n), pv = [0, 10, 25, 50, 75, 100, 150, 200, 300].filter(function (m) { return m <= n; }).pop(); w.miles.firstChild.style.width = (nx ? (n - pv) / (nx - pv) * 100 : 100) + '%'; w.miles.title = nx ? T('Bậc ', 'Level ') + nx + ': ×2' : ''; }
            var label = fmt(c) + '<small>' + T('Nuôi +1', 'Grow +1') + '</small>'; if (w.b !== label) { w.b = label; w.buy.innerHTML = label; }
            w.buy.disabled = !open || s.sugar < c; w.classList.toggle('locked', !open); w.classList.toggle('weak', !even && weak === o.id);
        });
        if (rows.auxin) R.HORMONES.forEach(function (h) { sale(rows[h.id], !!s.h[h.id], s.stage >= h.stage ? '' : tx(X.STAGES[R.STAGES[h.stage].id].name), h.cost, T('Bật', 'Switch on')); });
        if (tab === 'tools') R.TOOLS.forEach(function (d) { sale(rows[d.id], R.hasTool(s, d.id), '', d.cost, d.id === 'azolla' ? T('Thả', 'Add') : T('Lắp', 'Set up')); });
        if (tab === 'crop') { if (rows.crop !== R.ready(s)) return build(); if ($('cropSeeds')) $('cropSeeds').textContent = R.seedsFor(s); }
        sideBar();
    }
    function other(id, caps) { var ids = ['root', 'stem', 'leaf']; return ids.filter(function (x, i) { return x !== id && caps[i] <= R.cap(s, id) + 1e-9; })[0] || id; }
    function sale(w, own, locked, cost, verb) {
        var label = own ? T('Đang có', 'In use') : locked ? T('Chờ', 'Wait') + '<small>' + locked + '</small>' : fmt(cost) + '<small>' + verb + '</small>';
        if (w.b !== label) { w.b = label; w.buy.innerHTML = label; } w.buy.disabled = !own && (!!locked || s.sugar < cost); w.buy.classList.toggle('own', own); w.classList.toggle('locked', !!locked);
    }
    function sideBar() {
        if (innerWidth < 1180) return;
        var html = '<h1>' + T('Chip Chăm Ruộng Lúa', 'Chip and the Rice Field') + '</h1><p class="small">' + tx(X.REGIONS[s.region].name) + ' · ' + T('vụ ', 'crop ') + (s.crops + 1) + '</p><h2>' + T('120 ngày của cây lúa', '120 days of a rice plant') + '</h2><div class="steps">';
        R.STAGES.forEach(function (g, i) { html += '<div class="stepLine' + (i === s.stage ? ' on' : i < s.stage ? ' past' : '') + '"><i>' + (i + 1) + '</i>' + tx(X.STAGES[g.id].name) + '<span>' + g.from + '–' + g.to + '</span></div>'; });
        html += '</div><p class="small">' + T('Lúc này: ', 'Right now: ') + tx(X.STAGES[R.STAGES[s.stage].id].tip).toLowerCase() + '.</p><div class="facts4"><div><b>' + R.seenCount(s) + '/' + R.SEEN.length + '</b>' + T('điều đã thấy', 'things seen') + '</div><div><b>' + s.seeds + '</b>' + T('hạt giống', 'seeds') + '</div><div><b>×' + dec(R.seedTimes(s), 2) + '</b>' + T('đường nhờ giống', 'sugar from seeds') + '</div><div><b>' + s.best + '/30</b>' + T('sao nhiều nhất', 'most stars') + '</div></div><h2>' + T('Vùng trồng', 'Regions') + '</h2>';
        R.REGIONS.forEach(function (g) { html += '<div class="region' + (g.id === s.region ? ' on' : '') + '" style="min-height:0;padding:5px 9px"><b>' + tx(X.REGIONS[g.id].short) + '</b><span>' + (R.regionOpen(s, g.id) ? (s.bestBy[g.id] || 0) + '/30 ' + T('sao', 'stars') : T('cần ', 'needs ') + g.need + T(' hạt giống', ' seeds')) + '</span></div>'; });
        set('side', html);
    }

    // "Đi tới": bring the thing the task needs into view and light it for a moment.
    var GO = { leaf: 'grow', root: 'grow', stem: 'grow', tiller: 'grow', hormone: 'hormone', water: 'gauge', lens: 'lens', crop: 'crop' };
    function goal() {
        if (s.task >= R.TASKS.length) return 'crop'; var id = R.TASKS[s.task].id;
        if (id === 'chain') return ['root', 'stem', 'leaf'].sort(function (a, b) { return s.n[a] - s.n[b]; })[0];
        if (id === 'band') return 'water'; if (id === 'region') return { mekong: 'leaf', red: 'tiller', terrace: 'water', coast: 'hormone' }[s.region];
        return id;
    }
    $('taskGo').onclick = function () {
        var g = goal(), to = GO[g], node; if (to === 'lens') return lens(); if (to === 'gauge') node = $('bMore');
        else { openTab(to); node = rows[g]; if (g === 'hormone') node = rows[(R.HORMONES.filter(function (h) { return !s.h[h.id]; })[0] || R.HORMONES[0]).id]; if (to === 'crop') return; node.scrollIntoView({ block: 'nearest' }); }
        node.classList.add(to === 'gauge' ? 'hint' : 'glow'); setTimeout(function () { node.classList.remove('hint', 'glow'); }, 2600);
    };

    // ─── Still screens ───────────────────────────────────────────────────────
    var closing = null, lensTimer = 0, tip = 0;
    function sheet(title, wide) {
        paused = true; cancelAnimationFrame(lensTimer); var v = $('veil'), b = el('div', 'sheet' + (wide ? ' wide' : '')); v.innerHTML = ''; v.appendChild(b); v.hidden = false; $('toast').hidden = true;
        b.appendChild(el('h2', '', title)); v.setAttribute('aria-label', title); return b;
    }
    function shut() { cancelAnimationFrame(lensTimer); $('veil').hidden = true; $('veil').innerHTML = ''; paused = false; closing = null; last = performance.now(); refresh(); }
    function closer(b, go) { closing = go || shut; var x = button('round', ICON.close, closing); x.setAttribute('aria-label', T('Đóng', 'Close')); b.appendChild(x); }
    function know() { var f = X.GENERAL[tip++ % X.GENERAL.length]; return el('div', 'know', '<b>' + T('Bạn có biết?', 'Did you know?') + '</b>' + tx(f)); }
    function pause() {
        if (paused) return; save(); var b = sheet(T('Tạm dừng', 'Paused')); closer(b); b.appendChild(know());
        b.appendChild(button('cta', T('Chơi tiếp', 'Keep playing'), shut)); b.appendChild(button('plain', T('Sổ quan sát · ', 'Notebook · ') + R.seenCount(s) + '/' + R.SEEN.length, function () { notebook('seen'); }));
        b.appendChild(el('p', 'small', T('Khi bạn vắng, cây vẫn lớn với nửa tốc độ, tính tối đa 8 giờ. Cây không bao giờ chết.', 'While you are away the plants keep growing at half speed, for up to 8 hours. They never die.')));
    }
    $('bPause').onclick = pause; $('bLens').onclick = function () { lens(); };

    function lens() {
        if (!R.lensOpen(s, 'stoma')) return toast(T('Chờ cây mọc lá thật rồi soi nhé.', 'Wait for the first true leaves.'));
        begin(); if (!R.lensOpen(s, lensId)) lensId = 'stoma';
        var b = sheet(T('Soi cây lúa', 'A closer look')), seg = el('div', 'segs four'), cv = el('canvas', 'view'), info = el('div'), on = 0, want = 0, act, c = cv.getContext('2d'), q = Math.min(2, devicePixelRatio || 1) * 1.4; closer(b);
        cv.width = RiceLens.W * q; cv.height = RiceLens.H * q; b.appendChild(seg); b.appendChild(cv); b.appendChild(info);
        function show(id) {
            lensId = id; on = want = 0; R.look(s, id); seg.innerHTML = '';
            R.LENSES.forEach(function (l) { var open = R.lensOpen(s, l.id), x = button('', tx(X.LENSES[l.id].name), function () { show(l.id); }); x.setAttribute('aria-pressed', String(l.id === id)); x.disabled = !open; if (!open) x.title = tx(X.STAGES[R.STAGES[l.stage].id].name); seg.appendChild(x); });
            info.innerHTML = '<div class="know"></div><p class="small" style="margin:7px 2px 9px">' + (RiceLens.scaled[id] ? T('Vẽ đúng tỉ lệ theo thước. Màu là minh hoạ.', 'Drawn to scale. Colours are for show.') : T('Hình minh hoạ, không theo tỉ lệ.', 'An illustration, not to scale.')) + '</p>';
            info.firstChild.textContent = tx(X.LENSES[id].fact); act = button('cta', tx(X.LENSES[id].act), function () { want = want ? 0 : 1; info.firstChild.textContent = tx(X.LENSES[id][want ? 'acted' : 'fact']); act.textContent = want ? T('Trở lại lúc đầu', 'Back to the start') : tx(X.LENSES[id].act); FX.sound('tap'); }); info.appendChild(act);
            events(R.step(s, 0)); save();
        }
        function frame(now) { on += (want - on) * 0.08; c.setTransform(q, 0, 0, q, 0, 0); RiceLens.draw(c, lensId, calm ? 1 : now / 1000, on); lensTimer = requestAnimationFrame(frame); }
        show(lensId); lensTimer = requestAnimationFrame(frame);
    }

    function fromKey(key) { var p = key.split('.'), box = { stage: X.STAGES, organ: X.ORGANS, hormone: X.HORMONES, sign: X.MINERALS, lens: X.LENSES }[p[0]][p[1]]; return { name: p[0] === 'sign' ? T('Thiếu ', 'Short of ') + tx(box.name).toLowerCase() : tx(box.name), fact: box.fact, kind: p[0] }; }
    function notebook(page) {
        var b = sheet(T('Sổ quan sát', 'Notebook'), true), seg = el('div', 'segs'), n = R.seenCount(s); closer(b); b.appendChild(seg);
        [['seen', T('Đã thấy', 'Seen')], ['history', T('Lịch sử', 'History')], ['labs', T('Thí nghiệm', 'Try it')]].forEach(function (d) { var x = button('k-' + d[0], d[1], function () { notebook(d[0]); }); x.setAttribute('aria-pressed', String(d[0] === page)); seg.appendChild(x); });
        if (page === 'seen') {
            b.appendChild(el('p', '', T('Đã thấy ', 'Seen ') + '<b>' + n + '/' + R.SEEN.length + '</b>' + T(' điều về cây lúa ', ' things about the rice plant ') + '(<i>Oryza sativa</i>)')); b.appendChild(el('div', 'meter', '<i style="width:' + n / R.SEEN.length * 100 + '%"></i>'));
            var kinds = { stage: T('Các giai đoạn', 'Stages'), organ: T('Các bộ phận', 'Parts'), hormone: 'Hormone', sign: T('Dấu hiệu trên lá', 'Signs on the leaves'), lens: T('Dưới kính', 'Through the lens') }, was = '';
            R.SEEN.forEach(function (key) { var e = fromKey(key); if (e.kind !== was) { was = e.kind; b.appendChild(el('h3', '', kinds[was])); if (was === 'sign') b.appendChild(el('p', 'small', tx(X.SAFE))); } b.appendChild(s.seen[key] ? el('div', 'entry', '<b>' + e.name + '</b><p>' + tx(e.fact) + '</p>') : el('div', 'entry shut', '<b>' + e.name + '</b> · ' + T('chưa thấy', 'not seen yet'))); });
            b.appendChild(el('p', 'small', tx(X.SIMPLE)));
        }
        if (page === 'history') {
            b.appendChild(el('p', 'small', T('Cứ thấy thêm 3 điều thì mở một mốc.', 'Every 3 things seen open one more story.')));
            R.HISTORY.forEach(function (id, i) { var h = X.HISTORY[id], open = i < R.historyOpen(s), who = typeof h.who === 'string' ? h.who : tx(h.who); b.appendChild(open ? el('div', 'entry', '<b><span class="year">' + h.year + '</span>' + who + '</b><p>' + tx(h.did) + ' ' + tx(h.means) + '</p>') : el('div', 'entry shut', '<b>' + h.year + '</b> · ' + T('mở khi thấy ', 'opens at ') + (i + 1) * 3 + T(' điều', ' things seen'))); });
        }
        if (page === 'labs') { lab(b, 'c4', 20, 40, 1, 24, c4Svg, function (v) { return v + ' °C'; }); lab(b, 'day', 10, 15, 0.5, 14.5, daySvg, function (v) { return dec(v, 1) + T(' giờ sáng mỗi ngày', ' hours of light a day'); }); b.appendChild(el('p', 'small', T('Hình minh hoạ, không phải số đo. ', 'Illustrations, not measurements. ') + tx(X.SIMPLE))); }
    }
    function lab(b, id, min, max, step, start, svg, label) {
        var L = X.LABS[id], box = el('div', 'lab', '<b class="big" style="font-size:18px">' + tx(L.name) + '</b><p>' + tx(L.ask) + '</p>'), pic = el('div'), lb = el('p'), r = el('input'); lb.style.textAlign = 'center'; r.type = 'range'; r.min = min; r.max = max; r.step = step; r.value = start; r.className = 'r-' + id; r.setAttribute('aria-label', tx(L.name));
        r.oninput = function () { pic.innerHTML = svg(Number(r.value)); lb.innerHTML = '<b>' + label(Number(r.value)) + '</b>'; }; r.oninput(); [pic, lb, r, el('p', 'small', tx(L.fact))].forEach(function (x) { box.appendChild(x); }); b.appendChild(box);
    }
    function c4Svg(v) {
        var k = (v - 20) / 20, lost = 0.14 + k * 0.34, heat = RiceArt.mix('#dff1f7', '#ffd9a8', k);
        function col(x, name, loss, tint) { var h = 92, l = h * loss; return '<rect x="' + x + '" y="20" width="84" height="' + h + '" rx="10" fill="' + tint + '"/>' + (l > 1 ? '<rect x="' + x + '" y="20" width="84" height="' + l + '" rx="10" fill="#d9d4c0" stroke="#a39b7e" stroke-width="1.5" stroke-dasharray="5 4"/>' : '') + '<text x="' + (x + 42) + '" y="' + (20 + l + 31) + '" text-anchor="middle" font-size="15" font-weight="800" fill="#1f3d2b">' + T('giữ lại', 'kept') + '</text><text x="' + (x + 42) + '" y="133" text-anchor="middle" font-size="15" font-weight="800" fill="#1f3d2b">' + name + '</text>'; }
        return '<svg viewBox="0 0 320 142"><rect width="320" height="142" fill="' + heat + '"/><circle cx="160" cy="34" r="' + (12 + k * 9) + '" fill="#ffc13d"/>' + col(34, T('Lúa · C3', 'Rice · C3'), lost, '#8cc85a') + col(202, T('Ngô · C4', 'Maize · C4'), 0.03, '#58a944') + '<text x="160" y="86" text-anchor="middle" font-size="14" font-weight="800" fill="#6d6649">' + T('phần xám', 'grey part') + '</text><text x="160" y="103" text-anchor="middle" font-size="14" fill="#6d6649">' + T('bị mất', 'is lost') + '</text></svg>';
    }
    function daySvg(v) {
        var on = v < 13.5, w = v / 24 * 296;
        return '<svg viewBox="0 0 320 142"><rect width="320" height="142" fill="#e8f3dc"/><rect x="12" y="10" width="296" height="24" rx="12" fill="#2c4467"/><rect x="12" y="10" width="' + w + '" height="24" rx="12" fill="#ffd257"/><text x="' + (12 + w / 2) + '" y="27" text-anchor="middle" font-size="14" font-weight="800" fill="#5a3f00">' + T('ngày', 'day') + '</text><text x="' + (12 + w + (296 - w) / 2) + '" y="27" text-anchor="middle" font-size="14" font-weight="800" fill="#fff">' + T('đêm', 'night') + '</text><path d="M96 136C92 104 78 78 46 58M96 136c4-34 20-58 52-66M96 136V' + (on ? 62 : 74) + '" fill="none" stroke="#58a83c" stroke-width="7" stroke-linecap="round"/>' + (on ? '<g fill="#ffc53d" stroke="#8f6000" stroke-width="1.500"><ellipse cx="96" cy="50" rx="5" ry="8"/><ellipse cx="88" cy="59" rx="5" ry="8" transform="rotate(-24 88 59)"/><ellipse cx="104" cy="59" rx="5" ry="8" transform="rotate(24 104 59)"/></g><g fill="#f2799a"><circle cx="124" cy="88" r="4.500"/><circle cx="112" cy="102" r="4.500"/><circle cx="70" cy="82" r="4.500"/></g>' : '') + '<text x="182" y="82" font-size="15" font-weight="800" fill="#1f3d2b">' + (on ? T('Có florigen', 'Florigen made') : T('Gần như không', 'Almost no')) + '</text><text x="182" y="102" font-size="15" font-weight="800" fill="#1f3d2b">' + (on ? T('Cây tạo bông', 'A panicle starts') : T('có florigen', 'florigen')) + '</text></svg>';
    }
    function toolFacts() { var b = sheet(T('Ngoài đời', 'In real life'), true); closer(b); R.TOOLS.forEach(function (d) { b.appendChild(el('div', 'entry', '<b>' + tx(X.TOOLS[d.id].name) + '</b><p>' + tx(X.TOOLS[d.id].fact) + '</p>')); }); b.appendChild(el('p', 'small', tx(X.SAFE))); b.appendChild(button('cta', T('Chơi tiếp', 'Keep playing'), shut)); }

    function finish() {
        var r = R.harvest(s); if (!r) return; begin(); inRound = false; G9K.roundEnd(r.score);
        var b = sheet(T('Gặt xong vụ ', 'Harvest of crop ') + s.crops); FX.sound('win'); if (!calm) FX.confetti();
        b.appendChild(el('div', 'scores', '<div class="big">' + r.score + '/30</div><div>' + (r.record ? T('sao · nhiều nhất từ trước tới nay', 'stars · your best so far') : T('sao của vụ này', 'stars this crop')) + '</div>')); b.appendChild(know());
        b.appendChild(el('div', 'gifts', '<div>' + T('Được thêm ', 'You keep ') + '<b>' + r.seeds + T(' hạt giống', ' more seeds') + '</b></div><div>' + T('Đường nhờ hạt giống: ', 'Sugar from seeds: ') + '×' + dec(1 + (s.seeds - r.seeds) * R.SEED_BONUS, 2) + ' → <b>×' + dec(R.seedTimes(s), 2) + '</b></div><div class="small">' + T('Gieo lại từ đầu: đường, các bậc, hormone, bèo hoa dâu và sao của vụ.', 'Starts over: sugar, levels, hormones, azolla and the stars of this crop.') + '</div><div class="small">' + T('Giữ lại: hạt giống, bảng so màu, ống đo nước, sổ quan sát.', 'You keep: seeds, colour chart, water tube, notebook.') + '</div>'));
        b.appendChild(el('h3', '', T('Gieo vụ sau ở đâu?', 'Where to sow next?')));
        var box = el('div', 'page'), next = s.region; b.appendChild(box);
        function pick(id) { next = id; [].forEach.call(box.children, function (x) { x.setAttribute('aria-pressed', String(x.dataset.id === id)); }); }
        regions(box, pick);
        // Offer the first open region without a harvest, otherwise the same one.
        var fresh = R.REGIONS.filter(function (g) { return R.regionOpen(s, g.id) && !s.bestBy[g.id]; })[0]; pick(fresh ? fresh.id : s.region);
        function sow() { R.crop(s, next); opened.crop = false; tab = 'grow'; save(); build(); shut(); toast(tx(X.REGIONS[next].name) + ' · ' + T('vụ ', 'crop ') + (s.crops + 1), 3000); }
        closing = null; b.appendChild(button('cta', T('Gieo vụ mới', 'Sow a new crop'), sow));
        // Closing the page here must not bring the harvested crop back.
        var kept = s; s = JSON.parse(JSON.stringify(s)); R.crop(s, next); save(); s = kept;
    }
    function welcome(a) {
        var b = sheet(T('Ruộng lúa vẫn lớn', 'The field kept growing')); closer(b);
        b.appendChild(el('p', '', T('Trong ', 'In ') + clock(a.seconds) + (a.capped ? T(' (mức tối đa)', ' (the most that counts)') : '') + T(' bạn vắng, cây làm được ', ' while you were away, the plants made ') + '<b>' + fmt(a.amount) + '</b>' + T(' đường.', ' sugar.'))); b.appendChild(know()); b.appendChild(button('cta', T('Chơi tiếp', 'Keep playing'), shut));
    }

    // ─── Start ───────────────────────────────────────────────────────────────
    document.title = T('Chip Chăm Ruộng Lúa', 'Chip and the Rice Field');
    [['bPause', ICON.pause, T('Tạm dừng', 'Pause')], ['bLens', ICON.lens, T('Soi cây lúa', 'A closer look')], ['bMore', ICON.more, T('Thêm nước', 'Add water')], ['bLess', ICON.less, T('Bớt nước', 'Drain water')]].forEach(function (d) { $(d[0]).innerHTML = d[1]; $(d[0]).setAttribute('aria-label', d[2]); });
    $('field').setAttribute('aria-label', T('Ruộng lúa', 'Rice field')); $('field').setAttribute('role', 'img'); document.querySelector('.worth .star').innerHTML = ICON.star; $('taskGo').textContent = T('Đi tới', 'Go to');
    R.MINERALS.forEach(function (m) { var b = button('m-' + m, '<span class="sym">' + m + '</span><b>' + tx(X.MINERALS[m].name) + '</b><small>' + tx(X.MINERALS[m].use) + '</small><i class="lvl"></i>', function () { feed(m, b); }); b.dataset.id = m; $('minerals').appendChild(b); });
    FX.soundButton($('soundSlot'));
    var quality = 1, slowFor = 0; field.size(quality); var wasWide = wide(); addEventListener('resize', function () { field.size(quality); if (wide() !== wasWide) { wasWide = wide(); build(); } else refresh(); });
    if (window.ResizeObserver) new ResizeObserver(function () { field.size(quality); }).observe($('scene'));
    var last = performance.now(), tick = 0, saved = 0;
    function frame(now) {
        requestAnimationFrame(frame);
        var dt = Math.min(0.1, Math.max(0, (now - last) / 1000)); last = now;
        if (document.hidden) return;
        if (!paused) { t += dt; events(R.step(s, dt)); tick += dt; saved += dt; if (tick > 0.12) { tick = 0; refresh(); } if (saved > 5) { saved = 0; save(); } }
        if (paused && !$('veil').hidden && now % 3 > 1) return; // the field rests behind a still screen
        drawT += calm ? 0 : dt; var caps = [R.cap(s, 'leaf'), R.cap(s, 'root'), R.cap(s, 'stem')], from = performance.now();
        field.draw(s, R, dt, drawT, $('foot').offsetHeight + 12, { top: $('sugar').parentNode.getBoundingClientRect().bottom - $('scene').getBoundingClientRect().top + 6, weak: Math.min.apply(0, caps) < Math.max.apply(0, caps) * 0.8 ? R.weak(s) : '', still: calm });
        slowFor = performance.now() - from > 11 ? slowFor + 1 : Math.max(0, slowFor - 0.2); if (slowFor > 40 && quality > 0.6) { quality -= 0.2; slowFor = 0; field.size(quality); }
    }
    document.addEventListener('visibilitychange', function () { if (document.hidden) { save(); hiddenAt = Date.now(); } else back(); });
    addEventListener('pagehide', save);
    var hiddenAt = 0;
    function back() { last = performance.now(); if (hiddenAt && !paused) { var gone = (Date.now() - hiddenAt) / 1000; hiddenAt = 0; if (gone >= 120) { var a = R.away(s, gone); refresh(); welcome(a); } } hiddenAt = 0; }
    build();
    if (s.at) { var gone = (Date.now() - s.at) / 1000; if (gone >= 120) { var a = R.away(s, gone); welcome(a); } }
    requestAnimationFrame(frame); G9K.ready();
})();
