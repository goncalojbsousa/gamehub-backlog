/** Notebook of the game and the shared study notebook (docs/nghiep-vu/101-chip-goi-y-va-so-tay-hoc-tap.md). After a change: node --import tsx tools/learn/build-notes.mts */
(function (root) {
    'use strict';
    var D = typeof module === 'object' && module.exports ? require('./generations.js') : root.FamilyGens;
    var found = {};
    D.GENS.forEach(function (g) {
        if (!g.n) return;
        var day = g.day ? ' (' + g.day.join(', ') + ')' : '', at = (g.n > 0 ? '+' : '−') + Math.abs(g.n);
        found[D.id(g.n)] = { title: [g.hv + ' ' + g.han + day + ', đời ' + at, g.hv + ' ' + g.han + day + ', step ' + at], text: g.say };
    });
    var notes = {
        tips: {
            'count-up': { title: ['Đếm lên từng bậc', 'Count up step by step'], text: ['Từ ba bậc trở lên có thứ tự: tằng, cao, thiên, liệt, thái, viễn, tị. Bắt đầu từ tên nhớ chắc nhất rồi đếm tiếp.', 'From three steps up the order is: tằng, cao, thiên, liệt, thái, viễn, tị. Start from the name you know best and count on.'] },
            'count-down': { title: ['Đếm xuống từng bậc', 'Count down step by step'], text: ['Từ ba bậc trở xuống có thứ tự: tằng, huyền, lai, côn, nhưng, vân, nhĩ. Ngày thường ta nói con, cháu, chắt, chút, chít.', 'From three steps down the order is: tằng, huyền, lai, côn, nhưng, vân, nhĩ. The everyday words are con, cháu, chắt, chút, chít.'] },
            'above-or-below': { title: ['Tổ ở trên, tôn ở dưới', 'Tổ is above, tôn is below'], text: ['Tên có chữ "tổ" là đời phía trên. Tên có chữ "tôn" là đời phía dưới. Vì vậy tằng tổ và tằng tôn cách bạn bằng nhau, mỗi tên một phía.', 'Names with "tổ" are above you and names with "tôn" are below. So tằng tổ and tằng tôn are equally far from you, one on each side.'] },
            'walk-the-tree': { title: ['Đi từng bậc trên cây', 'Walk along the tree'], text: ['"Cha mẹ của" là lên một bậc, "con của" là xuống một bậc, "ông bà của" là lên hai bậc.', '"Parents of" is one step up, "children of" is one step down, "grandparents of" is two steps up.'] },
        },
        found: found,
    };
    if (typeof module === 'object' && module.exports) module.exports = notes; else root.GameNotes = notes;
})(typeof self === 'object' ? self : this);
