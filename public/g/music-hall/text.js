/** Chip Hoà Nhạc · words, [Vietnamese, English]. What the notebook says is in notes.js, with its sources in docs/nghiep-vu/107b-nguon-chip-hoa-nhac.md. */
(function (root) {
    'use strict';
    var X = {
        TITLE: ['Chip Hoà Nhạc', 'Chip’s Music Hall'],
        LINE: ['Chạm đúng nhịp, cùng Chip chơi bảy bài dân ca trên nhạc cụ Việt Nam.', 'Tap in time and play seven folk songs with Chip on Vietnamese instruments.'],
        NAME: {
            drum: ['Trống cơm', 'Rice drum'], trung: ['Đàn T’rưng', 'T’rưng'], flute: ['Sáo trúc', 'Bamboo flute'], zither: ['Đàn tranh', 'Đàn tranh zither'],
            moon: ['Đàn nguyệt', 'Moon lute'], gourd: ['Đàn bầu', 'Đàn bầu'], band: ['Cả ban nhạc', 'The whole band'],
        },
        HOW: {
            drum: ['Mặt trống bên trái trầm, bên phải cao. Vòng sáng tới đâu, vỗ tới đó.', 'The left head is low, the right one high. Tap when a note reaches its ring.'],
            trung: ['Ống tre dài bên trái kêu trầm, ống ngắn bên phải kêu cao.', 'Long tubes on the left sound low, short ones on the right sound high.'],
            flute: ['Nốt có đuôi dài: chạm rồi giữ tay tới hết đuôi.', 'A note with a tail: touch it and hold on until the tail is gone.'],
            zither: ['Bốn dây rồi đấy. Dây trầm bên trái, dây cao bên phải.', 'Four strings now. Low on the left, high on the right.'],
            moon: ['Bài này hay nhấn vào giữa phách. Nghe trống mà theo nhé.', 'This tune likes to lean between the beats. Follow the drum.'],
            gourd: ['Một dây mà hát được. Giữ tay để tiếng đàn ngân và lượn.', 'One string that sings. Hold on and the sound rings and slides.'],
            band: ['Mỗi câu một nhạc cụ khác nhau dẫn. Bạn là người giữ giai điệu.', 'A new instrument leads each phrase. You carry the tune.'],
        },
        LEVEL: [['Dễ', 'Easy'], ['Vừa', 'Normal'], ['Khó', 'Hard']],
        LEVELS: [['Chạm chỗ nào cũng được, chỉ cần đúng nhịp.', 'Tap anywhere. Only the beat counts.'], ['Chạm đúng dây và đúng nhịp.', 'Tap the right string, in time.'], ['Đủ mọi nốt, nhanh hơn, đòi đúng nhịp hơn.', 'Every note, faster and stricter.']],
        SOLFA: ['Đô', 'Đô♯', 'Rê', 'Rê♯', 'Mi', 'Fa', 'Fa♯', 'Sol', 'Sol♯', 'La', 'La♯', 'Si'], SOLFA_EN: ['Do', 'Do♯', 'Re', 'Re♯', 'Mi', 'Fa', 'Fa♯', 'Sol', 'Sol♯', 'La', 'La♯', 'Ti'],
        HEADS: [['Trầm', 'Low'], ['Cao', 'High']],
        PLAY: ['Biểu diễn', 'Play'], AGAIN: ['Chơi lại', 'Play again'], NEXT: ['Bài tiếp theo', 'Next song'], LISTEN: ['Nghe mẫu', 'Listen first'], HOME: ['Chọn bài', 'All songs'], BOOK: ['Sổ nhạc cụ', 'Notebook'], SET: ['Âm thanh', 'Sound'], DUO: ['Hai bạn', 'Two players'], ON: ['Chơi tiếp', 'Carry on'], CLOSE: ['Đóng', 'Close'],
        PAUSE: ['Tạm dừng', 'Paused'],
        SAME: ['Bài hát cùng tên', 'Song of the same name'], TUNING: ['Ban nhạc đang lên dây…', 'The band is tuning…'],
        FULL: ['Tuyệt', 'Great'], NEAR: ['Được', 'Good'], EARLY: ['Hơi sớm', 'A bit early'], LATE: ['Hơi muộn', 'A bit late'], WRONG: ['Dây khác', 'Other string'], HEAD: ['Mặt bên kia', 'Other head'],
        RUN: ['{n} nốt liền', '{n} in a row'], DEMO: ['Ban nhạc chơi mẫu', 'The band shows how'],
        DONE: [['Bạn đã chơi hết bài', 'You played it to the end'], ['Khán giả vỗ tay rồi', 'Hear them clap'], ['Hay quá, thêm bài nữa nhé', 'Lovely, one more?'], ['Cả sân đình đứng dậy', 'The whole yard is on its feet']],
        CHEER: [['Có những bài phải nghe quen tai rồi tay mới theo kịp.', 'Some tunes need to sit in your ears before your hands follow.'], ['Nghe ra giai điệu rồi đấy. Lần tới giữ thêm vài nốt nữa nhé.', 'The tune is coming through. Try to keep a few more notes next time.'], ['Hay lắm! Mình vừa đàn vừa nhún theo bạn.', 'Lovely! I was bouncing along with you.'], ['Đúng từng nhịp! Cả nhà mình vỗ tay cho bạn.', 'Right on every beat! My whole family is clapping.']],
        SCORE: ['điểm', 'points'], BEST: ['Kỷ lục của bạn: {n}', 'Your best: {n}'], RECORD: ['Kỷ lục mới của bạn', 'Your new best'],
        COUNT: { full: ['Tuyệt', 'Great'], near: ['Được', 'Good'], miss: ['Lỡ', 'Missed'], best: ['Liền nhất', 'Longest run'] },
        DUO1: ['Bạn trái', 'Left player'], DUO2: ['Bạn phải', 'Right player'], DUO_DONE: ['Hai bạn cùng giữ được {n}% bài', 'Together you kept {n}% of the song'], DUO_HOW: ['Bạn ngồi trái giữ nửa trái, bạn ngồi phải giữ nửa phải. Chung một bài, không tính điểm.', 'One player takes the left half, the other the right half. One song together, no points.'],
        SAY: { strings: ['Nhiều nốt chạm sang dây bên cạnh. Nốt cao nằm bên phải, nốt trầm bên trái. Thử hát theo xem nó đi lên hay đi xuống?', 'Many taps landed on the next string. High notes are on the right, low ones on the left. Hum along: is the tune going up or down?'],
            hold: ['Nốt có đuôi muốn ngân lâu hơn chút nữa. Thử giữ tay tới khi đuôi trôi hết nhé?', 'Notes with a tail want to ring longer. Try to keep your finger down until the tail is gone.'],
            early: ['Tay bạn nhanh hơn trống một chút. Thử gật đầu theo trống rồi mới chạm xem?', 'Your hand is a little ahead of the drum. Nod with the drum first, then tap.'],
            late: ['Tay bạn theo sau trống một chút. Nếu đeo tai nghe không dây, thử chỉnh độ trễ ở mục Âm thanh nhé.', 'Your hand is a little behind the drum. With wireless headphones, try the delay test under Sound.'],
            listen: ['Có thể nghe mẫu một lần cho quen bài. Mức Dễ thì chạm chỗ nào cũng được.', 'You could listen once to learn the tune. On Easy you may tap anywhere.'] },
        EAR_HOW: ['Chọn một bài, ban nhạc chơi cho bạn nghe. Không tính điểm.', 'Pick a song and the band plays it for you. No points.'],
        VOICE: ['Chơi có tiếng', 'Play with sound'], QUIET: ['Chơi không tiếng', 'Play without sound'], QUIET_HOW: ['Khi chơi không tiếng, vòng sáng và đèn sân khấu đập theo nhịp, máy rung nhẹ nếu có. Không cần nghe vẫn chơi đủ điểm.', 'Without sound, rings and stage lights beat time, and the phone buzzes softly if it can. You can reach every point without hearing a thing.'],
        LAG: ['Độ trễ âm thanh', 'Sound delay'], LAG_HOW: ['Tai nghe không dây hay loa Bluetooth làm tiếng tới tai chậm hơn hình. Đo một lần là game tự bù.', 'Wireless headphones and speakers bring the sound late. Measure once and the game makes up for it.'],
        LAG_AUTO: ['Tự động: {n} ms', 'Automatic: {n} ms'], LAG_SET: ['Đang bù {n} ms', 'Making up {n} ms'], MEASURE: ['Đo độ trễ', 'Measure the delay'], AUTO: ['Để tự động', 'Set to automatic'], TAPNOW: ['Nghe tiếng gõ, chạm vào trống đúng lúc nghe thấy.', 'Listen to the clicks and tap the drum just when you hear each one.'], LAG_OK: ['Xong. Tiếng tới chậm {n} ms, game đã bù.', 'Done. The sound comes {n} ms late and the game makes up for it.'], LAG_BAD: ['Các lần chạm chưa đều nhau. Thử lại một lần nữa nhé.', 'The taps did not agree. Try once more.'], NEEDSOUND: ['Bật tiếng thì mới đo được.', 'Turn the sound on to measure.'],
        TABS: [['Nhạc cụ', 'Instruments'], ['Bài hát', 'Songs'], ['Chip mách', 'Chip’s tips']], EMPTY: ['Chưa có gì ở đây. Khi có chỗ khó, Chip sẽ ghi lại một mẹo.', 'Nothing here yet. When something is tricky, Chip writes a tip down.'], LATER: ['Chơi bài này để mở trang', 'Play this song to open the page'], HEAR: ['Nghe tiếng', 'Hear it'],
        KEYS: ['Phím D F J K hoặc 1 2 3 4', 'Keys D F J K or 1 2 3 4'],
    };
    if (typeof module !== 'undefined' && module.exports) module.exports = X; else root.HallText = X;
})(typeof self !== 'undefined' ? self : this);
