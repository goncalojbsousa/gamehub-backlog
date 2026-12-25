/**
 * Cây và mảnh đất của Chip thiết kế vườn. Nguồn từng loài: docs/nghiep-vu/125b-nguon-thiet-ke-vuon.md
 * Thang 0–3 là thang của trò chơi, xếp theo lời của nguồn (thấp, vừa, cao), không phải số đo.
 *   light [thấp nhất, cao nhất] mức nắng hợp cây   dry, flood, salt: chịu được tới mức nào
 *   shade 0 không che, 1 che bốn ô cạnh, 2 che tám ô quanh   thirst: phần nước mỗi lượt tưới
 *   bloom [mùa mưa, mùa khô, mùa nóng]: khách ghé khi cây khoẻ (0 là không tính)
 *   at: soil trên đất, pond trong ao, frame trên giàn   toxic 2 độc nặng, 1 độc khi ăn sống
 */
(function (root) {
    'use strict';
    var PLANTS = {
        coconut:    { sci: 'Cocos nucifera',            group: 'tree',   cost: 7, light: [3, 3], dry: 1, flood: 1, salt: 3, shade: 1, thirst: 2, bloom: [2, 2, 2] },
        mango:      { sci: 'Mangifera indica',          group: 'tree',   cost: 8, light: [3, 3], dry: 2, flood: 1, salt: 1, shade: 2, thirst: 3, bloom: [0, 1, 1] },
        almond:     { sci: 'Terminalia catappa',        group: 'tree',   cost: 7, light: [2, 3], dry: 2, flood: 1, salt: 2, shade: 2, thirst: 2, bloom: [0, 0, 0] },
        flame:      { sci: 'Delonix regia',             group: 'tree',   cost: 7, light: [3, 3], dry: 3, flood: 0, salt: 0, shade: 2, thirst: 2, bloom: [1, 0, 1] },
        myrtle:     { sci: 'Lagerstroemia speciosa',    group: 'tree',   cost: 6, light: [3, 3], dry: 3, flood: 0, salt: 0, shade: 1, thirst: 2, bloom: [2, 0, 1] },
        cajuput:    { sci: 'Melaleuca cajuputi',        group: 'tree',   cost: 6, light: [3, 3], dry: 1, flood: 3, salt: 1, shade: 1, thirst: 2, bloom: [2, 2, 1] },
        mangrove:   { sci: 'Sonneratia caseolaris',     group: 'tree',   cost: 6, light: [3, 3], dry: 0, flood: 3, salt: 2, shade: 1, thirst: 3, bloom: [2, 1, 2] },
        pomelo:     { sci: 'Citrus maxima',             group: 'tree',   cost: 6, light: [3, 3], dry: 1, flood: 0, salt: 0, shade: 1, thirst: 3, bloom: [0, 2, 2] },
        areca:      { sci: 'Areca catechu',             group: 'tree',   cost: 4, light: [2, 3], dry: 0, flood: 0, salt: 0, shade: 0, thirst: 2, bloom: [1, 0, 1] },
        nipa:       { sci: 'Nypa fruticans',            group: 'tree',   cost: 5, light: [3, 3], dry: 0, flood: 3, salt: 3, shade: 0, thirst: 3, bloom: [1, 0, 1] },
        hibiscus:   { sci: 'Hibiscus rosa-sinensis',    group: 'shrub',  cost: 3, light: [2, 3], dry: 1, flood: 0, salt: 0, shade: 0, thirst: 2, bloom: [1, 1, 1] },
        jasmine:    { sci: 'Murraya paniculata',        group: 'shrub',  cost: 3, light: [2, 3], dry: 3, flood: 0, salt: 1, shade: 0, thirst: 1, bloom: [1, 1, 0] },
        oleander:   { sci: 'Nerium oleander',           group: 'shrub',  cost: 3, light: [3, 3], dry: 3, flood: 1, salt: 2, shade: 0, thirst: 1, bloom: [0, 0, 0], toxic: 2 },
        paper:      { sci: 'Bougainvillea glabra',      group: 'climb',  cost: 3, light: [3, 3], dry: 3, flood: 0, salt: 2, shade: 1, thirst: 1, bloom: [0, 1, 1], at: 'frame' },
        pea:        { sci: 'Clitoria ternatea',         group: 'climb',  cost: 2, light: [2, 3], dry: 2, flood: 0, salt: 1, shade: 1, thirst: 1, bloom: [1, 1, 0], at: 'frame' },
        pepper:     { sci: 'Piper sarmentosum',         group: 'ground', cost: 2, light: [0, 1], dry: 0, flood: 1, salt: 0, shade: 0, thirst: 1, bloom: [0, 0, 0] },
        taro:       { sci: 'Colocasia esculenta',       group: 'ground', cost: 2, light: [1, 2], dry: 0, flood: 3, salt: 0, shade: 0, thirst: 1, bloom: [0, 0, 0], toxic: 1 },
        grass:      { sci: 'Axonopus compressus',       group: 'ground', cost: 1, light: [1, 3], dry: 0, flood: 2, salt: 0, shade: 0, thirst: 1, bloom: [0, 0, 0] },
        lotus:      { sci: 'Nelumbo nucifera',          group: 'water',  cost: 3, light: [3, 3], dry: 3, flood: 3, salt: 0, shade: 0, thirst: 0, bloom: [2, 0, 2], at: 'pond' },
    };
    /** Đồ làm vườn. mound và mulch đặt được cùng ô với cây. */
    var THINGS = { path: { cost: 1 }, pond: { cost: 4 }, frame: { cost: 2 }, mound: { cost: 2 }, mulch: { cost: 1 } };

    /**
     * map: . đất  p sân lát (chỗ người ngồi chơi, cần mát)  H nhà  W tường  ~ sông  G cổng  D cửa
     * sun: 0–3 mức nắng khi chưa trồng gì   low: 0–3 mức ngập mùa mưa   salt: 0–3 mức mặn cao điểm   dry: độ khô mùa nóng
     */
    var PLOTS = [
        { id: 'home', cols: 7, rows: 7, budget: 52, kids: true, dry: 2, look: 'home',
          map: ['HHH..WW', 'HHH....', 'DDpp...', '..pp...', '.......', '.......', '...G...'],
          sun: ['0001211', '0001223', '1112333', '2233333', '3333333', '3333333', '3333333'],
          low: ['0000000', '0000000', '0000001', '0000001', '0000011', '0000111', '0000011'],
          salt: 0, asks: ['path', 'safe', 'cool'] },
        { id: 'school', cols: 8, rows: 7, budget: 66, kids: true, dry: 3, look: 'school',
          map: ['HHHHHHHH', '........', '..pppp..', '..pppp..', '..pppp..', '........', '...GG...'],
          sun: ['00000000', '11111111', '22222223', '33333333', '33333333', '33333333', '33333333'],
          low: ['00000000', '00000000', '10000000', '10000000', '10000000', '11000000', '11000000'],
          salt: 0, asks: ['cool', 'safe', 'kinds'] },
        { id: 'river', cols: 8, rows: 8, budget: 72, kids: false, dry: 2, look: 'river',
          map: ['HH......', 'HHpp....', 'D.pp....', '........', '........', '........', '........', '~~~~~~~~'],
          sun: ['00123333', '00123333', '12333333', '33333333', '33333333', '33333333', '33333333', '33333333'],
          low: ['00000000', '00000011', '00001111', '11111122', '11111122', '22222222', '33333333', '33333333'],
          salt: ['00000000', '00000000', '00000000', '11111111', '11111111', '22222222', '33333333', '33333333'],
          asks: ['bank', 'pomelo', 'cool'] },
        { id: 'sand', cols: 8, rows: 7, budget: 62, kids: true, dry: 3, look: 'sand',
          map: ['HHH....~', 'HHH....~', '.Dpp...~', '..pp...~', '.......~', '.......~', '..G....~'],
          sun: ['00012333', '00012333', '11223333', '33333333', '33333333', '33333333', '33333333'],
          low: ['00000013', '00000013', '00000013', '00000013', '00000013', '00000013', '00000013'],
          salt: ['00111233', '00111233', '11111233', '11112233', '11112233', '11112233', '11112233'],
          asks: ['path', 'safe', 'kinds'] },
        { id: 'alley', cols: 6, rows: 8, budget: 56, kids: true, dry: 1, look: 'alley',
          map: ['WWWWWW', 'W....H', 'W....H', 'W.pp.H', 'W.pp.D', 'W....H', 'W....H', 'WWGGWH'],
          sun: ['000000', '011110', '011110', '011110', '012210', '012320', '022320', '002200'],
          low: ['000000', '011100', '011100', '000000', '000000', '000000', '001100', '000000'],
          salt: 0, asks: ['path', 'cool', 'green'] },
    ];
    var api = { PLANTS: PLANTS, THINGS: THINGS, PLOTS: PLOTS };
    if (typeof module === 'object' && module.exports) module.exports = api; else root.GardenData = api;
})(this);
