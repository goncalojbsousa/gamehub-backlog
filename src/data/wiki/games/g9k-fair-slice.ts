import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'games',
    slug: 'g9k-fair-slice',
    text: {
        vi: {
            title: 'Chip Chia Phần',
            summary: 'Chip Chia Phần là game cắt bánh bằng một đường vuốt: cắt đúng một nửa, một phần ba hay 30%, hoặc chia đều cho mọi người.',
            body: `Chip Chia Phần là game cắt bánh để làm quen với phân số. Chip gọi món, ví dụ "Cắt lấy 1/4 pizza rau củ", và bạn ước lượng bằng mắt rồi vuốt một nhát. Game đo ngay xem bạn lệch bao nhiêu phần trăm.

## Cách chơi

Đặt tay ngoài miếng ăn, kéo ngang qua rồi thả. Trên máy tính, bạn kéo chuột y như vậy. Bạn cũng có thể dùng phím trái, phải để xoay đường cắt, lên, xuống để dời, và phím cách để cắt.

Mỗi lượt có mười món. Có món chỉ cần cắt lấy một phần. Có món phải chia đều cho 3, 4 hoặc 6 bạn bằng hai hay ba nhát. Mỗi món tối đa 100 điểm. "Mâm của ngày" giống nhau cho mọi người.

## Mẹo cho người mới

- **Muốn một nửa thì nhắm vào tâm.** Bánh tròn, vuông, chữ nhật hay lục giác đều đều chia đôi đúng khi nhát cắt đi qua tâm, nghiêng thế nào cũng được.
- **Lấy 1/3 bánh tròn thì cắt sâu hơn bạn nghĩ.** Nhát cắt phải vào khoảng 37% đường kính. Nếu chỉ vào 1/3 đường kính, bạn mới được khoảng 29% chiếc bánh.
- **Đếm ô trên thanh sô-cô-la.** Thanh có 6 cột, nên 1/3 là đúng 2 cột.
- **Chia bốn bánh tròn hay vuông: hai nhát vuông góc.** Cả hai nhát cùng đi qua tâm là được bốn phần bằng nhau.
- **Không cần đúng tuyệt đối.** Lệch dưới nửa phần trăm vẫn được trọn 100 điểm. Sau đó, mỗi phần trăm lệch mất khoảng 9 điểm.

## Học được gì

Bạn thấy phân số và phần trăm bằng diện tích thật trên miếng bánh, và nhận ra 2/6 cũng là 1/3. Trang "Mẹo chia đều" trong game có hình cho từng cách cắt.

## Dành cho ai

Game hợp với bạn nhỏ đang làm quen phân số, và với người lớn muốn thử mắt mình. Hai người có thể chơi trên một máy.

## Câu hỏi thường gặp

**Phải cắt lấy phần bên nào?** Bên nào cũng được. Game tự chọn phần gần với yêu cầu hơn.

**Hai người chơi thế nào?** Hai bạn lần lượt cắt cùng một món mà chưa thấy kết quả. Ai lệch ít hơn thì được điểm. Có 7 món.
`,
            infobox: { 'Chế độ': '1 người, hoặc 2 người một máy', 'Một lượt': '10 món', 'Điểm': 'Tối đa 1.000, cắt càng đúng càng cao' },
        },
        en: {
            title: 'Chip\'s Fair Slices',
            summary: 'Chip\'s Fair Slices is a cutting game: swipe once to take exactly a half, a third or 30% of a cake, or share it fairly among friends.',
            body: `Chip's Fair Slices is a cutting game that makes fractions easy to see. Chip places an order, such as "Cut off 1/4 of the veggie pizza". You judge it by eye and swipe once, and the game measures how many percent you are off.

## How to play

Start outside the food, drag across and let go. On a computer, drag the mouse in the same way. You can also use the left and right keys to turn the line, up and down to move it, and Space to cut.

Each round has ten foods. Some ask you to cut off one part. Others must be shared fairly among 3, 4 or 6 friends with two or three cuts. Each food is worth up to 100 points. "Table of the day" is the same for everyone.

## Tips for new players

- **For a half, aim at the middle.** A round, square, oblong or regular six-sided cake is halved exactly by any cut through its centre, whatever the angle.
- **For a third of a circle, cut deeper than you think.** The cut has to go about 37% of the way across. If you stop at one third of the way, you get only about 29% of the cake.
- **Count the squares on the chocolate bar.** It has 6 columns, so 1/3 is exactly 2 of them.
- **Sharing a round or square cake among four? Cross two cuts at right angles.** If both go through the centre, the four parts are equal.
- **It need not be perfect.** Less than half a percent off still earns the full 100 points. After that, each percent off costs about 9 points.

## What you can learn

You see fractions and percentages as real areas on a piece of cake, and notice that 2/6 is the same as 1/3. The "Fair sharing tips" page in the game has a picture for each way of cutting.

## Who is it for?

Children who are getting to know fractions, and grown-ups who want to test their eye. Two people can play on one device.

## Common questions

**Which side of the cut counts?** Either one. The game picks the part that is closer to the goal.

**How does it work with two players?** You both cut the same food in turn without seeing the result. Whoever is closer to the goal scores. There are seven foods.
`,
            infobox: { Modes: '1 player, or 2 players on one device', 'One round': '10 foods', Score: 'Up to 1,000, closer cuts score more' },
        },
    },
    gameIds: ['g9k-fair-slice'],
    newsSlugs: [],
    related: ['games/g9k-mental-math', 'games/g9k-animal-guess'],
    sources: [],
    updated: '2026-12-24',
} satisfies WikiPage;
