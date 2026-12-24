/**
 * Luật của sáu chặng, không đụng tới màn hình nên chạy được trong test (tests/player/chip-tallest-tower.test.ts).
 * Đây là mô hình đơn giản để chơi, không phải phép tính thiết kế. docs/nghiep-vu/118-chip-chinh-phuc-thap-cao-nhat.md mục 4.
 * Mỗi chặng tối đa 1.000 điểm, ít nhất 100. Không số ngẫu nhiên: sáu bản vẽ (plan) xoay vòng theo số lượt đã xong.
 */
(function (root) {
    'use strict';
    var STAGES = ['base', 'core', 'wind', 'pump', 'heat', 'spire'], PLANS = 6, MAX = 1000, MIN = 100;
    function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
    function award(share) { return Math.round(MIN + (MAX - MIN) * clamp(share, 0, 1)); }
    /** Số cố định trong [0, 1) từ hai số nguyên. */
    function mix(a, b) { var x = Math.sin(a * 127.1 + b * 311.7 + 7.3) * 43758.5453; return x - Math.floor(x); }

    // ─── 1. Móng: khoan tới khi ma sát giữa cọc và đất đủ giữ, rồi bật dòng điện chống gỉ ───────────────────
    /** Ma sát mỗi mét, tính theo phần trăm sức giữ cần có: cát rời, đá cát kết yếu, đá bột kết. */
    var GRIP = [0.9, 1.9, 2.7], DEEPEST = 58, PILES = 5;
    function gripAt(p, d) { var a = Math.min(d, p.sand), b = clamp(d - p.sand, 0, p.rock), c = Math.max(0, d - p.sand - p.rock); return a * GRIP[0] + b * GRIP[1] + c * GRIP[2]; }
    function depthFor(p, grip) { var left = grip - p.sand * GRIP[0] - p.rock * GRIP[1]; return p.sand + p.rock + left / GRIP[2]; }
    function base(plan) {
        var list = [];
        for (var i = 0; i < PILES; i++) {
            var p = { sand: 5 + 6 * mix(plan + 1, i), rock: 11 + 8 * mix(plan + 9, i + 3), speed: 12 + i * 1.4, d: 0, stops: 0, done: false, pts: 0 };
            // Độ sâu đúng luôn nằm trong khoảng 43–50 m như cọc thật.
            var need = depthFor(p, 100); if (need < 43.5) p.sand += (43.5 - need) * 1.5; if (need > 49.5) p.rock -= (need - 49.5) * 3.4;
            list.push(p);
        }
        return { piles: list, at: 0, down: false, on: false, years: 0 };
    }
    function pileScore(p) {
        var over = gripAt(p, p.d) - 103, under = 100 - gripAt(p, p.d);
        return Math.round(clamp(160 - (over > 0 ? over * 5 : 0) - (under > 0 ? under * 8 : 0) - Math.max(0, p.stops - 1) * 12, 16, 160));
    }
    /** Một bước khoan. Trả 'done' khi cọc này xong. */
    function drill(s, dt, hold) {
        var p = s.piles[s.at]; if (!p) return '';
        if (hold) { if (!s.down) { s.down = true; p.stops++; } p.d = Math.min(DEEPEST, p.d + p.speed * dt); }
        if ((!hold && s.down) || p.d >= DEEPEST) { s.down = false; if (gripAt(p, p.d) >= 98 || p.d >= DEEPEST) { p.done = true; p.pts = pileScore(p); s.at++; return 'done'; } return 'short'; }
        return '';
    }
    function baseScore(s) { return clamp(s.piles.reduce(function (n, p) { return n + p.pts; }, 0) + (s.on ? 200 : 40), MIN, MAX); }

    // ─── 2. Lõi: ba cánh tựa vào lõi giữa, xếp khối sao cho sức nặng luôn cân ──────────────────────────────
    var BLOCKS = 12;
    function lean(a, b, c) { return Math.sqrt(a * a + b * b + c * c - a * b - b * c - c * a); }
    /** Độ lệch tới tâm trên hình: [ngang, dọc]; cánh A ở phía sau, B trước trái, C trước phải. */
    function pull(load) { return [(load[2] - load[1]) * 0.866, (load[1] + load[2]) * 0.5 - load[0]]; }
    /** Cách xếp ít lệch nhất, tìm hết mọi cách (chỉ hiệu giữa các cánh là quan trọng nên rất ít trạng thái). */
    function bestLean(queue) {
        var now = { '0,0': 0 };
        queue.forEach(function (w) {
            var next = {};
            Object.keys(now).forEach(function (k) {
                var d = k.split(',').map(Number);
                [[w, 0], [0, w], [-w, -w]].forEach(function (m) { var a = d[0] + m[0], b = d[1] + m[1], key = a + ',' + b, v = now[k] + lean(a, b, 0); if (!(next[key] <= v)) next[key] = v; });
            });
            now = next;
        });
        return Math.min.apply(null, Object.keys(now).map(function (k) { return now[k]; }));
    }
    function core(plan) {
        var q = []; for (var i = 0; i < BLOCKS; i++) q.push(1 + Math.floor(mix(plan + 21, i) * 5));
        return { queue: q, at: 0, load: [0, 0, 0], put: [], sum: 0, best: bestLean(q) };
    }
    function place(s, wing) {
        if (s.at >= s.queue.length || !(wing >= 0 && wing < 3)) return false;
        s.load[wing] += s.queue[s.at++]; s.put.push(wing); s.sum += lean(s.load[0], s.load[1], s.load[2]); return true;
    }
    function coreScore(s) { return award(1 - (s.sum - s.best) / (s.best * 0.5 + 8)); }

    // ─── 3. Gió: bề ngang khác nhau thì xoáy gió ở các tầng không cùng nhịp ────────────────────────────────
    var TIERS = 5, WIDE = 8, GALE = 240;
    var SHAPES = { square: { drag: 1.9, beat: 1.75 }, wing: { drag: 0.85, beat: 0.8 } };
    /** Độ lắc của đỉnh, mét, ở sức gió U km/h. Mỗi đoạn tháp có một sức gió làm nó rung mạnh, tỉ lệ với bề ngang của nó. */
    function sway(s, U) {
        var k = SHAPES[s.shape], u = U / GALE, still = 0, beat = 0;
        for (var i = 0; i < TIERS; i++) { var w = s.w[i], high = Math.pow((i + 1) / TIERS, 1.2), off = (U - 27 * w) / 15; still += w * high; beat += w * high * Math.exp(-off * off); }
        return k.drag * still * u * u * 0.12 + k.beat * beat * (0.25 + 0.75 * u) * 0.35;
    }
    function peak(s) { var top = 0; for (var U = 0; U <= GALE; U += 4) top = Math.max(top, sway(s, U)); return top; }
    function floors(s) { return s.w.reduce(function (n, w) { return n + w; }, 0); }
    /** Đổi bề ngang một đoạn. Đoạn trên không bao giờ rộng hơn đoạn dưới: đoạn bên cạnh tự nhường. */
    function widen(s, i, by) {
        var w = s.w[i] + by; if (w < 1 || w > WIDE) return false;
        s.w[i] = w; for (var a = i + 1; a < TIERS; a++) s.w[a] = Math.min(s.w[a], w); for (var b = i - 1; b >= 0; b--) s.w[b] = Math.max(s.w[b], w); return true;
    }
    function bestShape(need) {
        var best = { v: 1e9, w: null };
        (function go(w) {
            if (w.length === TIERS) { var s = { shape: 'wing', w: w }; if (floors(s) >= need) { var v = peak(s); if (v < best.v) best = { v: v, w: w }; } return; }
            for (var n = w.length ? w[w.length - 1] : WIDE; n >= 1; n--) go(w.concat(n));
        })([]);
        return best;
    }
    function wind(plan) {
        var s = { shape: 'square', w: [5, 5, 5, 5, 5], need: 23 + plan % 3, U: 0, tried: 0 }, top = bestShape(s.need);
        s.best = top.v; s.answer = top.w; s.worst = peak(s); return s;
    }
    function windScore(s) { return award(Math.pow(clamp((s.worst - peak(s)) / (s.worst - s.best), 0, 1), 1.5)); }

    // ─── 4. Bơm bê tông lên cao: giữ áp lực trong vùng xanh, vùng này lên dần theo độ cao ───────────────────
    function pump(plan, top) { return { plan: plan, top: top, h: 0, p: 0.12, v: 0, t: 0, good: 0, all: 0, over: false }; }
    function band(s) {
        var x = s.h / s.top;
        return { mid: 0.24 + 0.52 * x + 0.075 * Math.sin(s.h / 43 + s.plan) * Math.min(1, x * 5) + 0.035 * Math.sin(s.h / 17 + s.plan * 2) * Math.min(1, x * 4), half: 0.112 - 0.037 * x };
    }
    function pumpStep(s, dt, hold) {
        if (s.over) return;
        s.v = (s.v + (hold ? 1.55 : -1.35) * dt) * Math.exp(-1.6 * dt); s.p += s.v * dt;
        if (s.p < 0.03) { s.p = 0.03; s.v = 0; } if (s.p > 0.97) { s.p = 0.97; s.v = 0; }
        var b = band(s), ok = Math.abs(s.p - b.mid) <= b.half; s.ok = ok; s.t += dt;
        if (s.t > 1.5) { s.all += dt; if (ok) s.good += dt; }
        s.h += (ok ? 30 : 13) * dt; if (s.h >= s.top) { s.h = s.top; s.over = true; }
    }
    function pumpScore(s) { return award(s.all ? s.good / s.all : 0); }

    // ─── 5. Trời nóng: thay một phần nước bằng đá để bê tông tới nơi không quá 32 °C ────────────────────────
    /** Cân bằng nhiệt của hỗn hợp cho 1 m³: cốt liệu 1.750 kg, xi măng 450 kg, nước 150 kg; đá tan lấy đi 79,6 kcal mỗi kg. */
    var STONE = 1750, CEMENT = 450, WATER = 150, HEATC = 0.22, MELT = 79.6, ICE_MAX = 100, AIM = 31, TRUCKS = 5;
    function warm(t, night, ice) {
        var air = night ? t.night : t.day, stone = air + t.sun * (night ? 0.4 : 1), water = night ? 25 : 32;
        var mass = HEATC * (STONE + CEMENT) + WATER;
        return (HEATC * (STONE * stone + CEMENT * (night ? 48 : 60)) + water * (WATER - ice) - MELT * ice) / mass + t.road * (night ? 0.07 : 0.14);
    }
    function heat(plan) {
        var list = []; for (var i = 0; i < TRUCKS; i++) list.push({ day: 46 + Math.round(4 * mix(plan + 40, i)), night: 30 + Math.round(5 * mix(plan + 50, i)), sun: 2 + Math.round(5 * mix(plan + 60, i)), road: 10 + 5 * Math.round(7 * mix(plan + 70, i)), pts: 0 });
        return { list: list, at: 0, night: false, ice: 0 };
    }
    function truckScore(temp) { var off = temp - AIM; return Math.round(clamp(200 - 9 * Math.abs(off) - (off > 1 ? 24 * (off - 1) : 0), 10, 200)); }
    function pour(s) { var t = s.list[s.at]; if (!t) return null; t.temp = warm(t, s.night, s.ice); t.pts = truckScore(t.temp); t.wasNight = s.night; s.at++; return t; }
    function heatScore(s) { return clamp(s.list.reduce(function (n, t) { return n + t.pts; }, 0), MIN, MAX); }

    // ─── 6. Chóp: lắp trong lòng tháp rồi kích thuỷ lực lên, giữ cho thẳng khi có gió ───────────────────────
    function spire(plan, top) { return { plan: plan, top: top, h: 0, a: 0, v: 0, t: 0, good: 0, over: false }; }
    /** Gió: dương là thổi sang phải. */
    function gust(s, t) { t = t === undefined ? s.t : t; var up = Math.min(1, t / 4); return up * (0.62 * Math.sin(t * 0.83 + s.plan) + 0.42 * Math.sin(t * 1.71 + s.plan * 2.1) + 0.2 * Math.sin(t * 3.1)); }
    function spireStep(s, dt, push) {
        if (s.over) return;
        s.v = (s.v + (1.1 * s.a + 1.35 * gust(s) + 2.5 * push) * dt) * Math.exp(-1.9 * dt); s.a += s.v * dt;
        if (Math.abs(s.a) > 1) { s.a = s.a > 0 ? 1 : -1; s.v = 0; }
        s.t += dt; s.good += dt * (1 - clamp((Math.abs(s.a) - 0.07) / 0.6, 0, 1));
        s.h += 13 * (1 - 0.7 * Math.abs(s.a)) * dt; if (s.h >= s.top) { s.h = s.top; s.over = true; }
    }
    function spireScore(s) { return award(s.t ? s.good / s.t : 0); }

    // ─── Cả lượt ────────────────────────────────────────────────────────────────────────────────────────────
    function total(pts) { return pts.reduce(function (n, p) { return n + p; }, 0); }
    function stars(points, of) { var x = points / (of || MAX); return x >= 0.85 ? 3 : x >= 0.6 ? 2 : 1; }
    function whole(v, a, b) { return typeof v === 'number' && isFinite(v) && Math.floor(v) === v && v >= a && v <= b; }
    /** Kiểm mọi bản lưu đọc lên; phần nào sai thì bỏ phần đó. */
    function tidy(raw) {
        var out = { v: 1, best: 0, plays: 0, top: [0, 0, 0, 0, 0, 0], met: {}, run: null }; if (!raw || typeof raw !== 'object') return out;
        if (whole(raw.best, 0, 6000)) out.best = raw.best; if (whole(raw.plays, 0, 1e6)) out.plays = raw.plays;
        if (Array.isArray(raw.top)) out.top = out.top.map(function (_x, i) { return whole(raw.top[i], 0, MAX) ? raw.top[i] : 0; });
        if (raw.met && typeof raw.met === 'object') Object.keys(raw.met).slice(0, 60).forEach(function (k) { if (/^[a-z][a-z0-9-]{0,39}$/.test(k)) out.met[k] = 1; });
        var r = raw.run;
        if (r && typeof r === 'object' && whole(r.plan, 0, PLANS - 1) && Array.isArray(r.pts) && r.pts.length > 0 && r.pts.length < STAGES.length && r.pts.every(function (p) { return whole(p, MIN, MAX); }))
            out.run = { plan: r.plan, pts: r.pts.slice(), sway: typeof r.sway === 'number' && r.sway > 0 && r.sway < 20 ? r.sway : null };
        return out;
    }
    /** Xa tới đâu, để máy nào chơi nhiều hơn thì bản lưu đó được giữ. */
    function reached(s) { var k = tidy(s); return k.plays * 7 + (k.run ? k.run.pts.length : 0); }
    /** Dòng của "Đang chơi dở". */
    function label(s) { var k = tidy(s); return k.run ? { level: k.run.pts.length + 1, score: total(k.run.pts), done: false } : { done: true }; }

    var api = {
        STAGES: STAGES, PLANS: PLANS, MAX: MAX, MIN: MIN, clamp: clamp, mix: mix,
        GRIP: GRIP, DEEPEST: DEEPEST, gripAt: gripAt, depthFor: depthFor, base: base, drill: drill, baseScore: baseScore,
        lean: lean, pull: pull, bestLean: bestLean, core: core, place: place, coreScore: coreScore,
        TIERS: TIERS, WIDE: WIDE, GALE: GALE, sway: sway, peak: peak, floors: floors, widen: widen, wind: wind, windScore: windScore,
        pump: pump, band: band, pumpStep: pumpStep, pumpScore: pumpScore,
        ICE_MAX: ICE_MAX, AIM: AIM, TRUCKS: TRUCKS, warm: warm, heat: heat, truckScore: truckScore, pour: pour, heatScore: heatScore,
        spire: spire, gust: gust, spireStep: spireStep, spireScore: spireScore,
        total: total, stars: stars, tidy: tidy, reached: reached, label: label, ROUND: ['run'],
    };
    if (typeof module === 'object' && module.exports) module.exports = api; else root.TowerCore = api;
})(this);
