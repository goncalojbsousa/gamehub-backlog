import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'games',
    slug: 'g9k-time-train',
    text: {
        vi: {
            title: 'Đoàn Tàu Thời Gian',
            summary: 'Đoàn Tàu Thời Gian là game xếp mốc lịch sử: đặt từng toa tàu vào đúng thứ tự, từ chuyện xưa nhất tới chuyện gần đây nhất.',
            body: `Đoàn Tàu Thời Gian là game xếp mốc lịch sử theo thứ tự. Mỗi toa tàu mang một chuyện có thật, và bạn đặt nó vào đúng chỗ trên đoàn tàu của Chip. Có 54 toa về phát minh, thế giới và lịch sử Việt Nam.

## Cách chơi

Bên trái là xưa hơn, bên phải là gần đây hơn. Bạn kéo toa đang đợi vào chỗ của nó, hoặc chạm dấu + ở chỗ đó. Trên máy tính, có thể dùng phím mũi tên chọn chỗ rồi bấm Enter.

Đặt xong thì năm hiện ra, kèm vài câu kể về mốc đó. Đặt lệch thì toa tự chạy về đúng chỗ và chuyến đi vẫn tiếp tục. Game không hẹn giờ.

- **Ba tuyến:** Phát minh, Thế giới, Việt Nam, mỗi tuyến 6 ga.
- **Chuyến hôm nay:** 8 toa, mọi người chung đề.
- **Đường dài:** có 3 đèn, lệch một toa thì tắt một đèn. Tàu đầy thì chạy tiếp và một đèn sáng lại.
- **Hai người:** thay lượt trên một máy.

## Mẹo cho người mới

- **Tìm một toa bạn chắc chắn.** Rồi tự hỏi toa mới có trước hay sau toa đó. Mỗi câu hỏi bỏ bớt được nhiều chỗ.
- **Coi chừng chữ TCN.** Với năm trước Công nguyên, số lớn hơn là xưa hơn: 776 TCN có trước 221 TCN.
- **Nghĩ xem thứ gì phải có trước.** Điện thoại cần dòng điện, nên nó có sau chiếc pin của Volta.
- **Để dành gợi ý cho Đường dài.** Ở đó, gợi ý chỉ làm toa ấy còn 50 điểm chứ không mất đèn. Còn ở các ga, dùng một lần là hết cơ hội ba sao.
- **Giữ mạch đúng liên tiếp.** Toa đầu được 100 điểm, các toa đúng sau đó tăng dần tới 200.

## Học được gì

Bạn thấy các mốc nằm cạnh nhau thay vì học từng năm rời rạc. Chẳng hạn năm 1789 vừa có trận Ngọc Hồi – Đống Đa, vừa có Cách mạng Pháp, nên hai toa đó xếp trước hay sau đều đúng. Toa nào đã gặp thì được ghi vào Sổ thời gian.

## Dành cho ai

Game hợp với người từ khoảng 10 tuổi thích chuyện xưa. Chưa thuộc năm nào cũng chơi được, vì bạn có thể suy luận từ các toa đã đặt.

## Câu hỏi thường gặp

**Dấu "~" trước năm nghĩa là gì?** Đó là năm ước chừng, vì các nhà sử học chưa biết chính xác. Ví dụ là Kim tự tháp Giza.
`,
            infobox: { 'Chế độ': '1 người, hoặc 2 người chung một máy', 'Số màn': '3 tuyến, mỗi tuyến 6 ga', 'Điểm': '100–200 mỗi toa đúng chỗ' },
        },
        en: {
            title: 'Time Train',
            summary: 'Time Train is a history ordering game: place each wagon in the right spot, from the oldest event to the most recent.',
            body: `Time Train is a game of putting events from history in order. Each wagon carries something that really happened, and you find its place on Chip's train. There are 54 wagons about inventions, the world and the history of Viet Nam.

## How to play

Older is on the left, newer on the right. Drag the waiting wagon to its place, or tap the + there. On a computer you can also pick a place with the arrow keys and press Enter.

Once a wagon is placed, its year appears with a few lines about the event. If you were wrong, the wagon rolls to the right spot by itself and the trip goes on. There is no timer.

- **Three routes:** Inventions, The world and Viet Nam, with 6 stations each.
- **Trip of the day:** 8 wagons, the same for everyone.
- **Long haul:** you have 3 lamps, and each wagon out of place puts one out. When the train is full it moves on, and one lamp is lit again.
- **Two players:** take turns on one device.

## Tips for new players

- **Find one wagon you are sure about.** Then ask whether the new one came before or after it. Each question rules out several places.
- **Watch for BC.** Before year 1, a bigger number is longer ago: 776 BC came before 221 BC.
- **Ask what had to exist first.** A telephone needs an electric current, so it came after Volta's battery.
- **Keep hints for the Long haul.** There, a hint only cuts that wagon to 50 points and never costs a lamp. At the stations, using even one rules out three stars.
- **Keep a run going.** The first right wagon earns 100 points, and the next ones climb up to 200.

## What you can learn

You see events side by side instead of learning single years. In 1789, for example, came both the battle of Ngọc Hồi – Đống Đa and the French Revolution, so those two wagons are right either way round. Every wagon you meet is kept in the Time notebook.

## Who is it for?

Players from about age 10 who like stories from the past. You do not need to know any dates, because you can reason from the wagons already in place.

## Common questions

**What does "~" before a year mean?** It marks an approximate year, because historians do not know the exact one. The Pyramid of Giza is an example.
`,
            infobox: { Modes: '1 player, or 2 players on one device', Stages: '3 routes, 6 stations each', Score: '100–200 for each wagon in its place' },
        },
    },
    gameIds: ['g9k-time-train'],
    newsSlugs: [],
    related: ['games/g9k-earth-pin', 'studios/game9k', 'world/chip'],
    sources: [
        { title: 'March 20, 1800: Volta describes the Electric Battery. APS News', url: 'https://www.aps.org/apsnews/2006/03/this-month-in-physics-history', accessed: '2026-12-23' },
        { title: 'Library of Congress, Alexander Graham Bell Papers', url: 'https://www.loc.gov/collections/alexander-graham-bell-papers/articles-and-essays/collection-highlights/', accessed: '2026-12-23' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
