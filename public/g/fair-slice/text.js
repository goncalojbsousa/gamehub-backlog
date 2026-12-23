/** Chip Chia Phần · every line, [Vietnamese, English]. The maths is proved in docs/nghiep-vu/98-chia-phan-va-doan-con-gi.md §3. */
(function (root) {
    'use strict';
    var X = {
        TITLE: ['Chip Chia Phần', 'Chip’s Fair Slices'],
        HELLO: ['Vuốt một nhát, cắt sao cho đúng phần.', 'One swipe. Can you cut just the right part?'],
        FOODS: { pizza: ['pizza rau củ', 'veggie pizza'], chung: ['bánh chưng', 'square rice cake'], choco: ['thanh sô-cô-la', 'chocolate bar'], loaf: ['ổ bánh mì', 'loaf of bread'], cake: ['bánh bông lan', 'sponge cake'], hexa: ['bánh mè', 'sesame cake'], cheese: ['miếng phô mai', 'piece of cheese'], melon: ['miếng dưa hấu', 'slice of watermelon'], heart: ['bánh quy trái tim', 'heart cookie'], star: ['bánh quy ngôi sao', 'star cookie'], ell: ['bánh kem chữ L', 'L-shaped cake'], egg: ['trứng ốp la', 'fried egg'] },
        PART: ['Cắt lấy {q} {f}', 'Cut off {q} of the {f}'], SHARE: ['Chia đều {f} cho {n} bạn', 'Share the {f} fairly among {n}'], LEFT: ['Còn {n} nhát', '{n} cuts left'], LAST: ['Còn 1 nhát', '1 cut left'],
        GRADE: { exact: ['Chuẩn luôn!', 'Spot on!'], great: ['Đẹp lắm!', 'Lovely cut!'], near: ['Gần rồi!', 'Close!'], far: ['Lệch hơi nhiều', 'A bit too far off'] },
        GOT: ['Bạn cắt {p}, cần {w}', 'You cut {p}, the goal was {w}'], WORST: ['Mỗi bạn cần {w}. Phần lệch nhất: {d}% cả miếng', 'Everyone needs {w}. The worst plate is off by {d}% of the food'],
        MISS: ['Vuốt ngang qua cả miếng nhé', 'Swipe right across the food'], COUNT: ['Ra {c} phần, cần {n} phần. Cắt lại nhát này nhé', 'That makes {c} parts, not {n}. Try this cut again'],
        TIP: ['Đặt tay ngoài miếng ăn, kéo ngang qua rồi thả', 'Start outside the food, drag across, let go'],
        BOOK: ['Mẹo chia đều', 'Fair sharing tips'],
        PAGES: [
            { food: 'pizza', cuts: [[0, 0, 0.5]], head: ['Đi qua tâm là được một nửa', 'Through the middle gives a half'], text: ['Bánh tròn, vuông, chữ nhật hay lục giác đều: mọi nhát cắt thẳng đi qua đúng tâm đều chia đôi, dù nghiêng thế nào.', 'Round, square, oblong or a regular hexagon: every straight cut through the exact middle halves it, whatever the angle.'] },
            { food: 'pizza', cuts: [[0, 0, 0.3], [0, 0, 1.87]], head: ['Bốn bạn, hai nhát', 'Four friends, two cuts'], text: ['Với bánh tròn hay vuông, hai nhát vuông góc cùng đi qua tâm cho bốn phần bằng nhau. Bánh tròn mà ba nhát qua tâm, cách đều góc, thì được sáu phần.', 'On a round or square cake, two cuts at right angles through the middle make four equal parts. On a round one, three cuts through the middle at even angles make six.'] },
            { food: 'cheese', cuts: [[-0.1, -1, 1.516]], head: ['Tam giác thì nhắm trung điểm', 'For a triangle, aim at the middle of a side'], text: ['Cắt từ một đỉnh tới điểm giữa cạnh đối diện: hai bên có cùng đáy và cùng chiều cao, nên diện tích bằng nhau.', 'Cut from a corner to the middle of the opposite side: both parts have the same base and the same height, so the same area.'] },
            { food: 'pizza', cuts: [[0, 0.265, 0]], head: ['Một phần ba bánh tròn không nằm ở một phần ba chiều cao', 'A third of a circle is not a third of the way down'], text: ['Bánh tròn phình ở giữa. Muốn lấy 1/3 bằng một nhát, phải cắt vào khoảng 37% đường kính, sâu hơn bạn nghĩ.', 'A circle is widest in the middle. To take a third with one cut you must go about 37% of the way across, deeper than it looks.'] },
            { food: 'choco', cuts: [[-0.36, 0, 1.5708]], head: ['2/6 cũng là 1/3', '2/6 is also 1/3'], text: ['Thanh sô-cô-la có 6 cột. Lấy 2 cột trong 6 cột là 2/6, chính là 1/3. Đếm ô giúp bạn cắt chính xác.', 'The bar has 6 columns. Taking 2 of the 6 is 2/6, the same as 1/3. Counting squares helps you cut exactly.'] },
        ],
    };
    if (typeof module !== 'undefined' && module.exports) module.exports = X; else root.SliceText = X;
})(this);
