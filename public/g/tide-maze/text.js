/** Chip Và Con Nước · words, [Vietnamese, English]. Facts are in notes.js, their sources in docs/nghiep-vu/130b-nguon-chip-va-con-nuoc.md. */
(function (root) {
    'use strict';
    var X = {
        TITLE: ['Chip Và Con Nước', 'Chip and the Tide'],
        SUB: ['Nhặt rác, trồng cây trong rừng ngập mặn, rồi về chỗ cao trước khi nước lên.', 'Pick up litter and plant trees in the mangroves, then reach high ground before the tide.'],
        UI: {
            shared: ['Chuyến chung', 'Shared trip'], sharedSub: ['Ai cũng chơi cùng một bản đồ', 'Everyone plays the same map'], day: ['Chuyến hôm nay', 'Today’s trip'], code: ['Chơi theo mã', 'Play by code'], book: ['Sổ tay', 'Notebook'],
            home: ['Dừng', 'Pause'], close: ['Đóng', 'Close'], look: ['Nước tới đâu?', 'Where will it flood?'], points: ['điểm', 'points'], tide: ['Con nước', 'Tide'],
            pause: ['Tạm nghỉ', 'Paused'], pauseSub: ['Nước cũng đứng yên chờ bạn.', 'The water waits for you too.'], go: ['Chơi tiếp', 'Keep playing'], leave: ['Bỏ lượt này', 'Leave this round'], again: ['Chơi lại', 'Play again'], menu: ['Màn đầu', 'Home'],
            done: ['Nước rút rồi!', 'The tide is out!'], trash: ['rác đã dọn', 'litter cleared'], trees: ['cây đã trồng', 'trees planted'], safe: ['lần ở chỗ cao', 'times on high ground'], mapCode: ['Mã bản đồ', 'Map code'], copy: ['Chép mã', 'Copy code'], copied: ['Đã chép', 'Copied'],
            codeSub: ['Gõ mã 7 ký tự của bạn bè để chơi cùng bản đồ. Lượt này không tính kỷ lục.', 'Type a friend’s 7-character code to play the same map. This round does not count for records.'], codeBad: ['Mã này chưa đúng. Bạn xem lại từng ký tự nhé.', 'That code does not match. Check each character.'], codeGo: ['Đi thôi', 'Let’s go'], fresh: ['Bản đồ mới', 'New map'], noRecord: ['Lượt theo mã, không tính kỷ lục', 'Played by code, not a record'],
            keys: ['Phím mũi tên hoặc WASD để đi, phím cách để xem nước', 'Arrow keys or WASD to walk, Space to see the water'], tips: ['Chip gợi ý', 'Chip’s hints'], noTips: ['Chưa có gì. Khi bạn bị nước đuổi kịp vài lần, Chip sẽ góp ý ở đây.', 'Nothing yet. If the water catches you a few times, Chip will help here.'], locked: ['Chơi thêm để mở trang này', 'Play on to open this page'],
            care: ['Ngoài đời, đừng tự ra bãi bồi khi nước đang lên. Game chỉ là mô hình đơn giản.', 'In real life, never walk out on mudflats on your own while the tide is rising. This game is a simple model.'],
        },
        FIRST: [
            ['Chạm vào một chỗ, Chip sẽ đi tới đó. Nhặt rác trước nhé!', 'Tap a place and Chip walks there. Pick up some litter first!'],
            ['Mang rác về chòi mái cam. Mang nhiều món một lúc thì thêm điểm.', 'Take it to a hut with an orange roof. More at once means more points.'],
            ['Nước đang lên. Đứng ở gò cỏ hay chòi thì không ướt.', 'The tide is rising. Grassy mounds and huts stay dry.'],
        ],
        TIDES: [['Con nước nhỏ', 'A small tide'], ['Nước lên cao hơn', 'A higher tide'], ['Nước cao nhất, chỉ gò và chòi còn khô', 'The highest tide: only mounds and huts stay dry']],
        SAY: { full: ['Giỏ đầy rồi, về chòi thôi', 'The basket is full, back to a hut'], wet: ['Không kịp đi tới đó', 'No dry way there'], caught: ['Chip lên phao, đồ trôi lại xuống bãi', 'Chip is on the float, the basket drifted back'], seed: ['Trồng ở vòng tròn có hình cây', 'Plant it in a ring with a little tree'] },
        ASK: { caught: ['Nhìn mép bùn: chỗ nào đang sủi bọt? Mình nên quay về từ lúc nào nhỉ?', 'Look at the mud: where is it bubbling? When would be a good time to turn back?'], caught2: ['Thử bấm “Nước tới đâu?”. Quanh chỗ này, gò nào gần nhất?', 'Try “Where will it flood?”. Which mound is nearest from here?'] },
        MOTTO: [['Nước lên rồi nước lại rút, còn bãi thì sạch hơn.', 'The tide comes and goes, and the shore is cleaner.'], ['Chip thích nhất lúc quay về vừa kịp!', 'Chip’s favourite part is getting back just in time!'], ['Mỗi món rác nhặt lên là một chỗ thở cho rễ cây.', 'Every piece picked up leaves the roots more room.']],
    };
    root.TideText = X; if (typeof module !== 'undefined') module.exports = X;
})(typeof window === 'undefined' ? this : window);
