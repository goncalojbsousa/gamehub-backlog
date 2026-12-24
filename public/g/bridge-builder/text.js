/** Chip Bắc Cầu · chữ trong game, [tiếng Việt, tiếng Anh]. */
(function (root) {
    'use strict';
    var X = {
        TITLE: ['Chip Bắc Cầu', "Chip's Bridge Builder"],
        SUB: ['Xây cầu cho xe qua sông. Xem thanh nào bị kéo, thanh nào bị nén.', 'Build bridges for Chip to cross. See which bars are pulled and which are pressed.'],
        PLACES: [['Làng ven suối', 'Village stream'], ['Thành phố chiều', 'City at sunset'], ['Vịnh đêm', 'Bay at night']],
        MATS: { road: ['Đường', 'Road'], wood: ['Gỗ', 'Wood'], steel: ['Thép', 'Steel'], cable: ['Cáp', 'Cable'] },
        // tên màn, lời dặn đầu màn, trang sổ mở ra khi qua màn
        LEVELS: {
            plank: { name: ['Nhịp cầu đầu tiên', 'The first span'], say: ['Kéo từ chấm vàng bờ này sang chấm vàng bờ kia để lát đường.', 'Drag from the gold dot on this bank to the gold dot on the other one to lay the road.'], note: 'span' },
            strut: { name: ['Thanh chống xiên', 'Slanted props'], say: ['Đường dài quá nên gập ở giữa. Kéo thanh gỗ từ bờ lên đỡ chỗ nối nhé.', 'The road is too long and folds in the middle. Prop up the joint with wood from the banks.'], note: 'triangle' },
            truss: { name: ['Nhường lối cho thuyền', 'Room for the boats'], say: ['Thuyền đi bên dưới, nên hãy xây tam giác ở phía trên mặt đường.', 'Boats pass below, so build triangles above the road.'], note: 'force' },
            warren: { name: ['Dãy tam giác', 'A row of triangles'], say: ['Nhịp dài hơn cần nhiều tam giác nối nhau. Khúc giữa cầu làm việc vất vả nhất.', 'A longer span needs more triangles in a row. The middle works the hardest.'], note: 'truss' },
            boat: { name: ['Xe rau ra chợ', 'Greens to market'], say: ['Xe tải nặng hơn ba lần xe con. Hai bên bờ có thêm chỗ neo ở dưới thấp.', 'The truck weighs more than three times as much as the car. The banks have extra anchors lower down.'], note: 'roofed' },
            steel: { name: ['Thép ở đúng chỗ', 'Steel where it counts'], say: ['Thép khoẻ nhưng đắt. Chạy thử, rồi chỉ thay thanh nào đổi màu đậm nhất.', 'Steel is strong but costs more. Test first, then replace only the bars with the deepest colour.'], note: 'comb' },
            pier: { name: ['Trụ giữa sông', 'A pier in the river'], say: ['Có một trụ đá ở giữa. Một nhịp dài thành hai nhịp ngắn rồi đó.', 'There is a stone pier in the middle. One long span becomes two short ones.'], note: 'pier' },
            arch: { name: ['Chiếc vòm', 'The arch'], say: ['Phía trên phải để trống. Thử uốn một chiếc vòm từ hai chân bờ lên giữa cầu.', 'Keep the space above clear. Try an arch from the foot of each bank up to the middle.'], note: 'arch' },
            ramp: { name: ['Bờ cao bờ thấp', 'Uphill crossing'], say: ['Bờ bên kia cao hơn. Đừng để đường dốc quá nhé.', 'The far bank is higher. Keep the slope gentle.'], note: 'weight' },
            slim: { name: ['Thanh ngắn, thanh dài', 'Short bars, long bars'], say: ['Thanh dài bị ép sẽ cong. Thanh màu cam càng ngắn càng khoẻ.', 'A long bar bends when pressed. The shorter an orange bar is, the stronger it gets.'], note: 'slim' },
            stay: { name: ['Dây từ đỉnh tháp', 'Cables from the tower'], say: ['Cáp chỉ chịu kéo. Hãy căng cáp từ đỉnh tháp xuống các chỗ nối trên mặt đường.', 'Cables can only pull. Run them from the towers down to the joints of the road.'], note: 'cable' },
            fan: { name: ['Cánh quạt dây văng', 'A fan of cables'], say: ['Một tháp ở giữa giữ cả hai bên. Hai bên cân nhau thì tháp đứng nhẹ nhàng.', 'One tower in the middle holds both sides. Keep the two sides balanced.'], note: 'stayed' },
            hang: { name: ['Chiếc võng khổng lồ', 'The giant hammock'], say: ['Cho cáp võng từ tháp này sang tháp kia, rồi thả dây xuống giữ mặt đường.', 'Let a cable sag from tower to tower, then drop hangers to hold the road.'], note: 'hung' },
            rail: { name: ['Đoàn tàu qua cầu', 'The train crosses'], say: ['Đoàn tàu dài đè lên nhiều chỗ cùng lúc. Kiểm tra từng nhịp nhé.', 'A long train presses on many places at once. Check every span.'], note: 'rail' },
            grand: { name: ['Cây cầu lớn', 'The great bridge'], say: ['Nhịp rộng nhất, đủ mọi vật liệu. Cây cầu này do bạn quyết định.', 'The widest gap and every material. This bridge is all yours.'], note: 'dragon' },
        },
        WHY: { long: ['Thanh này dài quá', 'That bar is too long'], ground: ['Không xây được ở đó', 'You cannot build there'], boat: ['Chỗ này để thuyền đi', 'Boats need this space'], same: ['Ở đây có thanh rồi', 'There is a bar here already'], money: ['Hết ngân sách rồi. Bớt một thanh khác nhé', 'The budget is used up. Take away another bar first'] },
        // chuyện gì vừa xảy ra: đầu đề, giải thích, câu gợi mở khi gặp lại lần nữa
        FAIL: {
            'road-gap': [['Đường còn hở', 'The road has a gap'], ['Xe chưa có đường liền sang bờ bên kia.', 'The car has no unbroken road to the far bank.'], ['Lần theo mặt đường từ trái sang phải, chỗ nào chưa nối nhỉ?', 'Follow the road from left to right. Where does it stop?']],
            'square-leans': [['Cầu gập ở chỗ nối', 'The bridge folded at a joint'], ['Có chỗ nối chưa được giữ. Thêm thanh để chỗ đó thành đỉnh của một tam giác.', 'A joint is not held yet. Add bars to make it the corner of a triangle.'], ['Chỗ nối nào trên đường chưa có thanh nào đỡ?', 'Which joint of the road has nothing holding it?']],
            'pulled-apart': [['Đứt vì bị kéo', 'Snapped by a pull'], ['Thanh {m} đang nhấp nháy bị kéo quá sức và đứt trước tiên.', 'The flashing {m} bar was pulled too hard and broke first.'], ['Có thể thêm một thanh nữa để chia bớt lực kéo ở đó không?', 'Could one more bar share the pull there?']],
            'pressed-down': [['Gãy vì bị nén', 'Broken by a push'], ['Thanh {m} đang nhấp nháy bị nén quá sức và gãy trước tiên.', 'The flashing {m} bar was pressed too hard and broke first.'], ['Lực đang dồn vào một thanh. Mở thêm đường nào cho lực xuống bờ nhỉ?', 'One bar takes all the force. Where else could it travel to the bank?']],
            'long-bends': [['Cong rồi gãy', 'Bent, then broke'], ['Thanh {m} đang nhấp nháy vừa dài vừa bị nén nên cong đi. Thử thanh ngắn hơn hoặc vật liệu khoẻ hơn.', 'The flashing {m} bar is long and pressed, so it bent. Try a shorter bar or a stronger material.'], ['Nếu chia thanh đó làm đôi thì cần thêm thanh nào giữ chỗ nối?', 'If you split that bar in two, what would hold the new joint?']],
            'too-steep': [['Xe không leo nổi', 'The car cannot climb'], ['Đường dốc quá hoặc bị vướng. Thử làm dốc thoải hơn.', 'The road is too steep or blocked. Try a gentler slope.'], ['Bắt đầu lên dốc sớm hơn thì sao?', 'What if the slope starts earlier?']],
        },
        STARS: [['Qua sông', 'Across'], ['Không gãy thanh nào', 'Nothing broke'], ['Tiết kiệm: tối đa {n}', 'Thrifty: {n} or less']],
    };
    if (typeof module === 'object' && module.exports) module.exports = X; else root.BridgeText = X;
})(typeof window === 'object' ? window : this);
