/** Chip Lai Giống Lúa · words of the game, [Vietnamese, English]. */
(function (root) {
    'use strict';
    var X = {
        TITLE: ['Chip Lai Giống Lúa', "Chip's Rice Breeders"],
        SUB: ['Lai những giống lúa có thật để qua mùa ngập, mùa mặn và mùa hạn.', 'Cross real rice varieties to get through floods, salt and drought.'],
        EIGHT: ['Tám mùa', 'Eight seasons'], EIGHT_SUB: ['Ba ruộng, tám mùa, được bao nhiêu giạ?', 'Three fields, eight seasons, how many baskets?'],
        DAY: ['Đề hôm nay', 'Today’s fields'], DAY_SUB: ['Cả nước cùng một đề', 'The same for everyone'],
        LONG: ['Mùa nối mùa', 'Season after season'], LONG_SUB: ['Đi tới khi kho thóc cạn', 'Go on while the store has rice'],
        BOOK: ['Sổ giống lúa', 'Rice notebook'],
        PLACES: [['Vùng trũng', 'Low field'], ['Xa kênh', 'Far from canal'], ['Ven biển', 'By the sea']],
        KIND: {
            fair: { name: ['Thuận hoà', 'Mild'], say: ['Mùa này mưa nắng vừa phải. Giống có nền cao thì được nhiều.', 'A gentle season. The higher the base of a line, the more it gives.'] },
            flash: { name: ['Ngập chìm {d} ngày', 'Under water {d} days'], say: ['Nước phủ kín cây {d} ngày rồi rút. Dấu này đi với Sub1.', 'Water covers the plants for {d} days, then leaves. This sign goes with Sub1.'] },
            still: { name: ['Nước đọng nhiều tuần', 'Water stays for weeks'], say: ['Nước đọng lưng chừng cây. Sub1 không giúp được lúc này.', 'Water stays half way up the plants. Sub1 is no help here.'] },
            saltE: { name: ['Mặn lúc cây mạ', 'Salt on seedlings'], say: ['Nước mặn vào khi cây còn nhỏ. Dấu này đi với Saltol.', 'Salt water comes while plants are small. This sign goes with Saltol.'] },
            saltL: { name: ['Mặn lúc lúa trổ', 'Salt at flowering'], say: ['Nước mặn vào khi lúa trổ. Gieo sớm thì lúa chín trước.', 'Salt water comes when rice flowers. Sown early, it is ripe before that.'] },
            dry: { name: ['Hạn lúc làm bông', 'Drought at ear time'], say: ['Thiếu nước khi lúa làm bông. Dấu này đi với đoạn DNA của Way Rarem.', 'Too little water as the ears form. This sign goes with the DNA of Way Rarem.'] },
        },
        TRAIT: { sub: ['Chịu ngập chìm (Sub1)', 'Stands under water (Sub1)'], salt: ['Chịu mặn lúc mạ (Saltol)', 'Stands salt when young (Saltol)'], dry: ['Đỡ hạn lúc làm bông', 'Copes with drought at ear time'] },
        REAL: { A: 'AS996', M: 'OM6976', U: 'IR64-Sub1', F: 'FL478', W: 'Way Rarem' },
        AFTER: {
            fair: ['Mùa thuận hoà, lúa cho đúng sức của giống.', 'A mild season: the rice gave all it had.'],
            flashYes: ['Sub1 giúp lúa sống qua {d} ngày ngập chìm.', 'Sub1 brought the rice through {d} days under water.'],
            flashLong: ['Ngập {d} ngày là quá sức cả với Sub1.', '{d} days under water is too long even for Sub1.'],
            flashNo: ['Giống này không có Sub1 nên mất nhiều cây khi ngập.', 'Without Sub1 this line lost many plants under water.'],
            stillSub: ['Sub1 không hợp với nước đọng lâu.', 'Sub1 does not suit water that stays.'],
            stillNo: ['Nước đọng làm lúa cho ít hạt, giống nền cao đỡ hơn.', 'Water that stays cuts the harvest; a high base helps a little.'],
            saltEYes: ['Saltol giúp cây mạ vượt qua nước mặn.', 'Saltol brought the seedlings through the salt.'],
            saltENo: ['Cây mạ không có Saltol nên yếu đi vì mặn.', 'Without Saltol the seedlings grew weak in the salt.'],
            saltLYes: ['Gieo sớm nên lúa chín trước khi mặn vào.', 'Sown early, the rice was ripe before the salt.'],
            saltLSalt: ['Saltol giúp lúc mạ, chưa giúp được lúc trổ.', 'Saltol helps seedlings, not rice in flower.'],
            saltLNo: ['Mặn vào đúng lúc lúa trổ nên ít hạt.', 'Salt came just as the rice flowered.'],
            dryYes: ['Đoạn DNA của Way Rarem giúp lúa đỡ hạn.', 'The DNA of Way Rarem helped in the drought.'],
            dryNo: ['Hạn đúng lúc làm bông nên nhiều hạt lép.', 'Drought at ear time left many grains empty.'],
            rest: ['Ruộng nghỉ, thả cá, vẫn có phần đều đều.', 'The field rested with fish, a small sure share.'],
        },
        HINTS: {
            'match-sign': ['Dấu trên ruộng đó có giống dấu trên bao giống nào không?', 'Is the sign on that field the same as the sign on one of the bags?'],
            'cross-back': ['Dòng này có dấu cần rồi. Lai nó với AS996 lần nữa thì nền sẽ ra sao?', 'This line has the sign you need. What happens to its base if you cross it with AS996 again?'],
            'salt-time': ['Mặn tới lúc lúa trổ. Làm sao để lúa chín trước lúc đó?', 'The salt comes at flowering. How could the rice be ripe before that?'],
            'still-tip': ['Nước này đọng chứ không rút. Bao nào không mang Sub1?', 'This water stays and does not leave. Which bag has no Sub1?'],
            'look-ahead': ['Dấu nhỏ ở mỗi ruộng báo mùa sau. Mình lai sẵn giống nào được nhỉ?', 'The small sign on each field is next season. Which line could we get ready now?'],
        },
        GUIDE: [
            ['Chạm một bao giống để gieo vào ruộng đang sáng. Số trên bao là nền, càng cao càng nhiều hạt.', 'Tap a bag to sow it in the bright field. The number is its base: higher gives more.'],
            ['Muốn giống vừa nền cao vừa có dấu? Chạm Lai giống.', 'Want a high base and a sign in one line? Tap Cross.'],
            ['Dấu nhỏ báo mùa sau. Lai sẵn từ bây giờ nhé.', 'The small sign is next season. Start crossing now.'],
        ],
        SAY: { record: ['Giống của mình tốt hơn hẳn rồi!', 'Our seed has never been better!'], good: ['Tám mùa, kho đầy lúa. Mình thích dòng cuối nhất.', 'Eight seasons and a full store. I like our last line best.'], long: ['Đủ giống tốt để gửi bà con rồi, mình nghỉ tay thôi.', 'We have good seed to share now. Time for a rest.'] },
    };
    if (typeof module !== 'undefined' && module.exports) module.exports = X; else root.BreederText = X;
})(this);
