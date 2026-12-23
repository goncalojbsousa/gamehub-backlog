/**
 * Chip Hoà Nhạc · the seven stages and their tunes (docs/nghiep-vu/107-chip-hoa-nhac.md).
 * Tunes: Vietnamese folk songs, authors unknown, public domain. Pitches from the sheets and note lists named in
 * 107b-nguon-chip-hoa-nhac.md; where a source has no note lengths they were written down here from how the words are sung.
 * Accompaniment, drum parts and playing order: Game9K's own.
 *
 * Notes: c5 = half a beat, c5:1 = one beat, r:1 = a rest, (d5 c5:.25 d5:.25) = one slurred note that slides.
 * Bars ("|") are 2/4 and only for the eye. Middle C is c4.
 */
(function (root) {
    'use strict';
    // Bạn ơi lắng nghe, one octave under the sheet
    var LISTEN = 'c5 b4 c5 g4 | a4 c5 a4 r | c5 b4 c5 g4 | a4 g4 g4 r | g4 e4 g4 f4 | e4 g4 g4 r | g4 e4 g4 f4 | e4 b3 c4 r |';
    // Trống cơm: opening, then the verse
    var RICE_A = 'g4 g4 c5 c5 | d5:.25 c5:.25 g4:1.5 | g4 f4 (g4:.25 c5:.25) g4 | c5 c5 (c5:.25 g4:.25) g4 | f4 g4:1.5 | c5 c5 g4 g4 | f4 g4:1.5 |';
    var RICE_B = 'c5 c5 d5 c5 | d5 e5:1.5 | c5 c5 d5 c5 | d5 e5:1.5 | e5 e5 (g4:.25 a4:.25) a4 | a4 c5:1.5 | c5 c5 a4 g4 | a4 (c5:.25 a4:.25) g4:1 |' +
        'g4 g4 c5:1 | c5 c5 g4 a4 | c5:2 | g4 g4 c5:1 | c5 c5 g4 a4 | c5:2 | c5 c5 d5 c5 | d5 g4:1.5 | g5 a5 g5:1 | g5 g5 e5 (d5:.25 e5:.25) |' +
        'e5 e5 g5 g5 | (e5:.25 d5:.25) c5 a4 (c5:.25 a4:.25) | g4:2 | g4 e4 g4 e4 | d4 c4:1.5 | g4 e4 g4 e4 | d4 c4:1.5 |';
    var BANYAN = 'r:1 c5:1 | d5:1 (d5 c5:.25 d5:.25) | e5:1 (d5 c5:.25 d5:.25) | e5 (e5:.25 d5:.25) c5 d5 | c5 c5 (d5 c5:.25 d5:.25) | e5 (e5:.25 d5:.25) c5 d5 | c5 c5 (d5 c5:.25 d5:.25) |' +
        'e5 (e5:.25 d5:.25) c5 d5 | c5:3 (c5 e5) | d5:.75 d5:.25 c5 e5 | (d5 c5) g4 g4 | r c5 c5 g4 | g4:1.5 c5 | g4:.75 c5:.25 a4 g4 | f4 f4 (a4 g4:.25 a4:.25) |' +
        'c5 (c5:.25 a4:.25) g4 a4 | g4 g4 (a4 g4:.25 a4:.25) | c5 (c5:.25 a4:.25) g4 a4 | g4:3 r:1 |';
    var KIM = 'b4 a4 g4:1 | d4 g4 (a4:.25 g4:.25) e4 | e4 g4 d4:1 | d4 d4 g4 e4 | b4 b4 d4:1 | e4 d4 e4 b4 | b4 b4 b4:1 | b4 e4 (e4:.25 g4:.25) a4 | a4 a4 a4:1 | b4 b4 (e4:.25 g4:.25) d4 | g4 d4 e4:1 | (e4:.25 g4:.25) d4 b4 g4 | d4 g4:1.5 |';
    var HORSE = 'r:1 e5 d5 | c5 g5:1 (a4:.25 c5:.25) | d5:2 | r:1 e5 d5 | c5 g5:1 (a4:.25 c5:.25) | d5:1 r (e5:.25 d5:.25) | c5 d5 c5 (d5:.25 e5:.25) | g5:1 r (a5:.25 g5:.25) | e5 g5 a4:.25 c5:.25 e5:.25 g5:.25 |' +
        'd5:1 d5:.25 e5:.25 d5:.25 c5:.25 | a4 c5 d5:1 | r:1 r (e5:.25 d5:.25) | c5 d5 c5 (d5:.25 g5:.25) | a4:1 r g4:.25 g4:.25 | a4 c5 e5 g5 | d5:1 r (e5:.25 d5:.25) | c5 d5 c5 (d5:.25 g5:.25) |' +
        'a4:1 r g4:.25 g4:.25 | a4 c5 d5 g5 | e5:1.5 e5 | d5:.25 e5:.25 d5:.25 c5:.25 a4 c5 | g4:3 e4 g4 | a4:1 d5 c5:1 a4:1 g4 | d4:1 d4 e4:1 g4 d4:2 a4 g4 | d4 f4 a4 c5 | g4:3 e4 g4 | a4:1 d5 c5:1 a4:1 g4 | d4:1 d4 e4:1 g4 d4:2 a4 g4 | d4 f4 a4 c5 | g4:2 |';
    var STORK = 'c5:1 g4 g4 | (c5:.25 g4:.25) (c5:.25 d5:.25) c5:1 | (g4 c5) c5:1 | (a4 g4) a4:1 | (a4:.25 g4:.25) f4 f4 c4 | c4 (g4:.25 c5:.25) a4:1 | (a4:.25 g4:.25) (a4:.25 g4:.25) (a4 c5) | f4:2 |' +
        'f4 (g4:.25 c5:.25) (a4 g4) | a4 (g4:.25 c5:.25) f4:1 | g4 f4 f4 (g4:.25 a4:.25) | g4 f4 g4:1 | c4 (f4:.25 g4:.25) a4:1 | (g4:.25 c5:.25 a4:.25 g4:.25) f4:1 | c4 (f4:.25 g4:.25) a4:1 | (g4:.25 c5:.25 a4:.25 g4:.25) f4:1 |';
    var INH = ['a4:1 (e4 g4) | a4:2 | g4:1 (g4 e4) | d4:2 |', 'a4 e4 d4 e4 | a4:1 (a4 g4) | e4 g4:1.5 |', 'd4 e4 a4 e4 | g4:1 (g4 e4) | d4:2 |', 'a4:1 (e4 g4) | a4:2 | g4:1 (g4 e4) | g4:2 |'];
    var INH1 = INH.join(' ');

    /**
     * parts: [who plays the tune, notes]. inst: whose sound the player makes. lanes: how many. hold: long notes are held.
     * place: the picture behind. key: moves everything by half tones. drums: the player's own drum part, one string per bar,
     * L = the low head, H = the high head, B = both, in quarter beats from the first of eight steps.
     */
    var STAGES = [
        { id: 'drum', inst: 'drum', lanes: 2, bpm: 100, place: 'yard', song: ['Trống cơm', 'Rice Drum'], from: ['Dân ca đồng bằng Bắc Bộ', 'Folk song of the Red River Delta'], parts: [['flute', RICE_A], ['flute', RICE_B], ['zither', RICE_A]],
            drums: ['L...H.H.', 'L...H...', 'L.L.H.H.', 'L...B...', 'L...H.H.', 'L.H.H...', 'L.L.H.H.', 'L.H.B...'] },
        { id: 'trung', inst: 'trung', lanes: 3, bpm: 92, place: 'rong', song: ['Bạn ơi lắng nghe', 'Listen, My Friend'], from: ['Dân ca Ba Na, Tây Nguyên', 'Bahnar folk song, Central Highlands'], parts: [['trung', LISTEN], ['trung', LISTEN], ['flute', LISTEN], ['trung', LISTEN]] },
        { id: 'flute', inst: 'flute', lanes: 3, bpm: 72, hold: true, place: 'field', song: ['Lý cây đa', 'The Banyan Tree'], from: ['Dân ca Quan họ Bắc Ninh', 'Quan họ folk song of Bắc Ninh'], parts: [['flute', BANYAN], ['flute', BANYAN]] },
        { id: 'zither', inst: 'zither', lanes: 4, bpm: 96, key: 5, place: 'river', song: ['Bắc kim thang', 'Bắc Kim Thang'], from: ['Đồng dao Nam Bộ', 'Children’s rhyme of the South'], parts: [['zither', KIM + 'r:2 |'], ['zither', KIM + 'r:2 |'], ['zither', KIM + 'r:2 |']] },
        { id: 'moon', inst: 'moon', lanes: 4, bpm: 96, place: 'town', song: ['Lý ngựa ô', 'The Black Horse'], from: ['Dân ca Nam Bộ', 'Folk song of the South'], parts: [['moon', HORSE]] },
        { id: 'gourd', inst: 'gourd', lanes: 4, bpm: 60, hold: true, place: 'lake', song: ['Cò lả', 'The Drifting Stork'], from: ['Dân ca đồng bằng Bắc Bộ', 'Folk song of the Red River Delta'], parts: [['gourd', STORK], ['gourd', STORK]] },
        { id: 'band', inst: 'trung', lanes: 4, bpm: 84, key: 3, hold: true, place: 'hall', song: ['Inh lả ơi', 'Inh Lả Ơi'], from: ['Dân ca Thái, Tây Bắc', 'Thái folk song of the Northwest'], parts: [['trung', INH1], ['flute', INH[0] + INH[1]], ['zither', INH[2] + INH[3]], ['moon', INH[0] + INH[1]], ['gourd', INH[2] + INH[3]]] },
    ];
    if (typeof module !== 'undefined' && module.exports) module.exports = { STAGES: STAGES }; else root.HallSongs = { STAGES: STAGES };
})(typeof self !== 'undefined' ? self : this);
