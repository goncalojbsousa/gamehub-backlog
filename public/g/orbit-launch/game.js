/** Chip Phóng Tàu · the map on screen, the hands, the pages and the rounds. Rules: core.js. Pictures: art.js. Words: text.js, notes.js. */
// The player's save comes first (G9K.load, docs/nghiep-vu/100-ban-luu-toan-cuc.md): back to the mission and the aim they left.
G9K.load({ progress: OrbitCore.reached, round: ['now'], show: OrbitCore.label }).then(function (saved) {
    'use strict';
    var C = OrbitCore, A = OrbitArt, X = OrbitText, S = OrbitSound, N = GameNotes, L = OrbitLevels, D = OrbitDaily;
    var $ = function (id) { return document.getElementById(id); }, tx = function (p) { return T(p[0], p[1]); }, ui = function (k) { return tx(X.UI[k]); };
    var calm = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    var view = $('view'), front = view.getContext('2d'), c = front, back1 = $('sky').getContext('2d'), mid = $('dust').getContext('2d'), veil = $('veil'), DAY_N = 8, PACE = 1.3, HAND = ['#6FB4FF', '#FFD84D'];
    function icon(d) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + d + '</svg>'; }
    var ICON = { home: icon('<path d="M4 11l8-7 8 7M6 10v10h12V10"/>'), close: icon('<path d="M6 6l12 12M18 6L6 18"/>'), left: icon('<path d="M4 4v6h6"/><path d="M4.5 10a8 8 0 1 1-.4 5"/>'), right: icon('<path d="M20 4v6h-6"/><path d="M19.5 10a8 8 0 1 0 .4 5"/>'), less: icon('<path d="M5 12h14"/>'), more: icon('<path d="M5 12h14M12 5v14"/>') };

    // ── What is kept: one small object, handed to Game9K ──
    var kept = C.check(saved);
    function save() { kept.record = Math.max(kept.record, C.reached(kept)); G9K.save(kept); }
    function startOver() { leave(); now = null; kept = C.check({ record: kept.record, plays: kept.plays, day: kept.day, pages: kept.pages }); G9K.save(kept, { restart: true }); home(); }
    function putBack() { G9K.restore().then(function (s) { if (!s) return; leave(); now = null; kept = C.check(s); home(); }); }
    function current() { return kept.now && opened(kept.now.n) ? kept.now.n : nextOpen(); }
    function opened(i) { var last = -1; L.forEach(function (l, j) { if (kept.best[l.id]) last = j; }); return i <= last + 2 || i < 2; }
    function nextOpen() { for (var i = 0; i < L.length; i++) if (!kept.best[L[i].id]) return i; return 0; }
    function today() { return C.dayOf(Date.now()); }

    // ── The map on the screen: 100 × 150 upright, a quarter turned on a wide screen ──
    var W = 0, H = 0, dpr = 1, sharp = 2, wide = false, m = { s: 1, x: 0, y: 0 }, skyKey = '', dustKey = '', ship = null, shipPic = new Image();
    function sx(x, y) { return wide ? m.x + y * m.s : m.x + x * m.s; }
    function sy(x, y) { return wide ? m.y + x * m.s : m.y + (C.H - y) * m.s; }
    function back(px, py) { return wide ? { x: (py - m.y) / m.s, y: (px - m.x) / m.s } : { x: (px - m.x) / m.s, y: C.H - (py - m.y) / m.s }; }
    function heading(vx, vy) { return wide ? Math.atan2(vx, vy) : Math.atan2(-vy, vx); } // on the screen, radians from the right
    function layout() {
        W = innerWidth; H = innerHeight; dpr = Math.min(sharp, window.devicePixelRatio || 1); [view, $('sky'), $('dust')].forEach(function (v, i) { var k = i === 2 ? Math.min(dpr, 1.5) : dpr; v.width = Math.round(W * k); v.height = Math.round(H * k); });
        wide = W > H * 1.05; var deck = $('deck'), side = H <= 460 && W >= 560, low = deck.offsetHeight || 118; document.documentElement.style.setProperty('--deck', (side ? 0 : low + 8) + 'px');
        var top = side ? 8 : 62, a = { x: 4, y: top, w: W - 8 - (side ? 166 : 0), h: H - top - (side ? 8 : low + 14) };
        var lw = wide ? C.H : C.W, lh = wide ? C.W : C.H; m.s = Math.min(a.w / lw, a.h / lh); m.x = a.x + (a.w - lw * m.s) / 2; m.y = a.y + (a.h - lh * m.s) / 2;
        skyKey = dustKey = ''; A.forget(); paintShip();
    }
    /** Three sheets, so little is painted again: the sky (once), the dust (only when a planet moves), and everything that lives. */
    function backdrop(look, l) {
        var key = look + (l ? l.sun ? 's' : 'n' : 'home'); if (key === skyKey) return; skyKey = key; c = back1; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.drawImage(A.sky(W, H, dpr, look), 0, 0, W, H); if (l && l.sun) sun(); if (!l) { posterWorlds(); mid.setTransform(1, 0, 0, 1, 0, 0); mid.clearRect(0, 0, 9999, 9999); dustKey = ''; } c = front;
    }
    var beat = 0;
    function dust(l, t) { beat++; var key = now.ref.type + now.ref.n + '|' + (l.bodies.some(function (q) { return q.w !== undefined; }) ? t.toFixed(2) : 0); if (key === dustKey || (dustKey && beat % 3 && dustKey.split('|')[0] === key.split('|')[0])) return; dustKey = key; var k = Math.min(dpr, 1.5); c = mid; c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, W, H); field(l, t); c = front; }
    /** A slow machine gets a softer picture before it gets a slow one. */
    var slow = 0; function pace(ms) { if (ms > 200) return; slow += ms > 27 ? 1 : -0.6; if (slow < 0) slow = 0; if (slow > 45 && sharp > 1) { slow = 0; sharp = sharp > 1.5 ? 1.5 : 1; layout(); } }
    function shipSize() { return Math.max(34, 11 * m.s); }
    function paintShip() { if (!shipPic.width) return; var h = Math.round(Math.max(shipSize(), 40) * dpr * 1.5), w = Math.round(h * 200 / 210); ship = document.createElement('canvas'); ship.width = w; ship.height = h; ship.getContext('2d').drawImage(shipPic, 0, 0, w, h); }
    shipPic.onload = paintShip; shipPic.src = 'ship.svg';

    // ── The mission being flown ──
    var now = null; // { level, ref, look, aim, s (the flight), trail, old, tries, helped, path, mode: aim | fly | bonk | home, clock, note }
    var coach, last = 0, wall = 0, held = false, flash = 0, shake = 0, zoom = { z: 1, x: 0, y: 0 }, floats = [], bits = [];
    function chapter(i) { return Math.floor(i / 6); }
    function levelOf(ref) { return ref.type === 'day' || ref.type === 'duel' ? D[((ref.n % D.length) + D.length) % D.length] : L[ref.n]; }
    function open(ref) {
        leave(); var l = levelOf(ref), look = ref.type === 'level' ? chapter(ref.n) : ref.type === 'day' ? 3 : 2;
        var g = C.pos(l.bodies[l.goal], 0), f = C.pos(l.bodies[l.from], 0), deg = l.goal === l.from ? 90 : Math.atan2(g.y - f.y, g.x - f.x) * 180 / Math.PI;
        now = { level: l, ref: ref, look: look, aim: C.snap(deg, 45, l), s: null, trail: [], old: [], tries: 0, helped: false, path: null, mode: 'aim', clock: 0, note: '', duel: null };
        zoom = { z: 1, x: W / 2, y: H / 2 }; floats = []; bits = []; closePage(); $('play').hidden = false; layout(); look2(); S.music(true);
        if (ref.type === 'level') { var k = kept.now; if (k && k.n === ref.n) { now.aim = C.snap(k.deg, k.power, l); now.touched = true; } else kept.now = { n: ref.n, deg: now.aim.deg, power: now.aim.power }; save(); }
        begin(false); now.round = true; talk(); deck(); idle();
    }
    /** Two people on one device: no XP and no record, play time still counts (owner, 23/12/2026). */
    function begin(two) { G9K.together(two === true); G9K.roundStart(); }
    function leave() { if (now && now.round) { now.round = false; G9K.roundEnd(); } held = false; S.engine(false); hush(); }
    function name(b) { return tx(X.BODY[b]); }
    function look2() {
        var l = now.level, ref = now.ref, b = l.bodies[l.goal].b, title = ref.type === 'level' ? (ref.n + 1) + '. ' + tx(X.MISSION[l.id][0]) : ref.type === 'day' ? tx(X.DAY[0]) : ui('map') + ' ' + (now.duel.map + 1) + '/3', via = (l.via || []).map(function (i) { return name(l.bodies[i].b); });
        $('name').textContent = title;
        var what = (via.length ? ui('shoot') + ' ' + via.join(', ') + ' → ' : '') + (l.goal === l.from ? ui('homeward') : ui('goal')) + ' ' + name(b), g = $('goal'); g.textContent = '';
        if (now.duel) { var who = document.createElement('i'); who.className = 'who'; who.style.setProperty('--c', HAND[now.duel.turn]); g.appendChild(who); what = ui('turn') + ' ' + ui(now.duel.turn ? 'gold' : 'blue') + ' · ' + what; }
        g.appendChild(document.createTextNode(what));
    }

    // ── Chip's words: when to speak is chip-coach.js (doc 101), what to say is here ──
    var HINT = { sun: 'climb', fall: 'escape', crash: 'closer', lost: 'slower', late: 'closer', photo: 'camera' };
    var ASK = {
        climb: ['Mặt Trời kéo tàu chậm dần. Có hành tinh nào đang chạy để mình đi nhờ không nhỉ?', 'The Sun is slowing the ship. Is there a moving planet that could give it a lift?'],
        escape: ['Trái Đất đang níu tàu lại. Tàu cần nhanh hơn một chút, bạn nghĩ sao?', 'Earth is holding on. Would a little more speed help?'], closer: ['Chỗ nào bị kéo mạnh nhất nhỉ? Thử cho tàu đi rộng ra ở đó.', 'Where is the pull strongest? Try giving that spot more room.'],
        slower: ['Tàu nhanh thì cong ít, tàu chậm thì cong nhiều. Lần này bạn cần cong thế nào?', 'Fast ships bend little, slow ships bend a lot. Which do you need here?'], camera: ['Nhắm vòng tròn có máy ảnh trước. Bay qua đó rồi tàu sẽ cong về đâu?', 'Aim for the camera ring first. Where does the path bend after it?'],
        behind: ['Hành tinh này đang chạy. Tàu lướt qua sau lưng nó thì sao nhỉ?', 'This planet is moving. What if the ship slips past behind it?'], same: ['Nhìn vệt bay: lúc nào màu vàng nhất, tức là nhanh nhất?', 'Look at your trail: where is it the most golden, the fastest?'], deep: ['Đốt ở xa hay đốt lúc sát hành tinh thì lợi hơn? Thử cả hai xem.', 'Is it better to burn far away, or right beside the planet? Try both.'],
        front: ['Tàu chậm lại rồi. Bạn đã lướt qua phía trước hay phía sau hành tinh?', 'The ship slowed down. Did you pass in front of the planet, or behind it?'],
    };
    function tipFor(kind) { var i = now.ref.type === 'level' ? now.ref.n : -1; if (kind === 'lost' || kind === 'late' || kind === 'sun') { if (now.slowed) return 'front'; if (i === 13 || i === 15 || i === 16) return 'deep'; if (i >= 6 && i < 12 && now.tries % 2 === 0) return 'behind'; if (i >= 2 && i < 6 && now.tries > 3) return 'same'; } return HINT[kind]; }
    function hintOf(id) { return { note: id, say: function () { return tx(ASK[id]); } }; }
    function miss(kind) { return coach.miss(kind, hintOf(tipFor(kind))); }
    /** Nothing touched for a while: one question to think about. */
    function idle() { if (!now || now.duel) return; coach.wait('idle', 45, hintOf(now.ref.type === 'level' && now.ref.n >= 6 && now.ref.n < 12 ? 'behind' : 'slower')); }
    function say(text) { hush(); var b = document.createElement('div'), pic = document.createElement('span'), p = document.createElement('p'), x = document.createElement('button'); b.className = 'say'; b.setAttribute('role', 'status'); pic.innerHTML = '<img src="ship.svg" alt="">'; x.type = 'button'; x.innerHTML = ICON.close; x.setAttribute('aria-label', ui('close')); x.onclick = hush; b.appendChild(pic); b.appendChild(p); b.appendChild(x); $('coach').appendChild(b); p.textContent = text; }
    function hush() { coach.hide(); var o = $('coach').querySelector('.say'); if (o) o.remove(); $('toast').hidden = true; }
    var toastAt = 0;
    function toast(head, text, sec) { var t = $('toast'); t.textContent = ''; if (head) { var b = document.createElement('b'); b.textContent = head; t.appendChild(b); } t.appendChild(document.createTextNode(text)); t.hidden = true; void t.offsetWidth; t.hidden = false; toastAt = wall + (sec || 3.4); }
    function talk() { // what a mission asks, said once at its start; the very first one also shows how to aim
        if (now.duel) return; var l = now.level, ref = now.ref, first = ref.type === 'level' && ref.n === 0 && !kept.best.moon;
        if (first) say(tx(X.FIRST[0])); else if (ref.type === 'day') toast(tx(X.DAY[0]), tx(X.DAY[1]), 4); else toast('', tx(ref.n === 7 && !kept.best.pluto ? X.MOVING : X.MISSION[l.id][1]), 6);
    }

    // ── Hands ──
    function setAim(deg, power) { var a = C.snap(deg, power, now.level); if (a.deg === now.aim.deg && a.power === now.aim.power) return; now.aim = a; now.touched = true; coach.still(); S.play('tick'); deck(); }
    function aimAt(px, py) {
        var p = back(px, py), q = C.pos(now.level.bodies[now.level.from], 0), dx = p.x - q.x, dy = p.y - q.y, d = Math.sqrt(dx * dx + dy * dy); if (d < 3) return;
        setAim(Math.atan2(dy, dx) * 180 / Math.PI, C.MIN_P + (d - 12) / 66 * 90);
    }
    var finger = null;
    view.addEventListener('pointerdown', function (e) { if (!now || !veil.hidden) return; if (now.mode === 'bonk') return again(); if (now.mode === 'home') { now.clock = 9; return; } if (now.mode === 'fly') return; finger = e.pointerId; try { view.setPointerCapture(finger); } catch (x) { /* a test's finger */ } aimAt(e.clientX, e.clientY); });
    view.addEventListener('pointermove', function (e) { if (finger === e.pointerId && now && now.mode === 'aim') aimAt(e.clientX, e.clientY); });
    function off(e) { if (e.pointerId === finger) { finger = null; if (now && now.mode === 'aim' && now.touched && !now.told && now.ref.type === 'level' && now.ref.n === 0 && !kept.best.moon) { now.told = true; say(tx(X.FIRST[1])); } } }
    view.addEventListener('pointerup', off); view.addEventListener('pointercancel', off);
    function nudge(id, d, p) {
        var b = $(id), t = null, n = 0; function one() { if (now && now.mode === 'aim') setAim(now.aim.deg + d * (n > 14 ? 3 : 1), now.aim.power + p); n++; t = setTimeout(one, n === 1 ? 330 : 60); } function stop() { clearTimeout(t); t = null; n = 0; }
        b.addEventListener('pointerdown', function (e) { e.preventDefault(); stop(); one(); }); ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (k) { b.addEventListener(k, stop); }); addEventListener('blur', stop);
        b.addEventListener('click', function (e) { if (e.detail === 0 && now && now.mode === 'aim') setAim(now.aim.deg + d, now.aim.power + p); }); // a keyboard's Enter
    }
    // The upright map and the turned one are the same turn apart, so "left" is anticlockwise on both.
    nudge('bLeft', C.STEP_DEG, 0); nudge('bRight', -C.STEP_DEG, 0); nudge('bLess', 0, -1); nudge('bMore', 0, 1);
    var go = $('bGo');
    function press() { if (!now) return; if (now.mode === 'aim') return fire(); if (now.mode === 'bonk') return again(); if (now.mode === 'home') { now.clock = 9; return; } if (now.level.burn) { held = true; go.classList.add('held'); } else end('stop'); }
    function release() { held = false; go.classList.remove('held'); S.engine(false); }
    go.addEventListener('pointerdown', function (e) { e.preventDefault(); press(); }); ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (k) { go.addEventListener(k, release); }); addEventListener('blur', release);
    go.addEventListener('contextmenu', function (e) { e.preventDefault(); }); go.addEventListener('click', function (e) { if (e.detail === 0 && now && now.mode !== 'fly') press(); });
    addEventListener('keydown', function (e) {
        if (!now || !veil.hidden) { if (e.key === 'Escape' && !veil.hidden && veil.querySelector('.head .round')) veil.querySelector('.head .round').click(); return; }
        var a = now.aim, big = e.shiftKey ? 6 : 1; if (e.key === ' ' || (e.key === 'Enter' && document.activeElement === document.body)) { e.preventDefault(); if (!e.repeat) press(); return; }
        if (now.mode !== 'aim') return; var d = { ArrowLeft: [C.STEP_DEG * big * 2, 0], ArrowRight: [-C.STEP_DEG * big * 2, 0], ArrowUp: [0, big], ArrowDown: [0, -big] }[e.key]; if (d) { e.preventDefault(); setAim(a.deg + d[0], a.power + d[1]); }
    });
    addEventListener('keyup', function (e) { if (e.key === ' ') release(); });
    function deck() {
        var aim = now.mode === 'aim', used = aim ? now.aim.power : now.s ? now.s.used : 0, burn = now.level.burn; ['bLeft', 'bRight', 'bLess', 'bMore'].forEach(function (b) { $(b).disabled = !aim; });
        var words = aim ? ui('launch') : now.mode === 'fly' ? ui(burn ? 'burn' : 'stop') : ui('again'), cls = 'go' + (now.mode === 'fly' ? (burn ? ' hot' : ' flat') : now.mode === 'aim' ? '' : ' flat') + (held ? ' held' : '');
        if (go.textContent !== words) go.textContent = words; if (go.className !== cls) go.className = cls; fuel(used);
        $('bShow').hidden = !(aim && !now.duel && now.tries >= 4 && !now.helped); $('bShow').textContent = ui('show');
    }
    function fuel(used) { var left = Math.max(0, Math.round(C.MAX_P - used)); if (now.shown === left) return; now.shown = left; $('tankLeft').style.width = left + '%'; $('tankNum').textContent = left + '%'; $('tank').setAttribute('aria-label', ui('fuel') + ' ' + left + '%'); $('tankChip').style.left = (100 - now.level.par) + '%'; }
    $('bShow').onclick = function () { now.helped = true; now.path = pathOf(now.level); toast(ui('showing'), burns(now.level) ? T('Chấm vàng là đường bay, chấm cam là lúc đốt.', 'Gold dots are the path, orange dots are the burn.') : T('Chỉnh tàu cho khớp với các chấm vàng nhé.', 'Turn the ship to match the gold dots.'), 5); deck(); };
    function burns(l) { return l.sol[3] - l.sol[2] > 0.03 ? [[l.sol[2], l.sol[3]]] : null; }
    function pathOf(l) { var out = [], n = 0, was = 0; C.fly(l, l.sol[0], l.sol[1], burns(l), function (s) { if (n++ % 9 === 0) { out.push([s.x, s.y, s.used > was + 0.001]); was = s.used; } }); return out; }

    // ── A flight ──
    function fire() {
        hush(); now.tries++; if (now.ref.type === 'level') { kept.now = { n: now.ref.n, deg: now.aim.deg, power: now.aim.power }; save(); } now.slowed = false; now.s = C.launch(now.level, now.aim.deg, now.aim.power); now.trail = [[now.s.x, now.s.y, C.speed(now.s)]]; now.mode = 'fly'; now.clock = 0; now.left = 0; S.play('launch'); shake = 5; var x = sx(now.s.x, now.s.y), y = sy(now.s.x, now.s.y); puff(x, y, 16, '#FFF3D0', 90); deck();
    }
    function fly(dt) {
        var s = now.s, l = now.level; now.left += dt * PACE; var n = 0; var burning = held && l.burn && s.used < C.MAX_P;
        while (now.left >= C.DT && !s.end) { now.left -= C.DT; C.step(l, s, burning); if (++n % 2 === 0) now.trail.push([s.x, s.y, C.speed(s), burning]); }
        S.engine(burning && !s.end); if (burning) fuel(s.used);
        while (s.news.length) {
            var e = s.news.shift(), q = C.pos(l.bodies[e.i], s.t), px = sx(q.x, q.y), py = sy(q.x, q.y);
            if (e.kind === 'photo') { S.play('snap'); flash = 1; float(px, py - C.size[l.bodies[e.i].b] * m.s - 12, ui('snap'), '#fff'); for (var i = 0; i < 12; i++) bit(px, py, '#FFE9A6', 120, 'star'); }
            else if (Math.abs(e.gain) >= 5 || e.turn >= 14) {
                var x = sx(s.x, s.y), y = sy(s.x, s.y) - 22; if (Math.abs(e.gain) >= 5) { float(x, y, ui(e.gain > 0 ? 'lent' : 'braked') + ' ' + Math.abs(e.gain) + '%', e.gain > 0 ? '#7BF0BE' : '#9CD0FF'); S.play(e.gain > 0 ? 'swing' : 'slow'); if (e.gain < 0) now.slowed = true; now.lent = Math.max(now.lent || 0, e.gain); } else { float(x, y, ui('turned') + ' ' + e.turn + '°', '#FFE28A'); S.play('turn'); }
            }
        }
        if (!s.end) return; if (s.end === 'home') return arrive(); end(s.end);
    }
    function lostKind(why) { // which of the five stories it was
        var s = now.s, l = now.level; if (why === 'crash' && s.hit === l.from) return 'fall'; if (why === 'crash' && s.hit !== l.goal) return 'crash';
        if (l.via && s.via.indexOf(false) >= 0) { var g = ringOf(l, l.goal), near = now.trail.some(function (p, i) { var q = C.pos(l.bodies[l.goal], i * 2 * C.DT); return i > 60 && Math.hypot(p[0] - q.x, p[1] - q.y) < g; }); if (near) return 'photo'; }
        return why === 'crash' ? 'crash' : why === 'late' ? 'late' : l.sun && s.y < 0 ? 'sun' : 'lost';
    }
    function end(why) {
        var s = now.s, x = sx(s.x, s.y), y = sy(s.x, s.y); release(); now.mode = 'bonk'; now.clock = 0; now.why = why;
        if (why === 'crash') { S.play('bonk'); shake = 12; puff(x, y, 22, '#EDE7FF', 130); for (var i = 0; i < 7; i++) bit(x, y, '#FFD84D', 150, 'star'); } else S.play('away');
        if (why !== 'stop') { var kind = lostKind(why); if (now.duel) toast(tx(X.END[kind][0]), '', 1.6); else { hush(); if (!miss(kind)) toast(tx(X.END[kind][0]), tx(X.END[kind][1]), 5); } }
        deck(); if (now.duel) shot(null);
    }
    function again() { if (now.duel && now.duel.wait) return; now.old.unshift({ line: now.trail, hand: now.duel ? now.hand : -1 }); now.old.length = Math.min(now.old.length, now.duel ? 6 : 3); now.trail = []; now.s = null; now.told2 = false; now.mode = 'aim'; now.clock = 0; deck(); if (now.duel) look2(); else idle(); }
    function arrive() { release(); now.mode = 'home'; now.clock = 0; coach.good(); hush(); S.play('swing'); var q = C.pos(now.level.bodies[now.level.goal], now.s.t); now.ring = { a: Math.atan2(now.s.y - q.y, now.s.x - q.x), t: now.s.t, turn: ((now.s.x - q.x) * now.s.vy - (now.s.y - q.y) * now.s.vx) >= 0 ? 1 : -1 }; var x = sx(q.x, q.y), y = sy(q.x, q.y); for (var i = 0; i < 26; i++) bit(x, y, ['#FFD84D', '#7BF0BE', '#fff', '#FF9A6B'][i % 4], 210, i % 2 ? 'star' : 'dot'); deck(); }
    function done() {
        FX.sound('win'); if (now.duel) { shot(now.s.used); return; }
        var l = now.level, ref = now.ref, used = Math.round(now.s.used), st = C.stars(l, now.s.used, now.helped), pts = C.points({ par: l.par, n: ref.type === 'day' ? DAY_N : l.n }, now.s.used, now.tries, now.helped), id = ref.type === 'day' ? 'day' : l.id, old = ref.type === 'day' ? (kept.day && kept.day.n === ref.n ? kept.day : null) : kept.best[id];
        var better = !old || used < old.used; if (ref.type === 'day') { if (better) kept.day = { n: ref.n, used: used, stars: Math.max(st, old ? old.stars : 0) }; } else kept.best[id] = { used: old ? Math.min(old.used, used) : used, stars: Math.max(st, old ? old.stars : 0) }; if (ref.type === 'level') { kept.now = null; if (kept.pages.indexOf(id) < 0) kept.pages.push(id); } kept.plays++; save();
        now.round = false; G9K.roundEnd(pts); if (ref.type === 'level' && G9K.learn) G9K.learn('flight-' + id); if (st === 3) FX.confetti(); result({ used: used, stars: st, points: pts, fresh: old && better, id: id });
    }

    // ── Two players, one device: three maps, three launches each, the least fuel gets the star ──
    function duelStart() { var a = Math.floor(Math.random() * D.length); duelMap({ map: 0, first: 0, turn: 0, shots: [0, 0], best: [null, null], stars: [0, 0], list: [a, a + 41, a + 83] }, true); }
    function duelMap(d, fresh) {
        d.turn = d.first; d.shots = [0, 0]; d.best = [null, null]; d.wait = false; if (now && !fresh) now.round = false; if (fresh) leave(); now = null; open2(d); if (fresh) begin(true); now.round = true; look2(); deck();
        toast(ui('turn') + ' ' + ui(d.turn ? 'gold' : 'blue'), T('Mỗi người 3 lần phóng.', '3 launches each.'), 3);
    }
    function open2(d) { var ref = { type: 'duel', n: d.list[d.map] }, l = levelOf(ref); $('play').hidden = false; closePage(); now = { level: l, ref: ref, look: d.map, aim: C.snap(90, 45, l), s: null, trail: [], old: [], tries: 0, helped: false, path: null, mode: 'aim', clock: 0, duel: d }; zoom = { z: 1, x: W / 2, y: H / 2 }; floats = []; bits = []; layout(); S.music(true); aimOf(d); }
    function aimOf(d) { var l = now.level, g = C.pos(l.bodies[l.goal], 0), f = C.pos(l.bodies[l.from], 0); now.aim = (d.aims && d.aims[d.turn]) || C.snap(Math.atan2(g.y - f.y, g.x - f.x) * 180 / Math.PI, 45, l); }
    function shot(used) {
        var d = now.duel, who = d.turn; now.hand = who; d.aims = d.aims || [null, null]; d.aims[who] = now.aim; d.shots[who]++; if (used !== null && (d.best[who] === null || used < d.best[who])) d.best[who] = used; d.wait = true;
        setTimeout(function () { if (!now || now.duel !== d) return; if (d.shots[0] + d.shots[1] >= 6) return duelScore(d); d.turn = 1 - who; d.wait = false; zoom = { z: 1, x: W / 2, y: H / 2 }; again(); now.aim = d.aims[d.turn] || now.aim; look2(); deck(); toast(ui('turn') + ' ' + ui(d.turn ? 'gold' : 'blue'), T('Lần phóng thứ ', 'Launch ') + (d.shots[d.turn] + 1), 2); }, used === null ? 1500 : 700);
    }
    function duelScore(d) {
        var a = d.best[0], b = d.best[1], win = a === null && b === null ? -1 : a === null ? 1 : b === null ? 0 : Math.round(a) === Math.round(b) ? 2 : a < b ? 0 : 1; if (win === 2) { d.stars[0]++; d.stars[1]++; } else if (win >= 0) d.stars[win]++;
        var over = d.map === 2, s = d.stars, text = win === -1 ? ui('nobody') : win === 2 ? ui('both') : ui(win ? 'gold' : 'blue') + ' ' + ui('gets'); if (over) { now.round = false; G9K.roundEnd(); if (s[0] !== s[1]) FX.confetti(); }
        var p = page(''), h = add(p, 'h1', '', over ? (s[0] === s[1] ? ui('draw') : ui(s[1] > s[0] ? 'gold' : 'blue') + ' ' + ui('wins')) : text); if (over) add(p, 'p', 'sub', text); var box = add(p, 'div', 'sides');
        [0, 1].forEach(function (i) { var o = add(box, 'div', ''); o.appendChild(document.createTextNode(ui(i ? 'gold' : 'blue'))); add(o, 'b', '', d.best[i] === null ? '–' : Math.round(d.best[i]) + '%'); var v = add(o, 'canvas', ''); draw(v, 90, 28, function (g) { for (var j = 0; j < 3; j++) A.five(g, 17 + j * 28, 15, 11, j < s[i] ? (i ? '#fff' : '#FFD84D') : 'rgba(0,0,0,.22)', j < s[i] ? A.INK : ''); }); });
        button(p, 'cta', over ? ui('rematch') : ui('nextMap'), function () { if (over) duelStart(); else { d.map++; d.first = 1 - d.first; d.aims = null; duelMap(d, false); } }); if (over) button(add(p, 'div', 'two'), 'plain', ui('home'), home).style.gridColumn = '1 / -1'; show(p, h);
    }

    // ── Drawing ──
    function ringOf(l, i) { return i === l.from ? C.home(l.bodies[i].b) : C.ring(l.bodies[i].b); }
    /** The Sun is below the map: its light at that edge, and rings of its pull. */
    function sun() {
        var x = sx(C.SUN.x, C.SUN.y), y = sy(C.SUN.x, C.SUN.y), near = 58 * m.s, far = 104 * m.s, g = c.createRadialGradient(x, y, near, x, y, far), i; g.addColorStop(0, 'rgba(255,214,102,.95)'); g.addColorStop(0.13, 'rgba(255,150,60,.55)'); g.addColorStop(0.5, 'rgba(255,110,70,.16)'); g.addColorStop(1, 'rgba(255,110,70,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, far, 0, 7); c.fill(); c.beginPath(); c.arc(x, y, near, 0, 7); c.fillStyle = '#FFD25E'; c.fill(); c.lineWidth = Math.max(3, m.s); c.strokeStyle = '#FFF1B8'; c.stroke();
for (i = 1; i < 4; i++) { c.globalAlpha = 0.1 / i; c.beginPath(); c.arc(x, y, near + 42 * m.s * i, 0, 7); c.lineWidth = 2; c.strokeStyle = '#FFD27A'; c.stroke(); } c.globalAlpha = 1;
    }
    function bit(x, y, color, v, kind) { var a = Math.random() * 6.283, s = v * (0.25 + Math.random() * 0.75); if (calm) return; bits.push({ x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, r: kind === 'star' ? 4 + Math.random() * 5 : 2 + Math.random() * 4, f: color, life: 1, kind: kind || 'dot' }); }
    function puff(x, y, n, color, v) { for (var i = 0; i < n; i++) { bit(x, y, color, v, 'puff'); } }
    function float(x, y, text, color) { floats.push({ x: Math.max(80, Math.min(W - 80, x)), y: Math.max(90, y), text: text, f: color, t: 0 }); }
    function word(text, x, y, size, f, line) { c.font = '800 ' + size + 'px "Baloo 2", Jakarta, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; var half = c.measureText(text).width / 2 + 5; x = Math.max(half, Math.min(W - half, x)); c.lineJoin = 'round'; c.lineWidth = line || 4; c.strokeStyle = 'rgba(22,18,64,.92)'; c.strokeText(text, x, y); c.fillStyle = f; c.fillText(text, x, y); }
    var HEAT = [[92, 160, 255], [120, 226, 255], [255, 232, 120], [255, 170, 60], [255, 96, 120]];
    function heat(v) { var t = Math.max(0, Math.min(3.999, (v - 9) / 11)), i = Math.floor(t), f = t - i, a = HEAT[i], b = HEAT[i + 1]; return 'rgb(' + Math.round(a[0] + (b[0] - a[0]) * f) + ',' + Math.round(a[1] + (b[1] - a[1]) * f) + ',' + Math.round(a[2] + (b[2] - a[2]) * f) + ')'; }
    /** Dust that leans towards every planet: the pull made visible. */
    function field(l, t) {
        var step = Math.max(5, 30 / m.s), x0 = -C.W * 0.6, x1 = C.W * 1.6, y0 = -C.H * 0.4, y1 = C.H * 1.4, P = [], i, x, y; l.bodies.forEach(function (q) { var g = C.pull[q.b]; if (g) { var p = C.pos(q, t); P.push(p.x, p.y, g / 260); } });
        c.fillStyle = '#CFC6FF'; for (y = y0; y < y1; y += step) for (x = x0; x < x1; x += step) { var px = sx(x, y), py = sy(x, y); if (px < -10 || px > W + 10 || py < -10 || py > H + 10) continue; var mx = 0, my = 0, w = 0; for (i = 0; i < P.length; i += 3) { var dx = P[i] - x, dy = P[i + 1] - y, d = Math.sqrt(dx * dx + dy * dy) + 1, f = Math.min(d * 0.55, P[i + 2] * 26 / d); mx += dx / d * f; my += dy / d * f; w += f; } var r = 0.8 + Math.min(1.5, w * 0.12); c.globalAlpha = Math.min(0.7, 0.13 + w * 0.035); c.fillRect(sx(x + mx, y + my) - r / 2, sy(x + mx, y + my) - r / 2, r, r); }
        c.globalAlpha = 1;
    }
    function body(q, t, l, i) {
        var p = C.pos(q, t), x = sx(p.x, p.y), y = sy(p.x, p.y), r = C.size[q.b] * m.s * (q.b === 'station' || q.b === 'comet' ? 0.8 : 1), s, g = C.pull[q.b], j;
        if (g && !calm) for (j = 0; j < 3; j++) { var f = 1 - ((wall * 0.22 + j / 3) % 1), R = r * 1.1 + (C.reach(q.b) - C.size[q.b]) * m.s * f; c.globalAlpha = (1 - f) * 0.4; c.beginPath(); c.arc(x, y, R, 0, 7); c.lineWidth = 1.5; c.strokeStyle = A.GLOW[q.b]; c.stroke(); } c.globalAlpha = 1;
        if (q.b === 'comet') tail(x, y, r); s = A.sprite(q.b, r * dpr); c.drawImage(s.pic, x - s.half / dpr, y - s.half / dpr, s.half * 2 / dpr, s.half * 2 / dpr);
        var via = (l.via || []).indexOf(i), goal = i === l.goal; if (via >= 0) { var ok = now.s && now.s.via[via], z = C.photo(q.b) * m.s; c.setLineDash([2, 8]); c.lineDashOffset = -wall * 14; c.lineCap = 'round'; c.beginPath(); c.arc(x, y, z, 0, 7); c.lineWidth = 3; c.strokeStyle = ok ? '#7BF0BE' : '#fff'; c.stroke(); c.setLineDash([]); A.camera(c, x + z * 0.72, y - z * 0.72, Math.max(11, 2.6 * m.s), ok); }
        if (goal) { var ready = !l.via || !now.s || now.s.via.indexOf(false) < 0, e = ringOf(l, i) * m.s * (i === l.from ? 1 : 1 + 0.03 * Math.sin(wall * 4)); c.globalAlpha = ready ? 1 : 0.5; c.beginPath(); c.arc(x, y, e, 0, 7); c.lineWidth = 7; c.strokeStyle = 'rgba(255,216,77,.22)'; c.stroke(); c.setLineDash([e * 0.36, e * 0.163]); c.lineDashOffset = wall * 16; c.lineCap = 'butt'; c.lineWidth = 3.5; c.strokeStyle = '#FFD84D'; c.stroke(); c.setLineDash([]); flag(x + e * 0.72, y - e * 0.72, Math.max(17, 3.6 * m.s)); c.globalAlpha = 1; }
        var low = (goal && i !== l.from ? C.ring(q.b) * m.s + 4 : q.b === 'saturn' ? r * 1.15 : r) + 12, ly = y + low; if (ly > H - 16) ly = y - low; if (now.mode !== 'home' && (i !== l.from || now.mode === 'aim' || goal)) { var n = name(q.b).replace(/^the /, ''); word(n.charAt(0).toUpperCase() + n.slice(1), x, ly, Math.max(14, Math.min(20, 3.4 * m.s)), goal ? '#FFE9A6' : '#fff'); }
    }
    function flag(x, y, h) { c.save(); c.translate(x, y); c.lineWidth = 2.5; c.strokeStyle = A.INK; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -h); c.lineWidth = 5; c.stroke(); c.lineWidth = 2; c.strokeStyle = '#fff'; c.stroke(); var w = Math.sin(wall * 5) * h * 0.05; c.beginPath(); c.moveTo(1, -h); c.quadraticCurveTo(h * 0.4, -h * 0.98 + w, h * 0.78, -h * 0.74 + w); c.quadraticCurveTo(h * 0.4, -h * 0.6 - w, 1, -h * 0.46); c.closePath(); c.fillStyle = '#F97316'; c.fill(); c.lineWidth = 2.2; c.strokeStyle = A.INK; c.stroke(); c.restore(); }
    function tail(x, y, r) { var g = c.createLinearGradient(x, y, x + r * 5, y - r * 3.4); g.addColorStop(0, 'rgba(169,240,255,.75)'); g.addColorStop(1, 'rgba(169,240,255,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(x - r * 0.5, y - r * 0.8); c.quadraticCurveTo(x + r * 3, y - r * 2.8, x + r * 5.4, y - r * 3.9); c.quadraticCurveTo(x + r * 3, y - r * 1.1, x + r * 0.7, y + r * 0.6); c.closePath(); c.fill(); }
    function road(q) { // where a moving planet is going
        if (q.w === undefined) return; var i, p; c.fillStyle = A.GLOW[q.b]; for (i = 1; i < 26; i++) { p = C.pos(q, i * 0.16); c.globalAlpha = 0.6 * (1 - i / 26); c.beginPath(); c.arc(sx(p.x, p.y), sy(p.x, p.y), 1.7, 0, 7); c.fill(); }
        c.globalAlpha = 0.95; var d = C.size[q.b] + (q.b === 'saturn' ? 9 : 4), sp = Math.sqrt(C.pos(q, 0).vx * C.pos(q, 0).vx + C.pos(q, 0).vy * C.pos(q, 0).vy); if (sp > 3) for (i = 0; i < 2; i++) { p = C.pos(q, (d + i * 2.4 + (calm ? 0 : (wall * 3) % 2)) / sp); var a = heading(p.vx, p.vy), x = sx(p.x, p.y), y = sy(p.x, p.y), k = Math.max(5, 1.3 * m.s); c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.moveTo(-k * 0.6, -k); c.lineTo(k * 0.5, 0); c.lineTo(-k * 0.6, k); c.lineWidth = 3; c.lineCap = c.lineJoin = 'round'; c.strokeStyle = A.GLOW[q.b]; c.stroke(); c.restore(); } c.globalAlpha = 1;
    }
    function line(t, width, alpha, color) {
        if (t.length < 2) return; c.lineCap = 'round'; c.lineJoin = 'round'; var i, n = t.length, stride = Math.max(2, Math.ceil(n / 260)); c.globalAlpha = alpha;
        if (color) { c.beginPath(); for (i = 0; i < n; i += stride) c[i ? 'lineTo' : 'moveTo'](sx(t[i][0], t[i][1]), sy(t[i][0], t[i][1])); c.lineTo(sx(t[n - 1][0], t[n - 1][1]), sy(t[n - 1][0], t[n - 1][1])); c.lineWidth = width; c.strokeStyle = color; c.stroke(); c.globalAlpha = 1; return; }
        for (i = 0; i < n - 1; i += stride) { var j = Math.min(n - 1, i + stride), f = 0.35 + 0.65 * i / n; c.beginPath(); c.moveTo(sx(t[i][0], t[i][1]), sy(t[i][0], t[i][1])); c.lineTo(sx(t[j][0], t[j][1]), sy(t[j][0], t[j][1])); c.strokeStyle = t[i][3] ? '#FF8A3C' : heat(t[i][2]); c.globalAlpha = alpha * f * 0.28; c.lineWidth = width * 3; c.stroke(); c.globalAlpha = alpha * f; c.lineWidth = width; c.stroke(); } c.globalAlpha = 1;
    }
    function rocket(x, y, a, size, fire) {
        c.save(); c.translate(x, y); c.rotate(a + Math.PI / 2); if (fire) { var f = size * (0.34 + 0.1 * Math.sin(wall * 47)) * fire; c.beginPath(); c.moveTo(-size * 0.13, size * 0.4); c.quadraticCurveTo(0, size * 0.42 + f * 2, size * 0.13, size * 0.4); c.closePath(); c.fillStyle = '#FB7185'; c.fill(); c.lineWidth = Math.max(1.2, size * 0.018); c.strokeStyle = A.INK; c.stroke(); c.beginPath(); c.moveTo(-size * 0.07, size * 0.4); c.quadraticCurveTo(0, size * 0.41 + f * 1.1, size * 0.07, size * 0.4); c.closePath(); c.fillStyle = '#FFD84D'; c.fill(); }
        if (ship) { var w = size * 200 / 210; c.drawImage(ship, -w / 2, -size / 2, w, size); } c.restore();
    }
    function dots(list, f, r) { list.forEach(function (p, i) { c.globalAlpha = p[3] === undefined ? 0.95 : p[3]; c.beginPath(); c.arc(sx(p[0], p[1]), sy(p[0], p[1]), p[2] === true ? r * 1.5 : r, 0, 7); c.fillStyle = p[2] === true ? '#FF8A3C' : f; c.fill(); }); c.globalAlpha = 1; }
    var ahead = { key: '', list: [], soon: [] };
    /** The first part of the flight, and where moving planets will be when the ship is nearest to them. */
    function preview() {
        var l = now.level, a = now.aim, key = now.ref.type + now.ref.n + '|' + a.deg + '|' + a.power; if (ahead.key === key) return ahead; var T0 = now.look === 0 ? 2.5 : 2.2, list = [], near = l.bodies.map(function () { return { d: 99, t: 0 }; }), n = 0, s = C.launch(l, a.deg, a.power);
        while (!s.end && s.t < T0) { C.step(l, s, false); if (++n % 10 === 0) list.push([s.x, s.y, 0, 0.95 * (1 - s.t / T0) + 0.12]); l.bodies.forEach(function (q, i) { if (q.w === undefined) return; var p = C.pos(q, s.t), d = Math.hypot(p.x - s.x, p.y - s.y); if (d < near[i].d) near[i] = { d: d, t: s.t }; }); }
        ahead = { key: key, list: list, soon: l.bodies.map(function (q, i) { var g = near[i]; return g.d < C.reach(q.b) * 1.7 && g.t > 0.35 ? { p: C.pos(q, g.t), b: q.b } : null; }).filter(Boolean) }; return ahead;
    }
    function scene(dt) {
        var l = now.level, t = now.s ? now.s.t : 0, i, x, y, a; if (now.mode === 'home') t = now.ring.t; c.save(); if (zoom.z > 1.001) { c.translate(zoom.x, zoom.y); c.scale(zoom.z, zoom.z); c.translate(-zoom.x, -zoom.y); } if (shake > 0.3 && !calm) c.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
        dust(l, t); if (now.mode === 'aim') l.bodies.forEach(road); now.old.forEach(function (o, j) { line(o.line, 2.5, 0.42 - j * 0.07, o.hand >= 0 ? HAND[o.hand] : '#C6B9FF'); });
        if (now.path && now.mode === 'aim') dots(now.path, '#FFD84D', Math.max(2.4, 0.55 * m.s));
        if (now.mode === 'aim') { var v = preview(); v.soon.forEach(function (g) { var gx = sx(g.p.x, g.p.y), gy = sy(g.p.x, g.p.y), r = C.size[g.b] * m.s, s = A.sprite(g.b, r * dpr); c.globalAlpha = 0.3; c.drawImage(s.pic, gx - s.half / dpr, gy - s.half / dpr, s.half * 2 / dpr, s.half * 2 / dpr); c.globalAlpha = 0.95; c.setLineDash([5, 6]); c.beginPath(); c.arc(gx, gy, r + 2, 0, 7); c.lineWidth = 2.5; c.strokeStyle = '#fff'; c.stroke(); c.setLineDash([]); c.globalAlpha = 1; }); }
        l.bodies.forEach(function (q, j) { body(q, t, l, j); });
        if (now.mode === 'aim') {
            dots(preview().list, '#fff', Math.max(2.2, 0.5 * m.s)); var f = C.launch(l, now.aim.deg, now.aim.power), q = C.pos(l.bodies[l.from], 0), r = now.aim.deg * Math.PI / 180, k = 12 + (now.aim.power - C.MIN_P) / 90 * 66; a = heading(Math.cos(r), Math.sin(r)); x = sx(f.x, f.y); y = sy(f.x, f.y);
            var hx = sx(q.x + Math.cos(r) * k, q.y + Math.sin(r) * k), hy = sy(q.x + Math.cos(r) * k, q.y + Math.sin(r) * k), big = finger !== null ? 1.2 : 1 + (now.touched || calm ? 0 : 0.14 * Math.sin(wall * 5)); // the handle to hold
            c.globalAlpha = 0.2; c.beginPath(); c.moveTo(x, y); c.lineTo(hx, hy); c.lineWidth = 6; c.lineCap = 'round'; c.strokeStyle = now.duel ? HAND[now.duel.turn] : '#FFD84D'; c.stroke(); c.globalAlpha = 1; c.beginPath(); c.arc(hx, hy, 14 * big, 0, 7); c.fillStyle = now.duel ? HAND[now.duel.turn] : '#FFD84D'; c.fill(); c.lineWidth = 3; c.strokeStyle = A.INK; c.stroke(); c.save(); c.translate(hx, hy); c.rotate(a); c.beginPath(); c.moveTo(-3, -5); c.lineTo(3, 0); c.lineTo(-3, 5); c.lineJoin = 'round'; c.stroke(); c.restore();
            rocket(x + Math.cos(a) * shipSize() * 0.3, y + Math.sin(a) * shipSize() * 0.3, a, shipSize(), 0);
        } else {
            line(now.trail, Math.max(3.5, 0.9 * m.s), 1, now.duel ? HAND[now.mode === 'bonk' && now.hand !== undefined && now.duel.wait ? now.hand : now.duel.turn] : ''); var s = now.s;
            if (now.mode === 'home') { var g = C.pos(l.bodies[l.goal], t), R = C.size[l.bodies[l.goal].b] + 3.4, w = now.ring.a + now.ring.turn * now.clock * 3.4; rocket(sx(g.x + Math.cos(w) * R, g.y + Math.sin(w) * R), sy(g.x + Math.cos(w) * R, g.y + Math.sin(w) * R), heading(-Math.sin(w) * now.ring.turn, Math.cos(w) * now.ring.turn), shipSize() * 0.8, 0.4); }
            else if (now.mode === 'fly' || now.why !== 'crash') { a = heading(s.vx, s.vy); rocket(sx(s.x, s.y), sy(s.x, s.y), a, shipSize(), held && l.burn && s.used < C.MAX_P ? 1.5 : now.clock < 0.5 ? 1.1 : 0.45); } else { a = now.clock * 5; x = sx(s.x, s.y); y = sy(s.x, s.y); var z = Math.max(0, 1 - now.clock * 0.3); c.globalAlpha = Math.max(0, 1.4 - now.clock); rocket(x + Math.cos(heading(-s.vx, -s.vy)) * now.clock * 46, y + Math.sin(heading(-s.vx, -s.vy)) * now.clock * 46, a, shipSize() * z, 0); c.globalAlpha = 1; }
        }
        for (i = bits.length - 1; i >= 0; i--) { var b = bits[i]; b.life -= dt * (b.kind === 'puff' ? 1.5 : 1.1); if (b.life <= 0) { bits.splice(i, 1); continue; } b.x += b.vx * dt; b.y += b.vy * dt; b.vx *= 0.965; b.vy *= 0.965; c.globalAlpha = Math.min(1, b.life * 1.4) * (b.kind === 'puff' ? 0.6 : 1); if (b.kind === 'star') A.star(c, b.x, b.y, b.r * 1.5, b.f); else A.dot(c, b.x, b.y, b.kind === 'puff' ? b.r * (3 - 2 * b.life) : b.r * b.life, b.f); } c.globalAlpha = 1; c.restore();
        for (i = floats.length - 1; i >= 0; i--) { var o = floats[i]; o.t += dt; if (o.t > 1.7) { floats.splice(i, 1); continue; } c.globalAlpha = Math.min(1, (1.7 - o.t) * 2.5); var u = Math.min(1, o.t * 6); word(o.text, o.x, o.y - o.t * 24, 24 * (0.6 + 0.4 * u), o.f, 6); } c.globalAlpha = 1;
        if (flash > 0) { c.globalAlpha = flash * 0.4; c.fillStyle = '#fff'; c.fillRect(0, 0, W, H); c.globalAlpha = 1; flash -= dt * 3.4; } shake *= Math.pow(0.02, dt);
    }
    /** The first page: big worlds, and Chip swinging round Jupiter. */
    function posterWorlds() { poster(true); }
    function poster(still) {
        var tall = !wide, u = Math.min(W, H * (tall ? 0.6 : 1)), put = function (b, x, y, r) { var s = A.sprite(b, r * dpr); c.drawImage(s.pic, x - s.half / dpr, y - s.half / dpr, s.half * 2 / dpr, s.half * 2 / dpr); }, jx = tall ? W * 0.52 : W * 0.5, jy = tall ? H * 0.27 : H * 0.24, jr = tall ? u * 0.235 : H * 0.15, i, p, far = calm ? 0 : wall;
        if (still) { put('saturn', tall ? W * 0.88 : W * 0.86, tall ? H * 0.075 : H * 0.24, u * (tall ? 0.075 : 0.105)); put('neptune', tall ? W * 0.1 : W * 0.09, tall ? H * 0.12 : H * 0.17, u * 0.05); put('mars', tall ? W * 0.93 : W * 0.85, tall ? H * 0.43 : H * 0.62, u * 0.07); put('moon', tall ? W * 0.07 : W * 0.2, tall ? H * 0.42 : H * 0.44, u * 0.05); put('earth', tall ? W * 0.03 : W * 0.07, tall ? H * 1.0 : H * 0.92, u * (tall ? 0.3 : 0.27)); put('venus', tall ? W * 1.02 : W * 0.96, tall ? H * 0.93 : H * 0.93, u * (tall ? 0.14 : 0.12)); return; }
        function at(k) { var a = k * 6.283; return [jx + Math.cos(a) * jr * 2.02, jy + Math.sin(a) * jr * 0.62 - Math.cos(a) * jr * 0.4, Math.sin(a)]; }
        var h = (far * 0.13) % 1, half = function (front) { c.lineCap = 'round'; for (i = 0; i < 46; i++) { p = at(h - i * 0.012); var q = at(h - (i + 1) * 0.012); if ((p[2] > 0) !== front) continue; c.globalAlpha = 1 - i / 46; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.lineWidth = Math.max(2, jr * 0.075 * (1 - i / 60)); c.strokeStyle = heat(52 - i * 0.95); c.stroke(); } c.globalAlpha = 1; p = at(h); if ((p[2] > 0) === front) { var z = at(h + 0.004); rocket(p[0], p[1], Math.atan2(z[1] - p[1], z[0] - p[0]), jr * (0.94 + 0.2 * p[2]), 0.8); } };
        half(false); put('jupiter', jx, jy, jr); half(true);
    }
    function frame(ts) {
        var was = last, dt = Math.min(0.05, (ts - last) / 1000 || 0); last = ts; wall += dt; requestAnimationFrame(frame); if (document.hidden) return; pace(ts - was); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
        if (!now) { backdrop(0, null); poster(false); return; } backdrop(now.look, now.level); var stop = !veil.hidden;
        if (!stop) { now.clock += dt; if (now.mode === 'fly') fly(dt); else if (now.mode === 'bonk' && !now.duel && now.clock > 1.5) again(); if (now.mode === 'home') { var g = C.pos(now.level.bodies[now.level.goal], now.ring.t), z = 1 + 0.5 * Math.min(1, now.clock / 0.9); zoom.z += (z - zoom.z) * Math.min(1, dt * 6); zoom.x = sx(g.x, g.y); zoom.y = sy(g.x, g.y); if (now.clock > 1.7 && !now.told2) { now.told2 = true; done(); } } else if (zoom.z > 1) zoom.z = 1; if (toastAt && wall > toastAt) { toastAt = 0; $('toast').hidden = true; } }
        if (now) scene(dt);
    }

    // ── Pages ──
    function add(p, tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; p.appendChild(e); return e; }
    function button(p, cls, text, fn) { var b = add(p, 'button', cls, text); b.type = 'button'; b.onclick = fn; return b; }
    function page(cls) { var p = document.createElement('div'); p.className = 'sheet ' + cls; p.tabIndex = -1; return p; }
    function show(p, label, clear) { veil.textContent = ''; veil.className = 'veil' + (clear ? ' clear' : ''); veil.appendChild(p); veil.hidden = false; veil.setAttribute('aria-label', label.textContent); p.scrollTop = 0; try { p.focus({ preventScroll: true }); } catch (e) { /* old */ } }
    function closePage() { veil.hidden = true; veil.textContent = ''; veil.className = 'veil'; }
    function draw(v, w, h, fn) { v.width = w * 2; v.height = h * 2; var g = v.getContext('2d'); g.scale(2, 2); fn(g); return v; }
    function globe(p, b, px) { var v = add(p, 'canvas', ''); v.setAttribute('aria-hidden', 'true'); return draw(v, px, px, function (g) { var k = b === 'saturn' ? 0.21 : b === 'station' ? 0.27 : b === 'comet' ? 0.34 : 0.42, s = A.sprite(b, px * k * 2); g.drawImage(s.pic, px / 2 - s.half / 2, px / 2 - s.half / 2, s.half, s.half); }); }
    function row3(p, cls, n, w, h) { var v = add(p, 'canvas', cls); v.setAttribute('aria-hidden', 'true'); return draw(v, w, h, function (g) { for (var i = 0; i < 3; i++) { var mid = i === 1; A.five(g, w * (0.2 + 0.3 * i), h * (mid ? 0.46 : 0.58), h * (mid ? 0.42 : 0.34), i < n ? '#FFD84D' : '#E4DFF5', i < n ? A.INK : '#C9C2E6'); } }); }
    function head(p, title, fn) { var h = add(p, 'div', 'head'), t = add(h, 'h1', '', title), b = button(h, 'round', '', fn); b.innerHTML = ICON.close; b.setAttribute('aria-label', ui('close')); return t; }
    function home() {
        leave(); now = null; $('play').hidden = true; layout(); var p = document.createElement('div'); p.className = 'start'; p.tabIndex = -1; var h = add(p, 'h1', '', tx(X.TITLE)), i = current(), some = Object.keys(kept.best).length || kept.now;
        add(p, 'p', 'sub', T('Mượn lực hút của hành tinh để bay thật xa mà ít tốn nhiên liệu.', 'Borrow the pull of planets to fly far on little fuel.')); var b = button(p, 'cta', some ? ui('next') : ui('play'), function () { open({ type: 'level', n: i }); }); if (some) add(b, 'small', '', (i + 1) + '. ' + tx(X.MISSION[L[i].id][0]));
        var t = add(p, 'div', 'tiles'); [['missions', 'jupiter', missions], ['day', 'comet', function () { open({ type: 'day', n: today() }); }], ['two', 'station', duelAsk], ['book', 'pluto', function () { book(0, home); }]].forEach(function (q) { var o = button(t, 'tile', '', q[2]); globe(o, q[1], 36); add(o, 'span', '', ui(q[0])); }); add(p, 'p', 'keys', ui('keys')); show(p, h, true); S.music(true);
    }
    function missions() {
        var p = page('list'), h = head(p, ui('missions'), home), first = nextOpen(); X.CHAPTERS.forEach(function (ch, k) { add(p, 'h2', '', (k + 1) + '. ' + tx(ch.name)); add(p, 'p', 'sub', tx(ch.say)); var g = add(p, 'div', 'grid'); for (var i = k * 6; i < k * 6 + 6; i++) (function (i) { var l = L[i], b = button(g, i === first ? 'next' : '', '', function () { open({ type: 'level', n: i }); }), best = kept.best[l.id]; add(b, 'b', 'no', String(i + 1)); globe(b, l.bodies[l.goal].b, 46); add(b, 'span', '', tx(X.MISSION[l.id][0])); if (best) { row3(b, 'st', best.stars, 54, 18); b.setAttribute('aria-label', (i + 1) + '. ' + tx(X.MISSION[l.id][0]) + ', ' + best.stars + '/3'); } b.disabled = !opened(i); if (b.disabled) b.title = ui('locked'); })(i); });
        if (Object.keys(kept.best).length) button(p, 'plain wide b-restart', ui('restart'), sure); if (G9K.canRestore()) button(p, 'plain wide b-restore', ui('restore'), putBack);
        show(p, h); var n = p.querySelector('.next'); if (n && first > 5) n.scrollIntoView({ block: 'center' });
    }
    function sure() { var p = page(''), h = head(p, ui('restart'), missions); add(p, 'p', 'sub', ui('restartSay')); button(p, 'cta x-restart', ui('restart'), startOver); button(add(p, 'div', 'two'), 'plain', ui('keep'), missions).style.gridColumn = '1 / -1'; show(p, h); }
    function duelAsk() { var p = page(''), h = head(p, ui('duel'), home); add(p, 'p', 'sub', ui('duelSay')); var b = add(p, 'div', 'sides'); add(b, 'div', '', '').appendChild(document.createTextNode(ui('blue'))); add(b, 'div', '', '').appendChild(document.createTextNode(ui('gold'))); [0, 1].forEach(function (i) { add(b.children[i], 'b', '', ['1', '2'][i]); }); button(p, 'cta', ui('start'), duelStart); show(p, h); }
    function entry(p, id, n, b) { var e = add(p, 'div', 'page' + (b ? '' : ' flat')), t; e.setAttribute('data-note', id); if (b) globe(e, b, 58); t = add(e, 'div', ''); add(t, 'b', '', tx(n.title)); t.appendChild(document.createTextNode(tx(n.text))); return e; }
    var FACE = { behind: 'venus', bends: 'neptune', photos: 'mars' };
    function star(l) { return FACE[l.id] || (l.via && l.goal === l.from ? l.bodies[l.via[0]] : l.bodies[l.goal]).b; }
    function book(tab, back2) {
        var p = page('book'), h = head(p, ui('book'), back2), t = add(p, 'div', 'tabs'); t.setAttribute('role', 'tablist'); ['real', 'tips', 'simple'].forEach(function (k, i) { var b = button(t, 'tab', ui(k), function () { book(i, back2); }); b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', String(i === tab)); }); var list = add(p, 'div', 'pages');
        if (tab === 0) { var n = 0; L.forEach(function (l) { if (kept.pages.indexOf(l.id) >= 0) { n++; entry(list, 'flight-' + l.id, N.found['flight-' + l.id], star(l)); } }); if (!n) add(list, 'p', 'sub', ui('empty')); else if (n < L.length) add(p, 'p', 'sub', n + '/' + L.length + ' ' + ui('pages')); }
        if (tab === 1) { var ids = coach.noted(); ids.forEach(function (id) { if (N.tips[id]) entry(list, id, N.tips[id], ''); }); if (!ids.length) add(list, 'p', 'sub', ui('noTips')); p.appendChild(coach.toggle('plain wide')); }
        if (tab === 2) { X.SIMPLE.forEach(function (s) { var e = add(list, 'div', 'page flat'); e.textContent = tx(s); }); add(p, 'p', 'sub', T('Số liệu: NASA và ESA. Lục địa Trái Đất vẽ theo ảnh Blue Marble của NASA.', 'Figures: NASA and ESA. Earth’s land is traced from NASA’s Blue Marble.')); }
        show(p, h);
    }
    function result(r) {
        var ref = now.ref, l = now.level, p = page('end'), n = ref.type === 'level' && ref.n + 1 < L.length ? ref.n + 1 : -1; row3(p, 'stars', r.stars, 210, 76).setAttribute('aria-label', r.stars + '/3'); var h = add(p, 'h1', '', ui('arrived')); if (r.used < l.par) add(p, 'p', 'good', ui('better')); else if (r.fresh) add(p, 'p', 'good', ui('record'));
        var s = add(p, 'div', 'stats'), cell = function (v, k) { var d = add(s, 'div', ''); add(d, 'b', '', v); d.appendChild(document.createTextNode(k)); }; cell(r.used + '%', ui('fuel').toLowerCase() + ' ' + ui('used')); cell(l.par + '%', ui('best')); cell(num(r.points), ui('points'));
        var note = N.found['flight-' + r.id]; if (note) entry(p, 'flight-' + r.id, note, star(l)); var main = button(p, 'cta', n >= 0 ? ui('nextMission') : ui('missions'), function () { if (n >= 0) open({ type: 'level', n: n }); else { leave(); now = null; $('play').hidden = true; missions(); } }); if (n >= 0) add(main, 'small', '', (n + 1) + '. ' + tx(X.MISSION[L[n].id][0]));
        var two = add(p, 'div', 'two'); button(two, 'plain', ui('again'), function () { var a = now.aim; open(ref); now.aim = a; now.touched = true; hush(); deck(); }); button(two, 'plain', ui('home'), home); show(p, h);
    }

    // ── Start ──
    document.title = tx(X.TITLE); $('bHome').innerHTML = ICON.home; $('bHome').setAttribute('aria-label', ui('home')); $('bHome').onclick = home; [['bLeft', 'left'], ['bRight', 'right'], ['bLess', 'less'], ['bMore', 'more']].forEach(function (q) { $(q[0]).innerHTML = ICON[q[1]]; $(q[0]).setAttribute('aria-label', ui(q[1])); }); $('tankName').textContent = ui('fuel'); FX.soundButton($('soundSlot'));
    coach = ChipCoach({ game: 'orbit-launch', notes: N.tips, slot: $('coach'), onBook: function () { book(1, closePage); }, onShow: function () { var o = $('coach').querySelector('.say'); if (o) o.remove(); $('toast').hidden = true; }, quiet: function () { return !now || !veil.hidden || now.mode === 'fly'; } });
    addEventListener('resize', function () { layout(); ahead.key = ''; if (now && now.mode !== 'home') zoom.z = 1; });
    window.OrbitNow = { state: function () { return now; }, open: open, aim: function (d, p) { setAim(d, p); }, exact: function (d, p) { now.aim = { deg: d, power: p }; deck(); }, screen: function (x, y) { return [sx(x, y), sy(x, y)]; }, book: book, home: home, kept: function () { return kept; }, coach: function () { return coach; }, hold: function (yes) { held = yes; if (!yes) S.engine(false); } };
    home(); requestAnimationFrame(function (t) { last = t; frame(t); G9K.ready(); });
});
