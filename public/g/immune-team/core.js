/**
 * Đội Bạch Cầu · the rules (docs/nghiep-vu/89-bao-ve-co-the.md). No drawing, no page: also runs in Node for tests.
 *
 * Grown from the project owner's own games "Bảo vệ cơ thể" (repo bao-ve-co-the): six organs, a wall that protects the
 * organ, one player, two together or one against one. New rule: a germ cannot be eaten until antibodies have marked it.
 * Germs come from a fixed script for each organ, the same for everybody: nothing depends on luck.
 */
(function (root) {
    'use strict';
    var AREA = 12600, CELLS = 8, HERO_R = 6.6, REACH = 50, SHOT_EVERY = 0.42, SHOT_SPEED = 105, NET_CD = 9, NET_R = 27, NET_HOLD = 3;
    var COMBO_KEEP = 2.4, COMBO_STEP = 4, COMBO_MAX = 5, SIGNAL = 12, SPLIT_AT = 7, HELP_FOR = 9, DUEL_TIME = 75, DUEL_ENERGY = 6;
    var TOP = 0.46, POINT = 10, CELL_BONUS = 50;
    /** cross: seconds from the top edge to the wall; need: antibodies before it can be eaten; splits: bacteria divide, viruses cannot. */
    var GERMS = {
        pneumo: { r: 4.3, cross: 19, need: 2, splits: true, move: 'drift' },
        flu: { r: 3.3, cross: 14, need: 1, splits: false, move: 'drift' },
        hpylori: { r: 4.4, cross: 16, need: 2, splits: true, move: 'screw' },
        ecoli: { r: 4.5, cross: 15, need: 2, splits: true, move: 'run' },
        hbv: { r: 3.3, cross: 13, need: 1, splits: false, move: 'drift' },
        staph: { r: 5, cross: 18, need: 2, splits: true, move: 'drift' },
    };
    // n and gap: how many germs in the first wave, and the seconds between two of them
    var ORGANS = [
        { id: 'lungs', n: 9, gap: 1.65, germs: ['pneumo', 'flu'], boss: 'pneumo' },
        { id: 'gut', n: 13, gap: 1.12, germs: ['hpylori', 'ecoli'], boss: 'hpylori' },
        { id: 'kidneys', n: 15, gap: 1.14, germs: ['ecoli', 'staph'], boss: 'ecoli' },
        { id: 'liver', n: 20, gap: 0.9, germs: ['hbv', 'ecoli'], boss: 'hbv' },
        { id: 'heart', n: 18, gap: 1.12, germs: ['staph', 'pneumo'], boss: 'staph' },
        { id: 'brain', n: 20, gap: 1.02, germs: ['pneumo', 'ecoli', 'staph'], boss: 'pneumo' },
    ];
    var POWERS = ['complement', 'neutrophil', 'stem']; // always in this order
    var WAVES = 3;

    /** A small repeatable generator: the same organ always sends the same germs. */
    function script(seed) { var s = seed; return function () { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; }; }
    function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
    function dist(a, b) { var x = a.x - b.x, y = a.y - b.y; return Math.sqrt(x * x + y * y); }

    /** The germs of one organ: three waves of [second, type, place 0..1], each wave a little denser. */
    function waves(organ) {
        var o = ORGANS[organ], next = script(97 + organ * 131), list = [];
        for (var w = 0; w < WAVES; w++) {
            var at = 0, wave = [], count = o.n + w * 3, gap = o.gap * (1 - w * 0.13);
            for (var i = 0; i < count; i++) {
                var type = o.germs[Math.floor(next() * o.germs.length)], x = 0.1 + next() * 0.8;
                if (!GERMS[type].splits) { for (var k = 0; k < 3; k++) wave.push([at + k * 0.3, type, clamp(x + (k - 1) * 0.1, 0.07, 0.93)]); i++; } // viruses drift in threes
                else wave.push([at, type, x]);
                at += gap;
            }
            list.push(wave);
        }
        if (organ === 0) list[0] = [[0, 'pneumo', 0.5], [5, 'pneumo', 0.25], [8, 'pneumo', 0.75], [12, 'flu', 0.4], [12.3, 'flu', 0.5], [12.6, 'flu', 0.6]]; // the first minute teaches one thing at a time
        return list;
    }

    function hero(s, i) {
        return { id: i, x: s.W * (s.heroes2 ? 0.33 + i * 0.34 : 0.5), y: s.H * 0.66, r: HERO_R, vx: 0, vy: 0, stun: 0, shoot: 0, net: 0, combo: 0, keep: 0, chew: 0, eaten: 0, open: 0, count: 0, face: 1 };
    }
    /** mode: solo, coop, duel. aspect: width / height of the field; its area stays the same, so every screen is as hard. */
    function create(mode, organ, aspect) {
        var s = { mode: mode, organ: organ || 0, from: organ || 0, score: 0, best: 0, t: 0, cleared: 0, eaten: 0, met: {}, powerNo: 0, heroes2: mode === 'coop', phase: 'play' };
        fit(s, aspect || 0.62); enter(s); return s;
    }
    function fit(s, aspect) {
        var a = clamp(aspect, 0.46, 1.75), W = Math.sqrt(AREA * a), H = AREA / W, kx = s.W ? W / s.W : 1, ky = s.H ? H / s.H : 1;
        s.W = W; s.H = H; s.wallY = H * 0.84;
        ['heroes', 'germs', 'shots', 'powers', 'nets'].forEach(function (k) { (s[k] || []).forEach(function (o) { o.x *= kx; o.y *= ky; }); });
        if (s.boss) { s.boss.x *= kx; s.boss.y *= ky; }
        if (s.duel) s.duel.x *= kx;
    }
    function enter(s) {
        s.phase = 'play'; s.time = 0; s.wave = 0; s.waveAt = 0; s.sent = 0; s.germs = []; s.shots = []; s.nets = []; s.powers = []; s.boss = null; s.signal = 0; s.helper = null; s.rest = 1.2; s.nextId = 1;
        s.waves = waves(s.organ); s.cells = []; for (var i = 0; i < CELLS; i++) s.cells.push(true);
        s.heroes = [hero(s, 0)]; if (s.mode === 'coop') s.heroes.push(hero(s, 1));
        s.duel = s.mode === 'duel' ? { x: s.W / 2, energy: 3, left: DUEL_TIME, n: 0, wait: 0 } : null;
    }
    function awake(s) { return s.cells.filter(Boolean).length; }
    function pace(s) { return 1 + s.organ * 0.105 + (s.mode === 'coop' ? 0.22 : 0); }

    function addGerm(s, type, x, y, o) {
        var g = GERMS[type], n = { id: s.nextId++, type: type, x: x, y: y, r: g.r, need: g.need, tags: 0, tagged: false, age: 0, gen: 0, seed: (s.nextId * 0.37) % 1 * 6.28, held: 0, slip: 0, dir: 0 };
        for (var k in o) n[k] = o[k];
        s.germs.push(n); s.met[type] = 1; return n;
    }
    function tag(s, g, ev) {
        if (g.tagged) return; g.tags++;
        if (g.tags >= g.need) { g.tagged = true; ev.push({ type: 'tagged', x: g.x, y: g.y, germ: g.type }); }
    }
    function points(h) { return POINT * mult(h); }
    function mult(h) { return Math.min(COMBO_MAX, 1 + Math.floor(h.combo / COMBO_STEP)); }
    function eat(s, h, g, ev) {
        h.combo++; h.keep = COMBO_KEEP; h.chew = 0.35; h.eaten++; s.eaten++; var p = points(h); s.score += p; s.best = Math.max(s.best, h.combo);
        ev.push({ type: 'eat', x: g.x, y: g.y, points: p, germ: g.type, mult: mult(h), hero: h.id }); signal(s, ev);
    }
    function signal(s, ev) {
        if (s.mode === 'duel' || s.powers.length || ++s.signal < SIGNAL) return;
        s.signal = 0; var id = POWERS[s.powerNo % POWERS.length], at = [0.25, 0.75, 0.5][s.powerNo % 3]; s.powerNo++;
        s.powers.push({ id: id, x: s.W * at, y: -6, stop: s.H * 0.46 }); ev.push({ type: 'power', id: id });
    }
    function usePower(s, p, h, ev) {
        if (p.id === 'complement') s.germs.forEach(function (g) { if (!g.tagged && g.y > 0) { g.tags = g.need; g.tagged = true; ev.push({ type: 'tagged', x: g.x, y: g.y, germ: g.type }); } });
        else if (p.id === 'neutrophil') s.helper = { x: p.x, y: p.y, left: HELP_FOR, chew: 0, r: 5 };
        else { for (var i = 0, n = 0; i < CELLS && n < 2; i++) if (!s.cells[i]) { s.cells[i] = true; n++; ev.push({ type: 'wake', cell: i }); } if (!n) { s.score += CELL_BONUS; ev.push({ type: 'bonus', x: p.x, y: p.y, points: CELL_BONUS }); } }
        ev.push({ type: 'use', id: p.id, x: p.x, y: p.y });
    }
    /** Calls a neutrophil, and it casts the net: in the body too, nets come from neutrophils (89b). */
    function castNet(s, i) {
        var h = s.heroes[i || 0]; if (!h || s.phase !== 'play' || h.net > 0) return false;
        var r = NET_R * Math.max(1, Math.sqrt(s.W / 88)); h.net = NET_CD; s.nets.push({ x: h.x, y: Math.max(r * 0.6, h.y - 24), r: r, left: NET_HOLD, age: 0 }); return true;
    }
    function hit(s, g, ev) {
        var i = clamp(Math.floor(g.x / s.W * CELLS), 0, CELLS - 1), best = -1;
        for (var k = 0; k < CELLS; k++) if (s.cells[k] && (best < 0 || Math.abs(k - i) < Math.abs(best - i))) best = k;
        if (best < 0) return; s.cells[best] = false; if (!s.duel) s.germs.forEach(function (x) { x.held = Math.max(x.held, 1); }); // an alarm: a moment to breathe
        s.heroes.forEach(function (h) { h.combo = 0; }); ev.push({ type: 'hit', cell: best, x: g.x, y: s.wallY });
        if (!awake(s)) { s.phase = 'over'; ev.push({ type: 'over' }); }
    }
    function startBoss(s, ev) {
        var type = ORGANS[s.organ].boss, n = 14 + s.organ * 3, list = [], r = GERMS[type].r;
        for (var i = 0; i < n; i++) { var a = i * 2.39996, d = Math.sqrt(i) * r * 1.12; list.push({ a: a, d: d, tags: 0 }); }
        s.boss = { type: type, x: s.W / 2, y: -30, age: 0, members: list, of: n, drop: 3.2 }; s.met[type] = 1; ev.push({ type: 'boss', germ: type });
    }
    function memberAt(b, m) { var a = m.a + b.age * 0.25; return { x: b.x + Math.cos(a) * m.d, y: b.y + Math.sin(a) * m.d }; }

    /** A wide field has farther to go, so cells move, reach and cast a little farther there. One hero moves by inputs[i] = { x, y } (a push from -1 to 1) or { tx, ty } (a place to go to). */
    function moveHero(s, h, inp, dt) {
        var wide = Math.max(1, Math.sqrt(s.W / 88)), sp = 74 * wide, ax = 0, ay = 0; inp = inp || {};
        if (inp.tx !== undefined) { ax = inp.tx - h.x; ay = inp.ty - h.y; var d = Math.sqrt(ax * ax + ay * ay), top = 118 * wide; if (d > 0.01) { var v = Math.min(top, d * 13); ax = ax / d * v; ay = ay / d * v; } }
        else { var l = Math.sqrt((inp.x || 0) * (inp.x || 0) + (inp.y || 0) * (inp.y || 0)); if (l > 0) { ax = (inp.x || 0) / Math.max(1, l) * sp; ay = (inp.y || 0) / Math.max(1, l) * sp; } }
        if (h.stun > 0) { h.stun -= dt; ax *= 0.15; ay *= 0.15; }
        var k = 1 - Math.exp(-dt * 16); h.vx += (ax - h.vx) * k; h.vy += (ay - h.vy) * k;
        h.x = clamp(h.x + h.vx * dt, h.r, s.W - h.r); h.y = clamp(h.y + h.vy * dt, s.H * TOP, s.wallY - h.r); // the top belongs to the germs: nobody waits at the door
        if (Math.abs(h.vx) > 8) h.face = h.vx > 0 ? 1 : -1;
    }
    function moveGerm(s, g, dt) {
        var d = GERMS[g.type], v = s.wallY / d.cross * pace(s) * (g.tagged ? 0.5 : 1); g.age += dt;
        if (g.held > 0) { g.held -= dt; return; }
        if (g.push) { g.x += g.push.x * dt; g.y += g.push.y * dt; g.push.left -= dt; if (g.push.left <= 0) g.push = null; }
        var w = g.tagged ? 0.35 : 1, side = 0;
        if (d.move === 'screw') side = Math.cos(g.age * 4 + g.seed) * 24;
        else if (d.move === 'run') { var turn = Math.floor(g.age / 1.5); side = Math.sin(turn * 2.4 + g.seed) * 20; } // E. coli: straight runs, then a new direction
        else side = Math.sin(g.age * 1.1 + g.seed) * 5;
        g.dir = side * w; g.x = clamp(g.x + side * w * dt, g.r, s.W - g.r); g.y += v * dt;
    }

    function step(s, dt, inputs) {
        var ev = [], i, k, h, g; if (s.phase !== 'play') return ev; inputs = inputs || []; s.t += dt; s.time += dt;
        // ─ who comes in
        if (s.duel) duelStep(s, dt, ev, inputs.rival);
        else if (s.rest > 0) s.rest -= dt;
        else if (s.wave < WAVES) {
            if (s.sent === 0 && s.waveAt === 0) ev.push({ type: 'wave', n: s.wave + 1 });
            s.waveAt += dt; var list = s.waves[s.wave];
            while (s.sent < list.length && list[s.sent][0] <= s.waveAt) { var q = list[s.sent++]; addGerm(s, q[1], q[2] * s.W, -6); }
            if (s.sent >= list.length && s.germs.length < 3) { s.wave++; s.sent = 0; s.waveAt = 0; s.rest = 1.4; }
        } else if (!s.boss) startBoss(s, ev);
        else bossStep(s, dt, ev);

        // ─ heroes
        for (i = 0; i < s.heroes.length; i++) {
            h = s.heroes[i]; moveHero(s, h, inputs[i], dt); if (h.net > 0) h.net = Math.max(0, h.net - dt); if (h.chew > 0) h.chew -= dt;
            if (h.keep > 0 && (h.keep -= dt) <= 0) h.combo = 0;
            h.shoot -= dt; if (h.shoot <= 0) { var t = target(s, h); if (t) { h.shoot = SHOT_EVERY * (1 - 0.1 * (mult(h) - 1)); // a good chain makes the plasma cell work faster
                s.shots.push({ x: h.x - h.face * 7, y: h.y - 6, to: t.g || null, m: t.m || null, left: 1.4 }); ev.push({ type: 'shoot', hero: i }); } }
            var near = 99;
            for (k = s.germs.length - 1; k >= 0; k--) {
                g = s.germs[k]; var d = dist(h, g);
                if (g.tagged) { near = Math.min(near, d); if (d < h.r + g.r * 0.7) { s.germs.splice(k, 1); eat(s, h, g, ev); } }
                else if (d < h.r + g.r * 0.7 && g.slip <= 0) { g.slip = 1.1; h.stun = 0.4; if (h.combo) h.combo = 0; h.vx = (h.x - g.x) / (d || 1) * 55; h.vy = (h.y - g.y) / (d || 1) * 55; ev.push({ type: 'slip', x: (h.x + g.x) / 2, y: (h.y + g.y) / 2 }); }
            }
            h.open = near < 17 ? 1 : 0;
            for (k = s.powers.length - 1; k >= 0; k--) if (dist(h, s.powers[k]) < h.r + 5.5) usePower(s, s.powers.splice(k, 1)[0], h, ev);
        }
        s.powers.forEach(function (p) { if (p.y < p.stop) p.y += 26 * dt; }); // then it waits, for as long as it takes

        // ─ the neutrophil that came to help
        if (s.helper) {
            var e = s.helper, to = null; e.left -= dt; if (e.chew > 0) e.chew -= dt;
            s.germs.forEach(function (x) { if (x.tagged && (!to || dist(e, x) < dist(e, to))) to = x; });
            if (to) { var dd = dist(e, to) || 1; e.x += (to.x - e.x) / dd * Math.min(dd, 62 * dt); e.y += (to.y - e.y) / dd * Math.min(dd, 62 * dt); if (dd < e.r + to.r * 0.7) { s.germs.splice(s.germs.indexOf(to), 1); s.score += POINT; s.eaten++; e.chew = 0.3; ev.push({ type: 'eat', x: to.x, y: to.y, points: POINT, germ: to.type, mult: 1, hero: -1 }); } }
            if (e.left <= 0) s.helper = null;
        }

        // ─ antibodies
        for (i = s.shots.length - 1; i >= 0; i--) {
            var a = s.shots[i], at = null; a.left -= dt;
            if (a.to && !a.to.tagged && s.germs.indexOf(a.to) >= 0) at = a.to; else if (a.m && s.boss && s.boss.members.indexOf(a.m) >= 0) at = memberAt(s.boss, a.m);
            if (!at || a.left <= 0) { s.shots.splice(i, 1); continue; }
            var r = dist(a, at) || 1, go = Math.min(r, SHOT_SPEED * dt); a.angle = Math.atan2(at.y - a.y, at.x - a.x); a.x += (at.x - a.x) / r * go; a.y += (at.y - a.y) / r * go;
            if (r - go < 2.2) { s.shots.splice(i, 1); ev.push({ type: 'stick', x: a.x, y: a.y }); if (a.to) tag(s, a.to, ev); else tagMember(s, a.m, at, ev); }
        }
        // ─ nets
        for (i = s.nets.length - 1; i >= 0; i--) { var n = s.nets[i]; n.left -= dt; n.age += dt; s.germs.forEach(function (x) { if (dist(n, x) < n.r) x.held = 0.12; }); if (n.left <= 0) s.nets.splice(i, 1); }
        // ─ germs
        for (i = s.germs.length - 1; i >= 0; i--) {
            g = s.germs[i]; if (g.slip > 0) g.slip -= dt; moveGerm(s, g, dt);
            if (GERMS[g.type].splits && !g.tagged && g.gen === 0 && g.held <= 0 && g.age > SPLIT_AT && g.y < s.H * 0.62 && s.germs.length < 34) {
                g.gen = 1; addGerm(s, g.type, g.x + g.r, g.y, { gen: 1, age: 0.01, push: { x: 10, y: 0, left: 0.5 } }); g.push = { x: -10, y: 0, left: 0.5 }; ev.push({ type: 'split', x: g.x, y: g.y });
            }
            if (g.y > s.wallY - 2) { s.germs.splice(i, 1); hit(s, g, ev); if (s.phase === 'over') return ev; }
        }
        return ev;
    }
    function target(s, h) {
        var best = null, bd = REACH * Math.max(1, Math.sqrt(s.W / 88)), colony = s.boss && s.boss.members.length && ++h.count % 3 === 0; // one antibody in three goes to the colony
        if (!colony) s.germs.forEach(function (g) { if (g.tagged || g.y < s.H * 0.15 || s.shots.filter(function (a) { return a.to === g; }).length >= g.need - g.tags) return; var d = dist(h, g) - g.y / s.H * 14; if (d < bd) { bd = d; best = { g: g }; } });
        if (!best && s.boss) s.boss.members.forEach(function (m) { if (s.shots.some(function (a) { return a.m === m; })) return; var p = memberAt(s.boss, m), d = dist(h, p); if (p.y > 0 && d < bd + 8) { bd = d - 8; best = { m: m }; } });
        return best;
    }
    function tagMember(s, m, at, ev) {
        var b = s.boss, i = b.members.indexOf(m); if (i < 0) return; m.tags++; if (m.tags < 2 && GERMS[b.type].need > 1) return;
        b.members.splice(i, 1); var a = Math.atan2(at.y - b.y, at.x - b.x);
        addGerm(s, b.type, at.x, at.y, { tagged: true, tags: 9, gen: 1, push: { x: Math.cos(a) * 26, y: Math.sin(a) * 18 + 8, left: 0.6 } }); ev.push({ type: 'tagged', x: at.x, y: at.y, germ: b.type });
    }
    function bossStep(s, dt, ev) {
        var b = s.boss; b.age += dt;
        if (b.members.length) {
            var stop = s.H * 0.27; b.y += (stop - b.y) * (1 - Math.exp(-dt * 0.9)); b.x = s.W / 2 + Math.sin(b.age * 0.55) * s.W * 0.24;
            b.drop -= dt; if (b.drop <= 0 && b.age > 3) { b.drop = Math.max(0.8, 2 - s.organ * 0.26); addGerm(s, b.type, b.x + Math.sin(b.age * 3) * 10, b.y + 12, { gen: 1 }); ev.push({ type: 'drop' }); }
        } else if (!s.germs.length) {
            s.boss = null; s.phase = 'clear'; s.cleared++; s.lastBonus = awake(s) * CELL_BONUS; s.score += s.lastBonus; ev.push({ type: 'clear', bonus: s.lastBonus, awake: awake(s) });
        }
    }
    /** After an organ is safe: the next one, or the whole body. */
    function next(s) { if (s.phase !== 'clear') return false; if (s.organ >= ORGANS.length - 1) { s.phase = 'won'; return false; } s.organ++; enter(s); return true; }

    // ─ one against one, on the same device: the rival steers a colony along the top edge
    function duelStep(s, dt, ev, inp) {
        var d = s.duel; inp = inp || {}; d.left -= dt; d.energy = Math.min(DUEL_ENERGY, d.energy + dt * 0.95 * Math.min(1, 88 / s.W)); if (d.wait > 0) d.wait -= dt;
        if (inp.tx !== undefined) d.x += clamp(inp.tx - d.x, -110 * dt, 110 * dt); else d.x += (inp.x || 0) * 62 * dt;
        d.x = clamp(d.x, 9, s.W - 9);
        if (inp.send && d.energy >= 1 && d.wait <= 0) { d.energy--; d.wait = 0.22; var o = ORGANS[s.organ].germs; addGerm(s, o[d.n++ % o.length], d.x, 9, { gen: 1 }); ev.push({ type: 'drop' }); }
        if (d.left <= 0) { d.left = 0; s.phase = 'held'; ev.push({ type: 'held' }); }
    }

    /** A player made of rules, for balance and tests. skill 0..1: how fast it moves and how well it looks around. */
    function bot(s, i, skill, mem) {
        var h = s.heroes[i || 0], best = null, bv = 1e9; mem.wait = (mem.wait || 0) - 1; if (mem.wait > 0 && mem.go) return mem.go; mem.wait = Math.round((1 - skill) * 26) + 2;
        s.powers.forEach(function (p) { if (dist(h, p) < 60) { best = p; bv = -99; } });
        s.germs.forEach(function (g) { if (!g.tagged) return; var v = dist(h, g) - g.y * 0.5 + (s.heroes.length > 1 && (g.x < s.W / 2) !== (i === 0) ? 60 : 0); if (v < bv) { bv = v; best = g; } });
        var low = null; s.germs.forEach(function (g) { if (!g.tagged && (!low || g.y > low.y) && !(s.heroes.length > 1 && (g.x < s.W / 2) !== (i === 0))) low = g; });
        var go; if (best) go = { tx: best.x, ty: best.y }; else if (low) go = { tx: low.x, ty: Math.min(s.wallY - 8, low.y + 24) }; else if (s.boss) go = { tx: s.boss.x, ty: s.boss.y + 38 }; else go = { tx: s.W / 2, ty: s.H * 0.6 };
        if (skill > 0.5 && low && low.y > s.H * 0.55 && h.net <= 0) castNet(s, i);
        var m = 0.35 + 0.65 * skill; mem.go = { tx: h.x + (go.tx - h.x) * m, ty: h.y + (go.ty - h.y) * m }; return mem.go;
    }

    var API = { AREA: AREA, CELLS: CELLS, HERO_R: HERO_R, REACH: REACH, NET_CD: NET_CD, NET_HOLD: NET_HOLD, SIGNAL: SIGNAL, DUEL_TIME: DUEL_TIME, DUEL_ENERGY: DUEL_ENERGY, COMBO_MAX: COMBO_MAX, COMBO_KEEP: COMBO_KEEP, CELL_BONUS: CELL_BONUS, SPLIT_AT: SPLIT_AT, WAVES: WAVES, GERMS: GERMS, ORGANS: ORGANS, POWERS: POWERS, create: create, fit: fit, step: step, next: next, castNet: castNet, awake: awake, mult: mult, waves: waves, memberAt: memberAt, addGerm: addGerm, bot: bot };
    if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.TeamCore = API;
})(this);
