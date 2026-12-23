/**
 * Tuần Tra Tế Bào · the rules (docs/nghiep-vu/90-cell-patrol.md). No drawing, no page: also runs in Node for tests.
 *
 * Grown from the project owner's own games "Bảo vệ cơ thể" (repo bao-ve-co-the): a boss at the top, white cells sent at it.
 * New rule: every strange cell shows or hides a card. T cells read a strange card; NK cells notice a missing one; a brake
 * puts T cells to sleep until antibodies have marked the cell. The player eats viruses to call more white cells.
 * Everything follows a fixed script, the same for everybody: nothing depends on luck.
 */
(function (root) {
    'use strict';
    var AREA = 11000, HERO_R = 5.6, UNIT_R = 5.2, CORE_R = 12, RINGS = [{ n: 9, d: 18 }, { n: 14, d: 28.2 }], REACH = 33.6;
    var FIRE = 0.24, SHOT = 125, ENERGY = 30, REGEN = 1.5, VIRUS_FOOD = 5, GAUGE = 24, MARK_FOR = 7, AWAKE = 6, SAFE = 1.9;
    var CHAIN_KEEP = 4, CHAIN_STEP = 12, CHAIN_MAX = 5, VIRUS_PAID = 30, SWEEP = 3, UNIT_HP = 3;
    var PTS = { hit: 2, clear: 10, core: 5, crumb: 5, virus: 5, boss: 300, awake: 50, second: 5 };
    var KIND = { c: 'card', h: 'hidden', b: 'brake', s: 'self' };
    /**
     * phases: rings as text (c shows a strange card, h hides its card, b holds a brake, s is a healthy cell, . is an empty place);
     * core: what the big one does, with seconds; splits: how many times cells may divide in this phase; hide: seconds between two cells hiding their card.
     */
    var BOSSES = [
        { id: 'silly', hp: 54, par: 70, puff: 3.6, pattern: 1, spin: 0.22, phases: [
            { r: ['cc.cc.cc.', ''], core: ['c', 99] }, { r: ['hhhhhhhhh', ''], core: ['h', 99] }, { r: ['cchhhcchh', 's...c...s..h..'], core: ['c', 6, 'h', 6], splits: 2 }] },
        { id: 'masked', hp: 66, par: 85, puff: 3.4, pattern: 1, spin: 0.26, phases: [
            { r: ['hhchhchhc', 'c.h.s.c.h.s...'], core: ['h', 7, 'c', 5], splits: 2 }, { r: ['ccccccccc', 'cc.s.cc.s.cc.s'], core: ['c', 5, 'h', 5], splits: 2, hide: 3.2 }, { r: ['chchchchh', 'hh.s.cc.s.hh.s'], core: ['h', 4.5, 'c', 4.5], splits: 3, hide: 4 }] },
        { id: 'stopper', hp: 72, par: 95, puff: 3.3, pattern: 3, spin: 0.28, phases: [
            { r: ['bccbccbcc', ''], core: ['c', 99], splits: 2 }, { r: ['bbbhhhbbb', 's..b..s..h..s.'], core: ['h', 6, 'b', 5], splits: 2 }, { r: ['bcbhbcbhb', 'b.s.c.b.s.h.b.'], core: ['b', 5, 'c', 5, 'h', 5], splits: 3 }] },
        { id: 'copycat', hp: 84, par: 110, puff: 3.1, pattern: 3, spin: 0.34, phases: [
            { r: ['c.h.c.h..', 'c...h...c...h.'], core: ['c', 5, 'h', 5], splits: 9 }, { r: ['hch.hch.h', 'c.s.h.c.s.h...'], core: ['h', 5, 'c', 5], splits: 9, hide: 5 }, { r: ['bchbchbch', 'c.h.s.b.c.h.s.'], core: ['c', 4, 'b', 4, 'h', 4], splits: 10 }] },
        { id: 'tricks', hp: 96, par: 125, puff: 2.9, pattern: 5, spin: 0.38, phases: [
            // the same kinds sit side by side, with gaps between the groups: many tricks, but easy to read on a phone
            { r: ['ccchhh.bb', 'cc..s..hh..s..'], core: ['c', 4.5, 'h', 4.5], splits: 4, hide: 5 }, { r: ['bbbhhhccc', 'bb..s..hh..s..'], core: ['b', 5, 'h', 4, 'c', 4], splits: 4, hide: 5 }, { r: ['hhhcccbbb', 'cc.s.hh.s.bb..'], core: ['h', 3.5, 'c', 3.5, 'b', 4], splits: 5, hide: 4.5 }] },
    ];
    function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
    function dist(a, b) { var x = a.x - b.x, y = a.y - b.y; return Math.sqrt(x * x + y * y); }
    /** A small repeatable generator: the same boss always sends the same viruses. */
    function script(seed) { var q = seed; return function () { q = (q * 1103515245 + 12345) % 2147483648; return q / 2147483648; }; }

    /** mode: solo, coop. aspect: width / height of the field; its area stays the same, so every screen is as hard. */
    function create(mode, boss, aspect) {
        var s = { mode: mode, boss: boss || 0, from: boss || 0, score: 0, t: 0, cleared: 0, best: 0, gone: 0, eaten: 0, awake: AWAKE + (mode === 'coop' ? 2 : 0), heroes: [], units: [], shots: [], puffs: [], viruses: [], crumbs: [], met: {}, phase: 'play' };
        s.most = s.awake; fit(s, aspect || 0.55); enter(s); return s;
    }
    function fit(s, aspect) {
        var a = clamp(aspect, 0.46, 1.8), W = Math.sqrt(AREA * a), H = AREA / W, kx = s.W ? W / s.W : 1, ky = s.H ? H / s.H : 1;
        s.W = W; s.H = H; s.k = Math.min(1, W * 0.48 / REACH, H * 0.0101); s.cy = Math.max(REACH * s.k + (a > 1 ? 2 : 9), H * 0.25); s.top = s.cy + REACH * s.k + HERO_R + 1;
        ['heroes', 'shots', 'puffs', 'viruses', 'crumbs'].forEach(function (l) { s[l].forEach(function (o) { o.x *= kx; o.y *= ky; }); });
        s.heroes.forEach(function (h) { h.y = clamp(h.y, s.top, s.H - h.r); }); place(s);
    }
    function enter(s) {
        var b = BOSSES[s.boss]; s.phase = 'play'; s.time = 0; s.stage = 0; s.shots = []; s.puffs = []; s.viruses = []; s.crumbs = []; s.units = []; s.nextId = 1; s.energy = 14; s.gauge = GAUGE / 2; s.mark = 0; s.chain = 0; s.keep = 0; s.paid = 0; s.sweep = 0;
        s.rot = [0, 0]; s.next = script(211 + s.boss * 77); s.virusIn = 0.8; s.virusNo = 0; s.puffIn = b.puff + 1.4; s.puffNo = 0; s.warn = 0;
        var hp = Math.round(b.hp * (s.mode === 'coop' ? 1.5 : 1)); s.core = { x: s.W / 2, y: s.cy, r: CORE_R * s.k, hp: hp, of: hp, kind: 'card', at: 0, turn: 0, shut: 0, shake: 0, isCore: true };
        var two = s.mode === 'coop'; s.heroes = (two ? [0, 1] : [0]).map(function (i) { return { id: i, x: s.W * (two ? 0.3 + i * 0.4 : 0.5), y: s.top + (s.H - s.top) * 0.55, r: HERO_R, vx: 0, vy: 0, type: i ? 'nk' : 't', cool: 0.6, safe: 0, chew: 0, idle: 0, open: 0 }; });
        startStage(s, 0);
    }
    function startStage(s, n) {
        var b = BOSSES[s.boss], p = b.phases[n]; s.stage = n; s.splits = (p.splits || 0); s.splitIn = 3.2; s.hideIn = p.hide || 0; s.core.turn = 0; s.core.at = 0; s.core.kind = KIND[p.core[0]]; s.core.shut = n ? 1.1 : 0;
        s.units = s.units.filter(function (u) { return u.kind === 'self'; });
        p.r.forEach(function (row, r) { for (var i = 0; i < row.length; i++) if (row[i] !== '.' && !at(s, r, i)) unit(s, r, i, KIND[row[i]]); }); place(s);
    }
    function at(s, r, i) { var n = RINGS[r].n; i = (i % n + n) % n; for (var k = 0; k < s.units.length; k++) if (s.units[k].ring === r && s.units[k].slot === i) return s.units[k]; return null; }
    function unit(s, r, i, kind) { var n = RINGS[r].n, u = { id: s.nextId++, ring: r, slot: (i % n + n) % n, kind: kind, hp: UNIT_HP, born: 0, split: 0, flash: 0, x: 0, y: 0, r: UNIT_R * s.k }; s.units.push(u); s.met[kind] = 1; return u; }
    function sway(s) { return s.W > s.H ? Math.sin(s.time * 0.42) * Math.max(0, s.W / 2 - REACH * s.k - 6) * 0.36 : Math.sin(s.time * 0.5) * Math.max(0, s.W / 2 - REACH * s.k - 1); }
    function place(s) {
        if (!s.core) return; s.core.x = s.W / 2 + sway(s); s.core.y = s.cy; s.core.r = CORE_R * s.k;
        s.units.forEach(function (u) { var a = u.slot / RINGS[u.ring].n * Math.PI * 2 + s.rot[u.ring], d = RINGS[u.ring].d * s.k; u.a = a; u.x = s.core.x + Math.cos(a) * d; u.y = s.core.y + Math.sin(a) * d; u.r = UNIT_R * s.k; });
    }
    function mult(s) { return Math.min(CHAIN_MAX, 1 + Math.floor(s.chain / CHAIN_STEP)); }
    function grow(s) { s.chain++; s.keep = CHAIN_KEEP; s.best = Math.max(s.best, s.chain); }

    /** What happens when a white cell of this type meets this one: hit, sleep (brake), pass (a healthy cell), miss (cannot tell). */
    function meet(s, type, o) {
        if (o.kind === 'self') return 'pass'; if (o.shut > 0) return 'miss';
        if (type === 'nk') return o.kind === 'hidden' || s.mark > 0 ? 'hit' : 'miss';
        return o.kind === 'card' ? 'hit' : o.kind === 'brake' ? 'sleep' : 'miss';
    }
    /** The nearest cell this white cell can recognise, with nothing in the way. */
    function target(s, h) {
        var best = null, bv = 1e9, all = s.units.concat([s.core]);
        all.forEach(function (o) {
            var m = meet(s, h.type, o); if (m !== 'hit' && m !== 'sleep') return; var d = dist(h, o), v = d + (m === 'sleep' ? 60 : 0) - (o.isCore ? 4 : 0); if (v >= bv) return;
            var ux = (o.x - h.x) / d, uy = (o.y - h.y) / d;
            for (var i = 0; i < all.length; i++) { var q = all[i]; if (q === o) continue; var px = q.x - h.x, py = q.y - h.y, along = px * ux + py * uy; if (along > 0 && along < d && Math.abs(px * uy - py * ux) < q.r + 0.7) return; }
            bv = v; best = o;
        }); return best;
    }
    function crumble(s, o, n) { for (var i = 0; i < n; i++) { var a = -Math.PI / 2 + (i - (n - 1) / 2) * 0.9; s.crumbs.push({ id: s.nextId++, x: o.x, y: o.y, vx: Math.cos(a + 0.3) * 16, vy: Math.sin(a) * 10 - 4, r: 1.9, spin: i * 2 }); } }
    function clearUnit(s, u, ev) { s.units.splice(s.units.indexOf(u), 1); s.gone++; var p = PTS.clear * mult(s); s.score += p; crumble(s, u, 3); ev.push({ type: 'gone', x: u.x, y: u.y, kind: u.kind, points: p }); }
    function land(s, q, o, ev) {
        var m = meet(s, q.type, o);
        if (m !== 'hit') { ev.push({ type: m, x: q.x, y: q.y, cell: q.type }); return; }
        grow(s); if (o.isCore) { o.hp--; o.shake = 0.18; s.score += PTS.core * mult(s); ev.push({ type: 'core', x: q.x, y: q.y }); coreHurt(s, ev); return; }
        o.hp--; o.flash = 0.15; s.score += PTS.hit * mult(s); ev.push({ type: 'hit', x: q.x, y: q.y }); if (o.hp <= 0) clearUnit(s, o, ev);
    }
    function coreHurt(s, ev) {
        var c = s.core, left = c.hp / c.of;
        if (c.hp <= 0) {
            c.hp = 0; s.phase = 'sweep'; s.sweep = SWEEP; s.shots = []; s.puffs = []; s.mark = 0;
            s.units.slice().forEach(function (u) { if (u.kind !== 'self') clearUnit(s, u, ev); }); crumble(s, c, 7); ev.push({ type: 'down', x: c.x, y: c.y });
        } else if (s.stage < 2 && left <= 1 - (s.stage + 1) / 3) { startStage(s, s.stage + 1); s.puffs = []; s.puffIn = 2.4; s.warn = 0; ev.push({ type: 'trick', n: s.stage }); }
    }
    function setType(s, i, type) { var h = s.heroes[i || 0]; if (s.mode === 'coop' || !h || h.type === type) return false; h.type = type; h.cool = Math.max(h.cool, 0.12); return true; }
    function swap(s) { return setType(s, 0, s.heroes[0].type === 't' ? 'nk' : 't'); }
    /** Antibodies mark every strange cell for a while; NK cells can then recognise all of them. */
    function mark(s) { if (s.phase !== 'play' || s.gauge < GAUGE) return false; s.gauge = 0; s.mark = MARK_FOR; return true; }

    function moveHero(s, h, inp, dt) {
        var wide = Math.max(1, Math.sqrt(s.W / 84)), sp = 72 * wide, ax = 0, ay = 0; inp = inp || {};
        if (inp.tx !== undefined) { ax = inp.tx - h.x; ay = inp.ty - h.y; var d = Math.sqrt(ax * ax + ay * ay), top = 125 * wide; if (d > 0.01) { var v = Math.min(top, d * 14); ax = ax / d * v; ay = ay / d * v; } }
        else { var l = Math.sqrt((inp.x || 0) * (inp.x || 0) + (inp.y || 0) * (inp.y || 0)); if (l > 0) { ax = inp.x / Math.max(1, l) * sp; ay = inp.y / Math.max(1, l) * sp; } }
        var k = 1 - Math.exp(-dt * 16); h.vx += (ax - h.vx) * k; h.vy += (ay - h.vy) * k; h.x = clamp(h.x + h.vx * dt, h.r, s.W - h.r); h.y = clamp(h.y + h.vy * dt, s.top, s.H - h.r);
    }
    function puff(s, ev) {
        var b = BOSSES[s.boss], n = b.pattern + (s.stage === 2 && b.pattern > 1 ? 2 : 0), h = s.heroes[s.puffNo % s.heroes.length], c = s.core, a0 = Math.atan2(h.y - c.y, h.x - c.x), sp = s.H * (0.185 + s.boss * 0.01); s.puffNo++;
        // every third time a wide fan with a gap where the cell stands: staying calm is also an answer
        var fan = n > 1 && s.puffNo % 3 === 0; for (var i = 0; i < n; i++) { var a = a0 + (i - (n - 1) / 2) * (fan ? 0.42 : 0.3) + (fan ? 0.21 : 0); s.puffs.push({ id: s.nextId++, x: c.x + Math.cos(a) * c.r, y: c.y + Math.sin(a) * c.r, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: 2.7 }); }
        ev.push({ type: 'puff' });
    }

    function step(s, dt, inputs) {
        var ev = [], i, k, b = BOSSES[s.boss], p = b.phases[s.stage]; if (s.phase !== 'play' && s.phase !== 'sweep') return ev; inputs = inputs || []; var play = s.phase === 'play'; s.t += dt; if (play) s.time += dt;
        if (s.keep > 0 && (s.keep -= dt) <= 0) s.chain = 0; if (s.mark > 0) s.mark = Math.max(0, s.mark - dt);
        s.energy = Math.min(ENERGY, s.energy + REGEN * s.heroes.length * dt);
        if (play) {
            var c = s.core; s.rot[0] += b.spin * (1 + s.stage * 0.18) * dt; s.rot[1] -= b.spin * 0.62 * (1 + s.stage * 0.18) * dt; if (c.shut > 0) c.shut -= dt; if (c.shake > 0) c.shake -= dt;
            // the big one changes its trick on a fixed clock
            c.at += dt; if (c.at >= p.core[c.turn * 2 + 1]) { c.at = 0; c.turn = (c.turn + 1) % (p.core.length / 2); c.kind = KIND[p.core[c.turn * 2]]; s.met[c.kind] = 1; ev.push({ type: 'change', kind: c.kind }); }
            // cells that divide, and cells that hide their card
            s.units.forEach(function (u) { u.born += dt; if (u.flash > 0) u.flash -= dt; });
            if (s.splits > 0 && (s.splitIn -= dt) <= 0) { s.splitIn = s.boss === 3 ? 1.7 : 3; var mom = s.units.filter(function (u) { return u.kind !== 'self' && !u.split && !at(s, u.ring, u.slot + 1); })[0]; if (mom) { mom.split = 1.2; s.splits--; } }
            for (i = s.units.length - 1; i >= 0; i--) { var u = s.units[i]; if (u.split > 0 && (u.split -= dt) <= 0) { u.split = 0; if (!at(s, u.ring, u.slot + 1)) { unit(s, u.ring, u.slot + 1, u.kind); ev.push({ type: 'split', x: u.x, y: u.y }); } } }
            if (p.hide && (s.hideIn -= dt) <= 0) { s.hideIn = p.hide; var shy = s.units.filter(function (u) { return u.kind === 'card'; })[0]; if (shy) { shy.kind = 'hidden'; s.met.hidden = 1; ev.push({ type: 'hide', x: shy.x, y: shy.y }); } }
            // sleepy signals: the big one swells first, then lets go
            if (s.warn > 0) { if ((s.warn -= dt) <= 0) puff(s, ev); } else if ((s.puffIn -= dt) <= 0) { s.puffIn = b.puff * (1 - s.stage * 0.08); s.warn = 0.7; ev.push({ type: 'warn' }); }
            // viruses cross the lower half, always the same ones
            if ((s.virusIn -= dt) <= 0) { s.virusIn = (1.45 + s.next() * 0.4) / s.heroes.length; var side = s.virusNo++ % 2, vy = s.top + (s.H - s.top - 6) * (0.05 + s.next() * 0.85); s.viruses.push({ id: s.nextId++, x: side ? s.W + 4 : -4, y: vy, base: vy, dir: side ? -1 : 1, age: 0, r: 3.3 }); }
        }
        place(s);
        // ─ heroes
        for (i = 0; i < s.heroes.length; i++) {
            var h = s.heroes[i]; moveHero(s, h, inputs[i], dt); if (h.safe > 0) h.safe -= dt; if (h.chew > 0) h.chew -= dt; h.cool -= dt;
            if (play && h.cool <= 0) { var t = target(s, h); h.idle = t ? 0 : h.idle + dt; if (t && s.energy >= 1) { h.cool = FIRE; s.energy--; var d = dist(h, t); s.shots.push({ id: s.nextId++, type: h.type, x: h.x, y: h.y - 5, vx: (t.x - h.x) / d * SHOT, vy: (t.y - h.y) / d * SHOT }); ev.push({ type: 'send', hero: i }); } }
            var near = 99; for (k = s.viruses.length - 1; k >= 0; k--) { var v = s.viruses[k], dv = dist(h, v); near = Math.min(near, dv); if (dv < h.r + v.r) { s.viruses.splice(k, 1); s.eaten++; h.chew = 0.35; s.energy = Math.min(ENERGY, s.energy + VIRUS_FOOD); s.gauge = Math.min(GAUGE, s.gauge + 2); var pay = s.paid < VIRUS_PAID ? PTS.virus : 0; s.paid++; s.score += pay; ev.push({ type: 'virus', x: v.x, y: v.y, points: pay }); } }
            for (k = s.crumbs.length - 1; k >= 0; k--) { var m = s.crumbs[k], dm = dist(h, m); if (dm < 15) { m.x += (h.x - m.x) / (dm || 1) * 60 * dt; m.y += (h.y - m.y) / (dm || 1) * 60 * dt; } if (dm < h.r + m.r) { s.crumbs.splice(k, 1); h.chew = 0.2; s.gauge = Math.min(GAUGE, s.gauge + 1); var cp = PTS.crumb * mult(s); s.score += cp; ev.push({ type: 'crumb', x: m.x, y: m.y, points: cp }); } }
            h.open = near < 16 ? 1 : 0;
            for (k = s.puffs.length - 1; k >= 0 && h.safe <= 0; k--) if (dist(h, s.puffs[k]) < h.r * 0.72 + s.puffs[k].r) { s.puffs.splice(k, 1); h.safe = SAFE; s.awake--; s.chain = 0; ev.push({ type: 'sleepy', x: h.x, y: h.y, hero: i }); if (s.awake <= 0) { s.awake = 0; s.phase = 'over'; ev.push({ type: 'over' }); return ev; } }
        }
        // ─ white cells on their way
        for (i = s.shots.length - 1; i >= 0; i--) {
            var q = s.shots[i], got = null; q.x += q.vx * dt; q.y += q.vy * dt; if (q.y < -6 || q.x < -6 || q.x > s.W + 6) { s.shots.splice(i, 1); continue; }
            for (k = 0; k < s.units.length; k++) if (dist(q, s.units[k]) < s.units[k].r + 1.2) { got = s.units[k]; break; } if (!got && dist(q, s.core) < s.core.r + 1.2) got = s.core;
            if (got) { s.shots.splice(i, 1); land(s, q, got, ev); if (s.phase !== 'play') break; }
        }
        for (i = s.puffs.length - 1; i >= 0; i--) { var z = s.puffs[i]; z.x += z.vx * dt; z.y += z.vy * dt; if (z.y > s.H + 5 || z.x < -5 || z.x > s.W + 5 || z.y < -5) s.puffs.splice(i, 1); }
        for (i = s.viruses.length - 1; i >= 0; i--) { var w = s.viruses[i]; w.age += dt; w.x += w.dir * s.W * 0.17 * dt; w.y = w.base + Math.sin(w.age * 2.2) * 2.4; if (w.x < -6 || w.x > s.W + 6) s.viruses.splice(i, 1); }
        for (i = s.crumbs.length - 1; i >= 0; i--) { var r = s.crumbs[i]; r.vy = Math.min(24, r.vy + 26 * dt); r.vx *= 1 - dt; r.x = clamp(r.x + r.vx * dt, 2, s.W - 2); r.y += r.vy * dt; if (r.y > s.H + 3) s.crumbs.splice(i, 1); }
        if (s.phase === 'sweep' && (s.sweep -= dt) <= 0) {
            s.phase = 'clear'; s.cleared++; var fast = Math.max(0, Math.round(b.par - s.time)); s.bonus = { boss: PTS.boss, awake: s.awake * PTS.awake, fast: fast * PTS.second }; s.score += s.bonus.boss + s.bonus.awake + s.bonus.fast; ev.push({ type: 'clear' });
        }
        return ev;
    }
    /** After a boss: the next one, or the whole patrol is done. The team has rested a little. */
    function next(s) { if (s.phase !== 'clear') return false; if (s.boss >= BOSSES.length - 1) { s.phase = 'won'; return false; } s.boss++; s.awake = Math.min(s.most, s.awake + 2); enter(s); return true; }

    /** A player made of rules, for balance and tests. skill 0..1: how early it dodges and how fast it picks the right white cell. */
    function bot(s, i, skill, mem) {
        var h = s.heroes[i || 0]; mem.wait = (mem.wait || 0) - 1; mem.idle = target(s, h) ? 0 : (mem.idle || 0) + 1;
        if (s.mode !== 'coop' && (mem.idle > 20 + (1 - skill) * 90 || (s.mark > 0 && h.type === 't'))) { if (swap(s)) mem.idle = 0; }
        if (s.gauge >= GAUGE && (s.core.kind === 'brake' || s.units.some(function (u) { return u.kind === 'brake'; }) || skill < 0.5)) mark(s);
        if (mem.wait > 0 && mem.go) return mem.go; mem.wait = Math.round((1 - skill) * 22) + 2;
        var gx = s.W / 2, gy = s.top + (s.H - s.top) * 0.5, bv = 1e9; s.viruses.concat(s.crumbs).forEach(function (o) { if (o.y < s.top - 6) return; var d = dist(h, o); if (d < bv) { bv = d; gx = o.x; gy = o.y; } });
        // looks a moment ahead along nine ways and takes the safest one that still goes towards food
        var best = null, bs = -1e9, far = 0.35 + skill * 0.65, sp = 60 + skill * 40; for (var n = 0; n < 9; n++) {
            var a = n * Math.PI / 4, ex = n === 8 ? gx : h.x + Math.cos(a) * 16, ey = n === 8 ? gy : h.y + Math.sin(a) * 16; ex = clamp(ex, h.r, s.W - h.r); ey = clamp(ey, s.top, s.H - h.r);
            var d0 = dist(h, { x: ex, y: ey }) || 1, safe = 99; for (var q = 0.05; q <= far; q += 0.1) { var go = Math.min(1, sp * q / d0), hx = h.x + (ex - h.x) * go, hy = h.y + (ey - h.y) * go; s.puffs.forEach(function (z) { safe = Math.min(safe, dist({ x: hx, y: hy }, { x: z.x + z.vx * q, y: z.y + z.vy * q })); }); }
            var v = Math.min(safe, 10) * 20 - dist({ x: ex, y: ey }, { x: gx, y: gy }) * 0.4; if (v > bs) { bs = v; best = { x: ex, y: ey }; }
        } gx = best.x; gy = best.y;
        mem.go = { tx: clamp(gx, h.r, s.W - h.r), ty: clamp(gy, s.top, s.H - h.r) }; return mem.go;
    }
    var API = { AREA: AREA, AWAKE: AWAKE, ENERGY: ENERGY, GAUGE: GAUGE, MARK_FOR: MARK_FOR, REACH: REACH, VIRUS_PAID: VIRUS_PAID, CHAIN_MAX: CHAIN_MAX, PTS: PTS, RINGS: RINGS, BOSSES: BOSSES, create: create, fit: fit, step: step, next: next, swap: swap, setType: setType, mark: mark, meet: meet, target: target, mult: mult, unit: unit, startStage: startStage, bot: bot };
    if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.PatrolCore = API;
})(this);
