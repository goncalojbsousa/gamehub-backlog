/** Chip run-and-gun · the rules, no drawing (docs/nghiep-vu/93-chip-runner.md). Game9K's own code; runs in Node too.
 * One unit is one tile. x grows to the right, y grows UP; a runner's (x, y) is the middle of its feet, a germ's is its middle.
 * Nothing here uses chance: every round meets the same germs in the same places. */
(function (root) {
    'use strict';
    var HEARTS = 6, RUN = 6.3, GRAV = 44, JUMP = 15.6, JUMP2 = 13.4, SPRING = 20.5, HALF = 0.36, TALL = 1.45, SEE = 11.5, ARENA = 17, ALLY = 12, TAU = Math.PI * 2;
    /** move: how it goes about. r: size for hits. */
    var GERMS = {
        pneumo: { hp: 1, points: 10, r: 0.48, move: 'walk', speed: 1.3 },
        flu: { hp: 1, points: 10, r: 0.46, move: 'float', speed: 1.4 },
        hpylori: { hp: 2, points: 20, r: 0.48, move: 'dash', speed: 7 },
        salmonella: { hp: 2, points: 15, r: 0.5, move: 'hop', speed: 2.6 },
        ecoli: { hp: 2, points: 15, r: 0.5, move: 'tumble', speed: 3.2 },
        proteus: { hp: 1, points: 10, r: 0.45, move: 'walk', speed: 3.1 },
        hbv: { hp: 2, points: 20, r: 0.48, move: 'hover', speed: 1.1, spit: 2.6 },
        klebsiella: { hp: 5, points: 30, r: 0.6, move: 'walk', speed: 0.9 },
        staph: { hp: 3, points: 20, r: 0.6, move: 'hop', speed: 1.9, split: 3 },
        coccus: { hp: 1, points: 5, r: 0.32, move: 'hop', speed: 2.8 },
        dengue: { hp: 1, points: 15, r: 0.45, move: 'dive', speed: 8 },
        meningo: { hp: 3, points: 25, r: 0.55, move: 'hop', speed: 2.2, spit: 3 },
        jev: { hp: 1, points: 10, r: 0.44, move: 'float', speed: 2.1 },
        film: { hp: 5, points: 40, r: 0.7, move: 'stay', speed: 0, spit: 2.2 },
    };
    /** The antibody classes a plasma cell can hand over. gap: seconds between shots; shots: how many before it is IgG again. */
    var ANTIBODIES = { igg: { gap: 0.19, arms: [0], reach: 0.62 }, iga: { gap: 0.2, pair: true, arms: [0], shots: 60, reach: 0.62 }, igm: { gap: 0.3, arms: [-0.42, -0.21, 0, 0.21, 0.42], shots: 45, reach: 0.5 } };

    // A level is a line of pieces. g12^1: ground 12 long, 1 high. _3: a gap 3 wide. What follows a piece stands on it, at x,y from its start:
    // pN platform, mN one that moves (x,y,dx,dy,seconds), bN one that comes and goes (x,y,start), cN moving cilia or current, sp a springy cell, aN sparks in a row, AN sparks in an arc.
    var ORGANS = [
        { id: 'lungs', boss: 'pneumo', hp: 70, pit: 'mucus', film: 'pneumo', stage: ['p3@3,2.3', 'p3@11,2.3'], line:
            'g15 a4@9,0.7 g9 pneumo@6 g9 p4@3,2.2 a4@3.5,2.9 pneumo@7 _3 A5@-0.6,1 g10 flu@6,1.4 g8^1 pneumo@3 pneumo@6 a3@4,0.7 g7^0 sp@3 p4@5,4.6 a4@5.4,5.3 glu@8,5.4 g9 flu@4,2 flu@7,2.8 _4 A5@0,1.4 g8 igm@3 a3@5,0.7 g12 pneumo@4 pneumo@7 flu@9,2.6 c8@2 g6^2 film@4 _3 p3@4,1 g10^1 flu@4,1.6 pneumo@7 p4@2,2.4 a4@2.4,3.1 g8^0 neu@2 pneumo@5 pneumo@7 _5 p2@1.5,1.2 A5@0.4,2.4 g9 c7@1 flu@5,1.5 flu@7,2.5 g7 sp@2 p4@4,4.4 film@5.5,5.1 a3@4,5.6 g8 glu@4,0.8' },
        { id: 'stomach', boss: 'hpylori', hp: 85, pit: 'acid', film: 'hpylori', stage: ['p4@2,2.2', 'p3@11.5,3'], line:
            'g12 a4@7,0.7 salmonella@10 g8^1 hpylori@6,2 _4 p2@1,0.6 A4@0.4,2 g8^0 salmonella@4 p3@2,2.3 a3@2.3,3 _5 m3@1,0,1.6,0,3.4 a3@1.6,1.6 g7 hpylori@4,2.2 glu@5,0.8 g6^2 salmonella@4 _4 p2@1,0 g7^1 film@5 iga@1 g9^0 salmonella@3 hpylori@6,2.6 _6 p2@0.6,1 p2@3.6,2 A4@1,3 g8^2 salmonella@4 hpylori@6,2 g7^0 mac@2 a4@3,0.7 salmonella@5 _7 m3@1,0.4,0,1.4,3 m3@4.4,1.2,0,1.4,3 a2@1.4,3 a2@4.8,3.6 g10 film@5 hpylori@8,2.4 p3@1,2.3 g6^1 sp@2 p3@3.5,4.4 glu@4.8,5.2 a3@3.6,5.2 _4 p2@1,0.3 g9^0 salmonella@3 salmonella@6 hpylori@7,2.8' },
        { id: 'kidneys', boss: 'proteus', hp: 95, pit: 'stream', film: 'ecoli', stage: ['p3@2.5,2.4', 'p3@7,4', 'p3@11.5,2.4'], line:
            'g12 c7@4 a5@5,0.7 ecoli@10,2 g9 proteus@5 proteus@6.4 proteus@7.8 _5 m3@1,0.4,1.4,0,3 A4@0.6,2.4 g8^1 ecoli@4,1.8 iga@1 g8^0 proteus@4 proteus@5.4 p3@2,2.3 a3@2.3,3 ecoli@6,3 _4 A4@0,1.6 g6^1 film@4 g6^2.5 ecoli@3,2 glu@4,0.8 g8^0 c6@1 proteus@5 proteus@6.4 _7 m3@1,0.6,0,1.6,3.2 m3@4.6,1.6,0,1.6,3.2 a2@1.4,3.2 g9 ecoli@4,2 ecoli@7,3 neu@1 g8 proteus@3 proteus@4.4 proteus@5.8 film@7 _6 p2@0.7,1 p2@3.6,1.6 A4@1,3.2 g9^1 c7@1 ecoli@5,2.2 igm@2 g7^0 sp@2 p4@3.6,4.5 ecoli@5,6 a4@4,5.2 _5 m3@1,0,1.5,0,3 g9 proteus@3 proteus@4.4 ecoli@6,2 glu@7,0.8' },
        { id: 'liver', boss: 'klebsiella', hp: 105, pit: 'bile', film: 'klebsiella', stage: ['p3@2,2.2', 'p3@6.8,3.6', 'p3@12,2.2'], line:
            'g12 klebsiella@9 a4@5,0.7 g7^1.5 hbv@4,2.2 _4 p2@1,0.4 A4@0.4,2.2 g8^0 klebsiella@5 p3@2,2.4 a3@2.3,3.1 igm@3,2.4 _6 m2@1,1,0,1.6,3 m2@4,1.4,0,1.6,3 a2@1.2,3.2 g8^1 hbv@3,2 hbv@6,3 g6^0 klebsiella@4 glu@1,0.8 g6^2 film@4 _5 p2@0.6,0.4 p2@3,1.4 a2@3.2,2.2 g9^1 klebsiella@4 hbv@6,2.6 p4@3,2.4 a4@3.4,3.1 g8^0 mac@2 klebsiella@5 klebsiella@7 _7 m3@0.8,0.6,1.6,0,3 m3@5,2,0,1.2,3 A4@1.2,2.6 g8^2 hbv@4,2 film@6 g8^0 iga@2 klebsiella@5 sp@7 g8^2.5 hbv@3,2 hbv@6,2.8 a4@3,0.8 _4 p2@1,0 g9^0 klebsiella@4 film@7 glu@2,0.8' },
        { id: 'heart', boss: 'staph', hp: 120, pit: 'plasma', film: 'staph', stage: ['m3@2,1.8,0,0.9,2.6', 'm3@11.5,1.8,0,0.9,2.6'], line:
            'g11 a4@6,0.7 staph@9 _6 m2@0.8,0.4,0,0.8,2 m2@3.6,0.8,0,0.8,2 A4@1,2.8 g8^1 dengue@4,4 staph@6 _8 m2@0.8,0.2,0,0.8,2 m2@3.4,0.8,0,0.8,2 m2@6,0.4,0,0.8,2 dengue@4,5 a2@3.6,2.6 g8^0 staph@4 igm@1 glu@6,0.8 g6^2 film@4 dengue@2,4 _6 m2@0.8,0,1,0,2.8 m2@4,0.6,1,0,2.8 a2@1.2,1.6 g9^1 staph@4 staph@7 p3@2,2.4 a3@2.3,3.1 _9 m2@0.8,0.4,0,1,2 m2@3.6,1,0,1,2 m2@6.4,1.6,0,1,2 dengue@3,5 dengue@6,5.6 g7^2 neu@1 staph@5 g8^0 film@3 dengue@6,4.4 staph@7 _5 m3@1,0.6,0,1.2,2 A4@0.6,3 g8 staph@4 iga@1 dengue@5,4.4 dengue@7,4.8 g7^1 film@5 glu@2,0.8 _7 m2@1,0.2,0,1,2 m2@4.2,0.9,0,1,2 a2@4.4,2.6 g9^0 staph@3 staph@6 dengue@7,4.6' },
        { id: 'brain', boss: 'meningo', hp: 140, pit: 'gap', film: 'meningo', stage: ['b3@2,2.3,0', 'p3@7,3.7', 'b3@12,2.3,1.6'], line:
            'g12 a4@6,0.7 jev@8,2 jev@9.4,2.6 jev@10.8,2 g7^1 meningo@5 _6 b3@0.4,0.6,0 b3@3.4,1,1.6 A4@1,2.6 g8^0 jev@3,1.6 jev@5,2.4 meningo@6 igm@1 _8 b2@0.6,0.4,0 p2@3.2,1 b2@5.8,1.4,1.6 a2@3.4,1.8 g7^1.5 film@5 jev@3,2 glu@1,0.8 g9^0 meningo@4 meningo@7 p3@2.6,2.4 a3@3,3.1 _7 b3@0.5,0.8,1.6 b3@4,1.8,0 g7^2 jev@2,2 jev@3.4,2.6 jev@4.8,2 mac@1 g8^0 meningo@4 film@7 _9 b2@0.6,0.4,0 b2@3.4,1.2,0.8 b2@6.4,1.8,1.6 jev@5,4 a2@3.6,2.2 g7^2 meningo@4 neu@1 g7^0 sp@2 p4@3.6,4.6 film@5.6,5.3 a3@3.8,5.4 g9^1 jev@3,1.6 jev@5,2.6 meningo@7 iga@1 _6 b3@0.4,0.4,0 b3@3.3,0.8,1.6 A4@1,2.4 g10^0 meningo@3 meningo@6 jev@7,2.4 glu@8,0.8' },
    ];
    /** What each boss does, in order; the list grows with every third of its strength gone. */
    var MOVES = {
        pneumo: [['fan3', 'rest', 'hopper'], ['fan3', 'rain', 'fan5'], ['rain', 'fan5', 'dash', 'fan5']],
        hpylori: [['dash', 'fan3'], ['dash', 'dash', 'ring'], ['dash', 'ring', 'dash', 'fan5']],
        proteus: [['slam', 'fan3'], ['slam', 'rain', 'spawn'], ['slam', 'slam', 'rain', 'fan5']],
        klebsiella: [['shell', 'fan3', 'slam'], ['shell', 'ring', 'fan5'], ['shell', 'ring', 'slam', 'fan5', 'rain']],
        staph: [['fan5', 'slam'], ['spawn', 'fan5', 'ring'], ['spawn', 'ring', 'slam', 'rain', 'fan5']],
        meningo: [['fan3', 'dash'], ['ring', 'dash', 'rain'], ['ring', 'dash', 'fan5', 'rain', 'spawn', 'slam']],
    };
    var BOSS_SPAWN = { pneumo: 'flu', proteus: 'proteus', staph: 'coccus', meningo: 'jev' };

    var worlds = {};
    /** Reads one organ's line into ground columns, platforms and things. The same object every time it is asked for. */
    function world(n) {
        if (worlds[n]) return worlds[n]; var o = ORGANS[n], w = { cols: [], pits: [], plats: [], belts: [], springs: [], sparks: [], gifts: [], germs: [] }, x = 0, h = 0, at = 0;
        function ground(len, up) { for (var i = 0; i < len; i++) w.cols.push(up); at = x; x += len; }
        function thing(t) {
            var m = /^([a-zA-Z]+?)(\d*)@(.+)$/.exec(t), v = m[3].split(',').map(Number), k = m[1], size = +m[2] || 0, px = at + v[0], py = h + (v[1] || 0);
            if (k === 'p' || k === 'm' || k === 'b') w.plats.push({ x: px, y: py, w: size, x0: px, y0: py, dx: k === 'm' ? v[2] : 0, dy: k === 'm' ? v[3] : 0, T: k === 'm' ? v[4] : 0, blink: k === 'b', from: k === 'b' ? v[2] : 0 });
            else if (k === 'c') w.belts.push({ x: px, w: size, y: py }); else if (k === 'sp') w.springs.push({ x: px + 0.5, y: py });
            else if (k === 'a') for (var i = 0; i < size; i++) w.sparks.push({ x: px + i * 0.8 + 0.4, y: py }); else if (k === 'A') for (i = 0; i < size; i++) w.sparks.push({ x: px + i * 0.95 + 0.2, y: py + Math.sin((i + 0.5) / size * Math.PI) * 1.2 });
            else if (k === 'glu' || k === 'igm' || k === 'iga' || k === 'neu' || k === 'mac') w.gifts.push({ kind: k, x: px + 0.5, y: py + (k === 'glu' ? 0 : 0) });
            else w.germs.push({ type: k, x: px + 0.5, y: py });
        }
        o.line.split(' ').forEach(function (t) { var m; if ((m = /^g(\d+)(?:\^([\d.]+))?$/.exec(t))) { if (m[2] !== undefined) h = +m[2]; ground(+m[1], h); } else if ((m = /^_(\d+)$/.exec(t))) { w.pits.push({ x: x, w: +m[1] }); ground(+m[1], null); } else thing(t); });
        w.arena = x; h = 0; ground(ARENA, 0); o.stage.forEach(thing); w.end = x; for (var i = 0; i < 12; i++) w.cols.push(8); return (worlds[n] = w);
    }
    function copy(list) { return list.map(function (q) { var o = {}; for (var k in q) o[k] = q[k]; return o; }); }

    function runner(id, x) { return { id: id, x: x, y: 0, vx: 0, vy: 0, dir: 1, ground: true, jumps: 0, coyote: 0, want: 0, held: false, safe: 0, hurt: 0, gun: 'igg', shots: 0, wait: 0, shield: 1, up: false, tired: false, ally: null, allyFor: 0, allyWait: 0, kick: 0, sx: x, sy: 0, run: 0, drop: 0, aim: 0 }; }
    function create(mode, organ) { var s = { mode: mode, from: organ, organ: organ, phase: 'play', score: 0, hearts: HEARTS + (mode === 'coop' ? 2 : 0), of: HEARTS + (mode === 'coop' ? 2 : 0), chain: 0, best: 0, pops: 0, cleared: 0, t: 0, met: {}, team: {}, runners: [runner(0, 3)] }; if (mode === 'coop') s.runners.push(runner(1, 1.8)); enter(s); return s; }
    function enter(s) {
        var w = world(s.organ); s.w = w; s.clock = 0; s.plats = copy(w.plats); s.sparks = copy(w.sparks); s.gifts = copy(w.gifts); s.germs = []; s.asleep = copy(w.germs); s.shots = []; s.spit = []; s.waves = []; s.nets = []; s.boss = null; s.locked = false; s.warn = [];
        s.runners.forEach(function (p, i) { var n = runner(p.id, 3 - i * 1.2); n.gun = p.gun; n.shots = p.shots; s.runners[i] = n; });
    }
    function next(s) { if (s.organ >= ORGANS.length - 1) { s.phase = 'won'; return false; } s.organ++; s.hearts = Math.min(s.of, s.hearts + 2); s.phase = 'play'; enter(s); return true; }
    function mult(s) { return Math.min(5, 1 + Math.floor(s.chain / 6)); }
    function solid(p, s) { return !p.blink || (s.clock + p.from) % 3.2 < 2.2; }
    /** 0..1 how near a coming-and-going platform is to leaving. */
    function fading(p, s) { var q = (s.clock + p.from) % 3.2; return q < 1.6 ? 0 : q < 2.2 ? (q - 1.6) / 0.6 : 1; }
    function height(s, x) { var q = s.w.cols[Math.floor(x)]; return x < 0 ? 8 : q === undefined ? 8 : q; }
    /** The highest ground under a body of this half width, or null over a gap. */
    function under(s, x, half) { var a = height(s, x - half), b = height(s, x + half); return a === null ? b : b === null ? a : Math.max(a, b); }
    function germ(s, type, x, y, o) { var q = GERMS[type], g = { type: type, x: x, y: y, x0: x, y0: y, vx: 0, vy: 0, hp: q.hp, of: q.hp, dir: -1, t: (x * 0.37) % 1, wait: (q.spit || 0) * 0.6, seed: x * 1.7, hurt: 0, held: 0, look: type === 'film' ? ORGANS[s.organ].film : type, ground: false }; if (q.move === 'walk' || q.move === 'hop' || q.move === 'stay') g.y = y + q.r; if (o) for (var k in o) g[k] = o[k]; s.germs.push(g); s.met[g.look] = 1; return g; }

    function near(s, x, y) { var b = null, d = 1e9; s.runners.forEach(function (p) { var q = Math.hypot(p.x - x, p.y + 0.7 - y); if (q < d) { d = q; b = p; } }); return b; }
    function spit(s, x, y, vx, vy, o) { var b = { x: x, y: y, vx: vx, vy: vy, r: 0.26, left: 5, g: 0 }; if (o) for (var k in o) b[k] = o[k]; s.spit.push(b); return b; }

    function hurt(s, p, ev, why) {
        if (p.safe > 0 || s.phase !== 'play') return; s.hearts--; s.chain = 0; p.safe = 1.7; p.hurt = 0.45; ev.push({ type: 'hurt', x: p.x, y: p.y + 0.8, who: p.id, why: why });
        if (s.hearts <= 0) { s.hearts = 0; s.phase = 'over'; ev.push({ type: 'over' }); }
    }
    function pop(s, g, ev, by) {
        var n = GERMS[g.type].points * mult(s); s.score += n; s.chain++; s.best = Math.max(s.best, s.chain); s.pops++; g.gone = true; ev.push({ type: 'pop', x: g.x, y: g.y, germ: g.look, points: n, mult: mult(s), by: by, big: g.type === 'film' });
        if (GERMS[g.type].split) for (var i = 0; i < GERMS[g.type].split; i++) germ(s, 'coccus', g.x + (i - 1) * 0.5, g.y - 0.2, { vy: 7, vx: (i - 1) * 3, air: true, look: 'staph', small: true });
    }
    function wound(s, g, n, ev, x, y) { if (g.held > 0) n *= 2; g.hp -= n; g.hurt = 0.12; if (g.hp <= 0) pop(s, g, ev); else ev.push({ type: 'dent', x: x, y: y, shell: g.type === 'klebsiella' && g.hp === 2 }); }

    // ─── The runners ───
    function shoot(s, p, ev) {
        var a = ANTIBODIES[p.gun], x = p.x + p.dir * 0.62, y = p.y + 0.72, best = null, bd = 10.5, ang = 0; // antibodies recognise what they fit: they lean towards the nearest germ ahead
        function look(gx, gy, r) { var dx = (gx - x) * p.dir, dy = gy - y, d = Math.hypot(dx, dy); if (dx > -0.2 && Math.abs(dy) < Math.max(0.5, dx) * 1.5 + r && d - r < bd) { bd = d - r; best = [dx, dy]; } }
        s.germs.forEach(function (g) { look(g.x, g.y, 0); }); if (s.boss && s.boss.live) look(s.boss.x, s.boss.y, 1.2); if (best) ang = Math.atan2(best[1], Math.max(0.2, best[0])); p.aim = ang;
        a.arms.forEach(function (q) { [0, 1].slice(0, a.pair ? 2 : 1).forEach(function (i) { var k = a.pair ? (i - 0.5) * 0.5 : 0, z = ang + q; s.shots.push({ x: x - Math.sin(z) * k * p.dir, y: y + Math.cos(z) * k, vx: Math.cos(z) * 17 * p.dir, vy: Math.sin(z) * 17, left: a.reach, kind: p.gun, by: p.id }); }); });
        p.wait = a.gap; p.kick = 0.09; if (a.shots && --p.shots <= 0) p.gun = 'igg'; ev.push({ type: 'shot', x: x, y: y, gun: p.gun, who: p.id });
    }
    function land(s, p, ev, i) {
        var old = p.y; p.y += p.vy * i; p.ground = false; p.on = null; var g = under(s, p.x, HALF - 0.08); // the ground first, then platforms from above only
        if (g !== null && p.y <= g && old >= g - 0.45) { p.y = g; if (p.vy < 0) p.vy = 0; p.ground = true; }
        if (p.vy <= 0 && p.drop <= 0) s.plats.forEach(function (q) { var top = q.y; if (solid(q, s) && p.x + HALF > q.x && p.x - HALF < q.x + q.w && old >= top - 0.12 - Math.abs(q.vy || 0) * i && p.y <= top) { p.y = top; p.vy = 0; p.ground = true; p.on = q; } });
        if (p.vy <= 0) s.w.springs.forEach(function (q) { if (Math.abs(p.x - q.x) < 0.85 && p.y <= q.y + 0.5 && old >= q.y + 0.1 - 0.3) { p.vy = SPRING; p.ground = false; p.jumps = 1; p.held = true; p.boing = true; ev.push({ type: 'spring', x: q.x, y: q.y }); } });
    }
    function moveRunner(s, p, input, i, ev) {
        input = input || {}; var dx = (input.right ? 1 : 0) - (input.left ? 1 : 0), j; p.safe = Math.max(0, p.safe - i); p.hurt = Math.max(0, p.hurt - i); p.wait -= i; p.kick = Math.max(0, p.kick - i); p.drop -= i;
        p.up = !!input.shield && !p.tired && p.shield > 0; if (p.up) { p.shield -= i * 0.42; if (p.shield <= 0) { p.shield = 0; p.tired = true; p.up = false; ev.push({ type: 'tired', x: p.x, y: p.y + 0.8 }); } } else { p.shield = Math.min(1, p.shield + i * 0.24); if (p.shield > 0.35) p.tired = false; }
        if (dx) p.dir = dx; var want = dx * RUN * (p.up ? 0.55 : 1); p.vx += (want - p.vx) * Math.min(1, i * (p.ground ? 18 : 11));
        var push = 0; if (p.ground) { if (p.on) push = p.on.vx || 0; else s.w.belts.forEach(function (b) { if (p.x > b.x && p.x < b.x + b.w && Math.abs(p.y - b.y) < 0.1) push = 2.6; }); }
        var nx = p.x + (p.vx + push) * i, edge = nx + (p.vx + push > 0 ? HALF : -HALF), wall = height(s, edge); if (wall !== null && wall > p.y + 0.35) { nx = p.x; p.vx = 0; }
        var lo = s.locked ? s.w.arena + 0.6 : 0.5, hi = s.w.end - 0.6; if (s.runners.length > 1) { s.runners.forEach(function (q) { if (q !== p) { lo = Math.max(lo, q.x - 9); hi = Math.min(hi, q.x + 9); } }); } p.x = Math.max(lo, Math.min(hi, nx)); p.run += Math.abs(p.vx) * i;
        // jumping: a press is kept a moment, the edge forgives a moment, letting go cuts the jump short, one more jump in the air
        if (input.jump && !p.held) p.want = 0.13; p.want -= i; p.coyote = p.ground ? 0.1 : p.coyote - i; if (p.ground) { p.jumps = 0; p.boing = false; } j = input.jump;
        if (input.down && p.ground && p.on) { p.drop = 0.25; p.ground = false; p.on = null; }
        if (p.want > 0 && (p.coyote > 0 || p.jumps < 2)) { var first = p.coyote > 0; p.vy = first ? JUMP : JUMP2; p.jumps = first ? 1 : 2; p.want = 0; p.coyote = 0; p.ground = false; p.on = null; p.boing = false; ev.push({ type: first ? 'jump' : 'jump2', x: p.x, y: p.y, who: p.id }); }
        if (!j && p.vy > 6 && !p.boing) p.vy -= GRAV * 1.4 * i; p.held = !!j; p.vy = Math.max(-19, p.vy - GRAV * i); var was = p.ground; if (p.on) p.y = p.on.y; land(s, p, ev, i); if (p.ground && !was && p.fell) ev.push({ type: 'land', x: p.x, y: p.y }); p.fell = !p.ground;
        if (p.ground && !p.on && height(s, p.x - 0.9) !== null && height(s, p.x + 0.9) !== null) { p.sx = p.x; p.sy = p.y; }
        if (p.y < -3.4) { hurt(s, p, ev, 'fall'); p.x = p.sx; p.y = p.sy + 0.2; p.vx = p.vy = 0; p.safe = 2; p.jumps = 0; }
        if (input.fire && p.wait <= 0 && !p.up) shoot(s, p, ev);
        if (p.allyFor > 0) { p.allyFor -= i; if (p.allyFor <= 0) { ev.push({ type: 'bye', x: p.x, y: p.y + 1, ally: p.ally }); p.ally = null; } else helper(s, p, i, ev); }
    }
    /** A white cell runs along: a neutrophil throws its net, a macrophage eats what comes near. */
    function helper(s, p, i, ev) {
        p.allyWait -= i; if (p.allyWait > 0) return; var best = null, bd = p.ally === 'neu' ? 7.5 : 2.7; s.germs.forEach(function (g) { if (g.held > 0 || p.ally === 'mac' && g.hp > 2) return; var d = Math.hypot(g.x - p.x, g.y - p.y - 0.7); if (d < bd) { bd = d; best = g; } }); if (!best) return;
        if (p.ally === 'neu') { p.allyWait = 2.4; s.nets.push({ x: best.x, y: best.y, age: 0 }); s.germs.forEach(function (g) { if (Math.hypot(g.x - best.x, g.y - best.y) < 2.1) g.held = 3; }); ev.push({ type: 'net', x: best.x, y: best.y }); } else { p.allyWait = 0.9; ev.push({ type: 'eat', x: best.x, y: best.y }); pop(s, best, ev, 'mac'); }
    }

    // ─── The germs ───
    function moveGerm(s, g, i, ev) {
        var q = GERMS[g.type], p = near(s, g.x, g.y), dx = p.x - g.x, dy = p.y + 0.7 - g.y, floor, nx, wall; g.t += i; g.hurt = Math.max(0, g.hurt - i); if (g.held > 0) { g.held -= i; return; } if (Math.abs(dx) > 0.3) g.face = dx < 0 ? -1 : 1;
        if (q.move === 'walk' || q.move === 'hop' || q.move === 'stay') {
            floor = under(s, g.x, 0.1); var base = null; s.plats.forEach(function (k) { if (!k.blink && !k.T && g.x > k.x && g.x < k.x + k.w && g.y - q.r > k.y - 0.4 && (base === null || k.y > base)) base = k.y; }); if (base !== null && (floor === null || base > floor)) floor = base;
            if (q.move === 'walk') { g.dir = g.dir || -1; nx = g.x + g.dir * q.speed * i; wall = under(s, nx + g.dir * q.r, 0.05); var keep = base !== null ? s.plats.some(function (k) { return Math.abs(k.y - base) < 0.01 && nx > k.x + 0.3 && nx < k.x + k.w - 0.3; }) : wall !== null && Math.abs(wall - floor) < 0.3; if (keep) g.x = nx; else g.dir *= -1; }
            else if (q.move === 'hop' && g.ground && g.t > 1.1) { g.t = 0; g.vy = 9.5; g.vx = (dx < 0 ? -1 : 1) * q.speed; g.ground = false; }
            if (!g.ground) { nx = g.x + g.vx * i; wall = height(s, nx + (g.vx > 0 ? q.r : -q.r)); if (wall !== null && wall < g.y - q.r + 0.3) g.x = nx; else if (wall === null) g.vx = 0; else g.vx *= -0.4; }
            g.vy -= 26 * i; g.y += g.vy * i; g.ground = false; if (floor !== null && g.y - q.r <= floor) { g.y = floor + q.r; g.vy = 0; g.ground = true; } if (g.y < -5) g.gone = true;
        }
        else if (q.move === 'float') { g.x += (dx < 0 ? -1 : 1) * q.speed * i * (Math.abs(dx) > 9 ? 0.4 : 1) * (g.x < p.x - 2 ? 0.5 : 1); g.y0 += Math.max(-0.5, Math.min(0.5, p.y + 1.1 - g.y0)) * i; g.y = g.y0 + Math.sin(g.t * 3 + g.seed) * 0.7; }
        else if (q.move === 'hover') { g.x = g.x0 + Math.sin(g.t * 0.9) * 1.2; g.y = g.y0 + Math.sin(g.t * 1.7) * 0.5; }
        else if (q.move === 'tumble') { if (g.t > 0.95) { g.t = 0; g.turn = (g.turn || 0) + 1; var a = Math.atan2(dy, dx) + (g.turn % 3 - 1) * 1.1; g.vx = Math.cos(a) * q.speed; g.vy = Math.sin(a) * q.speed * 0.8; g.spin = 0.25; } g.spin = Math.max(0, (g.spin || 0) - i); if (!g.spin) { g.x += g.vx * i; g.y += g.vy * i; } }
        else if (q.move === 'dash') { if (g.t < 1.5) { g.y = g.y0 + Math.sin(g.t * 4) * 0.25; if (Math.abs(dx) > 8) g.t = 0; if (g.t + i >= 1.5) { var d = Math.hypot(dx, dy) || 1; g.vx = dx / d * q.speed; g.vy = dy / d * q.speed; } } else if (g.t < 2.15) { g.x += g.vx * i; g.y += g.vy * i; } else { g.t = 0; g.y0 = g.y; } }
        else if (q.move === 'dive') { if (!g.down) { g.y = g.y0 + Math.sin(g.t * 2.5) * 0.25; g.x += Math.max(-1, Math.min(1, dx)) * 1.7 * i; if (Math.abs(dx) < 1.1 && g.t > 1) { g.down = 0.01; } } else { g.down += i; if (g.down > 0.4 && g.down < 1.15) g.y -= q.speed * i * 0.75; else if (g.down > 1.4) { g.y += 2.4 * i; if (g.y >= g.y0) { g.down = 0; g.t = 0; } } } }
        if (q.move !== 'walk' && q.move !== 'hop' && q.move !== 'stay') { floor = under(s, g.x, 0.3); if (floor !== null && g.y < floor + q.r) { g.y = floor + q.r; g.vy = Math.abs(g.vy); } g.y = Math.min(9, g.y); }
        if (q.spit && Math.abs(dx) < 8.5) { g.wait -= i; if (g.wait <= 0) { g.wait = q.spit; if (g.type === 'film') { var T = 0.95, far = Math.max(-7, Math.min(7, dx)); spit(s, g.x, g.y + 0.5, far / T, dy / T + 10 * T, { g: 20 }); } else { var n = Math.hypot(dx, dy) || 1; spit(s, g.x, g.y, dx / n * 4.6, dy / n * 4.6); } ev.push({ type: 'spit', x: g.x, y: g.y }); } }
        s.runners.forEach(function (r) { if (Math.abs(r.x - g.x) < q.r * 0.8 + 0.3 && g.y + q.r * 0.75 > r.y && g.y - q.r * 0.75 < r.y + TALL) { if (r.up) { r.shield -= i * 0.5; g.x += (g.x < r.x ? -1 : 1) * 4 * i; g.vx = (g.x < r.x ? -1 : 1) * 2; } else hurt(s, r, ev, g.look); } });
    }

    // ─── The crowd at the end of each organ ───
    function wake(s, ev) { var o = ORGANS[s.organ]; s.locked = true; s.boss = { id: o.boss, x: s.w.end + 3, y: 3.2, hp: o.hp, of: o.hp, live: false, phase: 0, n: -1, act: 'enter', t: 0, turn: 0, tell: 0, hurt: 0, shell: 0, r: 1.35, side: 1, vx: 0, vy: 0 }; s.met[o.boss] = 1; s.runners.forEach(function (p) { p.sx = Math.max(p.sx, s.w.arena + 1.5); p.sy = 0; }); ev.push({ type: 'boss', boss: o.boss }); }
    function home(s, b) { return s.w.arena + (b.side > 0 ? ARENA - 3.2 : 3.2); }
    var GROUNDED = { proteus: 1, klebsiella: 1 };
    function moveBoss(s, b, i, ev) {
        var p = near(s, b.x, b.y), A = s.w.arena, rest = GROUNDED[b.id] ? b.r : 3.2 + Math.sin(s.clock * 1.4) * 0.8, n, k, a; b.t += i; b.hurt = Math.max(0, b.hurt - i); b.shell = Math.max(0, b.shell - i); b.tell = 0;
        function go(x, y, v) { b.x += (x - b.x) * Math.min(1, i * v); b.y += (y - b.y) * Math.min(1, i * v); }
        function choose() { var list = MOVES[b.id][b.phase]; b.n++; b.act = list[b.n % list.length]; b.t = 0; b.did = 0; if (b.act === 'hopper') b.act = 'spawn'; }
        if (b.act === 'enter') { go(home(s, b), rest, 2.4); if (b.t > 1.6) { b.live = true; choose(); } return; }
        if (b.act === 'idle' || b.act === 'rest') { go(home(s, b), rest, 2.6); if (b.t > (b.phase === 2 ? 0.75 : 1.05)) choose(); }
        else if (/^fan/.test(b.act)) { go(home(s, b), rest, 2); b.tell = Math.min(1, b.t / 0.6); if (b.t > 0.6) { n = +b.act.slice(3); a = Math.atan2(p.y + 0.7 - b.y, p.x - b.x); for (k = 0; k < n; k++) spit(s, b.x, b.y, Math.cos(a + (k - (n - 1) / 2) * 0.3) * 5.4, Math.sin(a + (k - (n - 1) / 2) * 0.3) * 5.4); ev.push({ type: 'spit', x: b.x, y: b.y, big: true }); idle(); } }
        else if (b.act === 'ring') { go(A + ARENA / 2, 3.6, 2.6); b.tell = Math.min(1, b.t / 1); if (b.t > 1) { for (k = 0; k < 12; k++) { a = (k + (b.turn % 2) * 0.5) / 12 * TAU; spit(s, b.x, b.y, Math.cos(a) * 4.2, Math.sin(a) * 4.2); } b.turn++; ev.push({ type: 'spit', x: b.x, y: b.y, big: true }); idle(); } }
        else if (b.act === 'rain') { go(home(s, b), rest + (GROUNDED[b.id] ? 0 : 1.2), 2); b.tell = Math.min(1, b.t / 0.7); if (!b.did && b.t > 0.5) { b.did = 1; for (k = 0; k < 6; k++) s.warn.push({ x: A + 1.6 + ((k * 2.75 + b.turn * 1.4) % (ARENA - 3)), left: 0.9 + k * 0.14, stone: b.id === 'proteus' }); b.turn++; } if (b.t > 1.9) idle(); }
        else if (b.act === 'dash') { if (b.t < 0.75) { b.tell = b.t / 0.75; go(home(s, b), Math.max(b.r * 0.8, Math.min(4, p.y + 0.8)), 6); b.ty = b.y; } else { b.x -= b.side * 13.5 * i; if (b.side > 0 ? b.x < A + 3 : b.x > A + ARENA - 3) { b.side *= -1; ev.push({ type: 'thud', x: b.x, y: b.y }); idle(); } } }
        else if (b.act === 'slam') { if (b.t < 0.6) { b.tell = b.t / 0.6; b.tx = Math.max(A + 2, Math.min(A + ARENA - 2, p.x)); b.fx = b.x; b.fy = b.y; } else if (b.t < 1.25) { k = (b.t - 0.6) / 0.65; b.x = b.fx + (b.tx - b.fx) * k; b.y = b.fy + (b.r - b.fy) * k + Math.sin(k * Math.PI) * 3.6; } else if (!b.did) { b.did = 1; b.y = b.r; s.waves.push({ x: b.x - 0.8, dir: -1, left: 1.7 }, { x: b.x + 0.8, dir: 1, left: 1.7 }); ev.push({ type: 'thud', x: b.x, y: 0, big: true }); } else if (b.t > 1.9) { b.side = b.x > A + ARENA / 2 ? 1 : -1; idle(); } }
        else if (b.act === 'spawn') { go(home(s, b), rest, 2); b.tell = Math.min(1, b.t / 0.8); if (b.t > 0.8) { if (s.germs.length < 4) for (k = 0; k < 2; k++) germ(s, BOSS_SPAWN[b.id], b.x - b.side * (1 + k), Math.max(0, b.y - 1 + k * 0.6), { look: b.id === 'staph' ? 'staph' : BOSS_SPAWN[b.id], small: b.id === 'staph', dir: -b.side }); idle(); } }
        else if (b.act === 'shell') { go(home(s, b), rest, 2); b.shell = 0.2; if (b.t > 2) idle(); }
        function idle() { b.act = 'idle'; b.t = 0; }
        s.runners.forEach(function (r) { if (Math.abs(r.x - b.x) < b.r * 0.72 + 0.3 && b.y + b.r * 0.75 > r.y && b.y - b.r * 0.75 < r.y + TALL) { if (r.up) { r.shield -= i * 0.9; r.vx = (r.x < b.x ? -1 : 1) * 7; } else hurt(s, r, ev, b.id); } });
    }
    function woundBoss(s, n, ev, x, y) {
        var b = s.boss; if (b.shell > 0) return ev.push({ type: 'ping', x: x, y: y }); b.hp -= n; b.hurt = 0.09; ev.push({ type: 'dent', x: x, y: y }); var now = b.hp <= b.of / 3 ? 2 : b.hp <= b.of * 2 / 3 ? 1 : 0;
        if (b.hp <= 0) { var pts = 400 + s.organ * 100, bonus = s.hearts * 50; s.score += pts + bonus; s.pops++; s.cleared++; s.phase = 'clear'; s.spit = []; s.waves = []; s.warn = []; s.germs.forEach(function (g) { ev.push({ type: 'pop', x: g.x, y: g.y, germ: g.look, points: 0, mult: 1 }); }); s.germs = []; b.live = false; ev.push({ type: 'clear', x: b.x, y: b.y, boss: b.id, points: pts, bonus: bonus, hearts: s.hearts }); }
        else if (now > b.phase) { b.phase = now; b.n = -1; b.act = 'idle'; b.t = -0.6; s.gifts.push({ kind: now === 1 ? 'igm' : 'glu', x: s.w.arena + ARENA / 2, y: now === 1 ? 0 : 0.8 }); ev.push({ type: 'phase', x: b.x, y: b.y, n: now }); }
    }

    function step(s, i, inputs) {
        var ev = []; if (s.phase !== 'play') return ev; s.t += i; s.clock += i;
        s.plats.forEach(function (p) { if (!p.T) return; var a = s.clock / p.T * TAU, x = p.x0 + Math.sin(a) * p.dx, y = p.y0 + (0.5 - 0.5 * Math.cos(a)) * p.dy; p.vx = (x - p.x) / i; p.vy = (y - p.y) / i; p.x = x; p.y = y; });
        s.runners.forEach(function (p, k) { moveRunner(s, p, inputs && inputs[k], i, ev); });
        var lead = Math.max.apply(null, s.runners.map(function (p) { return p.x; })), tail = Math.min.apply(null, s.runners.map(function (p) { return p.x; }));
        s.asleep = s.asleep.filter(function (g) { if (g.x - lead > SEE) return true; germ(s, g.type, g.x, g.y); return false; }); if (!s.boss && tail > s.w.arena + 1.2) wake(s, ev);
        s.sparks = s.sparks.filter(function (q) { return !s.runners.some(function (p) { if (Math.abs(p.x - q.x) < 0.75 && q.y > p.y - 0.3 && q.y < p.y + TALL + 0.3) { s.score += 5; ev.push({ type: 'spark', x: q.x, y: q.y }); return true; } return false; }); });
        s.gifts = s.gifts.filter(function (q) { return !s.runners.some(function (p) { if (Math.abs(p.x - q.x) > 0.85 || q.y < p.y - 1 || q.y > p.y + TALL + 0.2) return false; if (q.kind === 'glu') { if (s.hearts >= s.of) { s.score += 30; } else s.hearts++; } else if (q.kind === 'neu' || q.kind === 'mac') { p.ally = q.kind; p.allyFor = ALLY; p.allyWait = 0.4; s.team[q.kind] = 1; } else { p.gun = q.kind; p.shots = ANTIBODIES[q.kind].shots; s.team[q.kind] = 1; } ev.push({ type: 'gift', kind: q.kind, x: q.x, y: q.y }); return true; }); });
        s.germs.slice().forEach(function (g) { if (!g.gone && s.phase === 'play') moveGerm(s, g, i, ev); if (g.x < tail - 13) g.gone = true; }); if (s.boss && s.phase === 'play') moveBoss(s, s.boss, i, ev);
        s.nets = s.nets.filter(function (n) { return (n.age += i) < 3; });
        s.warn = s.warn.filter(function (w) { if ((w.left -= i) > 0) return true; spit(s, w.x, 8.5, 0, -2, { g: 9, r: 0.32, stone: w.stone }); return false; });
        s.waves = s.waves.filter(function (w) { w.x += w.dir * 7.5 * i; w.left -= i; s.runners.forEach(function (p) { if (Math.abs(p.x - w.x) < 0.5 && p.y < 0.55) { if (p.up) { w.left = 0; p.shield -= 0.15; } else hurt(s, p, ev, 'wave'); } }); return w.left > 0 && w.x > s.w.arena && w.x < s.w.end; });
        s.shots = s.shots.filter(function (b) {
            b.x += b.vx * i; b.y += b.vy * i; b.left -= i; if (b.left <= 0) return false; var h = height(s, b.x); if (h !== null && b.y < h - 0.05) { ev.push({ type: 'puff', x: b.x, y: b.y }); return false; } if (s.phase !== 'play') return false;
            for (var k = 0; k < s.germs.length; k++) { var g = s.germs[k]; if (!g.gone && Math.hypot(g.x - b.x, g.y - b.y) < GERMS[g.type].r + 0.22) { wound(s, g, 1, ev, b.x, b.y); return false; } }
            if (s.boss && s.boss.live && Math.hypot(s.boss.x - b.x, s.boss.y - b.y) < s.boss.r) { woundBoss(s, 1, ev, b.x, b.y); return false; } return true;
        });
        s.germs = s.germs.filter(function (g) { return !g.gone; });
        s.spit = s.spit.filter(function (b) {
            b.x += b.vx * i; b.y += b.vy * i; b.vy -= b.g * i; b.left -= i; if (b.left <= 0 || b.y < -4) return false; var h = height(s, b.x); if (h !== null && b.y < h) { ev.push({ type: 'splash', x: b.x, y: h }); return false; }
            for (var k = 0; k < s.runners.length; k++) { var p = s.runners[k]; if (p.up && Math.hypot(b.x - p.x, b.y - p.y - 0.75) < 1.15) { p.shield = Math.max(0, p.shield - 0.06); var v = Math.hypot(b.vx, b.vy) || 1; s.shots.push({ x: b.x, y: b.y, vx: -b.vx / v * 15, vy: -b.vy / v * 15, left: 0.7, kind: 'back', by: p.id }); ev.push({ type: 'block', x: b.x, y: b.y }); return false; } if (Math.abs(b.x - p.x) < HALF + b.r * 0.6 && b.y > p.y - 0.1 && b.y < p.y + TALL) { hurt(s, p, ev, 'spit'); return false; } } return s.phase === 'play';
        });
        return ev;
    }

    /** A machine player, for the picture behind the menu and for measuring. skill 0..1: how early it reacts. */
    function bot(s, k, skill, m) {
        var p = s.runners[k], o = { right: true, fire: true }, far = 0.9 + skill * 0.9, b = s.boss; m.t = (m.t || 0) + 1;
        function gap(x) { if (height(s, x) !== null) return false; return true; }
        if (b) {
            var mid = s.w.arena + ARENA / 2, dx = b.x - p.x; o.right = o.left = false; if (Math.abs(dx) < 4.6 && b.act !== 'slam') { if (dx > 0) o.left = p.x > s.w.arena + 1.4; else o.right = p.x < s.w.end - 1.4; } else if (Math.abs(dx) > 8) { if (dx > 0) o.right = true; else o.left = true; } else if (p.dir !== (dx > 0 ? 1 : -1)) { if (dx > 0) o.right = true; else o.left = true; } if (b.act === 'slam' && b.t > 0.3) { if (p.x < mid) o.right = true; else o.left = true; }
            if (b.act === 'dash' && Math.abs(dx) < 5.5 && b.t > 0.6) o.jump = true;
        } else if (!p.on || p.on.T === 0 && !p.on.blink) { if (p.on ? p.x > p.on.x + p.on.w - 0.5 && under(s, p.x + 0.6, 0.1) === null : gap(p.x + 0.7) && p.ground) o.jump = true; } else { m.ride = (m.ride || 0) + 1; if (p.x < p.on.x + p.on.w - 0.5) o.right = true; else o.jump = true; }
        var wall = height(s, p.x + 0.9); if (!b && wall !== null && wall > p.y + 0.3) o.jump = true; if (!p.ground && gap(p.x + 0.3) && gap(p.x) && p.vy < -3 && p.jumps < 2) { o.jump = m.t % 2 === 0; }
        if (!b && !p.ground && gap(p.x) && p.vy < 0) { var pf = s.plats.filter(function (q) { return solid(q, s) && p.x > q.x + 0.3 && p.x < q.x + q.w - 0.3 && p.y > q.y; })[0]; if (pf) o.right = false; }
        s.germs.forEach(function (g) { var d = g.x - p.x, close = Math.abs(d) < far + 0.8 && Math.abs(g.y - p.y - 0.6) < 1.3; if (close && p.ground && skill > 0.15) o.jump = true; if (!b && d > 0 && d < 3.2 && Math.abs(g.y - p.y) < 2 && !gap(p.x) && p.ground) o.right = d > 2.6; });
        s.waves.forEach(function (w) { if (Math.abs(w.x - p.x) < 1.6 && p.ground) o.jump = true; });
        if (skill > 0.3) s.spit.forEach(function (q) { var d = Math.hypot(q.x - p.x, q.y - p.y - 0.7), to = (p.x - q.x) * q.vx + (p.y + 0.7 - q.y) * q.vy; if (d < 1 + skill && to > 0) { o.shield = true; } }); s.germs.forEach(function (g) { if (skill > 0.5 && Math.hypot(g.x - p.x, g.y - p.y - 0.7) < 1.3) o.shield = true; });
        if (o.jump && p.held && p.ground) o.jump = false; else if (!o.jump && p.vy > 0 && !p.ground) o.jump = p.held; return o;
    }

    var api = { HEARTS: HEARTS, TALL: TALL, ARENA: ARENA, ALLY: ALLY, GERMS: GERMS, ANTIBODIES: ANTIBODIES, ORGANS: ORGANS, MOVES: MOVES, world: world, create: create, step: step, next: next, mult: mult, solid: solid, fading: fading, height: height, germ: germ, spit: spit, wake: wake, bot: bot };
    if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.RunnerCore = api;
})(this);
