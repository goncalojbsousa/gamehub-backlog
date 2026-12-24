import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'games',
    slug: 'g9k-snow-duel',
    text: {
        vi: {
            title: 'Đấu pháo tuyết',
            summary: 'Đấu pháo tuyết là game ném bóng tuyết theo lượt: canh góc, lực và gió để làm người tuyết bên kia đồi lạnh cóng.',
            body: `Đấu pháo tuyết là trận ném tuyết theo lượt giữa hai người tuyết đứng hai bên thung lũng. Bạn chỉnh góc và lực, nhìn hướng gió rồi ném. Mỗi bên có 100 độ ấm, ai hết trước thì lạnh cóng và thua.

## Cách chơi

Trước ván, chọn đấu máy (Dễ, Vừa, Khó) hoặc "2 người" chung máy, rồi chọn một trong bốn đồi tuyết.

| Việc cần làm | Máy tính | Điện thoại |
| --- | --- | --- |
| Ngắm | Kéo chuột trên sân | Kéo ngón tay trên sân |
| Chỉnh từng chút | Phím mũi tên | Nút − và + |
| Chọn kiểu ném | Phím 1 tới 6 | Hàng nút ngay dưới sân |
| Xem trọn đường bay | A | Nút "Ngắm xa" |
| Ném | Phím cách hoặc Enter | Nút "Ném!" |

"Bóng tuyết" ném bao nhiêu cũng được. Năm kiểu còn lại có số lượt giới hạn, ghi ngay trên nút. Hai bên thay nhau ném, và gió đổi nhẹ sau mỗi cú.

## Mẹo cho người mới

- **Sửa cú ném trước, đừng ngắm lại từ đầu.** Góc và lực của bạn được giữ nguyên sang lượt sau. Ném ngắn thì thêm chút lực, ném quá thì bớt lại.
- **Để dành "Ngắm xa" cho lúc gió mạnh.** Bình thường bạn chỉ thấy đoạn đầu đường bay. Nút này vẽ tới tận chỗ rơi, đã tính cả gió, nhưng mỗi ván chỉ có 3 lần.
- **Dùng "Khổng lồ" khi đã ngắm gần đúng.** Bạn chỉ có một viên. Nó bung rất rộng nên lệch một chút vẫn trúng, và gây lạnh nhiều nhất.
- **Muốn điểm cao thì ném ít mà chắc.** Khi thắng, mỗi độ ấm còn lại được 5 điểm, mỗi lượt ném dưới 15 được thêm 30 điểm.

## Dành cho ai

Game hợp với người thích canh góc và thử lại cho trúng. Mọi thứ diễn ra theo lượt nên không cần nhanh tay. Hai người ngồi cạnh nhau chơi rất tiện.

## Câu hỏi thường gặp

**Bóng tuyết của mình có làm mình lạnh không?** Có. Nếu nó bung sát bên bạn, bạn cũng mất độ ấm.

**Chơi 2 người có tính điểm không?** Không. Ván hai người chỉ có thắng, thua hoặc hoà.
`,
            infobox: { 'Chế độ': 'Đấu máy 3 mức, hoặc 2 người cùng máy', 'Một lượt': 'Tới khi một bên hết độ ấm', 'Số màn': '4 đồi tuyết, 6 kiểu ném' },
        },
        en: {
            title: 'Snowball Duel',
            summary: 'Snowball Duel is a turn-based throwing game: set the angle and power, read the wind and freeze the snowman across the valley.',
            body: `Snowball Duel is a turn-based snowball fight between two snowmen on either side of a valley. You set the angle and power, check the wind and throw. Each side starts with 100 warmth, and whoever runs out first is frozen and loses.

## How to play

Before the match, choose the computer (Easy, Medium, Hard) or "2 players" on the same device, then pick one of four snow hills.

| What to do | Computer | Phone |
| --- | --- | --- |
| Aim | Drag on the field with the mouse | Drag on the field with a finger |
| Fine-tune | Arrow keys | − and + buttons |
| Pick a throw | Keys 1 to 6 | The row of buttons below the field |
| See the whole path | A | "Aim line" button |
| Throw | Space or Enter | "Throw!" button |

You never run out of the plain Snowball. The other five throws are limited, and the number left is on each button. The two sides take turns, and the wind shifts a little after every throw.

## Tips for new players

- **Correct your last throw instead of starting over.** Your angle and power stay as you left them. Fell short? Add a little power. Went too far? Take some off.
- **Keep the "Aim line" for strong wind.** Normally you see only the start of the path. This button draws it all the way to the landing spot, wind included, but you get just 3 per match.
- **Use the Giant ball once your aim is close.** You have only one. It bursts so wide that a slight miss still hits, and it chills the most.
- **For a high score, throw less and hit more.** When you win, each point of warmth left is worth 5, and every throw under 15 adds 30.

## Who is it for?

Anyone who likes lining up a shot and trying again until it lands. Everything happens in turns, so quick hands are not needed. It is easy to share with someone sitting next to you.

## Common questions

**Can my own snowball chill me?** Yes. If it bursts right beside you, you lose warmth too.

**Do two-player matches give points?** No. They only end in a win, a loss or a draw.
`,
            infobox: { Modes: 'Computer at 3 levels, or 2 players on one device', 'One round': 'Until one side runs out of warmth', Stages: '4 snow hills, 6 kinds of throw' },
        },
    },
    gameIds: ['g9k-dau-phao-tuyet'],
    newsSlugs: ['snow-duel-guide'],
    related: ['glossary/gravity', 'games/g9k-snow-plow', 'games/g9k-snow-maze'],
    sources: [],
    updated: '2026-12-24',
} satisfies WikiPage;
