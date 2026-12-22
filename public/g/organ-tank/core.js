/**
 * Chip Và Xe Tăng Tí Hon · the rules (docs/nghiep-vu/90-organ-tank.md). No drawing, no page: also runs in Node for tests.
 *
 * Grown from the project owner's own "tank" pages (repo bao-ve-co-the): a tiny make-believe tank patrols an organ, shoots,
 * and holds a shield line; six organs; one player, two together, or one against one. The board is the same 11 x 13 tiles
 * for everybody, and germs follow a fixed script: nothing depends on luck. Places are in tiles, 0,0 is the top left tile.
 */
(function (root) {
    'use strict';
    var COLS = 11, ROWS = 13, HEARTS = 5, SPEED = 3.7, SHOT = 11.5, SHOOT_EVERY = 0.3, SHIELDS = 3, SHIELD_BACK = 6, SHIELD_HP = 5, BITE = 0.75;
    var GUARD = 14, KEEP = 2.2, STEP = 4, MAX = 5, HEART_BONUS = 60, DUEL_TIME = 90, STUCK = 1.1, WAVES = 3, LINE = 2; // LINE: the first rows belong to the germs, so nobody waits at the door
    /** speed in tiles a second; hp in shots; points when it pops. */
    var GERMS = {
        flu: { speed: 0.92, hp: 1, points: 10 },
        pneumo: { speed: 0.6, hp: 2, points: 15 },
        hpylori: { speed: 0.78, hp: 2, points: 15 },
        ecoli: { speed: 0.95, hp: 2, points: 15 },
        hbv: { speed: 0.86, hp: 1, points: 10 },
        staph: { speed: 0.5, hp: 3, points: 20, spits: true },
        crowd: { speed: 0.27, hp: 22, points: 150 }, // many together: slow, and drops one now and then
    };
    /** '#' tissue, 'S' where germs come in, 'O' the organ. guard: what this organ really defends itself with. */
    var ORGANS = [
        { id: 'lungs', guard: 'sweep', germs: ['pneumo', 'flu'], crowd: 'pneumo', n: 8, gap: 2.4, map: ['S....S....S', '.##.###.##.', '.##.....##.', '....#.#....', '.##.#.#.##.', '.#.......#.', '...##.##...', '.#.......#.', '.##.###.##.', '...........', '.##.....##.', '.##.#.#.##.', '....OOO....'] },
        { id: 'stomach', guard: 'acid', germs: ['hpylori', 'ecoli'], crowd: 'hpylori', n: 10, gap: 2, map: ['S....S....S', '...........', '###.###.###', '...........', '.##.#.#.##.', '.....#.....', '.###...###.', '...........', '##.##.##.##', '...........', '.##.....##.', '....#.#....', '.#..OOO..#.'] },
        { id: 'kidneys', guard: 'flow', germs: ['ecoli', 'staph'], crowd: 'ecoli', n: 12, gap: 1.8, map: ['S....S....S', '.#.#.#.#.#.', '.#.#...#.#.', '.#...#...#.', '.#.#.#.#.#.', '...#...#...', '.#...#...#.', '.#.#.#.#.#.', '.#.#...#.#.', '...........', '##.#...#.##', '...#...#...', '....OOO....'] },
        { id: 'liver', guard: 'kupffer', germs: ['hbv', 'ecoli'], crowd: 'hbv', n: 15, gap: 1.45, map: ['S....S....S', '.##.....##.', '.##.###.##.', '.....#.....', '##.......##', '##.##.##.##', '...##.##...', '...........', '.##.###.##.', '.##..#..##.', '...........', '.#.#...#.#.', '....OOO....'] },
        { id: 'heart', guard: 'smooth', germs: ['staph', 'pneumo'], crowd: 'staph', n: 11, gap: 2.05, map: ['S....S....S', '.###.#.###.', '.#.......#.', '.#.##.##.#.', '...........', '###.#.#.###', '...........', '.#.##.##.#.', '.#.......#.', '.###.#.###.', '...........', '.##.....##.', '....OOO....'] },
        { id: 'brain', guard: 'barrier', germs: ['pneumo', 'ecoli', 'staph'], crowd: 'pneumo', n: 13, gap: 1.75, map: ['S....S....S', '.##.#.#.##.', '....#.#....', '###.....###', '....###....', '.##..#..##.', '.#.......#.', '...##.##...', '.#..#.#..#.', '.##.....##.', '....#.#....', '.##.....##.', '....OOO....'] },
    ];
    var DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };

    function script(seed) { var s = seed; return function () { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; }; }
    function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
    function wall(s, x, y) { return x < 0 || y < 0 || x >= COLS || y >= ROWS || s.map[y][x] === '#'; }
    function solid(s, x, y) { return wall(s, x, y) || s.map[y][x] === 'O'; }
    function shut(s, x, y) { return y < LINE || solid(s, x, y); } // for tanks
    /** How many steps from every tile to the organ. */
    function distances(map) {
        var d = [], q = [], x, y; for (y = 0; y < ROWS; y++) { d.push([]); for (x = 0; x < COLS; x++) { d[y].push(map[y][x] === 'O' ? 0 : 999); if (map[y][x] === 'O') q.push([x, y]); } }
        while (q.length) { var p = q.shift(); for (var k in DIRS) { x = p[0] + DIRS[k][0]; y = p[1] + DIRS[k][1]; if (x >= 0 && y >= 0 && x < COLS && y < ROWS && map[y][x] !== '#' && d[y][x] === 999) { d[y][x] = d[p[1]][p[0]] + 1; q.push([x, y]); } } }
        return d;
    }
    /** Three waves of [second, germ, gate 0..2], then the crowd. */
    function waves(organ) {
        var o = ORGANS[organ], next = script(211 + organ * 97), list = [];
        for (var w = 0; w < WAVES; w++) { var at = 0, wave = [], n = o.n + w * 3, gap = o.gap * (1 - w * 0.12); for (var i = 0; i < n; i++) { var type = o.germs[Math.floor(next() * o.germs.length)], gate = Math.floor(next() * 3); wave.push([at, type, gate]); if (GERMS[type].hp === 1) { wave.push([at + 0.7, type, gate]); i++; } at += gap; } list.push(wave); }
        if (organ === 0) list[0] = [[0, 'pneumo', 1], [5, 'pneumo', 0], [8, 'pneumo', 2], [12, 'flu', 1], [12.7, 'flu', 1], [16, 'pneumo', 0], [17, 'pneumo', 2]]; // the first minute goes slowly
        return list;
    }
    function tank(id, x, y) { return { id: id, x: x, y: y, dir: 'up', move: 0, shoot: 0, shields: SHIELDS, back: 0, stuck: 0, safe: 0, chain: 0, keep: 0, pops: 0, roll: 0, kick: 0 }; }
    function create(mode, organ) { var s = { mode: mode, organ: organ || 0, from: organ || 0, score: 0, best: 0, t: 0, cleared: 0, pops: 0, met: {}, phase: 'play' }; enter(s); return s; }
    function enter(s) {
        var o = ORGANS[s.organ]; s.map = o.map; s.dist = distances(o.map); s.phase = 'play'; s.hearts = HEARTS; s.wave = 0; s.waveAt = 0; s.sent = 0; s.rest = 1.2; s.crowd = false; s.charge = 0; s.guard = null; s.nextId = 1; s.time = 0;
        s.germs = []; s.shots = []; s.spit = []; s.shields = []; s.waves = waves(s.organ); s.gates = []; for (var x = 0; x < COLS; x++) if (o.map[0][x] === 'S') s.gates.push(x);
        s.tanks = s.mode === 'coop' ? [tank(0, 3, 9), tank(1, 7, 9)] : [tank(0, 5, 9)]; if (s.mode !== 'coop' && solid(s, 5, 9)) s.tanks[0].y = 10;
        s.rival = s.mode === 'duel' ? { x: 5, y: 0, dir: 'down', move: 0, shoot: 0, hp: 4, away: 0, hurt: 0 } : null; s.left = DUEL_TIME; s.trickle = 3; s.tn = 0;
    }
    function mult(t) { return Math.min(MAX, 1 + Math.floor(t.chain / STEP)); }
    function addGerm(s, type, x, y, o) { var g = { id: s.nextId++, type: type, x: x, y: y, hp: GERMS[type].hp, from: null, to: null, bite: 0, hurt: 0, seed: s.nextId * 0.7 % 6.28, spit: 2.2 }; for (var k in o) g[k] = o[k]; g.of = g.hp; s.germs.push(g); if (type !== 'crowd') s.met[type] = 1; return g; }

    /** A tank or the rival: four directions, and it eases into the middle of the lane by itself, so corners are kind. */
    function drive(s, m, dir, speed, dt, solid) {
        m.move = 0; if (!dir) return; m.dir = dir; var v = DIRS[dir], along = v[0] ? 'x' : 'y', across = v[0] ? 'y' : 'x', cx = Math.round(m.x), cy = Math.round(m.y), sign = v[0] || v[1], go = speed * dt;
        var lane = across === 'x' ? cx : cy, off = m[across] - lane, open = !solid(s, cx + v[0], cy + v[1]);
        if (!open && Math.abs(m[along] - (along === 'x' ? cx : cy)) < 0.05 && Math.abs(off) > 0.12) { // pushing against a corner: slide to the open lane beside it
            var side = off > 0 ? 1 : -1, nx = cx + (across === 'x' ? side : 0), ny = cy + (across === 'y' ? side : 0); if (!solid(s, nx, ny) && !solid(s, nx + v[0], ny + v[1])) { m[across] += side * go; m.move = 1; return; }
        }
        if (Math.abs(off) > 0.01) { var fix = Math.min(Math.abs(off), go); m[across] -= Math.sign(off) * fix; m.move = 1; if (Math.abs(off) > 0.3) return; }
        var here = m[along], center = along === 'x' ? cx : cy, to = here + sign * go; if (!open && (to - center) * sign > 0) to = center; if (to !== here) m.move = 1; m[along] = to;
    }
    function shieldAt(s, x, y) { for (var i = 0; i < s.shields.length; i++) if (s.shields[i].x === x && s.shields[i].y === y) return s.shields[i]; return null; }
    /** Puts a shield on the tile ahead (or on its own tile when tissue is ahead). */
    function putShield(s, i) {
        var t = s.tanks[i || 0]; if (!t || s.phase !== 'play' || t.shields < 1 || t.stuck > 0) return false; var v = DIRS[t.dir], x = Math.round(t.x) + v[0], y = Math.round(t.y) + v[1]; if (solid(s, x, y)) { x -= v[0]; y -= v[1]; }
        if (shut(s, x, y) || shieldAt(s, x, y)) return false; t.shields--; s.shields.push({ x: x, y: y, hp: SHIELD_HP, of: SHIELD_HP, dir: t.dir, age: 0 }); return true;
    }
    function hurtShield(s, sh, n, ev) { sh.hp -= n; if (sh.hp <= 0) { s.shields.splice(s.shields.indexOf(sh), 1); ev.push({ type: 'shieldGone', x: sh.x, y: sh.y }); } }
    function pop(s, g, t, ev) {
        var i = s.germs.indexOf(g); if (i < 0) return; s.germs.splice(i, 1); var m = 1; if (t) { t.chain++; t.keep = KEEP; t.pops++; m = mult(t); s.best = Math.max(s.best, t.chain); }
        s.pops++; var p = GERMS[g.type].points * m; s.score += p; ev.push({ type: 'pop', x: g.x, y: g.y, germ: g.look || g.type, points: p, mult: m, big: g.type === 'crowd' }); if (s.mode !== 'duel' && !s.guard && t) { s.charge = Math.min(GUARD, s.charge + 1); if (s.charge === GUARD && !s.told) { s.told = true; ev.push({ type: 'ready' }); } }
    }
    function useGuard(s) {
        if (s.phase !== 'play' || s.charge < GUARD || s.guard) return null; s.charge = 0; s.told = false; var id = ORGANS[s.organ].guard, ev = [{ type: 'guard', id: id }]; s.guard = { id: id, left: id === 'smooth' || id === 'barrier' ? 6 : 1.6, of: id === 'smooth' || id === 'barrier' ? 6 : 1.6 };
        var list = s.germs.slice().sort(function (a, b) { return steps(s, a) - steps(s, b); });
        if (id === 'acid') list.forEach(function (g) { if ((g.look || g.type) !== 'hpylori') { g.hp -= g.type === 'crowd' ? 6 : 2; g.hurt = 0.3; if (g.hp <= 0) pop(s, g, null, ev); } }); // H. pylori is not bothered by the acid
        else if (id === 'kupffer') list.slice(0, 5).forEach(function (g) { if (g.type === 'crowd') { g.hp -= 6; if (g.hp > 0) return; } ev.push({ type: 'grab', x: g.x, y: g.y }); pop(s, g, null, ev); });
        else if (id === 'barrier') s.shields.forEach(function (q) { q.hp = q.of; });
        return ev;
    }
    function steps(s, g) { var y = clamp(Math.round(g.y), 0, ROWS - 1), x = clamp(Math.round(g.x), 0, COLS - 1); return s.dist[y][x]; }
    function heart(s, n, g, ev) { if (s.guard && s.guard.id === 'barrier') { ev.push({ type: 'held', x: g.x, y: g.y }); return; } s.hearts = Math.max(0, s.hearts - n); s.tanks.forEach(function (t) { t.chain = 0; }); ev.push({ type: 'hit', x: g.x, y: g.y }); if (!s.hearts) { s.phase = 'over'; ev.push({ type: 'over' }); } }
    /** The next tile toward the organ; germs with different seeds take different sides when both are as short. */
    function nextTile(s, x, y, seed) { var best = null, bd = s.dist[y][x], order = Math.sin(seed * 7 + x + y) > 0 ? ['left', 'right', 'down', 'up'] : ['right', 'left', 'down', 'up']; order.forEach(function (k) { var a = x + DIRS[k][0], b = y + DIRS[k][1]; if (a < 0 || b < 0 || a >= COLS || b >= ROWS) return; if (s.dist[b][a] < bd) { bd = s.dist[b][a]; best = [a, b]; } }); return best; }

    function step(s, dt, inputs) {
        var ev = [], i, k, g, t; if (s.phase !== 'play') return ev; inputs = inputs || []; s.t += dt; s.time += dt;
        // ─ who comes in
        if (s.rival) duel(s, dt, ev, inputs.rival || {});
        else if (s.rest > 0) s.rest -= dt;
        else if (s.wave < WAVES) {
            if (!s.waveAt) ev.push({ type: 'wave', n: s.wave + 1 }); s.waveAt += dt; var list = s.waves[s.wave]; while (s.sent < list.length && list[s.sent][0] <= s.waveAt) { var q = list[s.sent++]; addGerm(s, q[1], s.gates[q[2]], -0.7); }
            if (s.sent >= list.length && s.germs.length < 3) { s.wave++; s.sent = 0; s.waveAt = 0; s.rest = 1.5; }
        } else if (!s.crowd) { s.crowd = true; var look = ORGANS[s.organ].crowd; [1].concat(s.organ >= 2 ? [0] : [], s.organ >= 5 ? [2] : []).forEach(function (n, j) { addGerm(s, 'crowd', s.gates[n], -0.9 - j * 1.6, { look: look, hp: 18 + s.organ * 2, drop: 3 }); }); s.met[look] = 1; ev.push({ type: 'crowd', germ: look }); }
        else if (!s.germs.length) { s.phase = 'clear'; s.cleared++; s.lastBonus = s.hearts * HEART_BONUS; s.score += s.lastBonus; ev.push({ type: 'clear', bonus: s.lastBonus, hearts: s.hearts }); return ev; }
        // ─ the organ's own defence
        if (s.guard) {
            s.guard.left -= dt; var id = s.guard.id;
            if (id === 'sweep' || id === 'flow') s.germs.forEach(function (x) { var back = (id === 'sweep' ? 2.6 : 3.4) * dt * (x.type === 'crowd' ? 0.4 : 1); carry(s, x, back); }); // carried back the way it came
            if (s.guard.left <= 0) s.guard = null;
        }
        // ─ tanks
        for (i = 0; i < s.tanks.length; i++) {
            t = s.tanks[i]; k = inputs[i] || {}; if (t.keep > 0 && (t.keep -= dt) <= 0) t.chain = 0; if (t.safe > 0) t.safe -= dt; if (t.kick > 0) t.kick -= dt; t.shoot -= dt;
            if (t.shields < SHIELDS && (t.back += dt) >= SHIELD_BACK) { t.shields++; t.back = 0; }
            if (t.stuck > 0) { t.stuck -= dt; t.move = 0; continue; }
            drive(s, t, k.dir, SPEED, dt, shut); if (t.move) t.roll += dt; if (k.fire && t.shoot <= 0) { var v = DIRS[t.dir]; t.shoot = SHOOT_EVERY; t.kick = 0.12; s.shots.push({ x: t.x + v[0] * 0.45, y: t.y + v[1] * 0.45, dir: t.dir, by: i }); ev.push({ type: 'shoot', by: i }); }
        }
        s.shields.forEach(function (x) { x.age += dt; });
        // ─ germs walk to the organ, and nibble a shield that stands in the way
        for (i = s.germs.length - 1; i >= 0; i--) {
            g = s.germs[i]; if (!g) continue; var d = GERMS[g.type], sp = d.speed * (1 + s.organ * 0.03) * (s.mode === 'coop' ? 1.15 : 1); if (g.hurt > 0) g.hurt -= dt; if (s.guard && s.guard.id === 'smooth') sp *= 0.22; if (s.guard && (s.guard.id === 'sweep' || s.guard.id === 'flow')) sp = 0;
            if (d.spits) { g.spit -= dt; if (g.spit <= 0 && g.y > 0.5 && g.way) { g.spit = 5; s.spit.push({ x: g.x, y: g.y, vx: g.way[0] * 3.4, vy: g.way[1] * 3.4, left: 3 }); ev.push({ type: 'spit', x: g.x, y: g.y }); } }
            if (g.drop !== undefined && g.y > 0.5) { g.drop -= dt; if (g.drop <= 0) { g.drop = Math.max(1.6, 3 - s.organ * 0.2); addGerm(s, g.look, g.x, g.y); } }
            if (g.y < 0) { g.y = Math.min(0, g.y + Math.max(sp, 0.5) * dt); g.way = [0, 1]; continue; }
            if (!g.to) { var n = nextTile(s, Math.round(g.x), Math.round(g.y), g.seed); if (!n) { s.germs.splice(i, 1); heart(s, g.type === 'crowd' ? 2 : 1, g, ev); if (s.phase === 'over') return ev; continue; } g.to = n; }
            var sh = shieldAt(s, g.to[0], g.to[1]) || shieldAt(s, Math.round(g.x), Math.round(g.y)), dx = g.to[0] - g.x, dy = g.to[1] - g.y, far = Math.abs(dx) + Math.abs(dy); g.way = [Math.sign(Math.round(dx * 10)), Math.sign(Math.round(dy * 10))];
            if (sh && sp) { g.bite -= dt; if (g.bite <= 0) { g.bite = BITE; hurtShield(s, sh, g.type === 'crowd' ? 2 : 1, ev); ev.push({ type: 'bite', x: sh.x, y: sh.y }); } continue; }
            var go = Math.min(far, sp * dt); if (far > 0) { g.x += dx / far * go; g.y += dy / far * go; }
            if (far - go < 0.01) { g.x = g.to[0]; g.y = g.to[1]; g.to = null; if (s.map[g.y][g.x] === 'O') { s.germs.splice(i, 1); heart(s, g.type === 'crowd' ? 2 : 1, g, ev); if (s.phase === 'over') return ev; continue; } }
            for (k = 0; k < s.tanks.length; k++) { t = s.tanks[k]; if (t.safe <= 0 && Math.abs(t.x - g.x) + Math.abs(t.y - g.y) < 0.62) stick(t, ev); }
        }
        // ─ shots and bubbles
        for (i = s.shots.length - 1; i >= 0; i--) {
            var a = s.shots[i], w = DIRS[a.dir], gone = false; for (var h = 0; h < 2 && !gone; h++) {
                a.x += w[0] * SHOT * dt / 2; a.y += w[1] * SHOT * dt / 2; if (a.y < -0.45 || solid(s, Math.round(a.x), clamp(Math.round(a.y), 0, 99))) { gone = true; ev.push({ type: 'puff', x: a.x, y: a.y }); break; }
                if (s.rival && !s.rival.away && Math.abs(a.x - s.rival.x) < 0.5 && Math.abs(a.y - s.rival.y) < 0.5) { gone = true; s.rival.hurt = 0.2; ev.push({ type: 'dent', x: a.x, y: a.y }); if (--s.rival.hp <= 0) { s.rival.away = 3.6; ev.push({ type: 'chased', x: s.rival.x, y: s.rival.y }); } break; }
                for (k = 0; k < s.germs.length; k++) { g = s.germs[k]; var size = g.type === 'crowd' ? 0.72 : 0.46; if (Math.abs(a.x - g.x) < size && Math.abs(a.y - g.y) < size) { gone = true; g.hurt = 0.15; if (--g.hp <= 0) pop(s, g, s.tanks[a.by], ev); else ev.push({ type: 'dent', x: a.x, y: a.y }); break; } }
            }
            if (gone) s.shots.splice(i, 1);
        }
        for (i = s.spit.length - 1; i >= 0; i--) {
            var b = s.spit[i]; b.x += b.vx * dt; b.y += b.vy * dt; b.left -= dt; var bx = Math.round(b.x), by = Math.round(b.y), sd = shieldAt(s, bx, by), end = b.left <= 0 || solid(s, bx, by); if (sd) { end = true; hurtShield(s, sd, 1, ev); }
            if (!end) for (k = 0; k < s.tanks.length; k++) { t = s.tanks[k]; if (t.safe <= 0 && Math.abs(t.x - b.x) < 0.5 && Math.abs(t.y - b.y) < 0.5) { stick(t, ev); end = true; break; } }
            if (end) { s.spit.splice(i, 1); ev.push({ type: 'splash', x: b.x, y: b.y }); }
        }
        return ev;
    }
    function stick(t, ev) { t.stuck = STUCK; t.safe = STUCK + 1.6; t.chain = 0; ev.push({ type: 'stuck', x: t.x, y: t.y, by: t.id }); }
    /** Moves a germ back up its own path. */
    function carry(s, g, by) {
        if (g.y <= 0) { g.y = Math.max(-0.7, g.y - by); g.to = null; return; } var x = Math.round(g.x), y = Math.round(g.y), best = null, bd = s.dist[y][x]; ['up', 'left', 'right', 'down'].forEach(function (k) { var a = x + DIRS[k][0], b = y + DIRS[k][1]; if (a >= 0 && b >= 0 && a < COLS && b < ROWS && s.map[b][a] !== '#' && s.dist[b][a] > bd) { bd = s.dist[b][a]; best = [a, b]; } });
        if (!best) return; if (!g.back || (Math.abs(g.back[0] - g.x) + Math.abs(g.back[1] - g.y) < 0.05)) g.back = best; if (s.dist[g.back[1]][g.back[0]] < s.dist[y][x]) g.back = best; var dx = g.back[0] - g.x, dy = g.back[1] - g.y, far = Math.abs(dx) + Math.abs(dy); if (far > 0) { var go = Math.min(far, by); if (Math.abs(dx) > 0.01) g.x += Math.sign(dx) * Math.min(Math.abs(dx), go); else g.y += Math.sign(dy) * Math.min(Math.abs(dy), go); } g.to = null;
    }
    function next(s) { if (s.phase !== 'clear') return false; if (s.organ >= ORGANS.length - 1) { s.phase = 'won'; return false; } s.organ++; enter(s); return true; }

    // ─ one against one, on the same device: the rival drives the captain of the germs
    function duel(s, dt, ev, inp) {
        var r = s.rival; s.left -= dt; r.shoot -= dt; if (r.hurt > 0) r.hurt -= dt;
        s.trickle -= dt; if (s.trickle <= 0) { s.trickle = 6; addGerm(s, ORGANS[s.organ].germs[s.tn % ORGANS[s.organ].germs.length], s.gates[s.tn++ % 3], -0.7); }
        if (r.away > 0) { r.away -= dt; if (r.away <= 0) { r.away = 0; r.x = 5; r.y = 0; r.hp = 4; } }
        else {
            var bx = r.x, by = r.y, sh; drive(s, r, inp.dir, 2.3, dt, solid); var v = DIRS[r.dir], tx = Math.round(r.x + v[0] * 0.5), ty = Math.round(r.y + v[1] * 0.5); sh = shieldAt(s, tx, ty);
            if (sh) { r.x = bx; r.y = by; r.bite = (r.bite || 0) - dt; if (r.bite <= 0 && inp.dir) { r.bite = 0.5; hurtShield(s, sh, 1, ev); ev.push({ type: 'bite', x: sh.x, y: sh.y }); } }
            if (inp.fire && r.shoot <= 0) { r.shoot = 0.95; s.spit.push({ x: r.x + v[0] * 0.4, y: r.y + v[1] * 0.4, vx: v[0] * 5.4, vy: v[1] * 5.4, left: 2.4 }); ev.push({ type: 'spit', x: r.x, y: r.y }); }
            var gx = Math.round(r.x) + v[0], gy = Math.round(r.y) + v[1]; if (inp.dir && gx >= 0 && gy >= 0 && gx < COLS && gy < ROWS && s.map[gy][gx] === 'O' && Math.abs(r.x - Math.round(r.x)) + Math.abs(r.y - Math.round(r.y)) < 0.08) { heart(s, 1, { x: gx, y: gy }, ev); r.away = 2; if (s.phase === 'over') return; }
        }
        if (s.left <= 0 && s.phase === 'play') { s.left = 0; s.phase = 'held'; ev.push({ type: 'held9' }); }
    }

    /** A clear, straight shot from one tile to another. */
    function sees(s, x, y, a, b) { if (x !== a && y !== b) return null; var dx = Math.sign(a - x), dy = Math.sign(b - y), n = Math.abs(a - x) + Math.abs(b - y); if (!n) return null; for (var i = 1; i < n; i++) if (solid(s, x + dx * i, y + dy * i)) return null; return dx > 0 ? 'right' : dx < 0 ? 'left' : dy > 0 ? 'down' : 'up'; }
    /** First move of the shortest way to a tile that sees the target. */
    function wayTo(s, x, y, a, b) {
        var seen = {}, q = [[x, y, null]]; seen[x + ',' + y] = 1; while (q.length) { var p = q.shift(), look = sees(s, p[0], p[1], a, b); if (look && Math.abs(p[0] - a) + Math.abs(p[1] - b) < 8) return p[2] ? { dir: p[2] } : { face: look }; for (var k in DIRS) { var nx = p[0] + DIRS[k][0], ny = p[1] + DIRS[k][1], key = nx + ',' + ny; if (!shut(s, nx, ny) && !seen[key]) { seen[key] = 1; q.push([nx, ny, p[2] || k]); } } } return {};
    }
    /** A player made of rules, for balance, tests and the first screen. skill 0..1: how quickly it thinks again. */
    function bot(s, i, skill, mem) {
        var t = s.tanks[i || 0]; mem.wait = (mem.wait || 0) - 1; if (mem.wait > 0 && mem.last) return mem.last; mem.wait = 3 + Math.round((1 - skill) * 24);
        var x = Math.round(t.x), y = Math.round(t.y), best = null, bv = 1e9; s.germs.concat(s.rival && !s.rival.away ? [s.rival] : []).forEach(function (g) { if (g.y < -0.2) return; var gx = Math.round(g.x), gy = Math.round(g.y), v = s.dist[gy][gx] + (Math.abs(gx - x) + Math.abs(gy - y)) * 0.35 + (s.tanks.length > 1 && (gx < 5.5) !== (i === 0) ? 5 : 0); if (v < bv) { bv = v; best = g; } });
        var out = { fire: false }; if (best) { var w = wayTo(s, x, y, Math.round(best.x), Math.round(best.y)); if (w.face) { out.fire = true; if (t.dir !== w.face) out.dir = w.face; else if (Math.abs(t.x - x) + Math.abs(t.y - y) > 0.12) out.dir = w.face; if (skill > 0.4 && bv < 6 && t.shields > 0 && t.dir === w.face && Math.abs(best.x - t.x) + Math.abs(best.y - t.y) < 3) putShield(s, i || 0); } else out.dir = w.dir; }
        else if (y < 8) out.dir = 'down'; if (skill > 0.2 && s.charge >= GUARD && s.germs.length > 4) out.guard = true; return mem.last = out;
    }

    var API = { COLS: COLS, ROWS: ROWS, HEARTS: HEARTS, SHIELDS: SHIELDS, SHIELD_BACK: SHIELD_BACK, SHIELD_HP: SHIELD_HP, GUARD: GUARD, KEEP: KEEP, MAX: MAX, WAVES: WAVES, LINE: LINE, DUEL_TIME: DUEL_TIME, STUCK: STUCK, GERMS: GERMS, ORGANS: ORGANS, DIRS: DIRS, create: create, step: step, next: next, putShield: putShield, useGuard: useGuard, mult: mult, waves: waves, addGerm: addGerm, distances: distances, solid: solid, bot: bot, wayTo: wayTo };
    if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.TankCore = API;
})(this);
