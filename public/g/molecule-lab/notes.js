/**
 * Chip Ghép Phân Tử · pages of the study notebook, [Vietnamese, English] (docs/nghiep-vu/101-chip-goi-y-va-so-tay-hoc-tap.md).
 * tips: what Chip explains when a player is stuck. found: the lab notebook's own pages.
 * Sources in docs/nghiep-vu/81b-nguon-khoa-hoc-ghep-phan-tu.md §7. After a change here or in text.js run
 * `node --import tsx tools/learn/build-notes.mts`: Game9K's page shows its own copy of these words, never what a frame sends.
 */
(function (root) {
    'use strict';
    var node = typeof module !== 'undefined' && module.exports, X = node ? require('./text.js') : root.LabText, L = node ? require('./core.js') : root.LabCore;
    var tips = {
        'hands-h': { title: ['Hydrogen có 1 tay', 'Hydrogen has 1 hand'], text: ['Hydrogen có 1 electron và cần thêm 1 để lớp electron đầy như khí helium. Nó góp chung electron với một bạn, nên chỉ nối được một lần. Số tay này gọi là hoá trị.', 'Hydrogen has 1 electron and needs 1 more to fill its shell, like helium. It shares electrons with one partner, so it joins only once. This number of hands is called valence.'] },
        'hands-o': { title: ['Oxygen có 2 tay', 'Oxygen has 2 hands'], text: ['Lớp ngoài cùng của oxygen có 6 electron, còn thiếu 2 để đủ 8. Vì vậy oxygen có 2 tay: nắm hai bạn, hoặc nắm một bạn bằng cả hai tay.', 'The outer shell of oxygen has 6 electrons, 2 short of 8. So oxygen has 2 hands: it holds two partners, or one partner with both hands.'] },
        'hands-n': { title: ['Nitrogen có 3 tay', 'Nitrogen has 3 hands'], text: ['Lớp ngoài cùng của nitrogen có 5 electron, còn thiếu 3 để đủ 8. Trong các chất ở phòng thí nghiệm này, nitrogen có 3 tay.', 'The outer shell of nitrogen has 5 electrons, 3 short of 8. In the substances of this lab, nitrogen has 3 hands.'] },
        'hands-c': { title: ['Carbon có 4 tay', 'Carbon has 4 hands'], text: ['Lớp ngoài cùng của carbon có 4 electron, còn thiếu 4 để đủ 8. Nhờ có 4 tay, carbon nối được với nhiều bạn và tạo ra rất nhiều chất khác nhau.', 'The outer shell of carbon has 4 electrons, 4 short of 8. With 4 hands, carbon joins many partners and makes a great many different substances.'] },
        'hands-cl': { title: ['Chlorine có 1 tay', 'Chlorine has 1 hand'], text: ['Lớp ngoài cùng của chlorine có 7 electron, chỉ thiếu 1 để đủ 8. Trong các chất ở phòng thí nghiệm này, chlorine có 1 tay.', 'The outer shell of chlorine has 7 electrons, just 1 short of 8. In the substances of this lab, chlorine has 1 hand.'] },
        'double-bond': { title: ['Nắm hai tay, nắm ba tay', 'Two hands, three hands'], text: ['Hai nguyên tử có thể nắm nhau nhiều hơn một tay. Nắm hai tay là liên kết đôi, như trong khí oxygen. Nắm ba tay là liên kết ba, như trong khí nitrogen.', 'Two atoms can hold each other with more than one hand. Two hands make a double bond, as in oxygen gas. Three hands make a triple bond, as in nitrogen gas.'] },
        'free-hands': { title: ['Phân tử xong khi không còn tay rảnh', 'A molecule is done when no hand is free'], text: ['Mỗi tay trong hình là một chỗ góp chung electron. Khi mọi tay đều được nắm, phân tử đã hoàn chỉnh. Còn tay rảnh thì cụm nguyên tử rất dễ nối thêm với bạn khác.', 'Each hand in the picture is a place to share electrons. When every hand is held, the molecule is complete. A group with a free hand joins other atoms very easily.'] },
        'not-in-book': { title: ['Đủ tay mà chưa có trong sổ', 'Every hand held, yet not in the book'], text: ['Một cụm nắm đủ tay có thể là chất có thật mà sổ này chưa ghi. Sổ chỉ có 8 chất quen thuộc, còn các nhà hoá học đã biết hàng triệu chất.', 'A group with every hand held may be a real substance that this notebook does not list. The notebook has only 8 familiar ones; chemists know millions.'] },
        balance: { title: ['Cân từng nguyên tố một', 'Balance one element at a time'], text: ['Số đứng trước cho biết có bao nhiêu phân tử, nên đổi được. Số nhỏ trong công thức cho biết đó là chất gì, nên giữ nguyên. Nguyên tố chỉ có mặt trong một chất ở mỗi bên thì nên cân trước.', 'The number in front counts molecules, so it may change. The small numbers inside a formula say what the substance is, so they stay. Start with an element that is in only one substance on each side.'] },
        'ph-jump': { title: ['Gần trung hoà, pH đổi rất nhanh', 'Near neutral, pH changes fast'], text: ['Khi acid mạnh và base mạnh gần vừa hết nhau, chỉ một giọt cũng làm pH đổi nhiều. Vì vậy trong phòng thí nghiệm, người ta nhỏ từng giọt khi sắp tới nơi.', 'When a strong acid and a strong base have almost used each other up, a single drop changes the pH a lot. That is why people in a lab go drop by drop near the end.'] },
        reactivity: { title: ['Bọt khí cho biết kim loại nào mạnh hơn', 'Bubbles show which metal is stronger'], text: ['Trong cùng một loại acid loãng, kim loại hoạt động mạnh hơn đẩy hydrogen ra nhanh hơn nên sủi bọt nhiều hơn. Kim loại đứng sau hydrogen trong dãy hoạt động thì không sủi bọt.', 'In the same dilute acid, a more reactive metal pushes hydrogen out faster, so it bubbles more. A metal that stands after hydrogen in the reactivity series makes no bubbles.'] },
    };
    /** 'mol-h2o', 'rea-fes': ids travel in lower case. */
    function idOf(kind, id) { return kind + '-' + id.toLowerCase(); }
    var found = {};
    L.MOLECULES.forEach(function (m) { found[idOf('mol', m.id)] = { title: X.MOLECULES[m.id].name, formula: m.id, text: X.MOLECULES[m.id].fact }; });
    L.REACTIONS.forEach(function (r) {
        var x = X.REACTIONS[r.id], side = function (l) { return l.map(function (t) { return (t[1] > 1 ? t[1] : '') + t[0]; }).join(' + '); };
        var n = found[idOf('rea', r.id)] = { title: x.name, formula: side(r.l) + ' → ' + side(r.r), text: [0, 1].map(function (i) { return x.see[i] + ' ' + x.fact[i]; }) };
        if (!x.safe) n.care = [0, 1].map(function (i) { return X.RISK[r.id][i] + ' ' + X.ADULT[i]; });
    });
    var api = { tips: tips, found: found, idOf: idOf };
    if (node) module.exports = api; else root.GameNotes = api;
})(this);
