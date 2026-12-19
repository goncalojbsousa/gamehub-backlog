/**
 * Bản rút: intro 3 giây và phim 60 giây (kịch bản 11, mục "Bản 60s": bỏ cảnh 6, 9, 11; cảnh 1 còn
 * 3 giây, cảnh 8 còn 4 giây). Cắt bằng cách bỏ đầu hoặc cuối cảnh, không tua nhanh nhân vật.
 */
const INTRO = require('./film-intro.cjs');
const F90 = require('./film-90s.cjs');

/** Cắt một cảnh: bỏ `off` giây đầu, giữ `dur` giây; lời, nhãn, tiếng dời theo. */
function cut(sc, { off = 0, dur, lines, sfx } = {}) {
    const d = dur ?? sc.dur - off;
    const keep = (a) => (a || []).map((x) => ({ ...x, t0: x.t0 - off, t1: Math.min(d, x.t1 - off) })).filter((x) => x.t1 > 0.3).map((x) => ({ ...x, t0: Math.max(0, x.t0) }));
    return {
        ...sc, dur: d,
        draw: (t, ctx) => sc.draw(t + off, ctx),
        lines: lines || keep(sc.lines),
        labels: keep(sc.labels),
        sfx: sfx || (sc.sfx || []).map((x) => ({ ...x, t: x.t - off })).filter((x) => x.t >= 0 && x.t < d),
    };
}
const S = Object.fromEntries(F90.scenes.map((s) => [s.id, s]));
const introSfx = INTRO.scenes[0].sfx;

const intro3 = {
    id: 'intro3s', title: 'Intro ChipFox · Game9K 3 giây', bpm: 112,
    scenes: [{ ...cut(INTRO.scenes[0], { off: 3 }), lines: [{ t0: 1.3, t1: 2.9, who: 'vo', vi: 'Một chạm là chơi!', en: 'One tap to play!', noBurn: true }], music: { end: 1 } }],
};

const film60 = {
    id: '60s', title: 'Chip giới thiệu Game9K (60 giây)', bpm: 108,
    scenes: [
        { ...S.c01, dur: 3, draw: (t, ctx) => INTRO.intro(t * 2, ctx), sfx: introSfx.map((x) => ({ ...x, t: x.t / 2 })) },
        cut(S.c02, { off: 1.5 }),
        cut(S.c03, { off: 1.5 }),
        S.c04,
        S.c05,
        S.c07,
        cut(S.c08, { dur: 4, lines: [{ t0: 0.2, t1: 3.9, who: 'chip', vi: 'Bạn bè vào phòng chơi cùng, tới bốn người, miễn phí.', en: 'Friends share a room, up to four players, free.' }] }),
        cut(S.c10, { off: 1 }),
        S.c12,
        cut(S.c13, { dur: 4 }),
    ],
};

module.exports = { intro3, film60, cut };
