/** Đoàn Tàu Thời Gian · words of the screens, [Vietnamese, English]. */
(function (root) {
    'use strict';
    var X = {
        TITLE: ['Đoàn Tàu Thời Gian', 'Time Train'],
        SUB: ['Xếp các toa theo đúng thứ tự thời gian', 'Put the wagons in order of time'],
        ROUTES: { sci: ['Phát minh', 'Inventions'], world: ['Thế giới', 'The world'], vn: ['Việt Nam', 'Viet Nam'] },
        STATIONS: {
            sci: [['Ga Đôi Cánh', 'Wings Station'], ['Ga Kính Thiên Văn', 'Telescope Station'], ['Ga Than Hồng', 'Ember Station'], ['Ga Nguyên Tố', 'Element Station'], ['Ga Tia Sáng', 'Ray Station'], ['Ga Dòng Điện', 'Current Station']],
            world: [['Ga Tháp Sắt', 'Iron Tower Station'], ['Ga Cánh Buồm', 'Sail Station'], ['Ga Ngọn Đuốc', 'Torch Station'], ['Ga Con Dấu', 'Seal Station'], ['Ga Đỉnh Tuyết', 'Snow Peak Station'], ['Ga Lá Phiếu', 'Ballot Station']],
            vn: [['Ga Thăng Long', 'Thăng Long Station'], ['Ga Sông Hồng', 'Red River Station'], ['Ga Lam Sơn', 'Lam Sơn Station'], ['Ga Bia Đá', 'Stone Stele Station'], ['Ga Bạch Đằng', 'Bạch Đằng Station'], ['Ga Thống Nhất', 'Reunification Station']],
        },
        /** The picture on each station's card. */
        SIGNS: { sci: ['airplane', 'black-hole', 'first-railway', 'periodic-table', 'x-ray', 'telephone'], world: ['eiffel-tower', 'columbus', 'modern-olympics', 'magna-carta', 'everest', 'women-vote'], vn: ['thang-long', 'long-bien-bridge', 'le-loi', 'doctoral-steles', 'bach-dang-938', 'reunification'] },
        DAY: ['Chuyến hôm nay', 'Trip of the day'], DAY_SUB: ['Mọi người chung đề', 'Same wagons for everyone'],
        LONG: ['Đường dài', 'Long haul'], LONG_SUB: ['3 đèn, đi thật xa', '3 lamps, go far'],
        TWO: ['Hai người', 'Two players'], TWO_SUB: ['Thay lượt, một máy', 'Turns, one device'],
        BOOK: ['Sổ thời gian', 'Time notebook'],
        HOW: ['Kéo toa vào chỗ của nó, hoặc chạm dấu +', 'Drag the wagon to its place, or tap a +'],
        WAYS: ['Bên trái là xưa hơn, bên phải là gần đây hơn', 'Older on the left, newer on the right'],
        GOOD: [['Đúng chỗ!', 'Right place!'], ['Chuẩn!', 'Spot on!'], ['Khớp rồi!', 'It fits!'], ['Hay lắm!', 'Lovely!']],
        EARLY: ['Muộn hơn chút nữa', 'A little later'], LATE: ['Sớm hơn chút nữa', 'A little earlier'],
        STAYS: ['Tàu đầy, chạy tới ga mới', 'Full train, on to the next station'],
        SAY: { perfect: ['Không lệch toa nào. Chip kéo còi chào bạn!', 'Not one wagon out of place. Chip sounds the whistle for you!'], good: ['Tàu tới ga rồi. Mấy toa lệch đã ghi trong sổ, xem lại lúc nào cũng được.', 'We made it. The wagons that slipped are in your notebook whenever you like.'], record: ['Chuyến xa nhất của bạn từ trước tới giờ!', 'Your longest trip so far!'], long: ['Đi được một đoạn dài đấy. Nghỉ chân ở ga này nhé.', 'That was a long way. Let us rest at this station.'], two: ['Hai bác tài phối hợp thế này thì tàu nào cũng tới ga.', 'With two drivers like you, any train gets there.'] },
        TURN: [['Lượt bạn Cam', 'Orange’s turn'], ['Lượt bạn Xanh', 'Blue’s turn']],
        /** What Chip says after a second slip of a kind: a question to think with, never the answer. */
        HINTS: {
            'before-christ': ['Có toa ghi TCN kìa. Trước Công nguyên thì số lớn là xưa hơn hay gần hơn nhỉ?', 'There is a BC year on the train. Before year 1, is a bigger number older or newer?'],
            'needs-first': ['Thử hỏi: thứ này cần có gì trước đã? Điện, kính hay máy hơi nước?', 'Ask yourself: what had to exist before this one? Electricity, lenses, steam?'],
            'materials': ['Nhìn bức tranh xem: bằng đá, bằng gỗ hay bằng sắt thép?', 'Look at the picture: is it stone, wood, or iron and steel?'],
            'century': ['Việc này ở thế kỷ nào nhỉ? Đoán thế kỷ trước, rồi mới so từng năm.', 'Which century could this be? Guess that first, then compare the years.'],
            'sure-first': ['Tìm một toa mình chắc chắn. Toa mới có trước hay sau toa đó?', 'Find one wagon you are sure about. Is the new one before or after it?'],
        },
    };
    if (typeof module !== 'undefined' && module.exports) module.exports = X; else root.TrainText = X;
})(this);
