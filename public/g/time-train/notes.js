/**
 * Đoàn Tàu Thời Gian · pages of the study notebook, [Vietnamese, English] (docs/nghiep-vu/97-chip-goi-y-va-so-tay-hoc-tap.md).
 * tips: ways to work out an order, told by Chip after a slip. found: one page for each wagon, the same words as facts.js.
 * At most 60 pages in all: 54 wagons and 6 tips. After a change here or in facts.js run `node --import tsx tools/learn/build-notes.mts`.
 */
(function (root) {
    'use strict';
    var node = typeof module !== 'undefined' && module.exports, D = node ? require('./facts.js') : root.TrainFacts;
    var tips = {
        'sure-first': { title: ['Tìm toa chắc nhất trước', 'Start from what you know'], text: ['Chưa biết năm thì tìm trên tàu một toa mình chắc chắn. Rồi hỏi: toa mới có trước hay sau toa đó? Mỗi lần hỏi là bỏ được nhiều chỗ.', 'If you do not know the year, find one wagon you are sure about. Then ask: did the new one come before or after it? Each question rules out many places.'] },
        'before-christ': { title: ['Năm trước Công nguyên đếm lùi', 'BC years count down'], text: ['Trước Công nguyên, số càng lớn thì càng xa xưa. Năm 776 TCN có trước năm 221 TCN.', 'Before year 1, a bigger number is longer ago. The year 776 BC came before 221 BC.'] },
        'century': { title: ['Thế kỷ đi trước con số', 'Centuries run one ahead'], text: ['Thế kỷ 15 là từ năm 1401 đến 1500, nên năm 1428 thuộc thế kỷ 15. Lấy hai số đầu cộng thêm một là ra thế kỷ, trừ những năm tròn trăm.', 'The 15th century runs from 1401 to 1500, so 1428 is in the 15th century. Add one to the first two digits, except for years ending in 00.'] },
        'needs-first': { title: ['Cái gì cần có trước?', 'What had to come first?'], text: ['Phát minh này thường cần phát minh khác. Điện thoại cần dòng điện, nên phải có sau pin của Volta năm 1800.', 'One invention often needs another. The telephone needs an electric current, so it came after Volta’s battery of 1800.'] },
        'materials': { title: ['Nhìn vật liệu', 'Look at the material'], text: ['Vật liệu là một manh mối. Những công trình lớn bằng sắt thép như tháp Eiffel và cầu Long Biên có sau những toà thành bằng đá rất lâu.', 'Materials are a clue. Great works of iron and steel, such as the Eiffel Tower and Long Biên Bridge, came long after citadels of stone.'] },
        'same-year': { title: ['Hai việc cùng một năm', 'Two things in one year'], text: ['Có những việc xảy ra cùng năm ở hai nơi. Năm 1789 vừa có trận Ngọc Hồi – Đống Đa, vừa có Cách mạng Pháp. Đặt toa nào trước cũng đúng.', 'Some things happen in the same year far apart. In 1789 came both Ngọc Hồi – Đống Đa and the French Revolution. Either order is right.'] },
    };
    function when(f, en) { return (f.about ? (en ? 'About ' : 'Khoảng ') : en ? '' : 'Năm ') + (f.y < 0 ? -f.y + (en ? ' BC' : ' TCN') : f.y); }
    var found = {};
    D.IDS.forEach(function (id) { var f = D.FACTS[id]; found[id] = { title: [when(f, false) + ': ' + f.name[0], when(f, true) + ': ' + f.name[1]], text: f.text }; });
    var api = { tips: tips, found: found };
    if (node) module.exports = api; else root.GameNotes = api;
})(this);
