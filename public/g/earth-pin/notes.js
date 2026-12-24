/**
 * Chip Thả Ghim Trái Đất · pages of the study notebook, [Vietnamese, English] (docs/nghiep-vu/97-chip-goi-y-va-so-tay-hoc-tap.md).
 * tips: what Chip explains when a player is stuck. found: one page for each of the fifty places. Sources: 106b.
 */
(function (root) {
    'use strict';
    var node = typeof module !== 'undefined' && module.exports, D = node ? require('./places.js') : root.EarthPlaces;
    var tips = {
        'near-equator': { title: ['Càng gần xích đạo càng nóng', 'The nearer the equator, the warmer'], text: ['Gần xích đạo, nắng chiếu gần như thẳng từ trên xuống nên nóng quanh năm. Rừng mưa lớn thường nằm ở đây.', 'Near the equator the sun shines almost straight down, so it is warm all year. The great rainforests lie here.'] },
        'near-poles': { title: ['Càng gần cực càng lạnh', 'The nearer the poles, the colder'], text: ['Gần hai cực, nắng chiếu xiên nên yếu. Mùa đông ở đó có ngày mặt trời không mọc.', 'Near the poles sunlight comes in at a slant and is weak. In winter there are days when the sun does not rise.'] },
        'dry-belt': { title: ['Hai dải khô quanh chí tuyến', 'Two dry belts near the tropics'], text: ['Nhiều sa mạc nóng nằm gần hai chí tuyến. Ở đó không khí khô chìm xuống nên ít mây, ít mưa.', 'Many hot deserts lie near the two tropics. Dry air sinks there, so there are few clouds and little rain.'] },
        'high-cold': { title: ['Lên cao thì lạnh', 'High up it is cold'], text: ['Núi rất cao có thể có tuyết dù ở vùng nóng. Trên bản đồ, vùng màu cam nâu và trắng xám là nơi cao.', 'A very high mountain can have snow even in a warm region. On the map, orange-brown and grey-white areas are high.'] },
        'south-seasons': { title: ['Mùa ở hai nửa Trái Đất ngược nhau', 'Seasons are opposite in the two halves'], text: ['Trái Đất nghiêng khi quay quanh Mặt Trời. Phía bắc là mùa hè thì phía nam xích đạo là mùa đông.', 'The Earth is tilted as it goes round the Sun. When it is summer in the north, it is winter south of the equator.'] },
        islands: { title: ['Sống trên đảo lâu thì khác đi', 'Long life on an island makes a difference'], text: ['Loài vật trên đảo xa sống tách biệt rất lâu, nên có nhiều loài không nơi nào khác có.', 'Animals on far islands live apart for a very long time, so many of them are found nowhere else.'] },
        'flat-map': { title: ['Bản đồ phẳng làm vùng gần cực to ra', 'A flat map stretches the polar lands'], text: ['Trái Đất tròn mà bản đồ phẳng, nên vùng gần hai cực bị kéo rộng. Greenland thật ra nhỏ hơn châu Phi khoảng 14 lần.', 'The Earth is round and the map is flat, so lands near the poles look too big. Greenland is really about 14 times smaller than Africa.'] },
        'look-at-coast': { title: ['Đọc bờ biển và sông hồ', 'Read coasts, rivers and lakes'], text: ['Manh mối nói tới đảo, vịnh, sông hay hồ thì hãy phóng to và tìm đúng hình đó trên bản đồ.', 'When a clue speaks of an island, a bay, a river or a lake, zoom in and look for that shape on the map.'] },
    };
    var found = {};
    D.IDS.forEach(function (id) { var p = D.PLACES[id]; found[id] = { title: [p.name[0] + ' · ' + p.where[0], p.name[1] + ' · ' + p.where[1]], text: p.fact }; });
    var HINT = { // which tip helps with which place
        'near-equator': ['borneo', 'amazon', 'new-guinea', 'okapi', 'serengeti', 'panama', 'angel'], 'near-poles': ['lapland', 'antarctica', 'churchill', 'geiranger', 'baikal', 'iceland'], 'dry-belt': ['sahara', 'namib', 'giza', 'uluru', 'gobi', 'okavango', 'grand-canyon'], 'high-cold': ['everest', 'alps', 'fansipan', 'machu-picchu', 'uyuni', 'denali', 'panda', 'monarch', 'saola'],
        'south-seasons': ['perito-moreno'], islands: ['madagascar', 'galapagos', 'new-zealand', 'moai', 'komodo', 'truong-sa', 'fuji'],
    }, SAY = {
        'near-equator': ['Nóng và mưa quanh năm thì nơi đó nằm gần đường nào trên bản đồ nhỉ?', 'Warm and rainy all year: which line on the map would that be close to?'], 'near-poles': ['Lạnh thế này thì nên tìm gần giữa bản đồ, hay gần trên và dưới?', 'As cold as this: would you look near the middle of the map, or near its top and bottom?'], 'dry-belt': ['Tìm vùng màu cát trên bản đồ xem. Chúng hay nằm gần đường nào?', 'Look for the sandy colours on the map. Which lines are they close to?'], 'high-cold': ['Vùng cam nâu và trắng xám là núi cao đấy. Dãy nào hợp với manh mối?', 'Orange-brown and grey-white are high mountains. Which range fits the clue?'],
        'south-seasons': ['Tháng Bảy mà là mùa đông. Vậy nơi này ở phía bắc hay phía nam xích đạo?', 'Winter in July: is this place north or south of the equator?'], islands: ['Manh mối nói tới một hòn đảo. Thử tìm những đảo nằm riêng giữa biển xem.', 'The clue speaks of an island. Look for islands standing alone in the sea.'], 'look-at-coast': ['Phóng to bản đồ rồi dò theo bờ biển và con sông xem. Có gì giống manh mối không?', 'Zoom in and follow the coasts and rivers. Does anything look like the clue?'],
    };
    function tipFor(id) { for (var k in HINT) if (HINT[k].indexOf(id) >= 0) return k; return 'look-at-coast'; }
    var api = { tips: tips, found: found, tipFor: tipFor, SAY: SAY, idOf: function (kind, id) { return id; } };
    if (node) module.exports = api; else root.GameNotes = api;
})(typeof window !== 'undefined' ? window : this);
