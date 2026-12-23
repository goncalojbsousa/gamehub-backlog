/** Winter Bells · songs, charts and judging, with no screen and no sound (docs/nghiep-vu/105-winter-bells.md).
 * Every tune is an old one whose composer died long ago or is unknown; the notes were typed in by hand for this game. */
(function (root) {
    'use strict';
    var STEP = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
    /** "c4" → 60, "bb4" → 70 (a flat is a second b). */
    function pitch(t) { var m = /^([a-g])(b?)(\d)$/.exec(t); if (!m) throw new Error('note ' + t); return 12 * (Number(m[3]) + 1) + STEP[m[1]] - (m[2] ? 1 : 0); }
    /** "e4 e4 e4*2 -*1": a note is one beat unless *n follows; "-" is a rest; bar lines are for the reader. */
    function read(text) {
        var at = 0, out = [];
        text.split(/[\s|]+/).forEach(function (w) { if (!w) return; var p = w.split('*'), n = p[1] ? Number(p[1]) : 1; if (p[0] !== '-') out.push({ at: at, beats: n, midi: pitch(p[0]) }); at += n; });
        return { notes: out, beats: at };
    }
    /** "C*2 G7 Am*4": chords under the tune. */
    function chords(text) {
        var at = 0, out = [];
        text.split(/[\s|]+/).forEach(function (w) { if (!w) return; var p = w.split('*'), n = p[1] ? Number(p[1]) : 1, m = /^([A-G])(b?)(m?)(7?)$/.exec(p[0]); if (!m) throw new Error('chord ' + w); var r = STEP[m[1].toLowerCase()] - (m[2] ? 1 : 0); out.push({ at: at, beats: n, root: (r + 12) % 12, tones: [0, m[3] ? 3 : 4, 7].concat(m[4] ? [10] : []) }); at += n; });
        return { list: out, beats: at };
    }
    var TWINKLE = 'c4 c4 g4 g4 | a4 a4 g4*2 | f4 f4 e4 e4 | d4 d4 c4*2 |', TWINKLE_B = 'g4 g4 f4 f4 | e4 e4 d4*2 |';
    var JOY = 'e4 e4 f4 g4 | g4 f4 e4 d4 | c4 c4 d4 e4 |', FIR = 'c4*.5 | f4*.75 f4*.25 f4*1.5 g4*.5 | a4*.75 a4*.25 a4*1.5 a4*.5 | g4*.5 a4*.5 bb4 e4 | g4 f4 -*.5 ';
    var JINGLE = 'e4 e4 e4*2 | e4 e4 e4*2 | e4 g4 c4*1.5 d4*.5 | e4*4 | f4 f4 f4*1.5 f4*.5 | f4 e4 e4 e4*.5 e4*.5 |';
    var HALLS = 'c5*1.5 bb4*.5 a4 g4 | f4 g4 a4 f4 | g4*.5 a4*.5 bb4*.5 g4*.5 a4*1.5 g4*.5 | f4 e4 f4*2 |';
    var SYNE_END = 'g4*1.5 f4*.5 g4 a4 | f4*1.5 d4*.5 d4 c4 | f4*3';
    /** bpm: beats a minute at the middle level. turns: how often the tune is played. pick: beats before the first full bar. up: semitones added, bells sing high. bar: beats in a bar. */
    var SONGS = [
        { id: 'star', bpm: 100, bar: 4, turns: 2, up: 12, tune: TWINKLE + TWINKLE_B + TWINKLE_B + TWINKLE, under: 'C*4 F*2 C*2 F*2 C*2 G7*2 C*2 | C*2 F*2 C*2 G7*2 | C*2 F*2 C*2 G7*2 | C*4 F*2 C*2 F*2 C*2 G7*2 C*2' },
        { id: 'joy', bpm: 112, bar: 4, turns: 2, up: 12, tune: JOY + 'e4*1.5 d4*.5 d4*2 |' + JOY + 'd4*1.5 c4*.5 c4*2 | d4 d4 e4 c4 | d4 e4*.5 f4*.5 e4 c4 | d4 e4*.5 f4*.5 e4 d4 | c4 d4 g3*2 |' + JOY + 'd4*1.5 c4*.5 c4*2', under: 'C*4 G7*4 C*4 G7*4 C*4 G7*4 C*4 G7*2 C*2 | G7*4 G7*4 G7*2 C*2 Am*2 G7*2 | C*4 G7*4 C*4 G7*2 C*2' },
        { id: 'fir', bpm: 88, bar: 3, pick: 0.5, turns: 2, up: 12, tune: FIR + FIR + 'c5*.5 | c5*.5 a4*.5 d5*1.5 c5*.5 | c5*.5 bb4*.5 bb4*1.5 bb4*.5 | bb4*.5 g4*.5 c5*1.5 bb4*.5 | bb4*.5 a4*.5 a4*1.5 ' + FIR, under: 'F*3.5 C7*3 C7*3 F*2.5 | F*3.5 C7*3 C7*3 F*2.5 | F*.5 Bb*3 Bb*3 C7*3 F*2.5 | F*3.5 C7*3 C7*3 F*2.5' },
        { id: 'sleigh', bpm: 152, bar: 4, turns: 1, up: 12, tune: 'g3 e4 d4 c4 | g3*3 g3*.5 g3*.5 | g3 e4 d4 c4 | a3*4 | a3 f4 e4 d4 | b3*4 | g4 g4 f4 d4 | e4*4 |' + JINGLE + 'e4 d4 d4 e4 | d4*2 g4*2 |' + JINGLE + 'g4 g4 f4 d4 | c4*4', under: 'C*4 C*4 C*4 F*4 F*4 G7*4 G7*4 C*4 | C*4 C*4 C*4 C*4 F*4 C*4 G*4 G7*4 | C*4 C*4 C*4 C*4 F*4 C*4 G7*4 C*4' },
        { id: 'halls', bpm: 126, bar: 4, turns: 2, up: 0, tune: HALLS + HALLS + 'g4*1.5 a4*.5 bb4 g4 | a4*1.5 bb4*.5 c5 g4 | ' + 'c5*1.5 bb4*.5 a4 g4 | f4 g4 a4 f4 | d5*.5 d5*.5 d5*.5 d5*.5 c5*1.5 bb4*.5 | a4 g4 f4*2', under: 'F*4 F*4 C7*2 F*2 F C7 F*2 | F*4 F*4 C7*2 F*2 F C7 F*2 | C7*4 F*2 C*2 | F*4 F*4 Bb*2 F*2 F C7 F*2' },
        { id: 'syne', bpm: 100, bar: 4, turns: 1, up: 12, tune: 'c4 | f4*1.5 f4*.5 f4 a4 | g4*1.5 f4*.5 g4 a4 | f4*1.5 f4*.5 a4 c5 | d5*3 d5 | c5*1.5 a4*.5 a4 f4 |' + SYNE_END + ' d5 | c5*1.5 a4*.5 a4 f4 | g4*1.5 f4*.5 g4 d5 | c5*1.5 a4*.5 a4 c5 | d5*3 d5 | c5*1.5 a4*.5 a4 f4 |' + SYNE_END, under: 'F*5 C7*4 F*4 Bb*4 | F*4 C7*4 Dm*2 C7*2 F*4 | F*4 C7*4 F*4 Bb*4 | F*4 C7*4 Dm*2 C7*2 F*3' },
    ];
    /** near and far: how close to the beat a ring has to be, in ms. gap: a player's notes are never closer than this. */
    var LEVELS = {
        easy: { near: 110, far: 230, speed: 0.92, gap: 480, whole: true, times: 1, lead: 1900, pairs: false, strict: false },
        medium: { near: 85, far: 180, speed: 1, gap: 190, times: 1.5, lead: 1600, pairs: false, strict: true },
        hard: { near: 65, far: 140, speed: 1.2, gap: 160, times: 2, lead: 1300, pairs: true, strict: true },
    };
    var SWEET = { 3: 1, 4: 1, 5: 1, 7: 1, 8: 1, 9: 1, 12: 1 };

    function bellsOf(song) { var seen = {}; read(song.tune).notes.forEach(function (n) { seen[n.midi + song.up] = 1; }); return Object.keys(seen).map(Number).sort(function (a, b) { return a - b; }); }
    /**
     * Which half of the bells each one is in, low to high → [0, 0, 1, …]. No hand holds more than four. Alone, the
     * low bells are on the left. For two players the halves are chosen so both ring about as often: in some tunes one
     * bell sounds far more than the others.
     */
    function share(bells, notes, two) {
        var n = bells.length, count = bells.map(function (b, i) { return notes.filter(function (x) { return x.bell === i; }).length; }), best = null, least = Infinity;
        for (var m = 1; m < (1 << n) - 1; m++) {
            var side = bells.map(function (b, i) { return m >> i & 1; }), right = side.reduce(function (a, b) { return a + b; }, 0), turns = 0, d = 0; if (right > 4 || n - right > 4 || side[0]) continue;
            side.forEach(function (s, i) { d += s ? count[i] : -count[i]; if (i && s !== side[i - 1]) turns++; });
            if (!two && turns > 1) continue; var cost = Math.abs(d) + (turns - 1) * notes.length * 0.06; if (cost < least) { least = cost; best = side; }
        }
        return best;
    }
    /**
     * The round as data. notes: { t ms, midi, bell, side 0|1, mine, pair, long }. A note with mine = false is played
     * softly by the family. With two players (or on the hard level) a long note comes with a second bell from the
     * other half, and both have to ring.
     */
    function chart(song, level, two) {
        var L = LEVELS[level], beat = 60000 / (song.bpm * L.speed), tune = read(song.tune), bells = bellsOf(song), intro = song.bar * beat + 1200, all = [], last = -Infinity, under = [];
        for (var turn = 0; turn < song.turns; turn++) {
            var off = turn * tune.beats;
            tune.notes.forEach(function (n) { all.push({ t: intro + (off + n.at) * beat, midi: n.midi + song.up, bell: bells.indexOf(n.midi + song.up), beat: n.at, beats: n.beats, turn: turn, long: n.beats >= (song.bar === 3 ? 1.5 : 2), pair: 0 }); });
            chords(song.under).list.forEach(function (c) { under.push({ t: intro + (off + c.at) * beat, ms: c.beats * beat, beats: c.beats, root: c.root, tones: c.tones }); });
        }
        var side = share(bells, all, two), pairs = 0, extra = [];
        all.forEach(function (n) {
            n.side = side[n.bell]; var on = n.beat - (song.pick || 0) + 1;
            n.mine = n.t - last >= L.gap - 1 && Math.abs(on * (L.whole ? 1 : 2) % 1) < 1e-6; if (n.mine) last = n.t;
            if (!(two || L.pairs) || !n.mine || !n.long) return;
            for (var i = 0, pick = -1; i < bells.length; i++) if (side[i] !== n.side && SWEET[Math.abs(bells[i] - n.midi)] && (pick < 0 || Math.abs(bells[i] - n.midi) < Math.abs(bells[pick] - n.midi))) pick = i;
            if (pick < 0) return;
            n.pair = ++pairs; extra.push({ t: n.t, midi: bells[pick], bell: pick, beat: n.beat, beats: n.beats, turn: n.turn, long: true, pair: pairs, side: 1 - n.side, mine: true, second: true });
        });
        all = all.concat(extra).sort(function (a, b) { return a.t - b.t || a.bell - b.bell; }); all.forEach(function (n, i) { n.i = i; n.got = ''; });
        return { id: song.id, level: level, two: !!two, beat: beat, bar: song.bar, intro: intro, bells: bells, side: side, notes: all, under: under, pairs: pairs, end: intro + song.turns * tune.beats * beat + 900 };
    }

    function create(c) {
        var due = c.notes.filter(function (n) { return n.mine; });
        return { chart: c, level: LEVELS[c.level], due: due, next: 0, score: 0, chain: 0, best: 0, near: 0, far: 0, missed: 0, spare: 0, together: 0 };
    }
    function times(s) { return Math.min(4, 1 + Math.floor(s.chain / 10)); }
    /** Somebody rings bell b at time t. → { kind: 'near' | 'far' | 'spare', note, off, points, together }. */
    function ring(s, b, t) {
        for (var i = s.next; i < s.due.length && s.due[i].t - t <= s.level.far; i++) {
            var n = s.due[i]; if (n.got || n.bell !== b || Math.abs(n.t - t) > s.level.far) continue;
            var off = t - n.t, kind = Math.abs(off) <= s.level.near ? 'near' : 'far'; n.got = kind; s[kind]++;
            var points = Math.round((kind === 'near' ? 100 : 60) * times(s) * s.level.times); s.chain++; s.best = Math.max(s.best, s.chain);
            var mate = n.pair && s.due.filter(function (m) { return m.pair === n.pair && m !== n; })[0], both = !!(mate && (mate.got === 'near' || mate.got === 'far')); if (both) { s.together++; points += Math.round(100 * s.level.times); }
            s.score += points; return { kind: kind, note: n, off: off, points: points, together: both };
        }
        s.spare++; if (s.level.strict) s.chain = 0; return { kind: 'spare', note: null, off: 0, points: 0, together: false };
    }
    /** Notes that went by unrung up to time t. */
    function pass(s, t) {
        var gone = [];
        while (s.next < s.due.length && (s.due[s.next].got || s.due[s.next].t + s.level.far < t)) { var n = s.due[s.next++]; if (!n.got) { n.got = 'missed'; s.missed++; s.chain = 0; gone.push(n); } }
        return gone;
    }
    /** 0…1: how much of the tune was rung. */
    function part(s) { return s.due.length ? (s.near + s.far) / s.due.length : 0; }
    function stars(s) { var p = part(s); return p >= 0.92 ? 3 : p >= 0.75 ? 2 : p >= 0.4 ? 1 : 0; }

    var api = { SONGS: SONGS, LEVELS: LEVELS, pitch: pitch, read: read, chords: chords, bellsOf: bellsOf, chart: chart, create: create, times: times, ring: ring, pass: pass, part: part, stars: stars, song: function (id) { return SONGS.filter(function (s) { return s.id === id; })[0] || null; } };
    if (typeof module === 'object' && module.exports) module.exports = api; else root.WinterBells = api;
})(this);
