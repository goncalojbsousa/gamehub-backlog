import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'games',
    slug: 'g9k-nerve-path',
    text: {
        vi: {
            title: 'Chip Nối Đường Thần Kinh',
            summary: 'Chip Nối Đường Thần Kinh là game giải đố nối dây: đưa tín hiệu từ mắt, tai, da tới não hoặc tuỷ sống rồi tới cơ, qua 30 bàn.',
            body: `Chip Nối Đường Thần Kinh là game giải đố nối dây trên bàn ô vuông. Mỗi bàn là một chuyện hằng ngày: chạm cốc nóng, nghe bạn gọi tên, bắt quả bóng. Bạn vẽ đường cho tín hiệu đi từ giác quan tới nơi nhận, vừa ngắn vừa kịp nhịp.

## Cách chơi

Bạn dùng ngón tay hoặc chuột, cách làm như nhau.

1. Kéo từ điểm màu xanh (cảm giác) tới điểm màu tím (não, tuỷ sống), rồi tới cơ màu đỏ nếu bàn đó có. Hàng hình ở trên cho biết thứ tự.
2. Đi vòng qua các khúc xương. Kéo đè lên một dây khác thì dây đó bị xoá.
3. Chọn "Bao myelin" rồi vuốt lên dây đã nối để bọc. Ô trần tốn 3 nhịp, ô có bao chỉ tốn 1.
4. Bấm "Truyền tín hiệu" để xem kết quả.

Mỗi bàn có tối đa ba sao: nối đúng đường, dùng số ô ít nhất, và mọi tín hiệu đều kịp nhịp. Có ba ngày, mỗi ngày 10 bàn: ở nhà, đi học, công viên. Chơi hết một ngày thì mở ngày sau.

## Mẹo cho người mới

- **Vẽ ngắn trước, bọc bao sau.** Số bao có hạn. Dây dài thêm một ô là thêm nhịp, và có thể thiếu bao để bù.
- **So số nhịp với giới hạn.** Bàn có hai đường thì mỗi đường có giới hạn riêng. Đường nào đã kịp thì dời bao sang đường còn chậm.
- **Cứ dùng nút bóng đèn khi bí.** Nút này vẽ giúp một đoạn mà không trừ sao.
- **Chơi lại bàn cũ thoải mái.** Trong một ngày, sao của mỗi bàn chỉ tăng, không giảm.

## Học được gì

Bạn thấy có tín hiệu chỉ đi vòng qua tuỷ sống, như lúc rụt tay khỏi cốc nóng, còn có tín hiệu phải qua não. Bạn cũng thấy bao myelin giúp tín hiệu đi nhanh hơn. Đường trong game đã rút gọn: đường thật có nhiều chặng hơn, và dây thần kinh thật có thể bắt chéo nhau.

## Dành cho ai

Người thích câu đố nối dây và muốn suy nghĩ thong thả, vì bạn vẽ bao lâu cũng được. Các bàn đầu dễ, về sau có tới ba đường trên một bàn.

## Câu hỏi thường gặp

**Bấm truyền khi tín hiệu còn chậm có sao không?** Không sao. Bạn vẫn qua bàn, chỉ thiếu sao kịp nhịp, và có thể bấm "Sửa đường này".
`,
            infobox: { 'Chế độ': '1 người', 'Số màn': '30 bàn, chia thành 3 ngày', 'Điểm': '0–30 sao mỗi ngày' },
        },
        en: {
            title: 'Chip and the Nerve Path',
            summary: 'Chip and the Nerve Path is a connect-the-line puzzle: guide signals from eyes, ears and skin to the brain or spinal cord, then to a muscle, on 30 boards.',
            body: `Chip and the Nerve Path is a line-drawing puzzle on a grid. Every board is a small everyday moment: touching a hot cup, hearing a friend call, catching a ball. You draw the way from a sense to where the signal must arrive, keeping it short and on time.

## How to play

Use a finger or a mouse; it works the same way.

1. Drag from the blue stop (a sense) to the purple one (brain or spinal cord), then to the red muscle if the board has one. The row of pictures shows the order.
2. Go around the bones. Dragging across another line removes that line.
3. Choose "Myelin" and swipe along a finished line to wrap it. A bare square takes 3 beats, a wrapped one only 1.
4. Press "Send the signal" to see how it goes.

A board has up to three stars: the right route, the fewest squares, and every signal in time. There are three days of 10 boards each: home, school and the park. Finishing one day opens the next.

## Tips for new players

- **Draw it short first, wrap it second.** You only get so many sheaths. Every extra square adds beats, and you may not have enough myelin to make up for it.
- **Compare the beats with the limit.** On a board with two routes, each has its own limit. If one is already in time, move its sheaths to the slower one.
- **Use the light bulb when you are stuck.** It draws one part for you and takes away no stars.
- **Go back to old boards freely.** Within a day, a board's stars can only go up.

## What you can learn

You see that some signals only pass through the spinal cord, as when a hand pulls back from a hot cup, while others go by way of the brain. You also see how myelin speeds a signal up. The routes here are shortened: real ones have more stops, and real nerves can cross each other.

## Who is it for?

People who like line puzzles and time to think, since you can draw for as long as you want. The first boards are easy; later ones have up to three routes at once.

## Common questions

**What if I send the signal while it is still too slow?** That is fine. You still pass the board, only without the timing star, and you can press "Improve it".
`,
            infobox: { Modes: '1 player', Boards: '30, in 3 days', Score: '0–30 stars per day' },
        },
    },
    gameIds: ['g9k-nerve-path'],
    newsSlugs: ['nerve-path-guide'],
    related: ['games/g9k-heart-beat'],
    sources: [
        { title: 'Physiology, Withdrawal Response. StatPearls, NCBI Bookshelf', url: 'https://www.ncbi.nlm.nih.gov/books/NBK544292/', accessed: '2026-12-22' },
        { title: 'Conduction speed and myelin, Neuroscience, NCBI Bookshelf', url: 'https://www.ncbi.nlm.nih.gov/books/NBK10965', accessed: '2026-12-22' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
