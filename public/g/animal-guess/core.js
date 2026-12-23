/**
 * Chip Đoán Con Gì · 24 real animals, yes/no questions, scoring (docs/nghiep-vu/98-chia-phan-va-doan-con-gi.md).
 * Game9K's own code. Runs in the page and in Node; no network, no clock.
 *
 * Every animal answers every question with a plain yes or no. Sources: docs/nghiep-vu/98b-nguon-doan-con-gi.md
 */
(function (root) {
    'use strict';
    /** The order questions are listed in; the text is in text.js. */
    var ASK = ['spine', 'warm', 'milk', 'feathers', 'fly', 'hatch', 'gills', 'sea', 'legs6', 'hunts', 'heavy', 'tail', 'teeth', 'venom', 'pupa', 'fresh', 'dad', 'horns'];
    var KIN = { mammal: 'spine warm milk', bird: 'spine warm feathers hatch tail hunts', reptile: 'spine hatch tail', amphibian: 'spine hatch fresh teeth hunts', fish: 'spine gills tail sea hunts', insect: 'hatch legs6 fly pupa', spider: 'hatch legs6 hunts', crab: 'hatch legs6 gills sea hunts', mollusc: 'hatch gills sea hunts' };
    function a(id, kin, more) { var yes = {}; (KIN[kin] + ' ' + more).split(' ').forEach(function (k) { if (k) yes[k] = true; }); return { id: id, kin: kin, yes: yes }; }
    var ANIMALS = [
        a('saola', 'mammal', 'heavy tail teeth horns'), a('douc', 'mammal', 'tail teeth'), a('pangolin', 'mammal', 'tail hunts'), a('elephant', 'mammal', 'heavy tail teeth'),
        a('bat', 'mammal', 'fly teeth'), a('whale', 'mammal', 'heavy tail sea hunts'), a('crane', 'bird', 'fly dad'), a('peafowl', 'bird', 'fly'),
        a('penguin', 'bird', 'dad'), a('ostrich', 'bird', 'heavy dad'), a('turtle', 'reptile', 'heavy sea'), a('crocodile', 'reptile', 'heavy teeth hunts'),
        a('gecko', 'reptile', 'teeth hunts dad'), a('cobra', 'reptile', 'teeth hunts venom'), a('newt', 'amphibian', 'tail'), a('frog', 'amphibian', ''),
        a('seahorse', 'fish', 'dad'), a('whaleshark', 'fish', 'heavy teeth'), a('clownfish', 'fish', 'hatch teeth dad'), a('bee', 'insect', 'venom'),
        a('moth', 'insect', ''), a('orbweaver', 'spider', 'venom'), a('crab', 'crab', ''), a('octopus', 'mollusc', 'venom'),
    ];
    var ALL = (1 << ANIMALS.length) - 1, FULL = 200, GAMES = 5;
    function count(m) { var n = 0; while (m) { m &= m - 1; n++; } return n; }
    function has(i, q) { return !!ANIMALS[i].yes[q]; }
    /** Those who would answer yes, as a bit mask. */
    var YES = {}; ASK.forEach(function (q) { var m = 0; ANIMALS.forEach(function (_, i) { if (has(i, q)) m |= 1 << i; }); YES[q] = m; });

    /** How well a question halves the ones still in play: 1 for an even split, 0 when it tells nothing (Shannon's entropy, in bits). */
    function worth(left, q) { var n = count(left), y = count(left & YES[q]), p = y / n; return !y || y === n ? 0 : -(p * Math.log(p) + (1 - p) * Math.log(1 - p)) / Math.LN2; }
    function useful(left, asked) { return ASK.filter(function (q) { return asked.indexOf(q) < 0 && worth(left, q) > 0; }); }
    function best(left, asked) { return useful(left, asked).reduce(function (b, q) { return !b || worth(left, q) > worth(left, b) + 1e-9 ? q : b; }, null); }
    /** Up to four questions to choose from: always the best one, the others spread over what is left. */
    function offer(left, asked, rnd) {
        var top = best(left, asked), rest = useful(left, asked).filter(function (q) { return q !== top; }), out = top ? [top] : [];
        while (rest.length && out.length < 4) out.push(rest.splice(Math.floor(rnd() * rest.length), 1)[0]);
        return out.sort(function (x, y) { return ASK.indexOf(x) - ASK.indexOf(y); });
    }

    function random(seed) { var s = seed >>> 0; return function () { s = (s + 0x6D2B79F5) >>> 0; var t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
    /** Five different animals to find; the ones not met yet come first, so the notebook fills for everybody. */
    function secrets(rnd, met) {
        var bag = ANIMALS.map(function (_, i) { return { i: i, k: (met && met.indexOf(ANIMALS[i].id) >= 0 ? 1 : 0) + rnd() * 0.999 }; });
        return bag.sort(function (x, y) { return x.k - y.k; }).slice(0, GAMES).map(function (x) { return x.i; });
    }

    // ─── One animal to find ───
    function create(secret, rnd) { var s = { secret: secret, left: ALL, asked: [], wrong: 0, lost: 0, done: false, rnd: rnd, choices: [] }; s.choices = offer(s.left, s.asked, rnd); return s; }
    /** An even split costs nothing; a question that hardly tells anything costs up to 90. */
    function ask(s, q) {
        if (s.done || s.choices.indexOf(q) < 0) return null;
        var v = worth(s.left, q), top = worth(s.left, best(s.left, s.asked)), yes = has(s.secret, q), before = s.left;
        s.lost += Math.round((top - v) * 90); s.asked.push(q); s.left &= yes ? YES[q] : ~YES[q]; s.choices = offer(s.left, s.asked, s.rnd);
        return { yes: yes, gone: before & ~s.left, best: v >= top - 0.02, lost: Math.round((top - v) * 90) };
    }
    /** Naming it. A wrong name costs 50 and takes that one out. */
    function guess(s, i) { if (s.done || !(s.left >> i & 1)) return null; if (i === s.secret) { s.done = true; return true; } s.wrong++; s.lost += 50; s.left &= ~(1 << i); s.choices = offer(s.left, s.asked, s.rnd); return false; }
    function points(s) { return Math.max(20, FULL - s.lost); }
    /** The first question already asked that took animal i out: why it is grey. */
    function why(s, i) { for (var k = 0; k < s.asked.length; k++) if (has(i, s.asked[k]) !== has(s.secret, s.asked[k])) return { q: s.asked[k], yes: has(i, s.asked[k]) }; return null; }

    var api = { ASK: ASK, ANIMALS: ANIMALS, YES: YES, ALL: ALL, FULL: FULL, GAMES: GAMES, count: count, has: has, worth: worth, useful: useful, best: best, offer: offer, random: random, secrets: secrets, create: create, ask: ask, guess: guess, points: points, why: why };
    if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.GuessCore = api;
})(this);
