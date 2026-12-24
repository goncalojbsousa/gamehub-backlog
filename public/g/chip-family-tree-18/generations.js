/**
 * The nineteen steps of the family tree: nine above, you, nine below.
 * The one place these names are written: the game reads this file, and so do the tables of the wiki page
 * world/eighteen-generations (src/lib/wiki/generations.ts). docs/nghiep-vu/119-chip-family-tree-18.md
 * n: step · hv: Sino-Vietnamese · han: characters (hans: one by one, for two people) · short: the old name where a lantern is narrow · day: everyday words · north/south: by region · say: [vi, en] for the notebook.
 */
(function (root) {
    'use strict';
    var GENS = [
        { n: 9, hv: 'tị tổ', han: '鼻祖', say: ['Đời thứ chín phía trên, xa nhất trong 18 đời. Chữ "tị" nghĩa là cái mũi, và cũng có nghĩa là bắt đầu. Ngày thường, tị tổ còn chỉ người mở đầu một dòng họ hay một nghề.', 'Nine generations above you, the farthest of the eighteen. The character means "nose", and also "beginning". Usually it names the founder of a family or a craft.'] },
        { n: 8, hv: 'viễn tổ', han: '遠祖', say: ['Đời thứ tám phía trên. Chữ "viễn" nghĩa là xa.', 'Eight generations above you. "Viễn" means far.'] },
        { n: 7, hv: 'thái tổ', han: '太祖', say: ['Đời thứ bảy phía trên. Trong sử sách, "Thái Tổ" còn là danh hiệu của một số vị vua mở đầu một triều đại.', 'Seven generations above you. In history books "Thái Tổ" is also the title of some kings who founded a dynasty.'] },
        { n: 6, hv: 'liệt tổ', han: '烈祖', say: ['Đời thứ sáu phía trên, cha mẹ của thiên tổ.', 'Six generations above you, the parents of thiên tổ.'] },
        { n: 5, hv: 'thiên tổ', han: '天祖', say: ['Đời thứ năm phía trên, cha mẹ của cao tổ. Chữ "thiên" nghĩa là trời.', 'Five generations above you, the parents of cao tổ. "Thiên" means sky.'] },
        { n: 4, hv: 'cao tổ', han: '高祖', day: ['kị', 'sơ'], north: 'kị', south: 'ông sơ, bà sơ', say: ['Đời thứ tư phía trên: cha mẹ của cụ. Miền Bắc gọi là kị, miền Nam gọi là ông sơ, bà sơ. Mỗi người có 16 người ở đời này, tính cả họ nội và họ ngoại.', 'Four generations above you: your great-grandparents’ parents. People in the North say kị, in the South ông sơ and bà sơ. Everyone has 16 of them, counting both sides.'] },
        { n: 3, hv: 'tằng tổ', han: '曾祖', day: ['cụ', 'cố'], north: 'cụ', south: 'ông cố, bà cố', say: ['Đời thứ ba phía trên: cha mẹ của ông bà. Miền Bắc gọi là cụ, miền Nam gọi là ông cố, bà cố. Người Nghệ Tĩnh cũng quen dùng chữ "cố".', 'Three generations above you: your grandparents’ parents. People in the North say cụ, in the South ông cố and bà cố.'] },
        { n: 2, hv: 'tổ phụ, tổ mẫu', short: 'tổ phụ mẫu', han: '祖父母', hans: ['祖父', '祖母'], day: ['ông bà'], say: ['Ông bà, đời thứ hai phía trên. Ai cũng có ông bà nội và ông bà ngoại: bốn người, bên nào cũng là nhà mình.', 'Grandparents, two generations above you. Everyone has four, two on each side of the family.'] },
        { n: 1, hv: 'phụ, mẫu', han: '父母', hans: ['父', '母'], day: ['cha mẹ'], say: ['Cha mẹ, đời ngay phía trên bạn. Mỗi vùng có thêm cách gọi thân thương riêng: bố, ba, tía, má, mạ...', 'Parents, one generation above you. Each region has its own loving words for them: bố, ba, tía, má, mạ...'] },
        { n: 0, hv: '', han: '己', day: [] },
        { n: -1, hv: 'tử', han: '子', day: ['con'], say: ['Con, đời ngay phía dưới.', 'Children, one generation below.'] },
        { n: -2, hv: 'tôn', han: '孫', day: ['cháu'], say: ['Cháu là con của con. Chữ "tôn" có mặt trong tên của mọi đời phía dưới nữa.', 'Grandchildren. The word "tôn" stands in the names of all the generations below this one.'] },
        { n: -3, hv: 'tằng tôn', han: '曾孫', day: ['chắt'], say: ['Chắt là con của cháu. Với chắt, mình là cụ, hay ông cố, bà cố.', 'Great-grandchildren. To a chắt, you are a cụ or a cố.'] },
        { n: -4, hv: 'huyền tôn', han: '玄孫', day: ['chút'], say: ['Con của chắt. Ngày nay hay gọi là chút, có nơi và có sách gọi là chít.', 'The children of a chắt. The usual word today is chút; some places and some books say chít.'] },
        { n: -5, hv: 'lai tôn', han: '來孫', day: ['chít'], say: ['Con của huyền tôn. Ngày nay hay gọi là chít, có nơi và có sách gọi khác.', 'The children of huyền tôn. The usual word today is chít; some places and some books differ.'] },
        { n: -6, hv: 'côn tôn', han: '晜孫', say: ['Đời thứ sáu phía dưới. Tên này chủ yếu gặp trong sách và gia phả.', 'Six generations below. You meet this name mostly in books and family records.'] },
        { n: -7, hv: 'nhưng tôn', han: '仍孫', say: ['Đời thứ bảy phía dưới, con của côn tôn.', 'Seven generations below, the children of côn tôn.'] },
        { n: -8, hv: 'vân tôn', han: '雲孫', say: ['Đời thứ tám phía dưới. Chữ "vân" nghĩa là mây.', 'Eight generations below. "Vân" means cloud.'] },
        { n: -9, hv: 'nhĩ tôn', han: '耳孫', say: ['Đời thứ chín phía dưới, xa nhất trong 18 đời. Chữ "nhĩ" nghĩa là tai. Nhiều sách dùng tên này cho con cháu đời xa nói chung.', 'Nine generations below, the farthest of the eighteen. "Nhĩ" means ear. Many books use it for distant descendants in general.'] },
    ];
    var api = { GENS: GENS, of: function (n) { return GENS[9 - n]; }, id: function (n) { return (n > 0 ? 'up-' : 'down-') + Math.abs(n); } };
    if (typeof module === 'object' && module.exports) module.exports = api; else root.FamilyGens = api;
})(typeof self === 'object' ? self : this);
