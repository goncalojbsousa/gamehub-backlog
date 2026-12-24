/** Chip soi chỗ sai: loài, chỗ sai, nguồn, chọn đề, điểm và bản lưu. Không đụng màn hình. docs/nghiep-vu/121-chip-soi-cho-sai.md */
(function (root) {
    'use strict';
    /** Mã chỗ sai trùng tên phần trong models.js. Mã thẻ là "<loài>-<chỗ sai>": đã lên kệ thì không đổi. */
    var SPECIES = {
        spider: { sci: 'Araneus diadematus', kin: 'insect', wrong: ['wings', 'legs6', 'antennae'] },
        bee: { sci: 'Apis cerana', kin: 'insect', wrong: ['legs8', 'beak', 'wings2'] },
        junglefowl: { sci: 'Gallus gallus', kin: 'bird', wrong: ['ears', 'teeth', 'webbed'] },
        whale: { sci: 'Megaptera novaeangliae', kin: 'mammal', wrong: ['gills', 'tailup', 'teeth'] },
        saola: { sci: 'Pseudoryx nghetinhensis', kin: 'mammal', wrong: ['hump', 'antlers', 'paws'] },
        turtle: { sci: 'Chelonia mydas', kin: 'reptile', wrong: ['toes', 'gills', 'teeth'] },
        frog: { sci: 'Hoplobatrachus rugulosus', kin: 'amphibian', wrong: ['tail', 'ears', 'whiskers'] },
        clownfish: { sci: 'Amphiprion ocellaris', kin: 'fish', wrong: ['spout', 'tailflat', 'feathers'] },
        sunflower: { sci: 'Helianthus annuus', kin: 'plant', wrong: ['cones', 'rootleaf', 'thorns'] },
        mushroom: { sci: 'Volvariella volvacea', kin: 'fungus', wrong: ['bloom', 'leaves', 'gillstop'] },
    };
    var OS = 'https://openstax.org/books/biology-2e/pages/', BOOK = 'OpenStax Biology 2e ';
    var MUSEUM = ['Australian Museum', 'https://australian.museum/learn/animals/spiders/spider-structure/'], BURKE = ['Burke Museum', 'https://www.burkemuseum.org/collections-and-research/biology/arachnology-and-entomology/spider-myths/myth-spiders-are-insects'];
    var OCEAN = ['Smithsonian Ocean', 'https://ocean.si.edu/ocean-life/marine-mammals/whales'], REPTILE = ['Smithsonian Ocean', 'https://ocean.si.edu/ocean-life/reptiles/sea-turtles'], SAOLA = ['Animal Diversity Web', 'https://animaldiversity.org/accounts/Pseudoryx_nghetinhensis/'];
    var FUNGI = [BOOK + '24.1', OS + '24-1-characteristics-of-fungi'], FISH = [BOOK + '29.2', OS + '29-2-fishes'];
    var SOURCE = {
        'spider-legs6': MUSEUM, 'spider-antennae': [BOOK + '28.6', OS + '28-6-superphylum-ecdysozoa-arthropods'], 'spider-wings': BURKE,
        'bee-legs8': [BOOK + '28.6', OS + '28-6-superphylum-ecdysozoa-arthropods'], 'bee-wings2': ['Extension Foundation', 'https://bee-health.extension.org/thorax-of-the-honey-bee/'], 'bee-beak': ['Extension Foundation', 'https://bee-health.extension.org/head-segment-of-the-honey-bee/'],
        'junglefowl-teeth': [BOOK + '29.5', OS + '29-5-birds'], 'junglefowl-ears': ['Extension Foundation', 'https://poultry.extension.org/articles/poultry-anatomy/how-well-can-poultry-hear/'], 'junglefowl-webbed': ['Extension Foundation', 'https://poultry.extension.org/articles/poultry-anatomy/external-anatomy-of-chickens/'],
        'whale-gills': OCEAN, 'whale-tailup': ['UC Berkeley, Understanding Evolution', 'https://evolution.berkeley.edu/what-are-evograms/the-evolution-of-whales/'], 'whale-teeth': ['Alaska Department of Fish and Game', 'https://www.adfg.alaska.gov/static/education/wns/humpback_whale.pdf'],
        'saola-antlers': ['Animal Diversity Web', 'https://animaldiversity.org/collections/mammal_anatomy/horns_and_antlers/'], 'saola-hump': ['Animal Diversity Web', 'https://animaldiversity.org/accounts/Camelus_dromedarius/'], 'saola-paws': SAOLA,
        'turtle-teeth': ['NOAA Fisheries', 'https://www.fisheries.noaa.gov/species/green-turtle'], 'turtle-gills': ['NOAA Fisheries', 'https://www.fisheries.noaa.gov/species/green-turtle'], 'turtle-toes': REPTILE,
        'frog-tail': [BOOK + '29.3', OS + '29-3-amphibians'], 'frog-ears': ['Burke Museum', 'https://www.burkemuseum.org/collections-and-research/biology/herpetology/all-about-amphibians/all-about-frogs'], 'frog-whiskers': [BOOK + '29.6', OS + '29-6-mammals'],
        'clownfish-tailflat': ['University of Hawaiʻi, Exploring Our Fluid Earth', 'https://manoa.hawaii.edu/exploringourfluidearth/biological/fish/structure-and-function-fish'], 'clownfish-spout': FISH, 'clownfish-feathers': FISH,
        'sunflower-rootleaf': [BOOK + '30.2', OS + '30-2-stems'], 'sunflower-cones': [BOOK + '26.2', OS + '26-2-gymnosperms'], 'sunflower-thorns': ['USDA Forest Service', 'https://www.fs.usda.gov/wildflowers/plant-of-the-week/helianthus_annuus.shtml'],
        'mushroom-leaves': FUNGI, 'mushroom-bloom': FUNGI, 'mushroom-gillstop': [BOOK + '24.2', OS + '24-2-classifications-of-fungi'],
    };
    var IDS = Object.keys(SPECIES), CARDS = [];
    IDS.forEach(function (id) { SPECIES[id].wrong.forEach(function (w) { CARDS.push(id + '-' + w); }); });

    /** Số chỗ sai của từng loài trong lượt. Tổng cố định cho mỗi kiểu, nên điểm hai lượt so được với nhau. */
    var SHAPE = { five: [1, 2, 2, 2, 3], daily: [1, 2, 2, 2, 3], all: [1, 1, 2, 2, 2, 2, 2, 2, 3, 3] };
    var EACH = 100, SLIP = 25, FLOOR = 40, HINTED = 40, CLEAN = 50;
    function random(seed) { var s = (seed >>> 0) % 2147483646 + 1; for (var i = 0; i < 3; i++) s = s * 16807 % 2147483647; return function () { s = s * 16807 % 2147483647; return s / 2147483647; }; }
    function mixed(list, rnd) { list = list.slice(); for (var i = list.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), k = list[i]; list[i] = list[j]; list[j] = k; } return list; }
    /** Ngày theo giờ Việt Nam: đề của ngày đổi lúc nửa đêm. */
    function dayOf(ms) { return Math.floor((ms + 7 * 3600000) / 86400000); }

    /** Đề của một lượt: [[loài, [chỗ sai]]]. Lượt thường đưa thẻ chưa gặp lên trước; đề của ngày thì ai cũng như nhau. */
    function plan(mode, seed, met) {
        var shape = SHAPE[mode], rnd = random(seed), known = mode === 'five' && met ? met : {}, first = mode === 'five' && !Object.keys(known).length;
        var seen = function (id) { return SPECIES[id].wrong.filter(function (w) { return known[id + '-' + w]; }).length; };
        var order = mixed(IDS, rnd); if (mode === 'five') order.sort(function (a, b) { return seen(a) - seen(b); });
        if (first) { order.splice(order.indexOf('spider'), 1); order.unshift('spider'); }
        return order.slice(0, shape.length).map(function (id, i) {
            var w = first && !i ? SPECIES[id].wrong.slice() : mixed(SPECIES[id].wrong, rnd); w.sort(function (a, b) { return (known[id + '-' + a] ? 1 : 0) - (known[id + '-' + b] ? 1 : 0); });
            return [id, w.slice(0, shape[i])];
        });
    }
    function create(mode, seed, met) { return { mode: mode, seed: seed, list: plan(mode, seed, met), i: 0, found: [], slip: 0, slips: 0, dirty: 0, hint: 0, score: 0, log: [] }; }
    function top(mode) { return SHAPE[mode].reduce(function (a, b) { return a + b; }, 0) * EACH + SHAPE[mode].length * CLEAN; }
    function now(s) { return s.list[s.i] || null; }
    function left(s) { var n = now(s); return n ? n[1].filter(function (w) { return s.found.indexOf(w) < 0; }) : []; }
    /** Chạm vào một phần của mô hình. 'ground' và khoảng trống không tính. */
    function tap(s, part) {
        if (!part || part === 'ground' || !left(s).length) return { kind: 'none' };
        if (left(s).indexOf(part) < 0) { s.slip++; s.slips++; s.dirty = 1; return { kind: 'miss', row: s.slip }; }
        var pts = s.hint ? HINTED : Math.max(FLOOR, EACH - SLIP * s.slip), clean = 0; s.found.push(part); s.slip = 0; s.hint = 0; s.score += pts;
        if (!left(s).length) { clean = s.dirty ? 0 : CLEAN; s.score += clean; s.log.push(s.dirty ? 1 : 2); }
        return { kind: 'hit', wrong: part, card: now(s)[0] + '-' + part, pts: pts, clean: clean, done: !left(s).length };
    }
    /** Nhờ Chip chỉ: chỗ sai đang được chỉ còn 40 điểm. */
    function ask(s) { var l = left(s); if (!l.length) return null; s.hint = 1; s.dirty = 1; return l[0]; }
    function next(s) { if (left(s).length || !now(s)) return false; s.i++; s.found = []; s.slip = 0; s.dirty = 0; s.hint = 0; return !!now(s); }
    function stars(score, mode) { var q = score / top(mode); return q >= 0.88 ? 3 : q >= 0.65 ? 2 : 1; }

    // ─── Bản lưu ─────────────────────────────────────────────────────────────
    function int(x, max) { return typeof x === 'number' && isFinite(x) ? Math.max(0, Math.min(max, Math.floor(x))) : 0; }
    function round(o) {
        if (!o || !SHAPE[o.mode] || !Array.isArray(o.list) || o.list.length !== SHAPE[o.mode].length) return null;
        var ok = o.list.every(function (q, i) { return Array.isArray(q) && SPECIES[q[0]] && Array.isArray(q[1]) && q[1].length === SHAPE[o.mode][i] && q[1].every(function (w, k) { return SPECIES[q[0]].wrong.indexOf(w) >= 0 && q[1].indexOf(w) === k; }); });
        var i = int(o.i, 99); if (!ok || i >= o.list.length) return null; var here = o.list[i][1], found = (Array.isArray(o.found) ? o.found : []).filter(function (w, k, a) { return here.indexOf(w) >= 0 && a.indexOf(w) === k; });
        return { mode: o.mode, seed: int(o.seed, 4294967295), list: o.list, i: i, found: found, slip: int(o.slip, 999), slips: int(o.slips, 9999), dirty: o.dirty ? 1 : 0, hint: o.hint ? 1 : 0, score: int(o.score, top(o.mode)), log: (Array.isArray(o.log) ? o.log : []).slice(0, i + 1).map(function (x) { return x === 2 ? 2 : 1; }) };
    }
    function read(o) {
        o = o && typeof o === 'object' ? o : {}; var met = {}, b = o.best && typeof o.best === 'object' ? o.best : {}; CARDS.forEach(function (c) { if (o.met && o.met[c]) met[c] = 1; });
        return { v: 1, met: met, plays: int(o.plays, 1e6), best: { five: int(b.five, top('five')), daily: int(b.daily, top('daily')), all: int(b.all, top('all')) }, day: int(o.day, 1e6), now: round(o.now) };
    }
    function species(kept) { return IDS.filter(function (id) { return SPECIES[id].wrong.some(function (w) { return kept.met[id + '-' + w]; }); }).length; }
    function reached(o) { var k = read(o); return Object.keys(k.met).length * 10 + Math.min(9, k.plays); }
    function label(o) { var k = read(o); return { level: k.now ? k.now.i + 1 : 1, score: k.now ? k.now.score : 0, done: !k.now || (k.now.mode === 'daily' && k.now.seed !== dayOf(Date.now())) }; }

    var api = { SPECIES: SPECIES, IDS: IDS, CARDS: CARDS, SOURCE: SOURCE, SHAPE: SHAPE, dayOf: dayOf, plan: plan, create: create, top: top, now: now, left: left, tap: tap, ask: ask, next: next, stars: stars, read: read, species: species, reached: reached, label: label };
    if (typeof module === 'object' && module.exports) module.exports = api; else root.SpotCore = api;
})(this);
