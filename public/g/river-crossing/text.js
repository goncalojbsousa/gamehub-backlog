/** Chip Chở Đò Qua Sông · every line, [Vietnamese, English]. Sources of each fact: docs/nghiep-vu/92b-river-crossing-sources.md */
(function (root) {
    'use strict';
    var X = {
        TITLE: ['Chip Chở Đò Qua Sông', 'Chip’s River Ferry'],
        HELLO: ['Đưa tất cả sang bờ bên kia với ít lượt nhất.', 'Take everybody across in as few trips as you can.'],
        CHAPTERS: {
            kg: { name: ['Cân nặng', 'Weight'], say: ['Đò chỉ chở được chừng ấy kg. Ai cũng biết chèo.', 'The boat only carries so many kg. Anybody can row.'] },
            guard: { name: ['Trông nhau', 'Get along'], say: ['Chip chèo đò. Có hai bạn không để ở riêng với nhau được.', 'Chip rows. Some pairs cannot be left on their own.'] },
            lamp: { name: ['Cầu đêm', 'Bridge'], say: ['Mỗi lần nhiều nhất hai bạn, luôn mang đèn. Cả hai đi theo bạn chậm hơn.', 'Two at a time at most, always with the lamp. Both walk at the slower one’s pace.'] },
        },
        DAY: ['Đò của ngày', 'Ferry of the day'], FREE: ['Câu đố mới', 'New puzzle'], CODE: ['Nhập mã', 'Enter a code'], BOOK: ['Sổ tay', 'Notebook'],
        NAMES: { father: ['Bố Ốc', 'Father Ốc'], mother: ['Mẹ Gió', 'Mother Gió'], sister: ['Chị Na', 'Sister Na'], brother: ['Em Đậu', 'Little Đậu'], chip: ['Chip', 'Chip'], panda: ['Gấu trúc', 'Panda'], bear: ['Gấu ngựa', 'Black bear'], boar: ['Heo rừng', 'Wild boar'], deer: ['Hươu sao', 'Sika deer'], capybara: ['Capybara', 'Capybara'], goat: ['Dê', 'Goat'], wolf: ['Sói', 'Wolf'], beaver: ['Hải ly', 'Beaver'], porcupine: ['Nhím', 'Porcupine'], otter: ['Rái cá', 'Otter'], monkey: ['Khỉ', 'Monkey'], rabbit: ['Thỏ', 'Rabbit'], duck: ['Vịt', 'Duck'], tortoise: ['Rùa', 'Tortoise'], cabbage: ['Bắp cải', 'Cabbage'], corn: ['Ngô', 'Corn'], carrot: ['Cà rốt', 'Carrot'], honey: ['Mật ong', 'Honey'] },
        TIPS: {
            on: ['Chạm vào một bạn để mời lên đò', 'Tap somebody to invite them aboard'], row: ['Chạm vào đò để chèo sang', 'Tap the boat to row across'],
            onLamp: ['Chạm vào hai bạn sẽ qua cầu', 'Tap the two who will cross'], rowLamp: ['Chạm vào mũi tên để qua cầu', 'Tap the arrow to cross'],
            back: ['Đò phải có người chèo về đón các bạn còn lại', 'Somebody has to row back for the others'], backLamp: ['Phải có bạn mang đèn quay về', 'Somebody has to bring the lamp back'],
            alone: ['Chip chèo một mình cũng được', 'Chip can also row alone'],
        },
        NO: { empty: ['Đò cần có người chèo!', 'The boat needs a rower!'], emptyLamp: ['Phải có bạn cầm đèn!', 'Somebody must carry the lamp!'], heavy: ['Nặng quá, đò chòng chành!', 'Too heavy, the boat is rocking!'], full: ['Hết chỗ rồi', 'No room left'], away: ['Bạn ấy ở bờ bên kia', 'They are on the other bank'], scare: ['{a} mà ở riêng với {b} thì {b} sợ lắm!', '{b} is scared to be alone with {a}!'], eat: ['Để vậy thì {a} ăn hết {b} mất!', '{a} would eat up the {b}!'] },
        BOOK_PAGES: [
            { pic: ['wolf', 'goat', 'cabbage'], head: ['Câu đố hơn 1.100 tuổi', 'A puzzle over 1,100 years old'], text: ['Bản chép tay cổ nhất còn giữ được là từ cuối thế kỷ 9. Sách thường được cho là của Alcuin xứ York, một thầy giáo mất năm 804. Trong đó có bài sói, dê và bắp cải.', 'The oldest copy we still have is from the late 9th century. The book is usually credited to Alcuin of York, a teacher who died in 804. It has the wolf, the goat and the cabbage.'] },
            { pic: ['father', 'mother', 'sister', 'brother'], head: ['Cả nhà và chiếc đò nhỏ', 'A family and a small boat'], text: ['Cũng trong sách ấy có một nhà bốn người: bố và mẹ nặng bằng nhau, mỗi con nặng bằng nửa bố. Đò chỉ chở nổi một người lớn. Màn Cân nặng 4 dựa trên bài này.', 'The same book has a family of four: father and mother weigh the same, each child half as much, and the boat only carries one grown-up. Weight level 4 is based on it.'] },
            { pic: ['rabbit', 'tortoise'], head: ['Chiếc đèn trên cầu', 'The lamp on the bridge'], text: ['Bài qua cầu ban đêm trẻ hơn nhiều: bản in cổ nhất người ta tìm được là năm 1981. Mẹo hay: đôi khi hai bạn chậm nhất nên đi cùng nhau.', 'The night bridge is much younger: the oldest printed version found so far is from 1981. A good trick: sometimes the two slowest should walk together.'] },
        ],
        MACHINE: { head: ['Máy tính tìm đường ngắn nhất thế nào?', 'How does a computer find the shortest way?'], text: ['Nó thử lần lượt. Đầu tiên là mọi cách đi 1 lượt, rồi mọi cách đi 2 lượt, 3 lượt... Gặp lại một tình huống cũ thì bỏ qua. Lần đầu tiên thấy cả nhóm sang bờ, đó chắc chắn là cách ít lượt nhất.', 'It tries things in order. First every way to make 1 trip, then every way to make 2, then 3... A situation it has already seen is skipped. The first time everybody is across, that must be the fewest trips.'], chart: ['Số tình huống mới sau mỗi lượt, ở câu đố “{p}”', 'New situations after each trip, in “{p}”'], name: ['Cách này tên là tìm kiếm theo chiều rộng. Konrad Zuse viết ra năm 1945, Edward Moore tìm lại năm 1959 khi tìm đường ngắn nhất trong mê cung.', 'It is called breadth-first search. Konrad Zuse wrote it down in 1945, and Edward Moore found it again in 1959, looking for the shortest way through a maze.'] },
        FINE: ['Cân nặng của thú là số tròn trong khoảng thường gặp ở con trưởng thành. Số phút qua cầu là do câu đố đặt ra. Thú thật không biết chèo đò đâu nhé.', 'The animals’ weights are round numbers within the usual range for adults. The minutes on the bridge are made up for the puzzle. Real animals do not row boats.'],
    };
    if (typeof module !== 'undefined' && module.exports) module.exports = X; else root.RiverText = X;
})(this);
