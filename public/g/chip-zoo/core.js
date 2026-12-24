/** Tìm Chip trong vườn thú · loài, khu, tạo màn từ hạt giống, chạm, giờ, mã thách bạn, bản lưu. Không đụng màn hình.
 *  Game9K viết mới. docs/nghiep-vu/132-g-tim-chip-vuon-thu.md, nguồn từng loài: docs/nghiep-vu/132b-nguon-tim-chip-vuon-thu.md */
(function (root) {
    'use strict';
    var ADW = 'https://animaldiversity.org/accounts/', SD = 'https://animals.sandiegozoo.org/animals/', NZ = 'https://nationalzoo.si.edu/animals/';
    function adw(x) { return ['Animal Diversity Web', ADW + x + '/']; }
    function sd(x) { return ['San Diego Zoo', SD + x]; }
    function nz(x) { return ['Smithsonian’s National Zoo', NZ + x]; }
    /** w, h: khung hình (đơn vị cảnh, gốc ở giữa chân). n: số con trong một ô. Mã loài đã lên kệ thì không đổi: sổ học tập dùng nó. */
    var SPECIES = {
        giraffe: { sci: 'Giraffa tippelskirchi', w: 112, h: 196, n: [2, 3], src: ['Giraffe Conservation Foundation', 'https://giraffeconservation.org/facts-about-giraffe/why-do-giraffe-have-such-a-long-neck/'] },
        lion: { sci: 'Panthera leo', w: 122, h: 90, n: [2, 4], src: adw('Panthera_leo') },
        elephant: { sci: 'Loxodonta africana', w: 158, h: 134, n: [1, 3], src: sd('elephant') },
        zebra: { sci: 'Equus quagga', w: 118, h: 104, n: [2, 4], src: ['San Diego Zoo Wildlife Alliance Library', 'https://ielc.libguides.com/sdzg/factsheets/plains_zebra/characteristics'] },
        hippo: { sci: 'Hippopotamus amphibius', w: 134, h: 80, n: [2, 3], pool: 1, src: adw('Hippopotamus_amphibius') },
        flamingo: { sci: 'Phoenicopterus roseus', w: 66, h: 106, n: [4, 7], pool: 1, src: nz('news/why-are-flamingos-pink-and-other-flamingo-facts') },
        panda: { sci: 'Ailuropoda melanoleuca', w: 88, h: 90, n: [2, 4], src: sd('giant-panda') },
        tiger: { sci: 'Panthera tigris', w: 132, h: 82, n: [2, 3], pool: 1, src: nz('tiger') },
        macaque: { sci: 'Macaca mulatta', w: 66, h: 68, n: [4, 7], src: ['Wisconsin National Primate Research Center', 'https://primate.wisc.edu/primate-info-net/pin-factsheets/pin-factsheet-rhesus-macaque/'] },
        redpanda: { sci: 'Ailurus fulgens', w: 100, h: 62, n: [3, 5], src: nz('news/red-panda-bear-and-more-red-panda-facts') },
        polarbear: { sci: 'Ursus maritimus', w: 138, h: 90, n: [2, 3], pool: 1, src: ['Polar Bears International', 'https://polarbearsinternational.org/polar-bears/polar-bear-facts/adaptations-characteristics/'] },
        ringedseal: { sci: 'Pusa hispida', w: 104, h: 52, n: [3, 5], pool: 1, src: ['NOAA Fisheries', 'https://www.fisheries.noaa.gov/species/ringed-seal'] },
        reindeer: { sci: 'Rangifer tarandus', w: 118, h: 134, n: [2, 4], src: ['U.S. National Park Service', 'https://www.nps.gov/articles/caribou-did-you-know.htm'] },
        arcticfox: { sci: 'Vulpes lagopus', w: 94, h: 60, n: [3, 5], src: adw('Vulpes_lagopus') },
        emperor: { sci: 'Aptenodytes forsteri', w: 54, h: 96, n: [5, 8], src: ['British Antarctic Survey', 'https://www.bas.ac.uk/about/antarctica/wildlife/penguins/emperor-penguin/'] },
        adelie: { sci: 'Pygoscelis adeliae', w: 50, h: 70, n: [6, 9], pool: 1, src: ['Australian Antarctic Program', 'https://www.antarctica.gov.au/about-antarctica/animals/penguins/adelie-penguin/'] },
        weddell: { sci: 'Leptonychotes weddellii', w: 132, h: 54, n: [2, 4], pool: 1, src: ['Australian Antarctic Program', 'https://www.antarctica.gov.au/about-antarctica/animals/seals/weddell-seal/'] },
        macaw: { sci: 'Ara macao', w: 60, h: 118, n: [4, 6], src: adw('Ara_macao') },
        capybara: { sci: 'Hydrochoerus hydrochaeris', w: 98, h: 66, n: [3, 5], pool: 1, src: sd('capybara') },
        sloth: { sci: 'Bradypus variegatus', w: 86, h: 124, n: [2, 4], src: adw('Bradypus_variegatus') },
        jaguar: { sci: 'Panthera onca', w: 128, h: 78, n: [2, 3], pool: 1, src: sd('jaguar') },
    };
    /** Mỗi khu chỉ có loài của vùng đó; mỗi loài một ô rào riêng (tài liệu 132, mục 6). */
    var REGIONS = {
        savanna: ['giraffe', 'zebra', 'elephant', 'lion', 'hippo', 'flamingo'],
        asia: ['panda', 'tiger', 'macaque', 'redpanda'],
        arctic: ['polarbear', 'reindeer', 'ringedseal', 'arcticfox'],
        antarctic: ['emperor', 'adelie', 'weddell'],
        amazon: ['macaw', 'capybara', 'sloth', 'jaguar'],
    };
    var AREAS = Object.keys(REGIONS), IDS = [], AREA_OF = {};
    AREAS.forEach(function (a) { REGIONS[a].forEach(function (id) { IDS.push(id); AREA_OF[id] = a; }); });
    var COLD = { arctic: 1, antarctic: 1 };

    var CHIP = { w: 74, h: 84 }, ADULT = { w: 46, h: 102 }, KID = { w: 42, h: 80 };
    /** Vật để nấp: cao tới đâu, che bao nhiêu phần thân Chip. Mọi màn đều rải cùng loại vật ở chỗ khác, nên thấy bụi cây chưa chắc có Chip. */
    var PROPS = {
        bush: { w: 96, h: 52 }, rock: { w: 88, h: 48 }, bin: { w: 40, h: 54 }, sign: { w: 78, h: 74 }, cart: { w: 104, h: 116 }, bench: { w: 100, h: 46 }, shade: { w: 112, h: 118 }, balloons: { w: 66, h: 150 },
        acacia: { w: 176, h: 168 }, bamboo: { w: 86, h: 178 }, spruce: { w: 100, h: 160 }, iceberg: { w: 128, h: 104 }, kapok: { w: 150, h: 186 },
    };
    var TREE = { savanna: 'acacia', asia: 'bamboo', arctic: 'spruce', antarctic: 'iceberg', amazon: 'kapok' };
    /** Khung vật theo loại. */
    function sizeOf(e) { return SPECIES[e.k] || PROPS[e.k] || (e.k === 'chip' ? CHIP : e.k === 'kid' || e.k === 'hood' ? KID : e.k === 'fence' ? { w: e.w, h: 26 } : ADULT); }

    // ─── Hạt giống ───────────────────────────────────────────────────────────
    function random(seed) { var s = (seed >>> 0) % 2147483646 + 1; for (var i = 0; i < 4; i++) s = s * 48271 % 2147483647; return function () { s = s * 48271 % 2147483647; return (s - 1) / 2147483646; }; }
    function mixed(list, rnd) { list = list.slice(); for (var i = list.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), k = list[i]; list[i] = list[j]; list[j] = k; } return list; }
    /** Ngày theo giờ Việt Nam: đề của ngày đổi lúc nửa đêm. */
    function dayOf(ms) { return Math.floor((ms + 7 * 3600000) / 86400000); }
    var TOURS = 1000000, SCENES = 5;
    /** Đề của ngày nằm ngoài dải của lượt thường, nên không mã thách bạn nào mở được nó. */
    function daySeed(day) { return TOURS * 5 + day; }
    /** Năm khu, mỗi khu một lần, thứ tự theo hạt giống. */
    function route(seed) { return mixed(AREAS, random(seed * 7 + 3)); }

    // ─── Bố cục: cao (điện thoại dọc), vuông (khung thấp), ngang (máy tính, điện thoại ngang) ──────────
    var FRAMES = { tall: [840, 1390, 2, 3, 150, 118, 104], square: [1000, 1060, 2, 3, 136, 106, 96], wide: [1500, 910, 3, 2, 150, 122, 106] };
    function layout(shape) {
        var f = FRAMES[shape], W = f[0], H = f[1], C = f[2], R = f[3], top = f[4], gap = f[5], foot = f[6], side = 54, mid = 104, pw = (W - side * 2 - mid * (C - 1)) / C, ph = (H - top - foot - gap * (R - 1)) / R, pads = [], lanes = [];
        for (var r = 0; r < R; r++) for (var c = 0; c < C; c++) pads.push({ x: side + c * (pw + mid), y: top + r * (ph + gap), w: pw, h: ph });
        // Lối đi: hàng ngang dưới mỗi dãy ô, hàng trên cùng, và lối dọc giữa hai cột. Người và Chip chỉ đứng ở đây, không vào chuồng.
        lanes.push({ x: 40, y: top - 34, w: W - 80, h: 22 });
        for (r = 0; r < R; r++) lanes.push({ x: 40, y: top + r * (ph + gap) + ph + 34, w: W - 80, h: (r < R - 1 ? gap : foot) - 42 });
        for (c = 0; c < C - 1; c++) for (r = 0; r < R; r++) lanes.push({ x: side + (c + 1) * pw + c * mid + 26, y: top + r * (ph + gap) + 30, w: mid - 52, h: ph - 20 });
        return { W: W, H: H, pads: pads, lanes: lanes };
    }
    function shapeFor(w, h) { var best = 'tall', top = 0; Object.keys(FRAMES).forEach(function (k) { var z = Math.min(w / FRAMES[k][0], h / FRAMES[k][1]); if (z > top) { top = z; best = k; } }); return best; }

    // ─── Tạo màn ─────────────────────────────────────────────────────────────
    function box(e) { var z = sizeOf(e), m = e.z || 1; return [e.x - z.w * m / 2, e.y - z.h * m, e.x + z.w * m / 2, e.y]; }
    function meet(a, b, pad) { pad = pad || 0; return a[0] < b[2] + pad && a[2] > b[0] - pad && a[1] < b[3] + pad && a[3] > b[1] - pad; }
    /** Số người và số người mặc đồ cam theo thứ tự màn 1..5: màn sau đông hơn, lượt nào cũng như nhau nên giờ so được. */
    var CROWD = [24, 32, 40, 47, 54], ORANGE = [3, 4, 6, 7, 9];
    /** Kiểu nấp: vật che, chỗ đứng của nó so với Chip, và ô cửa [trái, trên, phải, dưới] luôn phải trống để thấy được Chip.
     *  Kiểu dễ đứng trước; màn i dùng 5 + 2i kiểu đầu. Từ kiểu thứ sáu chỉ còn hé nửa mặt hoặc đôi mắt. */
    var HIDES = [
        { k: 'rock', dx: 10, dy: 7, see: [-28, -84, 26, -42] }, { k: 'bush', dx: -8, dy: 4, see: [-26, -84, 28, -48] }, { k: 'bench', dx: 8, dy: 4, see: [-28, -84, 28, -42] }, { k: 'bin', dx: 17, dy: 5, see: [-30, -84, -4, -34] }, { k: 'bin', dx: -20, dy: 5, see: [2, -84, 28, -34] },
        { k: 'cart', dx: 4, dy: 6, see: [-24, -77, 26, -48] }, { k: 'sign', dx: 36, dy: 7, see: [-30, -84, -4, -34] }, { k: 'adult', dx: 21, dy: 7, see: [-30, -84, -4, -36] }, { k: 'sign', dx: -40, dy: 7, see: [2, -84, 28, -34] },
        { k: 'cart', dx: -14, dy: 6, see: [-24, -77, 22, -48] }, { k: 'adult', dx: -25, dy: 7, see: [2, -84, 28, -36] }, { k: 'kid', dx: 18, dy: 7, see: [-30, -84, -5, -36] }, { k: 'bush', dx: 14, dy: 2, see: [-28, -84, 18, -51] },
    ];
    function make(seed, i, shape) {
        var area = route(seed)[i], L = layout(shape), rnd = random(seed * 31 + i * 977 + 11), list = [], cold = COLD[area];
        function r(a, b) { return a + rnd() * (b - a); }
        function int(a, b) { return Math.floor(r(a, b + 1)); }
        function spot(inset) { var total = 0, k; L.lanes.forEach(function (q) { total += q.w * Math.max(30, q.h); }); var t = rnd() * total; for (k = 0; k < L.lanes.length - 1; k++) { t -= L.lanes[k].w * Math.max(30, L.lanes[k].h); if (t < 0) break; } var q = L.lanes[k]; return { x: Math.max(inset, Math.min(L.W - inset, q.x + rnd() * q.w)), y: q.y + rnd() * q.h }; }
        // Loài vào ô: đủ mọi loài của khu, rồi lặp lại cho kín.
        var kinds = mixed(REGIONS[area], rnd), fill = mixed(REGIONS[area], rnd), pads = L.pads.map(function (p, n) { return { x: p.x, y: p.y, w: p.w, h: p.h, k: n < kinds.length ? kinds[n] : fill[(n - kinds.length) % fill.length] }; });
        // Chip trước: mọi thứ khác phải chừa mặt Chip.
        var p = spot(84), h = HIDES[int(i > 2 ? 3 : 0, 4 + i * 2)], chip = { k: 'chip', x: p.x, y: p.y, f: rnd() < 0.5 ? -1 : 1 }, cover = { k: h.k, x: p.x + h.dx, y: p.y + h.dy, v: int(0, 99999), hide: 1 };
        list.push(chip, cover);
        var face = [chip.x + h.see[0], chip.y + h.see[1], chip.x + h.see[2], chip.y + h.see[3]];
        /** Vật đứng trước Chip không được che ô cửa đó; đứng sau thì được. */
        function clear(e) { var b = box(e); return e.y <= chip.y ? !(Math.abs(e.x - chip.x) < 20 && chip.y - e.y < 6) : !meet(b, face, 2); }
        function put(e) { list.push(e); return e; }
        // Hàng rào trước của từng ô, và các con vật.
        pads.forEach(function (q) {
            put({ k: 'fence', x: q.x + q.w / 2, y: q.y + q.h, w: q.w });
            var z = SPECIES[q.k], want = int(z.n[0], z.n[1]) + (z.w < 100 ? 2 : 1), got = [], room = q.w - z.w - 10, a, t;
            for (a = 0; a < want; a++) for (t = 0; t < 60; t++) {
                var low = q.y + Math.min(q.h - 40, z.h * 0.42 + 14), e = { k: q.k, x: q.x + 5 + z.w / 2 + rnd() * Math.max(1, room), y: low + rnd() * (q.y + q.h - 12 - low), f: rnd() < 0.5 ? -1 : 1, v: int(0, 9) };
                if (!clear(e) || got.some(function (o) { return Math.abs(o.x - e.x) < z.w * 0.62 && Math.abs(o.y - e.y) < Math.max(26, z.h * 0.42); })) continue;
                got.push(put(e)); break;
            }
        });
        // Cây ở góc ô, rồi vật giống hệt chỗ nấp rải ở nơi khác.
        var stood = [];
        function stand(k, tries, gap) { for (var t = 0; t < tries; t++) { var q = spot(56), e = { k: k, x: q.x, y: q.y, f: rnd() < 0.5 ? -1 : 1, v: int(0, 9) }; if (!clear(e) || meet(box(e), box(cover), 6) || stood.some(function (o) { return Math.abs(o.x - e.x) < gap && Math.abs(o.y - e.y) < 50; })) continue; stood.push(e); put(e); return e; } return null; }
        var tree = TREE[area], t; for (t = 0; t < 4; t++) stand(tree, 40, 150);
        ['bush', 'rock', 'bush', 'rock', 'bench', 'sign', 'bin', 'cart', 'sign', 'cart', 'shade', 'balloons', 'shade'].forEach(function (k) { stand(k, 40, 84); });
        // Người đi xem. Người mặc áo mưa cam có tai và người áo cam dễ nhầm với Chip nhất.
        var near = [chip], wantDecoy = ORANGE[i] + (cold ? 3 : 0), n;
        function walk(k, extra) { for (var t = 0; t < 70; t++) { var q = spot(30), e = { k: k, x: q.x, y: q.y, f: rnd() < 0.5 ? -1 : 1, v: int(0, 99999) }; if (extra) e.o = 1; if (!clear(e) || near.some(function (o) { return Math.abs(o.x - e.x) < 32 && Math.abs(o.y - e.y) < 13; }) || stood.some(function (o) { return Math.abs(o.x - e.x) < 34 && Math.abs(o.y - e.y) < 12; })) continue; near.push(e); put(e); return; } }
        for (n = 0; n < wantDecoy; n++) walk(n % 2 ? 'adult' : 'hood', 1);
        for (n = 0; n < CROWD[i]; n++) walk(rnd() < 0.36 ? 'kid' : 'adult');
        list.sort(function (a, b) { return a.y - b.y || a.x - b.x; });
        return { seed: seed, i: i, area: area, shape: shape, W: L.W, H: L.H, pads: pads, lanes: L.lanes, list: list, chip: chip, cover: cover, see: face };
    }
    /** Chạm vào (x, y) của cảnh; near là nửa bề rộng ngón tay tính theo đơn vị cảnh. Trả về loại vật chạm trúng. */
    function pick(m, x, y, near) {
        var c = m.chip, hx = x - c.x, hy = y - (c.y - 54); if (Math.sqrt(hx * hx + hy * hy) <= Math.max(36, near || 0)) return c;
        for (var n = m.list.length - 1; n >= 0; n--) { var e = m.list[n], b = box(e), k = e.k === 'chip' || e.k === 'fence' ? null : (b[2] - b[0]) * 0.1; if (k !== null && x >= b[0] + k && x <= b[2] - k && y >= b[1] && y <= b[3]) return e; }
        return null;
    }

    // ─── Một lượt: năm khu, cộng giờ ─────────────────────────────────────────
    var SLIP = 3, HINT = 10, THREE = 45, TWO = 100, LONG = 3600;
    function create(mode, seed, replay) { return { mode: mode, seed: seed, i: 0, ms: 0, pen: 0, slips: 0, hints: 0, times: [], cards: [], replay: replay ? 1 : 0, found: 0 }; }
    function tick(s, ms) { if (!s.found && ms > 0) s.ms = Math.min(LONG * 1000, s.ms + ms); }
    function total(s) { return s.ms / 1000 + s.pen; }
    /** Điểm gửi đi là số giây nguyên, ít hơn là tốt hơn. */
    function score(s) { return Math.max(1, Math.round(total(s))); }
    function slip(s) { if (s.found) return; s.pen += SLIP; s.slips++; }
    function hint(s) { if (s.found) return false; s.pen += HINT; s.hints++; return true; }
    /** Thấy Chip: chốt giờ của khu và chọn thẻ. Loài chưa gặp ra trước, theo thứ tự cố định: không quay ngẫu nhiên, không loài hiếm. */
    function find(s, met) {
        if (s.found) return null; s.found = 1; var kinds = REGIONS[route(s.seed)[s.i]], id = kinds.filter(function (k) { return !met[k]; })[0] || kinds[(s.seed + s.i) % kinds.length], before = s.times.reduce(function (a, b) { return a + b; }, 0);
        s.times.push(Math.max(0, Math.round((total(s) - before) * 10) / 10)); s.cards.push(id); return id;
    }
    function next(s) { if (!s.found || s.i >= SCENES - 1) return false; s.i++; s.found = 0; return true; }
    function over(s) { return s.found === 1 && s.i === SCENES - 1; }
    function stars(sec) { return sec <= THREE ? 3 : sec <= TWO ? 2 : 1; }

    // ─── Mã thách bạn: hạt giống và giờ của người gửi, một chữ kiểm ───────────
    var ABC = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
    function check(t) { var n = 7; for (var i = 0; i < t.length; i++) n = (n * 5 + ABC.indexOf(t[i]) * (i + 3)) % 31; return ABC[n]; }
    function encode(seed, sec) { var n = seed * 1000 + Math.max(1, Math.min(999, sec)), t = ''; for (var i = 0; i < 6; i++) { t = ABC[n % 32] + t; n = Math.floor(n / 32); } return t + check(t); }
    function decode(text) {
        var t = String(text || '').toUpperCase().replace(/[^0-9A-Z]/g, ''), n = 0; if (t.length !== 7) return null;
        for (var i = 0; i < 6; i++) { var d = ABC.indexOf(t[i]); if (d < 0) return null; n = n * 32 + d; }
        var seed = Math.floor(n / 1000), sec = n % 1000; return check(t.slice(0, 6)) === t[6] && seed < TOURS && sec > 0 ? { seed: seed, sec: sec } : null;
    }

    // ─── Bản lưu ─────────────────────────────────────────────────────────────
    function num(x, max) { return typeof x === 'number' && isFinite(x) ? Math.max(0, Math.min(max, x)) : 0; }
    function whole(x, max) { return Math.floor(num(x, max)); }
    var MODES = { tour: 1, daily: 1, code: 1 }, KEEP = 60;
    function round(o) {
        if (!o || !MODES[o.mode] || typeof o.seed !== 'number' || o.seed < 0 || Math.floor(o.seed) !== o.seed || o.seed > TOURS * 9) return null;
        var i = whole(o.i, SCENES - 1), done = i + (o.found ? 1 : 0), times = (Array.isArray(o.times) ? o.times : []).map(function (x) { return num(x, LONG); }), cards = (Array.isArray(o.cards) ? o.cards : []).filter(function (c) { return SPECIES[c]; });
        if (times.length !== done || cards.length !== done) return null;
        return { mode: o.mode, seed: o.seed, i: i, ms: num(o.ms, LONG * 1000), pen: whole(o.pen, LONG), slips: whole(o.slips, 9999), hints: whole(o.hints, 9999), times: times, cards: cards, replay: o.replay ? 1 : 0, found: o.found ? 1 : 0, beat: whole(o.beat, 999) };
    }
    function read(o) {
        o = o && typeof o === 'object' ? o : {}; var met = {}; IDS.forEach(function (id) { if (o.met && o.met[id]) met[id] = 1; });
        return { v: 1, met: met, plays: whole(o.plays, 1e6), best: whole(o.best, LONG * 3), day: whole(o.day, 1e6), daySec: whole(o.daySec, LONG * 3), seen: (Array.isArray(o.seen) ? o.seen : []).filter(function (x) { return typeof x === 'number' && isFinite(x) && x >= 0; }).slice(-KEEP), now: round(o.now) };
    }
    /** Đã chơi hạt giống này thì biết chỗ nấp: lượt chơi lại không gửi giờ, không thành kỷ lục. */
    function known(kept, seed) { return kept.seen.indexOf(seed) >= 0; }
    function mark(kept, seed) { if (!known(kept, seed)) kept.seen = kept.seen.concat(seed).slice(-KEEP); }
    function reached(o) { var k = read(o); return Object.keys(k.met).length * 10 + Math.min(9, k.plays); }
    function label(o) { var k = read(o), s = k.now; return { level: s ? s.i + 1 : 1, score: s ? Math.round(total(s)) : 0, done: !s || (s.mode === 'daily' && s.seed !== daySeed(dayOf(Date.now()))) }; }

    var api = { SPECIES: SPECIES, REGIONS: REGIONS, AREAS: AREAS, AREA_OF: AREA_OF, IDS: IDS, PROPS: PROPS, TREE: TREE, COLD: COLD, FRAMES: FRAMES, TOURS: TOURS, SCENES: SCENES, SLIP: SLIP, HINT: HINT, random: random, sizeOf: sizeOf, box: box, meet: meet, dayOf: dayOf, daySeed: daySeed, route: route, layout: layout, shapeFor: shapeFor, make: make, pick: pick, create: create, tick: tick, total: total, score: score, slip: slip, hint: hint, find: find, next: next, over: over, stars: stars, encode: encode, decode: decode, read: read, known: known, mark: mark, reached: reached, label: label };
    if (typeof module === 'object' && module.exports) module.exports = api; else root.ZooCore = api;
})(this);
