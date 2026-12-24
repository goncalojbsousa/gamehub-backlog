/** Chip Tìm Đồ Bằng Tiếng Anh · every line of the pages, [Vietnamese, English]. The words to learn are in scenes.js. */
(function (root) {
    'use strict';
    var api = {
        TITLE: ['Chip Tìm Đồ Bằng Tiếng Anh', 'Chip’s English Hunt'],
        LEAD: ['Nghe Chip đọc, rồi chạm đúng món đồ trong tranh.', 'Listen to Chip, then tap the right thing in the picture.'],
        PLAY: ['Chơi', 'Play'], GO_ON: ['Chơi tiếp', 'Keep playing'], AGAIN: ['Chơi lại', 'Play again'], HOME: ['Về trang đầu', 'Home'], CLOSE: ['Đóng', 'Close'],
        STAGE: [['Từ', 'Words'], ['Cụm từ', 'Phrases'], ['Câu', 'Lines']], STAGE_FULL: [['Từ đơn', 'Single words'], ['Cụm từ', 'Phrases'], ['Câu ngắn', 'Short sentences']],
        LOCKED: ['chơi màn trước để mở', 'finish the stage before to open'],
        DAY: ['Tranh của ngày', 'Picture of the day'], DAY_DONE: ['Hôm nay: ', 'Today: '], DAY_NEW: ['10 món, ai cũng như nhau', '10 things, same for all'],
        BOOK: ['Sổ từ', 'Word book'], BOOK_COUNT: [' từ đã tìm', ' words found'], TIPS: ['Chip mách', 'Chip’s tips'], TIPS_NONE: ['Khi bạn kẹt, Chip sẽ mách một điều hay và ghi vào đây.', 'When you are stuck, Chip shares a tip and keeps it here.'], NOT_YET: ['chưa tìm', 'not found yet'],
        OVER: ['Chơi lại từ đầu', 'Start over'], OVER_ASK: ['Các ngôi sao sẽ về 0. Sổ từ và điểm tranh của ngày vẫn còn. Đổi ý thì mở lại được bản trước đó.', 'The stars go back to 0. Your word book and today’s score stay. You can still go back to the earlier save.'], KEEP: ['Giữ như cũ', 'Keep it'], BACK: ['Mở lại bản trước đó', 'Go back to the earlier save'],
        EARS: ['Chỉ nghe', 'Listen only'], EARS_ON: ['đang bật, thêm điểm', 'on, extra points'], EARS_OFF: ['ẩn chữ, thêm điểm', 'hide the words'],
        LISTEN: ['Nghe và tìm', 'Listen and find'], SHOW: ['Chạm để hiện chữ', 'Tap to show the words'], SAY: ['Nghe lại', 'Listen again'], HINT: ['Gợi ý', 'Hint'],
        DONE: [['Xong rồi!', 'All found!'], ['Giỏi lắm!', 'Well done!'], ['Tuyệt vời!', 'Wonderful!']], POINTS: [' điểm', ' points'], FIRST: ['tìm đúng ngay lần đầu', 'found at the first tap'], REVIEW: ['Chạm để nghe lại', 'Tap to hear again'],
        SCENE_OF: ['Trong tranh có', 'In the picture'],
        SAYS: {
            'listen-again': ['Bấm loa nghe lại nhé. Từ này bắt đầu bằng âm gì?', 'Tap the speaker. What is the first sound?'],
            'word-before': ['Từ đứng trước cho biết màu, cỡ hay kiểu. Từ đó là gì nhỉ?', 'The word in front tells the colour, size or kind. What is it?'],
            'more-than-one': ['Nghe số trước đã, rồi đếm xem chỗ nào vừa đúng.', 'Hear the number first, then count.'],
            'on-in-under': ['Ở trên, ở trong hay ở dưới? Tìm đồ vật cuối câu trước nhé.', 'On, in or under? Find the last thing in the sentence first.'],
            'next-between-front': ['Tìm món được nhắc cuối câu, rồi nhìn quanh nó xem.', 'Find the thing at the end of the sentence, then look around it.'],
            'it-and-they': ['Câu này là câu đố đấy. Món nào làm được việc đó?', 'This one is a riddle. Which thing does that?'],
        },
        VOICE: ['Giọng đọc: Piper, en_GB-cori-medium, người đọc Cori Samuel, dữ liệu Hi-Fi TTS của NVIDIA, CC BY 4.0. Tiếng Anh kiểu Anh.', 'Voice: Piper, en_GB-cori-medium, read by Cori Samuel, Hi-Fi TTS data by NVIDIA, CC BY 4.0. British English.'],
    };
    if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.HuntText = api;
})(this);
