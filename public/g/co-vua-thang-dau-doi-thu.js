/*
 * Cờ vua Thang Đấu: tám đối thủ máy. Viết mới cho Game9K (docs/nghiep-vu/40-co-vua-thang-dau.md).
 * Tên, tính cách, lời thoại và sách khai cuộc đều tự viết; nhân vật hư cấu, không phải người thật.
 *
 * ai: hồ sơ cho Chess.bestMove (co-vua-core.js): depth, quiet, noise (điểm cờ), ms,
 *     wild (xác suất đi bừa), killers, style (hệ số tính cách, xem styleScore).
 * book: các dòng nước từ thế đầu (trắng là người chơi, đen là máy); máy đi theo sách khi gặp đúng thế.
 * face: thông số để vẽ chân dung SVG (co-vua-thang-dau.js).
 * Elo chỉ là ước lượng độ mạnh để người chơi so sánh, không đo trên hệ xếp hạng nào.
 */
(function (root) {
    'use strict';
    var OPPONENTS = [
        {
            id: 'be-su', name: 'Bé Su', en: 'Little Su', elo: 600,
            role: ['Học sinh lớp 4, mới học cờ hè này', 'Fourth grader, learned chess this summer'],
            style: ['Ham đưa hậu ra sớm, hay quên giữ quân', 'Brings the queen out early, forgets to guard pieces'],
            face: { bg: '#f2c46d', skin: '#f3c9a4', hair: '#2b1b14', cut: 'pigtails', bow: '#e0605e' },
            ai: { depth: 1, quiet: false, noise: 130, ms: 250, wild: 0.12, style: { queen: 35 } },
            book: ['e2e4 e7e5 g1f3 d8f6', 'e2e4 e7e5 f1c4 d8h4', 'e2e4 e7e5 b1c3 d8h4', 'd2d4 d7d5 c2c4 d8d6', 'd2d4 d7d5 g1f3 d8d6', 'g1f3 e7e5', 'c2c4 e7e5'],
            say: {
                hi: ['Chơi với em nha! Em mới thuộc cách đi con mã thôi.', "Play with me! I only just learned how the knight moves."],
                take: ['Ăn rồi nè!', 'Got one!'],
                lost: ['Ơ, quân em đâu mất rồi?', 'Hey, where did my piece go?'],
                check: ['Chiếu! Em nói đúng chưa?', 'Check! Did I say it right?'],
                win: ['Em thắng thật hả? Để em kể mẹ nghe!', "I really won? I'm telling Mum!"],
                lose: ['Anh chị giỏi quá. Ván sau em cẩn thận hơn.', "You're so good. I'll be more careful next time."],
                draw: ['Hoà là hai người cùng giỏi đúng không?', 'A draw means we are both good, right?'],
            },
        },
        {
            id: 'chu-tu', name: 'Chú Tư', en: 'Uncle Tu', elo: 800,
            role: ['Chạy xe ôm đầu hẻm, đánh cờ lúc chờ khách', 'Motorbike taxi driver, plays between rides'],
            style: ['Đánh nhanh, thấy quân là ăn liền', 'Plays fast and takes anything in sight'],
            face: { bg: '#7fb08a', skin: '#c98d62', hair: '#1f1712', cut: 'cap', cap: '#2f6f9f', stubble: true },
            ai: { depth: 2, quiet: false, noise: 70, ms: 350, style: { grab: 45 } },
            book: ['e2e4 d7d5 e4d5 d8d5', 'd2d4 e7e5', 'c2c4 e7e5', 'g1f3 d7d5', 'e2e4 d7d5 b1c3 d5e4'],
            say: {
                hi: ['Lẹ lẹ nha, lát chú còn chạy cuốc khách.', "Let's be quick, I've got a ride soon."],
                take: ['Có quân là chú hốt!', "If it's there, I take it!"],
                lost: ['Trời đất, mất con này uổng ghê.', 'Oh no, that one hurt.'],
                check: ['Chiếu nè, né lẹ đi!', 'Check! Move it!'],
                win: ['Hên thôi, hên thôi. Làm ván nữa không?', 'Just lucky. Another one?'],
                lose: ['Giỏi! Chú phục. Lần sau chú bớt ham ăn.', "Nice! Next time I'll be less greedy."],
                draw: ['Huề vốn, vậy cũng được.', 'Even. Fair enough.'],
            },
        },
        {
            id: 'co-lan', name: 'Cô Lan', en: 'Ms Lan', elo: 1000,
            role: ['Cô thủ thư trường làng, kiên nhẫn từng nước', 'Village school librarian, patient with every move'],
            style: ['Phòng thủ chặt, ưa khai cuộc kín, nhập thành sớm', 'Solid defence, closed openings, castles early'],
            face: { bg: '#9db4d6', skin: '#f0c7a2', hair: '#3a2a22', cut: 'bun', glasses: true },
            ai: { depth: 2, quiet: true, noise: 50, ms: 500, style: { shelter: 9 } },
            book: ['e2e4 c7c6 d2d4 d7d5', 'e2e4 c7c6 g1f3 d7d5', 'd2d4 d7d5 c2c4 c7c6', 'd2d4 d7d5 g1f3 g8f6', 'g1f3 d7d5', 'c2c4 c7c6'],
            say: {
                hi: ['Từ từ thôi con, cờ cũng như sách, đọc kỹ mới hiểu.', 'Take your time. Chess is like a book: read it slowly.'],
                take: ['Cô xin quân này nhé.', "I'll take this one, thank you."],
                lost: ['Ừ, cô sơ ý chỗ đó.', 'Yes, I was careless there.'],
                check: ['Cẩn thận vua kìa con.', 'Mind your king, dear.'],
                win: ['Thủ vững thì thắng thôi con.', 'A firm defence wins in the end.'],
                lose: ['Con đánh hay lắm. Cô phải đọc thêm sách cờ.', 'Well played. I need to read more chess books.'],
                draw: ['Hoà cũng là một kết quả đẹp.', 'A draw is a fine result too.'],
            },
        },
        {
            id: 'anh-khoa', name: 'Anh Khoa', en: 'Khoa', elo: 1200,
            role: ['Sinh viên năm ba ngành kỹ thuật', 'Third-year engineering student'],
            style: ['Thích đổi quân cho bàn cờ thưa, tính tàn cuộc', 'Loves trades, steers for the endgame'],
            face: { bg: '#e39b6a', skin: '#e9b88f', hair: '#141010', cut: 'side', glasses: true, hoodie: '#3d5a80' },
            ai: { depth: 3, quiet: true, noise: 32, ms: 650, killers: true, style: { trade: 6 } },
            book: ['e2e4 e7e6 d2d4 d7d5 e4d5 e6d5', 'e2e4 e7e6 d2d4 d7d5 b1c3 d5e4', 'd2d4 d7d5 c2c4 d5c4', 'd2d4 d7d5 g1f3 g8f6 c2c4 d5c4', 'c2c4 e7e5 b1c3 g8f6', 'g1f3 d7d5 d2d4 g8f6'],
            say: {
                hi: ['Đổi hết quân ra rồi tính tàn cuộc cho gọn nhé.', "Let's trade everything and solve the endgame."],
                take: ['Đổi quân, bàn thoáng hẳn.', 'Trade done, much cleaner.'],
                lost: ['Hmm, phép tính của mình sai một bước.', 'Hmm, my calculation was one move off.'],
                check: ['Chiếu. Tính xem có đường thoát không?', 'Check. Any way out?'],
                win: ['Tàn cuộc đúng như mình tính.', 'The endgame went as calculated.'],
                lose: ['Hay đấy, mình phải tính lại.', 'Nice one. Back to the drawing board.'],
                draw: ['Hoà là hợp lý, cân bằng tuyệt đối.', 'A draw. Perfect balance.'],
            },
        },
        {
            id: 'ba-nam', name: 'Bà Năm', en: 'Granny Nam', elo: 1400,
            role: ['Bán tạp hoá đầu chợ, đánh cờ năm chục năm', 'Runs the corner shop, fifty years of chess'],
            style: ['Đẩy tốt lấn đất, bóp nghẹt từ từ', 'Pushes pawns to grab space, squeezes slowly'],
            face: { bg: '#c9a0dc', skin: '#e6b48f', hair: '#d9d4cc', cut: 'grey-bun', scarf: '#b5523b', wrinkles: true },
            ai: { depth: 3, quiet: true, noise: 20, ms: 800, killers: true, style: { pawns: 7 } },
            book: ['e2e4 e7e6 d2d4 d7d5 e4e5 c7c5', 'e2e4 e7e6 d2d4 d7d5 b1c3 c7c5', 'e2e4 c7c5 g1f3 e7e6', 'd2d4 e7e6 c2c4 f7f5', 'd2d4 d7d5 c2c4 e7e6', 'g1f3 c7c5', 'c2c4 c7c5'],
            say: {
                hi: ['Bà già rồi, nhưng tốt của bà còn đi xa lắm.', "I'm old, but my pawns still go far."],
                take: ['Bà lấy nhé, đừng giận.', "I'll take that, don't be cross."],
                lost: ['Ối giời, bà quáng gà.', "Oh dear, my eyes aren't what they were."],
                check: ['Chiếu tướng! À, chiếu vua chứ.', 'Check! The king, I mean.'],
                win: ['Tốt lên tới nơi là thành hậu, cháu nhớ nhé.', 'A pawn that walks far becomes a queen. Remember.'],
                lose: ['Cháu giỏi hơn bà hồi trẻ đấy.', 'You play better than I did when I was young.'],
                draw: ['Hoà cho vui cửa vui nhà.', 'A draw keeps everyone happy.'],
            },
        },
        {
            id: 'thay-minh', name: 'Thầy Minh', en: 'Teacher Minh', elo: 1600,
            role: ['Thầy giáo toán về hưu, mở lớp cờ cho trẻ', 'Retired maths teacher, runs a kids chess class'],
            style: ['Khai cuộc bài bản: ra quân, nhập thành, giành trung tâm', 'Textbook openings: develop, castle, take the centre'],
            face: { bg: '#8ecdb5', skin: '#eab993', hair: '#8a8580', cut: 'bald', glasses: true, mustache: true },
            ai: { depth: 4, quiet: true, noise: 10, ms: 1200, killers: true, style: { develop: 12, shelter: 4 } },
            book: [
                'e2e4 e7e5 g1f3 b8c6 f1b5 a7a6 b5a4 g8f6 e1g1 f8e7',
                'e2e4 e7e5 g1f3 b8c6 f1c4 f8c5 c2c3 g8f6 d2d3 d7d6',
                'e2e4 e7e5 g1f3 b8c6 d2d4 e5d4 f3d4 g8f6 b1c3 f8b4',
                'e2e4 e7e5 b1c3 g8f6 g1f3 b8c6',
                'd2d4 d7d5 c2c4 e7e6 b1c3 g8f6 c1g5 f8e7 e2e3 e8g8',
                'd2d4 g8f6 c2c4 e7e6 g1f3 d7d5 b1c3 f8e7',
                'c2c4 e7e5 b1c3 g8f6 g1f3 b8c6',
                'g1f3 d7d5 d2d4 g8f6 c2c4 e7e6',
            ],
            say: {
                hi: ['Nguyên tắc đầu tiên: ra quân nhẹ trước, nhập thành sớm.', 'Rule one: develop the minor pieces, castle early.'],
                take: ['Quân không ai giữ thì phải trả giá.', 'An unguarded piece has a price.'],
                lost: ['Thầy đi sai nguyên tắc rồi.', 'I broke my own rule there.'],
                check: ['Chiếu. Em có ba cách thoát, chọn cách nào?', 'Check. Three ways out: which one?'],
                win: ['Thua là để học. Xem lại bảng ghi nước nhé.', 'Losing is learning. Look back at the move list.'],
                lose: ['Rất tốt! Em đã vượt bài của thầy.', "Very good! You've passed my lesson."],
                draw: ['Một ván hoà có nhiều điều để học.', 'A draw has much to teach.'],
            },
        },
        {
            id: 'chi-vy', name: 'Chị Vy', en: 'Vy', elo: 1800,
            role: ['Kỳ thủ câu lạc bộ quận, đội trưởng đội cờ', 'District club player, team captain'],
            style: ['Tấn công vua dồn dập, chịu thí quân', 'Storms the king, happy to sacrifice'],
            face: { bg: '#e07a6a', skin: '#f1c39e', hair: '#5b2a1a', cut: 'ponytail', earring: '#f2c14e' },
            ai: { depth: 5, quiet: true, noise: 4, ms: 1800, killers: true, style: { attack: 6, develop: 4 } },
            book: [
                'e2e4 c7c5 g1f3 d7d6 d2d4 c5d4 f3d4 g8f6 b1c3 g7g6',
                'e2e4 c7c5 g1f3 b8c6 d2d4 c5d4 f3d4 g8f6',
                'e2e4 c7c5 b1c3 b8c6 g2g3 g7g6',
                'd2d4 g8f6 c2c4 g7g6 b1c3 f8g7 e2e4 d7d6',
                'd2d4 g8f6 g1f3 g7g6',
                'c2c4 g8f6 b1c3 g7g6',
                'g1f3 g8f6 c2c4 g7g6',
            ],
            say: {
                hi: ['Chị không thích hoà. Vào thẳng vua luôn nhé.', "I don't do draws. Straight for the king."],
                take: ['Mở đường rồi!', 'Line opened!'],
                lost: ['Thí đấy, không phải mất đâu.', "That's a sacrifice, not a loss."],
                check: ['Chiếu! Vua em đang lộ quá.', 'Check! Your king is wide open.'],
                win: ['Tấn công là phòng thủ tốt nhất.', 'Attack is the best defence.'],
                lose: ['Chị tấn công hơi vội. Em giữ vua giỏi lắm.', 'I rushed it. Great defence.'],
                draw: ['Hoà à? Ván sau chị đánh gắt hơn.', "A draw? Next time I'll go harder."],
            },
        },
        {
            id: 'ong-duc', name: 'Ông Đức', en: 'Grandpa Duc', elo: 2000,
            role: ['Cao thủ quán cà phê cóc, chưa ai trong xóm thắng nổi', 'Street-café master nobody on the block has beaten'],
            style: ['Toàn diện, tính sâu, ít sơ hở', 'All-round, calculates deep, rarely slips'],
            face: { bg: '#6d7fa8', skin: '#dfae86', hair: '#efece6', cut: 'swept', beard: true, glasses: true },
            ai: { depth: 7, quiet: true, noise: 0, ms: 2500, killers: true, style: { shelter: 3, develop: 4 } },
            book: [
                'e2e4 e7e5 g1f3 b8c6 f1b5 g8f6 e1g1 f6e4',
                'e2e4 c7c5 g1f3 d7d6 d2d4 c5d4 f3d4 g8f6 b1c3 a7a6',
                'e2e4 e7e6 d2d4 d7d5 b1c3 g8f6',
                'e2e4 c7c6 d2d4 d7d5 b1c3 d5e4 c3e4 c8f5',
                'd2d4 g8f6 c2c4 e7e6 b1c3 f8b4',
                'd2d4 d7d5 c2c4 e7e6 b1c3 g8f6 g1f3 c7c6',
                'c2c4 e7e5 g2g3 g8f6',
                'g1f3 g8f6 c2c4 e7e6',
            ],
            say: {
                hi: ['Ngồi đi cháu. Ly cà phê này đánh xong mới nguội.', 'Sit down. This coffee will be cold before we finish.'],
                take: ['Cảm ơn cháu.', 'Thank you.'],
                lost: ['Hừm. Cháu thấy được nước đó à.', 'Hmm. You saw that one.'],
                check: ['Chiếu.', 'Check.'],
                win: ['Cờ không có đường tắt, cháu ạ. Mai lại ngồi.', 'No shortcuts in chess. Come back tomorrow.'],
                lose: ['Ba mươi năm rồi ông mới thua ở quán này. Giỏi lắm!', 'First loss at this café in thirty years. Well done!'],
                draw: ['Hoà với ông là giỏi rồi đấy.', 'A draw against me is a fine result.'],
            },
        },
    ];

    var api = { OPPONENTS: OPPONENTS };
    if (typeof module === 'object' && module.exports) module.exports = api;
    else root.LADDER = api;
})(this);
