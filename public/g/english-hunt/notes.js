/**
 * Chip Tìm Đồ Bằng Tiếng Anh · pages of the study notebook, [Vietnamese, English] (docs/nghiep-vu/101-chip-goi-y-va-so-tay-hoc-tap.md).
 * tips: what Chip explains when a player is stuck. found: the words of half a picture, once all of them were found.
 * After a change here or in scenes.js run `node --import tsx tools/learn/build-notes.mts`.
 */
(function (root) {
    'use strict';
    var node = typeof module !== 'undefined' && module.exports, D = node ? require('./scenes.js') : root.HuntScenes, C = node ? require('./core.js') : root.HuntCore;
    var tips = {
        'listen-again': { title: ['Nghe lại thật chậm', 'Listen once more'], text: ['Chạm vào chiếc loa để nghe lại bao nhiêu lần cũng được. Để ý âm đầu và âm cuối của từ: cup và cat bắt đầu giống nhau, nhưng kết thúc khác nhau.', 'Tap the speaker to listen as often as you like. Notice the first and the last sound: cup and cat start the same way but end differently.'] },
        'word-before': { title: ['Từ tả đứng trước tên đồ vật', 'The describing word comes first'], text: ['Tiếng Việt nói "cái cốc đỏ", tiếng Anh nói "a red cup": từ chỉ màu, cỡ hay tính chất đứng trước tên đồ vật.', 'English puts the word for colour, size or kind before the thing: "a red cup", "a small bowl", "dirty shoes".'] },
        'more-than-one': { title: ['Nhiều hơn một thì thường thêm s', 'More than one usually adds s'], text: ['One carrot là một củ, three carrots là ba củ. Khi có từ hai cái trở lên, phần lớn tên đồ vật thêm s hoặc es ở cuối.', 'One carrot, three carrots. For two or more things, most names add s or es at the end.'] },
        'on-in-under': { title: ['On, in, under', 'On, in, under'], text: ['On: ở trên và chạm vào mặt đồ vật. In: ở bên trong. Under: ở bên dưới. Ví dụ: on the table, in the box, under the bed.', 'On: touching the top of something. In: inside it. Under: below it. For example: on the table, in the box, under the bed.'] },
        'next-between-front': { title: ['Next to, between, in front of', 'Next to, between, in front of'], text: ['Next to: ở ngay bên cạnh. Between: ở giữa hai thứ. In front of: ở phía trước. Tìm vật được nhắc cuối câu trước, rồi nhìn quanh nó.', 'Next to: right beside. Between: with one thing on each side. In front of: before it. Find the thing at the end of the sentence first, then look around it.'] },
        'it-and-they': { title: ['It là một, they là nhiều', 'It is one, they are many'], text: ['It chỉ một con vật hay đồ vật. They và them chỉ từ hai trở lên, và cả những thứ đi thành đôi như scissors, sunglasses.', 'It means one animal or thing. They and them mean two or more, and also things that come in pairs, such as scissors and sunglasses.'] },
    };
    var found = {};
    D.SCENES.forEach(function (s) {
        C.halves(s).forEach(function (list, i) {
            var line = function (vi) { return list.map(function (w) { var x = D.WORDS[w]; return x[0] + ' ' + x[1] + (vi ? ' ' + x[2] : ''); }).join(' · '); };
            found['words-' + s.id + '-' + (i + 1)] = { title: ['Từ tiếng Anh: ' + s.name[0] + ', phần ' + (i + 1), 'English words: ' + s.name[1] + ', part ' + (i + 1)], text: [line(true), line(false)] };
        });
    });
    /** The page that helps with a task, chosen by its words. */
    function tipFor(t) {
        if (t.kind === 'words') return 'listen-again';
        if (t.kind === 'phrases') return /^(one|two|three|four|five) /.test(t.text) ? 'more-than-one' : 'word-before';
        return /next to|between|in front of/.test(t.text) ? 'next-between-front' : /^Find .* (on|in|under) /.test(t.text) ? 'on-in-under' : 'it-and-they';
    }
    var api = { tips: tips, found: found, tipFor: tipFor };
    if (node) module.exports = api; else root.GameNotes = api;
})(this);
