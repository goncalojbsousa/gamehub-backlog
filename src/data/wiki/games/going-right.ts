import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'games',
    slug: 'going-right',
    text: {
        vi: {
            title: 'Going Right',
            summary: 'Going Right là game một nút: chạm từng nhịp để chú chim nhỏ bay qua vật cản và về tới tổ.',
            body: `Going Right là game một nút về chú chim nhỏ tìm đường về tổ. Chim luôn bay sang phải, bạn chỉ lo cho chim lên hay xuống. Game có 5 chế độ và 20 màn.

## Cách chơi

Bấm chuột hoặc chạm màn hình để chim bay lên, thả ra thì chim hạ xuống. Hãy chạm từng cái chứ đừng giữ. Xu nhặt trên đường dùng để đổi màu lông cho chim.

## Mẹo cho người mới

- **Chạm nhẹ và đều.** Vài cú chạm ngắn dễ điều khiển hơn một cú dài.
- **Nhìn khe hở, đừng nhìn chú chim.** Mắt nhìn tới đâu, tay canh theo tới đó.
- **Chơi các màn trước chế độ không điểm cuối.** Khi quen nhịp bay, bạn đi được xa hơn nhiều.
- **Bỏ qua đồng xu khó.** Màn đã qua chơi lại được, nên xu lúc nào cũng nhặt sau được.

## Dành cho ai

Game hợp với người thích trò đơn giản mà khó chơi cho giỏi. Một tay cũng chơi được, tiện khi dùng điện thoại.

## Câu hỏi thường gặp

**Chơi lại màn cũ được không?** Được. Màn nào đã qua thì bạn mở lại lúc nào cũng được.
`,
            infobox: { 'Chế độ': '1 người, 5 chế độ', 'Số màn': '20' },
        },
        en: {
            title: 'Going Right',
            summary: 'Going Right is a one-button game: tap in rhythm to fly a small bird past obstacles and home to its nest.',
            body: `Going Right is a one-button game about a small bird on its way home to the nest. The bird always flies to the right; you only decide whether it goes up or down. There are 5 modes and 20 levels.

## How to play

Click or tap to make the bird rise, and let go to let it sink. Tap instead of holding. Coins you collect buy new colours for the bird.

## Tips for new players

- **Tap lightly and evenly.** A few short taps are easier to control than one long press.
- **Look at the gap, not at the bird.** Your hand follows your eyes.
- **Play the levels before the endless mode.** Once you know the rhythm you will get much further.
- **Skip the difficult coins.** Finished levels can be replayed, so you can always come back for them.

## Who is it for?

Players who like a simple game that is hard to master. One hand is enough, which is handy on a phone.

## Common questions

**Can I replay old levels?** Yes. Any level you have finished stays open.
`,
            infobox: { Modes: '1 player, 5 modes', Levels: '20' },
        },
    },
    gameIds: ['going-right'],
    sources: [],
    updated: '2026-12-24',
} satisfies WikiPage;
