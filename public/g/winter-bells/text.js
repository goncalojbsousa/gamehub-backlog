/** Winter Bells · every word, Vietnamese then English (sources: docs/nghiep-vu/105b-winter-bells-sources.md). */
(function (root) {
    'use strict';
    var X = {
        TITLE: ['Chip Rung Chuông Đêm Đông', 'Chip Rings the Winter Bells'],
        HELLO: ['Mỗi tiếng chuông đúng nhịp thắp sáng một ô cửa trong phố.', 'Every bell rung on the beat lights a window in the town.'],
        SONGS: {
            star: { name: ['Ngôi sao nhỏ', 'Little Star'], old: ['Giai điệu Pháp, in lần đầu năm 1761', 'French tune, first printed in 1761'], fact: ['Giai điệu này là một bài hát Pháp, in lần đầu năm 1761. Sau này Mozart viết mười hai khúc biến tấu từ nó, còn trẻ em khắp nơi hát nó thành bài về ngôi sao nhỏ.', 'This tune is a French song first printed in 1761. Later Mozart wrote twelve variations on it, and children everywhere sing it as a song about a little star.'] },
            joy: { name: ['Khúc ca niềm vui', 'Ode to Joy'], old: ['Beethoven, 1824', 'Beethoven, 1824'], fact: ['Beethoven viết giai điệu này cho chương cuối bản giao hưởng số 9, hoàn thành năm 1824. Bạn chỉ cần sáu quả chuông để rung nó.', 'Beethoven wrote this tune for the last movement of his Ninth Symphony, finished in 1824. Six bells are enough to ring it.'] },
            fir: { name: ['Cây thông xanh', 'O Tannenbaum'], old: ['Dân ca Đức', 'German folk tune'], fact: ['Đây là một điệu dân ca Đức, ban đầu không nói gì về mùa đông hay ngày lễ. Bài đi theo nhịp ba: một mạnh, hai nhẹ.', 'This is a German folk tune that at first had nothing to do with any holiday. It moves in threes: one strong beat, two light ones.'] },
            sleigh: { name: ['Xe trượt tuyết', 'Jingle Bells'], old: ['James Lord Pierpont, 1857', 'James Lord Pierpont, 1857'], fact: ['Bài này in năm 1857 với tên "The One Horse Open Sleigh", nghĩa là chiếc xe trượt tuyết một ngựa kéo. Trong game có nửa đầu đoạn kể và cả điệp khúc.', 'It was printed in 1857 as "The One Horse Open Sleigh". Here you ring half of the verse and the whole chorus.'] },
            halls: { name: ['Trang hoàng nhà cửa', 'Deck the Halls'], old: ['Điệu Xứ Wales cổ', 'Old Welsh tune'], fact: ['Giai điệu Xứ Wales này thuộc về một bài hát mùa đông cổ tên là "Nos Galan". Game rút gọn đoạn giữa cho vừa bảy quả chuông.', 'This Welsh tune belongs to an old winter song called "Nos Galan". The middle part is shortened here to fit seven bells.'] },
            syne: { name: ['Ngày xưa thân ái', 'Auld Lang Syne'], old: ['Dân ca Scotland, 1799', 'Scottish tune, 1799'], fact: ['Ở nhiều nước, người ta hát bài Scotland này lúc nửa đêm giao thừa để chào năm cũ. Giai điệu quen thuộc ngày nay được in kèm lời vào năm 1799.', 'In many countries people sing this Scottish song at midnight on New Year’s Eve to say goodbye to the old year. The tune known today was printed with the words in 1799.'] },
        },
        NOTES: { 0: ['Đô', 'C'], 2: ['Rê', 'D'], 4: ['Mi', 'E'], 5: ['Fa', 'F'], 7: ['Sol', 'G'], 9: ['La', 'A'], 10: ['Si♭', 'B♭'], 11: ['Si', 'B'] },
        LEVELS: { easy: ['Dễ', 'Easy'], medium: ['Vừa', 'Medium'], hard: ['Khó', 'Hard'] },
        LEVEL_SAYS: { easy: ['Chậm, cả nhà đỡ những nốt nhanh', 'Slow, the family plays the quick notes'], medium: ['Rung trọn giai điệu', 'Ring the whole tune'], hard: ['Nhanh hơn, có chỗ rung hai chuông một lúc', 'Faster, sometimes two bells at once'] },
        ONE: ['Một mình', 'Alone'], TWO: ['Hai người', 'Two players'], PLAY: ['Chơi', 'Play'], AGAIN: ['Chơi lại', 'Play again'], NEXT: ['Bài tiếp theo', 'Next song'], HOME: ['Chọn bài', 'Songs'], GO_ON: ['Chơi tiếp', 'Go on'], STOP: ['Kết thúc bài', 'End the song'], PAUSED: ['Tạm dừng', 'Paused'], CLOSE: ['Đóng', 'Close'], PAUSE: ['Tạm dừng', 'Pause'], BOOK: ['Sổ chuông', 'Bell notebook'],
        CHIP: ['Chip', 'Chip'], DAU: ['Em Đậu', 'Đậu'],
        HOW: ['Vòng sáng khép vừa quả chuông thì chạm.', 'Tap when the ring of light closes on the bell.'], HOW_KEYS: ['Vòng sáng khép vừa quả chuông thì bấm phím ghi dưới chuông.', 'When the ring of light closes on a bell, press the key under it.'],
        HOW_TWO: ['Chuông có dải sáng nối nhau: hai người rung cùng lúc nhé!', 'Bells joined by a ribbon of light: ring them together!'],
        TWO_SAYS: ['Chip giữ nửa trái, Em Đậu giữ nửa phải. Nốt dài phải có cả hai tiếng chuông.', 'Chip has the left half, Đậu the right half. A long note needs both bells.'],
        NEAR: ['Đúng nhịp!', 'On the beat!'], FAR: ['Gần đúng', 'Close'], BOTH: ['Cùng nhau!', 'Together!'], CHAIN: ['chuỗi', 'in a row'], READY: ['Chuẩn bị nhé', 'Get ready'],
        DONE: [['Cả phố chưa sáng, mình rung lại nhé', 'The town is still dark, shall we try again?'], ['Phố đã lên đèn!', 'The lights are coming on!'], ['Phố sáng rực rồi!', 'The town is glowing!'], ['Cả phố bừng sáng!', 'Every window is shining!']],
        RUNG: ['chuông rung được', 'bells rung'], ON_BEAT: ['đúng nhịp', 'on the beat'], ROW: ['chuỗi dài nhất', 'longest run'], PAIRS: ['lần cùng nhau', 'rung together'], TEAM: ['Điểm của cả đội, không vào bảng xếp hạng', 'Team points, not sent to the board'], SCORE: ['Điểm lượt này', 'Your score'],
        KEEP: ['Sao cao nhất của từng bài được giữ trên máy này.', 'Your best stars for each song are kept on this device.'],
        BOOK_PAGES: [
            { head: ['Vì sao chuông to kêu trầm?', 'Why do big bells sound low?'], text: ['Thành chuông rung qua lại khi bị gõ. Với những quả chuông cùng kiểu, quả to rung chậm hơn nên tiếng trầm hơn. Trong game, chuông nốt thấp cũng được vẽ to hơn.', 'The wall of a bell shakes to and fro when it is struck. Among bells of the same shape a bigger one shakes more slowly, so it sounds lower. In this game the low bells are drawn bigger too.'] },
            { head: ['Chuông làm bằng gì?', 'What are bells made of?'], text: ['Thường là đồng thanh có nhiều thiếc: khoảng 4 phần đồng, 1 phần thiếc. Nhiều thiếc làm kim loại cứng hơn và chuông ngân lâu hơn.', 'Mostly bronze with a lot of tin: about 4 parts copper to 1 part tin. The extra tin makes the metal stiffer and the bell rings for longer.'] },
            { head: ['Một dàn chuông tay cần cả nhóm', 'Handbells need a whole team'], text: ['Trong dàn chuông tay thật, mỗi người chỉ giữ vài quả chuông. Không ai chơi được cả bài một mình: phải nghe nhau và rung đúng lượt.', 'In a real handbell team each person holds only a few bells. Nobody can play the tune alone: you listen to each other and ring in turn.'] },
        ],
    };
    if (typeof module === 'object' && module.exports) module.exports = X; else root.WinterText = X;
})(this);
