import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'games',
    slug: 'ludo-legend',
    text: {
        vi: {
            title: 'Ludo Legend',
            summary: 'Ludo Legend là bản trên máy của trò cờ Ludo, gần giống cờ cá ngựa: tung xúc xắc và đưa hết quân về nhà.',
            body: `Ludo Legend là bản trên máy của trò Ludo, rất gần với cờ cá ngựa ở Việt Nam. Bạn tung xúc xắc để đưa các quân đi hết vòng rồi về nhà. Ai đưa hết quân về trước thì về nhất.

## Cách chơi

Bấm vào xúc xắc để tung. Ra mặt 6 thì được đưa một quân ra khỏi chuồng. Sau đó bấm vào quân bạn muốn đi. Bạn chơi với máy hoặc với người khác.

## Mẹo cho người mới

- **Có mặt 6 thì đưa thêm quân ra.** Nhiều quân trên đường thì bạn có nhiều lựa chọn hơn.
- **Dùng quân của mình chắn đường.** Đứng đúng chỗ có thể làm chậm đối thủ.
- **Đưa quân gần nhà về cho xong.** Quân đã về nhà thì không còn gì phải lo.

## Dành cho ai

Game hợp với gia đình muốn chơi chậm, vừa chơi vừa nói chuyện. Kết quả phụ thuộc nhiều vào xúc xắc, nên ai thích tính nước đi có thể chọn cờ caro hay Ô ăn quan.

## Câu hỏi thường gặp

**Ludo khác cờ cá ngựa thế nào?** Cách chơi gần như nhau: ra 6 để xuất quân, đi hết vòng rồi về nhà. Một vài luật nhỏ khác nhau tuỳ bộ cờ.
`,
            infobox: { 'Chế độ': 'Chơi với máy hoặc với người khác', 'Luật': 'Đi theo số xúc xắc' },
        },
        en: {
            title: 'Ludo Legend',
            summary: 'Ludo Legend is a digital version of Ludo: roll the die and bring all of your pieces home.',
            body: `Ludo Legend is a digital version of the board game Ludo. You roll a die to move your pieces around the board and then home. Whoever brings every piece home first finishes first.

## How to play

Press the die to roll. A 6 lets you bring a piece out of the start. Then press the piece you want to move. Play the computer or other people.

## Tips for new players

- **Use a 6 to bring out another piece.** More pieces on the board means more choices.
- **Block the way with your own pieces.** Standing in the right place can slow an opponent down.
- **Get pieces home when they are close.** Once a piece is home, you can stop worrying about it.

## Who is it for?

Families who want a slow game with plenty of time to chat. The die decides a lot, so if you prefer planning your moves, try Gomoku or Mandarin Square Capturing.

## Common questions

**Is it the same as the Vietnamese horse race game?** Almost. In both you need a 6 to bring a piece out, go once around and head home. Small rules differ from set to set.
`,
            infobox: { Modes: 'Against the computer or other people', Rules: 'Moves follow the die' },
        },
    },
    gameIds: ['ludo-legend'],
    related: ['games/g9k-mandarin-square-capturing', 'games/g9k-gomoku'],
    sources: [],
    updated: '2026-12-24',
} satisfies WikiPage;
