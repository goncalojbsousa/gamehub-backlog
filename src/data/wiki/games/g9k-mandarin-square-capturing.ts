import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'games',
    slug: 'g9k-mandarin-square-capturing',
    text: {
        vi: {
            title: 'Ô ăn quan',
            summary: 'Ô ăn quan là trò chơi dân gian Việt Nam: bốc sỏi rải quanh bàn, ăn quân ở ô kế bên và giành hai viên quan 10 điểm.',
            body: `Ô ăn quan là trò chơi dân gian Việt Nam, vốn chơi bằng sỏi trên một bàn vẽ dưới đất. Bàn có mười ô dân, mỗi ô 5 viên sỏi, và hai ô quan ở hai đầu. Hai bên thay nhau rải sỏi, ai được nhiều điểm hơn thì thắng.

## Cách chơi

Chạm một ô có sỏi ở hàng của bạn, rồi chọn một trong hai mũi tên để rải. Trên máy tính, bạn cũng có thể bấm phím 1 tới 5 để chọn ô và phím mũi tên để chọn hướng.

Mỗi ô đi qua nhận một viên sỏi. Rải hết, hãy nhìn ô kế tiếp:

- Có sỏi: bốc lên rải tiếp.
- Trống, và ô sau đó có quân: bạn ăn hết ô sau đó. Nếu tiếp theo lại là một ô trống rồi một ô có quân, bạn được ăn tiếp.
- Là ô quan có quân, hoặc hai ô trống liền nhau: hết lượt.

Mỗi viên sỏi 1 điểm, mỗi viên quan 10 điểm. Khi cả hai ô quan đã hết quân, mỗi bên thu nốt sỏi trên hàng mình.

## Mẹo cho người mới

- **Mở ván thử một ô ở giữa hàng.** Ba ô giữa rải hướng nào cũng ăn được 6 điểm ngay lượt đầu.
- **Đếm sỏi trong ô quan.** Ô còn viên quan mà dưới 5 sỏi là "quan non", chưa ăn được. Từ 5 sỏi trở lên thì ăn được cả ô.
- **Trước khi rải, nhìn xem bên kia sẽ ăn được gì.** Trong 300 ván máy tự đấu, bên có tính nước đáp trả thắng 194 ván, bên chỉ lo ăn nhiều nhất thắng 100.
- **Đừng để hàng mình trống trơn.** Tới lượt mà hàng hết sỏi, bạn phải bỏ 5 điểm ra rải lại, thiếu thì vay bên kia.

## Dành cho ai

Game hợp với bạn nhỏ biết đếm và cộng, và với ông bà, bố mẹ từng chơi hồi bé. Không ai giục giờ, nên cả nhà có thể vừa chơi vừa bàn.

## Câu hỏi thường gặp

**Chơi hai người thế nào?** Chọn "2 người cùng máy", rồi chọn ngồi cạnh nhau hay ngồi đối diện. Ván hai người không ghi kỷ lục.
`,
            infobox: { 'Chế độ': 'Đấu máy 2 mức, hoặc 2 người cùng máy', 'Một lượt': 'Tới khi hết cả hai ô quan', 'Điểm': 'Sỏi 1 điểm, quan 10 điểm' },
        },
        en: {
            title: 'O An Quan (Vietnamese Mancala)',
            summary: 'O An Quan is a Vietnamese folk game: sow stones around the board, capture the squares beyond and win the two lords worth 10 each.',
            body: `O An Quan is a Vietnamese folk game, traditionally played with pebbles on a board drawn on the ground. The board has ten small squares with 5 stones each and a lord square at either end. Two sides take turns sowing stones, and the higher score wins.

## How to play

Tap a square with stones in your own row, then pick one of the two arrows to sow. On a computer you can also press 1 to 5 to choose a square and an arrow key for the direction.

Each square you pass gets one stone. When your hand is empty, look at the next square:

- It has stones: pick them up and keep sowing.
- It is empty and the one after it is not: you capture everything in that second square. If another empty square and another full one follow, you capture again.
- It is a lord square that is not empty, or there are two empty squares in a row: your turn is over.

A stone is worth 1 point and a lord 10. Once both lord squares are empty, each side collects the stones left in its own row.

## Tips for new players

- **Open with a square in the middle of your row.** Any of the middle three wins 6 points on the first turn, in either direction.
- **Count the stones around a lord.** With fewer than 5 stones beside the lord, the square cannot be captured yet. With 5 or more you can take it all.
- **Before you sow, check what the other side could capture.** In 300 computer-against-computer games, the side that thought about the reply won 194, and the side that only grabbed the most won 100.
- **Do not let your row run dry.** If it is empty on your turn, you must put back 5 points, borrowing from the other side if you are short.

## Who is it for?

Children who can count and add, and parents or grandparents who played it when they were young. There is no clock, so a family can talk over every move.

## Common questions

**How do two people play?** Choose "2 players, 1 device", then say whether you sit side by side or face to face. Two-player games do not set records.
`,
            infobox: { Modes: 'Computer at 2 levels, or 2 players on one device', 'One round': 'Until both lord squares are empty', Score: '1 per stone, 10 per lord' },
        },
    },
    gameIds: ['g9k-o-an-quan'],
    newsSlugs: ['mandarin-square-capturing-guide'],
    related: ['games/g9k-gomoku', 'games/g9k-chess-3d'],
    sources: [],
    updated: '2026-12-24',
} satisfies WikiPage;
